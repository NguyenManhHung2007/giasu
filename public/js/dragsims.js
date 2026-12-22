/* Mô phỏng kéo thả mới (dùng khung ở dragfig.js), bám các chương SGK Toán Kết nối tri thức.
   Hình nào có mặt ở đầu trang chủ: xem HERO trong heroplot.js. */
(function () {
  const { addFig, tex, dec, eqv, plain, clamp, G } = window.FIGKIT;
  const R = String.raw;
  const hat = (x) => R`\widehat{${x}}`;
  const row = (...a) => a.map(([t, c = ""]) => `<span class="${c}">${tex(t)}</span>`).join("");
  const nw = (t) => `<span class="eq">${tex(t)}</span>`;
  const snap = (v, k) => Math.round(v / k) * k;

  /* ---------- Lớp 9: hai tiếp tuyến cắt nhau ---------- */
  addFig({
    id: "tangent", tab: "Tiếp tuyến", title: "Hai tiếp tuyến cắt nhau", grade: 9, topic: "Đường tròn",
    view: { x0: -3.3, y1: 4, u: 34 }, bg: "grid", step: 0.2,
    state: () => ({ M: [5.4, 1.2], R: 2 }),
    goal: () => `Kéo ${tex("M")} để tam giác ${tex("MAB")} đều.`,
    handles: [{ k: "M", label: (s) => `Điểm M, cách tâm O ${plain(Math.hypot(...s.M))}` }],
    ctrls: [{ type: "range", id: "R", label: "R", aria: "Bán kính R", min: 1.5, max: 2.5, step: 0.25 }],
    pos: (s) => s.M,
    move(s, k, x, y) {
      x = snap(clamp(x, -3, 7.4), 0.1); y = snap(clamp(y, -3.7, 3.7), 0.1);
      const d = Math.hypot(x, y); if (d < s.R + 0.35) return false;
      // Hút vào hai vị trí hay gặp trong đề: OM = 2R (tam giác MAB đều), OM = R√2 (MAOB là hình vuông)
      const z = [2 * s.R, s.R * Math.SQRT2].find((v) => Math.abs(v - d) < 0.12) || d;
      s.M = [(x * z) / d, (y * z) / d]; return true;
    },
    draw(s, p) {
      const { M } = s, r = s.R; let d = Math.hypot(...M);
      if (d < r + 0.35) { s.M = M.map((v) => (v * (r + 0.35)) / d); d = r + 0.35; }
      const O = [0, 0], [mx, my] = s.M, k = (r * r) / (d * d), w = (r * Math.sqrt(d * d - r * r)) / (d * d);
      const A = [k * mx - w * my, k * my + w * mx], B = [k * mx + w * my, k * my - w * mx], H = [k * mx, k * my];
      const ma = Math.sqrt(d * d - r * r), am = (2 * Math.asin(r / d) * 180) / Math.PI;
      const eq = Math.abs(d - 2 * r) < 1e-6, sqr = Math.abs(d - r * Math.SQRT2) < 1e-6;
      const svg = p.poly([s.M, A, B], "fa") + p.circle(O, r, "cv") + p.wedge(A, s.M, B, 0.7, "wa")
        + p.seg(O, s.M, "ds") + p.seg(O, A) + p.seg(O, B) + p.seg(A, B, "ln2") + p.seg(s.M, A, "tg") + p.seg(s.M, B, "tg")
        + p.right(O, A, s.M) + p.right(O, B, s.M) + p.right(A, H, s.M, 7) + p.tick(s.M, A) + p.tick(s.M, B)
        + p.dot(O, "pt0", 3.5) + p.dot(H, "pt0", 3) + p.dot(A) + p.dot(B)
        + p.name(A, "A", O) + p.name(B, "B", O) + p.name(O, "O", s.M, 15, "it") + p.name(s.M, "M", O, 19, "it")
        + p.text(H, "H", (mx / d) * 13 + (my / d) * 12, (-my / d) * 13 + (mx / d) * 12 + 5, "it");
      let note = `${tex("OA \\perp MA")} nên ${nw("MA^2 = OM^2 - R^2")}. ${tex("OM")} là đường trung trực của ${tex("AB")}, cắt ${tex("AB")} tại ${tex("H")}: ${nw(`OH \\cdot OM = R^2 = ${dec(r * r, 4)}`)}.`;
      if (eq) note = `${nw(R`\sin ${hat("AMO")} = \dfrac{R}{OM} = \dfrac{1}{2}`)} nên ${nw(R`${hat("AMO")} = 30^\circ,\ ${hat("AMB")} = 60^\circ`)}. Tam giác ${tex("MAB")} cân tại ${tex("M")} có góc ${tex(R`60^\circ`)} nên đều.`;
      else if (sqr) note = `${nw(R`OM = R\sqrt{2}`)} nên ${nw("MA = R = OA")}. Tứ giác ${tex("MAOB")} có ba góc vuông và hai cạnh kề bằng nhau: đó là hình vuông.`;
      return { svg, top: row([`OM ${eqv(d)}`], [`MA = MB ${eqv(ma)}`, "fP"], [`${hat("AMB")} ${eqv(am, 0)}^\\circ`, "fA"]), note, done: eq, ok: `Đều rồi: ${tex("OM = 2R")}.` };
    },
  });

  /* ---------- Lớp 9: tứ giác nội tiếp ---------- */
  const RC = 3;
  const onC = (a) => [RC * Math.cos((a * Math.PI) / 180), RC * Math.sin((a * Math.PI) / 180)];
  const convex = (Q) => { const s = Q.map((P, i) => { const A = Q[(i + 1) % 4], B = Q[(i + 2) % 4]; return G.cross(G.sub(A, P), G.sub(B, A)); }); return s.every((v) => v < -0.9) || s.every((v) => v > 0.9); };
  addFig({
    id: "cyclic", tab: "Tứ giác nội tiếp", title: "Tứ giác nội tiếp: tổng hai góc đối", grade: 9, topic: "Đường tròn ngoại tiếp và nội tiếp",
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "grid", step: 0.2,
    state: () => ({ A: onC(205), B: onC(105), C: onC(-15), D: [0.8, -1.7] }),
    goal: () => `Kéo ${tex("D")} lên đường tròn rồi xem tổng ${tex(`${hat("B")} + ${hat("D")}`)}.`,
    handles: ["A", "B", "C", "D"].map((k) => ({ k, label: (s) => (k === "D" ? "Điểm D, kéo tự do" : `Điểm ${k} trên đường tròn`) })),
    pos: (s, k) => s[k],
    move(s, k, x, y) {
      let N;
      const d = Math.hypot(x, y) || 1;
      if (k !== "D") N = onC(snap((Math.atan2(y, x) * 180) / Math.PI, 1));
      else { N = [clamp(x, -5, 5), clamp(y, -3.75, 3.75)]; const z = Math.hypot(...N); if (Math.abs(z - RC) < 0.18) N = N.map((v) => (v * RC) / z); }
      const t = { ...s, [k]: N };
      if (d < 0.05 || !convex([t.A, t.B, t.C, t.D])) return false;
      s[k] = N; return true;
    },
    draw(s, p) {
      const { A, B, C, D } = s, O = [0, 0], r = Math.hypot(...D), on = Math.abs(r - RC) < 1e-6;
      const b = Math.round(G.ang(A, B, C)), sum = on ? 180 : Math.round(G.ang(A, B, C) + G.ang(C, D, A)), d = sum - b;
      const svg = p.circle(O, RC, "cv") + p.poly([A, B, C, D], "fa") + p.wedge(A, B, C, 0.8, "wb") + p.wedge(C, D, A, 0.8, "wa")
        + p.poly([A, B, C, D], "ln nf") + p.dot(O, "pt0", 3) + p.text(O, "O", 10, -4, "it")
        + ["A", "B", "C"].map((k) => p.name(s[k], k, O, 20)).join("") + p.name(D, "D", B, 20)
        + p.text(p1(B, A, C, 1.25), `${b}°`, 0, 5, "dg") + p.text(p1(D, A, C, 1.25), `${d}°`, 0, 5, "dg");
      let note;
      if (on) note = `Hai góc nội tiếp ${tex(hat("B"))} và ${tex(hat("D"))} chắn hai cung ghép lại thành cả đường tròn, nên ${nw(R`${hat("B")} + ${hat("D")} = \tfrac{1}{2} \cdot 360^\circ = 180^\circ`)}. Kéo tiếp các đỉnh, tổng vẫn không đổi.`;
      else if (r < RC) note = `${tex("D")} nằm trong đường tròn: tổng hai góc đối lớn hơn ${tex(R`180^\circ`)}. Tứ giác ${tex("ABCD")} chưa nội tiếp.`;
      else note = `${tex("D")} nằm ngoài đường tròn: tổng hai góc đối nhỏ hơn ${tex(R`180^\circ`)}. Tứ giác ${tex("ABCD")} chưa nội tiếp.`;
      return { svg, top: row([R`${hat("B")} = ${b}^\circ`, "fP"], [R`${hat("D")} = ${d}^\circ`, "fA"], [R`${hat("B")} + ${hat("D")} = ${sum}^\circ`]), note, done: on, ok: `${tex("ABCD")} nội tiếp, tổng đúng ${tex(R`180^\circ`)}.` };
    },
  });
  function p1(Q, P, S, r) { const n = (V) => { const d = G.sub(V, Q), l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }, a = n(P), b = n(S), m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m) || 1; return [Q[0] + (m[0] / l) * r, Q[1] + (m[1] / l) * r]; }

  /* ---------- Lớp 8: định lí Pythagore bằng cách xếp hình ---------- */
  const S = 7, ease = (t) => t * t * (3 - 2 * t), part = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
  addFig({
    id: "pytha", tab: "Pythagore", title: "Định lí Pythagore: xếp lại bốn tam giác", grade: 8, topic: "Tam giác đồng dạng",
    view: { x0: -0.65, y1: 7.35, u: 34 }, bg: "none", step: 0.5,
    state: () => ({ a: 3, t: 0 }),
    goal: () => `Vì sao ${tex("a^2 + b^2 = c^2")}? Bấm Xếp lại.`,
    handles: [{ k: "a", label: (s) => `Điểm chia cạnh, a = ${plain(s.a)}, b = ${plain(S - s.a)}` }],
    ctrls: [{ type: "play", id: "t", label: "Xếp lại", back: "Trả về", aria: "Xếp lại bốn tam giác" }],
    pos: (s) => [s.a, 0],
    move(s, k, x) { x = clamp(snap(x, 0.5), 1.5, 5.5); if (x === s.a) return false; s.a = x; return true; },
    draw(s, p) {
      const { a, t } = s, b = S - a, c2 = a * a + b * b, c = Math.sqrt(c2);
      // Bốn tam giác bằng nhau; ba hình trượt lần lượt nên không bao giờ chồng lên nhau
      const m3 = part(t, 0, 0.46), m4 = part(t, 0.46, 0.76), m2 = part(t, 0.76, 1);
      const sh = (Ps, dx, dy) => Ps.map(([x, y]) => [x + dx, y + dy]);
      const T = [
        [[0, 0], [a, 0], [0, b]],
        sh([[S, 0], [S, a], [a, 0]], 0, b * m2),
        sh([[S, S], [b, S], [S, a]], -b * m3, -a * m3),
        sh([[0, S], [0, b], [b, S]], a * m4, 0),
      ];
      const tx = (P, h, c = "sqt") => p.text(P, h, 0, 7, c);
      const sup = (v) => `${v}<tspan dy="-9" font-size="14" font-style="normal">2</tspan>`;
      let lab = "";
      if (t === 0) lab = tx([S / 2, S / 2], sup("c")) + p.text([a / 2, 0], "a", 0, 15, "it") + p.text([(a + S) / 2, 0], "b", 0, 15, "it")
        + p.text([0, b / 2], "b", -10, 5, "it") + p.text([0, (b + S) / 2], "a", -10, 5, "it") + p.text([(a + 0) / 2, b / 2], "c", 9, -3, "it");
      if (t === 1) lab = tx([a / 2, b + a / 2], sup("a")) + tx([a + b / 2, b / 2], sup("b")) + p.text([a / 2, 0], "a", 0, 15, "it") + p.text([(a + S) / 2, 0], "b", 0, 15, "it")
        + p.text([0, b / 2], "b", -10, 5, "it") + p.text([0, (b + S) / 2], "a", -10, 5, "it");
      const X = 7.55, side = (y, h, c) => `<text class="${c}" x="${p.X(X)}" y="${p.Y(y)}">${h}</text>`;
      const svg = p.poly([[0, 0], [S, 0], [S, S], [0, S]], "em") + T.map((q) => p.poly(q, "tri")).join("") + lab
        + side(4.55, "Phần trống", "sm") + (t === 1 ? side(3.75, `${plain(a * a)} + ${plain(b * b)}`, "big") + side(2.95, `= ${plain(c2)}`, "big") : side(3.75, plain(c2), "big"));
      let note;
      if (t === 0) note = `Hình vuông cạnh ${nw(`a + b = ${S}`)} chứa bốn tam giác vuông bằng nhau, chừa ở giữa một hình vuông cạnh ${tex("c")}. Kéo điểm tròn để đổi ${tex("a")}, ${tex("b")}.`;
      else if (t < 1) note = `Bốn tam giác chỉ trượt đi, không đổi kích thước, nên diện tích phần trống giữ nguyên.`;
      else note = `Phần trống giờ là hai hình vuông cạnh ${tex("a")} và ${tex("b")}, nên ${nw(`c^2 = a^2 + b^2 = ${dec(a * a)} + ${dec(b * b)} = ${dec(c2)}`)}, suy ra ${nw(`c ${eqv(c)}`)}.`;
      return { svg, top: row([`a = ${dec(a)}`], [`b = ${dec(b)}`], [`c ${eqv(c)}`, "fA"]), note, done: t === 1, ok: `Cùng một phần trống: ${tex("c^2 = a^2 + b^2")}.` };
    },
  });

  /* ---------- Lớp 7: tổng ba góc của tam giác ---------- */
  const okTri = (A, B, C, min = 22) => Math.abs(G.cross(G.sub(B, A), G.sub(C, A))) >= 5 && Math.min(G.ang(B, A, C), G.ang(A, B, C), G.ang(A, C, B)) >= min;
  const V3 = ["A", "B", "C"].map((k) => ({ k, label: (s) => `Đỉnh ${k}(${plain(s[k][0])}; ${plain(s[k][1])})` }));
  const mv3 = (x0, x1, y0, y1, k0) => function (s, k, x, y) {
    const N = [clamp(snap(x, k0), x0, x1), clamp(snap(y, k0), y0, y1)], t = { ...s, [k]: N };
    if ((N[0] === s[k][0] && N[1] === s[k][1]) || !okTri(t.A, t.B, t.C)) return false;
    s[k] = N; return true;
  };
  addFig({
    id: "corners", tab: "Ba góc", title: "Tổng ba góc của tam giác", grade: 7, topic: "Tam giác bằng nhau",
    view: { x0: -0.5, y1: 6.7, u: 34 }, bg: "grid", step: 0.5,
    state: () => ({ A: [4, 5], B: [1, 0.5], C: [9, 0.5], t: 0 }),
    goal: () => `Ghép ba góc của tam giác lại thì được góc gì?`,
    handles: V3, pos: (s, k) => s[k], move: mv3(0, 10, -0.5, 6, 0.5),
    ctrls: [{ type: "play", id: "t", label: "Ghép góc", back: "Trả về", aria: "Ghép ba góc" }],
    draw(s, p) {
      const { A, B, C, t } = s, M = G.mid(A, B), N = G.mid(A, C), O = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
      const a = Math.round(G.ang(B, A, C)), b = Math.round(G.ang(A, B, C)), c = 180 - a - b;
      const r = Math.min(1.15, G.len(A, B) / 2.4, G.len(A, C) / 2.4, G.len(B, C) / 2.4);
      const sg = Math.sign(G.cross(G.sub(B, A), G.sub(C, A))) || 1; // chiều quay để góc đi vòng phía ngoài tam giác
      const q = ease(t), rotT = (P, K, dg) => { const z = (dg * Math.PI) / 180, d = G.sub(P, K); return [K[0] + d[0] * Math.cos(z) - d[1] * Math.sin(z), K[1] + d[0] * Math.sin(z) + d[1] * Math.cos(z)]; };
      const mv = (P, Q, S, K, dg, cl) => p.wedge(rotT(P, K, dg), rotT(Q, K, dg), rotT(S, K, dg), r, cl);
      const far = (dir) => { const d = G.sub(C, B), l = Math.hypot(...d); return [A[0] + (dir * d[0] * 3.1) / l, A[1] + (dir * d[1] * 3.1) / l]; };
      const x = far(-1), y = far(1), deg = (Q, P, S, K, dg, v) => { const m = rotT(p1(Q, P, S, r + 0.42), K, dg); return p.text(m, `${v}°`, 0, 5, "dg"); };
      const svg = p.line(A, [A[0] + C[0] - B[0], A[1] + C[1] - B[1]], "ds") + (t > 0 ? p.wedge(A, B, C, r, "wg") + p.wedge(A, C, B, r, "wg") : "")
        + p.wedge(B, A, C, r, "wa") + mv(A, B, C, M, -180 * q * sg, "wb") + mv(A, C, B, N, 180 * q * sg, "wc")
        + p.poly([A, B, C], "ln nf") + p.text(x, "x", 0, -7, "it") + p.text(y, "y", 0, -7, "it")
        + p.name(A, "A", O, 21) + p.name(B, "B", O, 21) + p.name(C, "C", O, 21)
        + deg(A, B, C, A, 0, a) + deg(B, A, C, M, -180 * q * sg, b) + deg(C, A, B, N, 180 * q * sg, c);
      const note = t < 1
        ? `Qua ${tex("A")} kẻ ${nw(R`xy \parallel BC`)}. Đưa góc ${tex("B")} và góc ${tex("C")} lên đỉnh ${tex("A")}, đặt sát hai bên góc ${tex("A")}. Kéo các đỉnh để thử với tam giác khác.`
        : `${nw(R`${hat("B")} = ${hat("xAB")},\ ${hat("C")} = ${hat("yAC")}`)} (so le trong, ${nw(R`xy \parallel BC`)}). Ba góc ghép thành góc bẹt nên ${nw(R`${hat("A")} + ${hat("B")} + ${hat("C")} = ${a}^\circ + ${b}^\circ + ${c}^\circ = 180^\circ`)}.`;
      return { svg, top: row([R`${hat("A")} = ${a}^\circ`, "fA"], [R`${hat("B")} = ${b}^\circ`, "fP"], [R`${hat("C")} = ${c}^\circ`]), note, done: t === 1, ok: `Góc bẹt, đúng ${tex(R`180^\circ`)}.` };
    },
  });

  /* ---------- Lớp 7: các đường đồng quy trong tam giác ---------- */
  const isoA = (s) => Math.abs(G.len(s.A, s.B) - G.len(s.A, s.C)) < 1e-9;
  const rightAt = (s) => ["A", "B", "C"].find((k) => { const [P, Q] = ["A", "B", "C"].filter((z) => z !== k); return Math.abs(G.dot(G.sub(s[P], s[k]), G.sub(s[Q], s[k]))) < 1e-9; });
  const cross2 = (P, Q, U, V) => { const d = G.sub(Q, P), e = G.sub(V, U), k = G.cross(G.sub(U, P), e) / G.cross(d, e); return [P[0] + d[0] * k, P[1] + d[1] * k]; };
  addFig({
    id: "centers", tab: "Đường đồng quy", title: "Trọng tâm, trực tâm và các đường đồng quy", grade: 7, topic: "Quan hệ giữa các yếu tố trong một tam giác",
    view: { x0: -1.5, y1: 7, u: 34 }, bg: "grid", step: 1,
    state: () => ({ A: [2, 6], B: [0, 0], C: [8, 0], kind: "med" }),
    goal: (s) => ({
      med: `Kéo ${tex("A")} để trung tuyến ${tex("AM")} vuông góc với ${tex("BC")}.`,
      bis: `Kéo ${tex("A")} để phân giác ${tex("AD")} đi qua trung điểm của ${tex("BC")}.`,
      per: `Kéo để điểm ${tex("O")} nằm đúng trên một cạnh.`,
      alt: `Kéo để trực tâm ${tex("H")} trùng với một đỉnh.`,
    }[s.kind]),
    handles: V3, pos: (s, k) => s[k], move: mv3(-1, 9, -1, 6, 1),
    ctrls: [{ type: "seg", id: "kind", label: "Chọn loại đường", options: [["med", "Trung tuyến"], ["bis", "Phân giác"], ["per", "Trung trực"], ["alt", "Đường cao"]] }],
    draw(s, p) {
      const { A, B, C, kind } = s, la = G.len(B, C), lb = G.len(A, C), lc = G.len(A, B), cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
      const tri = p.poly([A, B, C], "fb0") , names = p.name(A, "A", cen, 21) + p.name(B, "B", cen, 21) + p.name(C, "C", cen, 21);
      const mA = G.mid(B, C), mB = G.mid(A, C), mC = G.mid(A, B);
      let svg = "", K, note, top, done, ok;
      if (kind === "med") {
        K = cen; const am = G.len(A, mA);
        svg = p.seg(A, mA, "cv") + p.seg(B, mB, "cv") + p.seg(C, mC, "cv") + p.tick(B, mA) + p.tick(mA, C) + p.tick(A, mB, 2) + p.tick(mB, C, 2) + p.tick(A, mC, 3) + p.tick(mC, B, 3)
          + p.dot(mA, "pt0", 3.5) + p.dot(mB, "pt0", 3.5) + p.dot(mC, "pt0", 3.5) + p.name(mA, "M", A, 15, "it") + p.name(mB, "N", B, 15, "it") + p.name(mC, "P", C, 15, "it");
        done = isoA(s); ok = `Khi đó ${tex("AB = AC")}, tam giác cân tại ${tex("A")}.`;
        top = row([`AM ${eqv(am)}`, "fP"], [`AG ${eqv((am * 2) / 3)}`, "fA"], [`GM ${eqv(am / 3)}`]);
        note = `Ba đường trung tuyến cùng đi qua trọng tâm ${tex("G")}. Kéo các đỉnh thế nào thì vẫn có ${nw(R`AG = \tfrac{2}{3} AM`)}, tương tự với ${tex("BN")} và ${tex("CP")}.` + (done ? ` Lúc này ${tex("AM")} vừa là trung tuyến vừa là đường cao.` : "");
      }
      if (kind === "bis") {
        K = [(la * A[0] + lb * B[0] + lc * C[0]) / (la + lb + lc), (la * A[1] + lb * B[1] + lc * C[1]) / (la + lb + lc)];
        const D = cross2(A, K, B, C), E = cross2(B, K, A, C), F = cross2(C, K, A, B), fa = G.foot(K, B, C), fb = G.foot(K, A, C), fc = G.foot(K, A, B), r = G.len(K, fa);
        svg = p.circle(K, r, "ci") + p.seg(A, D, "cv") + p.seg(B, E, "cv") + p.seg(C, F, "cv") + [fa, fb, fc].map((f) => p.seg(K, f, "pj")).join("") + p.right(K, fa, C, 7) + p.right(K, fb, C, 7) + p.right(K, fc, A, 7)
          + p.dot(D, "pt0", 3.5) + p.name(D, "D", A, 15, "it");
        done = isoA(s); ok = `Khi đó ${tex("AB = AC")}, tam giác cân tại ${tex("A")}.`;
        top = `<span class="fA">${tex("I")} cách mỗi cạnh ${tex(eqv(r))}</span>` + row([`${hat("BAD")} = ${hat("DAC")} ${eqv(G.ang(B, A, C) / 2, 1)}^\\circ`, "fP"]);
        note = `Ba đường phân giác cùng đi qua điểm ${tex("I")}. Điểm ${tex("I")} cách đều ba cạnh, nên có đường tròn tâm ${tex("I")} chạm cả ba cạnh.`;
      }
      if (kind === "per") {
        const pa = [mA[0] + (C[1] - B[1]), mA[1] - (C[0] - B[0])], pb = [mB[0] + (C[1] - A[1]), mB[1] - (C[0] - A[0])], pc = [mC[0] + (B[1] - A[1]), mC[1] - (B[0] - A[0])];
        K = cross2(mA, pa, mB, pb); const r = G.len(K, A), rt = rightAt(s);
        svg = p.circle(K, r, "ci") + p.line(mA, pa, "cv") + p.line(mB, pb, "cv") + p.line(mC, pc, "cv") + [A, B, C].map((v) => p.seg(K, v, "pj")).join("") + p.right(C, mA, pa, 7) + p.right(C, mB, pb, 7) + p.right(B, mC, pc, 7);
        done = !!rt; ok = rt ? `Tam giác vuông tại ${tex(rt)}, ${tex("O")} là trung điểm cạnh huyền.` : "";
        top = row([`OA = OB = OC ${eqv(r)}`, "fA"]);
        note = `Ba đường trung trực cùng đi qua điểm ${tex("O")}. Điểm ${tex("O")} cách đều ba đỉnh, nên đường tròn tâm ${tex("O")} đi qua ${tex("A")} cũng đi qua ${tex("B")} và ${tex("C")}.`;
      }
      if (kind === "alt") {
        const fa = G.foot(A, B, C), fb = G.foot(B, A, C), fc = G.foot(C, A, B), rt = rightAt(s);
        K = rt ? s[rt] : cross2(A, fa, B, fb);
        const ex = [[B, C, fa], [A, C, fb], [A, B, fc]].map(([P, Q, f]) => p.line(P, Q, "ds")).join("");
        svg = ex + p.line(A, G.len(A, fa) > 0.01 ? fa : mA, "cv") + (G.len(B, fb) > 0.01 ? p.line(B, fb, "cv") : "") + (G.len(C, fc) > 0.01 ? p.line(C, fc, "cv") : "")
          + [[A, fa, B, C], [B, fb, C, A], [C, fc, A, B]].map(([v, f, u, w]) => (G.len(v, f) > 0.35 ? p.right(v, f, G.len(f, u) > 0.35 ? u : w, 7) : "")).join("");
        const big = Math.max(G.ang(B, A, C), G.ang(A, B, C), G.ang(A, C, B));
        done = !!rt; ok = rt ? `Tam giác vuông tại ${tex(rt)} nên ${tex(`H \\equiv ${rt}`)}.` : "";
        top = `<span class="fA">Góc lớn nhất ${tex(`${rt ? 90 : dec(big, 1)}^\\circ`)}</span>`;
        note = `Ba đường cao cùng đi qua trực tâm ${tex("H")}. ` + (rt ? "Tam giác vuông: trực tâm nằm ngay tại đỉnh góc vuông." : big < 90 ? "Tam giác nhọn: trực tâm nằm bên trong." : "Tam giác tù: trực tâm nằm bên ngoài tam giác, phải kéo dài các đường cao mới gặp nhau.");
      }
      const nm = { med: "G", bis: "I", per: "O", alt: "H" }[kind];
      const inside = p.X(K[0]) > 0 && p.X(K[0]) < 374 && p.Y(K[1]) > 0 && p.Y(K[1]) < 272;
      if (!inside) note += ` Điểm ${tex(nm)} đang ở ngoài khung hình.`;
      return { svg: tri + svg + p.poly([A, B, C], "ln nf") + p.dot(K, "ix", 5.5) + names + (inside ? p.text(K, nm, 13, -8) : ""), top, note, done, ok };
    },
  });

  /* ---------- Lớp 6: ƯCLN qua bài toán lát gạch ---------- */
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const phep = (n, d) => `<span class="eq">${tex(`${n} : ${d} = ${Math.floor(n / d)}`)}${n % d ? ` dư ${tex(n % d)}` : ""}</span>`;
  const ucln = (t) => `<span class="eq">ƯCLN${tex(t)}</span>`; // chữ tiếng Việt để ngoài KaTeX, KaTeX không có đủ chữ có dấu
  addFig({
    id: "tile", tab: "Lát gạch", title: "Lát nền bằng gạch vuông (ƯCLN)", grade: 6, topic: "Tính chia hết trong tập hợp các số tự nhiên",
    view: { x0: -1.7, y1: 14.5, u: 17 }, bg: "grid", step: 1,
    state: () => ({ a: 18, b: 12, d: 4 }),
    goal: () => `Tìm viên gạch vuông to nhất lát vừa khít nền.`,
    handles: [{ k: "c", label: (s) => `Góc nền nhà, dài ${s.a} dm, rộng ${s.b} dm` }],
    ctrls: [{ type: "range", id: "d", label: "Cạnh gạch", words: true, aria: "Cạnh viên gạch, đơn vị dm", min: 1, max: 12, step: 1, show: (v) => `${v} dm` }],
    pos: (s) => [s.a, s.b],
    move(s, k, x, y) { x = clamp(Math.round(x), 4, 19); y = clamp(Math.round(y), 4, 13); if (x === s.a && y === s.b) return false; s.a = x; s.b = y; return true; },
    draw(s, p) {
      const { a, b, d } = s, g = gcd(a, b), nx = Math.floor(a / d), ny = Math.floor(b / d), fit = a % d === 0 && b % d === 0;
      let t = "";
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) t += `<rect class="tl" x="${p.X(i * d)}" y="${p.Y((j + 1) * d)}" width="${d * p.u}" height="${d * p.u}"/>`;
      const svg = p.poly([[0, 0], [a, 0], [a, b], [0, b]], "em") + t + p.poly([[0, 0], [a, 0], [a, b], [0, b]], "ln nf")
        + p.text([a / 2, 0], `${a} dm`, 0, 16, "dg") + p.text([0, b / 2], b, -13, 5, "dg");
      const uoc = []; for (let i = 1; i <= g; i++) if (g % i === 0) uoc.push(i);
      let note;
      const phepT = `${phep(a, d)} và ${phep(b, d)}`;
      if (nx === 0 || ny === 0) note = `Viên gạch cạnh ${tex(d)} dm to hơn cả chiều rộng nền nhà.`;
      else if (!fit) note = `${phepT}. Chia còn dư nên hở phần màu cam, phải cắt gạch.`;
      else if (d < g) note = `${phepT}. Vừa khít: ${tex(d)} là một ước chung của ${tex(a)} và ${tex(b)}. Nhưng vẫn còn viên gạch to hơn.`;
      else if (g === 1) note = `Chỉ gạch cạnh ${tex(1)} dm lát được vừa khít: ${ucln(`(${a}, ${b}) = 1`)}, hai số này nguyên tố cùng nhau.`;
      else note = `<span class="eq">ƯC${tex(R`(${a}, ${b}) = \{${uoc.join(R`;\ `)}\}`)}</span>. Số lớn nhất là ${tex(g)} nên ${ucln(`(${a}, ${b}) = ${g}`)}. Cần ${nw(R`${a / g} \cdot ${b / g} = ${(a * b) / g / g}`)} viên. Kéo góc nền để đổi kích thước.`;
      return { svg, top: `<span>Nền ${tex(R`${a} \times ${b}`)}</span><span class="fP">Gạch ${tex(R`${d} \times ${d}`)}</span>`, note, done: fit && d === g, ok: `Vừa khít, gạch cạnh ${tex(g)} dm là to nhất.` };
    },
  });
})();
