/* Ba dạng câu chấm tự động của đề thi tốt nghiệp THPT: trắc nghiệm 4 phương án, đúng/sai 4 ý, trả lời ngắn.
   Câu trả lời lưu thành một chuỗi: "B", "DS-D" (dấu - là ý bỏ trống), "2,5". Máy chủ chấm bằng functions/_qtype.js;
   scripts/test_qtypes.mjs kiểm tra hai bên hiểu giống nhau. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NAME = { trac_nghiem: "Trắc nghiệm", dung_sai: "Đúng/Sai", tra_loi_ngan: "Trả lời ngắn", tu_luan: "Tự luận" };
  const isAuto = (q) => (q.type === "trac_nghiem" || q.type === "dung_sai" ? !!q.choices?.length : q.type === "tra_loi_ngan");
  const normMCQ = (s) => String(s ?? "").trim().toUpperCase().replace(/[^A-D]/g, "").slice(0, 1);
  const normDS = (s) => {
    const t = String(s ?? "").normalize("NFC").replace(/đúng/gi, "D").replace(/sai/gi, "S").replace(/[a-d]\s*[).:]/gi, " ").replace(/đ/gi, "D").toUpperCase().replace(/[^DS_-]/g, "").replace(/_/g, "-");
    return /[DS]/.test(t) ? (t + "----").slice(0, 4) : "";
  };
  function toNum(s) {
    const t = String(s ?? "").replace(/[$\s\u00a0]/g, "").replace(/\{,\}/g, ",").replace(/[−–]/g, "-").replace(/^\+/, "").replace(/\\d?frac\{(-?\d+)\}\{(\d+)\}/, "$1/$2");
    const f = t.match(/^(-?\d+)\/(\d+)$/);
    if (f) return +f[2] ? f[1] / f[2] : null;
    return /^-?\d+([.,]\d+)?$/.test(t) ? +t.replace(",", ".") : null;
  }
  const sameShort = (a, b) => {
    const x = toNum(a), y = toNum(b);
    if (x !== null && y !== null) return Math.abs(x - y) < 1e-9;
    const n = (s) => String(s ?? "").replace(/[$\s]/g, "").toLowerCase();
    return !!n(a) && n(a) === n(b);
  };
  // Câu đúng hết chưa (để tô màu, đếm); điểm thật do máy chủ tính
  const right = (q, a) => (q.type === "dung_sai" ? normDS(a) === normDS(q.answer) : q.type === "tra_loi_ngan" ? sameShort(a, q.answer) : !!normMCQ(a) && normMCQ(a) === normMCQ(q.answer));
  // Đã trả lời đủ chưa (câu đúng/sai phải chọn đủ 4 ý)
  const filled = (q, a) => (q.type === "dung_sai" ? /^[DS]{4}$/.test(String(a || "")) : !!String(a || "").trim());
  const DS_WORD = { D: "Đúng", S: "Sai", "-": "chưa chọn" };
  // Đáp án viết cho người đọc
  const answerText = (q) => (q.type === "dung_sai" ? [...normDS(q.answer)].map((c, i) => `${"abcd"[i]}) ${DS_WORD[c]}`).join(", ") : String(q.answer || ""));

  // Ô trả lời. key: khoá của câu trong đề (để trống nếu trang chỉ có một câu)
  function inputHTML(q, val = "", key = "", mdi = esc) {
    const k = `data-key="${esc(key)}"`;
    if (q.type === "dung_sai") {
      const v = normDS(val) || "----";
      return `<div class="ds" ${k} data-val="${v}">${q.choices.map((c, i) => `<div class="dsr"><span class="L">${"abcd"[i]})</span><span class="md">${mdi(c)}</span><span class="dsb" role="group" aria-label="Ý ${"abcd"[i]}">${["D", "S"].map((x) => `<button type="button" data-i="${i}" data-v="${x}" class="${v[i] === x ? "sel" : ""}" aria-pressed="${v[i] === x}">${DS_WORD[x]}</button>`).join("")}</span></div>`).join("")}</div>`;
    }
    if (q.type === "tra_loi_ngan") return `<label class="tln"><span>Đáp số</span><input type="text" ${k} value="${esc(val)}" maxlength="12" autocomplete="off" inputmode="text" placeholder="vd 2,5"></label>`;
    if (q.type === "trac_nghiem" && q.choices?.length) return `<div class="choices" ${k}>${q.choices.map((c, i) => { const L = "ABCD"[i]; return `<button type="button" class="choice${val === L ? " sel" : ""}" data-key="${esc(key)}" data-l="${L}"><span class="L">${L}.</span><span class="md">${mdi(c)}</span></button>`; }).join("")}</div>`;
    return "";
  }
  // Gắn sự kiện cho mọi ô trả lời trong root; set(key, value) được gọi mỗi lần học sinh đổi câu trả lời
  function bind(root, set) {
    root.querySelectorAll(".choice").forEach((b) => (b.onclick = () => { b.parentElement.querySelectorAll(".choice").forEach((x) => x.classList.toggle("sel", x === b)); set(b.dataset.key || "", b.dataset.l); }));
    root.querySelectorAll(".ds .dsb button").forEach((b) => (b.onclick = () => {
      const box = b.closest(".ds"), v = [...box.dataset.val];
      v[+b.dataset.i] = v[+b.dataset.i] === b.dataset.v ? "-" : b.dataset.v; // bấm lần nữa để bỏ chọn
      box.dataset.val = v.join("");
      b.parentElement.querySelectorAll("button").forEach((x) => { const on = x.dataset.v === v[+b.dataset.i]; x.classList.toggle("sel", on); x.setAttribute("aria-pressed", on); });
      set(box.dataset.key || "", /[DS]/.test(box.dataset.val) ? box.dataset.val : "");
    }));
    root.querySelectorAll(".tln input").forEach((i) => (i.oninput = () => set(i.dataset.key || "", i.value.trim())));
  }
  // Đề in ra hoặc xem trước: không có nút bấm
  function plainHTML(q, mdi = esc) {
    if (q.type === "dung_sai") return `<div class="ds plain">${q.choices.map((c, i) => `<div class="dsr"><span class="L">${"abcd"[i]})</span><span class="md">${mdi(c)}</span></div>`).join("")}</div>`;
    if (q.type === "tra_loi_ngan") return `<div class="tln-blank small muted">Đáp số: ………………</div>`;
    if (q.type === "trac_nghiem" && q.choices?.length) return `<div class="ex-mcq">${q.choices.map((c, i) => `<span><b>${"ABCD"[i]}.</b> ${mdi(c)}</span>`).join("")}</div>`;
    return "";
  }
  // Kết quả sau khi chấm: val là câu trả lời của học sinh (null: chỉ hiện đáp án)
  function resultHTML(q, val, mdi = esc) {
    if (q.type === "dung_sai") {
      const key = normDS(q.answer), v = normDS(val) || "----";
      return `<div class="ds done">${q.choices.map((c, i) => {
        const ok = v[i] === key[i], cls = val == null ? "" : ok ? " right" : " wrong";
        return `<div class="dsr${cls}"><span class="L">${"abcd"[i]})</span><span class="md">${mdi(c)}</span><span class="dsk"><b>${DS_WORD[key[i]] || ""}</b>${val != null && !ok ? `<small>${v[i] === "-" ? "em bỏ trống" : "em chọn " + DS_WORD[v[i]]}</small>` : ""}</span></div>`;
      }).join("")}</div>`;
    }
    if (q.type === "tra_loi_ngan") {
      const a = String(val ?? "").trim(), ok = right(q, a);
      return `<div class="tln-res ${val == null ? "" : ok ? "right" : "wrong"}">Đáp số: <b>${mdi(String(q.answer))}</b>${val == null || ok ? "" : a ? `<small>em trả lời ${esc(a)}</small>` : "<small>em bỏ trống</small>"}</div>`;
    }
    if (q.type === "trac_nghiem" && q.choices?.length) {
      const key = normMCQ(q.answer), v = normMCQ(val);
      return `<div class="choices">${q.choices.map((c, i) => { const L = "ABCD"[i]; return `<button type="button" class="choice${L === key ? " right" : L === v ? " wrong" : ""}" disabled><span class="L">${L}.</span><span class="md">${mdi(c)}</span></button>`; }).join("")}</div>`;
    }
    return "";
  }
  // Danh sách dạng câu cho ô chọn. first: dòng đầu [giá trị, chữ]; full: có đúng/sai và trả lời ngắn (đề cấp 3)
  const options = (full, sel = "", first) => [...(first ? [first] : []), ...Object.entries(NAME).filter(([k]) => full || k === sel || k === "trac_nghiem" || k === "tu_luan")].map(([k, t]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${t}</option>`).join("");
  // Hướng dẫn ghi đáp án cho ô soạn câu
  const HELP = { trac_nghiem: "ghi A, B, C hoặc D", dung_sai: "ghi 4 chữ theo thứ tự ý a, b, c, d: Đ là đúng, S là sai, vd ĐSSĐ", tra_loi_ngan: "một con số, dùng dấu phẩy thập phân, vd 2,5", tu_luan: "đáp số cuối cùng" };
  // Đọc các ô soạn câu; trả về { choices, answer } hoặc { err }
  function readForm(type, choicesText, answer) {
    const choices = type === "trac_nghiem" || type === "dung_sai" ? choicesText.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 4) : [];
    if (type === "trac_nghiem" && choices.length < 2) return { err: "Trắc nghiệm cần ít nhất 2 phương án" };
    if (type === "dung_sai") {
      if (choices.length !== 4) return { err: "Câu đúng/sai cần đủ 4 ý, mỗi ý một dòng" };
      if (!/^[DS]{4}$/.test(normDS(answer))) return { err: "Đáp án câu đúng/sai ghi 4 chữ, vd ĐSSĐ" };
      answer = normDS(answer);
    }
    if (type === "tra_loi_ngan" && toNum(answer) === null) return { err: "Đáp số trả lời ngắn phải là một con số, vd 2,5" };
    return { choices, answer };
  }
  window.QT = { NAME, HELP, isAuto, right, filled, normDS, normMCQ, toNum, answerText, inputHTML, bind, plainHTML, resultHTML, options, readForm };
})();
