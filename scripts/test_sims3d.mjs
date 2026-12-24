// Kiểm tra mô phỏng 3D (public/js/fig3d.js, sims3d_*.js) không cần trình duyệt: chạy bộ vẽ với three.js thật trong Node,
// đổi trạng thái ngẫu nhiên rồi xem toạ độ, chữ, công thức có hỏng không; thử thách nào cũng phải làm được và chưa đúng lúc vừa mở (câu bảo quay về trạng thái đầu thì ghi back: true).
// node scripts/test_sims3d.mjs [id ...]
import { readFileSync } from "fs";
import vm from "vm";
import { createRequire } from "module";
const ROOT = new URL("../", import.meta.url).pathname, req = createRequire(import.meta.url), errs = new Set(), seen = new Set();
const say = console.warn; console.warn = () => {}; const real = req(`${ROOT}public/vendor/katex/katex.min.js`); console.warn = say;
globalThis.self = globalThis; globalThis.katex = real; vm.runInThisContext(readFileSync(`${ROOT}public/vendor/katex/mhchem.min.js`, "utf8"));
globalThis.window = globalThis; window.SIMS = []; window.FIGS = []; window.innerWidth = 1200;
window.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.katex = { renderToString: (s) => { if (!seen.has(s)) { seen.add(s); try { real.renderToString(s, { throwOnError: true, strict: (c) => (c === "unicodeTextInMathMode" ? "error" : "ignore") }); } catch (e) { errs.add(`KaTeX: ${s} (${e.message.slice(0, 100)})`); } } return ""; } };
// Canvas giả cho các hoạ tiết vẽ bằng 2D
const g2 = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" || k === "createImageData" ? (a, b, w, h) => ({ data: new Uint8ClampedArray((w || a) * (h || b) * 4), width: w || a, height: h || b }) : /Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const node = () => ({ style: {}, getContext: () => g2, addEventListener() {}, setAttribute() {}, appendChild() {} });
globalThis.document = { createElement: node, createElementNS: node, addEventListener() {}, documentElement: { style: {}, classList: { toggle() {}, remove() {} } } };
globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(readFileSync(`${ROOT}public${u}`, "utf8")) });
for (const f of ["dragfig", "sims69", "dragsims", "thptsims", "khtnsims", "thuthach", "fig3d", "sims3d_toan", "sims3d_thpt", "sims3d_khtn"]) vm.runInThisContext(readFileSync(`${ROOT}public/js/${f}.js`, "utf8"), { filename: f });
const { GRADES, KHTN } = await import(`${ROOT}functions/_grades.js`), X = await import(`${ROOT}public/vendor/three/three.gs.min.js`);
const { T } = window.FIGKIT, { kit } = window.FIG3KIT;

let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), pickOf = (a) => a[Math.floor(rnd() * a.length)];
const val = (v, s, o) => (typeof v === "function" ? v(s, o) : v), bad = (t) => /NaN|Infinity|undefined|\[object/.test(String(t));
// Thử thách khó trúng khi thử ngẫu nhiên: [số câu, trạng thái giải]
const SOL = { oxyz12: [[1, { x: 2, y: 4, z: -3 }]], archimedes: [[0, { D: 500 }]] };
const only = process.argv.slice(2); let drawn = 0;
for (const [id, def] of Object.entries(window.FIGS3D)) {
  if (only.length && !only.includes(id)) continue;
  const flat = window.FIGS.find((f) => f.id === id), sim = window.SIMS.find((m) => m.id === id), topic = def.topic || flat?.topic, grades = def.grades || flat?.grades || [def.grade || flat?.grade], subj = def.subj || flat?.subj;
  if (!sim) errs.add(`${id}: không có trong danh sách mô phỏng`);
  for (const g of sim.grades) if (!(sim.subj === "khtn" ? KHTN : GRADES)[g].topics.includes((sim.topics || {})[g] || sim.topic)) errs.add(`${id}: lớp ${g} không có chương "${sim.topic}"`);
  if (sim.subj === "khtn") for (const g of sim.grades) { const ls = JSON.parse(readFileSync(`${ROOT}public/kt/khtn/${g}.json`, "utf8")).find((c) => c.t === sim.topic).ls.map((l) => l.n); for (const n of sim.les[g]) if (!ls.includes(n)) errs.add(`${id}: bài ${n} không thuộc chương "${sim.topic}"`); }
  const scene = new X.Scene(), K = kit(X, scene, def), ctrls = (typeof def.ctrls === "function" ? def.ctrls() : def.ctrls) || [], tk = def.tasks || [], hits = tk.map(() => 0);
  K.ask = () => {};
  const hop = (where, s) => {
    scene.traverse((m) => {
      if (![...m.position.toArray(), ...m.scale.toArray(), ...m.quaternion.toArray()].every(Number.isFinite)) errs.add(`${id}: vật có vị trí hỏng (${where})`);
      for (const a of Object.values(m.geometry?.attributes || {})) { const d = a.array || a.data?.array; if (d) for (let i = 0; i < d.length; i++) if (!Number.isFinite(d[i])) { errs.add(`${id}: hình có toạ độ hỏng (${where}) ở ${JSON.stringify(s).slice(0, 160)}`); break; } }
    });
    for (const l of K.labels) { const P = typeof l.P === "function" ? l.P() : l.P; if (!P.every(Number.isFinite) || bad(l.t)) errs.add(`${id}: chữ trên hình hỏng "${l.t}"`); }
  };
  const words = (s) => { const o = def.info(s); if (bad(o.top || "") || bad(o.note || "") || bad(o.side?.svg || "")) errs.add(`${id}: chữ hỏng: ${[o.top, o.note, o.side?.svg].filter((t) => t && bad(t)).join(" ").match(/.{0,40}(NaN|Infinity|undefined|\[object).{0,20}/)[0]}`); return o; };
  const score = (s, o) => tk.forEach((t, i) => { const q = val(t.q, s, o); T(q); if (bad(q)) errs.add(`${id}: đề câu ${i + 1} hỏng`); if (!t.ok(s, o)) return; hits[i]++; const w = val(t.win, s, o); T(w); if (bad(w)) errs.add(`${id}: lời khen câu ${i + 1} hỏng`); });
  try {
    const s = def.state(), o0 = words(s);
    tk.forEach((t, i) => { if (!t.back && t.ok(s, o0)) errs.add(`${id}: câu ${i + 1} vừa mở đã đúng`); });
    K._static(true); def.build && def.build(K, s); K._static(false); await new Promise((r) => setTimeout(r, 0)); K._clear(); def.draw && def.draw(K, s); hop("lúc mở", s);
    for (const [i, st] of SOL[id] || []) { const q = { ...def.state(), ...st }, o = words(q); if (!tk[i].ok(q, o)) errs.add(`${id}: lời giải mẫu câu ${i + 1} không đúng`); score(q, o); }
    const keys = new Set();
    for (let n = 0; n < 1500; n++) {
      if (n % 300 === 299) Object.assign(s, def.state());
      const h = def.handles?.length && pickOf(def.handles);
      if (h && !(h.hide && h.hide(s))) { h.label(s); h.set(s, h.ring ? rnd() * 360 - 180 : rnd()); if (!Number.isFinite(h.get(s))) errs.add(`${id}: chấm kéo ${h.k} hỏng`); (h.rail ? h.rail(s).flat() : h.ring(s).c).forEach((v) => Number.isFinite(v) || errs.add(`${id}: đường kéo ${h.k} hỏng`)); }
      for (const c of ctrls) {
        if ((c.when && !c.when(s)) || rnd() < 0.35) continue;
        if (c.type === "seg") s[c.id] = pickOf(c.options)[0];
        else if (c.type === "act" || c.type === "acts") { if (rnd() < 0.8) pickOf(c.items || [c]).run(s); }
        else if (c.type === "run") s[c.id] = rnd() < 0.5;
        else if (c.type === "play") s[c.id] = pickOf([0, 1, rnd()]);
        else if (c.type === "range") s[c.id] = +(c.min + Math.round((rnd() * (c.max - c.min)) / c.step) * c.step).toFixed(6);
      }
      if (def.pick && keys.size && rnd() < 0.5) def.pick(s, pickOf([...keys, null]));
      const o = words(s); score(s, o);
      if (def.lean && !def.lean(s).every(Number.isFinite)) errs.add(`${id}: lean hỏng`);
      if (def.fit) { const f = def.fit(s); if (![f.r, ...f.at].every(Number.isFinite) || f.r <= 0) errs.add(`${id}: fit hỏng`); }
      if (n % 25 === 0) { K._clear(); def.draw && def.draw(K, s); K.picks.forEach((m) => keys.add(m.userData.key)); if (def.tick && (!def.live || def.live(s))) for (let i = 0; i < 4; i++) def.tick(K, s, 0.05); K.views.forEach((f) => f([6, 3, 4])); hop("khi kéo", s); drawn++; }
    }
  } catch (e) { errs.add(`${id}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
  hits.forEach((h, i) => { if (!h) errs.add(`${id}: câu ${i + 1} chưa lần nào làm được`); });
  if (!tk.length) errs.add(`${id}: chưa có thử thách`);
  K._dispose(); console.log(`${id}: số lần đúng từng câu ${hits.join(", ")}`);
}
[...errs].slice(0, 60).forEach((e) => console.log("LỖI", e));
console.log(errs.size ? `${errs.size} lỗi` : `Không có lỗi, đã dựng ${drawn} lượt hình`);
process.exit(errs.size ? 1 : 0);
