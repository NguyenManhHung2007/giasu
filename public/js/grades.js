/* Dạy Tốt Học Tốt – trang chủ, trang từng khối lớp 6–9 và thư viện tài liệu (link sang thcs.toanmath.com). */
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

// ---------- Thư viện tài liệu thcs.toanmath.com ----------
const TM = "https://thcs.toanmath.com/";
const REGIONS = [["hcm", "🏙️ TP.HCM", "TP HCM"], ["hn", "🏛️ Hà Nội", "Hà Nội"], ["tinh", "🗺️ Tỉnh khác", ""]];
const PROVINCES = ["Hải Phòng", "Đà Nẵng", "Huế", "Cần Thơ", "An Giang", "Bắc Ninh", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Điện Biên", "Đồng Nai", "Đồng Tháp", "Gia Lai", "Hà Tĩnh", "Hưng Yên", "Khánh Hòa", "Lai Châu", "Lâm Đồng", "Lạng Sơn", "Lào Cai", "Nghệ An", "Ninh Bình", "Phú Thọ", "Quảng Ngãi", "Quảng Ninh", "Quảng Trị", "Sơn La", "Tây Ninh", "Thái Nguyên", "Thanh Hóa", "Tuyên Quang", "Vĩnh Long"];
// [nhãn, mục trên toanmath, từ khoá tìm kiếm]
function docKinds(g) {
  const k = [
    ["📝 Đề giữa học kì 1", `de-thi-giua-hk1-toan-${g}`, "giữa học kì 1"],
    ["📝 Đề cuối học kì 1", `de-thi-hk1-toan-${g}`, "học kì 1"],
    ["📝 Đề giữa học kì 2", `de-thi-giua-hk2-toan-${g}`, "giữa học kì 2"],
    ["📝 Đề cuối học kì 2", `de-thi-hk2-toan-${g}`, "học kì 2"],
    ["📒 Đề cương ôn tập", `de-cuong-on-tap-toan-${g}`, "đề cương"],
    ["📊 Khảo sát chất lượng", `khao-sat-chat-luong-toan-${g}`, "khảo sát"],
    ["🏅 Đề học sinh giỏi", `de-thi-hsg-toan-${g}`, "học sinh giỏi"],
  ];
  if (g === 9) k.push(["🎯 Đề thi vào lớp 10", "de-thi-tuyen-sinh-lop-10-mon-toan", "tuyển sinh lớp 10"]);
  return k;
}
// toanmath không chia mục theo tỉnh (tỉnh chỉ có trong tên bài), nên lọc theo tỉnh bằng Google giới hạn trong trang này.
const regionURL = (g, kw, place) => "https://www.google.com/search?q=" + encodeURIComponent(`site:thcs.toanmath.com "Toán ${g}" ${kw} "${place}"`);

function docsHTML(g) {
  return `<div class="card docs" id="docs"><h2>📂 Tài liệu và đề thi Toán ${g}</h2>
    <p class="small muted" style="margin-top:-6px">Nguồn: <a href="${TM}" target="_blank" rel="noopener">thcs.toanmath.com</a>. Web chỉ dẫn đường link (mở tab mới), không sao chép tài liệu. Chọn nơi rồi chọn loại đề.</p>
    <div class="tabs" id="rg">${REGIONS.map(([k, t]) => `<button data-r="${k}" class="${k === "hcm" ? "on" : ""}">${t}</button>`).join("")}</div>
    <div id="prov" style="display:none;margin-bottom:10px"><select id="provs">${PROVINCES.map((p) => `<option>${p}</option>`).join("")}</select></div>
    <div class="grid g4 doclinks" id="dl"></div>
    <details style="margin-top:12px"><summary class="small" style="cursor:pointer;color:var(--brand)">📚 Xem tất cả tỉnh thành (theo mục của toanmath)</summary>
      <div class="grid g4 doclinks" style="margin-top:8px">${docKinds(g).map(([t, slug]) => `<a class="doclink" href="${TM}${slug}" target="_blank" rel="noopener">${t}</a>`).join("")}<a class="doclink" href="${TM}tai-lieu-toan-${g}" target="_blank" rel="noopener">📚 Tài liệu Toán ${g}</a>${g === 9 ? `<a class="doclink" href="${TM}tai-lieu-toan-on-thi-vao-lop-10" target="_blank" rel="noopener">📘 Tài liệu ôn thi vào 10</a>` : ""}</div></details></div>`;
}
function bindDocs(g) {
  let reg = "hcm";
  const draw = () => {
    const place = reg === "tinh" ? $("#provs").value : REGIONS.find((r) => r[0] === reg)[2];
    $("#prov").style.display = reg === "tinh" ? "" : "none";
    $("#dl").innerHTML = docKinds(g).map(([t, , kw]) => `<a class="doclink" href="${regionURL(g, kw, place)}" target="_blank" rel="noopener">${t}<small>${esc(place)}</small></a>`).join("");
  };
  $$("#rg button").forEach((b) => (b.onclick = () => { reg = b.dataset.r; $$("#rg button").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
  $("#provs").onchange = draw;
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
      <div class="card"><b>📂 Đề thi các tỉnh</b><p class="small muted">Đề giữa kì, cuối kì, HSG, vào 10 của TP.HCM, Hà Nội, 34 tỉnh thành.</p></div>
    </div></main><footer class="pubfoot small muted">Dạy Tốt Học Tốt · Toán THCS theo SGK Kết nối tri thức · Tài liệu tham khảo từ thcs.toanmath.com</footer></div>`;
  scrollTo(0, 0);
}
