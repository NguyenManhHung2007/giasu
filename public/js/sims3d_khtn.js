/* Mô phỏng 3D môn Khoa học tự nhiên 6–9 (khung ở fig3d.js), bám các bài SGK Kết nối tri thức.
   Hình trùng id với hình SVG ở khtnsims.js thì thay hình đó, bản SVG chỉ còn dùng khi máy không chạy được WebGL. */
(function () {
  const { tex, dec, eqv, plain, clamp, T, V3 } = window.FIGKIT, { add3D: reg, C, H: { row, snap, near, ease, part, mid, unit, rad, deg } } = window.FIG3KIT;
  const { add, sub, mul, dot, cross, len, lerp } = V3, R = String.raw, PI = Math.PI, O = [0, 0, 0];
  const add3D = (d) => reg({ subj: "khtn", ...d });
  const xyz = (P, x, y, z) => [P[0] + x, P[1] + y, P[2] + z];
  const tx = (x, y, t, c = "sm", a = "middle", f = "") => `<text class="${c}" x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}"${f ? ` style="fill:${f}"` : ""}>${t}</text>`;
  const rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // số ngẫu nhiên cố định
  const ce = (t) => R`\ce{${t}}`;

  /* ================= LỚP 6: Trái Đất và bầu trời ================= */
  const LAND = "/vendor/world/land.json"; // đường bờ biển Natural Earth 1:110m (dữ liệu tự do), toạ độ × 10, ghi theo hiệu
  function paintEarth(g, w, h, land) {
    const q = g.createLinearGradient(0, 0, 0, h); [[0, "#dfeaf5"], [0.1, "#3f77c9"], [0.5, "#2a63bd"], [0.9, "#3f77c9"], [1, "#e6eef7"]].forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (!land) return; const m = g.createLinearGradient(0, 0, 0, h); [[0, "#f4f8fb"], [0.13, "#e4eadf"], [0.2, "#7fa678"], [0.36, "#8fae6a"], [0.42, "#cdb27a"], [0.5, "#5d9a57"], [0.62, "#b9a96c"], [0.72, "#7fa678"], [0.84, "#f4f8fb"], [1, "#ffffff"]].forEach(([a, c]) => m.addColorStop(a, c));
    g.fillStyle = m; g.strokeStyle = "rgba(20,33,61,.25)"; g.lineWidth = 1; land.forEach((r) => { let x = 0, y = 0; g.beginPath(); for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; const X = ((x / 10 + 180) / 360) * w, Y = ((90 - y / 10) / 180) * h; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fill(); g.stroke(); });
  }
  const earth = (K, r) => K.globe(r, K.skinMat(K.tex("earth", 1024, 512, paintEarth, LAND), { key: "earth" }), 64);
  function paintMoon(g, w, h) {
    g.fillStyle = "#c9c7c0"; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = w * (0.5 + (rnd(i) - 0.5) * 0.42), y = h * (0.42 + (rnd(i, 2) - 0.5) * 0.5), r = h * (0.04 + rnd(i, 3) * 0.1); g.fillStyle = "rgba(112,112,118,.28)"; g.beginPath(); g.ellipse(x, y, r * 0.8, r, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 160; i++) { const x = rnd(i, 5) * w, y = rnd(i, 6) * h, r = 1 + rnd(i, 7) ** 3 * 8; g.fillStyle = "rgba(90,90,96,.3)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,250,.35)"; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 2.4, 5.4); g.stroke(); }
  }
  // Đèn Mặt Trời chiếu theo hướng d, thêm chút ánh sáng nền để nửa tối vẫn thấy lờ mờ
  const sunlight = (K, d, amb = 0.2, k = 4) => { const s = new K.X.DirectionalLight("#fff4dc", k); s.position.set(...mul(d, -20)); K.scene.add(s, new K.X.AmbientLight("#9fb4e8", amb * 4)); return s; };
  const rays = (K, x0, x1, h, n, z = [0]) => z.forEach((q) => { for (let i = 0; i < n; i++) K.arrow([x0, -h + (2 * h * i) / (n - 1), q], [x1, -h + (2 * h * i) / (n - 1), q], C.yellow, 0.55, { glow: "#8a6410" }); });
  const phase = (e) => (e < 10 || e > 350 ? "không trăng" : e < 82 || e > 278 ? "trăng lưỡi liềm" : e <= 98 || e >= 262 ? "trăng bán nguyệt" : e < 172 || e > 188 ? "trăng khuyết" : "trăng tròn");
  const RM = 3.1, moonAt = (e) => { const a = rad(180 + e); return [RM * Math.cos(a), RM * Math.sin(a), 0]; };
  add3D({
    id: "mattrang", title: "Vì sao Mặt Trăng lúc tròn lúc khuyết?", dark: true, ownLight: true,
    cam: { yaw: -PI / 2 + 0.12, pit: 0.62, r: 4 }, minPit: 0.05,
    state: () => ({ e: 45, run: false }),
    ctrls: [{ type: "run", id: "run", label: "Cho Mặt Trăng quay", on: "Dừng lại" }],
    handles: [{ k: "M", ring0: 22, label: (s) => `Mặt Trăng, đang thấy ${phase(s.e)}`, ring: () => ({ c: O, r: RM }), get: (s) => 180 + s.e, step: 7.5, set(s, t) { const e = ((snap(t - 180, 7.5) % 360) + 360) % 360; s.run = false; if (e === s.e) return false; s.e = e; return true; } }],
    views: [["Từ cực Bắc", -PI / 2, 1.5], ["Nhìn ngang", -PI / 2, 0.08]],
    tasks: [
      { q: "Kéo Mặt Trăng tới vị trí ta thấy trăng tròn.", ok: (s) => s.e === 180, win: "Trăng tròn khi Trái Đất nằm giữa Mặt Trời và Mặt Trăng, cả nửa sáng quay về phía ta." },
      { q: "Kéo tới vị trí không nhìn thấy trăng.", ok: (s) => s.e === 0, win: "Mặt Trăng nằm cùng phía với Mặt Trời, nửa sáng quay hẳn ra ngoài. Đó là quanh ngày mùng một âm lịch." },
      { q: "Tìm trăng bán nguyệt ở **cuối** tháng âm lịch.", ok: (s) => s.e === 270, win: "Đi hết ba phần tư vòng, khoảng ngày 22 âm lịch, nửa sáng nằm bên trái." }],
    build(K) {
      sunlight(K, [1, 0, 0]); K.stars(40); earth(K, 1); K.path(K.circle(O, RM), "#5a6b97", 1.6); rays(K, -4.7, -3.9, 2.6, 5);
      K.text([-4.7, 3.2, 0], "ánh sáng Mặt Trời", { c: "sm", a: "start", keep: true }); K.text([0, 0, -1.05], "Trái Đất", { c: "sm", dy: 14, keep: true });
      const m = K.globe(0.42, K.skinMat(K.tex("moon", 512, 256, paintMoon), { key: "moon" })); K.store.moon = m;
    },
    draw(K, s) { const P = moonAt(s.e), m = K.store.moon; m.position.set(...P); m.rotation.set(0, 0, rad(s.e)); K.segs([[mul(P, 1.05 / RM), mul(P, (RM - 0.46) / RM)]], "#8fa3d6", 1.4, { dash: 0.12 }); K.text(P, "Mặt Trăng", { c: "sm", dy: 38 }); },
    live: (s) => s.run, tick(K, s, dt) { s.e = (s.e + dt * 24) % 360; const m = K.store.moon; m.position.set(...moonAt(s.e)); m.rotation.set(0, 0, rad(s.e)); K._clear(); this.draw(K, s); },
    info(s) {
      const e = s.e, r = 50, cx = 82, cy = 73, c = Math.cos(rad(e)), wax = e <= 180, rx = Math.abs(c) * r, side = wax ? 1 : 0, back = c > 0 ? 1 - side : side, d = Math.max(1, Math.round((e / 360) * 29.5)), ten = phase(e)[0].toUpperCase() + phase(e).slice(1);
      const lit = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#28365c"/><path d="M${cx} ${cy - r}A${r} ${r} 0 0 ${side} ${cx} ${cy + r}A${rx.toFixed(2)} ${r} 0 0 ${back} ${cx} ${cy - r}Z" fill="#fff1b8"/>`;
      const w = "#f3f6ff", svg = `<g class="onk">${lit}${tx(166, 46, "Đứng ở Trái Đất nhìn lên", "sm", "start", w)}${tx(166, 76, ten, "sm hl", "start", "#fff1b8")}${tx(166, 100, d <= 10 ? `khoảng mùng ${d} âm lịch` : `khoảng ngày ${d} âm lịch`, "sm", "start", w)}</g>`;
      const why = Math.round(e) === 180 ? "Lúc này cả nửa sáng quay về phía Trái Đất." : phase(e) === "không trăng" ? "Lúc này nửa sáng quay hẳn về phía Mặt Trời nên ta không thấy gì." : wax ? "Trăng đang tròn dần, phần sáng ở bên phải." : "Trăng đang khuyết dần, phần sáng ở bên trái.";
      return { side: { h: 146, svg }, top: row([`Thấy **${phase(e)}**$\\,$`, "fA"]), note: T(`Mặt Trời luôn chiếu sáng một nửa Mặt Trăng. Mặt Trăng quay quanh Trái Đất nên phần sáng ta nhìn thấy lúc nhiều lúc ít. ${why} Đi hết một vòng các hình dạng mất khoảng 29,5 ngày, gần một tháng âm lịch. Kích thước và khoảng cách trên hình không theo tỉ lệ thật.`) };
    },
  });

  /* ---------- Ngày và đêm ---------- */
  const EPS = 23.44, SEA = { x: ["21/3", 0, 1], h: ["22/6", 1, 0], t: ["23/9", 0, -1], d: ["22/12", -1, 0] }; // hướng nghiêng của trục so với Mặt Trời (ở phía −x)
  const CITY = [["Hà Nội", 21, 105.8], ["London", 51.5, -0.1], ["New York", 40.7, -74], ["Sydney", -33.9, 151.2]];
  function globeOf(s) {
    const [, a, b] = SEA[s.d], q = Math.sin(rad(EPS)), ax = [-a * q, b * q, Math.cos(rad(EPS))], sun = [-1, 0, 0], e1 = unit(sub(sun, mul(ax, dot(sun, ax)))), e2 = cross(ax, e1);
    const at = (la, lo) => { const H = rad((s.h - 12) * 15 + lo - 105), c = Math.cos(rad(la)); return add(add(mul(e1, c * Math.cos(H)), mul(e2, c * Math.sin(H))), mul(ax, Math.sin(rad(la)))); };
    return { ax, sun, at, x0: at(0, 0), y0: at(0, 90), up: (la, lo) => dot(at(la, lo), sun), dec: a * EPS };
  }
  const dayLen = (la, d) => { const c = -Math.tan(rad(la)) * Math.tan(rad(d)); return (deg(Math.acos(clamp(c, -1, 1))) * 24) / 180; };
  add3D({
    id: "ngaydem", tab: "Ngày và đêm", title: "Trái Đất tự quay sinh ra ngày và đêm", grade: 6, topic: "Trái Đất và bầu trời", les: { 6: [52] }, dark: true, ownLight: true,
    cam: { yaw: -PI / 2 - 0.25, pit: 0.16, r: 3 },
    state: () => ({ h: 8, d: "h", run: false }),
    ctrls: [
      { type: "run", id: "run", label: "Cho Trái Đất quay", on: "Dừng lại" },
      { type: "range", id: "h", label: "Giờ Hà Nội", words: true, min: 0, max: 24, step: 0.5, show: (v) => `${Math.floor(v)}h${v % 1 >= 0.5 ? "30" : ""}` },
      { type: "seg", id: "d", label: "Ngày trong năm", options: Object.entries(SEA).map(([k, v]) => [k, v[0]]) }],
    views: [["Từ cực Bắc", -PI / 2, 1.5], ["Từ Mặt Trời", PI, 0.05]],
    tasks: [
      { q: "Chỉnh giờ để Hà Nội quay lưng hẳn về phía Mặt Trời.", ok: (s) => s.h === 0 || s.h === 24, win: "Đó là lúc nửa đêm. Trái Đất quay từ tây sang đông nên sáng ra ta thấy Mặt Trời mọc ở phía đông." },
      { q: "Tìm lúc cả Hà Nội và New York cùng là ban ngày.", ok: (s, o) => o.up["Hà Nội"] && o.up["New York"], win: "Hai nơi gần như đối diện nhau trên Trái Đất, chỉ mùa hè mới có vài phút cùng thấy Mặt Trời: Hà Nội sắp lặn, New York vừa mọc." },
      { q: "Chọn ngày mà cực Bắc chìm trong bóng tối suốt 24 giờ.", ok: (s) => s.d === "d", win: "Ngày 22/12 cực Bắc ngả ra xa Mặt Trời. Cũng vì vậy ngày ở nước ta ngắn, đêm dài." }],
    build(K) { sunlight(K, [1, 0, 0], 0.13); K.stars(30); K.store.e = earth(K, 2); [-1, 0, 1].forEach((z) => K.arrow([-3.3, 0, z * 1.5], [-2.5, 0, z * 1.5], C.yellow, 0.7, { glow: "#8a6410" })); K.text([-3.3, 0, 1.9], "Mặt Trời ở phía này", { c: "sm", a: "start", keep: true }); },
    draw(K, s) {
      const g = globeOf(s), m = K.store.e, M = new K.X.Matrix4().makeBasis(new K.X.Vector3(...g.x0), new K.X.Vector3(...g.y0), new K.X.Vector3(...g.ax)); m.quaternion.setFromRotationMatrix(M);
      K.rod(mul(g.ax, -2.55), mul(g.ax, -1.99), 0.025, "#dfe6f7", { glow: "#59648a" }); K.rod(mul(g.ax, 1.99), mul(g.ax, 2.55), 0.025, "#dfe6f7", { glow: "#59648a" }); K.text(mul(g.ax, 2.6), "cực Bắc", { c: "sm", dy: -8 });
      const tm = K.circle(O, 2.01, { n3: g.sun, n: 90 }); K.path(tm, C.yellow, 1.8); K.path(K.circle(O, 2.012, { n3: g.ax, n: 90 }), "#9db4ea", 1.2);
      CITY.forEach(([n, la, lo], i) => { const P = mul(g.at(la, lo), 2.02), l = K.text(P, n, { c: i ? "sm" : "nm", dx: 9, a: "start", dy: -2 }); K.ball(P, i ? 0.045 : 0.07, i ? "#ffffff" : C.pri, { glow: i ? "#777777" : C.pri }); K.onView((E) => { l.hide = dot(sub(E, P), P) < 0.15; }); });
      const h = K.circle(mul(g.ax, 2.3), 0.42, { n3: g.ax, a0: 0.4, a1: 5.2, n: 30 }); K.path(h, C.pri, 2.2); K.arrow(h[27], h[30], C.pri, 0.9, { glow: "#803010" });
    },
    live: (s) => s.run, tick(K, s, dt) { s.h = (s.h + dt * 2.4) % 24; K._clear(); this.draw(K, s); },
    info(s) {
      const g = globeOf(s), up = {}; CITY.forEach(([n, la, lo]) => (up[n] = g.up(la, lo) > -0.0145)); const L = dayLen(21, g.dec), t = `${Math.floor(s.h)} giờ${s.h % 1 >= 0.5 ? " 30" : ""}`, day = CITY.filter(([n]) => up[n]).map((c) => c[0]), ng = CITY.filter(([n]) => !up[n]).map((c) => c[0]);
      return { up, top: row([`Hà Nội ${t}: **${up["Hà Nội"] ? "ban ngày" : "ban đêm"}**$\\,$`, "fA"]), note: T(`Mặt Trời chỉ chiếu sáng một nửa Trái Đất, vòng vàng là ranh giới sáng tối. Trái Đất tự quay quanh trục một vòng hết 24 giờ nên mỗi nơi lần lượt đi qua vùng sáng rồi vùng tối. Lúc này ${day.length ? `${day.join(", ")} là ban ngày` : "không nơi nào được đánh dấu là ban ngày"}${ng.length ? `, ${ng.join(", ")} là ban đêm` : ""}. Ngày ${SEA[s.d][0]} ở Hà Nội ban ngày dài khoảng ${plain(L, 1)} giờ.`) };
    },
  });

  /* ---------- Hệ Mặt Trời ---------- */
  // tên, đường kính so với Trái Đất, khoảng cách (đơn vị thiên văn), chu kì (năm), chữ chu kì, bán kính quỹ đạo và cỡ trên hình, màu
  const PL = [["Thuỷ tinh", 0.38, 0.39, 0.241, "88 ngày", 1.55, 0.17, ["#a79f97", "#8d857e"]], ["Kim tinh", 0.95, 0.72, 0.615, "225 ngày", 2.15, 0.25, ["#e8cf9a", "#d8b777"]], ["Trái Đất", 1, 1, 1, "365 ngày", 2.85, 0.27, null], ["Hoả tinh", 0.53, 1.52, 1.881, "687 ngày", 3.5, 0.21, ["#c96a42", "#a9502e"]],
    ["Mộc tinh", 11.2, 5.2, 11.86, "11,9 năm", 4.7, 0.68, ["#e3cbaa", "#b98a63", "#f0e2cb", "#c79b74"]], ["Thổ tinh", 9.45, 9.58, 29.46, "29,5 năm", 6.15, 0.56, ["#ead8aa", "#d6bd84", "#f3e7c6"]], ["Thiên Vương tinh", 4.01, 19.2, 84, "84 năm", 7.45, 0.42, ["#a9dfe6", "#94d2dc"]], ["Hải Vương tinh", 3.88, 30.1, 164.8, "165 năm", 8.5, 0.41, ["#4a74d8", "#3a5fc0"]]];
  const bands = (cs) => (g, w, h) => { for (let y = 0; y < h; y++) { const t = (y / h) * cs.length * 2.4 + Math.sin(y * 0.21) * 0.3, i = Math.floor(t) % cs.length; g.fillStyle = cs[i]; g.globalAlpha = 1; g.fillRect(0, y, w, 1); g.globalAlpha = t % 1; g.fillStyle = cs[(i + 1) % cs.length]; g.fillRect(0, y, w, 1); } g.globalAlpha = 0.16; for (let i = 0; i < 240; i++) { g.fillStyle = rnd(i, 4) > 0.5 ? "#fff" : "#3a2a20"; g.beginPath(); g.ellipse(rnd(i) * w, rnd(i, 2) * h, 3 + rnd(i, 3) * 16, 1 + rnd(i, 5) * 2.4, 0, 0, 7); g.fill(); } g.globalAlpha = 1; };
  const plAt = (i, yr) => { const p = PL[i], a = 0.9 + i * 2.1 + (2 * PI * yr) / p[3]; return [p[5] * Math.cos(a), p[5] * Math.sin(a), 0]; };
  const SK = 0.2, SX = (() => { let x = 0; return PL.map((p) => { const r = p[1] * SK; x += r + 0.32; const c = x; x += r + (p[1] < 2 ? 0.42 : 0); return c; }); })(), SW = SX[7] + PL[7][1] * SK;
  add3D({
    id: "hemattroi", tab: "Hệ Mặt Trời", title: "Hệ Mặt Trời: tám hành tinh và quỹ đạo", grade: 6, topic: "Trái Đất và bầu trời", les: { 6: [54] }, dark: true, ownLight: true,
    cam: { yaw: -1.2, pit: 0.6, r: 8.6 }, hint: "Kéo để xoay, chụm hai ngón để phóng to, bấm vào hành tinh để xem thông tin.",
    state: () => ({ w: "q", yr: 0, p: 2, run: true }),
    ctrls: [{ type: "seg", id: "w", label: "Cách xem", options: [["q", "Quỹ đạo"], ["k", "So kích thước"]] }, { type: "run", id: "run", label: "Chạy tiếp", on: "Dừng lại", when: (s) => s.w === "q" }],
    fit: (s) => (s.w === "q" ? { at: O, r: 8.6 } : { at: [SW / 2 - 1.1, 0, 0], r: SW * 0.57 }),
    lean: (s) => (s.w === "q" ? [0, 0] : [-0.37, -0.55]),
    tasks: [
      { q: "Bấm vào hành tinh lớn nhất.", ok: (s, o, t) => s.p === 4, win: "Mộc tinh, đường kính gấp khoảng 11 lần Trái Đất. Bấm So kích thước để thấy đúng tỉ lệ." },
      { q: "Bấm vào hành tinh đi hết một vòng quanh Mặt Trời trong gần hai năm.", ok: (s) => s.p === 3, win: "Hoả tinh, 687 ngày. Càng xa Mặt Trời thì đi một vòng càng lâu." },
      { q: "Bấm vào hành tinh xa Mặt Trời nhất.", ok: (s) => s.p === 7, win: "Hải Vương tinh, xa gấp 30 lần khoảng cách từ Trái Đất tới Mặt Trời." }],
    pick(s, key) { if (key === null) return false; s.p = key; },
    build(K) {
      const X = K.X; K.stars(90); K.scene.add(new X.AmbientLight("#aebfe8", 1.3)); K.store.pt = new X.PointLight("#fff2d8", 3.4, 0, 0); K.store.dir = new X.DirectionalLight("#fff2d8", 2.4); K.scene.add(K.store.pt, K.store.dir);
      K.store.sun = K.mesh(new X.SphereGeometry(0.85, 48, 32), K.flat("#ffd25e", 1, "f"), O); K.store.halo = [1.05, 1.3].map((r, i) => K.mesh(new X.SphereGeometry(r, 40, 24), K.flat("#ffb53a", 0.2 - i * 0.1, "f"), O));
      K.store.orb = PL.map((p) => K.path(K.circle(O, p[5], { n: 128 }), "#3f4f7c", 1.2)); K.store.pl = PL.map((p, i) => { const m = K.globe(1, K.skinMat(p[7] ? K.tex("pl" + i, 256, 128, bands(p[7])) : K.tex("earth", 1024, 512, paintEarth, LAND), { key: "pl" + i }), 40); if (i === 5) { const q = new X.Mesh(new X.RingGeometry(1.35, 2.2, 80), new X.MeshBasicMaterial({ color: "#c9b27c", side: X.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false })); m.add(q); } m.rotation.set(0.35, 0, 0); const h = K.key(K.mesh(new X.SphereGeometry(1, 12, 8), K.flat("#fff", 0.01)), i); h.visible = false; K.store["h" + i] = h; return m; });
    },
    draw(K, s) {
      const o = s.w === "q"; K.store.pt.intensity = o ? 3.4 : 0; K.store.dir.intensity = o ? 0 : 2.4; K.store.dir.position.set(-10, -14, 6); K.store.orb.forEach((l) => (l.visible = o)); const S = o ? 1 : (109 * SK) / 0.85; [K.store.sun, ...K.store.halo].forEach((m, i) => { m.scale.setScalar(S); m.position.set(o ? 0 : -109 * SK - 0.35, 0, 0); if (i) m.visible = o; });
      PL.forEach((p, i) => { const m = K.store.pl[i], P = o ? plAt(i, s.yr) : [SX[i], 0, 0], r = o ? p[6] : p[1] * SK; m.position.set(...P); m.scale.setScalar(r); m.rotation.z = s.yr * 6; const h = K.store["h" + i]; h.position.set(...P); h.scale.setScalar(Math.max(r * 1.15, o ? 0.42 : 0.3)); h.updateMatrixWorld(); const on = i === s.p; if (o) { if (on) K.text(P, p[0], { c: "hl", fill: "#ffb48f", dy: 18 + r * 24 }); } else { const up = i === 1 || i === 3 || i === 6 ? 1 : -1, z = up * (i < 4 ? [0.95, 2, 2, 0.95][i] : r + 0.42); if (i < 4) K.segs([[[P[0], 0, up * (r + 0.05)], [P[0], 0, z - up * 0.22]]], "#7f90bd", 1.2); K.text([P[0], 0, z], p[0], { c: "hl", dy: up > 0 ? -3 : 3, dx: i === 5 ? -12 : 0, ...(on ? { fill: "#ffb48f" } : {}) }); }
        if (on) K.path(K.circle(P, r + (o ? 0.14 : 0.12), { n3: [0.3, -0.8, 0.5] }), C.pri, 2.4); });
      K.text(o ? O : [-0.7, 0, -2.6], "Mặt Trời", { c: "sm", dy: o ? 42 : 0, a: o ? "middle" : "end", ...(o ? {} : { fill: "#5a3a00", h: "#ffd25e" }) });
    },
    live: (s) => s.run && s.w === "q", tick(K, s, dt) { s.yr += dt * 0.12; K._clear(); this.draw(K, s); },
    info(s) { const p = PL[s.p]; return { top: row([`**${p[0]}**$\\,$`, "fA"], [`một vòng ${p[4]}$\\,$`]), note: T(`${p[0]} có đường kính ${s.p === 2 ? "khoảng 12 756 km" : `bằng khoảng $${dec(p[1])}$ lần Trái Đất`}, cách Mặt Trời ${s.p === 2 ? "khoảng 150 triệu km (gọi là 1 đơn vị thiên văn, AU)" : `khoảng $${dec(p[2])}$ AU`}, đi hết một vòng quanh Mặt Trời trong ${p[4]}. ${s.w === "q" ? "Tốc độ quay trên hình đúng tỉ lệ thật; kích thước và khoảng cách đã vẽ co lại cho vừa khung." : "Kích thước ở đây đúng tỉ lệ. Mặt Trời to gấp 109 lần Trái Đất nên chỉ thấy được một góc."}`) }; },
  });

  /* ---------- Tế bào ---------- */
  const TB = {
    mang: ["Màng tế bào", "bao bọc tế bào, kiểm soát các chất đi vào và đi ra"], chat: ["Tế bào chất", "nơi diễn ra phần lớn hoạt động sống của tế bào"], nhan: ["Nhân tế bào", "chứa vật chất di truyền, điều khiển mọi hoạt động sống của tế bào"],
    vung: ["Vùng nhân", "chứa vật chất di truyền nhưng chưa có màng bao bọc, nên gọi là vùng nhân chứ không phải nhân"], thanh: ["Thành tế bào", "lớp vỏ cứng bên ngoài màng, giữ hình dạng và nâng đỡ tế bào"], lap: ["Lục lạp", "chứa chất diệp lục, là nơi quang hợp để tạo chất hữu cơ"], kbao: ["Không bào trung tâm", "túi lớn chứa nước và các chất hoà tan, giữ cho tế bào căng"], roi: ["Roi", "giúp một số vi khuẩn di chuyển"],
  };
  const KIND = { dv: ["Động vật", ["mang", "chat", "nhan"], "Tế bào động vật: nhân thực, không có thành tế bào và lục lạp."], tv: ["Thực vật", ["thanh", "mang", "chat", "nhan", "lap", "kbao"], "Tế bào thực vật: nhân thực, có thêm thành tế bào, lục lạp và không bào trung tâm lớn."], vk: ["Vi khuẩn", ["mang", "chat", "vung", "roi"], "Tế bào vi khuẩn: nhân sơ, nhỏ hơn tế bào nhân thực khoảng 10 lần (hình đã phóng to cho dễ nhìn)."] };
  add3D({
    id: "tebao3d", tab: "Tế bào", title: "Bên trong một tế bào có gì?", grade: 6, topic: "Tế bào", les: { 6: [18, 19] },
    cam: { yaw: -PI / 2 + 0.1, pit: 0.42, r: 2.75, at: [0, 0, 0] }, hint: "Kéo để xoay, bấm vào từng phần của tế bào để xem tên.",
    state: () => ({ k: "dv", p: "", n: "0" }),
    ctrls: [{ type: "seg", id: "k", label: "Loại tế bào", options: Object.entries(KIND).map(([k, v]) => [k, v[0]]) }, { type: "seg", id: "n", label: "Tên bộ phận", options: [["0", "Giấu tên"], ["1", "Hiện tên"]] }],
    pick(s, key) { if (!key) return false; s.p = key; },
    tasks: [
      { q: "Bấm vào bộ phận điều khiển mọi hoạt động sống của tế bào động vật.", ok: (s) => s.k === "dv" && s.p === "nhan", win: "Nhân tế bào, nơi chứa vật chất di truyền." },
      { q: "Chọn tế bào thực vật rồi bấm vào nơi diễn ra quang hợp.", ok: (s) => s.k === "tv" && s.p === "lap", win: "Lục lạp. Tế bào động vật không có lục lạp nên động vật phải lấy thức ăn từ bên ngoài." },
      { q: "Tìm loại tế bào chưa có màng nhân, bấm vào chỗ chứa vật chất di truyền của nó.", ok: (s) => s.k === "vk" && s.p === "vung", win: "Vi khuẩn là tế bào nhân sơ: vật chất di truyền nằm ở vùng nhân, không có màng bao quanh." }],
    draw(K, s) {
      const X = K.X, on = (k) => s.p === k, col = (k, c) => K.paint(c, { glow: on(k) ? "#5a2a10" : "", side: "d", rough: 0.6 }), key = (k, m) => (m && K.key(m, k), m), lab = (k, P, o) => { if (s.n === "1" || on(k)) K.text(P, TB[k][0], { c: "hl", ...(on(k) ? { fill: "var(--pri-ink)" } : {}), ...o }); };
      K.floor(s.k === "tv" ? -1.32 : -2.02 + (s.k === "vk" ? 0.75 : 0), 5);
      const blob = (P, q, c, k, n = 30) => { const m = key(k, K.mesh(new X.SphereGeometry(1, n, n * 0.7), col(k, c), P)); m.scale.set(...q); return m; };
      if (s.k === "dv") {
        // Quả cầu khoét một góc: vỏ là màng, hai mặt cắt là tế bào chất
        const a0 = -0.55 + 0.02, a1 = a0 + 1.42 * PI, wob = (t, z) => 1 + 0.03 * Math.sin(3 * t + z * 2) + 0.02 * Math.cos(5 * t), half = (r, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const u = -PI / 2 + (PI * i) / n; return [r * Math.cos(u), r * Math.sin(u)]; }), map = (P) => { const t = Math.atan2(P[1], P[0]), w = wob(t, P[2]); return [P[0] * w, P[1] * w, P[2] * w * 0.9]; };
        const outer = key("mang", K.lathe(O, half(2), col("mang", "#f0a987"), 72, a0, a1, map)); outer.castShadow = true; key("mang", K.lathe(O, half(1.93), col("mang", "#f7c9b2"), 72, a0, a1, map));
        [a0, a1].forEach((t) => { const at = ([r, z]) => map([r * Math.cos(t), r * Math.sin(t), z]), P = half(1.94).map(at), Q = half(2.01).map(at); key("chat", K.mesh(fan([P]), col("chat", "#ffe3d3"))).receiveShadow = false; K.path(Q, on("mang") ? C.pri : "#d9764f", 5); });
        key("nhan", K.ball([0, 0, 0.05], 0.82, col("nhan", "#8b6bd0"))); K.ball([0.3, -0.62, 0.32], 0.24, "#5b3fa6"); for (let i = 0; i < 46; i++) { const f = i % 2 ? a0 : a1, r = 1 + 0.8 * rnd(i), z = (rnd(i, 2) - 0.5) * 2.2; if (Math.hypot(r, z) < 1.8 && Math.hypot(r, z) > 0.95) { const P = map([r * Math.cos(f), r * Math.sin(f), z]); K.ball(P, 0.05 + 0.05 * rnd(i, 3), "#f3a07c", { n: 12 }); } }
        lab("nhan", [0, -0.5, 0.75], { dy: -8 }); lab("mang", [-1.45, -1.2, 1], { dx: -6, dy: -8 }); lab("chat", map([1.42 * Math.cos(a1), 1.42 * Math.sin(a1), -0.7]), {});
      }
      if (s.k === "tv") {
        // Hộp mở nắp: thành tế bào ngoài cùng, màng sát bên trong
        const rr = (w, h, r) => { const p = new X.Shape(); p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.quadraticCurveTo(w, -h, w, -h + r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(-w + r, h); p.quadraticCurveTo(-w, h, -w, h - r); p.lineTo(-w, -h + r); p.quadraticCurveTo(-w, -h, -w + r, -h); return p; };
        const tube = (w, h, r, th, z0, z1, m, k) => { const p = rr(w, h, r); if (th) p.holes.push(rr(w - th, h - th, Math.max(0.05, r - th))); return key(k, K.mesh(new X.ExtrudeGeometry(p, { depth: z1 - z0, bevelEnabled: false, curveSegments: 10 }), m, [0, 0, z0])); };
        tube(2.25, 1.55, 0.35, 0.16, -1.3, 0.5, col("thanh", "#86bf7a"), "thanh"); tube(2.25, 1.55, 0.35, 0, -1.31, -1.18, col("thanh", "#86bf7a"), "thanh"); tube(2.08, 1.38, 0.22, 0.07, -1.18, 0.42, col("mang", "#f0a987"), "mang"); tube(2.02, 1.32, 0.2, 0, -1.18, -0.35, col("chat", "#eaf6d9"), "chat");
        const v = blob([0.42, 0.1, -0.1], [1.25, 0.86, 0.72], "#a9d3f5", "kbao", 36); v.material = K.paint("#a9d3f5", { rough: 0.25, glow: on("kbao") ? "#1c4f80" : "" }); blob([-1.38, 0.55, 0.0], [0.5, 0.5, 0.46], "#8b6bd0", "nhan"); K.ball([-1.22, 0.35, 0.36], 0.13, "#5b3fa6");
        [[-1.55, -0.45, 0.2], [-0.95, -0.98, 0.5], [-0.25, -1.08, 0.1], [0.55, -1.08, 0.4], [1.3, -0.98, 0.9], [1.78, -0.35, 1.7], [1.74, 0.45, 1.4], [1.25, 1.06, 0.7], [0.4, 1.12, 0.1], [-0.45, 1.1, 0.3], [-1.02, -0.3, 1.2]].forEach(([x, y, a]) => { const m = blob([x, y, -0.18], [0.27, 0.17, 0.15], "#3f9a4c", "lap", 20); m.rotation.z = a; });
        lab("thanh", [-1.6, -1.55, 0.2], {}); lab("mang", [1.6, 1.38, 0.42], { dy: -4 }); lab("chat", [-0.75, 0.2, -0.3]); lab("nhan", [-1.38, 0.55, 0.5], { dy: -6 }); lab("lap", [0.55, -1.08, -0.02], { dy: 4 }); lab("kbao", [0.45, 0.2, 0.62]);
      }
      if (s.k === "vk") {
        const Lz = 1.15, r = 0.95, prof = (q) => { const o = []; for (let i = 0; i <= 14; i++) { const u = -PI / 2 + (PI / 2) * (i / 14); o.push([q * Math.cos(u), -Lz + q * Math.sin(u)]); } for (let i = 0; i <= 14; i++) { const u = (PI / 2) * (i / 14); o.push([q * Math.cos(u), Lz + q * Math.sin(u)]); } return o; }, map = ([x, y, z]) => [z, -y, x], a0 = PI / 2 + 0.1, a1 = a0 + 1.42 * PI; // trục con nhộng nằm dọc Ox
        key("mang", K.lathe(O, prof(r), col("mang", "#e7a86f"), 56, a0, a1, map)); key("mang", K.lathe(O, prof(r - 0.08), col("mang", "#f6d3ae"), 56, a0, a1, map));
        [a0, a1].forEach((t) => { const at = ([q, z]) => map([q * Math.cos(t), q * Math.sin(t), z]); key("chat", K.mesh(fan([prof(r - 0.06).map(at)]), col("chat", "#fdeedd"))).receiveShadow = false; K.path(prof(r).map(at), on("mang") ? C.pri : "#c9803f", 5); });
        const t = Array.from({ length: 90 }, (_, i) => { const u = i / 90, a = u * 2 * PI; return [0.85 * Math.cos(a) + 0.13 * Math.cos(9 * a), -0.12 + 0.3 * Math.sin(a) + 0.12 * Math.sin(11 * a), 0.12 + 0.2 * Math.sin(3 * a) + 0.1 * Math.cos(7 * a)]; }); key("vung", K.tube(t, 0.055, col("vung", "#7a55c7"), { close: true, seg: 300 }));
        for (let i = 0; i < 40; i++) { const f = i % 2 ? a0 : a1, q = 0.35 + 0.45 * rnd(i), z = (rnd(i, 2) - 0.5) * 2.4; K.ball(map([q * Math.cos(f), q * Math.sin(f), z]), 0.035, "#d98f4e", { n: 10 }); }
        key("roi", K.tube(Array.from({ length: 30 }, (_, i) => [-2.05 - i * 0.055, 0.16 * Math.sin(i * 0.55), 0.12 * Math.cos(i * 0.55) - 0.12]), 0.04, col("roi", "#c9803f"), { seg: 120 }));
        lab("vung", [0.2, -0.3, 0.55], { dy: -4 }); lab("mang", [1.7, -0.6, 0.6], { dy: -10 }); lab("chat", [0.95, -0.3, -0.35]); lab("roi", [-3, 0, 0.1], { dy: -12, dx: 14 });
      }
      function fan(ps) { const a = []; ps.forEach((P) => { for (let i = 1; i < P.length - 1; i++) a.push(...P[0], ...P[i], ...P[i + 1]); }); const g = new X.BufferGeometry(); g.setAttribute("position", new X.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; }
    },
    lean: (s) => [0, s.k === "tv" ? 0.5 : s.k === "vk" ? 0.12 : 0],
    fit: (s) => (s.k === "dv" ? { at: O, r: 2.35 } : s.k === "tv" ? { at: [0, 0, -0.2], r: 2.75 } : { at: [-0.55, 0, -0.1], r: 2.85 }),
    info(s) { const k = KIND[s.k], p = k[1].includes(s.p) ? s.p : ""; return { top: row([p ? `**${TB[p][0]}**$\\,$` : `tế bào ${s.k === "vk" ? "nhân sơ" : "nhân thực"}$\\,$`, "fA"]), note: T((p ? `**${TB[p][0]}**: ${TB[p][1]}. ` : "Bấm vào từng phần trên hình để xem tên và chức năng. ") + k[2]) }; },
  });

  /* ---------- Đun nước đá: các hạt ở ba thể ---------- */
  const T1 = 0.12, T2 = 0.36, T3 = 0.7, tempAt = (t) => (t < T1 ? -20 + (20 * t) / T1 : t < T2 ? 0 : t < T3 ? (100 * (t - T2)) / (T3 - T2) : 100), NH = 64;
  const ICE = Array.from({ length: NH }, (_, i) => [((i % 4) - 1.5) * 0.52, ((Math.floor(i / 4) % 4) - 1.5) * 0.52, 0.28 + Math.floor(i / 16) * 0.52]);
  function hatAt(i, t, w) { // vị trí hạt thứ i ở thời điểm đun t, w: pha dao động
    const melt = clamp((t - T1) / (T2 - T1), 0, 1), boil = clamp((t - T3) / (1 - T3), 0, 1), k = Math.floor(i / 16), a = i * 2.39996 + 1, q = 1.3 * Math.sqrt(((i % 16) + 0.5) / 16), hot = 0.4 + 0.6 * clamp((t - T2) / (T3 - T2), 0, 1);
    const m = ease(clamp(melt * 5 - (3 - k), 0, 1)), v = ease(clamp(boil * 2.6 - (3 - k) * 0.55 - rnd(i) * 0.5, 0, 1)), jig = (A) => [A * Math.sin(w * 7 + i * 1.7), A * Math.cos(w * 6.1 + i * 2.3), A * Math.sin(w * 5.3 + i)];
    const liq = [q * Math.cos(a + w * 0.35 * hot), q * Math.sin(a + w * 0.35 * hot), 0.24 + k * 0.42 + 0.1 * Math.sin(w * 1.1 + i)], gas = [1.9 * Math.sin(w * (0.5 + rnd(i, 3) * 0.5) + i * 3.1), 1.9 * Math.cos(w * (0.4 + rnd(i, 4) * 0.6) + i * 1.3), 2.6 + 1.7 * rnd(i, 5) + 0.5 * Math.sin(w + i)];
    return { P: add(lerp(lerp(ICE[i], liq, m), gas, v), jig(m > 0.5 ? 0.05 : 0.035)), m, v };
  }
  add3D({
    id: "chuyenthe", title: "Đun nước đá tới khi sôi: các hạt chuyển động ra sao?",
    cam: { yaw: -1.1, pit: 0.16, r: 3.75, at: [0, 0, 2.1] },
    state: () => ({ t: 0 }),
    ctrls: [{ type: "play", id: "t", label: "Đun", back: "Làm lạnh", aria: "Thời gian đun", ms: 11000 }],
    tasks: [
      { q: "Đun rồi dừng lại lúc nước đá đang tan. Lúc đó nhiệt độ có tăng không?", ok: (s) => s.t > T1 && s.t < T2, win: "Đang tan thì nhiệt độ giữ nguyên ở 0 °C, dù vẫn đun." },
      { q: "Đun tiếp tới khi nước sôi.", ok: (s) => s.t > T3 + 0.03, win: "Nước sôi ở 100 °C, nhiệt độ lại đứng yên trong suốt lúc sôi." },
      { q: "Quay lại lúc các hạt xếp sát nhau, có trật tự.", back: true, ok: (s) => s.t < T1, win: "Ở thể rắn các hạt chỉ rung tại chỗ, nên nước đá giữ nguyên hình dạng." }],
    build(K) {
      const X = K.X, m = new X.InstancedMesh(new X.SphereGeometry(0.23, 20, 14), K.paint("#ffffff", { rough: 0.45 }), NH); m.castShadow = true; m.frustumCulled = false; K.add(m); K.store.m = m; K.store.w = 0; K.store.c = [new X.Color("#8fb4f3"), new X.Color("#2f6bdb"), new X.Color("#f4a07c")];
      K.floor(-0.95, 7); K.lathe([0, 0, 0], [[0, -0.02], [1.75, -0.02], [1.75, 2.35], [1.82, 2.4]], K.glass("#9fb6da", { op: 0.1, rim: 0.5 }), 72); K.path(K.circle([0, 0, 2.4], 1.8), C.ink2, 1.6); K.path(K.circle([0, 0, 0], 1.76), C.ink2, 1.4); K.lathe([0, 0, -0.95], [[0, 0.42], [0.62, 0.42], [0.7, 0.34], [0.7, 0.14], [1.05, 0.08], [1.05, 0], [0, 0]], K.paint("#5b667c", { rough: 0.5, metal: 0.3 }), 48); [0, 1, 2].forEach((i) => { const a = (i * 2 * PI) / 3 + 0.5; K.rod([1.62 * Math.cos(a), 1.62 * Math.sin(a), -0.95], [1.62 * Math.cos(a), 1.62 * Math.sin(a), -0.06], 0.05, "#5b667c"); }); K.path(K.circle([0, 0, -0.05], 1.62), "#5b667c", 3);
    },
    place(K, s) { const X = K.X, m = K.store.m, M = new X.Matrix4(), c = new X.Color(); for (let i = 0; i < NH; i++) { const h = hatAt(i, s.t, K.store.w); M.makeTranslation(...h.P); m.setMatrixAt(i, M); c.copy(K.store.c[0]).lerp(K.store.c[1], h.m).lerp(K.store.c[2], h.v); m.setColorAt(i, c); } m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; },
    draw(K, s) { this.place(K, s); if (s.t > 0 && s.t < 1) for (let i = 0; i < 9; i++) { const a = (i * 2 * PI) / 9, x = 0.5 * Math.cos(a), y = 0.5 * Math.sin(a); K.rod([x, y, -0.53], [x * 1.25, y * 1.25, -0.1], 0.13, C.pri, { r1: 0, glow: "#c4481c", n: 12 }); K.rod([x, y, -0.53], [x * 1.1, y * 1.1, -0.3], 0.075, "#4d8ff0", { r1: 0, glow: "#2f6bdb", n: 10 }); } },
    live: () => true, sync: false, tick(K, s, dt) { K.store.w += dt; this.place(K, s); },
    info(s) {
      const t = s.t, T0 = tempAt(t), X = (q) => 48 + q * 296, Y = (v) => 118 - v * 0.86, pts = [[0, -20], [T1, 0], [T2, 0], [T3, 100], [1, 100]], p = (a) => a.map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(""), gone = pts.filter(([a]) => a < t).concat([[t, T0]]);
      const svg = `<path class="ln2" d="M48 142H356M48 142V16"/>${[0, 100].map((v) => `<path class="ds" d="M48 ${Y(v)}H344"/>${tx(42, Y(v) + 5, v, "dg", "end")}`).join("")}${tx(356, 158, "thời gian", "sm", "end")}${tx(54, 18, "nhiệt độ (°C)", "sm", "start")}<path class="ci nf" d="${p(pts)}"/><path class="cv nf" d="${p(gone)}"/><circle class="ix" cx="${X(t).toFixed(1)}" cy="${Y(T0).toFixed(1)}" r="5.5"/>${tx(X((T1 + T2) / 2), Y(0) - 8, "đang tan")}${tx(X((T3 + 1) / 2), Y(100) + 18, "đang sôi")}`;
      const st = t < T1 ? ["thể rắn", "Các hạt xếp sát nhau, có trật tự, mỗi hạt chỉ rung tại chỗ. Vì vậy vật ở thể rắn giữ được hình dạng."] : t <= T2 ? ["thể rắn và thể lỏng", "Đang **nóng chảy** ở 0 °C. Vẫn đun mà nhiệt độ đứng yên: nhiệt dùng để phá trật tự của các hạt, chưa làm nước nóng lên."] : t < T3 ? ["thể lỏng", "Các hạt vẫn gần nhau nhưng trượt lên nhau được, nên nước chảy và có hình dạng của cốc. Càng nóng hạt chuyển động càng nhanh."] : ["thể lỏng và thể hơi", "Đang **sôi** ở 100 °C, nhiệt độ lại đứng yên. Các hạt tách hẳn khỏi nhau, bay tự do khắp nơi thành hơi nước."];
      return { side: { h: 168, svg }, top: row([`nhiệt độ $${dec(T0, 0)}$ °C`, "fA"], [`nước ở ${st[0]}$\\,$`]), note: T(st[1]) };
    },
  });

  /* ================= LỚP 7 ================= */
  const EL = "H Hydrogen 1 0|He Helium 4 2|Li Lithium 7 4|Be Beryllium 9 5|B Boron 11 6|C Carbon 12 6|N Nitrogen 14 7|O Oxygen 16 8|F Fluorine 19 10|Ne Neon 20 10|Na Sodium 23 12|Mg Magnesium 24 12|Al Aluminium 27 14|Si Silicon 28 14|P Phosphorus 31 16|S Sulfur 32 16|Cl Chlorine 35,5 18|Ar Argon 40 22|K Potassium 39 20|Ca Calcium 40 20".split("|").map((x) => x.split(" ")), ROM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  const shells = (Z) => { const o = []; for (const m of [2, 8, 8, 2]) { if (Z <= 0) break; o.push(Math.min(m, Z)); Z -= m; } return o; };
  add3D({
    id: "nguyentu", title: "Mô hình nguyên tử: hạt nhân và các lớp electron",
    cam: { yaw: -1.2, pit: 0.62, r: 3.1 },
    state: () => ({ Z: 8 }), fit: (s) => ({ at: O, r: 1.45 + shells(s.Z).length * 0.55 }),
    ctrls: [{ type: "range", id: "Z", label: "Số proton", words: true, aria: "Số proton", min: 1, max: 20, step: 1 }],
    tasks: [
      { q: "Tìm nguyên tố có 3 lớp electron và 7 electron ở lớp ngoài cùng.", ok: (s) => s.Z === 17, win: "Chlorine: $2 + 8 + 7 = 17$ electron, nằm ở chu kì 3, nhóm VIIA." },
      { q: "Tìm nguyên tố có số electron lớp ngoài cùng gấp đôi số electron lớp trong, và chỉ có 2 lớp.", ok: (s) => s.Z === 6, win: "Carbon: lớp trong 2, lớp ngoài 4." },
      { q: "Tìm một khí hiếm có 3 lớp electron.", ok: (s) => s.Z === 18, win: "Argon: lớp ngoài cùng đủ 8 electron nên rất khó phản ứng với chất khác." }],
    draw(K, s) {
      const p = s.Z, n = +EL[s.Z - 1][3], A = p + n, rn = 0.15, Rn = 0.15 * Math.cbrt(A) * 1.02; let up = 0;
      for (let i = 0; i < A; i++) { const z = A === 1 ? 0 : 1 - (2 * (i + 0.5)) / A, q = Math.sqrt(1 - z * z), a = i * 2.39996, f = A === 1 ? 0 : Math.cbrt(((i * 7) % A + 0.6) / A), isP = Math.round(((i + 1) * p) / A) > up; if (isP) up++; K.ball([Rn * f * q * Math.cos(a), Rn * f * q * Math.sin(a), Rn * f * z], rn, isP ? C.pri : "#93a0b8", { n: 18, rough: 0.5 }); }
      const sh = shells(s.Z); K.store.e = []; sh.forEach((m, i) => { const r = 1.15 + i * 0.55, n3 = [0.22 * Math.sin(i * 2.1), 0.22 * Math.cos(i * 1.7), 1], last = i === sh.length - 1, [u, w] = K.basis(n3); K.path(K.circle(O, r, { n3, n: 110 }), last ? C.blue : C.blueS, last ? 2.2 : 1.6); for (let k = 0; k < m; k++) K.store.e.push({ m: K.ball(O, 0.085, last ? C.blue : "#7fa6ee", { n: 16, rough: 0.35 }), r, u, w, a: (2 * PI * k) / m, v: 1.5 / (i + 1.6) }); });
      K.store.t = K.store.t || 0; this.spin(K); K.text([0, 0, Rn], `hạt nhân +${s.Z}`, { c: "hl", dy: -12 });
    },
    spin(K) { K.store.e.forEach((e) => { const a = e.a + K.store.t * e.v; e.m.position.set(...add(mul(e.u, e.r * Math.cos(a)), mul(e.w, e.r * Math.sin(a)))); }); },
    live: () => true, sync: false, tick(K, s, dt) { K.store.t = (K.store.t || 0) + dt; this.spin(K); },
    info(s) {
      const [sym, name, ma, n] = EL[s.Z - 1], sh = shells(s.Z), out = sh[sh.length - 1], grp = s.Z === 2 ? 8 : out, noble = s.Z === 2 || (out === 8);
      const svg = `<rect x="14" y="12" width="92" height="92" rx="7" fill="#fff" stroke="${C.ink}" stroke-width="1.8"/>${tx(23, 32, s.Z, "dg", "start")}<text x="60" y="70" text-anchor="middle" style="font:600 34px var(--sans);fill:${C.ink}">${sym}</text>${tx(60, 95, `${ma} amu`, "sm")}${tx(126, 32, name, "sm hl", "start")}` + sh.map((m, i) => `${tx(126, 56 + i * 17, `lớp ${i + 1}`, "sm", "start")}${Array.from({ length: m }, (_, k) => `<circle cx="${178 + k * 15}" cy="${51 + i * 17}" r="5" fill="${i === sh.length - 1 ? C.blue : "#7fa6ee"}"/>`).join("")}`).join("");
      return { side: { h: 118, svg }, top: row([`**${name}**: ${s.Z} proton, ${n} neutron, ${s.Z} electron$\\,$`, "fA"]), note: T(`Hạt nhân gồm proton mang điện dương (cam) và neutron không mang điện (xám), rất nhỏ so với cả nguyên tử: nếu hạt nhân bằng viên bi thì nguyên tử to bằng sân vận động. Electron mang điện âm, xếp thành từng lớp. Số lớp là số thứ tự chu kì, số electron lớp ngoài cùng là số thứ tự nhóm A: ${name} ở **chu kì ${sh.length}, nhóm ${ROM[grp]}A**.${s.Z === 2 ? " Helium là ngoại lệ, chỉ có 2 electron nhưng vẫn xếp vào nhóm khí hiếm." : noble ? " Lớp ngoài cùng đã đủ nên đây là khí hiếm." : ""}`) };
    },
  });

  /* ---------- Phân tử ---------- */
  const AT = { H: ["#f4f6fa", 0.27, 0.62], C: ["#4a5262", 0.4, 0.95], O: ["#e0483a", 0.38, 0.88], N: ["#3f63d8", 0.39, 0.9], Cl: ["#3aa657", 0.46, 1.05], Na: ["#9466d6", 0.36, 0.72] }, MASS = { H: 1, C: 12, O: 16, N: 14, Cl: 35.5, Na: 23 };
  const pol = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d)), 0];
  const sp3 = (P, u, r, f0 = 90, ref = [0, 0, 1]) => { u = unit(u); const e1 = unit(sub(ref, mul(u, dot(ref, u)))), e2 = cross(u, e1); return [0, 120, 240].map((k) => { const f = rad(f0 + k); return add(P, mul(add(mul(u, -1 / 3), mul(add(mul(e1, Math.cos(f)), mul(e2, Math.sin(f))), Math.sqrt(8) / 3)), r)); }); }; // u: hướng từ P tới nguyên tử bên cạnh
  // m: {a: [[kí hiệu, vị trí]], b: [[i, j, số cặp electron chung]]}
  const MOL = (() => {
    const H = (Ps) => Ps.map((P) => ["H", P]), o = {};
    o.H2 = { a: [["H", [-0.45, 0, 0]], ["H", [0.45, 0, 0]]], b: [[0, 1, 1]] }; o.O2 = { a: [["O", [-0.66, 0, 0]], ["O", [0.66, 0, 0]]], b: [[0, 1, 2]] }; o.N2 = { a: [["N", [-0.62, 0, 0]], ["N", [0.62, 0, 0]]], b: [[0, 1, 3]] };
    o.H2O = { a: [["O", [0, 0.3, 0]], ["H", add([0, 0.3, 0], pol(1.02, -37.75))], ["H", add([0, 0.3, 0], pol(1.02, 217.75))]], b: [[0, 1, 1], [0, 2, 1]] }; o.CO2 = { a: [["C", O], ["O", [-1.25, 0, 0]], ["O", [1.25, 0, 0]]], b: [[0, 1, 2], [0, 2, 2]] };
    const t4 = [-35, 85, 205].map((k) => [1.056 * Math.cos(rad(k)), 1.056 * Math.sin(rad(k)), -0.373]); o.CH4 = { a: [["C", O], ["H", [0, 0, 1.12]], ...H(t4)], b: [1, 2, 3, 4].map((i) => [0, i, 1]) }; o.NH3 = { a: [["N", [0, 0, 0.2]], ...H([-40, 80, 200].map((k) => [0.98 * Math.cos(rad(k)), 0.98 * Math.sin(rad(k)), -0.2]))], b: [1, 2, 3].map((i) => [0, i, 1]) };
    const na = []; for (let i = 0; i < 27; i++) { const x = i % 3, y = Math.floor(i / 3) % 3, z = Math.floor(i / 9); na.push([(x + y + z) % 2 ? "Na" : "Cl", [(x - 1) * 1.25, (y - 1) * 1.25, (z - 1) * 1.25]]); } const nb = []; na.forEach((p, i) => na.forEach((q, j) => { if (j > i && near(len(sub(p[1], q[1])), 1.25, 0.01)) nb.push([i, j, 0]); })); o.NaCl = { a: na, b: nb };
    // Chất hữu cơ
    const E1 = [-0.77, 0, 0], E2 = [0.77, 0, 0]; o.C2H6 = { a: [["C", E1], ["C", E2], ...H(sp3(E1, [1, 0, 0], 1.12)), ...H(sp3(E2, [-1, 0, 0], 1.12, 270))], b: [[0, 1, 1], ...[2, 3, 4].map((i) => [0, i, 1]), ...[5, 6, 7].map((i) => [1, i, 1])] };
    const L1 = [-0.67, 0, 0], L2 = [0.67, 0, 0]; o.C2H4 = { a: [["C", L1], ["C", L2], ...H([add(L1, pol(1.1, 121)), add(L1, pol(1.1, -121)), add(L2, pol(1.1, 59)), add(L2, pol(1.1, -59))])], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] };
    const p2 = [0, 0.35, 0], p1 = add(p2, pol(1.54, 180 + 34)), p3 = add(p2, pol(1.54, -34)), h2 = (P, a, b, r) => { const m = unit(mul(add(unit(sub(a, P)), unit(sub(b, P))), -1)); return [1, -1].map((g) => add(P, mul(add(mul(m, 0.577), [0, 0, 0.816 * g]), r))); }; // hai H của nhóm CH2
    o.C3H8 = { a: [["C", p1], ["C", p2], ["C", p3], ...H(sp3(p1, sub(p2, p1), 1.12, 60)), ...H(h2(p2, p1, p3, 1.12)), ...H(sp3(p3, sub(p2, p3), 1.12, 60))], b: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1], [2, 9, 1], [2, 10, 1]] };
    const q3 = add(p2, pol(1.43, -34)); o.C2H5OH = { a: [["C", p1], ["C", p2], ["O", q3], ...H(sp3(p1, sub(p2, p1), 1.12, 60)), ...H(h2(p2, p1, q3, 1.12)), ["H", add(q3, pol(0.98, 38))]], b: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1]], g: [2, 8] };
    const c2 = [0.2, 0, 0], c1 = [-1.32, 0, 0], oa = add(c2, pol(1.24, 58)), ob = add(c2, pol(1.36, -58)); o.CH3COOH = { a: [["C", c1], ["C", c2], ["O", oa], ["O", ob], ...H(sp3(c1, [1, 0, 0], 1.12)), ["H", add(ob, pol(0.98, 14))]], b: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [3, 7, 1]], g: [1, 2, 3, 7] };
    // Các phân tử trên dựng trong mặt phẳng nằm ngang: dựng đứng lên cho quay mặt về phía người xem, liên kết đôi thấy rõ hai que
    ["H2", "O2", "N2", "H2O", "CO2", "C2H6", "C2H4", "C3H8", "C2H5OH", "CH3COOH"].forEach((k) => o[k].a.forEach((q) => { const [x, y, z] = q[1]; q[1] = [x, -z, y]; }));
    return o;
  })();
  function molecule(K, m, full, hi) {
    const v = m.b.some((b) => b[2] === 0); // tinh thể ion
    if (!full) m.b.forEach(([i, j, n]) => { const [s1, A] = m.a[i], [s2, B] = m.a[j]; if (!n) return K.segs([[A, B]], C.gray, 1.6); const u = unit(sub(B, A)), w = unit(cross(u, Math.abs(u[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), r1 = AT[s1][1], r2 = AT[s2][1], M = lerp(A, B, (r1 + (len(sub(B, A)) - r1 - r2) / 2) / len(sub(B, A))); (n === 1 ? [0] : n === 2 ? [-1, 1] : [-1, 0, 1]).forEach((k) => { const d = mul(w, k * (n === 2 ? 0.11 : 0.15)), r = n === 1 ? 0.095 : 0.06; K.rod(add(A, d), add(M, d), r, AT[s1][0] === "#f4f6fa" ? "#dfe4ee" : AT[s1][0], { rough: 0.45 }); K.rod(add(M, d), add(B, d), r, AT[s2][0] === "#f4f6fa" ? "#dfe4ee" : AT[s2][0], { rough: 0.45 }); }); });
    m.a.forEach(([s, P], i) => { const r = full ? AT[s][2] * (v ? 0.62 : 0.78) : AT[s][1]; K.ball(P, r, AT[s][0], { n: 40, rough: 0.35 }); if (!v || (P[0] === 1.25 && P[1] === -1.25)) K.text(P, v ? (s === "Na" ? "Na⁺" : "Cl⁻") : s, { c: "at", occ: v ? null : m.a.filter((q) => q[1] !== P).map(([t, Q]) => [Q, full ? AT[t][2] * 0.78 : AT[t][1]]) }); if (hi && m.g && m.g.includes(i)) K.mesh(new K.X.SphereGeometry(r + 0.13, 28, 18), K.glass(C.yellow, { op: 0.3, rim: 0.75 }), P); });
  }
  const molFit = (m) => Math.max(...m.a.map(([s, P]) => len(P) + AT[s][1])) * 1.12;
  const san = (m) => Math.min(-1.3, Math.min(...m.a.map(([, P]) => P[2])) - 0.75); // mặt sàn luôn ở dưới phân tử
  const mass = (m) => m.a.reduce((t, [s]) => t + MASS[s], 0);
  const PT = { H2: ["hydrogen", "đơn chất"], O2: ["oxygen", "đơn chất"], N2: ["nitrogen", "đơn chất"], H2O: ["nước", "hợp chất"], CO2: ["carbon dioxide", "hợp chất"], NH3: ["ammonia", "hợp chất"], CH4: ["methane", "hợp chất"], NaCl: ["sodium chloride, muối ăn", "hợp chất"] }, sb = (t) => t.replace(/(\d+)/g, "<sub>$1</sub>"), CAP = ["", "một", "hai", "ba"];
  add3D({
    id: "phantu7", tab: "Phân tử", title: "Phân tử trông như thế nào? Liên kết giữa các nguyên tử", grade: 7, topic: "Phân tử. Liên kết hoá học", les: { 7: [5, 6] },
    cam: { yaw: -PI / 2 + 0.35, pit: 0.32, r: 2.1 },
    state: () => ({ m: "H2O", d: "0" }), fit: (s) => ({ at: O, r: Math.max(1.55, molFit(MOL[s.m])) }),
    ctrls: [{ type: "seg", id: "m", label: "Chọn chất", options: Object.keys(PT).map((k) => [k, sb(k)]) }, { type: "seg", id: "d", label: "Kiểu mô hình", options: [["0", "Que và cầu"], ["1", "Mô hình đặc"]] }],
    tasks: [
      { q: "Chọn hợp chất có ba nguyên tử nằm trên một đường thẳng.", ok: (s) => s.m === "CO2", win: "Carbon dioxide thẳng hàng, còn nước thì gấp khúc khoảng $104{,}5^\\circ$. Cùng ba nguyên tử nhưng hình dạng khác nhau." },
      { q: "Chọn đơn chất mà hai nguyên tử góp chung ba cặp electron.", ok: (s) => s.m === "N2", win: "Nitrogen có liên kết ba, rất bền nên khí nitrogen khó phản ứng ở nhiệt độ thường." },
      { q: "Chọn chất được tạo nên từ các **ion**.", ok: (s) => s.m === "NaCl", win: "Trong muối ăn, ion $\\ce{Na+}$ và ion $\\ce{Cl-}$ hút nhau, xếp xen kẽ thành mạng tinh thể." }],
    draw(K, s) { molecule(K, MOL[s.m], s.d === "1"); if (s.m !== "NaCl") K.floor(san(MOL[s.m]), 5); },
    info(s) {
      const m = MOL[s.m], [n, k] = PT[s.m], ion = s.m === "NaCl", b = m.b[0][2];
      const lk = ion ? "Nguyên tử Na nhường 1 electron cho nguyên tử Cl, thành hai ion trái dấu hút nhau: **liên kết ion**. Muối ăn không có từng phân tử riêng lẻ, mỗi ion bị bao quanh bởi các ion trái dấu." : `Hai nguyên tử cạnh nhau góp chung ${CAP[b]} cặp electron (mỗi que là một cặp): **liên kết cộng hoá trị**.${s.m === "H2O" ? " O góp chung electron với cả hai H nên lớp ngoài cùng của O đủ 8." : s.m === "CO2" ? " Mỗi O có liên kết đôi với C." : ""}`;
      return { top: row([ce(s.m), "fA"], [`${n}, ${k}$\\,$`], [ion ? `$58{,}5$ amu` : `$${dec(mass(m), 1)}$ amu`]), note: T(`${lk} ${k === "đơn chất" ? "Đơn chất chỉ gồm một nguyên tố." : "Hợp chất gồm từ hai nguyên tố trở lên."}`) };
    },
  });

  /* ---------- Từ trường ---------- */
  // Mỗi cực coi như một điện tích từ: q > 0 là cực Bắc
  const NCH = { t: (s) => [[[0, 1.15, 0], 1], [[0, -1.15, 0], -1]], h: (s) => { const g = s.d / 2 + 1, a = s.f ? -1 : 1; return [[[0, -g - 0.95, 0], -1], [[0, -g + 0.95, 0], 1], [[0, g - 0.95, 0], -a], [[0, g + 0.95, 0], a]]; }, d: (s) => (s.I ? [[[0, 1.1, 0], Math.sign(s.I)], [[0, -1.1, 0], -Math.sign(s.I)]] : []) };
  const Bf = (Q, P) => { let b = [0, 0, 0]; for (const [q, m] of Q) { const d = sub(P, q), l = len(d) || 1e-6; b = add(b, mul(d, m / l ** 3)); } return b; };
  function lines(Q, k) { // vẽ đường sức từ các cực Bắc đi ra
    const out = []; for (const [P, q] of Q) { if (q < 0) continue; for (const [n, t] of k) for (let i = 0; i < n; i++) { const a = (2 * PI * i) / n + t, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; let x = add(P, mul(d, 0.24)); const pts = [x]; for (let j = 0; j < 420; j++) { const b = Bf(Q, x), l = len(b); if (l < 1e-5) break; const u = mul(b, 0.05 / l), y = add(x, mul(u, 0.5)), b2 = Bf(Q, y); x = add(x, mul(b2, 0.05 / (len(b2) || 1))); pts.push(x); if (len(x) > 6 || Q.some(([p, m]) => m < 0 && len(sub(x, p)) < 0.22)) break; } out.push(pts); } } return out;
  }
  const RK = (s) => (s.k === "h" ? 3 : 2.4);
  add3D({
    id: "namcham", tab: "Từ trường", title: "Đường sức từ quanh nam châm", grade: 7, topic: "Từ", les: { 7: [18, 19, 20] },
    cam: { yaw: -0.25, pit: 0.72, r: 3.5 },
    state: () => ({ k: "t", v: "l", g: 45, d: 1.2, f: false, I: 2 }),
    ctrls: [
      { type: "seg", id: "k", label: "Nguồn từ trường", options: [["t", "Một nam châm"], ["h", "Hai nam châm"], ["d", "Nam châm điện"]] },
      { type: "seg", id: "v", label: "Cách xem", options: [["l", "Đường sức"], ["m", "Rắc mạt sắt"]] },
      { type: "run", id: "f", label: "Lật nam châm bên phải", on: "Lật lại nam châm bên phải", when: (s) => s.k === "h" },
      { type: "range", id: "d", label: "Khoảng cách", words: true, min: 0.4, max: 2.4, step: 0.2, show: (v) => `${plain(v * 5)} cm`, when: (s) => s.k === "h" },
      { type: "range", id: "I", label: "Dòng điện", words: true, min: -3, max: 3, step: 1, show: (v) => `${plain(v)} A`, when: (s) => s.k === "d" }],
    handles: [{ k: "la", ring0: 24, label: (s) => `La bàn, ở góc ${Math.round(s.g)} độ quanh nam châm`, ring: (s) => ({ c: O, r: RK(s) }), get: (s) => s.g, step: 15, set(s, t) { const g = ((snap(t, 5) % 360) + 360) % 360; if (g === s.g) return false; s.g = g; return true; } }],
    fit: (s) => ({ at: O, r: s.k === "h" ? 4 : 3.3 }),
    views: [["Từ trên xuống", 0, 1.52], ["Góc nghiêng", -0.25, 0.72]],
    tasks: [
      { q: "Kéo la bàn quanh nam châm tới chỗ đầu đỏ của kim chỉ **ngược** hướng từ S sang N.", ok: (s, o) => s.k === "t" && o.u[1] < -0.999, win: "Ngang thân nam châm, đường sức vòng từ N về S nên kim nam châm quay ngược lại." },
      { q: "Chọn Hai nam châm rồi làm cho chúng **đẩy** nhau.", ok: (s) => s.k === "h" && s.f, win: "Hai cực cùng tên quay vào nhau thì đẩy nhau, đường sức bị uốn ra hai bên." },
      { q: "Chọn Nam châm điện, chỉnh dòng điện để từ trường mạnh nhất và cực Bắc đổi sang phía bên trái.", ok: (s) => s.k === "d" && s.I === -3, win: "Đổi chiều dòng điện thì hai cực đổi chỗ, tăng dòng điện thì lực từ mạnh lên." }],
    draw(K, s) {
      const X = K.X, Q = NCH[s.k](s), bar = (y, f) => { const m = (z, c) => K.mesh(new X.BoxGeometry(0.62, 1.2, 0.42), K.paint(c, { rough: 0.45 }), [0, z, 0]); m(y + 0.6 * f, C.red); m(y - 0.6 * f, C.blue); K.text([0.1, y + 0.62 * f, 0.22], "N", { c: "nm", fill: "#fff", h: "#8d1020", dy: 0 }); K.text([0.1, y - 0.62 * f, 0.22], "S", { c: "nm", fill: "#fff", h: "#1b3f8a", dy: 0 }); };
      K.floor(-0.75, 6.5, { shadow: true });
      if (s.k === "t") bar(0, 1); if (s.k === "h") { const g = s.d / 2 + 1; bar(-g - 0.1, 1); bar(g + 0.1, s.f ? -1 : 1); const p = s.f ? 1 : -1; [-1, 1].forEach((q) => K.arrow([0, q * (g + 0.1), 0.45], [0, q * (g + 0.1 + p * (1.3 - s.d * 0.32)), 0.45], C.ink, 1)); K.text([0, 0, 0.9], s.f ? "đẩy nhau" : "hút nhau", { c: "hl" }); }
      if (s.k === "d") { K.rod([0, -1.25, 0], [0, 1.25, 0], 0.24, "#8a93a5", { rough: 0.35, metal: 0.4 }); const n = 9, pts = Array.from({ length: n * 24 + 1 }, (_, i) => { const a = (i / 24) * 2 * PI; return [0.36 * Math.sin(a), -0.95 + (1.9 * i) / (n * 24), 0.36 * Math.cos(a)]; }); K.tube(pts, 0.055, "#c77b3a", { seg: n * 26, rough: 0.35, metal: 0.3 }); K.tube([[0, -0.95, 0.36], [0.35, -1.0, 0.1], [0.9, -0.7, -0.5]], 0.045, "#c77b3a"); K.tube([[0, 0.95, 0.36], [0.35, 1.0, 0.1], [0.9, 0.7, -0.5]], 0.045, "#c77b3a"); const b = K.mesh(new X.BoxGeometry(0.42, 1.2, 0.36), K.paint("#3c465c"), [1.05, 0, -0.55]); K.text([1.05, 0, -0.35], "pin", { c: "sm", fill: "#fff", h: C.ink }); if (s.I) { const y = 1.35 * Math.sign(s.I); K.text([0, y, 0], "N", { c: "nm", fill: C.red, dy: -4 }); K.text([0, -y, 0], "S", { c: "nm", fill: C.blue, dy: -4 }); [-0.42, 0.42].forEach((q) => K.arrow([0.42 * 0.7 * Math.sign(s.I), q, 0.42], [-0.42 * 0.7 * Math.sign(s.I), q, 0.42], C.yellow, 0.9)); } }
      if (Q.length && s.v === "l") { const k = s.k === "d" ? [[4 + 2 * Math.abs(s.I), 0.7], [4 + 2 * Math.abs(s.I), 1.35]].slice(0, Math.abs(s.I) > 1 ? 2 : 1) : [[1, 0], [6, 0.55], [8, 1.1], [8, 1.75]], L = lines(Q, k); L.forEach((p) => { K.path(p.filter((_, i) => i % 3 === 0 || i === p.length - 1), "#5a7fd0", 1.7); const i = Math.floor(p.length * 0.46); if (p.length > 20) K.arrow(p[i - 2], p[i + 1], "#2f6bdb", 0.75); }); }
      if (Q.length && s.v === "m") { const N = 1500, m = new X.InstancedMesh(new X.BoxGeometry(0.018, 0.15, 0.018), K.paint("#39435a"), N), M = new X.Matrix4(), q = new X.Quaternion(), y = new X.Vector3(0, 1, 0), one = new X.Vector3(1, 1, 1); let n = 0; const H = s.k === "h" ? 3.6 : 2.9; for (let i = 0; i < 4200 && n < N; i++) { const P = [(rnd(i) - 0.5) * 5.4, (rnd(i, 2) - 0.5) * 2 * H, -0.3], b = Bf(Q, P), l = len(b); if (rnd(i, 3) > l * (s.k === "d" ? 0.7 * Math.abs(s.I) : 1.6)) continue; b[2] = 0; const u = unit(b); q.setFromUnitVectors(y, new X.Vector3(...u)); M.compose(new X.Vector3(...P), q, one); m.setMatrixAt(n++, M); } m.count = n; K.add(m); const pl = K.mesh(new X.BoxGeometry(5.6, 2 * H + 0.2, 0.03), K.paint("#ffffff"), [0, 0, -0.33]); pl.castShadow = false; }
      // La bàn
      const P = [RK(s) * Math.cos(rad(s.g)), RK(s) * Math.sin(rad(s.g)), 0], b = Bf(Q, P), u = Q.length ? unit([b[0], b[1], 0]) : [0, 1, 0]; K.rod(add(P, [0, 0, -0.08]), add(P, [0, 0, 0]), 0.42, "#ffffff", { n: 40 }); K.path(K.circle(add(P, [0, 0, 0.01]), 0.42), C.ink, 2); K.rod(add(P, [0, 0, 0.07]), add(P, add(mul(u, 0.37), [0, 0, 0.07])), 0.085, C.red, { r1: 0, n: 8 }); K.rod(add(P, [0, 0, 0.07]), add(P, add(mul(u, -0.37), [0, 0, 0.07])), 0.085, "#aeb8ca", { r1: 0, n: 8 });
    },
    info(s) {
      const Q = NCH[s.k](s), P = [RK(s) * Math.cos(rad(s.g)), RK(s) * Math.sin(rad(s.g)), 0], b = Bf(Q, P), u = Q.length ? unit([b[0], b[1], 0]) : [0, 1, 0];
      const note = { t: "Ở ngoài nam châm, đường sức từ đi ra từ cực Bắc (N) và đi vào cực Nam (S). Chỗ đường sức dày thì từ trường mạnh, thường là ở hai đầu cực. Kim la bàn luôn nằm dọc theo đường sức, đầu đỏ chỉ theo chiều đường sức.", h: s.f ? "Hai cực cùng tên quay vào nhau: chúng **đẩy** nhau, đường sức không nối sang nhau được. Đưa lại gần thì lực càng mạnh." : "Hai cực khác tên quay vào nhau: chúng **hút** nhau, đường sức nối thẳng từ N sang S. Đưa lại gần thì lực càng mạnh.", d: s.I ? "Cuộn dây có dòng điện chạy qua, bên trong lồng lõi sắt, hoạt động như một nam châm. Dòng điện càng lớn, số vòng dây càng nhiều thì lực từ càng mạnh. Ngắt điện thì hết từ tính, nên dùng được trong cần cẩu điện, chuông điện." : "Dòng điện bằng 0: cuộn dây không còn là nam châm nữa." }[s.k];
      return { u, top: row([{ t: "thanh nam châm$\\,$", h: s.f ? "hai cực cùng tên, **đẩy** nhau$\\,$" : "hai cực khác tên, **hút** nhau$\\,$", d: s.I ? `dòng điện $${dec(Math.abs(s.I))}$ A, cực Bắc bên ${s.I > 0 ? "phải" : "trái"}` : "ngắt điện, không còn từ tính$\\,$" }[s.k], "fA"]), note: T(note) };
    },
  });

  /* ================= LỚP 8: lực đẩy Archimedes ================= */
  const LIQ = { dau: [800, "Dầu hoả", "#f0cf72"], nuoc: [1000, "Nước", "#6fa4ee"], bien: [1030, "Nước biển", "#4f8fdc"] };
  const noi = (s) => { const Dl = LIQ[s.q][0], fr = Math.min(1, s.D / Dl), sink = s.D > Dl + 1e-9, P = s.D / 100, F = sink ? Dl / 100 : P; return { Dl, fr, sink, P, F, z: sink ? 0.02 : 2 - fr }; }; // khối 1 dm³, đáy khối ở cao độ z, mặt chất lỏng ở 2
  add3D({
    id: "archimedes", title: "Vì sao vật nổi hay chìm?",
    cam: { yaw: -1.05, pit: 0.2, r: 2.75, at: [0, 0, 1.3] },
    state: () => ({ D: 1200, q: "nuoc" }),
    ctrls: [{ type: "seg", id: "q", label: "Chất lỏng", options: Object.entries(LIQ).map(([k, v]) => [k, v[1]]) }, { type: "range", id: "D", label: "D của vật", words: true, aria: "Khối lượng riêng của vật (kg/m³)", min: 200, max: 2000, step: 10 }],
    tasks: [
      { q: "Chỉnh khối lượng riêng để khối hộp nổi trên nước, chìm đúng một nửa.", ok: (s) => s.q === "nuoc" && s.D === 500, win: "$500 = \\tfrac{1}{2} \\cdot 1000$: nhẹ bằng nửa nước thì chìm một nửa." },
      { q: "Tìm khối lượng riêng để vật chìm trong nước nhưng nổi trong nước biển.", ok: (s) => s.D > 1000 && s.D < 1030, win: "Nước biển nặng hơn nên lực đẩy lớn hơn. Vì vậy bơi ở biển thấy nhẹ hơn ở hồ." },
      { q: "Làm cho vật lơ lửng trong dầu hoả.", ok: (s) => s.q === "dau" && s.D === 800, win: "Cùng khối lượng riêng $800$ kg/m³ thì trọng lượng đúng bằng lực đẩy khi vật ngập hết." }],
    draw(K, s) {
      const X = K.X, o = noi(s), c = LIQ[s.q][2], W = 1.45, sq = (z) => [[-W, -W, z], [W, -W, z], [W, W, z], [-W, W, z]];
      K.floor(-0.03, 6); const kh = s.D > 1500 ? "#9aa5b8" : s.D > 1000 ? "#b98a5e" : s.D > 600 ? "#cf9f63" : "#e8c68f", z = o.z; const m = K.mesh(new X.BoxGeometry(1, 1, 1), K.paint(kh, { rough: 0.8 }), [0, 0, z + 0.5]); K.segs([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].flatMap(([x, y], i, a) => { const [u, v] = a[(i + 1) % 4]; return [[[x, y, z], [u, v, z]], [[x, y, z + 1], [u, v, z + 1]], [[x, y, z], [x, y, z + 1]]]; }), C.ink, 1.8);
      const w = K.mesh(new X.BoxGeometry(2 * W - 0.02, 2 * W - 0.02, 2), new X.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.36, roughness: 0.2, depthWrite: false }), [0, 0, 1]); w.renderOrder = 6; K.path(sq(2), c, 2.4, { close: true }); [0, 2.75].forEach((z) => K.path(sq(z), C.ink2, 1.8, { close: true })); K.segs(sq(0).map((P, i) => [P, sq(2.75)[i]]), C.ink2, 1.8);
      const k = 0.075; const A1 = [-0.12, -0.52, z + 0.5], A2 = [0.12, -0.52, z + 0.5]; K.ball(A1, 0.05, C.ink); K.ball(A2, 0.05, C.ink); K.arrow(A1, add(A1, [0, 0, -o.P * k]), C.pri, 1.5); K.arrow(A2, add(A2, [0, 0, o.F * k]), C.blue, 1.5); K.text(add(A1, [0, 0, -o.P * k]), "P", { c: "nm", dx: -13, dy: 0 }); K.text(add(A2, [0, 0, o.F * k]), "F", { c: "nm", dx: 14, dy: 0, fill: C.blue });
    },
    info(s) {
      const o = noi(s), nm = LIQ[s.q][1].toLowerCase(), note = o.sink ? `Vật **chìm**: ngập hoàn toàn mà lực đẩy chỉ $F_A = 10 \\cdot ${o.Dl} \\cdot 0{,}001 = ${dec(o.F, 1)}$ N, nhỏ hơn trọng lượng $P = ${dec(o.P, 1)}$ N.` : s.D === o.Dl ? "Khối lượng riêng bằng nhau: $F_A = P$ khi vật vừa ngập hết, vật **lơ lửng** trong chất lỏng." : `Vật **nổi**: chỉ cần ngập ${Math.round(o.fr * 100)}% là lực đẩy đã bằng trọng lượng, $F_A = P = ${dec(o.P, 1)}$ N. Phần chìm bằng $\\tfrac{${s.D}}{${o.Dl}}$ thể tích vật.`;
      return { ...o, top: row([`$P = ${dec(o.P, 1)}$ N`, "fA"], [`$F_A = ${dec(o.F, 1)}$ N`, "fP"], [`chìm $${Math.round(o.fr * 100)}\\%$ thể tích`]), note: T(`Khối hộp $1$ dm³ thả vào ${nm} ($${o.Dl}$ kg/m³). ${note}`) };
    },
  });

  /* ================= LỚP 9 ================= */

  /* ---------- Lăng kính tách ánh sáng trắng ---------- */
  const SPEC = [["đỏ", "#e0262e", 1.5], ["cam", "#f2801f", 1.512], ["vàng", "#f2c81f", 1.524], ["lục", "#2fae4b", 1.538], ["lam", "#2f9fe0", 1.552], ["chàm", "#3b56c9", 1.566], ["tím", "#8a3fc0", 1.582]]; // chiết suất đã phóng đại độ chênh cho dễ nhìn
  const PR = (() => { const h = Math.sqrt(3); return [[-1, -h / 3], [1, -h / 3], [0, (2 * h) / 3]]; })(); // đáy tam giác đều cạnh 2
  const g2 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1]], dot: (a, b) => a[0] * b[0] + a[1] * b[1], u: (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l]; } };
  const bend = (d, n, r) => { let c = -g2.dot(d, n); if (c < 0) { n = [-n[0], -n[1]]; c = -c; } const k = 1 - r * r * (1 - c * c); return k < 0 ? null : [r * d[0] + (r * c - Math.sqrt(k)) * n[0], r * d[1] + (r * c - Math.sqrt(k)) * n[1]]; };
  function prism(i, nr) { // tia tới đập vào giữa mặt trái với góc tới i
    const L = [(PR[0][0] + PR[2][0]) / 2, (PR[0][1] + PR[2][1]) / 2], N = g2.u([-Math.cos(PI / 6), Math.sin(PI / 6)]), t = rad(i), inw = [-N[0], -N[1]], d = [inw[0] * Math.cos(t) - inw[1] * Math.sin(t), inw[0] * Math.sin(t) + inw[1] * Math.cos(t)], q = bend(d, N, 1 / nr);
    const A = PR[1], B = PR[2], e = g2.sub(B, A), w = g2.sub(L, A), det = q[0] * e[1] - q[1] * e[0], s = (w[1] * e[0] - w[0] * e[1]) / det, P = [L[0] + q[0] * s, L[1] + q[1] * s], out = bend(q, [Math.cos(PI / 6), Math.sin(PI / 6)], nr);
    return { d, L, P, out, ok: !!out && P[1] > A[1] - 1e-9 && P[1] < B[1], S: [L[0] - d[0] * 2.6, L[1] - d[1] * 2.6] };
  }
  const XS = 3.4;
  add3D({
    id: "langkinh9", tab: "Lăng kính", title: "Lăng kính tách ánh sáng trắng thành bảy màu", grade: 9, topic: "Ánh sáng", les: { 9: [7] },
    cam: { yaw: -1.25, pit: 0.62, r: 3.7, at: [0.6, -0.1, 0.2] },
    state: () => ({ i: 40, c: "7" }),
    ctrls: [{ type: "range", id: "i", label: "Góc tới", words: true, min: 36, max: 75, step: 1, show: (v) => `${v}°` }, { type: "seg", id: "c", label: "Ánh sáng chiếu vào", options: [["7", "Trắng"], ["0", "Đỏ"], ["3", "Lục"], ["6", "Tím"]] }],
    views: [["Từ trên xuống", -PI / 2, 1.52], ["Nhìn vào màn", PI + 0.5, 0.25]],
    tasks: [
      { q: "Trong bảy màu, tia nào bị lệch nhiều nhất? Chọn ánh sáng một màu để so sánh.", ok: (s) => s.c === "6", win: "Tia tím lệch nhiều nhất vì chiết suất của thuỷ tinh với ánh sáng tím lớn nhất. Tia đỏ lệch ít nhất." },
      { q: "Chọn ánh sáng trắng rồi chỉnh góc tới để dải màu trên màn trải rộng nhất.", ok: (s) => s.c === "7" && s.i <= 37, win: "Góc tới nhỏ thì tia ló ra sát mặt lăng kính, các màu tách nhau xa nhất." },
      { q: "Chiếu riêng ánh sáng đỏ. Qua lăng kính nó có tách thành nhiều màu nữa không?", ok: (s) => s.c === "0", win: "Không. Ánh sáng đỏ là ánh sáng đơn sắc: lăng kính làm nó lệch đi, không nhuộm thêm màu nào." }],
    draw(K, s) {
      const X = K.X, H = 0.62, P3 = ([x, y], z = 0) => [x, y, z]; K.floor(-0.75, 7);
      const F = [[...PR].reverse().map((p) => P3(p, -H)), PR.map((p) => P3(p, H)), ...PR.map((p, i) => { const q = PR[(i + 1) % 3]; return [P3(p, -H), P3(q, -H), P3(q, H), P3(p, H)]; })]; F.forEach((f) => K.face(f, "#7fb0ee", 0.2)); K.segs(F.flatMap((f) => f.map((p, i) => [p, f[(i + 1) % f.length]])), C.blue, 1.6);
      const sc = K.mesh(new X.BoxGeometry(0.06, 4.6, 2), K.paint("#ffffff", { rough: 1 }), [XS, -1.0, 0]); K.path([[XS - 0.04, -3.3, -1], [XS - 0.04, 1.3, -1], [XS - 0.04, 1.3, 1], [XS - 0.04, -3.3, 1]], C.ink2, 1.6, { close: true }); K.text([XS, 1.3, 1], "màn", { c: "sm", dy: -10 });
      const w = s.c === "7", L = w ? SPEC : [SPEC[+s.c]], b0 = prism(s.i, 1.5), beam = (A, B, c, r) => K.rod(A, B, r, c, { n: 10, glow: c });
      const inC = w ? "#ffffff" : L[0][1]; beam(P3(b0.S), P3(b0.L), w ? "#7f8ba3" : inC, 0.04); K.rod(P3([b0.S[0] - b0.d[0] * 0.9, b0.S[1] - b0.d[1] * 0.9]), P3(b0.S), 0.17, "#3c465c", { rough: 0.4 }); K.text(P3(b0.S), "đèn", { c: "sm", dy: -20 });
      L.forEach(([n, c, nr], k) => { const o = prism(s.i, nr); beam(P3(o.L), P3(o.P), c, 0.02); if (!o.out || o.out[0] <= 0) return; const t = (XS - 0.04 - o.P[0]) / o.out[0], Q = [XS - 0.04, o.P[1] + o.out[1] * t]; beam(P3(o.P), P3(Q), c, 0.024); if (Q[1] > -3.3 && Q[1] < 1.3) K.face([[Q[0] - 0.01, Q[1] - 0.09, -0.7], [Q[0] - 0.01, Q[1] + 0.09, -0.7], [Q[0] - 0.01, Q[1] + 0.09, 0.7], [Q[0] - 0.01, Q[1] - 0.09, 0.7]], c, 0.85, { ro: 4 }); if (k === 0 || k === L.length - 1) K.text(P3(Q, 0.7), n, { c: "sm", dy: -10, dx: k ? 0 : 0 }); });
      const N = [-Math.cos(PI / 6), Math.sin(PI / 6)]; K.segs([[P3([b0.L[0] + N[0] * 0.9, b0.L[1] + N[1] * 0.9]), P3([b0.L[0] - N[0] * 0.4, b0.L[1] - N[1] * 0.4])]], C.ink2, 1.3, { dash: 0.08 }); K.wedge(P3([b0.L[0] + N[0], b0.L[1] + N[1]]), P3(b0.L), P3(b0.S), 0.5); 
    },
    info(s) {
      const f = (nr) => { const o = prism(s.i, nr); return deg(Math.acos(clamp(g2.dot(o.d, o.out), -1, 1))); }, w = s.c === "7", a = f(1.5), b = f(1.582);
      return { top: row(w ? [`tia đỏ lệch $${eqv(a, 1).replace("= ", "").replace("\\approx ", "")}^\\circ$`] : [`tia ${SPEC[+s.c][0]} lệch $${dec(f(SPEC[+s.c][2]), 1)}^\\circ$`, "fA"], w && [`tia tím lệch $${dec(b, 1)}^\\circ$`, "fA"]), note: T(w ? "Ánh sáng trắng gồm nhiều ánh sáng màu. Khi đi qua lăng kính, mỗi màu bị khúc xạ một góc khác nhau nên tách ra thành dải màu từ đỏ đến tím, giống cầu vồng. Độ chênh giữa các màu trên hình đã được phóng đại cho dễ nhìn." : `Ánh sáng ${SPEC[+s.c][0]} là ánh sáng đơn sắc: qua lăng kính chỉ bị lệch về phía đáy chứ không tách thành màu khác.`) };
    },
  });

  /* ---------- Cảm ứng điện từ: khung dây quay trong từ trường ---------- */
  const cam9 = (s) => { const a = rad(s.a), n = Math.round(Math.abs(Math.cos(a)) * 9), i = Math.sin(a) * s.w; return { n: near(Math.cos(a), 0, 1e-6) ? 0 : n, i: Math.abs(i) < 1e-6 ? 0 : i }; };
  add3D({
    id: "mayphat9", tab: "Máy phát điện", title: "Quay khung dây trong từ trường sinh ra dòng điện xoay chiều", grade: 9, topic: "Điện từ", les: { 9: [14] },
    cam: { yaw: -1.15, pit: 0.34, r: 3.5, at: [0, 0, 0.1] },
    state: () => ({ a: 30, w: 1, run: false }),
    ctrls: [{ type: "run", id: "run", label: "Quay đều", on: "Dừng lại" }, { type: "range", id: "a", label: "Góc quay", words: true, min: 0, max: 360, step: 5, show: (v) => `${Math.round(v)}°` }, { type: "range", id: "w", label: "Tốc độ", words: true, min: 1, max: 3, step: 1, show: (v) => `gấp ${v}` }],
    tasks: [
      { q: "Quay khung đến vị trí không có đường sức nào xuyên qua.", ok: (s) => !s.run && (s.a === 90 || s.a === 270), win: "Mặt khung song song với đường sức. Lúc này số đường sức qua khung đổi nhanh nhất nên dòng điện **mạnh nhất**." },
      { q: "Quay khung đến vị trí dòng điện cảm ứng bằng 0.", ok: (s) => !s.run && (s.a === 0 || s.a === 180 || s.a === 360), win: "Mặt khung vuông góc với đường sức: số đường sức xuyên qua lớn nhất nhưng đang ngừng tăng và bắt đầu giảm, nên dòng điện bằng 0 rồi đổi chiều." },
      { q: "Bấm Quay đều với tốc độ gấp 3 rồi nhìn đồ thị.", ok: (s) => s.run && s.w === 3, win: "Quay nhanh gấp 3 thì dòng điện mạnh gấp 3 và đổi chiều nhanh gấp 3." }],
    views: [["Nhìn dọc trục", -PI / 2, 0.02], ["Từ trên xuống", -PI / 2, 1.5]],
    draw(K, s) {
      const X = K.X, o = cam9(s), a = rad(s.a), W = 0.95, D = 1.15, at = (x, y) => [x * Math.sin(a), y, x * Math.cos(a)], mg = (x, c, t) => { K.mesh(new X.BoxGeometry(0.8, 2.5, 2.1), K.paint(c, { rough: 0.5 }), [x, 0, 0]); K.text([x, -1.25, 0], t, { c: "nm", fill: "#fff", h: c === C.red ? "#8d1020" : "#1b3f8a" }); };
      K.floor(-1.55, 7); mg(-2.15, C.red, "N"); mg(2.15, C.blue, "S");
      [-0.75, 0, 0.75].forEach((y) => [-0.72, 0, 0.72].forEach((z) => { const thru = Math.abs(z) <= Math.abs(Math.cos(a)) * W + 1e-6 && Math.abs(Math.cos(a)) > 1e-6; K.segs([[[-1.75, y, z], [1.75, y, z]]], thru ? C.pri : C.blueS, thru ? 2.4 : 1.6); K.arrow([0.95, y, z], [1.3, y, z], thru ? C.pri : "#7fa0e0", 0.7); }));
      // Khung dây, trục quay dọc Oy, hai vành góp và chổi quét ở phía trước
      const P = [at(W, -D), at(W, D), at(-W, D), at(-W, -D)]; K.face(P, C.yellow, 0.22); [[P[0], P[1]], [P[1], P[2]], [P[2], P[3]]].forEach(([A, B]) => K.rod(A, B, 0.055, "#c77b3a", { metal: 0.35, rough: 0.35 })); P.forEach((Q) => K.ball(Q, 0.055, "#c77b3a", { metal: 0.35, rough: 0.35, n: 14 }));
      const r1 = [0, -1.75, 0], r2 = [0, -2.1, 0]; [[P[3], at(-0.12, -D), at(-0.12, -1.75)], [P[0], at(0.05, -D), at(0.05, -2.1)]].forEach((t) => { K.rod(t[0], t[1], 0.045, "#c77b3a"); K.rod(t[1], t[2], 0.045, "#c77b3a"); }); K.rod([0, D, 0], [0, 1.75, 0], 0.05, "#8a93a5");
      [r1, r2].forEach((c) => { const m = K.mesh(new X.TorusGeometry(0.19, 0.055, 14, 36), K.paint("#d8a24a", { metal: 0.5, rough: 0.3 }), c); m.rotation.x = PI / 2; K.mesh(new X.BoxGeometry(0.12, 0.12, 0.22), K.paint("#39435a"), [c[0], c[1], -0.34]); });
      // Hai đèn LED mắc ngược chiều nhau: mỗi đèn chỉ sáng khi dòng điện chạy đúng chiều
      const v = o.i / 3, led = (x, c, k) => { const on = clamp(k, 0, 1); K.ball([x, -2.1, -1.12], 0.17, on > 0.02 ? c : "#dfe4ee", { glow: on > 0.02 ? c : "", rough: 0.3 }); if (on > 0.02) K.mesh(new X.SphereGeometry(0.17 + 0.32 * on, 24, 16), K.flat(c, 0.12 + 0.2 * on, "f"), [x, -2.1, -1.12]); K.rod([x, -2.1, -1.3], [x, -2.1, -1.5], 0.1, "#39435a"); }; led(-0.45, C.red, v); led(0.45, C.green, -v);
      K.tube([[0, -1.75, -0.44], [-0.45, -1.8, -0.8], [-0.95, -1.95, -1.1], [-0.6, -2.1, -1.42]], 0.028, "#5b667c"); K.tube([[0, -2.1, -0.44], [0.45, -2.1, -0.75], [0.95, -2.1, -1.1], [0.6, -2.1, -1.42]], 0.028, "#5b667c"); K.segs([[[-0.6, -2.1, -1.42], [0.6, -2.1, -1.42]]], "#5b667c", 2.4);
      if (o.i) { const d = Math.sign(o.i); K.arrow(lerp(P[0], P[1], d > 0 ? 0.3 : 0.7), lerp(P[0], P[1], d > 0 ? 0.62 : 0.38), C.pri, 1.6); K.arrow(lerp(P[2], P[3], d > 0 ? 0.3 : 0.7), lerp(P[2], P[3], d > 0 ? 0.62 : 0.38), C.pri, 1.6); }
      const c = K.circle([0, 1.75, 0], 0.4, { n3: [0, 1, 0], a0: 0.3, a1: 4.6, n: 26 }); K.path(c, C.ink, 1.8); K.arrow(c[2], c[0], C.ink, 0.8);
    },
    live: (s) => s.run, tick(K, s, dt) { s.a = (s.a + dt * 40 * s.w) % 360; K._clear(); this.draw(K, s); },
    info(s) {
      const o = cam9(s), X = (d) => 34 + (d / 360) * 312, Y = (v) => 92 - v * 15.5; let I = "", F = ""; for (let i = 0; i <= 90; i++) { const d = i * 4, q = rad(d * s.w); I += `${i ? "L" : "M"}${X(d).toFixed(1)} ${Y(Math.sin(q) * s.w).toFixed(1)}`; F += `${i ? "L" : "M"}${X(d).toFixed(1)} ${Y(Math.cos(q) * 1.4).toFixed(1)}`; }
      const x = X((s.a / s.w) % 360), key = (x0, c, t) => `<path d="M${x0} 14h18" stroke="${c}" stroke-width="3" stroke-linecap="round"/>${tx(x0 + 25, 19, t, "sm", "start")}`, svg = `${key(34, C.pri, "dòng điện")}${key(150, C.blueS, "số đường sức qua khung")}<path class="ln2" d="M34 92H356M34 146V34"/><path class="ci nf" d="${F}"/><path class="tg nf" d="${I}"/><path class="ds" d="M${x.toFixed(1)} 40V144"/><circle class="ix" cx="${x.toFixed(1)}" cy="${Y(o.i).toFixed(1)}" r="5"/>${tx(356, 162, "thời gian", "sm", "end")}`;
      return { side: { h: 168, svg }, top: row([o.i === 0 ? "dòng điện bằng $0$" : `dòng điện ${Math.abs(o.i) > 2 ? "rất mạnh" : Math.abs(o.i) > 0.9 ? "mạnh" : Math.abs(o.i) > 0.45 ? "vừa" : "yếu"}$\\,$`, "fA"], [o.i === 0 ? "cả hai đèn tắt$\\,$" : `đèn ${o.i > 0 ? "đỏ" : "xanh"} sáng$\\,$`]), note: T("Khi khung quay, số đường sức từ xuyên qua khung (các đường màu cam) tăng rồi giảm, làm xuất hiện **dòng điện cảm ứng** trong khung kín. Cứ nửa vòng dòng điện lại đổi chiều một lần nên gọi là dòng điện xoay chiều. Hai đèn LED mắc ngược chiều nhau thay phiên nhau sáng.") };
    },
  });

  /* ---------- DNA ---------- */
  const NU = { A: ["#f26b3a", "T"], T: ["#f2b632", "A"], G: ["#2f6bdb", "C"], C: ["#1f9a5c", "G"] }, SEQ = "ATGCCGTAACGTTAGC", GOI = "ATGCAGTC";
  const NEWC = "#7a55c7";
  add3D({
    id: "adn9", tab: "DNA", title: "DNA: xoắn kép, bổ sung và tự nhân đôi", grade: 9, topic: "Di truyền học Mendel. Cơ sở phân tử của hiện tượng di truyền", les: { 9: [38, 39] },
    cam: { yaw: -1.2, pit: 0.14, r: 3.2 },
    state: () => ({ w: "x", u: 0, r: 0, q: "", sai: "" }),
    ctrls: [
      { type: "seg", id: "w", label: "Phần xem", options: [["x", "Cấu trúc"], ["g", "Ghép bổ sung"], ["n", "Nhân đôi"]] },
      { type: "play", id: "u", label: "Duỗi thẳng", back: "Xoắn lại", aria: "Duỗi chuỗi xoắn", ms: 2600, when: (s) => s.w === "x" },
      { type: "acts", items: ["A", "T", "G", "C"].map((b) => ({ id: b, label: `Ghép ${b}`, run(s) { if (s.q.length >= GOI.length) return false; const ok = NU[GOI[s.q.length]][1] === b; s.sai = ok ? "" : b; if (ok) s.q += b; } })), when: (s) => s.w === "g" },
      { type: "play", id: "r", label: "Nhân đôi", back: "Làm lại", aria: "Quá trình nhân đôi", ms: 6000, when: (s) => s.w === "n" }],
    fit: (s) => ({ at: O, r: s.w === "g" ? 2.5 : s.w === "n" ? 3.35 : 3.1 }),
    tasks: [
      { q: "Duỗi thẳng chuỗi xoắn kép. Nó giống vật gì quen thuộc?", ok: (s) => s.w === "x" && s.u === 1, win: "Giống cái thang: hai thành thang là hai mạch, mỗi bậc là một cặp nucleotide." },
      { q: "Ghép đủ mạch còn thiếu theo nguyên tắc bổ sung.", ok: (s) => s.w === "g" && s.q.length === GOI.length, win: "A ghép với T, G ghép với C. Biết một mạch là suy ra được mạch kia." },
      { q: "Cho DNA nhân đôi đến hết. Mỗi DNA con có mấy mạch cũ?", ok: (s) => s.w === "n" && s.r === 1, win: "Mỗi DNA con gồm một mạch cũ (xám) và một mạch mới (tím), nên hai DNA con giống hệt DNA mẹ." }],
    draw(K, s) {
      const rung = (A, B, x, y, r = 0.075) => { const M = mid(A, B), g = 0.02; const c = (P, Q, b) => { K.rod(P, lerp(P, Q, 1 - g), r, NU[b][0], { rough: 0.5, n: 12 }); }; if (x) c(A, M, x); if (y) c(B, M, y); }, back = (pts, c) => { if (pts.length > 1) K.tube(pts, 0.1, c, { seg: pts.length * 5, rough: 0.45 }); pts.forEach((P) => K.ball(P, 0.135, c, { n: 16, rough: 0.45 })); };
      if (s.w === "x") {
        const n = SEQ.length, tw = rad(34) * (1 - ease(s.u)), dz = 0.33, h = (n - 1) * dz, A = [], B = []; for (let i = 0; i < n; i++) { const a = -0.35 + i * tw, z = i * dz - h / 2; A.push([Math.cos(a), Math.sin(a), z]); B.push([-Math.cos(a), -Math.sin(a), z]); }
        A.forEach((P, i) => rung(P, B[i], SEQ[i], NU[SEQ[i]][1])); back(A, "#8a96ad"); back(B, "#c3cbda"); if (s.u > 0.98) A.forEach((P, i) => { K.text(lerp(P, B[i], 0.27), SEQ[i], { c: "at" }); K.text(lerp(P, B[i], 0.73), NU[SEQ[i]][1], { c: "at" }); });
      }
      if (s.w === "g") {
        const n = GOI.length, dz = 0.52, A = [], B = []; for (let i = 0; i < n; i++) { const z = (n - 1) * dz * 0.5 - i * dz; A.push([-1, 0, z]); B.push([1, 0, z]); } A.forEach((P, i) => { rung(P, B[i], GOI[i], s.q[i], 0.13); K.text(lerp(P, B[i], 0.26), GOI[i], { c: "at" }); if (s.q[i]) K.text(lerp(P, B[i], 0.74), s.q[i], { c: "at" }); }); back(A, "#8a96ad"); back(B.slice(0, s.q.length), NEWC);
        if (s.q.length < n) { const P = lerp(A[s.q.length], B[s.q.length], 0.75); K.path(K.circle(P, 0.26, { n3: [0, 1, 0] }), C.pri, 2.4, { top: true }); K.text(P, "?", { c: "nm" }); if (s.sai) { K.rod(add(P, [0.55, 0, 0]), add(P, [1.1, 0, 0]), 0.13, NU[s.sai][0]); K.text(add(P, [0.82, 0, 0]), s.sai, { c: "at" }); } }
      }
      if (s.w === "n") {
        const n = 13, dz = 0.4, h = (n - 1) * dz, f = s.r * (n + 4), A = [], B = [], A2 = [], B2 = [], seq = SEQ.slice(0, n); for (let i = 0; i < n; i++) { const z = h / 2 - i * dz, o = 1.05 * ease(clamp((f - i) / 4, 0, 1)), a = 0.5 * Math.sin(i * 0.55) * (1 - o * 0.7), done = f - i > 3; const c = Math.cos(a), t = Math.sin(a) * 0.8; A.push([-0.75 * c - o, -t, z]); B.push([0.75 * c + o, t, z]); if (done) { A2.push([0.62 - o + 0.05, t * 0.4, z]); B2.push([-0.62 + o - 0.05, -t * 0.4, z]); } }
        A.forEach((P, i) => { const x = seq[i], y = NU[x][1], op = f - i; if (op <= 0.01) rung(P, B[i], x, y); else { const L = A2[i], Q = B2[i], hP = add(P, [0.66, 0, 0]), hB = add(B[i], [-0.66, 0, 0]); K.rod(P, L ? mid(P, L) : hP, 0.075, NU[x][0], { n: 12 }); K.rod(B[i], Q ? mid(B[i], Q) : hB, 0.075, NU[y][0], { n: 12 }); if (L) K.rod(L, mid(P, L), 0.075, NU[y][0], { n: 12 }); if (Q) K.rod(Q, mid(B[i], Q), 0.075, NU[x][0], { n: 12 }); } });
        back(A, "#8a96ad"); back(B, "#8a96ad"); back(A2, NEWC); back(B2, NEWC); if (s.r === 1) { K.text([-1.1, 0, h / 2 + 0.25], "DNA con", { c: "hl", dy: -8 }); K.text([1.1, 0, h / 2 + 0.25], "DNA con", { c: "hl", dy: -8 }); }
      }
    },
    info(s) {
      const top = s.w === "g" ? row([`mạch mẫu $\\mathrm{${GOI}}$`], [`mạch mới $\\mathrm{${s.q || "?"}}$`, "fA"]) : row(["**A** ghép **T**$\\,$", "fA"], ["**G** ghép **C**$\\,$", "fP"]);
      const note = { x: "DNA gồm hai mạch xoắn quanh một trục. Mỗi mạch là một chuỗi nucleotide thuộc bốn loại A, T, G, C. Các nucleotide đối diện liên kết theo **nguyên tắc bổ sung**: A với T bằng 2 liên kết hydrogen, G với C bằng 3 liên kết hydrogen. Một vòng xoắn thật có 10 cặp nucleotide, cao 3,4 nm.", g: s.sai ? `${s.sai} không ghép được với ${GOI[s.q.length]}. Nhớ lại: A đi với T, G đi với C.` : s.q.length === GOI.length ? "Mạch mới đã đủ. Đếm thử: số A luôn bằng số T, số G luôn bằng số C trong cả hai mạch." : `Chỗ trống đang đối diện với ${GOI[s.q.length]}. Bấm nút để chọn nucleotide ghép vào.`, n: "Hai mạch tách nhau dần ra. Các nucleotide tự do đến ghép với từng mạch cũ theo nguyên tắc bổ sung, tạo thành mạch mới (tím). Cuối cùng từ một DNA mẹ được hai DNA con giống hệt nhau. Nhờ đó thông tin di truyền được truyền nguyên vẹn khi tế bào phân chia." }[s.w];
      return { top, note: T(note) };
    },
  });

  /* ---------- Phân tử chất hữu cơ ---------- */
  const HC = {
    CH4: ["Methane", "alkane", "Thành phần chính của khí thiên nhiên, khí biogas. Chỉ có liên kết đơn nên khó phản ứng, phản ứng đặc trưng là cháy.", "CH4"],
    C2H6: ["Ethane", "alkane", "Hai nguyên tử C nối nhau bằng liên kết đơn. Hai nhóm $\\ce{CH3}$ xoay quanh que nối được.", "CH3-CH3"],
    C3H8: ["Propane", "alkane", "Có trong bình gas nấu ăn cùng với butane. Mạch carbon thật ra gấp khúc chứ không thẳng như khi viết trên giấy.", "CH3-CH2-CH3"],
    C2H4: ["Ethylene", "alkene", "Có một liên kết đôi C=C, cả phân tử nằm trên một mặt phẳng. Một liên kết trong đó dễ đứt nên ethylene làm mất màu nước bromine và trùng hợp thành polyethylene (nhựa PE).", "CH2=CH2"],
    C2H5OH: ["Ethylic alcohol", "dẫn xuất của hydrocarbon", "Nhóm $\\ce{-OH}$ (vòng vàng) làm nên tính chất đặc trưng: tan vô hạn trong nước, phản ứng với sodium.", "CH3-CH2-OH"],
    CH3COOH: ["Acetic acid", "dẫn xuất của hydrocarbon", "Nhóm $\\ce{-COOH}$ (vòng vàng) làm cho phân tử có tính acid: làm quỳ tím chuyển đỏ. Giấm ăn là dung dịch acetic acid nồng độ 2% đến 5%.", "CH3-COOH"],
  };
  add3D({
    id: "huuco9", tab: "Chất hữu cơ", title: "Phân tử chất hữu cơ trong không gian", grade: 9, topic: "Giới thiệu về chất hữu cơ. Hydrocarbon và nguồn nhiên liệu", les: { 9: [22, 23, 24] },
    cam: { yaw: -PI / 2 + 0.35, pit: 0.28, r: 2.4 },
    state: () => ({ m: "CH4", d: "0" }), fit: (s) => ({ at: O, r: Math.max(1.75, molFit(MOL[s.m])) }),
    ctrls: [{ type: "seg", id: "m", label: "Chọn chất", options: Object.entries(HC).map(([k, v]) => [k, v[0]]) }, { type: "seg", id: "d", label: "Kiểu mô hình", options: [["0", "Que và cầu"], ["1", "Mô hình đặc"]] }],
    tasks: [
      { q: "Chọn hydrocarbon làm mất màu nước bromine.", ok: (s) => s.m === "C2H4", win: "Ethylene, nhờ liên kết đôi C=C: $\\ce{CH2=CH2 + Br2 -> CH2Br-CH2Br}$." },
      { q: "Chọn chất làm quỳ tím chuyển đỏ.", ok: (s) => s.m === "CH3COOH", win: "Acetic acid, nhờ nhóm $\\ce{-COOH}$." },
      { q: "Chọn chất có nhóm $\\ce{-OH}$ gắn vào carbon chỉ có liên kết đơn, dùng làm nước sát khuẩn.", ok: (s) => s.m === "C2H5OH", win: "Ethylic alcohol, công thức $\\ce{C2H5OH}$." }],
    draw(K, s) { molecule(K, MOL[s.m], s.d === "1", true); K.floor(san(MOL[s.m]), 5); },
    info(s) { const h = HC[s.m], m = MOL[s.m]; return { top: row([ce(s.m), "fA"], [`${h[0]}, ${h[1]}$\\,$`], [`$${mass(m)}$ amu`]), note: T(`Công thức cấu tạo thu gọn: $${ce(h[3])}$. ${h[2]} Trong mọi chất này, mỗi nguyên tử C luôn có đủ bốn liên kết.`) }; },
  });

  /* ---------- Nguyên phân và giảm phân ---------- */
  // Tế bào 2n = 4: hai cặp tương đồng (dài, ngắn), màu cam từ bố, màu xanh từ mẹ. Mỗi NST kép có hai chromatid
  const CR = [[0, 0], [0, 1], [1, 0], [1, 1]]; // [cặp, nguồn]
  // Mốc của từng kì: vị trí tâm động mỗi chromatid (x dọc theo trục thoi), độ gập cánh, các tế bào [tâm, bán kính], độ co ngắn
  const spread = (c, q = 1) => [[-0.7, 0.55, 0.3], [0.65, -0.5, 0.35], [-0.45, -0.65, -0.35], [0.6, 0.6, -0.4]][c].map((v) => v * q);
  const NP = [
    { t: "Kì trung gian", d: "Nhiễm sắc thể ở dạng sợi mảnh trong nhân và vừa nhân đôi xong: mỗi nhiễm sắc thể gồm hai chromatid dính nhau ở tâm động.", p: (c, h) => add(spread(c, 0.72), [0, h * 0.05, 0]), co: 0, nuc: 1, D: 0, f: 0 },
    { t: "Kì đầu", d: "Nhiễm sắc thể kép co ngắn, đóng xoắn dần. Màng nhân biến mất, thoi phân bào xuất hiện.", p: (c, h) => add(spread(c), [0, h * 0.08, 0]), co: 0.75, nuc: 0, D: 0, f: 0.6 },
    { t: "Kì giữa", d: "Nhiễm sắc thể co ngắn cực đại, xếp thành **một hàng** trên mặt phẳng xích đạo của thoi phân bào.", p: (c, h) => [h * 0.09, 0, 1.05 - c * 0.7], co: 1, nuc: 0, D: 0, f: 1 },
    { t: "Kì sau", d: "Hai chromatid tách nhau ở tâm động, thành hai nhiễm sắc thể đơn đi về hai cực của tế bào.", p: (c, h) => [h * 1.05, 0, (1.05 - c * 0.7) * 0.8], co: 1, nuc: 0, D: 0.35, f: 1, v: 0.75 },
    { t: "Kì cuối", d: "Màng nhân hiện lại, nhiễm sắc thể dãn xoắn. Tế bào chất chia đôi: được **hai** tế bào con, mỗi tế bào có 4 nhiễm sắc thể ($2n = 4$) giống hệt tế bào mẹ.", p: (c, h) => add([h * 1.5, 0, 0], spread(c, 0.55)), co: 0.35, nuc: 1, D: 1.5, f: 0, v: 0.15 }];
  const GP = [
    { t: "Kì đầu I", d: "Hai nhiễm sắc thể kép trong cùng một cặp tương đồng tiến lại gần, bắt đôi với nhau và có thể trao đổi chéo.", p: ([k, m], h) => [(m ? 0.2 : -0.2), h * 0.07 + (k ? -0.5 : 0.5), k ? -0.45 : 0.45], co: 0.8, D: 0, E: 0, f: 0.5 },
    { t: "Kì giữa I", d: "Các cặp tương đồng xếp thành **hai hàng** trên mặt phẳng xích đạo. Đây là chỗ khác hẳn nguyên phân.", p: ([k, m], h) => [(m ? 0.34 : -0.34) * (k ? -1 : 1), h * 0.08, k ? -0.6 : 0.6], co: 1, D: 0, E: 0, f: 1 },
    { t: "Kì sau I", d: "Mỗi nhiễm sắc thể kép trong cặp tương đồng đi về một cực. Hai chromatid vẫn dính nhau.", p: ([k, m], h) => [(m ? 1.1 : -1.1) * (k ? -1 : 1), h * 0.08, k ? -0.5 : 0.5], co: 1, D: 0.4, E: 0, f: 1 },
    { t: "Kì giữa II", d: "Sau giảm phân I có hai tế bào, mỗi tế bào chỉ còn 2 nhiễm sắc thể kép. Lần này chúng xếp một hàng.", p: ([k, m], h) => [(m ? 1.55 : -1.55) * (k ? -1 : 1) + (k ? -0.42 : 0.42), 0, h * 0.09], co: 1, D: 1.55, E: 0, f: 0 },
    { t: "Kì sau II", d: "Hai chromatid tách nhau, đi về hai cực, giống như ở nguyên phân.", p: ([k, m], h) => [(m ? 1.55 : -1.55) * (k ? -1 : 1) + (k ? -0.42 : 0.42), 0, h * 0.85], co: 1, D: 1.55, E: 0.4, f: 0, v2: 0.6 },
    { t: "Kì cuối II", d: "Được **bốn** tế bào con, mỗi tế bào chỉ có 2 nhiễm sắc thể ($n = 2$), bằng một nửa tế bào mẹ. Đây là cách tạo ra giao tử.", p: ([k, m], h) => [(m ? 1.55 : -1.55) * (k ? -1 : 1) + (k ? -0.35 : 0.35), 0, h * 1.35], co: 0.6, D: 1.55, E: 1.35, f: 0 }];
  const stageOf = (s) => { const L = s.k === "np" ? NP : GP, x = s.t * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x + 1e-9)); return { L, i, q: x - i, cur: Math.round(x) }; };
  add3D({
    id: "nguyenphan9", tab: "Nguyên phân", title: "Nguyên phân và giảm phân: nhiễm sắc thể chia nhau thế nào?", grade: 9, topic: "Di truyền nhiễm sắc thể", les: { 9: [42, 43] },
    cam: { yaw: -PI / 2 + 0.25, pit: 0.24, r: 2.6 },
    state: () => ({ k: "np", t: 0 }),
    ctrls: [{ type: "seg", id: "k", label: "Kiểu phân bào", options: [["np", "Nguyên phân"], ["gp", "Giảm phân"]] }, { type: "play", id: "t", label: "Chạy các kì", back: "Về đầu", aria: "Diễn biến phân bào", ms: 11000, step: 0.01 }],
    fit(s) { const { L, i, q } = stageOf(s), D = L[i].D + (L[i + 1].D - L[i].D) * q, E = (L[i].E || 0) + ((L[i + 1].E || 0) - (L[i].E || 0)) * q; return { at: O, r: 1.95 + D * 0.72 + E * 0.35 }; },
    tasks: [
      { q: "Dừng nguyên phân ở kì mà các nhiễm sắc thể xếp thành một hàng.", ok: (s) => s.k === "np" && Math.abs(s.t - 0.5) < 0.06, win: "Kì giữa. Nhiễm sắc thể co ngắn nhất nên đây là lúc quan sát rõ nhất dưới kính hiển vi." },
      { q: "Dừng giảm phân ở kì mà các nhiễm sắc thể xếp thành **hai** hàng.", ok: (s) => s.k === "gp" && Math.abs(s.t - 0.2) < 0.05, win: "Kì giữa I: từng cặp tương đồng xếp đối diện nhau." },
      { q: "Chạy hết giảm phân. Mỗi tế bào con có mấy nhiễm sắc thể?", ok: (s) => s.k === "gp" && s.t === 1, win: "Hai, bằng một nửa của tế bào mẹ. Thụ tinh gộp hai giao tử lại nên con lại có đủ $2n = 4$." }],
    draw(K, s) {
      const X = K.X, { L, i, q } = stageOf(s), a = L[i], b = L[i + 1], e = ease(q), mx = (k) => (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * e, D = mx("D"), E = mx("E"), co = mx("co"), nuc = mx("nuc"), f = mx("f"), np = s.k === "np";
      K.floor(-1.75 - E * 0.6, 6); const Rr = 1.65 - 0.22 * Math.min(1, D) - 0.28 * Math.min(1, E);
      const cen = []; (D > 0.01 ? [-1, 1] : [0]).forEach((x) => (E > 0.01 ? [-1, 1] : [0]).forEach((z) => cen.push([x * D, 0, z * E]))); cen.forEach((P) => { const m = K.mesh(new X.SphereGeometry(Rr, 48, 32), K.glass("#f0a987", { op: 0.1, rim: 0.55 }), P); m.renderOrder = 7; });
      if (nuc > 0.03) (np ? (D > 0.6 ? [-1, 1] : [0]) : []).forEach((x) => K.mesh(new X.SphereGeometry(D > 0.6 ? 0.98 : 1.18, 40, 26), K.glass("#8b6bd0", { op: 0.06 * Math.ceil(nuc * 4) / 4 + 0.02, rim: 0.4 * Math.ceil(nuc * 4) / 4 }), [x * D, 0, 0]));
      const pos = CR.map((c, j) => [-1, 1].map((h) => lerp(a.p(np ? j : c, h), b.p(np ? j : c, h), e))), pole = [[-1.35 - D * 0.35, 0, 0], [1.35 + D * 0.35, 0, 0]];
      if (f > 0.05) { const g = []; pos.forEach((P) => { const m = mid(...P); [0, 1].forEach((k) => g.push([pole[k], np ? P[k] : m])); }); [-1.2, -0.4, 0.4, 1.2].forEach((z) => { for (let k = 0; k < 8; k++) { const p = (u) => [pole[0][0] + (pole[1][0] - pole[0][0]) * u, 0.5 * Math.sin(PI * u) * Math.sign(z) * 0.6, z * Math.sin(PI * u)]; g.push([p(k / 8), p((k + 1) / 8)]); } }); K.segs(g, "#c9b7e8", 1.3); pole.forEach((P) => K.ball(P, 0.075, "#8b6bd0")); }
      const len0 = [0.62, 0.38];
      CR.forEach(([k, m], j) => [0, 1].forEach((h) => {
        const P = pos[j][h], sg = h ? 1 : -1, l = len0[k] * (1.35 - 0.35 * co), r = 0.045 + 0.05 * co, v = mx("v"), v2 = mx("v2"), wig = 0.16 * (1 - co), away = np ? [-Math.sign(P[0] || sg), 0, 0] : v2 > 0.02 ? [0, 0, -sg] : [0, 0, 0], open = np ? v : v2;
        const sep = np ? [sg, 0, 0] : D > 1.2 ? [0, 0, sg] : [0, sg, 0], ax = np ? (co > 0.9 || open > 0.1 ? [0, 0, 0.001] : [0, 0, 1]) : [0, 0, 1], arm = np ? [0, 0.75, 0.66] : D > 1.2 ? [0.55, 0.83, 0] : [0, 0.25, 0.97];
        const pts = []; for (let n = -6; n <= 6; n++) { const u = n / 6, w = Math.abs(u); pts.push(add(P, [arm[0] * u * l + sep[0] * w * w * 0.12 * co + away[0] * w * open * l * 0.9 + wig * Math.sin(n * 1.3 + j), arm[1] * u * l + sep[1] * w * w * 0.12 * co + wig * Math.cos(n * 1.7 + j * 2), arm[2] * u * l + sep[2] * w * w * 0.12 * co + away[2] * w * open * l * 0.9 + wig * Math.sin(n * 0.9 + j * 3)])); }
        K.tube(pts, r, m ? (h ? "#2f6bdb" : "#5b8df0") : h ? "#f26b3a" : "#ff9468", { seg: 40, n: 12, rough: 0.45 }); K.ball(pts[0], r, m ? "#2f6bdb" : "#f26b3a", { n: 12 }); K.ball(pts[12], r, m ? "#2f6bdb" : "#f26b3a", { n: 12 }); K.ball(P, r * 1.35, C.ink, { n: 14 });
      }));
    },
    info(s) { const { L, cur } = stageOf(s), k = L[cur]; return { top: row([`**${k.t}**$\\,$`, "fA"], [`${s.k === "np" ? "nguyên phân" : "giảm phân"}, tế bào mẹ $2n = 4$`]), note: T(`${k.d} ${cur === 0 ? "Màu cam là nhiễm sắc thể nhận từ bố, màu xanh nhận từ mẹ." : ""}`) }; },
  });
})();
