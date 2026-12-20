// Tài khoản, vai trò và quyền truy cập.
// - Giáo viên và quản trị viên lưu ở KV "teachers" (mảng). Tài khoản giáo viên cũ (config:teacher, chỉ có mật khẩu)
//   tự chuyển thành quản trị viên có id "owner" ở lần đọc đầu tiên.
// - Học sinh vẫn lưu ở KV "students" như trước (để các tính năng cũ chạy nguyên), thêm email, mật khẩu, trạng thái.
// - Quyền: mỗi vai trò có bộ quyền mặc định (admin sửa được), từng tài khoản có thể ghi đè riêng (acc.perms).
// File này không import _lib.js để tránh vòng lặp import.

const kvGet = async (env, key, fallback = null) => (await env.DB.get(key, "json")) ?? fallback;
const kvPut = (env, key, value) => env.DB.put(key, JSON.stringify(value));

export const OWNER = "owner"; // id của tài khoản chủ (giáo viên đầu tiên); dữ liệu cũ không ghi người tạo thì thuộc về tài khoản này

export const PERMS = {
  student: [
    ["practice", "Luyện tập theo chủ đề"],
    ["exams", "Luyện đề"],
    ["ai_help", "AI gợi ý, giải thích, tạo bài tương tự"],
    ["ai_chat", "Gia sư AI (trò chuyện, gửi ảnh)"],
    ["rank", "Xem bảng xếp hạng"],
  ],
  teacher: [
    ["students", "Thêm, sửa, xoá và duyệt học sinh"],
    ["assign", "Giao bài và chấm bài"],
    ["bank_edit", "Sửa kho bài tập"],
    ["ai_tools", "Công cụ AI (tạo bài, trợ lý AI, đọc file đề)"],
    ["all_students", "Xem học sinh và bài giao của giáo viên khác"],
  ],
};
const ROLE_DEFAULTS = {
  student: { practice: true, exams: true, ai_help: true, ai_chat: true, rank: true },
  teacher: { students: true, assign: true, bank_edit: true, ai_tools: true, all_students: false },
};
const DEFAULT_SETTINGS = { studentSignup: true, teacherSignup: true, studentApproval: false, teacherApproval: true };

export async function getSettings(env) {
  const s = await kvGet(env, "config:auth", {});
  const rp = s.rolePerms || {};
  return {
    ...DEFAULT_SETTINGS, ...s,
    rolePerms: { student: { ...ROLE_DEFAULTS.student, ...rp.student }, teacher: { ...ROLE_DEFAULTS.teacher, ...rp.teacher } },
  };
}
export const saveSettings = (env, s) => kvPut(env, "config:auth", s);

// Quyền thực tế của một tài khoản. kind: "student" | "teacher". Quản trị viên luôn có mọi quyền.
export function permsOf(acc, kind, settings) {
  const keys = PERMS[kind].map(([k]) => k);
  if (kind === "teacher" && acc?.role === "admin") return Object.fromEntries(keys.map((k) => [k, true]));
  const base = settings.rolePerms[kind], own = acc?.perms || {};
  return Object.fromEntries(keys.map((k) => [k, typeof own[k] === "boolean" ? own[k] : !!base[k]]));
}

export async function getTeachers(env) {
  const list = await kvGet(env, "teachers");
  if (list) return list;
  const t = await kvGet(env, "config:teacher");
  if (!t) return [];
  const migrated = [{ id: OWNER, name: t.name || "Giáo viên", email: "", salt: t.salt, hash: t.hash, role: "admin", status: "active", createdAt: Date.now(), via: "legacy" }];
  await kvPut(env, "teachers", migrated);
  return migrated;
}
export const saveTeachers = (env, list) => kvPut(env, "teachers", list);
export const getStudentsRaw = (env) => kvGet(env, "students", []);
export const saveStudents = (env, list) => kvPut(env, "students", list);

export const normEmail = (e) => String(e || "").trim().toLowerCase();
export const validEmail = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(e) && e.length <= 200;

// Dữ liệu được tạo bởi ai: thiếu teacherId (dữ liệu cũ) thì thuộc tài khoản chủ
export const ownerOf = (x) => (x && x.teacherId) || OWNER;
export const seesAll = (sess) => !!(sess && (sess.admin || sess.perms?.all_students));
export const canSeeStudent = (sess, s) => !!s && (seesAll(sess) || ownerOf(s) === sess.uid);
export const canSeeAssignment = (sess, a) => !!a && (seesAll(sess) || ownerOf(a) === sess.uid);

// Bỏ thông tin mật khẩu trước khi trả về trình duyệt
export const publicStudent = ({ salt, hash, ...s }) => ({ ...s, hasPassword: !!hash });
export const publicTeacher = ({ salt, hash, ...t }) => ({ ...t, hasPassword: !!hash });

// Nhật ký quản trị (100 dòng gần nhất). Chỉ ghi việc quan trọng để tiết kiệm lượt ghi KV.
export async function logEvent(env, text, by = "") {
  const log = await kvGet(env, "auth:log", []);
  log.unshift({ t: Date.now(), text: String(text).slice(0, 300), by: String(by).slice(0, 80) });
  await kvPut(env, "auth:log", log.slice(0, 100));
}
