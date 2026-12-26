/* Chấm bài chạy nền (phần trình duyệt, phần máy chủ ở functions/_job.js).
   Nộp bài xong học sinh đi làm việc khác được ngay; AI chấm xong thì hiện thông báo có điểm và trang đang mở tự cập nhật.
   Bài đang chờ điểm được nhớ trong máy: tải lại trang, đóng rồi mở lại web vẫn được báo. Lượt chấm bị ngắt giữa chừng
   (đóng trang lúc AI đang chấm) thì lần mở web kế tiếp của học sinh hoặc thầy cô sẽ chấm tiếp. */
const Cham = (() => {
  const so = (x) => (Math.round(x * 100) / 100).toLocaleString("vi-VN");
  const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const me = () => state.me?.id || "";
  const keyOf = (j) => j.path + (j.att ? "#" + j.att : "");
  const live = new Map();  // bài đang theo dõi trong tab này: "nop" (chờ luồng trả lời của lần nộp), "hoi" (đang hỏi máy chủ)
  const fresh = new Map(); // bài vừa chấm xong: dùng khi máy chủ còn trả bản cũ (KV cập nhật chậm vài giây)
  const cbs = new Map();   // trang đang mở muốn được vẽ lại khi có điểm: khoá bài → { hash, cb }

  // Danh sách bài chờ điểm nhớ trong máy, riêng từng tài khoản. Mỗi bài: { path, att, title, link, at, uid }
  //   path: "exams/<đề>" hoặc "assignments/<bài>"; att: mã bài làm (luyện đề)
  const box = () => "cham:" + me();
  const read = () => { try { return JSON.parse(localStorage.getItem(box()) || "[]").filter((j) => Date.now() - j.at < 7 * 864e5); } catch { return []; } };
  const write = (list) => { try { localStorage.setItem(box(), JSON.stringify(list)); } catch {} };
  const others = (j) => read().filter((x) => keyOf(x) !== keyOf(j));
  function add(j) {
    j = { ...j, at: j.at || Date.now(), uid: me() };
    fresh.delete(keyOf(j));
    write([j, ...others(j)].slice(0, 20));
    return j;
  }
  function done(j) { live.delete(keyOf(j)); if (me() === j.uid) write(others(j)); }

  // Nộp bài: trả về ngay khi máy chủ đã nhận bài, phần chấm chạy tiếp phía sau. meta(trả lời) → { att, title, link }
  function submit(path, body, meta) {
    return new Promise((ok, no) => {
      let j = null;
      apiStream(path, body, { onSaved: (o) => { j = add({ path, ...meta(o) }); live.set(keyOf(j), "nop"); ok(o); } })
        .then((r) => (j ? got(j, r) : ok(r)), (e) => (j ? follow(j) : no(e)));
    });
  }

  // Có câu trả lời của máy chủ: bài đã có điểm, hoặc còn chấm (hẹn hỏi lại sau r.again giây)
  function got(j, r) {
    const k = keyOf(j), x = r.attempt || r.submission;
    if (me() !== j.uid) return void live.delete(k); // đã đăng xuất hoặc đổi tài khoản
    if (!x) return done(j);
    if (x.running || r.again) { live.delete(k); return void follow(j, (r.again || 5) * 1000); }
    done(j);
    fresh.set(k, x);
    const page = cbs.get(k), redraw = page && page.hash === location.hash ? () => page.cb(x) : null;
    cbs.delete(k);
    if (redraw && !$(".exp:not(:empty)")) redraw(); // em đang đọc lời AI giải thích trong trang thì để em tự bấm
    tell(j, x, r, redraw);
  }

  // Hỏi máy chủ cho tới khi có điểm: mở lại web, mất mạng giữa chừng, AI bận phải chấm lại
  async function follow(j, wait = 0) {
    const k = keyOf(j), t0 = Date.now();
    if (live.get(k) === "hoi") return;
    live.set(k, "hoi");
    for (let gap = 4000; Date.now() - t0 < 20 * 60e3; gap = Math.min(gap * 1.4, 20e3)) {
      if (wait) { await nap(wait); wait = 0; }
      if (me() !== j.uid) break;
      try {
        const s = await api(`${j.path}?status=1${j.att ? "&attempt=" + j.att : ""}`);
        if (s.state === "done") return got(j, s);
        if (s.state === "none" && Date.now() - j.at > 3 * 60e3) return done(j); // thầy cô đã cho làm lại bài này
        if (s.state === "due") { // lượt chấm trước bị ngắt: nhờ máy chủ chấm tiếp
          const r = await apiStream(j.path, { action: "run", attemptId: j.att });
          if (!r.again && !(r.attempt || r.submission)?.running) return got(j, r);
          wait = Math.min(r.again || 5, 180) * 1000;
          continue;
        }
      } catch (e) { if (/Không tìm thấy|không giao cho/.test(e.message)) return done(j); }
      await nap(document.hidden ? 20e3 : gap);
    }
    live.delete(k); // lâu quá thì thôi, lần mở web sau hỏi tiếp
  }

  // ---------- Thông báo ----------
  // Đang làm bài thì các thông báo tạm ẩn (.gnotes trong style.css), rời trang làm bài mới hiện, để em tập trung
  const working = () => !!$(".layout.focus");
  function tell(j, x, r, redraw) {
    const n = say(x);
    if (!n) { if (r.xp) toast(`+${r.xp} XP`); return; }
    if (n.ratio >= 0.8 && !working()) confetti();
    note({ ...n, title: j.title, xp: r.xp, badges: r.newBadges, go: () => {
      if (location.hash !== j.link) location.hash = j.link;
      else if (redraw) { redraw(); scrollTo(0, 0); } else route();
    } });
  }
  // Lời báo theo kết quả. null: không cần báo (bài thầy cô chấm, máy chỉ tách bài theo câu)
  function say(x) {
    if (x.examId) { // luyện đề
      if (x.status === "done") return { head: "Đã có điểm", mark: so(x.score), of: so(x.total), ratio: x.score / x.total, text: x.teacherPending ? "Đây là điểm AI chấm. Thầy cô sẽ chấm lại sau." : "", act: "Xem kết quả" };
      if (x.status === "teacher") return x.mode === "both" ? { head: "AI chưa chấm được bài này", text: "Bài đã chuyển cho thầy cô chấm.", act: "Xem bài đã nộp" } : null;
      return { head: "AI chưa chấm xong bài này", text: "Em mở bài để nhờ AI chấm lại, gửi thầy cô chấm hoặc tự chấm theo lời giải.", act: "Mở bài" };
    }
    if (x.waiting) return null;
    const left = (x.grading || []).filter((g) => g.pending).length;
    if (left) return { head: "AI chưa chấm được hết bài", text: `Còn ${left} câu chờ thầy cô chấm.`, act: "Xem bài đã nộp" };
    const v = x.finalScore ?? x.score;
    return { head: "Đã có điểm", mark: so(v), of: "10", ratio: v / 10, text: x.waitingTeacher ? "Đây là điểm AI chấm. Thầy cô sẽ chấm lại sau." : "", act: "Xem kết quả" };
  }
  // Huy hiệu mới ghi luôn trong thông báo, không bật hộp lớn giữa lúc em đang làm việc khác.
  // n: { head, title, text, mark, of, xp, badges, act: chữ trên nút, go: bấm nút, wait: đang chấm, ms: tự ẩn sau }
  function note(n) {
    let w = $("#gnotes");
    if (!w) {
      w = document.createElement("div"); w.id = "gnotes"; w.className = "gnotes no-print";
      w.setAttribute("role", "status"); w.setAttribute("aria-live", "polite");
      document.body.appendChild(w);
    }
    const d = document.createElement("div"), sub = [esc(n.text || ""), n.xp ? `+${n.xp} XP.` : "", n.badges?.length ? `Huy hiệu mới: <b>${n.badges.map(esc).join(", ")}</b>.` : ""].filter(Boolean).join(" ");
    d.className = "gnote" + (n.wait ? " wait" : "");
    d.dataset.t = n.title || "";
    d.innerHTML = `<div class="gn-h">${n.wait ? '<span class="spin"></span>' : ""}<b>${esc(n.head)}</b>${n.mark != null ? `<span class="mark">${n.mark}<small>/ ${n.of}</small></span>` : ""}</div>
      ${n.title ? `<div class="gn-t">${esc(n.title)}</div>` : ""}${sub ? `<div class="small muted">${sub}</div>` : ""}
      <div class="gn-b">${n.act ? `<button class="btn sm" data-go>${esc(n.act)}</button>` : ""}<button class="btn sm white" data-x>Đóng</button></div>`;
    $("[data-x]", d).onclick = () => d.remove();
    if (n.act) $("[data-go]", d).onclick = () => { d.remove(); n.go(); };
    // Có điểm rồi thì bỏ lời báo "đang chấm" của bài đó; lời báo "đang chấm" chỉ giữ cái mới nhất
    $$(".gnote.wait", w).forEach((x) => { if (n.wait || x.dataset.t === d.dataset.t) x.remove(); });
    w.appendChild(d);
    while (w.children.length > 3) w.firstChild.remove();
    if (n.ms) setTimeout(() => d.remove(), n.ms);
    if (document.hidden && !n.wait) blink(n.head);
  }
  // Em đang ở tab khác: đổi tên tab để em thấy
  function blink(msg) {
    const old = blink.old ||= document.title;
    document.title = msg + " – Dạy Tốt Học Tốt";
    document.addEventListener("visibilitychange", () => { if (!document.hidden) document.title = old; }, { once: true });
  }

  return {
    submit, note,
    fresh: (path, att) => fresh.get(keyOf({ path, att })),
    // Trang đang hiện một bài chưa có điểm: theo dõi, có điểm thì gọi cb(bài) nếu em còn ở trang này
    watch(j, cb) {
      cbs.set(keyOf(j), { hash: location.hash, cb });
      if (!live.has(keyOf(j))) follow(add(j));
    },
    // Mở web: theo dõi tiếp các bài đang chờ điểm từ lần trước
    resume() { for (const j of read()) if (!live.has(keyOf(j))) follow({ ...j, uid: me() }); },
    // Thầy cô mở danh sách: chấm tiếp các bài bị ngắt giữa chừng, lần lượt từng bài. items: [{ path, att, sid, name }]
    async sweep(items, cb) {
      const hash = location.hash;
      let n = 0;
      for (const x of items) {
        const k = [x.path, x.sid, x.att].join("#");
        if (live.has(k)) continue;
        live.set(k, "hoi");
        try {
          const r = await apiStream(x.path, { action: "run", attemptId: x.att, studentId: x.sid });
          if (!r.again && !(r.attempt || r.submission)?.running) { n++; toast(`AI đã chấm xong bài của ${x.name}`); }
        } catch {}
        live.delete(k);
      }
      if (n && location.hash === hash) cb();
    },
  };
})();
