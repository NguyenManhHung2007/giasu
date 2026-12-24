// Soạn PDF Toán 10, 11, 12 từ kho câu và sổ công thức trên web: sổ công thức, chuyên đề từng chương, đề cương, đề giữa kì, cuối kì,
// đề luyện thi tốt nghiệp và đề của Bộ kèm lời giải. Kết quả: public/tl/<lớp>/*.pdf, cập nhật các dòng tự soạn (w: 1) trong index.json, giữ nguyên dòng khác.
// Cách chạy: npx wrangler pages dev public --kv DB   rồi   node scripts/thpt_pdf.mjs [http://localhost:8788] [lọc tên file]
// (dùng chính hàm md() của web nên công thức in ra giống hệt trên trang)
import { createRequire } from "module";
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from "fs";
const require = createRequire(import.meta.url), ROOT = new URL("..", import.meta.url).pathname, BASE = process.argv[2] || "http://localhost:8788", ONLY = process.argv[3];
const { chromium } = require("playwright");
const EXAMS = (await import(ROOT + "functions/_data/exams_thpt.js")).default, BANK = (await import(ROOT + "functions/_data/bank_thpt.js")).default;
const { GRADES } = await import(ROOT + "functions/_grades.js"), { mixExam, mixIds, MIXES } = await import(ROOT + "functions/_mix.js");
globalThis.window = { FORMULAS: [] }; new Function(readFileSync(ROOT + "public/js/formulas_thpt.js", "utf8"))();
const FM = window.FORMULAS;
const CSS = `
  @page { size: A4; margin: 15mm 15mm 16mm; }
  html, body { background: #fff !important; }
  body { font-size: 11.5pt; line-height: 1.5; color: #14213d; }
  .katex { font-size: 1.06em; } .katex-display { margin: 4pt 0 !important; } .katex-display + br { display: none; }
  h1 { font-size: 19pt; line-height: 1.35; margin: 0 0 2pt; } h2 { font-size: 14pt; margin: 14pt 0 5pt; padding: 0; border: 0; break-after: avoid; } h3 { font-size: 12pt; margin: 11pt 0 3pt; break-after: avoid; }
  p { margin: 0 0 4pt; } ul, ol { margin: 0; padding-left: 15pt; } li { margin: 2pt 0; } li::marker { color: #f26b3a; }
  .hd { display: flex; justify-content: space-between; gap: 14pt; border-bottom: 1.4pt solid #14213d; padding-bottom: 6pt; margin-bottom: 10pt; } .hd small { color: #5d697d; font-size: 10pt; } .hd > div:last-child { text-align: right; white-space: nowrap; }
  .ten { margin: 0 0 8pt; color: #5d697d; } .note { color: #5d697d; font-size: 10.5pt; margin: 0 0 6pt; break-after: avoid; }
  .pq { margin: 0 0 4pt; padding-top: 4pt; break-inside: avoid; } .pq.long { break-inside: auto; }
  .ch { display: grid; grid-template-columns: repeat(var(--c), 1fr); gap: 3pt 12pt; margin-top: 2.5pt; padding-left: 12pt; align-items: baseline; } .yy { padding-left: 12pt; } .yy > div { margin: 0 0 2pt; }
  .md p { margin: 0; display: inline; } .md p + p { display: block; margin-top: 2pt; } .md table + p, .md p + table { margin-top: 5pt; } .blk p { display: block; margin: 0; padding: 2pt 0 1pt; } .pq > .blk > b { display: block; break-after: avoid; }
  .fm { margin: 0 0 6pt; padding: 3pt 9pt; border-left: 2.4pt solid #f26b3a; background: #f7f8fb; break-inside: avoid; } .fm b { font-weight: 600; } .fm p { margin: 0 0 2pt; } .fm > b { display: block; }
  .fg { text-align: center; margin: 4pt 0; } .fg svg { max-width: 100%; max-height: 62mm; height: auto; }
  .pb { break-before: page; padding-top: 3pt; } table { border-collapse: collapse; width: calc(100% - 2px); overflow: visible; border-radius: 0; margin: 4pt 0 8pt; display: table; break-inside: avoid; } td, th { border: .8pt solid #c8d0dc !important; padding: 3pt 5pt; text-align: center; font-size: 10.5pt; }
  .sub { color: #5d697d; font-weight: 400; } .end { text-align: center; margin-top: 6pt; break-before: avoid; }`;

const br = await chromium.launch();
const made = {}, jobs = []; // lớp -> các dòng index.json, theo thứ tự soạn
function pdf(g, file, title, kind, fn, data) {
  if (ONLY && !file.includes(ONLY)) return;
  const row = { g, k: kind, r: "all", p: "", y: 0, t: title, f: `/tl/${g}/${file}`, n: 0, s: 0, w: 1 }; (made[g] ||= []).push(row); jobs.push({ row, fn, data });
}
async function worker() {
  const page = await br.newPage();
  await page.goto(BASE + "/#/"); await page.waitForFunction(() => window.katex && window.marked && document.fonts); await page.evaluate(() => document.fonts.load("600 16px Onest"));
  for (let j; (j = jobs.shift()); ) {
    await page.evaluate(({ fn, data, css, lib }) => {
      document.head.querySelectorAll("style.p").forEach((x) => x.remove());
      const st = document.createElement("style"); st.className = "p"; st.textContent = css; document.head.append(st);
      document.body.innerHTML = new Function("d", "md", "mdi", "esc", lib + ";return (" + fn + ")(d)")(data, md, mdi, esc);
    }, { fn: j.fn.toString(), data: j.data, css: CSS, lib: LIB });
    // phông chữ công thức tải xong mới đo bề rộng
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      // số cột phương án: nhiều nhất mà mỗi phương án vẫn nằm trên một dòng (khổ giấy trừ lề rộng 680px)
      document.body.style.width = "680px";
      document.querySelectorAll(".ch").forEach((c) => { const w = Math.max(...[...c.children].map((x) => { x.style.width = "max-content"; const v = x.getBoundingClientRect().width; x.style.width = ""; return v; })); c.style.setProperty("--c", w <= 154 ? 4 : w <= 324 ? 2 : 1); });
      document.body.style.width = "";
      // dấu câu ngay sau công thức không được rớt xuống đầu dòng dưới
      document.querySelectorAll(".katex").forEach((k) => { const n = k.nextSibling, m = !k.closest(".katex-display") && n?.nodeType === 3 && n.data.match(/^[.,;:?!)”%°]+/); if (m) { const w = document.createElement("span"); w.style.whiteSpace = "nowrap"; k.before(w); w.append(k, m[0]); n.data = n.data.slice(m[0].length); } });
    });
    const err = await page.evaluate(() => document.querySelectorAll(".katex-error").length); if (err) throw new Error(j.row.f + ": công thức lỗi " + err);
    const path = ROOT + "public" + j.row.f; mkdirSync(path.replace(/[^/]+$/, ""), { recursive: true });
    const buf = await page.pdf({ path, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
      footerTemplate: `<div style="width:100%;font:8pt sans-serif;color:#5d697d;padding:0 15mm;display:flex;justify-content:space-between"><span>Dạy Tốt Học Tốt</span><span class="pageNumber"></span></div>` });
    j.row.n = (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length; j.row.s = Math.max(0.1, +(statSync(path).size / 1048576).toFixed(1));
  }
}
// Hàm dùng chung trong trang: vẽ câu hỏi, bảng đáp án, lời giải
const LIB = `
  const pt = (x) => String(x).replace(".", ","), TY = { trac_nghiem: 0, dung_sai: 1, tra_loi_ngan: 2 };
  const fig = (q) => q.figure?.svg ? '<div class="fg">' + q.figure.svg + "</div>" : "";
  const Q = (q, n, extra) => '<div class="pq"><div class="md"><b>Câu ' + n + ".</b>" + (extra || "") + " " + md(q.stem || q.question || "") + "</div>" + fig(q)
    + (q.type === "trac_nghiem" ? '<div class="ch">' + q.choices.map((c, i) => "<div><b>" + "ABCD"[i] + ".</b> " + mdi(c) + "</div>").join("") + "</div>" : "")
    + (q.type === "dung_sai" ? '<div class="yy">' + q.choices.map((c, i) => "<div><b>" + "abcd"[i] + ")</b> " + mdi(c) + "</div>").join("") + "</div>" : "") + "</div>";
  const AN = (q) => q.type === "dung_sai" ? [...q.answer].map((c, i) => "abcd"[i] + ") " + (c === "D" ? "Đúng" : "Sai")).join(", ") : q.answer;
  const S = (q, n) => '<div class="pq long"><div class="blk"><b>Câu ' + n + ". " + (q.type === "tra_loi_ngan" ? "Đáp số: " : q.type === "trac_nghiem" ? "Chọn " : "") + AN(q) + "</b>" + md(q.solution || "") + "</div></div>";
  const tab = (qs, nums) => { const ds = qs[0].type === "dung_sai", M = qs[0].type === "trac_nghiem" ? 12 : ds ? 8 : 10, N = Math.ceil(qs.length / Math.ceil(qs.length / M)); let h = "";
    for (let i = 0; i < qs.length; i += N) { const a = qs.slice(i, i + N), m = nums.slice(i, i + N);
      h += "<table><tr><th>Câu</th>" + m.map((x) => "<th>" + x + "</th>").join("") + "</tr>" + (ds ? [0, 1, 2, 3].map((k) => "<tr><td>" + "abcd"[k] + ")</td>" + a.map((q) => "<td>" + (q.answer[k] === "D" ? "Đúng" : "Sai") + "</td>").join("") + "</tr>").join("") : "<tr><td>Đáp án</td>" + a.map((q) => "<td><b>" + q.answer + "</b></td>").join("") + "</tr>") + "</table>"; }
    return h; };
  const HD = (t, sub, r1, r2) => '<div class="hd"><div><small>Dạy Tốt Học Tốt</small><h1>' + esc(t) + "</h1><div>" + esc(sub) + "</div></div><div><div>" + r1 + "</div><div>" + (r2 || "") + "</div></div></div>";
  const F = (it) => it.map(([n, x]) => '<div class="fm blk"><b>' + mdi(n) + "</b>" + md(x) + "</div>").join("");
`;
const examHTML = (d) => {
  const e = d.e;
  return HD(d.t, d.sub, `Thời gian: <b>${e.duration} phút</b>`, `Tổng: <b>${pt(e.totalPoints)} điểm</b>`) + `<p class="ten">Họ và tên: ……………………………………………………… Lớp: …………………</p>`
    + e.sections.map((s) => `<h2>${esc(s.title)}</h2><p class="note">${esc(s.note || "")}</p>` + s.questions.map((q) => Q(q, q.num)).join("")).join("") + `<p class="end">Hết</p>`
    + `<div class="pb"><h1>Đáp án</h1>` + e.sections.map((s) => `<h3>${esc(s.title)}</h3>` + tab(s.questions, s.questions.map((q) => q.num))).join("") + `</div><h1 style="margin-top:14pt">Lời giải chi tiết</h1>`
    + e.sections.map((s) => `<h2>${esc(s.title)}</h2>` + s.questions.map((q) => S(q, q.num)).join("")).join("");
};
const ctHTML = (d) => HD(d.t, "Công thức, cách nhớ và lỗi hay mắc theo từng chương", `${d.chs.length} chương`) + d.chs.map((c, i) => `<h2${i ? ' style="margin-top:20pt"' : ""}>${esc(c.title)}</h2>${F(c.items)}`).join("");
// Chuyên đề một chương hoặc đề cương nhiều chương: kiến thức, bài tập ba dạng, đáp án, lời giải
const cdHTML = (d) => {
  let k = 0; const num = new Map(); d.chs.forEach((c) => c.qs.forEach((q) => num.set(q.id, ++k)));
  const P = [["trac_nghiem", "Trắc nghiệm nhiều phương án lựa chọn"], ["dung_sai", "Trắc nghiệm đúng sai"], ["tra_loi_ngan", "Trả lời ngắn"]], one = d.chs.length === 1;
  const all = d.chs.flatMap((c) => c.qs);
  return HD(d.t, d.sub, `<b>${k} câu</b>`, "có đáp án, lời giải") + d.chs.map((c, i) => (one ? "" : `<h1 style="margin-top:${i ? 20 : 6}pt;font-size:16pt">${esc(c.title)}</h1>`) + `<h2>Kiến thức cần nhớ</h2>${F(c.items)}<h2>${one ? "Bài tập" : "Bài tập ôn"}</h2>`
    + P.map(([ty, n]) => { const qs = c.qs.filter((q) => q.type === ty); return qs.length ? `<h3>${n}</h3>` + qs.map((q) => Q(q, num.get(q.id))).join("") : ""; }).join("")).join("")
    + `<div class="pb"><h1>Đáp án</h1>` + P.map(([ty, n]) => { const qs = all.filter((q) => q.type === ty); return qs.length ? `<h3>${n}</h3>` + tab(qs, qs.map((q) => num.get(q.id))) : ""; }).join("") + `</div><h1 style="margin-top:14pt">Lời giải chi tiết</h1>` + all.map((q) => S(q, num.get(q.id))).join("");
};

// Lấy câu cho chuyên đề: dễ trước, mỗi khuôn tối đa m câu
function take(g, topic, ty, n, m = 1, skip = new Set()) {
  const c = {}, out = [], stem = new Set();
  for (const q of BANK.filter((q) => q.grade === g && q.topic === topic && q.type === ty && !skip.has(q.id))) { if (out.length >= n) break; if (stem.has(q.question) && ty !== "trac_nghiem") continue; const t = q.tpl || q.id; if ((c[t] = (c[t] || 0) + 1) <= m) { out.push(q); stem.add(q.question); } }
  return out.sort((a, b) => a.difficulty - b.difficulty);
}
// Ghép n đề một loại sao cho ít trùng câu với nhau nhất
function sets(kind, n) {
  const used = new Set(), out = [];
  for (let i = 0; i < n; i++) {
    let best = null;
    for (let s = 0; s < 400; s++) { const id = `mix-${kind}-2p${i}${s.toString(36).padStart(4, "0")}`, ids = mixIds(id).flat(), d = ids.filter((x) => used.has(x)).length; if (!best || d < best.d) best = { id, ids, d }; if (!d) break; }
    if (best.d > 4) break; // kho chưa đủ câu cho thêm một đề khác hẳn
    best.ids.forEach((x) => used.add(x)); out.push(mixExam(best.id));
  }
  return out;
}
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Đề của các sở đã gõ lại (data/thpt/deso.py): loại, vùng, tỉnh, năm học bắt đầu, tên trong thư viện
const SO = {
  "so-2026-ha-noi": ["ks", "hn", "Hà Nội", 2025, "Đề khảo sát chất lượng Toán 12 năm 2025 – 2026 sở GD&ĐT Hà Nội"],
  "so-2025-ha-noi": ["ks", "hn", "Hà Nội", 2024, "Đề khảo sát chất lượng Toán 12 năm 2024 – 2025 sở GD&ĐT Hà Nội"],
  "so-2026-quang-ninh": ["ks", "tinh", "Quảng Ninh", 2025, "Đề khảo sát trực tuyến Toán 12 năm 2025 – 2026 sở GD&ĐT Quảng Ninh"],
  "so-2026-tuyen-quang": ["tnt", "tinh", "Tuyên Quang", 2025, "Đề thi thử tốt nghiệp THPT môn Toán lần 1 năm 2026 sở GD&ĐT Tuyên Quang"],
  "so-2026-vinh-long": ["tnt", "tinh", "Vĩnh Long", 2025, "Đề thi thử tốt nghiệp THPT môn Toán năm 2026 sở GD&ĐT Vĩnh Long"],
  "so-2026-nghe-an": ["tnt", "tinh", "Nghệ An", 2025, "Đề thi thử tốt nghiệp THPT môn Toán lần 1 năm 2026 liên trường THPT Nghệ An"],
};
const TERM = { gk1: ["c", "giữa học kì 1"], ck1: ["a", "cuối học kì 1"], gk2: ["d", "giữa học kì 2"], ck2: ["b", "cuối học kì 2"] };
for (const g of [10, 11, 12]) {
  const F = FM.filter((c) => c.grade === g), T = GRADES[g].topics, byT = (t) => F.filter((c) => c.topic === t);
  pdf(g, `cong-thuc-toan-${g}.pdf`, `Sổ tay công thức Toán ${g}`, "tlk", ctHTML, { t: `Sổ tay công thức Toán ${g}`, chs: F });
  if (g === 12) {
    for (const e of EXAMS.filter((e) => e.id.startsWith("bo-"))) pdf(g, `${e.id}-loi-giai.pdf`, `${e.title}, có lời giải chi tiết`, "tn", examHTML, { e, t: e.title, sub: "Môn Toán, có đáp án và lời giải chi tiết" });
    for (const e of EXAMS.filter((e) => SO[e.id])) { const [k, r, p, y, t] = SO[e.id]; pdf(g, `${e.id}-loi-giai.pdf`, `${t}, có lời giải chi tiết`, k, examHTML, { e, t: e.title, sub: "Môn Toán, có đáp án và lời giải chi tiết" }); Object.assign(made[g].at(-1), { r, p, y }); }
    const L = [...EXAMS.filter((e) => !e.id.startsWith("bo-") && !SO[e.id]), ...sets("tn", 6)];
    L.forEach((e, i) => pdf(g, `luyen-thi-tot-nghiep-de-${i + 1}.pdf`, `Đề luyện thi tốt nghiệp THPT số ${i + 1}, có lời giải chi tiết`, "tnt", examHTML, { e, t: `Đề luyện thi tốt nghiệp THPT số ${i + 1}`, sub: "Môn Toán, theo cấu trúc đề thi từ năm 2025" }));
  }
  for (const [k, [c, n]] of Object.entries(TERM)) {
    const kind = g + c, chs = Object.values(MIXES[kind].ch)[0].map((w, i) => w && T[i]).filter(Boolean);
    sets(kind, 3).forEach((e, i) => pdf(g, `${k}-toan-${g}-de-${i + 1}.pdf`, `Đề ôn ${n} Toán ${g} số ${i + 1}, có lời giải chi tiết`, k, examHTML, { e, t: `Đề ôn ${n}, đề số ${i + 1}`, sub: `Toán ${g}, sách Kết nối tri thức` }));
    if (k[0] === "c") pdf(g, `de-cuong-${k}-toan-${g}.pdf`, `Đề cương ôn tập ${n} Toán ${g}, có lời giải`, "dc", cdHTML, { t: `Đề cương ôn tập ${n}`, sub: `Toán ${g}, sách Kết nối tri thức`, chs: chs.map((t) => ({ title: t, items: byT(t).flatMap((x) => x.items), qs: [["trac_nghiem", 6], ["dung_sai", 2], ["tra_loi_ngan", 3]].flatMap(([ty, m]) => take(g, t, ty, m)) })) });
  }
  T.forEach((t, i) => { const items = byT(t).flatMap((x) => x.items); if (!items.length) return;
    const qs = [["trac_nghiem", 24, 3], ["dung_sai", 8, 2], ["tra_loi_ngan", 14, 2]].flatMap(([ty, n, m]) => take(g, t, ty, n, m)); if (qs.length < 10) return console.log("ít câu, bỏ:", g, t, qs.length);
    pdf(g, `chuyen-de-${i + 1}-${slug(t).slice(0, 48).replace(/-[^-]*$/, (x) => (slug(t).length > 48 ? "" : x))}.pdf`, `Chuyên đề Toán ${g}: ${t}`, "tl", cdHTML, { t, sub: `Chuyên đề Toán ${g}, sách Kết nối tri thức`, chs: [{ title: t, items, qs }] }); });
}
const total = jobs.length; await Promise.all([1, 2, 3, 4].map(worker)); await br.close();
if (ONLY) console.log(Object.values(made).flat());
else for (const g of [10, 11, 12]) {
  const f = `${ROOT}public/tl/${g}/index.json`, old = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).filter((x) => !x.w) : [];
  writeFileSync(f, "[\n" + [...made[g], ...old].map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
  console.log(`Lớp ${g}: ${made[g].length} file, ${made[g].reduce((a, x) => a + x.n, 0)} trang, ${made[g].reduce((a, x) => a + x.s, 0).toFixed(1)} MB`);
}
console.log(total, "file PDF");
