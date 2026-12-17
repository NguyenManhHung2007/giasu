/* Tab Luyện đề: danh sách đề, xem/in đề, làm bài có bấm giờ, tự chấm theo lời giải. Không gọi Gemini. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pts = (x) => (Math.round(x * 100) / 100).toLocaleString("vi-VN") + " điểm";
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  let timer = null;

  function slots(e) {
    const out = [];
    e.sections.forEach((s, si) => s.questions.forEach((q, qi) => {
      if (q.parts?.length) {
        const each = q.parts.every((p) => p.points) ? null : q.points / q.parts.length;
        q.parts.forEach((p, pi) => out.push({ key: `${si}.${qi}.${pi}`, points: p.points || each, q, p }));
      } else out.push({ key: `${si}.${qi}`, points: q.points, q });
    }));
    return out;
  }

  // Vẽ đề. mode: "view" | "take" | "review" | "teacher"
  function paper(e, mode, ctx = {}) {
    const { md, mdi } = ctx;
    const ans = ctx.answers || {}, att = ctx.attempt;
    const slotBody = (key, q, p, points) => {
      if (mode === "view") return "";
      const a = ans[key] ?? att?.answers?.[key] ?? "";
      if (q.type === "trac_nghiem" && q.choices?.length) {
        if (mode === "take") return `<div class="choices">${q.choices.map((c, k) => { const L = "ABCD"[k]; return `<button class="choice${a === L ? " sel" : ""}" data-key="${key}" data-L="${L}"><span class="L">${L}.</span><span class="md">${mdi(c)}</span></button>`; }).join("")}</div>`;
        return "";
      }
      if (mode === "take") return `<textarea class="ex-ans" data-key="${key}" placeholder="Trình bày lời giải${p ? " ý " + p.label + ")" : ""}… (công thức có thể gõ kiểu $x^2$)">${esc(a)}</textarea>`;
      if (mode === "review") {
        const sol = p || q;
        const got = att.scores?.[key];
        return `<div class="ex-review">
          <div class="fb info"><b>Bài làm của em:</b><div class="md">${a.trim() ? md(a) : '<span class="muted">(bỏ trống)</span>'}</div></div>
          <div class="fb ok md"><b>Đáp án:</b> ${mdi(sol.answer || "")}<div class="sol">${md(sol.solution || "")}</div></div>
          ${att.status === "done" ? `<div class="small"><b>Điểm: ${pts(got ?? 0)} / ${pts(points)}</b></div>` : `<div class="selfgrade" data-key="${key}" data-max="${points}"><span class="small"><b>Em tự chấm (tối đa ${pts(points)}):</b></span>
            <button class="btn sm white" data-v="0">Sai / bỏ trống</button><button class="btn sm white" data-v="${points / 2}">Đúng một nửa</button><button class="btn sm white" data-v="${points}">Đúng hết</button>
            <input type="number" step="0.25" min="0" max="${points}" class="sg" placeholder="hoặc nhập" style="width:110px"></div>`}
        </div>`;
      }
      if (mode === "teacher") { const sol = p || q; return `<details class="ex-sol"><summary>Đáp án & lời giải</summary><div class="fb ok md"><b>Đáp án:</b> ${mdi(sol.answer || "")}<div>${md(sol.solution || "")}</div></div></details>`; }
      return "";
    };
    const qHTML = (q, si, qi) => {
      const key = `${si}.${qi}`;
      let mcqReview = "";
      if (q.type === "trac_nghiem" && q.choices?.length && (mode === "review" || mode === "teacher")) {
        const a = att?.answers?.[key] || "", right = String(q.answer || "").trim().toUpperCase()[0];
        mcqReview = `<div class="choices">${q.choices.map((c, k) => { const L = "ABCD"[k]; const cls = L === right ? " right" : L === a ? " wrong" : ""; return `<button class="choice${cls}" disabled><span class="L">${L}.</span><span class="md">${mdi(c)}</span></button>`; }).join("")}</div>
          ${mode === "review" ? `<div class="small">${a ? (a === right ? `✅ Đúng (+${pts(q.points)})` : `❌ Em chọn ${a}, đáp án ${right}`) : `Chưa chọn. Đáp án ${right}`}</div>` : ""}${q.solution ? `<details class="ex-sol"><summary>Lời giải</summary><div class="md">${md(q.solution)}</div></details>` : ""}`;
      } else if (q.type === "trac_nghiem" && q.choices?.length && mode === "view") {
        mcqReview = `<div class="ex-mcq">${q.choices.map((c, k) => `<span><b>${"ABCD"[k]}.</b> ${mdi(c)}</span>`).join("")}</div>`;
      }
      const fig = q.figure ? `<div class="ex-fig">${window.renderFigure(q.figure)}</div>` : "";
      const head = `<b class="ex-num">Câu ${q.num}.</b> <i class="muted">(${pts(q.points)})</i> `;
      let body = `<div class="ex-q" id="q-${si}-${qi}"><div class="md">${md(head + (q.stem || ""))}</div>${fig}`;
      if (q.parts?.length) {
        body += q.parts.map((p, pi) => `<div class="ex-part"><div class="md">${md(`**${p.label})** ${p.text}${p.points ? ` *(${pts(p.points)})*` : ""}`)}</div>${slotBody(`${si}.${qi}.${pi}`, q, p, p.points || q.points / q.parts.length)}</div>`).join("");
      } else body += mcqReview || slotBody(key, q, null, q.points);
      if (q.figureNote && (mode === "review" || mode === "teacher")) body += `<div class="small muted">Hình cần vẽ: ${esc(q.figureNote)}</div>`;
      return body + "</div>";
    };
    return `<div class="paper">
      <div class="ex-head"><div><div class="small muted">${esc(e.source)}</div><h2>${esc(e.title)}</h2></div><div class="small" style="text-align:right">Thời gian: <b>${e.duration} phút</b><br>Tổng: <b>${pts(e.totalPoints)}</b></div></div>
      ${e.sections.map((s, si) => `${e.sections.length > 1 || s.title !== "Tự luận" ? `<h3 class="ex-sec">${esc(s.title)}</h3>` : ""}${s.questions.map((q, qi) => qHTML(q, si, qi)).join("")}`).join("")}
      <div class="ex-end">— HẾT —</div></div>`;
  }

  async function listPage(ctx) {
    const { api, view, loading, state } = ctx;
    view().innerHTML = loading("Đang tải đề…");
    const T = state.me.role === "teacher";
    const data = await api("exams");
    const exams = T ? data.exams : data;
    const groups = [...new Set(exams.map((e) => e.group))];
    let html = `<div class="top"><h1>📝 Luyện đề</h1><span class="muted small">${exams.length} đề, gõ lại từ các đề thi bạn tải lên, có đáp án và lời giải chi tiết</span></div>
      <div class="fb info small">Cách luyện: chọn đề → <b>Làm bài</b> (có đồng hồ đếm ngược như thi thật) → nộp bài → xem lời giải từng câu và <b>tự chấm</b> phần tự luận. Trắc nghiệm được chấm tự động. Mỗi đề làm xong được XP.</div><p></p>`;
    for (const g of groups) {
      html += `<h2>${esc(g)}</h2><div class="grid g3" style="margin-bottom:18px">${exams.filter((e) => e.group === g).map((e) => `<div class="card exam-card">
        <h3>${esc(e.title)}</h3><div class="small muted">${e.duration} phút · ${e.questionCount} câu · ${pts(e.totalPoints)}${e.hasMcq ? " · có trắc nghiệm" : ""}</div>
        ${!T ? `<div style="margin:8px 0">${e.best != null ? `<span class="tag ${e.best >= 8 ? "ok" : e.best >= 5 ? "warn" : "bad"}">Cao nhất: ${e.best}</span> <span class="small muted">${e.attempts} lần</span>` : '<span class="tag gray">Chưa làm</span>'}${e.pending ? ' <span class="tag warn">đang chờ tự chấm</span>' : ""}</div>` : ""}
        <div class="row" style="margin-top:8px"><a class="btn sm auto" href="#/exam/${e.id}/take">✍️ Làm bài</a><a class="btn sm ghost auto" href="#/exam/${e.id}">👀 Xem đề</a>${e.pending ? `<a class="btn sm white auto" href="#/exam/${e.id}/r/${e.pending}">Tự chấm tiếp</a>` : ""}</div></div>`).join("")}</div>`;
    }
    if (T) {
      const rows = data.results.filter((r) => r.attempts.length);
      html += `<div class="card"><h2>Kết quả luyện đề của học sinh</h2>${!rows.length ? '<div class="empty">Chưa có học sinh nào luyện đề.</div>' : `<table><tr><th>Học sinh</th><th>Số đề đã làm</th><th>Điểm trung bình</th><th>Gần nhất</th></tr>${rows.map((r) => {
        const avg = r.attempts.reduce((s, a) => s + a.score / a.total * 10, 0) / r.attempts.length;
        const last = r.attempts.sort((a, b) => b.finishedAt - a.finishedAt)[0];
        return `<tr><td><b>${esc(r.name)}</b></td><td>${new Set(r.attempts.map((a) => a.examId)).size}</td><td>${avg.toFixed(1)}/10</td><td class="small">${esc(exams.find((e) => e.id === last.examId)?.title || "")}: <b>${last.score}/${last.total}</b> (${new Date(last.finishedAt).toLocaleDateString("vi-VN")})</td></tr>`;
      }).join("")}</table><p class="small muted">Điểm phần tự luận do học sinh tự chấm theo lời giải.</p>`}</div>`;
    }
    view().innerHTML = html;
  }

  async function examPage(ctx, id, mode, attId) {
    const { api, view, loading, state, md, mdi, toast, celebrate, confetti } = ctx;
    clearInterval(timer);
    view().innerHTML = loading("Đang tải đề…");
    const T = state.me.role === "teacher";
    const d = await api(`exams/${id}${attId ? "?attempt=" + attId : T ? "?full=1" : ""}`);
    const e = d.exam;
    const P = { md, mdi };
    if (mode === "r" && d.attempt) return reviewPage(ctx, e, d.attempt);
    if (mode !== "take") {
      view().innerHTML = `<div class="top no-print"><a href="#/exams" class="btn white sm">← Danh sách đề</a><div class="row" style="flex:0 0 auto"><button class="btn sm white auto" onclick="print()">🖨️ In đề</button><a class="btn sm auto" href="#/exam/${id}/take">✍️ Làm bài</a></div></div>
        ${paper(e, T ? "teacher" : "view", P)}
        ${!T && d.history?.length ? `<div class="card no-print"><h3>Các lần đã làm</h3>${d.history.map((h) => `<a class="tag ${h.score / h.total >= 0.8 ? "ok" : h.score / h.total >= 0.5 ? "warn" : "bad"}" href="#/exam/${id}/r/${h.id}">${h.score}/${h.total} · ${new Date(h.finishedAt).toLocaleDateString("vi-VN")}</a>`).join(" ")}</div>` : ""}`;
      return;
    }
    // Làm bài
    const S = slots(e);
    const draftKey = `examdraft:${state.me.id || "gv"}:${id}`;
    const draft = JSON.parse(localStorage.getItem(draftKey) || "null");
    const answers = draft?.answers || {};
    const startedAt = draft?.startedAt || Date.now();
    const end = startedAt + e.duration * 60e3;
    view().innerHTML = `<div class="ex-bar"><a href="#/exams" class="btn white sm">←</a><b class="ex-title">${esc(e.title)}</b><span class="ex-timer" id="tm">--:--</span><span class="small muted" id="done"></span><button class="btn ok sm" id="sub">📤 Nộp bài</button></div>
      ${paper(e, "take", { ...P, answers })}
      <div class="card row"><span class="muted">Làm xong thì nộp bài để xem lời giải và tự chấm.</span><button class="btn ok auto" id="sub2">📤 Nộp bài</button></div>`;
    const save = () => localStorage.setItem(draftKey, JSON.stringify({ answers, startedAt }));
    save();
    const count = () => { $("#done").textContent = `${S.filter((s) => String(answers[s.key] || "").trim()).length}/${S.length} ý đã làm`; };
    $$(".choice").forEach((b) => (b.onclick = () => { answers[b.dataset.key] = b.dataset.L; $$(`.choice[data-key="${b.dataset.key}"]`).forEach((x) => x.classList.toggle("sel", x === b)); save(); count(); }));
    $$(".ex-ans").forEach((t) => (t.oninput = () => { answers[t.dataset.key] = t.value; save(); count(); }));
    count();
    let submitted = false;
    const tick = () => {
      if (!$("#tm")) return clearInterval(timer);
      const left = Math.max(0, (end - Date.now()) / 1000);
      $("#tm").textContent = "⏱ " + mmss(left);
      $("#tm").classList.toggle("late", left < 300);
      if (left <= 0 && !submitted) { toast("Hết giờ! Bài được nộp tự động."); submit(true); }
    };
    timer = setInterval(tick, 1000); tick();
    async function submit(force) {
      if (submitted) return;
      const empty = S.filter((s) => !String(answers[s.key] || "").trim()).length;
      if (!force && !confirm(empty ? `Còn ${empty} ý chưa làm. Vẫn nộp bài?` : "Nộp bài?")) return;
      submitted = true; clearInterval(timer);
      try {
        const r = await api(`exams/${id}`, { body: { action: "submit", answers, startedAt, timeUsed: Math.round((Date.now() - startedAt) / 1000) } });
        localStorage.removeItem(draftKey);
        if (T) { state.teacherAttempt = r.attempt; reviewPage(ctx, r.exam, r.attempt); history.replaceState(null, "", `#/exam/${id}/r/local`); }
        else location.hash = `#/exam/${id}/r/${r.attempt.id}`;
      } catch (err) { submitted = false; toast(err.message); }
    }
    $("#sub").onclick = () => submit(); $("#sub2").onclick = () => submit();
  }

  function reviewPage(ctx, e, att) {
    const { api, view, md, mdi, toast, celebrate, confetti, state } = ctx;
    const S = slots(e);
    const done = att.status === "done";
    const auto = Object.values(att.auto || {}).reduce((a, x) => a + x, 0);
    view().innerHTML = `<div class="top"><a href="#/exams" class="btn white sm">← Danh sách đề</a>${done ? `<span class="tag ${att.score / att.total >= 0.8 ? "ok" : att.score / att.total >= 0.5 ? "warn" : "bad"}" style="font-size:20px;padding:6px 14px">${att.score} / ${att.total}</span>` : ""}</div>
      ${done ? "" : `<div class="fb warn">Đối chiếu bài làm với lời giải rồi <b>tự chấm</b> từng ý tự luận (trung thực nhé!). ${Object.keys(att.auto || {}).length ? `Trắc nghiệm đã chấm tự động: <b>${pts(auto)}</b>.` : ""} Thời gian làm: ${mmss(att.timeUsed || 0)}.</div><p></p>`}
      ${paper(e, "review", { md, mdi, attempt: att })}
      ${done ? `<div class="card row"><a class="btn auto" href="#/exam/${e.id}/take">🔁 Làm lại đề này</a><a class="btn ghost auto" href="#/exams">Chọn đề khác</a></div>` : `<div class="card row" style="position:sticky;bottom:0"><span id="sum" class="muted"></span><button class="btn ok auto" id="fin">✅ Hoàn tất chấm điểm</button></div>`}`;
    if (done) return;
    const scores = {};
    const upd = () => {
      const free = S.filter((s) => s.q.type !== "trac_nghiem");
      const n = free.filter((s) => scores[s.key] != null).length;
      const tot = auto + Object.values(scores).reduce((a, x) => a + x, 0);
      $("#sum").textContent = `Đã chấm ${n}/${free.length} ý · Tạm tính ${pts(tot)} / ${pts(e.totalPoints)}`;
    };
    $$(".selfgrade").forEach((g) => {
      const key = g.dataset.key, max = +g.dataset.max;
      const set = (v) => { scores[key] = Math.max(0, Math.min(max, v)); $$("button", g).forEach((b) => b.classList.toggle("ok", +b.dataset.v === scores[key])); upd(); };
      $$("button", g).forEach((b) => (b.onclick = () => { $(".sg", g).value = ""; set(+b.dataset.v); }));
      $(".sg", g).oninput = (ev) => ev.target.value !== "" && set(+ev.target.value);
    });
    upd();
    $("#fin").onclick = async () => {
      const free = S.filter((s) => s.q.type !== "trac_nghiem");
      const miss = free.filter((s) => scores[s.key] == null).length;
      if (miss && !confirm(`Còn ${miss} ý chưa tự chấm (sẽ tính 0 điểm). Hoàn tất?`)) return;
      try {
        const r = await api(`exams/${e.id}`, { body: { action: "grade", attemptId: att.id, attempt: state.me.role === "teacher" ? att : undefined, scores } });
        celebrate(r.newBadges || [], r.xp);
        if (r.attempt.score / r.attempt.total >= 0.8) confetti();
        reviewPage(ctx, e, r.attempt);
        scrollTo(0, 0);
      } catch (err) { toast(err.message); }
    };
  }

  window.EXAMS_UI = { listPage, examPage };
})();
