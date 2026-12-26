import { json, bad, readBody, getJSON, putJSON, getSession, requireRole, addXP, awardBadges } from "../../_lib.js";
import { strip } from "../bank.js";
import { gradeAnswers, gradeLocalOnly, gradeWhole } from "../../_grade.js";
import { canSeeAssignment } from "../../_accounts.js";
import { subjOf } from "../../_grades.js";
import { BANK } from "../../_data/all.js";
import { noteAll } from "../../_wrong.js";
import { levelOf } from "../../_level.js";
import { isAuto } from "../../_qtype.js";
import { newJob, due, secsLeft, stateOf, pub, busyErr, within, keep, twoStep, REST, MAX_TRY } from "../../_job.js";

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
const forStudent = (a, saved) => {
  const sub = pub(saved);
  const waitTeacher = modeOf(a) !== "ai" && !sub.reviewed;
  if (!isTeacherMode(a) || sub.reviewed) return { ...sub, waitingTeacher: waitTeacher };
  return { ...sub, ai: undefined, score: null, waiting: true, waitingTeacher: true, grading: sub.grading.map((g) => (g.pending || g.ai ? { pending: true, score: 0, feedback: "" } : g)) };
};
const MAX_PAGES = 12;
const cleanPages = (pages) => (Array.isArray(pages) ? pages : [])
  .filter((p) => typeof p === "string" && /^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(p) && p.length < 6_000_000)
  .slice(0, MAX_PAGES);

// Chấm phần không cần AI (trắc nghiệm, đúng/sai, trả lời ngắn). Có nộp ảnh thì câu chưa điền trên web để chờ AI đọc trong ảnh
const localGrade = (a, answers, paged) => gradeLocalOnly(a.questions, paged ? answers.map((x) => ({ ...x, fromWhole: true })) : answers)
  .map((g, i) => (paged && isAuto(a.questions[i]) && !answers[i]?.choice ? { score: 0, correct: false, feedback: "", pending: true } : g));
// XP khi nộp bài, số bài đã nộp, câu sai vào sổ
const countIn = (st, a, answers) => {
  st.submitted = (st.submitted || 0) + 1;
  noteAll(st, a.questions.map((q, i) => ({ id: inBank(q) ? q.id : "", s: subjOf(q), q, ans: answers[i]?.choice })));
};

// Chốt điểm của bài: ghi điểm, cộng XP, huy hiệu
async function settle(env, sid, a, sub, { answers, grading, splitError }) {
  const teacherMode = isTeacherMode(a), score = total(a, grading);
  Object.assign(sub, { answers, grading, score, splitError: splitError || undefined, xpGiven: !teacherMode });
  delete sub.job;
  if (!teacherMode && !splitError) sub.ai = { grading: clone(grading), score, at: Date.now() };
  await keep(env, `sub:${a.id}:${sid}`, sub);
  const xp = teacherMode ? 20 : Math.round(20 + score * 8);
  const st = await addXP(env, sid, xp, `Nộp bài: ${a.title}`);
  if (!teacherMode && score >= 10) st.perfect = true;
  countIn(st, a, answers);
  const newBadges = awardBadges(st);
  await keep(env, `stats:${sid}`, st);
  return { submission: forStudent(a, sub), newBadges, xp };
}
// Một lượt chấm nền của bài đã lưu (sub.job là lượt này, xem _job.js). once: không hẹn chấm lại, xong là chốt
async function runJob(env, sid, a, sub, pages, once) {
  const teacherMode = isTeacherMode(a), job = sub.job, pause = once ? undefined : 20e3;
  let r, busy = false;
  try {
    r = await within(pages.length ? gradeWhole(env, a.questions, sub.answers, pages, { score: !teacherMode, pause })
      : gradeAnswers(env, a.questions, sub.answers, { pause }).then((grading) => ({ answers: sub.answers, grading })));
    busy = r.grading.some((g) => g.busy);
    r.grading.forEach((g) => delete g.busy);
  } catch (e) { // không tách được: vẫn nhận bài, GV xem ảnh và chấm tay
    busy = busyErr(e);
    r = failed(a, sub, pages.length, e.message);
  }
  const key = `sub:${a.id}:${sid}`, cur = await getJSON(env, key);
  // Trong lúc AI chấm, thầy cô đã chấm tay, cho làm lại hoặc lượt khác đã nhận việc: giữ bản đang lưu
  if (cur?.job?.id !== job.id) return { submission: cur && forStudent(a, cur) };
  if (busy && !once && job.n < MAX_TRY) {
    cur.job = { ...job, after: Date.now() + REST };
    await keep(env, key, cur);
    return { submission: forStudent(a, cur), again: REST / 1000 };
  }
  return settle(env, sid, a, cur, r);
}
const failed = (a, sub, paged, why) => {
  const answers = paged ? sub.answers.map((x) => ({ ...x, fromWhole: true })) : sub.answers;
  return { answers, grading: gradeLocalOnly(a.questions, answers), splitError: why };
};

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
    if (sid) return json({ assignment: a, submission: pub(await getJSON(env, `sub:${a.id}:${sid}`)), pages: await getJSON(env, `subpages:${a.id}:${sid}`, []) });
    return json({ assignment: a });
  }
  if (!a.studentIds.includes(sess.id)) return bad("Bài này không giao cho bạn.", 403);
  const sub = await getJSON(env, `sub:${a.id}:${sess.id}`);
  if (new URL(request.url).searchParams.get("status")) return json({ state: stateOf(sub), submission: sub ? forStudent(a, sub) : null }); // trang web hỏi đã chấm xong chưa
  const draft = sub ? null : await getJSON(env, `draft:${a.id}:${sess.id}`);
  const pages = sub?.pageCount ? await getJSON(env, `subpages:${a.id}:${sess.id}`, []) : [];
  return json({ assignment: sub ? { ...a, studentIds: undefined } : { ...a, questions: a.questions.map(strip), studentIds: undefined }, submission: sub ? forStudent(a, sub) : null, draft, pages });
}

// POST: HS nộp bài (hoặc lưu nháp với {draft:true}). {action:"run"}: chấm tiếp bài đang chấm dở (HS đóng trang giữa chừng, AI bận)
export async function onRequestPost(ctx) {
  const { request, env, params } = ctx;
  const sess = await getSession(request, env);
  const a = await findA(env, params.id), b = await readBody(request);
  if (b.action === "run") {
    const T = requireRole(sess, "teacher"), sid = T ? String(b.studentId || "") : sess?.id;
    if (!sess || !a || !a.studentIds.includes(sid)) return bad("Không tìm thấy bài.", 404);
    if (T && !canSeeAssignment(sess, a)) return bad("Bài này do giáo viên khác giao.", 403);
    const sub = await getJSON(env, `sub:${a.id}:${sid}`);
    if (!sub) return bad("Không tìm thấy bài làm.", 404);
    if (!sub.job) return json({ submission: forStudent(a, sub) });
    if (!due(sub.job)) return json({ submission: forStudent(a, sub), again: secsLeft(sub.job) });
    if (sub.job.n >= MAX_TRY) return json(await settle(env, sid, a, sub, failed(a, sub, sub.pageCount, "AI đang quá tải"))); // đã thử nhiều lượt: để thầy cô chấm
    sub.job = newJob(sub.job);
    await putJSON(env, `sub:${a.id}:${sid}`, sub);
    const pages = sub.pageCount ? await getJSON(env, `subpages:${a.id}:${sid}`, []) : [];
    return twoStep(ctx, b, { submission: forStudent(a, sub) }, () => runJob(env, sid, a, sub, pages, !b.stream));
  }
  if (!requireRole(sess, "student")) return bad("Chỉ học sinh mới nộp bài.", 403);
  if (!a || !a.studentIds.includes(sess.id)) return bad("Không tìm thấy bài.", 404);
  if (await getJSON(env, `sub:${a.id}:${sess.id}`)) return bad("Bạn đã nộp bài này rồi.");
  const answers = (b.answers || []).slice(0, a.questions.length).map((x) => ({
    text: String(x?.text || "").slice(0, 5000), choice: x?.choice || "", image: typeof x?.image === "string" && x.image.length < 1_500_000 ? x.image : "",
  }));
  if (b.draft) {
    await putJSON(env, `draft:${a.id}:${sess.id}`, { answers: answers.map((x) => ({ ...x, image: "" })), savedAt: Date.now() });
    return json({ ok: true });
  }
  const pages = cleanPages(b.pages);
  if (pages.reduce((n, p) => n + p.length, 0) > 20_000_000) return bad("Ảnh quá nặng, em bớt số trang hoặc chụp lại nhỏ hơn nhé.");
  const needAI = pages.length || (!isTeacherMode(a) && a.questions.some((q, i) => !isAuto(q) && (answers[i]?.text?.trim() || answers[i]?.image)));
  const sub = { answers, grading: localGrade(a, answers, pages.length), score: null, mode: modeOf(a), pageCount: pages.length,
    submittedAt: Date.now(), late: a.dueAt ? Date.now() > new Date(a.dueAt).getTime() : false, ...proctorOf(b) };
  if (pages.length) await putJSON(env, `subpages:${a.id}:${sess.id}`, pages);
  const out = { assignment: { ...a, studentIds: undefined }, ...(b.stream ? {} : { pages }) };
  const dropDraft = () => env.DB.delete(`draft:${a.id}:${sess.id}`);
  if (!needAI) {
    const r = await settle(env, sess.id, a, sub, { answers, grading: sub.grading });
    await dropDraft();
    return json({ ...out, ...r });
  }
  sub.job = newJob();
  await putJSON(env, `sub:${a.id}:${sess.id}`, sub);
  await dropDraft();
  return twoStep(ctx, b, { ...out, submission: forStudent(a, sub) }, () => runJob(env, sess.id, a, sub, pages, !b.stream));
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
  if (b.aiGrade && sub.job) return bad("AI đang chấm bài này, thầy cô chờ một chút rồi tải lại trang nhé.");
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
    const st = await addXP(env, b.studentId, Math.round((sub.job ? 20 : 0) + sc * 8), `Thầy cô đã chấm: ${a.title}`);
    if (sub.job) countIn(st, a, sub.answers); // thầy cô chấm xong trước cả AI: tính luôn phần XP nộp bài
    if (sc >= 10) st.perfect = true;
    awardBadges(st);
    await putJSON(env, `stats:${b.studentId}`, st);
  }
  delete sub.job; // AI còn đang chấm thì thôi, điểm thầy cô là chính thức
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
