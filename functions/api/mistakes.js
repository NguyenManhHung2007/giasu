import { json, bad, getJSON, putJSON, getSession, requireRole } from "../_lib.js";
import { allQuestions, strip } from "./bank.js";
import { examQuestion } from "../_wrong.js";

// Sổ lỗi sai của học sinh: các câu làm chưa đúng, kèm đề bài (không kèm đáp án) để làm lại
export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "student")) return bad("Chỉ học sinh có sổ lỗi sai.", 403);
  const st = await getJSON(env, `stats:${sess.id}`, null), list = st?.wrong || [];
  if (!list.length) return json([]);
  const byId = new Map((await allQuestions(env)).map((q) => [q.id, q]));
  const items = list.map((w) => { const q = byId.get(w.id) || examQuestion(w.id); return q && { ...strip(q), wrong: { t: w.t, n: w.n, k: w.k, d: w.d } }; }).filter(Boolean);
  if (items.length < list.length) { // câu đã bị xoá khỏi kho: bỏ luôn khỏi sổ
    const ok = new Set(items.map((q) => q.id));
    st.wrong = list.filter((w) => ok.has(w.id));
    await putJSON(env, `stats:${sess.id}`, st);
  }
  return json(items);
}

// Bỏ một câu khỏi sổ
export async function onRequestDelete({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "student")) return bad("Chỉ học sinh có sổ lỗi sai.", 403);
  const id = new URL(request.url).searchParams.get("id"), st = await getJSON(env, `stats:${sess.id}`, null);
  if (st?.wrong?.some((w) => w.id === id)) {
    st.wrong = st.wrong.filter((w) => w.id !== id);
    await putJSON(env, `stats:${sess.id}`, st);
  }
  return json({ ok: true });
}
