import { json, bad, getJSON, getSession } from "../../_lib.js";
import { canSeeStudent } from "../../_accounts.js";
import { EXAMS } from "../../_data/all.js";
import { subjOf } from "../../_grades.js";
import { isAuto } from "../../_qtype.js";
import { isMix, mixExam } from "../../_mix.js";
import { due } from "../../_job.js";

const meta = (e) => ({ subj: subjOf(e), grade: e.grade || 9, id: e.id, title: e.title, group: e.group, source: e.source, duration: e.duration, totalPoints: e.totalPoints,
  questionCount: e.sections.reduce((s, x) => s + x.questions.length, 0), hasMcq: e.sections.some((s) => s.questions.some((q) => q.type === "trac_nghiem")),
  auto: e.sections.every((s) => s.questions.every(isAuto)) || undefined, mix: e.mix });
// Đề máy ghép chỉ hiện trong danh sách khi đã có người làm
const mixesOf = (ids) => [...new Set(ids)].filter(isMix).map((id) => meta(mixExam(id)));

// Danh sách đề. HS: kèm điểm cao nhất của mình. GV: kèm kết quả của từng HS.
export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const list = EXAMS.map(meta);
  if (sess.role === "student") {
    const atts = await getJSON(env, `examatt:${sess.id}`, []);
    return json([...mixesOf(atts.map((a) => a.examId)), ...list].map((e) => {
      const mine = atts.filter((a) => a.examId === e.id && a.status === "done");
      return { ...e, attempts: mine.length, best: mine.length ? Math.max(...mine.map((a) => a.score)) : null, pending: atts.find((a) => a.examId === e.id && a.status === "selfcheck")?.id || null,
        grading: atts.find((a) => a.examId === e.id && a.status === "grading")?.id || null,
        waiting: atts.find((a) => a.examId === e.id && (a.status === "teacher" || a.teacherPending))?.id || null };
    }));
  }
  const students = (await getJSON(env, "students", [])).filter((s) => canSeeStudent(sess, s));
  const results = await Promise.all(students.map(async (s) => ({ id: s.id, name: s.name,
    attempts: (await getJSON(env, `examatt:${s.id}`, [])).filter((a) => a.status === "done").map(({ id, examId, score, total, finishedAt, timeUsed }) => ({ id, examId, score, total, finishedAt, timeUsed })) })));
  // Bài HS gửi thầy cô chấm
  const queue = [], running = []; // running: bài AI đang chấm; due: lượt chấm bị ngắt giữa chừng, trang của thầy cô gọi chấm tiếp
  await Promise.all(students.map(async (s) => {
    for (const a of await getJSON(env, `examatt:${s.id}`, [])) if (a.job) running.push({ studentId: s.id, name: s.name, id: a.id, examId: a.examId, due: due(a.job), split: a.status === "teacher" });
      else if (a.status === "teacher" || a.teacherPending) queue.push({ studentId: s.id, name: s.name, id: a.id, examId: a.examId, submittedAt: a.submittedAt, pageCount: a.pageCount || 0, aiScore: a.ai?.score ?? null, total: a.total || null });
  }));
  queue.sort((a, b) => a.submittedAt - b.submittedAt);
  return json({ exams: [...mixesOf([...results.flatMap((r) => r.attempts), ...queue, ...running].map((a) => a.examId)), ...list], results, queue, running });
}
