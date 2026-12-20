// Gửi email (mã OTP, thông báo duyệt tài khoản).
// Cách dễ nhất, miễn phí, không cần tên miền riêng: một Google Apps Script chạy bằng Gmail của thầy cô
// (100 thư/ngày với Gmail thường). Quản trị viên dán link Apps Script trong trang Quản trị, lưu ở KV config:mail.
// Cũng nhận cấu hình qua biến môi trường Cloudflare (ưu tiên hơn KV):
//   MAIL_WEBHOOK_URL + MAIL_WEBHOOK_SECRET   (Apps Script)
//   BREVO_API_KEY + MAIL_FROM                (brevo.com, 300 thư/ngày)
//   RESEND_API_KEY + MAIL_FROM               (resend.com, cần tên miền riêng)

const SITE = "Dạy Tốt Học Tốt";

export async function mailConfig(env) {
  if (env.MAIL_WEBHOOK_URL) return { provider: "gas", url: String(env.MAIL_WEBHOOK_URL).trim(), secret: String(env.MAIL_WEBHOOK_SECRET || "").trim(), fromEnv: true };
  if (env.BREVO_API_KEY && env.MAIL_FROM) return { provider: "brevo", fromEnv: true };
  if (env.RESEND_API_KEY && env.MAIL_FROM) return { provider: "resend", fromEnv: true };
  const c = await env.DB.get("config:mail", "json");
  if (c?.url && c?.secret) return { provider: "gas", url: c.url, secret: c.secret, setupAt: c.setupAt, testedAt: c.testedAt, fromName: c.fromName || "" };
  return { provider: null, secret: c?.secret || null, fromName: c?.fromName || "" };
}

// Tên người gửi hiện ở hộp thư và ký cuối thư: tên quản trị viên đặt trong trang Quản trị,
// mặc định là tên quản trị viên (vd "Thầy Mạnh"). Tên người thật khớp với Gmail cá nhân thì ít bị coi là giả mạo.
export async function senderName(env, cfg) {
  if (env.MAIL_FROM_NAME) return String(env.MAIL_FROM_NAME).trim().slice(0, 60);
  const c = cfg || (await env.DB.get("config:mail", "json"));
  if (c?.fromName) return c.fromName;
  const t = (await env.DB.get("teachers", "json")) || [];
  return (t.find((x) => x.role === "admin" && x.status === "active")?.name || "").slice(0, 60);
}

// mail: { to, make(sender) → { subject, text, html } }. Trả về { ok, error? }.
// Không ném lỗi để luồng đăng ký vẫn chạy khi chưa cài email.
export async function sendMail(env, { to, make }) {
  const c = await mailConfig(env);
  if (!c.provider) return { ok: false, error: "Web chưa cài đặt gửi email.", notConfigured: true };
  const sender = await senderName(env, c.fromName ? c : null);
  const { subject, text, html } = make(sender);
  const fromName = sender || SITE;
  try {
    if (c.provider === "gas") {
      const r = await fetch(c.url, { method: "POST", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ secret: c.secret, to, subject, text, html, fromName }), redirect: "follow" });
      const raw = await r.text();
      let d = null;
      try { d = JSON.parse(raw); } catch {}
      if (d?.ok) return { ok: true, remaining: d.remaining };
      if (d?.error === "secret") return { ok: false, error: "Apps Script từ chối: mã bí mật không khớp (dán lại đoạn mã mới nhất)." };
      if (d?.error) return { ok: false, error: "Apps Script báo lỗi: " + String(d.error).slice(0, 200) };
      if (/accounts\.google\.com|ServiceLogin/i.test(raw)) return { ok: false, error: "Apps Script chưa mở cho mọi người: khi triển khai chọn “Ai có quyền truy cập: Bất kỳ ai”." };
      return { ok: false, error: `Apps Script trả về lỗi ${r.status}.` };
    }
    if (c.provider === "brevo") {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST", headers: { "content-type": "application/json", "api-key": String(env.BREVO_API_KEY).trim() },
        body: JSON.stringify({ sender: { email: env.MAIL_FROM, name: fromName }, to: [{ email: to }], subject, htmlContent: html, textContent: text }),
      });
      return r.ok ? { ok: true } : { ok: false, error: `Brevo lỗi ${r.status}: ${(await r.text()).slice(0, 200)}` };
    }
    if (c.provider === "resend") {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + String(env.RESEND_API_KEY).trim() },
        body: JSON.stringify({ from: `${fromName} <${env.MAIL_FROM}>`, to: [to], subject, html, text }),
      });
      return r.ok ? { ok: true } : { ok: false, error: `Resend lỗi ${r.status}: ${(await r.text()).slice(0, 200)}` };
    }
    return { ok: false, error: "Web chưa cài đặt gửi email.", notConfigured: true };
  } catch (e) {
    return { ok: false, error: "Không gửi được email: " + String(e.message || e).slice(0, 200) };
  }
}

const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Thư viết như thư cá nhân của thầy cô để Gmail ít xếp vào Thư rác:
// tiêu đề thường (không bắt đầu bằng con số), không có đường link (link *.pages.dev hay bị lọc vì kẻ gian dùng nhiều),
// HTML đơn giản không khung màu, bản chữ thường cùng nội dung, ký tên người gửi thật.
const P = (t) => `<p style="margin:0 0 12px">${escH(t)}</p>`;
const wrap = (inner) => `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#222">${inner}</div>`;
const signOf = (sender) => (sender ? [sender, "Dạy Tốt Học Tốt"] : ["Dạy Tốt Học Tốt"]);

const PURPOSE = {
  reg: ["Mã xác nhận đăng ký tài khoản", "để hoàn tất đăng ký tài khoản trên web Dạy Tốt Học Tốt"],
  reset: ["Mã đặt lại mật khẩu", "để đặt lại mật khẩu tài khoản trên web Dạy Tốt Học Tốt"],
  email: ["Mã xác nhận email mới", "để gắn email này vào tài khoản trên web Dạy Tốt Học Tốt"],
};

// sender: tên người gửi (vd "Thầy Mạnh"), ký cuối thư
export function otpMail(code, purpose, name, sender = "") {
  const [title, why] = PURPOSE[purpose] || PURPOSE.reg;
  const hi = `Chào ${name || "bạn"},`;
  const l1 = `Mã xác nhận của bạn là ${code}. Nhập mã này ${why}.`;
  const l2 = "Mã dùng được trong 15 phút. Nếu bạn không yêu cầu mã này thì cứ bỏ qua thư.";
  const l3 = "Nếu thư nằm trong mục Thư rác, bạn bấm “Báo cáo không phải là thư rác” để những thư sau vào hộp thư đến.";
  const sign = signOf(sender);
  return {
    subject: `${title} Dạy Tốt Học Tốt`,
    text: [hi, "", l1, "", l2, l3, "", ...sign].join("\n"),
    html: wrap(P(hi) + P(l1) + `<p style="margin:14px 0;font-size:28px;font-weight:bold;letter-spacing:4px">${escH(code)}</p>` + P(l2) + P(l3) + `<p style="margin:18px 0 0">${sign.map(escH).join("<br>")}</p>`),
  };
}

// Thư báo (duyệt tài khoản, thư thử). Không kèm link: người nhận mở web như mọi khi.
export function noticeMail(title, lines, sender = "") {
  const body = lines.filter(Boolean), sign = signOf(sender);
  return {
    subject: `${title} trên Dạy Tốt Học Tốt`,
    text: [body.join("\n\n"), "", ...sign].join("\n"),
    html: wrap(body.map(P).join("") + `<p style="margin:18px 0 0">${sign.map(escH).join("<br>")}</p>`),
  };
}

// Đoạn mã Apps Script để thầy cô dán vào script.google.com (đã điền sẵn mã bí mật)
export function appsScriptCode(secret) {
  return `// Gửi email cho web ${SITE} bằng Gmail của bạn (tối đa 100 thư mỗi ngày).
// Cách dùng: Triển khai > Tùy chọn triển khai mới > Ứng dụng web,
// Thực thi dưới dạng: Tôi; Ai có quyền truy cập: Bất kỳ ai. Rồi dán URL ứng dụng web vào trang Quản trị.
const SECRET = "${secret}";

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.secret !== SECRET) return out({ ok: false, error: "secret" });
    if (b.ping) return out({ ok: true, remaining: MailApp.getRemainingDailyQuota() });
    MailApp.sendEmail({ to: b.to, subject: b.subject, body: b.text || "", htmlBody: b.html || "", name: b.fromName || "${SITE}" });
    return out({ ok: true, remaining: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return out({ ok: false, error: String(err && err.message || err) });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Bấm Chạy hàm này một lần để Google hỏi quyền gửi email
function thuGuiMail() {
  MailApp.sendEmail(Session.getActiveUser().getEmail(), "Thử gửi email", "Apps Script gửi email được rồi.");
}
`;
}
