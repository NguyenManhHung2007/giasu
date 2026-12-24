/* Dạy Tốt Học Tốt – trang chủ, hai môn Toán và Khoa học tự nhiên, trang từng khối lớp (Toán 6–12, KHTN 6–9) và thư viện đề thi, tài liệu (PDF lưu trên web). */
"use strict";

// Dữ liệu chủ đề lấy từ /api/grades (tĩnh, trình duyệt lưu đệm). Bản dự phòng nếu chưa tải được.
window.GRADE_DATA = null;
async function loadGrades() {
  if (window.GRADE_DATA) return window.GRADE_DATA;
  try { window.GRADE_DATA = await (await fetch("/api/grades?v=3")).json(); } catch { window.GRADE_DATA = {}; }
  return window.GRADE_DATA;
}
const GRADE_LIST = [6, 7, 8, 9, 10, 11, 12];
// Cấp 3 (lớp 10–12) chỉ có môn Toán, có thêm dạng câu đúng/sai và trả lời ngắn như đề thi tốt nghiệp
const isTHPT = (g = curGrade()) => +g >= 10;
const gradesOf = (s) => (s === "khtn" ? GRADE_LIST.filter((g) => !isTHPT(g)) : GRADE_LIST);

// ---------- Môn học ----------
// Toán và Khoa học tự nhiên dùng chung mọi tính năng; môn đang xem nhớ trong trình duyệt.
const SUBJ = {
  toan: { name: "Toán", short: "Toán", path: "lop" },
  khtn: { name: "Khoa học tự nhiên", short: "KHTN", path: "khtn" },
};
const subjOf = (x) => ((x && typeof x === "object" ? x.subj : x) === "khtn" ? "khtn" : "toan"); // dữ liệu cũ không ghi môn là Toán
function curSubj() { return state.me && isTHPT() ? "toan" : subjOf(localStorage.getItem("mon")); }
function setSubj(s) { localStorage.setItem("mon", subjOf(s)); }
const monLop = (g = curGrade(), s = curSubj()) => `${SUBJ[s].short} ${g}`; // "Toán 9", "KHTN 9"
const gInfo = (g, s = curSubj()) => { const d = window.GRADE_DATA || {}; return (s === "khtn" ? d.khtn || {} : d)[g] || { name: "Lớp " + g, tagline: "", topics: ["Khác"] }; };
// Link có data-mon: chuyển sang môn đó rồi mới mở trang (vd "Nên ôn thêm" một chương KHTN khi đang xem Toán)
document.addEventListener("click", (e) => { const a = e.target.closest?.("[data-mon]"); if (a) setSubj(a.dataset.mon); }, true);

// Khối đang xem: học sinh theo lớp của em; giáo viên tự chọn (nhớ trong trình duyệt).
function curGrade() {
  if (state.me?.role === "student") return state.me.grade || 9;
  return +localStorage.getItem("grade") || 9;
}
function setGrade(g) { localStorage.setItem("grade", g); }

// ---------- Đếm ngược ngày thi ----------
// Bộ GD&ĐT dự kiến thi tốt nghiệp THPT ngày 11–12/6 hằng năm, năm 2027 cũng vậy. Có lịch chính thức khác thì sửa ở đây.
const EXAM_DAY = { 12: { name: "Thi tốt nghiệp THPT", m: 6, d: 11, n: 2 } };
function examDay(g, now = Date.now()) {
  const x = EXAM_DAY[g];
  if (!x) return null;
  const vn = new Date(now + 7 * 3600e3), today = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate()); // ngày theo giờ Việt Nam
  let y = vn.getUTCFullYear();
  if (today > Date.UTC(y, x.m - 1, x.d + x.n - 1)) y++;
  return { left: Math.max(0, Math.round((Date.UTC(y, x.m - 1, x.d) - today) / 864e5)), name: x.name, days: `${x.d}–${x.d + x.n - 1}/${x.m}/${y}` };
}

// ---------- Thư viện đề thi và tài liệu (file PDF lưu ngay trên web) ----------
// Danh mục mỗi khối ở /tl/<lớp>/index.json (Toán) và /tl/khtn/<lớp>/index.json, mỗi dòng: g lớp, k loại, r vùng (hcm/hn/tinh/all), p tỉnh, y năm học bắt đầu (0 = không rõ), t tên, f đường dẫn, n số trang, s MB.
const REGIONS = [["hcm", "TP.HCM"], ["hn", "Hà Nội"], ["tinh", "Tỉnh khác"], ["tl", "Tài liệu"]];
// Cấp 3 thi tốt nghiệp chung cả nước nên không tách theo vùng: mục đề các sở, các trường (nhiều file nhất, mở sẵn) và mục đề của Bộ, tài liệu ôn
const regionsOf = (g) => (isTHPT(g) ? [["so", "Đề các sở, các trường"], ["tl", +g === 12 ? "Đề của Bộ, đề ôn, chuyên đề" : "Đề ôn, đề cương, chuyên đề"]] : REGIONS);
const KINDS = {
  tn: "Đề thi tốt nghiệp THPT của Bộ", tnt: "Luyện thi, thi thử tốt nghiệp THPT",
  gk1: "Giữa học kì 1", ck1: "Cuối học kì 1", gk2: "Giữa học kì 2", ck2: "Cuối học kì 2", dc: "Đề cương ôn tập", ks: "Khảo sát chất lượng",
  hsgt: "Học sinh giỏi cấp tỉnh, thành phố", hsg: "Học sinh giỏi cấp trường, xã, huyện", hsgs: "Đề học sinh giỏi tự soạn", v10: "Đề tuyển sinh vào lớp 10", v10c: "Tuyển sinh vào lớp 10 chuyên", v10t: "Thi thử vào lớp 10",
  sgk: "Sách giáo khoa, sách bài tập Kết nối tri thức", tlk: "Tài liệu theo sách Kết nối tri thức", tl: "Chuyên đề, tài liệu học tập", tl10: "Ôn thi vào lớp 10",
};
const LIB = {};
async function loadLib(g, s = curSubj()) {
  const k = (s === "khtn" ? "khtn/" : "") + g;
  if (!LIB[k]) try { LIB[k] = await (await fetch(`/tl/${k}/index.json`)).json(); } catch { LIB[k] = []; }
  return LIB[k];
}
// Bỏ dấu để tìm "le quy don" vẫn ra "Lê Quý Đôn"
const fold = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const DOWN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>`;
const yearLabel = (y) => `${y} – ${y + 1}`;
function docsHTML(g, s = curSubj()) {
  return `<div class="card docs" id="docs"><h2>Đề thi và tài liệu ${monLop(g, s)}</h2>
    <p class="small muted" style="margin-top:-6px" id="dsum">Bấm Xem để mở đề ngay trên web, hoặc Tải về để in.</p>
    <div class="tabs" id="rg">${regionsOf(g).map(([k, t]) => `<button data-r="${k}" >${t}<small class="cnt"></small></button>`).join("")}</div>
    <div class="dfilter"><input type="search" id="dq" placeholder="Tìm tên trường, xã, phường, tỉnh…" aria-label="Tìm file"><select id="dy" aria-label="Năm học"></select><select id="dp" aria-label="Tỉnh, thành phố" hidden></select></div>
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
async function bindDocs(g, s = curSubj()) {
  const all = await loadLib(g, s);
  if (!document.getElementById("docs")) return;
  if (!all.length) { // khối chưa có file nào: một dòng nói rõ, không bày các mục rỗng
    document.querySelectorAll("#rg, .dfilter, #kf, #dl").forEach((x) => x.remove());
    $("#dsum").textContent = `Kho PDF lớp ${g} đang được bổ sung. Trong lúc đó, mục Luyện đề đã có đề làm và chấm ngay trên web.`;
    return;
  }
  all.forEach((x) => x._q || (x._q = fold(x.t + " " + x.p)));
  const inReg = (x, r) => (r === "tl" ? x.r === "all" : r === "so" ? x.r !== "all" : x.r === r);
  let reg = (regionsOf(g).find(([r]) => all.some((x) => inReg(x, r))) || regionsOf(g)[0])[0], kind = "", q = "", yr = "", prov = "";
  const more = {}; // số file đang hiện ở từng loại
  const mobile = matchMedia("(max-width: 700px)").matches;
  const STEP = mobile ? 3 : 6;
  // Giáo viên đã đăng nhập: thêm nút "Giao đề" (không áp dụng cho sách giáo khoa)
  const canAssign = state.me?.role === "teacher" && typeof window.giaoDe === "function";
  $("#dsum").textContent = `${all.length.toLocaleString("vi-VN")} file PDF. Bấm Xem để mở ngay trên web, ${mobile ? "bấm mũi tên để tải về máy" : "hoặc Tải về để in"}.`;
  $$("#rg button").forEach((b) => { const n = all.filter((x) => inReg(x, b.dataset.r)).length; b.querySelector(".cnt").textContent = n ? " " + n : ""; b.classList.toggle("on", b.dataset.r === reg); b.hidden = !n && all.length > 0; });
  const fileRow = (x) => `
      <div class="file${canAssign ? " ga" : ""}"><span class="fi">PDF</span><div class="fm"><b>${esc(x.t)}</b><small>${(reg === "tinh" || reg === "so") && x.p ? esc(x.p) + ", " : ""}${x.n} trang, ${String(x.s).replace(".", ",")} MB</small></div>
      <div class="fa">${canAssign && x.k !== "sgk" ? `<button class="btn sm ghost" data-gd="${x.f}" title="AI đọc đề, tách từng câu rồi mở trang Giao bài mới">Giao đề</button>` : ""}${mobile ? `<a class="btn sm ${canAssign ? "white" : "ghost"}" href="${x.f}" target="_blank" rel="noopener">Xem</a>` : `<button class="btn sm ${canAssign ? "white" : "ghost"}" data-v="${x.f}" data-t="${esc(x.t)}">Xem</button>`}<a class="btn sm white" href="${x.f}" download${mobile ? ` aria-label="Tải về ${esc(x.t)}">${DOWN}` : ">Tải về"}</a></div></div>`;
  const fillSelects = () => {
    const pool = all.filter((x) => inReg(x, reg));
    const ys = [...new Set(pool.map((x) => x.y).filter(Boolean))].sort((a, b) => b - a);
    if (yr && !ys.includes(+yr)) yr = "";
    $("#dy").innerHTML = `<option value="">Mọi năm học</option>` + ys.map((y) => `<option value="${y}" ${+yr === y ? "selected" : ""}>Năm học ${yearLabel(y)}</option>`).join("");
    $("#dy").hidden = ys.length < 2;
    const ps = {};
    pool.forEach((x) => x.p && (ps[x.p] = (ps[x.p] || 0) + 1));
    const names = Object.keys(ps).sort((a, b) => a.localeCompare(b, "vi"));
    if (prov && !ps[prov]) prov = "";
    $("#dp").innerHTML = `<option value="">Mọi tỉnh, thành phố</option>` + names.map((p) => `<option value="${esc(p)}" ${p === prov ? "selected" : ""}>${esc(p)} (${ps[p]})</option>`).join("");
    $("#dp").hidden = reg !== "tinh" && reg !== "so";
  };
  const draw = () => {
    const fq = fold(q).trim().split(/\s+/).filter(Boolean);
    const pool = all.filter((x) => inReg(x, reg) && (!yr || x.y === +yr) && (!prov || x.p === prov) && fq.every((w) => x._q.includes(w)));
    const kinds = Object.keys(KINDS).filter((k) => pool.some((x) => x.k === k));
    const chipKinds = Object.keys(KINDS).filter((k) => all.some((x) => inReg(x, reg) && x.k === k));
    if (kind && !chipKinds.includes(kind)) kind = "";
    $("#kf").innerHTML = chipKinds.length > 1 ? `<button class="chip ${kind ? "" : "on"}" data-k="">Tất cả</button>` + chipKinds.map((k) => `<button class="chip ${k === kind ? "on" : ""}" data-k="${k}">${KINDS[k]}</button>`).join("") : "";
    $$("#kf .chip").forEach((b) => (b.onclick = () => { kind = b.dataset.k; draw(); }));
    const show = kinds.filter((k) => !kind || k === kind);
    const lim = (k) => more[k] || (kind ? 30 : STEP);
    $("#dl").innerHTML = !show.length ? `<div class="empty">${q || yr || prov ? "Không có file nào khớp. Thử bỏ bớt điều kiện lọc." : "Mục này chưa có file."}</div>` : show.map((k) => {
      const list = pool.filter((x) => x.k === k), n = lim(k);
      const rest = list.length - n;
      return `<h3 class="dk">${KINDS[k]} <small class="muted">${list.length}</small></h3><div class="files">${list.slice(0, n).map(fileRow).join("")}</div>${rest > 0 ? `<button class="btn sm ghost dmore" data-m="${k}">Xem thêm ${Math.min(rest, 20)} file (còn ${rest})</button>` : ""}`;
    }).join("");
    $$("#dl [data-v]").forEach((b) => (b.onclick = () => pdfViewer(b.dataset.v, b.dataset.t)));
    $$("#dl [data-gd]").forEach((b) => (b.onclick = () => { const x = all.find((y) => y.f === b.dataset.gd); x && window.giaoDe({ f: x.f, t: x.t, n: x.n, g, s }); }));
    $$("#dl [data-m]").forEach((b) => (b.onclick = () => { const k = b.dataset.m; more[k] = lim(k) + 20; draw(); }));
  };
  const reset = () => { for (const k in more) delete more[k]; };
  $$("#rg button").forEach((b) => (b.onclick = () => { reg = b.dataset.r; kind = ""; prov = ""; reset(); $$("#rg button").forEach((x) => x.classList.toggle("on", x === b)); fillSelects(); draw(); }));
  let tq;
  $("#dq").oninput = (e) => { clearTimeout(tq); tq = setTimeout(() => { q = e.target.value; reset(); draw(); }, 150); };
  $("#dy").onchange = (e) => { yr = e.target.value; reset(); draw(); };
  $("#dp").onchange = (e) => { prov = e.target.value; reset(); draw(); };
  fillSelects();
  draw();
}

// ---------- Chọn khối ----------
const BRAND_MARK = `<span class="brand-mark" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V3M3 21h18" stroke-width="1.6" opacity=".45"/><path d="M5 4c2.5 14 11.5 14 14 0"/></svg></span>`;

// Các khối lớp (Toán: bốn khối cấp 2 rồi ba khối cấp 3): chữ số lớn, chia bằng đường kẻ, không dùng thẻ
function gradeCardsHTML(s = "toan") {
  const card = (g) => {
    const x = gInfo(g, s);
    return `<a class="gp" href="#/${SUBJ[s].path}/${g}"><b aria-hidden="true">${g}</b><strong>${SUBJ[s].short} lớp ${g}</strong><span>${esc(x.tagline)}</span><small>${x.topics.length - 1} ${s === "khtn" || isTHPT(g) ? "chương" : "chủ đề"}</small></a>`;
  };
  const row = (list, cls = "") => `<nav class="gpick${cls}" aria-label="${SUBJ[s].name}, chọn lớp">${list.map(card).join("")}</nav>`;
  const all = gradesOf(s), cap3 = all.filter((g) => isTHPT(g));
  return cap3.length ? row(all.filter((g) => !isTHPT(g)), " tight") + row(cap3, " c3") : row(all);
}

// Trang một khối. inApp: đang đăng nhập (trong khung có menu).
function gradePageHTML(g, inApp, s = curSubj()) {
  const x = gInfo(g, s), K = s === "khtn", T = state.me?.role === "teacher";
  const go = (h) => (inApp ? h : "#/dang-nhap");
  return `<div class="gtitle"><div class="num" aria-hidden="true">${g}</div><div class="gtext"><h1>${SUBJ[s].name} lớp&nbsp;${g}</h1><p>${esc(x.tagline)}</p>
      <div class="row">${inApp && T && curGrade() !== g ? `<button class="btn ok auto" id="usegrade">Dạy khối ${g}</button>` : ""}<a class="btn auto" href="${go(`#/practice`)}" data-g="${g}">Luyện tập</a><a class="btn white auto" href="${go("#/exams")}" data-g="${g}">Luyện đề</a>${K ? `<a class="btn white auto" href="#bai" id="tobai">Kiến thức từng bài</a>` : `<a class="btn white auto" href="${go("#/formulas")}" data-g="${g}">Công thức</a>`}<a class="btn white auto" href="#docs" id="todocs">${K || isTHPT(g) ? "Đề thi, tài liệu" : "Đề thi các tỉnh"}</a></div></div></div>
    ${K ? `<div class="card" id="bai"><h2>Các bài trong năm học</h2><p class="small muted" style="margin-top:-6px">Theo thứ tự <a href="${SGK_KHTN[g]}" target="_blank" rel="noopener">SGK Kết nối tri thức với cuộc sống</a>. Bấm một chương để xem các bài, bấm một bài để đọc kiến thức cần nhớ, công thức và ví dụ.</p><div id="ktl"><div class="muted small">Đang tải…</div></div></div>`
    : `<div class="card"><h2>Chủ đề trong năm học</h2><p class="small muted" style="margin-top:-6px">Theo thứ tự SGK Kết nối tri thức với cuộc sống. Bấm một chủ đề để luyện tập${inApp ? "" : " (cần đăng nhập)"}.</p>
      <ol class="topics">${x.topics.filter((t) => t !== "Khác").map((t, i) => `<li><a class="topic" href="${go("#/practice/" + encodeURIComponent(t))}" data-g="${g}"><span>${i + 1}</span>${esc(t)}</a></li>`).join("")}</ol></div>`}
    ${docsHTML(g, s)}`;
}
function bindGradePage(g, s = curSubj()) {
  bindDocs(g, s);
  if (s === "khtn") bindLessons($("#ktl"), g);
  $("#tobai") && ($("#tobai").onclick = (e) => { e.preventDefault(); $("#bai").scrollIntoView({ behavior: "smooth" }); });
  $("#todocs").onclick = (e) => { e.preventDefault(); $("#docs").scrollIntoView({ behavior: "smooth" }); };
  // Giáo viên bấm luyện tập/luyện đề ở khối nào thì chuyển sang khối đó
  $$("[data-g]").forEach((a) => a.addEventListener("click", () => { if (state.me?.role === "teacher") setGrade(g); }));
  $("#usegrade") && ($("#usegrade").onclick = () => { setGrade(g); route(); toast(`Đã chuyển sang khối ${g}`); });
}

// Trong ứng dụng: #/lop (chọn môn, khối), #/lop/N (Toán) hoặc #/khtn/N (Khoa học tự nhiên)
async function gradesPage(g, s = curSubj()) {
  await loadGrades();
  g = +g;
  if (!gradesOf(s).includes(g)) {
    view().innerHTML = `<div class="top"><div><h1>Môn học và khối lớp</h1><div class="top-sub">Đang dạy: <b>${SUBJ[s].name} lớp ${curGrade()}</b> (đổi nhanh ở ${isPhone() ? "đầu trang" : "thanh bên trái"})</div></div></div>${Object.keys(SUBJ).map((k) => `<h2 class="sec-title">${SUBJ[k].name}</h2>${gradeCardsHTML(k)}`).join("")}`;
    return;
  }
  view().innerHTML = `<div class="top no-print"><a href="#/lop" class="btn white sm">Môn học và khối lớp</a></div>${gradePageHTML(g, true, s)}`;
  bindGradePage(g, s);
}

// ---------- Trang chủ công khai (chưa đăng nhập) ----------
// Thông tin liên hệ của người dạy, chỉ hiện ở trang chủ
const TUTOR_CONTACT = `<section class="tutor" id="lien-he" aria-labelledby="tutor-h">
  <div>
    <h2 id="tutor-h">Cần gia sư Toán, Lý, Tin?</h2>
    <p>Mình nhận dạy kèm Toán, Vật lý và Tin học. Phụ huynh và các em cần gia sư thì nhắn cho mình qua Facebook hoặc Zalo.</p>
  </div>
  <ul class="contact">
    <li><a class="btn" href="https://fb.com/hungne2007" target="_blank" rel="noopener">Nhắn Facebook</a><span>fb.com/hungne2007</span></li>
    <li><a class="btn white" href="https://zalo.me/0395309570" target="_blank" rel="noopener">Nhắn Zalo</a><span>0395 309 570</span></li>
  </ul>
</section>`;

async function publicPage() {
  await loadGrades();
  const [page, a, b] = location.hash.slice(2).split("/");
  const mon = page === "khtn" ? "khtn" : "toan", onGrade = (page === "lop" || page === "khtn") && gradesOf(mon).includes(+a);
  if (onGrade) setSubj(mon);
  const AUTH_PAGES = ["dang-nhap", "dang-ky", "quen-mat-khau"];
  const header = `<header class="pubtop"><a href="#/" class="brand">${BRAND_MARK}<div>Dạy Tốt Học Tốt<small>Toán 6–12, KHTN 6–9</small></div></a>${onGrade
    ? `${isTHPT(a) ? "" : `<div class="msw" role="group" aria-label="Môn học">${Object.keys(SUBJ).map((k) => `<a href="#/${SUBJ[k].path}/${+a}" class="${k === mon ? "on" : ""}"${k === mon ? ' aria-current="true"' : ""}>${SUBJ[k].short}</a>`).join("")}</div>`}<nav class="gnav" aria-label="Các lớp"><span aria-hidden="true">Lớp</span>${gradesOf(mon).map((g) => `<a href="#/${SUBJ[mon].path}/${g}" class="${+a === g ? "on" : ""}" aria-label="Lớp ${g}"${+a === g ? ' aria-current="page"' : ""}>${g}</a>`).join("")}</nav>`
    : `<nav class="mons" aria-label="Môn học"><a href="#/toan">Toán</a><a href="#/khtn">Khoa học tự nhiên</a></nav>`}${AUTH_PAGES.includes(page) ? "" : `<div class="pub-auth"><a class="reg-link" href="#/dang-ky">Đăng ký</a><a class="btn sm login-btn" href="#/dang-nhap">Đăng nhập</a></div>`}</header>`;
  const foot = `<footer class="pubfoot">Dạy Tốt Học Tốt. Toán lớp 6 đến 12 và Khoa học tự nhiên lớp 6 đến 9 theo SGK Kết nối tri thức với cuộc sống.</footer>`;
  if (onGrade) {
    const lesson = mon === "khtn" && +b;
    $("#app").innerHTML = `<div class="pub"><div class="pubhead">${header}</div><main class="pubmain">${lesson ? '<div id="les"></div>' : gradePageHTML(+a, false, mon)}</main>${foot}</div>`;
    if (lesson) await lessonView($("#les"), +a, +b, false);
    else bindGradePage(+a, mon);
    return scrollTo(0, 0);
  }
  if (AUTH_PAGES.includes(page)) {
    $("#app").innerHTML = `<div class="pub"><div class="pubhead">${header}</div><main class="pubmain"><div class="auth-wrap">${authPageHTML(page)}</div></main>${foot}</div>`;
    bindAuthPage(page, a, b);
    return scrollTo(0, 0);
  }
  $("#app").innerHTML = `<div class="pub"><div class="pubhead">${header}</div>
    <main class="pubmain">
    <section class="hero">
      <div>
        <h1>Công thức từ đâu ra?<br> Kéo hình là thấy.</h1>
        <p>Web có ${(window.SIMS || []).length} mô phỏng Toán lớp&nbsp;6 đến lớp&nbsp;12 và Khoa học tự nhiên cấp&nbsp;2, trong đó ${(window.SIMS || []).filter((m) => m.is3d).length}&nbsp;hình 3D xoay được, kèm bài tập theo SGK Kết nối tri thức, đề thi thật của nhiều trường và đề luyện thi tốt nghiệp THPT. Làm bài ra giấy, chụp ảnh nộp là biết mình sai ở bước&nbsp;nào.</p>
        <div class="hero-cta"><a class="btn" href="#/dang-ky">Tạo tài khoản miễn phí</a><a class="btn white" href="#/dang-nhap">Đăng nhập</a></div>
        <p class="hero-see">Xem trước <a href="#/lop/9">Toán 9</a>, <a href="#/lop/12">Toán 12</a> hoặc <a href="#/khtn/9">KHTN 9</a></p>
        <p class="hero-tutor">Cần gia sư Toán, Lý, Tin? <a href="#lien-he" id="tolh">Liên hệ với mình</a></p>
      </div>
      ${window.heroPlotHTML ? heroPlotHTML() : ""}
    </section>
      ${Object.keys(SUBJ).map((k) => `<h2 class="sec-title" id="mon-${k}">${SUBJ[k].name}</h2>${gradeCardsHTML(k)}`).join("")}
      <div class="who">
        <section><h2>Học sinh</h2><ul>
          <li>Luyện tập theo từng chủ đề trong SGK, bí thì xin gợi ý.</li>
          <li>Luyện đề có bấm giờ, làm ra giấy rồi chụp ảnh nộp.</li>
          <li>Cấp 3 luyện đề đúng cấu trúc thi tốt nghiệp: trắc nghiệm, đúng/sai, trả lời ngắn, nộp xong có điểm.</li>
          <li>Xem mô phỏng theo từng chương, từ đường tròn lớp 9 đến khối tròn xoay, tích phân lớp 12.</li>
          <li>Hỏi gia sư AI, gửi kèm ảnh đề bài.</li>
        </ul></section>
        <section><h2>Thầy cô</h2><ul>
          <li>Gửi link mời, học sinh tự đăng ký bằng email là vào lớp.</li>
          <li>Giao bài từ kho câu hỏi, từ đề có sẵn hoặc từ file PDF.</li>
          <li>Xem em nào đã nộp, em nào quá hạn.</li>
          <li>Đọc bài AI chấm, sửa điểm và viết nhận xét.</li>
        </ul></section>
      </div>
      ${TUTOR_CONTACT}
    </main>${foot}</div>`;
  window.bindHeroPlot && bindHeroPlot();
  $("#tolh").onclick = (e) => { e.preventDefault(); $("#lien-he").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  // Mục Toán / Khoa học tự nhiên ở đầu trang: cuộn tới phần chọn lớp của môn đó
  if (page === "toan" || page === "khtn") $("#mon-" + page).scrollIntoView();
  else scrollTo(0, 0);
}
