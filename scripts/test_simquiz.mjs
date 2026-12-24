// Kiểm tra câu hỏi nhanh dưới mô phỏng (public/js/simquiz.js): đủ mọi mô phỏng, không trùng đáp án, công thức gõ đúng.
import { readFileSync } from "fs";
import vm from "vm";
import { createRequire } from "module";
const ROOT = new URL("../", import.meta.url).pathname, req = createRequire(import.meta.url);
globalThis.window = globalThis; window.SIMS = []; window.FIGS = []; window.innerWidth = 1200;
window.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.document = { createElement: () => ({ getContext: () => null }), addEventListener() {}, documentElement: { style: {} } };
globalThis.self = globalThis; globalThis.katex = req(`${ROOT}public/vendor/katex/katex.min.js`);
vm.runInThisContext(readFileSync(`${ROOT}public/vendor/katex/mhchem.min.js`, "utf8")); // gói UMD, cần katex toàn cục
for (const f of ["dragfig", "sims69", "dragsims", "thptsims", "khtnsims", "thuthach", "fig3d", "sims3d_toan", "sims3d_thpt", "sims3d_khtn", "simquiz"]) vm.runInThisContext(readFileSync(`${ROOT}public/js/${f}.js`, "utf8"), { filename: f });

const { data } = window.SIMQUIZ, ids = window.SIMS.map((m) => m.id), errs = []; let n = 0;
for (const id of ids) if (!data[id]) errs.push(`${id}: chưa có câu hỏi nhanh`);
const math = (where, t) => {
  if ((t.match(/\$/g) || []).length % 2) errs.push(`${where}: thiếu dấu $ đóng: ${t}`);
  for (const [, f] of t.matchAll(/\$([^$]+)\$/g)) {
    try { katex.renderToString(f, { throwOnError: true, strict: (c) => (c === "unicodeTextInMathMode" ? "error" : "ignore") }); } catch (e) { errs.push(`${where}: ${e.message.slice(0, 120)}`); }
  }
  if (/\\[a-zA-Z]/.test(t.replace(/\$[^$]+\$/g, ""))) errs.push(`${where}: lệnh LaTeX nằm ngoài $: ${t}`);
};
for (const [id, list] of Object.entries(data)) {
  if (!ids.includes(id)) errs.push(`${id}: không có mô phỏng nào tên này`);
  if (list.length < 3) errs.push(`${id}: ít hơn 3 câu`);
  list.forEach(([q, opts, why], i) => {
    n++; const w = `${id} câu ${i + 1}`;
    if (opts.length < 3 || opts.length > 4) errs.push(`${w}: ${opts.length} đáp án`);
    if (new Set(opts.map((o) => o.replace(/\s+/g, ""))).size !== opts.length) errs.push(`${w}: đáp án trùng nhau`);
    if (!why) errs.push(`${w}: thiếu lời giải thích`);
    [q, ...opts, why || ""].forEach((t) => math(w, t));
  });
}
errs.forEach((e) => console.log("LỖI", e));
console.log(errs.length ? `${errs.length} lỗi` : `${ids.length} mô phỏng, ${n} câu hỏi nhanh, không có lỗi`);
process.exit(errs.length ? 1 : 0);
