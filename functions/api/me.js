import { json, bad, getJSON, getSession } from "../_lib.js";

export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const students = (await getJSON(env, "students", [])).filter((s) => !s.status || s.status === "active");
  const all = await Promise.all(students.map(async (s) => ({ id: s.id, name: s.name, ...(await getJSON(env, `stats:${s.id}`, { xp: 0, streak: 0, badges: [] })) })));
  const leaderboard = all.sort((a, b) => b.xp - a.xp).slice(0, 20).map(({ id, name, xp, streak, badges }) => ({ me: id === sess.id, name, xp, streak, badges: badges?.length || 0 }));
  const me = sess.role === "student" ? all.find((x) => x.id === sess.id) : null;
  // Quản trị viên có thể tắt bảng xếp hạng với học sinh
  return json({ role: sess.role, name: sess.name, stats: me, leaderboard: sess.role === "student" && !sess.perms?.rank ? [] : leaderboard });
}
