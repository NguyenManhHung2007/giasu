/* Mô phỏng 3D môn Toán lớp 10, 11, 12 (khung ở fig3d.js). Hình trùng id với hình SVG ở thptsims.js thì thay hình đó,
   bản SVG chỉ còn dùng khi máy không chạy được WebGL. */
(function () {
  const { dec, eqv, plain, clamp, T, V3 } = window.FIGKIT, { add3D, C, H: { row, snap, near, hut, ease, unit, mid, deg, rad, facing, gcd, bbox } } = window.FIG3KIT;
  const { add, sub, mul, dot, cross, len, lerp } = V3, R = String.raw, PI = Math.PI, O = [0, 0, 0], hat = (x) => R`\widehat{${x}}`;
  const HH = "Quan hệ vuông góc trong không gian", SS = "Quan hệ song song trong không gian", OX = "Phương pháp tọa độ trong không gian";

  /* ================= LỚP 10: ba đường conic là lát cắt của mặt nón ================= */
  const TK = Math.tan(PI / 6), CA = 1.2, CH = 4;
  // Mặt cắt trong hệ toạ độ của mặt phẳng: s dọc theo hướng dốc, y ngang; y² = k²(a + s·sinβ)² − (ak − s·cosβ)²
  const yy = (b, s) => { const c = Math.cos(b), n = Math.sin(b); return TK * TK * (CA + s * n) ** 2 - (CA * TK - s * c) ** 2; };
  function conic(b) { // các nhánh, mỗi nhánh là dãy [s, y] nằm trong phần mặt nón vẽ được
    const c = Math.cos(b), n = Math.sin(b), z = (s) => -CA - s * n, out = [], S = []; for (let i = 0; i <= 2400; i++) { const s = -9 + (18 * i) / 2400, v = yy(b, s); if (v >= 0 && Math.abs(z(s)) <= CH) S.push(s); }
    let run = []; const flush = () => { if (run.length > 2) { const fine = (s0, s1) => { let a = s0, d = s1; if (yy(b, d) >= 0) return Math.abs(z(d)) > CH ? a : d; for (let i = 0; i < 40; i++) { const m = (a + d) / 2; if (yy(b, m) >= 0) a = m; else d = m; } return a; }; const h = 18 / 2400, a = fine(run[0], run[0] - h), d = fine(run[run.length - 1], run[run.length - 1] + h), N = 90, up = [], dn = []; for (let i = 0; i <= N; i++) { const q = (1 - Math.cos((PI * i) / N)) / 2, s = a + (d - a) * q, y = Math.sqrt(Math.max(0, yy(b, s))); up.push([s, y]); dn.unshift([s, -y]); } out.push({ up, dn, a, d, ca: yy(b, a) < 1e-4, cd: yy(b, d) < 1e-4 }); } run = []; };
    S.forEach((s, i) => { if (i && s - S[i - 1] > 0.01) flush(); run.push(s); }); flush();
    return { out, at: ([s, y]) => [CA * TK - s * c, y, z(s)], n: [-n, 0, c] };
  }
  add3D({
    id: "conecut10", tab: "Cắt mặt nón", title: "Cắt mặt nón: elip, parabol, hypebol từ đâu ra?", grade: 10, topic: "Phương pháp tọa độ trong mặt phẳng",
    cam: { yaw: -1.2, pit: 0.2, r: 5.1, at: [0, 0, -0.35] },
    state: () => ({ b: 20 }),
    ctrls: [{ type: "range", id: "b", label: "Độ dốc", words: true, aria: "Góc giữa mặt phẳng cắt và mặt đáy", min: 0, max: 90, step: 5, show: (v) => `${v}°` }],
    tasks: [
      { q: "Nghiêng mặt phẳng cắt để thiết diện là đường tròn.", ok: (s) => s.b === 0, win: "Mặt phẳng vuông góc với trục thì cắt ra đường tròn." },
      { q: "Tìm độ dốc để vết cắt là một parabol.", ok: (s) => s.b === 60, win: "Chỉ có đúng một độ dốc: $60^\\circ$, khi mặt phẳng song song với một đường sinh của mặt nón." },
      { q: "Tìm một độ dốc để vết cắt có hai nhánh.", ok: (s) => s.b > 60, win: "Dốc hơn đường sinh thì mặt phẳng cắt cả hai nửa mặt nón, được hypebol." }],
    views: [["Nhìn ngang", -PI / 2, 0.02], ["Nhìn thẳng vết cắt", (s) => facing(conic(rad(s.b)).n)[0], (s) => Math.min(1.5, facing(conic(rad(s.b)).n)[1])]],
    build(K) {
      const g = K.glass(C.blue, { op: 0.16, rim: 0.42 }); K.lathe(O, [[0, 0], [CH * TK, CH]], g, 96); K.lathe(O, [[CH * TK, -CH], [0, 0]], g, 96);
      K.path(K.circle([0, 0, CH], CH * TK), C.blue, 1.8); K.path(K.circle([0, 0, -CH], CH * TK), C.blue, 1.8); K.segs([[[0, 0, -CH - 0.5], [0, 0, CH + 0.5]]], C.ink2, 1.3, { dash: 0.16 });
      for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, q = [CH * TK * Math.cos(a), CH * TK * Math.sin(a), CH]; K.segs([[mul(q, -1), q]], C.blueS, 1); }
      K.text([0, 0, CH + 0.5], "trục", { c: "sm", dy: -8, keep: true });
    },
    draw(K, s) {
      const b = rad(s.b), k = conic(b), E = 2.7, lo = Math.max(-5.2, Math.min(...k.out.map((o) => o.a)) - 0.8), hi = Math.min(5.2, Math.max(...k.out.map((o) => o.d)) + 0.8), q = [[lo, -E], [hi, -E], [hi, E], [lo, E]].map(k.at);
      K.face(q, C.pri, 0.17); K.path(q, C.pri, 1.6, { close: true });
      k.out.forEach((o) => { K.path(o.up.map(k.at), C.pri, 4); K.path(o.dn.map(k.at), C.pri, 4); const P = [...o.up, ...o.dn].map(k.at); K.face(P, C.pri, 0.3); });
      if (s.b === 60) { K.segs([[mul([-TK, 0, -1], CH), mul([TK, 0, 1], CH)]], C.green, 3.4); K.text([TK * 2.4, 0, 2.4], "đường sinh", { c: "sm", dx: 10, a: "start", fill: C.green }); }
    },
    info(s) {
      const b = rad(s.b), k = conic(b), nm = s.b === 0 ? "đường tròn" : s.b < 60 ? "elip" : s.b === 60 ? "parabol" : "hypebol", all = k.out.flatMap((o) => [...o.up, ...o.dn]), a0 = Math.min(...all.map((q) => q[0])), a1 = Math.max(...all.map((q) => q[0])), u = Math.min(30, 330 / (a1 - a0 + 0.4)), mx = Math.max(...all.map((q) => q[1])), U = Math.min(u, 66 / mx);
      const X = (v) => (187 + (v - (a0 + a1) / 2) * U).toFixed(1), Y = (v) => (86 - v * U).toFixed(1), d = k.out.map((o) => { const P = [...o.up, ...o.dn]; const f = (Q) => Q.map(([x, y], i) => `${i ? "L" : "M"}${X(x)} ${Y(y)}`).join(""); return `<path class="f3a" d="${f(P)}Z"/>` + (o.ca && o.cd ? `<path class="tg nf" d="${f(P)}Z"/>` : o.ca ? `<path class="tg nf" d="${f([...o.dn, ...o.up])}"/>` : `<path class="tg nf" d="${f(P)}"/>`); }).join("");
      const side = { h: 166, svg: `<path class="ds" d="M12 86H362"/>${d}<text class="sm" x="12" y="18">Vết cắt nhìn thẳng: ${nm}</text>` };
      const note = s.b === 0 ? "Mặt phẳng nằm ngang, vuông góc với trục: mọi điểm của vết cắt cách trục như nhau." : s.b < 60 ? `Mặt phẳng dốc $${s.b}^\\circ$, thoải hơn đường sinh ($60^\\circ$) nên cắt hết mọi đường sinh của một nửa mặt nón. Vết cắt khép kín, càng dốc càng dài ra.${s.b >= 45 ? " Mặt nón kéo dài vô tận, hình chỉ vẽ được một phần." : ""}` : s.b === 60 ? "Mặt phẳng dốc đúng bằng đường sinh nên không bao giờ gặp đường sinh màu xanh lá. Vết cắt hở một đầu, kéo dài mãi." : `Mặt phẳng dốc hơn đường sinh nên cắt cả nửa trên và nửa dưới. Hai nhánh là **một** hypebol.`;
      return { top: row([`vết cắt là **${nm}** $$`.replace(" $$", "$\\,$"), "fA"], [`độ dốc $${s.b}^\\circ$, đường sinh dốc $60^\\circ$`]), note: T(note), side };
    },
  });

  /* ================= LỚP 11 ================= */
  const { CU, CF, CN, SE, onEdge, section } = window.CUBEKIT, MK = [["m", "M"], ["n", "N"], ["q", "P"]];
  const names = (K, V = CU, N = CN) => Object.keys(V).forEach((k) => K.text(V[k], N[k] || k, { from: O }));
  // Chia hình lập phương làm hai theo mặt phẳng n·x = d: trả về các mặt của phần phía dương
  function half(pts, n, d, g) {
    const out = [pts]; for (const f of CF) { const P = [...f].map((k) => CU[k]), Q = []; P.forEach((A, i) => { const B = P[(i + 1) % 4], a = g * (dot(n, A) - d), b = g * (dot(n, B) - d); if (a >= -1e-9) Q.push(A); if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) Q.push(lerp(A, B, a / (a - b))); }); if (Q.length > 2) out.push(Q); } return out;
  }
  const SHAPE = { 3: "tam giác", 4: "tứ giác", 5: "ngũ giác", 6: "lục giác" };
  add3D({
    id: "section11", title: "Cắt hình lập phương: thiết diện là hình gì?", book: true,
    cam: { yaw: 0.42, pit: 0.32, r: 3.9 },
    state: () => ({ m: 0.25, n: 0.75, q: 0.25, g: 0 }),
    ctrls: [{ type: "play", id: "g", label: "Tách hai phần", back: "Ghép lại", aria: "Tách hai phần của khối", ms: 1300 }],
    handles: MK.map(([k, t]) => ({ k, label: (s) => `Điểm ${t} trên cạnh ${CN[SE[k][0]]}${CN[SE[k][1]]}, ở ${Math.round(s[k] * 100)} phần trăm cạnh`, rail: () => [CU[SE[k][0]], CU[SE[k][1]]], get: (s) => s[k], step: 1 / 12, hide: (s) => s.g > 0.02, set(s, t) { const v = clamp(hut(snap(t, 1 / 12), [0.5], 0.09), 0, 1); if (near(v, s[k], 1e-9)) return false; s[k] = v; return true; } })),
    views: [["Nhìn thẳng thiết diện", (s) => facing(section(s).n)[0], (s) => Math.min(1.5, facing(section(s).n)[1])]],
    tasks: [
      { q: "Kéo $M$, $N$, $P$ để thiết diện là một tứ giác.", ok: (s, o) => o.N === 4, win: "Mặt phẳng chỉ cắt bốn mặt. Các cặp cạnh nằm trên hai mặt đối diện luôn song song." },
      { q: "Kéo ba điểm để thiết diện là một ngũ giác.", ok: (s, o) => o.N === 5, win: "Năm cạnh nằm trên năm mặt. Ngũ giác này không thể đều vì có hai cặp cạnh song song." },
      { q: "Kéo ba điểm để thiết diện là **lục giác đều**.", ok: (s) => MK.every(([k]) => near(s[k], 0.5)), win: "Ba trung điểm cho lục giác đều. Mặt phẳng này vuông góc với đường chéo $AC'$." }],
    draw(K, s) {
      const { pts, n } = section(s), d = dot(n, pts[0]), u = unit(n), g = 0.75 * ease(s.g), N = pts.length;
      if (g < 0.01) { K.solid(CU, CF, { op: 0.07 }); K.face(pts, C.pri, 0.34); K.path(pts, C.pri, 3.2, { close: true, hc: C.pri }); pts.forEach((P) => K.dot(P, C.pri, 0.8)); names(K); }
      else [1, -1].forEach((q) => { const v = mul(u, q * g), F = half(pts, n, d, q).map((f) => f.map((P) => add(P, v))); K.hull(F, { op: 0.09 }); K.face(F[0], C.pri, 0.45); K.path(F[0], C.pri, 3, { close: true, hc: C.pri }); Object.keys(CU).forEach((k) => { const e = q * (dot(n, CU[k]) - d); if (e > 1e-9) K.text(add(CU[k], v), CN[k], { from: O }); }); });
      if (g < 0.01) MK.forEach(([k, t]) => K.text(onEdge(s, k), t, { c: "nm", from: O, r: 22 }));
      return N;
    },
    info(s) {
      const { pts } = section(s), N = pts.length, reg = MK.every(([k]) => near(s[k], 0.5)), L = pts.map((P, i) => len(sub(P, pts[(i + 1) % N])));
      return { N, top: row([`thiết diện là **${SHAPE[N]}**, $${N}$ cạnh`, "fA"]), note: T(`Mặt phẳng $(MNP)$ cắt ${N} mặt của hình lập phương nên thiết diện có ${N} cạnh, mỗi cạnh nằm trọn trên một mặt. Hai mặt đối diện song song bị cắt theo hai đoạn song song. Hình lập phương có 6 mặt nên thiết diện nhiều nhất là lục giác.${reg ? ` Ở đây sáu cạnh đều dài $2\\sqrt2 \\approx ${dec(L[0])}$ (cạnh hình lập phương là 4).` : ""}`) };
    },
  });

  const L1 = [CU.A, CU.F], L2 = [CU.B, CU.G]; // AB' và BC'
  const pq = (s) => { const P = lerp(...L1, s.a), Q = lerp(...L2, s.b), d = sub(Q, P), l = len(d), g = (L) => { const u = sub(L[1], L[0]); return deg(Math.acos(clamp(Math.abs(dot(d, u)) / (len(u) * l || 1), 0, 1))); }; return { P, Q, l, g1: g(L1), g2: g(L2) }; };
  add3D({
    id: "skew11", title: "Khoảng cách giữa hai đường thẳng chéo nhau", book: true,
    cam: { yaw: 0.5, pit: 0.3, r: 3.9 },
    state: () => ({ a: 0.25, b: 0.75, w: "0" }),
    ctrls: [{ type: "seg", id: "w", label: "Hai mặt phẳng song song", options: [["0", "Chỉ hai đường"], ["1", "Thêm hai mặt song song"]] }],
    handles: [["a", "P", L1, "AB′"], ["b", "Q", L2, "BC′"]].map(([k, t, L, e]) => ({ k, label: (s) => `Điểm ${t} trên ${e}, ở ${Math.round(s[k] * 100)} phần trăm`, rail: () => L, get: (s) => s[k], step: 1 / 12, set(s, v) { v = clamp(snap(v, 1 / 12), 0, 1); if (near(v, s[k], 1e-9)) return false; s[k] = v; return true; } })),
    views: [["Hai mặt thành hai vạch", rad(135), 0.001], ["Góc nhìn sách", 0.5, 0.3]],
    tasks: [
      { q: "Kéo $P$, $Q$ để $PQ$ song song với đường chéo $AC$ của đáy.", ok: (s) => near(s.a, 0.5) && near(s.b, 0.5), win: "$P$, $Q$ là tâm hai mặt bên, $PQ$ là đường trung bình của tam giác $B'AC$ nên $PQ = \\tfrac{1}{2}AC = 2\\sqrt2$." },
      { q: "Kéo $P$, $Q$ để $PQ$ ngắn nhất.", ok: (s, o) => o.g1 > 89.99 && o.g2 > 89.99, win: "Ngắn nhất khi $PQ$ vuông góc với **cả hai** đường: $PQ = \\tfrac{4}{\\sqrt3} \\approx 2{,}31$." }],
    draw(K, s) {
      const { P, Q, g1, g2 } = pq(s);
      K.solid(CU, CF, { op: 0.05, w: 1.6 }); if (s.w === "1") { K.face([CU.A, CU.F, CU.H], C.pri, 0.24); K.face([CU.B, CU.G, CU.D], C.blue, 0.24); K.path([CU.A, CU.F, CU.H], C.priS, 1.6, { close: true, hidden: false }); K.path([CU.B, CU.G, CU.D], C.blueS, 1.6, { close: true, hidden: false }); }
      K.segs([L1, L2], C.blue, 3.4, { hidden: false }); K.rod(P, Q, 0.045, C.pri); if (g1 > 89.99) K.right(L1[1], P, Q); if (g2 > 89.99) K.right(L2[1], Q, P); names(K); K.text(P, "P", { c: "nm", from: Q, r: 20 }); K.text(Q, "Q", { c: "nm", from: P, r: 20 });
    },
    info(s) { const o = pq(s), done = o.g1 > 89.99 && o.g2 > 89.99; return { ...o, top: row([`PQ ${eqv(o.l)}`, "fA"], [R`(PQ, AB') ${eqv(o.g1, 0)}^\circ`], [R`(PQ, BC') ${eqv(o.g2, 0)}^\circ`]), note: T(done ? "$PQ$ là **đoạn vuông góc chung** của $AB'$ và $BC'$. Nó cũng bằng khoảng cách giữa hai mặt phẳng song song $(AB'D')$ và $(BC'D)$: bấm Hai mặt thành hai vạch để nhìn ngang hai mặt ấy." : "$AB'$ và $BC'$ không cắt nhau, cũng không song song. Khi $PQ$ còn chưa vuông góc với cả hai đường thì vẫn kéo ngắn lại được. Trên giấy hai đường trông như cắt nhau, xoay hình sẽ thấy chúng ở xa nhau.") }; },
  });

  const PY = { A: [-2, -2, 0], B: [2, -2, 0], C: [2, 2, 0], D: [-2, 2, 0] }, PF = ["ABCD", "SAB", "SBC", "SCD", "SDA"];
  const pv = (s) => { const h = s.h, sb = Math.hypot(4, h); return { sc: deg(Math.atan(h / (4 * Math.SQRT2))), nd: deg(Math.atan(h / 4)), kc: (4 * h) / sb, H: lerp(PY.B, [-2, -2, h], 16 / (sb * sb)) }; };
  add3D({
    id: "pyr11", title: "Hình chóp: góc, nhị diện, khoảng cách nằm ở đâu?", book: true,
    cam: { yaw: 0.5, pit: 0.28, r: 4.1, at: [-0.2, -0.2, 2] },
    state: () => ({ h: 2.5, w: "sc" }),
    ctrls: [{ type: "seg", id: "w", label: "Xem yếu tố nào", options: [["sc", "Góc SC, đáy"], ["nd", "Góc nhị diện"], ["kc", "Khoảng cách"]] }],
    handles: [{ k: "S", label: (s) => `Đỉnh S, SA = ${plain(s.h)}`, rail: () => [PY.A, [-2, -2, 6]], get: (s) => s.h / 6, step: 0.25 / 6, set(s, t) { const h = clamp(hut(snap(t * 6, 0.25), [4 * Math.SQRT2], 0.16), 1, 5.75); if (h === s.h) return false; s.h = h; return true; } }],
    views: [["Nhìn dọc BC", -PI / 2, 0.02], ["Từ trên xuống", -PI / 2, 1.5]],
    fit: (s) => ({ at: [-0.1, -0.1, Math.max(s.h, 3) / 2 - 0.1], r: Math.hypot(2.95, Math.max(s.h, 3) / 2) * 1.08 }),
    tasks: [
      { q: "Chọn Góc SC, đáy rồi kéo $S$ để góc ấy bằng $45^\\circ$.", ok: (s, o) => s.w === "sc" && near(o.sc, 45), win: "$SA = AC = 4\\sqrt2$ vì tam giác $SAC$ vuông cân tại $A$." },
      { q: "Chọn Góc nhị diện rồi kéo $S$ để góc nhị diện $[S,BC,A]$ bằng $45^\\circ$.", ok: (s, o) => s.w === "nd" && near(o.nd, 45), win: "$SA = AB = 4$ vì góc phẳng nhị diện là $\\widehat{SBA}$." },
      { q: "Chọn Khoảng cách rồi kéo $S$ để $d(A,(SBC)) = 2{,}4$.", ok: (s, o) => s.w === "kc" && near(o.kc, 2.4), win: "$SA = 3$, tam giác $SAB$ có ba cạnh 3; 4; 5 nên $AH = \\tfrac{3 \\cdot 4}{5} = 2{,}4$." }],
    draw(K, s) {
      const { h, w } = s, S = [-2, -2, h], V = { ...PY, S }, { A, B, C: Cc, D } = V, H = pv(s).H; K.floor(0, 7);
      if (w === "sc") K.face([S, A, Cc], C.pri, 0.2); if (w === "nd") K.face([S, A, B], C.pri, 0.2); if (w === "kc") K.face([S, B, Cc], C.pri, 0.24);
      K.solid(V, PF); K.right(S, A, B); K.right(S, A, D);
      if (w === "sc") { K.segs([[A, Cc]], C.pri, 2.6, { hc: C.pri }); K.segs([[S, Cc]], C.pri, 3.4, { hc: C.pri }); K.wedge(A, Cc, S, 1.1); }
      if (w === "nd") { K.segs([[A, B], [S, B]], C.pri, 3.4, { hc: C.pri }); K.segs([[B, Cc]], C.green, 3.4); K.wedge(A, B, S, 1); K.right(A, B, Cc); K.right(S, B, Cc); }
      if (w === "kc") { K.segs([[A, H]], C.pri, 3.4, { hc: C.pri }); K.right(A, H, B); K.dot(H, C.pri, 1.2); K.text(H, "H", { from: A, r: 17, c: "nm" }); }
      Object.keys(V).forEach((k) => K.text(V[k], k, { from: [0, 0, h / 3], r: k === "S" ? 20 : 16, c: k === "S" ? "nm" : "it" })); K.text(mid(A, B), "4", { from: O, r: 14, c: "dg" });
    },
    info(s) {
      const o = pv(s), { h, w } = s, top = { sc: [R`${hat("SCA")} ${eqv(o.sc, 1)}^\circ`, "fA"], nd: [R`${hat("SBA")} ${eqv(o.nd, 1)}^\circ`, "fA"], kc: [`d(A,(SBC)) = AH ${eqv(o.kc)}`, "fA"] }[w];
      const note = { sc: "$SA \\perp (ABCD)$ nên $AC$ là hình chiếu của $SC$ trên đáy. Góc giữa đường thẳng và mặt phẳng là góc giữa nó và hình chiếu: $\\tan \\widehat{SCA} = \\tfrac{SA}{AC}$ với $AC = 4\\sqrt2$.",
        nd: "Cạnh chung (xanh lá) là $BC$. Tại $B$, cả $AB$ trong đáy và $SB$ trong mặt bên đều vuông góc với $BC$, nên góc phẳng nhị diện là $\\widehat{SBA}$. Bấm Nhìn dọc BC: hai mặt phẳng thu lại thành hai cạnh của góc này.",
        kc: "$BC \\perp (SAB)$ nên $BC \\perp AH$; thêm $AH \\perp SB$ thì $AH \\perp (SBC)$. Vậy $AH$ là khoảng cách: $\\tfrac{1}{AH^2} = \\tfrac{1}{SA^2} + \\tfrac{1}{AB^2}$ với $AB = 4$." }[w];
      return { ...o, top: row([`SA ${eqv(h)}`], top), note: T(note) };
    },
  });

  /* ---------- Phép chiếu song song: bóng nắng ---------- */
  const SHP = { v: "Hình vuông", t: "Tam giác đều", c: "Hình tròn", k: "Hình lập phương" };
  function shade(s) {
    const f = rad(s.f), a = rad(s.a), e = rad(s.e), ray = [-Math.cos(e) * Math.cos(a), -Math.cos(e) * Math.sin(a), -Math.sin(e)], ct = [0, 0, 2.7], tilt = ([x, y, z = 0]) => add(ct, [x * Math.cos(f) - z * Math.sin(f), y, x * Math.sin(f) + z * Math.cos(f)]);
    const loop = s.k === "c" ? Array.from({ length: 48 }, (_, i) => [1.3 * Math.cos((i * PI) / 24), 1.3 * Math.sin((i * PI) / 24)]) : s.k === "t" ? [0, 1, 2].map((i) => [1.4 * Math.cos(PI / 2 + (i * 2 * PI) / 3), 1.4 * Math.sin(PI / 2 + (i * 2 * PI) / 3)]) : [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const P = (s.k === "k" ? [...loop.map(([x, y]) => [x, y, -1]), ...loop.map(([x, y]) => [x, y, 1])] : loop).map(tilt), sh = (Q) => add(Q, mul(ray, Q[2] / Math.sin(e))), n = tilt([0, 0, 1]).map((v, i) => v - ct[i]);
    return { P, S: P.map(sh), sh, ray, ct, flat: s.k !== "k" && Math.abs(dot(n, ray)) < 1e-6 };
  }
  // Hai đa giác lồi trên mặt đất có rời nhau không
  const apart = (A, B) => [A, B].some((P) => P.some((U, i) => { const V = P[(i + 1) % P.length], n = [V[1] - U[1], U[0] - V[0]], f = (Q) => Q.map((M) => M[0] * n[0] + M[1] * n[1]), a = f(A), b = f(B); return Math.max(...a) < Math.min(...b) - 1e-6 || Math.max(...b) < Math.min(...a) - 1e-6; }));
  add3D({
    id: "shadow11", tab: "Phép chiếu", title: "Phép chiếu song song: bóng nắng giữ lại điều gì?", grade: 11, topic: SS,
    cam: { yaw: -1.1, pit: 0.36, r: 3.8, at: [0, 0, 1.5] },
    state: () => ({ k: "v", f: 25, e: 60, a: 30 }),
    ctrls: [
      { type: "seg", id: "k", label: "Vật", options: Object.entries(SHP) },
      { type: "range", id: "f", label: "Nghiêng vật", words: true, min: 0, max: 90, step: 5, show: (v) => `${v}°` },
      { type: "range", id: "e", label: "Độ cao nắng", words: true, min: 30, max: 90, step: 5, show: (v) => `${v}°` },
      { type: "range", id: "a", label: "Hướng nắng", words: true, min: 0, max: 180, step: 15, show: (v) => `${v}°` }],
    tasks: [
      { q: "Chỉnh để bóng của hình vuông bằng đúng hình thật.", ok: (s) => s.k === "v" && s.f === 0, win: "Hình song song với mặt đất thì hình chiếu bằng chính nó, nắng chiếu hướng nào cũng vậy." },
      { q: "Chỉnh để bóng của hình vuông chỉ còn là một đoạn thẳng.", ok: (s, o) => s.k === "v" && o.flat, win: "Khi mặt phẳng của hình vuông song song với tia nắng thì cả hình vuông chiếu thành một đoạn thẳng." },
      { q: "Tạo hình biểu diễn của hình lập phương mà bóng của mặt trên và mặt dưới rời hẳn nhau.", ok: (s, o) => s.k === "k" && apart(o.S.slice(0, 4), o.S.slice(4)), win: "Bóng của 12 cạnh gồm ba nhóm, mỗi nhóm bốn đoạn song song và bằng nhau. Đó là quy tắc vẽ hình không gian trong vở." }],
    views: [["Nhìn theo tia nắng", (s) => rad(s.a), (s) => Math.min(1.5, rad(s.e))], ["Nhìn thẳng xuống bóng", -PI / 2, 1.5]],
    fit(s) { const o = shade(s); return bbox([...o.P, ...o.S, add(o.ct, mul(o.ray, -3.1))], 1.02); },
    draw(K, s) {
      const o = shade(s), { P, S } = o, N = P.length; K.floor(0, 6, { shadow: false });
      const edges = s.k === "k" ? [0, 1, 2, 3].flatMap((i) => [[i, (i + 1) % 4], [i + 4, ((i + 1) % 4) + 4], [i, i + 4]]) : P.map((_, i) => [i, (i + 1) % N]);
      if (s.k === "k") { [[0, 1, 2, 3], [4, 5, 6, 7], ...[0, 1, 2, 3].map((i) => [i, (i + 1) % 4, ((i + 1) % 4) + 4, i + 4])].forEach((f) => { K.face(f.map((i) => P[i]), C.pri, 0.1); K.face(f.map((i) => add(S[i], [0, 0, 0.004])), C.ink, 0.07); }); } else { K.face(P, C.pri, 0.35); K.face(S.map((Q) => add(Q, [0, 0, 0.004])), C.ink, 0.22); }
      edges.forEach(([i, j]) => { K.rod(P[i], P[j], 0.035, C.pri); }); K.segs(edges.map(([i, j]) => [add(S[i], [0, 0, 0.012]), add(S[j], [0, 0, 0.012])]), C.ink, 2.6);
      const pick = s.k === "c" ? [0, 12, 24, 36] : P.map((_, i) => i); K.segs(pick.map((i) => [sub(P[i], mul(o.ray, 1.5)), S[i]]), C.yellow, 1.8);
      if (s.k !== "k") { const M = s.k === "t" ? [mid(P[0], P[1]), P[2]] : s.k === "c" ? [P[0], P[24]] : [P[0], P[2]], m = s.k === "t" ? M[0] : mid(...M); K.segs([M], C.blue, 2); K.segs([M.map((Q) => add(o.sh(Q), [0, 0, 0.012]))], C.blue, 2); K.ball(m, 0.07, C.blue); K.ball(add(o.sh(m), [0, 0, 0.03]), 0.07, C.blue); K.text(m, "M", { dx: 13, c: "nm" }); K.text(o.sh(m), "M′", { dx: 15, dy: 4, c: "nm" }); }
      const Z = add(o.ct, mul(o.ray, -3.1)); K.ball(Z, 0.2, C.yellow, { glow: "#d99a1c" }); K.text(Z, "hướng nắng", { c: "sm", dy: 22 }); K.text(S[0], "bóng", { c: "sm", from: S.reduce(add, O).map((v) => v / N), r: 18, dy: 4 });
    },
    info(s) {
      const o = shade(s), note = { v: "Các tia nắng song song với nhau. Hai cạnh đối của hình vuông song song và bằng nhau, bóng của chúng cũng vậy, nên bóng là **hình bình hành**. Góc vuông và độ dài thì không giữ được.", t: "Bóng của tam giác đều có thể là tam giác bất kì, nhưng $M$ là trung điểm của cạnh thì $M'$ vẫn là trung điểm của bóng cạnh đó. Vì vậy trọng tâm chiếu thành trọng tâm.", c: "Bóng của hình tròn là **elip**. Đường kính chiếu thành đường kính, tâm $M$ chiếu thành tâm $M'$ của elip.", k: "Đây chính là cách vẽ hình lập phương trong vở: cạnh song song vẽ song song, cạnh bằng nhau và song song vẽ bằng nhau, trung điểm vẽ ở giữa." }[s.k];
      return { ...o, top: row([o.flat ? "bóng là một **đoạn thẳng** $$".replace(" $$", "$\\,$") : `bóng của ${SHP[s.k].toLowerCase()}$\\,$`, "fA"], [`nghiêng $${s.f}^\\circ$, nắng cao $${s.e}^\\circ$`]), note: T(o.flat ? "Tia nắng nằm ngay trong mặt phẳng của hình nên mọi điểm chiếu vào cùng một đường thẳng. Khi vẽ hình không gian phải tránh hướng chiếu này." : note) };
    },
  });

  /* ================= LỚP 12 ================= */

  /* ---------- Gấp hộp có thể tích lớn nhất ---------- */
  const vol = (x) => x * (12 - 2 * x) * (12 - 2 * x);
  add3D({
    id: "box12", title: "Gấp hộp: cắt góc bao nhiêu thì đựng được nhiều nhất?",
    cam: { yaw: -1.05, pit: 0.62, r: 8, at: [0, 0, 0.8] },
    state: () => ({ x: 4, t: 0 }),
    ctrls: [{ type: "range", id: "x", label: "x", aria: "Cạnh hình vuông cắt bỏ", min: 0.25, max: 5.75, step: 0.25, show: (v) => `${plain(v)} cm` }, { type: "play", id: "t", label: "Gấp hộp", back: "Trải phẳng", aria: "Gấp tấm bìa", ms: 1700 }],
    handles: [{ k: "x", label: (s) => `Cạnh hình vuông cắt bỏ, x = ${plain(s.x)} cm`, rail: () => [[6, -6, 0], [0, -6, 0]], get: (s) => s.x / 6, step: 0.25 / 6, hide: (s) => s.t > 0.02, set(s, t) { const x = clamp(hut(snap(t * 6, 0.25), [2], 0.15), 0.25, 5.75); if (x === s.x) return false; s.x = x; return true; } }],
    tasks: [
      { q: "Cắt rồi gấp một chiếc hộp có thể tích $100$ cm³.", ok: (s) => s.t === 1 && near(vol(s.x), 100), win: "$x = 1$: đáy $10 \\times 10$, cao $1$ cm." },
      { q: "Chỉnh $x$ để hộp đựng được nhiều nhất.", ok: (s) => s.x === 2, win: "$V'(x) = (12-2x)(12-6x) = 0$ khi $x = 2$: hộp $8 \\times 8 \\times 2$, đựng được $128$ cm³." }],
    fit: (s) => ({ at: [0, 0, (s.x / 2) * ease(s.t)], r: 8.3 - 1.1 * ease(s.t) }),
    draw(K, s) {
      const { x } = s, b = 6 - x, g = (PI / 2) * ease(s.t), B = [[b, -b, 0], [b, b, 0], [-b, b, 0], [-b, -b, 0]]; K.floor(-0.02, 13);
      const flap = B.map((P, i) => { const Q = B[(i + 1) % 4], u = unit(mid(P, Q)), e = add(mul(u, x * Math.cos(g)), [0, 0, x * Math.sin(g)]); return [P, add(P, e), add(Q, e), Q]; });
      K.sheet([B], C.blueS, "#eef3fd"); K.sheet(flap, "#dbe6fb", C.blueS);
      if (s.t < 0.02) [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([i, j]) => { const q = [[i * b, j * b, 0], [i * 6, j * b, 0], [i * 6, j * 6, 0], [i * b, j * 6, 0]]; K.path(q, C.pri, 1.8, { close: true, dash: 0.22 }); K.face(q, C.pri, 0.1); });
      if (s.t < 0.02) { K.text([6 - x / 2, -6, 0], "x", { c: "nm", dy: 16 }); K.text([-b / 2, -6, 0], `${plain(12 - 2 * x)} cm`, { c: "dg", dy: 14 }); K.text([0, 6, 0], "12 cm", { c: "dg", dy: -12 }); }
      if (s.t === 1) { const q = [b, -b, 0]; K.text(add(q, [0, 0, x / 2]), "x", { c: "nm", dx: 12 }); K.text([0, -b, 0], `${plain(2 * b)} cm`, { c: "dg", dy: 15 }); K.text([b, 0, 0], `${plain(2 * b)} cm`, { c: "dg", dx: 14, dy: 12 }); }
    },
    info(s) {
      const { x } = s, V = vol(x), dV = (12 - 2 * x) * (12 - 6 * x), X = (v) => +(46 + v * 50).toFixed(1), Y = (v) => +(150 - v * 0.95).toFixed(1); let d = ""; for (let i = 0; i <= 80; i++) { const u = (6 * i) / 80; d += `${i ? "L" : "M"}${X(u)} ${Y(vol(u))}`; }
      const m = dV * 0.95 / 50, l = 34 / Math.hypot(1, m), side = { h: 174, svg: `<path class="ln2" d="M46 150H356M46 150V14"/><text class="it" x="34" y="22">V</text><text class="it" x="362" y="155">x</text>${[2, 4, 6].map((v) => `<text class="sm" x="${X(v)}" y="167" text-anchor="middle">${v}</text>`).join("")}<text class="sm" x="40" y="155" text-anchor="end">0</text><path class="cv nf" d="${d}"/><path class="tg" d="M${X(x) - l} ${Y(V) + l * m}L${X(x) + l} ${Y(V) - l * m}"/><path class="pj" d="M${X(x)} 150V${Y(V)}"/><circle class="ix" cx="${X(x)}" cy="${Y(V)}" r="5"/><text class="dg" x="${clamp(X(x) + 12, 60, 320)}" y="${Y(V) - 9}">${plain(V, 1)}</text>` };
      const note = x === 2 ? "Tiếp tuyến của đồ thị nằm ngang: $V'(2) = 0$. Cắt ít hơn hay nhiều hơn đều được hộp nhỏ hơn." : `Tấm bìa vuông cạnh 12 cm, cắt bốn góc rồi gấp lên: $V(x) = x(12-2x)^2$. ${x < 2 ? "Hộp đang quá nông, cắt sâu thêm thì thể tích tăng" : "Hộp đang quá hẹp, cắt sâu thêm thì thể tích giảm"} ($V'(${dec(x)}) = ${dec(dV)}$).`;
      return { top: row([`x = ${dec(x)}`], [`đáy $${dec(12 - 2 * x)} \\times ${dec(12 - 2 * x)}$`], [R`V = ${dec(V, 3)}\text{ cm}^3`, "fA"]), note: T(note), side };
    },
  });

  /* ---------- Khối tròn xoay ---------- */
  const RV = {
    a: { t: "y = ½(4−x)√x", f: (x) => (Math.sqrt(Math.max(0, x)) * (4 - x)) / 2, tex: R`\tfrac{(4-x)\sqrt x}{2}`, V: 16 / 3, vt: R`\tfrac{16\pi}{3}`, big: 4 / 3 },
    n: { t: "y = x/2", f: (x) => x / 2, tex: R`\tfrac{x}{2}`, V: 16 / 3, vt: R`\tfrac{16\pi}{3}`, big: 4, nm: "hình nón có bán kính đáy 2, chiều cao 4" },
    c: { t: "y = √(4x − x²)", f: (x) => Math.sqrt(Math.max(0, 4 * x - x * x)), tex: R`\sqrt{4x - x^2}`, V: 32 / 3, vt: R`\tfrac{32\pi}{3}`, big: 2, nm: "hình cầu bán kính 2" },
    b: { t: "y = 1 + ½ sin(πx/2)", f: (x) => 1 + 0.5 * Math.sin((PI * x) / 2), tex: R`1 + \tfrac{1}{2}\sin\tfrac{\pi x}{2}`, V: 4.5, vt: R`\tfrac{9\pi}{2}`, big: 1 },
  };
  const disks = (s) => { const f = RV[s.f].f, n = Math.round(s.n), h = 4 / n; let v = 0; const r = []; for (let i = 0; i < n; i++) { const q = f((i + 0.5) * h); r.push(q); v += q * q * h; } return { r, h, v }; };
  add3D({
    id: "revolve12", title: "Khối tròn xoay sinh ra khi quay hình phẳng",
    cam: { yaw: 0.45, pit: 0.3, r: 2.75, at: [0, 0.1, 0] },
    state: () => ({ f: "a", w: "k", t: 0.35, c: 3, n: 8 }),
    ctrls: [
      { type: "seg", id: "f", label: "Hàm số", options: Object.entries(RV).map(([k, v]) => [k, v.t]) },
      { type: "play", id: "t", label: "Quay quanh Ox", back: "Quay lại", aria: "Góc quay", ms: 3600 },
      { type: "seg", id: "w", label: "Cách xem", options: [["k", "Một lát cắt"], ["d", "Xếp đĩa mỏng"]], when: (s) => s.t >= 1 },
      { type: "range", id: "n", label: "Số đĩa", words: true, min: 3, max: 60, step: 1, when: (s) => s.t >= 1 && s.w === "d" }],
    handles: [{ k: "c", label: (s) => `Vị trí lát cắt, x = ${plain(s.c)}`, rail: () => [[0, -2, 0], [0, 2, 0]], get: (s) => s.c / 4, step: 0.025, hide: (s) => s.t >= 1 && s.w === "d", set(s, t) { const c = clamp(hut(snap(t * 4, 0.1), [RV[s.f].big], 0.09), 0.1, 4); if (c === s.c) return false; s.c = c; return true; } }],
    tasks: [
      { q: "Quay đủ một vòng, rồi kéo lát cắt đến chỗ to nhất.", ok: (s) => s.t >= 1 && s.w === "k" && near(s.c, RV[s.f].big, 1e-6), win: "Diện tích lát cắt $S(x) = \\pi f^2(x)$ lớn nhất tại chỗ $f(x)$ lớn nhất." },
      { q: "Chọn hàm số để quay ra được một hình cầu.", ok: (s) => s.t >= 1 && s.f === "c", win: "$y = \\sqrt{4x - x^2}$ là nửa đường tròn tâm $(2;\\,0)$, bán kính 2. $V = \\tfrac{4}{3}\\pi \\cdot 2^3 = \\tfrac{32\\pi}{3}$." },
      { q: "Bấm Xếp đĩa mỏng rồi tăng số đĩa để tổng thể tích lệch chưa tới $0{,}1\\%$.", ok: (s, o) => s.t >= 1 && s.w === "d" && o.err < 0.001, win: "Đĩa càng mỏng, tổng càng sát $\\pi\\int_0^4 f^2(x)\\,dx$. Tích phân chính là giới hạn của tổng này." }],
    views: [["Nhìn dọc trục Ox", PI / 2 - 0.02, 0.02], ["Nhìn ngang", 0, 0.02]],
    draw(K, s) {
      const o = RV[s.f], f = o.f, A = s.t * 2 * PI, full = s.t >= 1, disk = full && s.w === "d", P = (x, a, r = f(x)) => [-r * Math.sin(a), x - 2, r * Math.cos(a)], N = 64, reg = (a) => { const q = [P(0, a, 0)]; for (let i = 0; i <= N; i++) q.push(P((4 * i) / N, a)); q.push(P(4, a, 0)); return q; }, ring = (x, r, a1 = 2 * PI) => Array.from({ length: 73 }, (_, i) => P(x, (a1 * i) / 72, r));
      if (disk) { const d = disks(s); d.r.forEach((r, i) => { const m = K.mesh(new K.X.CylinderGeometry(r, r, d.h * 0.94, 56), K.paint(i % 2 ? C.blueS : "#d5e1fa"), [0, (i + 0.5) * d.h - 2, 0]); m.castShadow = true; if (d.h > 0.15) [0, 1].forEach((j) => K.path(ring((i + j) * d.h, r), C.blue, 1)); }); }
      else if (s.t > 0.004) { const c0 = full ? s.c / 4 : 1; // quay đủ vòng thì để hở phần sau lát cắt cho thấy mặt cắt
        const sk = (u0, u1, op) => { if (u1 - u0 < 1e-3) return; const F = (u, v) => P(4 * (u0 + (u1 - u0) * v), A * (1 - u)), n = Math.max(6, Math.round(80 * s.t)); if (op < 1) { const g = K.glass(C.blue, { op: 0.14, rim: 0.5 }), pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 30; j++) pos.push(...F(i / n, j / 30)); for (let i = 0; i < n; i++) for (let j = 0; j < 30; j++) { const a = i * 31 + j, b = a + 31; idx.push(a, b, a + 1, b, b + 1, a + 1); } const G = new K.X.BufferGeometry(); G.setAttribute("position", new K.X.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); K.mesh(G, g); } else K.skin(F, n, 40, "#9dbbf2", "#d5e1fa"); };
        if (full) { sk(0, c0, 1); sk(c0, 1, 0.3); } else sk(0, 1, 1);
        if (f(4) > 0.01 && full) K.path(ring(4, f(4)), C.blue, 1.6); if (f(0) > 0.01) { K.path(ring(0, f(0), A), C.blue, 1.6); }
      }
      if (!full) { K.face(reg(A), C.pri, 0.5, { ro: 4 }); K.path(reg(A), C.pri, 2.4, { close: true }); } if (!disk) K.path(reg(0).slice(1, -1), C.pri, 2.6); if (!full) { K.face(reg(0), C.blue, 0.22); }
      if (!disk && s.t > 0.004) { const r = f(s.c), Q = [P(s.c, 0, 0), ...ring(s.c, r, A)]; if (r > 0.01) { K.face(Q, C.pri, full ? 0.86 : 0.55, { ro: 4 }); K.path(ring(s.c, r, A), C.pri, 2.6); K.segs([[P(s.c, 0, 0), P(s.c, 0.6, r)]], C.white, 2); if (full && r > 0.5) K.text(P(s.c, 0.6, r * 0.55), "f(x)", { dy: -8 }); } }
      K.arrow([0, -2.6, 0], [0, 2.95, 0], C.ink2, 0.7); K.text([0, 2.95, 0], "x", { dy: 16 }); K.text([0, -2, 0], "O", { dx: -8, dy: 14 }); K.dot([0, -2, 0]);
    },
    info(s) {
      const o = RV[s.f], full = s.t >= 1, r = o.f(s.c), d = disks(s), err = Math.abs(d.v - o.V) / o.V, disk = full && s.w === "d";
      const top = disk ? row([`tổng ${Math.round(s.n)} đĩa $${eqv(d.v * PI, 3)}$`, "fP"], [`V ${eqv(o.V * PI, 3)}`, "fA"]) : row([`góc quay $${Math.round(s.t * 360)}^\\circ$`], [`x ${eqv(s.c)}`], [`S(x) ${eqv(PI * r * r)}`, "fA"]);
      const note = !full ? `Hình phẳng dưới đồ thị $f(x) = ${o.tex}$ trên đoạn $[0;\\,4]$ quay quanh trục $Ox$. Mỗi điểm của đồ thị vẽ ra một đường tròn có tâm nằm trên $Ox$.` : disk ? `Cắt khối thành ${Math.round(s.n)} đĩa dày $\\Delta x ${eqv(4 / Math.round(s.n), 3)}$. Mỗi đĩa là một hình trụ có thể tích $\\pi f^2(x_i)\\,\\Delta x$. Cộng lại rồi cho đĩa mỏng dần thì được $V = \\pi\\int_0^4 f^2(x)\\,dx = ${o.vt}$.`
        : `Mặt phẳng vuông góc với $Ox$ tại $x$ cắt khối theo hình tròn bán kính $f(x)$, diện tích $S(x) = \\pi f^2(x)$. Cộng mọi lát lại: $V = \\pi\\int_0^4 f^2(x)\\,dx = ${o.vt}$.${o.nm ? ` Khối này là ${o.nm}, thử lại bằng công thức đã học ở lớp 9 sẽ thấy khớp.` : ""}`;
      return { top, note: T(note), err };
    },
  });

  /* ---------- Mặt phẳng cắt mặt cầu ---------- */
  add3D({
    id: "sphere12", title: "Mặt phẳng và mặt cầu: cắt, tiếp xúc hay rời nhau", book: true,
    cam: { yaw: 0.5, pit: 0.24, r: 4.4 },
    state: () => ({ d: 1.5, R: 3 }),
    ctrls: [{ type: "range", id: "R", label: "R", aria: "Bán kính mặt cầu", min: 2, max: 5, step: 1 }],
    handles: [{ k: "H", label: (s) => `Hình chiếu H của tâm trên mặt phẳng, cách tâm ${plain(s.d)}`, rail: () => [O, [0, 0, 6]], get: (s) => s.d / 6, step: 0.25 / 6, set(s, t) { const d = clamp(hut(snap(t * 6, 0.25), [s.R], 0.2), 0, 6); if (d === s.d) return false; s.d = d; return true; } }],
    views: [["Nhìn ngang", 0.5, 0.001], ["Từ trên xuống", 0.5, 1.5]],
    fit: (s) => ({ at: [0, 0, 0.35], r: Math.max(s.R * 1.32, s.d + 0.9) }),
    tasks: [
      { q: "Kéo $H$ để mặt phẳng tiếp xúc với mặt cầu.", ok: (s) => s.d === s.R, win: "Tiếp xúc khi $d(I,(P)) = R$. Tiếp điểm chính là hình chiếu $H$ của tâm." },
      { q: "Với $R = 5$, kéo $H$ để đường tròn giao tuyến có bán kính $4$.", ok: (s, o) => s.R === 5 && near(o.r, 4), win: "$d = \\sqrt{R^2 - r^2} = \\sqrt{25 - 16} = 3$." },
      { q: "Kéo $H$ để giao tuyến là đường tròn lớn nhất có thể.", ok: (s) => s.d === 0, win: "Mặt phẳng đi qua tâm: $d = 0$ nên $r = R$." }],
    draw(K, s) {
      const { d, R: q } = s, r = Math.sqrt(Math.max(0, q * q - d * d)), H = [0, 0, d], E = q * 1.25, M = [r * Math.cos(0.1), r * Math.sin(0.1), d];
      K.axes([q * 1.5, q * 1.5, Math.max(q, d) + 0.8], { O: false }); K.orb(O, q); K.path(K.circle(O, q), C.blue, 1.5);
      const pl = [[E, E, d], [-E, E, d], [-E, -E, d], [E, -E, d]]; K.face(pl, C.green, 0.13); K.path(pl, C.green, 1.6, { close: true, hidden: false }); K.text(pl[1], "P", { dx: -12, dy: -4, fill: C.green });
      if (r > 0) { K.face(K.circle(H, r), C.pri, 0.3); K.path(K.circle(H, r), C.pri, 3.2, { hc: C.pri }); }
      K.segs([[O, H]], C.pri, 2.8, { hc: C.pri }); if (r > 0.3) { K.segs([[H, M], [O, M]], C.ink, 2); if (d > 0.3) K.right(O, H, M); K.text(mid(H, M), "r", { dy: -9 }); K.text(mid(O, M), "R", { dy: 13, dx: -4 }); }
      K.dot(O); K.text(O, "I", { dx: 11, dy: 9 }); K.text(H, "H", { c: "nm", dx: 19, dy: -12 }); if (r > 0.3) K.dot(M);
    },
    info(s) {
      const { d, R: q } = s, r = Math.sqrt(Math.max(0, q * q - d * d));
      const note = d > q ? "$d > R$: mọi điểm của mặt phẳng đều cách tâm xa hơn bán kính nên không có điểm chung." : d === q ? `$d = R$: mặt phẳng $z = ${dec(d)}$ chạm mặt cầu tại đúng một điểm $H(0;\\,0;\\,${dec(d)})$ và $IH \\perp (P)$. Muốn tìm tiếp điểm, viết đường thẳng qua tâm theo vectơ pháp tuyến rồi cho cắt $(P)$.` : `$d < R$: giao tuyến là đường tròn tâm $H$. Tam giác vuông cam nối tâm, $H$ và một điểm trên đường tròn cho $r = \\sqrt{R^2 - d^2} = \\sqrt{${q * q} - ${dec(d * d, 4)}} ${eqv(r)}$.`;
      return { r, top: row([`x^2+y^2+z^2 = ${q * q}`, "fP"], [R`(P):\ z = ${dec(d)}`], [r > 0 ? `r ${eqv(r)}` : d === q ? "**tiếp xúc**$\\,$" : "**không cắt**$\\,$", "fA"]), note: T(note.replace("Tam giác vuông cam nối", "Tam giác vuông nối")) };
    },
  });

  /* ---------- Mặt phẳng theo đoạn chắn và vectơ pháp tuyến ---------- */
  const plane = (s) => { const { a, b, c: z } = s, n0 = [b * z, a * z, a * b], g = gcd(gcd(n0[0], n0[1]), n0[2]), n = n0.map((v) => v / g), D = (a * b * z) / g, L = len(n); return { n, D, d: D / L, H: mul(n, D / (L * L)), P: { a: [a, 0, 0], b: [0, b, 0], c: [0, 0, z] } }; };
  add3D({
    id: "plane12", title: "Mặt phẳng trong Oxyz và vectơ pháp tuyến", book: true,
    cam: { yaw: 0.5, pit: 0.26, r: 5, at: [2.1, 2.5, 2.3] },
    state: () => ({ a: 4, b: 5, c: 3 }),
    handles: ["a", "b", "c"].map((k, i) => ({ k, label: (s) => `Điểm ${k.toUpperCase()} trên trục, cách O ${s[k]}`, rail: () => [O, [0, 1, 2].map((j) => (j === i ? 6 : 0))], get: (s) => s[k] / 6, step: 1 / 6, set(s, t) { const v = clamp(Math.round(t * 6), 1, 6); if (v === s[k]) return false; s[k] = v; return true; } })),
    views: [["Nhìn thẳng mặt phẳng", (s) => facing(plane(s).n)[0], (s) => facing(plane(s).n)[1]], ["Mặt phẳng thành vạch", (s) => facing(plane(s).n)[0] + PI / 2, 0.001]],
    tasks: [
      { q: "Kéo $A$, $B$, $C$ để vectơ pháp tuyến là $\\vec n = (1;\\,1;\\,1)$.", ok: (s) => s.a === s.b && s.b === s.c, win: "Ba đoạn chắn bằng nhau thì ba hệ số bằng nhau. Tam giác $ABC$ khi ấy là tam giác đều." },
      { q: "Kéo để mặt phẳng có phương trình $x + 2y + 2z - 6 = 0$.", ok: (s, o) => o.D === 6 && o.n.join() === "1,2,2", win: "Cho hai ẩn bằng 0 để tìm giao với từng trục: $A(6;0;0)$, $B(0;3;0)$, $C(0;0;3)$." },
      { q: "Kéo để khoảng cách từ $O$ đến mặt phẳng đúng bằng 2, mà ba đoạn chắn không cùng một số.", ok: (s, o) => near(o.d, 2), win: (s) => `$\\tfrac{1}{OH^2} = \\tfrac{1}{${s.a}^2} + \\tfrac{1}{${s.b}^2} + \\tfrac{1}{${s.c}^2} = \\tfrac{1}{4}$.` }],
    draw(K, s) {
      const { P, H, n, d } = plane(s), N = add(H, mul(n, 1.9 / len(n))); K.axes([6.7, 6.7, 6.5]); for (let i = 1; i < 7; i++) [[i, 0, 0], [0, i, 0], [0, 0, i]].forEach((Q) => K.dot(Q, C.ink2, 0.45));
      K.solid({ O, A: P.a, B: P.b, C: P.c }, ["ABC", "OAB", "OBC", "OCA"], { op: 0.05, w: 1.6 }); K.face([P.a, P.b, P.c], C.pri, 0.26); K.path([P.a, P.b, P.c], C.pri, 2.8, { close: true, hc: C.pri });
      K.segs([[O, H]], C.blue, 2.6, { hc: C.blue }); K.arrow(H, N, C.pri, 1.2); if (d > 0.7) K.right(O, H, P.c, 0.32); K.dot(H); K.text(N, "n", { c: "nm", dx: 12 }); K.text(H, "H", { dx: 13, dy: 12 });
      ["a", "b", "c"].forEach((k) => K.text(P[k], k.toUpperCase(), { c: "nm", from: k === "c" ? [0, 0.7, s.c] : [0, 0, 1.4], r: 20 }));
    },
    info(s) {
      const o = plane(s), { n, D, d } = o, { a, b, c } = s, mono = (v, t) => (v === 1 ? "" : v) + t;
      return { ...o, top: row([`${mono(n[0], "x")} + ${mono(n[1], "y")} + ${mono(n[2], "z")} - ${D} = 0`, "fA"], [`OH ${eqv(d)}`]), note: T(`Theo đoạn chắn: $\\tfrac{x}{${a}} + \\tfrac{y}{${b}} + \\tfrac{z}{${c}} = 1$. Quy đồng ra phương trình tổng quát, các hệ số là toạ độ vectơ pháp tuyến $\\vec n = (${n.join(";\\,")})$, luôn vuông góc với mặt phẳng dù xoay thế nào. $d(O,(ABC)) = \\tfrac{${D}}{\\sqrt{${n.map((v) => v * v).join("+")}}} ${eqv(d)}$.`) };
    },
  });

  /* ---------- Toạ độ của điểm trong không gian ---------- */
  add3D({
    id: "oxyz12", tab: "Hệ trục Oxyz", title: "Toạ độ của một điểm trong không gian Oxyz", grade: 12, topic: "Vectơ và hệ trục tọa độ trong không gian", book: true,
    cam: { yaw: 0.62, pit: 0.34, r: 5.4 },
    fit: (s) => ({ at: [0.4, 0.4, s.z < 0 ? -0.5 : 0.7], r: 5.5 }),
    state: () => ({ x: 3, y: 3, z: 2 }),
    handles: ["x", "y", "z"].map((k, i) => ({ k, label: (s) => `Hình chiếu của M trên trục O${k}, ${k} = ${s[k]}`, rail: () => [-4, 4].map((v) => [0, 1, 2].map((j) => (j === i ? v : 0))), get: (s) => (s[k] + 4) / 8, step: 1 / 8, set(s, t) { const v = Math.round(t * 8) - 4; if (v === s[k]) return false; s[k] = v; return true; } })),
    views: [["Nhìn mặt (Oyz)", 0, 0.001], ["Nhìn mặt (Oxy)", 0, 1.52]],
    tasks: [
      { q: "Kéo ba chấm trên ba trục để $M$ ở vị trí $(2;\\,4;\\,3)$.", ok: (s) => s.x === 2 && s.y === 4 && s.z === 3, win: "Đi 2 theo $Ox$, 4 theo $Oy$, rồi lên 3 theo $Oz$." },
      { q: "Đưa $M$ đến điểm đối xứng với $(2;\\,4;\\,3)$ qua mặt phẳng $(Oxy)$.", ok: (s) => s.x === 2 && s.y === 4 && s.z === -3, win: "Mặt phẳng $(Oxy)$ là mặt gương nằm ngang, chỉ có $z$ đổi dấu: $(2;\\,4;\\,-3)$." },
      { q: "Tìm một điểm $M$ có ba toạ độ khác 0 và $OM = 3$.", ok: (s) => s.x * s.y * s.z !== 0 && near(Math.hypot(s.x, s.y, s.z), 3), win: (s) => `$OM = \\sqrt{(${s.x})^2 + (${s.y})^2 + (${s.z})^2} = 3$.` }],
    draw(K, s) {
      const { x, y, z } = s, M = [x, y, z], H = [x, y, 0], E = 4.6, V = { O, A: [x, 0, 0], B: H, C: [0, y, 0], D: [0, 0, z], E: [x, 0, z], M, G: [0, y, z] };
      K.face([[-E, -E, 0], [E, -E, 0], [E, E, 0], [-E, E, 0]], C.blue, 0.07); const g = []; for (let i = -4; i <= 4; i++) g.push([[i, -E, 0], [i, E, 0]], [[-E, i, 0], [E, i, 0]]); K.segs(g, "#c9d5ea", 1, { hidden: false });
      K.segs([[[-E, 0, 0], O], [[0, -E, 0], O], [[0, 0, -E], O]], C.ink2, 1.2); K.axes([5.2, 5.2, 5]);
      if (x && y && z) { K.solid(V, ["OABC", "DEMG", "OAED", "CBMG", "ABME", "OCGD"], { c: C.pri, op: 0.07, line: C.priS, w: 1.6 }); }
      K.arrow(O, M, C.pri, 1.1); K.segs([[O, H]], C.blue, 2); if (z) K.segs([[H, M]], C.blue, 2.4, { hc: C.blue }); K.ball(M, 0.13, C.pri); K.dot(H, C.blue, 1.1); if (z && (x || y)) K.right(M, H, O, 0.35);
      K.text(M, `M(${plain(x)}; ${plain(y)}; ${plain(z)})`, { c: "nm", dy: z < 0 ? 20 : -16 }); if (z) K.text(H, "H", { dx: 12, dy: 8 });
      [[V.A, x], [V.C, y], [V.D, z]].forEach(([P, v], i) => v && K.text(P, plain(v), { c: "dg", dx: i === 2 ? -19 : 0, dy: i === 2 ? 0 : 20 }));
    },
    info(s) { const { x, y, z } = s, L = Math.hypot(x, y, z); return { top: row([`M(${x};\\,${y};\\,${z})`, "fA"], [`OM ${eqv(L)}`]), note: T(`Từ $M$ hạ vuông góc xuống mặt phẳng $(Oxy)$ được $H(${x};\\,${y};\\,0)$, rồi từ $H$ chiếu lên hai trục. $\\overrightarrow{OM} = ${x}\\vec i ${y < 0 ? "-" : "+"} ${Math.abs(y)}\\vec j ${z < 0 ? "-" : "+"} ${Math.abs(z)}\\vec k$. Dùng Pythagore hai lần: $OM^2 = OH^2 + HM^2 = x^2 + y^2 + z^2 = ${x * x + y * y + z * z}$.${z < 0 ? " $z$ âm nên $M$ nằm dưới mặt phẳng $(Oxy)$." : ""}`) }; },
  });

  /* ---------- Tích có hướng ---------- */
  const cp = (s) => { const a = [s.a, 0, 0], t = rad(s.g), b = [2 * Math.cos(t), 2 * Math.sin(t), 0].map((v) => +v.toFixed(12)), c = cross(a, b); return { a, b, c, S: len(c) }; };
  add3D({
    id: "cross12", tab: "Tích có hướng", title: "Tích có hướng: vuông góc với cả hai, dài bằng diện tích", grade: 12, topic: OX,
    cam: { yaw: 0.75, pit: 0.38, r: 5, at: [0.6, 0, 0.6] },
    state: () => ({ a: 2, g: 60 }),
    handles: [{ k: "a", label: (s) => `Ngọn vectơ a, dài ${plain(s.a)}`, rail: () => [O, [4, 0, 0]], get: (s) => s.a / 4, step: 0.125, set(s, t) { const v = clamp(snap(t * 4, 0.5), 1, 4); if (v === s.a) return false; s.a = v; return true; } },
      { k: "b", label: (s) => `Ngọn vectơ b, góc ${s.g} độ`, ring: () => ({ c: O, r: 2 }), get: (s) => s.g, step: 15, set(s, t) { const v = ((snap(t, 15) % 360) + 360) % 360; if (v === s.g) return false; s.g = v; return true; } }],
    views: [["Nhìn từ trên xuống", 0, 1.52], ["Nhìn ngang", 0.75, 0.001]],
    tasks: [
      { q: "Kéo $\\vec b$ để tích có hướng $[\\vec a, \\vec b]$ chúc xuống dưới.", ok: (s, o) => o.c[2] < -1e-6, win: "Quay từ $\\vec a$ sang $\\vec b$ theo chiều kim đồng hồ thì vectơ đổi chiều. Đổi chỗ hai vectơ cũng vậy: $[\\vec b, \\vec a] = -[\\vec a, \\vec b]$." },
      { q: "Kéo để $[\\vec a, \\vec b] = \\vec 0$.", ok: (s, o) => o.S < 1e-6, win: "Hai vectơ cùng phương thì hình bình hành bẹp lại, diện tích bằng 0. Đây là cách kiểm tra ba điểm thẳng hàng." },
      { q: "Kéo để tam giác tạo bởi $\\vec a$ và $\\vec b$ có diện tích bằng 3.", ok: (s, o) => near(o.S, 6), win: "$S = \\tfrac{1}{2}\\left|[\\vec a, \\vec b]\\right| = 3$." }],
    fit: (s) => { const z = cp(s).c[2]; return { at: [0.9, 0.2, z / 2.6], r: Math.max(3.4, 2.2 + Math.abs(z) * 0.52) }; },
    draw(K, s) {
      const { a, b, c, S } = cp(s); K.floor(0, 6, { shadow: false }); K.path(K.circle(O, 2), C.gray, 1.4); K.segs([[[-0.4, 0, 0], [4.4, 0, 0]]], C.gray, 1.2);
      if (S > 1e-6) { K.face([O, a, add(a, b), b].map((P) => add(P, [0, 0, 0.01])), C.yellow, 0.5); K.path([O, a, add(a, b), b], C.ink2, 1.4, { close: true }); K.right(a, O, c, 0.3); K.right(b, O, c, 0.3); K.arrow(O, c, C.pri, 1.5); K.text(c, "[a, b]", { c: "nm", dy: c[2] > 0 ? -13 : 20 }); K.text(mul(add(a, b), 0.5), `S = ${plain(S)}`, { c: "dg" }); }
      K.arrow(O, a, C.blue, 1.3); K.arrow(O, b, C.green, 1.3); K.text(a, "a", { c: "nm", from: O, r: 20, fill: C.blue }); K.text(b, "b", { c: "nm", from: O, r: 20, fill: C.green });
      if (S > 1e-6) { const g = s.g > 180 ? s.g - 360 : s.g, e = K.circle([0, 0, 0.02], 0.75, { a0: 0, a1: rad(g), n: 24 }); K.path(e, C.pri, 2.4); K.arrow(e[21], e[24], C.pri, 0.9); }
    },
    info(s) { const o = cp(s), { a, b, S } = o; return { ...o, top: row([R`\left|[\vec a, \vec b]\right| = |\vec a|\,|\vec b|\sin\varphi ${eqv(S)}`, "fA"]), note: T(`$[\\vec a, \\vec b]$ luôn vuông góc với cả $\\vec a$ và $\\vec b$, độ dài đúng bằng diện tích hình bình hành vàng. Chiều theo quy tắc bàn tay phải: khum bốn ngón quay từ $\\vec a$ sang $\\vec b$ thì ngón cái chỉ hướng của $[\\vec a, \\vec b]$. Khi viết phương trình mặt phẳng, đây là cách tìm vectơ pháp tuyến từ hai vectơ nằm trong mặt phẳng.`) }; },
  });
})();
