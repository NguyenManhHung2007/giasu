// Kiểm tra mô phỏng kéo thả (public/js/sims69.js, dragsims.js, thptsims.js, khtnsims.js, thuthach.js, heroplot.js): kéo ngẫu nhiên hàng nghìn lần,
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
for (const f of ["dragfig", "sims69", "dragsims", "thptsims", "khtnsims", "thuthach", "heroplot"]) vm.runInThisContext(readFileSync(`${ROOT}public/js/${f}.js`, "utf8"), { filename: f });
const { pen, G, W, H } = window.FIGKIT;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, near = (a, b) => Math.abs(a - b) < 1e-6;

// Lời giải của các câu thử thách mà kéo ngẫu nhiên khó trúng: id → [câu, trạng thái]
const SOL = {
  sieve: [[0, { w: "s", cut: [2, 3, 5, 7] }]], similar: [[2, { w: "c", x: 1.6 }]], trig: [[2, { w: "g", B: 60, l: 7.5 }]], linsys: [[0, { P: [0, 3], Q: [2, 1], S: [0, -1], U: [2, 1] }], [2, { P: [0, 0], Q: [1, 1], S: [2, 2], U: [3, 3] }]],
  mirror: [[0, { k: "d", d: cells("9,1 10,1 11,1 8,2 12,2 7,3 12,3 12,4 11,5 10,6 9,7 8,8 7,9") }], [1, { k: "t", t: cells("9,8 8,8 7,8 10,7 10,6 9,5 8,5 7,5 10,2 9,1 8,1 7,1") }]],
  ident: [[0, { k: "p", a: 10, b: 3 }], [1, { k: "m", a: 10, b: 1 }]], freq9: [[2, { w: "q", f: [4, 8, 12, 9, 3] }]], poly7: [[1, { a: 1, b: -1, c: -6, x: 3, hit: { "-2": 1 } }]], tri7: [[1, { a: 9, b: 7, c: 3 }]], circle: [[0, { w: "q", n: 120 }]], angle6: [[0, { x: 0, y: 120 }], [3, { x: 0, y: 60, lx: 5, ly: 5 }]],
  bag: [[3, { st: { r: 420, b: 480, y: 130 } }]], sqrt: [[0, { taps: [[137, -200]] }], [1, { taps: [[137, -200], [71, -200], [236, -200]] }]],
  rotate: [[0, { n: 6, al: 60 }], [1, { n: 5, al: 72 }], [2, { n: 8, al: 45 }]], thales: [[0, { k: "s", m: 1 / 3 }], [2, { k: "t", m: 0.25, n: 0.25 }]], inscribed: [[1, { A: 200, B: 20, M: 100 }]],
  tile: [[0, { d: 6 }], [1, { a: 16, d: 4 }]], corners: [[2, { A: [5, 4.5] }]], centers: [[1, { kind: "bis", A: [0, 6] }], [0, { A: [4, 6] }], [3, { kind: "alt", A: [0, 6] }]], tangent: [[2, { R: 1.5, M: [1.5, 2] }]],
  cyclic: [[1, { A: onC(180), C: onC(0), D: onC(-70) }]], cos10: [[2, { a: 60, b: 5 }]], dot10: [[1, { b: [-2, -0.5] }], [2, { b: [1.5, 2.5] }]], sec11: [[1, { m: -2, n: -2 }]], explog11: [[1, { a: 2, x: 2 }]],
  deriv12: [[1, { p: 0, q: 3 }], [2, { a: "-", p: -2, q: 1 }]], bayes12: [[1, { fp: 1 }], [2, { p: 10, se: 100, fp: 10 }]], dothist: [[0, { A: [1, 40], B: [2, 40], C: [3, 100] }], [1, { B: [2, 80], C: [3.5, 140] }], [2, { A: [2, 40], B: [3, 80], C: [4, 160] }]],
  phanxa: [[0, { i: 60 }], [1, { i: 45 }], [2, { i: 25 }]], guongphang: [[2, { A: [-5, 1], B: [-2, 1] }]], donbay: [[2, { a: 4, l: 3, b: 3, r: 4 }]], khucxa: [[1, { m: "nkk", i: 49 }], [2, { i: 0 }]], thaukinh: [[1, { d: 1.5 }], [2, { d: 4.5 }]],
};
function onC(a) { return [3 * Math.cos((a * Math.PI) / 180), 3 * Math.sin((a * Math.PI) / 180)]; }
function cells(t) { return Object.fromEntries(t.split(" ").map((c) => [c, 1])); }
const spoil = (o) => /NaN|Infinity|undefined|\[object/.test(`${o.svg}${o.top}${o.note}${o.done ? o.ok : ""}`);
const { T } = window.FIGKIT, val = (v, s, o) => (typeof v === "function" ? v(s, o) : v);

const only = process.argv.slice(2); // node scripts/test_dragsims.mjs sieve sqrt: chỉ kiểm tra vài hình
for (const def of window.FIGS.filter((d) => !only.length || only.includes(d.id))) {
  const p = pen(def.view), s = def.state(), tk = def.tasks || [], hits = tk.map(() => 0); let done = 0;
  const o0 = def.draw(s, p); if (o0.done) errs.add(`${def.id}: vừa mở đã xong thử thách`);
  tk.forEach((t, i) => { if (t.ok(def.state(), o0)) errs.add(`${def.id}: câu ${i + 1} vừa mở đã đúng`); });
  // Hình phải nằm đúng chương; hình KHTN phải nối tới bài có thật
  for (const g of def.topic ? def.grades || [def.grade] : []) if (!(def.subj === "khtn" ? KHTN : GRADES)[g].topics.includes((def.topics || {})[g] || def.topic)) errs.add(`${def.id}: lớp ${g} không có chương "${def.topic}"`);
  if (def.subj === "khtn") {
    const ls = JSON.parse(readFileSync(`${ROOT}public/kt/khtn/${def.grade}.json`, "utf8")).find((c) => c.t === def.topic).ls.map((l) => l.n);
    for (const n of def.les[def.grade]) if (!ls.includes(n)) errs.add(`${def.id}: bài ${n} không thuộc chương "${def.topic}"`);
  }
  const check = (st, o) => { done++; tk.forEach((t, i) => { if (t.ok(st, o)) { hits[i]++; T(val(t.win, st, o)); if (/NaN|undefined/.test(val(t.win, st, o))) errs.add(`${def.id}: lời khen câu ${i + 1} hỏng`); } else T(val(t.q, st, o)); }); };
  for (const [i, st] of SOL[def.id] || []) { const q = { ...def.state(), ...st }; def.draw(q, p); for (const [x, y] of st.taps || []) { def.tap(q, x, y, true); def.draw(q, p); } const o = def.draw(q, p); if (!tk[i].ok(q, o)) errs.add(`${def.id}: lời giải câu ${i + 1} không được chấp nhận`); check(q, o); if (spoil(o)) errs.add(`${def.id}: số hỏng ở lời giải câu ${i + 1}`); }
  for (let i = 0; i < 4000; i++) {
    const { k } = (def.handles || [])[Math.floor(rnd() * (def.handles || []).length)] || {};
    if (k) def.move(s, k, def.view.x0 + (rnd() * W) / def.view.u, def.view.y1 - (rnd() * H) / def.view.u);
    for (const c of def.ctrls || []) {
      if (c.type === "seg") s[c.id] = c.options[Math.floor(rnd() * c.options.length)][0];
      else if (c.type === "act" || c.type === "acts") { if (rnd() < 0.2) { const a = (c.items || [c])[Math.floor(rnd() * (c.items || [c]).length)]; a.run(s); } }
      else if (c.type === "run" || c.type === "text") continue;
      else if (c.type === "play") s[c.id] = [0, 1, rnd()][Math.floor(rnd() * 3)];
      else s[c.id] = c.min + Math.round((rnd() * (c.max - c.min)) / c.step) * c.step;
    }
    if (def.tap && rnd() < 0.8) def.tap(s, def.view.x0 + (rnd() * W) / def.view.u, def.view.y1 - (rnd() * H) / def.view.u, true);
    if (def.orbit) { s.yaw = rnd() * 6.3 - 3; s.pit = 0.02 + rnd() * 1.48; }
    const o = def.draw(s, p); if (tk.length) check(s, o); else def.goal(s);
    if (o.done) done++;
    // Chữ sáng màu nằm trên nền tối phải ở trong <g class="onk"> (viền chữ tối), nếu không viền trắng mặc định làm nhoè chữ
    for (const [t, c] of o.svg.replace(/<g class="onk">.*?<\/g>/gs, "").matchAll(/<text[^>]*fill:(#[\da-f]{3,6})[^>]*>[^<]*/gi)) {
      const h = c.length === 4 ? c.replace(/[\da-f]/gi, "$&$&") : c, [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      if (0.299 * r + 0.587 * g + 0.114 * b > 160) errs.add(`${def.id}: chữ sáng màu thiếu nhóm onk: ${t.replace(/.*>/, "").replace(/\d+/g, "#")}`);
    }
    if (spoil(o)) errs.add(`${def.id}: số hỏng ở ${JSON.stringify(s)}`);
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
  hits.forEach((h, i) => { if (!h) errs.add(`${def.id}: câu ${i + 1} không bao giờ làm được`); });
  console.log(`${def.id}: 4000 trạng thái, ${tk.length ? `số lần đúng từng câu ${hits.join(", ")}` : `làm xong thử thách ${done} lần`}`);
}
[...errs].slice(0, 40).forEach((e) => console.log("LỖI", e));
console.log(errs.size ? `${errs.size} lỗi` : "Không có lỗi");
process.exit(errs.size ? 1 : 0);
