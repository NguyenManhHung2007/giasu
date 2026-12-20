/* Dạy Tốt Học Tốt – trang Quản trị: tài khoản, duyệt đăng ký, khoá, phân quyền, cài đặt đăng ký và gửi email. */
"use strict";

const ADM = { tab: "acc", filter: "all", q: "", shown: 40, data: null };
const KIND_NAME = { teacher: "Giáo viên", admin: "Quản trị viên", student: "Học sinh" };
const PURPOSE_NAME = { reg: "Đăng ký", reset: "Quên mật khẩu", email: "Đổi email" };
const fmtAgo = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "vừa xong" : m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : fmtDate(t);
};

async function adminPage(tab) {
  if (!state.me?.admin) { view().innerHTML = `<div class="card fb bad">Chỉ quản trị viên mới mở được trang này.</div>`; return; }
  if (tab) ADM.tab = tab;
  view().innerHTML = loading();
  ADM.data = await api("admin");
  drawAdmin();
}
async function reloadAdmin(msg) {
  ADM.data = await api("admin");
  drawAdmin();
  if (msg) toast(msg);
}
async function adminAct(body, msg) {
  const r = await api("admin", { body });
  await reloadAdmin(msg);
  return r;
}

// Danh sách tài khoản gộp: giáo viên + học sinh
function allAccounts() {
  const d = ADM.data, tname = Object.fromEntries(d.teachers.map((t) => [t.id, t.name]));
  return [
    ...d.teachers.map((t) => ({ ...t, kind: "teacher", roleLabel: KIND_NAME[t.role === "admin" ? "admin" : "teacher"] })),
    ...d.students.map((s) => ({ ...s, kind: "student", roleLabel: `Học sinh lớp ${s.grade || 9}`, teacherName: tname[s.teacherId] || "" })),
  ];
}
const hasOwnPerms = (a) => a.perms && Object.keys(a.perms).length > 0;

function drawAdmin() {
  const d = ADM.data;
  const all = allAccounts();
  const pending = all.filter((a) => a.status === "pending");
  const locked = all.filter((a) => a.status === "locked");
  const tabs = [["acc", "Tài khoản"], ["perm", "Quyền truy cập"], ["reg", "Đăng ký và email"], ["log", "Nhật ký"]];
  view().innerHTML = `<div class="top"><div><h1>Quản trị</h1><div class="top-sub">Quản lý tài khoản giáo viên, học sinh và quyền dùng từng mục của web.</div></div><button class="btn" id="newacc">Thêm tài khoản</button></div>
    <dl class="sumrow">
      <div><dt>Giáo viên</dt><dd>${d.teachers.filter((t) => t.status === "active").length}</dd></div>
      <div><dt>Học sinh</dt><dd>${d.students.filter((s) => s.status === "active").length}</dd></div>
      <div class="${pending.length ? "alert" : ""}"><dt>Chờ duyệt</dt><dd>${pending.length}</dd></div>
      <div><dt>Đang bị khoá</dt><dd>${locked.length}</dd></div>
    </dl>
    ${!d.mail.configured ? `<div class="card fb warn">Web chưa gửi được email, nên mã xác nhận chưa tới được người đăng ký. <a href="#/admin/reg" data-tab="reg">Cài gửi email bằng Gmail</a> (khoảng 5 phút). Trong lúc chờ, mã đang chờ nằm ở mục <a href="#/admin/reg" data-tab="reg">Đăng ký và email</a>.</div>` : ""}
    <div class="tabs" id="admt" role="tablist">${tabs.map(([k, t]) => `<button data-t="${k}" class="${ADM.tab === k ? "on" : ""}" role="tab">${t}${k === "acc" && pending.length ? ` <span class="cnt-badge">${pending.length}</span>` : ""}</button>`).join("")}</div>
    <div id="admv"></div>`;
  $$("#admt button").forEach((b) => (b.onclick = () => { ADM.tab = b.dataset.t; drawAdmin(); }));
  $$("[data-tab]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); ADM.tab = a.dataset.tab; drawAdmin(); }));
  $("#newacc").onclick = newAccountDialog;
  ({ acc: drawAccounts, perm: drawRolePerms, reg: drawRegSettings, log: drawLog })[ADM.tab]();
}

// ---------- Tài khoản ----------
function accRow(a, opts = {}) {
  const sub = [
    a.email ? esc(a.email) + (a.email && !a.emailVerified ? ' <span class="tag gray" title="Email chưa xác nhận">chưa xác nhận</span>' : "") : a.code ? `Mã đăng nhập <code>${esc(a.code)}</code>` : '<span class="muted">Chưa có email</span>',
    a.kind === "student" && a.className ? "Lớp " + esc(a.className) : "",
    a.kind === "student" && a.teacherName ? "GV " + esc(a.teacherName) : "",
    a.kind === "teacher" && a.intro ? esc(a.intro) : "",
  ].filter(Boolean).join("<span class=\"sep\"></span>");
  const tags = [
    `<span class="tag ${a.kind === "teacher" ? (a.role === "admin" ? "" : "gray") : "gray"}">${esc(a.roleLabel)}</span>`,
    a.status === "pending" ? '<span class="tag warn">Chờ duyệt</span>' : "",
    a.status === "locked" ? '<span class="tag bad">Đã khoá</span>' : "",
    hasOwnPerms(a) ? '<span class="tag warn" title="Có quyền riêng khác với mặc định của vai trò">Quyền riêng</span>' : "",
  ].join("");
  const act = opts.pending
    ? `<button class="btn sm" data-ap="${a.kind}:${a.id}">Duyệt</button><button class="btn sm white" data-rj="${a.kind}:${a.id}">Từ chối</button>`
    : `<button class="btn sm" data-mg="${a.kind}:${a.id}">Quản lý</button>`;
  return `<div class="exrow acc"><div><h3>${esc(a.name)}${a.kind === "teacher" && a.id === ADM.data.me ? ' <small class="muted">(bạn)</small>' : ""}</h3><div class="small muted accsub">${sub}</div>${opts.pending ? `<div class="small muted">Đăng ký ${fmtAgo(a.createdAt)}</div>` : ""}</div><div class="st">${tags}</div><div class="act">${act}</div></div>`;
}

function drawAccounts() {
  const all = allAccounts();
  const pending = all.filter((a) => a.status === "pending");
  // "Tất cả" không lặp lại tài khoản chờ duyệt (đã hiện riêng ở trên), trừ khi đang tìm
  const F = { all: (a) => a.status !== "pending" || !!ADM.q, teacher: (a) => a.kind === "teacher", student: (a) => a.kind === "student", pending: (a) => a.status === "pending", locked: (a) => a.status === "locked", custom: (a) => hasOwnPerms(a) };
  const fq = fold(ADM.q).trim().split(/\s+/).filter(Boolean);
  const list = all.filter(F[ADM.filter] || F.all).filter((a) => !fq.length || fq.every((w) => fold(`${a.name} ${a.email || ""} ${a.code || ""} ${a.className || ""} ${a.teacherName || ""}`).includes(w)));
  const chips = [["all", "Tất cả"], ["teacher", "Giáo viên"], ["student", "Học sinh"], ["pending", "Chờ duyệt"], ["locked", "Đã khoá"], ["custom", "Có quyền riêng"]];
  $("#admv").innerHTML = `${pending.length ? `<h2 class="sec-h">Chờ duyệt</h2><div class="exlist">${pending.map((a) => accRow(a, { pending: true })).join("")}</div>` : ""}
    <div class="acc-filter"><input type="search" id="aq" placeholder="Tìm tên, email, mã, lớp…" value="${esc(ADM.q)}" aria-label="Tìm tài khoản"><div class="chips">${chips.map(([k, t]) => `<button class="chip ${ADM.filter === k ? "on" : ""}" data-f="${k}">${t}</button>`).join("")}</div></div>
    ${!list.length ? '<div class="empty">Không có tài khoản nào khớp.</div>' : `<div class="exlist">${list.slice(0, ADM.shown).map((a) => accRow(a)).join("")}</div>`}
    ${list.length > ADM.shown ? `<button class="btn ghost" id="amore" style="width:100%">Xem thêm (còn ${list.length - ADM.shown})</button>` : ""}`;
  $$("[data-f]").forEach((b) => (b.onclick = () => { ADM.filter = b.dataset.f; ADM.shown = 40; drawAccounts(); }));
  let tq;
  $("#aq").oninput = (e) => { clearTimeout(tq); tq = setTimeout(() => { ADM.q = e.target.value; ADM.shown = 40; drawAccounts(); $("#aq").focus(); const v = $("#aq").value; $("#aq").setSelectionRange(v.length, v.length); }, 200); };
  $("#amore") && ($("#amore").onclick = () => { ADM.shown += 40; drawAccounts(); });
  const find = (v) => { const [kind, id] = v.split(":"); return all.find((a) => a.kind === kind && a.id === id); };
  $$("[data-ap]").forEach((b) => (b.onclick = async () => { const a = find(b.dataset.ap); try { await busy(b, () => adminAct({ action: "approve", kind: a.kind, id: a.id }, `Đã duyệt ${a.name}`)); } catch (e) { toast(e.message); } }));
  $$("[data-rj]").forEach((b) => (b.onclick = async () => { const a = find(b.dataset.rj); if (!confirm(`Từ chối và xoá đăng ký của ${a.name}?`)) return; try { await adminAct({ action: "reject", kind: a.kind, id: a.id }, "Đã từ chối"); } catch (e) { toast(e.message); } }));
  $$("[data-mg]").forEach((b) => (b.onclick = () => manageDialog(find(b.dataset.mg))));
}

function dialog(html, wide) {
  const d = document.createElement("div");
  d.className = "badge-pop";
  d.innerHTML = `<div class="card dlg ${wide ? "wide" : ""}" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(d);
  const close = () => { d.remove(); removeEventListener("keydown", esc_); };
  const esc_ = (e) => { if (e.key === "Escape") close(); };
  addEventListener("keydown", esc_);
  d.onclick = (e) => { if (e.target === d) close(); };
  $$("[data-close]", d).forEach((b) => (b.onclick = close));
  return { el: d, close };
}

function permSelectHTML(a) {
  const d = ADM.data, defs = d.perms[a.kind], base = d.settings.rolePerms[a.kind];
  if (a.kind === "teacher" && a.role === "admin") return `<p class="small muted">Quản trị viên luôn có mọi quyền.</p>`;
  return `<div class="permlist">${defs.map(([k, label]) => {
    const own = a.perms?.[k];
    const v = own === true ? "1" : own === false ? "0" : "";
    return `<div class="permrow"><span>${esc(label)}</span><select data-p="${k}" aria-label="${esc(label)}"><option value="" ${v === "" ? "selected" : ""}>Theo vai trò (${base[k] ? "được dùng" : "không"})</option><option value="1" ${v === "1" ? "selected" : ""}>Cho phép</option><option value="0" ${v === "0" ? "selected" : ""}>Không cho phép</option></select></div>`;
  }).join("")}</div>`;
}

function manageDialog(a) {
  const d = ADM.data, T = a.kind === "teacher", self = T && a.id === d.me;
  const teachers = d.teachers.filter((t) => t.status === "active");
  const statusLine = a.status === "pending" ? "Đang chờ duyệt" : a.status === "locked" ? "Đã khoá: không đăng nhập được" : "Đang hoạt động";
  const dlg = dialog(`<div class="dlg-h"><div><h2>${esc(a.name)}</h2><p class="small muted">${esc(a.roleLabel)}. Tạo ${fmtDate(a.createdAt)}${a.via === "self" ? ", tự đăng ký" : a.via === "teacher" ? ", giáo viên thêm" : a.via === "admin" ? ", quản trị viên tạo" : ""}${a.kind === "student" ? `. ${a.xp || 0} XP${a.lastDay ? ", học gần nhất " + a.lastDay : ""}` : ""}</p></div><button class="btn sm white" data-close>Đóng</button></div>
    <section><h3>Thông tin</h3><form id="mg-info">
      <div class="row"><div><label>Họ và tên</label><input type="text" name="name" value="${esc(a.name)}"></div><div><label>Email</label><input type="email" name="email" value="${esc(a.email || "")}" placeholder="${T ? "" : "Không bắt buộc"}"></div></div>
      ${!T ? `<div class="row"><div><label>Lớp đang học</label><select name="grade">${GRADE_LIST.map((g) => `<option value="${g}" ${+a.grade === g ? "selected" : ""}>Lớp ${g}</option>`).join("")}</select></div><div><label>Lớp</label><input type="text" name="className" value="${esc(a.className || "")}"></div></div>` : ""}
      ${a.email && !a.emailVerified ? `<label class="chk"><input type="checkbox" name="emailVerified"> Đánh dấu email đã xác nhận</label>` : ""}
      <div class="row" style="margin-top:12px"><button class="btn sm auto">Lưu thông tin</button></div></form></section>
    <section><h3>Trạng thái</h3><div class="row"><span>${statusLine}</span>
      ${a.status === "pending" ? `<button class="btn sm auto" data-do="approve">Duyệt</button>` : ""}
      ${!self && a.status === "active" ? `<button class="btn sm white auto" data-do="lock">Khoá tài khoản</button>` : ""}
      ${a.status === "locked" ? `<button class="btn sm auto" data-do="unlock">Mở khoá</button>` : ""}</div></section>
    ${T ? `<section><h3>Vai trò</h3><div class="row"><select id="mg-role" ${self ? "disabled" : ""}><option value="teacher" ${a.role !== "admin" ? "selected" : ""}>Giáo viên</option><option value="admin" ${a.role === "admin" ? "selected" : ""}>Quản trị viên (mọi quyền, vào được trang Quản trị)</option></select>${self ? "" : `<button class="btn sm white auto" data-do="role">Lưu vai trò</button>`}</div>${self ? '<p class="small muted">Không tự đổi vai trò của mình được.</p>' : ""}</section>`
      : `<section><h3>Giáo viên phụ trách</h3><div class="row"><select id="mg-t">${teachers.map((t) => `<option value="${esc(t.id)}" ${a.teacherId === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select><button class="btn sm white auto" data-do="teacher">Lưu</button></div></section>`}
    <section><h3>Quyền truy cập</h3>${permSelectHTML(a)}${T && a.role === "admin" ? "" : `<div class="row" style="margin-top:10px"><button class="btn sm white auto" data-do="perms">Lưu quyền</button><span class="small muted">Mặc định của vai trò sửa ở thẻ Quyền truy cập.</span></div>`}</section>
    <section><h3>Mật khẩu</h3>
      ${a.email || T ? `<div class="row"><span class="small muted">${a.hasPassword ? "Tạo mật khẩu tạm mới rồi gửi cho người dùng qua Zalo. Họ nên đổi lại trong mục Tài khoản." : "Tài khoản chưa có mật khẩu."}</span><button class="btn sm white auto" data-do="password">Đặt lại mật khẩu</button></div><div id="mg-pw"></div>`
        : `<p class="small muted">Học sinh này đăng nhập bằng mã <code>${esc(a.code)}</code>. Đổi mã ở trang Học sinh.</p>`}</section>
    ${self ? "" : `<section class="danger"><button class="btn sm red" data-do="delete">Xoá tài khoản</button><span class="small muted">${T ? "Học sinh và bài giao của giáo viên này chuyển về tài khoản chủ." : "Xoá khỏi danh sách học sinh."}</span></section>`}`, true);
  const el = dlg.el;
  const run = async (btn, body, msg) => {
    try { const r = await busy(btn, () => adminAct({ kind: a.kind, id: a.id, ...body }, msg)); return r; } catch (e) { toast(e.message, 4500); return null; }
  };
  $("#mg-info", el).onsubmit = async (e) => {
    e.preventDefault();
    const fd = formData(e.target);
    if (await run($("#mg-info button", el), { action: "edit", ...fd, emailVerified: !!fd.emailVerified }, "Đã lưu thông tin")) dlg.close();
  };
  $$("[data-do]", el).forEach((b) => (b.onclick = async () => {
    const x = b.dataset.do;
    if (x === "lock" && !confirm(`Khoá tài khoản ${a.name}? Người này sẽ bị đăng xuất và không đăng nhập được nữa.`)) return;
    if (x === "delete" && !confirm(`Xoá hẳn tài khoản ${a.name}? Không hoàn tác được.`)) return;
    if (x === "password") {
      const r = await run(b, { action: "password" }, "Đã đặt mật khẩu tạm");
      if (r) {
        const dd = dialog(`<h2>Mật khẩu tạm của ${esc(a.name)}</h2><p class="small muted">Gửi mật khẩu này cho người dùng. Các máy đang đăng nhập tài khoản này đã bị đăng xuất.</p><div class="pwshow"><code>${esc(r.password)}</code><button class="btn sm ghost" id="cppw">Chép</button></div><div class="row" style="margin-top:14px"><button class="btn auto" data-close>Xong</button></div>`);
        $("#cppw", dd.el).onclick = () => copyText(`Email: ${a.email}\nMật khẩu: ${r.password}`, "Đã chép email và mật khẩu");
        dlg.close();
      }
      return;
    }
    const body = { action: x };
    if (x === "role") body.role = $("#mg-role", el).value;
    if (x === "teacher") body.teacherId = $("#mg-t", el).value;
    if (x === "perms") body.perms = Object.fromEntries($$("[data-p]", el).map((s) => [s.dataset.p, s.value === "" ? null : s.value === "1"]));
    const msg = { approve: "Đã duyệt", lock: "Đã khoá tài khoản", unlock: "Đã mở khoá", role: "Đã đổi vai trò", teacher: "Đã đổi giáo viên phụ trách", perms: "Đã lưu quyền", delete: "Đã xoá tài khoản" }[x];
    if (await run(b, body, msg)) dlg.close();
  }));
}

function newAccountDialog() {
  const d = ADM.data;
  let kind = "student";
  const dlg = dialog(`<div class="dlg-h"><h2>Thêm tài khoản</h2><button class="btn sm white" data-close>Đóng</button></div>
    <div class="tabs" id="nk"><button data-k="student" class="on">Học sinh</button><button data-k="teacher">Giáo viên</button></div><form id="nf"></form>`, true);
  const el = dlg.el;
  const render = () => {
    $$("#nk button", el).forEach((b) => b.classList.toggle("on", b.dataset.k === kind));
    $("#nf", el).innerHTML = `<label>Họ và tên</label><input type="text" name="name" required>
      <div class="row"><div><label>Email${kind === "student" ? " (không bắt buộc)" : ""}</label><input type="email" name="email" ${kind === "teacher" ? "required" : ""}></div>
      <div><label>Mật khẩu (để trống thì web tự tạo)</label><input type="text" name="password" autocomplete="off" minlength="${PW_MIN}"></div></div>
      ${kind === "student" ? `<div class="row"><div><label>Lớp đang học</label><select name="grade">${GRADE_LIST.map((g) => `<option value="${g}" ${g === curGrade() ? "selected" : ""}>Lớp ${g}</option>`).join("")}</select></div><div><label>Lớp</label><input type="text" name="className" placeholder="vd: 9A1"></div>
        <div><label>Giáo viên phụ trách</label><select name="teacherId">${d.teachers.filter((t) => t.status === "active").map((t) => `<option value="${esc(t.id)}" ${t.id === d.me ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></div></div>
        <p class="small muted">Học sinh không có email thì đăng nhập bằng mã 6 ký tự web tạo ra.</p>`
        : `<label>Vai trò</label><select name="role"><option value="teacher">Giáo viên</option><option value="admin">Quản trị viên</option></select>`}
      <div class="row" style="margin-top:14px"><button class="btn auto">Tạo tài khoản</button></div>`;
    $("#nf", el).onsubmit = async (e) => {
      e.preventDefault();
      const fd = formData(e.target);
      try {
        const r = await busy($("#nf button.btn", el), () => adminAct({ action: "create", kind, ...fd }, "Đã tạo tài khoản"));
        dlg.close();
        const login = r.account.email ? `Email: ${r.account.email}\nMật khẩu: ${r.password}` : `Mã đăng nhập: ${r.account.code}`;
        const dd = dialog(`<h2>Đã tạo tài khoản ${esc(r.account.name)}</h2><p class="small muted">Gửi thông tin đăng nhập này cho người dùng.</p><pre class="pwshow">${esc(login)}</pre><div class="row" style="margin-top:14px"><button class="btn ghost auto" id="cpl">Chép</button><button class="btn auto" data-close>Xong</button></div>`);
        $("#cpl", dd.el).onclick = () => copyText(login + `\nTrang web: ${siteRoot()}`, "Đã chép thông tin đăng nhập");
      } catch (x) { toast(x.message, 4500); }
    };
  };
  $$("#nk button", el).forEach((b) => (b.onclick = () => { kind = b.dataset.k; render(); }));
  render();
}

// ---------- Quyền theo vai trò ----------
function drawRolePerms() {
  const d = ADM.data;
  const col = (kind, title, note) => `<div class="card"><h2>${title}</h2><p class="small muted" style="margin-top:-6px">${note}</p>
    ${d.perms[kind].map(([k, label]) => `<label class="chk sw"><input type="checkbox" data-rp="${kind}.${k}" ${d.settings.rolePerms[kind][k] ? "checked" : ""}> ${esc(label)}</label>`).join("")}</div>`;
  $("#admv").innerHTML = `<p class="small muted">Quyền mặc định cho mọi tài khoản cùng vai trò. Muốn cho riêng một người khác đi, bấm Quản lý ở tài khoản đó (thẻ Tài khoản). Quản trị viên luôn có mọi quyền.</p>
    <div class="grid g2">${col("student", "Học sinh", "Tắt mục nào thì mục đó ẩn khỏi menu của học sinh.")}${col("teacher", "Giáo viên", "Giáo viên không có quyền xem của giáo viên khác thì chỉ thấy học sinh và bài giao của mình.")}</div>`;
  $$("[data-rp]").forEach((c) => (c.onchange = async () => {
    const [kind, k] = c.dataset.rp.split(".");
    try { await api("admin", { body: { action: "settings", rolePerms: { [kind]: { [k]: c.checked } } } }); ADM.data.settings.rolePerms[kind][k] = c.checked; toast("Đã lưu"); }
    catch (e) { c.checked = !c.checked; toast(e.message); }
  }));
}

// ---------- Đăng ký và email ----------
function drawRegSettings() {
  const d = ADM.data, s = d.settings, m = d.mail;
  const me = d.teachers.find((t) => t.id === d.me);
  const sw = (k, label, hint) => `<label class="chk sw"><input type="checkbox" data-s="${k}" ${s[k] ? "checked" : ""}> <span>${label}${hint ? `<small>${hint}</small>` : ""}</span></label>`;
  const regUrl = `${siteRoot()}#/dang-ky`, gvUrl = `${siteRoot()}#/dang-ky/gv`;
  $("#admv").innerHTML = `<div class="grid g2">
    <div class="card"><h2>Đăng ký tài khoản</h2>
      ${sw("studentSignup", "Cho học sinh tự đăng ký", "Học sinh dùng email, nhận mã xác nhận rồi vào học ngay.")}
      ${sw("studentApproval", "Học sinh đăng ký xong phải chờ duyệt", "Giáo viên phụ trách hoặc quản trị viên duyệt.")}
      ${sw("teacherSignup", "Cho giáo viên tự đăng ký")}
      ${sw("teacherApproval", "Giáo viên đăng ký xong phải chờ quản trị viên duyệt", "Nên bật: giáo viên xem được đáp án và bài làm của học sinh.")}
      <h3 style="margin-top:18px">Link đăng ký</h3>
      <div class="linkrow"><span class="small">Học sinh</span><input type="text" readonly value="${esc(regUrl)}"><button class="btn sm ghost" data-cp="${esc(regUrl)}">Chép</button></div>
      <div class="linkrow"><span class="small">Giáo viên</span><input type="text" readonly value="${esc(gvUrl)}"><button class="btn sm ghost" data-cp="${esc(gvUrl)}">Chép</button></div>
      <p class="small muted">Mỗi giáo viên còn có link mời riêng trong mục Tài khoản: học sinh đăng ký qua link đó tự vào lớp của giáo viên.</p>
    </div>
    <div class="card" id="mailcard"><h2>Gửi email mã xác nhận</h2>
      ${m.configured ? `<p class="fb ok" style="margin-top:0">${m.fromEnv ? `Đang gửi email bằng cấu hình trong Cloudflare (${esc(m.provider)}).` : `Đã kết nối Gmail qua Apps Script${m.setupAt ? " từ " + fmtDate(m.setupAt) : ""}.`}${m.testedAt ? ` Lần gửi thử thành công: ${fmtDate(m.testedAt)}.` : ""}</p>`
        : `<p class="fb warn" style="margin-top:0">Chưa cài. Người đăng ký chưa nhận được mã qua email; thầy cô xem mã ở bảng “Mã xác nhận đang chờ” bên dưới rồi nhắn cho họ.</p>`}
      <label for="mfrom">Tên người gửi</label>
      <form id="mfrom-f" class="row"><input type="text" id="mfrom" name="fromName" value="${esc(m.fromName || "")}" placeholder="vd: Cô Lan dạy Toán" maxlength="60"><button class="btn sm white auto">Lưu tên</button></form>
      <p class="small muted" style="margin:4px 0 0">Hiện trong hộp thư người nhận và ký cuối thư. Nên dùng tên thật của thầy cô, khớp với tài khoản Gmail gửi thư.</p>
      <label for="mtest-to">Gửi thư thử</label>
      <form id="mtest" class="row"><input type="email" id="mtest-to" name="to" value="${esc(me?.email || "")}" placeholder="Email nhận thư thử" required><button class="btn sm white auto" ${m.configured ? "" : "disabled"}>Gửi thư thử</button></form>
      <details class="howto"><summary>Thư vào mục Thư rác thì làm sao?</summary>
        <ul class="steps">
          <li>Mở thư trong mục Thư rác, bấm <b>Báo cáo không phải là thư rác</b>. Gmail học theo: những thư sau từ địa chỉ này sẽ vào hộp thư đến. Nhắc học sinh làm giống vậy với thư đầu tiên (trang nhập mã đã có lời nhắc).</li>
          <li>Thêm địa chỉ Gmail gửi thư vào Danh bạ của người nhận, hoặc nhờ học sinh trả lời thư một lần: Gmail tin địa chỉ đã từng trao đổi.</li>
          <li>Dùng tài khoản Gmail thầy cô đã dùng lâu (có lịch sử gửi nhận) thay vì tài khoản mới tạo. Tài khoản mới gửi tự động dễ bị lọc hơn.</li>
          <li>Đừng gửi thử liên tục nhiều thư một lúc.</li>
        </ul>
        <p class="small muted">Thư của web đã được viết như thư cá nhân: tiêu đề thường, không có đường link, ký tên người gửi. Muốn chắc chắn vào hộp thư đến hơn nữa thì cần tên miền riêng (khoảng 250.000 đồng một năm) để gửi qua dịch vụ email chuyên dụng.</p>
      </details>
      ${m.fromEnv ? "" : `<details class="howto" ${m.configured ? "" : "open"}><summary>${m.configured ? "Kết nối lại hoặc đổi tài khoản Gmail" : "Cách cài: dùng Gmail của thầy cô, miễn phí, 100 thư mỗi ngày"}</summary>
        <ol class="steps">
          <li>Mở <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com</a> bằng tài khoản Gmail muốn dùng để gửi thư (web sẽ tạo một dự án mới).</li>
          <li>Xoá hết mã có sẵn, dán đoạn mã dưới đây vào rồi bấm biểu tượng Lưu.<div class="codebox"><textarea readonly id="gas" rows="6" spellcheck="false">${esc(m.script)}</textarea><button class="btn sm ghost" id="cpgas">Chép đoạn mã</button></div></li>
          <li>Ở ô chọn hàm phía trên, chọn <b>thuGuiMail</b> rồi bấm <b>Chạy</b>. Google hỏi quyền thì bấm Xem xét quyền, chọn tài khoản, bấm Nâng cao, Đi tới dự án, rồi Cho phép. Hộp thư của thầy cô sẽ nhận một thư thử.</li>
          <li>Bấm <b>Triển khai</b>, chọn <b>Tùy chọn triển khai mới</b>, bấm bánh răng chọn <b>Ứng dụng web</b>. Mục Thực thi dưới dạng chọn <b>Tôi</b>, mục Ai có quyền truy cập chọn <b>Bất kỳ ai</b>. Bấm Triển khai rồi chép <b>URL ứng dụng web</b>.</li>
          <li>Dán URL vào ô dưới rồi bấm Kết nối. Web sẽ gọi thử để kiểm tra.
            <form id="murl" class="row" style="margin-top:8px"><input type="text" name="url" value="${esc(m.url)}" placeholder="https://script.google.com/macros/s/.../exec" spellcheck="false"><button class="btn sm auto">Kết nối</button></form></li>
        </ol>
        <p class="small muted">Thư gửi đi từ địa chỉ Gmail của thầy cô, đứng tên theo ô Tên người gửi ở trên. Đổi tài khoản Gmail khác thì làm lại các bước trên với tài khoản đó.</p>
      </details>`}
    </div></div>
    <div class="card"><h2>Mã xác nhận đang chờ</h2><p class="small muted" style="margin-top:-6px">Mã còn hiệu lực trong 15 phút. Khi email chưa tới, thầy cô đọc mã cho người dùng qua Zalo hoặc Facebook.</p>
      ${!d.otps.length ? '<div class="empty">Không có mã nào đang chờ.</div>' : `<div class="exlist">${d.otps.map((o) => `<div class="exrow"><div><h3>${esc(o.name || o.email)}</h3><div class="small muted">${esc(o.email)}<span class="sep"></span>${PURPOSE_NAME[o.purpose] || o.purpose}${o.role ? ` (${o.role === "teacher" ? "giáo viên" : "học sinh"})` : ""}<span class="sep"></span>${fmtAgo(o.lastSent)}</div></div>
        <div class="st">${o.sent ? '<span class="tag ok">Đã gửi email</span>' : `<span class="tag bad" title="${esc(o.mailError || "")}">Chưa gửi được</span>`}</div><div class="act"><code class="otpcode">${esc(o.code)}</code></div></div>`).join("")}</div>`}
    </div>`;
  $$("[data-s]").forEach((c) => (c.onchange = async () => {
    try { await api("admin", { body: { action: "settings", [c.dataset.s]: c.checked } }); ADM.data.settings[c.dataset.s] = c.checked; toast("Đã lưu"); }
    catch (e) { c.checked = !c.checked; toast(e.message); }
  }));
  $$("[data-cp]").forEach((b) => (b.onclick = () => copyText(b.dataset.cp, "Đã chép link")));
  $("#cpgas") && ($("#cpgas").onclick = (e) => { e.preventDefault(); copyText(m.script, "Đã chép đoạn mã Apps Script"); });
  $("#murl") && ($("#murl").onsubmit = async (e) => {
    e.preventDefault();
    try { const r = await busy($("button", e.target), () => adminAct({ action: "mailUrl", url: formData(e.target).url }, "Đã kết nối gửi email")); if (r.remaining != null) toast(`Đã kết nối. Hôm nay Gmail còn gửi được ${r.remaining} thư.`, 4500); }
    catch (x) { toast(x.message, 7000); }
  });
  $("#mfrom-f").onsubmit = async (e) => {
    e.preventDefault();
    try { await busy($("button", e.target), () => adminAct({ action: "mailFrom", fromName: formData(e.target).fromName }, "Đã lưu tên người gửi")); }
    catch (x) { toast(x.message); }
  };
  $("#mtest").onsubmit = async (e) => {
    e.preventDefault();
    try { const r = await busy($("#mtest button"), () => api("admin", { body: { action: "mailTest", to: formData(e.target).to } })); toast(`Đã gửi thư thử${r.remaining != null ? `, hôm nay còn gửi được ${r.remaining} thư` : ""}. Kiểm tra hộp thư (cả mục Thư rác).`, 5000); reloadAdmin(); }
    catch (x) { toast(x.message, 7000); }
  };
}

// ---------- Nhật ký ----------
function drawLog() {
  const log = ADM.data.log || [];
  $("#admv").innerHTML = `<p class="small muted">100 việc gần nhất: đăng ký, duyệt, khoá, đổi quyền, đặt lại mật khẩu.</p>${!log.length ? '<div class="empty">Chưa có gì.</div>' : `<div class="exlist">${log.map((x) => `<div class="exrow logrow"><div>${esc(x.text)}${x.by ? `<div class="small muted">bởi ${esc(x.by)}</div>` : ""}</div><div class="st small muted">${fmtDate(x.t)}</div></div>`).join("")}</div>`}`;
}
