/* Kiến thức từng bài môn Khoa học tự nhiên 6–9 (SGK Kết nối tri thức): mục lục theo chương, trang từng bài,
   sổ công thức gom từ các bài. Dữ liệu ở /kt/khtn/<lớp>.json, dựng từ data/khtn bằng scripts/build_khtn.py. */
"use strict";

const KT = {};
async function loadKT(g) {
  if (!KT[g]) try { KT[g] = await (await fetch(`/kt/khtn/${g}.json`)).json(); } catch { return []; }
  return KT[g];
}
const ktLessons = (chs) => chs.flatMap((c, i) => c.ls.map((l) => ({ ...l, ch: c.t, ci: i, no: c.no })));
const lessonUrl = (g, n) => `#/khtn/${g}/${n}`;
// Bản đọc trực tuyến chính thức của NXB Giáo dục Việt Nam (nguồn: data/khtn/sgk.json)
const SGK_KHTN = {
  6: "https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-khoa-hoc-tu-nhien-6.4699875855",
  7: "https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-khoa-hoc-tu-nhien-7.4700027658",
  8: "https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-khoa-hoc-tu-nhien-8.4700112690",
  9: "https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-khoa-hoc-tu-nhien-9.4700446949",
};

// Mục lục: mỗi chương gập mở được, trong đó là các bài. q: lọc theo tên bài và nội dung.
function lessonsHTML(chs, g, q = "") {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const hit = (l) => { const t = l._q || (l._q = fold([l.t, "bai " + l.n, ...(l.k || []), ...(l.f || []).flat()].join(" "))); return words.every((w) => t.includes(w)); };
  const html = chs.map((c, i) => {
    const ls = words.length ? c.ls.filter(hit) : c.ls;
    if (!ls.length) return "";
    return `<details class="ktc"${words.length ? " open" : ""}><summary><span class="no">${c.no || ""}</span><b>${esc(c.t)}</b><small>${ls.length} bài</small></summary>
      <ol>${ls.map((l) => `<li><a href="${lessonUrl(g, l.n)}"><span>Bài ${l.n}</span>${esc(l.t)}</a></li>`).join("")}</ol></details>`;
  }).join("");
  return html || '<div class="empty">Không có bài nào khớp. Thử từ khác xem sao.</div>';
}
async function bindLessons(box, g, q = "") {
  const chs = await loadKT(g);
  if (!box || !document.contains(box)) return;
  box.innerHTML = chs.length ? lessonsHTML(chs, g, q) : '<div class="empty">Chưa tải được danh sách bài. Tải lại trang giúp mình nhé.</div>';
}

// Trong ứng dụng: #/kienthuc
async function lessonsPage() {
  const g = curGrade();
  view().innerHTML = `<div class="top"><div><h1>Kiến thức từng bài KHTN ${g}</h1><div class="top-sub">Đủ các bài theo <a href="${SGK_KHTN[g]}" target="_blank" rel="noopener">SGK Kết nối tri thức</a>, tóm tắt để xem lại trước khi làm bài.</div></div><input type="text" id="ks" placeholder="Tìm bài, khái niệm…" aria-label="Tìm bài" style="max-width:260px"></div><div class="card" id="ktl">${loading()}</div>`;
  await bindLessons($("#ktl"), g);
  let tm;
  $("#ks").oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => bindLessons($("#ktl"), g, e.target.value), 150); };
}

// Trang một bài. inApp: đang đăng nhập (có nút luyện tập, mô phỏng, hỏi AI)
async function lessonView(box, g, n, inApp) {
  const all = ktLessons(await loadKT(g)), i = all.findIndex((l) => l.n === n), l = all[i];
  if (!l) { box.innerHTML = '<div class="card empty">Không tìm thấy bài này. <a href="#/khtn/' + g + '">Xem các bài KHTN ' + g + "</a></div>"; return; }
  const sims = (window.SIMS || []).filter((m) => m.subj === "khtn" && (m.les?.[g] || []).includes(n));
  const go = (h) => (inApp ? h : "#/dang-nhap");
  const list = (arr) => arr.map((x) => `<li class="md">${mdi(x)}</li>`).join("");
  const near = (x, t) => (x ? `<a class="${t === "Bài trước" ? "prev" : "next"}" href="${lessonUrl(g, x.n)}"><small>${t}</small>Bài ${x.n}. ${esc(x.t)}</a>` : "<span></span>");
  box.innerHTML = `<div class="top no-print"><a href="${inApp ? "#/kienthuc" : `#/khtn/${g}`}" class="btn white sm">Các bài KHTN ${g}</a><button class="btn white sm" id="lprint">In bài này</button></div>
  <div class="lesgrid"><div><article class="card lesson">
    <p class="small muted lch">KHTN ${g}, ${l.no ? `chương ${l.no}: ${esc(l.ch)}` : "bài mở đầu"}. <a class="no-print" href="${SGK_KHTN[g]}" target="_blank" rel="noopener">Đọc trong SGK, trang ${l.p}</a></p>
    <h1>Bài ${l.n}. ${esc(l.t)}</h1>
    <h2>Kiến thức cần nhớ</h2><ul class="lk">${list(l.k || [])}</ul>
    ${l.f?.length ? `<h2>Công thức</h2>${l.f.map(([name, f]) => `<div class="fi"><b>${mdi(name)}</b><div class="formula md">${md(f)}</div></div>`).join("")}` : ""}
    ${l.e?.length ? `<h2>Ví dụ</h2><ul class="lk">${list(l.e)}</ul>` : ""}
    ${l.w?.length ? `<h2>Chỗ hay nhầm</h2><ul class="lk lw">${list(l.w)}</ul>` : ""}
    <div class="row no-print" style="margin-top:20px">${l.q ? `<a class="btn auto" href="${go(`#/practice/${encodeURIComponent(l.ch)}/${l.n}`)}">Luyện bài này (${l.q} câu)</a>` : ""}${sims.map((m) => `<a class="btn ghost auto" href="${go("#/sims/" + m.id)}">Mô phỏng: ${esc(m.title)}</a>`).join("")}<button class="btn white auto" id="lask">Hỏi gia sư AI về bài này</button></div>
  </article>
  <nav class="lesnav no-print" aria-label="Bài trước, bài sau">${near(all[i - 1], "Bài trước")}${near(all[i + 1], "Bài sau")}</nav></div>
  <aside class="lesside no-print"><h2>Cùng chương</h2><ol>${all.filter((x) => x.ci === l.ci).map((x) => `<li><a href="${lessonUrl(g, x.n)}"${x.n === n ? ' class="on" aria-current="page"' : ""}><span>Bài ${x.n}</span>${esc(x.t)}</a></li>`).join("")}</ol></aside></div>`;
  // Phản ứng dài hơn khung (điện thoại): thu nhỏ vừa khung, nhỏ quá 70% thì để vuốt ngang
  const fit = () => box.querySelectorAll(".formula").forEach((e) => {
    e.style.fontSize = "";
    if (e.scrollWidth > e.clientWidth) e.style.fontSize = Math.max(70, Math.floor(97 * (e.clientWidth - 28) / (e.scrollWidth - 28))) + "%";
  });
  fit();
  document.fonts?.ready.then(fit); // đo lại khi phông công thức tải xong
  $("#lprint").onclick = () => print();
  $("#lask").onclick = () => {
    if (!inApp) return (location.hash = "#/dang-nhap");
    state.chatDraft = `Giảng cho em bài ${l.n} "${l.t}" (KHTN ${g}) thật dễ hiểu, có ví dụ trong đời sống.`;
    location.hash = "#/chat";
  };
}
async function lessonPage(g, n) {
  view().innerHTML = loading();
  await lessonView(view(), g, n, true);
}

// Sổ công thức KHTN: gom công thức của mọi bài theo chương, cùng dạng với FORMULAS của Toán
async function khtnFormulas(g) {
  return (await loadKT(g)).map((c) => ({ title: c.t, topic: c.t, items: c.ls.flatMap((l) => l.f || []) })).filter((c) => c.items.length);
}
