// Theo dõi rời trang khi học sinh làm bài (bài giao, luyện đề).
// Trình duyệt không cho web chặn việc chuyển tab hay mở ứng dụng khác, nên ở đây:
// phát hiện mỗi lần rời trang, hiện cảnh báo khi em quay lại, đếm số lần và tổng thời gian,
// gửi kèm bài nộp để thầy cô thấy khi chấm. Bấm nút chọn ảnh / chụp ảnh để nộp bài thì không tính.
// Hỏi trước khi đóng tab hoặc tải lại trang, và giữ màn hình điện thoại sáng trong lúc làm bài.
(function () {
  let cur = null;
  const MIN_MS = 1000; // bỏ qua chớp nhoáng dưới 1 giây

  const fmt = (ms) => {
    const s = Math.round(ms / 1000);
    return s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút${s % 60 ? " " + (s % 60) + " giây" : ""}`;
  };

  function start(key, root, opts = {}) {
    stop();
    const store = "proctor:" + key;
    const log = JSON.parse(localStorage.getItem(store) || "null") || { leaves: 0, awayMs: 0, events: [] };
    let awaySince = 0, graceAt = 0, wake = null;
    const save = () => localStorage.setItem(store, JSON.stringify(log));
    const alive = () => root.isConnected;
    const away = () => document.hidden || !document.hasFocus();
    const badge = () => { if (opts.badge && alive()) { opts.badge.hidden = !log.leaves; opts.badge.textContent = `Rời trang ${log.leaves} lần`; } };

    const lockScreen = async () => { try { if ("wakeLock" in navigator && !document.hidden && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => (wake = null)); } } catch {} };

    function check() {
      if (!alive()) return stop();
      if (away()) {
        // Bấm vào khung nhúng trong trang (iframe) cũng làm mất focus, không tính
        if (!document.hidden && document.activeElement && document.activeElement.tagName === "IFRAME") return;
        if (!awaySince) awaySince = Date.now();
        return;
      }
      if (!awaySince) return;
      const began = awaySince, ms = Date.now() - began;
      awaySince = 0;
      lockScreen();
      if (graceAt && began >= graceAt && began - graceAt < 3000) return; // rời trang ngay sau khi bấm chọn ảnh / chụp ảnh bài làm, hoặc hộp hỏi xác nhận nộp bài
      if (ms < MIN_MS) return;
      log.leaves++; log.awayMs += ms;
      log.events = [...log.events, { t: Date.now() - ms, ms }].slice(-50);
      save(); badge();
      warn(ms);
    }

    function warn(ms) {
      document.querySelector(".proctor-warn")?.remove();
      const box = document.createElement("div");
      box.className = "proctor-warn";
      box.innerHTML = `<div role="alertdialog" aria-modal="true" aria-labelledby="pw-h" aria-describedby="pw-p">
        <h2 id="pw-h">Em vừa rời khỏi trang làm bài</h2>
        <p id="pw-p">Đây là lần thứ ${log.leaves}, em rời ${fmt(ms)}. Số lần rời trang được gửi kèm bài nộp để thầy cô xem khi chấm.</p>
        <button class="btn" type="button">Làm bài tiếp</button></div>`;
      document.body.appendChild(box);
      const b = box.querySelector("button");
      b.addEventListener("click", () => box.remove());
      b.focus();
    }

    const onPick = (e) => {
      const t = e.target;
      if (t.closest && (t.closest('input[type="file"]') || (t.closest("label") && t.closest("label").querySelector('input[type="file"]')))) graceAt = Date.now();
    };
    const onLeave = (e) => { if (!alive()) return stop(); e.preventDefault(); e.returnValue = ""; };

    const evs = [["visibilitychange", document], ["blur", window], ["focus", window], ["pageshow", window]];
    evs.forEach(([t, o]) => o.addEventListener(t, check));
    document.addEventListener("click", onPick, true);
    addEventListener("beforeunload", onLeave);
    lockScreen(); badge();

    cur = {
      key, allow: () => (graceAt = Date.now()), data: () => ({ leaves: log.leaves, awayMs: log.awayMs, events: log.events }),
      clear: () => localStorage.removeItem(store),
      stop: () => {
        evs.forEach(([t, o]) => o.removeEventListener(t, check));
        document.removeEventListener("click", onPick, true);
        removeEventListener("beforeunload", onLeave);
        try { wake && wake.release(); } catch {}
        document.querySelector(".proctor-warn")?.remove();
      },
    };
    return cur;
  }

  function stop() { if (cur) { const c = cur; cur = null; c.stop(); } }

  // Dòng hiển thị cho giáo viên
  function summary(x) {
    if (x == null || x.leaves == null) return "";
    if (!x.leaves) return `<span class="tag ok">Không rời trang lần nào</span>`;
    return `<span class="tag bad" title="Số lần học sinh chuyển tab hoặc mở ứng dụng khác trong lúc làm bài">Rời trang ${x.leaves} lần, tổng ${fmt((x.away || 0) * 1000)}</span>`;
  }

  // Gọi ngay trước confirm()/alert() của chính trang để hộp hỏi không bị tính là rời trang
  const allow = () => cur && cur.allow();

  window.Proctor = { start, stop, allow, summary, fmt };
})();
