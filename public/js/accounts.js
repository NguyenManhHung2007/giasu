/* Dạy Tốt Học Tốt – đăng nhập, đăng ký (xác nhận email bằng mã OTP), quên mật khẩu, trang Tài khoản. */
"use strict";

const PW_MIN = 6;
let AUTH_INFO = null; // thông tin công khai từ GET /api/auth (cho trang đăng nhập/đăng ký)
async function authInfo(force) {
  if (!AUTH_INFO || force) AUTH_INFO = await api("auth").catch(() => ({ signup: {} }));
  return AUTH_INFO;
}

// Ô mật khẩu có nút Hiện/Ẩn
function pwField(name, label, opts = {}) {
  return `<label for="f-${name}">${label}</label><div class="pw"><input type="password" id="f-${name}" name="${name}" ${opts.auto ? `autocomplete="${opts.auto}"` : ""} ${opts.min ? `minlength="${opts.min}"` : ""} ${opts.ph ? `placeholder="${esc(opts.ph)}"` : ""} ${opts.req === false ? "" : "required"}><button type="button" class="pw-eye" aria-label="Hiện mật khẩu">Hiện</button></div>`;
}
function bindPw(root = document) {
  $$(".pw-eye", root).forEach((b) => (b.onclick = () => {
    const i = b.previousElementSibling, show = i.type === "password";
    i.type = show ? "text" : "password";
    b.textContent = show ? "Ẩn" : "Hiện";
    b.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
  }));
}
const formData = (f) => Object.fromEntries(new FormData(f));
async function busy(btn, fn) {
  const t = btn.textContent;
  btn.disabled = true;
  btn.innerHTML = `<span class="spin"></span> ${esc(t)}`;
  try { return await fn(); } finally { btn.disabled = false; btn.textContent = t; }
}
function copyText(text, msg = "Đã chép") {
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(msg), () => {
    const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); toast(msg); } catch { toast("Không chép được, thầy cô bôi đen rồi chép nhé."); }
    t.remove();
  });
}
const siteRoot = () => location.origin + location.pathname;

// ---------- Ô nhập mã OTP ----------
// opts: { email, sent, purpose, title, extra (HTML thêm trước nút), onSubmit(code, form) → Promise, onResend() → Promise<{sent}>, onBack }
function otpStep(box, opts) {
  let left = 60, timer;
  const render = (sent) => {
    box.innerHTML = `<h2>${esc(opts.title || "Nhập mã xác nhận")}</h2>
      ${sent ? `<p class="otp-note">Mã gồm 6 chữ số vừa được gửi tới <b>${esc(opts.email)}</b>. Mở hộp thư rồi nhập mã vào đây.</p><p class="small muted" style="margin:4px 0 0">Không thấy thư thì xem mục <b>Thư rác</b> (Spam) hoặc Quảng cáo. Nếu thư nằm ở Thư rác, bấm “Báo cáo không phải là thư rác” để những thư sau vào hộp thư đến.</p>`
        : `<div class="fb warn" style="margin:0 0 6px">Web chưa gửi được email tới <b>${esc(opts.email)}</b> lúc này. Hãy nhắn thầy cô qua Zalo hoặc Facebook để lấy mã xác nhận (thầy cô xem mã trong trang Quản trị).</div>`}
      <form id="otpf" autocomplete="off">
        <label for="otp-in">Mã xác nhận</label>
        <input id="otp-in" class="otp" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="______" required>
        ${opts.extra || ""}
        <p class="otp-err small" role="alert"></p>
        <button class="btn" style="width:100%">Xác nhận</button>
      </form>
      <div class="otp-more small"><span>Chưa nhận được mã?</span><button type="button" class="linkbtn" id="otp-re" disabled>Gửi lại mã</button>${opts.onBack ? `<button type="button" class="linkbtn" id="otp-back">Đổi email</button>` : ""}</div>`;
    bindPw(box);
    const inp = $("#otp-in", box), f = $("#otpf", box), err = $(".otp-err", box);
    inp.focus();
    inp.oninput = () => {
      inp.value = inp.value.replace(/\D/g, "").slice(0, 6);
      err.textContent = "";
      // đủ 6 số thì tự xác nhận (trừ khi còn ô khác phải điền, vd mật khẩu mới)
      if (inp.value.length === 6 && !opts.extra) f.requestSubmit();
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (inp.value.length !== 6) { err.textContent = "Mã gồm đúng 6 chữ số."; return; }
      try { await busy($("button.btn", f), () => opts.onSubmit(inp.value, f)); }
      catch (x) { err.textContent = x.message; inp.select(); }
    };
    const re = $("#otp-re", box);
    const tick = () => {
      clearInterval(timer);
      re.disabled = true;
      re.textContent = `Gửi lại mã (${left} giây)`;
      timer = setInterval(() => {
        if (!document.body.contains(re)) return clearInterval(timer);
        left--;
        re.textContent = left > 0 ? `Gửi lại mã (${left} giây)` : "Gửi lại mã";
        if (left <= 0) { clearInterval(timer); re.disabled = false; }
      }, 1000);
    };
    re.onclick = async () => {
      try { const r = await busy(re, opts.onResend); left = 60; toast(r.sent ? "Đã gửi mã mới" : "Đã tạo mã mới, nhưng chưa gửi được email"); render(r.sent); }
      catch (x) { err.textContent = x.message; }
    };
    tick();
    $("#otp-back", box) && ($("#otp-back", box).onclick = () => { clearInterval(timer); opts.onBack(); });
  };
  render(opts.sent);
}

// ---------- Khung trang công khai cho đăng nhập / đăng ký ----------
function authFoot(kind) {
  if (kind === "login") return `<div class="auth-alt"><a href="#/quen-mat-khau">Quên mật khẩu?</a><span>Chưa có tài khoản? <a href="#/dang-ky">Đăng ký</a></span></div>`;
  return `<div class="auth-alt"><span>Đã có tài khoản? <a href="#/dang-nhap">Đăng nhập</a></span></div>`;
}
async function afterLogin(r, msg) {
  AUTH_INFO = null;
  location.hash = "#/home";
  await boot();
  if (msg) toast(msg, 4000);
}

// ---------- Đăng nhập ----------
function loginBoxHTML() {
  return `<h1>Đăng nhập</h1>
    <p class="muted" style="margin:6px 0 0">Học sinh nhập email hoặc mã thầy cô đưa. Thầy cô đăng nhập bằng email.</p>
    <div class="card">
      <div class="tabs" id="lt" role="tablist"><button data-r="student" class="on" role="tab">Học sinh</button><button data-r="teacher" role="tab">Giáo viên</button></div>
      <form id="f"></form>
    </div>${authFoot("login")}`;
}
async function bindLogin() {
  const st = await authInfo(true);
  let role = localStorage.getItem("loginRole") === "teacher" ? "teacher" : "student";
  const render = () => {
    $$("#lt button").forEach((b) => b.classList.toggle("on", b.dataset.r === role));
    if (role === "teacher" && !st.teacherSetup) {
      $("#f").innerHTML = `<p class="fb info" style="margin-top:0">Web chưa có tài khoản giáo viên nào. Người đầu tiên tạo tài khoản sẽ là quản trị viên.</p><a class="btn" style="width:100%" href="#/dang-ky/gv">Tạo tài khoản quản trị</a>`;
      return;
    }
    $("#f").innerHTML = role === "student"
      ? `<label for="f-id">Email hoặc mã học sinh</label><input type="text" id="f-id" name="id" placeholder="vd: em@gmail.com hoặc a7k2mq" autocomplete="username" autocapitalize="off" spellcheck="false" required>
         <div id="pwrow" hidden>${pwField("password", "Mật khẩu", { auto: "current-password", req: false })}</div>
         <p></p><button class="btn" style="width:100%">Vào học</button>`
      : `<label for="f-id">Email</label><input type="email" id="f-id" name="id" placeholder="vd: thaymanh@gmail.com" autocomplete="username" ${st.legacyLogin ? "" : "required"}>
         ${pwField("password", "Mật khẩu", { auto: "current-password" })}
         ${st.legacyLogin ? `<p class="small muted" style="margin:8px 0 0">Tài khoản cũ chưa gắn email: để trống ô email, chỉ nhập mật khẩu.</p>` : ""}
         <p></p><button class="btn" style="width:100%">Đăng nhập</button>`;
    bindPw($("#f"));
    const id = $("#f-id");
    if (role === "student") {
      const sync = () => { const e = id.value.includes("@"); $("#pwrow").hidden = !e; $("#f-password").required = e; };
      id.oninput = sync;
      sync();
    }
    id.focus();
  };
  $$("#lt button").forEach((b) => (b.onclick = (e) => { e.preventDefault(); role = b.dataset.r; localStorage.setItem("loginRole", role); render(); }));
  render();
  $("#f").onsubmit = async (e) => {
    e.preventDefault();
    const fd = formData(e.target);
    if (!fd.id && !fd.password) return;
    try {
      const r = await busy($("#f button.btn"), () => api("auth", { body: { action: "login", role, ...fd } }));
      afterLogin(r);
    } catch (err) { toast(err.message, 4500); }
  };
}

// ---------- Đăng ký ----------
// #/dang-ky, #/dang-ky/gv (giáo viên), #/dang-ky/hs/<id giáo viên> (link mời của giáo viên)
function registerBoxHTML() {
  return `<h1 id="rg-h">Tạo tài khoản</h1><p class="muted" style="margin:6px 0 0" id="rg-sub">Miễn phí. Mã xác nhận sẽ được gửi về email.</p>
    <div class="card" id="rg-box"><div class="empty"><span class="spin"></span></div></div><div id="rg-foot">${authFoot("register")}</div>`;
}
async function bindRegister(a, b) {
  const st = await authInfo(true);
  const sg = st.signup || {};
  const firstAdmin = !st.teacherSetup;
  let role = a === "gv" || firstAdmin ? "teacher" : "student";
  const inviteT = a === "hs" && b ? (st.teachers || []).find((t) => t.id === b) : null;
  const box = $("#rg-box");
  if (!sg.student && !sg.teacher) {
    box.innerHTML = `<p style="margin:0">Hiện web chưa mở đăng ký. Học sinh xin thầy cô mã đăng nhập, thầy cô liên hệ quản trị viên để được tạo tài khoản.</p>`;
    return;
  }
  if (role === "teacher" && !sg.teacher) role = "student";
  if (role === "student" && !sg.student) role = "teacher";
  const render = () => {
    if (firstAdmin) { $("#rg-h").textContent = "Tạo tài khoản quản trị"; $("#rg-sub").textContent = "Web chưa có giáo viên nào. Tài khoản này sẽ quản lý toàn bộ web: duyệt giáo viên, học sinh và phân quyền."; }
    const teachers = st.teachers || [];
    const tabs = !firstAdmin && sg.student && sg.teacher && !inviteT
      ? `<div class="tabs" id="rt" role="tablist"><button data-r="student" class="${role === "student" ? "on" : ""}" role="tab">Học sinh</button><button data-r="teacher" class="${role === "teacher" ? "on" : ""}" role="tab">Giáo viên</button></div>` : "";
    const tSel = inviteT
      ? `<input type="hidden" name="teacherId" value="${esc(inviteT.id)}"><p class="fb info" style="margin:14px 0 0">Em đăng ký vào lớp của <b>${esc(inviteT.name)}</b>.</p>`
      : teachers.length > 1
        ? `<label for="f-t">Giáo viên của em</label><select id="f-t" name="teacherId"><option value="">Chưa có, để sau</option>${teachers.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("")}</select>`
        : teachers.length === 1 ? `<input type="hidden" name="teacherId" value="${esc(teachers[0].id)}">` : "";
    box.innerHTML = `${tabs}<form id="rf" novalidate>
      <label for="f-name">Họ và tên</label><input type="text" id="f-name" name="name" autocomplete="name" placeholder="${role === "teacher" ? "vd: Thầy Nguyễn Văn Mạnh" : "vd: Nguyễn Minh An"}" required>
      <label for="f-email">Email</label><input type="email" id="f-email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="vd: ${role === "teacher" ? "thaymanh" : "minhan"}@gmail.com" required>
      ${pwField("password", `Mật khẩu (ít nhất ${PW_MIN} ký tự)`, { auto: "new-password", min: PW_MIN })}
      ${role === "student"
        ? `<div class="row" style="align-items:flex-end"><div><label for="f-g">Đang học lớp</label><select id="f-g" name="grade">${GRADE_LIST.map((g) => `<option value="${g}" ${g === 9 ? "selected" : ""}>Lớp ${g}</option>`).join("")}</select></div><div><label for="f-c">Lớp (không bắt buộc)</label><input type="text" id="f-c" name="className" placeholder="vd: 9A1"></div></div>${tSel}`
        : `<label for="f-intro">Giới thiệu ngắn (không bắt buộc)</label><input type="text" id="f-intro" name="intro" placeholder="vd: Dạy Toán 8, 9 ở Quận 7">${!firstAdmin && sg.teacherApproval ? `<p class="small muted" style="margin:8px 0 0">Tài khoản giáo viên cần quản trị viên duyệt rồi mới dùng được. Khi được duyệt, thầy cô sẽ nhận email báo.</p>` : ""}`}
      <p class="rf-err small" role="alert"></p>
      <button class="btn" style="width:100%">${firstAdmin ? "Tạo tài khoản quản trị" : "Tiếp tục"}</button>
    </form>`;
    bindPw(box);
    $$("#rt button").forEach((x) => (x.onclick = () => { role = x.dataset.r; render(); }));
    // Lớp ghi "8A2" thì tự chọn lớp 8
    $("#f-c") && ($("#f-c").oninput = (e) => { const m = e.target.value.match(/^\s*(1[0-2]|[6-9])/); if (m) $("#f-g").value = m[1]; });
    $("#f-name").focus();
    $("#rf").onsubmit = async (e) => {
      e.preventDefault();
      const fd = formData(e.target), err = $(".rf-err");
      err.textContent = "";
      if (fd.name.trim().length < 2) return (err.textContent = "Hãy nhập họ và tên.");
      if (!/^\S+@\S+\.\S+$/.test(fd.email.trim())) return (err.textContent = "Email chưa đúng, kiểm tra lại giúp mình nhé.");
      if (fd.password.length < PW_MIN) return (err.textContent = `Mật khẩu cần ít nhất ${PW_MIN} ký tự.`);
      try {
        const r = await busy($("#rf button.btn"), () => api("auth", { body: { action: "register", role, ...fd } }));
        if (r.ok) return afterLogin(r, "Đã tạo tài khoản quản trị. Vào mục Quản trị để cài gửi email và duyệt tài khoản.");
        showOtp(r, fd);
      } catch (x) { err.textContent = x.message; }
    };
  };
  const showOtp = (r, fd) => {
    $("#rg-foot").innerHTML = "";
    otpStep(box, {
      email: r.email, sent: r.sent, title: "Xác nhận email",
      onSubmit: async (code) => {
        const v = await api("auth", { body: { action: "verify", email: r.email, code } });
        if (v.pending) {
          box.innerHTML = `<h2>Đã xác nhận email</h2><p>${v.role === "teacher" ? "Tài khoản giáo viên đang chờ quản trị viên duyệt. Khi được duyệt, thầy cô sẽ nhận email báo và đăng nhập bằng email, mật khẩu vừa đặt." : "Tài khoản của em đang chờ thầy cô duyệt. Khi được duyệt, em đăng nhập bằng email và mật khẩu vừa đặt nhé."}</p><a class="btn white" href="#/">Về trang chủ</a>`;
          return;
        }
        afterLogin(v, `Chào mừng ${fd.name.trim()} đến với Dạy Tốt Học Tốt`);
      },
      onResend: () => api("auth", { body: { action: "resend", purpose: "reg", email: r.email } }),
      onBack: () => { $("#rg-foot").innerHTML = authFoot("register"); render(); $("#f-name").value = fd.name; $("#f-email").value = fd.email; $("#f-email").focus(); },
    });
  };
  render();
}

// ---------- Quên mật khẩu ----------
function forgotBoxHTML() {
  return `<h1>Quên mật khẩu</h1><p class="muted" style="margin:6px 0 0">Nhập email đã đăng ký, web sẽ gửi mã để đặt mật khẩu mới.</p>
    <div class="card" id="fg-box"><form id="fg">
      <label for="f-email">Email</label><input type="email" id="f-email" name="email" autocomplete="email" autocapitalize="off" required>
      <p class="rf-err small" role="alert"></p><button class="btn" style="width:100%">Gửi mã</button></form></div>
    <div class="auth-alt"><a href="#/dang-nhap">Quay lại đăng nhập</a></div>
    <p class="small muted" style="text-align:center">Học sinh đăng nhập bằng mã thầy cô đưa thì hỏi thầy cô mã mới nhé.</p>`;
}
function bindForgot() {
  const box = $("#fg-box");
  const first = () => {
    $("#f-email").focus();
    $("#fg").onsubmit = async (e) => {
      e.preventDefault();
      const email = $("#f-email").value.trim();
      try {
        const r = await busy($("#fg button.btn"), () => api("auth", { body: { action: "forgot", email } }));
        otpStep(box, {
          email: r.email, sent: r.sent, title: "Đặt mật khẩu mới",
          extra: pwField("password", `Mật khẩu mới (ít nhất ${PW_MIN} ký tự)`, { auto: "new-password", min: PW_MIN }),
          onSubmit: async (code, f) => {
            const pw = $("[name=password]", f).value;
            if (pw.length < PW_MIN) throw new Error(`Mật khẩu mới cần ít nhất ${PW_MIN} ký tự.`);
            const v = await api("auth", { body: { action: "reset", email: r.email, code, password: pw } });
            afterLogin(v, "Đã đặt mật khẩu mới");
          },
          onResend: () => api("auth", { body: { action: "resend", purpose: "reset", email: r.email } }),
          onBack: () => { box.innerHTML = forgotForm; first(); $("#f-email").value = email; },
        });
      } catch (x) { $(".rf-err").textContent = x.message; }
    };
  };
  const forgotForm = box.innerHTML;
  first();
}

// Trang công khai: #/dang-ky, #/quen-mat-khau (gọi từ publicPage trong grades.js)
function authPageHTML(page) {
  return page === "dang-ky" ? registerBoxHTML() : page === "quen-mat-khau" ? forgotBoxHTML() : loginBoxHTML();
}
function bindAuthPage(page, a, b) {
  if (page === "dang-ky") return bindRegister(a, b);
  if (page === "quen-mat-khau") return bindForgot();
  return bindLogin();
}

// ---------- Trang Tài khoản (đã đăng nhập) ----------
async function accountPage() {
  view().innerHTML = loading();
  const me = await api("account");
  const T = me.kind === "teacher";
  const roleName = T ? (me.role === "admin" ? "Quản trị viên" : "Giáo viên") : `Học sinh lớp ${me.grade || 9}${me.className ? ", lớp " + me.className : ""}`;
  const inviteUrl = `${siteRoot()}#/dang-ky/hs/${me.id}`;
  const st = await authInfo();
  view().innerHTML = `<div class="top"><h1>Tài khoản</h1></div>
    ${!me.email ? `<div class="card fb warn">${T ? "Tài khoản chưa có email. Gắn email để đăng nhập bằng email và tự lấy lại mật khẩu khi quên." : "Em gắn email và đặt mật khẩu để đăng nhập bằng email, không cần nhớ mã nữa."}</div>` : ""}
    <div class="card"><h2>Thông tin</h2>
      <dl class="kv">
        <dt>Họ và tên</dt><dd><span id="nm">${esc(me.name)}</span>${T ? ` <button class="linkbtn" id="ednm">Sửa</button>` : ""}</dd>
        <dt>Vai trò</dt><dd>${esc(roleName)}</dd>
        <dt>Email</dt><dd>${me.email ? `${esc(me.email)} ${me.emailVerified ? '<span class="tag ok">đã xác nhận</span>' : '<span class="tag gray">chưa xác nhận</span>'}` : '<span class="muted">Chưa có</span>'}</dd>
        ${!T ? `<dt>Mã đăng nhập</dt><dd><code style="font-size:17px">${esc(me.code)}</code></dd>${me.teacherName ? `<dt>Giáo viên</dt><dd>${esc(me.teacherName)}</dd>` : ""}` : ""}
      </dl>
    </div>
    <div class="grid g2">
      <div class="card" id="embox"><h2>${me.email ? "Đổi email" : "Gắn email"}</h2>
        <form id="emf"><label for="f-nem">Email ${me.email ? "mới" : ""}</label><input type="email" id="f-nem" name="email" autocomplete="email" required>
        ${!me.hasPassword ? pwField("password", `Đặt mật khẩu (ít nhất ${PW_MIN} ký tự)`, { auto: "new-password", min: PW_MIN }) : ""}
        <p class="rf-err small" role="alert"></p><button class="btn auto">Gửi mã xác nhận</button></form></div>
      ${me.hasPassword ? `<div class="card"><h2>Đổi mật khẩu</h2><form id="pwf">
        ${pwField("old", "Mật khẩu hiện tại", { auto: "current-password" })}
        ${pwField("password", `Mật khẩu mới (ít nhất ${PW_MIN} ký tự)`, { auto: "new-password", min: PW_MIN })}
        <p class="rf-err small" role="alert"></p><button class="btn auto">Đổi mật khẩu</button>
        <p class="small muted">Đổi mật khẩu xong, các máy khác đang đăng nhập tài khoản này sẽ tự đăng xuất.</p></form></div>` : ""}
    </div>
    ${T && st.signup?.student ? `<div class="card"><h2>Mời học sinh tự đăng ký</h2><p class="small muted" style="margin-top:-6px">Gửi link này cho học sinh (Zalo, Messenger). Em nào đăng ký qua link sẽ tự vào danh sách học sinh của thầy cô.</p>
      <div class="row"><input type="text" readonly value="${esc(inviteUrl)}" id="inv"><button class="btn ghost auto" id="cpinv">Chép link</button></div></div>` : ""}`;
  bindPw();
  $("#cpinv") && ($("#cpinv").onclick = () => copyText(inviteUrl, "Đã chép link mời"));
  $("#ednm") && ($("#ednm").onclick = async () => {
    const name = prompt("Tên hiển thị", me.name);
    if (!name || name.trim() === me.name) return;
    try { await api("account", { body: { action: "name", name } }); state.me.name = name.trim(); toast("Đã đổi tên"); route(); } catch (e) { toast(e.message); }
  });
  $("#pwf") && ($("#pwf").onsubmit = async (e) => {
    e.preventDefault();
    const fd = formData(e.target), err = $(".rf-err", e.target);
    err.textContent = "";
    if (fd.password.length < PW_MIN) return (err.textContent = `Mật khẩu mới cần ít nhất ${PW_MIN} ký tự.`);
    try { await busy($("button.btn", e.target), () => api("account", { body: { action: "password", ...fd } })); e.target.reset(); toast("Đã đổi mật khẩu"); }
    catch (x) { err.textContent = x.message; }
  });
  $("#emf").onsubmit = async (e) => {
    e.preventDefault();
    const fd = formData(e.target), err = $(".rf-err", e.target);
    err.textContent = "";
    try {
      const r = await busy($("button.btn", e.target), () => api("account", { body: { action: "email", ...fd } }));
      otpStep($("#embox"), {
        email: r.email, sent: r.sent, title: "Xác nhận email",
        onSubmit: async (code) => { await api("account", { body: { action: "emailVerify", email: r.email, code } }); toast("Đã gắn email " + r.email); accountPage(); },
        onResend: () => api("auth", { body: { action: "resend", purpose: "email", email: r.email } }),
        onBack: () => accountPage(),
      });
    } catch (x) { err.textContent = x.message; }
  };
}
