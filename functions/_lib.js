import { studentGrade, isTHPT } from "./_grades.js";
import { getSettings, getTeachers, permsOf, OWNER } from "./_accounts.js";
// Tiện ích dùng chung cho các API (chạy trên Cloudflare Pages Functions).
// Dữ liệu lưu trong KV binding tên DB. Key Gemini nằm trong biến bí mật GEMINI_API_KEY.

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

export const bad = (msg, status = 400) => json({ error: msg }, status);

export const uid = (n = 10) => {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
};

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function sha256(text) {
  return b64u(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

export async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return b64u(bits);
}

export async function getJSON(env, key, fallback = null) {
  const v = await env.DB.get(key, "json");
  return v ?? fallback;
}
export const putJSON = (env, key, value) => env.DB.put(key, JSON.stringify(value));

async function secret(env) {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  let s = await env.DB.get("config:secret");
  if (!s) {
    s = uid(40);
    await env.DB.put("config:secret", s);
  }
  return s;
}

async function hmac(env, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(await secret(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

export async function makeSessionCookie(env, payload, days = 30) {
  const body = b64u(enc.encode(JSON.stringify({ ...payload, iat: Date.now(), exp: Date.now() + days * 864e5 })));
  const token = body + "." + (await hmac(env, body));
  return `sess=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${days * 86400}`;
}
export const clearCookie = "sess=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";

// Phiên đăng nhập. Mỗi lần gọi đều đọc lại tài khoản: tài khoản bị khoá/xoá thì phiên mất hiệu lực ngay.
// sess.perms: quyền thực tế; sess.admin: quản trị viên; sess.uid: id giáo viên (phiên cũ không có uid là tài khoản chủ).
const sessMemo = new WeakMap();
export function getSession(request, env) {
  if (!sessMemo.has(request)) sessMemo.set(request, readSession(request, env));
  return sessMemo.get(request);
}
async function readSession(request, env) {
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)sess=([^;]+)/);
  if (!m) return null;
  const [body, sig] = m[1].split(".");
  if (!body || !sig || sig !== (await hmac(env, body))) return null;
  try {
    const p = JSON.parse(new TextDecoder().decode(fromB64u(body)));
    if (p.exp < Date.now()) return null;
    const settings = await getSettings(env);
    if (p.role === "student") {
      const students = await getJSON(env, "students", []);
      const s = students.find((x) => x.id === p.id);
      if (!s || (s.status && s.status !== "active")) return null;
      if (s.pwAt && (p.iat || 0) < s.pwAt) return null;
      p.name = s.name;
      p.grade = studentGrade(s);
      p.teacherId = s.teacherId || OWNER;
      p.perms = permsOf(s, "student", settings);
      return p;
    }
    if (p.role === "teacher") {
      const t = (await getTeachers(env)).find((x) => x.id === (p.uid || OWNER));
      if (!t || t.status !== "active") return null;
      // Phiên cũ tạo trước khi có mật khẩu mới: đổi mật khẩu thì các phiên cũ hết hạn
      if (t.pwAt && (p.iat || 0) < t.pwAt) return null;
      p.uid = t.id;
      p.name = t.name;
      p.admin = t.role === "admin";
      p.perms = permsOf(t, "teacher", settings);
      return p;
    }
    return null;
  } catch {
    return null;
  }
}

export async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export const requireRole = (sess, ...roles) => sess && roles.includes(sess.role);
export const can = (sess, perm) => !!(sess && sess.perms && sess.perms[perm]);

// ---------- Gemini ----------
// flash-lite: nhanh, hạn mức miễn phí cao nhất; các model sau chỉ dùng khi model trước quá tải/hết hạn mức.
// Làm sạch token dán vào secret: bỏ "Bearer ", khoảng trắng, xuống dòng, dấu nháy, ký tự vô hình
export const cleanToken = (t) => String(t || "").trim().replace(/^Bearer\s+/i, "").replace(/[^A-Za-z0-9_.\-]/g, "");

const DEFAULT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3-flash-preview", "gemini-3.6-flash"];

// Thứ tự model từ mạnh đến nhẹ (gói miễn phí không có Pro): dùng cho việc cần chính xác như đọc đề, tự giải.
// Model nào hết lượt (429), quá tải (503) hay không có (404) thì tự chuyển sang model kế tiếp.
export const BEST_MODELS = ["gemini-3.6-flash", "gemini-3-flash-preview", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
// Toán cấp 3: các model Flash trên cộng hai model mới có trong gói miễn phí, model nhanh xếp trước. Gemini 3.6 Flash hay báo quá tải nên để cuối.
export const THPT_MODELS = ["gemini-4-helium", "gemini-3-flash-preview", "gemini-4-hydrogen", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.6-flash"];
// Mặc định Flash Lite trả lời gần như không suy nghĩ: thử 8 bài lớp 10–12 khó chỉ đúng 2–3 bài, bật mức "high" thì đúng cả 8.
// Token suy nghĩ tính vào maxOutputTokens nên phải nới giới hạn, nếu không câu trả lời bị cắt.
export const THPT_THINK = { level: "high", maxTokens: 40960, prefer: THPT_MODELS };
// Soạn bài cấp 3: 3.5 Flash Lite xong trong 10–25 giây, 3 Flash 30–60 giây, Gemini 4 Helium 1–3 phút. Câu nào cũng được giải lại một lần độc lập để kiểm tra.
export const THPT_WRITERS = ["gemini-3.5-flash-lite", "gemini-3-flash-preview", "gemini-3.1-flash-lite", "gemini-4-helium"];

// Model Flash miễn phí chỉ có ~20 lượt/ngày: khi báo hết lượt thì nghỉ 10 phút rồi mới thử lại,
// để mỗi lượt chấm bài không phải chờ một lần gọi hỏng trước khi lùi về Flash Lite.
const COOL = new Map(), COOL_MS = 10 * 60e3;
const cooling = (m) => (COOL.get(m) || 0) > Date.now();

export async function gemini(env, { system, contents, prompt, schema, temperature = 0.4, maxTokens = 4096, prefer, withModel, level, code, timeout = level ? 110e3 : 0 }) {
  // Bỏ khoảng trắng/xuống dòng/dấu nháy lỡ dán kèm khi nhập secret
  const key = cleanToken(env.GEMINI_API_KEY);
  if (!key) throw new Error("Chưa cấu hình GEMINI_API_KEY trên server.");
  // Gemini chặn một số vùng (vd. Hồng Kông). Có thể đặt GEMINI_BASE_URL là URL Cloudflare AI Gateway:
  // https://gateway.ai.cloudflare.com/v1/<account_id>/<gateway>/google-ai-studio
  const base = String(env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com").trim().replace(/\/+$/, "");
  const headers = { "content-type": "application/json", "x-goog-api-key": key };
  // AI Gateway có bật xác thực: gửi kèm token nếu có secret GEMINI_GATEWAY_TOKEN
  const gwToken = cleanToken(env.GEMINI_GATEWAY_TOKEN);
  if (gwToken) headers["cf-aig-authorization"] = "Bearer " + gwToken;
  let models = env.GEMINI_MODEL ? [env.GEMINI_MODEL, ...DEFAULT_MODELS.filter((m) => m !== env.GEMINI_MODEL)] : DEFAULT_MODELS;
  // Việc hiếm nhưng cần chính xác (vd đọc đề) có thể ưu tiên model mạnh hơn; hết lượt thì tự lùi về model mặc định
  // prefer: một model hoặc danh sách model (thử lần lượt trước các model mặc định)
  const pref = [].concat(prefer || []);
  if (pref.length) models = [...pref, ...models.filter((m) => !pref.includes(m))];
  models = [...models.filter((m) => !cooling(m)), ...models.filter(cooling)]; // model đang nghỉ xếp cuối
  const body = {
    contents: contents || [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature, maxOutputTokens: maxTokens },
  };
  // level: mức suy nghĩ trước khi trả lời ("low" | "medium" | "high"); code: cho AI chạy Python để kiểm tra phép tính
  if (level) body.generationConfig.thinkingConfig = { thinkingLevel: level };
  if (code) body.tools = [{ codeExecution: {} }];
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  if (schema) {
    body.generationConfig.responseMimeType = "application/json";
    body.generationConfig.responseSchema = schema;
  }
  const { thinkingConfig, ...plainCfg } = body.generationConfig;
  const send = (model, b) => fetch(`${base}/v1beta/models/${model}:generateContent`, {
    method: "POST", headers, body: JSON.stringify(b), ...(timeout ? { signal: AbortSignal.timeout(timeout) } : {}),
  });
  let lastErr;
  for (let round = 0; round < 2; round++) {
    let busy = false; // có model hết lượt/quá tải: chờ rồi thử lại vòng 2
    for (const model of models) {
      let r;
      try {
        r = await send(model, body);
        // Model không nhận mức suy nghĩ hoặc công cụ chạy mã: gửi lại bản không có hai tuỳ chọn đó
        if (r.status === 400 && (level || code) && /think|code.?exec|tool/i.test(await r.clone().text())) r = await send(model, { ...body, tools: undefined, generationConfig: plainCfg });
      } catch (e) {
        if (e.name !== "TimeoutError") throw e;
        lastErr = new Error("AI nghĩ quá lâu, thử lại giúp mình nhé.");
        continue;
      }
      if (r.ok) {
        const d = await r.json();
        const cand = d.candidates?.[0];
        const text = (cand?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
        if (!text) {
          lastErr = new Error("Gemini không trả lời (có thể bị chặn nội dung).");
          continue;
        }
        let data = text;
        if (schema) {
          // JSON bị cắt giữa chừng (hết số token) thì thử model kế tiếp thay vì báo lỗi ngay
          try { data = JSON.parse(text); } catch {
            lastErr = new Error(cand?.finishReason === "MAX_TOKENS" ? "Câu trả lời của AI quá dài nên bị cắt. Thầy cô bớt số trang rồi thử lại nhé." : "AI trả về dữ liệu lỗi, thầy cô thử lại nhé.");
            continue;
          }
        }
        return withModel ? { data, model } : data;
      }
      const detail = (await r.text()).slice(0, 300);
      if (r.status === 429 && !/lite/.test(model)) COOL.set(model, Date.now() + COOL_MS);
      lastErr = new Error(
        r.status === 429 ? "Gemini đã hết lượt miễn phí (thử lại sau ít phút hoặc ngày mai)."
        : r.status === 400 && /API key/i.test(detail) ? "Key Gemini không hợp lệ, kiểm tra lại secret GEMINI_API_KEY trên Cloudflare."
        : r.status === 400 && /location is not supported/i.test(detail) ? "Gemini không hỗ trợ vùng máy chủ đang chạy web (cần bật Placement hoặc AI Gateway trên Cloudflare)."
        : r.status === 403 ? "Key Gemini bị từ chối (403): " + detail.slice(0, 150)
        : `Gemini lỗi ${r.status}: ${detail.slice(0, 200)}`);
      if (![429, 500, 503, 404].includes(r.status)) throw lastErr;
      if (r.status !== 404) busy = true;
    }
    if (!busy) break;
    await new Promise((res) => setTimeout(res, 4000)); // hạn mức 15 lượt/phút của gói miễn phí: chờ rồi thử lại
  }
  throw lastErr;
}

const MON = { toan: "Toán", khtn: "Khoa học tự nhiên (Vật lí, Hoá học, Sinh học)" };
export const gradeLine = (g, subj = "toan") => `\nHọc sinh đang học lớp ${g}: chỉ dùng kiến thức ${MON[subj] || MON.toan} từ lớp ${g} trở xuống.`;
// Câu mở đầu cho AI theo từng môn và cấp học; phần quy tắc trình bày dùng chung.
export const tutorStyle = (subj = "toan", grade = 9) => {
  const mon = MON[subj] || MON.toan, thpt = isTHPT(grade) && subj !== "khtn";
  return `Bạn là gia sư ${mon} ${thpt ? "THPT (lớp 10–12), giỏi luyện thi tốt nghiệp THPT," : "THCS (lớp 6–9)"} thân thiện, kiên nhẫn, dạy theo chương trình SGK ${subj === "khtn" ? "Khoa học tự nhiên" : "Toán"} "Kết nối tri thức với cuộc sống" (Việt Nam). Dùng kiến thức đúng với lớp của học sinh, không dùng kiến thức của lớp trên.
` + COMMON + (subj === "khtn" ? KHTN_STYLE : thpt ? THPT_STYLE : "");
};
// Toán cấp 3: quy ước của SGK mới, cách kiểm tra lại kết quả và các lỗi hay gặp của từng mạch kiến thức.
const THPT_STYLE = `
Riêng Toán THPT, độ chính xác quan trọng nhất:
- Trước khi viết ra, hãy tự giải nháp đến kết quả rồi kiểm tra lại bằng một cách khác (thay số, thử giá trị đặc biệt, đạo hàm ngược nguyên hàm, đếm trực tiếp trường hợp nhỏ, tính bằng tọa độ). Hai cách ra khác nhau thì tìm chỗ sai và làm lại. Chỉ viết lời giải cuối cùng, không viết phần nháp, không viết "chờ chút", "tính lại". Nếu đề thiếu dữ kiện hoặc sai thì nói rõ, không cố ra đáp số.
- Kí hiệu theo SGK mới: tập xác định $D = \\mathbb{R}\\setminus\\{1\\}$; khoảng $(a;\\,b)$, tọa độ $A(1;\\,2;\\,3)$ ngăn bằng dấu chấm phẩy; số thập phân dùng dấu phẩy viết $2{,}5$; $C_n^k$, $A_n^k$; $\\overrightarrow{AB}$, $\\vec{u}$; $\\log_a b$, $\\ln x$; $\\overline{X}$ là số trung bình; góc giữa đường và mặt phẳng, góc nhị diện như SGK lớp 11; xác suất có điều kiện $P(A \\mid B)$, công thức xác suất toàn phần, công thức Bayes. Không dùng số phức, phép biến hình, phương trình mũ quá phức tạp đã bỏ khỏi chương trình 2018.
- Hàm số: ghi tập xác định, đạo hàm, xét dấu đầy đủ rồi mới kết luận. "Giá trị cực đại" khác "điểm cực đại"; các khoảng đồng biến ngăn bằng chữ "và", không dùng dấu hợp. Tiệm cận phải tính giới hạn. Hàm phân thức bậc hai trên bậc nhất có tiệm cận xiên.
- Nguyên hàm có $+C$; diện tích hình phẳng lấy giá trị tuyệt đối; thể tích tròn xoay có $\\pi$ và bình phương hàm số.
- Mũ, lôgarit: đặt điều kiện trước; cơ số nhỏ hơn 1 thì bất phương trình đổi chiều. Lượng giác: đủ hai họ nghiệm, có $k \\in \\mathbb{Z}$, ghi rõ đơn vị độ hay radian.
- Tổ hợp, xác suất: nói rõ có xét thứ tự hay không, có trùng hay không; kiểm tra xem có đếm lặp không.
- Hình không gian: chỉ rõ chân đường vuông góc, góc cần tìm là góc nào và vì sao; khi tính nên kiểm tra lại bằng tọa độ.
- Bài toán thực tế: đặt ẩn có đơn vị và điều kiện, lập hàm, tìm giá trị lớn nhất hoặc nhỏ nhất, trả lời đúng câu hỏi, chỉ làm tròn ở bước cuối theo yêu cầu.
- Đề thi tốt nghiệp THPT có ba phần: 12 câu nhiều lựa chọn (0,25 điểm một câu), 4 câu đúng/sai mỗi câu 4 ý (đúng 1, 2, 3, 4 ý được 0,1; 0,25; 0,5; 1 điểm), 6 câu trả lời ngắn (0,5 điểm một câu). Với câu đúng/sai hãy xét riêng từng ý; với câu trả lời ngắn hãy ghi đáp số đúng yêu cầu làm tròn.`;
const KHTN_STYLE = `
Riêng môn Khoa học tự nhiên: công thức hoá học và phương trình hoá học viết bằng $\\ce{...}$ (vd $\\ce{H2SO4}$, $\\ce{2H2 + O2 -> 2H2O}$, $\\ce{Fe^2+}$, có nhiệt độ thì $\\ce{->[t^o]}$), phương trình phải cân bằng. Dùng tên chất theo IUPAC như SGK mới (sodium, oxygen, sulfuric acid, copper(II) oxide), lần đầu có thể kèm tên cũ trong ngoặc. Đại lượng vật lí luôn kèm đơn vị SI đúng, viết đơn vị ngoài công thức hoặc trong \\mathrm{}; bài tính toán theo thứ tự: tóm tắt, công thức, thay số, kết quả có đơn vị. Giải thích hiện tượng thì nêu nguyên nhân trước rồi mới nêu kết luận.`;
const COMMON = `Luôn trả lời bằng tiếng Việt. Viết công thức bằng LaTeX: inline trong $...$, công thức riêng dòng trong $$...$$; MỌI lệnh LaTeX và ký hiệu mũ/chỉ số (\\frac, \\sqrt, \\widehat, \\cdot, ^\\circ, x^2, x_1) phải nằm TRONG cặp dấu $, không viết LaTeX trần lẫn trong câu chữ. Dùng Markdown (in đậm, gạch đầu dòng) cho dễ đọc.
Trình bày từng bước ngắn gọn, rõ ràng, khích lệ học sinh.`;

// ---------- Gamification ----------
export async function addXP(env, studentId, amount, reason) {
  const key = `stats:${studentId}`;
  const st = await getJSON(env, key, { xp: 0, streak: 0, lastDay: "", badges: [], history: [], practiced: 0, correct: 0 });
  st.xp += amount;
  const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // giờ Việt Nam
  if (st.lastDay !== today) {
    const y = new Date(Date.now() + 7 * 3600e3 - 864e5).toISOString().slice(0, 10);
    st.streak = st.lastDay === y ? st.streak + 1 : 1;
    st.lastDay = today;
  }
  st.history = [{ t: Date.now(), xp: amount, reason }, ...st.history].slice(0, 50);
  return st;
}

export function awardBadges(st) {
  const rules = [
    ["first", "Bước đầu tiên", st.practiced + (st.submitted || 0) >= 1],
    ["p10", "Chăm chỉ (10 câu luyện tập)", st.practiced >= 10],
    ["p50", "Siêng năng (50 câu)", st.practiced >= 50],
    ["c20", "Tay giải chuẩn (20 câu đúng)", st.correct >= 20],
    ["s3", "Lửa 3 ngày liên tiếp", st.streak >= 3],
    ["s7", "Lửa 7 ngày liên tiếp", st.streak >= 7],
    ["xp500", "500 XP", st.xp >= 500],
    ["xp2000", "Cao thủ 2000 XP", st.xp >= 2000],
    ["perfect", "Điểm 10 tuyệt đối", !!st.perfect],
    ["exam1", "Luyện đề đầu tiên", (st.exams || 0) >= 1],
    ["exam5", "Luyện 5 đề", (st.exams || 0) >= 5],
  ];
  const newly = [];
  for (const [id, name, ok] of rules) if (ok && !st.badges.includes(id)) { st.badges.push(id); newly.push(name); }
  return newly;
}
