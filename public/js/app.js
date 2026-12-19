/* Dạy Tốt Học Tốt – web học Toán THCS lớp 6–9. Ứng dụng một trang, không cần build. */
"use strict";

let TOPICS = ["Phương trình và hệ phương trình bậc nhất hai ẩn", "Phương trình và bất phương trình bậc nhất một ẩn", "Căn bậc hai và căn bậc ba", "Hệ thức lượng trong tam giác vuông", "Đường tròn", "Hàm số y = ax² và phương trình bậc hai", "Tần số và tần số tương đối", "Xác suất", "Đường tròn ngoại tiếp và nội tiếp", "Đa giác đều và phép quay", "Hình trụ, hình nón, hình cầu", "Khác"];
const DIFF = ["", "Cơ bản", "Vận dụng", "Nâng cao"];
const BADGES = { first: ["🌱", "Bước đầu tiên"], p10: ["📝", "Chăm chỉ (10 câu)"], p50: ["📚", "Siêng năng (50 câu)"], c20: ["🎯", "Tay giải chuẩn"], s3: ["🔥", "Lửa 3 ngày"], s7: ["🌋", "Lửa 7 ngày"], xp500: ["⭐", "500 XP"], xp2000: ["🏆", "Cao thủ 2000 XP"], perfect: ["💯", "Điểm 10"], exam1: ["📝", "Luyện đề đầu tiên"], exam5: ["🎓", "Luyện 5 đề"] };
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

function toast(msg, ms = 2600) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

function celebrate(badges = [], xp) {
  if (!badges.length) { if (xp) toast(`+${xp} XP ✨`); return; }
  const d = document.createElement("div");
  d.className = "badge-pop";
  d.innerHTML = `<div class="card"><div class="big">🏅</div><h2>Huy hiệu mới!</h2>${badges.map((b) => `<p><b>${esc(b)}</b></p>`).join("")}${xp ? `<p class="muted">+${xp} XP</p>` : ""}<button class="btn">Tuyệt vời!</button></div>`;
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
  const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 5, col: `hsl(${Math.random() * 360},90%,60%)`, a: Math.random() * 6 }));
  let f = 0;
  (function loop() {
    g.clearRect(0, 0, c.width, c.height);
    ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.a += 0.1; g.fillStyle = p.col; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); g.restore(); });
    if (++f < 180) requestAnimationFrame(loop); else c.remove();
  })();
}

// ---------- Markdown + công thức ----------
// Sửa các lỗi LaTeX hay gặp trong chữ do AI sinh ra:
// - JSON "\b", "\f", "\t", "\r" bị hiểu thành ký tự điều khiển (\begin → backspace + "egin")
// - Dấu \ bị nhân đôi (\\begin, \\frac) làm KaTeX hiện "begincases"
// - Công thức thiếu dấu $ (hay gặp ở phương án trắc nghiệm)
const TEXCMD = "begin|end|frac|dfrac|tfrac|sqrt|cdot|times|div|le|ge|leq|geq|neq|ne|pi|alpha|beta|gamma|Delta|delta|text|textbf|left|right|Rightarrow|Leftrightarrow|Leftarrow|iff|implies|pm|mp|infty|circ|angle|triangle|widehat|overline|sin|cos|tan|cot|in|notin|mathbb|quad|qquad|approx|perp|parallel|cup|cap|emptyset|varnothing|cdots|ldots|dots|hat|vec|log|max|min|sim|equiv|over|limits|sum|prod|int|lt|gt|%";
// Lệnh "bịa" mà model nhẹ đôi khi viết (câu cũ đã lưu trong kho) → đổi sang lệnh chuẩn
const KMACROS = { "\\raiz": "\\sqrt", "\\rox": "\\approx", "\\aprox": "\\approx", "\\can": "\\sqrt" };
const VN = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
function fixTex(s) {
  s = String(s ?? "")
    .replace(/\x08/g, "\\b").replace(/\x0c/g, "\\f").replace(/\r(?=[a-zA-Z])/g, "\\r").replace(/\t(?=[a-zA-Z])/g, "\\t")
    .replace(new RegExp("\\\\\\\\(?=(" + TEXCMD + ")(?![a-zA-Z]))", "g"), "\\");
  if (!s.includes("$") && !/\\\(|\\\[/.test(s) && /\\[a-zA-Z]+|\^\{|_\{/.test(s) && !VN.test(s)) s = "$" + s + "$";
  return s;
}
function md(text) {
  const maths = [];
  let s = fixTex(text);
  s = s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (_, a, b) => { maths.push([a ?? b, true]); return `@@M${maths.length - 1}@@`; });
  s = s.replace(/\$([^$]+?)\$|\\\(([\s\S]+?)\\\)/g, (_, a, b) => { maths.push([a ?? b, false]); return `@@M${maths.length - 1}@@`; });
  let html = window.marked ? marked.parse(s, { breaks: true }) : esc(s).replace(/\n/g, "<br>");
  html = html.replace(/<script/gi, "&lt;script").replace(/ on\w+=/gi, " data-x=");
  return html.replace(/@@M(\d+)@@/g, (_, i) => {
    const [tex, display] = maths[+i];
    try { return window.katex ? katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false, macros: KMACROS }) : esc(tex); } catch { return esc(tex); }
  });
}
const mdi = (t) => md(t).replace(/^<p>([\s\S]*)<\/p>\s*$/, "$1");

function qHTML(q, i, opts = {}) {
  return `<div class="q" data-i="${i}">
    <div class="qh"><b>${opts.label || "Câu " + (i + 1)}</b><span>${q.topic ? `<span class="tag gray">${esc(q.topic)}</span>` : ""}<span class="tag d${q.difficulty || 1}">${DIFF[q.difficulty || 1]}</span>${q.hasFigure ? '<span class="tag warn" title="Bài gốc có hình vẽ trong tài liệu">có hình</span>' : ""}</span></div>
    <div class="qt md">${md(q.question)}</div>${q.image ? `<img class="qimg" src="${q.image}" alt="Hình vẽ">` : ""}
    ${q.source ? `<div class="small muted">Nguồn: ${esc(q.source)}</div>` : ""}
    ${opts.body || ""}
  </div>`;
}

function choicesHTML(q, sel, result) {
  if (q.type !== "trac_nghiem" || !q.choices?.length) return "";
  return `<div class="choices">${q.choices.map((c, k) => {
    const L = "ABCD"[k];
    let cls = sel === L ? " sel" : "";
    if (result) cls = L === String(result.answer || "").trim().toUpperCase()[0] ? " right" : sel === L ? " wrong" : "";
    return `<button class="choice${cls}" data-L="${L}" ${result ? "disabled" : ""}><span class="L">${L}.</span><span class="md">${mdi(c)}</span></button>`;
  }).join("")}</div>`;
}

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
  return `<div class="card"><h3>📸 ${title} (${pages.length} trang)</h3><div class="pages">${pages.map((p, k) => p.startsWith("data:application/pdf")
    ? `<button class="pg pdf" data-pg="${k}"><span>📄</span>Trang ${k + 1} (PDF)</button>`
    : `<button class="pg" data-pg="${k}"><img src="${p}" alt="Trang ${k + 1}"><span class="pgn">${k + 1}</span></button>`).join("")}</div><p class="small muted">Bấm vào trang để xem to.</p></div>`;
}
function bindPages(pages) {
  $$("[data-pg]").forEach((b) => (b.onclick = () => {
    const p = pages[+b.dataset.pg];
    if (p.startsWith("data:application/pdf")) { fetch(p).then((r) => r.blob()).then((bl) => window.open(URL.createObjectURL(bl), "_blank")); return; }
    const ov = document.createElement("div"); ov.className = "lightbox";
    ov.innerHTML = `<img src="${p}"><div class="lb-bar"><button class="btn sm white" data-d="-1">‹ Trang trước</button><span>Trang ${+b.dataset.pg + 1}/${pages.length}</span><button class="btn sm white" data-d="1">Trang sau ›</button><button class="btn sm red">✕ Đóng</button></div>`;
    let k = +b.dataset.pg;
    const show = () => { $("img", ov).src = pages[k]; $(".lb-bar span", ov).textContent = `Trang ${k + 1}/${pages.length}`; };
    ov.onclick = (e) => { if (e.target === ov || e.target.classList.contains("red")) ov.remove(); };
    $$("[data-d]", ov).forEach((x) => (x.onclick = () => { k = (k + +x.dataset.d + pages.length) % pages.length; if (pages[k].startsWith("data:application/pdf")) return; show(); }));
    document.body.appendChild(ov);
  }));
}
const pageTags = (ans) => ans?.pages?.length ? ` <span class="tag gray">📄 trang ${ans.pages.join(", ")}</span>` : "";
const readAsDataURL = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });

const fmtDate = (t) => t ? new Date(t).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "";
const loading = (msg = "Đang tải…") => `<div class="empty"><span class="spin"></span> ${msg}</div>`;

async function getBank(force) {
  if (!state.bank || force) state.bank = await api("bank");
  const g = curGrade();
  return state.bank.filter((q) => (q.grade || 9) === g); // chỉ các câu của khối đang xem
}
async function getStudents(force) {
  if (!state.students || force) state.students = await api("students");
  return state.students;
}

// ---------- Khung trang ----------
const NAV = {
  teacher: [["home", "🏠", "Tổng quan"], ["lop", "🏫", "Các khối lớp"], ["students", "👩‍🎓", "Học sinh"], ["assignments", "📋", "Bài đã giao"], ["assign", "➕", "Giao bài mới"], ["bank", "📚", "Kho bài tập"], ["generate", "✨", "Tạo bài bằng AI"], ["exams", "📝", "Luyện đề"], ["practice", "🎯", "Luyện tập"], ["sims", "🧪", "Mô phỏng"], ["formulas", "📐", "Sổ tay công thức"], ["chat", "🤖", "Trợ lý AI"]],
  student: [["home", "🏠", "Trang của em"], ["lop", "📂", "Tài liệu, đề thi"], ["exams", "📝", "Luyện đề"], ["practice", "🎯", "Luyện tập"], ["sims", "🧪", "Mô phỏng"], ["formulas", "📐", "Sổ tay công thức"], ["chat", "🤖", "Gia sư AI"], ["rank", "🏆", "Bảng xếp hạng"]],
};
const NAV_SEC = {
  teacher: { home: "Quản lý lớp", bank: "Kho học liệu & AI", exams: "Luyện tập & Công cụ" },
  student: { home: "Học tập", sims: "Công cụ & Thi đua" },
};

function shell(content) {
  const me = state.me;
  let cur = location.hash.slice(2).split("/")[0] || "home";
  if (cur === "exam") cur = "exams";
  const secs = NAV_SEC[me.role] || {};
  const logoSvg = `<span class="logo-badge" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L12 4l8 16H4z"/><circle cx="12" cy="14" r="2" fill="currentColor" stroke="none"/></svg></span>`;
  $("#app").innerHTML = `<div class="layout">
    <div class="mbar no-print">
      <a class="logo" href="#/home" style="padding:0">${logoSvg}<div>Dạy Tốt Học Tốt</div></a>
      <button class="btn white sm hamb" id="hamb">☰ Menu</button>
    </div>
    <div class="side-ov" id="side-ov"></div>
    <aside class="side" id="side">
      <a class="logo" href="#/home">${logoSvg}<div>Dạy Tốt Học Tốt<small>Toán THCS lớp 6–9</small></div></a>
      ${me.role === "teacher" ? `<div class="gsw"><span>Khối đang dạy</span><div>${GRADE_LIST.map((g) => `<button data-sg="${g}" class="${curGrade() === g ? "on" : ""}">${g}</button>`).join("")}</div></div>` : `<a class="gsw stu" href="#/lop/${curGrade()}"><span>${gInfo(curGrade()).icon}</span><span>Đang học <b>Lớp ${curGrade()}</b></span></a>`}
      <nav class="nav">${NAV[me.role].map(([k, i, t]) => `${secs[k] ? `<div class="nav-sec">${secs[k]}</div>` : ""}<a href="#/${k}" class="${cur === k ? "on" : ""}"><span class="ico">${i}</span>${t}</a>`).join("")}</nav>
      <div class="me">
        <div class="me-info">
          <span class="me-av">${me.role === "teacher" ? "👩‍🏫" : "🧑‍🎓"}</span>
          <div style="min-width:0"><span class="me-name">${esc(me.name || (me.role === "teacher" ? "Giáo viên" : "Học sinh"))}</span><span class="me-role">${me.role === "teacher" ? `Giáo viên · Khối ${curGrade()}` : `Học sinh · Lớp ${curGrade()}`}</span></div>
        </div>
        <a href="#" id="logout" title="Đăng xuất">Thoát</a>
      </div>
    </aside>
    <main class="main"><div id="view">${content}</div></main>
  </div>`;
  const closeMenu = () => { $("#side").classList.remove("open"); $("#side-ov").classList.remove("open"); };
  $("#logout").onclick = async (e) => { e.preventDefault(); await api("auth", { method: "DELETE" }); state.me = null; state.bank = state.students = null; location.hash = "#/"; boot(); };
  $$("[data-sg]").forEach((b) => (b.onclick = () => { setGrade(+b.dataset.sg); route(); toast(`Đang xem khối ${b.dataset.sg}`); }));
  $("#hamb").onclick = () => { $("#side").classList.toggle("open"); $("#side-ov").classList.toggle("open"); };
  $("#side-ov").onclick = closeMenu;
  $$(".nav a").forEach((a) => (a.onclick = closeMenu));
}
const view = () => $("#view");

// ---------- Đăng nhập ----------
function loginBoxHTML() {
  return `<div style="text-align:center;margin-bottom:20px">
      <div style="display:inline-grid;place-items:center;width:54px;height:54px;border-radius:16px;background:var(--brand);color:#fff;box-shadow:0 8px 20px rgba(29,78,216,.25);margin-bottom:12px">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L12 4l8 16H4z"/><circle cx="12" cy="14" r="2" fill="currentColor" stroke="none"/></svg>
      </div>
      <h1>Đăng nhập hệ thống</h1>
      <p class="muted small" style="margin:6px 0 0">Chọn vai trò để vào luyện tập, làm bài giao và trao đổi với gia sư AI</p>
    </div>
    <div class="card">
      <div class="tabs" id="lt"><button data-r="student" class="on">🧑‍🎓 Học sinh</button><button data-r="teacher">👩‍🏫 Giáo viên</button></div>
      <form id="f"></form>
    </div>`;
}
async function bindLogin() {
  const st = await api("auth");
  let role = "student";
  const render = () => {
    $$("#lt button").forEach((b) => b.classList.toggle("on", b.dataset.r === role));
    $("#f").innerHTML = role === "student"
      ? `<label>Mã học sinh (giáo viên đưa cho em)</label><input type="text" name="code" placeholder="vd: a7k2mq" autocomplete="off" autofocus><p></p><button class="btn" style="width:100%">Vào học 🚀</button>`
      : st.teacherSetup
        ? `<label>Mật khẩu giáo viên</label><input type="password" name="password" autofocus><p></p><button class="btn" style="width:100%">Đăng nhập</button>`
        : `<p class="fb info">Lần đầu sử dụng: hãy đặt tên và mật khẩu cho tài khoản giáo viên.</p><label>Tên hiển thị</label><input type="text" name="name" placeholder="vd: Thầy Mạnh"><label>Mật khẩu mới (ít nhất 6 ký tự)</label><input type="password" name="password"><p></p><button class="btn" style="width:100%">Tạo tài khoản giáo viên</button>`;
  };
  $$("#lt button").forEach((b) => (b.onclick = (e) => { e.preventDefault(); role = b.dataset.r; render(); }));
  render();
  $("#f").onsubmit = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    try { await api("auth", { body: { role, ...fd } }); location.hash = "#/home"; boot(); } catch (err) { toast(err.message); }
  };
}

// ---------- Trang chủ giáo viên ----------
async function teacherHome() {
  view().innerHTML = loading();
  const [students, assigns] = await Promise.all([getStudents(true), api("assignments")]);
  let subCount = 0, expected = 0, pending = 0;
  assigns.forEach((a) => a.studentIds.forEach((sid) => { expected++; const s = a.status[sid]; if (s) { subCount++; if (s.pending || !s.reviewed) pending++; } }));
  const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const activeToday = students.filter((s) => s.stats?.lastDay === today).length;
  const recent = assigns.slice(0, 6);
  view().innerHTML = `<div class="top"><h1>Chào ${esc(state.me.name)} 👋</h1><a class="btn" href="#/assign">＋ Giao bài mới</a></div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="stat s1"><b>${students.length}</b>Học sinh</div>
    <div class="stat s2"><b>${subCount}/${expected}</b>Bài đã nộp</div>
    <div class="stat s3"><b>${pending}</b>Bài chờ GV xem</div>
    <div class="stat s4"><b>${activeToday}</b>HS học hôm nay</div>
  </div>
  <div class="card"><h2>Tình hình làm bài</h2>${!recent.length ? '<div class="empty">Chưa giao bài nào. <a href="#/assign">Giao bài đầu tiên</a></div>' : `<div style="overflow-x:auto"><table><tr><th>Học sinh</th>${recent.map((a) => `<th><a href="#/assignments/${a.id}">${esc(a.title)}</a><br><span class="small">${a.dueAt ? "Hạn " + fmtDate(a.dueAt) : ""}</span></th>`).join("")}</tr>
    ${students.map((s) => `<tr><td><b>${esc(s.name)}</b><div class="small muted">🔥${s.stats?.streak || 0} · ${s.stats?.xp || 0} XP</div></td>${recent.map((a) => {
      if (!a.studentIds.includes(s.id)) return "<td class='muted'>–</td>";
      const st = a.status[s.id];
      if (!st) { const late = a.dueAt && Date.now() > new Date(a.dueAt); return `<td><span class="tag ${late ? "bad" : "gray"}">${late ? "Quá hạn" : "Chưa làm"}</span></td>`; }
      return `<td><a href="#/review/${a.id}/${s.id}"><span class="tag ${st.score >= 8 ? "ok" : st.score >= 5 ? "warn" : "bad"}">${st.score} điểm</span></a>${st.reviewed ? "" : '<span class="tag gray">chưa xem</span>'}</td>`;
    }).join("")}</tr>`).join("")}</table></div>`}</div>
  <div class="grid g2">
    <div class="card"><h2>🏆 Bảng xếp hạng XP</h2>${leaderTable(students.map((s) => ({ name: s.name, xp: s.stats?.xp || 0, streak: s.stats?.streak || 0, badges: s.stats?.badges?.length || 0 })).sort((a, b) => b.xp - a.xp).slice(0, 10))}</div>
    <div class="card"><h2>Bắt đầu nhanh</h2><ol class="md"><li>Vào <a href="#/students">Học sinh</a> thêm học sinh, mỗi em có một <b>mã đăng nhập</b>.</li><li>Vào <a href="#/assign">Giao bài mới</a>, chọn câu từ kho đề cương hoặc để AI tạo.</li><li>Học sinh làm bài online (gõ hoặc chụp ảnh bài viết tay). Gemini chấm ngay, thầy cô xem lại và sửa điểm.</li><li>Học sinh tự luyện, xem mô phỏng, hỏi gia sư AI để tích XP và huy hiệu.</li></ol></div>
  </div>`;
}

function leaderTable(rows) {
  if (!rows.length) return '<div class="empty">Chưa có dữ liệu</div>';
  return `<table class="lb">${rows.map((r, i) => `<tr class="${r.me ? "me" : ""}"><td>${["🥇", "🥈", "🥉"][i] || i + 1}</td><td>${esc(r.name)}${r.me ? " (em)" : ""}</td><td>${r.xp} XP</td><td>🔥${r.streak}</td><td>🏅${r.badges}</td></tr>`).join("")}</table>`;
}

// ---------- Học sinh ----------
async function studentsPage() {
  view().innerHTML = loading();
  const list = await getStudents(true);
  view().innerHTML = `<div class="top"><h1>Học sinh</h1></div>
  <div class="card"><h3>Thêm học sinh</h3><form id="add" class="row"><input type="text" name="name" placeholder="Họ tên" required><select name="grade" class="auto" style="width:auto">${GRADE_LIST.map((g) => `<option value="${g}" ${g === curGrade() ? "selected" : ""}>Khối ${g}</option>`).join("")}</select><input type="text" name="className" placeholder="Lớp (vd 9A1)"><input type="text" name="note" placeholder="Ghi chú (điểm mạnh/yếu…)"><button class="btn auto">Thêm</button></form></div>
  <div class="card">${!list.length ? '<div class="empty">Chưa có học sinh</div>' : `<div style="overflow-x:auto"><table><tr><th>Họ tên</th><th>Khối / lớp</th><th>Mã đăng nhập</th><th>Tiến độ</th><th>Ghi chú</th><th></th></tr>
    ${list.map((s) => `<tr data-id="${s.id}"><td><b>${esc(s.name)}</b></td><td><span class="tag" style="background:${gInfo(s.grade || 9).color}22;color:${gInfo(s.grade || 9).color}">Khối ${s.grade || 9}</span> ${esc(s.className)}</td><td><code style="font-size:17px;background:#eef2ff;padding:2px 8px;border-radius:6px">${esc(s.code)}</code></td>
    <td class="small">${s.stats ? `Lv ${LEVEL(s.stats.xp).lv} · ${s.stats.xp} XP · 🔥${s.stats.streak}<br>${s.stats.practiced} câu luyện, đúng ${s.stats.correct}<br>Học gần nhất: ${s.stats.lastDay || "–"}` : '<span class="muted">Chưa học</span>'}</td>
    <td class="small">${esc(s.note)}</td><td class="row" style="flex-wrap:nowrap"><button class="btn sm ghost auto" data-act="edit">Sửa</button><button class="btn sm white auto" data-act="code">Đổi mã</button><button class="btn sm red auto" data-act="del">Xoá</button></td></tr>`).join("")}</table></div>
    <p class="small muted">Học sinh vào trang web, chọn "Học sinh" và nhập mã để đăng nhập.</p>`}</div>`;
  $("#add").onsubmit = async (e) => {
    e.preventDefault();
    try { const s = await api("students", { body: Object.fromEntries(new FormData(e.target)) }); toast(`Đã thêm ${s.name}. Mã: ${s.code}`, 5000); studentsPage(); } catch (err) { toast(err.message); }
  };
  $$("tr[data-id] button").forEach((b) => (b.onclick = async () => {
    const id = b.closest("tr").dataset.id, s = list.find((x) => x.id === id);
    if (b.dataset.act === "del") { if (!confirm(`Xoá học sinh ${s.name}?`)) return; await api("students?id=" + id, { method: "DELETE" }); }
    if (b.dataset.act === "code") { if (!confirm("Tạo mã đăng nhập mới? Mã cũ sẽ không dùng được nữa.")) return; await api("students", { method: "PUT", body: { id, resetCode: true } }); }
    if (b.dataset.act === "edit") {
      const name = prompt("Họ tên", s.name); if (name == null) return;
      const grade = prompt("Khối (6, 7, 8 hoặc 9)", s.grade || 9) ?? s.grade;
      const className = prompt("Lớp", s.className || "") ?? s.className;
      const note = prompt("Ghi chú", s.note || "") ?? s.note;
      await api("students", { method: "PUT", body: { id, name, className, note, grade } });
    }
    studentsPage();
  }));
}

// ---------- Kho bài tập / chọn câu ----------
function bankFilterHTML() {
  return `<div class="row"><select id="ft"><option value="">Tất cả chủ đề</option>${TOPICS.map((t) => `<option>${t}</option>`).join("")}</select>
  <select id="fd" class="auto"><option value="">Mọi mức độ</option><option value="1">Cơ bản</option><option value="2">Vận dụng</option><option value="3">Nâng cao</option></select>
  <select id="fy" class="auto"><option value="">Mọi dạng</option><option value="trac_nghiem">Trắc nghiệm</option><option value="tu_luan">Tự luận</option></select>
  <input type="text" id="fq" placeholder="Tìm trong đề…"><label class="auto small" style="margin:0"><input type="checkbox" id="fnf"> Bỏ bài có hình</label></div>`;
}
function applyFilter(bank) {
  const t = $("#ft").value, d = $("#fd").value, y = $("#fy").value, q = $("#fq").value.toLowerCase(), nf = $("#fnf").checked;
  return bank.filter((x) => (!t || x.topic === t) && (!d || x.difficulty == d) && (!y || x.type === y) && (!q || x.question.toLowerCase().includes(q) || (x.source || "").toLowerCase().includes(q)) && (!nf || !x.hasFigure));
}

async function bankPage() {
  view().innerHTML = loading("Đang tải kho bài…");
  const bank = await getBank(true);
  view().innerHTML = `<div class="top"><h1>Kho bài tập lớp ${curGrade()} <span class="tag">${bank.length} câu</span></h1><a class="btn ghost" href="#/generate">✨ Tạo thêm bằng AI</a></div>
  <div class="card">${bankFilterHTML()}</div>${!bank.length ? `<div class="fb info">Kho lớp ${curGrade()} chưa có câu nào. Bấm <a href="#/generate">✨ Tạo thêm bằng AI</a> rồi lưu vào kho, hoặc dùng "Lấy câu hỏi từ file đề" ở <a href="#/assign">Giao bài mới</a>. Câu AI tạo khi học sinh luyện tập cũng tự lưu vào đây.</div>` : ""}<p class="small muted">Đáp án và lời giải trong kho được Gemini trích và tự giải từ các file PDF, có thể có chỗ sai. Thầy cô bấm "Sửa" để chỉnh; AI chấm bài cũng tự kiểm tra lại chứ không tin tuyệt đối vào đáp án này.</p><div id="cnt" class="muted small"></div><div id="list"></div>`;
  let shown = 30;
  const draw = () => {
    const f = applyFilter(bank);
    $("#cnt").textContent = `${f.length} câu phù hợp`;
    $("#list").innerHTML = f.slice(0, shown).map((q, i) => qHTML(q, i, { label: `#${i + 1}`, body: `${choicesHTML(q)}<details style="margin-top:8px"><summary class="small" style="cursor:pointer;color:var(--brand)">Xem đáp án & lời giải</summary><div class="fb info md"><b>Đáp án:</b> ${mdi(q.answer || "–")}<br>${md(q.solution || "")}</div></details><div class="row" style="margin-top:8px"><button class="btn sm white auto" data-edit="${q.id}">✏️ Sửa đáp án/lời giải</button>${q.id.startsWith("c_") ? `<button class="btn sm red auto" data-del="${q.id}">Xoá câu này</button>` : ""}${q.edited ? '<span class="tag ok auto">GV đã sửa</span>' : ""}</div>` })).join("") + (f.length > shown ? `<button class="btn ghost" id="more" style="width:100%">Xem thêm</button>` : "");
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
    <label>Dạng</label><select id="ey"><option value="tu_luan">Tự luận</option><option value="trac_nghiem" ${q.type === "trac_nghiem" ? "selected" : ""}>Trắc nghiệm</option></select>
    <div id="ecw"><label>Các phương án (mỗi dòng một phương án, không ghi "A.")</label><textarea id="ec" style="min-height:90px">${esc((q.choices || []).join("\n"))}</textarea></div>
    <label>Đáp án <span class="small muted" style="font-weight:400">(trắc nghiệm ghi A, B, C hoặc D)</span></label><input type="text" id="ea" value="${esc(q.answer)}">
    <label>Lời giải</label><textarea id="es" style="min-height:140px">${esc(q.solution)}</textarea>
    <div class="row"><div><label>Chủ đề</label><select id="et">${TOPICS.map((t) => `<option ${t === q.topic ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <div class="auto"><label>Mức độ</label><select id="ed">${[1, 2, 3].map((x) => `<option value="${x}" ${x == q.difficulty ? "selected" : ""}>${DIFF[x]}</option>`).join("")}</select></div></div>
    <p class="small muted">Viết công thức trong $...$, ví dụ $x^2 - 5x + 6 = 0$.</p>
    <div class="row"><button class="btn ok auto" id="esv">Lưu</button><button class="btn ghost auto" id="eai">🤖 Nhờ AI giải lại</button><button class="btn white auto" id="ecl">Huỷ</button></div></div>`;
  document.body.appendChild(d);
  const ety = () => ($("#ecw").style.display = $("#ey").value === "trac_nghiem" ? "" : "none");
  ety(); $("#ey").onchange = ety;
  $("#ecl").onclick = () => d.remove();
  $("#eai").onclick = async () => {
    $("#eai").disabled = true; $("#eai").innerHTML = '<span class="spin"></span>';
    try { const r = await api("ai/explain", { body: { question: $("#eq").value, mode: "solution" } }); $("#es").value = r.text; } catch (e) { toast(e.message); }
    $("#eai").disabled = false; $("#eai").textContent = "🤖 Nhờ AI giải lại";
  };
  $("#esv").onclick = async () => {
    const type = $("#ey").value;
    const choices = type === "trac_nghiem" ? $("#ec").value.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 4) : [];
    if (type === "trac_nghiem" && choices.length < 2) return toast("Trắc nghiệm cần ít nhất 2 phương án");
    const patch = { id: q.id, question: $("#eq").value, type, choices, answer: $("#ea").value, solution: $("#es").value, topic: $("#et").value, difficulty: +$("#ed").value };
    try { await api("bank", { method: "PUT", body: patch }); Object.assign(q, patch, { edited: true }); d.remove(); toast("Đã lưu"); done && done(); } catch (e) { toast(e.message); }
  };
}

// ---------- Tạo bài bằng AI ----------
function genFormHTML(maxCount) {
  return `<div class="row"><div><label>Chủ đề</label><select id="gt">${TOPICS.slice(0, -1).map((t) => `<option>${t}</option>`).join("")}</select></div>
  <div class="auto"><label>Mức độ</label><select id="gd"><option value="1">Cơ bản</option><option value="2" selected>Vận dụng</option><option value="3">Nâng cao</option></select></div>
  <div class="auto"><label>Dạng</label><select id="gy"><option value="tron">Trộn</option><option value="trac_nghiem">Trắc nghiệm</option><option value="tu_luan">Tự luận</option></select></div>
  <div class="auto"><label>Số câu</label><input type="number" id="gn" value="${Math.min(5, maxCount)}" min="1" max="${maxCount}" style="width:80px"></div></div>`;
}

async function generatePage() {
  view().innerHTML = `<div class="top"><h1>✨ Tạo bài tập lớp ${curGrade()} bằng AI</h1></div>
  <div class="card"><p class="muted">Gemini tạo bài mới theo chủ đề, lấy các bài trong đề cương của các trường làm mẫu. Kiểm tra lại rồi lưu vào kho để giao cho học sinh.</p>${genFormHTML(10)}
  <label>Yêu cầu thêm (không bắt buộc)</label><input type="text" id="gx" placeholder="vd: bài toán thực tế về mua bán, giảm giá">
  <p></p><button class="btn" id="go">✨ Tạo bài</button></div><div id="out"></div>`;
  $("#go").onclick = async () => {
    const btn = $("#go"); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Gemini đang soạn…';
    try {
      const items = await api("ai/generate", { body: { grade: curGrade(), topic: $("#gt").value, difficulty: $("#gd").value, type: $("#gy").value, count: $("#gn").value, extra: $("#gx").value } });
      const keep = items.map(() => true);
      const draw = () => {
        $("#out").innerHTML = `<div class="card"><div class="row"><h2>${items.length} câu mới</h2><button class="btn ok auto" id="save">💾 Lưu các câu đã chọn vào kho</button></div>
        <p class="small muted">AI có thể sai: đọc lại từng câu, bấm ✏️ Sửa để chỉnh đề, phương án, đáp án hoặc lời giải trước khi lưu.</p>${items.map((q, i) => qHTML(q, i, { body: `${choicesHTML(q)}<div class="fb info md"><b>Đáp án:</b> ${mdi(q.answer)}<br>${md(q.solution)}</div><div class="row" style="margin-top:8px"><label class="small auto" style="margin:0"><input type="checkbox" class="keep" data-i="${i}" ${keep[i] ? "checked" : ""}> Giữ câu này</label><button class="btn sm white auto" data-ged="${i}">✏️ Sửa</button>${q.edited ? '<span class="tag ok auto">đã sửa</span>' : ""}</div>` })).join("")}</div>`;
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
    btn.disabled = false; btn.innerHTML = "✨ Tạo bài";
  };
}

// ---------- Giao bài ----------
async function assignPage() {
  view().innerHTML = loading();
  const [bank, students] = await Promise.all([getBank(), getStudents(true)]);
  const picked = [];
  view().innerHTML = `<div class="top"><h1>Giao bài mới</h1></div>
  <div class="grid g2" style="align-items:start">
  <div>
    <div class="card"><label>Tên bài</label><input type="text" id="title" placeholder="vd: Ôn tập hệ phương trình – tuần 1">
      <label>Lời dặn</label><textarea id="desc" placeholder="Các em làm cẩn thận, trình bày đầy đủ…"></textarea>
      <label>Hạn nộp</label><input type="datetime-local" id="due">
      <label>Cách chấm <span class="small muted" style="font-weight:400">(tích một hoặc cả hai)</span></label>
      <div class="modes">
        <label class="mode"><input type="checkbox" id="g-ai" checked><b>🤖 AI chấm ngay</b><span class="small muted">Nộp xong học sinh có điểm và nhận xét liền.</span></label>
        <label class="mode"><input type="checkbox" id="g-tc"><b>👩‍🏫 Giáo viên chấm</b><span class="small muted">Trắc nghiệm tự chấm; tự luận thầy cô cho điểm (có nút điền gợi ý của AI).</span></label>
      </div>
      <p class="small muted" style="margin:4px 0 0">Tích cả hai: học sinh có điểm AI ngay, thầy cô chấm lại sau. Hai điểm được lưu và hiện riêng; khi thầy cô đã chấm, <b>điểm thầy cô là điểm chính thức</b>.</p>
      <label>Giao cho</label>${students.length ? `<div><label class="small"><input type="checkbox" id="all"> Chọn tất cả học sinh khối ${curGrade()}</label>${[...students].sort((a, b) => ((b.grade || 9) === curGrade()) - ((a.grade || 9) === curGrade())).map((s) => `<label class="small" style="font-weight:400"><input type="checkbox" class="stu" data-g="${s.grade || 9}" value="${s.id}"> ${esc(s.name)} <span class="small muted">khối ${s.grade || 9}${s.className ? ", " + esc(s.className) : ""}</span></label>`).join("")}</div>` : '<p class="muted">Chưa có học sinh. <a href="#/students">Thêm học sinh</a></p>'}
    </div>
    <div class="card"><h2>Đã chọn <span id="pc">0</span> câu</h2><div id="picked"></div><button class="btn ok" id="send" style="width:100%">📤 Giao bài</button></div>
  </div>
  <div>
    <div class="card"><h3>📝 Giao đề từ Luyện đề</h3><p class="small muted" style="margin-top:0">Chọn một đề có sẵn: cả đề (kèm hình vẽ, đáp án, lời giải và điểm từng câu) được thêm vào bài ở cột bên trái. Học sinh làm như bài giao thường, nộp ảnh cả bài được.</p>
      <div class="row"><select id="exsel"><option value="">Đang tải danh sách đề…</option></select><button class="btn sm auto" id="exadd" disabled>＋ Thêm cả đề</button></div></div>
    <div class="card"><h3>📄 Lấy câu hỏi từ file đề</h3><p class="small muted" style="margin-top:0">Tải lên PDF hoặc ảnh chụp đề (tối đa 10 trang). AI đọc đề, tách từng câu, tự giải đáp án và lời giải; câu có hình được cắt hình từ ảnh chụp. Các câu được thêm vào bài ở cột bên trái để thầy cô <b>xem lại và sửa</b> trước khi giao.</p>
      <div class="row"><label class="btn sm white auto" style="margin:0">＋ Chọn file đề<input type="file" accept="image/*,application/pdf" multiple hidden id="xf"></label><button class="btn sm auto" id="xgo" disabled>🤖 AI đọc đề và thêm câu</button></div>
      <div class="pages" id="xp"></div></div>
    <div class="card"><h3>Lấy từ kho (${bank.length} câu)</h3>${bankFilterHTML()}<div class="row" style="margin-top:8px"><button class="btn sm ghost auto" id="rand">🎲 Chọn ngẫu nhiên 5 câu theo bộ lọc</button></div></div>
    <div class="card"><h3>Hoặc để AI tạo</h3>${genFormHTML(10)}<p></p><button class="btn sm" id="gen">✨ Tạo và thêm vào bài</button></div>
    <div id="list"></div>
  </div></div>`;
  const drawPicked = () => {
    $("#pc").textContent = picked.length;
    $("#picked").innerHTML = picked.length ? picked.map((q, i) => `<div class="q"><div class="qh"><b>Câu ${i + 1}</b><span>${q.type === "trac_nghiem" ? '<span class="tag gray">trắc nghiệm</span>' : ""}${q.hasFigure && !q.image ? '<span class="tag warn" title="Đề gốc có hình nhưng chưa có ảnh hình">⚠️ thiếu hình</span>' : ""}${q.source === "Tải lên từ file đề" ? '<span class="tag">từ file</span>' : ""}<button class="btn sm white" data-ed="${i}">✏️ Sửa</button> <button class="btn sm red" data-rm="${i}">✕</button></span></div><div class="md small">${md(q.question.length > 300 ? q.question.slice(0, 300) + "…" : q.question)}</div>${q.image ? `<img class="qimg sm" src="${q.image}">` : ""}${q.answer ? `<div class="small muted md">Đáp án${q.source === "Tải lên từ file đề" && !q.edited ? ' <span class="tag warn">AI tự giải, cần kiểm tra</span>' : ""}: ${mdi(q.answer.length > 120 ? q.answer.slice(0, 120) + "…" : q.answer)}</div>` : ""}</div>`).join("") : '<p class="muted">Bấm "Thêm" ở các câu bên phải, hoặc tải file đề lên.</p>';
    $$("[data-rm]").forEach((b) => (b.onclick = () => { picked.splice(+b.dataset.rm, 1); drawPicked(); drawList(); }));
    $$("[data-ed]").forEach((b) => (b.onclick = () => editPicked(picked, +b.dataset.ed, () => { drawPicked(); drawList(); })));
  };
  let shown = 20;
  const drawList = () => {
    const f = applyFilter(bank);
    $("#list").innerHTML = f.slice(0, shown).map((q, i) => qHTML(q, i, { label: `#${i + 1}`, body: `${choicesHTML(q)}<button class="btn sm ${picked.includes(q) ? "white" : "ghost"}" data-add="${q.id}" style="margin-top:8px">${picked.includes(q) ? "✓ Đã thêm" : "+ Thêm vào bài"}</button>` })).join("") + (f.length > shown ? `<button class="btn ghost" id="more" style="width:100%">Xem thêm</button>` : "");
    $("#more") && ($("#more").onclick = () => { shown += 20; drawList(); });
    $$("[data-add]").forEach((b) => (b.onclick = () => { const q = bank.find((x) => x.id === b.dataset.add); if (!picked.includes(q)) picked.push(q); drawPicked(); drawList(); }));
  };
  ["#ft", "#fd", "#fy", "#fnf"].forEach((s) => ($(s).onchange = () => { shown = 20; drawList(); }));
  $("#fq").oninput = () => { shown = 20; drawList(); };
  $("#rand").onclick = () => { applyFilter(bank).filter((q) => !picked.includes(q)).sort(() => Math.random() - 0.5).slice(0, 5).forEach((q) => picked.push(q)); drawPicked(); drawList(); };
  $("#all") && ($("#all").onchange = (e) => $$(".stu").forEach((c) => (c.checked = e.target.checked && +c.dataset.g === curGrade())));
  $("#gen").onclick = async () => {
    const b = $("#gen"); b.disabled = true; b.innerHTML = '<span class="spin"></span> Đang tạo…';
    try { const items = await api("ai/generate", { body: { grade: curGrade(), topic: $("#gt").value, difficulty: $("#gd").value, type: $("#gy").value, count: $("#gn").value } }); picked.push(...items); drawPicked(); toast(`Đã thêm ${items.length} câu do AI tạo`); } catch (e) { toast(e.message, 5000); }
    b.disabled = false; b.innerHTML = "✨ Tạo và thêm vào bài";
  };
  // Giao đề từ tab Luyện đề
  api("exams").then((d) => {
    const ex = (d.exams || d).filter((e) => (e.grade || 9) === curGrade()), groups = [...new Set(ex.map((e) => e.group))];
    $("#exsel").innerHTML = (ex.length ? '<option value="">– Chọn đề –</option>' : `<option value="">Chưa có đề lớp ${curGrade()} trong Luyện đề</option>`) + groups.map((g) => `<optgroup label="${esc(g)}">${ex.filter((e) => e.group === g).map((e) => `<option value="${e.id}">${esc(e.title)} (${e.duration} phút, ${e.questionCount} câu)</option>`).join("")}</optgroup>`).join("");
    $("#exsel").onchange = () => ($("#exadd").disabled = !$("#exsel").value);
  }).catch(() => ($("#exsel").innerHTML = '<option value="">Không tải được danh sách đề</option>'));
  $("#exadd").onclick = async () => {
    const b = $("#exadd"); b.disabled = true; b.innerHTML = '<span class="spin"></span>';
    try {
      const { exam: e } = await api(`exams/${$("#exsel").value}?full=1`);
      const items = await examToQuestions(e);
      picked.push(...items); drawPicked(); drawList();
      if (!$("#title").value.trim()) $("#title").value = "Luyện đề: " + e.title;
      if (!$("#desc").value.trim()) $("#desc").value = `Làm trong ${e.duration} phút như thi thật. Làm ra giấy, ghi rõ Câu 1, Câu 2a… rồi chụp ảnh nộp cả bài.`;
      toast(`Đã thêm ${items.length} câu của ${e.title} (tổng ${items.reduce((a, q) => a + q.points, 0)} điểm)`);
    } catch (err) { toast(err.message, 5000); }
    b.disabled = false; b.textContent = "➕ Thêm cả đề";
  };
  // Tải file đề: AI tách câu hỏi
  const xpages = [];
  const drawX = () => {
    $("#xp").innerHTML = xpages.map((p, k) => `<div class="pg">${p.startsWith("data:application/pdf") ? '<span class="pdfi">📄 PDF</span>' : `<img src="${p}">`}<span class="pgn">${k + 1}</span><div class="pgb"><button data-xr="${k}" title="Bỏ trang">✕</button></div></div>`).join("");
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
  $("#xgo").onclick = async () => {
    const b = $("#xgo"); b.disabled = true; b.innerHTML = '<span class="spin"></span> AI đang đọc đề (có thể mất 1 phút)…';
    try {
      const items = await api("ai/extract", { body: { grade: curGrade(),  pages: xpages } });
      let cut = 0;
      for (const q of items) {
        const src = q.figurePage && xpages[q.figurePage - 1];
        if (q.hasFigure && q.figureBox && src && src.startsWith("data:image/")) { try { q.image = await cropImage(src, q.figureBox); cut++; } catch {} }
        delete q.figurePage; delete q.figureBox;
      }
      picked.push(...items); drawPicked(); drawList();
      const noFig = items.filter((q) => q.hasFigure && !q.image).length;
      toast(`Đã thêm ${items.length} câu từ file${cut ? `, cắt được ${cut} hình` : ""}. ${noFig ? `${noFig} câu có hình cần thầy cô thêm ảnh hình (bấm ✏️ Sửa). ` : ""}Thầy cô xem lại đáp án trước khi giao nhé.`, 8000);
    } catch (e) { toast(e.message, 6000); }
    b.disabled = !xpages.length; b.textContent = "🤖 AI đọc đề và thêm câu";
  };
  $("#send").onclick = async () => {
    const studentIds = $$(".stu").filter((c) => c.checked).map((c) => c.value);
    const ga = $("#g-ai").checked, gt = $("#g-tc").checked;
    if (!ga && !gt) return toast("Thầy cô chọn ít nhất một cách chấm (AI hoặc giáo viên) nhé");
    try {
      await api("assignments", { body: { title: $("#title").value, description: $("#desc").value, grading: ga && gt ? "both" : gt ? "teacher" : "ai", dueAt: $("#due").value ? new Date($("#due").value).toISOString() : null, studentIds, questions: picked } });
      toast("Đã giao bài 🎉"); location.hash = "#/assignments";
    } catch (e) { toast(e.message); }
  };
  drawPicked(); drawList();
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
    const mcq = q.type === "trac_nghiem" && q.choices?.length;
    const parts = q.parts || [];
    const question = (q.stem || "") + parts.map((p) => `\n\n**${p.label})** ${p.text}${p.points ? ` *(${String(p.points).replace(".", ",")} điểm)*` : ""}`).join("");
    const answer = parts.length ? parts.filter((p) => p.answer).map((p) => `${p.label}) ${p.answer}`).join("; ") : q.answer || "";
    const solution = parts.length ? parts.map((p) => `**${p.label})**\n\n${p.solution || ""}`).join("\n\n") : q.solution || "";
    let image;
    if (q.figure) { try { image = await svgToPng(window.renderFigure(q.figure)); } catch {} }
    out.push({ id: `ex_${e.id}_${out.length}`, question: question.trim(), type: mcq ? "trac_nghiem" : "tu_luan", choices: mcq ? q.choices : [], answer, solution,
      topic: "", difficulty: 2, hasFigure: !!q.figure && !image, image, points: q.points || 1, source: `${e.title} – Câu ${q.num}` });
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
    <div class="row"><div><label>Dạng</label><select id="py"><option value="tu_luan">Tự luận</option><option value="trac_nghiem" ${q.type === "trac_nghiem" ? "selected" : ""}>Trắc nghiệm</option></select></div>
      <div class="auto"><label>Điểm</label><input type="number" id="pp" step="0.25" min="0.25" value="${q.points || 1}" style="width:90px"></div></div>
    <div id="pcw"><label>Các phương án (mỗi dòng một phương án, không ghi "A.")</label><textarea id="pc" style="min-height:90px">${esc((q.choices || []).join("\n"))}</textarea></div>
    <label>Đáp án</label><input type="text" id="pa" value="${esc(q.answer || "")}">
    <label>Lời giải</label><textarea id="ps" style="min-height:140px">${esc(q.solution || "")}</textarea>
    <label>Hình vẽ ${q.figureNote ? `<span class="small muted" style="font-weight:400">(AI mô tả: ${esc(q.figureNote)})</span>` : ""}</label>
    <div id="pim"></div>
    <div class="row"><label class="btn sm white auto" style="margin:0">📷 ${image ? "Thay ảnh hình" : "Thêm ảnh hình"}<input type="file" accept="image/*" hidden id="pif"></label><button class="btn sm white auto" id="pir">Bỏ ảnh hình</button></div>
    <p class="small muted">Công thức viết trong $...$, ví dụ $x^2 - 5x + 6 = 0$. ${opts.bank ? "Trắc nghiệm: đáp án ghi A, B, C hoặc D." : "Sửa ở đây chỉ áp dụng cho bài giao này."}</p>
    <div class="md small" id="pv"></div>
    <div class="row"><button class="btn ok auto" id="psv">Lưu</button><button class="btn ghost auto" id="pai">🤖 Nhờ AI giải lại</button><button class="btn white auto" id="pcl">Huỷ</button></div></div>`;
  document.body.appendChild(d);
  const drawImg = () => { $("#pim").innerHTML = image ? `<img class="qimg" src="${image}">` : '<span class="small muted">Chưa có ảnh hình.</span>'; $("#pir").style.display = image ? "" : "none"; };
  const prev = () => { $("#pv").innerHTML = `<div class="fb info"><b>Xem trước:</b> ${md($("#pq").value)}${$("#py").value === "trac_nghiem" ? $("#pc").value.split("\n").filter((x) => x.trim()).map((c, k) => `<div>${"ABCD"[k]}. ${mdi(c)}</div>`).join("") : ""}<div><b>Đáp án:</b> ${mdi($("#pa").value)}</div>${md($("#ps").value)}</div>`; };
  const ty = () => ($("#pcw").style.display = $("#py").value === "trac_nghiem" ? "" : "none");
  drawImg(); prev(); ty();
  if (opts.bank) { $("#pp").parentElement.style.display = "none"; $("#pim").previousElementSibling.style.display = $("#pim").style.display = $("#pif").closest(".row").style.display = "none"; }
  $("#py").onchange = () => { ty(); prev(); }; ["#pq", "#pc", "#pa", "#ps"].forEach((id) => ($(id).oninput = prev));
  $("#pif").onchange = async (ev) => { if (ev.target.files[0]) { image = await resizeImage(ev.target.files[0], 900); drawImg(); } };
  $("#pir").onclick = () => { image = ""; drawImg(); };
  $("#pcl").onclick = () => d.remove();
  $("#pai").onclick = async () => {
    $("#pai").disabled = true; $("#pai").innerHTML = '<span class="spin"></span>';
    try { const r = await api("ai/explain", { body: { question: $("#pq").value + (q.figureNote ? "\nHình vẽ: " + q.figureNote : ""), mode: "solution" } }); $("#ps").value = r.text; } catch (e) { toast(e.message); }
    $("#pai").disabled = false; $("#pai").textContent = "🤖 Nhờ AI giải lại";
  };
  $("#psv").onclick = () => {
    const type = $("#py").value;
    const choices = type === "trac_nghiem" ? $("#pc").value.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 4) : [];
    if (type === "trac_nghiem" && choices.length < 2) return toast("Trắc nghiệm cần ít nhất 2 phương án");
    picked[i] = { ...q, question: $("#pq").value, type, choices, answer: $("#pa").value, solution: $("#ps").value, points: Math.max(0.25, +$("#pp").value || 1), image: image || undefined, edited: true };
    d.remove(); done && done();
  };
}

const GRADING_TAG = {
  ai: '<span class="tag">🤖 AI chấm</span>',
  teacher: '<span class="tag warn">👩‍🏫 GV chấm</span>',
  both: '<span class="tag">🤖 AI chấm</span> <span class="tag warn">👩‍🏫 GV chấm lại</span>',
};
const gradingOf = (a) => (a.grading === "teacher" || a.grading === "both" ? a.grading : "ai");

async function assignmentsPage(id) {
  view().innerHTML = loading();
  const [list, students] = await Promise.all([api("assignments"), getStudents()]);
  const name = (sid) => students.find((s) => s.id === sid)?.name || "(đã xoá)";
  const items = id ? list.filter((a) => a.id === id) : list;
  view().innerHTML = `<div class="top"><h1>${id ? "Chi tiết bài giao" : "Bài đã giao"}</h1><a class="btn" href="#/assign">＋ Giao bài mới</a></div>
  ${!items.length ? '<div class="card empty">Chưa có bài nào</div>' : items.map((a) => {
    const done = a.studentIds.filter((s) => a.status[s]).length;
    return `<div class="card"><div class="row"><div><h2 style="margin:0">${esc(a.title)}</h2><div class="small muted">${GRADING_TAG[gradingOf(a)]} ${a.questionCount} câu · giao ${fmtDate(a.createdAt)}${a.dueAt ? " · hạn " + fmtDate(a.dueAt) : ""}</div></div><div class="auto"><span class="tag ${done === a.studentIds.length ? "ok" : "warn"}">${done}/${a.studentIds.length} đã nộp</span> <button class="btn sm red" data-del="${a.id}">Xoá bài</button></div></div>
    ${a.description ? `<p class="small">${esc(a.description)}</p>` : ""}
    <div class="progress" style="margin:10px 0"><div style="width:${(done / a.studentIds.length) * 100}%"></div></div>
    <table>${a.studentIds.map((sid) => { const s = a.status[sid]; return `<tr><td>${esc(name(sid))}</td><td>${s ? `${s.aiScore != null ? `<span class="tag ${s.reviewed ? "gray" : s.aiScore >= 8 ? "ok" : s.aiScore >= 5 ? "warn" : "bad"}" title="Điểm AI chấm">🤖 ${s.aiScore}</span> ` : ""}${s.teacherScore != null ? `<span class="tag ${s.teacherScore >= 8 ? "ok" : s.teacherScore >= 5 ? "warn" : "bad"}" title="Điểm giáo viên chấm (chính thức)">👩‍🏫 ${s.teacherScore}</span> ` : ""}<span class="small muted">nộp ${fmtDate(s.submittedAt)}</span> ${s.pages ? `<span class="tag gray">📸 ${s.pages} trang</span> ` : ""}${s.pending ? '<span class="tag warn">⏳ cần GV chấm</span>' : ""}${s.reviewed && gradingOf(a) === "ai" ? '<span class="tag ok">GV đã xem</span>' : ""}` : '<span class="tag gray">Chưa làm</span>'}</td><td>${s ? `<a class="btn sm ${s.pending ? "" : "ghost"}" href="#/review/${a.id}/${sid}">${s.pending ? "✍️ Chấm bài" : "Xem bài làm"}</a>` : ""}</td></tr>`; }).join("")}</table></div>`;
  }).join("")}`;
  $$("[data-del]").forEach((b) => (b.onclick = async () => { if (!confirm("Xoá bài này và toàn bộ bài làm của học sinh?")) return; await api("assignments/" + b.dataset.del, { method: "DELETE" }); assignmentsPage(); }));
}

async function reviewPage(aid, sid) {
  view().innerHTML = loading();
  const [{ assignment: a, submission: sub, pages }, students] = await Promise.all([api(`assignments/${aid}?student=${sid}`), getStudents()]);
  const gmode = gradingOf(a), tmode = gmode === "teacher";
  const aiG = sub.ai?.grading || [];
  const stu = students.find((s) => s.id === sid);
  if (!sub) { view().innerHTML = '<div class="card empty">Học sinh chưa nộp bài.</div>'; return; }
  view().innerHTML = `<div class="top"><h1>${esc(stu?.name)} – ${esc(a.title)}</h1><div>${sub.ai ? `<span class="tag ${sub.reviewed ? "gray" : ""}" style="font-size:16px">🤖 AI: ${sub.ai.score}</span> ` : ""}${sub.reviewed ? `<span class="tag ok" style="font-size:18px">👩‍🏫 GV: ${sub.finalScore ?? sub.score} / 10</span>` : `<span class="tag warn">👩‍🏫 GV chưa chấm</span>`}</div></div>
  <p class="muted small">Nộp lúc ${fmtDate(sub.submittedAt)} ${sub.late ? '<span class="tag bad">nộp muộn</span>' : ""}. ${sub.reviewed
    ? "Thầy cô đã chấm bài này; có thể sửa lại." : tmode
    ? "<b>Chế độ giáo viên chấm:</b> trắc nghiệm đã tự chấm, các câu tự luận chờ thầy cô cho điểm (0–1 mỗi câu). Có thể bấm “AI chấm gợi ý” rồi sửa lại."
    : gmode === "both" ? "<b>AI chấm + giáo viên chấm:</b> học sinh đã thấy điểm AI. Ô điểm bên dưới đang điền sẵn điểm AI, thầy cô sửa lại rồi bấm Lưu; điểm thầy cô là điểm chính thức, điểm AI vẫn được giữ để so sánh."
    : "AI đã chấm sơ bộ; thầy cô có thể sửa điểm từng câu (0–1) và nhận xét. Khi lưu, điểm thầy cô là điểm chính thức, điểm AI vẫn được giữ."}</p>
  ${sub.pageCount ? `<div class="fb info small">📸 Học sinh nộp cả bài bằng ${sub.pageCount} trang ảnh. ${sub.splitError ? "AI chưa tách được bài theo câu (" + esc(sub.splitError) + "), thầy cô xem ảnh bên dưới để chấm." : "AI đã tách bài làm theo từng câu (chép lại bên dưới mỗi câu, kèm số trang) để thầy cô đối chiếu với ảnh gốc."}</div><p></p>` : ""}
  ${pagesHTML(pages, "Ảnh bài làm của học sinh")}
  ${a.questions.map((q, i) => {
    const ans = sub.answers[i] || {}, g = sub.grading[i] || {};
    return qHTML(q, i, { body: `${choicesHTML(q, ans.choice, { answer: q.answer })}
      ${q.type !== "trac_nghiem" ? `<div class="fb info"><b>Bài làm${ans.fromWhole ? " (AI chép lại từ ảnh)" : ""}:</b>${pageTags(ans)}<div class="md">${md(ans.text || (ans.fromWhole ? "(xem ảnh bài làm ở trên)" : "(không gõ chữ)"))}</div>${ans.image ? `<img class="thumb" src="${ans.image}">` : ""}</div>` : ans.fromWhole && ans.choice ? `<div class="small muted">AI đọc từ ảnh: chọn ${esc(ans.choice)}${pageTags(ans)}</div>` : ""}
      <details><summary class="small" style="cursor:pointer;color:var(--brand)">Đáp án tham khảo</summary><div class="md small"><b>${mdi(q.answer)}</b><br>${md(q.solution)}</div></details>
      ${q.type !== "trac_nghiem" && aiG[i] && !aiG[i].pending && sub.reviewed ? `<div class="fb info small md">🤖 <b>AI chấm: ${aiG[i].score}</b>${aiG[i].score !== g.score ? " (khác điểm thầy cô)" : ""}${aiG[i].feedback ? ` – ${md(aiG[i].feedback)}` : ""}</div>` : ""}
      <div class="row" style="margin-top:8px"><div class="auto"><label>Điểm (0–1) ${g.pending ? '<span class="tag warn">chờ chấm</span>' : ""}</label><div class="qsrow"><input type="number" step="0.25" min="0" max="1" class="gs" value="${g.score ?? 0}" style="width:80px">${[0, 0.5, 1].map((v) => `<button class="btn sm white qs" data-v="${v}" style="padding:6px 8px">${v}</button>`).join("")}</div></div><div><label>Nhận xét ${g.suggested ? '<span class="tag">AI gợi ý</span>' : g.ai ? '<span class="tag">AI</span>' : ""}</label><textarea class="gf" style="min-height:60px">${esc(g.feedback || "")}</textarea></div></div>` });
  }).join("")}
  <div class="card"><label>Nhận xét chung</label><textarea id="cm">${esc(sub.comment || "")}</textarea>
  <div class="row"><button class="btn ok auto" id="save">💾 Lưu chấm điểm</button><button class="btn white auto" id="redo">↺ Cho làm lại</button><button class="btn ghost auto" id="aig">🤖 AI chấm gợi ý</button><button class="btn ghost auto" id="ai">💬 AI viết nhận xét chung</button></div></div>`;
  bindPages(pages);
  $$(".qs").forEach((b) => (b.onclick = () => { b.parentElement.querySelector(".gs").value = b.dataset.v; }));
  $("#aig").onclick = async () => {
    if (!confirm("Nhờ AI chấm gợi ý toàn bộ các câu? Điểm/nhận xét đang nhập (chưa lưu) sẽ được thay bằng gợi ý của AI.")) return;
    const b = $("#aig"); b.disabled = true; b.innerHTML = '<span class="spin"></span> AI đang chấm…';
    try {
      const r = await api(`assignments/${aid}`, { method: "PUT", body: { studentId: sid, aiGrade: true } });
      if (sub.reviewed) { // giữ trang, chỉ điền gợi ý vào ô để thầy cô so sánh rồi lưu
        (r.ai?.grading || []).forEach((g, i) => { if ($$(".gs")[i] && !g.pending) { $$(".gs")[i].value = g.score; $$(".gf")[i].value = g.feedback || ""; } });
        toast("Đã điền điểm AI vào các ô, thầy cô sửa rồi bấm Lưu nhé"); b.disabled = false; b.textContent = "🤖 AI chấm gợi ý";
      } else { toast("AI đã chấm gợi ý, thầy cô kiểm tra rồi bấm Lưu nhé"); reviewPage(aid, sid); }
    }
    catch (e) { toast(e.message, 5000); b.disabled = false; b.textContent = "🤖 AI chấm gợi ý"; }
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
      const r = await api("ai/chat", { body: { messages: [{ role: "user", text: `Viết nhận xét chung ngắn gọn (3-5 câu), động viên, cho học sinh ${stu?.name} sau bài "${a.title}". Nêu điểm mạnh, phần cần ôn lại và gợi ý luyện tập. Kết quả từng câu:\n${sum}` }] } });
      $("#cm").value = r.text;
    } catch (e) { toast(e.message); }
    $("#ai").disabled = false;
  };
}

// ---------- Trang học sinh ----------
async function studentHome() {
  view().innerHTML = loading();
  const [me, list] = await Promise.all([api("me"), api("assignments")]);
  const st = me.stats || { xp: 0, streak: 0, badges: [] };
  const L = LEVEL(st.xp);
  const todo = list.filter((a) => !a.submitted), done = list.filter((a) => a.submitted);
  const weak = Object.entries(st.topics || {}).filter(([, v]) => v.n >= 3).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n).slice(0, 3);
  view().innerHTML = `<div class="top"><h1>Chào ${esc(state.me.name)} 👋</h1><div class="row" style="flex:0 0 auto"><a class="btn ghost auto" href="#/exams">📝 Luyện đề</a><a class="btn auto" href="#/practice">🎯 Luyện tập ngay</a></div></div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="stat s1"><b>Lv ${L.lv}</b>${st.xp} XP<div class="progress" style="margin:8px 0 4px"><div style="width:${(L.cur / L.need) * 100}%"></div></div><span class="small muted">còn ${L.need - L.cur} XP lên cấp</span></div>
    <div class="stat s3"><b>🔥 ${st.streak}</b>ngày học liên tiếp</div>
    <div class="stat s2"><b>${st.correct || 0}/${st.practiced || 0}</b>câu luyện tập đúng</div>
    <div class="stat s4"><b>${todo.length}</b>bài cần làm</div>
  </div>
  <div class="grid g2">
    <div class="card"><h2>📋 Bài thầy cô giao</h2>${!list.length ? '<div class="empty">Chưa có bài nào. Vào Luyện tập để tích XP nhé!</div>' : ""}
      ${todo.map((a) => { const late = a.dueAt && Date.now() > new Date(a.dueAt); return `<div class="q"><div class="qh"><b>${esc(a.title)}</b><span class="tag ${late ? "bad" : "warn"}">${late ? "Quá hạn" : "Chưa làm"}</span></div><div class="small muted">${a.questionCount} câu${a.dueAt ? " · hạn " + fmtDate(a.dueAt) : ""}</div><a class="btn sm" style="margin-top:8px" href="#/do/${a.id}">Làm bài ✍️</a></div>`; }).join("")}
      ${done.map((a) => `<div class="q"><div class="qh"><b>${esc(a.title)}</b>${a.submitted.score == null ? '<span class="tag warn">⏳ Chờ thầy cô chấm</span>' : `<span>${a.submitted.teacherScore != null ? `<span class="tag ok">👩‍🏫 ${a.submitted.teacherScore} điểm</span>${a.submitted.aiScore != null ? ` <span class="tag gray">🤖 AI ${a.submitted.aiScore}</span>` : ""}` : `<span class="tag ok">🤖 ${a.submitted.score} điểm</span>${a.submitted.waiting ? ' <span class="tag warn">chờ thầy cô chấm lại</span>' : ""}`}</span>`}</div><a class="btn sm ghost" href="#/do/${a.id}">Xem kết quả</a></div>`).join("")}
    </div>
    <div>
      <div class="card"><h2>🏅 Huy hiệu</h2><div class="badge-grid">${Object.entries(BADGES).map(([k, [i, n]]) => `<div class="badge-tile ${st.badges?.includes(k) ? "earned" : "locked"}"><div class="bi">${i}</div><div class="small">${n}</div></div>`).join("")}</div></div>
      ${weak.length ? `<div class="card"><h2>📌 Nên ôn thêm</h2>${weak.map(([t, v]) => `<div style="margin:8px 0"><div class="row"><span>${esc(t)}</span><span class="auto small">${v.c}/${v.n} đúng</span></div><div class="progress"><div style="width:${(v.c / v.n) * 100}%"></div></div></div>`).join("")}<a class="btn sm ghost" href="#/practice/${encodeURIComponent(weak[0][0])}">Luyện chủ đề yếu nhất</a></div>` : ""}
      <div class="card"><h2>🏆 Top lớp</h2>${leaderTable(me.leaderboard.slice(0, 5))}</div>
    </div>
  </div>`;
}

async function rankPage() {
  view().innerHTML = loading();
  const me = await api("me");
  view().innerHTML = `<div class="top"><h1>🏆 Bảng xếp hạng</h1></div><div class="card">${leaderTable(me.leaderboard)}<p class="small muted">Tích XP bằng cách luyện tập mỗi ngày, làm bài được giao và giữ chuỗi ngày học 🔥.</p></div>`;
}

async function doPage(aid) {
  view().innerHTML = loading();
  const { assignment: a, submission: sub, draft, pages: oldPages } = await api("assignments/" + aid);
  if (sub) return showResult(a, sub, oldPages);
  const pages = [];
  const answers = a.questions.map((_, i) => ({ text: draft?.answers?.[i]?.text || "", choice: draft?.answers?.[i]?.choice || "", image: "" }));
  view().innerHTML = `<div class="top"><h1>${esc(a.title)}</h1><span class="tag">${a.questions.length} câu</span></div>
  ${a.description ? `<div class="fb info">${esc(a.description)}</div><p></p>` : ""}
  <div class="card whole">
    <div class="row"><div><h3 style="margin:0">📸 Nộp cả bài</h3><div class="small muted">Làm hết ra giấy rồi chụp tất cả các trang một lần (tối đa 12 trang, ảnh hoặc PDF). ${gradingOf(a) === "teacher" ? "Hệ thống tự tách bài theo từng câu để thầy cô chấm." : gradingOf(a) === "both" ? "AI tự tách bài theo từng câu và chấm luôn, sau đó thầy cô chấm lại." : "AI tự tách bài theo từng câu và chấm luôn."} Nhớ ghi rõ “Câu 1, Câu 2…” trên giấy nhé.</div></div>
    <label class="btn auto" style="margin:0">＋ Thêm trang<input type="file" accept="image/*,application/pdf" multiple hidden id="wf"></label></div>
    <div class="pages" id="wp"></div>
  </div>
  <p class="small muted">Hoặc làm từng câu ngay bên dưới: gõ lời giải (công thức kiểu $x^2$) hoặc chụp ảnh riêng từng câu. Câu trắc nghiệm thì bấm chọn đáp án. Bài được tự lưu nháp. ${gradingOf(a) === "teacher" ? "<b>Bài này thầy cô chấm</b>, em sẽ thấy điểm khi thầy cô chấm xong." : gradingOf(a) === "both" ? "<b>Bài này AI chấm ngay, sau đó thầy cô chấm lại</b>; điểm thầy cô là điểm chính thức." : ""}</p>
  ${a.questions.map((q, i) => qHTML(q, i, { body: q.type === "trac_nghiem" && q.choices?.length ? choicesHTML(q, answers[i].choice) : `<textarea class="ans" data-i="${i}" placeholder="Trình bày lời giải…">${esc(answers[i].text)}</textarea><div class="prev md small muted" data-i="${i}"></div><div class="row" style="margin-top:6px"><label class="btn sm white auto" style="margin:0">📷 Chụp/tải ảnh bài làm<input type="file" accept="image/*" capture="environment" hidden class="img" data-i="${i}"></label><button class="btn sm ghost auto hint" data-i="${i}">💡 Gợi ý</button></div><div class="imgprev" data-i="${i}"></div><div class="hintbox" data-i="${i}"></div>` })).join("")}
  <div class="card row"><span class="muted">Kiểm tra lại trước khi nộp nhé!</span><button class="btn ok auto" id="submit">📤 Nộp bài</button></div>`;
  $$(".q").forEach((el) => {
    const i = +el.dataset.i;
    $$(".choice", el).forEach((b) => (b.onclick = () => { answers[i].choice = b.dataset.L; $$(".choice", el).forEach((x) => x.classList.toggle("sel", x === b)); saveDraft(); }));
  });
  $$(".ans").forEach((t) => (t.oninput = () => { const i = +t.dataset.i; answers[i].text = t.value; $(`.prev[data-i="${i}"]`).innerHTML = /\$/.test(t.value) ? md(t.value) : ""; saveDraft(); }));
  $$(".img").forEach((inp) => (inp.onchange = async () => {
    const i = +inp.dataset.i; if (!inp.files[0]) return;
    answers[i].image = await resizeImage(inp.files[0]);
    $(`.imgprev[data-i="${i}"]`).innerHTML = `<img class="thumb" src="${answers[i].image}"><button class="btn sm white" data-x="${i}">Bỏ ảnh</button>`;
    $(`[data-x="${i}"]`).onclick = () => { answers[i].image = ""; $(`.imgprev[data-i="${i}"]`).innerHTML = ""; };
  }));
  $$(".hint").forEach((b) => (b.onclick = async () => {
    const i = +b.dataset.i; b.disabled = true;
    try { const r = await api("ai/explain", { body: { question: a.questions[i].question, mode: "hint" } }); $(`.hintbox[data-i="${i}"]`).innerHTML = `<div class="fb warn md">${md(r.text)}</div>`; } catch (e) { toast(e.message); }
    b.disabled = false;
  }));
  const drawPages = () => {
    $("#wp").innerHTML = pages.map((p, k) => `<div class="pg">${p.startsWith("data:application/pdf") ? '<span class="pdfi">📄 PDF</span>' : `<img src="${p}">`}<span class="pgn">${k + 1}</span><div class="pgb">${k ? `<button data-up="${k}" title="Lên trước">◀</button>` : ""}<button data-rmp="${k}" title="Bỏ trang">✕</button>${k < pages.length - 1 ? `<button data-dn="${k}" title="Xuống sau">▶</button>` : ""}</div></div>`).join("");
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
  let timer;
  function saveDraft() { clearTimeout(timer); timer = setTimeout(() => api("assignments/" + aid, { body: { draft: true, answers } }).catch(() => {}), 3000); }
  $("#submit").onclick = async () => {
    const empty = pages.length ? 0 : answers.filter((x) => !x.text.trim() && !x.choice && !x.image).length;
    if (!confirm(pages.length ? `Nộp cả bài gồm ${pages.length} trang ảnh? Sau khi nộp sẽ không sửa được.` : empty ? `Còn ${empty} câu chưa làm. Vẫn nộp?` : "Nộp bài? Sau khi nộp sẽ không sửa được.")) return;
    clearTimeout(timer);
    const b = $("#submit"); b.disabled = true;
    b.innerHTML = `<span class="spin"></span> ${pages.length ? (gradingOf(a) === "teacher" ? "Đang tách bài theo câu…" : "AI đang đọc và chấm bài…") : gradingOf(a) === "teacher" ? "Đang nộp…" : "AI đang chấm…"}`;
    try { const r = await api("assignments/" + aid, { body: { answers, pages } }); celebrate(r.newBadges, r.xp); if (r.submission.score >= 8) confetti(); showResult(r.assignment, r.submission, r.pages); } catch (e) { toast(e.message); b.disabled = false; b.textContent = "📤 Nộp bài"; }
  };
}

function showResult(a, sub, pages = []) {
  const off = sub.finalScore ?? sub.score, aiG = sub.ai?.grading || [];
  const big = (v, pre) => `<span class="tag ${v >= 8 ? "ok" : v >= 5 ? "warn" : "bad"}" style="font-size:20px;padding:6px 14px">${pre}${v} / 10</span>`;
  view().innerHTML = `<div class="top"><h1>${esc(a.title)}</h1><span>${sub.waiting ? '<span class="tag warn" style="font-size:16px;padding:6px 14px">⏳ Chờ thầy cô chấm</span>'
    : sub.reviewed ? `${sub.ai ? `<span class="tag gray" title="Điểm AI chấm">🤖 AI: ${sub.ai.score}</span> ` : ""}${big(off, "👩‍🏫 ")}`
    : `${big(off, "🤖 ")}${sub.waitingTeacher ? ' <span class="tag warn">👩‍🏫 chờ thầy cô chấm</span>' : ""}`}</span></div>
  ${sub.reviewed && sub.ai && sub.ai.score !== off ? `<p class="small muted">Điểm thầy cô (${off}) là điểm chính thức. AI đã chấm ${sub.ai.score} điểm; xem nhận xét của cả hai ở từng câu.</p>` : ""}
  ${sub.comment ? `<div class="card"><h3>💬 Nhận xét của thầy cô</h3><div class="md">${md(sub.comment)}</div></div>` : ""}
  ${sub.waiting ? '<div class="fb info">Em đã nộp bài rồi 👍 Bài này do <b>thầy cô chấm</b>: phần trắc nghiệm đã có kết quả, phần tự luận em sẽ thấy điểm và nhận xét khi thầy cô chấm xong.</div><p></p>' : sub.waitingTeacher ? '<div class="fb info small">🤖 Đây là <b>điểm AI chấm</b> (tạm thời). Thầy cô sẽ chấm lại; khi đó điểm thầy cô là điểm chính thức, em vẫn xem được cả hai điểm.</div><p></p>' : !sub.reviewed ? '<p class="small muted">Điểm do AI chấm sơ bộ, thầy cô có thể xem lại và điều chỉnh.</p>' : ""}
  ${pagesHTML(pages, "Bài em đã nộp")}
  ${a.questions.map((q, i) => { const ans = sub.answers[i] || {}, g = sub.grading[i] || {}; return qHTML(q, i, { body: `${choicesHTML(q, ans.choice, { answer: q.answer })}
    ${q.type !== "trac_nghiem" ? `<div class="fb info"><b>Bài làm của em${ans.fromWhole ? " (máy chép lại từ ảnh)" : ""}:</b>${pageTags(ans)}<div class="md">${md(ans.text || "")}</div>${ans.image ? `<img class="thumb" src="${ans.image}">` : ""}</div>` : ""}
    ${g.pending ? '<div class="fb warn">⏳ Câu này chờ thầy cô chấm.</div>' : `<div class="fb ${g.score >= 1 ? "ok" : g.score > 0 ? "warn" : "bad"} md"><b>${g.score >= 1 ? "✅ Đúng" : g.score > 0 ? "🟡 Đúng một phần" : "❌ Chưa đúng"}</b>${q.type !== "trac_nghiem" ? (sub.reviewed ? ' <span class="tag ok">👩‍🏫 Thầy cô chấm</span>' : g.ai ? ' <span class="tag">🤖 AI chấm</span>' : "") : ""} ${md(g.feedback || "")}</div>`}
    ${sub.reviewed && q.type !== "trac_nghiem" && aiG[i] && !aiG[i].pending ? `<details class="small"><summary style="cursor:pointer;color:var(--brand)">🤖 AI chấm câu này: ${aiG[i].score >= 1 ? "đúng" : aiG[i].score > 0 ? "đúng một phần (" + aiG[i].score + ")" : "chưa đúng"}${aiG[i].score !== g.score ? " – khác thầy cô" : ""}</summary><div class="md">${md(aiG[i].feedback || "")}</div></details>` : ""}
    <details><summary class="small" style="cursor:pointer;color:var(--brand)">Xem lời giải</summary><div class="md"><b>Đáp án:</b> ${mdi(q.answer)}<br>${md(q.solution)}</div></details>
    <button class="btn sm ghost explain" data-i="${i}" style="margin-top:8px">🤖 Giải thích kỹ hơn</button><div class="exp" data-i="${i}"></div>` }); }).join("")}`;
  $$(".explain").forEach((b) => (b.onclick = async () => {
    const i = +b.dataset.i, ans = sub.answers[i] || {}; b.disabled = true; b.innerHTML = '<span class="spin"></span>';
    try { const r = await api("ai/explain", { body: { question: a.questions[i].question, studentAnswer: ans.text || ans.choice, mode: ans.text || ans.choice ? "mistake" : "solution" } }); $(`.exp[data-i="${i}"]`).innerHTML = `<div class="fb info md">${md(r.text)}</div>`; } catch (e) { toast(e.message); }
    b.disabled = false; b.textContent = "🤖 Giải thích kỹ hơn";
  }));
  bindPages(pages);
}

// ---------- Luyện tập ----------
async function practicePage(topicArg) {
  view().innerHTML = loading("Đang tải kho bài…");
  const bank = await getBank();
  let topic = topicArg ? decodeURIComponent(topicArg) : "", diff = "", cur = null, sel = "", img = "", genBusy = false;
  if (topic && !TOPICS.includes(topic)) topic = "";
  const counts = Object.fromEntries(TOPICS.map((t) => [t, bank.filter((q) => q.topic === t && !q.hasFigure).length]));
  view().innerHTML = `<div class="top"><h1>🎯 Luyện tập Toán ${curGrade()}</h1><span class="muted small">Mỗi câu đúng được XP, câu khó nhiều XP hơn</span></div>
  <div class="card row"><select id="pt"><option value="">🎲 Trộn tất cả chủ đề</option>${TOPICS.filter((t) => counts[t] || t !== "Khác").map((t) => `<option ${t === topic ? "selected" : ""}>${t} (${counts[t] ? counts[t] + " câu" : "AI soạn"})</option>`).join("")}</select>
  <select id="pd" class="auto"><option value="">Mọi mức độ</option><option value="1">Cơ bản</option><option value="2">Vận dụng</option><option value="3">Nâng cao</option></select>
  <button class="btn ghost auto" id="aiq">✨ Câu mới do AI tạo</button></div><div id="pq"></div>`;
  const pool = () => bank.filter((q) => !q.hasFigure && (!topic || q.topic === topic) && (!diff || q.difficulty == diff));
  const next = (q) => {
    const p = pool();
    cur = q || p[Math.floor(Math.random() * p.length)]; sel = ""; img = "";
    if (!cur) return fill();
    const mcq = cur.type === "trac_nghiem" && cur.choices?.length;
    $("#pq").innerHTML = qHTML(cur, 0, { label: "Câu hỏi", body: `${mcq ? choicesHTML(cur) : `<textarea id="ta" placeholder="Gõ đáp số hoặc lời giải…"></textarea><div class="row" style="margin-top:6px"><label class="btn sm white auto" style="margin:0">📷 Ảnh bài làm<input type="file" accept="image/*" capture="environment" hidden id="im"></label></div><div id="ip"></div>`}
      <div class="row" style="margin-top:10px"><button class="btn ok auto" id="chk">Kiểm tra</button><button class="btn ghost auto" id="hint">💡 Gợi ý</button><button class="btn white auto" id="skip">Bỏ qua ➜</button></div><div id="res"></div>` });
    $$(".choice").forEach((b) => (b.onclick = () => { sel = b.dataset.L; $$(".choice").forEach((x) => x.classList.toggle("sel", x === b)); }));
    $("#im") && ($("#im").onchange = async (e) => { img = await resizeImage(e.target.files[0]); $("#ip").innerHTML = `<img class="thumb" src="${img}">`; });
    $("#skip").onclick = () => next();
    $("#hint").onclick = async () => { $("#hint").disabled = true; try { const r = await api("ai/explain", { body: cur.id.startsWith("g_") ? { question: cur.question, mode: "hint" } : { qid: cur.id, mode: "hint" } }); $("#res").innerHTML = `<div class="fb warn md">${md(r.text)}</div>`; } catch (e) { toast(e.message); } $("#hint").disabled = false; };
    $("#chk").onclick = async () => {
      const text = $("#ta")?.value || "";
      if (!sel && !text.trim() && !img) return toast("Em chưa trả lời mà 🙂");
      const b = $("#chk"); b.disabled = true; b.innerHTML = '<span class="spin"></span> Đang chấm…';
      try {
        const r = await api("practice", { body: { qid: cur.id, q: cur.id.startsWith("g_") ? cur : undefined, choice: sel, text, image: img } });
        if (mcq) $$(".choice").forEach((x) => { x.disabled = true; if (x.dataset.L === String(r.answer).trim().toUpperCase()[0]) x.classList.add("right"); else if (x.dataset.L === sel) x.classList.add("wrong"); });
        $("#res").innerHTML = `<div class="fb ${r.correct ? "ok" : r.score > 0 ? "warn" : "bad"} md"><b>${r.correct ? "🎉 Chính xác!" : r.score > 0 ? "🟡 Gần đúng rồi" : "❌ Chưa đúng"}</b> ${r.xp ? `<span class="tag">+${r.xp} XP</span>` : ""} ${md(r.feedback)}</div>
          <details ${r.correct ? "" : "open"}><summary style="cursor:pointer;color:var(--brand)">Lời giải</summary><div class="md"><b>Đáp án:</b> ${mdi(r.answer)}<br>${md(r.solution)}</div></details>
          <div class="row" style="margin-top:8px"><button class="btn auto" id="nx">Câu tiếp theo ➜</button><button class="btn ghost auto" id="sim">🔁 Bài tương tự</button><button class="btn white auto" id="why">🤖 Hỏi AI vì sao</button></div><div id="more"></div>`;
        if (r.correct) { b.remove(); celebrate(r.newBadges, 0); } else { b.disabled = false; b.textContent = "Kiểm tra lại"; }
        if (r.newBadges?.length && !r.correct) celebrate(r.newBadges);
        $("#nx").onclick = () => next();
        $("#sim").onclick = async () => { $("#sim").disabled = true; try { const g = await api("ai/generate", { body: { grade: cur.grade || curGrade(), topic: cur.topic, difficulty: cur.difficulty, count: 1, type: cur.type, extra: "Cùng dạng với bài: " + cur.question.slice(0, 600) } }); next(g[0]); } catch (e) { toast(e.message); $("#sim").disabled = false; } };
        $("#why").onclick = async () => { $("#why").disabled = true; try { const x = await api("ai/explain", { body: { question: cur.question, studentAnswer: text || sel, mode: r.correct ? "solution" : "mistake" } }); $("#more").innerHTML = `<div class="fb info md">${md(x.text)}</div>`; } catch (e) { toast(e.message); } };
      } catch (e) { toast(e.message); b.disabled = false; b.textContent = "Kiểm tra"; }
    };
  };
  $("#pt").onchange = (e) => { topic = TOPICS.find((t) => e.target.value.startsWith(t)) || ""; next(); };
  $("#pd").onchange = (e) => { diff = e.target.value; next(); };
  // Chủ đề chưa có câu trong kho: AI soạn 3 câu một lượt và LƯU vào kho chung của khối, lần sau (và bạn khác) dùng lại, đỡ tốn lượt AI.
  const fill = async (show = true) => {
    if (genBusy) return; genBusy = true;
    if (show) $("#pq").innerHTML = `<div class="card empty"><span class="spin"></span> Kho chủ đề này chưa có câu, AI đang soạn câu mới cho em…</div>`;
    try {
      const g = await api("ai/generate", { body: { grade: curGrade(), topic: topic || TOPICS[Math.floor(Math.random() * (TOPICS.length - 1))], difficulty: diff || 2, count: 3, save: true } });
      bank.push(...g); state.bank?.push(...g); genBusy = false; next(g[0]);
    } catch (e) { genBusy = false; $("#pq").innerHTML = `<div class="card empty">Không có câu nào phù hợp. ${esc(e.message)}</div>`; }
  };
  $("#aiq").onclick = async () => {
    const b = $("#aiq"); b.disabled = true; b.innerHTML = '<span class="spin"></span>';
    await fill(false);
    b.disabled = false; b.textContent = "✨ Câu mới do AI tạo";
  };
  next();
}

// ---------- Chat gia sư AI ----------
const chatState = { msgs: [] };
function chatPage() {
  const isT = state.me.role === "teacher";
  view().innerHTML = `<div class="chat"><div class="top" style="margin:0"><h1>🤖 ${isT ? "Trợ lý AI cho giáo viên" : "Gia sư AI"}</h1><button class="btn sm white" id="clr">Cuộc trò chuyện mới</button></div>
  <div class="msgs" id="msgs"></div>
  <div class="row small" id="sug"></div>
  <div class="chatin"><label class="btn white" title="Gửi ảnh bài toán" style="margin:0">📷<input type="file" accept="image/*" hidden id="ci"></label><textarea id="ct" placeholder="${isT ? "vd: Soạn đề 15 phút về hệ thức lượng…" : "Hỏi bất cứ điều gì về Toán ${curGrade()}, hoặc chụp ảnh bài toán…"}"></textarea><button class="btn" id="cs">Gửi</button></div><div id="cip" class="small"></div></div>`;
  let img = "";
  const G = curGrade();
  const sugg = G === 9 ? (isT ? ["Soạn đề kiểm tra 15 phút chương căn bậc hai", "Ma trận đề giữa kì 1 Toán 9", "Cách dạy học sinh yếu giải bài toán bằng cách lập hệ phương trình"] : ["Giải thích định lí Vi-ét dễ hiểu", "Em hay nhầm khi rút gọn căn, chỉ em với", "Cho em 1 bài toán thực tế về hệ phương trình"])
    : isT ? [`Soạn đề kiểm tra 15 phút Toán ${G} chủ đề ${TOPICS[0]}`, `Ma trận đề giữa kì 1 Toán ${G}`, `Cách dạy học sinh yếu chủ đề ${TOPICS[2]}`] : [`Giải thích ${TOPICS[1]} thật dễ hiểu`, `Em hay sai bài ${TOPICS[0].toLowerCase()}, chỉ em mẹo với`, `Cho em 1 bài toán thực tế lớp ${G}`];
  $("#sug").innerHTML = sugg.map((s) => `<button class="btn sm ghost auto">${s}</button>`).join("");
  $$("#sug button").forEach((b) => (b.onclick = () => { $("#ct").value = b.textContent; send(); }));
  const draw = () => {
    $("#msgs").innerHTML = chatState.msgs.length ? chatState.msgs.map((m) => `<div class="msg ${m.role}">${m.role === "user" ? esc(m.text).replace(/\n/g, "<br>") : `<div class="md">${md(m.text)}</div>`}${m.image ? `<img src="${m.image}">` : ""}</div>`).join("") : `<div class="empty">👋 ${isT ? "Chào thầy cô! Mình có thể soạn đề, giáo án, nhận xét học sinh." : "Chào em! Hỏi mình bài nào cũng được nhé. Mình sẽ gợi ý để em tự làm ra."}</div>`;
    $("#msgs").scrollTop = 1e9;
  };
  async function send() {
    const text = $("#ct").value.trim();
    if (!text && !img) return;
    chatState.msgs.push({ role: "user", text, image: img });
    $("#ct").value = ""; img = ""; $("#cip").textContent = "";
    draw();
    $("#msgs").insertAdjacentHTML("beforeend", '<div class="msg model" id="typing"><span class="spin"></span></div>');
    $("#cs").disabled = true;
    try { const r = await api("ai/chat", { body: { grade: curGrade(), messages: chatState.msgs } }); chatState.msgs.push({ role: "model", text: r.text }); } catch (e) { chatState.msgs.push({ role: "model", text: "⚠️ " + e.message }); }
    $("#cs").disabled = false; draw();
  }
  $("#cs").onclick = send;
  $("#ct").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
  $("#ci").onchange = async (e) => { img = await resizeImage(e.target.files[0]); $("#cip").textContent = "📎 Đã đính kèm ảnh"; };
  $("#clr").onclick = () => { chatState.msgs = []; draw(); };
  draw();
}

// ---------- Sổ tay công thức & mô phỏng ----------
function formulasPage() {
  const F = (window.FORMULAS || []).filter((c) => (c.grade || 9) === curGrade());
  view().innerHTML = `<div class="top"><h1>📐 Sổ tay công thức Toán ${curGrade()}</h1><input type="text" id="fs" placeholder="Tìm công thức…" style="max-width:260px"></div>
  ${curGrade() === 9 && window.DANG_BAI ? '<a class="card db-cta" href="#/dangbai"><span class="db-cta-i">📘</span><span><b>Công thức làm bài theo dạng (đề cuối học kì 1)</b><br><span class="small muted">Mỗi câu trong đề thi là dạng gì, dùng công thức nào, làm theo mấy bước, bẫy hay gặp.</span></span></a>' : ""}
  <div class="row small" style="margin-bottom:12px">${F.map((c, i) => `<a class="tag" href="#f${i}" style="text-decoration:none;flex:0 0 auto">${mdi(c.title)}</a>`).join("")}</div>
  <div id="fl">${F.map((c, i) => `<div class="card" id="f${i}"><h2>${c.icon} ${mdi(c.title)}</h2>${c.items.map(([n, f]) => `<div class="fi"><b>${mdi(n)}</b><div class="formula md">${md(f)}</div></div>`).join("")}${simsFor(curGrade(), c.topic).map((m) => `<a class="btn sm ghost" href="#/sims/${m.id}">🧪 ${esc(m.title)}</a> `).join("")} <a class="btn sm white" href="#/practice/${encodeURIComponent(c.topic)}">🎯 Luyện tập chủ đề này</a></div>`).join("")}</div>`;
  document.querySelectorAll('a[href^="#f"]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); document.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: "smooth" }); }));
  $("#fs").oninput = (e) => { const q = e.target.value.toLowerCase(); $$(".fi").forEach((x) => (x.style.display = x.textContent.toLowerCase().includes(q) ? "" : "none")); };
}

const simTopic = (m, g) => (m.topics && m.topics[g]) || m.topic;
const simsFor = (g, topic) => (window.SIMS || []).filter((m) => m.grades.includes(g) && (!topic || simTopic(m, g) === topic));
function simsPage(which) {
  const all = window.SIMS || [];
  const pick = all.find((m) => m.id === which);
  // Mở link mô phỏng của khối khác (giáo viên): chuyển khối đang xem theo mô phỏng đó
  if (pick && !pick.grades.includes(curGrade()) && state.me.role === "teacher") setGrade(pick.grades[0]);
  const g = curGrade(), S = simsFor(g);
  const cur = (pick && pick.grades.includes(g) ? pick : null) || S[0];
  const topics = (gInfo(g).topics || []).filter((t) => S.some((m) => simTopic(m, g) === t));
  view().innerHTML = `<div class="top"><h1>🧪 Mô phỏng Toán ${g}</h1><span class="small muted">${S.length} mô phỏng theo SGK Kết nối tri thức</span></div>
  <div class="card simnav">${topics.map((t) => `<div class="simgrp"><div class="small muted">${esc(t)}</div><div class="row">${S.filter((m) => simTopic(m, g) === t).map((m) => `<a class="btn sm ${m === cur ? "" : "ghost"} auto" href="#/sims/${m.id}">${m.icon} ${esc(m.title)}</a>`).join("")}</div></div>`).join("")}</div>
  ${cur ? `<div class="card sim"><div class="row" style="margin-bottom:6px"><h2 class="auto" style="flex:1;margin:0">${cur.icon} ${esc(cur.title)}</h2><span class="tag gray auto">${esc(simTopic(cur, g))}</span></div><div id="simbox"></div>
    <div class="row" style="margin-top:12px"><a class="btn sm auto" href="#/practice/${encodeURIComponent(simTopic(cur, g))}">🎯 Luyện tập chủ đề này</a><a class="btn sm white auto" href="#/formulas">📐 Công thức lớp ${g}</a><a class="btn sm white auto" href="#/lop/${g}">📂 Đề và tài liệu lớp ${g}</a></div></div>` : '<div class="card empty">Chưa có mô phỏng cho khối này.</div>'}`;
  if (cur) cur.mount($("#simbox"), { md, mdi });
}

// ---------- Bàn phím ký hiệu toán cho mọi ô gõ lời giải ----------
const MATH_KEYS = [["√", "√()", 2], ["x²", "²"], ["x³", "³"], ["a/b", "()/()", 1], ["π", "π"], ["≤", "≤"], ["≥", "≥"], ["≠", "≠"], ["±", "±"], ["Δ", "Δ"], ["°", "°"], ["⇒", "⇒"], ["⇔", "⇔"], ["∈", "∈"], ["∠", "∠"], ["⊥", "⊥"], ["∥", "∥"], ["△", "△"], ["·", "·"], ["≈", "≈"]];
function attachMathKeys(t) {
  if (t.dataset.mk) return; t.dataset.mk = 1;
  const bar = document.createElement("div"); bar.className = "mathkeys";
  bar.innerHTML = MATH_KEYS.map(([l], k) => `<button type="button" data-k="${k}" tabindex="-1">${l}</button>`).join("");
  bar.onmousedown = (ev) => ev.preventDefault();
  bar.onclick = (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const [, ins, back = 0] = MATH_KEYS[+b.dataset.k];
    const a = t.selectionStart ?? t.value.length, z = t.selectionEnd ?? a;
    t.value = t.value.slice(0, a) + ins + t.value.slice(z);
    const pos = a + (back || ins.length);
    t.focus(); t.setSelectionRange(pos, pos); t.dispatchEvent(new Event("input", { bubbles: true }));
  };
  t.insertAdjacentElement("beforebegin", bar);
}
new MutationObserver(() => document.querySelectorAll("textarea.ans, textarea.ex-ans, textarea#ta").forEach(attachMathKeys)).observe(document.body, { childList: true, subtree: true });

// ---------- Router ----------
const EXCTX = { curGrade, docsHTML, bindDocs, api, view, loading, state, md, mdi, toast, celebrate, confetti, resizeImage, readAsDataURL, pagesHTML, bindPages };
async function route() {
  if (!state.me) return publicPage();
  TOPICS = gInfo(curGrade()).topics;
  const [page, a, b] = location.hash.slice(2).split("/");
  const T = state.me.role === "teacher";
  const routes = T
    ? { exams: () => window.EXAMS_UI.listPage(EXCTX), exam: () => window.EXAMS_UI.examPage(EXCTX, a, b, location.hash.split("/")[4]), home: teacherHome, lop: () => gradesPage(a), students: studentsPage, assignments: () => assignmentsPage(a), assign: assignPage, review: () => reviewPage(a, b), bank: bankPage, generate: generatePage, practice: () => practicePage(a), sims: () => simsPage(a), formulas: formulasPage, chat: chatPage, dangbai: () => window.EXAMS_UI.dangbaiPage(EXCTX, a) }
    : { exams: () => window.EXAMS_UI.listPage(EXCTX), exam: () => window.EXAMS_UI.examPage(EXCTX, a, b, location.hash.split("/")[4]), home: studentHome, lop: () => gradesPage(a || curGrade()), do: () => doPage(a), practice: () => practicePage(a), sims: () => simsPage(a), formulas: formulasPage, chat: chatPage, rank: rankPage, dangbai: () => window.EXAMS_UI.dangbaiPage(EXCTX, a) };
  shell("");
  try { await (routes[page] || routes.home)(); } catch (e) { view().innerHTML = `<div class="card fb bad">${esc(e.message)}</div>`; }
  scrollTo(0, 0);
}

async function boot() {
  const st = await api("auth").catch(() => ({}));
  await loadGrades();
  if (!st.role) { state.me = null; return publicPage(); }
  state.me = st;
  route();
}
addEventListener("hashchange", route);
addEventListener("DOMContentLoaded", boot);
