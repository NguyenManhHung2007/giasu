// Chặn sao chép nội dung, chuột phải và phím mở công cụ nhà phát triển (F12, Ctrl+Shift+I/J/C, Ctrl+U, Ctrl+S).
// Áp dụng cho khách và học sinh. Giáo viên đăng nhập thì không chặn (cần chép mã học sinh, sửa câu hỏi).
// Ô nhập (input, textarea, ô soạn thảo) vẫn chọn, chép, dán bình thường để học sinh làm bài.
// Lưu ý: đây chỉ là rào cản cho người dùng thường; trình duyệt luôn có cách khác để xem mã trang.
(function () {
  const on = () => !(typeof state !== "undefined" && state.me && state.me.role === "teacher");
  const editable = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));

  window.syncGuard = () => document.documentElement.classList.toggle("guard", on());
  window.syncGuard();

  const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
  const opt = { capture: true };

  document.addEventListener("contextmenu", (e) => { if (on() && !editable(e.target)) stop(e); }, opt);
  ["copy", "cut"].forEach((t) => document.addEventListener(t, (e) => { if (on() && !editable(e.target)) stop(e); }, opt));
  document.addEventListener("selectstart", (e) => { if (on() && !editable(e.target)) e.preventDefault(); }, opt);
  document.addEventListener("dragstart", (e) => { if (on() && !editable(e.target)) e.preventDefault(); }, opt);

  document.addEventListener("keydown", (e) => {
    if (!on()) return;
    const mod = e.ctrlKey || e.metaKey, c = e.code;
    const devtools =
      e.key === "F12" ||
      (mod && (e.shiftKey || e.altKey) && ["KeyI", "KeyJ", "KeyC", "KeyK"].includes(c)) || // Ctrl+Shift+I/J/C, Cmd+Option+I/J/C
      (mod && c === "KeyU") || // xem mã nguồn
      (mod && c === "KeyS"); // lưu trang
    if (devtools) return stop(e);
    // Ctrl+C / Ctrl+A ngoài ô nhập
    if (mod && !e.shiftKey && (c === "KeyC" || c === "KeyX" || c === "KeyA") && !editable(e.target)) stop(e);
  }, opt);
})();
