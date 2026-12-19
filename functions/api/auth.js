import { json, bad, readBody, getJSON, putJSON, hashPassword, uid, makeSessionCookie, clearCookie, getSession } from "../_lib.js";

export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  const t = await getJSON(env, "config:teacher");
  return json({ teacherSetup: !!t, role: sess?.role || null, name: sess?.name || null, id: sess?.id || null, grade: sess?.grade || null, teacherName: t?.name || "Giáo viên" });
}

export async function onRequestPost({ request, env }) {
  const b = await readBody(request);
  if (b.role === "teacher") {
    const t = await getJSON(env, "config:teacher");
    if (!b.password || String(b.password).length < 6) return bad("Mật khẩu cần ít nhất 6 ký tự.");
    if (!t) {
      // Lần đầu: tạo mật khẩu giáo viên
      const salt = uid(16);
      const cfg = { salt, hash: await hashPassword(b.password, salt), name: (b.name || "Giáo viên").slice(0, 60) };
      await putJSON(env, "config:teacher", cfg);
      return json({ ok: true, created: true }, 200, { "set-cookie": await makeSessionCookie(env, { role: "teacher", name: cfg.name }) });
    }
    if ((await hashPassword(b.password, t.salt)) !== t.hash) return bad("Sai mật khẩu.", 401);
    return json({ ok: true }, 200, { "set-cookie": await makeSessionCookie(env, { role: "teacher", name: t.name }) });
  }
  if (b.role === "student") {
    const code = String(b.code || "").trim().toLowerCase();
    const s = (await getJSON(env, "students", [])).find((x) => x.code === code);
    if (!s) return bad("Mã học sinh không đúng.", 401);
    return json({ ok: true, name: s.name }, 200, { "set-cookie": await makeSessionCookie(env, { role: "student", id: s.id }) });
  }
  return bad("Thiếu vai trò.");
}

export async function onRequestDelete() {
  return json({ ok: true }, 200, { "set-cookie": clearCookie });
}
