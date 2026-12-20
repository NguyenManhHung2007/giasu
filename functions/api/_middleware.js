import { getSession, bad } from "../_lib.js";

// Kiểm tra quyền truy cập theo tài khoản cho mọi API (quản trị viên bật/tắt ở trang Quản trị).
// [đường dẫn, phương thức (null = mọi phương thức), quyền cần có theo vai trò]
const RULES = [
  [/^\/api\/ai\/chat$/, null, { student: "ai_chat", teacher: "ai_tools" }],
  [/^\/api\/ai\/(explain|generate)$/, null, { student: "ai_help", teacher: "ai_tools" }],
  [/^\/api\/ai\/extract$/, null, { teacher: "ai_tools" }],
  [/^\/api\/practice$/, null, { student: "practice" }],
  [/^\/api\/exams(\/|$)/, null, { student: "exams" }],
  [/^\/api\/students$/, /^(POST|PUT|DELETE)$/, { teacher: "students" }],
  [/^\/api\/bank$/, /^(POST|PUT|DELETE)$/, { teacher: "bank_edit" }],
  [/^\/api\/assignments(\/|$)/, null, { teacher: "assign" }],
];

export async function onRequest(ctx) {
  const { request, env } = ctx;
  const path = new URL(request.url).pathname.replace(/\/+$/, "");
  const rule = RULES.find(([p, m]) => p.test(path) && (!m || m.test(request.method)));
  if (rule) {
    const sess = await getSession(request, env);
    const need = sess && rule[2][sess.role];
    if (need && !sess.perms?.[need]) {
      return bad(sess.role === "student" ? "Tài khoản của em chưa được dùng mục này. Em hỏi thầy cô nhé." : "Tài khoản của thầy cô chưa được cấp quyền dùng mục này. Hãy liên hệ quản trị viên.", 403);
    }
  }
  return ctx.next();
}
