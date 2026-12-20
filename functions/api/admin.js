import { json, bad, readBody, getJSON, putJSON, hashPassword, uid, getSession } from "../_lib.js";
import { gradeOf } from "../_grades.js";
import {
  PERMS, OWNER, getTeachers, saveTeachers, getStudentsRaw, saveStudents, getSettings, saveSettings, permsOf,
  normEmail, validEmail, publicStudent, publicTeacher, logEvent,
} from "../_accounts.js";
import { listOtps } from "../_otp.js";
import { mailConfig, sendMail, noticeMail, appsScriptCode, senderName } from "../_mail.js";

// Trang Quản trị (chỉ quản trị viên): tài khoản, duyệt đăng ký, khoá, phân quyền, cài đặt đăng ký và gửi email.

const tempPassword = () => uid(4) + "-" + uid(4);

async function mailInfo(env) {
  const c = await mailConfig(env);
  let secret = c.secret;
  if (!c.fromEnv && !secret) { // tạo sẵn mã bí mật cho đoạn Apps Script
    secret = uid(24);
    const cur = (await getJSON(env, "config:mail", {})) || {};
    await putJSON(env, "config:mail", { ...cur, secret });
  }
  return {
    provider: c.provider, configured: !!c.provider, fromEnv: !!c.fromEnv, url: c.fromEnv ? "" : c.url || "", setupAt: c.setupAt || null, testedAt: c.testedAt || null,
    fromName: await senderName(env), fromNameSet: !!c.fromName,
    script: c.fromEnv ? "" : appsScriptCode(secret),
  };
}

export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess?.admin) return bad("Chỉ quản trị viên.", 403);
  const [teachers, students, settings, log, otps, mail] = await Promise.all([
    getTeachers(env), getStudentsRaw(env), getSettings(env), getJSON(env, "auth:log", []), listOtps(env).catch(() => []), mailInfo(env),
  ]);
  const stats = await Promise.all(students.map((s) => getJSON(env, `stats:${s.id}`, null)));
  return json({
    me: sess.uid,
    teachers: teachers.map((t) => ({ ...publicTeacher(t), effective: permsOf(t, "teacher", settings) })),
    students: students.map((s, i) => ({ ...publicStudent(s), status: s.status || "active", teacherId: s.teacherId || OWNER, effective: permsOf(s, "student", settings), xp: stats[i]?.xp || 0, lastDay: stats[i]?.lastDay || "" })),
    settings, perms: PERMS, log, otps, mail,
  });
}

export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess?.admin) return bad("Chỉ quản trị viên.", 403);
  const b = await readBody(request);
  const by = sess.name;
  const act = b.action;

  // ---------- Cài đặt ----------
  if (act === "settings") {
    const cur = await getSettings(env);
    const next = { ...cur };
    for (const k of ["studentSignup", "teacherSignup", "studentApproval", "teacherApproval"]) if (typeof b[k] === "boolean") next[k] = b[k];
    if (b.rolePerms) for (const kind of ["student", "teacher"]) for (const [k] of PERMS[kind]) {
      if (typeof b.rolePerms?.[kind]?.[k] === "boolean") next.rolePerms[kind][k] = b.rolePerms[kind][k];
    }
    await saveSettings(env, next);
    return json({ ok: true, settings: next });
  }

  // ---------- Email ----------
  if (act === "mailUrl") {
    const url = String(b.url || "").trim();
    const cur = (await getJSON(env, "config:mail", {})) || {};
    if (!url) { await putJSON(env, "config:mail", { secret: cur.secret, fromName: cur.fromName }); return json({ ok: true, mail: await mailInfo(env) }); }
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) return bad("Link chưa đúng. Link ứng dụng web của Apps Script có dạng https://script.google.com/macros/s/.../exec");
    const secret = cur.secret || uid(24);
    // Gọi thử (không gửi thư) để kiểm tra link và mã bí mật
    let d = null, raw = "";
    try {
      const r = await fetch(url, { method: "POST", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ secret, ping: true }), redirect: "follow" });
      raw = await r.text();
      d = JSON.parse(raw);
    } catch {}
    if (!d?.ok) {
      const why = d?.error === "secret" ? "mã bí mật trong Apps Script không khớp. Hãy chép lại đoạn mã ở bước 1 (bản mới nhất) rồi triển khai lại."
        : /accounts\.google\.com|ServiceLogin/i.test(raw) ? "Apps Script chưa cho mọi người truy cập. Khi triển khai, chọn “Ai có quyền truy cập: Bất kỳ ai”."
        : d?.error ? String(d.error).slice(0, 200) : "không gọi được link này. Kiểm tra lại link và cách triển khai.";
      return bad("Chưa kết nối được: " + why);
    }
    await putJSON(env, "config:mail", { url, secret, setupAt: Date.now(), fromName: cur.fromName });
    await logEvent(env, "Kết nối gửi email qua Gmail (Apps Script)", by);
    return json({ ok: true, remaining: d.remaining, mail: await mailInfo(env) });
  }
  if (act === "mailFrom") { // tên người gửi hiện trong hộp thư và ký cuối thư
    const fromName = String(b.fromName || "").trim().replace(/\s+/g, " ").replace(/[<>"@]/g, "").slice(0, 60);
    const cur = (await getJSON(env, "config:mail", {})) || {};
    if (fromName) cur.fromName = fromName; else delete cur.fromName;
    await putJSON(env, "config:mail", cur);
    return json({ ok: true, mail: await mailInfo(env) });
  }
  if (act === "mailTest") {
    const to = normEmail(b.to);
    if (!validEmail(to)) return bad("Email nhận thư thử chưa đúng.");
    const r = await sendMail(env, { to, make: (sender) => noticeMail("Thư thử", ["Chào bạn,", "Đây là thư thử: web đã gửi email được. Học sinh và giáo viên sẽ nhận mã xác nhận qua email giống thư này.", "Nếu thư này nằm trong mục Thư rác, bấm “Báo cáo không phải là thư rác” để những thư sau vào hộp thư đến."], sender) });
    if (!r.ok) return bad(r.error || "Chưa gửi được.");
    const cur = await getJSON(env, "config:mail", null);
    if (cur?.url) await putJSON(env, "config:mail", { ...cur, testedAt: Date.now() });
    return json({ ok: true, remaining: r.remaining });
  }

  // ---------- Tạo tài khoản ----------
  if (act === "create") {
    const kind = b.kind === "teacher" ? "teacher" : "student";
    const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 80);
    if (name.length < 2) return bad("Hãy nhập họ tên.");
    const email = normEmail(b.email);
    if (kind === "teacher" && !email) return bad("Tài khoản giáo viên cần email để đăng nhập.");
    if (email && !validEmail(email)) return bad("Email chưa đúng.");
    const [teachers, students] = await Promise.all([getTeachers(env), getStudentsRaw(env)]);
    if (email && [...teachers, ...students].some((x) => x.email === email)) return bad("Email này đã có tài khoản.");
    let password = String(b.password || "");
    if (email && !password) password = tempPassword();
    if (password && password.length < 6) return bad("Mật khẩu cần ít nhất 6 ký tự.");
    const salt = password ? uid(16) : undefined;
    const hash = password ? await hashPassword(password, salt) : undefined;
    const now = Date.now();
    if (kind === "teacher") {
      const t = { id: uid(), name, email, emailVerified: false, salt, hash, role: b.role === "admin" ? "admin" : "teacher", status: "active", createdAt: now, via: "admin" };
      teachers.push(t);
      await saveTeachers(env, teachers);
      await logEvent(env, `Tạo tài khoản ${t.role === "admin" ? "quản trị viên" : "giáo viên"} ${name} (${email})`, by);
      return json({ ok: true, account: publicTeacher(t), password });
    }
    let code;
    do code = uid(6); while (students.some((s) => s.code === code));
    const tid = teachers.some((t) => t.id === b.teacherId) ? b.teacherId : sess.uid;
    const s = { id: uid(), name, className: String(b.className || "").slice(0, 40), note: "", grade: gradeOf(b.grade), code, createdAt: now, email: email || undefined, emailVerified: false, salt, hash, status: "active", teacherId: tid, via: "admin" };
    students.push(s);
    await saveStudents(env, students);
    await logEvent(env, `Tạo tài khoản học sinh ${name}${email ? ` (${email})` : ""}`, by);
    return json({ ok: true, account: publicStudent(s), password: password || "" });
  }

  // ---------- Thao tác trên một tài khoản ----------
  const kind = b.kind === "teacher" ? "teacher" : "student";
  const list = kind === "teacher" ? await getTeachers(env) : await getStudentsRaw(env);
  const acc = list.find((x) => x.id === b.id);
  if (!acc) return bad("Không tìm thấy tài khoản.", 404);
  const save = () => (kind === "teacher" ? saveTeachers(env, list) : saveStudents(env, list));
  const label = `${kind === "teacher" ? (acc.role === "admin" ? "quản trị viên" : "giáo viên") : "học sinh"} ${acc.name}`;
  const isSelf = kind === "teacher" && acc.id === sess.uid;
  const otherAdmins = kind === "teacher" ? list.filter((t) => t.role === "admin" && t.status === "active" && t.id !== acc.id).length : 1;
  const notify = (title, lines) => acc.email ? sendMail(env, { to: acc.email, make: (sender) => noticeMail(title, lines, sender) }) : null;

  if (act === "approve") {
    if (acc.status !== "pending") return bad("Tài khoản này không chờ duyệt.");
    acc.status = "active";
    await save();
    await logEvent(env, `Duyệt ${label}`, by);
    await notify("Tài khoản đã được duyệt", [`Chào ${acc.name},`, `Tài khoản ${kind === "teacher" ? "giáo viên" : "học sinh"} của bạn trên web Dạy Tốt Học Tốt đã được duyệt.`, `Bạn đăng nhập bằng email ${acc.email} và mật khẩu đã đặt khi đăng ký.`]);
    return json({ ok: true });
  }
  if (act === "lock" || act === "unlock") {
    if (isSelf) return bad("Không thể tự khoá tài khoản của mình.");
    if (act === "lock" && kind === "teacher" && acc.role === "admin" && !otherAdmins) return bad("Phải còn ít nhất một quản trị viên.");
    acc.status = act === "lock" ? "locked" : "active";
    await save();
    await logEvent(env, `${act === "lock" ? "Khoá" : "Mở khoá"} ${label}`, by);
    return json({ ok: true });
  }
  if (act === "delete" || act === "reject") {
    if (isSelf) return bad("Không thể tự xoá tài khoản của mình.");
    if (kind === "teacher" && acc.role === "admin" && !otherAdmins) return bad("Phải còn ít nhất một quản trị viên.");
    await (kind === "teacher" ? saveTeachers(env, list.filter((x) => x !== acc)) : saveStudents(env, list.filter((x) => x !== acc)));
    if (kind === "teacher" && acc.status !== "pending") {
      // Học sinh và bài giao của giáo viên bị xoá chuyển về tài khoản chủ
      const students = await getStudentsRaw(env);
      if (students.some((s) => s.teacherId === acc.id)) { students.forEach((s) => s.teacherId === acc.id && (s.teacherId = "")); await saveStudents(env, students); }
      const asg = await getJSON(env, "assignments", []);
      if (asg.some((a) => a.teacherId === acc.id)) { asg.forEach((a) => a.teacherId === acc.id && delete a.teacherId); await putJSON(env, "assignments", asg); }
    }
    await logEvent(env, `${act === "reject" ? "Từ chối đăng ký của" : "Xoá tài khoản"} ${label}${acc.email ? ` (${acc.email})` : ""}`, by);
    return json({ ok: true });
  }
  if (act === "role") {
    if (kind !== "teacher") return bad("Chỉ đổi vai trò cho giáo viên.");
    const role = b.role === "admin" ? "admin" : "teacher";
    if (isSelf && role !== "admin") return bad("Không thể tự bỏ quyền quản trị của mình. Nhờ quản trị viên khác làm.");
    if (role === "teacher" && acc.role === "admin" && !otherAdmins) return bad("Phải còn ít nhất một quản trị viên.");
    acc.role = role;
    await save();
    await logEvent(env, `Đặt ${acc.name} làm ${role === "admin" ? "quản trị viên" : "giáo viên"}`, by);
    return json({ ok: true });
  }
  if (act === "perms") {
    const own = { ...(acc.perms || {}) };
    for (const [k] of PERMS[kind]) {
      const v = b.perms?.[k];
      if (v === true || v === false) own[k] = v;
      else if (v === null) delete own[k];
    }
    if (Object.keys(own).length) acc.perms = own; else delete acc.perms;
    await save();
    await logEvent(env, `Đổi quyền riêng của ${label}`, by);
    return json({ ok: true });
  }
  if (act === "teacher") {
    if (kind !== "student") return bad("Chỉ đổi giáo viên phụ trách cho học sinh.");
    const teachers = await getTeachers(env);
    if (!teachers.some((t) => t.id === b.teacherId)) return bad("Không tìm thấy giáo viên.");
    acc.teacherId = b.teacherId === OWNER ? "" : b.teacherId;
    await save();
    await logEvent(env, `Chuyển học sinh ${acc.name} sang giáo viên ${teachers.find((t) => t.id === b.teacherId).name}`, by);
    return json({ ok: true });
  }
  if (act === "password") {
    const password = String(b.password || "") || tempPassword();
    if (password.length < 6) return bad("Mật khẩu cần ít nhất 6 ký tự.");
    if (kind === "student" && !acc.email) return bad("Học sinh này đăng nhập bằng mã. Dùng nút Đổi mã ở trang Học sinh.");
    acc.salt = uid(16);
    acc.hash = await hashPassword(password, acc.salt);
    acc.pwAt = Date.now();
    await save();
    await logEvent(env, `Đặt lại mật khẩu cho ${label}`, by);
    return json({ ok: true, password });
  }
  if (act === "edit") {
    const name = String(b.name ?? acc.name).trim().replace(/\s+/g, " ").slice(0, 80);
    if (name.length < 2) return bad("Hãy nhập họ tên.");
    acc.name = name;
    if (typeof b.email === "string") {
      const email = normEmail(b.email);
      if (email !== (acc.email || "")) {
        if (email && !validEmail(email)) return bad("Email chưa đúng.");
        if (kind === "teacher" && !email && acc.id !== OWNER) return bad("Tài khoản giáo viên cần email để đăng nhập.");
        const [teachers, students] = await Promise.all([getTeachers(env), getStudentsRaw(env)]);
        if (email && [...teachers, ...students].some((x) => x.email === email && x.id !== acc.id)) return bad("Email này đã có tài khoản khác.");
        acc.email = email || undefined;
        acc.emailVerified = false;
      }
    }
    if (kind === "student") {
      if (b.grade) acc.grade = gradeOf(b.grade);
      if (typeof b.className === "string") acc.className = b.className.slice(0, 40);
    }
    if (b.emailVerified === true && acc.email) acc.emailVerified = true;
    await save();
    await logEvent(env, `Sửa thông tin ${label}`, by);
    return json({ ok: true });
  }
  return bad("Thao tác không hợp lệ.");
}
