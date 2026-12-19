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
const gInfo = (g) => (window.GRADE_DATA || {})[g] || { name: "Lớp " + g, tagline: "", topics: ["Khác"] };

// Khối đang xem: học sinh theo lớp của em; giáo viên tự chọn (nhớ trong trình duyệt).
function curGrade() {
  if (state.me?.role === "student") return state.me.grade || 9;
  return +localStorage.getItem("grade") || 9;
}
function setGrade(g) { localStorage.setItem("grade", g); }

// ---------- Thư viện đề thi và tài liệu (file PDF lưu ngay trên web, /tl/<lớp>/...) ----------
const REGIONS = [["hcm", "TP.HCM"], ["hn", "Hà Nội"], ["tinh", "Tỉnh khác"], ["tl", "Tài liệu"]];
const KINDS = { gk1: "Giữa học kì 1", ck1: "Cuối học kì 1", gk2: "Giữa học kì 2", ck2: "Cuối học kì 2", dc: "Đề cương ôn tập", ks: "Khảo sát chất lượng", hsg: "Học sinh giỏi", v10: "Thi vào lớp 10", tl: "Tài liệu học tập", tl10: "Ôn thi vào lớp 10" };
let LIB = null;
async function loadLib() {
  if (!LIB) try { LIB = await (await fetch("/tl/index.json")).json(); } catch { LIB = []; }
  return LIB;
}
function docsHTML(g) {
  return `<div class="card docs" id="docs"><h2>Đề thi và tài liệu Toán ${g}</h2>
    <p class="small muted" style="margin-top:-6px">Bấm Xem để mở đề ngay trên web, hoặc Tải về để in.</p>
    <div class="tabs" id="rg">${REGIONS.map(([k, t]) => `<button data-r="${k}" class="${k === "hcm" ? "on" : ""}">${t}</button>`).join("")}</div>
    <div class="chips" id="kf"></div><div id="dl"><div class="muted small">Đang tải…</div></div></div>`;
}
function pdfViewer(f, title) {
  const d = document.createElement("div");
  d.className = "badge-pop pdfpop";
  d.innerHTML = `<div class="card"><div class="pdfbar"><b>${esc(title)}</b><a class="btn sm white" href="${f}" target="_blank" rel="noopener">Mở toàn màn hình</a><a class="btn sm ghost" href="${f}" download>Tải về</a><button class="btn sm red" id="pdfx">Đóng</button></div><iframe src="${f}#view=FitH" title="${esc(title)}"></iframe></div>`;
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
      <div class="file"><span class="fi">PDF</span><div class="fm"><b>${esc(x.t)}</b><small>${reg === "tinh" ? esc(x.p) + ", " : ""}${x.n} trang, ${x.s} MB</small></div>
      <div class="fa">${mobile ? `<a class="btn sm ghost" href="${x.f}" target="_blank" rel="noopener">Xem</a>` : `<button class="btn sm ghost" data-v="${x.f}" data-t="${esc(x.t)}">Xem</button>`}<a class="btn sm white" href="${x.f}" download>Tải về</a></div></div>`).join("")}</div>`).join("");
    $$("#dl [data-v]").forEach((b) => (b.onclick = () => pdfViewer(b.dataset.v, b.dataset.t)));
  };
  $$("#rg button").forEach((b) => (b.onclick = () => { reg = b.dataset.r; kind = ""; $$("#rg button").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
  draw();
}

// ---------- Chọn khối ----------
const BRAND_MARK = `<span class="brand-mark" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L12 4l8 16H4z"/></svg></span>`;

// Bốn khối lớp: chữ số lớn, chia bằng đường kẻ, không dùng thẻ
function gradeCardsHTML(link = (g) => `#/lop/${g}`) {
  return `<nav class="gpick" aria-label="Chọn lớp">${GRADE_LIST.map((g) => {
    const x = gInfo(g);
    return `<a class="gp" href="${link(g)}"><b aria-hidden="true">${g}</b><strong>Toán lớp ${g}</strong><span>${esc(x.tagline)}</span><small>${x.topics.length - 1} chủ đề</small></a>`;
  }).join("")}</nav>`;
}

// Trang một khối. inApp: đang đăng nhập (trong khung có menu).
function gradePageHTML(g, inApp) {
  const x = gInfo(g), T = state.me?.role === "teacher";
  const go = (h) => (inApp ? h : "#/dang-nhap");
  return `<div class="gtitle"><div class="num" aria-hidden="true">${g}</div><div class="gtext"><h1>Toán lớp ${g}</h1><p>${esc(x.tagline)}</p>
      <div class="row">${inApp && T && curGrade() !== g ? `<button class="btn ok auto" id="usegrade">Dạy khối ${g}</button>` : ""}<a class="btn auto" href="${go(`#/practice`)}" data-g="${g}">Luyện tập</a><a class="btn white auto" href="${go("#/exams")}" data-g="${g}">Luyện đề</a><a class="btn white auto" href="${go("#/formulas")}" data-g="${g}">Công thức</a><a class="btn white auto" href="#docs" id="todocs">Đề thi các tỉnh</a></div></div></div>
    <div class="card"><h2>Chủ đề trong năm học</h2><p class="small muted" style="margin-top:-6px">Theo thứ tự SGK Kết nối tri thức với cuộc sống. Bấm một chủ đề để luyện tập${inApp ? "" : " (cần đăng nhập)"}.</p>
      <ol class="topics">${x.topics.filter((t) => t !== "Khác").map((t, i) => `<li><a class="topic" href="${go("#/practice/" + encodeURIComponent(t))}" data-g="${g}"><span>${i + 1}</span>${esc(t)}</a></li>`).join("")}</ol></div>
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
    view().innerHTML = `<div class="top"><div><h1>Các khối lớp</h1><div class="top-sub">Khối đang dạy: <b>Lớp ${curGrade()}</b> (có thể đổi nhanh ở thanh bên trái)</div></div></div>${gradeCardsHTML()}`;
    return;
  }
  view().innerHTML = `<div class="top no-print"><a href="#/lop" class="btn white sm">← Các khối lớp</a></div>${gradePageHTML(g, true)}`;
  bindGradePage(g);
}

// ---------- Trang chủ công khai (chưa đăng nhập) ----------
// Trang vở mẫu: bài làm viết tay đã được thầy cô chấm bằng bút đỏ.
const NOTEBOOK = `<figure class="vo" aria-label="Trang vở mẫu: bài tìm giao điểm của parabol và đường thẳng, được chấm 10 điểm">
  <div class="diem" aria-hidden="true">10</div>
  <p><u>Bài 3.</u></p>
  <p class="de">Tìm giao điểm của (P): y = x² và (d): y = x + 2.</p>
  <svg viewBox="0 0 160 160" width="160" height="160" aria-hidden="true" style="float:right;margin:0 0 0 8px">
    <g stroke="#24408f" fill="none" stroke-linecap="round">
      <path d="M2 140H156M66 156V6" stroke-width="1.2"/>
      <path d="M8.8 14.2Q66 265.8 123.2 14.2" stroke-width="1.9"/>
      <path d="M3.6 150.4L133.6 20.4" stroke-width="1.6"/>
      <path d="M40 114V140M118 36V140M66 36H118" stroke-width="0.9" stroke-dasharray="3 3"/>
    </g>
    <g fill="#24408f"><circle cx="40" cy="114" r="2.8"/><circle cx="118" cy="36" r="2.8"/></g>
    <g fill="#24408f" font-family="Patrick Hand, cursive" font-size="15"><text x="24" y="110">A</text><text x="124" y="42">B</text><text x="56" y="154">O</text><text x="148" y="154">x</text><text x="71" y="12">y</text></g>
  </svg>
  <p>Hoành độ giao điểm là nghiệm của</p>
  <p>x² = x + 2 <span class="sym">⇔</span> x² − x − 2 = 0</p>
  <p><span class="sym">⇔</span> x = −1 hoặc x = 2<span class="tick" aria-hidden="true">✓</span></p>
  <p>Vậy A(−1; 1), B(2; 4).<span class="tick" aria-hidden="true">✓</span></p>
  <p class="loiphe">Đúng, trình bày gọn.</p>
</figure>`;

async function publicPage() {
  await loadGrades();
  const [page, a] = location.hash.slice(2).split("/");
  const header = `<header class="pubtop"><a href="#/" class="brand">${BRAND_MARK}<div>Dạy Tốt Học Tốt<small>Toán THCS lớp 6–9</small></div></a><nav aria-label="Các lớp">${GRADE_LIST.map((g) => `<a href="#/lop/${g}" class="${page === "lop" && +a === g ? "on" : ""}">Lớp ${g}</a>`).join("")}</nav>${page === "dang-nhap" ? "" : `<a class="btn sm login-btn" href="#/dang-nhap">Đăng nhập</a>`}</header>`;
  const foot = `<footer class="pubfoot">Dạy Tốt Học Tốt. Toán THCS theo SGK Kết nối tri thức với cuộc sống.</footer>`;
  if (page === "lop" && GRADE_LIST.includes(+a)) {
    $("#app").innerHTML = `<div class="pub"><div class="board-band">${header}</div><main class="pubmain">${gradePageHTML(+a, false)}</main>${foot}</div>`;
    bindGradePage(+a);
    return scrollTo(0, 0);
  }
  if (page === "dang-nhap") {
    $("#app").innerHTML = `<div class="pub"><div class="board-band">${header}</div><main class="pubmain"><div class="auth-wrap">${loginBoxHTML()}</div></main>${foot}</div>`;
    bindLogin();
    return scrollTo(0, 0);
  }
  $("#app").innerHTML = `<div class="pub"><div class="board-band">${header}
    <section class="hero">
      <div>
        <h1>Làm bài ra giấy, chụp ảnh nộp, nhận lời chấm từng ý.</h1>
        <p>Bài tập và đề thi Toán lớp 6 đến lớp 9 theo SGK Kết nối tri thức. Thầy cô giao bài và biết em nào đã làm. Bài nộp được AI chấm ngay hoặc gửi thầy cô chấm.</p>
        <div class="hero-cta"><a class="btn" href="#/dang-nhap">Đăng nhập</a><a href="#/lop/9">Xem Toán 9</a></div>
      </div>
      ${NOTEBOOK}
    </section></div>
    <main class="pubmain">
      <h2 class="sec-title">Chọn lớp</h2>
      ${gradeCardsHTML()}
      <div class="who">
        <section><h2>Học sinh</h2><ul>
          <li>Luyện tập theo từng chủ đề trong SGK, bí thì xin gợi ý.</li>
          <li>Luyện đề có bấm giờ, làm ra giấy rồi chụp ảnh nộp.</li>
          <li>Kéo điểm, đổi hệ số trong mô phỏng để thấy đồ thị và hình thay đổi.</li>
          <li>Hỏi gia sư AI, gửi kèm ảnh đề bài.</li>
        </ul></section>
        <section><h2>Thầy cô</h2><ul>
          <li>Thêm học sinh, mỗi em có một mã đăng nhập riêng.</li>
          <li>Giao bài từ kho câu hỏi, từ đề có sẵn hoặc từ file PDF.</li>
          <li>Xem em nào đã nộp, em nào quá hạn.</li>
          <li>Đọc bài AI chấm, sửa điểm và viết nhận xét.</li>
        </ul></section>
      </div>
    </main>${foot}</div>`;
  scrollTo(0, 0);
}
