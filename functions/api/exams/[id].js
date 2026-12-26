import { json, bad, readBody, getJSON, putJSON, uid, getSession, requireRole, addXP, awardBadges } from "../../_lib.js";
import { canSeeStudent } from "../../_accounts.js";
import { gradeWhole, gradeAnswers } from "../../_grade.js";
import { EXAMS } from "../../_data/all.js";
import { subjOf } from "../../_grades.js";
import { isAuto, normAns, autoGrade } from "../../_qtype.js";
import { isMix, mixExam, mixIds } from "../../_mix.js";
import { noteAll, slotId } from "../../_wrong.js";
import { newJob, due, secsLeft, stateOf, pub, busyErr, within, keep, twoStep, REST, MAX_TRY } from "../../_job.js";

const hide = (e) => ({ ...e, sections: e.sections.map((s) => ({ ...s, questions: s.questions.map(({ answer, solution, parts, solFigure, ...q }) => ({ ...q, parts: parts.map(({ answer, solution, ...p }) => p) })) })) });
// Các ô chấm điểm: mỗi ý (hoặc cả câu nếu không có ý) là một ô, khoá "s.q" hoặc "s.q.p"
export function slots(e) {
  const out = [];
  e.sections.forEach((s, si) => s.questions.forEach((q, qi) => {
    if (q.parts?.length) {
      const each = q.parts.every((p) => p.points) ? null : q.points / q.parts.length;
      q.parts.forEach((p, pi) => out.push({ key: `${si}.${qi}.${pi}`, points: p.points || each, q, p }));
    } else out.push({ key: `${si}.${qi}`, points: q.points, q });
  }));
  return out;
}
// Đề có sẵn, hoặc đề máy ghép (mix-...); qids: danh sách câu đã lưu trong bài làm
const findExam = (id, qids) => EXAMS.find((x) => x.id === id) || (isMix(id) ? mixExam(id, qids) : null);
const MAX_PAGES = 12;
const cleanPages = (pages) => (Array.isArray(pages) ? pages : [])
  .filter((p) => typeof p === "string" && /^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(p) && p.length < 6_000_000)
  .slice(0, MAX_PAGES);
// Mỗi ô chấm thành một "câu" để Gemini tách/chấm
const asQuestions = (S, e) => S.map((s) => ({
  subj: subjOf(e), grade: e.grade || 9,
  question: (s.p ? `${s.q.stem || ""}\nÝ ${s.p.label}) ${s.p.text}` : s.q.stem || "") + ` (tối đa ${s.points} điểm)`,
  type: isAuto(s.q) ? s.q.type : "tu_luan", choices: s.q.choices || [],
  answer: (s.p || s.q).answer || "", solution: (s.p || s.q).solution || "", points: s.points,
}));
const sum = (o) => Math.round(Object.values(o).reduce((a, x) => a + (+x || 0), 0) * 100) / 100;

// AI đọc ảnh/chữ và chấm. Trả về {scores, feedback, transcripts, pagesOf}
async function aiGrade(env, e, S, answers, pages, score = true, pause) {
  const qs = asQuestions(S, e);
  const ans = S.map((s) => ({ text: isAuto(s.q) ? "" : answers[s.key] || "", choice: isAuto(s.q) ? answers[s.key] || "" : "" }));
  let r;
  if (pages.length) r = await gradeWhole(env, qs, ans, pages, { score, pause });
  else r = { answers: ans, grading: score ? await gradeAnswers(env, qs, ans, { pause }) : qs.map(() => ({ pending: true, score: 0 })) };
  const out = { scores: {}, feedback: {}, transcripts: {}, pagesOf: {}, choices: {}, pending: [], busy: r.grading.some((g) => g?.busy) };
  S.forEach((s, i) => {
    const a = r.answers[i] || {}, g = r.grading[i] || {};
    if (a.fromWhole) { out.transcripts[s.key] = a.text || ""; out.pagesOf[s.key] = a.pages || []; }
    if (isAuto(s.q) && a.choice) out.choices[s.key] = a.choice;
    if (g.pending) out.pending.push(s.key);
    out.scores[s.key] = Math.round(Math.max(0, Math.min(1, +g.score || 0)) * s.points * 100) / 100;
    if (g.feedback) out.feedback[s.key] = g.feedback;
  });
  return out;
}
const noteWrong = (st, e, att) => noteAll(st, slots(e).map((s) => ({ id: slotId(e, s), s: subjOf(e), q: s.q, ans: att.answers[s.key] })));
async function putAttempt(env, sid, att) {
  const atts = await getJSON(env, `examatt:${sid}`, []);
  // Bài mới nộp thì thay cho bài cùng đề còn bỏ dở phần tự chấm
  await keep(env, `examatt:${sid}`, atts.some((a) => a.id === att.id) ? atts.map((a) => (a.id === att.id ? att : a)) : [att, ...atts.filter((a) => a.status !== "selfcheck" || a.examId !== att.examId)].slice(0, 60));
}
// Lưu bài vào danh sách bài làm của em; bài đã có điểm thì cộng XP, huy hiệu, sổ lỗi sai (một lần)
async function finish(env, sid, e, att) {
  let st = null, xp = 0, newBadges = [];
  if (att.status === "done" && !att.xpGiven) {
    att.xpGiven = true;
    xp = Math.round(30 + (att.score / att.total) * 70);
    st = await addXP(env, sid, xp, `Luyện đề: ${e.title}`);
    att.noted = noteWrong(st, e, att); // câu chấm tự động làm sai: ghi vào sổ lỗi sai
    st.exams = (st.exams || 0) + 1;
    if (att.score >= att.total) st.perfect = true;
    newBadges = awardBadges(st);
  }
  await putAttempt(env, sid, att);
  if (st) await keep(env, `stats:${sid}`, st);
  return { xp, newBadges };
}
// Điểm câu chấm tự động (trắc nghiệm, đúng/sai, trả lời ngắn)
const autoPts = (s, ans) => Math.round(autoGrade(s.q, ans).score * s.points * 1000) / 1000;

// ---------- Chấm (chạy nền, xem _job.js) ----------
const byAI = (att) => att.mode === "ai" || att.mode === "both";
// Đặt trạng thái cuối cho bài: có điểm, chuyển thầy cô, hay để em tự chấm nốt
function close(e, att) {
  if (att.mode === "teacher" || (att.mode === "both" && att.status !== "done")) att.status = "teacher";
  if (att.mode === "both" && att.status === "done") att.teacherPending = true; // đã có điểm AI, chờ thầy cô chấm lại
  if (att.status === "done") { att.score = sum(att.scores); att.total = e.totalPoints; att.finishedAt = Date.now(); }
}
// AI đọc ảnh và chấm, ghi kết quả vào att. Trả về true nếu AI chỉ đang bận, đáng chấm lại sau
async function mark(env, e, S, att, pages, pause) {
  const hasFree = S.some((s) => !isAuto(s.q)), useAI = byAI(att), auto = att.auto;
  let busy = false;
  att.status = "selfcheck";
  delete att.aiError;
  try {
    const r = await within(aiGrade(env, e, S, att.answers, pages, useAI && hasFree, pause));
    busy = r.busy;
    att.transcripts = r.transcripts; att.pagesOf = r.pagesOf;
    // HS ghi đáp án trên giấy (trắc nghiệm, đúng/sai, trả lời ngắn): AI đọc ra đáp án
    for (const [k, c] of Object.entries(r.choices)) if (!att.answers[k]) { att.answers[k] = c; const s = S.find((x) => x.key === k); auto[k] = autoPts(s, c); }
    if (useAI) {
      att.feedback = r.feedback;
      att.scores = { ...r.scores, ...auto };
      att.pendingKeys = r.pending;
      att.status = r.pending.length ? "selfcheck" : "done";
      att.gradedBy = "ai";
      att.ai = { scores: { ...att.scores }, feedback: { ...r.feedback }, score: sum(att.scores), pendingKeys: r.pending, at: Date.now() };
    }
  } catch (err) {
    busy = busyErr(err);
    att.aiError = err.message;
    if (!hasFree) { att.status = "done"; att.gradedBy = "ai"; } // không đọc được ảnh: vẫn chấm phần đã điền trên web
  }
  return busy;
}
// Một lượt chấm nền của bài đã lưu (att.job là lượt này). once: không hẹn chấm lại, xong là chốt
async function runJob(env, sid, e, att, pages, once) {
  const S = slots(e), job = att.job, busy = await mark(env, e, S, att, pages, once ? undefined : 20e3);
  const atts = await getJSON(env, `examatt:${sid}`, []), cur = atts.find((a) => a.id === att.id);
  // Trong lúc AI chấm, thầy cô đã chấm tay hoặc lượt khác đã nhận việc: giữ bản đang lưu
  if (cur && cur.job?.id !== job.id) return { attempt: pub(cur) };
  if (busy && !once && job.n < MAX_TRY && cur) {
    cur.job = { ...job, after: Date.now() + REST };
    await keep(env, `examatt:${sid}`, atts);
    return { attempt: pub(cur), again: REST / 1000 };
  }
  delete att.job;
  close(e, att);
  return { ...(await finish(env, sid, e, att)), attempt: att };
}

export async function onRequestGet({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  let e = findExam(params.id);
  if (!e) return bad("Không tìm thấy đề.", 404);
  const url = new URL(request.url);
  const attId = url.searchParams.get("attempt");
  if (sess.role === "teacher") {
    const sid = url.searchParams.get("student");
    if (sid && attId) {
      const st = (await getJSON(env, "students", [])).find((x) => x.id === sid);
      if (st && !canSeeStudent(sess, st)) return bad("Học sinh này do giáo viên khác phụ trách.", 403);
      const att = (await getJSON(env, `examatt:${sid}`, [])).find((a) => a.id === attId);
      if (att?.qids) e = findExam(params.id, att.qids);
      return json({ exam: e, attempt: pub(att) || null, student: st ? { id: st.id, name: st.name } : null, pages: att?.pageCount ? await getJSON(env, `exampages:${sid}:${attId}`, []) : [] });
    }
    return json({ exam: url.searchParams.get("full") ? e : hide(e) });
  }
  const atts = await getJSON(env, `examatt:${sess.id}`, []);
  const att = attId ? atts.find((a) => a.id === attId && a.examId === e.id) : null;
  if (url.searchParams.get("status")) return json({ state: stateOf(att), attempt: pub(att) || null }); // trang web hỏi đã chấm xong chưa
  if (att?.qids) e = findExam(params.id, att.qids);
  const pages = att?.pageCount ? await getJSON(env, `exampages:${sess.id}:${att.id}`, []) : [];
  // Đã nộp thì được xem lời giải
  return json({ exam: att ? e : hide(e), attempt: pub(att) || null, pages, history: atts.filter((a) => a.examId === e.id && a.status === "done").map(({ id, score, total, finishedAt }) => ({ id, score, total, finishedAt })) });
}

export async function onRequestPost(ctx) {
  const { request, env, params } = ctx;
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  let e = findExam(params.id);
  if (!e) return bad("Không tìm thấy đề.", 404);
  if (e.mix && b.attemptId) { // chấm tiếp một bài đã nộp: dùng đúng các câu của bài đó
    const old = (await getJSON(env, `examatt:${sess.role === "teacher" ? b.studentId : sess.id}`, [])).find((a) => a.id === b.attemptId);
    if (old?.qids) e = findExam(params.id, old.qids);
  }
  const S = slots(e);
  if (b.action === "submit") {
    const answers = {};
    for (const s of S) answers[s.key] = String(b.answers?.[s.key] ?? "").slice(0, 3000);
    const auto = {};
    for (const s of S) if (isAuto(s.q)) { answers[s.key] = normAns(s.q, answers[s.key]); auto[s.key] = autoPts(s, answers[s.key]); }
    const pages = cleanPages(b.pages);
    if (pages.reduce((n, p) => n + p.length, 0) > 20_000_000) return bad("Ảnh quá nặng, em bớt số trang hoặc chụp lại nhỏ hơn nhé.");
    // mode: "ai" | "teacher" | "both" (AI chấm ngay + gửi thầy cô chấm lại) | "self"
    let mode = ["ai", "teacher", "both", "self"].includes(b.mode) ? b.mode : "ai";
    if (sess.role !== "student" && (mode === "teacher" || mode === "both")) mode = "ai";
    const hasFree = S.some((s) => !isAuto(s.q));
    if (!hasFree) mode = "ai"; // đề chỉ có câu chấm tự động (kiểu tốt nghiệp THPT): có điểm ngay, không cần chờ thầy cô
    const att = { id: uid(8), examId: e.id, answers, auto, scores: { ...auto }, status: "selfcheck", mode, pageCount: pages.length,
      startedAt: b.startedAt || null, submittedAt: Date.now(), timeUsed: Math.max(0, Math.min(36000, +b.timeUsed || 0)), ...(e.mix ? { qids: mixIds(e.id) } : {}), ...proctorOf(b) };
    const hasWork = hasFree ? pages.length || S.some((s) => !isAuto(s.q) && answers[s.key].trim()) : pages.length && S.some((s) => !answers[s.key]);
    const useAI = mode === "ai" || mode === "both";
    const needAI = mode !== "self" && hasWork && (useAI || pages.length); // thầy cô chấm mà không có ảnh thì không có gì để máy tách
    if (!needAI && useAI) { // không có bài tự luận (hoặc bỏ trống hết): chấm luôn
      att.status = "done"; att.gradedBy = "ai";
      for (const s of S) if (!isAuto(s.q)) att.scores[s.key] = 0;
      att.ai = { scores: { ...att.scores }, feedback: {}, score: sum(att.scores), pendingKeys: [], at: Date.now() };
    }
    if (sess.role !== "student") { // thầy cô làm thử đề: không lưu, chờ chấm xong
      if (needAI) await mark(env, e, S, att, pages);
      close(e, att);
      return json({ exam: e, attempt: att, pages, xp: 0, newBadges: [] });
    }
    if (pages.length) await putJSON(env, `exampages:${sess.id}:${att.id}`, pages);
    const out = { exam: e, ...(b.stream ? {} : { pages }) };
    if (!needAI) { close(e, att); return json({ ...out, ...(await finish(env, sess.id, e, att)), attempt: att }); }
    att.job = newJob(); att.status = mode === "teacher" ? "teacher" : "grading";
    await putAttempt(env, sess.id, att);
    return twoStep(ctx, b, { ...out, attempt: pub(att) }, () => runJob(env, sess.id, e, att, pages, !b.stream));
  }
  // Chấm tiếp bài đang chấm dở (học sinh đóng trang giữa chừng, AI bận), hoặc em nhờ AI chấm lại bài AI chưa chấm được
  if (b.action === "run") {
    const sid = sess.role === "teacher" ? String(b.studentId || "") : sess.id;
    if (sess.role === "teacher") {
      const stu = (await getJSON(env, "students", [])).find((x) => x.id === sid);
      if (!stu || !canSeeStudent(sess, stu)) return bad("Học sinh này do giáo viên khác phụ trách.", 403);
    }
    const atts = await getJSON(env, `examatt:${sid}`, []), att = atts.find((a) => a.id === b.attemptId);
    if (!att) return bad("Không tìm thấy bài làm.", 404);
    const retry = b.retry && sess.role === "student" && !att.job && att.status === "selfcheck" && byAI(att);
    if (!att.job && !retry) return json({ attempt: att });
    if (att.job && !due(att.job)) return json({ attempt: pub(att), again: secsLeft(att.job) });
    if (att.job?.n >= MAX_TRY) { // đã thử nhiều lượt: thôi, để em gửi thầy cô hoặc nhờ chấm lại sau
      delete att.job; att.status = "selfcheck"; att.aiError = "AI đang quá tải";
      close(e, att);
      return json({ ...(await finish(env, sid, e, att)), attempt: att });
    }
    att.job = newJob(att.job);
    if (retry) att.status = "grading";
    await putJSON(env, `examatt:${sid}`, atts);
    const pages = att.pageCount ? await getJSON(env, `exampages:${sid}:${att.id}`, []) : [];
    return twoStep(ctx, b, { attempt: pub(att) }, () => runJob(env, sid, e, att, pages, !b.stream));
  }
  if (b.action === "toTeacher" && sess.role === "student") { // HS gửi bài đang dở (AI lỗi / chưa tự chấm) cho thầy cô
    const atts = await getJSON(env, `examatt:${sess.id}`, []);
    const att = atts.find((a) => a.id === b.attemptId);
    if (!att || att.status !== "selfcheck") return bad("Không tìm thấy bài làm.", 404);
    att.status = "teacher"; att.mode = att.ai ? "both" : "teacher";
    await putJSON(env, `examatt:${sess.id}`, atts);
    return json({ attempt: att });
  }
  if (b.action === "aiSuggest" || b.action === "tgrade") { // giáo viên chấm bài luyện đề của HS
    if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
    const stu = (await getJSON(env, "students", [])).find((x) => x.id === b.studentId);
    if (stu && !canSeeStudent(sess, stu)) return bad("Học sinh này do giáo viên khác phụ trách.", 403);
    const atts = await getJSON(env, `examatt:${b.studentId}`, []);
    const att = atts.find((a) => a.id === b.attemptId);
    if (!att) return bad("Không tìm thấy bài làm.", 404);
    if (b.action === "aiSuggest") {
      const pages = att.pageCount ? await getJSON(env, `exampages:${b.studentId}:${att.id}`, []) : [];
      const r = await aiGrade(env, e, S, att.answers, pages, true);
      // lưu riêng điểm AI để hiện cạnh điểm thầy cô
      const sc = { ...r.scores, ...att.auto };
      const ai = { scores: sc, feedback: r.feedback, score: sum(sc), pendingKeys: r.pending, at: Date.now() };
      const now = await getJSON(env, `examatt:${b.studentId}`, []); // trong lúc AI chấm có thể em vừa nộp bài khác: đọc lại rồi mới ghi
      await putJSON(env, `examatt:${b.studentId}`, now.map((a) => (a.id === att.id ? { ...a, ai } : a)));
      return json({ scores: { ...r.scores, ...att.auto }, feedback: r.feedback, transcripts: r.transcripts, pagesOf: r.pagesOf });
    }
    for (const s of S) {
      if (isAuto(s.q)) continue;
      const v = +b.scores?.[s.key];
      att.scores[s.key] = Math.max(0, Math.min(s.points, isFinite(v) ? v : 0));
    }
    att.scores = { ...att.scores, ...att.auto };
    att.feedback = Object.fromEntries(Object.entries(b.feedback || {}).map(([k, v]) => [k, String(v).slice(0, 2000)]));
    att.comment = String(b.comment || "").slice(0, 2000);
    att.score = sum(att.scores); att.total = e.totalPoints; att.status = "done"; att.gradedBy = "teacher"; att.finishedAt = att.finishedAt || Date.now();
    att.teacher = { scores: { ...att.scores }, score: att.score, at: Date.now() };
    att.teacherPending = false;
    delete att.job; // AI còn đang đọc bài thì thôi, điểm thầy cô là chính thức
    const extra = await finish(env, b.studentId, e, att);
    return json({ attempt: att, ...extra });
  }
  if (b.action === "grade") {
    // HS tự chấm phần tự luận theo lời giải; phần còn lại đã chấm tự động
    const scores = {};
    for (const s of S) {
      if (isAuto(s.q)) continue;
      const v = +b.scores?.[s.key];
      scores[s.key] = Math.max(0, Math.min(s.points, isFinite(v) ? v : 0));
    }
    let att = b.attempt;
    if (sess.role === "student") {
      const atts = await getJSON(env, `examatt:${sess.id}`, []);
      att = atts.find((a) => a.id === b.attemptId);
      if (!att) return bad("Không tìm thấy bài làm.", 404);
      if (att.status === "done") return bad("Bài này đã chấm xong.");
      if (att.status === "grading") return bad("AI đang chấm bài này, em chờ một chút nhé.");
    }
    if (!att) return bad("Thiếu bài làm.");
    att.scores = { ...scores, ...att.auto };
    att.gradedBy = att.gradedBy || "self";
    att.score = sum(att.scores);
    att.total = e.totalPoints;
    att.status = "done";
    att.finishedAt = Date.now();
    let newBadges = [], xp = 0;
    if (sess.role === "student") {
      xp = Math.round(30 + (att.score / att.total) * 70);
      const st = await addXP(env, sess.id, xp, `Luyện đề: ${e.title}`);
      att.noted = noteWrong(st, e, att);
      const atts = await getJSON(env, `examatt:${sess.id}`, []);
      await putJSON(env, `examatt:${sess.id}`, atts.map((a) => (a.id === att.id ? att : a)));
      st.exams = (st.exams || 0) + 1;
      if (att.score >= att.total) st.perfect = true;
      newBadges = awardBadges(st);
      await putJSON(env, `stats:${sess.id}`, st);
    }
    return json({ attempt: att, xp, newBadges });
  }
  return bad("Thiếu action.");
}

// Số lần rời trang khi làm bài (do trình duyệt của học sinh đếm, xem public/js/proctor.js)
function proctorOf(b) {
  const p = b && b.proctor;
  if (!p || typeof p !== "object") return {};
  return { leaves: Math.max(0, Math.min(999, Math.floor(+p.leaves || 0))), away: Math.max(0, Math.min(36000, Math.round((+p.awayMs || 0) / 1000))) };
}
