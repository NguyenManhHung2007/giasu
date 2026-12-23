// Kiểm tra mô phỏng kéo thả (public/js/dragsims.js, khtnsims.js, heroplot.js): kéo ngẫu nhiên hàng nghìn lần,
// không được ra NaN, không lỗi KaTeX, và các tính chất toán học luôn đúng.
// Chạy: node scripts/test_dragsims.mjs   (thoát mã 1 nếu có lỗi)
import { createRequire } from "module";
import { readFileSync } from "fs";
import vm from "vm";
const require = createRequire(import.meta.url), ROOT = new URL("..", import.meta.url).pathname;
const real = require(ROOT + "public/vendor/katex/katex.min.js");
// mhchem (\\ce) là gói UMD cần katex toàn cục
globalThis.self = globalThis; globalThis.katex = real; vm.runInThisContext(readFileSync(ROOT + "public/vendor/katex/mhchem.min.js", "utf8"));
const { KHTN, GRADES } = await import(ROOT + "functions/_grades.js");
const errs = new Set(), seen = new Set();
console.warn = () => {};
globalThis.window = { katex: true, SIMS: [] };
globalThis.katex = { renderToString: (s) => { if (!seen.has(s)) { seen.add(s); try { real.renderToString(s, { strict: false, throwOnError: true }); } catch (e) { errs.add(`KaTeX: ${s} (${e.message})`); } } return ""; } };
for (const f of ["dragfig", "dragsims", "khtnsims", "heroplot"]) vm.runInThisContext(readFileSync(`${ROOT}public/js/${f}.js`, "utf8"), { filename: f });
const { pen, G, W, H } = window.FIGKIT;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, near = (a, b) => Math.abs(a - b) < 1e-6;

for (const def of window.FIGS) {
  const p = pen(def.view), s = def.state(); let done = 0;
  if (def.draw(s, p).done) errs.add(`${def.id}: vừa mở đã xong thử thách`);
  // Hình phải nằm đúng chương; hình KHTN phải nối tới bài có thật
  if (def.topic && !(def.subj === "khtn" ? KHTN : GRADES)[def.grade].topics.includes(def.topic)) errs.add(`${def.id}: không có chương "${def.topic}"`);
  if (def.subj === "khtn") {
    const ls = JSON.parse(readFileSync(`${ROOT}public/kt/khtn/${def.grade}.json`, "utf8")).find((c) => c.t === def.topic).ls.map((l) => l.n);
    for (const n of def.les[def.grade]) if (!ls.includes(n)) errs.add(`${def.id}: bài ${n} không thuộc chương "${def.topic}"`);
  }
  for (let i = 0; i < 4000; i++) {
    const { k } = def.handles[Math.floor(rnd() * def.handles.length)] || {};
    if (k) def.move(s, k, def.view.x0 + (rnd() * W) / def.view.u, def.view.y1 - (rnd() * H) / def.view.u);
    for (const c of def.ctrls || []) {
      if (c.type === "seg") s[c.id] = c.options[Math.floor(rnd() * c.options.length)][0];
      else if (c.type === "act") continue;
      else if (c.type === "play") s[c.id] = [0, 1, rnd()][Math.floor(rnd() * 3)];
      else s[c.id] = c.min + Math.round((rnd() * (c.max - c.min)) / c.step) * c.step;
    }
    const o = def.draw(s, p); def.goal(s);
    if (o.done) done++;
    if (/NaN|Infinity|undefined/.test(o.svg + o.top + o.note + (o.done ? o.ok : ""))) errs.add(`${def.id}: số hỏng ở ${JSON.stringify(s)}`);
    if (def.id === "tangent" && o.done && !near(Math.hypot(...s.M), 2 * s.R)) errs.add("tangent: đều mà OM khác 2R");
    if (def.id === "cyclic") {
      const t = G.ang(s.A, s.B, s.C) + G.ang(s.C, s.D, s.A), r = Math.hypot(...s.D);
      if (near(r, 3) !== o.done || (o.done && !near(t, 180)) || (!o.done && (r < 3) !== t > 180)) errs.add(`cyclic: tổng ${t} khi OD = ${r}`);
    }
  }
  if (!done) errs.add(`${def.id}: thử thách không bao giờ làm được`);
  console.log(`${def.id}: 4000 trạng thái, làm xong thử thách ${done} lần`);
}
[...errs].slice(0, 10).forEach((e) => console.log("LỖI", e));
console.log(errs.size ? `${errs.size} lỗi` : "Không có lỗi");
process.exit(errs.size ? 1 : 0);
