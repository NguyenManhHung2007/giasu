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
// Làm sạch token dán vào secret: bỏ "Bearer ", khoảng trắng, xuống dòng, dấu nháy, ký tự vô hình
export const cleanToken = (t) => String(t || "").trim().replace(/^Bearer\s+/i, "").replace(/[^A-Za-z0-9_.\-]/g, "");

/* Chọn model (đo ngày 24/12/2026, cùng câu lệnh của web):
   - 3.1 Flash Lite có bật suy nghĩ: giải một câu 4–5 giây (mức "medium", đúng 30/30 câu thử lớp 6–12), chấm 6–8 bài 8–15 giây (mức "high", đúng 36/36),
     ngang 3.6 Flash nhưng 3.6 Flash mất 17–61 giây. Để mặc định (không suy nghĩ) thì model Lite chấm sai 3/8 bài, nên luôn phải bật.
   - Đọc file đề (nhiều hình, bảng đáp án nhiều mã đề) và soạn câu cho thầy cô: model Lite đọc nhầm, câu đơn giản hơn, nên dùng STRONG_MODELS.
   Model nào hết lượt (429), quá tải (503) hay không có (404) thì tự chuyển sang model kế tiếp. */
// 3.1 Flash Lite có mặt hai lần: khoảng 1/10 lượt gọi bị treo hơn 20 giây, gọi lại thường xong ngay; 3.5 Flash Lite hay báo quá tải.
export const FAST_MODELS = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3-flash-preview", "gemini-3.6-flash"];
// Đọc đề vào 10 Lào Cai 5 trang, bảng đáp án 24 mã đề: 4 hydrogen đúng 22/22 câu (60 giây); 3.8, 3.7 Flash 19/22 (50 giây); 3.6 Flash 19/22 (80 giây).
export const STRONG_MODELS = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3-flash-preview", "gemini-3.5-flash-lite"];
// 3.5 Flash Lite để "medium" vẫn chấm sai 1/8 bài, phải lên "high"
const LEVEL_OF = (model, level) => (level === "medium" && model === "gemini-3.5-flash-lite" ? "high" : level);

// Model báo hết lượt trong ngày thì nghỉ 10 phút, quá tải hoặc hết lượt trong phút thì nghỉ 30 giây: các lần gọi sau thử model khác trước.
const COOL = new Map();
const cooling = (m) => (COOL.get(m) || 0) > Date.now();

/* Chạy lần lượt các model, có dự phòng: model đang chạy bị lỗi thì sang model kế tiếp ngay; quá hedge mili giây chưa xong thì
   chạy thêm model kế tiếp song song (sau mỗi khoảng hedge một model, tối đa 3), ai xong trước lấy kết quả của người đó và huỷ các model còn lại.
   run(model, signal, claim): claim() báo "đã có chữ", từ lúc đó không chạy thêm và huỷ model còn lại; trả về false nếu model khác đã nhận. */
export function race(models, run, hedge = 0) {
  return new Promise((resolve, reject) => {
    const live = new Map();
    let i = 0, over = false, timer, lastErr = null, owner = null, busy = false, soon = false; // soon: có model chỉ bận nhất thời, chờ chút gọi lại là được
    const stop = (keep) => { clearTimeout(timer); for (const [k, c] of live) if (k !== keep) { live.delete(k); c.abort(); } };
    const next = () => {
      clearTimeout(timer);
      if (over || owner !== null || live.size >= 3) return;
      if (i >= models.length) { if (!live.size) { over = true; reject(Object.assign(lastErr || new Error("Không có model AI nào dùng được."), { busy, day: busy && !soon })); } return; }
      const k = i++, m = models[k], c = new AbortController(); // k: thứ tự trong danh sách (một model có thể có mặt hai lần)
      live.set(k, c);
      if (hedge && i < models.length && live.size < 3) timer = setTimeout(next, hedge);
      const claim = () => { if (over || !live.has(k) || (owner !== null && owner !== k)) return false; if (owner === null) { owner = k; stop(k); } return true; };
      run(m, c.signal, claim).then((v) => { if (over || !live.has(k)) return; over = true; stop(k); resolve(v); }, (e) => {
        if (over || !live.has(k)) return; // đã bị huỷ
        live.delete(k); lastErr = e; busy ||= !!e.busy; soon ||= !!e.busy && !e.day;
        if (owner === k) owner = null;
        if (e.fatal) { over = true; stop(); reject(e); } else next();
      });
    };
    next();
  });
}

// Đọc luồng SSE của Gemini: gọi onPart(chữ) cho từng đoạn, trả về {text, finish}
async function readSSE(r, onPart) {
  const dec = new TextDecoder(), rd = r.body.getReader();
  let buf = "", text = "", finish = "", err = null;
  const line = (ln) => {
    if (!ln.startsWith("data:")) return;
    let d; try { d = JSON.parse(ln.slice(5)); } catch { return; }
    if (d.error) { err = d.error; return; }
    const c = d.candidates?.[0];
    for (const p of c?.content?.parts || []) if (!p.thought && p.text) { text += p.text; onPart(p.text); }
    if (c?.finishReason) finish = c.finishReason;
  };
  for (;;) {
    const { value, done } = await rd.read();
    buf += done ? dec.decode() : dec.decode(value, { stream: true });
    const rows = buf.split(/\r?\n/);
    buf = done ? "" : rows.pop();
    rows.forEach(line);
    if (done) break;
  }
  return { text, finish, err };
}

const fail = (msg, extra) => Object.assign(new Error(msg), extra);
const BUSY = [429, 500, 502, 503, 504];
function httpError(status, detail) {
  const day = /PerDay/i.test(detail);
  const msg = status === 429 ? (day ? "Gemini đã hết lượt miễn phí trong ngày (có lại vào khoảng 14–15 giờ chiều)." : "Nhiều người đang dùng AI cùng lúc, thử lại sau một phút nhé.")
    : status === 400 && /API key/i.test(detail) ? "Key Gemini không hợp lệ, kiểm tra lại secret GEMINI_API_KEY trên Cloudflare."
    : status === 400 && /location is not supported/i.test(detail) ? "Gemini không hỗ trợ vùng máy chủ đang chạy web (cần bật Placement hoặc AI Gateway trên Cloudflare)."
    : status === 403 ? "Key Gemini bị từ chối (403): " + detail.slice(0, 150)
    : `Gemini lỗi ${status}: ${detail.slice(0, 200)}`;
  // Sai key, sai vùng thì đổi model cũng vô ích: báo lỗi luôn
  return fail(msg, { status, day, busy: BUSY.includes(status), fatal: status === 401 || status === 403 || (status === 400 && /API key|location is not supported/i.test(detail)) });
}

/* Gọi Gemini. Tham số hay dùng:
   - prefer: danh sách model thử trước (mặc định FAST_MODELS); level: mức suy nghĩ "low" | "medium" | "high" (token suy nghĩ tính vào maxTokens nên phải để rộng)
   - Không đặt temperature: dòng Gemini 3 để thấp hơn mặc định thì hay nghĩ lòng vòng tới hết 30.000 token (gần một phút) rồi mới trả lời (đo 24/12/2026).
   - schema: trả về JSON; onText(đoạn chữ), onReset(): nhận chữ dần khi AI đang viết (onReset: model đang viết bị ngắt, bỏ phần đã hiện để viết lại)
   - timeout: tối đa cho một model; hedge: sau bao lâu chưa có kết quả thì chạy thêm model dự phòng */
export async function gemini(env, opts) {
  const { system, contents, prompt, schema, maxTokens = 16384, prefer = FAST_MODELS, withModel, level = "medium", timeout = 60e3, onText, hedge = onText ? 8e3 : 12e3, onReset, pause = 3000 } = opts;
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
  // GEMINI_MODEL (nếu đặt) đứng đầu cho việc thường; việc cần model mạnh giữ thứ tự riêng
  const first = env.GEMINI_MODEL && prefer === FAST_MODELS ? [env.GEMINI_MODEL] : [];
  const list = [...first, ...[].concat(prefer)], all = [...list, ...FAST_MODELS.filter((m) => !list.includes(m))];
  const makeBody = (model, plain) => {
    const cfg = { maxOutputTokens: maxTokens };
    if (level && !plain) cfg.thinkingConfig = { thinkingLevel: LEVEL_OF(model, level) };
    if (schema) { cfg.responseMimeType = "application/json"; cfg.responseSchema = schema; }
    return JSON.stringify({ contents: contents || [{ role: "user", parts: [{ text: prompt }] }], generationConfig: cfg, ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}) });
  };
  const run = async (model, signal, claim) => {
    const c = new AbortController(), kill = () => c.abort();
    let late = false, shown = false;
    signal.addEventListener("abort", kill);
    const timer = setTimeout(() => { late = true; kill(); }, timeout);
    const send = (plain) => fetch(`${base}/v1beta/models/${model}:${onText ? "streamGenerateContent?alt=sse" : "generateContent"}`, { method: "POST", headers, body: makeBody(model, plain), signal: c.signal });
    try {
      let r = await send(false);
      if (r.status === 400 && level && /think/i.test(await r.clone().text())) r = await send(true); // model không nhận mức suy nghĩ
      if (!r.ok) throw httpError(r.status, await r.text());
      let text, finish;
      if (onText) {
        const out = await readSSE(r, (t) => { if (claim()) { shown = true; onText(t); } });
        if (out.err) throw httpError(out.err.code || 503, out.err.message || "");
        ({ text, finish } = out);
      } else {
        const cand = (await r.json()).candidates?.[0];
        text = (cand?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
        finish = cand?.finishReason;
      }
      // Dừng giữa chừng (mất kết nối, bị chặn) thì coi như lỗi, không đưa câu trả lời cụt cho học sinh
      if (!text || !["STOP", "MAX_TOKENS"].includes(finish)) throw fail(text ? "AI trả lời bị ngắt giữa chừng, thử lại giúp mình nhé." : "Gemini không trả lời (có thể bị chặn nội dung).", { empty: !text });
      if (!schema) return { data: text, model };
      try { return { data: JSON.parse(text), model }; } catch {
        throw fail(finish === "MAX_TOKENS" ? "Câu trả lời của AI quá dài nên bị cắt. Thầy cô bớt số trang rồi thử lại nhé." : "AI trả về dữ liệu lỗi, thầy cô thử lại nhé.");
      }
    } catch (e) {
      if (shown && !signal.aborted) onReset?.();
      if (e.status === 429 || e.busy) COOL.set(model, Date.now() + (e.day ? 10 * 60e3 : 30e3));
      if (late) throw fail("AI nghĩ quá lâu, thử lại giúp mình nhé.");
      if (e.name === "TypeError") throw fail("Không kết nối được tới Gemini, thử lại giúp mình nhé.", { busy: true });
      throw e;
    } finally { clearTimeout(timer); signal.removeEventListener("abort", kill); }
  };
  for (let round = 0; ; round++) {
    const models = [...all.filter((m) => !cooling(m)), ...all.filter(cooling)]; // model đang nghỉ xếp cuối
    try {
      const out = await race(models, run, hedge);
      return withModel ? out : out.data;
    } catch (e) {
      // Cổng trung gian (AI Gateway) không cho trả lời dần: gọi kiểu thường, có chữ một lượt
      if (onText && (e.empty || [400, 404, 405, 501].includes(e.status))) {
        const out = await gemini(env, { ...opts, onText: undefined, hedge, withModel: true });
        onText(schema ? JSON.stringify(out.data) : out.data);
        return withModel ? out : out.data;
      }
      if (round || !e.busy || e.day) throw e; // hết lượt cả ngày thì gọi lại cũng vậy, báo luôn
      await new Promise((res) => setTimeout(res, pause)); // cả loạt đều bận: chờ một chút rồi thử lại đúng một lần
    }
  }
}

/* Trả lời dần cho trình duyệt: mỗi dòng là một JSON {t: chữ} | {reset: 1} | {n: số câu đã xong} | {wait: 1} | {error} | {done: 1, ...kết quả}.
   no-transform: Cloudflare không nén, không gom chữ lại. Vài giây lại gửi một dòng {wait} để điện thoại, mạng trường không ngắt kết nối khi AI đang nghĩ. */
export function streamReply(ctx, work) {
  const { readable, writable } = new TransformStream(), w = writable.getWriter(), te = new TextEncoder();
  const send = (o) => w.write(te.encode(JSON.stringify(o) + "\n")).catch(() => {});
  const job = (async () => {
    send({ wait: 1 });
    const beat = setInterval(() => send({ wait: 1 }), 8000);
    try { const d = await work(send); await send({ done: 1, ...d }); } catch (e) { await send({ error: e.message }); }
    clearInterval(beat);
    await w.close().catch(() => {});
  })();
  ctx.waitUntil?.(job);
  return new Response(readable, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" } });
}

// Đếm số câu AI đã viết xong từ JSON đang chảy về (đếm khoá key), báo cho trình duyệt bằng {n}
export function meter(send, key) {
  const k = `"${key}"`;
  let tail = "", n = 0;
  return {
    onText: (t) => {
      const s = tail + t, more = s.split(k).length - 1;
      tail = s.slice(-(k.length - 1));
      if (more) send({ n: (n += more) });
    },
    onReset: () => { tail = ""; n = 0; send({ n }); },
  };
}

/* Nhớ lại câu trả lời của AI cho cùng một yêu cầu (gợi ý, lời giải của cùng một đề bài) bằng bộ nhớ đệm miễn phí của Cloudflare:
   bạn thứ hai bấm là có ngay, không tốn lượt Gemini. Chỉ dùng cho yêu cầu không có bài làm của học sinh. */
const cacheReq = async (parts) => new Request("https://daytot.cache/ai/v1/" + (await sha256(parts.join("\u0001"))));
export async function recall(parts) {
  try { const r = await globalThis.caches?.default?.match(await cacheReq(parts)); return r ? await r.text() : null; } catch { return null; }
}
export async function remember(parts, text, days = 30) {
  try { await globalThis.caches?.default?.put(await cacheReq(parts), new Response(text, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": `public, max-age=${days * 86400}` } })); } catch {}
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
