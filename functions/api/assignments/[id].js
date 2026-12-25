import { json, bad, readBody, getJSON, putJSON, getSession, requireRole, addXP, awardBadges } from "../../_lib.js";
import { strip } from "../bank.js";
import { gradeAnswers, gradeLocalOnly, gradeWhole } from "../../_grade.js";
import { canSeeAssignment } from "../../_accounts.js";
import { subjOf } from "../../_grades.js";
import { BANK } from "../../_data/all.js";
import { noteAll } from "../../_wrong.js";
import { levelOf } from "../../_level.js";

let bankIds = null;
const inBank = (q) => !q.image && !q.hasFigure && (String(q.id).startsWith("c_") || (bankIds ||= new Set(BANK.map((x) => x.id))).has(q.id)); // chỉ ghi sổ lỗi sai những câu lấy lại được đủ đề bài từ kho

// Bài giao trước 25/12/2026 lưu mức cũ của câu: câu còn trong kho thì lấy mức mới của kho
let bankLevel = null;
const levels = (a) => ({ ...a, questions: a.questions.map(({ difficulty, ...q }) => ({ ...q, level: q.level || (bankLevel ||= new Map(BANK.map((x) => [x.id, x.level]))).get(q.id) || levelOf({ ...q, difficulty }) || undefined })) });

const findA = async (env, id) => (await getJSON(env, "assignments", [])).find((a) => a.id === id);
const total = (a, grading) => {
  const max = a.questions.reduce((s, q) => s + (q.points || 1), 0);
  const got = a.questions.reduce((s, q, i) => s + (q.points || 1) * (grading[i]?.score || 0), 0);
  return Math.round((got / max) * 100) / 10; // thang 10
};

// Cách chấm: "ai" | "teacher" | "both" (AI chấm ngay, GV chấm lại; lưu riêng sub.ai và điểm GV)
const modeOf = (a) => (a.grading === "teacher" || a.grading === "both" ? a.grading : "ai");
const isTeacherMode = (a) => modeOf(a) === "teacher";
const clone = (x) => JSON.parse(JSON.stringify(x));
// Chế độ chỉ GV chấm: HS chỉ thấy điểm tự luận khi GV đã chấm. Chế độ cả hai: HS thấy điểm AI ngay, chờ điểm GV.
const forStudent = (a, sub) => {
  const waitTeacher = modeOf(a) !== "ai" && !sub.reviewed;
  if (!isTeacherMode(a) || sub.reviewed) return { ...sub, waitingTeacher: waitTeacher };
  return { ...sub, ai: undefined, score: null, waiting: true, waitingTeacher: true, grading: sub.grading.map((g) => (g.pending || g.ai ? { pending: true, score: 0, feedback: "" } : g)) };
};
const MAX_PAGES = 12;
const cleanPages = (pages) => (Array.isArray(pages) ? pages : [])
  .filter((p) => typeof p === "string" && /^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(p) && p.length < 6_000_000)
  .slice(0, MAX_PAGES);

// GET: chi tiết bài. GV có ?student= để xem bài làm của HS.
export async function onRequestGet({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  let a = await findA(env, params.id);
  if (!a) return bad("Không tìm thấy bài.", 404);
  a = levels(a);
  if (sess.role === "teacher") {
    if (!canSeeAssignment(sess, a)) return bad("Bài này do giáo viên khác giao.", 403);
    const sid = new URL(request.url).searchParams.get("student");
    if (sid) return json({ assignment: a, submission: await getJSON(env, `sub:${a.id}:${sid}`), pages: await getJSON(env, `subpages:${a.id}:${sid}`, []) });
    return json({ assignment: a });
  }
  if (!a.studentIds.includes(sess.id)) return bad("Bài này không giao cho bạn.", 403);
  const sub = await getJSON(env, `sub:${a.id}:${sess.id}`);
  const draft = sub ? null : await getJSON(env, `draft:${a.id}:${sess.id}`);
  const pages = sub?.pageCount ? await getJSON(env, `subpages:${a.id}:${sess.id}`, []) : [];
  return json({ assignment: sub ? { ...a, studentIds: undefined } : { ...a, questions: a.questions.map(strip), studentIds: undefined }, submission: sub ? forStudent(a, sub) : null, draft, pages });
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
  const pages = cleanPages(b.pages);
  if (pages.reduce((n, p) => n + p.length, 0) > 20_000_000) return bad("Ảnh quá nặng, em bớt số trang hoặc chụp lại nhỏ hơn nhé.");
  const teacherMode = isTeacherMode(a);
  let grading, finalAnswers = answers, splitError = "";
  if (pages.length) {
    try {
      ({ answers: finalAnswers, grading } = await gradeWhole(env, a.questions, answers, pages, { score: !teacherMode }));
    } catch (e) {
      splitError = e.message; // không tách được: vẫn nhận bài, GV xem ảnh và chấm tay
      finalAnswers = answers.map((x) => ({ ...x, fromWhole: true }));
      grading = gradeLocalOnly(a.questions, finalAnswers);
    }
  } else grading = teacherMode ? gradeLocalOnly(a.questions, answers) : await gradeAnswers(env, a.questions, answers);
  const score = total(a, grading);
  const sub = { answers: finalAnswers, grading, score, mode: modeOf(a), pageCount: pages.length, splitError: splitError || undefined,
    submittedAt: Date.now(), late: a.dueAt ? Date.now() > new Date(a.dueAt).getTime() : false, ...proctorOf(b) };
  if (!teacherMode && !splitError) sub.ai = { grading: clone(grading), score, at: Date.now() };
  if (pages.length) await putJSON(env, `subpages:${a.id}:${sess.id}`, pages);
  const xp = teacherMode ? 20 : Math.round(20 + score * 8);
  sub.xpGiven = !teacherMode;
  await putJSON(env, `sub:${a.id}:${sess.id}`, sub);
  await env.DB.delete(`draft:${a.id}:${sess.id}`);
  const st = await addXP(env, sess.id, xp, `Nộp bài: ${a.title}`);
  st.submitted = (st.submitted || 0) + 1;
  if (!teacherMode && score >= 10) st.perfect = true;
  noteAll(st, a.questions.map((q, i) => ({ id: inBank(q) ? q.id : "", s: subjOf(q), q, ans: finalAnswers[i]?.choice })));
  const newBadges = awardBadges(st);
  await putJSON(env, `stats:${sess.id}`, st);
  return json({ submission: forStudent(a, sub), assignment: { ...a, studentIds: undefined }, newBadges, xp, pages });
}

// PUT: GV sửa điểm / nhận xét. Body {studentId, grading:[{score,feedback}], comment}
export async function onRequestPut({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const a = await findA(env, params.id);
  if (a && !canSeeAssignment(sess, a)) return bad("Bài này do giáo viên khác giao.", 403);
  const b = await readBody(request);
  const key = `sub:${params.id}:${b.studentId}`;
  const sub = await getJSON(env, key);
  if (!a || !sub) return bad("Không tìm thấy bài làm.", 404);
  if (b.aiGrade) { // GV nhờ AI chấm gợi ý (chưa tính là GV đã chấm)
    const pages = sub.pageCount ? await getJSON(env, `subpages:${a.id}:${b.studentId}`, []) : [];
    const r = pages.length
      ? await gradeWhole(env, a.questions, sub.answers.map((x) => ({ ...x, text: x.fromWhole ? "" : x.text })), pages, { score: true })
      : { answers: sub.answers, grading: await gradeAnswers(env, a.questions, sub.answers) };
    // Lưu riêng điểm AI; điểm GV (nếu đã chấm) giữ nguyên. Trình duyệt điền gợi ý vào ô để GV sửa rồi lưu.
    sub.answers = r.answers;
    sub.ai = { grading: r.grading, score: total(a, r.grading), at: Date.now() };
    if (!sub.reviewed) { sub.grading = r.grading.map((g) => ({ ...g, suggested: !!g.ai })); sub.score = sub.ai.score; }
    await putJSON(env, key, sub);
    return json(sub);
  }
  // Bài cũ (trước khi tách 2 điểm) do AI chấm: giữ lại điểm AI trước khi ghi điểm GV
  if (!sub.ai && !sub.reviewed && modeOf(a) !== "teacher" && sub.grading.some((g) => g.ai)) sub.ai = { grading: clone(sub.grading), score: sub.score, at: sub.submittedAt };
  if (Array.isArray(b.grading)) b.grading.forEach((g, i) => {
    if (!sub.grading[i]) return;
    if (typeof g.score === "number") sub.grading[i].score = Math.max(0, Math.min(1, g.score));
    if (typeof g.feedback === "string") sub.grading[i].feedback = g.feedback;
    sub.grading[i].pending = false;
  });
  sub.score = total(a, sub.grading);
  if (typeof b.finalScore === "number") sub.finalScore = b.finalScore; else delete sub.finalScore;
  sub.comment = (b.comment || "").slice(0, 2000);
  sub.reviewed = true; sub.reviewedAt = Date.now();
  sub.grading.forEach((g) => { delete g.suggested; g.ai = false; });
  if (!sub.xpGiven) { // chế độ GV chấm: cộng XP theo điểm khi GV chấm xong
    sub.xpGiven = true;
    const sc = sub.finalScore ?? sub.score;
    const st = await addXP(env, b.studentId, Math.round(sc * 8), `Thầy cô đã chấm: ${a.title}`);
    if (sc >= 10) st.perfect = true;
    awardBadges(st);
    await putJSON(env, `stats:${b.studentId}`, st);
  }
  await putJSON(env, key, sub);
  return json(sub);
}

export async function onRequestDelete({ request, env, params }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const own = await findA(env, params.id);
  if (own && !canSeeAssignment(sess, own)) return bad("Bài này do giáo viên khác giao.", 403);
  const url = new URL(request.url);
  const sid = url.searchParams.get("student");
  if (sid) { // cho HS làm lại
    await env.DB.delete(`sub:${params.id}:${sid}`);
    await env.DB.delete(`subpages:${params.id}:${sid}`);
    return json({ ok: true });
  }
  const list = await getJSON(env, "assignments", []);
  const a = list.find((x) => x.id === params.id);
  await putJSON(env, "assignments", list.filter((x) => x.id !== params.id));
  if (a) await Promise.all(a.studentIds.flatMap((sid) => [env.DB.delete(`sub:${a.id}:${sid}`), env.DB.delete(`subpages:${a.id}:${sid}`)]));
  return json({ ok: true });
}

// Số lần rời trang khi làm bài (do trình duyệt của học sinh đếm, xem public/js/proctor.js)
function proctorOf(b) {
  const p = b && b.proctor;
  if (!p || typeof p !== "object") return {};
  return { leaves: Math.max(0, Math.min(999, Math.floor(+p.leaves || 0))), away: Math.max(0, Math.min(36000, Math.round((+p.awayMs || 0) / 1000))) };
}
