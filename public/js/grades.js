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
const BRAND_MARK = `<span class="brand-mark" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L12 4l8 16H4z"/><circle cx="12" cy="14" r="2" fill="currentColor" stroke="none"/></svg></span>`;

function gradeCardsHTML(link = (g) => `#/lop/${g}`) {
  return `<div class="grid g4 gcards">${GRADE_LIST.map((g) => {
    const x = gInfo(g);
    return `<a class="gcard" href="${link(g)}" style="--gc:${x.color}">
      <div class="gcard-top"><span class="gi">${x.icon}</span><span class="tag gray">${x.topics.length - 1} chương</span></div>
      <b>Lớp ${g}</b>
      <span>${esc(x.tagline)}</span>
      <em>Vào học Toán ${g} →</em>
    </a>`;
  }).join("")}</div>`;
}

// Trang một khối. inApp: đang đăng nhập (trong khung có menu).
function gradePageHTML(g, inApp) {
  const x = gInfo(g), T = state.me?.role === "teacher";
  const go = (h) => (inApp ? h : "#/dang-nhap");
  return `<div class="ghero" style="--gc:${x.color}"><div class="gi">${x.icon}</div><div style="flex:1"><h1>Toán lớp ${g}</h1><p>${esc(x.tagline)}</p>
      <div class="row" style="gap:8px">${inApp && T && curGrade() !== g ? `<button class="btn ok auto" id="usegrade">✅ Dạy khối ${g}</button>` : ""}<a class="btn auto" href="${go(`#/practice`)}" data-g="${g}">🎯 Luyện tập</a><a class="btn ghost auto" href="${go("#/exams")}" data-g="${g}">📝 Luyện đề</a><a class="btn white auto" href="${go("#/formulas")}" data-g="${g}">📐 Công thức</a><a class="btn white auto" href="#docs" id="todocs">📂 Đề thi các tỉnh</a></div></div></div>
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
    view().innerHTML = `<div class="top"><div><h1>🏫 Các khối lớp</h1><div class="top-sub">Khối đang dạy: <b>Lớp ${curGrade()}</b> (có thể đổi nhanh ở thanh bên trái)</div></div></div>${gradeCardsHTML()}`;
    return;
  }
  view().innerHTML = `<div class="top no-print"><a href="#/lop" class="btn white sm">← Các khối lớp</a></div>${gradePageHTML(g, true)}`;
  bindGradePage(g);
}

// ---------- Trang chủ công khai (chưa đăng nhập) ----------
async function publicPage() {
  await loadGrades();
  const [page, a] = location.hash.slice(2).split("/");
  const top = `<div class="pubtop-wrap"><header class="pubtop"><a href="#/" class="brand">${BRAND_MARK}<div>Dạy Tốt Học Tốt<small>Toán THCS lớp 6–9 · Kết nối tri thức</small></div></a><nav>${GRADE_LIST.map((g) => `<a href="#/lop/${g}" class="${page === "lop" && +a === g ? "on" : ""}">Lớp ${g}</a>`).join("")}<a class="btn sm" href="#/dang-nhap">Đăng nhập</a></nav></header></div>`;
  if (page === "lop" && GRADE_LIST.includes(+a)) {
    $("#app").innerHTML = `<div class="pub">${top}<main class="pubmain">${gradePageHTML(+a, false)}</main><footer class="pubfoot small muted">Dạy Tốt Học Tốt · Toán THCS theo SGK Kết nối tri thức</footer></div>`;
    bindGradePage(+a);
    return scrollTo(0, 0);
  }
  if (page === "dang-nhap") {
    $("#app").innerHTML = `<div class="pub">${top}<main class="pubmain"><div class="auth-wrap">${loginBoxHTML()}</div></main><footer class="pubfoot small muted">Dạy Tốt Học Tốt · Toán THCS theo SGK Kết nối tri thức</footer></div>`;
    bindLogin();
    return scrollTo(0, 0);
  }
  $("#app").innerHTML = `<div class="pub">${top}<main class="pubmain">
    <section class="hero">
      <div>
        <div class="hero-kicker">Nền tảng học & luyện thi Toán THCS</div>
        <h1>Hiểu sâu bản chất Toán, <span>luyện đề tự tin</span> mỗi ngày</h1>
        <p>Hệ thống học Toán lớp 6, 7, 8, 9 bám sát SGK Kết nối tri thức: bài tập phân hoá theo chương, phòng luyện đề bấm giờ, AI chấm bài viết tay, mô phỏng hình học – đại số tương tác và thư viện đề thi các tỉnh.</p>
        <div class="hero-cta">
          <a class="btn auto" href="#/dang-nhap">🚀 Bắt đầu học ngay</a>
          <a class="btn white auto" href="#/lop/9">Khám phá Toán 9 →</a>
        </div>
        <div class="hero-metrics">
          <div><b>Lớp 6–9</b><span>Đủ chương trình THCS</span></div>
          <div><b>900+ câu</b><span>Kho bài tập & lời giải</span></div>
          <div><b>28+ mô phỏng</b><span>Trực quan đại số & hình học</span></div>
          <div><b>AI chấm bài</b><span>Đọc cả ảnh chụp viết tay</span></div>
        </div>
      </div>
      <div class="hero-showcase" aria-label="Minh hoạ tương tác đồ thị Parabol và đường thẳng">
        <div class="hs-head">
          <span class="hs-title">📈 Giao điểm Parabol (P): y = x² và (d): y = x + 2</span>
          <span class="tag">Lớp 9 · Vi-ét</span>
        </div>
        <div class="hs-graph">
          <svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg">
            <g stroke="#e2e8f0" stroke-width="1">
              <line x1="0" y1="35" x2="360" y2="35"/><line x1="0" y1="70" x2="360" y2="70"/>
              <line x1="0" y1="105" x2="360" y2="105"/><line x1="0" y1="140" x2="360" y2="140"/>
              <line x1="0" y1="175" x2="360" y2="175"/>
              <line x1="60" y1="0" x2="60" y2="210"/><line x1="120" y1="0" x2="120" y2="210"/>
              <line x1="180" y1="0" x2="180" y2="210"/><line x1="240" y1="0" x2="240" y2="210"/>
              <line x1="300" y1="0" x2="300" y2="210"/>
            </g>
            <g stroke="#94a3b8" stroke-width="1.5">
              <line x1="12" y1="175" x2="348" y2="175"/>
              <line x1="180" y1="12" x2="180" y2="200"/>
            </g>
            <!-- Parabola y = x^2 (origin at 180,175; dx=45, dy=35) -->
            <path d="M 81 5.6 Q 180 344 279 5.6" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round"/>
            <!-- Line y = x + 2: x=-2->y=0 (90,175), x=2.4->y=4.4 (288,21) -->
            <line x1="78" y1="184" x2="288" y2="21" stroke="#d97706" stroke-width="2.6" stroke-linecap="round"/>
            <!-- Dashed projections for B(2,4) -> (270, 35) and A(-1,1) -> (135, 140) -->
            <g stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3">
              <line x1="270" y1="35" x2="270" y2="175"/><line x1="180" y1="35" x2="270" y2="35"/>
              <line x1="135" y1="140" x2="135" y2="175"/>
            </g>
            <circle cx="135" cy="140" r="5.5" fill="#059669" stroke="#fff" stroke-width="2"/>
            <circle cx="270" cy="35" r="5.5" fill="#059669" stroke="#fff" stroke-width="2"/>
            <g font-family="Be Vietnam Pro, sans-serif" font-size="11.5" font-weight="700" fill="#0f172a">
              <text x="84" y="135">A(−1; 1)</text>
              <text x="278" y="38">B(2; 4)</text>
              <text x="185" y="190" fill="#64748b" font-weight="600">O</text>
              <text x="340" y="169" fill="#64748b">x</text>
              <text x="187" y="20" fill="#64748b">y</text>
            </g>
          </svg>
        </div>
        <div class="hs-step">
          <span>✅ x² − x − 2 = 0 ⇔ x₁ = −1; x₂ = 2</span>
          <span class="tag ok" style="margin:0">+15 XP</span>
        </div>
      </div>
    </section>

    <div class="sec-head">
      <div><h2>Chọn khối lớp của em</h2><p>Chương trình, công thức, mô phỏng và đề thi riêng cho từng khối</p></div>
    </div>
    ${gradeCardsHTML()}

    <div class="sec-head">
      <div><h2>Công cụ hỗ trợ toàn diện</h2><p>Kết hợp tự luyện thông minh, thi thử bấm giờ và sự đồng hành của thầy cô</p></div>
    </div>
    <div class="grid g4 feats">
      <div class="card"><div class="feat-ico">🎯</div><b>Luyện tập theo chủ đề</b><p class="small muted">Mỗi câu đúng tích luỹ XP, giữ chuỗi ngày học liên tiếp và mở khoá huy hiệu.</p></div>
      <div class="card"><div class="feat-ico">📝</div><b>Luyện đề như thi thật</b><p class="small muted">Đồng hồ đếm ngược, chụp ảnh bài giải trên giấy để AI hoặc thầy cô chấm chi tiết.</p></div>
      <div class="card"><div class="feat-ico">🤖</div><b>Gia sư AI gợi mở</b><p class="small muted">Gợi ý từng bước theo phương pháp Socrates, giải thích lỗi sai và đọc ảnh đề bài.</p></div>
      <div class="card"><div class="feat-ico">📂</div><b>Thư viện đề các tỉnh</b><p class="small muted">Đề giữa kì, cuối kì, HSG và tuyển sinh vào 10 của TP.HCM, Hà Nội và các tỉnh thành.</p></div>
    </div></main><footer class="pubfoot small muted">Dạy Tốt Học Tốt · Nền tảng học Toán THCS theo SGK Kết nối tri thức với cuộc sống</footer></div>`;
  scrollTo(0, 0);
}
