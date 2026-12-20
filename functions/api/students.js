import { gradeOf } from "../_grades.js";
import { json, bad, readBody, getJSON, putJSON, uid, getSession, requireRole } from "../_lib.js";
import { canSeeStudent, publicStudent, getTeachers, logEvent } from "../_accounts.js";
import { sendMail, noticeMail } from "../_mail.js";

// Học sinh của giáo viên. Giáo viên không có quyền "xem học sinh của giáo viên khác" chỉ thấy học sinh mình phụ trách.
export async function onRequest({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const students = await getJSON(env, "students", []);
  const mine = students.filter((s) => canSeeStudent(sess, s));
  const m = request.method;
  if (m === "GET") {
    const [stats, teachers] = await Promise.all([Promise.all(mine.map((s) => getJSON(env, `stats:${s.id}`, null))), getTeachers(env)]);
    const tname = Object.fromEntries(teachers.map((t) => [t.id, t.name]));
    return json(mine.map((s, i) => ({ ...publicStudent(s), status: s.status || "active", teacherName: tname[s.teacherId || "owner"] || "", stats: stats[i] && { xp: stats[i].xp, streak: stats[i].streak, practiced: stats[i].practiced, correct: stats[i].correct, lastDay: stats[i].lastDay, badges: stats[i].badges } })));
  }
  const b = await readBody(request);
  if (m === "POST") {
    if (!b.name?.trim()) return bad("Thiếu tên học sinh.");
    let code;
    do code = uid(6); while (students.some((s) => s.code === code));
    const s = { id: uid(), name: b.name.trim().slice(0, 80), className: (b.className || "").slice(0, 40), note: (b.note || "").slice(0, 500), grade: gradeOf(b.grade || String(b.className || "").match(/[6-9]/)?.[0]), code, createdAt: Date.now(), status: "active", teacherId: sess.uid, via: "teacher" };
    students.push(s);
    await putJSON(env, "students", students);
    return json(publicStudent(s));
  }
  if (m === "PUT") {
    const s = mine.find((x) => x.id === b.id);
    if (!s) return bad("Không tìm thấy.", 404);
    for (const k of ["name", "className", "note"]) if (typeof b[k] === "string") s[k] = b[k].slice(0, 500);
    if (b.grade) s.grade = gradeOf(b.grade);
    if (b.resetCode) { let code; do code = uid(6); while (students.some((x) => x.code === code)); s.code = code; s.pwAt = s.hash ? s.pwAt : Date.now(); }
    let approved = false;
    if (["active", "locked"].includes(b.status) && b.status !== (s.status || "active")) {
      approved = s.status === "pending" && b.status === "active";
      s.status = b.status;
    }
    await putJSON(env, "students", students);
    if (b.status) await logEvent(env, `${approved ? "Duyệt" : b.status === "locked" ? "Khoá" : "Mở khoá"} học sinh ${s.name}`, sess.name);
    if (approved && s.email) await sendMail(env, { to: s.email, ...noticeMail("Tài khoản đã được duyệt", [`Chào ${s.name}, thầy cô đã duyệt tài khoản của em trên Dạy Tốt Học Tốt.`, `Em đăng nhập bằng email ${s.email} và mật khẩu đã đặt khi đăng ký nhé.`], new URL(request.url).origin + "/#/dang-nhap") });
    return json(publicStudent(s));
  }
  if (m === "DELETE") {
    const id = new URL(request.url).searchParams.get("id");
    if (!mine.some((s) => s.id === id)) return bad("Không tìm thấy.", 404);
    await putJSON(env, "students", students.filter((s) => s.id !== id));
    return json({ ok: true });
  }
  return bad("Phương thức không hỗ trợ", 405);
}
