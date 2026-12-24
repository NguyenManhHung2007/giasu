import { json, bad, readBody, getJSON, putJSON, uid, getSession, requireRole, addXP, awardBadges } from "../../_lib.js";
import { canSeeStudent } from "../../_accounts.js";
import { gradeWhole, gradeAnswers } from "../../_grade.js";
import { EXAMS } from "../../_data/all.js";
import { subjOf } from "../../_grades.js";
import { isAuto, normAns, autoGrade } from "../../_qtype.js";
import { isMix, mixExam, mixIds } from "../../_mix.js";
import { noteAll, slotId } from "../../_wrong.js";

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
async function aiGrade(env, e, S, answers, pages, score = true) {
  const qs = asQuestions(S, e);
  const ans = S.map((s) => ({ text: isAuto(s.q) ? "" : answers[s.key] || "", choice: isAuto(s.q) ? answers[s.key] || "" : "" }));
  let r;
  if (pages.length) r = await gradeWhole(env, qs, ans, pages, { score });
  else r = { answers: ans, grading: score ? await gradeAnswers(env, qs, ans) : qs.map(() => ({ pending: true, score: 0 })) };
  const out = { scores: {}, feedback: {}, transcripts: {}, pagesOf: {}, choices: {}, pending: [] };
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
async function finish(env, sid, e, att) {
  const atts = await getJSON(env, `examatt:${sid}`, []);
  await putJSON(env, `examatt:${sid}`, atts.some((a) => a.id === att.id) ? atts.map((a) => (a.id === att.id ? att : a)) : [att, ...atts].slice(0, 60));
  if (att.status !== "done" || att.xpGiven) return { xp: 0, newBadges: [] };
  att.xpGiven = true;
  const xp = Math.round(30 + (att.score / att.total) * 70);
  const st = await addXP(env, sid, xp, `Luyện đề: ${e.title}`);
  att.noted = noteWrong(st, e, att); // câu chấm tự động làm sai: ghi vào sổ lỗi sai
  await putJSON(env, `examatt:${sid}`, (await getJSON(env, `examatt:${sid}`, [])).map((a) => (a.id === att.id ? att : a)));
  st.exams = (st.exams || 0) + 1;
  if (att.score >= att.total) st.perfect = true;
  const newBadges = awardBadges(st);
  await putJSON(env, `stats:${sid}`, st);
  return { xp, newBadges };
}
// Điểm câu chấm tự động (trắc nghiệm, đúng/sai, trả lời ngắn)
const autoPts = (s, ans) => Math.round(autoGrade(s.q, ans).score * s.points * 1000) / 1000;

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
      return json({ exam: e, attempt: att || null, student: st ? { id: st.id, name: st.name } : null, pages: att?.pageCount ? await getJSON(env, `exampages:${sid}:${attId}`, []) : [] });
    }
    return json({ exam: url.searchParams.get("full") ? e : hide(e) });
  }
  const atts = await getJSON(env, `examatt:${sess.id}`, []);
  const att = attId ? atts.find((a) => a.id === attId && a.examId === e.id) : null;
  if (att?.qids) e = findExam(params.id, att.qids);
  const pages = att?.pageCount ? await getJSON(env, `exampages:${sess.id}:${att.id}`, []) : [];
  // Đã nộp thì được xem lời giải
  return json({ exam: att ? e : hide(e), attempt: att || null, pages, history: atts.filter((a) => a.examId === e.id && a.status === "done").map(({ id, score, total, finishedAt }) => ({ id, score, total, finishedAt })) });
}

export async function onRequestPost({ request, env, params }) {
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
    const useAI = mode === "ai" || mode === "both";
    const att = { id: uid(8), examId: e.id, answers, auto, scores: { ...auto }, status: "selfcheck", mode, pageCount: pages.length,
      startedAt: b.startedAt || null, submittedAt: Date.now(), timeUsed: Math.max(0, Math.min(36000, +b.timeUsed || 0)), ...(e.mix ? { qids: mixIds(e.id) } : {}), ...proctorOf(b) };
    const hasWork = hasFree ? pages.length || S.some((s) => !isAuto(s.q) && answers[s.key].trim()) : pages.length && S.some((s) => !answers[s.key]);
    if (mode !== "self" && hasWork) {
      try {
        const r = await aiGrade(env, e, S, answers, pages, useAI && hasFree);
        att.transcripts = r.transcripts; att.pagesOf = r.pagesOf;
        // HS ghi đáp án trên giấy (trắc nghiệm, đúng/sai, trả lời ngắn): AI đọc ra đáp án
        for (const [k, c] of Object.entries(r.choices)) if (!answers[k]) { answers[k] = c; const s = S.find((x) => x.key === k); auto[k] = autoPts(s, c); }
        if (useAI) {
          att.feedback = r.feedback;
          att.scores = { ...r.scores, ...auto };
          att.pendingKeys = r.pending;
          att.status = r.pending.length ? "selfcheck" : "done";
          att.gradedBy = "ai";
          att.ai = { scores: { ...att.scores }, feedback: { ...r.feedback }, score: sum(att.scores), pendingKeys: r.pending, at: Date.now() };
        }
      } catch (err) {
        att.aiError = err.message;
        if (!hasFree) { att.status = "done"; att.gradedBy = "ai"; } // không đọc được ảnh: vẫn chấm phần đã điền trên web
      }
    } else if (useAI) { // không có bài tự luận (hoặc bỏ trống hết): chấm luôn
      att.status = "done"; att.gradedBy = "ai";
      for (const s of S) if (!isAuto(s.q)) att.scores[s.key] = 0;
      att.ai = { scores: { ...att.scores }, feedback: {}, score: sum(att.scores), pendingKeys: [], at: Date.now() };
    }
    if (mode === "teacher" || (mode === "both" && att.status !== "done")) att.status = "teacher";
    if (mode === "both" && att.status === "done") att.teacherPending = true; // đã có điểm AI, chờ thầy cô chấm lại
    if (att.status === "done") { att.score = sum(att.scores); att.total = e.totalPoints; att.finishedAt = Date.now(); }
    let extra = { xp: 0, newBadges: [] };
    if (sess.role === "student") {
      if (pages.length) await putJSON(env, `exampages:${sess.id}:${att.id}`, pages);
      const atts = await getJSON(env, `examatt:${sess.id}`, []);
      await putJSON(env, `examatt:${sess.id}`, [att, ...atts.filter((a) => a.status !== "selfcheck" || a.examId !== e.id)].slice(0, 60));
      extra = await finish(env, sess.id, e, att);
    }
    return json({ exam: e, attempt: att, pages, ...extra });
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
      att.ai = { scores: sc, feedback: r.feedback, score: sum(sc), pendingKeys: r.pending, at: Date.now() };
      await putJSON(env, `examatt:${b.studentId}`, atts);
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
