// Chuẩn hoá công thức trong chữ trước khi hiển thị (dùng chung cho mọi chỗ gọi md()).
// AI hay trả LaTeX "trần" lẫn trong câu tiếng Việt, không có dấu $, ví dụ khi chép lại bài làm từ ảnh:
//   "Ta có \tan \widehat{ACB} = \frac{AB}{AC}, suy ra BC^2 = 169"
// fixTex() tìm các đoạn công thức đó và bọc $...$ để KaTeX vẽ, phần chữ thường giữ nguyên.
// Chạy được cả trên trình duyệt (window.MathText) lẫn Node (require) để kiểm tra kho câu hỏi.
(function (root) {
  const VN = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const TEXCMD = "begin|end|frac|dfrac|tfrac|sqrt|cdot|times|div|le|ge|leq|geq|neq|ne|pi|alpha|beta|gamma|Delta|delta|text|textbf|left|right|Rightarrow|Leftrightarrow|Leftarrow|iff|implies|pm|mp|infty|circ|angle|triangle|widehat|overline|sin|cos|tan|cot|in|notin|mathbb|quad|qquad|approx|perp|parallel|cup|cap|emptyset|varnothing|cdots|ldots|dots|hat|vec|log|max|min|sim|equiv|over|limits|sum|prod|int|lt|gt|ce|rightarrow|xrightarrow|Omega|rho|lambda|mathrm|%";
  const FN = /^(sin|cos|tan|cot|tg|cotg|log|ln|max|min|lim)$/;
  // Đoạn đã là công thức: $$..$$, $..$, \(..\), \[..\]
  const MATH = /\$\$[\s\S]+?\$\$|\$[^$]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g;
  const ENV = /\\begin\{([a-zA-Z*]+)\}[\s\S]*?\\end\{\1\}/g;
  const noText = (t) => t.replace(/\\(text|mathrm|mbox|textbf|textit)\{[^{}]*\}/g, "");

  // Tách thành từ, giữ nguyên khoảng trắng. Ngoặc {...} và \begin{..}..\end{..} được gộp thành một từ dù có dấu cách bên trong.
  function tokens(s) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      if (/\s/.test(s[i])) {
        let j = i;
        while (j < s.length && /\s/.test(s[j])) j++;
        out.push({ ws: true, s: s.slice(i, j) });
        i = j;
        continue;
      }
      let j = i, depth = 0;
      while (j < s.length) {
        const c = s[j];
        if (c === "\\") {
          const m = /^\\begin\{([a-zA-Z*]+)\}/.exec(s.slice(j, j + 40));
          if (m) {
            const endTag = "\\end{" + m[1] + "}", e = s.indexOf(endTag, j);
            if (e > 0) { j = e + endTag.length; continue; }
          }
          j += 2; // \{ \, \\ và chữ cái đầu của lệnh
          continue;
        }
        if (c === "{") depth++;
        else if (c === "}") depth = Math.max(0, depth - 1);
        else if (depth === 0 && /\s/.test(c)) break;
        j++;
      }
      if (depth > 0) { // ngoặc không đóng: cắt ở khoảng trắng đầu tiên
        j = i;
        while (j < s.length && !/\s/.test(s[j])) j++;
      }
      out.push({ s: s.slice(i, j) });
      i = j;
    }
    return out;
  }

  // "strong": chắc chắn là công thức (có lệnh \..., ^, _, {}); "neutral": số, phép toán, tên điểm AB, biến x;
  // "text": chữ thường (tiếng Việt, đơn vị cm, nhãn a) (1), gạch đầu dòng...).
  function kind(t, lineStart, open) {
    if (!t || /^[.,;:!?…]+$/.test(t)) return "text";
    if (lineStart && /^([-*+•]|#+|\d+\.)$/.test(t)) return "text"; // - * ## 1.
    if (open <= 0 && /^([a-zA-Z]|\d{1,2}[a-z]?)\)$/.test(t)) return "text"; // nhãn a) 1c) (không phải dấu đóng ngoặc)
    if (/\*\*|__|`|https?:|www\.|\]\(|@@M|<|>{2}/.test(t)) return "text";
    const bare = noText(t);
    if (VN.test(bare)) return "text";
    if (/\\[a-zA-Z]|[\^_{}]/.test(t)) {
      let out = bare.replace(/\\[a-zA-Z]+/g, " ");
      for (let k = 0; k < 4; k++) out = out.replace(/\{[^{}]*\}/g, " ");
      const words = out.match(/[a-z]{3,}/g) || [];
      return words.some((w) => !FN.test(w)) ? "text" : "strong";
    }
    if (/^\(\d+\)$/.test(t)) return "text"; // nhãn (1), (2)
    if (!/^[A-Za-z0-9()[\]|+\-−–=<>≤≥≠≈×·÷*/'.,:;%°√π∞!]+$/.test(t)) return "text";
    const letters = t.match(/[A-Za-z]+/g) || [];
    for (const w of letters) {
      if (w.length < 2 || FN.test(w) || /^[A-Z]+$/.test(w)) continue; // x, sin, AB, ABC
      if (/^[a-zA-Z]+$/.test(t)) return "text"; // từ thuần chữ: ra, cm, Ta, Do
      if (/[a-z]{3,}/.test(w)) return "text";
    }
    return "neutral";
  }

  // Làm đẹp đoạn công thức vừa tự bọc: đơn vị, dấu nhân, dấu trừ, chỉ số nhiều chữ, số có dấu phẩy thập phân.
  function tidy(m) {
    return m
      .replace(/(\d)\s*(cm|mm|dm|km|m)(?=\^[23])/g, "$1\\,\\mathrm{$2}")
      .replace(/\((cm|mm|dm|km|m)(?=\^[23])/g, "(\\mathrm{$1}")
      .replace(/(^|[^\\a-zA-Z])(sin|cos|tan|cot)(?![a-zA-Z])/g, "$1\\$2 ")
      .replace(/_([A-Za-z]{2,}|\d{2,})(?![A-Za-z0-9])/g, "_{$1}")
      .replace(/–|−/g, "-").replace(/·/g, "\\cdot ").replace(/×/g, "\\times ").replace(/÷/g, "\\div ")
      .replace(/(\d),(?=\d)/g, "$1{,}")
      .replace(/(\d) (?=\d{3}(?!\d))/g, "$1\\,");
  }

  function wrapPlain(s) {
    // "\\" (xuống dòng của LaTeX) nằm ngoài công thức → xuống dòng thật
    if (s.includes("\\\\")) {
      let out = "", last = 0, m;
      ENV.lastIndex = 0;
      while ((m = ENV.exec(s))) { out += s.slice(last, m.index).replace(/\\\\ ?/g, "\n") + m[0]; last = m.index + m[0].length; }
      s = out + s.slice(last).replace(/\\\\ ?/g, "\n");
    }
    if (s.includes("$") || !/\\[a-zA-Z]|\^|_/.test(s)) return s;
    const tk = tokens(s);
    let out = "", run = [], lineStart = true, open = 0;
    const flush = () => {
      if (run.length) {
        const m = run.map((x) => x.s).join("");
        out += run.some((x) => x.k === "strong") ? "$" + mend(tidy(m)) + "$" : m;
      }
      run = []; open = 0;
    };
    const closeRun = () => { // trả lại khoảng trắng ở cuối run ra ngoài công thức
      let tail = "";
      while (run.length && run[run.length - 1].ws) tail = run.pop().s + tail;
      flush();
      out += tail;
    };
    for (const x of tk) {
      if (x.ws) {
        if (x.s.includes("\n")) { closeRun(); out += x.s; lineStart = true; }
        else if (run.length) run.push(x);
        else out += x.s;
        continue;
      }
      let core = x.s, trail = "";
      const p = /[.,;:!?…]+$/.exec(core);
      if (p && p.index > 0 && core[p.index - 1] !== "\\") { core = core.slice(0, p.index); trail = p[0]; }
      const k = kind(core, lineStart, open);
      lineStart = false;
      if (k === "text") { closeRun(); out += x.s; continue; }
      open += (core.match(/[([]/g) || []).length - (core.match(/[)\]]/g) || []).length;
      if (trail && open > 0 && /^[,;]$/.test(trail)) { core += trail; trail = ""; } // dấu phẩy trong ngoặc: (6, 8)
      run.push({ s: core, k });
      if (trail) { closeRun(); out += trail; }
    }
    closeRun();
    return out;
  }

  // Số dấu $ lẻ (thiếu một dấu mở/đóng): thêm $ ở cuối nếu phần đuôi là công thức, không thì bỏ dấu $ thừa
  // (chọn dấu bỏ đi sao cho không có chữ tiếng Việt bị kẹp trong công thức).
  function balance(s) {
    if (s.includes("$$")) return s;
    const pos = [];
    for (let i = 0; i < s.length; i++) if (s[i] === "$" && !/(^|[^\\])(\\\\)*\\$/.test(s.slice(Math.max(0, i - 8), i))) pos.push(i); // "\$" là dấu $ thường, "\\$" thì không
    if (pos.length % 2 === 0) return s;
    const last = pos[pos.length - 1], tail = s.slice(last + 1);
    if (!VN.test(noText(tail)) && /\\[a-zA-Z]|[\^_=]/.test(tail)) return s.replace(/(\s*)$/, "$$$1");
    const vnIn = (seg) => (noText(seg).match(new RegExp(VN.source, "gi")) || []).length;
    const score = (t) => (t.match(/\$[^$]*\$/g) || []).reduce((a, seg) => a + vnIn(seg) * 10 + (/[A-Za-z0-9\\]/.test(seg) ? 0 : 5), 0);
    let best = s, bestScore = Infinity;
    for (let k = pos.length - 1; k >= 0; k--) {
      const t = s.slice(0, pos[k]) + s.slice(pos[k] + 1), sc = score(t);
      if (sc < bestScore) { best = t; bestScore = sc; }
    }
    return best;
  }

  // Trong công thức: "60%" (% là chú thích của LaTeX) và "25\\,^\\circ C" (KaTeX báo lỗi khi mũ đứng ngay sau dấu cách nhỏ)
  const mend = (m) => m.replace(/(^|[^\\])%/g, "$1\\%").replace(/(\\[,;:! ])\s*\^/g, "$1{}^");

  function autoWrap(s) {
    s = balance(s);
    const parts = [];
    let last = 0, m;
    MATH.lastIndex = 0;
    while ((m = MATH.exec(s))) {
      parts.push(wrapPlain(s.slice(last, m.index)), mend(m[0]));
      last = m.index + m[0].length;
    }
    parts.push(wrapPlain(s.slice(last)));
    // Không để hai công thức dính nhau thành "$$" (sẽ bị hiểu nhầm là công thức riêng dòng)
    return parts.reduce((a, p) => a + (a.endsWith("$") && p.startsWith("$") ? " " : "") + p, "");
  }

  // Sửa các lỗi LaTeX hay gặp trong chữ do AI sinh ra:
  // - JSON "\b", "\f", "\t", "\r" bị hiểu thành ký tự điều khiển (\begin → backspace + "egin")
  // - Dấu \ bị nhân đôi (\\begin, \\frac) làm KaTeX hiện "begincases"
  // - "\n" bị ghi thành chữ, "\\" dùng để xuống dòng ngoài công thức
  // - Công thức thiếu dấu $ (cả chuỗi là công thức, hoặc công thức lẫn trong câu tiếng Việt), số dấu $ bị lẻ
  function fixTex(s) {
    s = String(s ?? "")
      .replace(/\x08/g, "\\b").replace(/\x0c/g, "\\f").replace(/\r(?=[a-zA-Z])/g, "\\r").replace(/\t(?=[a-zA-Z])/g, "\\t")
      .replace(new RegExp("\\\\+(?=(" + TEXCMD + ")(?![a-zA-Z]))", "g"), (m) => (m.length % 2 ? m : m.slice(1)))
      .replace(/\\n(?!(Rightarrow|Leftarrow|Leftrightarrow))(?=\*\*|\s|$|\$|[A-ZĐ0-9(\-]|[a-h]\))/g, "\n");
    if (!s.includes("$") && !/\\\(|\\\[/.test(s) && /\\[a-zA-Z]+|\^\{|_\{/.test(s) && !VN.test(s) && !/\n/.test(s.trim())) return "$" + mend(s) + "$";
    return autoWrap(s);
  }

  // Lớp chặn cuối: công thức KaTeX không vẽ được (AI viết sai cú pháp) thì đổi sang chữ thường dễ đọc
  // (a/b, √x, ∠ACB, x², ≤...) thay vì hiện mã LaTeX đỏ.
  const SYM = {
    cdot: "·", cdotp: "·", times: "×", div: ":", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈", pm: "±", mp: "∓",
    infty: "∞", pi: "π", alpha: "α", beta: "β", gamma: "γ", Delta: "Δ", delta: "δ", varphi: "φ", phi: "φ", Omega: "Ω", rho: "ρ", eta: "η", theta: "θ", Lambda: "Λ", omega: "ω", lambda: "λ", mu: "μ",
    angle: "∠", triangle: "△", perp: "⊥", parallel: "∥", in: "∈", notin: "∉", subset: "⊂", cup: "∪", cap: "∩", emptyset: "∅", varnothing: "∅",
    Rightarrow: "⇒", implies: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔", iff: "⇔", rightarrow: "→", to: "→", sim: "∼", equiv: "≡", circ: "°", degree: "°",
    ldots: "…", cdots: "…", dots: "…", quad: "  ", qquad: "    ", lt: "<", gt: ">", sin: "sin ", cos: "cos ", tan: "tan ", cot: "cot ", log: "log ", backslash: "\\",
  };
  const BB = { R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ" };
  const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", n: "ⁿ", "°": "°" };
  const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎" };
  const ARG = "\\{((?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*)\\}"; // {…} lồng tối đa 3 tầng
  const wrapIf = (x) => (/^[\w.,′]+$|^\(.*\)$/.test(x.trim()) ? x.trim() : "(" + x.trim() + ")");
  function script(x, map, mark) {
    if (x === "°") return "°";
    return [...x].every((c) => map[c]) ? [...x].map((c) => map[c]).join("") : mark + wrapIf(x);
  }
  // \\ce{2H2 + O2 -> 2H2O} → 2H₂ + O₂ → 2H₂O
  const chem = (x) => x.replace(/<=>/g, "⇌").replace(/->(\[[^\]]*\])*/g, "→").replace(/\s[\^](?=\s|$)/g, "↑").replace(/\sv(?=\s|$)/g, "↓")
    .replace(/([A-Za-z)\]])(\d+)/g, (_, a, n) => a + [...n].map((c) => SUB[c]).join(""));
  function toPlain(tex) {
    let s = String(tex ?? "").replace(new RegExp("\\\\ce\\s*" + ARG, "g"), (_, a) => chem(a));
    const miss = (s.match(/(^|[^\\]){/g) || []).length - (s.match(/(^|[^\\])}/g) || []).length;
    if (miss > 0) s += "}".repeat(miss); // thiếu ngoặc đóng: đóng ở cuối
    for (let k = 0; k < 6; k++) {
      const before = s;
      s = s
        .replace(new RegExp("\\\\(?:text|textbf|textit|mathrm|mbox|operatorname|boldsymbol|mathbf)\\s*" + ARG, "g"), "$1")
        .replace(new RegExp("\\\\mathbb\\s*" + ARG, "g"), (_, a) => BB[a.trim()] || a)
        .replace(new RegExp("\\\\[dt]?frac\\s*" + ARG + "\\s*" + ARG, "g"), (_, a, b) => wrapIf(a) + "/" + wrapIf(b))
        .replace(new RegExp("\\\\sqrt\\s*\\[([^\\]]*)\\]\\s*" + ARG, "g"), (_, n, a) => script(n, SUP, "") + "√" + wrapIf(a))
        .replace(new RegExp("\\\\sqrt\\s*" + ARG, "g"), (_, a) => "√" + wrapIf(a))
        .replace(new RegExp("\\\\(?:widehat|hat)\\s*" + ARG, "g"), "∠$1")
        .replace(new RegExp("\\\\(?:overline|bar|vec|overrightarrow)\\s*" + ARG, "g"), "$1")
        .replace(/\^\s*\\circ/g, "°")
        .replace(new RegExp("\\^\\s*" + ARG, "g"), (_, a) => script(a, SUP, "^"))
        .replace(/\^\s*([0-9a-zA-Z])/g, (_, a) => script(a, SUP, "^"))
        .replace(new RegExp("_\\s*" + ARG, "g"), (_, a) => script(a, SUB, "_"))
        .replace(/_\s*([0-9])/g, (_, a) => SUB[a]);
      if (s === before) break;
    }
    return s
      .replace(/\\begin\{[a-zA-Z*]+\}(\{[^}]*\})?/g, "\u0001").replace(/\\end\{[a-zA-Z*]+\}/g, "\u0002")
      .replace(/\\\\/g, "; ").replace(/&/g, "")
      .replace(/\\(left|right|big|Big|bigg|Bigg)\b\s*\.?/g, "")
      .replace(/\\([{}%$#&_])/g, "$1").replace(/\\[,;:! ]/g, " ")
      .replace(/\\([a-zA-Z]+)/g, (_, c) => SYM[c] ?? c)
      .replace(/[{}]/g, "").replace(/\u0001/g, "{ ").replace(/\u0002/g, " }")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
  }

  // Chữ AI đang viết dở: chỉ giữ phần hiện được ngay. Công thức chưa viết xong (chưa có dấu $ đóng) thì chờ,
  // để học sinh không thấy mã LaTeX nhấp nháy; chữ đậm chưa đóng thì tạm đóng.
  function partial(text) {
    let s = String(text ?? "").replace(/@@?M?\d*$/, "");
    const CLOSE = { "$$": "$$", "$": "$", "\\[": "\\]", "\\(": "\\)" };
    let from = 0; // đầu phần chữ thường sau công thức cuối cùng
    for (let i = 0; i < s.length; ) {
      if (s[i] === "\\" && (s[i + 1] === "$" || s[i + 1] === "\\")) { i += 2; continue; }
      const open = s.startsWith("$$", i) ? "$$" : s[i] === "$" ? "$" : s.startsWith("\\[", i) || s.startsWith("\\(", i) ? s.slice(i, i + 2) : "";
      if (!open) { i++; continue; }
      let end = s.indexOf(CLOSE[open], i + open.length);
      while (open === "$" && end > 0 && s[end - 1] === "\\") end = s.indexOf("$", end + 1);
      if (end < 0) { s = s.slice(0, i); break; }
      i = from = end + CLOSE[open].length;
    }
    // Lệnh LaTeX trần (AI quên dấu $) ở dòng đang viết: chờ hết dòng mới hiện
    const nl = s.lastIndexOf("\n") + 1;
    const at = Math.max(nl, from), k = s.slice(at).search(/\\|[\^_]\S*$|\{/);
    if (k >= 0) s = s.slice(0, s.slice(0, at + k).search(/\S*$/));
    s = s.replace(/[*_`#~]+$/, "");
    const last = s.slice(s.lastIndexOf("\n") + 1);
    return (last.split("**").length - 1) % 2 ? s.trimEnd() + "**" : s;
  }

  // Phương trình hoá học dài: \ce{} là một khối liền nên tràn khỏi màn hình điện thoại. Tách ở dấu + và mũi tên để được xuống dòng.
  function breakable(tex) {
    const at = tex.indexOf("\\ce{");
    if (at < 0) return tex;
    let i = at + 4, depth = 1, sq = 0, body = "";
    for (; i < tex.length; i++) {
      const c = tex[i];
      if (c === "{") depth++;
      if (c === "}" && !--depth) break;
      if (c === "[") sq++;
      if (c === "]") sq--;
      if (depth === 1 && !sq && c === " ") {
        if (tex.startsWith(" + ", i)) { body += "}+\\ce{"; i += 2; continue; }
        if (/^ (->|<=>|<-)[[ ]/.test(tex.slice(i, i + 6))) { body += "}\\;\\allowbreak\\ce{"; continue; }
      }
      body += c;
    }
    if (depth) return tex; // thiếu ngoặc đóng: để nguyên
    return tex.slice(0, at + 4) + (i - at > 24 ? body : tex.slice(at + 4, i)) + "}" + breakable(tex.slice(i + 1));
  }

  const api = { fixTex, autoWrap, toPlain, partial, breakable, VN };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MathText = api;
})(this);
