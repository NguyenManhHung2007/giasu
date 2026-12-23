// Kiểm tra câu hỏi do AI tạo trước khi đưa cho học sinh/lưu vào kho.
// - Sửa vài lệnh LaTeX "bịa" hay gặp ở model nhẹ (\raiz → \sqrt, \rox → \approx).
// - Loại câu có lệnh LaTeX lạ (KaTeX sẽ hiện chữ đỏ), lời giải tự sửa giữa chừng, hoặc đáp án mâu thuẫn với lời giải.
const ALIAS = { raiz: "sqrt", rox: "approx", aprox: "approx", approxeq: "approx", can: "sqrt", sqr: "sqrt", rarr: "rightarrow", Rarr: "Rightarrow", dfracc: "dfrac" };
const OK = new Set(("begin end frac dfrac tfrac sqrt cdot times div le ge leq geq neq ne pi alpha beta gamma Delta delta epsilon varepsilon theta lambda mu sigma omega phi varphi rho tau " +
  "text textbf textit mathrm mathbf left right big Big bigg Rightarrow Leftrightarrow Leftarrow rightarrow leftarrow leftrightarrow to mapsto iff implies pm mp infty circ angle triangle " +
  "widehat overline underline overrightarrow xrightarrow ce Omega eta Phi Psi rightleftharpoons uparrow downarrow mathcal textsubscript textsuperscript sin cos tan cot log ln in notin subset subseteq supset mathbb quad qquad approx perp parallel cup cap emptyset varnothing cdots ldots dots vdots " +
  "hat vec max min sim simeq cong equiv sum prod int lt gt forall exists not neg wedge vee setminus mid nmid backslash displaystyle boxed square blacksquare checkmark star bullet " +
  "hline cline hspace vspace stackrel overset underset frown smile degree prime percent colon cases array matrix pmatrix bmatrix aligned align lfloor rfloor lceil rceil langle rangle " +
  "lbrace rbrace odot oplus ominus otimes ast bot top vartriangle triangledown measuredangle sphericalangle widetilde tilde bar dot ddot unicode lVert rVert Vert vert").split(" "));

function fixStr(s) {
  return String(s ?? "")
    // JSON "\t", "\f", "\b", "\r", "\n" nuốt mất dấu \ của \text, \frac, \begin, \right, \neq…
    .replace(/\x08/g, "\\b").replace(/\x0c/g, "\\f").replace(/\r(?=[a-zA-Z])/g, "\\r").replace(/\t(?=[a-zA-Z])/g, "\\t")
    .replace(/\n(?=(eq|leq|geq|ot|otin|abla|mid)(?![a-zA-Z]))/g, "\\n")
    .replace(/\\([a-zA-Z]+)/g, (m, c) => (ALIAS[c] ? "\\" + ALIAS[c] : m))
    .replace(/^\s*(Chào em|Chào bạn|Xin chào)[,!.]\s*/i, "");
}
const badCmd = (s) => [...String(s).matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]).find((c) => !OK.has(c));
const RETHINK = /(Ơ,|từ từ|chờ (chút|đã)|khoan đã|sửa lại|nhầm|tính lại|xem lại|à không|hmm|wait)/i;

export function checkQuestions(items) {
  const good = [], rejected = [];
  for (const q0 of Array.isArray(items) ? items : []) {
    const q = { ...q0, question: fixStr(q0.question), solution: fixStr(q0.solution), answer: fixStr(q0.answer), choices: (q0.choices || []).map(fixStr) };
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
    } else q.choices = [];
    (why ? rejected : good).push(why ? { q, why } : q);
  }
  return { good, rejected };
}
