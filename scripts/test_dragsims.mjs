// Kiểm tra mô phỏng kéo thả (public/js/dragsims.js, thptsims.js, khtnsims.js, heroplot.js): kéo ngẫu nhiên hàng nghìn lần,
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
for (const f of ["dragfig", "dragsims", "thptsims", "khtnsims", "heroplot"]) vm.runInThisContext(readFileSync(`${ROOT}public/js/${f}.js`, "utf8"), { filename: f });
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
    if (def.orbit) { s.yaw = rnd() * 6.3 - 3; s.pit = 0.02 + rnd() * 1.48; }
    const o = def.draw(s, p); def.goal(s);
    if (o.done) done++;
    // Chữ sáng màu nằm trên nền tối phải ở trong <g class="onk"> (viền chữ tối), nếu không viền trắng mặc định làm nhoè chữ
    for (const [t, c] of o.svg.replace(/<g class="onk">.*?<\/g>/gs, "").matchAll(/<text[^>]*fill:(#[\da-f]{3,6})[^>]*>[^<]*/gi)) {
      const h = c.length === 4 ? c.replace(/[\da-f]/gi, "$&$&") : c, [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      if (0.299 * r + 0.587 * g + 0.114 * b > 160) errs.add(`${def.id}: chữ sáng màu thiếu nhóm onk: ${t.replace(/.*>/, "").replace(/\d+/g, "#")}`);
    }
    if (/NaN|Infinity|undefined/.test(o.svg + o.top + o.note + (o.done ? o.ok : ""))) errs.add(`${def.id}: số hỏng ở ${JSON.stringify(s)}`);
    if (def.id === "tangent" && o.done && !near(Math.hypot(...s.M), 2 * s.R)) errs.add("tangent: đều mà OM khác 2R");
    if (def.id === "section11" && !(o.N >= 3 && o.N <= 6)) errs.add(`section11: thiết diện ${o.N} cạnh`);
    if (def.id === "skew11" && (o.l < 4 / Math.sqrt(3) - 1e-9 || o.done !== near(o.l, 4 / Math.sqrt(3)))) errs.add(`skew11: PQ = ${o.l}`);
    if (def.id === "plane12" && !(near(o.d, Math.hypot(...o.H)) && near(o.n[0] * s.a, o.D) && near(o.n[1] * s.b, o.D) && near(o.n[2] * s.c, o.D) && near(o.H[0] / s.a + o.H[1] / s.b + o.H[2] / s.c, 1))) errs.add("plane12: sai mặt phẳng hoặc chân đường vuông góc");
    if (def.id === "dot10" && o.done !== near(G.ang(s.a, [0, 0], s.b), 90)) errs.add("dot10: vuông góc mà tích vô hướng khác 0");
    if (def.id === "cos10" && !near(G.len(def.pos(s, "C"), [5, 0]) ** 2, s.b ** 2 + 25 - 10 * s.b * Math.cos((s.a * Math.PI) / 180))) errs.add("cos10: sai định lí côsin");
    if (def.id === "cyclic") {
      const t = G.ang(s.A, s.B, s.C) + G.ang(s.C, s.D, s.A), r = Math.hypot(...s.D);
      if (near(r, 3) !== o.done || (o.done && !near(t, 180)) || (!o.done && (r < 3) !== t > 180)) errs.add(`cyclic: tổng ${t} khi OD = ${r}`);
    }
  }
  // Thử thách phải canh đúng cả ba điểm, kéo ngẫu nhiên khó trúng: đặt thẳng vào lời giải
  if (def.id === "section11") { Object.assign(s, { m: 0.5, n: 0.5, q: 0.5 }); const o = def.draw(s, p); if (o.done && o.N === 6) done++; else errs.add("section11: ba trung điểm không ra lục giác"); }
  if (!done) errs.add(`${def.id}: thử thách không bao giờ làm được`);
  console.log(`${def.id}: 4000 trạng thái, làm xong thử thách ${done} lần`);
}
[...errs].slice(0, 10).forEach((e) => console.log("LỖI", e));
console.log(errs.size ? `${errs.size} lỗi` : "Không có lỗi");
process.exit(errs.size ? 1 : 0);
