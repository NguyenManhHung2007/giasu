/* Dạy Tốt Học Tốt – web học Toán lớp 6–12 và Khoa học tự nhiên lớp 6–9. Ứng dụng một trang, không cần build. */
"use strict";

let TOPICS = ["Phương trình và hệ phương trình bậc nhất hai ẩn", "Phương trình và bất phương trình bậc nhất một ẩn", "Căn bậc hai và căn bậc ba", "Hệ thức lượng trong tam giác vuông", "Đường tròn", "Hàm số y = ax² và phương trình bậc hai", "Tần số và tần số tương đối", "Xác suất", "Đường tròn ngoại tiếp và nội tiếp", "Đa giác đều và phép quay", "Hình trụ, hình nón, hình cầu", "Khác"];
// Mức độ câu hỏi 1–4 theo bốn mức của Bộ GDĐT, cùng thang với functions/_level.js; tiêu chí ở README.md
const MUC = ["", "Nhận biết", "Thông hiểu", "Vận dụng", "Vận dụng cao"];
const MUC_HELP = ["", "Nhận ra, nhắc lại kiến thức hoặc thay số một bước", "Làm đúng cách làm mẫu trong SGK", "Kết hợp nhiều kiến thức, nhiều bước hoặc tự lập mô hình", "Tình huống lạ, phải tự tìm ra ý tưởng giải"];
const mucTag = (q) => (MUC[q.level] ? `<span class="tag d${q.level}" title="${MUC_HELP[q.level]}">${MUC[q.level]}</span>` : ""); // câu lấy từ đề gõ sẵn chưa chia mức thì không ghi
const mucOptions = (sel, first) => (first ? `<option value="">${first}</option>` : "") + [1, 2, 3, 4].map((x) => `<option value="${x}" ${x === sel ? "selected" : ""}>${MUC[x]}</option>`).join("");
// Huy hiệu hiện như con dấu đỏ của thầy cô: chữ ngắn trong vòng tròn
const BADGES = { first: ["1 câu", "Bước đầu tiên"], p10: ["10 câu", "Chăm chỉ (10 câu)"], p50: ["50 câu", "Siêng năng (50 câu)"], c20: ["20 đúng", "Tay giải chuẩn"], s3: ["3 ngày", "Lửa 3 ngày"], s7: ["7 ngày", "Lửa 7 ngày"], xp500: ["500", "500 XP"], xp2000: ["2000", "Cao thủ 2000 XP"], perfect: ["10", "Điểm 10"], exam1: ["1 đề", "Luyện đề đầu tiên"], exam5: ["5 đề", "Luyện 5 đề"] };
const LEVEL = (xp) => { let lv = 1, need = 100, x = xp; while (x >= need) { x -= need; lv++; need = Math.round(need * 1.25); } return { lv, cur: x, need }; };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const state = { me: null, bank: null, students: null };

async function api(path, opts = {}) {
  const r = await fetch("/api/" + path, {
    method: opts.method || (opts.body ? "POST" : "GET"),
    headers: opts.body ? { "content-type": "application/json" } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: "same-origin",
  });
  const d = await r.json().catch(() => ({ error: "Lỗi máy chủ (" + r.status + ")" }));
  if (!r.ok) throw new Error(d.error || "Lỗi " + r.status);
  return d;
}

/* Hiện chữ đều tay như đang viết, dù chữ về từng đợt hay về cả một lượt (mạng, cổng trung gian gom chữ lại, câu trả lời đã nhớ).
   Tốc độ: ít nhất 320 chữ cái mỗi giây, càng nhiều chữ đang chờ thì càng nhanh, nên không chậm hơn AI bao nhiêu.
   put(chữ đã có) thêm chữ, end() chờ hiện hết. Đang mở tab khác thì hiện ngay. */
function typist(show) {
  let text = "", at = 0, last = 0, timer = 0, wake = null;
  const now = () => performance.now();
  const step = () => {
    timer = 0;
    const t = now(), wait = text.length - at;
    at = document.hidden ? text.length : Math.min(text.length, at + (Math.max(320, wait / 1.5) * (t - last)) / 1000);
    last = t;
    let k = Math.floor(at);
    while (k < text.length && !/\s/.test(text[k])) k++; // hiện trọn từ
    show(text.slice(0, k));
    if (at < text.length) timer = setTimeout(step, Math.max(40, 2 * (now() - t))); // máy yếu vẽ công thức lâu thì giãn nhịp
    else if (wake) wake();
  };
  const go = () => { if (!timer && at < text.length) { last = now() - 40; timer = setTimeout(step, 0); } };
  const flush = () => { if (document.hidden && timer) { clearTimeout(timer); step(); } };
  document.addEventListener("visibilitychange", flush);
  const stop = () => { clearTimeout(timer); timer = 0; document.removeEventListener("visibilitychange", flush); };
  return {
    put(t) { if (t.length < at) { at = 0; show(""); } text = t; go(); },
    async end() { if (at < text.length) await new Promise((ok) => { wake = ok; go(); }); stop(); },
    stop,
  };
}
/* Gọi API AI kiểu trả lời dần (máy chủ gửi từng dòng JSON, xem streamReply trong functions/_lib.js).
   onText(chữ đã hiện): gọi mỗi khi hiện thêm chữ; onCount(n): số câu AI đã viết xong; onSaved(bài): máy chủ đã nhận bài, AI bắt đầu chấm. Trả về kết quả cuối khi đã hiện hết chữ. */
const askedAI = new Set(); // bấm lại đúng yêu cầu cũ thì AI viết câu trả lời mới thay vì lấy câu đã nhớ
async function apiStream(path, body, { onText, onCount, onSaved } = {}) {
  const id = path === "ai/explain" ? JSON.stringify(body) : "";
  const r = await fetch("/api/" + path, { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ ...body, stream: true, fresh: id && askedAI.has(id) ? true : undefined }) });
  if (!r.ok || !r.body || !/ndjson/.test(r.headers.get("content-type") || "")) {
    const d = await r.json().catch(() => ({ error: "Lỗi máy chủ (" + r.status + ")" }));
    if (!r.ok || d.error) throw new Error(d.error || "Lỗi " + r.status);
    return d;
  }
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = "", text = "", out = null;
  const pen = onText && typist(onText);
  const line = (ln) => {
    if (!ln.trim()) return;
    const o = JSON.parse(ln);
    if (o.error) throw new Error(o.error);
    if (o.saved && onSaved) onSaved(o);
    if (o.done) out = o;
    if (o.reset) text = "";
    if (o.t) text += o.t;
    if ((o.t || o.reset) && pen) pen.put(text);
    if (o.n !== undefined && onCount) onCount(o.n);
  };
  try {
    for (;;) {
      const { value, done } = await rd.read();
      buf += done ? dec.decode() : dec.decode(value, { stream: true });
      const rows = buf.split("\n"); buf = done ? "" : rows.pop();
      rows.forEach(line);
      if (done) break;
    }
    if (out) await pen?.end();
  } catch (e) {
    throw e.name === "TypeError" ? new Error("Mất kết nối khi AI đang trả lời, em thử lại nhé.") : e;
  } finally { pen?.stop(); }
  if (!out) throw new Error("AI trả lời bị ngắt giữa chừng, thử lại nhé.");
  if (id) askedAI.add(id);
  return out;
}
// Hỏi AI giải thích rồi hiện chữ dần vào ô box (class của khung: "fb warn", "fb info")
async function explainInto(box, cls, body) {
  const put = (html) => { if (box && document.contains(box)) box.innerHTML = html; };
  put(`<div class="${cls} md aiw"><span class="spin"></span> AI đang nghĩ…</div>`);
  try {
    const r = await apiStream("ai/explain", body, { onText: (t) => put(`<div class="${cls} md aiw">${mdPart(t) || '<span class="spin"></span>'}</div>`) });
    put(`<div class="${cls} md">${md(r.text)}</div>`);
  } catch (e) { put(""); toast(e.message); }
}
// Ô viết nhiều dòng tự cao theo chữ: trình duyệt mới làm bằng CSS (field-sizing trong style.css).
// Máy chưa có (iPhone cũ, Firefox) thì tính chiều cao ở đây, kể cả khi web tự điền chữ vào ô.
function fitArea(t) {
  if (t.readOnly || !t.isConnected || !t.offsetParent) return;
  const y = scrollY;
  t.style.height = "";
  if (t.value) { t.style.height = "auto"; t.style.height = t.scrollHeight + t.offsetHeight - t.clientHeight + "px"; }
  if (scrollY !== y) scrollTo(0, y);
}
if (!CSS.supports("field-sizing", "content")) {
  const v = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
  Object.defineProperty(HTMLTextAreaElement.prototype, "value", { ...v, set(x) { v.set.call(this, x); fitArea(this); } });
  for (const ev of ["input", "focusin"]) document.addEventListener(ev, (e) => e.target.tagName === "TEXTAREA" && fitArea(e.target));
  new MutationObserver(() => document.querySelectorAll("textarea:not([data-fit])").forEach((t) => { if (t.offsetParent) { t.dataset.fit = 1; fitArea(t); } })).observe(document.documentElement, { childList: true, subtree: true });
}

// Hỏi AI rồi điền dần vào ô nhập (lời giải, nhận xét để thầy cô sửa)
async function aiFill(area, path, body) {
  const old = area.value;
  try { area.value = (await apiStream(path, body, { onText: (t) => { area.value = t; area.scrollTop = 1e9; } })).text; } catch (e) { area.value = old; toast(e.message); }
}

function toast(msg, ms = 2600) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

function celebrate(badges = [], xp) {
  if (!badges.length) { if (xp) toast(`+${xp} XP`); return; }
  const d = document.createElement("div");
  d.className = "badge-pop";
  d.innerHTML = `<div class="card"><div class="big stamp">Mới</div><h2>Huy hiệu mới</h2>${badges.map((b) => `<p><b>${esc(b)}</b></p>`).join("")}${xp ? `<p class="muted">+${xp} XP</p>` : ""}<button class="btn">Đóng</button></div>`;
  d.onclick = () => d.remove();
  document.body.appendChild(d);
  confetti();
}

function confetti() {
  const c = document.createElement("canvas");
  Object.assign(c.style, { position: "fixed", inset: 0, pointerEvents: "none", zIndex: 100 });
  c.width = innerWidth; c.height = innerHeight;
  document.body.appendChild(c);
  const g = c.getContext("2d");
  const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 5, col: ["#c52f29", "#efca58", "#24479b", "#1c7246"][Math.floor(Math.random() * 4)], a: Math.random() * 6 }));
  let f = 0;
  (function loop() {
    g.clearRect(0, 0, c.width, c.height);
    ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.a += 0.1; g.fillStyle = p.col; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); g.restore(); });
    if (++f < 180) requestAnimationFrame(loop); else c.remove();
  })();
}

// ---------- Markdown + công thức ----------
// fixTex (public/js/mathtext.js): sửa lỗi LaTeX hay gặp trong chữ do AI sinh ra, kể cả công thức
// lẫn trong câu tiếng Việt mà thiếu dấu $ (bài làm AI chép lại từ ảnh, nhận xét, lời giải).
// Lệnh "bịa" mà model nhẹ đôi khi viết (câu cũ đã lưu trong kho) → đổi sang lệnh chuẩn
const KMACROS = { "\\raiz": "\\sqrt", "\\rox": "\\approx", "\\aprox": "\\approx", "\\can": "\\sqrt" };
const fixTex = (s) => (window.MathText ? MathText.fixTex(s) : String(s ?? ""));
function md(text) {
  const maths = [];
  let s = fixTex(text);
  s = s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (_, a, b) => { maths.push([a ?? b, true]); return `@@M${maths.length - 1}@@`; });
  s = s.replace(/\$([^$]+?)\$|\\\(([\s\S]+?)\\\)/g, (_, a, b) => { maths.push([a ?? b, false]); return `@@M${maths.length - 1}@@`; });
  // Lệnh LaTeX còn sót ngoài công thức (không bọc được): đổi sang chữ dễ đọc, không để lộ mã
  if (window.MathText) s = s.replace(/[^\s@$]*\\[a-zA-Z][^\s@$]*/g, (t) => MathText.toPlain(t));
  s = s.replace(/<(?=[\s\d=])/g, "&lt;"); // dấu bé hơn: để nguyên thì marked bỏ qua chữ đậm nằm giữa "pH < 7 … pH > 7"
  let html = window.marked ? marked.parse(s, { breaks: true }) : esc(s).replace(/\n/g, "<br>");
  html = html.replace(/<script/gi, "&lt;script").replace(/ on\w+=/gi, " data-x=");
  return html.replace(/@@M(\d+)@@([.,;:!?)]*)/g, (_, i, end) => {
    const [tex, display] = maths[+i];
    // Công thức hỏng (AI viết sai cú pháp) hoặc chưa tải được KaTeX: hiện dạng chữ dễ đọc thay vì mã LaTeX đỏ
    const plain = () => `<span class="mathfb">${esc(window.MathText ? MathText.toPlain(tex) : tex)}</span>${end}`;
    try {
      if (!window.katex) return plain();
      const out = katex.renderToString(display || !window.MathText?.breakable ? tex : MathText.breakable(tex), { displayMode: display, throwOnError: true, strict: false, macros: KMACROS });
      // Dấu câu đứng ngay sau công thức ngắn: giữ cùng dòng, không để dấu chấm rớt xuống một mình
      return end && !display && out.split('class="base"').length === 2 ? `<span class="nb">${out}${end}</span>` : out + end;
    } catch { return plain(); }
  });
}
// Phần chữ AI đang viết dở: công thức chưa xong thì chờ, không để lộ mã
const mdPart = (t) => md(window.MathText?.partial ? MathText.partial(t) : t);
const mdi = (t) => md(t).replace(/^<p>([\s\S]*)<\/p>\s*$/, "$1");

function qHTML(q, i, opts = {}) {
  return `<div class="q" data-i="${i}">
    <div class="qh"><b>${opts.label || "Câu " + (i + 1)}</b><span>${q.topic ? `<span class="tag gray">${esc(q.topic)}</span>` : ""}${mucTag(q)}${isTHPT(q.grade) && q.type ? `<span class="tag gray">${QT.NAME[q.type]}</span>` : ""}${q.hasFigure ? '<span class="tag gray" title="Bài gốc có hình vẽ trong tài liệu">có hình</span>' : ""}</span></div>
    <div class="qt md">${md(q.question)}</div>${q.image ? `<img class="qimg" src="${q.image}" alt="Hình vẽ">` : q.figure ? `<div class="ex-fig">${renderFigure(q.figure)}</div>` : ""}
    ${q.source ? `<div class="small muted">Nguồn: ${esc(q.source)}</div>` : ""}
    ${opts.body || ""}
  </div>`;
}

// Phần trả lời của câu chấm tự động (trắc nghiệm, đúng/sai, trả lời ngắn). result: đã chấm; plain: chỉ xem đề
const choicesHTML = (q, sel, result) => (!QT.isAuto(q) ? "" : result ? QT.resultHTML(q, sel || "", mdi) : QT.inputHTML(q, sel, "", mdi));
const choicesPlain = (q) => (QT.isAuto(q) ? QT.plainHTML(q, mdi) : "");
// Đề bài kèm các phương án hoặc các ý, để gửi cho AI
const withOpts = (q) => q.question + (q.choices?.length ? "\n" + q.choices.map((c, k) => (q.type === "dung_sai" ? "abcd"[k] + ") " : "ABCD"[k] + ". ") + c).join("\n") : "") + (q.figureNote ? "\nHình vẽ: " + q.figureNote : "");
const answerMd = (q) => (q.type === "dung_sai" ? esc(QT.answerText(q)) : mdi(q.answer || "–"));

function resizeImage(file, max = 1280) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

// Ảnh/PDF bài làm "nộp cả bài"
function pagesHTML(pages, title = "Ảnh bài làm") {
  if (!pages?.length) return "";
  return `<div class="card"><h3>${title} (${pages.length} trang)</h3><div class="pages">${pages.map((p, k) => p.startsWith("data:application/pdf")
    ? `<button class="pg pdf" data-pg="${k}"><span>PDF</span>Trang ${k + 1}</button>`
    : `<button class="pg" data-pg="${k}"><img src="${p}" alt="Trang ${k + 1}"><span class="pgn">${k + 1}</span></button>`).join("")}</div><p class="small muted">Bấm vào trang để xem to.</p></div>`;
}
function bindPages(pages) {
  $$("[data-pg]").forEach((b) => (b.onclick = () => {
    const p = pages[+b.dataset.pg];
    if (p.startsWith("data:application/pdf")) { fetch(p).then((r) => r.blob()).then((bl) => window.open(URL.createObjectURL(bl), "_blank")); return; }
    const ov = document.createElement("div"); ov.className = "lightbox";
    ov.innerHTML = `<img src="${p}"><div class="lb-bar"><button class="btn sm white" data-d="-1">‹ Trang trước</button><span>Trang ${+b.dataset.pg + 1}/${pages.length}</span><button class="btn sm white" data-d="1">Trang sau ›</button><button class="btn sm red">Đóng</button></div>`;
    let k = +b.dataset.pg;
    const show = () => { $("img", ov).src = pages[k]; $(".lb-bar span", ov).textContent = `Trang ${k + 1}/${pages.length}`; };
    ov.onclick = (e) => { if (e.target === ov || e.target.classList.contains("red")) ov.remove(); };
    $$("[data-d]", ov).forEach((x) => (x.onclick = () => { k = (k + +x.dataset.d + pages.length) % pages.length; if (pages[k].startsWith("data:application/pdf")) return; show(); }));
    document.body.appendChild(ov);
  }));
}
const pageTags = (ans) => ans?.pages?.length ? ` <span class="tag gray">trang ${ans.pages.join(", ")}</span>` : "";
const readAsDataURL = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });

const fmtDate = (t) => t ? new Date(t).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "";
const loading = (msg = "Đang tải…") => `<div class="empty"><span class="spin"></span> ${msg}</div>`;

async function getBank(force) {
  const g = curGrade(), s = curSubj();
  if (!state.bank || force || state.bankKey !== s + g) { state.bank = await api(`bank?subj=${s}&grade=${g}`); state.bankKey = s + g; }
  return state.bank.filter((q) => (q.grade || 9) === g && subjOf(q) === s); // chỉ các câu của môn và khối đang xem
}
async function getStudents(force) {
  if (!state.students || force) state.students = await api("students");
  return state.students;
}

// ---------- Khung trang ----------
const NAV = {
  teacher: [["home", "", "Tổng quan"], ["lop", "", "Môn học, khối lớp"], ["students", "", "Học sinh"], ["assignments", "", "Bài đã giao"], ["assign", "", "Giao bài mới"], ["bank", "", "Kho bài tập"], ["tailieu", "", "Tài liệu, đề thi"], ["generate", "", "Tạo bài bằng AI"], ["exams", "", "Luyện đề"], ["practice", "", "Luyện tập"], ["kienthuc", "", "Kiến thức"], ["sims", "", "Mô phỏng"], ["formulas", "", "Sổ tay công thức"], ["chat", "", "Trợ lý AI"], ["admin", "", "Quản trị"], ["account", "", "Tài khoản"]],
  student: [["home", "", "Trang của em"], ["lop", "", "Tài liệu, đề thi"], ["exams", "", "Luyện đề"], ["practice", "", "Luyện tập"], ["loisai", "", "Sổ lỗi sai"], ["kienthuc", "", "Kiến thức"], ["sims", "", "Mô phỏng"], ["formulas", "", "Sổ tay công thức"], ["chat", "", "Gia sư AI"], ["rank", "", "Bảng xếp hạng"], ["account", "", "Tài khoản"]],
};
const NAV_SEC = {
  teacher: { home: "Quản lý lớp", bank: "Kho học liệu & AI", exams: "Luyện tập & Công cụ", admin: "Quản trị web" },
  student: { home: "Học tập", sims: "Công cụ & Thi đua" },
};
// Mục nào cần quyền gì (quản trị viên bật/tắt ở trang Quản trị). Thiếu quyền thì ẩn khỏi menu.
const PAGE_PERM = {
  teacher: { assignments: "assign", assign: "assign", review: "assign", generate: "ai_tools", chat: "ai_tools" },
  student: { exams: "exams", exam: "exams", practice: "practice", loisai: "practice", chat: "ai_chat", rank: "rank" },
};
// Thanh dưới màn hình điện thoại: bốn mục đầu tiên mà tài khoản được dùng, các mục còn lại nằm trong Menu
const TABS = {
  teacher: [["home", "Tổng quan"], ["students", "Học sinh"], ["assignments", "Bài giao"], ["tailieu", "Tài liệu"], ["exams", "Luyện đề"]],
  student: [["home", "Trang chủ"], ["practice", "Luyện tập"], ["exams", "Luyện đề"], ["chat", "Gia sư AI"], ["sims", "Mô phỏng"], ["formulas", "Công thức"]],
};
const TAB_OF = { do: "home", loisai: "practice", review: "assignments", assign: "assignments" }; // trang con thuộc mục nào
const isPhone = () => matchMedia("(max-width: 860px)").matches; // cùng mốc với style.css
// Đang làm bài: điện thoại ẩn thanh dưới để đỡ bấm nhầm sang trang khác
const focusMode = (on) => $(".layout")?.classList.toggle("focus", on);
const canUse = (page) => {
  const me = state.me;
  if (!me) return false;
  if (page === "admin") return !!me.admin;
  const need = (PAGE_PERM[me.role] || {})[page];
  return !need || !me.perms || !!me.perms[need];
};
const can = (perm) => !state.me?.perms || !!state.me.perms[perm];

function shell(content) {
  const me = state.me;
  let [cur, , sub] = location.hash.slice(2).split("/");
  cur = cur || "home";
  if (cur === "exam") cur = "exams";
  if (cur === "khtn" || cur === "lop") cur = +sub ? "kienthuc" : "lop"; // trang một khối, trang một bài
  const mon = curSubj();
  const secs = NAV_SEC[me.role] || {};
  const logoSvg = `<span class="logo-badge" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V3M3 21h18" stroke-width="1.6" opacity=".45"/><path d="M5 4c2.5 14 11.5 14 14 0"/></svg></span>`;
  const badge = (k) => (k === "admin" ? (me.pendingTeachers || 0) + (me.pendingStudents || 0) : k === "students" && !me.admin ? me.pendingStudents || 0 : 0);
  const tabs = TABS[me.role].filter(([k]) => canUse(k)).slice(0, 4), tab = TAB_OF[cur] || cur, inTabs = tabs.some(([k]) => k === tab);
  $("#app").innerHTML = `<div class="layout">
    <div class="mbar no-print">
      <a class="logo" href="#/home" style="padding:0">${logoSvg}<div>Dạy Tốt Học Tốt</div></a>
      ${isTHPT() ? "" : `<div class="msw" role="group" aria-label="Môn học">${Object.keys(SUBJ).map((k) => `<button data-sm="${k}" class="${mon === k ? "on" : ""}" aria-pressed="${mon === k}">${SUBJ[k].short}</button>`).join("")}</div>`}
      ${me.role === "teacher" ? `<select class="gsel" id="gsel" aria-label="Khối đang dạy">${GRADE_LIST.map((g) => `<option value="${g}" ${curGrade() === g ? "selected" : ""}>Lớp ${g}</option>`).join("")}</select>` : ""}
    </div>
    <div class="side-ov" id="side-ov"></div>
    <aside class="side" id="side">
      <div class="side-h"><b>Menu</b><button class="btn white sm" id="side-x">Đóng</button></div>
      <a class="logo" href="#/home">${logoSvg}<div>Dạy Tốt Học Tốt<small>Toán 6–12, KHTN 6–9</small></div></a>
      ${isTHPT() ? "" : `<div class="gsw mon"><span>Môn đang ${me.role === "teacher" ? "dạy" : "học"}</span><div role="group" aria-label="Môn học">${Object.keys(SUBJ).map((k) => `<button data-sm="${k}" class="${mon === k ? "on" : ""}" aria-pressed="${mon === k}" title="${SUBJ[k].name}">${SUBJ[k].short}</button>`).join("")}</div></div>`}
      ${me.role === "teacher" ? `<div class="gsw khoi"><span>Khối đang dạy</span><div>${GRADE_LIST.map((g) => `<button data-sg="${g}" class="${curGrade() === g ? "on" : ""}">${g}</button>`).join("")}</div></div>` : `<a class="gsw stu" href="#/${SUBJ[mon].path}/${curGrade()}">Đang học <b>Lớp ${curGrade()}</b></a>`}
      <nav class="nav">${(() => { const seen = new Set(); return NAV[me.role].filter(([k]) => canUse(k)).map(([k, i, t]) => { const sec = secs[k] && !seen.has(secs[k]) ? (seen.add(secs[k]), `<div class="nav-sec">${secs[k]}</div>`) : ""; const n = badge(k); return `${sec}<a href="#/${k}" class="${cur === k ? "on" : ""}"${cur === k ? ' aria-current="page"' : ""}>${t}${n ? ` <span class="cnt-badge" title="Chờ duyệt">${n}</span>` : ""}</a>`; }).join(""); })()}</nav>
      <div class="me">
        <div class="me-info">
          <a href="#/account" class="me-link" title="Tài khoản"><span class="me-name">${esc(me.name || (me.role === "teacher" ? "Giáo viên" : "Học sinh"))}</span><span class="me-role">${me.role === "teacher" ? `${me.admin ? "Quản trị viên" : "Giáo viên"}, khối ${curGrade()}` : `Học sinh lớp ${curGrade()}`}</span></a>
        </div>
        <a href="#" id="logout">Đăng xuất</a>
      </div>
    </aside>
    <main class="main"><div id="view">${content}</div></main>
    <nav class="tabbar no-print" aria-label="Mục chính">${tabs.map(([k, t]) => `<a href="#/${k}" class="${tab === k ? "on" : ""}"${tab === k ? ' aria-current="page"' : ""}>${t}${badge(k) ? `<i class="cnt-badge">${badge(k)}</i>` : ""}</a>`).join("")}<button id="hamb" class="${inTabs ? "" : "on"}" aria-controls="side" aria-expanded="false">Menu${me.admin && badge("admin") ? `<i class="cnt-badge">${badge("admin")}</i>` : ""}</button></nav>
  </div>`;
  const setMenu = (o) => {
    $("#side").classList.toggle("open", o); $("#side-ov").classList.toggle("open", o); $("#hamb").setAttribute("aria-expanded", o);
    document.documentElement.classList.toggle("menu-open", o); // khoá cuộn trang phía sau
    if (o) $("#side-x").focus({ preventScroll: true });
  };
  const closeMenu = () => setMenu(false);
  closeMenu();
  $("#logout").onclick = async (e) => { e.preventDefault(); await api("auth", { method: "DELETE" }); state.me = null; state.bank = state.students = null; location.hash = "#/"; boot(); };
  $$("[data-sg]").forEach((b) => (b.onclick = () => { setGrade(+b.dataset.sg); route(); toast(`Đang xem khối ${b.dataset.sg}`); }));
  $$("[data-sm]").forEach((b) => (b.onclick = () => {
    if (b.dataset.sm === curSubj()) return;
    setSubj(b.dataset.sm);
    // Đang ở trang gắn với môn cũ (một khối, một bài, một mô phỏng, một chủ đề) thì về trang tương ứng của môn mới
    const to = { lop: `#/${SUBJ[curSubj()].path}/${curGrade()}`, kienthuc: "#/kienthuc", sims: "#/sims", practice: "#/practice" }[cur];
    toast(`Đang xem môn ${SUBJ[curSubj()].name}`);
    if (to && location.hash !== to && !(cur === "lop" && location.hash === "#/lop")) location.hash = to; else route();
  }));
  $("#hamb").onclick = () => setMenu(!$("#side").classList.contains("open"));
  $("#side-ov").onclick = closeMenu;
  $("#side-x").onclick = () => { closeMenu(); $("#hamb").focus(); };
  $("#side").onkeydown = (e) => { if (e.key === "Escape") { closeMenu(); $("#hamb").focus(); } };
  $("#gsel") && ($("#gsel").onchange = (e) => { setGrade(+e.target.value); route(); toast(`Đang xem khối ${e.target.value}`); });
  $$(".side a").forEach((a) => a.addEventListener("click", closeMenu));
}
const view = () => $("#view");

// Đăng nhập, đăng ký, quên mật khẩu, trang Tài khoản: public/js/accounts.js. Trang Quản trị: public/js/admin.js.

// ---------- Trang chủ giáo viên ----------
async function teacherHome() {
  const v = view(); v.innerHTML = loading(); // giữ đúng khung của lần mở này: tải xong muộn thì không đè lên trang vừa chuyển sang
  const [allStu, assigns] = await Promise.all([getStudents(true), can("assign") ? api("assignments") : []]);
  const students = allStu.filter((s) => s.status !== "pending");
  const pendT = state.me.pendingTeachers || 0, pendS = state.me.pendingStudents || 0;
  const pendNote = pendT + pendS ? `<div class="card fb warn">Có ${[pendT ? `${pendT} giáo viên` : "", pendS ? `${pendS} học sinh` : ""].filter(Boolean).join(" và ")} đăng ký đang chờ duyệt. <a href="${state.me.admin ? "#/admin" : "#/students"}">Xem và duyệt</a></div>` : "";
  let subCount = 0, expected = 0, pending = 0;
  assigns.forEach((a) => a.studentIds.forEach((sid) => { expected++; const s = a.status[sid]; if (s) { subCount++; if (!s.running && (s.pending || !s.reviewed)) pending++; } }));
  const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const activeToday = students.filter((s) => s.stats?.lastDay === today).length;
  const recent = assigns.slice(0, 6);
  v.innerHTML = `<div class="top"><h1>Chào ${esc(state.me.name)}</h1>${can("assign") ? '<a class="btn" href="#/assign">Giao bài mới</a>' : ""}</div>${pendNote}
  <dl class="sumrow">
    <div><dt>Học sinh</dt><dd>${students.length}</dd></div>
    <div><dt>Bài đã nộp</dt><dd>${subCount}<small> / ${expected}</small></dd></div>
    <div class="${pending ? "alert" : ""}"><dt>Bài chờ thầy cô xem</dt><dd>${pending}</dd></div>
    <div><dt>Em học hôm nay</dt><dd>${activeToday}</dd></div>
  </dl>
  <div class="card"><h2>Sổ điểm</h2>${!recent.length ? '<div class="empty">Chưa giao bài nào. <a href="#/assign">Giao bài đầu tiên</a></div>' : `<div style="overflow-x:auto"><table class="gradebook"><tr><th>Học sinh</th>${recent.map((a) => `<th><a href="#/assignments/${a.id}">${esc(a.title)}</a><br>${a.dueAt ? "Hạn " + fmtDate(a.dueAt) : ""}</th>`).join("")}</tr>
    ${students.map((s) => `<tr><td><b>${esc(s.name)}</b><div class="small muted">${s.stats?.xp || 0} XP, chuỗi ${s.stats?.streak || 0} ngày</div></td>${recent.map((a) => {
      if (!a.studentIds.includes(s.id)) return "<td class='miss'>–</td>";
      const st = a.status[s.id];
      if (!st) { const late = a.dueAt && Date.now() > new Date(a.dueAt); return `<td class="${late ? "late" : "miss"}">${late ? "Quá hạn" : "Chưa làm"}</td>`; }
      if (st.running && st.score == null) return `<td><a href="#/review/${a.id}/${s.id}" class="small">AI đang chấm</a></td>`;
      if (st.score == null) return `<td><a href="#/review/${a.id}/${s.id}">Chấm bài</a></td>`;
      return `<td><a href="#/review/${a.id}/${s.id}" class="mark" title="Xem bài làm">${st.score}</a>${st.reviewed ? "" : ' <span class="tag gray">chưa xem</span>'}${st.leaves ? ` <span class="tag bad" title="Số lần rời trang khi làm bài">rời trang ${st.leaves} lần</span>` : ""}</td>`;
    }).join("")}</tr>`).join("")}</table></div>`}</div>
  <div class="grid g2">
    <div class="card"><h2>Xếp hạng theo XP</h2>${leaderTable(students.map((s) => ({ name: s.name, xp: s.stats?.xp || 0, streak: s.stats?.streak || 0, badges: s.stats?.badges?.length || 0 })).sort((a, b) => b.xp - a.xp).slice(0, 10))}</div>
    <div class="card"><h2>Bắt đầu nhanh</h2><ol class="md"><li>Vào <a href="#/students">Học sinh</a> thêm học sinh, mỗi em có một <b>mã đăng nhập</b>.</li><li>Vào <a href="#/assign">Giao bài mới</a>, chọn câu từ kho đề cương hoặc để AI tạo.</li><li>Học sinh làm bài online (gõ hoặc chụp ảnh bài viết tay). Gemini chấm ngay, thầy cô xem lại và sửa điểm.</li><li>Học sinh tự luyện, xem mô phỏng, hỏi gia sư AI để tích XP và huy hiệu.</li></ol></div>
  </div>`;
  sweepAssigns(assigns, teacherHome);
}
// Bài có lượt chấm AI bị ngắt giữa chừng (em đóng trang lúc AI đang chấm): nhờ máy chủ chấm tiếp rồi vẽ lại trang
function sweepAssigns(list, redraw) {
  const xs = list.flatMap((a) => a.studentIds.filter((sid) => a.status[sid]?.due).map((sid) => ({ path: "assignments/" + a.id, sid, name: (state.students || []).find((s) => s.id === sid)?.name || "học sinh" })));
  if (xs.length) Cham.sweep(xs, redraw);
}

function leaderTable(rows) {
  if (!rows.length) return '<div class="empty">Chưa có dữ liệu</div>';
  return `<table class="lb"><tr><th>Hạng</th><th>Học sinh</th><th>XP</th><th>Chuỗi ngày</th><th>Huy hiệu</th></tr>${rows.map((r, i) => `<tr class="${r.me ? "me" : ""}"><td class="${i < 3 ? "top3" : ""}">${i + 1}</td><td>${esc(r.name)}${r.me ? " (em)" : ""}</td><td>${r.xp}</td><td>${r.streak}</td><td>${r.badges}</td></tr>`).join("")}</table>`;
}

// ---------- Học sinh ----------
async function studentsPage() {
  view().innerHTML = loading();
  const [all, st] = await Promise.all([getStudents(true), authInfo()]);
  const edit = can("students");
  const pending = all.filter((s) => s.status === "pending");
  const list = all.filter((s) => s.status !== "pending");
  const inviteUrl = `${siteRoot()}#/dang-ky/hs/${state.me.uid}`;
  view().innerHTML = `<div class="top"><h1>Học sinh</h1></div>
  ${pending.length ? `<h2 class="sec-h">Chờ duyệt</h2><div class="exlist">${pending.map((s) => `<div class="exrow" data-id="${s.id}"><div><h3>${esc(s.name)}</h3><div class="small muted accsub">${esc(s.email || "")}<span class="sep"></span>Lớp ${s.grade || 9}${s.className ? ", " + esc(s.className) : ""}<span class="sep"></span>đăng ký ${fmtDate(s.createdAt)}</div></div><div class="st"></div><div class="act">${edit ? `<button class="btn sm" data-act="approve">Duyệt</button><button class="btn sm white" data-act="reject">Từ chối</button>` : ""}</div></div>`).join("")}</div>` : ""}
  ${edit ? `<div class="card"><h3>Thêm học sinh</h3><form id="add" class="row"><input type="text" name="name" placeholder="Họ tên" required><select name="grade" class="auto" style="width:auto">${GRADE_LIST.map((g) => `<option value="${g}" ${g === curGrade() ? "selected" : ""}>Khối ${g}</option>`).join("")}</select><input type="text" name="className" placeholder="Lớp (vd 9A1)"><input type="text" name="note" placeholder="Ghi chú (điểm mạnh/yếu…)"><button class="btn auto">Thêm</button></form>
    ${st.signup?.student ? `<p class="small muted" style="margin:12px 0 6px">Hoặc gửi link này để học sinh tự đăng ký bằng email, đăng ký xong em tự vào danh sách của thầy cô:</p><div class="row"><input type="text" readonly value="${esc(inviteUrl)}"><button class="btn sm ghost auto" id="cpinv">Chép link mời</button></div>` : ""}</div>` : ""}
  <div class="card">${!list.length ? '<div class="empty">Chưa có học sinh</div>' : `<div style="overflow-x:auto"><table class="tcards stu-t"><tr><th>Họ tên</th><th>Khối / lớp</th><th>Đăng nhập</th><th>Tiến độ</th><th>Ghi chú</th>${edit ? "<th></th>" : ""}</tr>
    ${list.map((s) => `<tr data-id="${s.id}"><td><b>${esc(s.name)}</b>${s.status === "locked" ? ' <span class="tag bad">Đã khoá</span>' : ""}${state.me.admin || state.me.perms?.all_students ? `<div class="small muted">${esc(s.teacherName)}</div>` : ""}</td><td><span class="tag gray">Khối ${s.grade || 9}</span> ${esc(s.className)}</td><td data-t="Mã đăng nhập"><code style="font-size:17px">${esc(s.code)}</code>${s.email ? `<div class="small muted" style="overflow-wrap:anywhere">${esc(s.email)}</div>` : ""}</td>
    <td class="small" data-t="Tiến độ">${s.stats ? `Cấp ${LEVEL(s.stats.xp).lv}, ${s.stats.xp} XP, chuỗi ${s.stats.streak} ngày<br>${s.stats.practiced} câu luyện, đúng ${s.stats.correct}<br>Học gần nhất: ${s.stats.lastDay || "–"}` : '<span class="muted">Chưa học</span>'}</td>
    <td class="small"${s.note ? ' data-t="Ghi chú"' : ""}>${esc(s.note)}</td>${edit ? `<td class="row" style="flex-wrap:nowrap"><button class="btn sm ghost auto" data-act="edit">Sửa</button><button class="btn sm white auto" data-act="code">Đổi mã</button>${s.status === "locked" ? '<button class="btn sm white auto" data-act="unlock">Mở khoá</button>' : ""}<button class="btn sm red auto" data-act="del">Xoá</button></td>` : ""}</tr>`).join("")}</table></div>
    <p class="small muted">Học sinh đăng nhập bằng mã 6 ký tự (chọn "Học sinh" rồi nhập mã), hoặc bằng email nếu em tự đăng ký.</p>`}</div>`;
  $("#cpinv") && ($("#cpinv").onclick = () => copyText(inviteUrl, "Đã chép link mời"));
  $("#add") && ($("#add").onsubmit = async (e) => {
    e.preventDefault();
    try { const s = await api("students", { body: Object.fromEntries(new FormData(e.target)) }); toast(`Đã thêm ${s.name}. Mã: ${s.code}`, 5000); studentsPage(); } catch (err) { toast(err.message); }
  });
  $$("[data-id] button").forEach((b) => (b.onclick = async () => {
    const id = b.closest("[data-id]").dataset.id, s = all.find((x) => x.id === id);
    try {
      if (b.dataset.act === "approve") { await api("students", { method: "PUT", body: { id, status: "active" } }); toast(`Đã duyệt ${s.name}`); if (state.me.pendingStudents) state.me.pendingStudents--; }
      if (b.dataset.act === "reject") { if (!confirm(`Từ chối và xoá đăng ký của ${s.name}?`)) return; await api("students?id=" + id, { method: "DELETE" }); if (state.me.pendingStudents) state.me.pendingStudents--; }
      if (b.dataset.act === "unlock") await api("students", { method: "PUT", body: { id, status: "active" } });
      if (b.dataset.act === "del") { if (!confirm(`Xoá học sinh ${s.name}?`)) return; await api("students?id=" + id, { method: "DELETE" }); }
      if (b.dataset.act === "code") { if (!confirm("Tạo mã đăng nhập mới? Mã cũ sẽ không dùng được nữa.")) return; await api("students", { method: "PUT", body: { id, resetCode: true } }); }
      if (b.dataset.act === "edit") {
        const name = prompt("Họ tên", s.name); if (name == null) return;
        const grade = prompt("Khối (từ 6 đến 12)", s.grade || 9) ?? s.grade;
        const className = prompt("Lớp", s.className || "") ?? s.className;
        const note = prompt("Ghi chú", s.note || "") ?? s.note;
        await api("students", { method: "PUT", body: { id, name, className, note, grade } });
      }
    } catch (err) { toast(err.message); }
    if (["approve", "reject"].includes(b.dataset.act)) return route();
    studentsPage();
  }));
}

// ---------- Kho bài tập / chọn câu ----------
function bankFilterHTML() {
  return `<div class="row"><select id="ft"><option value="">Tất cả chủ đề</option>${TOPICS.map((t) => `<option>${t}</option>`).join("")}</select>
  <select id="fd" class="auto" aria-label="Mức độ">${mucOptions(0, "Mọi mức độ")}</select>
  <select id="fy" class="auto">${QT.options(isTHPT(), "", ["", "Mọi dạng"])}</select>
  <input type="text" id="fq" placeholder="Tìm trong đề…"><label class="auto small" style="margin:0"><input type="checkbox" id="fnf"> Bỏ bài có hình</label></div>`;
}
function applyFilter(bank) {
  const t = $("#ft").value, d = $("#fd").value, y = $("#fy").value, q = $("#fq").value.toLowerCase(), nf = $("#fnf").checked;
  return bank.filter((x) => (!t || x.topic === t) && (!d || x.level == d) && (!y || x.type === y) && (!q || x.question.toLowerCase().includes(q) || (x.source || "").toLowerCase().includes(q)) && (!nf || !x.hasFigure));
}

async function bankPage() {
  view().innerHTML = loading("Đang tải kho bài…");
  const bank = await getBank(true);
  view().innerHTML = `<div class="top"><h1>Kho bài tập ${monLop()} <span class="tag">${bank.length} câu</span></h1><a class="btn ghost" href="#/generate">Tạo thêm bằng AI</a></div>
  <div class="card">${bankFilterHTML()}</div>${!bank.length ? `<div class="fb info">Kho ${monLop()} chưa có câu nào. Bấm <a href="#/generate">Tạo thêm bằng AI</a> rồi lưu vào kho, hoặc dùng "Lấy câu hỏi từ file đề" ở <a href="#/assign">Giao bài mới</a>. Câu AI tạo khi học sinh luyện tập cũng tự lưu vào đây.</div>` : ""}<p class="small muted">Đáp án và lời giải trong kho ${isTHPT() ? "do mình soạn, đáp số đã tính lại bằng máy, một phần khác do AI tạo" : curSubj() === "khtn" ? "do mình soạn theo SGK và một phần do AI tạo" : "được Gemini trích và tự giải từ các file PDF"}, có thể có chỗ sai. Thầy cô bấm "Sửa" để chỉnh; AI chấm bài cũng tự kiểm tra lại chứ không tin tuyệt đối vào đáp án này. Mức độ chia theo bốn mức của Bộ Giáo dục, tính theo sức học sinh lớp ${curGrade()}; câu nào thầy cô thấy chưa đúng mức thì đổi luôn trong phần "Sửa".</p><div id="cnt" class="muted small"></div><div id="list"></div>`;
  let shown = 30;
  const draw = () => {
    const f = applyFilter(bank);
    $("#cnt").textContent = `${f.length} câu phù hợp`;
    $("#list").innerHTML = f.slice(0, shown).map((q, i) => qHTML(q, i, { label: `#${i + 1}`, body: `${choicesPlain(q)}<details style="margin-top:8px"><summary class="small" style="cursor:pointer;color:var(--brand)">Xem đáp án & lời giải</summary><div class="fb info md"><b>Đáp án:</b> ${answerMd(q)}<br>${md(q.solution || "")}</div></details><div class="row" style="margin-top:8px"><button class="btn sm white auto" data-edit="${q.id}">Sửa đáp án/lời giải</button>${q.id.startsWith("c_") ? `<button class="btn sm red auto" data-del="${q.id}">Xoá câu này</button>` : ""}${q.edited ? '<span class="tag ok auto">GV đã sửa</span>' : ""}</div>` })).join("") + (f.length > shown ? `<button class="btn ghost" id="more" style="width:100%">Xem thêm</button>` : "");
    $("#more") && ($("#more").onclick = () => { shown += 30; draw(); });
    $$("[data-del]").forEach((b) => (b.onclick = async () => { await api("bank?id=" + b.dataset.del, { method: "DELETE" }); state.bank = null; bankPage(); }));
    $$("[data-edit]").forEach((b) => (b.onclick = () => editQuestion(bank.find((x) => x.id === b.dataset.edit), draw)));
  };
  ["#ft", "#fd", "#fy", "#fnf"].forEach((s) => ($(s).onchange = () => { shown = 30; draw(); }));
  $("#fq").oninput = () => { shown = 30; draw(); };
  draw();
}

function editQuestion(q, done) {
  const d = document.createElement("div");
  d.className = "badge-pop";
  d.innerHTML = `<div class="card" style="max-width:700px;width:95%;text-align:left;max-height:90vh;overflow:auto"><h2>Sửa câu hỏi</h2>
    <label>Đề bài</label><textarea id="eq" style="min-height:120px">${esc(q.question)}</textarea>
    <label>Dạng</label><select id="ey">${QT.options(isTHPT(q.grade), q.type)}</select>
    <div id="ecw"><label>Các phương án hoặc các ý (mỗi dòng một phương án, không ghi "A." hay "a)")</label><textarea id="ec" style="min-height:90px">${esc((q.choices || []).join("\n"))}</textarea></div>
    <label>Đáp án <span class="small muted" style="font-weight:400" id="eah"></span></label><input type="text" id="ea" value="${esc(q.answer)}">
    <label>Lời giải</label><textarea id="es" style="min-height:140px">${esc(q.solution)}</textarea>
    <div class="row"><div><label>Chủ đề</label><select id="et">${TOPICS.map((t) => `<option ${t === q.topic ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <div class="auto"><label>Mức độ</label><select id="ed">${mucOptions(q.level)}</select></div></div>
    <p class="small muted">Viết công thức trong $...$, ví dụ $x^2 - 5x + 6 = 0$.</p>
    <div class="row"><button class="btn ok auto" id="esv">Lưu</button><button class="btn ghost auto" id="eai">Nhờ AI giải lại</button><button class="btn white auto" id="ecl">Huỷ</button></div></div>`;
  document.body.appendChild(d);
  const ety = () => { const t = $("#ey").value; $("#ecw").style.display = t === "trac_nghiem" || t === "dung_sai" ? "" : "none"; $("#eah").textContent = `(${QT.HELP[t]})`; };
  ety(); $("#ey").onchange = ety;
  $("#ecl").onclick = () => d.remove();
  $("#eai").onclick = async () => {
    $("#eai").disabled = true; $("#eai").innerHTML = '<span class="spin"></span>';
    await aiFill($("#es"), "ai/explain", { question: $("#eq").value, mode: "solution", subj: subjOf(q), grade: q.grade });
    $("#eai").disabled = false; $("#eai").textContent = "Nhờ AI giải lại";
  };
  $("#esv").onclick = async () => {
    const type = $("#ey").value;
    const f = QT.readForm(type, $("#ec").value, $("#ea").value);
    if (f.err) return toast(f.err);
    const patch = { id: q.id, question: $("#eq").value, type, choices: f.choices, answer: f.answer, solution: $("#es").value, topic: $("#et").value, level: +$("#ed").value };
    try { await api("bank", { method: "PUT", body: patch }); Object.assign(q, patch, { edited: true }); d.remove(); toast("Đã lưu"); done && done(); } catch (e) { toast(e.message); }
  };
}

// ---------- Tạo bài bằng AI ----------
function genFormHTML(maxCount) {
  return `<div class="row"><div><label>Chủ đề</label><select id="gt">${TOPICS.slice(0, -1).map((t) => `<option>${t}</option>`).join("")}</select></div>
  <div class="auto"><label>Mức độ</label><select id="gd">${mucOptions(2)}</select></div>
  <div class="auto"><label>Dạng</label><select id="gy">${QT.options(isTHPT(), "", ["tron", "Trộn"])}</select></div>
  <div class="auto"><label>Số câu</label><input type="number" id="gn" value="${Math.min(5, maxCount)}" min="1" max="${maxCount}" style="width:80px"></div></div>`;
}

async function generatePage() {
  view().innerHTML = `<div class="top"><h1>Tạo bài tập ${monLop()} bằng AI</h1></div>
  <div class="card"><p class="muted">Gemini tạo bài mới theo chủ đề, lấy các câu có sẵn trong kho làm mẫu.${isTHPT() ? " Với Toán cấp 3, AI giải lại từng câu lần thứ hai và bỏ câu nào hai lần ra đáp số khác nhau." : ""} Kiểm tra lại rồi lưu vào kho để giao cho học sinh.</p>${genFormHTML(10)}
  <label>Yêu cầu thêm (không bắt buộc)</label><input type="text" id="gx" placeholder="${curSubj() === "khtn" ? "vd: câu hỏi giải thích hiện tượng trong nhà bếp" : isTHPT() ? "vd: bài toán tối ưu chi phí, có bảng biến thiên" : "vd: bài toán thực tế về mua bán, giảm giá"}">
  <p></p><button class="btn" id="go">Tạo bài</button></div><div id="out"></div>`;
  $("#go").onclick = async () => {
    const btn = $("#go"); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Gemini đang soạn…';
    try {
      const { items } = await apiStream("ai/generate", { subj: curSubj(), grade: curGrade(), topic: $("#gt").value, level: $("#gd").value, type: $("#gy").value, count: $("#gn").value, extra: $("#gx").value }, { onCount: (n) => { btn.innerHTML = `<span class="spin"></span> Đã soạn ${n} câu…`; } });
      const keep = items.map(() => true);
      const draw = () => {
        $("#out").innerHTML = `<div class="card"><div class="row"><h2>${items.length} câu mới</h2><button class="btn ok auto" id="save">Lưu các câu đã chọn vào kho</button></div>
        <p class="small muted">AI có thể sai: đọc lại từng câu, bấm Sửa để chỉnh đề, phương án, đáp án hoặc lời giải trước khi lưu.</p>${items.map((q, i) => qHTML(q, i, { body: `${choicesPlain(q)}<div class="fb info md"><b>Đáp án:</b> ${answerMd(q)}<br>${md(q.solution)}</div><div class="row" style="margin-top:8px"><label class="small auto" style="margin:0"><input type="checkbox" class="keep" data-i="${i}" ${keep[i] ? "checked" : ""}> Giữ câu này</label><button class="btn sm white auto" data-ged="${i}">Sửa</button>${q.edited ? '<span class="tag ok auto">đã sửa</span>' : ""}</div>` })).join("")}</div>`;
        $$(".keep").forEach((c) => (c.onchange = () => (keep[+c.dataset.i] = c.checked)));
        $$("[data-ged]").forEach((b) => (b.onclick = () => editPicked(items, +b.dataset.ged, draw, { bank: true })));
        $("#save").onclick = async () => {
          const list = items.filter((_, i) => keep[i]);
          if (!list.length) return toast("Chưa chọn câu nào");
          await api("bank", { body: { items: list } }); state.bank = null;
          toast(`Đã lưu ${list.length} câu vào kho`); $("#save").disabled = true;
        };
      };
      draw();
    } catch (e) { toast(e.message, 5000); }
    btn.disabled = false; btn.innerHTML = "Tạo bài";
  };
}

// ---------- Giao bài ----------
async function assignPage() {
  view().innerHTML = loading();
  const [bank, allStu] = await Promise.all([getBank(), getStudents(true)]);
  const students = allStu.filter((s) => !s.status || s.status === "active"); // không giao bài cho tài khoản chờ duyệt / đã khoá
  const picked = [];
  const libDoc = state.giaoDoc; state.giaoDoc = null; // bấm "Giao đề" ở thư viện đề thi
  view().innerHTML = `<div class="top"><h1>Giao bài mới, ${monLop()}</h1></div>
  ${libDoc ? `<div class="card libdoc" id="ld"></div>` : ""}
  <div class="grid g2" style="align-items:start">
  <div>
    <div class="card"><label>Tên bài</label><input type="text" id="title" placeholder="${curSubj() === "khtn" ? "vd: Ôn tập phản ứng hoá học, tuần 1" : isTHPT() ? "vd: Ôn tập cực trị hàm số, tuần 1" : "vd: Ôn tập hệ phương trình, tuần 1"}">
      <label>Lời dặn</label><textarea id="desc" placeholder="Các em làm cẩn thận, trình bày đầy đủ…"></textarea>
      <label>Hạn nộp</label><input type="datetime-local" id="due">
      <label>Cách chấm <span class="small muted" style="font-weight:400">(tích một hoặc cả hai)</span></label>
      <div class="modes">
        <label class="mode"><input type="checkbox" id="g-ai" checked><b>AI chấm ngay</b><span class="small muted">Nộp xong học sinh có điểm và nhận xét liền.</span></label>
        <label class="mode"><input type="checkbox" id="g-tc"><b>Giáo viên chấm</b><span class="small muted">${isTHPT() ? "Trắc nghiệm, đúng/sai, trả lời ngắn" : "Trắc nghiệm"} tự chấm; tự luận thầy cô cho điểm (có nút điền gợi ý của AI).</span></label>
      </div>
      <p class="small muted" style="margin:4px 0 0">Tích cả hai: học sinh có điểm AI ngay, thầy cô chấm lại sau. Hai điểm được lưu và hiện riêng; khi thầy cô đã chấm, <b>điểm thầy cô là điểm chính thức</b>.</p>
      <label>Giao cho</label>${students.length ? `<div><label class="small"><input type="checkbox" id="all"> Chọn tất cả học sinh khối ${curGrade()}</label>${[...students].sort((a, b) => ((b.grade || 9) === curGrade()) - ((a.grade || 9) === curGrade())).map((s) => `<label class="small" style="font-weight:400"><input type="checkbox" class="stu" data-g="${s.grade || 9}" value="${s.id}"> ${esc(s.name)} <span class="small muted">khối ${s.grade || 9}${s.className ? ", " + esc(s.className) : ""}</span></label>`).join("")}</div>` : '<p class="muted">Chưa có học sinh. <a href="#/students">Thêm học sinh</a></p>'}
    </div>
    <div class="card"><h2>Đã chọn <span id="npick">0</span> câu</h2><div id="picked"></div><button class="btn ok" id="send" style="width:100%">Giao bài</button></div>
  </div>
  <div>
    <div class="card"><h3>Giao đề từ Luyện đề</h3><p class="small muted" style="margin-top:0">Chọn một đề có sẵn: cả đề (kèm hình vẽ, đáp án, lời giải và điểm từng câu) được thêm vào bài ở cột bên trái. Học sinh làm như bài giao thường, nộp ảnh cả bài được.</p>
      <div class="row"><select id="exsel"><option value="">Đang tải danh sách đề…</option></select><button class="btn sm auto" id="exadd" disabled>Thêm cả đề</button></div></div>
    <div class="card"><h3>Lấy câu hỏi từ file đề</h3><p class="small muted" style="margin-top:0">Tải lên PDF hoặc ảnh chụp đề (tối đa 10 trang). AI đọc đề, tách từng câu, lấy đáp án và lời giải có trong file (câu nào không có thì AI tự giải); câu có hình được cắt hình từ ảnh chụp. Các câu được thêm vào bài ở cột bên trái để thầy cô <b>xem lại và sửa</b> trước khi giao.</p>
      <div class="row"><label class="btn sm white auto" style="margin:0">Chọn file đề<input type="file" accept="image/*,application/pdf" multiple hidden id="xf"></label><button class="btn sm auto" id="xgo" disabled>AI đọc đề và thêm câu</button></div>
      <div class="pages" id="xp"></div></div>
    <div class="card"><h3>Lấy từ kho (${bank.length} câu)</h3>${bankFilterHTML()}<div class="row" style="margin-top:8px"><button class="btn sm ghost auto" id="rand">Chọn ngẫu nhiên 5 câu theo bộ lọc</button></div></div>
    <div class="card"><h3>Hoặc để AI tạo</h3>${genFormHTML(10)}<p></p><button class="btn sm" id="gen">Tạo và thêm vào bài</button></div>
    <div id="list"></div>
  </div></div>
  <div class="pickbar no-print" id="pbar" hidden><span>Đã chọn <b></b> câu</span><button class="btn sm">Xem lại và giao</button></div>`;
  $("#pbar button").onclick = () => $("#picked").closest(".card").scrollIntoView({ behavior: "smooth", block: "start" });
  // Thẻ "Đã chọn" đang ở trên màn hình thì không cần thanh nhắc
  new IntersectionObserver((es) => $("#pbar")?.classList.toggle("seen", es[es.length - 1].isIntersecting)).observe($("#picked").closest(".card"));
  const drawPicked = () => {
    $("#npick").textContent = $("#pbar b").textContent = picked.length;
    $("#pbar").hidden = !picked.length;
    $("#picked").innerHTML = picked.length ? picked.map((q, i) => `<div class="q"><div class="qh"><b>Câu ${i + 1}</b><span>${QT.isAuto(q) ? `<span class="tag gray">${QT.NAME[q.type].toLowerCase()}</span>` : ""}${q.hasFigure && !q.image ? '<span class="tag warn" title="Đề gốc có hình nhưng chưa có ảnh hình">thiếu hình</span>' : ""}${String(q.id).startsWith("f_") ? '<span class="tag">từ file</span>' : ""}<button class="btn sm white" data-ed="${i}">Sửa</button> <button class="btn sm red" data-rm="${i}">Đóng</button></span></div><div class="md small">${md(q.question.length > 300 ? q.question.slice(0, 300) + "…" : q.question)}</div>${q.image ? `<img class="qimg sm" src="${q.image}">` : ""}${q.answer ? `<div class="small muted md">Đáp án${String(q.id).startsWith("f_") && !q.edited ? (q.answerFrom === "de" ? ' <span class="tag ok">theo đáp án của đề</span>' : ' <span class="tag warn">AI tự giải, cần kiểm tra</span>') : ""}: ${q.type === "dung_sai" ? answerMd(q) : mdi(q.answer.length > 120 ? q.answer.slice(0, 120) + "…" : q.answer)}</div>` : ""}</div>`).join("") : '<p class="muted">Bấm "Thêm" ở các câu bên phải, hoặc tải file đề lên.</p>';
    $$("[data-rm]").forEach((b) => (b.onclick = () => { picked.splice(+b.dataset.rm, 1); drawPicked(); drawList(); }));
    $$("[data-ed]").forEach((b) => (b.onclick = () => editPicked(picked, +b.dataset.ed, () => { drawPicked(); drawList(); })));
  };
  let shown = 20;
  const drawList = () => {
    const f = applyFilter(bank);
    $("#list").innerHTML = f.slice(0, shown).map((q, i) => qHTML(q, i, { label: `#${i + 1}`, body: `${choicesPlain(q)}<button class="btn sm ${picked.includes(q) ? "white" : "ghost"}" data-add="${q.id}" style="margin-top:8px">${picked.includes(q) ? "Đã thêm" : "+ Thêm vào bài"}</button>` })).join("") + (f.length > shown ? `<button class="btn ghost" id="more" style="width:100%">Xem thêm</button>` : "");
    $("#more") && ($("#more").onclick = () => { shown += 20; drawList(); });
    $$("[data-add]").forEach((b) => (b.onclick = () => { const q = bank.find((x) => x.id === b.dataset.add); if (!picked.includes(q)) picked.push(q); drawPicked(); drawList(); }));
  };
  ["#ft", "#fd", "#fy", "#fnf"].forEach((s) => ($(s).onchange = () => { shown = 20; drawList(); }));
  $("#fq").oninput = () => { shown = 20; drawList(); };
  $("#rand").onclick = () => { applyFilter(bank).filter((q) => !picked.includes(q)).sort(() => Math.random() - 0.5).slice(0, 5).forEach((q) => picked.push(q)); drawPicked(); drawList(); };
  $("#all") && ($("#all").onchange = (e) => $$(".stu").forEach((c) => (c.checked = e.target.checked && +c.dataset.g === curGrade())));
  $("#gen").onclick = async () => {
    const b = $("#gen"); b.disabled = true; b.innerHTML = '<span class="spin"></span> Đang tạo…';
    try { const { items } = await apiStream("ai/generate", { subj: curSubj(), grade: curGrade(), topic: $("#gt").value, level: $("#gd").value, type: $("#gy").value, count: $("#gn").value }, { onCount: (n) => { b.innerHTML = `<span class="spin"></span> Đã soạn ${n} câu…`; } }); picked.push(...items); drawPicked(); toast(`Đã thêm ${items.length} câu do AI tạo`); } catch (e) { toast(e.message, 5000); }
    b.disabled = false; b.innerHTML = "Tạo và thêm vào bài";
  };
  // Giao đề từ tab Luyện đề
  api("exams").then((d) => {
    const ex = (d.exams || d).filter((e) => (e.grade || 9) === curGrade() && subjOf(e) === curSubj()), groups = [...new Set(ex.map((e) => e.group))];
    $("#exsel").innerHTML = (ex.length ? '<option value="">– Chọn đề –</option>' : `<option value="">Chưa có đề ${monLop()} trong Luyện đề</option>`) + groups.map((g) => `<optgroup label="${esc(g)}">${ex.filter((e) => e.group === g).map((e) => `<option value="${e.id}">${esc(e.title)} (${e.duration} phút, ${e.questionCount} câu)</option>`).join("")}</optgroup>`).join("");
    $("#exsel").onchange = () => ($("#exadd").disabled = !$("#exsel").value);
  }).catch(() => ($("#exsel").innerHTML = '<option value="">Không tải được danh sách đề</option>'));
  $("#exadd").onclick = async () => {
    const b = $("#exadd"); b.disabled = true; b.innerHTML = '<span class="spin"></span>';
    try {
      const { exam: e } = await api(`exams/${$("#exsel").value}?full=1`);
      const items = await examToQuestions(e);
      picked.push(...items); drawPicked(); drawList();
      if (!$("#title").value.trim()) $("#title").value = "Luyện đề: " + e.title;
      if (!$("#desc").value.trim()) $("#desc").value = items.every(QT.isAuto) ? `Làm trong ${e.duration} phút như thi thật, chọn và điền đáp án ngay trên web.` : `Làm trong ${e.duration} phút như thi thật. Làm ra giấy, ghi rõ Câu 1, Câu 2a… rồi chụp ảnh nộp cả bài.`;
      toast(`Đã thêm ${items.length} câu của ${e.title} (tổng ${items.reduce((a, q) => a + q.points, 0)} điểm)`);
    } catch (err) { toast(err.message, 5000); }
    b.disabled = false; b.textContent = "Thêm cả đề";
  };
  // Tải file đề: AI tách câu hỏi
  const xpages = [];
  const drawX = () => {
    $("#xp").innerHTML = xpages.map((p, k) => `<div class="pg">${p.startsWith("data:application/pdf") ? '<span class="pdfi">PDF</span>' : `<img src="${p}">`}<span class="pgn">${k + 1}</span><div class="pgb"><button data-xr="${k}" title="Bỏ trang">Bỏ</button></div></div>`).join("");
    $$("[data-xr]").forEach((b) => (b.onclick = () => { xpages.splice(+b.dataset.xr, 1); drawX(); }));
    $("#xgo").disabled = !xpages.length;
  };
  $("#xf").onchange = async (ev) => {
    for (const f of [...ev.target.files]) {
      if (xpages.length >= 10) { toast("Tối đa 10 trang"); break; }
      try {
        if (f.type === "application/pdf") { if (f.size > 4_000_000) { toast("File PDF quá 4MB, thầy cô chụp ảnh từng trang nhé"); continue; } xpages.push(await readAsDataURL(f)); }
        else xpages.push(await resizeImage(f, 2000));
      } catch { toast("Không đọc được file " + f.name); }
    }
    ev.target.value = ""; drawX();
  };
  // AI đọc các trang đề (ảnh hoặc PDF), tách câu, cắt hình từ ảnh trang rồi thêm vào bài
  const extractInto = async (pages, name, onCount) => {
    const { items, model } = await apiStream("ai/extract", { subj: curSubj(), grade: curGrade(), pages, name }, { onCount });
    let cut = 0;
    for (const q of items) {
      const src = q.figurePage && pages[q.figurePage - 1];
      if (q.hasFigure && q.figureBox && src && src.startsWith("data:image/")) { try { q.image = await cropImage(src, q.figureBox); cut++; } catch {} }
      delete q.figurePage; delete q.figureBox;
    }
    picked.push(...items); drawPicked(); drawList();
    const fromKey = items.filter((q) => q.answerFrom === "de").length;
    return { items, model, cut, fromKey, noFig: items.filter((q) => q.hasFigure && !q.image).length };
  };
  const ansNote = (r) => r.fromKey === r.items.length ? "Đáp án lấy theo file đề." : r.fromKey ? `${r.fromKey} câu lấy đáp án theo file đề, ${r.items.length - r.fromKey} câu AI tự giải (${r.model}).` : `File không có đáp án, AI tự giải (${r.model}).`;
  $("#xgo").onclick = async () => {
    const b = $("#xgo"); b.disabled = true; b.innerHTML = '<span class="spin"></span> AI đang đọc đề (có thể mất 1–2 phút)…';
    try {
      const r = await extractInto(xpages, undefined, (n) => { b.innerHTML = `<span class="spin"></span> Đã tách được ${n} câu…`; });
      toast(`Đã thêm ${r.items.length} câu từ file${r.cut ? `, cắt được ${r.cut} hình` : ""}. ${ansNote(r)} ${r.noFig ? `${r.noFig} câu có hình cần thầy cô thêm ảnh hình (bấm Sửa). ` : ""}Thầy cô xem lại đáp án trước khi giao nhé.`, 9000);
    } catch (e) { toast(e.message, 6000); }
    b.disabled = !xpages.length; b.textContent = "AI đọc đề và thêm câu";
  };
  if (libDoc) libDocFlow(libDoc, { extractInto, ansNote });
  $("#send").onclick = async () => {
    const studentIds = $$(".stu").filter((c) => c.checked).map((c) => c.value);
    const ga = $("#g-ai").checked, gt = $("#g-tc").checked;
    if (!ga && !gt) return toast("Thầy cô chọn ít nhất một cách chấm (AI hoặc giáo viên) nhé");
    try {
      // Bài giao chỉ lưu ảnh: hình vẽ của câu trong ngân hàng được chuyển thành ảnh trước khi gửi
      const questions = await Promise.all(picked.map(async (q) => (q.figure && !q.image ? { ...q, figure: undefined, image: await svgToPng(window.renderFigure(q.figure)).catch(() => undefined) } : q)));
      await api("assignments", { body: { title: $("#title").value, description: $("#desc").value, grading: ga && gt ? "both" : gt ? "teacher" : "ai", dueAt: $("#due").value ? new Date($("#due").value).toISOString() : null, studentIds, questions } });
      toast("Đã giao bài "); location.hash = "#/assignments";
    } catch (e) { toast(e.message); }
  };
  drawPicked(); drawList();
}

// ---------- Tài liệu, đề thi (giáo viên) và nút "Giao đề" ----------
async function docsPage() {
  const g = curGrade();
  view().innerHTML = `<div class="top"><div><h1>Tài liệu, đề thi</h1><div class="top-sub">${monLop(g)}, đổi môn và khối ở ${isPhone() ? "đầu trang" : "thanh bên trái"}. Bấm <b>Giao đề</b> ở một file: AI đọc đề, tách từng câu, lấy đáp án có sẵn trong file (câu nào không có thì AI tự giải), rồi mở trang Giao bài mới để thầy cô xem lại và giao.</div></div></div>${docsHTML(g)}`;
  bindDocs(g);
}
// Bấm "Giao đề" ở một file trong thư viện: chuyển sang trang Giao bài mới, trang đó đọc file
window.giaoDe = (doc) => {
  state.giaoDoc = doc;
  if (doc.s) setSubj(doc.s);
  if (curGrade() !== doc.g) { setGrade(doc.g); toast(`Đã chuyển sang khối ${doc.g}`); }
  location.hash = "#/assign";
};

// Đọc PDF ngay trên trình duyệt (pdf.js, chỉ tải khi cần) để đổi từng trang thành ảnh:
// AI đọc ảnh trang và trình duyệt cắt được hình vẽ của từng câu từ ảnh đó.
const MAX_X_PAGES = 10; // số trang tối đa mỗi lần AI đọc (giới hạn của /api/ai/extract)
let PDFJS;
async function openPdf(url) {
  if (!PDFJS) {
    PDFJS = await import("/vendor/pdfjs/pdf.min.js");
    PDFJS.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.js";
  }
  return PDFJS.getDocument({ url, wasmUrl: "/vendor/pdfjs/wasm/", isEvalSupported: false }).promise;
}
// Vẽ trang n ra ảnh JPEG, cạnh dài nhất là size px
async function pdfPageImage(pdf, n, size) {
  const page = await pdf.getPage(n);
  const v = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: size / Math.max(v.width, v.height) });
  const c = document.createElement("canvas");
  c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  await page.render({ canvas: c, viewport: vp, background: "#fff" }).promise;
  page.cleanup();
  const url = c.toDataURL("image/jpeg", size > 600 ? 0.85 : 0.7);
  c.width = c.height = 0; // trả bộ nhớ ngay (điện thoại)
  return url;
}

// Thẻ đầu trang Giao bài mới khi đến từ nút "Giao đề": mở file, (chọn trang nếu file dài), AI đọc và thêm câu vào bài
async function libDocFlow(doc, { extractInto, ansNote }) {
  const box = $("#ld");
  const set = (html) => {
    if (!document.contains(box)) return false; // thầy cô đã rời trang
    box.innerHTML = `<div class="ldh"><div><span class="small muted">Đề từ thư viện, ${monLop(doc.g, subjOf(doc.s))}</span><h3>${esc(doc.t)}</h3></div><a class="btn sm white auto" href="#/tailieu">Chọn đề khác</a></div>${html}`;
    return true;
  };
  const wait = (msg) => set(`<p class="ldst"><span class="spin"></span> ${msg}</p>`);
  if (!$("#title").value.trim()) $("#title").value = doc.t.slice(0, 120);
  if (!$("#desc").value.trim()) $("#desc").value = "Làm ra giấy, ghi rõ Câu 1, Câu 2a… rồi chụp ảnh nộp cả bài.";
  wait(`Đang mở file${doc.n ? ` (${doc.n} trang)` : ""}…`);
  let pdf;
  try { pdf = await openPdf(doc.f); } catch (e) {
    return set(`<p class="fb bad">Không mở được file này trên trình duyệt (${esc(e.message || "lỗi không rõ")}). Thầy cô bấm Tải về rồi dùng "Lấy câu hỏi từ file đề" ở dưới nhé.</p>`);
  }
  const n = pdf.numPages, all = Array.from({ length: n }, (_, i) => i + 1);
  const thumbs = {};
  const run = async (nums) => {
    try {
      const pages = [];
      for (const [i, k] of nums.entries()) { if (!wait(`Đang chuẩn bị trang ${i + 1}/${nums.length}…`)) return; pages.push(await pdfPageImage(pdf, k, 2000)); }
      if (!wait(`AI đang đọc ${nums.length} trang, tách từng câu và lấy đáp án (có thể mất 1–2 phút)…`)) return;
      const r = await extractInto(pages, doc.t, (n) => wait(`AI đang đọc ${nums.length} trang, đã tách được <b>${n} câu</b>…`));
      set(`<div class="fb ok">Đã thêm <b>${r.items.length} câu</b> vào bài${r.cut ? `, cắt được ${r.cut} hình` : ""}. ${esc(ansNote(r))}${r.noFig ? ` ${r.noFig} câu có hình chưa cắt được, thầy cô bấm Sửa để thêm ảnh hình.` : ""}</div>
        <div class="row" style="margin-top:10px"><span class="small muted">Xem lại từng câu ở mục <a href="#picked" id="ldsee">Đã chọn</a>, chọn học sinh, hạn nộp rồi bấm Giao bài.</span>${n > MAX_X_PAGES ? `<button class="btn sm white auto" id="ldmore">Đọc thêm trang khác</button>` : ""}</div>`);
      $("#ldsee").onclick = (e) => { e.preventDefault(); $("#picked").scrollIntoView({ behavior: "smooth", block: "start" }); };
      $("#ldmore") && ($("#ldmore").onclick = () => choose([]));
    } catch (e) {
      if (!set(`<p class="fb bad">${esc(e.message)}</p><button class="btn sm" id="ldre">Thử lại</button>`)) return;
      $("#ldre").onclick = () => (n > MAX_X_PAGES ? choose(nums) : run(nums));
    }
  };
  // File dài hơn 10 trang: thầy cô chọn trang (ảnh thu nhỏ hiện dần khi cuộn tới)
  const choose = (start) => {
    const sel = new Set(start);
    set(`<p class="small" style="margin:8px 0">File có <b>${n} trang</b>, mỗi lần AI đọc được tối đa ${MAX_X_PAGES} trang. Bấm vào trang để chọn trang đề, chọn thêm cả trang đáp án (nếu có) để AI lấy đáp án theo đề.</p>
      <div class="row ldpick"><span class="small auto">Chọn nhanh từ trang</span><input type="number" id="ld1" min="1" max="${n}" value="1"><span class="small auto">đến</span><input type="number" id="ld2" min="1" max="${n}" value="${Math.min(n, MAX_X_PAGES)}"><button class="btn sm white auto" id="ldr">Chọn</button></div>
      <div class="pages ldpages" id="ldp">${all.map((k) => `<button type="button" class="pg" data-p="${k}" aria-label="Trang ${k}">${thumbs[k] ? `<img src="${thumbs[k]}" alt="">` : ""}<span class="pgn">${k}</span></button>`).join("")}</div>
      <div class="row" style="margin-top:10px"><button class="btn auto" id="ldgo"></button><span class="small muted auto" id="ldc"></span></div>`);
    const sync = () => {
      $$("#ldp .pg").forEach((b) => { const on = sel.has(+b.dataset.p); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      $("#ldgo").textContent = sel.size ? `AI đọc ${sel.size} trang đã chọn` : "Chọn trang để AI đọc";
      $("#ldgo").disabled = !sel.size;
      $("#ldc").textContent = sel.size ? "Trang " + [...sel].sort((a, b) => a - b).join(", ") : "";
    };
    $$("#ldp .pg").forEach((b) => (b.onclick = () => {
      const k = +b.dataset.p;
      if (sel.has(k)) sel.delete(k); else if (sel.size >= MAX_X_PAGES) return toast(`Mỗi lần AI đọc tối đa ${MAX_X_PAGES} trang`); else sel.add(k);
      sync();
    }));
    $("#ldr").onclick = () => {
      const a = Math.max(1, Math.min(n, +$("#ld1").value || 1)), b = Math.max(a, Math.min(n, +$("#ld2").value || a));
      sel.clear();
      for (let k = a; k <= b && sel.size < MAX_X_PAGES; k++) sel.add(k);
      if (b - a + 1 > MAX_X_PAGES) toast(`Đã chọn ${MAX_X_PAGES} trang đầu (trang ${a}–${a + MAX_X_PAGES - 1})`);
      sync();
      $(`#ldp [data-p="${a}"]`).scrollIntoView({ block: "nearest" });
    };
    $("#ldgo").onclick = () => run([...sel].sort((a, b) => a - b));
    sync();
    // Ảnh thu nhỏ: vẽ lần lượt từng trang khi trang đó cuộn tới
    const queue = [];
    let busy = false;
    const pump = async () => {
      if (busy) return;
      busy = true;
      while (queue.length) {
        const el = queue.shift();
        if (!document.contains(el) || el.querySelector("img")) continue;
        const k = +el.dataset.p;
        try { thumbs[k] = thumbs[k] || (await pdfPageImage(pdf, k, 240)); el.insertAdjacentHTML("afterbegin", `<img src="${thumbs[k]}" alt="">`); } catch {}
      }
      busy = false;
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); pump(); } }), { root: $("#ldp"), rootMargin: "300px" });
    $$("#ldp .pg").forEach((b) => b.querySelector("img") || io.observe(b));
  };
  if (n <= MAX_X_PAGES) run(all);
  else choose(all.slice(0, MAX_X_PAGES));
}

// Vẽ hình đề (SVG) ra ảnh PNG để lưu kèm câu hỏi trong bài giao
function svgToPng(svg, scale = 2) {
  return new Promise((res, rej) => {
    if (!/xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 400, h = img.naturalHeight || 300;
      const c = document.createElement("canvas"); c.width = w * scale; c.height = h * scale;
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      let out = c.toDataURL("image/png");
      if (out.length > 550_000) out = c.toDataURL("image/jpeg", 0.85);
      res(out);
    };
    img.onerror = rej;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}
// Đổi một đề Luyện đề thành các câu của bài giao (mỗi câu của đề = một câu, các ý a, b, c gộp chung)
async function examToQuestions(e) {
  const out = [];
  for (const s of e.sections) for (const q of s.questions) {
    const auto = QT.isAuto(q);
    const parts = q.parts || [];
    const question = (q.stem || "") + parts.map((p) => `\n\n**${p.label})** ${p.text}${p.points ? ` *(${String(p.points).replace(".", ",")} điểm)*` : ""}`).join("");
    const answer = parts.length ? parts.filter((p) => p.answer).map((p) => `${p.label}) ${p.answer}`).join("; ") : q.answer || "";
    const solution = parts.length ? parts.map((p) => `**${p.label})**\n\n${p.solution || ""}`).join("\n\n") : q.solution || "";
    let image;
    if (q.figure) { try { image = await svgToPng(window.renderFigure(q.figure)); } catch {} }
    out.push({ id: `ex_${e.id}_${out.length}`, question: question.trim(), type: auto ? q.type : "tu_luan", choices: auto ? q.choices || [] : [], answer, solution, grade: e.grade,
      topic: "", level: q.level, hasFigure: !!q.figure && !image, image, points: q.points || 1, source: `${e.title} – Câu ${q.num}` });
  }
  return out;
}

// Cắt hình từ ảnh trang đề theo khung [ymin, xmin, ymax, xmax] (thang 0–1000) do AI trả về
function cropImage(src, box, max = 900) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const pad = 10;
      const y0 = Math.max(0, box[0] - pad) / 1000 * img.height, x0 = Math.max(0, box[1] - pad) / 1000 * img.width;
      const y1 = Math.min(1000, box[2] + pad) / 1000 * img.height, x1 = Math.min(1000, box[3] + pad) / 1000 * img.width;
      const w = x1 - x0, h = y1 - y0;
      if (w < 20 || h < 20) return rej(new Error("khung hình quá nhỏ"));
      const k = Math.min(1, max / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.round(w * k); c.height = Math.round(h * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, x0, y0, w, h, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = rej;
    img.src = src;
  });
}

// Sửa một câu trong bài sắp giao (không đụng tới kho)
function editPicked(picked, i, done, opts = {}) {
  const q = picked[i];
  let image = q.image || "";
  const d = document.createElement("div");
  d.className = "badge-pop";
  d.innerHTML = `<div class="card" style="max-width:720px;width:95%;text-align:left;max-height:90vh;overflow:auto"><h2>Sửa câu ${i + 1}</h2>
    <label>Đề bài</label><textarea id="pq" style="min-height:120px">${esc(q.question)}</textarea>
    <div class="row"><div><label>Dạng</label><select id="py">${QT.options(isTHPT(q.grade), q.type)}</select></div>
      <div class="auto"><label>Điểm</label><input type="number" id="pp" step="0.25" min="0.25" value="${q.points || 1}" style="width:90px"></div></div>
    <div id="pcw"><label>Các phương án hoặc các ý (mỗi dòng một phương án, không ghi "A." hay "a)")</label><textarea id="pc" style="min-height:90px">${esc((q.choices || []).join("\n"))}</textarea></div>
    <label>Đáp án <span class="small muted" style="font-weight:400" id="pah"></span></label><input type="text" id="pa" value="${esc(q.answer || "")}">
    <label>Lời giải</label><textarea id="ps" style="min-height:140px">${esc(q.solution || "")}</textarea>
    <label>Hình vẽ ${q.figureNote ? `<span class="small muted" style="font-weight:400">(AI mô tả: ${esc(q.figureNote)})</span>` : ""}</label>
    <div id="pim"></div>
    <div class="row"><label class="btn sm white auto" style="margin:0">${image ? "Thay ảnh hình" : "Thêm ảnh hình"}<input type="file" accept="image/*" hidden id="pif"></label><button class="btn sm white auto" id="pir">Bỏ ảnh hình</button></div>
    <p class="small muted">Công thức viết trong $...$, ví dụ $x^2 - 5x + 6 = 0$. ${opts.bank ? "" : "Sửa ở đây chỉ áp dụng cho bài giao này."}</p>
    <div class="md small" id="pv"></div>
    <div class="row"><button class="btn ok auto" id="psv">Lưu</button><button class="btn ghost auto" id="pai">Nhờ AI giải lại</button><button class="btn white auto" id="pcl">Huỷ</button></div></div>`;
  document.body.appendChild(d);
  const drawImg = () => { $("#pim").innerHTML = image ? `<img class="qimg" src="${image}">` : '<span class="small muted">Chưa có ảnh hình.</span>'; $("#pir").style.display = image ? "" : "none"; };
  const hasOpts = () => ["trac_nghiem", "dung_sai"].includes($("#py").value);
  const prev = () => { $("#pv").innerHTML = `<div class="fb info"><b>Xem trước:</b> ${md($("#pq").value)}${hasOpts() ? $("#pc").value.split("\n").filter((x) => x.trim()).map((c, k) => `<div>${$("#py").value === "dung_sai" ? "abcd"[k] + ")" : "ABCD"[k] + "."} ${mdi(c)}</div>`).join("") : ""}<div><b>Đáp án:</b> ${mdi($("#pa").value)}</div>${md($("#ps").value)}</div>`; };
  const ty = () => { $("#pcw").style.display = hasOpts() ? "" : "none"; $("#pah").textContent = `(${QT.HELP[$("#py").value]})`; };
  drawImg(); prev(); ty();
  if (opts.bank) { $("#pp").parentElement.style.display = "none"; $("#pim").previousElementSibling.style.display = $("#pim").style.display = $("#pif").closest(".row").style.display = "none"; }
  $("#py").onchange = () => { ty(); prev(); }; ["#pq", "#pc", "#pa", "#ps"].forEach((id) => ($(id).oninput = prev));
  $("#pif").onchange = async (ev) => { if (ev.target.files[0]) { image = await resizeImage(ev.target.files[0], 900); drawImg(); } };
  $("#pir").onclick = () => { image = ""; drawImg(); };
  $("#pcl").onclick = () => d.remove();
  $("#pai").onclick = async () => {
    $("#pai").disabled = true; $("#pai").innerHTML = '<span class="spin"></span>';
    await aiFill($("#ps"), "ai/explain", { question: $("#pq").value + (q.figureNote ? "\nHình vẽ: " + q.figureNote : ""), mode: "solution", subj: subjOf(q), grade: q.grade });
    $("#pai").disabled = false; $("#pai").textContent = "Nhờ AI giải lại";
  };
  $("#psv").onclick = () => {
    const type = $("#py").value;
    const f = QT.readForm(type, $("#pc").value, $("#pa").value);
    if (f.err) return toast(f.err);
    picked[i] = { ...q, question: $("#pq").value, type, choices: f.choices, answer: f.answer, solution: $("#ps").value, points: Math.max(0.25, +$("#pp").value || 1), image: image || undefined, edited: true };
    d.remove(); done && done();
  };
}

const GRADING_TAG = {
  ai: '<span class="tag">AI chấm</span>',
  teacher: '<span class="tag warn">GV chấm</span>',
  both: '<span class="tag">AI chấm</span> <span class="tag warn">GV chấm lại</span>',
};
const gradingOf = (a) => (a.grading === "teacher" || a.grading === "both" ? a.grading : "ai");

async function assignmentsPage(id) {
  view().innerHTML = loading();
  const [list, students] = await Promise.all([api("assignments"), getStudents()]);
  const name = (sid) => students.find((s) => s.id === sid)?.name || "(đã xoá)";
  const items = id ? list.filter((a) => a.id === id) : list;
  view().innerHTML = `<div class="top"><h1>${id ? "Chi tiết bài giao" : "Bài đã giao"}</h1><a class="btn" href="#/assign">Giao bài mới</a></div>
  ${!items.length ? '<div class="card empty">Chưa có bài nào</div>' : items.map((a) => {
    const done = a.studentIds.filter((s) => a.status[s]).length;
    return `<div class="card"><div class="row asg-h"><div><h2 style="margin:0">${esc(a.title)}</h2><div class="small muted">${GRADING_TAG[gradingOf(a)]} ${SUBJ[subjOf(a)].name}, ${a.questionCount} câu, giao ${fmtDate(a.createdAt)}${a.dueAt ? ", hạn " + fmtDate(a.dueAt) : ""}</div></div><div class="auto"><span class="tag ${done === a.studentIds.length ? "ok" : "warn"}">${done}/${a.studentIds.length} đã nộp</span> <button class="btn sm red" data-del="${a.id}">Xoá bài</button></div></div>
    ${a.description ? `<p class="small">${esc(a.description)}</p>` : ""}
    <div class="progress" style="margin:10px 0"><div style="width:${(done / a.studentIds.length) * 100}%"></div></div>
    <table class="tcards sub-t">${a.studentIds.map((sid) => { const s = a.status[sid]; return `<tr><td>${esc(name(sid))}</td><td>${s ? `${s.aiScore != null ? `<span class="tag ${s.reviewed ? "gray" : s.aiScore >= 8 ? "ok" : s.aiScore >= 5 ? "warn" : "bad"}" title="Điểm AI chấm">AI ${s.aiScore}</span> ` : ""}${s.teacherScore != null ? `<span class="tag ${s.teacherScore >= 8 ? "ok" : s.teacherScore >= 5 ? "warn" : "bad"}" title="Điểm giáo viên chấm (chính thức)">GV ${s.teacherScore}</span> ` : ""}<span class="small muted">nộp ${fmtDate(s.submittedAt)}</span> ${s.pages ? `<span class="tag gray">${s.pages} trang</span> ` : ""}${s.running ? '<span class="tag">AI đang chấm</span>' : ""}${s.pending ? '<span class="tag warn">cần GV chấm</span>' : ""}${s.reviewed && gradingOf(a) === "ai" ? '<span class="tag ok">GV đã xem</span>' : ""}` : '<span class="tag gray">Chưa làm</span>'}</td><td>${s ? `<a class="btn sm ${s.pending ? "" : "ghost"}" href="#/review/${a.id}/${sid}">${s.pending ? "Chấm bài" : "Xem bài làm"}</a>` : ""}</td></tr>`; }).join("")}</table></div>`;
  }).join("")}`;
  $$("[data-del]").forEach((b) => (b.onclick = async () => { if (!confirm("Xoá bài này và toàn bộ bài làm của học sinh?")) return; await api("assignments/" + b.dataset.del, { method: "DELETE" }); assignmentsPage(); }));
  sweepAssigns(items, () => assignmentsPage(id));
}

async function reviewPage(aid, sid) {
  view().innerHTML = loading();
  const [{ assignment: a, submission: sub, pages }, students] = await Promise.all([api(`assignments/${aid}?student=${sid}`), getStudents()]);
  const gmode = gradingOf(a), tmode = gmode === "teacher";
  const aiG = sub.ai?.grading || [];
  const stu = students.find((s) => s.id === sid);
  if (!sub) { view().innerHTML = '<div class="card empty">Học sinh chưa nộp bài.</div>'; return; }
  view().innerHTML = `<div class="top"><h1>${esc(stu?.name)} – ${esc(a.title)}</h1><div>${sub.ai ? `<span class="tag ${sub.reviewed ? "gray" : ""}" style="font-size:16px">AI: ${sub.ai.score}</span> ` : ""}${sub.reviewed ? `<span class="tag ok" style="font-size:18px">GV: ${sub.finalScore ?? sub.score} / 10</span>` : `<span class="tag warn">GV chưa chấm</span>`}</div></div>
  <p class="muted small">Nộp lúc ${fmtDate(sub.submittedAt)} ${sub.late ? '<span class="tag bad">nộp muộn</span>' : ""}${window.Proctor ? " " + Proctor.summary(sub) : ""}. ${sub.reviewed
    ? "Thầy cô đã chấm bài này; có thể sửa lại." : tmode
    ? "<b>Chế độ giáo viên chấm:</b> trắc nghiệm đã tự chấm, các câu tự luận chờ thầy cô cho điểm (0–1 mỗi câu). Có thể bấm “AI chấm gợi ý” rồi sửa lại."
    : gmode === "both" ? "<b>AI chấm + giáo viên chấm:</b> học sinh đã thấy điểm AI. Ô điểm bên dưới đang điền sẵn điểm AI, thầy cô sửa lại rồi bấm Lưu; điểm thầy cô là điểm chính thức, điểm AI vẫn được giữ để so sánh."
    : "AI đã chấm sơ bộ; thầy cô có thể sửa điểm từng câu (0–1) và nhận xét. Khi lưu, điểm thầy cô là điểm chính thức, điểm AI vẫn được giữ."}</p>
  ${sub.running ? `<div class="fb warn small">AI đang ${tmode ? "tách bài theo từng câu" : "chấm bài này"}, thầy cô tải lại trang sau ít phút để xem. Nếu thầy cô chấm và lưu ngay bây giờ thì điểm thầy cô được giữ, AI dừng chấm.</div><p></p>` : ""}
  ${sub.pageCount ? `<div class="fb info small">Học sinh nộp cả bài bằng ${sub.pageCount} trang ảnh. ${sub.running ? "Thầy cô xem ảnh bên dưới." : sub.splitError ? "AI chưa tách được bài theo câu (" + esc(sub.splitError) + "), thầy cô xem ảnh bên dưới để chấm." : "AI đã tách bài làm theo từng câu (chép lại bên dưới mỗi câu, kèm số trang) để thầy cô đối chiếu với ảnh gốc."}</div><p></p>` : ""}
  ${pagesHTML(pages, "Ảnh bài làm của học sinh")}
  ${a.questions.map((q, i) => {
    const ans = sub.answers[i] || {}, g = sub.grading[i] || {};
    return qHTML(q, i, { body: `${choicesHTML(q, ans.choice, { answer: q.answer })}
      ${!QT.isAuto(q) ? `<div class="fb info"><b>Bài làm${ans.fromWhole ? " (AI chép lại từ ảnh)" : ""}:</b>${pageTags(ans)}<div class="md">${md(ans.text || (ans.fromWhole ? "(xem ảnh bài làm ở trên)" : "(không gõ chữ)"))}</div>${ans.image ? `<img class="thumb" src="${ans.image}">` : ""}</div>` : ans.fromWhole && ans.choice ? `<div class="small muted">AI đọc từ ảnh: ${esc(ans.choice)}${pageTags(ans)}</div>` : ""}
      <details><summary class="small" style="cursor:pointer;color:var(--brand)">Đáp án tham khảo</summary><div class="md small"><b>${answerMd(q)}</b><br>${md(q.solution)}</div></details>
      ${!QT.isAuto(q) && aiG[i] && !aiG[i].pending && sub.reviewed ? `<div class="fb info small md"><b>AI chấm: ${aiG[i].score}</b>${aiG[i].score !== g.score ? " (khác điểm thầy cô)" : ""}${aiG[i].feedback ? ` – ${md(aiG[i].feedback)}` : ""}</div>` : ""}
      <div class="row" style="margin-top:8px"><div class="auto"><label>Điểm (0–1) ${g.pending ? '<span class="tag warn">chờ chấm</span>' : ""}</label><div class="qsrow"><input type="number" step="0.25" min="0" max="1" class="gs" value="${g.score ?? 0}" style="width:80px">${[0, 0.5, 1].map((v) => `<button class="btn sm white qs" data-v="${v}">${v}</button>`).join("")}</div></div><div><label>Nhận xét ${g.suggested ? '<span class="tag">AI gợi ý</span>' : g.ai ? '<span class="tag">AI</span>' : ""}</label><textarea class="gf" style="min-height:60px">${esc(g.feedback || "")}</textarea></div></div>` });
  }).join("")}
  <div class="card"><label>Nhận xét chung</label><textarea id="cm">${esc(sub.comment || "")}</textarea>
  <div class="row"><button class="btn ok auto" id="save">Lưu chấm điểm</button><button class="btn white auto" id="redo">Cho làm lại</button><button class="btn ghost auto" id="aig"${sub.running ? " disabled" : ""}>AI chấm gợi ý</button><button class="btn ghost auto" id="ai">AI viết nhận xét chung</button></div></div>`;
  bindPages(pages);
  $$(".qs").forEach((b) => (b.onclick = () => { b.parentElement.querySelector(".gs").value = b.dataset.v; }));
  $("#aig").onclick = async () => {
    if (!confirm("Nhờ AI chấm gợi ý toàn bộ các câu? Điểm/nhận xét đang nhập (chưa lưu) sẽ được thay bằng gợi ý của AI.")) return;
    const b = $("#aig"); b.disabled = true; b.innerHTML = '<span class="spin"></span> AI đang chấm…';
    try {
      const r = await api(`assignments/${aid}`, { method: "PUT", body: { studentId: sid, aiGrade: true } });
      if (sub.reviewed) { // giữ trang, chỉ điền gợi ý vào ô để thầy cô so sánh rồi lưu
        (r.ai?.grading || []).forEach((g, i) => { if ($$(".gs")[i] && !g.pending) { $$(".gs")[i].value = g.score; $$(".gf")[i].value = g.feedback || ""; } });
        toast("Đã điền điểm AI vào các ô, thầy cô sửa rồi bấm Lưu nhé"); b.disabled = false; b.textContent = "AI chấm gợi ý";
      } else { toast("AI đã chấm gợi ý, thầy cô kiểm tra rồi bấm Lưu nhé"); reviewPage(aid, sid); }
    }
    catch (e) { toast(e.message, 5000); b.disabled = false; b.textContent = "AI chấm gợi ý"; }
  };
  $("#save").onclick = async () => {
    const grading = $$(".gs").map((x, i) => ({ score: +x.value, feedback: $$(".gf")[i].value }));
    await api(`assignments/${aid}`, { method: "PUT", body: { studentId: sid, grading, comment: $("#cm").value } });
    toast("Đã lưu"); reviewPage(aid, sid);
  };
  $("#redo").onclick = async () => { if (!confirm("Xoá bài làm này để học sinh làm lại?")) return; await api(`assignments/${aid}?student=${sid}`, { method: "DELETE" }); location.hash = "#/assignments/" + aid; };
  $("#ai").onclick = async () => {
    $("#ai").disabled = true;
    try {
      const sum = a.questions.map((q, i) => `Câu ${i + 1} (${q.topic}): điểm ${sub.grading[i]?.score}, nhận xét: ${sub.grading[i]?.feedback}`).join("\n");
      await aiFill($("#cm"), "ai/chat", { messages: [{ role: "user", text: `Viết nhận xét chung ngắn gọn (3-5 câu), động viên, cho học sinh ${stu?.name} sau bài "${a.title}". Nêu điểm mạnh, phần cần ôn lại và gợi ý luyện tập. Kết quả từng câu:\n${sum}` }] });
    } catch (e) { toast(e.message); }
    $("#ai").disabled = false;
  };
}

// ---------- Trang học sinh ----------
async function studentHome() {
  const v = view(); v.innerHTML = loading(); // giữ đúng khung của lần mở này: tải xong muộn thì không đè lên trang vừa chuyển sang
  const [me, list] = await Promise.all([api("me"), api("assignments")]);
  const st = me.stats || { xp: 0, streak: 0, badges: [] };
  const L = LEVEL(st.xp);
  for (const a of list) if (a.submitted?.running) { // vừa chấm xong mà máy chủ còn trả bản cũ thì lấy điểm trong máy
    const x = Cham.fresh("assignments/" + a.id);
    if (x) a.submitted = { ...a.submitted, running: false, score: x.score, aiScore: x.ai?.score ?? null, waiting: x.waitingTeacher };
  }
  const todo = list.filter((a) => !a.submitted), done = list.filter((a) => a.submitted);
  const weak = Object.entries(st.topics || {}).filter(([, v]) => v.n >= 3).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n).slice(0, 3);
  // Chủ đề thuộc môn nào: tên chương hai môn trong cùng khối không trùng nhau (trừ "Khác")
  const monOf = (t) => (gInfo(curGrade(), "khtn").topics.includes(t) && !gInfo(curGrade(), "toan").topics.includes(t) ? "khtn" : "toan");
  const book = (st.wrong || []).filter((w) => subjOf(w.s) === curSubj()), due = book.filter((w) => w.d <= Date.now()).length;
  const ed = examDay(curGrade());
  v.innerHTML = `<div class="top"><h1>Chào ${esc(state.me.name)}</h1><div class="row hq">${can("exams") ? '<a class="btn ghost auto" href="#/exams">Luyện đề</a>' : ""}${can("practice") ? '<a class="btn auto" href="#/practice">Luyện tập</a>' : ""}</div></div>
  <dl class="sumrow${ed ? " five" : ""}">
    ${ed ? `<div><dt>${ed.name}</dt><dd>${ed.left ? `${ed.left}<small> ngày nữa</small>` : "Đang thi"}</dd><div class="small muted">Dự kiến ${ed.days}</div></div>` : ""}
    <div><dt>Cấp ${L.lv}</dt><dd>${st.xp}<small> XP</small></dd><div class="progress" title="Còn ${L.need - L.cur} XP lên cấp ${L.lv + 1}"><div style="width:${(L.cur / L.need) * 100}%"></div></div></div>
    <div><dt>Ngày học liên tiếp</dt><dd>${st.streak}</dd></div>
    <div><dt>Câu luyện tập đúng</dt><dd>${st.correct || 0}<small> / ${st.practiced || 0}</small></dd></div>
    <div class="${todo.length ? "alert" : ""}"><dt>Bài cần làm</dt><dd>${todo.length}</dd></div>
  </dl>
  <div class="grid g2">
    <div class="card"><h2>Bài thầy cô giao</h2>${!list.length ? '<div class="empty">Chưa có bài nào. Vào Luyện tập để tích XP nhé!</div>' : ""}
      ${todo.map((a) => { const late = a.dueAt && Date.now() > new Date(a.dueAt); return `<div class="q"><div class="qh"><b>${esc(a.title)}</b><span class="tag ${late ? "bad" : "warn"}">${late ? "Quá hạn" : "Chưa làm"}</span></div><div class="small muted">${SUBJ[subjOf(a)].name}, ${a.questionCount} câu${a.dueAt ? ", hạn " + fmtDate(a.dueAt) : ""}</div><a class="btn sm" style="margin-top:8px" href="#/do/${a.id}">Làm bài</a></div>`; }).join("")}
      ${done.map((a) => `<div class="q"><div class="qh"><b>${esc(a.title)}</b>${a.submitted.running ? '<span class="tag"><span class="spin"></span> AI đang chấm</span>' : a.submitted.score == null ? '<span class="tag warn">Chờ thầy cô chấm</span>' : `<span>${a.submitted.teacherScore != null ? `<span class="tag ok">${a.submitted.teacherScore} điểm</span>${a.submitted.aiScore != null ? ` <span class="tag gray">AI ${a.submitted.aiScore}</span>` : ""}` : `<span class="tag ok">${a.submitted.score} điểm</span>${a.submitted.waiting ? ' <span class="tag warn">chờ thầy cô chấm lại</span>' : ""}`}</span>`}</div><a class="btn sm ghost" href="#/do/${a.id}">${a.submitted.running ? "Xem bài đã nộp" : "Xem kết quả"}</a></div>`).join("")}
    </div>
    <div>
      ${book.length && can("practice") ? `<div class="card"><h2>Sổ lỗi sai</h2><p style="margin-top:0">${due ? `Em có <b>${due} câu</b> làm sai cần làm lại${book.length > due ? `, ${book.length - due} câu khác đang hẹn ngày` : ""}.` : `Hôm nay chưa có câu nào đến hẹn. ${book.length} câu đang chờ làm lại lần nữa.`}</p><div class="row">${due ? '<a class="btn sm auto" href="#/loisai/lam">Làm lại ngay</a>' : ""}<a class="btn sm ghost auto" href="#/loisai">Xem sổ</a></div></div>` : ""}
      <div class="card"><h2>Huy hiệu</h2><div class="badge-grid">${Object.entries(BADGES).map(([k, [i, n]]) => `<div class="badge-tile ${st.badges?.includes(k) ? "earned" : "locked"}"><div class="bi">${i}</div><div class="small">${n}</div></div>`).join("")}</div></div>
      ${weak.length ? `<div class="card"><h2>Nên ôn thêm</h2>${weak.map(([t, v]) => `<div style="margin:8px 0"><div class="row"><span>${esc(t)} <small class="muted">${SUBJ[monOf(t)].short}</small></span><span class="auto small">${v.c}/${v.n} đúng</span></div><div class="progress"><div style="width:${(v.c / v.n) * 100}%"></div></div></div>`).join("")}<div class="row"><a class="btn sm auto" data-mon="${monOf(weak[0][0])}" href="#/practice/${encodeURIComponent(weak[0][0])}">Luyện chủ đề yếu nhất</a><a class="btn sm ghost auto" data-mon="${monOf(weak[0][0])}" href="#/kienthuc/${encodeURIComponent(weak[0][0])}">Xem lại kiến thức</a></div></div>` : ""}
      ${can("rank") ? `<div class="card"><h2>Top lớp</h2>${leaderTable(me.leaderboard.slice(0, 5))}</div>` : ""}
    </div>
  </div>`;
  for (const a of done) if (a.submitted.running) Cham.watch(doneJob(a, a.submitted.submittedAt), studentHome);
}
// Bài giao đang chờ AI chấm, để chambai.js theo dõi
const doneJob = (a, at) => ({ path: "assignments/" + a.id, title: a.title, link: "#/do/" + a.id, at });

async function rankPage() {
  view().innerHTML = loading();
  const me = await api("me");
  view().innerHTML = `<div class="top"><h1>Bảng xếp hạng</h1></div><div class="card">${leaderTable(me.leaderboard)}<p class="small muted">Tích XP bằng cách luyện tập mỗi ngày, làm bài được giao và giữ chuỗi ngày học liên tiếp.</p></div>`;
}

async function doPage(aid) {
  view().innerHTML = loading();
  const { assignment: a, submission: sub, draft, pages: oldPages } = await api("assignments/" + aid);
  workOn(subjOf(a));
  if (sub) return showResult(a, (sub.running && Cham.fresh("assignments/" + aid)) || sub, oldPages);
  focusMode(true);
  const pages = [];
  const answers = a.questions.map((_, i) => ({ text: draft?.answers?.[i]?.text || "", choice: draft?.answers?.[i]?.choice || "", image: "" }));
  view().innerHTML = `<div class="top"><h1>${esc(a.title)}</h1><span><span class="tag bad" id="lv" hidden></span> <span class="tag">${a.questions.length} câu</span></span></div>
  <p class="fb warn small proctor-note">Trong lúc làm bài, mỗi lần em rời khỏi trang (chuyển tab, mở ứng dụng khác) đều được ghi lại và gửi kèm bài nộp cho thầy cô. Bấm chọn ảnh hoặc chụp ảnh bài làm thì không tính.</p>
  ${a.description ? `<div class="fb info">${esc(a.description)}</div><p></p>` : ""}
  <div class="card whole">
    <div class="row"><div><h3 style="margin:0">Nộp cả bài</h3><div class="small muted">Làm hết ra giấy rồi chụp tất cả các trang một lần (tối đa 12 trang, ảnh hoặc PDF). ${gradingOf(a) === "teacher" ? "Hệ thống tự tách bài theo từng câu để thầy cô chấm." : gradingOf(a) === "both" ? "AI tự tách bài theo từng câu và chấm, có điểm web báo cho em; sau đó thầy cô chấm lại." : "AI tự tách bài theo từng câu và chấm, có điểm web báo cho em."} Nhớ ghi rõ “Câu 1, Câu 2…” trên giấy nhé.</div></div>
    <label class="btn auto" style="margin:0">Thêm trang<input type="file" accept="image/*,application/pdf" multiple hidden id="wf"></label></div>
    <div class="pages" id="wp"></div>
  </div>
  <p class="small muted">Hoặc làm từng câu ngay bên dưới: gõ lời giải (công thức kiểu $x^2$) hoặc chụp ảnh riêng từng câu. Câu trắc nghiệm${a.questions.some((q) => q.type === "dung_sai" || q.type === "tra_loi_ngan") ? ", đúng/sai, trả lời ngắn" : ""} thì chọn hoặc điền đáp án ngay trên web. Bài được tự lưu nháp. ${gradingOf(a) === "teacher" ? "<b>Bài này thầy cô chấm</b>, em sẽ thấy điểm khi thầy cô chấm xong." : gradingOf(a) === "both" ? "<b>Bài này AI chấm trước, sau đó thầy cô chấm lại</b>; điểm thầy cô là điểm chính thức." : ""}</p>
  ${a.questions.map((q, i) => qHTML(q, i, { body: QT.isAuto(q) ? `${choicesHTML(q, answers[i].choice)}<div class="row ktr">${ktBtn(i)}</div>` : `<textarea class="ans" data-i="${i}" placeholder="Trình bày lời giải…">${esc(answers[i].text)}</textarea><div class="prev md small muted" data-i="${i}"></div><div class="row" style="margin-top:6px"><label class="btn sm white auto" style="margin:0">Chụp/tải ảnh bài làm<input type="file" accept="image/*" capture="environment" hidden class="img" data-i="${i}"></label><button class="btn sm ghost auto hint" data-i="${i}">Gợi ý</button>${ktBtn(i)}</div><div class="imgprev" data-i="${i}"></div><div class="hintbox" data-i="${i}"></div>` })).join("")}
  <div class="card row"><span class="muted">Kiểm tra lại trước khi nộp nhé!</span><button class="btn ok auto" id="submit">Nộp bài</button></div>`;
  $$(".q").forEach((el) => {
    const i = +el.dataset.i;
    QT.bind(el, (_, v) => { answers[i].choice = v; saveDraft(); });
  });
  bindKT(a.questions);
  $$(".ans").forEach((t) => (t.oninput = () => { const i = +t.dataset.i; answers[i].text = t.value; $(`.prev[data-i="${i}"]`).innerHTML = /\$/.test(t.value) ? md(t.value) : ""; saveDraft(); }));
  $$(".img").forEach((inp) => (inp.onchange = async () => {
    const i = +inp.dataset.i; if (!inp.files[0]) return;
    answers[i].image = await resizeImage(inp.files[0]);
    $(`.imgprev[data-i="${i}"]`).innerHTML = `<img class="thumb" src="${answers[i].image}"><button class="btn sm white" data-x="${i}">Bỏ ảnh</button>`;
    $(`[data-x="${i}"]`).onclick = () => { answers[i].image = ""; $(`.imgprev[data-i="${i}"]`).innerHTML = ""; };
  }));
  $$(".hint").forEach((b) => (b.onclick = async () => {
    const i = +b.dataset.i; b.disabled = true;
    await explainInto($(`.hintbox[data-i="${i}"]`), "fb warn", { question: withOpts(a.questions[i]), mode: "hint", subj: subjOf(a.questions[i]), grade: a.questions[i].grade || curGrade() });
    b.disabled = false;
  }));
  const drawPages = () => {
    $("#wp").innerHTML = pages.map((p, k) => `<div class="pg">${p.startsWith("data:application/pdf") ? '<span class="pdfi">PDF</span>' : `<img src="${p}">`}<span class="pgn">${k + 1}</span><div class="pgb">${k ? `<button data-up="${k}" title="Lên trước">◀</button>` : ""}<button data-rmp="${k}" title="Bỏ trang">Bỏ</button>${k < pages.length - 1 ? `<button data-dn="${k}" title="Xuống sau">▶</button>` : ""}</div></div>`).join("");
    $$("[data-rmp]").forEach((b) => (b.onclick = () => { pages.splice(+b.dataset.rmp, 1); drawPages(); }));
    $$("[data-up]").forEach((b) => (b.onclick = () => { const k = +b.dataset.up; [pages[k - 1], pages[k]] = [pages[k], pages[k - 1]]; drawPages(); }));
    $$("[data-dn]").forEach((b) => (b.onclick = () => { const k = +b.dataset.dn; [pages[k + 1], pages[k]] = [pages[k], pages[k + 1]]; drawPages(); }));
  };
  $("#wf").onchange = async (e) => {
    for (const f of [...e.target.files]) {
      if (pages.length >= 12) { toast("Tối đa 12 trang"); break; }
      try {
        if (f.type === "application/pdf") { if (f.size > 4_000_000) { toast("File PDF quá 4MB, em chụp ảnh từng trang nhé"); continue; } pages.push(await readAsDataURL(f)); }
        else pages.push(await resizeImage(f, 1600));
      } catch { toast("Không đọc được file " + f.name); }
    }
    e.target.value = ""; drawPages();
  };
  const proc = window.Proctor ? Proctor.start(`assign:${state.me.id}:${aid}`, view().firstElementChild, { badge: $("#lv") }) : null;
  let timer;
  function saveDraft() { clearTimeout(timer); timer = setTimeout(() => api("assignments/" + aid, { body: { draft: true, answers } }).catch(() => {}), 3000); }
  $("#submit").onclick = async () => {
    const empty = pages.length ? 0 : answers.filter((x) => !x.text.trim() && !x.choice && !x.image).length;
    proc && proc.allow();
    if (!confirm(pages.length ? `Nộp cả bài gồm ${pages.length} trang ảnh? Sau khi nộp sẽ không sửa được.` : empty ? `Còn ${empty} câu chưa làm. Vẫn nộp?` : "Nộp bài? Sau khi nộp sẽ không sửa được.")) return;
    clearTimeout(timer);
    const b = $("#submit"); b.disabled = true;
    b.innerHTML = '<span class="spin"></span> Đang gửi bài…';
    try {
      const r = await Cham.submit("assignments/" + aid, { answers, pages, proctor: proc ? proc.data() : undefined }, () => doneJob(a));
      if (proc) { proc.clear(); Proctor.stop(); }
      celebrate(r.newBadges, r.xp);
      if (r.submission.score >= 8) confetti();
      showResult(r.assignment, r.submission, pages);
      scrollTo(0, 0);
      if (r.submission.running) Cham.note(sentNote(a.title, r.submission.waiting));
    } catch (e) {
      if (/đã nộp bài này/.test(e.message)) { proc && Proctor.stop(); return doPage(aid); } // mạng rớt đúng lúc nộp: bài đã đến nơi
      toast(e.message); b.disabled = false; b.textContent = "Nộp bài";
    }
  };
}

// Lời báo ngay sau khi nộp bài
const sentNote = (title, teacher) => ({ wait: !teacher, ms: teacher ? 8000 : 12000, head: teacher ? "Đã nộp bài" : "Đã nộp bài, AI đang chấm", title, text: teacher ? "Thầy cô chấm xong thì em thấy điểm ở đây." : "Em cứ làm việc khác, có điểm web sẽ báo." });
const RUN_NOTE = "<b>Em đã nộp bài, AI đang chấm.</b> Thường mất dưới một phút, lúc đông người thì lâu hơn. Em không cần chờ ở đây: cứ sang trang khác, có điểm web sẽ báo. Nếu em tắt web thì lần sau mở lại sẽ thấy điểm.";

function showResult(a, sub, pages = []) {
  focusMode(false);
  const running = sub.running && !sub.waiting; // chỉ thầy cô chấm (waiting) thì không cần nhắc tới AI
  const off = sub.finalScore ?? sub.score, aiG = sub.ai?.grading || [];
  const big = (v, pre) => `<span class="mark" style="font-size:38px" title="Điểm">${pre}${v}<small>/ 10</small></span>`;
  view().innerHTML = `<div class="top"><h1>${esc(a.title)}</h1><span>${running ? '<span class="tag" style="font-size:16px;padding:6px 14px"><span class="spin"></span> AI đang chấm</span>' : sub.waiting ? '<span class="tag warn" style="font-size:16px;padding:6px 14px">Chờ thầy cô chấm</span>'
    : sub.reviewed ? `${sub.ai ? `<span class="tag gray" title="Điểm AI chấm">AI: ${sub.ai.score}</span> ` : ""}${big(off, "")}`
    : `${big(off, "")}${sub.waitingTeacher ? ' <span class="tag warn">chờ thầy cô chấm</span>' : ""}`}</span></div>
  ${sub.reviewed && sub.ai && sub.ai.score !== off ? `<p class="small muted">Điểm thầy cô (${off}) là điểm chính thức. AI đã chấm ${sub.ai.score} điểm; xem nhận xét của cả hai ở từng câu.</p>` : ""}
  ${sub.comment ? `<div class="card"><h3>Nhận xét của thầy cô</h3><div class="md">${md(sub.comment)}</div></div>` : ""}
  ${running ? `<div class="fb info">${RUN_NOTE}</div><p></p>` : sub.waiting ? '<div class="fb info">Em đã nộp bài. Bài này do <b>thầy cô chấm</b>: phần chấm tự động đã có kết quả, phần tự luận em sẽ thấy điểm và nhận xét khi thầy cô chấm xong.</div><p></p>' : sub.waitingTeacher ? '<div class="fb info small">Đây là <b>điểm AI chấm</b> (tạm thời). Thầy cô sẽ chấm lại; khi đó điểm thầy cô là điểm chính thức, em vẫn xem được cả hai điểm.</div><p></p>' : !sub.reviewed ? '<p class="small muted">Điểm do AI chấm sơ bộ, thầy cô có thể xem lại và điều chỉnh.</p>' : ""}
  ${pagesHTML(pages, "Bài em đã nộp")}
  ${a.questions.map((q, i) => { const ans = sub.answers[i] || {}, g = sub.grading[i] || {}; return qHTML(q, i, { body: `${choicesHTML(q, ans.choice, { answer: q.answer })}
    ${!QT.isAuto(q) ? `<div class="fb info"><b>Bài làm của em${ans.fromWhole ? " (máy chép lại từ ảnh)" : ""}:</b>${pageTags(ans)}<div class="md">${md(ans.text || "")}</div>${ans.image ? `<img class="thumb" src="${ans.image}">` : ""}</div>` : ""}
    ${g.pending ? (running ? '<div class="fb info small">AI đang chấm câu này.</div>' : '<div class="fb warn">Câu này chờ thầy cô chấm.</div>') : `<div class="fb ${g.score >= 1 ? "ok" : g.score > 0 ? "warn" : "bad"} md"><b>${g.score >= 1 ? "Đúng" : g.score > 0 ? "Đúng một phần" : "Chưa đúng"}</b>${!QT.isAuto(q) ? (sub.reviewed ? ' <span class="tag ok">Thầy cô chấm</span>' : g.ai ? ' <span class="tag">AI chấm</span>' : "") : ""} ${md(g.feedback || "")}</div>`}
    ${sub.reviewed && !QT.isAuto(q) && aiG[i] && !aiG[i].pending ? `<details class="small"><summary style="cursor:pointer;color:var(--brand)">AI chấm câu này: ${aiG[i].score >= 1 ? "đúng" : aiG[i].score > 0 ? "đúng một phần (" + aiG[i].score + ")" : "chưa đúng"}${aiG[i].score !== g.score ? " – khác thầy cô" : ""}</summary><div class="md">${md(aiG[i].feedback || "")}</div></details>` : ""}
    <details><summary class="small" style="cursor:pointer;color:var(--brand)">Xem lời giải</summary><div class="md"><b>Đáp án:</b> ${answerMd(q)}<br>${md(q.solution)}</div></details>
    <div class="row" style="margin-top:8px"><button class="btn sm ghost auto explain" data-i="${i}">Giải thích kỹ hơn</button>${ktBtn(i)}</div><div class="exp" data-i="${i}"></div>` }); }).join("")}`;
  bindKT(a.questions);
  $$(".explain").forEach((b) => (b.onclick = async () => {
    const i = +b.dataset.i, ans = sub.answers[i] || {}; b.disabled = true; b.innerHTML = '<span class="spin"></span>';
    await explainInto($(`.exp[data-i="${i}"]`), "fb info", { subj: subjOf(a.questions[i]), grade: a.questions[i].grade || curGrade(), question: withOpts(a.questions[i]), studentAnswer: ans.text || ans.choice, mode: ans.text || ans.choice ? "mistake" : "solution" });
    b.disabled = false; b.textContent = "Giải thích kỹ hơn";
  }));
  bindPages(pages);
  if (sub.running) Cham.watch(doneJob(a, sub.submittedAt), (x) => showResult(a, x, pages));
}

// ---------- Luyện tập ----------
const verdict = (r) => (r.pending ? "AI chưa chấm được" : r.correct ? "Chính xác!" : r.score > 0 ? "Gần đúng rồi" : "Chưa đúng");
const practiceResult = (q, r) => `<div class="fb ${r.correct ? "ok" : r.score > 0 || r.pending ? "warn" : "bad"} md"><b>${verdict(r)}</b> ${r.xp ? `<span class="tag">+${r.xp} XP</span>` : ""} ${md(r.feedback)}</div>${BOOK_NOTE[r.book] ? `<p class="small muted">${BOOK_NOTE[r.book]}</p>` : ""}
          <details ${r.correct ? "" : "open"}><summary style="cursor:pointer;color:var(--brand)">Lời giải</summary><div class="md"><b>Đáp án:</b> ${answerMd({ ...q, answer: r.answer })}<br>${md(r.solution)}</div></details>`;
// AI chấm xong khi em đã sang câu khác, trang khác: báo kết quả, bấm vào thì mở lời chấm
function lateResult(q, r) {
  Cham.note({ head: verdict(r), title: `Câu luyện tập em vừa làm${q.topic ? ` (${q.topic})` : ""}`, xp: r.xp, badges: r.newBadges, act: "Xem lời chấm", go: () => {
    const d = document.createElement("div");
    d.className = "badge-pop";
    d.innerHTML = `<div class="card dlg wide" role="dialog" aria-modal="true" aria-label="Lời chấm"><div class="dlg-h"><h2>Câu em vừa làm</h2><button class="btn white sm">Đóng</button></div><div class="md">${md(withOpts(q))}</div>${practiceResult(q, r)}</div>`;
    d.onclick = (e) => { if (e.target === d || e.target.closest(".dlg-h .btn")) d.remove(); };
    document.body.appendChild(d);
    $(".dlg-h .btn", d).focus();
  } });
}
// book: các câu trong sổ lỗi sai cần làm lại (xem redoPage), làm lần lượt từng câu thay vì bốc từ kho
async function practicePage(topicArg, baiArg, book) {
  view().innerHTML = loading("Đang tải kho bài…");
  const bank = book || await getBank();
  let at = 0, right = 0; // chỉ dùng khi làm lại câu sai
  let topic = topicArg ? decodeURIComponent(topicArg) : "", diff = "", cur = null, sel = "", img = "", genBusy = false;
  if (topic && !TOPICS.includes(topic)) topic = "";
  // Chọn chủ đề rồi chọn được bài. Câu KHTN có sẵn đã gắn với từng bài; Toán chọn một bài thì AI soạn câu và lưu lại cho lần sau.
  const lessons = ktLessons(await loadKT(curGrade()));
  let bai = topic && lessons.some((l) => l.tp === topic && l.n === +baiArg) ? +baiArg : 0;
  const counts = Object.fromEntries(TOPICS.map((t) => [t, bank.filter((q) => q.topic === t && !q.hasFigure).length]));
  view().innerHTML = book ? '<div class="top"><h1>Làm lại câu sai</h1><a class="btn white sm" href="#/loisai">Về sổ lỗi sai</a></div><div id="pq"></div>' : `<div class="top"><h1>Luyện tập ${monLop()}</h1><span class="muted small">Mỗi câu đúng được XP, câu khó nhiều XP hơn</span></div>
  <div class="card row"><select id="pt"><option value="">Trộn tất cả chủ đề</option>${TOPICS.filter((t) => counts[t] || t !== "Khác").map((t) => `<option value="${esc(t)}" ${t === topic ? "selected" : ""}>${t} (${counts[t] ? counts[t] + " câu" : "AI soạn"})</option>`).join("")}</select>
  <select id="pb" class="auto" aria-label="Bài" hidden></select>
  <select id="pd" class="auto" aria-label="Mức độ">${mucOptions(0, "Mọi mức độ")}</select>
  <button class="btn ghost auto" id="aiq">Câu mới do AI tạo</button></div><div id="pq"></div>`;
  const pool = () => bank.filter((q) => !q.hasFigure && (!topic || q.topic === topic) && (!bai || q.bai === bai) && (!diff || q.level == diff));
  const drawBai = () => {
    const s = $("#pb"); if (!s) return;
    const ls = lessons.filter((l) => l.tp === topic), have = (l) => bank.some((q) => q.bai === l.n && q.topic === topic && !q.hasFigure);
    s.hidden = !ls.length;
    s.innerHTML = `<option value="">Cả chương</option>` + ls.map((l) => `<option value="${l.n}" ${l.n === bai ? "selected" : ""}>Bài ${l.n}. ${esc(l.t)}${have(l) ? "" : " (AI soạn)"}</option>`).join("");
    s.onchange = () => { bai = +s.value; next(); };
  };
  const bookEnd = () => { $("#pq").innerHTML = `<div class="card empty" id="bend"><p>Em đã làm hết ${book.length} câu, đúng ${right} câu.${right < book.length ? " Những câu chưa đúng vẫn nằm trong sổ." : ""}</p><a class="btn auto" href="#/loisai">Về sổ lỗi sai</a></div>`; };
  const next = (q) => {
    const p = book || pool();
    cur = q || (book ? book[at++] : p[Math.floor(Math.random() * p.length)]); sel = ""; img = "";
    if (!cur && book) return bookEnd();
    if (!cur) return fill();
    const mcq = QT.isAuto(cur);
    $("#pq").innerHTML = qHTML(cur, 0, { label: book && !q ? `Câu ${at} trên ${book.length}` : "Câu hỏi", body: `${mcq ? choicesHTML(cur) : `<textarea id="ta" placeholder="Gõ đáp số hoặc lời giải…"></textarea><div class="row" style="margin-top:6px"><label class="btn sm white auto" style="margin:0">Ảnh bài làm<input type="file" accept="image/*" capture="environment" hidden id="im"></label></div><div id="ip"></div>`}
      <div class="row" style="margin-top:10px"><button class="btn ok auto" id="chk">Kiểm tra</button><button class="btn ghost auto" id="hint">Gợi ý</button>${ktBtn().replace(" sm", "")}<button class="btn white auto" id="skip">Bỏ qua</button></div><div id="res"></div>` });
    QT.bind($("#pq"), (_, v) => { sel = v; });
    bindKT([cur]);
    $("#im") && ($("#im").onchange = async (e) => { img = await resizeImage(e.target.files[0]); $("#ip").innerHTML = `<img class="thumb" src="${img}">`; });
    $("#skip").onclick = () => next();
    $("#hint").onclick = async () => { const h = $("#hint"); h.disabled = true; await explainInto($("#res"), "fb warn", /^(g_|x:)/.test(cur.id) ? { question: withOpts(cur), mode: "hint", subj: subjOf(cur), grade: cur.grade } : { qid: cur.id, mode: "hint" }); h.disabled = false; };
    $("#chk").onclick = async () => {
      const text = $("#ta")?.value || "";
      if (!sel && !text.trim() && !img) return toast("Em chưa trả lời câu này.");
      if (cur.type === "dung_sai" && !QT.filled(cur, sel)) return toast("Em chọn Đúng hoặc Sai cho cả 4 ý nhé.");
      const b = $("#chk"); b.disabled = true; b.innerHTML = '<span class="spin"></span> Đang chấm…';
      const q = cur, moved = () => !document.contains(b); // AI chấm mất vài giây: em làm câu khác trước cũng được
      if (!mcq) { $("#skip").textContent = "Làm câu khác"; $("#res").innerHTML = '<p class="small muted">AI đang chấm. Em chờ ở đây hoặc làm câu khác trước, có kết quả web sẽ báo.</p>'; }
      try {
        const r = await api("practice", { body: { qid: cur.id, q: cur.id.startsWith("g_") ? cur : undefined, choice: sel, text, image: img } });
        if (r.correct && book?.includes(q)) right++;
        if (moved()) { if ($("#bend")) bookEnd(); return lateResult(q, r); }
        if (!mcq) $("#skip").textContent = "Bỏ qua";
        if (mcq) $("#pq .choices, #pq .ds, #pq .tln").outerHTML = QT.resultHTML({ ...cur, answer: r.answer }, sel, mdi);
        $("#res").innerHTML = `${practiceResult(cur, r)}
          <div class="row" style="margin-top:8px"><button class="btn auto" id="nx">Câu tiếp theo</button><button class="btn ghost auto" id="sim">Bài tương tự</button><button class="btn white auto" id="why">Hỏi AI vì sao</button></div><div id="more"></div>`;
        if (r.correct || mcq) { b.remove(); $("#skip")?.remove(); if (r.correct) celebrate(r.newBadges, 0); } else { b.disabled = false; b.textContent = "Kiểm tra lại"; }
        if (r.newBadges?.length && !r.correct) celebrate(r.newBadges);
        $("#nx").onclick = () => next();
        $("#sim").onclick = async () => { $("#sim").disabled = true; $("#sim").innerHTML = '<span class="spin"></span> AI đang soạn…'; try { const g = (await apiStream("ai/generate", { subj: subjOf(cur), grade: cur.grade || curGrade(), topic: cur.topic, level: cur.level, count: 1, type: cur.type, extra: "Cùng dạng với bài: " + cur.question.slice(0, 600) })).items; next(g[0]); } catch (e) { toast(e.message); const s = $("#sim"); if (s) { s.disabled = false; s.textContent = "Bài tương tự"; } } };
        $("#why").onclick = async () => { const w = $("#why"); w.disabled = true; await explainInto($("#more"), "fb info", { subj: subjOf(cur), grade: cur.grade, question: withOpts(cur), studentAnswer: text || sel, mode: r.correct ? "solution" : "mistake" }); w.disabled = false; };
      } catch (e) { toast(moved() ? "Câu vừa rồi AI chưa chấm được: " + e.message : e.message, 5000); if (moved()) return; b.disabled = false; b.textContent = "Kiểm tra"; if (!mcq) { $("#skip").textContent = "Bỏ qua"; $("#res").innerHTML = ""; } }
    };
  };
  if (book) return next();
  $("#pt").onchange = (e) => { topic = TOPICS.find((t) => e.target.value === t) || ""; bai = 0; drawBai(); next(); };
  $("#pd").onchange = (e) => { diff = e.target.value; next(); };
  // Chủ đề chưa có câu trong kho: AI soạn 3 câu một lượt và LƯU vào kho chung của khối, lần sau (và bạn khác) dùng lại, đỡ tốn lượt AI.
  const fill = async (show = true) => {
    if (genBusy) return; genBusy = true;
    if (show) $("#pq").innerHTML = `<div class="card empty"><span class="spin"></span> ${bai ? "Bài" : "Kho chủ đề"} này chưa có câu, AI đang soạn câu mới cho em…</div>`;
    try {
      const g = (await apiStream("ai/generate", { subj: curSubj(), grade: curGrade(), topic: topic || TOPICS[Math.floor(Math.random() * (TOPICS.length - 1))], level: diff || (Math.random() < 0.5 ? 2 : 3), count: 3, save: true, bai: bai || undefined, extra: bai ? baiExtra(lessons.find((l) => l.n === bai)) : "" })).items;
      bank.push(...g); state.bank?.push(...g); genBusy = false; next(g[0]);
    } catch (e) { genBusy = false; $("#pq").innerHTML = `<div class="card empty">Không có câu nào phù hợp. ${esc(e.message)}</div>`; }
  };
  $("#aiq").onclick = async () => {
    const b = $("#aiq"); b.disabled = true; b.innerHTML = '<span class="spin"></span>';
    await fill(false);
    b.disabled = false; b.textContent = "Câu mới do AI tạo";
  };
  drawBai();
  next();
}
// Yêu cầu gửi AI khi soạn câu cho đúng một bài: tên bài và các dạng bài của bài đó
const baiExtra = (l) => `Đúng nội dung bài "${l.t}", chỉ dùng kiến thức đã học đến bài này${l.d?.length ? `, theo các dạng: ${l.d.map((d) => d.t).join("; ")}` : ""}`.slice(0, 480);
// Câu báo sau khi chấm, tuỳ sổ lỗi sai vừa đổi thế nào (functions/_wrong.js)
const BOOK_NOTE = {
  vao: 'Câu này đã ghi vào <a href="#/loisai">Sổ lỗi sai</a> để em làm lại.',
  hen: "Ba ngày nữa sổ lỗi sai sẽ nhắc em làm lại câu này một lần nữa cho chắc.",
  xong: "Em đã làm đúng lại hai lần, câu này ra khỏi sổ lỗi sai.",
};

// ---------- Sổ lỗi sai ----------
const isDue = (q) => q.wrong.d <= Date.now();
const loadMistakes = async () => (await api("mistakes")).filter((q) => subjOf(q) === curSubj());
// Dòng tóm tắt của một câu: chỉ đoạn đầu, công thức đứng riêng thành công thức trong dòng
const brief = (s) => String(s).split(/\n\s*\n|\n\s*\|/)[0].replace(/\$\$([\s\S]+?)\$\$/g, (_, x) => `$${x.trim()}$`).replace(/\s*\n\s*/g, " ");

async function mistakesPage() {
  view().innerHTML = loading("Đang mở sổ…");
  const list = await loadMistakes(), head = (q) => q.topic || "Câu trong đề thi";
  const draw = () => {
    const due = list.filter(isDue).length;
    const groups = [...new Set(list.map(head))].map((t) => [t, list.filter((q) => head(q) === t)]).sort((a, b) => b[1].length - a[1].length);
    view().innerHTML = `<div class="top"><h1>Sổ lỗi sai</h1>${due ? `<a class="btn" href="#/loisai/lam">Làm lại ${due} câu</a>` : ""}</div>
    <p class="muted">Câu em làm chưa đúng khi luyện tập, luyện đề và làm bài thầy cô giao sẽ tự vào đây. Làm đúng lại một lần, ba ngày sau sổ nhắc làm lại lần nữa; đúng cả lần đó thì câu ra khỏi sổ.</p>
    ${!list.length ? '<div class="card empty">Sổ đang trống. Em cứ luyện tập và luyện đề, câu nào sai sẽ được ghi lại ở đây.</div>' : ""}
    ${groups.map(([t, qs]) => `<h2 class="exgroup">${esc(t)} <small class="muted">${qs.length} câu</small></h2><div class="exlist">${qs.map((q) => { const b = brief(q.question), all = b === q.question.trim(); return `<details class="wq${all ? " all" : ""}"><summary><span class="wqt">${mdi(b)}</span><span class="small muted">${isDue(q) ? (q.wrong.n > 1 ? `Đã sai ${q.wrong.n} lần` : "") : `Hẹn ${new Date(q.wrong.d).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" })}`}</span></summary>
      <div class="wqb">${all ? "" : `<div class="md">${md(q.question)}</div>`}${q.figure ? `<div class="ex-fig">${renderFigure(q.figure)}</div>` : ""}${choicesPlain(q)}${q.from ? `<p class="small muted">${esc(q.from)}</p>` : ""}
      <div class="row"><a class="btn sm auto" href="#/loisai/lam/${encodeURIComponent(q.id)}">Làm lại câu này</a><button class="btn sm white auto" data-del="${esc(q.id)}">Bỏ khỏi sổ</button></div></div></details>`; }).join("")}</div>`).join("")}`;
    $$("[data-del]").forEach((b) => (b.onclick = async () => {
      b.disabled = true;
      try { await api("mistakes?id=" + encodeURIComponent(b.dataset.del), { method: "DELETE" }); list.splice(list.findIndex((q) => q.id === b.dataset.del), 1); draw(); } catch (e) { toast(e.message); b.disabled = false; }
    }));
  };
  draw();
}

// Làm lại một câu (có id) hoặc mọi câu đã đến hẹn
async function redoPage(id) {
  view().innerHTML = loading("Đang mở sổ…");
  const all = await loadMistakes(), one = id && decodeURIComponent(id);
  const list = one ? all.filter((q) => q.id === one) : all.filter(isDue);
  if (!list.length) { location.hash = "#/loisai"; return; }
  await practicePage("", "", list);
}

// ---------- Chat gia sư AI ----------
const chatState = { toan: [], khtn: [] }; // mỗi môn một cuộc trò chuyện
function chatPage() {
  const mon = curSubj(), K = mon === "khtn";
  const isT = state.me.role === "teacher";
  view().innerHTML = `<div class="chat"><div class="top"><h1>${isT ? "Trợ lý AI cho giáo viên" : "Gia sư AI"}</h1><button class="btn sm white" id="clr">Cuộc trò chuyện mới</button></div>
  <div class="msgs" id="msgs"></div>
  <div class="row small strip" id="sug"></div>
  <div class="chatin"><div class="chatimg" id="cip" hidden><img alt="Ảnh sẽ gửi kèm"><button type="button" class="linkbtn">Bỏ ảnh</button></div>
    <label class="chatpic" title="Gửi ảnh đề bài"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="9.7" r="1.6"/><path d="m4 17.5 5-4.6 3.4 3 3.3-3.6 4.6 4.7"/></svg><input type="file" accept="image/*" id="ci" aria-label="Gửi ảnh đề bài"></label><textarea id="ct" rows="1" enterkeyhint="send" aria-label="Câu hỏi" placeholder="${isPhone() ? "Nhập câu hỏi…" : isT ? K ? "vd: Soạn đề 15 phút về phản ứng hoá học…" : "vd: Soạn đề 15 phút về hệ thức lượng…" : `Hỏi bất cứ điều gì về ${monLop()}, hoặc chụp ảnh đề bài…`}"></textarea><button class="btn" id="cs">Gửi</button></div></div>`;
  let img = "";
  const setImg = (src) => { img = src; $("#cip").hidden = !src; if (src) $("#cip img").src = src; };
  const G = curGrade();
  const sugg = K ? (isT ? [`Soạn đề kiểm tra 15 phút KHTN ${G} chương ${TOPICS[1]}`, `Ma trận đề giữa kì 1 KHTN ${G}`, `Gợi ý thí nghiệm dễ làm trên lớp cho chương ${TOPICS[2]}`]
    : { 6: ["Vì sao trời lạnh thì cốc nước đá đọng nước bên ngoài?", "Phân biệt tế bào động vật và tế bào thực vật", "Cách đọc số chỉ của lực kế"], 7: ["Cách viết công thức hoá học khi biết hoá trị", "Đọc đồ thị quãng đường – thời gian thế nào?", "Vì sao ban đêm không nên để nhiều cây trong phòng ngủ?"], 8: ["Các bước cân bằng phương trình hoá học", "Phân biệt acid, base, oxide, muối", "Vì sao tàu sắt nặng mà vẫn nổi?"], 9: ["Vẽ ảnh qua thấu kính hội tụ thế nào?", "Cách làm bài mạch điện nối tiếp, song song", "Viết sơ đồ lai một cặp tính trạng"] }[G])
    : G === 9 ? (isT ? ["Soạn đề kiểm tra 15 phút chương căn bậc hai", "Ma trận đề giữa kì 1 Toán 9", "Cách dạy học sinh yếu giải bài toán bằng cách lập hệ phương trình"] : ["Giải thích định lí Vi-ét dễ hiểu", "Em hay nhầm khi rút gọn căn, chỉ em với", "Cho em 1 bài toán thực tế về hệ phương trình"])
    : isT ? [`Soạn đề kiểm tra 15 phút Toán ${G} chủ đề ${TOPICS[0]}`, `Ma trận đề giữa kì 1 Toán ${G}`, `Cách dạy học sinh yếu chủ đề ${TOPICS[2]}`] : [`Giải thích ${TOPICS[1]} thật dễ hiểu`, `Em hay sai bài ${TOPICS[0].toLowerCase()}, chỉ em mẹo với`, `Cho em 1 bài toán thực tế lớp ${G}`];
  $("#sug").innerHTML = sugg.map((s) => `<button class="btn sm ghost auto">${s}</button>`).join("");
  $$("#sug button").forEach((b) => (b.onclick = () => { $("#ct").value = b.textContent; send(); }));
  const draw = () => {
    $("#msgs").innerHTML = chatState[mon].length ? chatState[mon].map((m) => `<div class="msg ${m.role}">${m.role === "user" ? esc(m.text).replace(/\n/g, "<br>") : `<div class="md">${md(m.text)}</div>`}${m.image ? `<img src="${m.image}">` : ""}</div>`).join("") : `<div class="empty">${isT ? "Chào thầy cô! Mình có thể soạn đề, giáo án, nhận xét học sinh." : "Chào em! Hỏi mình bài nào cũng được nhé. Mình sẽ gợi ý để em tự làm ra."}</div>`;
    $("#msgs").scrollTop = 1e9;
  };
  async function send() {
    const text = $("#ct").value.trim();
    if (!text && !img) return;
    chatState[mon].push({ role: "user", text, image: img });
    $("#ct").value = ""; setImg("");
    draw();
    $("#msgs").insertAdjacentHTML("beforeend", '<div class="msg model" id="typing"><span class="spin"></span></div>');
    $("#cs").disabled = true;
    const hist = chatState[mon], box = $("#msgs"), bub = $("#typing"), near = () => box.scrollHeight - box.scrollTop - box.clientHeight < 90;
    const typing = (t) => {
      if (!document.contains(bub)) return;
      const stick = near(); // đang xem ở cuối thì cuộn theo chữ mới; em kéo lên đọc lại thì để yên
      bub.innerHTML = `<div class="md aiw">${mdPart(t) || '<span class="spin"></span>'}</div>`;
      if (stick) box.scrollTop = 1e9;
    };
    let last = "";
    try { last = (await apiStream("ai/chat", { subj: mon, grade: curGrade(), messages: hist }, { onText: typing })).text; } catch (e) { last = "" + e.message; }
    hist.push({ role: "model", text: last });
    if (!document.contains(box)) return; // đã sang trang khác: câu trả lời vẫn nằm trong cuộc trò chuyện
    $("#cs").disabled = false;
    const stick = near(), top = box.scrollTop;
    draw(); if (!stick) box.scrollTop = top;
  }
  $("#cs").onclick = send;
  $("#ct").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
  $("#ci").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { setImg(await resizeImage(f)); } catch { toast("Không mở được ảnh này, em chọn ảnh khác nhé."); }
  };
  $("#cip button").onclick = () => setImg("");
  $("#clr").onclick = () => { chatState[mon] = []; setImg(""); draw(); };
  // Ô nhập cao thêm thì khung tin nhắn thấp đi: cuộn bù để dòng đang đọc không bị che
  let seen = $("#msgs").clientHeight;
  new ResizeObserver(([e]) => { const h = e.target.clientHeight; if (h < seen) e.target.scrollTop += seen - h; seen = h; }).observe($("#msgs"));
  draw();
  if (state.chatDraft) { $("#ct").value = state.chatDraft; state.chatDraft = null; $("#ct").focus(); } // từ nút "Hỏi gia sư AI về bài này"
}

// ---------- Sổ tay công thức & mô phỏng ----------
async function formulasPage() {
  const F = curSubj() === "khtn" ? await khtnFormulas(curGrade()) : (window.FORMULAS || []).filter((c) => (c.grade || 9) === curGrade());
  view().innerHTML = `<div class="top"><h1>Sổ tay công thức ${monLop()}</h1><input type="text" id="fs" class="topfind" placeholder="Tìm công thức…"></div>
  ${curSubj() !== "khtn" && curGrade() === 9 && window.DANG_BAI ? '<a class="card db-cta" href="#/dangbai"><span><b>Công thức làm bài theo dạng (đề cuối học kì 1)</b><br><span class="small muted">Mỗi câu trong đề thi là dạng gì, dùng công thức nào, làm theo mấy bước, bẫy hay gặp.</span></span></a>' : ""}
  <div class="row small strip ftoc">${F.map((c, i) => `<a class="tag" href="#f${i}">${mdi(c.title)}</a>`).join("")}</div>
  <div id="fl">${F.map((c, i) => `<div class="card" id="f${i}"><h2>${mdi(c.title)}</h2>${c.items.map(([n, f]) => `<div class="fi"><b>${mdi(n)}</b><div class="formula md">${md(f)}</div></div>`).join("")}${simsFor(curGrade(), c.topic).map((m) => `<a class="btn sm ghost" href="#/sims/${m.id}">${esc(m.title)}</a> `).join("")} <a class="btn sm white" href="#/practice/${encodeURIComponent(c.topic)}">Luyện tập chủ đề này</a></div>`).join("")}</div>`;
  document.querySelectorAll('a[href^="#f"]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); document.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: "smooth" }); }));
  $("#fs").oninput = (e) => { const q = e.target.value.toLowerCase(); $$(".fi").forEach((x) => (x.style.display = x.textContent.toLowerCase().includes(q) ? "" : "none")); };
}

const simTopic = (m, g) => (m.topics && m.topics[g]) || m.topic;
const simsFor = (g, topic, s = curSubj()) => (window.SIMS || []).filter((m) => subjOf(m) === s && m.grades.includes(g) && (!topic || simTopic(m, g) === topic));
function simsPage(which) {
  const all = window.SIMS || [];
  const pick = all.find((m) => m.id === which);
  const g = curGrade(), S = simsFor(g);
  const cur = (pick && pick.grades.includes(g) ? pick : null) || S.find((m) => m.is3d) || S[0]; // chưa chọn thì mở một hình 3D trước
  const topics = (gInfo(g).topics || []).filter((t) => S.some((m) => simTopic(m, g) === t)), n3 = S.filter((m) => m.is3d).length;
  view().innerHTML = `<div class="top"><h1>Mô phỏng ${monLop(g)}</h1><span class="small muted">${S.length} mô phỏng theo SGK Kết nối tri thức${n3 ? `, có <span style="white-space:nowrap">${n3} hình 3D</span>` : ""}</span></div>
  <select class="simsel" id="simsel" aria-label="Chọn mô phỏng">${topics.map((t) => `<optgroup label="${esc(t)}">${S.filter((m) => simTopic(m, g) === t).map((m) => `<option value="${m.id}" ${m === cur ? "selected" : ""}>${esc(m.title)}${m.is3d ? " (3D)" : ""}</option>`).join("")}</optgroup>`).join("")}</select>
  <div class="card simnav">${topics.map((t) => `<div class="simgrp"><div class="small muted">${esc(t)}</div><div class="row">${S.filter((m) => simTopic(m, g) === t).map((m) => `<a class="btn sm ${m === cur ? "" : "ghost"} auto" href="#/sims/${m.id}">${esc(m.title)}${m.is3d ? ' <span class="t3d">3D</span>' : ""}</a>`).join("")}</div></div>`).join("")}</div>
  ${cur ? `<div class="card sim"><div class="row simhead"><h2 class="auto">${esc(cur.title)}</h2><span class="tag gray auto">${esc(simTopic(cur, g))}</span></div><div id="simbox"></div><div id="simquiz"></div>
    <div class="row simlinks"><a class="btn sm auto" href="#/practice/${encodeURIComponent(simTopic(cur, g))}">Luyện tập chủ đề này</a>${subjOf(cur) === "khtn" ? (cur.les?.[g] || []).map((n) => `<a class="btn sm white auto" href="${lessonUrl(g, n)}">Kiến thức bài ${n}</a>`).join("") : `<span id="simles" hidden></span><a class="btn sm white auto" href="#/formulas">Công thức lớp ${g}</a>`}<a class="btn sm white auto" href="#/${SUBJ[curSubj()].path}/${g}">Đề và tài liệu lớp ${g}</a></div></div>` : '<div class="card empty">Chưa có mô phỏng cho khối này.</div>'}`;
  $("#simsel").onchange = (e) => (location.hash = "#/sims/" + e.target.value);
  if (cur) { cur.mount($("#simbox"), { md, mdi }); window.SIMQUIZ?.mount($("#simquiz"), cur.id); }
  // Toán: bài học ghi id mô phỏng, nên tìm ngược các bài dùng mô phỏng này
  if (cur && subjOf(cur) === "toan") loadKT(g, "toan").then((chs) => {
    const x = $("#simles");
    if (x) x.outerHTML = ktLessons(chs).filter((l) => l.s?.includes(cur.id)).map((l) => `<a class="btn sm white auto" href="${lessonUrl(g, l.n, "toan")}">Kiến thức bài ${l.n}</a>`).join("");
  });
}

// ---------- Bàn phím ký hiệu toán cho mọi ô gõ lời giải ----------
const MATH_KEYS = [["√", "√()", 2], ["x²", "²"], ["x³", "³"], ["a/b", "()/()", 1], ["π", "π"], ["≤", "≤"], ["≥", "≥"], ["≠", "≠"], ["±", "±"], ["Δ", "Δ"], ["°", "°"], ["⇒", "⇒"], ["⇔", "⇔"], ["∈", "∈"], ["∠", "∠"], ["⊥", "⊥"], ["∥", "∥"], ["△", "△"], ["·", "·"], ["≈", "≈"]];
// Môn KHTN: chỉ số dưới cho công thức hoá học, mũi tên phản ứng, đơn vị
const KHTN_KEYS = [["x₂", "₂"], ["x₃", "₃"], ["x₄", "₄"], ["→", " → "], ["↑", "↑"], ["↓", "↓"], ["x⁺", "⁺"], ["x⁻", "⁻"], ["x²", "²"], ["x³", "³"], ["a/b", "()/()", 1], ["°C", "°C"], ["Ω", "Ω"], ["Δ", "Δ"], ["ρ", "ρ"], ["λ", "λ"], ["·", "·"], ["≈", "≈"], ["⇒", "⇒"], ["√", "√()", 2]];
// Toán cấp 3: thêm lôgarit, tích phân, giới hạn, vectơ, tập hợp
const THPT_KEYS = [["√", "√()", 2], ["x²", "²"], ["x³", "³"], ["xⁿ", "^()", 2], ["a/b", "()/()", 1], ["π", "π"], ["log", "log_()()", 5], ["ln", "ln()", 3], ["∫", "∫"], ["lim", "lim "], ["∞", "∞"], ["→", "→"], ["′", "′"], ["C(n,k)", "C(;)", 2], ["∪", "∪"], ["∩", "∩"], ["∈", "∈"], ["≤", "≤"], ["≥", "≥"], ["≠", "≠"], ["±", "±"], ["Δ", "Δ"], ["°", "°"], ["⇒", "⇒"], ["⇔", "⇔"], ["⊥", "⊥"], ["∥", "∥"], ["≈", "≈"]];
function attachMathKeys(t) {
  if (t.dataset.mk) return; t.dataset.mk = 1;
  const KEYS = curSubj() === "khtn" ? KHTN_KEYS : isTHPT() ? THPT_KEYS : MATH_KEYS;
  const bar = document.createElement("div"); bar.className = "mathkeys";
  bar.innerHTML = KEYS.map(([l], k) => `<button type="button" data-k="${k}" tabindex="-1">${l}</button>`).join("");
  bar.onmousedown = (ev) => ev.preventDefault();
  bar.onclick = (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const [, ins, back = 0] = KEYS[+b.dataset.k];
    const a = t.selectionStart ?? t.value.length, z = t.selectionEnd ?? a;
    t.value = t.value.slice(0, a) + ins + t.value.slice(z);
    const pos = a + (back || ins.length);
    t.focus(); t.setSelectionRange(pos, pos); t.dispatchEvent(new Event("input", { bubbles: true }));
  };
  t.insertAdjacentElement("beforebegin", bar);
}
new MutationObserver(() => document.querySelectorAll("textarea.ans, textarea.ex-ans, textarea#ta").forEach(attachMathKeys)).observe(document.body, { childList: true, subtree: true });

// ---------- Router ----------
const EXCTX = { examDay, canUse, focusMode, isTHPT, curGrade, curSubj, subjOf, workOn, monLop, docsHTML, bindDocs, api, view, loading, state, md, mdi, toast, celebrate, confetti, resizeImage, readAsDataURL, pagesHTML, bindPages, sentNote, RUN_NOTE };
// Mở bài giao hoặc đề của môn kia: chuyển hẳn sang môn đó để nút đổi môn, menu, bàn phím ký hiệu khớp với bài
function workOn(s) {
  if (s === curSubj()) return;
  setSubj(s);
  TOPICS = gInfo(curGrade()).topics;
  shell("");
}

async function route() {
  window.syncGuard && syncGuard();
  window.Proctor && Proctor.stop();
  closeKT();
  if (!state.me) return publicPage();
  const [page, a, b] = location.hash.slice(2).split("/");
  // Link mở thẳng nội dung của một môn thì chuyển sang môn đó
  if (page === "khtn") setSubj("khtn");
  if (page === "lop" && a) setSubj("toan");
  if (page === "sims" && a) { const m = (window.SIMS || []).find((x) => x.id === a); if (m) { setSubj(subjOf(m)); if (state.me?.role === "teacher" && !m.grades.includes(curGrade())) setGrade(m.grades[0]); } }
  TOPICS = gInfo(curGrade()).topics;
  const T = state.me.role === "teacher";
  const routes = T
    ? { exams: () => window.EXAMS_UI.listPage(EXCTX), exam: () => window.EXAMS_UI.examPage(EXCTX, a, b, location.hash.split("/")[4]), home: teacherHome, lop: () => (+b ? lessonPage(+a, +b, "toan") : gradesPage(a)), khtn: () => (+b ? lessonPage(+a, +b, "khtn") : gradesPage(a, "khtn")), kienthuc: () => lessonsPage(a), tailieu: docsPage, students: studentsPage, assignments: () => assignmentsPage(a), assign: assignPage, review: () => reviewPage(a, b), bank: bankPage, generate: generatePage, practice: () => practicePage(a, b), sims: () => simsPage(a), formulas: formulasPage, chat: chatPage, admin: () => adminPage(a), account: accountPage }
    : { exams: () => window.EXAMS_UI.listPage(EXCTX), exam: () => window.EXAMS_UI.examPage(EXCTX, a, b, location.hash.split("/")[4]), home: studentHome, lop: () => (+b ? lessonPage(+a, +b, "toan") : gradesPage(a || curGrade())), khtn: () => (+b ? lessonPage(+a, +b, "khtn") : gradesPage(a || curGrade(), "khtn")), kienthuc: () => lessonsPage(a), do: () => doPage(a), practice: () => practicePage(a, b), sims: () => simsPage(a), formulas: formulasPage, chat: chatPage, loisai: () => (a === "lam" ? redoPage(b) : mistakesPage()), rank: rankPage, account: accountPage };
  routes.dangbai = () => window.EXAMS_UI.dangbaiPage(EXCTX, a); // Công thức làm bài & các dạng bài (Toán 9), dòng riêng để dễ gộp
  shell("");
  if (routes[page] && !canUse(page)) { view().innerHTML = `<div class="card fb warn">${T ? "Tài khoản của thầy cô chưa được cấp quyền dùng mục này. Hãy liên hệ quản trị viên." : "Mục này chưa được mở cho tài khoản của em. Em hỏi thầy cô nhé."}</div>`; return; }
  try { await (routes[page] || routes.home)(); } catch (e) { view().innerHTML = `<div class="card fb bad">${esc(e.message)}</div>`; }
  scrollTo(0, 0);
  // Mở một mô phỏng cụ thể trên máy tính: cuộn tới hình, khỏi phải kéo qua danh sách mỗi lần chọn
  if (page === "sims" && a && $(".simnav")?.offsetHeight) scrollTo(0, $(".card.sim").getBoundingClientRect().top + scrollY - 16);
}

async function boot() {
  const st = await api("auth").catch(() => ({}));
  await loadGrades();
  if (!st.role) { state.me = null; window.syncGuard && syncGuard(); return publicPage(); }
  state.me = st;
  route();
  if (st.role === "student") Cham.resume();
}
addEventListener("hashchange", route);
addEventListener("DOMContentLoaded", boot);
