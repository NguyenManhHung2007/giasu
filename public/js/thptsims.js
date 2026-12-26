/* Mô phỏng Toán 10, 11, 12: chỉ làm những phần khó hình dung trên giấy (hình không gian, giới hạn, tích phân, xác suất Bayes...).
   Dùng khung kéo thả ở dragfig.js; hình không gian đặt orbit: true để xoay được. */
(function () {
  const { addFig, cam, V3, tex, dec, eqv, plain, clamp, G } = window.FIGKIT;
  const R = String.raw, PI = Math.PI, deg = (a) => (a * 180) / PI, rad = (a) => (a * PI) / 180;
  const row = (...a) => a.map(([t, c = ""]) => `<span class="${c}">${tex(t)}</span>`).join("");
  const nw = (t) => `<span class="eq">${tex(t)}</span>`;
  const snap = (v, k) => Math.round(v / k) * k, hat = (x) => R`\widehat{${x}}`;
  const hut = (v, zs, e) => { const z = zs.find((w) => Math.abs(w - v) < e); return z === undefined ? v : z; }; // hút vào giá trị đẹp khi ở gần
  const curve = (p, f, a, b, c = "cv", n = 120, lo = -1e3, hi = 1e3) => {
    let d = "", on = false;
    for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = f(x); if (!isFinite(y) || y < lo || y > hi) { on = false; continue; } d += `${on ? "L" : "M"}${p.X(x)} ${p.Y(y)}`; on = true; }
    return `<path class="${c} nf" d="${d}"/>`;
  };
  const area = (p, f, a, b, c, n = 60) => { let d = `M${p.X(a)} ${p.Y(0)}`; for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; d += `L${p.X(x)} ${p.Y(f(x))}`; } return `<path class="${c}" d="${d}L${p.X(b)} ${p.Y(0)}Z"/>`; };
  const rect = (p, x0, y0, x1, y1, c) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c);
  const prime = (s) => s.replace("'", "′");
  // Góc viết theo π (bước 5°)
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const piTex = (d) => { if (!d) return "0"; const g = gcd(Math.abs(d), 180), a = Math.abs(d) / g, b = 180 / g, s = d < 0 ? "-" : ""; return b === 1 ? `${s}${a === 1 ? "" : a}\\pi` : R`${s}\tfrac{${a === 1 ? "" : a}\pi}{${b}}`; };

  /* ================= LỚP 10 ================= */

  /* ---------- Quy hoạch tuyến tính: đường mức quét qua miền nghiệm ---------- */
  addFig({
    id: "lp10", tab: "Tối ưu", title: "Phương án lãi nhất: đường mức quét miền nghiệm", grade: 10, topic: "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn",
    view: { x0: -0.95, y1: 5.4, u: 41 }, bg: "axes", step: 0.5,
    state: () => ({ F: 8 }),
    goal: () => `Đẩy đường ${tex("4x + 5y = F")} ra xa nhất mà vẫn còn chạm miền nghiệm.`,
    handles: [{ k: "F", label: (s) => `Đường mức, F = ${plain(s.F)}` }],
    pos: (s) => [(4 * s.F) / 41, (5 * s.F) / 41],
    move(s, k, x, y) { const F = clamp(hut(snap(4 * x + 5 * y, 0.5), [22], 0.7), 2, 30); if (F === s.F) return false; s.F = F; return true; },
    draw(s, p) {
      const { F } = s, B = [3, 2], V = [[0, 0], [4, 0], B, [0, 3.5]], val = V.map(([x, y]) => 4 * x + 5 * y), f = (x) => (F - 4 * x) / 5;
      // Phần đường mức nằm trong miền nghiệm
      const ts = []; for (let i = 0; i < 4; i++) { const P = V[i], Q = V[(i + 1) % 4], a = val[i] - F, b = val[(i + 1) % 4] - F; if (a * b < 0) ts.push(G.lerp(P, Q, a / (a - b))); else if (!a) ts.push(P); }
      const cut = ts.length > 1 ? p.seg(ts[0], ts[ts.length - 1], "tg wide") : "";
      const svg = p.poly(V, "fb1") + p.poly(V, "ln nf") + p.line([0, f(0)], [1, f(1)], "tg") + cut
        + V.map((P, i) => p.dot(P, Math.abs(val[i] - F) < 1e-9 ? "ix" : "pt0", 4) + (i ? p.text(P, `${plain(val[i])}`, i === 3 ? 18 : 12, i === 1 ? -10 : -8, "dg") : "")).join("");
      const note = F < 22 ? `Miền nghiệm của ${nw(R`2x+y\le8,\ x+2y\le7,\ x\ge0,\ y\ge0`)} là miền tứ giác. Đường mức còn cắt miền theo một đoạn, tức là còn chỗ để tăng ${tex("F")}. Số cạnh mỗi đỉnh là giá trị của ${tex("F")} tại đỉnh đó.`
        : F > 22 ? `Đường mức đã rời khỏi miền nghiệm: không có cặp ${tex("(x;y)")} nào thoả mãn mọi điều kiện mà cho ${tex(`F = ${dec(F)}`)}.`
          : `Đường mức chỉ còn chạm miền tại đỉnh ${nw("(3;\\,2)")}. Vì các đường mức song song với nhau nên lần chạm cuối luôn rơi vào một đỉnh: chỉ cần tính ${tex("F")} ở các đỉnh rồi so sánh.`;
      return { svg, top: row([`F = ${dec(F)}`, "fA"], [F > 22 ? R`\text{ngoài miền}` : R`F_{\max} \ge ${dec(F)}`]), note, done: F === 22, ok: `Lớn nhất ${tex("F = 22")} tại ${tex("(3;\\,2)")}.` };
    },
  });

  /* ---------- Định lí côsin ---------- */
  addFig({
    id: "cos10", tab: "Định lí côsin", title: "Định lí côsin: Pythagore có phần bù", grade: 10, topic: "Hệ thức lượng trong tam giác",
    view: { x0: -4.2, y1: 6.2, u: 34 }, bg: "grid", step: 0.35,
    state: () => ({ b: 4, a: 65 }),
    goal: () => `Kéo ${tex("C")} để ${tex(R`a^2`)} lớn hơn ${tex("b^2 + c^2")} đúng một lượng ${tex("bc")}.`,
    handles: [{ k: "C", label: (s) => `Đỉnh C, AC = ${plain(s.b)}, góc A = ${s.a} độ` }],
    pos: (s) => [s.b * Math.cos(rad(s.a)), s.b * Math.sin(rad(s.a))],
    move(s, k, x, y) { const b = clamp(snap(Math.hypot(x, y), 0.5), 2, 5.5), a = clamp(snap(deg(Math.atan2(Math.max(y, 0), x)), 5), 20, 160); if (b * Math.sin(rad(a)) > 5.6 || (a === s.a && b === s.b)) return false; s.a = a; s.b = b; return true; },
    draw(s, p) {
      const c = 5, { a, b } = s, A = [0, 0], B = [c, 0], C = [b * Math.cos(rad(a)), b * Math.sin(rad(a))], H = [C[0], 0], cs = +Math.cos(rad(a)).toFixed(12), a2 = b * b + c * c - 2 * b * c * cs;
      const svg = p.wedge(B, A, C, 0.75, "wa") + (a === 90 ? p.right(B, A, C) : p.seg(C, H, "ds") + p.seg(A, H, "pj") + p.right(A, H, C, 7) + p.text(H, "H", 0, 18, "it"))
        + p.poly([A, B, C], "ln nf") + p.seg(B, C, "tg") + p.name(A, "A", [1, 1], 18) + p.name(B, "B", [2, 1], 18) + p.name(C, "C", [2, 0], 20)
        + p.text(G.mid(A, B), "c", 0, 18, "it") + p.text(G.mid(A, C), "b", -13, -2, "it") + p.text(G.mid(B, C), "a", 12, -6, "it") + p.text(p1(A, B, C, 1.15), `${a}°`, 0, 5, "dg");
      const bu = -2 * b * c * cs, sum = b * b + c * c;
      const note = (a === 90 ? `Góc ${tex("A")} vuông: ${nw(R`\cos A = 0`)}, phần bù biến mất và ta có lại định lí Pythagore.` : a < 90 ? `Góc ${tex("A")} nhọn: ${tex(R`\cos A > 0`)}, cạnh ${tex("a")} ngắn hơn so với khi góc ${tex("A")} vuông nên phải bớt đi ${tex(R`2bc\cos A`)}.` : `Góc ${tex("A")} tù: ${tex(R`\cos A < 0`)}, phần bù thành số dương, cạnh ${tex("a")} dài ra.`)
        + ` ${nw(R`a^2 = ${dec(b * b)} + ${c * c} ${bu < 0 ? "-" : "+"} ${dec(Math.abs(bu))} ${eqv(a2)}`)}.`;
      return { svg, top: row([R`b^2 + c^2 = ${dec(sum)}`, "fP"], [R`-2bc\cos A ${eqv(bu)}`], [`a^2 ${eqv(a2)}`, "fA"]), note, done: a === 120, ok: `${tex(R`-2\cos A = 1`)} khi ${tex(R`A = 120^\circ`)}.` };
    },
  });
  function p1(Q, P, S, r) { const n = (V) => { const d = G.sub(V, Q), l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }, a = n(P), b = n(S), m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m) || 1; return [Q[0] + (m[0] / l) * r, Q[1] + (m[1] / l) * r]; }

  /* ---------- Tích vô hướng ---------- */
  addFig({
    id: "dot10", tab: "Tích vô hướng", title: "Tích vô hướng nhìn bằng hình chiếu", grade: 10, topic: "Vectơ",
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "axes", step: 0.5,
    state: () => ({ a: [4, 1], b: [1, 3] }),
    goal: () => `Kéo ${tex(R`\vec b`)} để ${tex(R`\vec a \cdot \vec b`)} bằng 0.`,
    handles: ["a", "b"].map((k) => ({ k, label: (s) => `Ngọn vectơ ${k}, toạ độ ${plain(s[k][0])}; ${plain(s[k][1])}` })),
    pos: (s, k) => s[k],
    move(s, k, x, y) { x = clamp(snap(x, 0.5), -5, 5); y = clamp(snap(y, 0.5), -3.5, 3.5); if (Math.hypot(x, y) < 1 || (x === s[k][0] && y === s[k][1])) return false; s[k] = [x, y]; return true; },
    draw(s, p) {
      const { a, b } = s, O = [0, 0], d = G.dot(a, b), H = G.foot(b, O, a), la = Math.hypot(...a), lb = Math.hypot(...b), g = G.ang(a, O, b);
      const head = (P, c) => { const k = 0.3 / Math.hypot(...P), n = [P[0] * k, P[1] * k]; return p.poly([P, [P[0] - n[0] - n[1] * 0.45, P[1] - n[1] + n[0] * 0.45], [P[0] - n[0] + n[1] * 0.45, P[1] - n[1] - n[0] * 0.45]], c); };
      const flat = g < 0.01 || g > 179.99;
      const svg = p.line(O, a, "ds") + (flat ? "" : p.wedge(a, O, b, 0.6, d < 0 ? "wa" : "wb") + p.seg(b, H, "pj")) + p.seg(O, H, "tg wide") + (Math.hypot(...G.sub(b, H)) > 0.3 && Math.abs(d) > 0.5 ? p.right(O, H, b, 7) : "")
        + p.seg(O, a, "ln") + p.seg(O, b, "cv") + head(a, "fl") + head(b, "flb") + p.name(a, "a", O, 20) + p.name(b, "b", O, 20) + (d ? p.text(H, "H", 0, 18, "it") : "");
      const hc = d / la, note = d === 0 ? `Hình chiếu của ${tex(R`\vec b`)} lên giá của ${tex(R`\vec a`)} co lại thành một điểm. ${nw(R`\vec a \perp \vec b \Leftrightarrow \vec a\cdot\vec b = 0`)}, đây là cách kiểm tra vuông góc chỉ bằng toạ độ.`
        : `Chiếu vuông góc ngọn của ${tex(R`\vec b`)} lên giá của ${tex(R`\vec a`)} được ${tex("H")}. ${nw(R`\vec a\cdot\vec b = |\vec a|\cdot|\vec b|\cos\varphi = ${d > 0 ? "" : "-"}|\vec a|\cdot OH ${eqv(d)}`)}: ${d > 0 ? `${tex("H")} cùng phía với ${tex(R`\vec a`)} nên tích dương, góc nhọn` : `${tex("H")} ngược phía với ${tex(R`\vec a`)} nên tích âm, góc tù`}.`;
      return { svg, top: row([R`\vec a\cdot\vec b = ${dec(a[0])}\cdot${par(b[0])} + ${par(a[1])}\cdot${par(b[1])} = ${dec(d)}`, "fA"], [R`\varphi ${eqv(g, 0)}^\circ`]), note, done: d === 0, ok: `${tex(R`\vec a \perp \vec b`)}.`, hc, lb };
    },
  });
  function par(v) { return v < 0 ? `(${dec(v)})` : dec(v); }

  /* ---------- Ba đường conic ---------- */
  const CON = {
    e: { X: 8 / 3, f1: [-3, 0], f2: [3, 0], y: (x) => Math.sqrt(Math.max(0, 7 * (1 - (x * x) / 16))) },
    h: { X: 8 / 3, f1: [-3, 0], f2: [3, 0], y: (x) => Math.sqrt(Math.max(0, 5 * ((x * x) / 4 - 1))) },
    p: { X: 2, f1: null, f2: [1, 0], y: (x) => 2 * Math.sqrt(Math.max(0, x)) },
  };
  addFig({
    id: "conic10", tab: "Ba đường conic", title: "Ba đường conic: tổng, hiệu và khoảng cách bằng nhau", grade: 10, topic: "Phương pháp tọa độ trong mặt phẳng",
    view: { x0: -5.5, y1: 4.4, u: 34 }, bg: "axes", step: 0.4,
    state: () => ({ t: "e", x: -1.6, up: 1 }),
    goal: (s) => (s.t === "p" ? `Kéo ${tex("M")} đến chỗ ${tex("MF = 3")}.` : `Kéo ${tex("M")} đến chỗ ${tex("MF_1 = 3\\,MF_2")}.`),
    handles: [{ k: "M", label: (s) => `Điểm M trên đường cong, hoành độ ${plain(s.x)}` }],
    ctrls: [{ type: "seg", id: "t", label: "Loại đường conic", options: [["e", "Elip"], ["h", "Hypebol"], ["p", "Parabol"]] }],
    pos: (s) => fix(s),
    move(s, k, x, y) { s.up = y < 0 ? -1 : 1; s.x = hut(snap(x, 0.05), [CON[s.t].X], 0.12); fix(s); return true; },
    draw(s, p) {
      const c = CON[s.t], M = fix(s), F1 = c.f1, F2 = c.f2, d1 = F1 ? G.len(M, F1) : M[0] + 1, d2 = G.len(M, F2), D = [-1, M[1]];
      let svg = "", y0 = -3.2;
      const bar = (x, w, y, k) => rect(p, x, y, x + w, y - 0.26, k);
      if (s.t === "e") svg += curve(p, c.y, -4, 4, "cv", 200) + curve(p, (x) => -c.y(x), -4, 4, "cv", 200) + bar(-4, d1, y0, "br1") + bar(-4 + d1, d2, y0, "br2");
      if (s.t === "h") svg += [1, -1].map((g) => curve(p, (x) => g * c.y(x), 2, 5.5) + curve(p, (x) => g * c.y(x), -5.5, -2)).join("") + bar(-4, d1, -2.85, "br1") + bar(-4, d2, -3.2, "br2") + p.line([0, 0], [2, Math.sqrt(5)], "ds") + p.line([0, 0], [2, -Math.sqrt(5)], "ds");
      if (s.t === "p") svg += curve(p, c.y, 0, 4.6) + curve(p, (x) => -c.y(x), 0, 4.6) + p.seg([-1, 4.4], [-1, -3.6], "ds") + p.seg(D, M, "tg1") + p.right(M, D, [-1, 0], 8) + p.text([-1, 3.9], "Δ", -12, 0, "it");
      if (F1) svg += p.seg(M, F1, "tg1") + p.dot(F1, "pt0", 4) + p.text(F1, "F<tspan font-size='11' dy='4'>1</tspan>", -4, -11, "it");
      svg += p.seg(M, F2, "tg") + p.dot(F2, "pt0", 4) + p.text(F2, F1 ? "F<tspan font-size='11' dy='4'>2</tspan>" : "F", 8, -11, "it") + p.name(M, "M", [0, 0], 20);
      const ok = Math.abs(M[0] - c.X) < 1e-9;
      const top = s.t === "p" ? row([`MF ${eqv(d2)}`, "fA"], [R`d(M,\Delta) ${eqv(d1)}`, "fP"]) : row([`MF_1 ${eqv(d1)}`, "fP"], [`MF_2 ${eqv(d2)}`, "fA"], [s.t === "e" ? "MF_1 + MF_2 = 8" : "|MF_1 - MF_2| = 4"]);
      const note = { e: `Cắm hai đinh ở ${tex("F_1, F_2")}, vòng sợi dây dài ${tex("2a = 8")} rồi kéo căng bằng đầu bút: bút vẽ ra elip ${nw(R`\tfrac{x^2}{16} + \tfrac{y^2}{7} = 1`)}. Thanh dưới hình là sợi dây, dài không đổi.`,
        h: `Hiệu hai khoảng cách luôn bằng ${tex("2a = 4")} (phần thanh xanh dài hơn thanh cam). ${nw(R`\tfrac{x^2}{4} - \tfrac{y^2}{5} = 1`)}. Định vị tàu biển bằng hai trạm phát dùng đúng tính chất này.`,
        p: `Mỗi điểm trên ${nw("y^2 = 4x")} cách đều tiêu điểm ${tex("F(1;0)")} và đường chuẩn ${tex(R`\Delta: x = -1`)}. Chảo ăng-ten, đèn pha có mặt cắt parabol để gom tia về tiêu điểm.` }[s.t];
      return { svg, top, note, done: ok, ok: s.t === "p" ? `${tex("MF = x_M + 1 = 3")} khi ${tex("x_M = 2")}.` : s.t === "e" ? `${tex("MF_1 = 6")}, ${tex("MF_2 = 2")}, tổng vẫn là 8.` : `${tex("MF_1 = 6")}, ${tex("MF_2 = 2")}, hiệu vẫn là 4.` };
    },
  });
  function fix(s) { const c = CON[s.t]; let x = s.x; if (s.t === "e") x = clamp(x, -4, 4); if (s.t === "h") x = x < 0 ? clamp(x, -3.4, -2) : clamp(x, 2, 3.4); if (s.t === "p") x = clamp(x, 0, 3.6); s.x = x; return [x, s.up * c.y(x)]; }

  /* ================= LỚP 11 ================= */

  /* ---------- Đường tròn lượng giác sinh ra đồ thị ---------- */
  const GX = 1.42, GK = 2.62 / (2 * PI);
  addFig({
    id: "unit11", tab: "Lượng giác", title: "Đường tròn lượng giác vẽ ra đồ thị sin, cos", grade: 11, topic: "Hàm số lượng giác và phương trình lượng giác",
    view: { x0: -1.2, y1: 1.94, u: 70 }, bg: "none", step: 0.12,
    state: () => ({ t: 40 / 360, f: "sin" }),
    goal: (s) => (s.f === "sin" ? `Tìm góc tù ${tex("x")} có ${tex(R`\sin x = \tfrac{1}{2}`)}.` : `Tìm ${tex("x")} ở nửa dưới đường tròn có ${tex(R`\cos x = -\tfrac{1}{2}`)}.`),
    handles: [{ k: "M", label: (s) => `Điểm M trên đường tròn lượng giác, góc ${Math.round(s.t * 360)} độ` }],
    ctrls: [{ type: "seg", id: "f", label: "Hàm số", options: [["sin", "y = sin x"], ["cos", "y = cos x"]] }, { type: "play", id: "t", label: "Quay một vòng", back: "Về đầu", aria: "Góc quay", ms: 5200, step: 1 / 72 }],
    pos: (s) => [Math.cos(s.t * 2 * PI), Math.sin(s.t * 2 * PI)],
    move(s, k, x, y) { let a = snap(deg(Math.atan2(y, x)), 5); if (a < 0) a += 360; if (a === 360) a = 0; if (Math.abs(a / 360 - s.t) < 1e-9) return false; s.t = a / 360; return true; },
    draw(s, p) {
      const d = s.t * 360, x = rad(d), M = [Math.cos(x), Math.sin(x)], O = [0, 0], sin = s.f === "sin", v = sin ? M[1] : M[0], f = sin ? Math.sin : Math.cos, gx = (t) => GX + GK * t, Q = [gx(x), v];
      const arc = d > 0.5 ? `<path class="tg nf" d="M${p.X(0.28)} ${p.Y(0)}A${0.28 * p.u} ${0.28 * p.u} 0 ${d > 180 ? 1 : 0} 0 ${p.X(0.28 * M[0])} ${p.Y(0.28 * M[1])}"/>` : "";
      let svg = p.seg([-1.15, 0], [1.2, 0], "ln2") + p.seg([0, -1.2], [0, 1.25], "ln2") + p.circle(O, 1, "ci") + p.seg(O, M, "ln2") + arc + p.seg([GX, -1.2], [GX, 1.3], "ln2") + p.seg([GX, 0], [GX + 2.7, 0], "ln2");
      for (const [q, t] of [[PI / 2, "π/2"], [PI, "π"], [1.5 * PI, "3π/2"], [2 * PI, "2π"]]) svg += p.seg([gx(q), -0.04], [gx(q), 0.04], "ln2") + p.text([gx(q), 0], t, q === PI ? -8 : q === 2 * PI ? -4 : 0, 17, "sm");
      for (const h of [1, -1]) svg += p.seg([GX, h], [GX + 2.7, h], "gd") + p.text([GX, h], h < 0 ? "−1" : "1", -9, 4, "sm");
      const path = `<path class="cv nf" d="${Array.from({ length: 121 }, (_, i) => { const t = (x * i) / 120; return `${i ? "L" : "M"}${p.X(gx(t))} ${p.Y(f(t))}`; }).join("")}"/>`;
      svg += curve(p, (X) => f((X - GX) / GK), GX, GX + 2.62, "ci") + path;
      svg += sin ? p.seg([M[0], 0], M, "tg wide") + p.seg(M, Q, "pj") + p.seg([Q[0], 0], Q, "tg wide") : p.seg(O, [M[0], 0], "tg wide") + p.seg(M, [M[0], 0], "pj") + p.seg([Q[0], 0], Q, "tg wide");
      svg += p.dot(Q, "ix", 5) + p.name(M, "M", O, 20);
      const near = (a) => Math.abs(d - a) < 0.3, dd = Math.round(d), nice = Math.abs(d - snap(d, 5)) < 0.3;
      const note = sin ? `Tung độ của ${tex("M")} chính là ${tex(R`\sin x`)}: đem đoạn thẳng cam sang bên phải, đặt tại hoành độ ${tex("x")} thì được đồ thị. ${tex("M")} đi hết một vòng ${tex(R`2\pi`)} thì đồ thị lặp lại, đó là chu kì.`
        : `Hoành độ của ${tex("M")} chính là ${tex(R`\cos x`)}: dựng đứng đoạn thẳng cam lên tại hoành độ ${tex("x")} thì được đồ thị. Đồ thị ${tex(R`\cos`)} là đồ thị ${tex(R`\sin`)} dịch sang trái ${tex(R`\tfrac{\pi}{2}`)}.`;
      return { svg, top: row([`x ${nice ? "= " + piTex(snap(dd, 5)) : R`\approx ${dec(x)}`}`], [`= ${dd}^\\circ`], [R`\${s.f} x ${eqv(v)}`.replace("\\$", "$"), "fA"].map((t, i) => (i ? t : `\\${s.f} x ${eqv(v)}`))), note, done: near(sin ? 150 : 240), ok: sin ? `${tex(R`x = \tfrac{5\pi}{6}`)}, đối xứng với ${tex(R`\tfrac{\pi}{6}`)} qua trục tung.` : `${tex(R`x = \tfrac{4\pi}{3}`)}, đối xứng với ${tex(R`\tfrac{2\pi}{3}`)} qua trục hoành.` };
    },
  });

  /* ---------- Phương trình sin x = m ---------- */
  const TA = 2.7, TK = 0.82; // co trục cho vừa khung: 1 đơn vị trục x của khung = 1/TK radian
  addFig({
    id: "trigeq11", tab: "sin x = m", title: "Phương trình sin x = m có bao nhiêu nghiệm?", grade: 11, topic: "Hàm số lượng giác và phương trình lượng giác",
    view: { x0: -3.2, y1: 4, u: 34 }, bg: "none", step: 0.27,
    state: () => ({ m: 0.5 }),
    goal: () => `Kéo đường ${tex("y = m")} để phương trình có đúng một nghiệm trên đoạn ${tex(R`[0;\,2\pi]`)}.`,
    handles: [{ k: "m", label: (s) => `Đường thẳng y = m, m = ${plain(s.m)}` }],
    pos: (s) => [-2.75, s.m * TA],
    move(s, k, x, y) { const m = clamp(snap(y / TA, 0.1), -1.3, 1.3); if (Math.abs(m - s.m) < 1e-9) return false; s.m = +m.toFixed(1); return true; },
    draw(s, p) {
      const { m } = s, X = (t) => t * TK, f = (x) => TA * Math.sin(x / TK);
      let svg = rect(p, 0, 3.4, X(2 * PI), -3.4, "wg") + p.seg([-3.2, 0], [7.8, 0], "ln2") + p.seg([0, -3.7], [0, 3.9], "ln2") + p.text([7.55, 0], "x", 0, 17, "it") + p.text([0, 3.8], "y", 11, 4, "it");
      for (const [q, t] of [[-PI, "−π"], [PI, "π"], [2 * PI, "2π"]]) svg += p.seg([X(q), -0.1], [X(q), 0.1], "ln2") + p.text([X(q), 0], t, q === 2 * PI ? 13 : q > 0 ? -9 : 13, 17, "sm");
      svg += p.text([0, 1 * TA], "1", 9, 4, "sm") + p.text([0, -TA], "−1", 12, 4, "sm") + curve(p, f, -3.2, 7.8) + p.seg([-3.2, m * TA], [7.8, m * TA], "tg");
      const S = []; if (Math.abs(m) <= 1) { const a = Math.asin(m); for (let k = -2; k < 3; k++) { S.push([a + 2 * PI * k, 0]); if (Math.abs(m) < 1) S.push([PI - a + 2 * PI * k, 1]); } }
      const inD = S.filter(([x]) => x > -1e-9 && x < 2 * PI + 1e-9), n = inD.length;
      for (const [x, k] of S) if (X(x) > -3.2 && X(x) < 7.8) svg += p.seg([X(x), m * TA], [X(x), 0], k ? "pj" : "dsb") + p.dot([X(x), m * TA], k ? "ix" : "ixb", 5);
      const note = Math.abs(m) > 1 ? `Đường ${tex("y = m")} nằm ngoài dải ${tex("[-1;\\,1]")} nên không cắt đồ thị: phương trình vô nghiệm khi ${tex("|m| > 1")}.`
        : Math.abs(m) === 1 ? `Đường ${tex("y = m")} chạm đúng đỉnh sóng. Hai họ nghiệm nhập làm một: ${nw(R`x = ${m > 0 ? "" : "-"}\tfrac{\pi}{2} + k2\pi`)}.`
          : `Hai họ nghiệm: ${nw(R`x = \alpha + k2\pi`)} (chấm xanh) và ${nw(R`x = \pi - \alpha + k2\pi`)} (chấm cam). Mỗi sóng góp hai nghiệm.${m === 0 ? ` Riêng ${tex("m = 0")}, hai đầu mút ${tex("0")} và ${tex(R`2\pi`)} đều là nghiệm nên có ba.` : ""}`;
      return { svg, top: row([`m = ${dec(m)}`, "fA"], [R`\text{số nghiệm trên } [0;\,2\pi]:\ ${n}`]), note, done: n === 1, ok: `Chỉ khi ${tex("m = 1")} hoặc ${tex("m = -1")}.` };
    },
  });

  /* ---------- Cát tuyến thành tiếp tuyến ---------- */
  addFig({
    id: "sec11", tab: "Tiếp tuyến", title: "Đạo hàm: cát tuyến xoay dần thành tiếp tuyến", grade: 11, topic: "Đạo hàm",
    view: { x0: -4, y1: 6.7, u: 34 }, bg: "axes", step: 0.2,
    state: () => ({ m: 1, n: 3.2 }),
    goal: () => `Kéo ${tex("N")} trượt trên đồ thị về sát ${tex("M")} cho đến khi trùng.`,
    handles: [{ k: "n", label: (s) => `Điểm N, hoành độ ${plain(s.n)}` }, { k: "m", label: (s) => `Điểm M, hoành độ ${plain(s.m)}` }],
    pos: (s, k) => [s[k], (s[k] * s[k]) / 2],
    move(s, k, x) { x = clamp(snap(x, 0.1), -3.4, 3.4); if (k === "n") x = hut(x, [s.m], 0.06); if (Math.abs(x - s[k]) < 1e-9) return false; s[k] = +x.toFixed(1); return true; },
    draw(s, p) {
      const f = (x) => (x * x) / 2, { m, n } = s, h = +(n - m).toFixed(1), k = (m + n) / 2, M = [m, f(m)], N = [n, f(n)], C = [n, f(m)], same = h === 0;
      const svg = curve(p, f, -4, 4) + p.line(M, [m + 1, f(m) + k], "tg") + (same ? "" : p.poly([M, C, N], "fa") + p.seg(M, C, "ds") + p.seg(C, N, "ds") + p.text(G.mid(M, C), "Δx", 0, h > 0 === N[1] > M[1] ? 16 : -8, "it") + p.text(G.mid(C, N), "Δy", h > 0 ? 16 : -16, 5, "it"))
        + p.text(M, "M", h >= 0 ? -17 : 17, -8, "nm") + (same ? "" : p.text(N, "N", h > 0 ? 19 : -17, h > 0 ? 4 : -8, "nm"));
      const note = same ? `${tex("N")} trùng ${tex("M")}: cát tuyến đã thành tiếp tuyến, hệ số góc của nó là ${nw(R`f'(${dec(m)}) = \lim\limits_{\Delta x \to 0}\tfrac{\Delta y}{\Delta x} = ${dec(m)}`)}. Với ${tex(R`f(x) = \tfrac{x^2}{2}`)} thì ${tex("f'(x) = x")}: kéo ${tex("M")} đi chỗ khác để kiểm tra.`
        : `Hệ số góc cát tuyến ${tex("MN")}: ${nw(R`\tfrac{\Delta y}{\Delta x} = \tfrac{${dec(N[1] - M[1], 3)}}{${dec(h)}} = ${dec(k, 3)}`)}. ${tex(R`\Delta x`)} càng nhỏ, số này càng gần ${tex(dec(m))}.`;
      return { svg, top: row([R`y = \tfrac{x^2}{2}`, "fP"], [R`\Delta x = ${dec(h)}`], [R`${same ? `f'(${dec(m)})` : R`\tfrac{\Delta y}{\Delta x}`} = ${dec(k, 3)}`, "fA"]), note, done: same, ok: `Hệ số góc tiếp tuyến là ${tex(`f'(${dec(m)}) = ${dec(m)}`)}.` };
    },
  });

  /* ---------- Hàm số mũ và lôgarit ---------- */
  addFig({
    id: "explog11", tab: "Mũ và lôgarit", title: "Đồ thị hàm mũ và lôgarit soi gương nhau", grade: 11, topic: "Hàm số mũ và hàm số lôgarit",
    view: { x0: -5.5, y1: 4.2, u: 34 }, bg: "axes", step: 0.25,
    state: () => ({ a: 2, x: 1 }),
    goal: () => `Chỉnh cơ số ${tex("a")} để cả hai hàm số cùng nghịch biến.`,
    handles: [{ k: "P", label: (s) => `Điểm P trên đồ thị hàm mũ, hoành độ ${plain(s.x)}` }],
    ctrls: [{ type: "range", id: "a", label: "a", aria: "Cơ số a", min: 0.3, max: 4, step: 0.1 }],
    pos: (s) => [s.x, Math.pow(s.a, s.x)],
    move(s, k, x) { x = clamp(snap(x, 0.25), -4, 3); const y = Math.pow(s.a, x); if (y > 5 || x === s.x) return false; s.x = x; return true; },
    draw(s, p) {
      const a = +s.a.toFixed(1), L = Math.log(a), f = (x) => Math.pow(a, x), one = Math.abs(a - 1) < 0.01;
      if (f(s.x) > 4) s.x = Math.floor((Math.log(4) / L) * 4) / 4; if (f(s.x) > 4.01) s.x = Math.ceil((Math.log(4) / L) * 4) / 4;
      const P = [s.x, f(s.x)], Q = [P[1], P[0]];
      const svg = p.line([0, 0], [1, 1], "ds") + curve(p, f, -5.5, 5.5, "cv", 200, -5, 5) + (one ? "" : curve(p, (x) => Math.log(x) / L, 0.004, 5.5, "tg", 400, -5, 5)) + (one ? "" : p.seg(P, Q, "pj") + p.dot(Q, "ix", 5) + p.name(Q, "Q", P, 18)) + p.name(P, "P", one ? [0, 0] : Q[0] === P[0] ? [0, 0] : Q, 18);
      const note = one ? `${tex("a = 1")} thì ${tex("1^x = 1")} với mọi ${tex("x")}: không có hàm lôgarit cơ số 1. Vì vậy luôn cần điều kiện ${nw(R`0 < a \ne 1`)}.`
        : `${tex(`P(${dec(P[0])};\\ ${dec(P[1])})`)} thuộc đồ thị ${tex("y = a^x")} thì ${tex(`Q(${dec(P[1])};\\ ${dec(P[0])})`)} thuộc đồ thị ${tex(R`y = \log_a x`)}, vì ${nw(R`y = a^x \Leftrightarrow x = \log_a y`)}. Đổi chỗ hoành độ và tung độ chính là lấy đối xứng qua đường thẳng ${tex("y = x")}.`;
      return { svg, top: row([`y = ${dec(a)}^x`, "fP"], one ? [""] : [R`y = \log_{${dec(a)}} x`, "fA"], [one ? R`\text{hàm hằng}` : a > 1 ? R`\text{đồng biến}` : R`\text{nghịch biến}`]), note, done: !one && a < 1, ok: `Cơ số ${tex("0 < a < 1")} thì cả hai đều nghịch biến; bất phương trình phải đổi chiều.` };
    },
  });

  /* ---------- Thiết diện của hình lập phương ---------- */
  const CU = { A: [-2, -2, -2], B: [2, -2, -2], C: [2, 2, -2], D: [-2, 2, -2], E: [-2, -2, 2], F: [2, -2, 2], G: [2, 2, 2], H: [-2, 2, 2] };
  const CF = ["ABCD", "EFGH", "ABFE", "BCGF", "CDHG", "DAEH"], CN = { A: "A", B: "B", C: "C", D: "D", E: "A′", F: "B′", G: "C′", H: "D′" };
  const CE = [...new Set(CF.flatMap((f) => [...f].map((a, i) => [a, f[(i + 1) % 4]].sort().join(""))))];
  const SE = { m: ["B", "C"], n: ["D", "H"], q: ["E", "F"] }; // M trên BC, N trên DD', P trên A'B'
  const onEdge = (s, k) => V3.lerp(CU[SE[k][0]], CU[SE[k][1]], s[k]);
  function section(s) {
    const [M, N, P] = ["m", "n", "q"].map((k) => onEdge(s, k)), n = V3.cross(V3.sub(N, M), V3.sub(P, M)), d = V3.dot(n, M), out = [];
    for (const e of CE) { const a = CU[e[0]], b = CU[e[1]], x = V3.dot(n, a) - d, y = V3.dot(n, b) - d; if (x * y < -1e-9) out.push(V3.lerp(a, b, x / (x - y))); else { if (Math.abs(x) < 1e-9) out.push(a); if (Math.abs(y) < 1e-9) out.push(b); } }
    const pts = []; for (const q of out) if (!pts.some((r) => V3.len(V3.sub(r, q)) < 1e-6)) pts.push(q);
    const c = pts.reduce(V3.add, [0, 0, 0]).map((v) => v / pts.length), u = V3.sub(pts[0], c), w = V3.cross(n, u), nl = V3.len(n);
    return { n, pts: pts.sort((a, b) => Math.atan2(V3.dot(V3.sub(a, c), w) / nl, V3.dot(V3.sub(a, c), u)) - Math.atan2(V3.dot(V3.sub(b, c), w) / nl, V3.dot(V3.sub(b, c), u))) };
  }
  addFig({
    id: "section11", tab: "Thiết diện", title: "Cắt hình lập phương: thiết diện là hình gì?", grade: 11, topic: "Quan hệ song song trong không gian", orbit: true,
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "none", step: 0.3,
    state: () => ({ m: 0.25, n: 0.75, q: 0.25, yaw: 0.42, pit: 0.32 }),
    goal: () => `Kéo ${tex("M")}, ${tex("N")}, ${tex("P")} trên ba cạnh để thiết diện là lục giác đều.`,
    handles: [["m", "M"], ["n", "N"], ["q", "P"]].map(([k, t]) => ({ k, label: (s) => `Điểm ${t} trên cạnh ${CN[SE[k][0]]}${CN[SE[k][1]]}, ở ${Math.round(s[k] * 100)} phần trăm cạnh` })),
    pos: (s, k) => cam(s).at(onEdge(s, k)),
    move(s, k, x, y) { const t = cam(s).along(CU[SE[k][0]], CU[SE[k][1]], x, y); if (t === null) return false; const v = clamp(hut(snap(t, 1 / 12), [0.5], 0.09), 0, 1); if (Math.abs(v - s[k]) < 1e-9) return false; s[k] = v; return true; },
    draw(s, p) {
      const c = cam(s), { pts, n } = section(s), N = pts.length, O = [0, 0, 0], reg = ["m", "n", "q"].every((k) => Math.abs(s[k] - 0.5) < 1e-9);
      const vis = (a, b) => CF.some((f) => { const Q = [...f].map((k) => CU[k]); const nf = Q.reduce(V3.add, [0, 0, 0]); return V3.dot(nf, c.eye) > 1e-6 && [a, b].every((x) => Math.abs(V3.dot(V3.sub(x, Q[0]), nf)) < 1e-6); });
      let svg = c.solid(p, CU, CF, { fill: "" }) + c.poly(p, pts, "sec");
      pts.forEach((a, i) => { const b = pts[(i + 1) % N]; svg += c.seg(p, a, b, vis(a, b) ? "tg" : "pj wide"); });
      svg += pts.map((a) => c.dot(p, a, "pt0", 3)).join("") + Object.keys(CU).map((k) => c.name(p, CU[k], CN[k], O, 15, "it")).join("") + [["m", "M"], ["n", "N"], ["q", "P"]].map(([k, t]) => c.name(p, onEdge(s, k), t, O, 21)).join("");
      const nm = { 3: "tam giác", 4: "tứ giác", 5: "ngũ giác", 6: "lục giác" }[N];
      const note = `Mặt phẳng ${tex("(MNP)")} cắt ${N} mặt của hình lập phương nên thiết diện có ${N} cạnh: ${nm}. Hai mặt đối diện song song bị cắt theo hai đoạn thẳng song song. Hình lập phương có 6 mặt nên thiết diện nhiều nhất là lục giác.${reg ? "" : " Xoay hình để nhìn thẳng vào thiết diện."}`;
      return { svg, top: row([R`\text{Thiết diện: }${N}\text{ cạnh}`, "fA"]), note, done: reg, ok: `Ba trung điểm cho lục giác đều, vuông góc với đường chéo ${tex("AC'")}.`, N, n };
    },
  });

  window.CUBEKIT = { CU, CF, CN, CE, SE, onEdge, section }; // dùng lại ở bản 3D (sims3d_toan.js)

  /* ---------- Hai đường thẳng chéo nhau ---------- */
  const L1 = [CU.A, CU.F], L2 = [CU.B, CU.G]; // AB' và BC'
  addFig({
    id: "skew11", tab: "Chéo nhau", title: "Khoảng cách giữa hai đường thẳng chéo nhau", grade: 11, topic: "Quan hệ vuông góc trong không gian", orbit: true,
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "none", step: 0.3,
    state: () => ({ a: 0.25, b: 0.75, yaw: 0.5, pit: 0.3 }),
    goal: () => `Kéo ${tex("P")} trên ${tex("AB'")} và ${tex("Q")} trên ${tex("BC'")} để ${tex("PQ")} ngắn nhất.`,
    handles: [{ k: "a", label: (s) => `Điểm P trên AB′, ở ${Math.round(s.a * 100)} phần trăm` }, { k: "b", label: (s) => `Điểm Q trên BC′, ở ${Math.round(s.b * 100)} phần trăm` }],
    pos: (s, k) => cam(s).at(V3.lerp(...(k === "a" ? L1 : L2), s[k])),
    move(s, k, x, y) { const t = cam(s).along(...(k === "a" ? L1 : L2), x, y); if (t === null) return false; const v = clamp(snap(t, 1 / 12), 0, 1); if (Math.abs(v - s[k]) < 1e-9) return false; s[k] = v; return true; },
    draw(s, p) {
      const c = cam(s), P = V3.lerp(...L1, s.a), Q = V3.lerp(...L2, s.b), d = V3.sub(Q, P), l = V3.len(d), u1 = V3.sub(L1[1], L1[0]), u2 = V3.sub(L2[1], L2[0]), g = (u) => deg(Math.acos(clamp(Math.abs(V3.dot(d, u)) / (V3.len(u) * l || 1), 0, 1)));
      const g1 = g(u1), g2 = g(u2), r1 = Math.abs(g1 - 90) < 0.01, r2 = Math.abs(g2 - 90) < 0.01, done = r1 && r2, O = [0, 0, 0];
      const svg = c.poly(p, [CU.A, CU.F, CU.H], "f3a") + c.poly(p, [CU.B, CU.G, CU.D], "f3b") + c.solid(p, CU, CF, { fill: "" }) + c.seg(p, ...L1, "cv") + c.seg(p, ...L2, "cv") + c.seg(p, P, Q, "tg wide")
        + (r1 ? c.right(p, L1[1], P, Q) : "") + (r2 ? c.right(p, L2[1], Q, P) : "") + Object.keys(CU).map((k) => c.name(p, CU[k], CN[k], O, 15, "it")).join("") + c.name(p, P, "P", Q, 20) + c.name(p, Q, "Q", P, 20);
      const note = done ? `${tex("PQ")} vuông góc với cả hai đường: đó là đoạn vuông góc chung, ${nw(R`PQ = \tfrac{a}{\sqrt3} = \tfrac{4}{\sqrt3} \approx 2{,}31`)}. Nó cũng bằng khoảng cách giữa hai mặt phẳng song song ${tex("(AB'D')")} và ${tex("(BC'D)")}. Xoay hình đến khi hai mặt phẳng ấy thành hai vạch để thấy rõ.`
        : `${tex("AB'")} và ${tex("BC'")} không cắt nhau, không song song. Khi ${tex("PQ")} chưa vuông góc với cả hai đường thì vẫn còn kéo ngắn lại được. Nhìn trên giấy hai đường có vẻ cắt nhau, xoay hình sẽ thấy chúng ở xa nhau.`;
      return { svg, top: row([`PQ ${eqv(l)}`, "fA"], [R`(PQ, AB') ${eqv(g1, 0)}^\circ`], [R`(PQ, BC') ${eqv(g2, 0)}^\circ`]), note, done, ok: `Ngắn nhất khi ${tex("PQ")} vuông góc với cả hai đường.`, l };
    },
  });

  /* ---------- Hình chóp: góc và khoảng cách ---------- */
  const PY = { A: [-2, -2, 0], B: [2, -2, 0], C: [2, 2, 0], D: [-2, 2, 0] }, PF = ["ABCD", "SAB", "SBC", "SCD", "SDA"];
  addFig({
    id: "pyr11", tab: "Hình chóp", title: "Hình chóp: góc, nhị diện, khoảng cách nằm ở đâu?", grade: 11, topic: "Quan hệ vuông góc trong không gian", orbit: true,
    view: { x0: -5.5, y1: 6.5, u: 34 }, bg: "none", step: 0.5,
    state: () => ({ h: 2.5, w: "nd", yaw: 0.5, pit: 0.28 }),
    goal: (s) => ({ sc: `Kéo ${tex("S")} để góc giữa ${tex("SC")} và đáy bằng ${tex(R`45^\circ`)}.`, nd: `Kéo ${tex("S")} để góc phẳng nhị diện ${tex("[S,BC,A]")} bằng ${tex(R`45^\circ`)}.`, kc: `Kéo ${tex("S")} để ${tex("d(A,(SBC)) = 2{,}4")}.` })[s.w],
    handles: [{ k: "S", label: (s) => `Đỉnh S, SA = ${plain(s.h)}` }],
    ctrls: [{ type: "seg", id: "w", label: "Xem yếu tố nào", options: [["sc", "Góc SC, đáy"], ["nd", "Góc nhị diện"], ["kc", "Khoảng cách"]] }],
    pos: (s) => cam(s, [0, 0.4]).at([-2, -2, s.h]),
    move(s, k, x, y) { const t = cam(s, [0, 0.4]).along(PY.A, [-2, -2, 6], x, y); if (t === null) return false; const h = clamp(hut(snap(t * 6, 0.25), [4 * Math.SQRT2], 0.16), 1, 5.75); if (h === s.h) return false; s.h = h; return true; },
    draw(s, p) {
      const c = cam(s, [0, 0.4]), { h, w } = s, V = { ...PY, S: [-2, -2, h] }, { A, B, C, S } = V, O = [0, 0, h / 3];
      const a1 = deg(Math.atan(h / (4 * Math.SQRT2))), a2 = deg(Math.atan(h / 4)), sb = Math.hypot(4, h), H = V3.lerp(B, S, 16 / (sb * sb)), dA = (4 * h) / sb;
      const wed = (P, Q, R1, r, k) => { const u = V3.mul(V3.sub(P, Q), r / V3.len(V3.sub(P, Q))), v = V3.mul(V3.sub(R1, Q), r / V3.len(V3.sub(R1, Q))), g = Math.acos(clamp(V3.dot(u, v) / (r * r), -1, 1)), pts = [Q]; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(V3.add(Q, V3.add(V3.mul(u, Math.sin((1 - t) * g) / Math.sin(g)), V3.mul(v, Math.sin(t * g) / Math.sin(g))))); } return c.poly(p, pts, k); };
      let svg = "";
      if (w === "sc") svg += c.poly(p, [S, A, C], "f3a"); if (w === "nd") svg += c.poly(p, [S, A, B], "f3a"); if (w === "kc") svg += c.poly(p, [S, B, C], "f3a");
      svg += c.solid(p, V, PF, { fill: "" }) + c.right(p, S, A, B) + c.right(p, S, A, V.D);
      if (w === "sc") svg += c.seg(p, A, C, "pj wide") + c.seg(p, S, C, "tg") + wed(A, C, S, 1.1, "wa");
      if (w === "nd") svg += c.seg(p, A, B, "pj wide") + c.seg(p, S, B, "tg") + wed(A, B, S, 1, "wa") + c.right(p, A, B, C) + c.right(p, S, B, C);
      if (w === "kc") svg += c.seg(p, A, H, "tg") + c.right(p, A, H, B) + c.dot(p, H) + c.name(p, H, "H", A, 18);
      svg += Object.keys(V).map((k) => c.name(p, V[k], k, O, 17, k === "S" ? "nm" : "it")).join("");
      const val = { sc: a1, nd: a2, kc: dA }[w], done = Math.abs(val - (w === "kc" ? 2.4 : 45)) < 1e-6;
      const top = { sc: row([`SA ${eqv(h)}`], [R`${hat("SCA")} ${eqv(a1, 1)}^\circ`, "fA"]), nd: row([`SA ${eqv(h)}`], [R`${hat("SBA")} ${eqv(a2, 1)}^\circ`, "fA"]), kc: row([`SA ${eqv(h)}`], [R`d(A,(SBC)) = AH ${eqv(dA)}`, "fA"]) }[w];
      const note = { sc: `${tex(R`SA \perp (ABCD)`)} nên ${tex("AC")} là hình chiếu của ${tex("SC")} trên đáy. Góc giữa đường thẳng và mặt phẳng là góc giữa nó và hình chiếu: ${nw(R`\tan ${hat("SCA")} = \tfrac{SA}{AC}`)} với ${tex(R`AC = 4\sqrt2`)}.`,
        nd: `Cạnh chung là ${tex("BC")}. Tại ${tex("B")}, cả ${tex("AB")} (trong đáy) và ${tex("SB")} (trong mặt bên) đều vuông góc với ${tex("BC")}, nên góc phẳng nhị diện là ${tex(hat("SBA"))}. Xoay hình để nhìn dọc theo ${tex("BC")}: hai mặt phẳng thu lại thành hai cạnh của góc này.`,
        kc: `${tex(R`BC \perp (SAB)`)} nên ${tex(R`BC \perp AH`)}; thêm ${tex(R`AH \perp SB`)} thì ${tex(R`AH \perp (SBC)`)}. ${nw(R`\tfrac{1}{AH^2} = \tfrac{1}{SA^2} + \tfrac{1}{AB^2}`)} với ${tex("AB = 4")}.` }[w];
      return { svg, top, note, done, ok: { sc: `${tex(R`SA = AC = 4\sqrt2`)}.`, nd: `${tex("SA = AB = 4")}.`, kc: `${tex("SA = 3")}, tam giác ${tex("SAB")} là tam giác 3; 4; 5.` }[w] };
    },
  });

  /* ================= LỚP 12 ================= */

  /* ---------- Dấu đạo hàm và chiều đi của đồ thị ---------- */
  addFig({
    id: "deriv12", tab: "Khảo sát", title: "Dấu của đạo hàm quyết định đồ thị lên hay xuống", grade: 12, topic: "Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số",
    view: { x0: -5.5, y1: 3.7, u: 34 }, bg: "none", step: 0.2,
    state: () => ({ p: -2, q: 2, x: -3.6, a: "+" }),
    goal: () => `Kéo ${tex("M")} đến điểm cực đại của đồ thị.`,
    handles: [{ k: "M", label: (s) => `Điểm M trên đồ thị, hoành độ ${plain(s.x)}` }, { k: "p", label: (s) => `Nghiệm thứ nhất của đạo hàm, ${plain(s.p)}` }, { k: "q", label: (s) => `Nghiệm thứ hai của đạo hàm, ${plain(s.q)}` }],
    ctrls: [{ type: "seg", id: "a", label: "Dấu hệ số a", options: [["+", "a > 0"], ["-", "a < 0"]] }],
    pos: (s, k) => (k === "M" ? [s.x, cub(s).f(s.x)] : [s[k], -3.15]),
    move(s, k, x) {
      x = snap(x, 0.1);
      if (k === "p") { x = clamp(snap(x, 0.5), -4, s.q - 2); if (x === s.p) return false; s.p = x; return true; }
      if (k === "q") { x = clamp(snap(x, 0.5), s.p + 2, 4); if (x === s.q) return false; s.q = x; return true; }
      x = hut(clamp(x, -5.4, 5.4), [s.p, s.q], 0.16); if (cao(cub(s).f(x))) return false; if (x === s.x) return false; s.x = +x.toFixed(2); return true;
    },
    draw(s, p) {
      const { f, d, k } = cub(s); let n = 0; while (cao(f(s.x)) && n++ < 400) s.x += (s.x > (s.p + s.q) / 2 ? -1 : 1) * 0.05;
      const M = [s.x, f(s.x)], g = d(s.x), z = Math.abs(g) < 1e-6 || Math.abs(s.x - s.p) < 1e-6 || Math.abs(s.x - s.q) < 1e-6, up = s.a === "+", max = up ? s.p : s.q, l = 1.25 / Math.hypot(1, g), T = [[M[0] - l, M[1] - l * g], [M[0] + l, M[1] + l * g]];
      const sg = (a, b, plus) => rect(p, a, -2.75, b, -3.55, plus ? "br1" : "br2") + p.text([(a + b) / 2, -3.15], plus ? "+" : "−", 0, 6, "big wt");
      const svg = p.seg([-5.5, 0], [5.5, 0], "gd") + sg(-5.5, s.p, up) + sg(s.p, s.q, !up) + sg(s.q, 5.5, up) + p.seg([s.p, f(s.p)], [s.p, -2.75], "ds") + p.seg([s.q, f(s.q)], [s.q, -2.75], "ds")
        + curve(p, f, -5.5, 5.5, "cv", 220, -2.6, 5) + p.seg(...T, "tg") + p.seg(M, [s.x, -2.75], "pj") + p.dot([s.p, f(s.p)], "pt0", 4) + p.dot([s.q, f(s.q)], "pt0", 4) + p.name(M, "M", [M[0], M[1] - 1], 18) + p.text([0, -2.4], "Dấu của f′(x)", 0, 0, "sm");
      const note = z ? `${tex("f'(x) = 0")}: tiếp tuyến nằm ngang. ${tex("f'")} đổi dấu ${s.x === max || Math.abs(s.x - max) < 1e-6 ? `từ dương sang âm nên đây là **điểm cực đại**` : `từ âm sang dương nên đây là **điểm cực tiểu**`}.`.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
        : g > 0 ? `${tex("f'(x) > 0")}: tiếp tuyến dốc lên, hàm số đang đồng biến. Kéo hai chấm dưới dải dấu để đổi nghiệm của ${tex("f'")}, đồ thị đổi theo.` : `${tex("f'(x) < 0")}: tiếp tuyến dốc xuống, hàm số đang nghịch biến. Kéo hai chấm dưới dải dấu để đổi nghiệm của ${tex("f'")}, đồ thị đổi theo.`;
      return { svg, top: row([`x = ${dec(s.x)}`], [`f'(x) ${z ? "= 0" : eqv(g)}`, "fA"], [z ? R`\text{cực trị}` : g > 0 ? R`\text{đồng biến}` : R`\text{nghịch biến}`]), note, done: Math.abs(s.x - max) < 1e-6, ok: `Cực đại tại ${tex(`x = ${dec(max)}`)}: ${tex("f'")} đổi dấu từ ${tex("+")} sang ${tex("-")}.`, k };
    },
  });
  const cao = (y) => y > 3.3 || y < -2.4; // M ra khỏi khung hoặc chạm dải dấu
  function cub(s) { const { p, q } = s, k = ((s.a === "+" ? 1 : -1) * 19.2) / Math.pow(q - p, 3), F = (x) => k * ((x * x * x) / 3 - ((p + q) * x * x) / 2 + p * q * x), m = (F(p) + F(q)) / 2; return { k, f: (x) => F(x) - m + 0.55, d: (x) => k * (x - p) * (x - q) }; }

  /* ---------- Gấp hộp có thể tích lớn nhất ---------- */
  const KV = 9 / 128, KX = 1.05, BX = 3.6; // khung đồ thị V(x) bên phải
  addFig({
    id: "box12", tab: "Gấp hộp", title: "Gấp hộp: cắt góc bao nhiêu thì đựng được nhiều nhất?", grade: 12, topic: "Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số", orbit: true,
    view: { x0: -13, y1: 10.5, u: 15.5 }, bg: "none", step: 0.27,
    state: () => ({ x: 1, t: 0.6, yaw: 0.55, pit: 0.5 }),
    goal: () => `Kéo điểm trên đồ thị để thể tích hộp lớn nhất.`,
    handles: [{ k: "x", label: (s) => `Cạnh hình vuông cắt bỏ, x = ${plain(s.x)} cm` }],
    ctrls: [{ type: "play", id: "t", label: "Gấp hộp", back: "Trải phẳng", aria: "Gấp tấm bìa", ms: 1500 }],
    pos: (s) => [BX + s.x * KX, -5 + vol(s.x) * KV],
    move(s, k, x) { x = clamp(snap((x - BX) / KX, 0.25), 0.25, 5.75); if (x === s.x) return false; s.x = x; return true; },
    draw(s, p) {
      const { x, t } = s, b = 6 - x, V = vol(x), g = (t * PI) / 2, co = Math.cos(g), si = Math.sin(g), c = cam(s, [-5.2, -1.2 + 1.2 * (1 - t)]), k = 0.82, S = (P) => V3.mul(P, k);
      const B = [[b, b, 0], [-b, b, 0], [-b, -b, 0], [b, -b, 0]], flap = (i) => { const P = B[i], Q = B[(i + 1) % 4], m = V3.mul(V3.add(P, Q), 0.5), u = V3.mul(m, 1 / V3.len(m)), e = V3.add(V3.mul(u, x * co), [0, 0, x * si]); return [P, Q, V3.add(Q, e), V3.add(P, e)]; };
      const flaps = [0, 1, 2, 3].map(flap), order = [0, 1, 2, 3].sort((i, j) => c.depth(V3.add(flaps[i][0], flaps[i][2])) - c.depth(V3.add(flaps[j][0], flaps[j][2])));
      let svg = c.poly(p, B.map(S), "f3b ln2");
      if (t < 0.02) { const o = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; svg += o.map(([i, j]) => c.poly(p, [[i * b, j * b, 0], [i * 6, j * b, 0], [i * 6, j * 6, 0], [i * b, j * 6, 0]].map(S), "ds nf")).join(""); }
      svg += order.map((i) => c.poly(p, flaps[i].map(S), "f3w ln2")).join("");
      const gy = (v) => -5 + v * KV, f = (X) => gy(vol((X - BX) / KX));
      svg += p.seg([BX, -5], [BX + 6.9, -5], "ln2") + p.seg([BX, -5], [BX, 6.2], "ln2") + p.text([BX, 6], "V", 0, -8, "it") + p.text([BX + 6.9, -5], "x", 0, 16, "it") + p.text([BX + 6 * KX, -5], "6", 0, 16, "sm") + p.text([BX, -5], "0", -8, 6, "sm") + curve(p, f, BX, BX + 6 * KX)
        + p.seg([BX + x * KX, -5], [BX + x * KX, gy(V)], "pj") + p.seg([BX, gy(V)], [BX + x * KX, gy(V)], "pj") + p.text([BX + x * KX, -5], plain(x), 0, 16, "dg");
      const dV = (12 - 2 * x) * (12 - 6 * x), note = x === 2 ? `${nw("V'(x) = (12-2x)(12-6x) = 0")} khi ${tex("x = 2")} (loại ${tex("x = 6")}). Trước đó thể tích tăng, sau đó giảm nên ${nw(R`V_{\max} = 2\cdot8^2 = 128\text{ cm}^3`)}.`
        : `Tấm bìa vuông cạnh 12 cm, cắt bốn góc hình vuông cạnh ${tex("x")} rồi gấp lên. ${nw("V(x) = x(12-2x)^2")}. ${x < 2 ? "Hộp đang quá nông: cắt sâu thêm thì thể tích tăng" : "Hộp đang quá hẹp: cắt sâu thêm thì đáy nhỏ lại, thể tích giảm"} (${nw(`V'(${dec(x)}) = ${dec(dV)}`)}).`;
      return { svg, top: row([`x = ${dec(x)}`], [R`\text{đáy } ${dec(2 * b)} \times ${dec(2 * b)}`], [R`V = ${dec(V, 3)}\text{ cm}^3`, "fA"]), note, done: x === 2, ok: `${tex("x = 2")} cm, thể tích ${tex(R`128\text{ cm}^3`)}.` };
    },
  });
  function vol(x) { return x * (12 - 2 * x) * (12 - 2 * x); }

  /* ---------- Tổng Riemann ---------- */
  addFig({
    id: "riemann12", tab: "Tích phân", title: "Tích phân là tổng của vô số hình chữ nhật mỏng", grade: 12, topic: "Nguyên hàm và tích phân",
    view: { x0: -1, y1: 6.7, u: 34 }, bg: "axes", step: 0.5,
    state: () => ({ n: 4, b: 4, m: "l" }),
    goal: () => `Tăng số hình chữ nhật để sai số nhỏ hơn 0,2.`,
    handles: [{ k: "b", label: (s) => `Cận trên b = ${plain(s.b)}` }],
    ctrls: [{ type: "range", id: "n", label: "n", aria: "Số hình chữ nhật", min: 2, max: 80, step: 1 }, { type: "seg", id: "m", label: "Lấy chiều cao tại", options: [["l", "Mép trái"], ["r", "Mép phải"]] }],
    pos: (s) => [s.b, 0],
    move(s, k, x) { x = clamp(snap(x, 0.5), 2, 4.5); if (x === s.b) return false; s.b = x; return true; },
    draw(s, p) {
      const f = (x) => 1 + (x * x) / 4, { b } = s, n = Math.round(s.n), h = b / n, F = b + (b * b * b) / 12; let sum = 0, svg = "";
      for (let i = 0; i < n; i++) { const y = f((i + (s.m === "r" ? 1 : 0)) * h); sum += y * h; svg += rect(p, i * h, 0, (i + 1) * h, y, n > 40 ? "rc thin" : "rc"); }
      svg += curve(p, f, -1, 4.75) + p.seg([b, 0], [b, f(b)], "ds") + p.text([b, f(b)], "y = f(x)", b > 3 ? -44 : 40, -4, "it") + p.text([b, 0], "b", 15, -9, "it");
      const e = Math.abs(sum - F), note = `${tex(R`f(x) = 1 + \tfrac{x^2}{4}`)}, chia ${tex(`[0;\\,${dec(b)}]`)} thành ${n} đoạn, mỗi đoạn dựng một hình chữ nhật. Mép ${s.m === "l" ? "trái cho tổng hơi thiếu, mép phải cho tổng hơi thừa" : "phải cho tổng hơi thừa, mép trái cho tổng hơi thiếu"}; khi ${tex(R`n \to +\infty`)} cả hai cùng tiến về ${nw(R`\int_0^{${dec(b)}} f(x)\,dx ${eqv(F, 3)}`)}.`;
      return { svg, top: row([`n = ${n}`], [`S_n ${eqv(sum, 3)}`, "fP"], [R`\text{sai số } ${eqv(e, 3)}`, "fA"]), note, done: e < 0.2, ok: `Chỉ còn lệch ${tex(dec(e, 3))}. Chia càng mịn, tổng càng sát diện tích thật.` };
    },
  });

  /* ---------- Khối tròn xoay ---------- */
  const RF = (x) => (Math.sqrt(Math.max(0, x)) * (4 - x)) / 2;
  const ramp = (k) => { const a = [233, 240, 253], b = [86, 134, 226], m = a.map((v, i) => Math.round(v + (b[i] - v) * clamp(k, 0, 1))); return `rgb(${m.join(",")})`; };
  addFig({
    id: "revolve12", tab: "Tròn xoay", title: "Khối tròn xoay sinh ra khi quay hình phẳng", grade: 12, topic: "Nguyên hàm và tích phân", orbit: true,
    view: { x0: -3.05, y1: 2.35, u: 61 }, bg: "none", step: 0.2,
    state: () => ({ t: 0.35, c: 3, yaw: 0.45, pit: 0.35 }),
    goal: () => `Quay đủ một vòng, rồi kéo lát cắt đến chỗ to nhất.`,
    handles: [{ k: "c", label: (s) => `Vị trí lát cắt, x = ${plain(s.c)}` }],
    ctrls: [{ type: "play", id: "t", label: "Quay quanh Ox", back: "Quay lại", aria: "Góc quay", ms: 3200, step: 0.01 }],
    pos: (s) => cam(s).at([0, s.c - 2, 0]),
    move(s, k, x, y) { const t = cam(s).along([0, -2, 0], [0, 2, 0], x, y); if (t === null) return false; const c = clamp(hut(snap(t * 4, 0.1), [4 / 3], 0.09), 0.1, 3.9); if (c === s.c) return false; s.c = c; return true; },
    draw(s, p) {
      const c = cam(s), T = s.t * 2 * PI, P = (x, a, r = RF(x)) => [r * Math.sin(a), x - 2, r * Math.cos(a)], n = 18, m = Math.max(1, Math.round(28 * s.t)), q = [], light = [0.45, -0.35, 0.82];
      if (s.t > 0.005) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const x0 = (4 * i) / n, x1 = (4 * (i + 1)) / n, a0 = (T * j) / m, a1 = (T * (j + 1)) / m, Q = [P(x0, a0), P(x1, a0), P(x1, a1), P(x0, a1)], md = V3.mul(V3.add(P((x0 + x1) / 2, (a0 + a1) / 2), P((x0 + x1) / 2, (a0 + a1) / 2)), 0.5);
        const am = (a0 + a1) / 2, sl = (RF(x1) - RF(x0)) / (x1 - x0), nn = [Math.sin(am), -sl, Math.cos(am)], front = V3.dot(nn, c.eye) > 0, sh = Math.abs(V3.dot(nn, light)) / V3.len(nn);
        q.push([c.depth(md), Q, ramp(front ? 0.95 - 0.75 * sh : 1.05 - 0.35 * sh)]);
      }
      q.sort((a, b) => a[0] - b[0]);
      const reg = (a) => { const pts = []; for (let i = 0; i <= 40; i++) pts.push(P(i / 10, a)); return pts; }, ring = (x, r, k) => { const pts = []; for (let i = 0; i <= 40; i++) pts.push(P(x, (2 * PI * i) / 40, r)); return c.poly(p, pts, k); };
      const full = s.t >= 1, r = RF(s.c), big = Math.abs(s.c - 4 / 3) < 1e-6;
      const X0 = [0, -2.7, 0], X1 = [0, 2.8, 0], disc = (() => { const pts = [P(s.c, 0, 0)]; for (let i = 0; i <= 40; i++) pts.push(P(s.c, (T * i) / 40, r)); return c.poly(p, pts, "disc"); })();
      const svg = c.seg(p, X0, X1, "ds") + `<g stroke="#fff" stroke-opacity=".5" stroke-width=".6">${q.map(([, Q, f]) => `<path fill="${f}" fill-opacity=".86" d="M${Q.map((M) => { const [x, y] = c.at(M); return `${p.X(x)} ${p.Y(y)}`; }).join("L")}Z"/>`).join("")}</g>`
        + (full ? "" : c.poly(p, reg(T), "f3a tg1")) + c.poly(p, reg(0), full ? "nf ci" : "f3b tg1") + (s.t > 0.005 ? disc : "") + (full ? ring(s.c, r, "nf tg") : "") + c.name(p, X1, "x", [0, 0, 0.8], 16, "it") + p.text(c.at([0, -2, 0]), "O", -10, 14, "it");
      const S = PI * r * r, note = full ? `Cắt khối bằng mặt phẳng vuông góc với ${tex("Ox")} tại ${tex("x")} được hình tròn bán kính ${tex("f(x)")}, diện tích ${nw(R`S(x) = \pi f^2(x)`)}. Cộng mọi lát mỏng lại: ${nw(R`V = \pi\int_0^4 f^2(x)\,dx = \pi\int_0^4 \tfrac{x(4-x)^2}{4}dx = \tfrac{16\pi}{3}`)}.`
        : `Hình phẳng dưới đồ thị ${nw(R`f(x) = \tfrac{(4-x)\sqrt x}{2}`)} quay quanh trục ${tex("Ox")}. Mỗi điểm của đồ thị vẽ ra một đường tròn tâm nằm trên ${tex("Ox")}. Bấm nút để quay hết vòng.`;
      return { svg, top: row([R`\text{góc quay } ${Math.round(s.t * 360)}^\circ`], [`x ${eqv(s.c)}`], [R`S(x) ${eqv(S)}`, "fA"]), note, done: full && big, ok: `Lát to nhất ở ${tex(R`x = \tfrac{4}{3}`)}, nơi ${tex("f'(x) = 0")}.` };
    },
  });

  /* ---------- Mặt phẳng cắt mặt cầu ---------- */
  addFig({
    id: "sphere12", tab: "Mặt cầu", title: "Mặt phẳng và mặt cầu: cắt, tiếp xúc hay rời nhau", grade: 12, topic: "Phương pháp tọa độ trong không gian", orbit: true,
    view: { x0: -5.5, y1: 4.7, u: 34 }, bg: "none", step: 0.25,
    state: () => ({ d: 1.5, yaw: 0.5, pit: 0.3 }),
    goal: () => `Kéo ${tex("H")} dọc trục ${tex("Oz")} để mặt phẳng tiếp xúc với mặt cầu.`,
    handles: [{ k: "H", label: (s) => `Hình chiếu H của tâm trên mặt phẳng, cách tâm ${plain(s.d)}` }],
    pos: (s) => cam(s).at([0, 0, s.d]),
    move(s, k, x, y) { const t = cam(s).along([0, 0, 0], [0, 0, 4], x, y); if (t === null) return false; const d = clamp(hut(snap(t * 4, 0.25), [3], 0.15), 0, 4); if (d === s.d) return false; s.d = d; return true; },
    draw(s, p) {
      const c = cam(s), Rc = 3, { d } = s, r = Math.sqrt(Math.max(0, Rc * Rc - d * d)), O = [0, 0, 0], H = [0, 0, d];
      const ring = (z, q, a, b) => { let v = "", h = ""; const N = 72; for (let i = 0; i < N; i++) { const t0 = (2 * PI * i) / N, t1 = (2 * PI * (i + 1)) / N, P = [q * Math.cos(t0), q * Math.sin(t0), z], Q = [q * Math.cos(t1), q * Math.sin(t1), z], on = V3.dot(V3.add(P, Q), c.eye) >= 0, e = `M${[P, Q].map((M) => { const [x, y] = c.at(M); return `${p.X(x)} ${p.Y(y)}`; }).join("L")}`; if (on) v += e; else h += e; } return `<path class="${b} nf" d="${h || "M0 0"}"/><path class="${a} nf" d="${v || "M0 0"}"/>`; };
      const E = 3.9, pl = [[E, E, d], [-E, E, d], [-E, -E, d], [E, -E, d]].map((q) => V3.mul(q, 1)).map(([x, y, z]) => [x * 0.95, y * 0.95, z]);
      const K = [r, 0, d], ax = [[[5.2, 0, 0], "x"], [[0, 5, 0], "y"], [[0, 0, 4.6], "z"]];
      const svg = p.circle([0, 0], Rc, "ball") + ax.map(([A, t]) => c.seg(p, O, A, "ln2") + c.name(p, A, t, O, 11, "it")).join("") + ring(0, Rc, "ci", "cih") + c.poly(p, pl, "pln") + (r > 0 ? c.poly(p, Array.from({ length: 48 }, (_, i) => [r * Math.cos((i * PI) / 24), r * Math.sin((i * PI) / 24), d]), "f3a") + ring(d, r, "tg", "pj wide") : "")
        + c.seg(p, O, H, "tg1") + (r > 0.3 ? c.seg(p, H, K, "ds") + c.seg(p, O, K, "ds") + (d > 0.3 ? c.right(p, O, H, K) : "") + p.text(G.mid(c.at(H), c.at(K)), "r", 0, -6, "it") + (d ? p.text(G.mid(c.at(O), c.at(K)), "R", -4, 14, "it") : "") : "") + c.dot(p, O, "pt0", 3.5) + p.text(c.at(O), "I", 11, 14, "it") + p.text(c.at(H), "H", 15, -10, "nm");
      const note = d > Rc ? `${tex("d > R")}: mọi điểm của mặt phẳng đều cách tâm xa hơn bán kính nên không có điểm chung.` : d === Rc ? `${tex("d = R")}: mặt phẳng ${tex("z = 3")} chỉ chạm mặt cầu tại ${tex("H(0;0;3)")}, và ${tex(R`IH \perp (P)`)}. Muốn tìm tiếp điểm, viết đường thẳng qua tâm theo vectơ pháp tuyến rồi cho cắt ${tex("(P)")}.`
        : `${tex("d < R")}: giao tuyến là đường tròn tâm ${tex("H")}. Tam giác vuông ${tex("IHK")} cho ${nw(R`r = \sqrt{R^2 - d^2} = \sqrt{9 - ${dec(d * d, 4)}} ${eqv(r)}`)}.${d === 0 ? " Mặt phẳng đi qua tâm cho đường tròn lớn nhất." : ""}`;
      return { svg, top: row(["x^2+y^2+z^2 = 9", "fP"], [`(P):\\ z = ${dec(d)}`, "fA"], [r > 0 ? `r ${eqv(r)}` : d === Rc ? R`\text{tiếp xúc}` : R`\text{không cắt}`]), note, done: d === Rc, ok: `Tiếp xúc khi ${tex("d(I,(P)) = R = 3")}.` };
    },
  });

  /* ---------- Mặt phẳng theo đoạn chắn và vectơ pháp tuyến ---------- */
  addFig({
    id: "plane12", tab: "Mặt phẳng Oxyz", title: "Mặt phẳng trong Oxyz và vectơ pháp tuyến", grade: 12, topic: "Phương pháp tọa độ trong không gian", orbit: true,
    view: { x0: -4.6, y1: 6.25, u: 34 }, bg: "none", step: 0.6,
    state: () => ({ a: 4, b: 5, c: 3, yaw: 0.5, pit: 0.26 }),
    goal: () => `Kéo ${tex("A")}, ${tex("B")}, ${tex("C")} để khoảng cách từ ${tex("O")} đến mặt phẳng đúng bằng 2.`,
    handles: ["a", "b", "c"].map((k) => ({ k, label: (s) => `Điểm ${k.toUpperCase()} trên trục, cách O ${s[k]}` })),
    pos: (s, k) => cam(s, PO).at(AX(s)[k]),
    move(s, k, x, y) { const e = { a: [6, 0, 0], b: [0, 6, 0], c: [0, 0, 6] }[k], t = cam(s, PO).along([0, 0, 0], e, x, y); if (t === null) return false; const v = clamp(Math.round(t * 6), 1, 6); if (v === s[k]) return false; s[k] = v; return true; },
    draw(s, p) {
      const c = cam(s, PO), { a, b, c: z } = s, P = AX(s), O = [0, 0, 0], n0 = [b * z, a * z, a * b], g = gcd(gcd(n0[0], n0[1]), n0[2]), n = n0.map((v) => v / g), D = (a * b * z) / g, L = V3.len(n), d = D / L, H = V3.mul(n, D / (L * L)), N = V3.add(H, V3.mul(n, 1.7 / L));
      const mono = (v, t) => (v === 1 ? "" : v) + t, ax = [[[6.6, 0, 0], "x"], [[0, 6.4, 0], "y"], [[0, 0, 6.15], "z"]];
      const svg = ax.map(([A, t]) => c.seg(p, O, A, "ln2") + c.name(p, A, t, O, 11, "it")).join("") + c.poly(p, [P.a, P.b, P.c], "f3a") + c.poly(p, [P.a, P.b, P.c], "ln nf") + c.seg(p, O, H, "pj wide") + c.seg(p, H, N, "tg wide") + arrow3(p, c, H, N) + c.dot(p, H, "pt0", 4) + (d > 0.7 ? c.right(p, O, H, P.c, 0.28) : "")
        + p.text(c.at(N), "n", 13, 2, "nm") + p.text(c.at(H), "H", 13, 14, "it") + ["a", "b", "c"].map((k) => c.name(p, P[k], k.toUpperCase(), k === "c" ? [0, 0.7, 0] : [0, 0, 1], 19)).join("") + p.text(c.at(O), "O", -11, -4, "it");
      const ok = Math.abs(d - 2) < 1e-9;
      return { svg, top: row([`${mono(n[0], "x")} + ${mono(n[1], "y")} + ${mono(n[2], "z")} - ${D} = 0`, "fA"], [`OH ${eqv(d)}`]), note: `Theo đoạn chắn: ${nw(R`\tfrac{x}{${a}} + \tfrac{y}{${b}} + \tfrac{z}{${z}} = 1`)}. Quy đồng ra phương trình tổng quát, các hệ số là toạ độ vectơ pháp tuyến ${nw(R`\vec n = (${n.join(";\\,")})`)}, luôn vuông góc với mặt phẳng dù xoay thế nào. ${nw(R`d(O,(ABC)) = \tfrac{${D}}{\sqrt{${n.map((v) => v * v).join("+")}}} ${eqv(d)}`)}.`, done: ok, ok: `${tex(R`\tfrac{1}{OH^2} = \tfrac{1}{${a}^2} + \tfrac{1}{${b}^2} + \tfrac{1}{${z}^2} = \tfrac{1}{4}`)}.`, d, H, n, D };
    },
  });
  const PO = [0.3, 0.1];
  function AX(s) { return { a: [s.a, 0, 0], b: [0, s.b, 0], c: [0, 0, s.c] }; }
  function arrow3(p, c, A, B) { const a = c.at(A), b = c.at(B), d = G.sub(b, a), l = Math.hypot(...d); if (l < 0.15) return ""; const u = [d[0] / l, d[1] / l], q = 0.3; return p.poly([[b[0] + u[0] * 0.12, b[1] + u[1] * 0.12], [b[0] - u[0] * q - u[1] * 0.15, b[1] - u[1] * q + u[0] * 0.15], [b[0] - u[0] * q + u[1] * 0.15, b[1] - u[1] * q - u[0] * 0.15]], "fl"); }

  /* ---------- Bayes: 1000 người đi xét nghiệm ---------- */
  addFig({
    id: "bayes12", tab: "Xét nghiệm", title: "Dương tính thì bao nhiêu phần trăm là có bệnh?", grade: 12, topic: "Xác suất có điều kiện",
    view: { x0: 0, y1: 272 / 34, u: 34 }, bg: "none", step: 1,
    state: () => ({ p: 2, se: 95, fp: 8 }),
    goal: () => `Chỉnh các thanh để người dương tính có ít nhất 50% khả năng mắc bệnh.`,
    handles: [], pos: () => [0, 0], move: () => false,
    ctrls: [{ type: "range", id: "p", label: "Tỉ lệ mắc", words: true, min: 1, max: 30, step: 1, show: (v) => `${v}%` }, { type: "range", id: "se", label: "Bắt đúng", words: true, aria: "Tỉ lệ dương tính ở người có bệnh", min: 50, max: 100, step: 1, show: (v) => `${v}%` }, { type: "range", id: "fp", label: "Báo nhầm", words: true, aria: "Tỉ lệ dương tính ở người không có bệnh", min: 1, max: 20, step: 1, show: (v) => `${v}%` }],
    draw(s) {
      const N = 1000, D = s.p * 10, tp = (D * s.se) / 100, fp = ((N - D) * s.fp) / 100, P = tp / (tp + fp), a = Math.round(tp), b = Math.round(fp), cell = 9, X0 = 7, cols = 40;
      // Xếp 1000 ô: có bệnh và dương tính, có bệnh mà âm tính, không bệnh mà dương tính, không bệnh và âm tính
      const cls = [["pA", a], ["pB", D - a], ["pC", b], ["pD", N - D - b]]; let i = 0, svg = "";
      for (const [k, n] of cls) { let d = ""; for (let j = 0; j < n; j++, i++) { const x = X0 + (i % cols) * cell, y = 6 + Math.floor(i / cols) * cell; d += `M${x} ${y}h7v7h-7z`; } if (d) svg += `<path class="${k}" d="${d}"/>`; }
      const W1 = 360, w = W1 * P; svg += `<rect class="pA" x="${X0}" y="242" width="${w.toFixed(1)}" height="16"/><rect class="pC" x="${(X0 + w).toFixed(1)}" y="242" width="${(W1 - w).toFixed(1)}" height="16"/>`;
      const pc = P * 100;
      const note = `<span class="lg pA"></span> có bệnh, dương tính: ${a} người. <span class="lg pC"></span> không bệnh nhưng bị báo nhầm: ${b} người. Thanh dưới hình gom riêng những người dương tính. ${nw(R`P(B\mid +) = \tfrac{${dec(s.p / 100)}\cdot${dec(s.se / 100)}}{${dec(s.p / 100)}\cdot${dec(s.se / 100)} + ${dec(1 - s.p / 100)}\cdot${dec(s.fp / 100)}} ${eqv(P, 3)}`)}. ${pc < 50 ? "Bệnh hiếm thì nhóm bị báo nhầm rất đông, nên dương tính chưa chắc đã mắc bệnh." : "Bệnh phổ biến hơn hoặc xét nghiệm ít báo nhầm hơn thì kết quả dương tính đáng tin hơn."}`;
      return { svg, top: row([R`P(+\mid B) = ${s.se}\%`], [R`P(B\mid +) ${eqv(pc, 1)}\%`, "fA"]), note, done: pc >= 50, ok: `${tex(R`P(B\mid +) ${eqv(pc, 0)}\%`)}. Để ý thanh Báo nhầm ảnh hưởng mạnh nhất.` };
    },
  });
})();
