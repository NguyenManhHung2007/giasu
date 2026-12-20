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
  if (c?.url && c?.secret) return { provider: "gas", url: c.url, secret: c.secret, setupAt: c.setupAt, testedAt: c.testedAt };
  return { provider: null, secret: c?.secret || null };
}

// Trả về { ok, error? }. Không ném lỗi để luồng đăng ký vẫn chạy khi chưa cài email.
export async function sendMail(env, { to, subject, text, html }) {
  const c = await mailConfig(env);
  try {
    if (c.provider === "gas") {
      const r = await fetch(c.url, { method: "POST", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ secret: c.secret, to, subject, text, html, fromName: SITE }), redirect: "follow" });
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
        body: JSON.stringify({ sender: { email: env.MAIL_FROM, name: SITE }, to: [{ email: to }], subject, htmlContent: html, textContent: text }),
      });
      return r.ok ? { ok: true } : { ok: false, error: `Brevo lỗi ${r.status}: ${(await r.text()).slice(0, 200)}` };
    }
    if (c.provider === "resend") {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + String(env.RESEND_API_KEY).trim() },
        body: JSON.stringify({ from: `${SITE} <${env.MAIL_FROM}>`, to: [to], subject, html, text }),
      });
      return r.ok ? { ok: true } : { ok: false, error: `Resend lỗi ${r.status}: ${(await r.text()).slice(0, 200)}` };
    }
    return { ok: false, error: "Web chưa cài đặt gửi email." , notConfigured: true };
  } catch (e) {
    return { ok: false, error: "Không gửi được email: " + String(e.message || e).slice(0, 200) };
  }
}

const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function layout(title, bodyHtml) {
  return `<!doctype html><html lang="vi"><body style="margin:0;padding:24px 12px;background:#f7f8fb;font-family:Arial,Helvetica,sans-serif;color:#14213d">
<div style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e1e6ee;border-radius:12px;padding:28px 26px">
<div style="font-weight:700;font-size:16px;margin-bottom:18px"><span style="color:#f26b3a">&#9679;</span> ${SITE}</div>
<h1 style="font-size:20px;margin:0 0 12px">${escH(title)}</h1>${bodyHtml}
<p style="margin:26px 0 0;font-size:12.5px;color:#5d697d">Thư này được gửi tự động, em và thầy cô không cần trả lời.</p>
</div></body></html>`;
}

const PURPOSE = {
  reg: ["Mã xác nhận đăng ký", "Mã xác nhận email để hoàn tất đăng ký tài khoản"],
  reset: ["Mã đặt lại mật khẩu", "Mã để đặt lại mật khẩu tài khoản"],
  email: ["Mã xác nhận email mới", "Mã xác nhận để gắn email này vào tài khoản"],
};

export function otpMail(code, purpose, name) {
  const [title, line] = PURPOSE[purpose] || PURPOSE.reg;
  const hi = name ? `Chào ${name},` : "Xin chào,";
  return {
    subject: `${code} là ${title.toLowerCase()} ${SITE}`,
    text: `${hi}\n\n${line} ${SITE}: ${code}\n\nMã có hiệu lực trong 15 phút. Nếu không phải bạn yêu cầu, hãy bỏ qua thư này.`,
    html: layout(title, `<p style="margin:0 0 14px;font-size:15px;line-height:1.6">${escH(hi)}<br>${escH(line)} ${SITE}:</p>
<div style="font-family:'Courier New',monospace;font-size:34px;font-weight:700;letter-spacing:10px;padding:14px 0;text-align:center;background:#fff0ea;border-radius:8px;color:#14213d">${escH(code)}</div>
<p style="margin:14px 0 0;font-size:14px;line-height:1.6;color:#39465f">Mã có hiệu lực trong 15 phút. Nếu không phải bạn yêu cầu, hãy bỏ qua thư này.</p>`),
  };
}

export function noticeMail(title, lines, link) {
  return {
    subject: `${title} – ${SITE}`,
    text: [...lines, link ? `\n${link}` : ""].join("\n"),
    html: layout(title, lines.map((l) => `<p style="margin:0 0 10px;font-size:15px;line-height:1.6">${escH(l)}</p>`).join("") +
      (link ? `<p style="margin:18px 0 0"><a href="${escH(link)}" style="display:inline-block;padding:10px 18px;background:#f26b3a;color:#14213d;font-weight:700;text-decoration:none;border-radius:8px">Mở trang web</a></p>` : "")),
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
