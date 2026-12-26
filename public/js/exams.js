/* Tab Luyện đề: danh sách đề, xem/in đề, làm bài có bấm giờ; nộp bài bằng ảnh/PDF viết tay hoặc gõ;
   chấm tự luận bằng AI, gửi thầy cô chấm, hoặc tự chấm theo lời giải. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pts = (x) => (Math.round(x * 100) / 100).toLocaleString("vi-VN") + " điểm";
  const so = (x) => (Math.round(x * 100) / 100).toLocaleString("vi-VN");
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  let timer = null;
  const QT = window.QT;
  const allAuto = (e) => e.sections.every((s) => s.questions.every((q) => QT.isAuto(q))); // đề kiểu tốt nghiệp THPT: chấm được hết trên web

  // "Công thức làm bài" của một câu/ý (trường method, sinh từ data/exams/methods): dạng bài, công thức cần dùng, các bước làm.
  // Không chứa đáp số nên học sinh xem được cả khi đang làm bài. Lúc làm bài tên dạng chỉ là nhãn (không mở tab mới,
  // vì rời trang bị ghi lại là gian lận).
  function hintHTML(m, id, mode, mdi) {
    if (!m || mode === "grade") return "";
    const K = window.DANG_BAI?.kt || {};
    return `<details class="ex-hint no-print" id="hint-${id}"><summary>Công thức làm bài</summary><div class="hint-body">
      <div class="hint-tags"><span class="small muted">Dạng bài:</span> ${m.d.map((k) => mode === "take" ? `<span class="tag">${esc(K[k]?.name || k)}</span>` : `<a class="tag" href="#/dangbai/${k}">${esc(K[k]?.name || k)}</a>`).join("")}</div>
      ${m.ct?.length ? `<div class="hint-ct"><b>Công thức cần dùng</b><ul>${m.ct.map((x) => `<li>${mdi(x)}</li>`).join("")}</ul></div>` : ""}
      ${m.b?.length ? `<div class="hint-b"><b>Cách làm</b><ol>${m.b.map((x) => `<li>${mdi(x)}</li>`).join("")}</ol></div>` : ""}
      ${m.l ? `<div class="hint-l"><b>Lưu ý:</b> ${mdi(m.l)}</div>` : ""}
    </div></details>`;
  }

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
      if (QT.isAuto(q)) return mode === "take" ? QT.inputHTML(q, a, key, mdi) : "";
      if (mode === "take") return `<textarea class="ex-ans" data-key="${key}" placeholder="Gõ lời giải${p ? " ý " + p.label + ")" : ""} nếu muốn">${esc(a)}</textarea>`;
      if (mode === "review" || mode === "grade") {
        const sol = p || q;
        const got = att.scores?.[key];
        const tr = att.transcripts?.[key], pg = att.pagesOf?.[key];
        const work = `<div class="fb info"><b>${mode === "grade" ? "Bài làm" : "Bài làm của em"}${tr != null ? " (máy chép lại từ ảnh)" : ""}:</b>${pg?.length ? ` <span class="tag gray">trang ${pg.join(", ")}</span>` : ""}<div class="md">${a.trim() ? md(a) : ""}${tr ? md(tr) : ""}${!a.trim() && !tr ? `<span class="muted">${att.pageCount ? "(xem ảnh bài làm ở trên)" : "(bỏ trống)"}</span>` : ""}</div></div>`;
        const solHTML = `<details class="ex-sol" ${mode === "review" ? "open" : ""}><summary>Đáp án & lời giải</summary><div class="fb ok md">${sol.answer ? `<b>Đáp án:</b> ${mdi(sol.answer)}` : ""}<div class="sol">${md(sol.solution || "")}</div></div></details>`;
        const fb = att.feedback?.[key];
        const aiS = att.ai?.scores?.[key], aiF = att.ai?.feedback?.[key];
        const aiLine = aiS != null ? `<div class="fb info small md"><b>AI chấm: ${pts(aiS)} / ${pts(points)}</b>${aiF ? `<details><summary>Nhận xét của AI</summary>${md(aiF)}</details>` : ""}</div>` : "";
        if (mode === "grade") return `<div class="ex-review">${work}${solHTML}${aiLine}<div class="tgrade" data-key="${key}" data-max="${points}"><div class="qsrow"><b class="small">Điểm (tối đa ${pts(points)}):</b><input type="number" step="0.25" min="0" max="${points}" class="tg" value="${got ?? ""}" style="width:90px">${[0, points / 2, points].map((v) => `<button class="btn sm white" data-v="${v}">${v}</button>`).join("")}</div><textarea class="tf" placeholder="Nhận xét cho ý này (không bắt buộc)" style="min-height:50px;margin-top:6px">${esc(att.gradedBy === "teacher" ? fb || "" : "")}</textarea></div></div>`;
        const aiDone = att.gradedBy === "ai" && !(att.pendingKeys || []).includes(key) && got != null;
        if (att.status === "grading") return `<div class="ex-review">${work}${solHTML}<div class="fb info small">AI đang chấm ý này.</div></div>`;
        if (att.status === "teacher") return `<div class="ex-review">${work}${solHTML}<div class="fb warn small">Chờ thầy cô chấm điểm ý này. Em xem đáp án và lời giải ở trên để tự kiểm tra trước nhé.</div></div>`;
        const tag = att.gradedBy === "ai" ? ` <span class="tag">AI chấm</span>${att.teacherPending ? ' <span class="tag warn">chờ thầy cô chấm lại</span>' : ""}` : att.gradedBy === "teacher" ? ' <span class="tag ok">Thầy cô chấm</span>' : "";
        const aiAlso = att.gradedBy === "teacher" && aiS != null ? `<div class="fb info small md">AI chấm: <b>${pts(aiS)}</b>${aiS !== got ? " (khác điểm thầy cô)" : ""}${aiF ? `<details><summary>Nhận xét của AI</summary>${md(aiF)}</details>` : ""}</div>` : "";
        return `<div class="ex-review">${work}${solHTML}
          ${att.status === "done" || aiDone ? `<div class="fb ${got >= points ? "ok" : got > 0 ? "warn" : "bad"} md"><b>Điểm: ${pts(got ?? 0)} / ${pts(points)}</b>${tag}${fb ? `<div>${md(fb)}</div>` : ""}</div>${aiAlso}` : `<div class="selfgrade" data-key="${key}" data-max="${points}"><span class="small"><b>Em tự chấm (tối đa ${pts(points)}):</b></span>
            <button class="btn sm white" data-v="0">Sai / bỏ trống</button><button class="btn sm white" data-v="${points / 2}">Đúng một nửa</button><button class="btn sm white" data-v="${points}">Đúng hết</button>
            <input type="number" step="0.25" min="0" max="${points}" class="sg" placeholder="hoặc nhập" style="width:110px"></div>`}
        </div>`;
      }
      if (mode === "teacher") { const sol = p || q; return `<details class="ex-sol"><summary>Đáp án & lời giải</summary><div class="fb ok md">${sol.answer ? `<b>Đáp án:</b> ${mdi(sol.answer)}` : ""}<div>${md(sol.solution || "")}</div></div></details>`; }
      return "";
    };
    const qHTML = (q, si, qi) => {
      const key = `${si}.${qi}`;
      let mcqReview = "";
      if (QT.isAuto(q) && (mode === "review" || mode === "teacher" || mode === "grade")) {
        const a = att?.answers?.[key] || "", seen = mode !== "teacher", got = att?.auto?.[key] ?? 0;
        const line = !a ? (att?.status === "grading" && att.pageCount ? "AI đang đọc đáp án trong ảnh" : "Bỏ trống") : got >= q.points ? "Đúng" : got > 0 ? "Đúng một phần" : "Sai";
        mcqReview = `${QT.resultHTML(q, seen ? a : null, mdi)}
          ${seen ? `<div class="small qpts"><b>${line}</b>, ${pts(got)} trên ${pts(q.points)}</div>` : ""}${q.solution ? `<details class="ex-sol"><summary>Lời giải</summary><div class="md">${md(q.solution)}</div></details>` : ""}`;
      } else if (QT.isAuto(q) && mode === "view") mcqReview = QT.plainHTML(q, mdi);
      const fig = q.figure ? `<div class="ex-fig">${window.renderFigure(q.figure)}</div>` : "";
      const head = `<b class="ex-num">Câu ${q.num}.</b> <i class="muted">(${pts(q.points)})</i> `;
      // Hình minh hoạ lời giải (vd Câu 6 hình học): chỉ hiện khi đã được xem lời giải
      const sfig = q.solFigure && ["review", "teacher", "grade"].includes(mode) ? `<details class="ex-sol ex-solfig"${mode === "review" ? " open" : ""}><summary>Hình vẽ cho lời giải</summary><div class="ex-fig">${window.renderFigure(q.solFigure)}</div></details>` : "";
      let body = `<div class="ex-q" id="q-${si}-${qi}"><div class="md">${md(head + (q.stem || ""))}</div>${fig}${sfig}${q.parts?.length ? "" : hintHTML(q.method, q.num, mode, mdi)}`;
      if (q.parts?.length) {
        body += q.parts.map((p, pi) => `<div class="ex-part"><div class="md">${md(`**${p.label})** ${p.text}${p.points ? ` *(${pts(p.points)})*` : ""}`)}</div>${hintHTML(p.method, q.num + p.label, mode, mdi)}${slotBody(`${si}.${qi}.${pi}`, q, p, p.points || q.points / q.parts.length)}</div>`).join("");
      } else body += mcqReview || slotBody(key, q, null, q.points);
      if (q.figureNote && (mode === "review" || mode === "teacher")) body += `<div class="small muted">Hình cần vẽ: ${esc(q.figureNote)}</div>`;
      // Nút Kiến thức: mở kiến thức của bài gần với câu này nhất (kienthuc.js), chỉ có lúc làm bài và lúc xem lại
      if (mode === "take" || mode === "review") body += `<div class="row ktr no-print">${ktBtn(key)}</div>`;
      return body + "</div>";
    };
    return `<div class="paper">
      <div class="ex-head"><div><div class="small muted">${esc(e.source)}${e.url ? `. <a class="no-print" href="${esc(e.url)}" target="_blank" rel="noopener">đề gốc (PDF)</a>` : ""}</div><h2>${esc(e.title)}</h2></div><div class="small" style="text-align:right">Thời gian: <b>${e.duration} phút</b><br>Tổng: <b>${pts(e.totalPoints)}</b></div></div>
      ${e.sections.map((s, si) => `${e.sections.length > 1 || s.title !== "Tự luận" ? `<h3 class="ex-sec">${esc(s.title)}</h3>` : ""}${s.note ? `<p class="small muted ex-note">${esc(s.note)}</p>` : ""}${s.questions.map((q, qi) => qHTML(q, si, qi)).join("")}`).join("")}
      <div class="ex-end">— HẾT —</div></div>`;
  }

  // Câu của đề, tra theo khoá "phần.câu", đủ lời văn để chọn bài học gần nhất
  const ktMap = (e) => Object.fromEntries(e.sections.flatMap((s, si) => s.questions.map((q, qi) => [`${si}.${qi}`,
    { question: [q.stem, ...(q.parts || []).map((p) => p.text)].join(" "), choices: q.choices, topic: q.topic, bai: q.bai, grade: e.grade, subj: e.subj }])));

  async function listPage(ctx) {
    const { api, view, loading, state } = ctx;
    view().innerHTML = loading("Đang tải đề…");
    const T = state.me.role === "teacher";
    const data = await api("exams");
    if (!T) for (const e of data) { // vừa chấm xong mà máy chủ còn trả bản cũ thì lấy điểm trong máy
      const x = e.grading && Cham.fresh("exams/" + e.id, e.grading);
      if (!x) continue;
      if (x.status === "done") { e.best = Math.max(e.best ?? 0, x.score); e.attempts++; if (x.teacherPending) e.waiting = x.id; } else e[x.status === "teacher" ? "waiting" : "pending"] = x.id;
      e.grading = null;
    }
    const G = ctx.curGrade(), M = ctx.curSubj(), ML = ctx.monLop(G, M);
    const allEx = T ? data.exams : data, exams = allEx.filter((e) => (e.grade || 9) === G && ctx.subjOf(e) === M);
    const groups = [...new Set(exams.map((e) => e.group))];
    const MIX = { 12: [["tn", "Thi tốt nghiệp THPT"], ["12c", "Giữa kì 1"], ["12a", "Cuối kì 1"], ["12d", "Giữa kì 2"], ["12b", "Cuối kì 2"]], 11: [["11c", "Giữa kì 1"], ["11a", "Cuối kì 1"], ["11d", "Giữa kì 2"], ["11b", "Cuối kì 2"]], 10: [["10c", "Giữa kì 1"], ["10a", "Cuối kì 1"], ["10d", "Giữa kì 2"], ["10b", "Cuối kì 2"]] }[G];
    const ed = M === "toan" && ctx.examDay(G);
    let html = `<div class="top"><h1>Luyện đề ${ML}</h1><span class="muted small">${ed ? (ed.left ? `Còn <b>${ed.left} ngày</b> đến kì thi tốt nghiệp THPT, dự kiến ${ed.days}` : "Đang trong kì thi tốt nghiệp THPT") : exams.length ? `${exams.length} đề, có đáp án và lời giải chi tiết` : ""}</span></div>
      ${!exams.length ? `<div class="card empty">Luyện đề ${ML} chưa có đề gõ sẵn.${T ? " Thầy cô có thể giao đề " + ML + " cho học sinh bằng mục \"Lấy câu hỏi từ file đề\" ở Giao bài mới (AI đọc PDF/ảnh đề)." : " Trong lúc chờ, em xem đề thi các trường ở dưới nhé."}</div>${ctx.docsHTML(G)}` : ""}
      ${G === 9 && M !== "khtn" && window.DANG_BAI ? `<a class="card db-cta" href="#/dangbai"><span><b>Công thức làm bài & các dạng bài</b><br><span class="small muted">21 đề (15 đề Sở TP.HCM + 6 đề Đăng Phong) cùng khuôn 6 câu: mỗi câu là dạng gì, công thức, các bước làm, bẫy hay gặp. Trong đề, mỗi câu có nút Công thức làm bài.</span></span></a>` : ""}
      <div class="fb info small">Bấm <b>Làm bài</b> ${ctx.isTHPT(G) ? "để bắt đầu tính giờ như thi thật. Đề theo cấu trúc thi tốt nghiệp THPT có ba phần: trắc nghiệm, đúng/sai và trả lời ngắn, chọn và điền đáp án ngay trên web, nộp xong có điểm và lời giải. Điểm câu đúng/sai tính như thi thật: đúng 1, 2, 3, 4 ý được 0,1; 0,25; 0,5; 1 điểm.</div><p></p>" : `để bắt đầu tính giờ như thi thật. Làm ra giấy rồi <b>chụp ảnh nộp cả bài</b> (hoặc gõ nếu muốn), sau đó chọn <b>AI chấm</b> hoặc <b>gửi thầy cô chấm</b>. Nộp xong em làm việc khác được ngay, có điểm web sẽ báo. Trắc nghiệm bấm chọn trên web, chấm tự động. Mỗi đề làm xong được XP.</div><p></p>`}`;
    if (MIX && M === "toan") html += `<div class="card mixcard"><div><h2>Tạo đề mới theo đúng cấu trúc thi</h2><p class="muted">Máy ghép 12 câu trắc nghiệm, 4 câu đúng/sai và 6 câu trả lời ngắn từ kho câu ${ML}, rải đều các chương. Mỗi lần bấm là một đề khác, mọi câu đều có lời giải.</p></div><div class="row">${MIX.map(([k, n], i) => `<button class="btn${i ? " ghost" : ""}" data-mix="${k}">${n}</button>`).join("")}</div></div>`;
    if (T && data.queue?.length) html += `<div class="card"><h2>Bài luyện đề chờ thầy cô chấm (${data.queue.length})</h2><table class="tcards que-t">${data.queue.map((q) => `<tr><td><b>${esc(q.name)}</b></td><td>${esc(allEx.find((e) => e.id === q.examId)?.title || q.examId)}</td><td class="small muted">nộp ${new Date(q.submittedAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}${q.pageCount ? `, ${q.pageCount} trang` : ""}${q.aiScore != null ? `, AI chấm ${q.aiScore}${q.total ? "/" + q.total : ""}` : ""}</td><td><a class="btn sm" href="#/exam/${q.examId}/g/${q.studentId}/${q.id}">Chấm bài</a></td></tr>`).join("")}</table></div>`;
    if (T && data.running?.some((q) => !q.split)) html += `<p class="fb info small">AI đang chấm ${data.running.filter((q) => !q.split).map((q) => `bài ${esc(allEx.find((e) => e.id === q.examId)?.title || "")} của <b>${esc(q.name)}</b>`).join(", ")}. Có điểm thì bài hiện ở phần kết quả.</p>`;
    for (const g of groups) {
      html += `<h2 class="exgroup">${esc(g)}</h2><div class="exlist">${exams.filter((e) => e.group === g).map((e) => `<div class="exrow">
        <div><h3>${esc(e.title)}</h3><div class="small muted">${e.duration} phút, ${e.questionCount} câu, ${pts(e.totalPoints)}${e.auto ? ", chấm ngay trên web" : e.hasMcq ? ", có trắc nghiệm" : ""}</div></div>
        <div class="st">${!T ? `${e.best != null ? `<span class="mark" title="Điểm cao nhất">${e.best}</span> <span class="small muted">${e.attempts} lần làm</span>` : '<span class="small muted">Chưa làm</span>'}${e.grading ? ' <span class="tag"><span class="spin"></span> AI đang chấm</span>' : ""}${e.pending ? ' <span class="tag warn">chưa chấm xong</span>' : ""}${e.waiting ? ' <span class="tag warn">chờ thầy cô chấm</span>' : ""}` : ""}</div>
        <div class="act"><a class="btn sm" href="#/exam/${e.id}/take">Làm bài</a><a class="btn sm white" href="#/exam/${e.id}">Xem đề</a>${e.pending ? `<a class="btn sm white" href="#/exam/${e.id}/r/${e.pending}">Chấm tiếp</a>` : ""}${e.waiting || e.grading ? `<a class="btn sm white" href="#/exam/${e.id}/r/${e.grading || e.waiting}">Xem bài đã nộp</a>` : ""}</div></div>`).join("")}</div>`;
    }
    if (T) {
      const rows = data.results.filter((r) => r.attempts.length);
      html += `<div class="card"><h2>Kết quả luyện đề của học sinh</h2>${!rows.length ? '<div class="empty">Chưa có học sinh nào luyện đề.</div>' : `<table><tr><th>Học sinh</th><th>Số đề đã làm</th><th>Điểm trung bình</th><th>Gần nhất</th></tr>${rows.map((r) => {
        const avg = r.attempts.reduce((s, a) => s + a.score / a.total * 10, 0) / r.attempts.length;
        const last = r.attempts.sort((a, b) => b.finishedAt - a.finishedAt)[0];
        return `<tr><td><b>${esc(r.name)}</b></td><td>${new Set(r.attempts.map((a) => a.examId)).size}</td><td>${avg.toFixed(1)}/10</td><td class="small">${esc(allEx.find((e) => e.id === last.examId)?.title || "")}: <b>${last.score}/${last.total}</b> (${new Date(last.finishedAt).toLocaleDateString("vi-VN")})</td></tr>`;
      }).join("")}</table><p class="small muted">Điểm tự luận do AI chấm, thầy cô chấm hoặc học sinh tự chấm (tuỳ học sinh chọn khi nộp).</p>`}</div>`;
    }
    if (exams.length) html += `<details class="card"><summary style="cursor:pointer"><b>${M === "khtn" ? `Thêm đề thi, tài liệu ${ML}` : ctx.isTHPT(G) ? `Đề thi thử, đề các trường và tài liệu Toán ${G}` : `Thêm đề thi lớp ${G} của TP.HCM, Hà Nội và các tỉnh`}</b> <span class="small muted">(file PDF, xem và tải ngay)</span></summary><div style="margin-top:10px">${ctx.docsHTML(G).replace('class="card docs"', 'class="docs"')}</div></details>`;
    view().innerHTML = html;
    view().querySelectorAll("[data-mix]").forEach((b) => (b.onclick = () => { location.hash = `#/exam/mix-${b.dataset.mix}-3${Math.random().toString(36).slice(2, 8).padEnd(6, "0")}`; }));
    if (document.getElementById("docs")) ctx.bindDocs(G);
    const again = () => listPage(ctx);
    if (!T) for (const e of allEx) if (e.grading) Cham.watch(attJob(e, e.grading), again);
    const stuck = T ? (data.running || []).filter((q) => q.due) : [];
    if (stuck.length) Cham.sweep(stuck.map((q) => ({ path: "exams/" + q.examId, att: q.id, sid: q.studentId, name: q.name })), again);
  }
  // Bài luyện đề đang chờ AI chấm, để chambai.js theo dõi
  const attJob = (e, att, at) => ({ path: "exams/" + e.id, att, title: e.title, link: `#/exam/${e.id}/r/${att}`, at });

  async function examPage(ctx, id, mode, attId) {
    const { api, view, loading, state, md, mdi, toast, celebrate, confetti } = ctx;
    clearInterval(timer);
    view().innerHTML = loading("Đang tải đề…");
    const T = state.me.role === "teacher";
    if (mode === "g" && T) { const h = location.hash.split("/"); return gradePage(ctx, id, h[4], h[5]); }
    const d = await api(`exams/${id}${attId && attId !== "local" ? "?attempt=" + attId : T ? "?full=1" : ""}`);
    const e = d.exam;
    ctx.workOn(ctx.subjOf(e));
    const P = { md, mdi };
    if (mode === "r" && attId === "local" && state.teacherAttempt) return reviewPage(ctx, d.exam, state.teacherAttempt, state.teacherPages || []);
    if (mode === "r" && d.attempt) return reviewPage(ctx, e, (d.attempt.running && Cham.fresh("exams/" + e.id, d.attempt.id)) || d.attempt, d.pages || []);
    const hasHint = e.sections.some((s) => s.questions.some((q) => q.method || q.parts?.some((p) => p.method)));
    if (mode !== "take") {
      view().innerHTML = `<div class="top no-print"><a href="#/exams" class="btn white sm">← Danh sách đề</a><div class="row" style="flex:0 0 auto">${hasHint ? '<a class="btn sm white auto" href="#/dangbai">Các dạng bài</a>' : ""}<button class="btn sm white auto" onclick="print()">In đề</button><a class="btn sm auto" href="#/exam/${id}/take">Làm bài</a></div></div>
        ${hasHint ? '<div class="fb info small no-print">Dưới mỗi câu, mỗi ý có nút <b>Công thức làm bài</b>: dạng bài, công thức cần dùng và các bước làm (không lộ đáp số). Bấm vào tên dạng để xem đầy đủ cách làm dạng đó.</div>' : ""}
        ${paper(e, T ? "teacher" : "view", P)}
        ${!T && d.history?.length ? `<div class="card no-print"><h3>Các lần đã làm</h3>${d.history.map((h) => `<a class="tag ${h.score / h.total >= 0.8 ? "ok" : h.score / h.total >= 0.5 ? "warn" : "bad"}" href="#/exam/${id}/r/${h.id}">${so(h.score)}/${so(h.total)}, ${new Date(h.finishedAt).toLocaleDateString("vi-VN")}</a>`).join(" ")}</div>` : ""}`;
      if (mode === "q" && attId) setTimeout(() => { const h = document.getElementById("hint-" + attId); if (h) { h.open = true; h.classList.add("flash"); h.closest(".ex-part, .ex-q")?.scrollIntoView({ behavior: "smooth", block: "start" }); } }, 60);
      return;
    }
    // Làm bài
    ctx.focusMode(true);
    const S = slots(e), AUTO = allAuto(e);
    const draftKey = `examdraft:${state.me.id || "gv"}:${id}`;
    const draft = JSON.parse(localStorage.getItem(draftKey) || "null");
    const answers = draft?.answers || {};
    const startedAt = draft?.startedAt || Date.now();
    const end = startedAt + e.duration * 60e3;
    view().innerHTML = `<div class="ex-bar"><a href="#/exams" class="btn white sm" aria-label="Về danh sách đề">←</a><b class="ex-title">${esc(e.title)}</b><span class="ex-timer" id="tm">--:--</span><span class="tag bad" id="lv" hidden></span><span class="small muted" id="done"></span><button class="btn ok sm" id="sub">Nộp bài</button></div>
      ${T ? "" : `<p class="fb warn small proctor-note">Trong lúc làm bài, mỗi lần em rời khỏi trang (chuyển tab, mở ứng dụng khác) đều được ghi lại và gửi kèm bài nộp cho thầy cô.${AUTO ? "" : " Bấm “Thêm trang” để chụp ảnh bài làm thì không tính."}</p>`}
      ${AUTO ? `<nav class="qnav no-print" aria-label="Các câu trong đề">${e.sections.map((s, si) => `<div><span class="small muted">${esc(s.title.split(".")[0])}</span>${s.questions.map((q, qi) => `<a href="#q-${si}-${qi}" data-q="${si}.${qi}">${q.num}</a>`).join("")}</div>`).join("")}</nav>` : `<div class="card whole no-print">
        <div class="row"><div><h3 style="margin:0">Nộp bài làm trên giấy</h3><div class="small muted">Làm bài ra giấy như thi thật, ghi rõ “Câu 1, Câu 2a…”, rồi chụp tất cả các trang (tối đa 12 trang, ảnh hoặc PDF). Không cần gõ lời giải trên máy. Trắc nghiệm thì bấm chọn ngay trên đề.</div></div>
        <label class="btn auto" style="margin:0">Thêm trang<input type="file" accept="image/*,application/pdf" multiple hidden id="wf"></label></div>
        <div class="pages" id="wp"></div>
      </div>`}
      <label class="hint-sw no-print small"><input type="checkbox" id="hsw"${localStorage.getItem("exhint") ? " checked" : ""}> <span>Hiện nút ${hasHint ? "<b>Công thức làm bài</b> và " : ""}<b>Kiến thức</b> dưới mỗi câu <span class="muted">(xem lại kiến thức và cách làm, không có đáp số; để trống nếu muốn làm như thi thật)</span></span></label>
      <div id="takepaper"${localStorage.getItem("exhint") ? "" : ' class="nohint"'}>${paper(e, "take", { ...P, answers })}</div>
      <div class="card">
        <h3>Nộp bài và chấm điểm</h3>
        ${AUTO ? `<p class="small muted" style="margin:0">Đề này chấm tự động, nộp xong em thấy điểm từng phần và lời giải ngay.</p>` : `<p class="small muted" style="margin:0 0 6px">Tích một hoặc cả hai. Tích cả hai thì em có điểm AI trước, sau đó thầy cô chấm lại; hai điểm được lưu riêng, <b>điểm thầy cô là điểm chính thức</b>.</p>
        <div class="modes">
          <label class="mode"><input type="checkbox" id="g-ai" checked><b>AI chấm</b><span class="small muted">Có điểm và nhận xét từng ý, thường trong vòng một phút. ${T ? "" : "Nộp xong em làm việc khác được ngay, có điểm web sẽ báo."}</span></label>
          ${T ? "" : `<label class="mode"><input type="checkbox" id="g-tc"><b>Gửi thầy cô chấm</b><span class="small muted">Thầy cô xem ảnh bài làm và cho điểm; em sẽ thấy điểm khi thầy cô chấm xong.</span></label>`}
        </div>
        <p class="small muted" style="margin:6px 0 0">Bỏ tích cả hai thì em tự chấm theo lời giải.</p>`}
        <div class="row" style="margin-top:10px"><span class="muted small" id="done2"></span>${AUTO ? "" : `<label class="btn white auto" for="wf" style="margin:0">Thêm trang bài làm</label>`}<button class="btn ok auto" id="sub2">Nộp bài</button></div>
      </div>`;
    const pages = [];
    const drawPages = () => {
      $("#wp").innerHTML = pages.map((p, k) => `<div class="pg">${p.startsWith("data:application/pdf") ? '<span class="pdfi">PDF</span>' : `<img src="${p}">`}<span class="pgn">${k + 1}</span><div class="pgb">${k ? `<button data-up="${k}" title="Lên trước">◀</button>` : ""}<button data-rmp="${k}" title="Bỏ trang">Đóng</button>${k < pages.length - 1 ? `<button data-dn="${k}" title="Xuống sau">▶</button>` : ""}</div></div>`).join("");
      $$("[data-rmp]").forEach((b) => (b.onclick = () => { pages.splice(+b.dataset.rmp, 1); drawPages(); count(); }));
      $$("[data-up]").forEach((b) => (b.onclick = () => { const k = +b.dataset.up; [pages[k - 1], pages[k]] = [pages[k], pages[k - 1]]; drawPages(); }));
      $$("[data-dn]").forEach((b) => (b.onclick = () => { const k = +b.dataset.dn; [pages[k + 1], pages[k]] = [pages[k], pages[k + 1]]; drawPages(); }));
    };
    $("#wf") && ($("#wf").onchange = async (ev) => {
      for (const f of [...ev.target.files]) {
        if (pages.length >= 12) { toast("Tối đa 12 trang"); break; }
        try {
          if (f.type === "application/pdf") { if (f.size > 4_000_000) { toast("File PDF quá 4MB, em chụp ảnh từng trang nhé"); continue; } pages.push(await ctx.readAsDataURL(f)); }
          else pages.push(await ctx.resizeImage(f, 1600));
        } catch { toast("Không đọc được file " + f.name); }
      }
      ev.target.value = ""; drawPages(); count();
    });
    bindKT(ktMap(e));
    $("#hsw") && ($("#hsw").onchange = (ev) => { ev.target.checked ? localStorage.setItem("exhint", "1") : localStorage.removeItem("exhint"); $("#takepaper").classList.toggle("nohint", !ev.target.checked); });
    const save = () => localStorage.setItem(draftKey, JSON.stringify({ answers, startedAt }));
    save();
    const did = (s) => (QT.isAuto(s.q) ? QT.filled(s.q, answers[s.key]) : !!String(answers[s.key] || "").trim());
    const count = () => {
      $$(".qnav a").forEach((x) => { const s = S.find((y) => y.key === x.dataset.q); x.classList.toggle("ok", did(s)); x.classList.toggle("half", !did(s) && !!answers[s.key]); });
      const t = pages.length ? `${pages.length} trang ảnh` : `${S.filter(did).length}/${S.length} ${AUTO ? "câu" : "ý"}<span class="wide"> ${AUTO ? "đã làm" : "đã gõ/chọn"}</span>`; $("#done").innerHTML = t; $("#done2") && ($("#done2").innerHTML = t); };
    QT.bind(view(), (k, v) => { answers[k] = v; save(); count(); });
    $$(".qnav a").forEach((x) => (x.onclick = (ev) => { ev.preventDefault(); document.getElementById(x.getAttribute("href").slice(1)).scrollIntoView({ behavior: "smooth", block: "start" }); }));
    // Điện thoại: dãy số câu nằm một hàng dưới đồng hồ, tự trượt theo câu đang đọc
    const nav = $(".qnav");
    if (nav) {
      const io = new IntersectionObserver((es) => es.forEach((x) => {
        if (!x.isIntersecting) return;
        const a = $(`[href="#${x.target.id}"]`, nav);
        $$(".cur", nav).forEach((y) => y.classList.remove("cur")); a.classList.add("cur");
        nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2 });
      }), { rootMargin: "-25% 0px -70% 0px" });
      $$(".ex-q").forEach((x) => io.observe(x));
    }
    $$(".ex-ans").forEach((t) => (t.oninput = () => { answers[t.dataset.key] = t.value; save(); count(); }));
    count();
    const proc = T || !window.Proctor ? null : Proctor.start(`exam:${state.me.id}:${id}`, view().firstElementChild, { badge: $("#lv") });
    let submitted = false;
    const tick = () => {
      if (!$("#tm")) return clearInterval(timer);
      const left = Math.max(0, (end - Date.now()) / 1000);
      $("#tm").innerHTML = `<span class="wide">Còn </span>${mmss(left)}`;
      $("#tm").classList.toggle("late", left < 300);
      if (left <= 0 && !submitted) { toast("Hết giờ! Bài được nộp tự động."); submit(true); }
    };
    timer = setInterval(tick, 1000); tick();
    async function submit(force) {
      if (submitted) return;
      const ga = AUTO || $("#g-ai")?.checked, gt = $("#g-tc")?.checked;
      const gm = ga && gt ? "both" : ga ? "ai" : gt ? "teacher" : "self";
      const empty = S.filter((s) => !did(s)).length;
      const label = { ai: "AI chấm", teacher: "gửi thầy cô chấm", both: "AI chấm, rồi gửi thầy cô chấm lại", self: "tự chấm" }[gm];
      proc && proc.allow();
      if (!force && !confirm(pages.length ? `Nộp bài kèm ${pages.length} trang ảnh và ${label}?` : AUTO ? (empty ? `Còn ${empty} câu chưa làm xong. Vẫn nộp bài?` : "Nộp bài? Nộp rồi thì không sửa được nữa.") : empty ? `Em chưa chụp ảnh bài làm và còn ${empty} ý chưa gõ/chọn. Vẫn nộp bài (${label})?` : `Nộp bài và ${label}?`)) return;
      submitted = true; clearInterval(timer);
      const btns = [$("#sub"), $("#sub2")]; btns.forEach((b) => { b.disabled = true; b.innerHTML = `<span class="spin"></span> ${AUTO ? "Đang chấm…" : !T ? "Đang gửi bài…" : gm === "ai" ? (pages.length ? "AI đang đọc và chấm bài…" : "AI đang chấm…") : "Đang nộp…"}`; });
      try {
        const body = { action: "submit", answers, pages, mode: gm, startedAt, timeUsed: Math.round((Date.now() - startedAt) / 1000), proctor: proc ? proc.data() : undefined };
        const r = T ? await api(`exams/${id}`, { body }) : await Cham.submit(`exams/${id}`, body, (o) => attJob(o.exam, o.attempt.id));
        localStorage.removeItem(draftKey);
        if (proc) { proc.clear(); Proctor.stop(); }
        if (r.xp) celebrate(r.newBadges || [], r.xp);
        if (r.attempt.status === "done" && r.attempt.score / r.attempt.total >= 0.8) confetti();
        if (r.attempt.running) Cham.note(ctx.sentNote(e.title, r.attempt.status === "teacher"));
        if (T) { state.teacherAttempt = r.attempt; state.teacherPages = pages; reviewPage(ctx, r.exam, r.attempt, pages); history.replaceState(null, "", `#/exam/${id}/r/local`); }
        else location.hash = `#/exam/${id}/r/${r.attempt.id}`;
      } catch (err) { submitted = false; toast(err.message, 6000); btns.forEach((b) => { b.disabled = false; b.textContent = "Nộp bài"; }); }
    }
    $("#sub").onclick = () => submit(); $("#sub2").onclick = () => submit();
  }

  // Bảng điểm từng phần và các câu cần xem lại của đề chấm tự động
  function scoreBySection(e, att, book) {
    const num = (x) => pts(x).replace(" điểm", "");
    const rows = e.sections.map((s, si) => {
      const got = s.questions.reduce((a, q, qi) => a + (att.auto?.[`${si}.${qi}`] || 0), 0), max = s.questions.reduce((a, q) => a + q.points, 0);
      const miss = s.questions.map((q, qi) => ((att.auto?.[`${si}.${qi}`] || 0) < q.points ? `<a href="#q-${si}-${qi}" data-goq="q-${si}-${qi}">${q.num}</a>` : "")).filter(Boolean);
      return `<tr><td>${esc(s.title)}</td><td class="r"><b>${num(got)}</b> / ${num(max)}</td><td class="small">${miss.length ? `<span class="muted">Xem lại câu</span> ${miss.join(", ")}` : '<span class="tag ok">Đúng hết</span>'}</td></tr>`;
    });
    const n = Object.keys(att.answers || {}).filter((k) => att.answers[k]).length;
    return `<div class="card"><h2>Điểm từng phần</h2><table class="secpts">${rows.join("")}</table><p class="small muted" style="margin:10px 0 0">Đã trả lời ${n} câu trong ${mmss(att.timeUsed || 0)}.${book && att.noted ? ` ${att.noted} câu chưa đúng đã ghi vào <a href="#/loisai">Sổ lỗi sai</a> để em làm lại.` : ""}</p></div>`;
  }

  function reviewPage(ctx, e, att, pages = []) {
    const { api, view, md, mdi, toast, celebrate, confetti, state } = ctx;
    ctx.focusMode(false);
    const S = slots(e);
    const done = att.status === "done", waiting = att.status === "teacher", running = att.status === "grading";
    const auto = Object.values(att.auto || {}).reduce((a, x) => a + x, 0);
    const aiPart = att.gradedBy === "ai" && (att.pendingKeys || []).length;
    let note = "";
    const canRetry = !done && !waiting && !running && state.me.role === "student" && (att.mode === "ai" || att.mode === "both") && (att.aiError || aiPart);
    if (running) note = `<div class="fb info">${ctx.RUN_NOTE} Đáp án và lời giải đã mở dưới mỗi câu để em tự đối chiếu.${Object.keys(att.auto || {}).length && !att.pageCount ? ` Trắc nghiệm đã chấm tự động: <b>${pts(auto)}</b>.` : ""}</div><p></p>`;
    else if (waiting) note = `<div class="fb info">Em đã nộp bài. Bài đang <b>chờ thầy cô chấm</b>; điểm sẽ hiện khi thầy cô chấm xong. <b>Đáp án và lời giải đã mở</b> ngay dưới mỗi câu để em tự đối chiếu. ${Object.keys(att.auto || {}).length ? `Trắc nghiệm đã chấm tự động: <b>${pts(auto)}</b>.` : ""} Thời gian làm: ${mmss(att.timeUsed || 0)}.</div><p></p>`;
    else if (!done) note = `<div class="fb warn">${att.aiError ? `AI chưa chấm được (${esc(att.aiError)}). Em có thể <b>nhờ AI chấm lại</b>, <b>gửi thầy cô chấm</b> hoặc tự chấm theo lời giải. ` : aiPart ? `${aiPart < S.filter((s) => !QT.isAuto(s.q)).length ? "Còn vài ý AI chưa chấm được. Em nhờ" : "AI chưa chấm được bài này. Em nhờ"} AI chấm lại, gửi thầy cô chấm hoặc tự chấm theo lời giải nhé. ` : "Đối chiếu bài làm với lời giải rồi <b>tự chấm</b> từng ý tự luận (trung thực nhé!). "}${Object.keys(att.auto || {}).length ? `Trắc nghiệm đã chấm tự động: <b>${pts(auto)}</b>.` : ""} Thời gian làm: ${mmss(att.timeUsed || 0)}.</div><p></p>`;
    else if (att.gradedBy === "teacher") note = `<div class="fb ok">Thầy cô đã chấm bài này: <b>${att.score}/${att.total}</b> (điểm chính thức).${att.ai ? ` AI đã chấm: ${att.ai.score}/${att.total}.` : ""}${att.comment ? `<div class="md">${md(att.comment)}</div>` : ""}</div><p></p>`;
    else if (att.teacherPending) note = `<div class="fb info small">Đây là <b>điểm AI chấm</b> (tạm thời). Em đã gửi thầy cô chấm lại; khi thầy cô chấm xong, điểm thầy cô là điểm chính thức và em vẫn xem được cả hai điểm.</div><p></p>`;
    else if (allAuto(e)) note = scoreBySection(e, att, ctx.canUse("loisai"));
    else if (att.gradedBy === "ai") note = `<div class="fb info small">Phần tự luận do AI chấm, có thể chưa hoàn toàn chính xác. Thấy chưa hợp lý thì hỏi lại thầy cô nhé.</div><p></p>`;
    view().innerHTML = `<div class="top"><a href="#/exams" class="btn white sm">← Danh sách đề</a>${done ? `<span>${att.gradedBy === "teacher" && att.ai ? `<span class="tag gray">AI: ${att.ai.score}</span> ` : ""}${att.teacherPending ? '<span class="tag warn">chờ thầy cô</span> ' : ""}<span class="tag ${att.score / att.total >= 0.8 ? "ok" : att.score / att.total >= 0.5 ? "warn" : "bad"}" style="font-size:20px;padding:6px 14px">${att.gradedBy === "teacher" ? "" : att.gradedBy === "ai" ? "" : ""}${so(att.score)} / ${so(att.total)}</span></span>` : running ? '<span class="tag" style="font-size:16px;padding:6px 14px"><span class="spin"></span> AI đang chấm</span>' : waiting ? '<span class="tag warn" style="font-size:16px;padding:6px 14px">Chờ thầy cô chấm</span>' : ""}</div>
      ${note}
      ${ctx.pagesHTML(pages, "Bài làm đã nộp")}
      ${paper(e, "review", { md, mdi, attempt: att })}
      ${done || waiting || running ? `<div class="card row"><a class="btn auto" href="#/exam/${e.id}/take">Làm lại đề này</a><a class="btn ghost auto" href="#/exams">Chọn đề khác</a></div>` : `<div class="card row stickbar"><span id="sum" class="muted"></span>${canRetry ? '<button class="btn white auto" id="rai">Nhờ AI chấm lại</button>' : ""}${state.me.role === "student" ? '<button class="btn white auto" id="tot">Gửi thầy cô chấm</button>' : ""}<button class="btn ok auto" id="fin">Hoàn tất chấm điểm</button></div>`}`;
    ctx.bindPages(pages);
    bindKT(ktMap(e));
    $$("[data-goq]").forEach((x) => (x.onclick = (ev) => { ev.preventDefault(); document.getElementById(x.dataset.goq).scrollIntoView({ behavior: "smooth" }); }));
    if (att.running) Cham.watch(attJob(e, att.id, att.submittedAt), (x) => reviewPage(ctx, e, x, pages));
    if (done || waiting || running) return;
    $("#rai") && ($("#rai").onclick = async () => {
      const b = $("#rai"); b.disabled = true;
      try {
        const r = await Cham.submit(`exams/${e.id}`, { action: "run", retry: true, attemptId: att.id }, () => attJob(e, att.id));
        reviewPage(ctx, e, r.attempt, pages); scrollTo(0, 0);
        if (r.attempt.running) Cham.note({ ...ctx.sentNote(e.title), head: "AI đang chấm lại" });
      } catch (err) { toast(err.message); b.disabled = false; }
    });
    $("#tot") && ($("#tot").onclick = async () => {
      try { await api(`exams/${e.id}`, { body: { action: "toTeacher", attemptId: att.id } }); toast("Đã gửi bài cho thầy cô"); location.hash = "#/exams"; } catch (err) { toast(err.message); }
    });
    const scores = {};
    if (att.gradedBy === "ai") for (const s of S) if (!QT.isAuto(s.q) && !(att.pendingKeys || []).includes(s.key) && att.scores?.[s.key] != null) scores[s.key] = att.scores[s.key];
    const upd = () => {
      const free = S.filter((s) => !QT.isAuto(s.q));
      const n = free.filter((s) => scores[s.key] != null).length;
      const tot = auto + Object.values(scores).reduce((a, x) => a + x, 0);
      if (!$("#sum")) return;
      $("#sum").textContent = `Đã chấm ${n}/${free.length} ý. Tạm tính ${pts(tot)} / ${pts(e.totalPoints)}`;
    };
    $$(".selfgrade").forEach((g) => {
      const key = g.dataset.key, max = +g.dataset.max;
      const set = (v) => { scores[key] = Math.max(0, Math.min(max, v)); $$("button", g).forEach((b) => b.classList.toggle("ok", +b.dataset.v === scores[key])); upd(); };
      $$("button", g).forEach((b) => (b.onclick = () => { $(".sg", g).value = ""; set(+b.dataset.v); }));
      $(".sg", g).oninput = (ev) => ev.target.value !== "" && set(+ev.target.value);
    });
    upd();
    $("#fin").onclick = async () => {
      const free = S.filter((s) => !QT.isAuto(s.q));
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

  async function gradePage(ctx, id, sid, attId) {
    const { api, view, loading, md, mdi, toast } = ctx;
    view().innerHTML = loading("Đang tải bài làm…");
    const d = await api(`exams/${id}?student=${sid}&attempt=${attId}`);
    const e = d.exam, att = d.attempt;
    if (!att) { view().innerHTML = '<div class="card empty">Không tìm thấy bài làm.</div>'; return; }
    const S = slots(e), free = S.filter((s) => !QT.isAuto(s.q));
    const auto = Object.values(att.auto || {}).reduce((a, x) => a + x, 0);
    view().innerHTML = `<div class="top"><div><a href="#/exams" class="btn white sm">← Luyện đề</a></div><h1 style="margin:0">${esc(d.student?.name || "")} – ${esc(e.title)}</h1></div>
      <p class="muted small">Nộp ${new Date(att.submittedAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}, làm trong ${mmss(att.timeUsed || 0)}. ${window.Proctor ? Proctor.summary(att) : ""} Trắc nghiệm đã chấm tự động (${pts(auto)}). ${att.gradedBy === "teacher" ? `<span class="tag ok">Thầy cô đã chấm: ${att.score}/${att.total}</span>` : att.ai?.score != null ? `<span class="tag">AI đã chấm: ${att.ai.score}/${e.totalPoints}</span> Ô điểm đang điền sẵn điểm AI; thầy cô sửa lại từng ý rồi bấm Lưu. Hai điểm được lưu riêng, điểm thầy cô là điểm chính thức.` : "Thầy cô cho điểm từng ý tự luận bên dưới; có thể bấm <b>AI chấm gợi ý</b> rồi sửa lại."}</p>
      ${att.pageCount ? `<div class="fb info small">Học sinh nộp ${att.pageCount} trang ảnh. ${att.transcripts && Object.keys(att.transcripts).length ? "Máy đã tách và chép lại bài làm theo từng ý (kèm số trang) để thầy cô đối chiếu với ảnh gốc." : "Thầy cô xem ảnh để chấm."}</div><p></p>` : ""}
      ${ctx.pagesHTML(d.pages, "Ảnh bài làm của học sinh")}
      ${paper(e, "grade", { md, mdi, attempt: att })}
      <div class="card"><label>Nhận xét chung</label><textarea id="cm" style="min-height:60px">${esc(att.comment || "")}</textarea>
        <div class="row" style="margin-top:8px"><span id="sum" class="muted"></span><button class="btn ghost auto" id="aig">AI chấm gợi ý</button><button class="btn ok auto" id="save">Lưu điểm</button></div></div>`;
    ctx.bindPages(d.pages);
    const upd = () => {
      const tot = auto + $$(".tgrade").reduce((a, g) => a + (+$(".tg", g).value || 0), 0);
      const n = $$(".tgrade").filter((g) => $(".tg", g).value !== "").length;
      $("#sum").textContent = `Đã chấm ${n}/${free.length} ý, ${pts(tot)} / ${pts(e.totalPoints)}`;
    };
    $$(".tgrade").forEach((g) => {
      $$("button", g).forEach((b) => (b.onclick = () => { $(".tg", g).value = b.dataset.v; upd(); }));
      $(".tg", g).oninput = upd;
    });
    upd();
    if (att.ai) $("#aig").textContent = "Điền theo điểm AI";
    $("#aig").onclick = async () => {
      if (att.ai) { // đã có điểm AI: điền luôn, không gọi lại Gemini
        $$(".tgrade").forEach((g) => { const k = g.dataset.key; if (att.ai.scores[k] != null) $(".tg", g).value = att.ai.scores[k]; if (att.ai.feedback?.[k] && !$(".tf", g).value) $(".tf", g).value = att.ai.feedback[k]; });
        upd(); return toast("Đã điền điểm AI, thầy cô sửa lại rồi bấm Lưu nhé");
      }
      const b = $("#aig"); b.disabled = true; b.innerHTML = '<span class="spin"></span> AI đang chấm…';
      try {
        const r = await api(`exams/${id}`, { body: { action: "aiSuggest", studentId: sid, attemptId: attId } });
        $$(".tgrade").forEach((g) => { const k = g.dataset.key; if (r.scores[k] != null) $(".tg", g).value = r.scores[k]; if (r.feedback[k]) $(".tf", g).value = r.feedback[k]; });
        att.ai = { scores: r.scores, feedback: r.feedback };
        upd(); toast("AI đã gợi ý điểm, thầy cô kiểm tra rồi bấm Lưu nhé");
      } catch (err) { toast(err.message, 5000); }
      b.disabled = false; b.textContent = "AI chấm gợi ý";
    };
    $("#save").onclick = async () => {
      const miss = $$(".tgrade").filter((g) => $(".tg", g).value === "").length;
      if (miss && !confirm(`Còn ${miss} ý chưa cho điểm (tính 0). Lưu?`)) return;
      const scores = {}, feedback = {};
      $$(".tgrade").forEach((g) => { scores[g.dataset.key] = +$(".tg", g).value || 0; if ($(".tf", g).value.trim()) feedback[g.dataset.key] = $(".tf", g).value.trim(); });
      try { const r = await api(`exams/${id}`, { body: { action: "tgrade", studentId: sid, attemptId: attId, scores, feedback, comment: $("#cm").value } }); toast(`Đã lưu: ${r.attempt.score}/${r.attempt.total}`); location.hash = "#/exams"; }
      catch (err) { toast(err.message); }
    };
  }

  // Trang "Công thức làm bài & các dạng bài" (#/dangbai[/<mã dạng hoặc câu>]): dữ liệu ở public/js/dangbai.js
  function dangbaiPage(ctx, focus) {
    const { view, mdi } = ctx;
    const D = window.DANG_BAI;
    if (!D) { view().innerHTML = '<div class="card empty">Chưa tải được dữ liệu dạng bài, em tải lại trang nhé.</div>'; return; }
    const examName = (e) => (e.startsWith("dp") ? "ĐP " + e.slice(2).padStart(2, "0") : "Đề " + e.slice(3));
    const li = (xs, tag = "ul") => `<${tag}>${xs.map((x) => `<li>${mdi(x)}</li>`).join("")}</${tag}>`;
    const uses = (k) => {
      const u = D.uses[k] || [];
      if (!u.length) return "";
      return `<div class="db-uses"><b class="small">Gặp trong đề</b> <span class="small muted">(bấm để mở đúng câu đó)</span>${D.sets.map((st) => {
        const xs = u.filter(([e]) => e.startsWith(st.prefix));
        return xs.length ? `<div class="small"><span class="muted">${esc(st.title)}:</span> ${xs.map(([e, q]) => `<a class="tag gray" href="#/exam/${e}/q/${q}">${examName(e)} · Câu ${q}</a>`).join("")}</div>` : "";
      }).join("")}</div>`;
    };
    const ktHTML = (k) => {
      const t = D.kt[k];
      return `<div class="db-kt" id="kt-${k}">
        <h3>${esc(t.name)}</h3>
        <div class="small"><b>Khi nào dùng:</b> ${mdi(t.nhan)}</div>
        <div class="db-box ct"><b>Công thức</b>${li(t.ct)}</div>
        <div class="db-box st"><b>Cách làm</b>${li(t.cach, "ol")}</div>
        ${t.bay?.length ? `<div class="db-box bay"><b>Bẫy hay gặp</b>${li(t.bay)}</div>` : ""}
        ${uses(k)}</div>`;
    };
    view().innerHTML = `<div class="top no-print"><a href="#/exams" class="btn white sm">← Luyện đề</a><div class="row" style="flex:0 0 auto"><input type="text" id="dbs" placeholder="Tìm dạng, công thức…" style="max-width:220px"><button class="btn sm white auto" onclick="print()">In</button></div></div>
      <div class="card db-head"><h1 style="margin:0 0 6px">Công thức làm bài – các dạng bài Toán 9 cuối học kì 1</h1>
        <p class="small muted" style="margin:0">Rút ra từ ${D.sets.map((x) => esc(x.title)).join(" và ")}. Cả 21 đề cùng khuôn 6 câu, nên nắm chắc các dạng dưới đây là làm được hầu hết các câu. Mỗi dạng có: <b>khi nào dùng</b>, <b>công thức</b>, <b>các bước làm</b>, <b>bẫy hay gặp</b> và danh sách câu trong đề thuộc dạng đó.</p>
        <table class="db-map"><tr><th>Câu</th><th>Dạng bài</th><th>Điểm</th><th class="no-print">Các dạng con</th></tr>${D.groups.map((g) => `<tr><td><b>${g.cau.replace("Câu ", "")}</b></td><td><a href="#/dangbai/${g.id}" data-go="g-${g.id}">${esc(g.title)}</a></td><td class="small">${esc(g.diem)}</td><td class="no-print">${g.kt.map((k) => `<a class="tag" href="#/dangbai/${k}" data-go="kt-${k}">${esc(D.kt[k].name)}</a>`).join("")}</td></tr>`).join("")}</table></div>
      ${D.groups.map((g) => `<div class="card db-group" id="g-${g.id}">
        <h2><span class="db-cau">${esc(g.cau)}</span> ${esc(g.title)} <span class="small muted">· ${esc(g.diem)}</span></h2>
        <div class="db-box id"><b>Nhận dạng</b><div>${mdi(g.nhan)}</div></div>
        <div class="db-box st"><b>Các bước chung</b>${li(g.buoc, "ol")}</div>
        <div class="db-box tip"><b>Mẹo:</b> ${mdi(g.meo)}</div>
        ${g.kt.map(ktHTML).join("")}</div>`).join("")}`;
    const go = (id, smooth = true) => {
      const el = document.getElementById(id); if (!el) return;
      el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
    };
    $$("[data-go]").forEach((a) => (a.onclick = (ev) => { ev.preventDefault(); history.replaceState(null, "", a.getAttribute("href")); go(a.dataset.go); }));
    $("#dbs").oninput = (ev) => {
      const q = ev.target.value.trim().toLowerCase();
      $$(".db-kt").forEach((x) => (x.style.display = !q || x.textContent.toLowerCase().includes(q) ? "" : "none"));
    };
    if (focus) setTimeout(() => go(D.kt[focus] ? "kt-" + focus : "g-" + focus, false), 60);
  }

  window.EXAMS_UI = { listPage, examPage, dangbaiPage };
})();
