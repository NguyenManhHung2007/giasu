import { json, bad, readBody, getJSON, putJSON, uid, getSession, addXP, awardBadges } from "../../_lib.js";
import EXAMS from "../../_data/exams.js";

const hide = (e) => ({ ...e, sections: e.sections.map((s) => ({ ...s, questions: s.questions.map(({ answer, solution, parts, ...q }) => ({ ...q, parts: parts.map(({ answer, solution, ...p }) => p) })) })) });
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
const L = (s) => String(s || "").trim().toUpperCase().replace(/[^A-D]/g, "").slice(0, 1);

export async function onRequestGet({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const e = EXAMS.find((x) => x.id === params.id);
  if (!e) return bad("Không tìm thấy đề.", 404);
  const url = new URL(request.url);
  if (sess.role === "teacher") return json({ exam: url.searchParams.get("full") ? e : hide(e) });
  const atts = await getJSON(env, `examatt:${sess.id}`, []);
  const attId = url.searchParams.get("attempt");
  const att = attId ? atts.find((a) => a.id === attId && a.examId === e.id) : null;
  // Đã nộp thì được xem lời giải
  return json({ exam: att ? e : hide(e), attempt: att || null, history: atts.filter((a) => a.examId === e.id && a.status === "done").map(({ id, score, total, finishedAt }) => ({ id, score, total, finishedAt })) });
}

export async function onRequestPost({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const e = EXAMS.find((x) => x.id === params.id);
  if (!e) return bad("Không tìm thấy đề.", 404);
  const b = await readBody(request);
  const S = slots(e);
  if (b.action === "submit") {
    const answers = {};
    for (const s of S) answers[s.key] = String(b.answers?.[s.key] ?? "").slice(0, 3000);
    const auto = {};
    for (const s of S) if (s.q.type === "trac_nghiem") auto[s.key] = L(answers[s.key]) && L(answers[s.key]) === L(s.q.answer) ? s.points : 0;
    const att = { id: uid(8), examId: e.id, answers, auto, scores: { ...auto }, status: "selfcheck", startedAt: b.startedAt || null, submittedAt: Date.now(), timeUsed: Math.max(0, Math.min(36000, +b.timeUsed || 0)) };
    if (sess.role === "student") {
      const atts = await getJSON(env, `examatt:${sess.id}`, []);
      await putJSON(env, `examatt:${sess.id}`, [att, ...atts.filter((a) => a.status === "done" || a.examId !== e.id)].slice(0, 60));
    }
    return json({ exam: e, attempt: att });
  }
  if (b.action === "grade") {
    // HS tự chấm phần tự luận theo lời giải; trắc nghiệm đã chấm tự động
    const scores = {};
    for (const s of S) {
      if (s.q.type === "trac_nghiem") continue;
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
    att.score = Math.round(Object.values(att.scores).reduce((a, x) => a + x, 0) * 100) / 100;
    att.total = e.totalPoints;
    att.status = "done";
    att.finishedAt = Date.now();
    let newBadges = [], xp = 0;
    if (sess.role === "student") {
      const atts = await getJSON(env, `examatt:${sess.id}`, []);
      await putJSON(env, `examatt:${sess.id}`, atts.map((a) => (a.id === att.id ? att : a)));
      xp = Math.round(30 + (att.score / att.total) * 70);
      const st = await addXP(env, sess.id, xp, `Luyện đề: ${e.title}`);
      st.exams = (st.exams || 0) + 1;
      if (att.score >= att.total) st.perfect = true;
      newBadges = awardBadges(st);
      await putJSON(env, `stats:${sess.id}`, st);
    }
    return json({ attempt: att, xp, newBadges });
  }
  return bad("Thiếu action.");
}
