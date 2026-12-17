import { json, bad, readBody, getJSON, putJSON, getSession, requireRole, addXP, awardBadges } from "../../_lib.js";
import { strip } from "../bank.js";
import { gradeAnswers } from "../../_grade.js";

const findA = async (env, id) => (await getJSON(env, "assignments", [])).find((a) => a.id === id);
const total = (a, grading) => {
  const max = a.questions.reduce((s, q) => s + (q.points || 1), 0);
  const got = a.questions.reduce((s, q, i) => s + (q.points || 1) * (grading[i]?.score || 0), 0);
  return Math.round((got / max) * 100) / 10; // thang 10
};

// GET: chi tiết bài. GV có ?student= để xem bài làm của HS.
export async function onRequestGet({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const a = await findA(env, params.id);
  if (!a) return bad("Không tìm thấy bài.", 404);
  if (sess.role === "teacher") {
    const sid = new URL(request.url).searchParams.get("student");
    if (sid) return json({ assignment: a, submission: await getJSON(env, `sub:${a.id}:${sid}`) });
    return json({ assignment: a });
  }
  if (!a.studentIds.includes(sess.id)) return bad("Bài này không giao cho bạn.", 403);
  const sub = await getJSON(env, `sub:${a.id}:${sess.id}`);
  const draft = sub ? null : await getJSON(env, `draft:${a.id}:${sess.id}`);
  return json({ assignment: sub ? a : { ...a, questions: a.questions.map(strip), studentIds: undefined }, submission: sub, draft });
}

// POST: HS nộp bài (hoặc lưu nháp với {draft:true})
export async function onRequestPost({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "student")) return bad("Chỉ học sinh mới nộp bài.", 403);
  const a = await findA(env, params.id);
  if (!a || !a.studentIds.includes(sess.id)) return bad("Không tìm thấy bài.", 404);
  if (await getJSON(env, `sub:${a.id}:${sess.id}`)) return bad("Bạn đã nộp bài này rồi.");
  const b = await readBody(request);
  const answers = (b.answers || []).slice(0, a.questions.length).map((x) => ({
    text: String(x?.text || "").slice(0, 5000), choice: x?.choice || "", image: typeof x?.image === "string" && x.image.length < 1_500_000 ? x.image : "",
  }));
  if (b.draft) {
    await putJSON(env, `draft:${a.id}:${sess.id}`, { answers: answers.map((x) => ({ ...x, image: "" })), savedAt: Date.now() });
    return json({ ok: true });
  }
  const grading = await gradeAnswers(env, a.questions, answers);
  const score = total(a, grading);
  const sub = { answers, grading, score, submittedAt: Date.now(), late: a.dueAt ? Date.now() > new Date(a.dueAt).getTime() : false };
  await putJSON(env, `sub:${a.id}:${sess.id}`, sub);
  await env.DB.delete(`draft:${a.id}:${sess.id}`);
  const st = await addXP(env, sess.id, Math.round(20 + score * 8), `Nộp bài: ${a.title}`);
  st.submitted = (st.submitted || 0) + 1;
  if (score >= 10) st.perfect = true;
  const newBadges = awardBadges(st);
  await putJSON(env, `stats:${sess.id}`, st);
  return json({ submission: sub, assignment: a, newBadges, xp: Math.round(20 + score * 8) });
}

// PUT: GV sửa điểm / nhận xét. Body {studentId, grading:[{score,feedback}], comment}
export async function onRequestPut({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const a = await findA(env, params.id);
  const b = await readBody(request);
  const key = `sub:${params.id}:${b.studentId}`;
  const sub = await getJSON(env, key);
  if (!a || !sub) return bad("Không tìm thấy bài làm.", 404);
  if (Array.isArray(b.grading)) b.grading.forEach((g, i) => {
    if (!sub.grading[i]) return;
    if (typeof g.score === "number") sub.grading[i].score = Math.max(0, Math.min(1, g.score));
    if (typeof g.feedback === "string") sub.grading[i].feedback = g.feedback;
    sub.grading[i].pending = false;
  });
  sub.score = total(a, sub.grading);
  if (typeof b.finalScore === "number") sub.finalScore = b.finalScore; else delete sub.finalScore;
  sub.comment = (b.comment || "").slice(0, 2000);
  sub.reviewed = true;
  await putJSON(env, key, sub);
  return json(sub);
}

export async function onRequestDelete({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const url = new URL(request.url);
  const sid = url.searchParams.get("student");
  if (sid) { // cho HS làm lại
    await env.DB.delete(`sub:${params.id}:${sid}`);
    return json({ ok: true });
  }
  const list = await getJSON(env, "assignments", []);
  const a = list.find((x) => x.id === params.id);
  await putJSON(env, "assignments", list.filter((x) => x.id !== params.id));
  if (a) await Promise.all(a.studentIds.map((sid) => env.DB.delete(`sub:${a.id}:${sid}`)));
  return json({ ok: true });
}
