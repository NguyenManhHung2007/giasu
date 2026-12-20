import { json, bad, readBody, hashPassword, uid, makeSessionCookie, clearCookie, getSession } from "../_lib.js";
import { gradeOf } from "../_grades.js";
import { getTeachers, saveTeachers, getStudentsRaw, saveStudents, getSettings, normEmail, validEmail, logEvent, canSeeStudent, OWNER } from "../_accounts.js";
import { startOtp, checkOtp, getOtp } from "../_otp.js";
import { sendMail, noticeMail } from "../_mail.js";

// Đăng nhập, đăng ký (xác nhận email bằng mã OTP), quên mật khẩu.
// POST {action}: login | register | verify | resend | forgot | reset

const loginAs = async (env, kind, acc, extra = {}) =>
  json({ ok: true, role: kind, name: acc.name, ...extra }, 200, { "set-cookie": await makeSessionCookie(env, kind === "teacher" ? { role: "teacher", uid: acc.id } : { role: "student", id: acc.id }) });

const statusError = (acc, kind) =>
  acc.status === "pending" ? bad(kind === "teacher" ? "Tài khoản đang chờ quản trị viên duyệt. Khi được duyệt, thầy cô sẽ nhận email báo." : "Tài khoản của em đang chờ thầy cô duyệt. Em quay lại sau nhé.", 403)
  : acc.status === "locked" ? bad("Tài khoản này đã bị khoá. Hãy liên hệ " + (kind === "teacher" ? "quản trị viên." : "thầy cô."), 403)
  : null;

const siteUrl = (request) => new URL(request.url).origin + "/";

export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  const [teachers, settings] = await Promise.all([getTeachers(env), getSettings(env)]);
  const active = teachers.filter((t) => t.status === "active");
  const out = {
    role: sess?.role || null, name: sess?.name || null, id: sess?.role === "student" ? sess.id : null, uid: sess?.uid || null,
    grade: sess?.grade || null, admin: !!sess?.admin, perms: sess?.perms || null,
    teacherSetup: teachers.length > 0,
    teacherName: active.find((t) => t.role === "admin")?.name || "Giáo viên",
    signup: { student: !!settings.studentSignup, teacher: !!settings.teacherSignup || !teachers.length, studentApproval: !!settings.studentApproval, teacherApproval: !!settings.teacherApproval },
    // Tài khoản chủ tạo từ bản cũ chưa có email: đăng nhập bằng mật khẩu, để trống ô email
    legacyLogin: active.some((t) => !t.email && t.hash),
  };
  if (!sess && settings.studentSignup) out.teachers = active.map((t) => ({ id: t.id, name: t.name }));
  if (sess?.role === "teacher") {
    const students = await getStudentsRaw(env);
    out.pendingStudents = students.filter((s) => s.status === "pending" && canSeeStudent(sess, s)).length;
    if (sess.admin) out.pendingTeachers = teachers.filter((t) => t.status === "pending").length;
    const me = teachers.find((t) => t.id === sess.uid);
    out.email = me?.email || "";
  }
  return json(out);
}

export async function onRequestPost({ request, env }) {
  const b = await readBody(request);
  const action = b.action || "login";
  if (action === "login") return login(request, env, b);
  if (action === "register") return register(request, env, b);
  if (action === "verify") return verify(request, env, b);
  if (action === "resend") return resend(request, env, b);
  if (action === "forgot") return forgot(request, env, b);
  if (action === "reset") return reset(request, env, b);
  return bad("Thao tác không hợp lệ.");
}

export async function onRequestDelete() {
  return json({ ok: true }, 200, { "set-cookie": clearCookie });
}

// ---------- Đăng nhập ----------
async function login(request, env, b) {
  const id = String(b.id ?? b.email ?? b.code ?? "").trim();
  const password = String(b.password || "");
  // Học sinh đăng nhập bằng mã 6 ký tự thầy cô đưa
  if (id && !id.includes("@")) {
    const code = id.toLowerCase();
    const s = (await getStudentsRaw(env)).find((x) => x.code === code);
    if (!s) return bad("Mã học sinh không đúng.", 401);
    return statusError(s, "student") || loginAs(env, "student", s);
  }
  const teachers = await getTeachers(env);
  if (!id) {
    // Tài khoản chủ từ bản cũ (chưa gắn email): chỉ cần mật khẩu
    if (b.role === "student") return bad("Em nhập email hoặc mã học sinh nhé.");
    if (password.length < 6) return bad("Mật khẩu cần ít nhất 6 ký tự.");
    for (const t of teachers.filter((x) => !x.email && x.hash)) {
      if ((await hashPassword(password, t.salt)) === t.hash) return statusError(t, "teacher") || loginAs(env, "teacher", t);
    }
    return bad(teachers.some((x) => !x.email) ? "Sai mật khẩu." : "Hãy nhập email đã đăng ký.", 401);
  }
  const email = normEmail(id);
  const t = teachers.find((x) => x.email === email);
  const s = t ? null : (await getStudentsRaw(env)).find((x) => x.email === email);
  const acc = t || s;
  if (!acc) return bad("Email này chưa đăng ký tài khoản. Bấm Đăng ký để tạo tài khoản mới.", 401);
  if (!acc.hash) return bad("Tài khoản này chưa đặt mật khẩu. Bấm Quên mật khẩu để đặt mật khẩu qua email.", 401);
  if ((await hashPassword(password, acc.salt)) !== acc.hash) return bad("Sai mật khẩu. Nếu quên, bấm Quên mật khẩu.", 401);
  const kind = t ? "teacher" : "student";
  return statusError(acc, kind) || loginAs(env, kind, acc);
}

// ---------- Đăng ký ----------
async function emailTaken(env, email, teachers) {
  if ((teachers || (await getTeachers(env))).some((t) => t.email === email)) return true;
  return (await getStudentsRaw(env)).some((s) => s.email === email);
}

async function register(request, env, b) {
  const role = b.role === "teacher" ? "teacher" : "student";
  const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 80);
  const email = normEmail(b.email);
  const password = String(b.password || "");
  if (name.length < 2) return bad("Hãy nhập họ tên.");
  if (!validEmail(email)) return bad("Email chưa đúng, kiểm tra lại giúp mình nhé.");
  if (password.length < 6) return bad("Mật khẩu cần ít nhất 6 ký tự.");
  const [teachers, settings] = await Promise.all([getTeachers(env), getSettings(env)]);
  const firstAdmin = role === "teacher" && !teachers.length;
  if (!firstAdmin && role === "teacher" && !settings.teacherSignup) return bad("Hiện chưa mở đăng ký cho giáo viên. Hãy liên hệ quản trị viên để được tạo tài khoản.");
  if (role === "student" && !settings.studentSignup) return bad("Hiện chưa mở đăng ký cho học sinh. Em xin thầy cô mã đăng nhập nhé.");
  if (await emailTaken(env, email, teachers)) return bad("Email này đã có tài khoản. Hãy đăng nhập, hoặc bấm Quên mật khẩu nếu không nhớ mật khẩu.");
  const salt = uid(16);
  const hash = await hashPassword(password, salt);
  if (firstAdmin) {
    // Web mới tinh, chưa có giáo viên nào: người đăng ký đầu tiên là quản trị viên, vào luôn (chưa ai cài được email)
    const t = { id: OWNER, name, email, emailVerified: false, salt, hash, role: "admin", status: "active", createdAt: Date.now(), via: "self" };
    await saveTeachers(env, [t]);
    await logEvent(env, `${name} (${email}) tạo tài khoản quản trị viên đầu tiên`);
    return loginAs(env, "teacher", t, { firstAdmin: true });
  }
  const tid = String(b.teacherId || "");
  const data = {
    role, name, salt, hash,
    ...(role === "student"
      ? { grade: gradeOf(b.grade), className: String(b.className || "").trim().slice(0, 40), teacherId: teachers.some((t) => t.id === tid && t.status === "active") ? tid : "" }
      : { intro: String(b.intro || "").trim().slice(0, 300) }),
  };
  const r = await startOtp(env, request, { purpose: "reg", email, name, data });
  if (r.error) return bad(r.error, 429);
  return json({ otp: true, email, sent: r.sent, notConfigured: r.notConfigured });
}

async function resend(request, env, b) {
  const email = normEmail(b.email);
  const purpose = ["reg", "reset", "email"].includes(b.purpose) ? b.purpose : "reg";
  const rec = await getOtp(env, purpose, email);
  if (!rec) return bad(purpose === "reg" ? "Phiên đăng ký đã hết hạn (quá 15 phút). Hãy điền lại thông tin đăng ký." : "Phiên đã hết hạn, hãy làm lại từ đầu.", 410);
  const r = await startOtp(env, request, { purpose, email, name: rec.name, data: rec.data });
  if (r.error) return bad(r.error, 429);
  return json({ otp: true, email, sent: r.sent, notConfigured: r.notConfigured });
}

async function verify(request, env, b) {
  const email = normEmail(b.email);
  const chk = await checkOtp(env, "reg", email, b.code);
  if (chk.error) return bad(chk.error);
  const d = chk.rec.data;
  const [teachers, settings] = await Promise.all([getTeachers(env), getSettings(env)]);
  if (await emailTaken(env, email, teachers)) return bad("Email này vừa được dùng cho một tài khoản khác. Hãy đăng nhập.");
  const now = Date.now();
  if (d.role === "student") {
    const students = await getStudentsRaw(env);
    let code;
    do code = uid(6); while (students.some((s) => s.code === code));
    const s = {
      id: uid(), name: d.name, className: d.className || "", note: "", grade: gradeOf(d.grade), code, createdAt: now,
      email, emailVerified: true, salt: d.salt, hash: d.hash, status: settings.studentApproval ? "pending" : "active", teacherId: d.teacherId || "", via: "self",
    };
    students.push(s);
    await saveStudents(env, students);
    const tname = teachers.find((t) => t.id === s.teacherId)?.name;
    await logEvent(env, `Học sinh ${s.name} (${email}, lớp ${s.grade}${tname ? ", GV " + tname : ""}) tự đăng ký${s.status === "pending" ? ", đang chờ duyệt" : ""}`);
    if (s.status === "pending") return json({ ok: true, pending: true, role: "student" });
    return loginAs(env, "student", s, { welcome: true });
  }
  const t = { id: uid(), name: d.name, email, emailVerified: true, salt: d.salt, hash: d.hash, role: "teacher", status: settings.teacherApproval ? "pending" : "active", intro: d.intro || "", createdAt: now, via: "self" };
  teachers.push(t);
  await saveTeachers(env, teachers);
  await logEvent(env, `Giáo viên ${t.name} (${email}) đăng ký${t.status === "pending" ? ", đang chờ duyệt" : ""}`);
  if (t.status === "pending") {
    // Báo cho các quản trị viên có email
    const admins = teachers.filter((x) => x.role === "admin" && x.status === "active" && x.email);
    await Promise.all(admins.map((a) => sendMail(env, { to: a.email, ...noticeMail("Có giáo viên mới chờ duyệt", [`${t.name} (${email}) vừa đăng ký tài khoản giáo viên.`, t.intro ? `Giới thiệu: ${t.intro}` : "", "Vào trang Quản trị để duyệt hoặc từ chối."].filter(Boolean), siteUrl(request) + "#/admin") })));
    return json({ ok: true, pending: true, role: "teacher" });
  }
  return loginAs(env, "teacher", t, { welcome: true });
}

// ---------- Quên mật khẩu ----------
async function forgot(request, env, b) {
  const email = normEmail(b.email);
  if (!validEmail(email)) return bad("Email chưa đúng, kiểm tra lại giúp mình nhé.");
  const t = (await getTeachers(env)).find((x) => x.email === email);
  const s = t ? null : (await getStudentsRaw(env)).find((x) => x.email === email);
  const acc = t || s;
  if (!acc) return bad("Không có tài khoản nào dùng email này. Kiểm tra lại email, hoặc bấm Đăng ký.");
  if (acc.status === "locked") return bad("Tài khoản này đã bị khoá. Hãy liên hệ " + (t ? "quản trị viên." : "thầy cô."), 403);
  const r = await startOtp(env, request, { purpose: "reset", email, name: acc.name, data: { kind: t ? "teacher" : "student", id: acc.id } });
  if (r.error) return bad(r.error, 429);
  return json({ otp: true, email, sent: r.sent, notConfigured: r.notConfigured });
}

async function reset(request, env, b) {
  const email = normEmail(b.email);
  const password = String(b.password || "");
  if (password.length < 6) return bad("Mật khẩu mới cần ít nhất 6 ký tự.");
  const chk = await checkOtp(env, "reset", email, b.code);
  if (chk.error) return bad(chk.error);
  const { kind, id } = chk.rec.data;
  const list = kind === "teacher" ? await getTeachers(env) : await getStudentsRaw(env);
  const acc = list.find((x) => x.id === id && x.email === email);
  if (!acc) return bad("Không tìm thấy tài khoản.", 404);
  acc.salt = uid(16);
  acc.hash = await hashPassword(password, acc.salt);
  acc.emailVerified = true;
  acc.pwAt = Date.now() - 1000; // các phiên đăng nhập cũ hết hiệu lực
  await (kind === "teacher" ? saveTeachers(env, list) : saveStudents(env, list));
  return statusError(acc, kind) || loginAs(env, kind, acc, { reset: true });
}
