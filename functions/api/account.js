import { json, bad, readBody, hashPassword, uid, makeSessionCookie, getSession } from "../_lib.js";
import { getTeachers, saveTeachers, getStudentsRaw, saveStudents, normEmail, validEmail, OWNER } from "../_accounts.js";
import { startOtp, checkOtp } from "../_otp.js";

// Tài khoản của người đang đăng nhập: xem thông tin, đổi tên (giáo viên), đổi mật khẩu, gắn/đổi email (xác nhận bằng mã OTP).

async function load(env, sess) {
  const kind = sess.role === "teacher" ? "teacher" : "student";
  const list = kind === "teacher" ? await getTeachers(env) : await getStudentsRaw(env);
  const acc = list.find((x) => x.id === (kind === "teacher" ? sess.uid : sess.id));
  return { kind, list, acc, save: () => (kind === "teacher" ? saveTeachers(env, list) : saveStudents(env, list)) };
}
const newCookie = (env, kind, acc) => makeSessionCookie(env, kind === "teacher" ? { role: "teacher", uid: acc.id } : { role: "student", id: acc.id });

export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const { kind, acc } = await load(env, sess);
  if (!acc) return bad("Không tìm thấy tài khoản.", 404);
  const out = { kind, id: acc.id, name: acc.name, email: acc.email || "", emailVerified: !!acc.emailVerified, hasPassword: !!acc.hash, createdAt: acc.createdAt, perms: sess.perms, admin: !!sess.admin };
  if (kind === "student") {
    const teachers = await getTeachers(env);
    Object.assign(out, { code: acc.code, grade: acc.grade, className: acc.className || "", teacherName: teachers.find((t) => t.id === (acc.teacherId || OWNER))?.name || "" });
  } else {
    out.role = acc.role;
  }
  return json(out);
}

export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  const { kind, list, acc, save } = await load(env, sess);
  if (!acc) return bad("Không tìm thấy tài khoản.", 404);

  if (b.action === "name") {
    if (kind !== "teacher") return bad("Tên của em do thầy cô sửa giúp.");
    const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 80);
    if (name.length < 2) return bad("Hãy nhập tên.");
    acc.name = name;
    await save();
    return json({ ok: true, name });
  }

  if (b.action === "password") {
    const pw = String(b.password || "");
    if (pw.length < 6) return bad("Mật khẩu mới cần ít nhất 6 ký tự.");
    if (acc.hash && (await hashPassword(String(b.old || ""), acc.salt)) !== acc.hash) return bad("Mật khẩu hiện tại chưa đúng.");
    if (!acc.hash && kind === "student" && !acc.email) return bad("Em gắn email trước rồi mới đặt mật khẩu nhé.");
    acc.salt = uid(16);
    acc.hash = await hashPassword(pw, acc.salt);
    acc.pwAt = Date.now() - 1000; // đăng xuất các máy khác
    await save();
    return json({ ok: true }, 200, { "set-cookie": await newCookie(env, kind, acc) });
  }

  if (b.action === "email") {
    const email = normEmail(b.email);
    if (!validEmail(email)) return bad("Email chưa đúng, kiểm tra lại giúp mình nhé.");
    if (email === acc.email && acc.emailVerified) return bad("Đây đã là email của tài khoản.");
    const [teachers, students] = await Promise.all([getTeachers(env), getStudentsRaw(env)]);
    if ([...teachers, ...students].some((x) => x.email === email && x.id !== acc.id)) return bad("Email này đã được dùng cho tài khoản khác.");
    const data = { kind, id: acc.id };
    if (!acc.hash) { // học sinh đăng nhập bằng mã: đặt luôn mật khẩu để sau này đăng nhập bằng email
      const pw = String(b.password || "");
      if (pw.length < 6) return bad("Đặt mật khẩu ít nhất 6 ký tự để đăng nhập bằng email.");
      data.salt = uid(16);
      data.hash = await hashPassword(pw, data.salt);
    }
    const r = await startOtp(env, request, { purpose: "email", email, name: acc.name, data });
    if (r.error) return bad(r.error, 429);
    return json({ otp: true, email, sent: r.sent, notConfigured: r.notConfigured });
  }

  if (b.action === "emailVerify") {
    const email = normEmail(b.email);
    const chk = await checkOtp(env, "email", email, b.code);
    if (chk.error) return bad(chk.error);
    const d = chk.rec.data;
    if (d.kind !== kind || d.id !== acc.id) return bad("Mã này không dành cho tài khoản đang đăng nhập.", 403);
    const others = kind === "teacher" ? await getStudentsRaw(env) : await getTeachers(env);
    if ([...list, ...others].some((x) => x.email === email && x.id !== acc.id)) return bad("Email này vừa được dùng cho tài khoản khác.");
    acc.email = email;
    acc.emailVerified = true;
    if (d.hash && !acc.hash) { acc.salt = d.salt; acc.hash = d.hash; }
    await save();
    return json({ ok: true, email });
  }

  return bad("Thao tác không hợp lệ.");
}
