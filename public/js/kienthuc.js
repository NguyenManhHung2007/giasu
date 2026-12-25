/* Kiến thức từng bài theo SGK Kết nối tri thức (Toán 6–12, KHTN 6–9): mục lục theo chương, trang từng bài,
   khung Kiến thức mở ngay trong lúc làm bài, sổ công thức KHTN gom từ các bài.
   Dữ liệu ở /kt/toan/<lớp>.json và /kt/khtn/<lớp>.json, dựng từ data/toan, data/khtn bằng scripts/build_toan.py, build_khtn.py.
   Một bài: n số bài, t tên, k ý cần nhớ, f công thức, e ví dụ, d các dạng bài {t tên, b bước làm, v [đề, lời giải]},
   w chỗ hay nhầm, m mẹo, g hình [svg, chú thích], s id mô phỏng (Toán), q số câu có sẵn và p trang SGK (KHTN). */
"use strict";

const KT = {};
async function loadKT(g, s = curSubj()) {
  const k = s + "/" + g;
  if (!KT[k]) try { const r = await fetch(`/kt/${k}.json`); if (!r.ok) throw 0; KT[k] = await r.json(); } catch { return []; }
  return KT[k];
}
// ch: tên chương, tp: tên chủ đề luyện tập của bài (Toán: vài chương có tên ngắn hơn trong kho câu hỏi)
const ktLessons = (chs) => chs.flatMap((c, i) => c.ls.map((l) => ({ ...l, ch: c.t, tp: l.tp || c.tp || c.t, ci: i, no: c.no })));
const lessonUrl = (g, n, s = curSubj()) => `#/${SUBJ[s].path}/${g}/${n}`;
const lessonsWord = "kiến thức cần nhớ, công thức, các dạng bài kèm lời giải mẫu và chỗ hay nhầm";

// Bản đọc trực tuyến chính thức của NXB Giáo dục Việt Nam. Toán có hai tập: [tập một, tập hai, bài cuối của tập một]
const SGK_DOC = "https://taphuan.nxbgd.vn/tap-huan/doc-sach/";
const SGK = {
  khtn: {
    6: ["sgk-khoa-hoc-tu-nhien-6.4699875855"], 7: ["sgk-khoa-hoc-tu-nhien-7.4700027658"],
    8: ["sgk-khoa-hoc-tu-nhien-8.4700112690"], 9: ["sgk-khoa-hoc-tu-nhien-9.4700446949"],
  },
  toan: {
    6: ["sgk-toan-6-tap-mot.4699854777", "sgk-toan-6-tap-hai.4699864675", 22], 7: ["sgk-toan-7-tap-mot.4714106181", "sgk-toan-7-tap-hai.4700015846", 19],
    8: ["sgk-toan-8-tap-mot.4700097446", "sgk-toan-8-tap-hai.4700102182", 20], 9: ["sgk-toan-9-tap-mot.4714692201", "sgk-toan-9-tap-hai.4714699696", 17],
    10: ["sgk-toan-10-tap-mot.4714886467", "sgk-toan-10-tap-hai.4714894857", 14], 11: ["sgk-toan-11-tap-mot.4701050771", "sgk-toan-11-tap-hai.4701058816", 17],
    12: ["sgk-toan-12-tap-mot.4701677790", "sgk-toan-12-tap-hai.4701686488", 10],
  },
};
const sgkA = (path, text) => `<a href="${SGK_DOC}${path}" target="_blank" rel="noopener">${text}</a>`;
const sgkLinks = (g, s) => { const [a, b] = SGK[s][g]; return b ? `SGK Kết nối tri thức (${sgkA(a, "tập một")}, ${sgkA(b, "tập hai")})` : sgkA(a, "SGK Kết nối tri thức"); };
const sgkOf = (g, s, l) => { const [a, b, last] = SGK[s][g]; return b ? sgkA(l.n <= last ? a : b, `Đọc trong SGK tập ${l.n <= last ? "một" : "hai"}`) : sgkA(a, `Đọc trong SGK, trang ${l.p}`); };

// ---------- Mục lục ----------
// Mỗi chương gập mở được, trong đó là các bài. q: lọc theo tên bài và nội dung; open: tên chủ đề mở sẵn.
// Tên riêng viết kiểu cũ: gõ "vi-ét", "pi-ta-go", "ta-lét" vẫn tìm ra
const KT_SYN = { pitago: "pythag", pytago: "pythag", talet: "thales", oclit: "euclid", loga: "logarit" };
function lessonsHTML(chs, g, s, { q = "", open = "", inApp = true } = {}) {
  const words = fold(q).replace(/\bvi-et\b/g, "viete").replace(/([a-z])-(?=[a-z])/g, "$1").split(/\s+/).filter(Boolean).map((w) => KT_SYN[w] || w);
  const hit = (l) => { const t = l._q || (l._q = fold([l.t, "bai " + l.n, ...(l.k || []), ...(l.f || []).flat(), ...(l.d || []).map((d) => d.t)].join(" "))); return words.every((w) => t.includes(w)); };
  const html = chs.map((c) => {
    const ls = words.length ? c.ls.filter(hit) : c.ls;
    if (!ls.length) return "";
    const topics = [...new Set(c.ls.map((l) => l.tp || c.tp || c.t))];
    return `<details class="ktc"${words.length || topics.includes(open) ? " open" : ""}><summary><span class="no">${c.no || ""}</span><b>${esc(c.t)}</b><small>${ls.length} bài</small></summary>
      <ol>${ls.map((l) => `<li><a href="${lessonUrl(g, l.n, s)}"><span>Bài ${l.n}</span>${esc(l.t)}</a></li>`).join("")}</ol>
      ${words.length ? "" : `<p class="ktp">${topics.map((t) => `<a class="btn sm ghost" href="${inApp ? "#/practice/" + encodeURIComponent(t) : "#/dang-nhap"}" data-g="${g}">${topics.length > 1 ? "Luyện tập: " + esc(t) : "Luyện tập chương này"}</a>`).join("")}</p>`}</details>`;
  }).join("");
  return html || '<div class="empty">Không có bài nào khớp. Thử từ khác xem sao.</div>';
}
// Giáo viên bấm luyện tập ở khối nào thì chuyển sang khối đó
const bindG = (box) => box.querySelectorAll("[data-g]").forEach((a) => a.addEventListener("click", () => { if (state.me?.role === "teacher") setGrade(a.dataset.g); }));
async function bindLessons(box, g, s, opts) {
  const chs = await loadKT(g, s);
  if (!box || !document.contains(box)) return;
  box.innerHTML = chs.length ? lessonsHTML(chs, g, s, opts) : '<div class="empty">Chưa tải được danh sách bài. Tải lại trang giúp mình nhé.</div>';
  bindG(box);
}

// Trong ứng dụng: #/kienthuc, #/kienthuc/<chủ đề> mở sẵn chương có chủ đề đó
async function lessonsPage(topicArg) {
  const g = curGrade(), s = curSubj(), open = topicArg ? decodeURIComponent(topicArg) : "";
  view().innerHTML = `<div class="top"><div><h1>Kiến thức từng bài ${monLop(g, s)}</h1><div class="top-sub">Đủ các bài theo ${sgkLinks(g, s)}, mỗi bài có ${lessonsWord}.</div></div><input type="text" id="ks" placeholder="Tìm bài, công thức, dạng bài…" aria-label="Tìm bài" class="topfind"></div><div class="card" id="ktl">${loading()}</div>`;
  await bindLessons($("#ktl"), g, s, { open });
  let tm;
  $("#ks").oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => bindLessons($("#ktl"), g, s, { q: e.target.value, open }), 150); };
}

// ---------- Nội dung một bài (dùng cho trang bài học và khung Kiến thức khi làm bài) ----------
function lessonBody(l) {
  const list = (arr) => arr.map((x) => `<li class="md">${mdi(x)}</li>`).join("");
  const dang = (d, i) => `<section class="dang"><h3>${l.d.length > 1 ? `Dạng ${i + 1}. ` : ""}${mdi(d.t)}</h3>
    ${d.b.length ? (d.b.length > 1 ? `<ol class="lk">${list(d.b)}</ol>` : `<div class="md">${md(d.b[0])}</div>`) : ""}
    ${d.v.map(([de, giai], k) => `<div class="vd"><div class="md">${md(`**Ví dụ${d.v.length > 1 ? " " + (k + 1) : ""}.** ${de}`)}</div><details><summary>Xem lời giải</summary><div class="md">${md(giai)}</div></details></div>`).join("")}</section>`;
  const parts = [
    ["Kiến thức", "Kiến thức cần nhớ", l.k, () => `<ul class="lk">${list(l.k)}</ul>${l.g?.length ? `<div class="lfigs">${l.g.map(([svg, cap]) => `<figure>${svg}${cap ? `<figcaption class="md">${mdi(cap)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}`],
    ["Công thức", "Công thức", l.f, () => l.f.map(([name, f]) => `<div class="fi"><b>${mdi(name)}</b><div class="formula md">${md(f.replace(/; \$\\ /g, ";\u2002$"))}</div></div>`).join("")],
    ["Ví dụ", "Ví dụ", l.e, () => `<ul class="lk">${list(l.e)}</ul>`],
    ["Dạng bài", "Các dạng bài và cách làm", l.d, () => l.d.map(dang).join("")],
    ["Hay nhầm", "Chỗ hay nhầm", l.w, () => `<ul class="lk lw">${list(l.w)}</ul>`],
    ["Mẹo", "Mẹo làm bài", l.m, () => `<ul class="lk lm">${list(l.m)}</ul>`],
  ].filter((p) => p[2]?.length);
  return `<div class="ltoc no-print" role="group" aria-label="Tới phần">${parts.map(([short], i) => `<button type="button" data-to="${i}">${short}</button>`).join("")}</div>
    ${parts.map(([, title, , html], i) => `<h2 data-sec="${i}">${title}</h2>${html()}`).join("")}`;
}
function bindLessonBody(box) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.querySelectorAll("[data-to]").forEach((b) => (b.onclick = () => box.querySelector(`[data-sec="${b.dataset.to}"]`).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" })));
  // Công thức dài hơn khung (điện thoại): thu nhỏ vừa khung, nhỏ quá 70% thì để vuốt ngang
  const shrink = (e, have, need) => { if (need > have) e.style.fontSize = Math.max(70, Math.floor(97 * have / need)) + "%"; };
  const fit = () => {
    box.querySelectorAll(".formula").forEach((e) => {
      const p = e.firstElementChild || e;
      e.style.fontSize = ""; e.classList.add("nw"); // nhiều công thức ngăn bằng dấu chấm phẩy: xuống dòng giữa các công thức trước đã
      if (p.scrollWidth > p.clientWidth) e.classList.remove("nw");
      shrink(e, p.clientWidth, p.scrollWidth);
    });
    // Phân số dài trong dòng chữ cũng không được tràn khung
    box.querySelectorAll("p .katex, li .katex").forEach((e) => {
      const w = e.closest("p, li").clientWidth; e.style.fontSize = "";
      if (w && e.offsetWidth >= w - 4) { const m = Math.max(...[...e.querySelectorAll(".base")].map((b) => b.offsetWidth)); if (m > w) e.style.fontSize = (1.06 * Math.max(0.7, 0.97 * w / m)).toFixed(2) + "em"; }
    });
  };
  fit();
  box.querySelectorAll("details").forEach((d) => d.addEventListener("toggle", fit)); // lời giải đang gập thì chưa đo được
  document.fonts?.ready.then(fit); // đo lại khi phông công thức tải xong
}
// In trang bài học: mở hết lời giải ví dụ để có trên giấy, in xong gập lại như cũ
addEventListener("beforeprint", () => document.querySelectorAll(".lesson details:not([open])").forEach((d) => { d.open = true; d.dataset.pr = 1; }));
addEventListener("afterprint", () => document.querySelectorAll(".lesson details[data-pr]").forEach((d) => { d.open = false; delete d.dataset.pr; }));

// Mô phỏng của một bài: KHTN ghi số bài ở mô phỏng (les), Toán ghi id mô phỏng ở bài (s)
const simsOfLesson = (g, s, l) => (window.SIMS || []).filter((m) => subjOf(m) === s && (s === "khtn" ? (m.les?.[g] || []).includes(l.n) : (l.s || []).includes(m.id)));

// Trang một bài. inApp: đang đăng nhập (có nút luyện tập, mô phỏng, hỏi AI)
async function lessonView(box, g, n, inApp, s) {
  const all = ktLessons(await loadKT(g, s)), i = all.findIndex((l) => l.n === n), l = all[i], mon = monLop(g, s);
  if (!document.contains(box)) return;
  if (!l) { box.innerHTML = `<div class="card empty">Không tìm thấy bài này. <a href="#/${SUBJ[s].path}/${g}">Xem các bài ${mon}</a></div>`; return; }
  const go = (h) => (inApp ? h : "#/dang-nhap"), tp = `#/practice/${encodeURIComponent(l.tp)}`;
  const near = (x, t) => (x ? `<a class="${t === "Bài trước" ? "prev" : "next"}" href="${lessonUrl(g, x.n, s)}"><small>${t}</small>Bài ${x.n}. ${esc(x.t)}</a>` : "<span></span>");
  // KHTN: câu có sẵn gắn với từng bài. Toán: kho câu xếp theo chương, còn luyện riêng một bài thì AI soạn câu.
  const drill = s === "khtn" ? (l.q ? `<a class="btn auto" href="${go(`${tp}/${l.n}`)}" data-g="${g}">Luyện bài này (${l.q} câu)</a>` : "")
    : `<a class="btn auto" href="${go(`${tp}/${l.n}`)}" data-g="${g}">Luyện bài này</a>${+g >= 9 ? `<a class="btn ghost auto" href="${go(tp)}" data-g="${g}">Luyện cả chương</a>` : ""}`;
  box.innerHTML = `<div class="top no-print"><a href="${inApp && curGrade() === g ? "#/kienthuc" : `#/${SUBJ[s].path}/${g}`}" class="btn white sm">Các bài ${mon}</a><button class="btn white sm" id="lprint">In bài này</button></div>
  <div class="lesgrid"><div><article class="card lesson">
    <p class="small muted lch">${mon}, ${l.no ? `chương ${l.no}: ${esc(l.ch)}` : "bài mở đầu"}. <span class="no-print">${sgkOf(g, s, l)}</span></p>
    <h1>Bài ${l.n}. ${esc(l.t)}</h1>
    ${lessonBody(l)}
    <div class="row no-print lact">${drill}${simsOfLesson(g, s, l).map((m) => `<a class="btn ghost auto" href="${go("#/sims/" + m.id)}">Mô phỏng: ${esc(m.title)}</a>`).join("")}<button class="btn white auto" id="lask">Hỏi gia sư AI về bài này</button></div>
  </article>
  <nav class="lesnav no-print" aria-label="Bài trước, bài sau">${near(all[i - 1], "Bài trước")}${near(all[i + 1], "Bài sau")}</nav></div>
  <aside class="lesside no-print"><h2>Cùng chương</h2><ol>${all.filter((x) => x.ci === l.ci).map((x) => `<li><a href="${lessonUrl(g, x.n, s)}"${x.n === n ? ' class="on" aria-current="page"' : ""}><span>Bài ${x.n}</span>${esc(x.t)}</a></li>`).join("")}</ol></aside></div>`;
  bindLessonBody(box);
  bindG(box);
  $("#lprint").onclick = () => print();
  $("#lask").onclick = () => {
    if (!inApp) return (location.hash = "#/dang-nhap");
    state.chatDraft = `Giảng cho em bài ${l.n} "${l.t}" (${mon}) thật dễ hiểu, có ví dụ ${s === "khtn" ? "trong đời sống" : "từ dễ đến khó"}.`;
    location.hash = "#/chat";
  };
}
async function lessonPage(g, n, s) {
  view().innerHTML = loading();
  await lessonView(view(), g, n, true, s);
}

// ---------- Khung Kiến thức khi đang làm bài ----------
// Câu hỏi không ghi thuộc bài nào thì chọn bài có lời văn giống nhất (BM25 trên từ và cặp từ bỏ dấu).
// Đo trên 575 câu KHTN có ghi bài: đúng 92% khi biết chương, 90% khi chỉ biết khối. Chọn nhầm thì học sinh đổi bài ở ô đầu khung.
const ktWords = (s) => {
  const w = fold(String(s).replace(/\\(text|mathrm|d?frac|left|right|cdot|ce|quad|begin|end|circ)\b/g, " ")).match(/[a-z]+/g) || [];
  return w.flatMap((x, i) => (x.length < 2 ? [] : i && w[i - 1].length > 1 ? [x, w[i - 1] + " " + x] : [x]));
};
function ktRank(ls, text) {
  const docs = ls.map((l) => {
    if (!l._w) {
      const c = new Map(), add = (x, k = 1) => ktWords(x).forEach((t) => c.set(t, (c.get(t) || 0) + k));
      add(l.t, 3);
      (l.d || []).forEach((d) => { add(d.t, 2); d.b.forEach((x) => add(x)); d.v.flat().forEach((x) => add(x)); });
      (l.f || []).forEach(([name, f]) => { add(name, 2); add(f); });
      ["k", "e", "w", "m"].forEach((k) => (l[k] || []).forEach((x) => add(x)));
      l._w = c; l._n = [...c.values()].reduce((a, b) => a + b, 0);
    }
    return l;
  });
  const avg = docs.reduce((a, l) => a + l._n, 0) / docs.length, N = docs.length, q = [...new Set(ktWords(text))];
  const idf = new Map(q.map((t) => { const n = docs.filter((l) => l._w.has(t)).length; return [t, Math.log(1 + (N - n + 0.5) / (n + 0.5))]; }));
  const score = (l) => q.reduce((sum, t) => { const f = l._w.get(t); return f ? sum + idf.get(t) * f * 2.2 / (f + 1.2 * (0.6 + 0.4 * l._n / avg)) : sum; }, 0);
  return docs.map((l) => [score(l), l]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
// Bài hợp nhất với câu q trong khối g
function ktFor(all, q) {
  const one = q.bai && all.find((l) => l.n === q.bai && (!q.topic || l.tp === q.topic));
  if (one) return one;
  const same = all.filter((l) => l.tp === q.topic);
  return ktRank(same.length ? same : all, [q.question, ...(q.choices || [])].join(" "))[0];
}

let ktClose = null; // hàm đóng khung đang mở
function closeKT() { ktClose && ktClose(); }
// Mở khung bên phải (điện thoại: từ dưới lên) với bài hợp với câu hỏi q. Mở ngay trong trang nên không bị tính là rời trang.
async function openKT(q, btn) {
  const s = subjOf(q), g = +q.grade || curGrade();
  closeKT();
  const d = document.createElement("div");
  d.className = "ktpop no-print";
  d.innerHTML = `<aside role="dialog" aria-label="Kiến thức ${monLop(g, s)}"><header><b>Kiến thức</b><button class="btn white sm" type="button" id="ktx">Đóng</button></header><div class="ktb">${loading()}</div></aside>`;
  document.body.appendChild(d);
  const onKey = (e) => { if (e.key === "Escape") closeKT(); };
  addEventListener("keydown", onKey);
  ktClose = () => { ktClose = null; removeEventListener("keydown", onKey); d.remove(); if (btn && document.contains(btn)) btn.focus({ preventScroll: true }); };
  d.querySelector("#ktx").onclick = closeKT;
  d.onclick = (e) => { if (e.target === d) closeKT(); }; // điện thoại: bấm ra vùng tối phía trên để đóng
  d.querySelector("#ktx").focus({ preventScroll: true });
  const chs = await loadKT(g, s), all = ktLessons(chs), body = d.querySelector(".ktb");
  if (!d.isConnected) return;
  if (!all.length) { body.innerHTML = '<div class="empty">Chưa tải được kiến thức. Thử lại sau ít phút nhé.</div>'; return; }
  let cur = ktFor(all, q);
  d.querySelector("header").insertAdjacentHTML("afterend", `<div class="ktpick"><select id="kts" aria-label="Chọn bài">${chs.map((c, i) => `<optgroup label="${c.no ? `Chương ${c.no}. ` : ""}${esc(c.t)}">${all.filter((l) => l.ci === i).map((l) => `<option value="${l.n}">Bài ${l.n}. ${esc(l.t)}</option>`).join("")}</optgroup>`).join("")}</select><p class="small muted">${q.bai === cur.n ? "Câu này thuộc bài trên." : "Đây là bài gần với câu này nhất. Cần xem bài khác thì chọn ở ô trên."}</p></div>`);
  const sel = d.querySelector("#kts");
  const draw = () => { body.innerHTML = `<div class="lesson">${lessonBody(cur)}</div>`; bindLessonBody(body); body.scrollTop = 0; };
  sel.value = cur.n;
  sel.onchange = () => { cur = all.find((l) => l.n === +sel.value); d.querySelector(".ktpick p").hidden = true; draw(); };
  draw();
}
// Nút mở khung, đặt dưới mỗi câu: ktBtn(khoá) trong HTML, bindKT(các câu, tra theo khoá) sau khi vẽ
const ktBtn = (i = 0) => `<button type="button" class="btn sm white auto ktq" data-kt="${i}">Kiến thức</button>`;
const bindKT = (qs) => document.querySelectorAll(".ktq").forEach((b) => (b.onclick = () => openKT(qs[b.dataset.kt], b)));

// Sổ công thức KHTN: gom công thức của mọi bài theo chương, cùng dạng với FORMULAS của Toán
async function khtnFormulas(g) {
  return (await loadKT(g, "khtn")).map((c) => ({ title: c.t, topic: c.t, items: c.ls.flatMap((l) => l.f || []) })).filter((c) => c.items.length);
}
