import { gradeOf } from "../_grades.js";
import { json, bad, readBody, getJSON, putJSON, uid, getSession, requireRole } from "../_lib.js";

export async function onRequest({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const students = await getJSON(env, "students", []);
  const m = request.method;
  if (m === "GET") {
    const stats = await Promise.all(students.map((s) => getJSON(env, `stats:${s.id}`, null)));
    return json(students.map((s, i) => ({ ...s, stats: stats[i] && { xp: stats[i].xp, streak: stats[i].streak, practiced: stats[i].practiced, correct: stats[i].correct, lastDay: stats[i].lastDay, badges: stats[i].badges } })));
  }
  const b = await readBody(request);
  if (m === "POST") {
    if (!b.name?.trim()) return bad("Thiếu tên học sinh.");
    let code;
    do code = uid(6); while (students.some((s) => s.code === code));
    const s = { id: uid(), name: b.name.trim().slice(0, 80), className: (b.className || "").slice(0, 40), note: (b.note || "").slice(0, 500), grade: gradeOf(b.grade || String(b.className || "").match(/[6-9]/)?.[0]), code, createdAt: Date.now() };
    students.push(s);
    await putJSON(env, "students", students);
    return json(s);
  }
  if (m === "PUT") {
    const s = students.find((x) => x.id === b.id);
    if (!s) return bad("Không tìm thấy.", 404);
    for (const k of ["name", "className", "note"]) if (typeof b[k] === "string") s[k] = b[k].slice(0, 500);
    if (b.grade) s.grade = gradeOf(b.grade);
    if (b.resetCode) { let code; do code = uid(6); while (students.some((x) => x.code === code)); s.code = code; }
    await putJSON(env, "students", students);
    return json(s);
  }
  if (m === "DELETE") {
    const id = new URL(request.url).searchParams.get("id");
    await putJSON(env, "students", students.filter((s) => s.id !== id));
    return json({ ok: true });
  }
  return bad("Phương thức không hỗ trợ", 405);
}
