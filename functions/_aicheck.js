import { badAnswer, normDS, normMCQ, toNum } from "./_qtype.js";
// Kiểm tra câu hỏi do AI tạo trước khi đưa cho học sinh/lưu vào kho.
// - Sửa vài lệnh LaTeX "bịa" hay gặp ở model nhẹ (\raiz → \sqrt, \rox → \approx).
// - Loại câu có lệnh LaTeX lạ (KaTeX sẽ hiện chữ đỏ), lời giải tự sửa giữa chừng, hoặc đáp án mâu thuẫn với lời giải.
const ALIAS = { raiz: "sqrt", rox: "approx", aprox: "approx", approxeq: "approx", can: "sqrt", sqr: "sqrt", rarr: "rightarrow", Rarr: "Rightarrow", dfracc: "dfrac" };
const OK = new Set(("begin end frac dfrac tfrac sqrt cdot times div le ge leq geq neq ne pi alpha beta gamma Delta delta epsilon varepsilon theta lambda mu sigma omega phi varphi rho tau " +
  "text textbf textit mathrm mathbf left right big Big bigg Rightarrow Leftrightarrow Leftarrow rightarrow leftarrow leftrightarrow to mapsto iff implies pm mp infty circ angle triangle " +
  "widehat overline underline overrightarrow xrightarrow ce Omega eta Phi Psi rightleftharpoons uparrow downarrow mathcal textsubscript textsuperscript sin cos tan cot log ln in notin subset subseteq supset mathbb quad qquad approx perp parallel cup cap emptyset varnothing cdots ldots dots vdots " +
  "hat vec max min sim simeq cong equiv sum prod int lt gt forall exists not neg wedge vee setminus mid nmid backslash displaystyle boxed square blacksquare checkmark star bullet " +
  "hline cline hspace vspace stackrel overset underset frown smile degree prime percent colon cases array matrix pmatrix bmatrix aligned align lfloor rfloor lceil rceil langle rangle " +
  "lbrace rbrace odot oplus ominus otimes ast bot top vartriangle triangledown measuredangle sphericalangle widetilde tilde bar dot ddot unicode lVert rVert Vert vert " +
  // Toán cấp 3
  "iint oint binom dbinom tbinom limits nolimits log lg exp max arcsin arccos arctan sinh cosh deg det gcd operatorname vec overrightarrow overleftarrow prod bigcup bigcap complement nabla partial " +
  "xi zeta kappa Gamma Theta Lambda Sigma Pi Xi alpha nsubseteq subsetneq supseteq nexists implies impliedby longrightarrow Longrightarrow Longleftrightarrow nearrow searrow swarrow nwarrow " +
  "mathrm mathop mathstrut phantom vphantom hphantom substack boldsymbol bm lvert rvert mathopen mathclose middle Bigg bigl bigr Bigl Bigr textcolor color cfrac smash").split(" "));

function fixStr(s) {
  return String(s ?? "")
    // JSON "\t", "\f", "\b", "\r", "\n" nuốt mất dấu \ của \text, \frac, \begin, \right, \neq…
    .replace(/\x08/g, "\\b").replace(/\x0c/g, "\\f").replace(/\r(?=[a-zA-Z])/g, "\\r").replace(/\t(?=[a-zA-Z])/g, "\\t")
    .replace(/\n(?=(eq|leq|geq|ot|otin|abla|mid)(?![a-zA-Z]))/g, "\\n")
    .replace(/\\([a-zA-Z]+)/g, (m, c) => (ALIAS[c] ? "\\" + ALIAS[c] : m))
    .replace(/^\s*(Chào em|Chào bạn|Xin chào)[,!.]\s*/i, "");
}
const badCmd = (s) => [...String(s).matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]).find((c) => !OK.has(c));
// Phương án chỉ có công thức mà AI quên dấu $ thì thêm vào
const wrap = (c) => (/\\[a-zA-Z]/.test(c) && !c.includes("$") && !/[À-ỹ]/.test(c) ? "$" + c.trim() + "$" : c);
const RETHINK =/(Ơ,|từ từ|chờ (chút|đã)|khoan đã|sửa lại|nhầm|tính lại|xem lại|à không|hmm|wait)/i;

export function checkQuestions(items) {
  const good = [], rejected = [];
  for (const q0 of Array.isArray(items) ? items : []) {
    const q = { ...q0, question: fixStr(q0.question), solution: fixStr(q0.solution), answer: fixStr(q0.answer), choices: (q0.choices || []).map((c) => wrap(fixStr(c))) };
    let why = "";
    const all = [q.question, q.solution, q.answer, ...q.choices].join(" ");
    if (!q.question || !q.solution) why = "thiếu đề hoặc lời giải";
    else if (badCmd(all)) why = "lệnh LaTeX lạ \\" + badCmd(all);
    else if (RETHINK.test(q.solution)) why = "lời giải tự sửa giữa chừng";
    else if (q.type === "trac_nghiem") {
      q.answer = String(q.answer).trim().replace(/^[^A-D]*([A-D]).*$/s, "$1");
      const picks = [...q.solution.matchAll(/(?:chọn|đáp án|phương án)\s*(?:đúng\s*(?:là)?\s*)?:?\s*\**([A-D])\b/gi)].map((m) => m[1].toUpperCase());
      if (q.choices.length !== 4 || !/^[A-D]$/.test(q.answer)) why = "trắc nghiệm không đủ 4 phương án";
      else if (new Set(q.choices.map((c) => c.trim())).size < 4) why = "phương án trùng nhau";
      else if (picks.length && picks[picks.length - 1] !== q.answer) why = "đáp án mâu thuẫn với lời giải";
    } else if (q.type === "dung_sai" || q.type === "tra_loi_ngan") {
      if (q.type === "dung_sai") q.answer = normDS(q.answer);
      else { q.choices = []; const n = toNum(q.answer); if (n !== null) q.answer = String(q.answer).replace(/[$\s]/g, "").replace(/\{,\}/g, ",").replace(".", ","); }
      why = badAnswer(q);
    } else q.choices = [];
    (why ? rejected : good).push(why ? { q, why } : q);
  }
  return { good, rejected };
}

/* Toán cấp 3: cho AI giải lại độc lập các câu vừa tạo (không cho xem đáp án của câu trắc nghiệm, đúng/sai, trả lời ngắn;
   câu tự luận thì cho xem đáp số để đối chiếu), rồi chỉ giữ câu mà hai lần giải khớp nhau. ask(prompt, schema) gọi Gemini. */
export async function doubleCheck(items, ask) {
  if (items.length > 2) { // chia nhóm 2 câu, hỏi song song: nhanh hơn nhiều so với gửi cả loạt; nhóm nào lỗi mạng thì bỏ nhóm đó
    const packs = []; for (let i = 0; i < items.length; i += 2) packs.push(items.slice(i, i + 2));
    const done = await Promise.allSettled(packs.map((p) => doubleCheck(p, ask))), ok = done.filter((r) => r.status === "fulfilled");
    if (!ok.length) throw done[0].reason;
    return ok.flatMap((r) => r.value);
  }
  if (!items.length) return [];
  const list = items.map((q, i) => {
    let s = `### Câu ${i} (${{ trac_nghiem: "trắc nghiệm", dung_sai: "đúng/sai từng ý", tra_loi_ngan: "trả lời ngắn", tu_luan: "tự luận" }[q.type]})\n${q.question}`;
    if (q.type === "trac_nghiem") s += "\n" + q.choices.map((c, k) => `${"ABCD"[k]}. ${c}`).join("\n");
    if (q.type === "dung_sai") s += "\n" + q.choices.map((c, k) => `${"abcd"[k]}) ${c}`).join("\n");
    if (q.type === "tu_luan") s += `\nĐáp số cần kiểm tra: ${q.answer || q.solution}`;
    return s;
  }).join("\n\n");
  const out = await ask(
    "Giải độc lập từng câu dưới đây thật cẩn thận, kiểm tra lại kết quả bằng cách thứ hai (thay số, đếm trực tiếp, tọa độ). " +
    "Với mỗi câu trả về index, ket_qua và de_dung. ket_qua: trắc nghiệm ghi A/B/C/D; đúng/sai ghi 4 ký tự D hoặc S theo thứ tự a, b, c, d (vd DSSD); trả lời ngắn ghi con số đã làm tròn theo yêu cầu; tự luận ghi DUNG nếu đáp số cần kiểm tra đúng và đủ, ngược lại ghi SAI. " +
    "de_dung = false nếu đề thiếu dữ kiện, mâu thuẫn, có hai phương án cùng đúng hoặc không phương án nào đúng.\n\n" + list,
    { type: "ARRAY", items: { type: "OBJECT", properties: { index: { type: "INTEGER" }, ket_qua: { type: "STRING" }, de_dung: { type: "BOOLEAN" } }, required: ["index", "ket_qua", "de_dung"] } });
  const by = new Map((Array.isArray(out) ? out : []).map((r) => [r.index, r]));
  return items.filter((q, i) => {
    const r = by.get(i);
    if (!r || !r.de_dung) return false;
    if (q.type === "trac_nghiem") return normMCQ(r.ket_qua) === normMCQ(q.answer);
    if (q.type === "dung_sai") return normDS(r.ket_qua) === normDS(q.answer);
    if (q.type === "tra_loi_ngan") { const a = toNum(r.ket_qua), b = toNum(q.answer); return a !== null && b !== null && Math.abs(a - b) < 1e-6; }
    return !/sai/i.test(r.ket_qua);
  });
}
