// Kiểm tra kho câu hỏi, đề Luyện đề (cả gợi ý Công thức làm bài), trang Các dạng bài và sổ công thức: chỗ nào hiển thị ra mã LaTeX thô hoặc KaTeX báo lỗi.
// Dùng đúng bộ sửa công thức của web (public/js/mathtext.js) và cách md() trong app.js vẽ chữ.
// Chạy: node scripts/check_math.mjs   (thoát mã 1 nếu còn lỗi)
import { createRequire } from "module";
import { readFileSync } from "fs";
const require = createRequire(import.meta.url);
const ROOT = new URL("..", import.meta.url).pathname;
const katex = require(ROOT + "public/vendor/katex/katex.min.js");
globalThis.katex = katex; // mhchem gắn \\ce{} vào KaTeX (công thức hoá học của môn KHTN)
new Function("require", "module", "exports", readFileSync(ROOT + "public/vendor/katex/mhchem.min.js", "utf8"))(() => katex, { exports: {} }, {});
const { marked } = require(ROOT + "public/vendor/marked.min.js");
const { fixTex, breakable } = require(ROOT + "public/js/mathtext.js");
const { BANK: bank, EXAMS: exams } = await import(ROOT + "functions/_data/all.js"); // đủ các môn, các khối
const { KHTN, GRADES } = await import(ROOT + "functions/_grades.js");
globalThis.window = {};
for (const f of ["formulas.js", "formulas_thpt.js"]) new Function(readFileSync(ROOT + "public/js/" + f, "utf8"))();
const KMACROS = { "\\raiz": "\\sqrt", "\\rox": "\\approx", "\\aprox": "\\approx", "\\can": "\\sqrt" };
const warn = console.warn; console.warn = () => {}; // KaTeX cảnh báo chữ tiếng Việt trong \text{}: bỏ qua

function check(src) {
  const maths = [];
  let s = fixTex(src);
  s = s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (_, a, b) => { maths.push([a ?? b, true]); return `@@M${maths.length - 1}@@`; });
  s = s.replace(/\$([^$]+?)\$|\\\(([\s\S]+?)\\\)/g, (_, a, b) => { maths.push([a ?? b, false]); return `@@M${maths.length - 1}@@`; });
  const html = marked.parse(s.replace(/<(?=[\s\d=])/g, "&lt;"), { breaks: true });
  const raw = html.replace(/<[^>]+>/g, "").replace(/@@M\d+@@/g, " ").match(/\\[a-zA-Z]{2,}|\\\\|\^\{|\^\d|[A-Za-z0-9]_\{?[A-Za-z0-9]|\*\*\S{0,12}/g) || [];
  const errs = maths.filter(([tex, d]) => katex.renderToString(d ? tex : breakable(tex), { displayMode: d, throwOnError: false, strict: false, macros: KMACROS }).includes("katex-error"));
  return { raw, errs };
}

const items = [];
const add = (where, s) => { if (typeof s === "string" && s.trim()) items.push([where, s]); };
for (const q of bank) { add(`bank ${q.id} question`, q.question); (q.choices || []).forEach((c, k) => add(`bank ${q.id} choice${k}`, c)); add(`bank ${q.id} answer`, q.answer); add(`bank ${q.id} solution`, q.solution); }
for (const e of exams) e.sections.forEach((s, si) => s.questions.forEach((q, qi) => {
  const w = `exam ${e.id} ${si}.${qi}`;
  add(w + " stem", q.stem); (q.choices || []).forEach((c, k) => add(w + " choice" + k, c)); add(w + " answer", q.answer); add(w + " solution", q.solution);
  (q.parts || []).forEach((p, pi) => { add(`${w}.${p.label || pi} text`, p.text); add(`${w}.${p.label || pi} answer`, p.answer); add(`${w}.${p.label || pi} solution`, p.solution); });
}));
(window.FORMULAS || []).forEach((c, ci) => c.items.forEach(([n, f], k) => { add(`formulas ${ci}.${k} name`, n); add(`formulas ${ci}.${k}`, f); }));

// Gợi ý "Công thức làm bài" (trường method) và trang Các dạng bài (public/js/dangbai.js)
for (const e of exams) e.sections.forEach((s) => s.questions.forEach((q) => [q, ...(q.parts || [])].forEach((x) => {
  const m = x.method; if (!m) return;
  const w = `method ${e.id} ${q.num}${x.label || ""}`;
  (m.ct || []).forEach((t, k) => add(w + " ct" + k, t)); (m.b || []).forEach((t, k) => add(w + " b" + k, t)); add(w + " l", m.l);
})));
new Function(readFileSync(ROOT + "public/js/dangbai.js", "utf8"))();
if (window.DANG_BAI) {
  const D = window.DANG_BAI;
  D.groups.forEach((g) => { add(`dangbai ${g.id} nhan`, g.nhan); add(`dangbai ${g.id} meo`, g.meo); g.buoc.forEach((t, k) => add(`dangbai ${g.id} buoc${k}`, t)); });
  Object.entries(D.kt).forEach(([k, t]) => { add(`dangbai ${k} nhan`, t.nhan); ["ct", "cach", "bay"].forEach((f) => (t[f] || []).forEach((x, i) => add(`dangbai ${k} ${f}${i}`, x))); });
}

// Kiến thức từng bài (Toán 6–12, KHTN 6–9); tên chương phải khớp danh sách trong _grades.js
let wrong = 0;
for (const [mon, grades] of [["toan", [6, 7, 8, 9, 10, 11, 12]], ["khtn", [6, 7, 8, 9]]]) for (const g of grades) {
  const chs = JSON.parse(readFileSync(ROOT + `public/kt/${mon}/${g}.json`, "utf8"));
  const topics = (mon === "khtn" ? KHTN : GRADES)[g].topics;
  if (mon === "khtn" && JSON.stringify([...chs.map((c) => c.t), "Khác"]) !== JSON.stringify(topics)) { wrong++; console.log(`- KHTN ${g}: tên chương không khớp _grades.js`); }
  for (const c of chs) for (const l of c.ls) {
    const w = `${mon} ${g} bài ${l.n}`, tp = l.tp || c.tp || c.t;
    if (!topics.includes(tp)) { wrong++; console.log(`- ${w}: không có chủ đề "${tp}"`); }
    if (!l.k?.length || !l.d?.length) { wrong++; console.log(`- ${w}: thiếu kiến thức hoặc dạng bài`); }
    add(`${w} tên`, l.t);
    ["k", "e", "w", "m"].forEach((k) => (l[k] || []).forEach((s, i) => add(`${w} ${k}${i}`, s)));
    (l.f || []).forEach(([n, f], i) => { add(`${w} f${i} name`, n); add(`${w} f${i}`, f); });
    (l.g || []).forEach(([, cap], i) => add(`${w} hình ${i}`, cap));
    (l.d || []).forEach((d, i) => {
      add(`${w} dạng ${i}`, d.t);
      d.b.forEach((s, k) => add(`${w} dạng ${i} bước ${k}`, s));
      d.v.forEach(([de, giai], k) => { add(`${w} dạng ${i} ví dụ ${k}`, de); add(`${w} dạng ${i} lời giải ${k}`, giai); });
    });
  }
}

for (const c of window.FORMULAS) if (!GRADES[c.grade || 9].topics.includes(c.topic)) { wrong++; console.log(`- sổ công thức lớp ${c.grade || 9}: không có chương "${c.topic}"`); }
for (const q of bank) if (q.grade >= 10 && !GRADES[q.grade].topics.includes(q.topic)) { wrong++; console.log(`- ${q.id}: không có chương "${q.topic}"`); }

let bad = wrong;
for (const [w, s] of items) {
  const { raw, errs } = check(s);
  if (!raw.length && !errs.length) continue;
  bad++;
  console.log(`- ${w}: ${raw.length ? "mã thô " + raw.slice(0, 5).join(" ") : ""}${errs.length ? " lỗi KaTeX: " + errs.map(([t]) => t.slice(0, 60)).join(" | ") : ""}`);
}
console.warn = warn;
console.log(`${items.length} đoạn chữ, ${bad} đoạn còn lỗi hiển thị công thức.`);
process.exit(bad ? 1 : 0);
