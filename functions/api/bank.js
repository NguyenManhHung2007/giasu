import { json, bad, readBody, getJSON, putJSON, uid, getSession, requireRole } from "../_lib.js";
import BANK from "../_data/bank.js";
import { gradeOf } from "../_grades.js";

export async function allQuestions(env) {
  const [custom, over] = await Promise.all([getJSON(env, "bank:custom", []), getJSON(env, "bank:override", {})]);
  return [...custom, ...BANK.map((q) => (over[q.id] ? { ...q, ...over[q.id], edited: true } : q))];
}
export const strip = ({ answer, solution, ...q }) => q;

export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const all = await allQuestions(env);
  return json(sess.role === "teacher" ? all : all.map(strip));
}

export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const b = await readBody(request);
  const items = (Array.isArray(b.items) ? b.items : []).filter((q) => q.question).map((q) => ({
    id: "c_" + uid(8), question: q.question, type: q.type === "trac_nghiem" ? "trac_nghiem" : "tu_luan", choices: q.choices || [],
    answer: q.answer || "", solution: q.solution || "", topic: q.topic || "Khác", difficulty: +q.difficulty || 1, hasFigure: false,
    source: q.source || "Giáo viên tạo", grade: gradeOf(q.grade),
  }));
  const custom = await getJSON(env, "bank:custom", []);
  await putJSON(env, "bank:custom", [...items, ...custom].slice(0, 2000));
  return json(items);
}

// GV sửa đáp án / lời giải / chủ đề của một câu
export async function onRequestPut({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const b = await readBody(request);
  const patch = {};
  for (const k of ["question", "answer", "solution", "topic"]) if (typeof b[k] === "string") patch[k] = b[k].slice(0, 8000);
  if (b.difficulty) patch.difficulty = Math.max(1, Math.min(3, +b.difficulty));
  if (String(b.id).startsWith("c_")) {
    const custom = await getJSON(env, "bank:custom", []);
    const q = custom.find((x) => x.id === b.id);
    if (!q) return bad("Không tìm thấy.", 404);
    Object.assign(q, patch);
    await putJSON(env, "bank:custom", custom);
    return json(q);
  }
  if (!BANK.some((q) => q.id === b.id)) return bad("Không tìm thấy.", 404);
  const over = await getJSON(env, "bank:override", {});
  over[b.id] = { ...(over[b.id] || {}), ...patch };
  await putJSON(env, "bank:override", over);
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const id = new URL(request.url).searchParams.get("id");
  const custom = await getJSON(env, "bank:custom", []);
  await putJSON(env, "bank:custom", custom.filter((q) => q.id !== id));
  return json({ ok: true });
}
