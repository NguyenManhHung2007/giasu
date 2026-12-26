// Kiểm thử bộ sửa công thức (public/js/mathtext.js) theo đúng cách md() trong app.js vẽ chữ.
// Mục tiêu: chữ AI viết ra dù thiếu $, lẻ $, sai cú pháp... cũng KHÔNG BAO GIỜ hiện mã LaTeX thô cho học sinh.
// Chạy: node scripts/test_mathtext.mjs   (thoát mã 1 nếu có ca sai)
import { createRequire } from "module";
import { readFileSync } from "fs";
const require = createRequire(import.meta.url);
const ROOT = new URL("..", import.meta.url).pathname;
const katex = require(ROOT + "public/vendor/katex/katex.min.js");
globalThis.katex = katex;
new Function("require", "module", "exports", readFileSync(ROOT + "public/vendor/katex/mhchem.min.js", "utf8"))(() => katex, { exports: {} }, {});
const { marked } = require(ROOT + "public/vendor/marked.min.js");
const M = require(ROOT + "public/js/mathtext.js");
const R = String.raw;
console.warn = () => {};

// Bản sao md() của app.js: trả về phần chữ thường, các công thức KaTeX vẽ được và các công thức phải hiện dạng chữ
function render(src) {
  const maths = [];
  let s = M.fixTex(src);
  s = s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (_, a, b) => { maths.push([a ?? b, true]); return `@@M${maths.length - 1}@@`; });
  s = s.replace(/\$([^$]+?)\$|\\\(([\s\S]+?)\\\)/g, (_, a, b) => { maths.push([a ?? b, false]); return `@@M${maths.length - 1}@@`; });
  s = s.replace(/[^\s@$]*\\[a-zA-Z][^\s@$]*/g, (t) => M.toPlain(t));
  s = s.replace(/<(?=[\s\d=])/g, "&lt;");
  const html = marked.parse(s, { breaks: true });
  const ok = [], plain = [];
  for (const [tex, d] of maths) {
    try { katex.renderToString(d ? tex : M.breakable(tex), { displayMode: d, throwOnError: true, strict: false }); ok.push(tex); } catch { plain.push(M.toPlain(tex)); }
  }
  return { text: html.replace(/<[^>]+>/g, "").replace(/@@M\d+@@/g, "▢"), ok, plain, fixed: M.fixTex(src) };
}
const RAW = /\\[a-zA-Z]|\\\\|\^\{|_\{/;

let fail = 0;
const t = (name, cond, info) => { if (!cond) { fail++; console.log("SAI:", name, "\n   ", info); } };
function noRaw(name, src, more = () => true) {
  const r = render(src);
  t(name + " (chữ thường không có mã thô)", !RAW.test(r.text), r.text);
  t(name + " (công thức hỏng hiện dạng chữ, không có mã)", r.plain.every((p) => !/\\[a-zA-Z]/.test(p)), r.plain.join(" | "));
  t(name + " (điều kiện riêng)", more(r), JSON.stringify(r.fixed));
  return r;
}

// 1. Bài AI chép lại từ ảnh (đúng ảnh người dùng báo lỗi 19/12/2026)
noRaw("bài chép từ ảnh", R`a) Áp dụng định lí Pythagore cho tam giác ABC vuông tại A, ta có:
BC^2 = AB^2 + AC^2 = 5^2 + 12^2 = 169, suy ra BC = 13 (cm).
Ta có \tan \widehat{ACB} = \frac{AB}{AC} = \frac{5}{12}, suy ra \widehat{ACB} \approx 23^\circ.
Tam giác ABC vuông tại A nên \cos C = \frac{AC}{BC}, suy ra BC \cdot \cos C = AC (1).
Vậy BC \cdot \sin C \cdot \cos C = AK .`, (r) => r.ok.length >= 5 && r.plain.length === 0 && r.fixed.includes("suy ra $BC \\cdot \\cos C = AC$ (1)") && r.fixed.includes("$BC \\cdot \\sin C \\cdot \\cos C = AK$ ."));
// 2. Nhận xét có gạch đầu dòng, in đậm
noRaw("nhận xét theo ý", R`**Chấm theo ý:**
- ✅ Tìm điều kiện x \ne 0: **0,25/0,25**
- ❌ Giải phương trình x^2 - 4 = 0: **0/0,5**`, (r) => r.fixed.includes("- ✅ Tìm điều kiện $x \\ne 0$") && r.fixed.includes("**0,25/0,25**"));
// 3. Nhãn a), b), danh sách, đơn vị
noRaw("nhãn và đơn vị", R`a) $x = 1$; b) 26 592 000\text{ đồng}; c) S = 12 cm^2`, (r) => r.fixed.startsWith("a) $x = 1$; b) ") && r.fixed.includes("\\mathrm{cm}^2"));
// 4. Số dấu $ lẻ (thiếu dấu đóng / thừa dấu)
noRaw("thiếu dấu $ đóng", R`Ta có $A = |\sqrt{3} - 2| + 2 = 4.`);
noRaw("thừa dấu $", R`Cho tam giác ABC có góc \widehat{A} = 30^\circ, AB = 6\text{ cm}$. Vẽ tia Bt sao cho \widehat{tBC} = 30^\circ.`, (r) => r.ok.length === 3 && r.ok.every((m) => !M.VN.test(m.replace(/\\text\{[^}]*\}/g, ""))));
// 5. "\\" và "\n" bị ghi thành chữ
noRaw("xuống dòng viết thành chữ", R`Ta có $x = 2$.\\Do đó $y = 3$.\nb) Tính tiếp`, (r) => r.fixed.includes("\nDo đó") && r.fixed.includes("\nb) Tính"));
noRaw("xuống dòng rồi tới lệnh trong hệ", R`$\begin{cases}a>0\\\Delta<0\end{cases}$`, (r) => r.fixed.includes("\\\\\\Delta"));
// 6. % trong công thức
noRaw("phần trăm", R`được $60%$ công việc`, (r) => r.ok.includes("60\\%"));
// 7. Công thức sai cú pháp: không vẽ được thì hiện dạng chữ dễ đọc
noRaw("công thức hỏng", R`Kết quả $\frac{1}{2 + \sqrt{x}$ và $\foo{x} \widehat{ABC}$`, (r) => r.plain.length === 2 && r.plain.some((p) => p.includes("∠ABC")) && r.plain.includes("1/(2 + √x)"));
// 8. Lệnh sót ngoài công thức mà bộ bọc bỏ qua
noRaw("lệnh sót ngoài công thức", R`Xét góc\widehat{ABC}và đường cao`);
// 9. Không được bọc nhầm chữ thường
for (const s of ["Vậy x = 2.", "a) Tính độ dài BC (cm).", "Xem file de_thi.pdf nhé", "Đổi 45 phút = 0,75 giờ"]) {
  const r = render(s);
  t("không bọc nhầm: " + s, r.ok.length === 0 && r.plain.length === 0, r.fixed);
}
// 9b. Công thức hoá học và đơn vị của môn KHTN
noRaw("phương trình hoá học không có $", R`Ta có \ce{Fe + 2HCl -> FeCl2 + H2 ^}, suy ra n = 0,1 mol và V = 2,479 lít.`, (r) => r.ok.length === 1 && r.ok[0].includes("FeCl2"));
noRaw("công thức hoá học trong câu", R`Chất $\ce{H2SO4}$ tác dụng với \ce{Al2O3}.`, (r) => r.ok.length === 2 && !r.plain.length);
noRaw("ion, điều kiện phản ứng", R`$\ce{CaCO3 ->[t^o] CaO + CO2 ^}$, ion $\ce{SO4^{2-}}$, $\ce{CH3COOH <=> CH3COO- + H+}$`, (r) => r.ok.length === 3 && !r.plain.length);
noRaw("độ C sau dấu cách nhỏ", R`Nước sôi ở $100\,^\circ\text{C}$, $R = 5\,\Omega$`, (r) => r.ok.length === 2 && !r.plain.length);
// 9c. Chữ đậm nằm giữa dấu < và > vẫn đậm
noRaw("đậm giữa hai dấu so sánh", "pH < 7 là **acid** (mạnh), pH = 7 **trung tính**, pH > 7 **base**", (r) => !r.text.includes("**") && r.text.includes("pH &lt; 7"));
// 9d. Phương trình hoá học dài: tách ở dấu + và mũi tên để xuống dòng được trên điện thoại, chất và điều kiện giữ nguyên
const BR = [
  [R`\ce{2CH3COOH + Na2CO3 -> 2CH3COONa + CO2 ^ + H2O}`, R`\ce{2CH3COOH}+\ce{Na2CO3}\;\allowbreak\ce{-> 2CH3COONa}+\ce{CO2 ^}+\ce{H2O}`],
  [R`\ce{CH3COOH + C2H5OH <=>[H2SO4\text{ đặc}][t^o] CH3COOC2H5 + H2O}`, R`\ce{CH3COOH}+\ce{C2H5OH}\;\allowbreak\ce{<=>[H2SO4\text{ đặc}][t^o] CH3COOC2H5}+\ce{H2O}`],
  [R`\ce{2H2 + O2 -> 2H2O}`, R`\ce{2H2 + O2 -> 2H2O}`], [R`n_{\ce{HCl}} = 0{,}2`, R`n_{\ce{HCl}} = 0{,}2`], [R`\ce{Fe + 2HCl -> FeCl2`, R`\ce{Fe + 2HCl -> FeCl2`],
];
for (const [a, b] of BR) t("xuống dòng " + a, M.breakable(a) === b, M.breakable(a));
// 10. Đổi sang chữ dễ đọc
const P = [[R`\frac{AB}{AC}`, "AB/AC"], [R`\widehat{ACB} \approx 23^\circ`, "∠ACB ≈ 23°"], [R`BC^2 = AB^2 + AC^2`, "BC² = AB² + AC²"],
  [R`\sqrt{x+1} \le \dfrac{a+b}{2}`, "√(x+1) ≤ (a+b)/2"], [R`x_1 + x_2 = \sqrt[3]{8}`, "x₁ + x₂ = ³√8"], [R`x \in \mathbb{R}, x \ne 2`, "x ∈ ℝ, x ≠ 2"],
  [R`\ce{2H2 + O2 -> 2H2O}`, "2H₂ + O₂ → 2H₂O"], [R`\ce{Ca(OH)2}`, "Ca(OH)₂"], [R`R = \rho \dfrac{l}{S}`, "R = ρ l/S"],
  [R`\begin{cases} x + y = 5 \\ 2x - y = 1 \end{cases}`, "{ x + y = 5 ; 2x - y = 1 }"]];
for (const [a, b] of P) t("toPlain " + a, M.toPlain(a) === b, M.toPlain(a) + " ≠ " + b);

// 11. Chữ AI đang viết dở (trả lời dần): cắt ở bất kì chỗ nào cũng không lộ mã, không thấy dấu $ hay ** lẻ
const FULL = [R`**Bước 1.** Điều kiện $x \ne 1$ và $x > 0$.
$$A = \frac{x+1}{\sqrt{x}} - \dfrac{2}{3}$$
Vậy **đáp số** là \(x = 2\) và \[y^2 = 4\] nhé.
- Ý một: $\ce{2H2 + O2 -> 2H2O}$`, R`Ta có góc \widehat{A} = 30^\circ nên BC^2 = 25 rồi suy ra BC = 5.
Kết luận: $BC = 5$ cm.`];
for (const [k, s] of FULL.entries()) {
  const bad = [];
  for (let i = 1; i <= s.length; i++) { const p = M.partial(s.slice(0, i)), r = render(p); if (RAW.test(r.text) || /\$|\*\*|\\/.test(r.text) || r.plain.length) bad.push(s.slice(Math.max(0, i - 25), i) + " → " + r.text.slice(-40)); }
  t(`viết dở đoạn ${k + 1}`, !bad.length, bad.slice(0, 3).join(" || "));
  t(`viết dở đoạn ${k + 1} vẫn hiện gần đủ`, M.partial(s.slice(0, s.indexOf("\n") + 1)).length >= s.indexOf("\n") - 2);
}

console.log(fail ? `${fail} ca sai.` : "Tất cả ca kiểm thử công thức đều đạt.");
process.exit(fail ? 1 : 0);
