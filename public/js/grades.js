/* Dạy Tốt Học Tốt – trang chủ, trang từng khối lớp 6–9 và thư viện đề thi, tài liệu (PDF lưu trên web). */
"use strict";

// Dữ liệu chủ đề lấy từ /api/grades (tĩnh, trình duyệt lưu đệm). Bản dự phòng nếu chưa tải được.
window.GRADE_DATA = null;
async function loadGrades() {
  if (window.GRADE_DATA) return window.GRADE_DATA;
  try { window.GRADE_DATA = await (await fetch("/api/grades")).json(); } catch { window.GRADE_DATA = {}; }
  return window.GRADE_DATA;
}
const GRADE_LIST = [6, 7, 8, 9];
const gInfo = (g) => (window.GRADE_DATA || {})[g] || { name: "Lớp " + g, icon: "📘", color: "#6366f1", tagline: "", topics: ["Khác"] };

// Khối đang xem: học sinh theo lớp của em; giáo viên tự chọn (nhớ trong trình duyệt).
function curGrade() {
  if (state.me?.role === "student") return state.me.grade || 9;
  return +localStorage.getItem("grade") || 9;
}
function setGrade(g) { localStorage.setItem("grade", g); }

// ---------- Thư viện đề thi và tài liệu (file PDF lưu ngay trên web, /tl/<lớp>/...) ----------
const REGIONS = [["hcm", "🏙️ TP.HCM"], ["hn", "🏛️ Hà Nội"], ["tinh", "🗺️ Tỉnh khác"], ["tl", "📚 Tài liệu"]];
const KINDS = { gk1: "📝 Giữa học kì 1", ck1: "📝 Cuối học kì 1", gk2: "📝 Giữa học kì 2", ck2: "📝 Cuối học kì 2", dc: "📒 Đề cương ôn tập", ks: "📊 Khảo sát chất lượng", hsg: "🏅 Học sinh giỏi", v10: "🎯 Thi vào lớp 10", tl: "📚 Tài liệu học tập", tl10: "📘 Ôn thi vào lớp 10" };
let LIB = null;
async function loadLib() {
  if (!LIB) try { LIB = await (await fetch("/tl/index.json")).json(); } catch { LIB = []; }
  return LIB;
}
function docsHTML(g) {
  return `<div class="card docs" id="docs"><h2>📂 Đề thi và tài liệu Toán ${g}</h2>
    <p class="small muted" style="margin-top:-6px">Bấm 👁 Xem để mở đề ngay trên web, hoặc ⬇ Tải về để in.</p>
    <div class="tabs" id="rg">${REGIONS.map(([k, t]) => `<button data-r="${k}" class="${k === "hcm" ? "on" : ""}">${t}</button>`).join("")}</div>
    <div class="chips" id="kf"></div><div id="dl"><div class="muted small">Đang tải…</div></div></div>`;
}
function pdfViewer(f, title) {
  const d = document.createElement("div");
  d.className = "badge-pop pdfpop";
  d.innerHTML = `<div class="card"><div class="pdfbar"><b>${esc(title)}</b><a class="btn sm white" href="${f}" target="_blank" rel="noopener">↗ Toàn màn hình</a><a class="btn sm ghost" href="${f}" download>⬇ Tải về</a><button class="btn sm red" id="pdfx">✕</button></div><iframe src="${f}#view=FitH" title="${esc(title)}"></iframe></div>`;
  document.body.appendChild(d);
  const close = () => d.remove();
  d.querySelector("#pdfx").onclick = close;
  d.onclick = (e) => { if (e.target === d) close(); };
}
async function bindDocs(g) {
  const all = (await loadLib()).filter((x) => x.g === g);
  if (!document.getElementById("docs")) return;
  let reg = "hcm", kind = "";
  const mobile = matchMedia("(max-width: 700px)").matches;
  const draw = () => {
    const pool = all.filter((x) => (reg === "tl" ? x.r === "all" : x.r === reg));
    const kinds = Object.keys(KINDS).filter((k) => pool.some((x) => x.k === k));
    if (kind && !kinds.includes(kind)) kind = "";
    $("#kf").innerHTML = kinds.length > 1 ? `<button class="chip ${kind ? "" : "on"}" data-k="">Tất cả</button>` + kinds.map((k) => `<button class="chip ${k === kind ? "on" : ""}" data-k="${k}">${KINDS[k]}</button>`).join("") : "";
    $$("#kf .chip").forEach((b) => (b.onclick = () => { kind = b.dataset.k; draw(); }));
    const show = kinds.filter((k) => !kind || k === kind);
    $("#dl").innerHTML = !pool.length ? '<div class="empty">Mục này chưa có file.</div>' : show.map((k) => `<h3 class="dk">${KINDS[k]}</h3><div class="files">${pool.filter((x) => x.k === k).map((x) => `
      <div class="file"><span class="fi">📄</span><div class="fm"><b>${esc(x.t)}</b><small>${reg === "tinh" ? esc(x.p) + " · " : ""}${x.n} trang · ${x.s} MB</small></div>
      <div class="fa">${mobile ? `<a class="btn sm ghost" href="${x.f}" target="_blank" rel="noopener">👁 Xem</a>` : `<button class="btn sm ghost" data-v="${x.f}" data-t="${esc(x.t)}">👁 Xem</button>`}<a class="btn sm white" href="${x.f}" download>⬇ Tải về</a></div></div>`).join("")}</div>`).join("");
    $$("#dl [data-v]").forEach((b) => (b.onclick = () => pdfViewer(b.dataset.v, b.dataset.t)));
  };
  $$("#rg button").forEach((b) => (b.onclick = () => { reg = b.dataset.r; kind = ""; $$("#rg button").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
  draw();
}

// ---------- Thẻ chọn khối ----------
function gradeCardsHTML(link = (g) => `#/lop/${g}`) {
  return `<div class="grid g4 gcards">${GRADE_LIST.map((g) => { const x = gInfo(g); return `<a class="gcard" href="${link(g)}" style="--gc:${x.color}"><span class="gi">${x.icon}</span><b>Lớp ${g}</b><span>${esc(x.tagline)}</span><em>${x.topics.length - 1} chủ đề →</em></a>`; }).join("")}</div>`;
}

// Trang một khối. inApp: đang đăng nhập (trong khung có menu).
function gradePageHTML(g, inApp) {
  const x = gInfo(g), T = state.me?.role === "teacher";
  const go = (h) => (inApp ? h : "#/dang-nhap");
  return `<div class="ghero" style="--gc:${x.color}"><div class="gi">${x.icon}</div><div><h1>Toán lớp ${g}</h1><p>${esc(x.tagline)}</p>
      <div class="row" style="gap:8px">${inApp && T && curGrade() !== g ? `<button class="btn white auto" id="usegrade">✅ Dạy khối ${g}</button>` : ""}<a class="btn white auto" href="${go(`#/practice`)}" data-g="${g}">🎯 Luyện tập</a><a class="btn white auto" href="${go("#/exams")}" data-g="${g}">📝 Luyện đề</a><a class="btn white auto" href="${go("#/formulas")}" data-g="${g}">📐 Công thức</a><a class="btn white auto" href="#docs" id="todocs">📂 Đề thi các tỉnh</a></div></div></div>
    <div class="card"><h2>📖 Chủ đề trong năm học</h2><p class="small muted" style="margin-top:-6px">Theo SGK Kết nối tri thức với cuộc sống. Bấm một chủ đề để luyện tập${inApp ? "" : " (cần đăng nhập)"}.</p>
      <div class="topics">${x.topics.filter((t) => t !== "Khác").map((t, i) => `<a class="topic" href="${go("#/practice/" + encodeURIComponent(t))}" data-g="${g}"><span>${i + 1}</span>${esc(t)}</a>`).join("")}</div></div>
    ${docsHTML(g)}`;
}
function bindGradePage(g) {
  bindDocs(g);
  $("#todocs").onclick = (e) => { e.preventDefault(); $("#docs").scrollIntoView({ behavior: "smooth" }); };
  // Giáo viên bấm luyện tập/luyện đề ở khối nào thì chuyển sang khối đó
  $$("[data-g]").forEach((a) => a.addEventListener("click", () => { if (state.me?.role === "teacher") setGrade(g); }));
  $("#usegrade") && ($("#usegrade").onclick = () => { setGrade(g); route(); toast(`Đã chuyển sang khối ${g}`); });
}

// Trong ứng dụng: #/lop (chọn khối) hoặc #/lop/N
async function gradesPage(g) {
  await loadGrades();
  g = +g;
  if (!GRADE_LIST.includes(g)) {
    view().innerHTML = `<div class="top"><h1>🏫 Các khối lớp</h1><span class="muted small">Khối đang dạy: <b>Lớp ${curGrade()}</b> (đổi ở menu bên trái)</span></div>${gradeCardsHTML()}`;
    return;
  }
  view().innerHTML = `<div class="top no-print"><a href="#/lop" class="btn white sm">← Các khối lớp</a></div>${gradePageHTML(g, true)}`;
  bindGradePage(g);
}

// ---------- Trang chủ công khai (chưa đăng nhập) ----------
async function publicPage() {
  await loadGrades();
  const [page, a] = location.hash.slice(2).split("/");
  const top = `<header class="pubtop"><a href="#/" class="brand">📐 Dạy Tốt Học Tốt<small>Toán THCS lớp 6–9</small></a><nav>${GRADE_LIST.map((g) => `<a href="#/lop/${g}" class="${page === "lop" && +a === g ? "on" : ""}">Lớp ${g}</a>`).join("")}<a class="btn sm" href="#/dang-nhap">Đăng nhập</a></nav></header>`;
  if (page === "lop" && GRADE_LIST.includes(+a)) {
    $("#app").innerHTML = `<div class="pub">${top}<main class="pubmain">${gradePageHTML(+a, false)}</main></div>`;
    bindGradePage(+a);
    return scrollTo(0, 0);
  }
  if (page === "dang-nhap") {
    $("#app").innerHTML = `<div class="pub">${top}<main class="pubmain"><div class="box" style="max-width:440px;margin:20px auto">${loginBoxHTML()}</div></main></div>`;
    bindLogin();
    return scrollTo(0, 0);
  }
  $("#app").innerHTML = `<div class="pub">${top}<main class="pubmain">
    <section class="hero"><div><h1>Dạy Tốt <span>Học Tốt</span></h1><p>Học Toán lớp 6, 7, 8, 9 dễ hiểu và vui hơn: bài tập theo từng chủ đề, luyện đề có đồng hồ, AI chấm bài viết tay, mô phỏng trực quan và kho đề thi của TP.HCM, Hà Nội và các tỉnh.</p>
      <div class="row" style="gap:8px"><a class="btn auto" href="#/dang-nhap">🚀 Vào học</a><a class="btn white auto" href="#/lop/9">Xem Toán 9</a></div></div>
      <div class="hero-art">📐<span>➗</span><span>📏</span><span>π</span></div></section>
    <h2 style="margin-top:8px">Chọn lớp của em</h2>${gradeCardsHTML()}
    <div class="grid g4 feats">
      <div class="card"><b>🎯 Luyện tập theo chủ đề</b><p class="small muted">Mỗi câu đúng được XP, giữ chuỗi ngày học, nhận huy hiệu.</p></div>
      <div class="card"><b>📝 Luyện đề như thi thật</b><p class="small muted">Có đồng hồ, chụp ảnh bài làm, AI hoặc thầy cô chấm.</p></div>
      <div class="card"><b>🤖 Gia sư AI</b><p class="small muted">Gợi ý từng bước, chỉ ra chỗ sai, chụp ảnh bài để hỏi.</p></div>
      <div class="card"><b>📂 Đề thi các tỉnh</b><p class="small muted">Đề giữa kì, cuối kì, HSG, vào 10 của TP.HCM, Hà Nội và các tỉnh, xem và tải ngay trên web.</p></div>
    </div></main><footer class="pubfoot small muted">Dạy Tốt Học Tốt · Toán THCS theo SGK Kết nối tri thức</footer></div>`;
  scrollTo(0, 0);
}
