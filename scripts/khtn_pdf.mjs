// Xuất PDF môn KHTN từ dữ liệu trên web: các đề kèm đáp án, tóm tắt kiến thức và bài tập từng bài mỗi khối.
// Kết quả: public/tl/khtn/<lớp>/*.pdf, đồng thời cập nhật các dòng "tự soạn" (nguồn w: 1) trong index.json, giữ nguyên dòng khác.
// Cách chạy: npx wrangler pages dev public --kv DB   rồi   node scripts/khtn_pdf.mjs [http://localhost:8788]
// (dùng chính hàm md() của web nên công thức in ra giống hệt trên trang)
import { createRequire } from "module";
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from "fs";
const require = createRequire(import.meta.url), ROOT = new URL("..", import.meta.url).pathname, BASE = process.argv[2] || "http://localhost:8788";
const { chromium } = require("playwright");
const EXAMS = (await import(ROOT + "functions/_data/exams_khtn.js")).default, BANK = (await import(ROOT + "functions/_data/bank_khtn.js")).default;
const KIND = { gk1: "Đề giữa học kì 1", ck1: "Đề cuối học kì 1", gk2: "Đề giữa học kì 2", ck2: "Đề cuối học kì 2", hsg: "Đề học sinh giỏi" };
const CSS = `
  @page { size: A4; margin: 15mm 15mm 16mm; }
  html, body { background: #fff !important; }
  body { font-size: 11.5pt; line-height: 1.5; color: #14213d; }
  .katex { font-size: 1.06em; }
  h1 { font-size: 19pt; line-height: 1.35; margin: 0 0 2pt; } h2 { font-size: 14pt; margin: 14pt 0 5pt; padding: 0; border: 0; } h3 { font-size: 12pt; margin: 11pt 0 3pt; break-after: avoid; }
  h2 { break-after: avoid; } p { margin: 0 0 4pt; } ul { margin: 0; padding-left: 15pt; } li { margin: 2pt 0; } li::marker { color: #f26b3a; }
  .hd { display: flex; justify-content: space-between; border-bottom: 1.4pt solid #14213d; padding-bottom: 6pt; margin-bottom: 10pt; } .hd small { color: #5d697d; font-size: 10pt; } .hd div:last-child { text-align: right; white-space: nowrap; }
  .ten { margin: 0 0 8pt; color: #5d697d; }
  .pq { margin: 0 0 8pt; break-inside: avoid; } .pq.long { break-inside: auto; } .pq.long > div:first-of-type { break-before: avoid; }
  .ch { display: grid; grid-template-columns: repeat(var(--c), 1fr); gap: 1pt 12pt; padding-left: 12pt; }
  .md p { margin: 0; display: inline; } .blk p { display: block; margin: 0 0 3pt; }
  .fm { margin: 3pt 0 5pt; padding: 3pt 9pt; border-left: 2.4pt solid #f26b3a; background: #f7f8fb; } .fm b { font-weight: 600; }
  .warn { padding: 4pt 9pt 4pt 22pt; background: #fdf3e0; }
  .les + .les { border-top: .6pt solid #c8d0dc; margin-top: 8pt; }
  .pb { break-before: page; padding-top: 3pt; } table { border-collapse: collapse; width: calc(100% - 2px); overflow: visible; border-radius: 0; margin: 4pt 0 8pt; } td, th { border: .8pt solid #c8d0dc; padding: 3pt 5pt; text-align: center; font-size: 10.5pt; }
  .key { columns: 2; column-gap: 20pt; } .key > div { break-inside: avoid; margin: 0 0 5pt; font-size: 10.5pt; }
  .sub { color: #5d697d; font-weight: 400; }`;

const br = await chromium.launch(), page = await br.newPage();
await page.goto(BASE + "/#/"); await page.waitForFunction(() => window.katex && window.marked && document.fonts);
await page.evaluate(() => (document.querySelector("base") || 0, document.fonts.load("600 16px Onest")));
const made = {}; // lớp -> các dòng index.json
// html là hàm chạy trong trang (dùng md, mdi, esc của web)
async function pdf(g, file, title, kind, fn, data) {
  await page.evaluate(({ fn, data, css }) => {
    document.head.querySelectorAll("style.p").forEach((x) => x.remove());
    const st = document.createElement("style"); st.className = "p"; st.textContent = css; document.head.append(st);
    document.body.innerHTML = new Function("d", "md", "mdi", "esc", "return (" + fn + ")(d)")(data, md, mdi, esc);
  }, { fn: fn.toString(), data, css: CSS });
  await page.evaluate(() => document.fonts.ready);
  const dir = `${ROOT}public/tl/khtn/${g}/`; mkdirSync(dir, { recursive: true });
  const buf = await page.pdf({ path: dir + file, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: `<div style="width:100%;font:8pt sans-serif;color:#5d697d;padding:0 15mm;display:flex;justify-content:space-between"><span>Dạy Tốt Học Tốt</span><span class="pageNumber"></span></div>` });
  const n = (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  (made[g] ||= []).push({ g, k: kind, r: "all", p: "", y: 0, t: title, f: `/tl/khtn/${g}/${file}`, n, s: Math.max(0.1, +(statSync(dir + file).size / 1048576).toFixed(1)), w: 1 });
}

const examHTML = (d) => {
  const pt = (x) => String(x).replace(".", ","), e = d.e;
  const cols = (c) => { const m = Math.max(...c.map((x) => x.replace(/\$|\\ce|[{}\\]/g, "").length)); return m <= 17 ? 4 : m <= 40 ? 2 : 1; };
  let h = `<div class="hd"><div><small>Dạy Tốt Học Tốt</small><h1>${esc(d.kind)}</h1><div>Khoa học tự nhiên ${e.grade}, sách Kết nối tri thức${d.so ? ". Đề tự soạn" : ""}</div></div><div><div>Thời gian: <b>${e.duration} phút</b></div><div>Tổng: <b>${pt(e.totalPoints)} điểm</b></div></div></div><p class="ten">Họ và tên: ……………………………………………………… Lớp: …………………</p>`;
  for (const s of e.sections) h += `<h2>${esc(s.title)}</h2>` + s.questions.map((q) => `<div class="pq"><div class="md"><b>Câu ${q.num}</b> <span class="sub">(${pt(q.points)} điểm)</span>. ${md(q.stem || "")}</div>${q.choices?.length ? `<div class="ch" style="--c:${cols(q.choices)}">${q.choices.map((c, i) => `<div><b>${"ABCD"[i]}.</b> ${mdi(c)}</div>`).join("")}</div>` : ""}${(q.parts || []).map((p) => `<div class="md" style="padding-left:12pt"><b>${p.label})</b> ${md(p.text)}${p.points ? ` <span class="sub">(${pt(p.points)} điểm)</span>` : ""}</div>`).join("")}</div>`).join("");
  h += `<p style="text-align:center;margin-top:10pt">Hết</p><div class="pb"><h1>Đáp án và hướng dẫn chấm</h1>`;
  for (const s of e.sections) {
    const mc = s.questions.filter((q) => q.choices?.length), tl = s.questions.filter((q) => !q.choices?.length);
    if (mc.length) { h += `<h2>${esc(s.title)}</h2>`; for (let i = 0; i < mc.length; i += 8) h += `<table><tr><th>Câu</th>${mc.slice(i, i + 8).map((q) => `<th>${q.num}</th>`).join("")}</tr><tr><td>Đáp án</td>${mc.slice(i, i + 8).map((q) => `<td><b>${q.answer}</b></td>`).join("")}</tr></table>`; h += mc.map((q) => (q.solution ? `<div class="pq"><div class="md"><b>Câu ${q.num}.</b> ${md(q.solution)}</div></div>` : "")).join(""); }
    if (tl.length) h += `<h2>${esc(s.title)}</h2>` + tl.map((q) => `<div class="pq long"><b>Câu ${q.num}</b> <span class="sub">(${pt(q.points)} điểm)</span>${(q.parts?.length ? q.parts : [q]).map((p) => `<div class="blk" style="padding-left:12pt;margin-top:3pt">${p.label ? `<b>${p.label})</b> ` : ""}${p.answer ? `<b>Đáp án:</b> ${mdi(p.answer)}${p.points && p.label ? ` <span class="sub">(${pt(p.points)} điểm)</span>` : ""}` : ""}${md(p.solution || "")}</div>`).join("")}</div>`).join("");
  }
  return h + "</div>";
};
const ktHTML = (d) => `<div class="hd"><div><small>Dạy Tốt Học Tốt</small><h1>Kiến thức cần nhớ KHTN ${d.g}</h1><div>Tóm tắt từng bài theo sách Kết nối tri thức với cuộc sống</div></div><div><div>${d.chs.filter((c) => c.no).length} chương</div><div>${d.chs.reduce((a, c) => a + c.ls.length, 0)} bài</div></div></div>`
  + d.chs.map((c, i) => `<h2${i ? ' style="margin-top:22pt"' : ""}>${c.no ? `Chương ${c.no}. ` : ""}${esc(c.t)}</h2>` + c.ls.map((l) => `<div class="les"><h3>Bài ${l.n}. ${esc(l.t)}</h3><ul>${(l.k || []).map((x) => `<li>${mdi(x)}</li>`).join("")}</ul>${(l.f || []).map(([n, f]) => `<div class="fm md"><b>${mdi(n)}:</b> ${mdi(f)}</div>`).join("")}${l.e?.length ? `<p style="margin-top:4pt;break-after:avoid"><b>Ví dụ</b></p><ul>${l.e.map((x) => `<li>${mdi(x)}</li>`).join("")}</ul>` : ""}${l.w?.length ? `<ul class="warn">${l.w.map((x) => `<li>${mdi(x)}</li>`).join("")}</ul>` : ""}</div>`).join("")).join("");
const btHTML = (d) => {
  let k = 0; const num = new Map(); d.qs.forEach((q) => num.set(q.id, ++k));
  const cols = (c) => { const m = Math.max(...c.map((x) => x.replace(/\$|\\ce|[{}\\]/g, "").length)); return m <= 17 ? 4 : m <= 40 ? 2 : 1; };
  return `<div class="hd"><div><small>Dạy Tốt Học Tốt</small><h1>Bài tập KHTN ${d.g} theo từng bài</h1><div>Sách Kết nối tri thức với cuộc sống, có đáp án và lời giải</div></div><div><b>${d.qs.length} câu</b></div></div>`
    + d.chs.map((c, i) => `<h2>${c.no ? `Chương ${c.no}. ` : ""}${esc(c.t)}</h2>` + c.ls.map((l) => { const qs = d.qs.filter((q) => q.bai === l.n); return qs.length ? `<h3>Bài ${l.n}. ${esc(l.t)}</h3>` + qs.map((q) => `<div class="pq"><div class="md"><b>Câu ${num.get(q.id)}.</b> ${md(q.question)}</div>${q.choices?.length ? `<div class="ch" style="--c:${cols(q.choices)}">${q.choices.map((x, j) => `<div><b>${"ABCD"[j]}.</b> ${mdi(x)}</div>`).join("")}</div>` : ""}</div>`).join("") : ""; }).join("")).join("")
    + `<div class="pb"><h1>Đáp án và lời giải</h1><div class="key">${d.qs.map((q) => `<div class="blk"><b>Câu ${num.get(q.id)}. ${q.choices?.length ? q.answer : mdi(q.answer || "")}</b>${md(q.solution || "")}</div>`).join("")}</div></div>`;
};

for (const g of [6, 7, 8, 9]) {
  const chs = JSON.parse(readFileSync(`${ROOT}public/kt/khtn/${g}.json`, "utf8"));
  await pdf(g, `kien-thuc-khtn-${g}.pdf`, `Kiến thức cần nhớ KHTN ${g}, tóm tắt từng bài`, "tlk", ktHTML, { g, chs });
  await pdf(g, `bai-tap-khtn-${g}.pdf`, `Bài tập KHTN ${g} theo từng bài, có đáp án và lời giải`, "tl", btHTML, { g, chs, qs: BANK.filter((q) => q.grade === g) });
  for (const e of EXAMS.filter((x) => x.grade === g)) {
    // mã đề: k6ck2 (đề số 1), k6ck2b, k6ck2c (đề số 2, 3), k7hsg1, k7hsg2...
    const [, k, x] = e.id.match(/^k\d(gk1|ck1|gk2|ck2|hsg)(\w?)$/), so = k === "hsg" ? +x : x ? "abc".indexOf(x) + 1 : 0, kind = KIND[k] + (so ? `, đề số ${so}` : "");
    await pdf(g, `${k}${so ? `-de-${so}` : ""}-khtn-${g}.pdf`, `${KIND[k]} KHTN ${g}${so ? `, đề số ${so} (tự soạn)` : ""}, có đáp án và hướng dẫn chấm`, k === "hsg" ? "hsgs" : k, examHTML, { e, kind, so });
  }
  const f = `${ROOT}public/tl/khtn/${g}/index.json`, old = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).filter((x) => !x.w) : [];
  writeFileSync(f, "[\n" + [...made[g], ...old].map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
  console.log(`Lớp ${g}: ${made[g].map((x) => `${x.f.split("/").pop()} ${x.n} trang ${x.s} MB`).join("; ")}`);
}
await br.close();
