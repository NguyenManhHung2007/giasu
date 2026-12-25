/* Mô phỏng 3D môn Toán lớp 7, 8, 9 (khung ở fig3d.js). Lớp 10–12 ở sims3d_thpt.js. */
(function () {
  const { dec, eqv, plain, clamp, T, V3 } = window.FIGKIT, { add3D, C, H: { row, snap, near, ease, part, mid, unit, bbox } } = window.FIG3KIT;
  const { add, sub, mul, lerp } = V3, R = String.raw, PI = Math.PI;

  /* ================= LỚP 7: hình hộp, lăng trụ đứng ================= */
  // Dải mặt bên lăn ra khỏi khối: mỗi mặt quay quanh cạnh bên chung với mặt trước nó, hai đáy bản lề ở mặt đầu tiên
  function net(s) {
    const { a, b, c } = s, tri = s.k === "l", base = tri ? [[0, 0], [a, 0], [0, b]] : [[0, 0], [a, 0], [a, b], [0, b]], n = base.length, q = 1 - ease(s.t);
    const e = base.map((P, i) => { const Q = base[(i + 1) % n]; return [Q[0] - P[0], Q[1] - P[1]]; }), L = e.map((v) => Math.hypot(...v)), dir = e.map((v) => Math.atan2(v[1], v[0]));
    const w = [[0, 0]]; let d = 0; for (let i = 0; i < n; i++) { if (i) { let t = dir[i] - dir[i - 1]; while (t < 0) t += 2 * PI; d += t * q; } w.push([w[i][0] + L[i] * Math.cos(d), w[i][1] + L[i] * Math.sin(d)]); }
    const sides = L.map((_, i) => [[...w[i], 0], [...w[i + 1], 0], [...w[i + 1], c], [...w[i], c]]);
    const g = (PI / 2) * (1 - q), lid = (z, up) => base.map(([x, y]) => [x, y * Math.cos(g), z + up * y * Math.sin(g)]);
    const faces = [...sides, lid(0, -1), lid(c, 1)];
    // Ngả dần cho tấm bìa nằm xuống sàn, mặt ngoài ngửa lên
    const al = -(PI / 2) * (1 - q), tilt = ([x, y, z]) => [x, y * Math.cos(al) - z * Math.sin(al), y * Math.sin(al) + z * Math.cos(al)], out = faces.map((f) => f.map(tilt)), zs = Math.min(...out.flat().map((P) => P[2]));
    return { faces: out.map((f) => f.map(([x, y, z]) => [x, y, z - zs])), n, L };
  }
  const boxVal = (s) => { const tri = s.k === "l", { a, b, c } = s, h = Math.hypot(a, b), S = tri ? (a * b) / 2 : a * b, P = tri ? a + b + h : 2 * (a + b); return { S, P, h, V: S * c, X: P * c }; };
  add3D({
    id: "box", tab: "Hình hộp", title: "Hình hộp, lăng trụ đứng: trải phẳng và xếp khối 1 cm³", grade: 7, topic: "Hình hộp chữ nhật, hình lập phương, lăng trụ đứng",
    cam: { yaw: -1.05, pit: 0.5, r: 10, at: [2, 1, 1] },
    state: () => ({ k: "h", w: "net", a: 5, b: 3, c: 2, t: 0 }),
    ctrls: [
      { type: "seg", id: "k", label: "Loại hình", options: [["h", "Hình hộp chữ nhật"], ["l", "Lăng trụ tam giác"]] },
      { type: "seg", id: "w", label: "Cách xem", options: [["net", "Trải phẳng"], ["unit", "Xếp khối 1 cm³"]], when: (s) => s.k === "h" },
      { type: "range", id: "a", label: "a", aria: "Chiều dài a", min: 1, max: 6, step: 1, show: (v) => `${v} cm` }, { type: "range", id: "b", label: "b", aria: "Chiều rộng b", min: 1, max: 5, step: 1, show: (v) => `${v} cm` }, { type: "range", id: "c", label: "h", aria: "Chiều cao h", min: 1, max: 5, step: 1, show: (v) => `${v} cm` },
      { type: "play", id: "t", label: "Bắt đầu", back: "Làm ngược lại", aria: "Trải phẳng hoặc xếp khối", ms: 3200 }],
    tasks: [
      { q: "Chỉnh kích thước để hình hộp thành hình lập phương có thể tích $27$ cm³.", ok: (s) => s.k === "h" && s.a === 3 && s.b === 3 && s.c === 3, win: "$3 \\cdot 3 \\cdot 3 = 3^3 = 27$ cm³." },
      { q: "Trải phẳng hẳn một hình hộp có diện tích xung quanh $48$ cm².", ok: (s, o) => s.k === "h" && s.w === "net" && s.t === 1 && o.X === 48, win: (s) => `Dải mặt bên dài $2(${s.a} + ${s.b}) = ${2 * (s.a + s.b)}$ cm, rộng $${s.c}$ cm: $S_{xq} = ${2 * (s.a + s.b)} \\cdot ${s.c} = 48$ cm².` },
      { q: "Tạo lăng trụ đứng tam giác có thể tích $12$ cm³.", ok: (s, o) => s.k === "l" && near(o.V, 12), win: (s) => `Đáy là tam giác vuông: $\\tfrac{1}{2} \\cdot ${s.a} \\cdot ${s.b} \\cdot ${s.c} = 12$ cm³.` }],
    lean: (s) => (s.k === "h" && s.w === "unit" ? [0, 0] : [-0.5 * ease(s.t), 0.55 * ease(s.t)]),
    fit(s) { if (s.k === "h" && s.w === "unit") return { at: [s.a / 2, s.b / 2, s.c / 2], r: (Math.hypot(s.a, s.b, s.c) / 2) * 1.12 }; return bbox(net(s).faces.flat(), 1.06); },
    draw(K, s) {
      const { a, b, c } = s;
      K.floor(-0.01, 13);
      if (s.k === "h" && s.w === "unit") {
        const N = a * b * c, n = Math.round(s.t * N), P = (x, y, z) => [x * a, y * b, z * c], O = [0, 0, 0];
        if (n) {
          const m = new K.X.InstancedMesh(new K.X.BoxGeometry(0.95, 0.95, 0.95), K.paint("#ffffff"), n), M = new K.X.Matrix4(), col = new K.X.Color(); m.castShadow = m.receiveShadow = true;
          for (let i = 0; i < n; i++) { const z = Math.floor(i / (a * b)), y = Math.floor((i % (a * b)) / a), x = i % a; M.makeTranslation(x + 0.5, y + 0.5, z + 0.5); m.setMatrixAt(i, M); m.setColorAt(i, col.set(z % 2 ? C.priS : C.blueS)); }
          K.add(m);
        }
        const V = [P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0), P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)];
        K.segs([[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(([i, j]) => [V[i], V[j]]), C.ink, 2);
        K.text(mid(V[0], V[1]), `a = ${a}`, { from: [a / 2, b / 2, c], r: 16 }); K.text(mid(V[1], V[2]), `b = ${b}`, { from: [a / 2, b / 2, c], r: 22 }); K.text(mid(V[0], V[4]), `h = ${c}`, { from: [a / 2, b / 2, c / 2], r: 26 });
        return O;
      }
      const { faces, n, L } = net(s);
      K.sheet(faces.slice(0, n), C.blueS, "#eef3fd"); K.sheet([faces[n].slice().reverse(), faces[n + 1]], C.priS, "#fff3ec");
      const ctr = bbox(faces.flat()).at;
      if (s.t === 1) { L.forEach((l, i) => K.text(mid(faces[i][0], faces[i][1]), plain(l, 1), { c: "dg", from: faces[i][3], r: 13 })); K.text(mid(faces[n - 1][1], faces[n - 1][2]), `h = ${c}`, { from: ctr, r: 24 }); faces.forEach((f, i) => K.text(f.reduce(add, [0, 0, 0]).map((v) => v / f.length), i < n ? "mặt bên" : "đáy", { c: "sm" })); }
      if (s.t === 0) { const f = faces[0]; K.text(mid(f[0], f[1]), "a", { from: f[3], r: 14 }); K.text(mid(f[0], f[3]), "h", { from: f[1], r: 14 }); if (s.k === "h") K.text(mid(faces[1][0], faces[1][1]), "b", { from: faces[1][3], r: 14 }); }
    },
    info(s) {
      const v = boxVal(s), tri = s.k === "l", unitMode = !tri && s.w === "unit", { a, b, c } = s, N = a * b * c;
      const top = unitMode ? row([`đã xếp $${Math.round(s.t * N)}$ khối`], [`V = ${N}` + R`\text{ cm}^3`, "fA"]) : row([`S_{xq} ${eqv(v.X, 1)}` + R`\text{ cm}^2`, "fP"], [`V ${eqv(v.V, 1)}` + R`\text{ cm}^3`, "fA"]);
      const note = unitMode ? T(`Mỗi lớp có $${a} \\cdot ${b} = ${a * b}$ khối lập phương cạnh 1 cm, xếp $${c}$ lớp thì đầy. Vì vậy $V = a \\cdot b \\cdot h = ${N}$ cm³: thể tích chính là **số khối 1 cm³** xếp vừa bên trong.`)
        : s.t < 1 ? T(`Bấm Bắt đầu để cắt theo cạnh rồi trải các mặt ra một tấm phẳng. Màu xanh là các **mặt bên**, màu cam là hai **đáy**.`)
          : tri ? T(`Ba mặt bên ghép thành một hình chữ nhật: chiều dài là chu vi đáy $C = ${a} + ${plain(v.h, 1).replace(",", "{,}")} + ${b} ${eqv(v.P, 1)}$ cm, chiều rộng là $h = ${c}$ cm. Nên $S_{xq} = C \\cdot h ${eqv(v.X, 1)}$ cm² và $V = S \\cdot h = ${dec(v.S)} \\cdot ${c} = ${dec(v.V)}$ cm³.`)
            : T(`Bốn mặt bên ghép thành một hình chữ nhật dài $2(a + b) = ${v.P}$ cm, rộng $h = ${c}$ cm. Nên $S_{xq} = 2(a + b) \\cdot h = ${v.X}$ cm². Thêm hai đáy: $S_{tp} = ${v.X} + 2 \\cdot ${v.S} = ${v.X + 2 * v.S}$ cm².`);
      return { top, note, X: v.X, V: v.V };
    },
  });

  /* ================= LỚP 8: hình chóp đều ================= */
  const pyr = (s) => { const n = s.n === "3" ? 3 : 4, { a, h } = s, ro = a / (2 * Math.sin(PI / n)), ri = a / (2 * Math.tan(PI / n)), off = n === 4 ? PI / 4 : PI / 2, B = Array.from({ length: n }, (_, i) => { const t = off - PI / 2 - PI / n + (2 * PI * i) / n + (n === 4 ? -PI / 4 : 0); return [ro * Math.cos(t), ro * Math.sin(t), 0]; }), d = Math.hypot(h, ri); return { n, B, ro, ri, d, S: n === 4 ? a * a : (a * a * Math.sqrt(3)) / 4 }; };
  // Nước trong khối nhọn úp ngược (đỉnh ở dưới): còn lại phần f thì mực nước cao bằng căn bậc ba của f
  const pours = (t, n) => { const x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return t >= 1 ? { done: n, left: 0, on: false } : { done: x, left: 1 - f, on: f > 0.001, i }; };
  add3D({
    id: "pyramid", tab: "Hình chóp đều", title: "Hình chóp đều: trung đoạn, trải phẳng, đong nước", grade: 8, topic: "Hình chóp tam giác đều, hình chóp tứ giác đều",
    cam: { yaw: -1.15, pit: 0.3, r: 5.6, at: [0, 0, 2] },
    state: () => ({ n: "4", w: "el", a: 6, h: 5, t: 0 }),
    ctrls: [
      { type: "seg", id: "n", label: "Loại hình chóp", options: [["4", "Tứ giác đều"], ["3", "Tam giác đều"]] },
      { type: "seg", id: "w", label: "Cách xem", options: [["el", "Các yếu tố"], ["net", "Trải phẳng"], ["vol", "Đong nước"]] },
      { type: "range", id: "a", label: "a", aria: "Cạnh đáy a", min: 2, max: 8, step: 1, show: (v) => `${v} cm` }, { type: "range", id: "h", label: "h", aria: "Chiều cao h", min: 2, max: 8, step: 0.5, show: (v) => `${plain(v)} cm` },
      { type: "play", id: "t", label: "Bắt đầu", back: "Làm lại", aria: "Trải phẳng hoặc đổ nước", ms: 6000, when: (s) => s.w !== "el" }],
    handles: [{ k: "S", label: (s) => `Đỉnh S, chiều cao ${plain(s.h)} xentimét`, rail: () => [[0, 0, 0], [0, 0, 8]], get: (s) => s.h / 8, set(s, t) { const h = clamp(snap(t * 8, 0.5), 2, 8); if (h === s.h) return false; s.h = h; return true; }, step: 0.0625, hide: (s) => s.w !== "el" }],
    tasks: [
      { q: "Với đáy là hình vuông cạnh $6$ cm, kéo $S$ để trung đoạn $SM = 5$ cm.", ok: (s, o) => s.n === "4" && s.a === 6 && near(o.d, 5), win: "$SM = \\sqrt{SO^2 + OM^2} = \\sqrt{4^2 + 3^2} = 5$ cm." },
      { q: "Trải phẳng hẳn một hình chóp tam giác đều. Có mấy mặt bên?", ok: (s) => s.n === "3" && s.w === "net" && s.t === 1, win: "Ba mặt bên là ba tam giác cân bằng nhau, cộng thêm một đáy." },
      { q: "Đong nước bằng hình chóp vào lăng trụ cùng đáy, cùng chiều cao. Mấy lần thì đầy?", ok: (s) => s.w === "vol" && s.t === 1, win: "Đúng ba lần, nên hình chóp có $V = \\tfrac{1}{3} S \\cdot h$." }],
    views: [["Nhìn ngang", -PI / 2, 0.02], ["Từ trên xuống", -PI / 2, 1.5]],
    lean: (s) => [0, s.w === "net" ? 0.85 * ease(s.t) : 0],
    fit(s) { const { ro, d, ri } = pyr(s), h = s.h; if (s.w === "vol") return { at: [0, 0, h * 1.02], r: Math.hypot(ro * 1.9, h * 1.12) }; if (s.w === "net") { const q = ease(s.t), out = ri + d; return { at: [0, 0, (h / 2) * (1 - q)], r: Math.max(Math.hypot(ro, h / 2) * 1.12 * (1 - q) + out * 1.08 * q, 3) }; } return { at: [0, 0, h / 2 - 0.1], r: Math.hypot(ro, h / 2) * 1.16 }; },
    draw(K, s) {
      const { n, B, ri, d } = pyr(s), h = s.h, S = [0, 0, h], O = [0, 0, 0], nm = "ABCD";
      K.book = s.w !== "net"; K.floor(0, 9, { shadow: s.w === "net" });
      if (s.w === "el") {
        const V = { S }; B.forEach((P, i) => (V[nm[i]] = P)); const base = nm.slice(0, n), F = [base, ...B.map((_, i) => "S" + nm[i] + nm[(i + 1) % n])];
        const M = mid(B[1], B[2]);
        K.face([S, B[1], B[2]], C.pri, 0.16); K.solid(V, F);
        K.segs([[S, O]], C.blue, 2.4, { hc: C.blue }); K.segs([[S, M]], C.pri, 2.8); K.segs([[O, M]], C.ink2, 1.8); if (n === 4) K.segs([[B[0], B[2]], [B[1], B[3]]], C.ink2, 1.2); else K.segs(B.map((P) => [P, O]), C.ink2, 1.2);
        K.right(S, O, M); K.right(S, M, B[2]); K.dot(O); K.dot(M, C.pri);
        B.forEach((P, i) => K.text(P, nm[i], { from: O })); K.text(S, "S", { c: "nm", from: O, r: 20 }); K.text(O, "O", { dx: -12, dy: 8 }); K.text(M, "M", { from: O, r: 14, c: "nm" }); K.text(lerp(S, M, 0.5), "d", { from: O, r: 14, c: "nm" }); K.text(lerp(O, S, 0.55), "h", { dx: -10, fill: C.blue });
        return;
      }
      if (s.w === "net") {
        const t0 = Math.atan2(h, -ri), q = t0 * (1 - ease(s.t)), tri = B.map((P, i) => { const Q = B[(i + 1) % n], M = mid(P, Q), u = unit(M); return [P, Q, add(M, add(mul(u, d * Math.cos(q)), [0, 0, d * Math.sin(q)]))]; });
        K.sheet([B.map(([x, y]) => [x, y, 0.01])], C.priS, "#fff3ec"); K.sheet(tri.map((f) => f.map(([x, y, z]) => [x, y, z + 0.01])), C.blueS, "#eef3fd");
        if (s.t === 1) { const M = mid(tri[0][0], tri[0][1]), up = (P) => [P[0], P[1], 0.03]; K.segs([[up(M), up(tri[0][2])]], C.pri, 2.6); K.text(mid(M, tri[0][2]), `d ${near(d, +d.toFixed(1)) ? "=" : "≈"} ${plain(d, 1)}`, { c: "nm", dy: -13 }); K.text(mid(tri[1][0], tri[1][1]), `a = ${s.a}`, { from: O, r: 6, dx: 14 }); K.text(O, "đáy", { c: "sm" }); }
        return;
      }
      // Đong nước: hình chóp úp ngược ở trên, lăng trụ cùng đáy ở dưới
      const w = pours(s.t, 3), z0 = h * 1.18, lvl = (w.done / 3) * h, top = B.map(([x, y]) => [x, y, h]);
      const prism = (P, a, b) => [P.map(([x, y]) => [x, y, a]), P.map(([x, y]) => [x, y, b]), ...P.map((A, i) => { const D = P[(i + 1) % P.length]; return [[A[0], A[1], a], [D[0], D[1], a], [D[0], D[1], b], [A[0], A[1], b]]; })];
      if (lvl > 0.001) prism(B, 0.01, lvl).forEach((f, i) => K.face(f, C.blue, i === 1 ? 0.5 : 0.2));
      K.hull(prism(B, 0, h), { op: 0.04 });
      const ap = [0, 0, z0], rim = B.map(([x, y]) => [x, y, z0 + h]), q = Math.cbrt(w.left), wt = B.map(([x, y]) => [x * q, y * q, z0 + h * q]);
      if (w.left > 0.001) { K.face(wt, C.blue, 0.5); wt.forEach((P, i) => K.face([ap, P, wt[(i + 1) % n]], C.blue, 0.24)); }
      K.hull([rim, ...rim.map((P, i) => [ap, P, rim[(i + 1) % n]])], { op: 0.05, c: C.pri });
      if (w.on) K.rod(ap, [0, 0, lvl], 0.05, C.blue);
      const X = Math.max(...B.map((P) => Math.hypot(P[0], P[1]))) * 1.18, q0 = -0.35; K.dim([X * Math.cos(q0), X * Math.sin(q0), z0], [X * Math.cos(q0), X * Math.sin(q0), z0 + h], "h"); K.dim([X * Math.cos(q0), X * Math.sin(q0), 0], [X * Math.cos(q0), X * Math.sin(q0), h], "h");
    },
    info(s) {
      const { n, d, S, ri } = pyr(s), { a, h } = s, p = (n * a) / 2, X = p * d, V = (S * h) / 3, w = pours(s.t, 3);
      const top = s.w === "vol" ? row([`đã đổ $${dec(w.done, 1)}$ lần`], [`V ${eqv(V, 1)}` + R`\text{ cm}^3`, "fA"]) : row([`d ${eqv(d)}`, "fA"], [`S_{xq} ${eqv(X, 1)}`, "fP"], [`V ${eqv(V, 1)}`]);
      const note = s.w === "el" ? T(`Chân đường cao $O$ là tâm của đáy. $SM$ vuông góc với cạnh đáy tại trung điểm $M$, gọi là **trung đoạn**. Tam giác $SOM$ vuông tại $O$: $d = \\sqrt{h^2 + OM^2} = \\sqrt{${dec(h * h)} + ${dec(ri * ri)}} ${eqv(d)}$ cm.`)
        : s.w === "net" ? T(`Xung quanh là $${n}$ tam giác cân bằng nhau, mỗi tam giác có đáy $a$ và chiều cao $d$. Cộng lại: $S_{xq} = ${n} \\cdot \\tfrac{1}{2} a d = p \\cdot d = ${dec(p)} \\cdot ${dec(d)} ${eqv(X, 1)}$ cm², trong đó $p$ là **nửa chu vi đáy**.`)
          : T(`Lăng trụ và hình chóp có cùng đáy $S ${eqv(S, 1)}$ cm² và cùng chiều cao $h = ${dec(h)}$ cm. Mỗi lần đổ, nước dâng thêm đúng một phần ba chiều cao, nên $V = \\tfrac{1}{3} S h ${eqv(V, 1)}$ cm³.`);
      return { top, note, d };
    },
  });

  /* ---------- Lập phương của một tổng ---------- */
  add3D({
    id: "cube8", tab: "(a + b)³", title: "Lập phương của một tổng: tám khối trong một hình lập phương", grade: 8, topic: "Hằng đẳng thức đáng nhớ và ứng dụng",
    cam: { yaw: -1.05, pit: 0.42, r: 4.2 }, state: () => ({ a: 3, b: 1.5, t: 0, k: "0" }),
    ctrls: [{ type: "play", id: "t", label: "Tách rời", back: "Ghép lại", aria: "Tách tám khối", ms: 1800 }, { type: "range", id: "a", label: "a", min: 1, max: 4, step: 0.5, show: (v) => `${plain(v)} cm` }, { type: "range", id: "b", label: "b", min: 0.5, max: 3, step: 0.5, show: (v) => `${plain(v)} cm` }, { type: "seg", id: "k", label: "Tô nổi", options: [["0", "Tất cả"], ["1", "a²b"], ["2", "ab²"]] }],
    fit: (s) => ({ at: [0, 0, 0], r: ((s.a + s.b) * 0.87 + 1.35 * ease(s.t)) * 1.1 }),
    tasks: [
      { q: "Tách rời hình lập phương rồi tô nổi $a^2b$. Có mấy khối như thế?", ok: (s) => s.t === 1 && s.k === "1", win: "Ba khối, mỗi khối là một tấm hai cạnh $a$, dày $b$. Vì vậy trong công thức có $3a^2b$." },
      { q: "Chỉnh $a$, $b$ để tám khối **bằng nhau**.", ok: (s) => s.a === s.b, win: "Khi $a = b$ thì $(2a)^3 = 8a^3$: gấp đôi cạnh thì thể tích gấp 8 lần." },
      { q: "Chỉnh để tính $3{,}5^3$ với $a = 3$ cm.", ok: (s) => s.a === 3 && s.b === 0.5, win: "$3{,}5^3 = 27 + 13{,}5 + 2{,}25 + 0{,}125 = 42{,}875$." }],
    draw(K, s) {
      const { a, b } = s, e = ease(s.t), g = 1.5 * e, L = a + b, X = K.X, col = ["#7ea6ef", "#ffa980", "#f5cf6b", "#5fbd8a"]; K.floor(-L / 2 - g / 2 - 0.02, 8);
      for (let i = 0; i < 8; i++) {
        const q = [i & 1, (i >> 1) & 1, (i >> 2) & 1], n = q[0] + q[1] + q[2], d = q.map((v) => (v ? b : a)), c = q.map((v) => -L / 2 + (v ? a + b / 2 : a / 2) + (v ? g / 2 : -g / 2)), dim = s.k !== "0" && +s.k !== n;
        if (!dim) K.mesh(new X.BoxGeometry(...d), K.paint(col[n], { rough: 0.55 }), c); const lo = c.map((v, k) => v - d[k] / 2), hi = c.map((v, k) => v + d[k] / 2), P = (x, y, z) => [x ? hi[0] : lo[0], y ? hi[1] : lo[1], z ? hi[2] : lo[2]];
        K.segs([[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]].map((v) => [P(...v.slice(0, 3)), P(...v.slice(3))]), dim ? "#aeb9cd" : C.ink, dim ? 1.1 : 1.7);
        if (!dim && e > 0.6) K.text(c, ["a³", "a²b", "ab²", "b³"][n], { c: "hl", h: "#fff" });
      }
      if (e < 0.05) { const y = -L / 2, z = -L / 2; K.text([-L / 2 + a / 2, y, z], "a", { c: "nm", dy: 16 }); K.text([L / 2 - b / 2, y, z], "b", { c: "nm", dy: 16, fill: C.blue }); K.text([L / 2, y, z + a / 2], "a", { c: "nm", dx: 14 }); K.text([L / 2, y, L / 2 - b / 2], "b", { c: "nm", dx: 14, fill: C.blue }); }
    },
    info(s) { const { a, b } = s; return { top: row([`(${dec(a)} + ${dec(b)})^3 ${eqv((a + b) ** 3, 3)}\\ \\mathrm{cm}^3`, "fA"]), note: T(`$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$. Ở đây: $a^3 = ${dec(a ** 3, 3)}$, $3a^2b = ${dec(3 * a * a * b, 3)}$, $3ab^2 = ${dec(3 * a * b * b, 3)}$, $b^3 = ${dec(b ** 3, 3)}$. Khối $a^3$ xanh dương, ba tấm $a^2b$ cam, ba thanh $ab^2$ vàng, khối nhỏ $b^3$ xanh lá.`) }; },
  });

  /* ================= LỚP 9: trụ, nón, cầu ================= */
  const SPIN = { cn: ["Hình chữ nhật", "hình trụ"], tg: ["Tam giác vuông", "hình nón"], nt: ["Nửa hình tròn", "hình cầu"] };
  add3D({
    id: "spin9", tab: "Quay thành khối", title: "Quay hình phẳng thành hình trụ, hình nón, hình cầu", grade: 9, topic: "Hình trụ, hình nón, hình cầu",
    cam: { yaw: -1.1, pit: 0.28, r: 4.3, at: [0, 0, 2] },
    state: () => ({ f: "cn", r: 2, h: 4, t: 0.15 }),
    ctrls: [
      { type: "seg", id: "f", label: "Hình phẳng", options: Object.entries(SPIN).map(([k, v]) => [k, v[0]]) },
      { type: "play", id: "t", label: "Quay một vòng", back: "Quay ngược lại", aria: "Góc quay", ms: 3600 },
      { type: "range", id: "r", label: "r", aria: "Bán kính", min: 1, max: 4, step: 0.5, show: (v) => `${plain(v)} cm` }, { type: "range", id: "h", label: "h", aria: "Chiều cao", min: 1, max: 5, step: 0.5, show: (v) => `${plain(v)} cm`, when: (s) => s.f !== "nt" }],
    tasks: [
      { q: "Quay hình chữ nhật đủ một vòng quanh cạnh của nó thì được hình gì?", ok: (s) => s.f === "cn" && s.t === 1, win: "Hình trụ. Cạnh nằm trên trục là chiều cao, cạnh kia quét ra hai đáy." },
      { q: "Chọn hình phẳng rồi quay để được một hình cầu bán kính $3$ cm.", ok: (s) => s.f === "nt" && s.r === 3 && s.t === 1, win: "Nửa hình tròn quay quanh đường kính tạo ra hình cầu." },
      { q: "Tạo một hình nón có đường sinh dài đúng $5$ cm.", ok: (s) => s.f === "tg" && s.t === 1 && near(Math.hypot(s.r, s.h), 5), win: (s) => `$l = \\sqrt{r^2 + h^2} = \\sqrt{${s.r}^2 + ${s.h}^2} = 5$ cm.` }],
    fit: (s) => { const h = s.f === "nt" ? 2 * s.r : s.h; return { at: [0, 0, h / 2], r: Math.hypot(s.r, h / 2) * 1.22 }; },
    draw(K, s) {
      const { r, f } = s, h = f === "nt" ? 2 * r : s.h, A = s.t * 2 * PI, ang = -0.5, full = s.t >= 0.999, O = [0, 0, 0], X = [0, 0, h];
      const prof = f === "cn" ? [[0, 0], [r, 0], [r, h], [0, h]] : f === "tg" ? [[0, 0], [r, 0], [0, h]] : Array.from({ length: 41 }, (_, i) => { const t = -PI / 2 + (PI * i) / 40; return [r * Math.cos(t), r + r * Math.sin(t)]; });
      const at = (p, t) => [p[0] * Math.cos(t), p[0] * Math.sin(t), p[1]], P = (t) => prof.map((p) => at(p, t));
      K.book = full; K.floor(0, 7);
      if (full) { if (f === "cn") K.drum(O, r, r, h); if (f === "tg") K.drum(O, r, 0, h); if (f === "nt") { K.orb([0, 0, r], r); K.path(K.circle([0, 0, r], r), C.ink2, 1.4); } }
      else if (s.t > 0.004) {
        const sweep = f === "cn" ? [[0, 0], [r, 0]] : null, m = K.glass(C.blue, { op: 0.3, rim: 0.62 }), nn = Math.max(4, Math.round(64 * s.t));
        if (f === "nt") K.lathe(O, prof, m, nn, ang, ang + A); else { K.lathe(O, sweep || [[0, 0], [r, 0]], m, nn, ang, ang + A); K.lathe(O, f === "cn" ? [[r, 0], [r, h]] : [[r, 0], [0, h]], m, nn, ang, ang + A); if (f === "cn") K.lathe(O, [[0, h], [r, h]], m, nn, ang, ang + A); }
        const arc = (R0, z) => K.path(K.circle([0, 0, z], R0, { a0: ang, a1: ang + A, n: 48 }), C.blue, 1.8); if (f !== "nt") arc(r, 0); else arc(r, r); if (f === "cn") arc(r, h);
      }
      const cur = P(ang + A); K.face(cur, C.pri, full ? 0.22 : 0.5); K.path(cur, C.pri, 2.6, { close: true, hc: C.pri }); if (!full) { K.face(P(ang), C.pri, 0.12); K.path(P(ang), C.priS, 1.4, { close: true }); }
      K.segs([[[0, 0, -h * 0.12], [0, 0, h * 1.16]]], C.ink2, 1.4, { dash: 0.14 }); K.text([0, 0, h * 1.16], "trục quay", { c: "sm", dy: -10 });
      const e = at([r, 0], ang + A);
      if (f !== "nt") { K.text(mid(O, e), "r", { dy: 12 }); K.text(mid(O, X), "h", { dx: -10 }); if (f === "tg") K.text(mid(e, X), "l", { from: [0, 0, h / 3], r: 14, c: "nm" }); }
      else { K.text(at([r / 2, r], ang + A), "R", { dy: -8 }); K.dot([0, 0, r]); K.segs([[[0, 0, r], at([r, r], ang + A)]], C.ink, 1.6); K.text([0, 0, r], "O", { dx: -12 }); }
    },
    info(s) {
      const { r, f } = s, h = s.h, l = Math.hypot(r, h), full = s.t >= 0.999, V = PI * (f === "cn" ? r * r * h : f === "tg" ? (r * r * h) / 3 : (4 / 3) * r ** 3);
      const note = f === "cn" ? `Cạnh đối diện với trục quét ra **mặt xung quanh**, mỗi vị trí của nó là một **đường sinh**, dài bằng chiều cao $h$. Hai cạnh còn lại quét ra hai hình tròn đáy bán kính $r$.`
        : f === "tg" ? `Cạnh huyền quét ra **mặt xung quanh** và chính là **đường sinh** $l$. Cạnh góc vuông nằm trên trục là chiều cao: $l^2 = r^2 + h^2$, ở đây $l ${eqv(l)}$ cm.`
          : `Đường kính nằm trên trục quay, nửa đường tròn quét ra **mặt cầu**. Mọi điểm trên mặt cầu cách tâm $O$ đúng $R = ${dec(r)}$ cm.`;
      return { top: row([`góc quay $${Math.round(s.t * 360)}^\\circ$`], full && [f === "nt" ? R`V = \tfrac{4}{3}\pi R^3 ${eqv(V, 1)}\text{ cm}^3` : f === "tg" ? R`V = \tfrac{1}{3}\pi r^2 h ${eqv(V, 1)}\text{ cm}^3` : R`V = \pi r^2 h ${eqv(V, 1)}\text{ cm}^3`, "fA"]), note: T((full ? `Đã quay đủ $360^\\circ$, được **${SPIN[f][1]}**. ` : "") + note) };
    },
  });

  /* ---------- Trải mặt xung quanh của hình trụ, hình nón ---------- */
  const uro = (s) => {
    const q = ease(s.t), { r, h, l } = s;
    if (s.k === "tru") { const ro = r / Math.max(1 - q, 1e-4), g = (PI / 2) * q; return { side: (u, v) => { const x = (u - 0.5) * 2 * PI * r; return [ro * Math.sin(x / ro), ro * (1 - Math.cos(x / ro)), v * h]; }, disc: [[(a, k) => [k * r * Math.sin(a), r * Math.cos(g) * (1 - k * Math.cos(a)), -r * Math.sin(g) * (1 - k * Math.cos(a))]], [(a, k) => [k * r * Math.sin(a), r * Math.cos(g) * (1 - k * Math.cos(a)), h + r * Math.sin(g) * (1 - k * Math.cos(a))]]] }; }
    const rb = r + (l - r) * q, al = Math.asin(Math.min(1, rb / l)), al0 = Math.asin(r / l), dl = al0 * (1 - q) - al, c = Math.cos(dl), n = Math.sin(dl), wr = (2 * PI * r) / rb, H = Math.sqrt(l * l - r * r), g = (PI / 2) * q, be = al0 * (1 - q), B = [0, -l * Math.sin(be), H - l * Math.cos(be)];
    return { side: (u, v) => { const p = (u - 0.5) * wr, k = v * l, x = k * Math.sin(al) * Math.sin(p), y = -k * Math.sin(al) * Math.cos(p), z = -k * Math.cos(al); return [x, y * c + z * n, H - y * n + z * c]; }, disc: [[(a, k) => [k * r * Math.sin(a), B[1] + r * Math.cos(g) * (1 - k * Math.cos(a)), B[2] - r * Math.sin(g) * (1 - k * Math.cos(a))]]], H };
  };
  add3D({
    id: "unroll9", tab: "Trải mặt xung quanh", title: "Trải phẳng hình trụ, hình nón: diện tích xung quanh ở đâu ra?", grade: 9, topic: "Hình trụ, hình nón, hình cầu",
    cam: { yaw: -1.05, pit: 0.32, r: 5, at: [0, 0, 2] },
    state: () => ({ k: "tru", r: 1.5, h: 4, l: 5, t: 0 }),
    ctrls: [
      { type: "seg", id: "k", label: "Loại hình", options: [["tru", "Hình trụ"], ["non", "Hình nón"]] },
      { type: "play", id: "t", label: "Trải phẳng", back: "Cuộn lại", aria: "Trải phẳng mặt xung quanh", ms: 3000 },
      { type: "range", id: "r", label: "r", aria: "Bán kính đáy", min: 1, max: 3.5, step: 0.5, show: (v) => `${plain(v)} cm` },
      { type: "range", id: "h", label: "h", aria: "Chiều cao", min: 2, max: 8, step: 0.5, show: (v) => `${plain(v)} cm`, when: (s) => s.k === "tru" },
      { type: "range", id: "l", label: "l", aria: "Đường sinh", min: 4, max: 8, step: 0.5, show: (v) => `${plain(v)} cm`, when: (s) => s.k === "non" }],
    tasks: [
      { q: "Trải phẳng hẳn hình trụ. Mặt xung quanh thành hình gì, cạnh dài bằng cái gì của đáy?", ok: (s) => s.k === "tru" && s.t === 1, win: "Hình chữ nhật. Cạnh dài của nó đúng bằng chu vi đáy $2\\pi r$ vì vừa quấn quanh đáy một vòng." },
      { q: "Chỉnh hình trụ để diện tích xung quanh bằng $24\\pi$ cm².", ok: (s) => s.k === "tru" && near(s.r * s.h, 12), win: (s) => `$2\\pi r h = 2\\pi \\cdot ${dec(s.r)} \\cdot ${dec(s.h)} = 24\\pi$.` },
      { q: "Trải một hình nón sao cho mặt xung quanh là đúng **nửa** hình tròn.", ok: (s) => s.k === "non" && s.t === 1 && near(s.l, 2 * s.r), win: "Khi $l = 2r$. Cung của hình quạt dài $2\\pi r$, bằng một nửa đường tròn bán kính $l$." }],
    lean: (s) => [-0.52 * ease(s.t), -0.28 * ease(s.t)],
    fit(s) { const f = uro(s), P = []; for (let i = 0; i <= 12; i++) for (const v of [0, 1]) P.push(f.side(i / 12, v)); f.disc.forEach(([d]) => { for (let i = 0; i < 8; i++) P.push(d((i * PI) / 4, 1)); }); const o = bbox(P, 1.05); return { at: o.at, r: o.r * (1 - 0.1 * ease(s.t)) }; },
    draw(K, s) {
      const f = uro(s), tru = s.k === "tru", N = 72;
      if (s.t < 0.02) K.floor(-0.01, 8);
      K.skin(tru ? f.side : (u, v) => f.side(1 - u, v), N, tru ? 1 : 12, C.blueS, "#eef3fd"); f.disc.forEach(([d], i) => { const g = (u, v) => d(u * 2 * PI, v); K.skin(i || !tru ? (u, v) => g(1 - u, v) : g, 56, 4, C.priS, C.priS); if (s.t > 0.01) K.path(Array.from({ length: 73 }, (_, j) => d((j * PI) / 36, 1)), C.ink, 2); });
      const edge = (v) => Array.from({ length: N + 1 }, (_, i) => f.side(i / N, v)); K.path(edge(1), C.pri, 3); if (tru) K.path(edge(0), C.pri, 3); K.segs([[f.side(0, 0), f.side(0, 1)], [f.side(1, 0), f.side(1, 1)]], C.ink, 2.2);
      if (s.t === 1) {
        const c0 = f.disc[0][0](0, 0); K.dot(c0); K.segs([[c0, f.disc[0][0](PI / 2, 1)]], C.ink2, 1.8); K.text(mid(c0, f.disc[0][0](PI / 2, 1)), "r", { dy: -9 });
        if (tru) { K.text(f.side(0.8, 0), "2πr", { c: "nm", dy: 14 }); K.text(f.side(0, 0.5), "h", { dx: -12 }); } else { K.text(f.side(0.85, 1), "2πr", { c: "nm", from: f.side(0.5, 0), r: 22 }); K.text(f.side(0, 0.5), "l", { from: f.side(0.5, 0.6), r: 14 }); const A = f.side(0, 0); K.wedge(f.side(0, 1), A, f.side(0.5, 1), 0.7, C.pri, 0.35); K.wedge(f.side(0.5, 1), A, f.side(1, 1), 0.7, C.pri, 0.35); K.text(add(A, [0, -0.02, -1.15]), `${plain((360 * s.r) / s.l, 0)}°`, { c: "dg" }); }
      } else if (s.t === 0) { if (tru) { K.text(f.side(0.98, 0.5), "h", { dx: 0 }); } else K.text(f.side(0.5, 0.55), "l", { dx: 12 }); }
    },
    info(s) {
      const { r, h, l } = s, tru = s.k === "tru", X = tru ? 2 * r * h : r * l, n = (360 * r) / l;
      const top = tru ? row([`2\\pi r ${eqv(2 * PI * r, 1)}` + R`\text{ cm}`], [`S_{xq} = ${dec(X)}\\pi ${eqv(X * PI, 1)}` + R`\text{ cm}^2`, "fA"]) : row([`n = ${dec(n, 1)}^\\circ`], [`S_{xq} = ${dec(X)}\\pi ${eqv(X * PI, 1)}` + R`\text{ cm}^2`, "fA"]);
      const note = tru ? `Cắt mặt xung quanh theo một đường sinh rồi mở ra: được hình chữ nhật cao $h = ${dec(h)}$ cm và dài bằng **chu vi đáy** (hai nét cam quấn vừa khít hai đáy). Vì vậy $S_{xq} = 2\\pi r \\cdot h$. Thêm hai đáy thì được $S_{tp} = 2\\pi r h + 2\\pi r^2$.`
        : `Cắt theo một đường sinh rồi mở ra: được hình quạt tròn bán kính $l = ${dec(l)}$ cm, cung dài $2\\pi r$. Diện tích quạt bằng nửa tích của cung và bán kính: $S_{xq} = \\tfrac{1}{2} \\cdot 2\\pi r \\cdot l = \\pi r l$. Góc ở tâm $n = \\tfrac{r}{l} \\cdot 360^\\circ$, đáy càng rộng thì quạt càng mở.`;
      return { top, note: T(note) };
    },
  });

  /* ---------- Đong nước: nón, cầu so với trụ ---------- */
  // Quả cầu bán kính r nhúng trong cốc trụ cùng bán kính: thể tích phần chìm khi ngập sâu d
  const cap = (d, r) => PI * d * d * (r - d / 3);
  function dunk(s) { const { r } = s, H = 2 * r, t = s.t, up = t > 0.55, b = up ? H * 1.25 * part(t, 0.6, 1) : H * 1.25 * (1 - part(t, 0, 0.5)); if (!up) return { b, L: H, out: cap(clamp(H - b, 0, 2 * r), r) }; let lo = 0, hi = H; const V = (PI * r * r * H) / 3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (PI * r * r * m - cap(clamp(m - b, 0, 2 * r), r) < V) lo = m; else hi = m; } return { b, L: lo, out: (2 * PI * r * r * H) / 3 }; }
  add3D({
    id: "solids", tab: "Đong nước", title: "Đong nước: hình nón, hình cầu bằng mấy phần hình trụ?", grade: 9, topic: "Hình trụ, hình nón, hình cầu", book: true,
    cam: { yaw: -1.1, pit: 0.24, r: 5, at: [0, 0, 4] },
    state: () => ({ k: "non", r: 2, h: 4, t: 0 }),
    ctrls: [
      { type: "seg", id: "k", label: "So sánh", options: [["non", "Nón với trụ"], ["cau", "Cầu với trụ"]] },
      { type: "play", id: "t", label: "Bắt đầu đong", back: "Làm lại", aria: "Đong nước", ms: 6500 },
      { type: "range", id: "r", label: "r", aria: "Bán kính", min: 1, max: 4, step: 0.5, show: (v) => `${plain(v)} cm` }, { type: "range", id: "h", label: "h", aria: "Chiều cao", min: 2, max: 7, step: 0.5, show: (v) => `${plain(v)} cm`, when: (s) => s.k === "non" }],
    tasks: [
      { q: "Múc nước bằng hình nón rồi đổ vào hình trụ cùng đáy, cùng chiều cao. Mấy lần thì đầy?", ok: (s) => s.k === "non" && s.t === 1, win: "Ba lần. Vậy thể tích hình nón là $V = \\tfrac{1}{3}\\pi r^2 h$." },
      { q: "Nhấn chìm quả cầu vào cốc đầy nước vừa khít nó, rồi nhấc ra. Nước còn lại mấy phần cốc?", ok: (s) => s.k === "cau" && s.t === 1, win: "Còn $\\tfrac{1}{3}$ cốc, tức quả cầu chiếm $\\tfrac{2}{3}$ hình trụ: $V = \\tfrac{2}{3} \\cdot \\pi R^2 \\cdot 2R = \\tfrac{4}{3}\\pi R^3$." },
      { q: "Chỉnh hình nón để thể tích của nó bằng $12\\pi$ cm³.", ok: (s) => s.k === "non" && near(s.r * s.r * s.h, 36), win: (s) => `$\\tfrac{1}{3}\\pi \\cdot ${dec(s.r)}^2 \\cdot ${dec(s.h)} = 12\\pi$.` }],
    fit(s) { const h = s.k === "cau" ? 2 * s.r : s.h, H = s.k === "cau" ? h * 2.25 : h * 2.18; return { at: [s.r * (s.k === "cau" ? 0.75 : 0.12), 0, H / 2], r: Math.hypot(s.r * (s.k === "cau" ? 3.35 : 1.35), H / 2) * 1.03 }; },
    draw(K, s) {
      const { r } = s, O = [0, 0, 0], cau = s.k === "cau", h = cau ? 2 * r : s.h; K.floor(-0.01, 12);
      const water = (P, r0, r1, H) => { if (H < 0.002) return; K.lathe(P, [[r0, 0], [r1, H]], K.glass(C.blue, { op: 0.34, rim: 0.5 })); K.face(K.circle([P[0], P[1], P[2] + H], r1), C.blue, 0.5); };
      if (!cau) {
        const w = pours(s.t, 3), z0 = h * 1.16, L = (w.done / 3) * h, q = Math.cbrt(w.left); water([0, 0, 0.005], r, r, L); K.drum(O, r, r, h, { op: 0.04, rim: 0.2 });
        if (w.left > 0.001) water([0, 0, z0], 0, r * q, h * q); K.drum([0, 0, z0], 0, r, h, { op: 0.05, rim: 0.22, c: C.pri }); if (w.on) K.rod([0, 0, z0], [0, 0, L], 0.045 * r, C.blue);
        const a = -0.4, X = [r * 1.25 * Math.cos(a), r * 1.25 * Math.sin(a), 0]; K.dim(X, add(X, [0, 0, h]), "h", { dx: 18 }); K.dim(add(X, [0, 0, z0]), add(X, [0, 0, z0 + h]), "h"); K.segs([[[0, 0, z0 + h], [r, 0, z0 + h]]], C.ink2, 1.6); K.text([r / 2, 0, z0 + h], "r", { dy: -8 });
        return;
      }
      const d = dunk(s), P = [r * 2.55, 0, 0], L2 = d.out / (PI * r * r); water([0, 0, 0.005], r, r, d.L); K.drum(O, r, r, h, { op: 0.04, rim: 0.2 }); K.orb([0, 0, d.b + r], r * 0.995, { c: C.pri, op: 0.42, rim: 0.8 });
      water([P[0], P[1], 0.005], r, r, L2); K.drum(P, r, r, h, { op: 0.03, rim: 0.16, line: C.ink2, w: 1.6 }); K.text([P[0], P[1], h], "nước tràn ra", { c: "sm", dy: -26 });
      if (s.t > 0.03 && s.t < 0.52) { const g = lerp([r, 0, h], [P[0] - r, 0, h], 0.5); K.tube([[r * 0.99, 0, h], [g[0], 0, h * 1.02], [P[0] - r * 0.9, 0, h * 0.8], [P[0] - r * 0.86, 0, L2]], 0.05 * r, C.blue); }
      if (s.t === 1) { const A = [-r * 1.12, -r * 0.5, 0], B = [P[0] + r * 1.12, r * 0.5, 0]; K.dim(A, add(A, [0, 0, h / 3]), "⅓ cốc", { dx: -8, a: "end", c: "hl" }); K.dim(B, add(B, [0, 0, L2]), "⅔ cốc", { dx: 8, a: "start", c: "hl" }); }
    },
    info(s) {
      const { r, h } = s; if (s.k === "non") { const w = pours(s.t, 3), V = (r * r * h) / 3; return { top: row([`đã đổ $${dec(w.done, 1)}$ lần`], [`$V$ hình nón $${eqv(V * PI, 1)}$ cm³`, "fA"], [`$V$ hình trụ $${eqv(3 * V * PI, 1)}$`, "fP"]), note: T(`Hai hình có cùng đáy bán kính $r = ${dec(r)}$ cm và cùng chiều cao $h = ${dec(h)}$ cm. Mỗi lần đổ hết một nón, nước trong hình trụ dâng thêm đúng một phần ba. Kéo $r$, $h$ thành số khác rồi đong lại, kết quả vẫn là ba lần.`) }; }
      return { top: row([R`V = \tfrac{4}{3}\pi R^3 ${eqv((4 / 3) * PI * r ** 3, 1)}\text{ cm}^3`, "fA"], [`R = ${dec(r)}` + R`\text{ cm}`]), note: T(`Cốc hình trụ vừa khít quả cầu nên có bán kính đáy $R$ và chiều cao $2R$. Phần nước tràn ra đúng bằng thể tích quả cầu, đựng được $\\tfrac{2}{3}$ cốc bên cạnh. So với bài đong nón: một quả cầu cộng một hình nón vừa đầy hình trụ.`) };
    },
  });
})();
