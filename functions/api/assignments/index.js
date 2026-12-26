import { json, bad, readBody, getJSON, putJSON, uid, getSession, requireRole } from "../../_lib.js";
import { canSeeAssignment, canSeeStudent } from "../../_accounts.js";
import { subjOf } from "../../_grades.js";
import { levelOf } from "../../_level.js";
import { due } from "../../_job.js";

// Cách chấm: "ai" | "teacher" | "both" (AI chấm ngay + giáo viên chấm lại, lưu cả hai điểm)
const modeOf = (a) => (a.grading === "teacher" || a.grading === "both" ? a.grading : "ai");
const cleanImg = (x) => (typeof x === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(x) && x.length < 600_000 ? x : "");

// Danh sách bài giao. GV: tất cả + trạng thái nộp của từng HS. HS: bài được giao cho mình.
export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const list = await getJSON(env, "assignments", []);
  if (sess.role === "teacher") {
    const out = await Promise.all(list.filter((a) => canSeeAssignment(sess, a)).map(async (a) => {
      const subs = await Promise.all(a.studentIds.map((sid) => getJSON(env, `sub:${a.id}:${sid}`)));
      const status = {};
      a.studentIds.forEach((sid, i) => {
        const s = subs[i];
        const m = modeOf(a);
        status[sid] = s ? { submittedAt: s.submittedAt, score: s.finalScore ?? s.score, reviewed: !!s.reviewed, pages: s.pageCount || 0, leaves: s.leaves || 0,
          aiScore: s.ai?.score ?? (m !== "teacher" && !s.reviewed ? s.score : null), teacherScore: s.reviewed ? s.finalScore ?? s.score : null,
          running: !!s.job, due: due(s.job), // AI đang chấm; due: lượt chấm bị ngắt giữa chừng, trang của thầy cô gọi chấm tiếp
          pending: !s.job && (s.grading?.some((g) => g.pending) || m !== "ai") && !s.reviewed } : null;
      });
      return { ...a, questions: undefined, questionCount: a.questions.length, subj: subjOf(a), status };
    }));
    return json(out);
  }
  const mine = list.filter((a) => a.studentIds.includes(sess.id));
  const out = await Promise.all(mine.map(async (a) => {
    const s = await getJSON(env, `sub:${a.id}:${sess.id}`);
    return { id: a.id, subj: subjOf(a), title: a.title, description: a.description, dueAt: a.dueAt, createdAt: a.createdAt, questionCount: a.questions.length,
      grading: modeOf(a),
      submitted: s ? { submittedAt: s.submittedAt, score: modeOf(a) === "teacher" && !s.reviewed ? null : s.finalScore ?? s.score,
        aiScore: modeOf(a) === "teacher" && !s.reviewed ? null : s.ai?.score ?? null, teacherScore: s.reviewed ? s.finalScore ?? s.score : null, running: !!s.job && modeOf(a) !== "teacher",
        waiting: modeOf(a) !== "ai" && !s.reviewed } : null };
  }));
  return json(out);
}

export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const b = await readBody(request);
  if (!b.title?.trim()) return bad("Thiếu tên bài.");
  if (!Array.isArray(b.questions) || !b.questions.length) return bad("Chưa chọn câu hỏi nào.");
  if (!Array.isArray(b.studentIds) || !b.studentIds.length) return bad("Chưa chọn học sinh.");
  const students = await getJSON(env, "students", []);
  const ok = new Set(students.filter((s) => canSeeStudent(sess, s)).map((s) => s.id));
  b.studentIds = b.studentIds.filter((id) => ok.has(id));
  if (!b.studentIds.length) return bad("Chưa chọn học sinh.");
  const a = {
    id: uid(8), subj: b.questions.some((q) => subjOf(q) === "khtn") ? "khtn" : "toan", title: b.title.trim().slice(0, 120), description: (b.description || "").slice(0, 1000),
    dueAt: b.dueAt || null, createdAt: Date.now(), teacherId: sess.uid, studentIds: b.studentIds, grading: ["teacher", "both"].includes(b.grading) ? b.grading : "ai",
    questions: b.questions.slice(0, 50).map((q) => ({
      id: q.id || uid(6), question: q.question, type: q.type, choices: q.choices || [], answer: q.answer || "", solution: q.solution || "",
      topic: q.topic || "", subj: subjOf(q), grade: +q.grade || undefined, bai: +q.bai || undefined, level: levelOf(q) || undefined, hasFigure: !!q.hasFigure, source: q.source || "", points: +q.points || 1,
      image: cleanImg(q.image) || undefined, figureNote: q.figureNote ? String(q.figureNote).slice(0, 1000) : undefined,
    })),
  };
  const list = await getJSON(env, "assignments", []);
  list.unshift(a);
  await putJSON(env, "assignments", list);
  return json({ id: a.id });
}
