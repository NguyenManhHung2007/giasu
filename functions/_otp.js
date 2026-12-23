// Mã OTP 6 chữ số gửi qua email: đăng ký (reg), quên mật khẩu (reset), đổi email (email).
// Lưu ở KV otp:<mục đích>:<email>, tự hết hạn sau 15 phút. Mỗi email chờ 60 giây giữa hai lần gửi, tối đa 5 lần;
// mỗi địa chỉ IP tối đa 12 lần gửi mỗi giờ; nhập sai 5 lần thì phải gửi mã mới.
import { sendMail, otpMail } from "./_mail.js";

const TTL = 15 * 60;
const otpKey = (purpose, email) => `otp:${purpose}:${email}`;

function newCode() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return String(a[0] % 1_000_000).padStart(6, "0");
}

export const getOtp = (env, purpose, email) => env.DB.get(otpKey(purpose, email), "json");

export async function startOtp(env, request, { purpose, email, name, data }) {
  const key = otpKey(purpose, email);
  const prev = await env.DB.get(key, "json");
  const now = Date.now();
  if (prev && prev.exp > now) {
    const wait = Math.ceil((prev.lastSent + 60e3 - now) / 1000);
    if (wait > 0) return { error: `Mã vừa được gửi. Đợi ${wait} giây rồi bấm Gửi lại mã.`, wait };
    if (prev.sends >= 5) return { error: "Đã gửi mã 5 lần. Hãy thử lại sau 15 phút." };
  }
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const rk = `rl:otp:${ip}:${Math.floor(now / 3600e3)}`;
  const n = +((await env.DB.get(rk)) || 0);
  if (n >= 12) return { error: "Thiết bị này đã yêu cầu quá nhiều mã. Hãy thử lại sau một giờ." };
  const code = newCode();
  const live = prev && prev.exp > now;
  const rec = {
    purpose, email, name: name || prev?.name || "", data: data ?? prev?.data ?? null,
    code, tries: 0, sends: (live ? prev.sends : 0) + 1, lastSent: now, exp: now + TTL * 1000, createdAt: live ? prev.createdAt : now,
  };
  const r = await sendMail(env, { to: email, make: (sender) => otpMail(code, purpose, rec.name, sender) });
  rec.sent = !!r.ok;
  if (!r.ok) rec.mailError = r.error;
  await env.DB.put(key, JSON.stringify(rec), { expirationTtl: TTL });
  await env.DB.put(rk, String(n + 1), { expirationTtl: 3700 });
  return { ok: true, sent: rec.sent, notConfigured: !!r.notConfigured };
}

// Kiểm tra mã. Đúng thì xoá mã (dùng một lần) và trả về bản ghi.
export async function checkOtp(env, purpose, email, code) {
  const key = otpKey(purpose, email);
  const rec = await env.DB.get(key, "json");
  if (!rec || rec.exp < Date.now()) return { error: "Mã đã hết hạn hoặc chưa được gửi. Bấm Gửi lại mã." };
  if (rec.tries >= 5) return { error: "Nhập sai quá 5 lần. Bấm Gửi lại mã để nhận mã mới." };
  if (String(code || "").replace(/\D/g, "") !== rec.code) {
    rec.tries++;
    await env.DB.put(key, JSON.stringify(rec), { expirationTtl: Math.max(60, Math.ceil((rec.exp - Date.now()) / 1000)) });
    const left = 5 - rec.tries;
    return { error: left ? `Mã chưa đúng, em kiểm tra lại nhé (còn ${left} lần thử).` : "Nhập sai quá 5 lần. Bấm Gửi lại mã để nhận mã mới." };
  }
  await env.DB.delete(key);
  return { ok: true, rec };
}

// Cho trang Quản trị: các mã đang chờ (khi chưa cài email, quản trị viên đọc mã cho người dùng qua Zalo)
export async function listOtps(env) {
  const { keys } = await env.DB.list({ prefix: "otp:" });
  const recs = await Promise.all(keys.slice(0, 50).map((k) => env.DB.get(k.name, "json")));
  return recs.filter((r) => r && r.exp > Date.now())
    .map(({ purpose, email, name, code, sent, mailError, exp, lastSent, data }) => ({ purpose, email, name, code, sent, mailError, exp, lastSent, role: data?.role || data?.kind || "" }))
    .sort((a, b) => b.lastSent - a.lastSent);
}
