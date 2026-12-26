/* Khung mô phỏng 3D (WebGL, three.js), dùng chung thử thách, thanh trượt, ghi chú với dragfig.js.
   Một hình 3D là một object, đăng ký bằng add3D({...}):
   { id, tab, title, grade, topic, subj, les, tasks | goal, ctrls   như dragfig.js; id trùng một hình SVG thì thay hình đó,
                        còn hình SVG giữ làm bản dự phòng cho máy không chạy được WebGL
     state()            trạng thái ban đầu
     cam: {yaw, pit, r, at}   hướng nhìn đầu (cùng quy ước với cam() ở dragfig.js), bán kính vùng cần nhìn thấy, tâm nhìn
     dark: true         nền trời đêm (chữ tự đổi sang sáng)
     book: true         vẽ kiểu hình trong sách: cạnh khuất nét đứt, tự đổi khi xoay (đổi giữa chừng: gán K.book trong draw)
     views: [[tên, yaw, pit], ...]    nút đổi góc nhìn
     lean(s) → [yaw, pit]   ngả thêm góc nhìn theo s (trải phẳng thì nhìn từ trên xuống), người xem vẫn xoay được
     fit(s) → {r, at}   vùng cần nhìn thấy đổi theo s (hình trải ra rộng hơn...), khung nhìn tự lùi ra
     handles: [{k, label(s), rail(s) → [A, B] | ring(s) → {c, r}, get(s), set(s, t) → true nếu đổi, step, hide(s)}]
                        ring0: r → chấm kéo chỉ là vòng tròn rỗng bán kính r (điểm ảnh) để không che vật;
                        rail: kéo dọc đoạn AB (t từ 0 đến 1); ring: kéo trên đường tròn nằm ngang tâm c bán kính r (t là góc, độ)
     build(K, s)        dựng một lần những thứ nặng (hành tinh, tế bào...)
     draw(K, s)         vẽ lại mỗi khi s đổi; mọi thứ thêm vào K ở đây tự xoá trước lần vẽ sau
     tick(K, s, dt)     chạy từng khung hình khi live(s) đúng
     info(s) → {top, note, done, ok, side: {h, svg}, ...}   phần chữ, không đụng tới 3D nên kiểm tra được bằng Node
     pick(s, key)       bấm vào vật đã gắn key (K.key(mesh, key)) }
   Trục Oz hướng lên trên. Đơn vị tuỳ hình. Bộ vẽ K: xem kit() bên dưới. */
(function () {
  const { T, ctrlsHTML, goals, wire, put, handleSVG, still, clamp, mountFig, V3 } = window.FIGKIT;
  const C = { ink: "#14213d", ink2: "#46536b", blue: "#2f6bdb", blueS: "#a9c3f2", blueL: "#c9d9f7", pri: "#f26b3a", priS: "#ffb799", priL: "#ffd9c9", green: "#13804c", greenS: "#8fd0ab", yellow: "#f2c14e", gray: "#c8d0dc", white: "#ffffff", paper: "#fcfdff", red: "#d7263d", violet: "#7a55c7" };
  const rgb = (h) => ({ x: parseInt(h.slice(1, 3), 16) / 255, y: parseInt(h.slice(3, 5), 16) / 255, z: parseInt(h.slice(5, 7), 16) / 255, isVector3: true });
  const esc = (t) => String(t).replace(/'/g, "′");
  let lib = null;
  const load = () => (lib = lib || import("/vendor/three/three.gs.min.js").catch((e) => { lib = null; throw e; }));

  /* ---------- Bộ vẽ ---------- */
  function kit(X, scene, def) {
    const mats = new Map(), root = new X.Group(), stat = new X.Group(); scene.add(stat, root);
    const v3 = (P) => new X.Vector3(P[0], P[1], P[2]);
    const memo = (key, make) => { let m = mats.get(key); if (!m) mats.set(key, (m = make())); return m; };
    const K = { X, scene, C, g: root, labels: [], keep: [], views: [], picks: [], store: {}, memo, book: !!def.book };
    const add = (o) => { K.g.add(o); return o; };
    K.add = add;
    // Chuyển sang dựng phần cố định (build) hoặc phần vẽ lại (draw)
    K._static = (on) => { K.g = on ? stat : root; };
    const free = (g) => { for (const o of [...g.children]) { g.remove(o); o.traverse((m) => { if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); }); } };
    K._clear = () => { free(root); K.labels = K.keep.slice(); K.views = K.views.filter((f) => f.keep); K.picks = K.picks.filter((m) => m.userData.keep); };
    K._dispose = () => { free(root); free(stat); mats.forEach((m) => { Object.values(m).forEach((t) => t && t.isTexture && t.dispose()); m.dispose && m.dispose(); }); mats.clear(); };

    // --- Chất liệu ---
    K.paint = (c, o = {}) => memo(`p${c}|${o.op ?? 1}|${o.rough ?? 0.78}|${o.metal ?? 0}|${o.side ?? "f"}|${o.glow || ""}|${o.off || 0}`, () => new X.MeshStandardMaterial({ color: c, roughness: o.rough ?? 0.78, metalness: o.metal ?? 0, side: { f: X.FrontSide, b: X.BackSide, d: X.DoubleSide }[o.side ?? "f"], transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, depthWrite: (o.op ?? 1) >= 1, emissive: o.glow || "#000", emissiveIntensity: o.glow ? 1 : 0, polygonOffset: !!o.off, polygonOffsetFactor: o.off || 0, polygonOffsetUnits: o.off || 0 }));
    K.flat = (c, op = 1, side = "d") => memo(`f${c}|${op}|${side}`, () => new X.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: { f: X.FrontSide, b: X.BackSide, d: X.DoubleSide }[side] }));
    // Kính: giữa trong, càng ra rìa càng đậm nên khối cong vẫn thấy rõ hình dạng
    K.glass = (c, o = {}) => memo(`g${c}|${o.op ?? 0.14}|${o.rim ?? 0.6}`, () => {
      const m = new X.MeshStandardMaterial({ color: c, roughness: 0.35, transparent: true, opacity: 1, depthWrite: false, side: X.DoubleSide });
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", `diffuseColor.a = mix(${(o.op ?? 0.14).toFixed(3)}, ${(o.rim ?? 0.6).toFixed(3)}, pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4));\n#include <opaque_fragment>`); };
      m.customProgramCacheKey = () => `gs-glass-${o.op ?? 0.14}-${o.rim ?? 0.6}`;
      return m;
    });
    const ghost = () => memo("occl", () => new X.MeshBasicMaterial({ colorWrite: false, side: X.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }));
    const lineMat = (c, w, dash, hid) => memo(`l${c}|${w}|${dash || 0}|${hid ? 1 : 0}`, () => {
      const m = new X.LineMaterial({ color: c, linewidth: w, worldUnits: false, dashed: !!dash, dashSize: dash || 1, gapSize: (dash || 1) * 0.75 });
      if (hid) { m.depthFunc = X.GreaterDepth; m.depthWrite = false; }
      return m;
    });

    // --- Vật thể ---
    K.mesh = (geo, mat, P) => { const m = new X.Mesh(geo, mat); if (P) m.position.set(...P); m.castShadow = !mat.transparent && mat.colorWrite; m.receiveShadow = !mat.transparent; if (mat.transparent) m.renderOrder = 6; else if (K.book) m.renderOrder = 4; return add(m); };
    const segGeo = (pairs) => { const a = new Float32Array(pairs.length * 6); pairs.forEach(([A, B], i) => a.set([A[0], A[1], A[2], B[0], B[1], B[2]], i * 6)); const g = new X.LineSegmentsGeometry(); g.setPositions(a); return g; };
    // Đoạn thẳng: pairs = [[A, B], ...]; dash: nét đứt; hidden (kiểu sách): phần khuất tự thành nét đứt; top: luôn nổi lên trên
    K.segs = (pairs, c = C.ink, w = 2, o = {}) => {
      if (!pairs.length) return null;
      const geo = segGeo(pairs), l = new X.LineSegments2(geo, lineMat(c, w, o.dash)); if (o.dash) l.computeLineDistances();
      l.renderOrder = o.top ? 5 : K.book ? 2 : 1; l.frustumCulled = false; add(l);
      if (K.book && !o.top && !o.dash && o.hidden !== false) { const h = new X.LineSegments2(geo, lineMat(o.hc || C.ink2, Math.max(1.1, w * 0.62), o.hd || K.dash, true)); h.computeLineDistances(); h.renderOrder = -1; h.frustumCulled = false; add(h); }
      return l;
    };
    K.dash = (def.cam?.r || 3) * 0.045;
    K.path = (pts, c, w, o = {}) => K.segs(pts.slice(1).map((p, i) => [pts[i], p]).concat(o.close ? [[pts[pts.length - 1], pts[0]]] : []), c, w, o);
    K.circle = (O, r, o = {}) => { const n = o.n || 72, [u, w] = K.basis(o.n3 || [0, 0, 1]), a0 = o.a0 || 0, a1 = o.a1 ?? 2 * Math.PI; return Array.from({ length: n + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / n; return V3.add(O, V3.add(V3.mul(u, r * Math.cos(t)), V3.mul(w, r * Math.sin(t)))); }); };
    K.basis = (n) => { const l = V3.len(n), k = V3.mul(n, 1 / l); if (Math.abs(k[2]) > 0.9999) return [[1, 0, 0], [0, Math.sign(k[2]), 0]]; const u = V3.cross([0, 0, 1], k), ul = V3.len(u), a = V3.mul(u, 1 / ul); return [a, V3.cross(k, a)]; };
    const fan = (polys) => { const a = []; for (const P of polys) for (let i = 1; i < P.length - 1; i++) a.push(...P[0], ...P[i], ...P[i + 1]); const g = new X.BufferGeometry(); g.setAttribute("position", new X.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; };
    // Mảnh phẳng (đa giác lồi) tô màu mờ; occl: chắn cạnh phía sau
    K.face = (P, c = C.blue, op = 0.12, o = {}) => { const g = fan([P]); if (o.occl) { const m = new X.Mesh(g, ghost()); m.renderOrder = -2; add(m); } const m = new X.Mesh(g, K.flat(c, op)); m.renderOrder = o.ro ?? 5; return add(m); };
    // Tấm giấy có hai mặt, đón sáng, có viền
    K.sheet = (polys, c, back, o = {}) => { const g = fan(polys); for (const [m, side] of [[K.paint(c, { side: "f", off: 1 }), "f"], [K.paint(back || c, { side: "b", off: 1 }), "b"]]) { const q = new X.Mesh(g, m); q.castShadow = side === "f"; q.receiveShadow = true; add(q); } if (o.edge !== false) polys.forEach((P) => K.path(P, C.ink, o.w || 2, { close: true })); };
    // Mặt cong cho bởi f(u, v), u và v chạy từ 0 đến 1; hai mặt giấy hai màu
    K.skin = (f, nu, nv, c, back, o = {}) => {
      const pos = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...f(i / nu, j / nv));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new X.BufferGeometry(); g.setAttribute("position", new X.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      for (const [m, side] of [[K.paint(c, { side: "f", off: 1, op: o.op }), "f"], [K.paint(back || c, { side: "b", off: 1, op: o.op }), "b"]]) { const q = new X.Mesh(g, m); q.castShadow = side === "f"; q.receiveShadow = true; add(q); }
      return g;
    };
    // Đường ghi kích thước có hai vạch chặn
    K.dim = (A, B, t, o = {}) => { const u = V3.sub(B, A), n = o.n || [1, 0, 0], k = (def.cam?.r || 3) * 0.022, e = V3.mul(n, k / (V3.len(n) || 1)); if (V3.len(u) < 1e-6) return; K.segs([[A, B], [V3.sub(A, e), V3.add(A, e)], [V3.sub(B, e), V3.add(B, e)]], o.color || C.ink2, 1.5, { hidden: false }); K.text(V3.lerp(A, B, o.t ?? 0.5), t, { dx: 14, ...o, c: o.c || "it" }); };
    // Như solid nhưng nhận thẳng danh sách mặt, mỗi mặt là một mảng điểm
    K.hull = (polys, o = {}) => { const V = {}, at = new Map(); let n = 0; const id = (P) => { const k = P.map((v) => v.toFixed(5)).join(); if (!at.has(k)) { at.set(k, "v" + String(n++).padStart(3, "0")); V[at.get(k)] = P; } return at.get(k); }; K.solid(V, polys.map((Q) => Q.map(id)), o); };
    // Khối đa diện lồi kiểu sách: V = {tên: điểm}, F = ["SAB", ...] hoặc mảng tên
    K.solid = (V, F, o = {}) => {
      const polys = F.map((f) => [...f].map((k) => V[k])), g = fan(polys), m = new X.Mesh(g, ghost()); m.renderOrder = -2; add(m);
      if (o.op !== 0) { const q = new X.Mesh(g, K.flat(o.c || C.blue, o.op ?? 0.09, "d")); q.renderOrder = 6; add(q); }
      const seen = new Set(), pairs = []; F.forEach((f) => { const a = [...f]; a.forEach((x, i) => { const y = a[(i + 1) % a.length], k = x < y ? x + y : y + x; if (!seen.has(k) && !(o.skip || []).includes(k)) { seen.add(k); pairs.push([V[x], V[y]]); } }); });
      K.segs(pairs, o.line || C.ink, o.w || 2.2);
    };
    // Khối tròn xoay quanh trục thẳng đứng qua O: profile = [[r, z], ...]
    K.lathe = (O, prof, mat, n = 64, a0 = 0, a1 = 2 * Math.PI, map = null) => {
      const pos = [], idx = [], m = prof.length;
      for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; for (const [r, z] of prof) { const P = [O[0] + r * Math.cos(t), O[1] + r * Math.sin(t), O[2] + z]; pos.push(...(map ? map(P) : P)); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new X.BufferGeometry(); g.setAttribute("position", new X.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      if (a1 - a0 > 6.283) { const N = g.attributes.normal; for (let j = 0; j < m; j++) { const e = n * m + j, x = N.getX(j) + N.getX(e), y = N.getY(j) + N.getY(e), z = N.getZ(j) + N.getZ(e), l = Math.hypot(x, y, z) || 1; N.setXYZ(j, x / l, y / l, z / l); N.setXYZ(e, x / l, y / l, z / l); } }
      return K.mesh(g, mat);
    };
    // Khối trụ, nón, nón cụt đứng kiểu sách: đáy tâm O bán kính r0, đỉnh cao h bán kính r1; đường sinh biên chạy theo góc nhìn
    K.drum = (O, r0, r1, h, o = {}) => {
      const g = K.lathe(O, [[0, 0], [r0, 0], [r1, h], [0, h]], ghost()); g.renderOrder = -2; g.castShadow = false;
      if (o.op !== 0) K.lathe(O, [[r0, 0], [r1, h]], K.glass(o.c || C.blue, { op: o.op ?? 0.1, rim: o.rim ?? 0.42 }));
      if (r0) K.path(K.circle(O, r0), o.line || C.ink, o.w || 2.2); if (r1) K.path(K.circle([O[0], O[1], O[2] + h], r1), o.line || C.ink, o.w || 2.2);
      const sil = K.segs([[O, O], [O, O]], o.line || C.ink, o.w || 2.2, { hidden: false }); if (!sil) return;
      const k = (r0 - r1) / h;
      K.onView((E) => {
        const ex = E[0] - O[0], ey = E[1] - O[1], q = (r0 - k * (E[2] - O[2])) / Math.hypot(ex, ey), f = Math.atan2(ey, ex); sil.visible = Math.abs(q) < 1; if (!sil.visible) return;
        const a = Math.acos(q); sil.geometry.setPositions([f - a, f + a].flatMap((t) => [O[0] + r0 * Math.cos(t), O[1] + r0 * Math.sin(t), O[2], O[0] + r1 * Math.cos(t), O[1] + r1 * Math.sin(t), O[2] + h]));
      });
    };
    // Hình cầu kiểu sách: đường biên chạy theo góc nhìn
    K.orb = (O, r, o = {}) => {
      const sph = new X.SphereGeometry(r, 48, 32), m = new X.Mesh(sph, ghost()); m.position.set(...O); m.renderOrder = -2; add(m);
      if (o.op !== 0) K.mesh(new X.SphereGeometry(r, 64, 40), K.glass(o.c || C.blue, { op: o.op ?? 0.1, rim: o.rim ?? 0.42 }), O);
      const sil = K.segs(Array.from({ length: 96 }, () => [O, O]), o.line || C.ink, o.w || 2.2, { hidden: false });
      K.onView((E) => { const d = V3.sub(E, O), D = V3.len(d); if (D <= r) return; const pts = K.circle(V3.add(O, V3.mul(d, (r * r) / (D * D))), r * Math.sqrt(1 - (r * r) / (D * D)), { n3: d, n: 96 }), a = []; for (let i = 0; i < 96; i++) a.push(...pts[i], ...pts[i + 1]); sil.geometry.setPositions(a); });
    };
    K.onView = (f) => { K.views.push(f); return f; };
    K.ball = (P, r, c, o = {}) => K.mesh(new X.SphereGeometry(r, o.n || 28, o.n ? o.n / 2 : 18), typeof c === "string" ? K.paint(c, o) : c, P);
    K.dot = (P, c = C.ink, k = 1) => K.mesh(new X.SphereGeometry((def.cam?.r || 3) * 0.017 * k, 16, 12), K.flat(c, 1, "f"), P);
    // Que tròn từ A tới B
    K.rod = (A, B, r, c, o = {}) => { const a = v3(A), b = v3(B), L = a.distanceTo(b); if (L < 1e-6) return null; const m = K.mesh(new X.CylinderGeometry(o.r1 ?? r, r, L, o.n || 18), typeof c === "string" ? K.paint(c, o) : c); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new X.Vector3(0, 1, 0), b.sub(a).normalize()); return m; };
    // Mũi tên (lực, vectơ, tia sáng)
    K.arrow = (A, B, c = C.pri, w = 1, o = {}) => { const d = V3.sub(B, A), L = V3.len(d), k = (def.cam?.r || 3) * 0.013 * w; if (L < 1e-4) return; const h = Math.min(L * 0.6, k * 7), M = V3.sub(B, V3.mul(d, h / L)); K.rod(A, M, k, c, o); K.rod(M, B, k * 2.7, c, { ...o, r1: 0 }); };
    K.tube = (pts, r, c, o = {}) => K.mesh(new X.TubeGeometry(new X.CatmullRomCurve3(pts.map(v3), !!o.close, "centripetal"), o.seg || pts.length * 4, r, o.n || 12, !!o.close), typeof c === "string" ? K.paint(c, o) : c);
    // Kí hiệu góc vuông tại Q, cạnh hướng về A và B
    K.right = (A, Q, B, k = (def.cam?.r || 3) * 0.09, c = C.ink2) => { const n = (M) => { const d = V3.sub(M, Q); return V3.mul(d, k / (V3.len(d) || 1)); }, a = n(A), b = n(B); K.path([V3.add(Q, a), V3.add(V3.add(Q, a), b), V3.add(Q, b)], c, 1.4, { hidden: false, top: true }); };
    // Hình quạt góc PQR bán kính r
    K.wedge = (P, Q, S, r, c = C.pri, op = 0.42) => { const u = V3.mul(V3.sub(P, Q), 1 / (V3.len(V3.sub(P, Q)) || 1)), w = V3.mul(V3.sub(S, Q), 1 / (V3.len(V3.sub(S, Q)) || 1)), g = Math.acos(clamp(V3.dot(u, w), -1, 1)); if (g < 0.01 || g > 3.13) return; const pts = [Q]; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(V3.add(Q, V3.add(V3.mul(u, (r * Math.sin((1 - t) * g)) / Math.sin(g)), V3.mul(w, (r * Math.sin(t * g)) / Math.sin(g))))); } K.face(pts, c, op, { ro: 7 }); K.path(pts.slice(1), c, 1.6, { top: true }); };
    // Chữ: from = điểm để đẩy chữ ra xa; r = khoảng đẩy (điểm ảnh); cls: nm (tên điểm nổi bật), it (nghiêng), sm (chú thích), dg (số)
    K.text = (P, t, o = {}) => { const l = { P, t: esc(t), c: o.c || "it", from: o.from, r: o.r ?? 15, dx: o.dx || 0, dy: o.dy || 0, a: o.a || "middle", fill: o.fill, halo: o.h, occ: o.occ, n: esc(t).replace(/<[^>]*>/g, "").replace(/&[^;]+;/g, "x").length }; // occ: [[tâm, bán kính], ...] các quả cầu che được chữ này
      (o.keep ? K.keep : K.labels).push(l); if (o.keep) K.labels.push(l); return l; };
    // Sàn kẻ ô như trang vở, nhạt dần ra rìa
    K.floor = (z = 0, r = def.cam?.r || 3, o = {}) => {
      const m = memo(`floor${o.u || 1}|${r}`, () => new X.ShaderMaterial({ depthWrite: false, side: X.DoubleSide, uniforms: { r: { value: r * 1.25 }, u: { value: o.u || 1 }, c: { value: rgb(o.c || "#c3cfe2") }, b: { value: rgb(C.paper) } }, vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 q; uniform float r; uniform float u; uniform vec3 c; uniform vec3 b; void main(){ vec2 w = fwidth(q / u); vec2 g = abs(fract(q / u - 0.5) - 0.5) / w; float l = 1.0 - min(min(g.x, g.y), 1.0); float f = 1.0 - smoothstep(r * 0.55, r, length(q)); if (length(q) > r) discard; gl_FragColor = vec4(mix(b, c, l * f * 0.9), 1.0); }" }));
      const p = new X.Mesh(new X.PlaneGeometry(r * 2.6, r * 2.6), m); p.position.z = z; p.renderOrder = -5; add(p);
      if (o.shadow ?? !K.book) { const s = new X.Mesh(new X.PlaneGeometry(r * 2.6, r * 2.6), memo("shadow", () => new X.ShadowMaterial({ opacity: 0.13, color: C.ink, depthWrite: false }))); s.position.z = z + 0.001; s.receiveShadow = true; s.renderOrder = -4; add(s); }
    };
    // Trục toạ độ Oxyz
    K.axes = (L = [3, 3, 3], o = {}) => { [["x", [L[0], 0, 0]], ["y", [0, L[1], 0]], ["z", [0, 0, L[2]]]].forEach(([n, A]) => { K.arrow([0, 0, 0], A, C.ink2, 0.55); K.text(A, n, { from: [0, 0, 0], r: 12 }); }); if (o.O !== false) K.text([0, 0, 0], "O", { dx: -11, dy: 12 }); };
    K.key = (m, key) => { m.userData.key = key; m.userData.keep = K.g === stat; K.picks.push(m); return m; };
    // Ảnh vẽ bằng canvas làm bề mặt; url: tải thêm dữ liệu JSON rồi vẽ lại. Chạy ngoài trình duyệt (kiểm tra bằng Node) thì bỏ qua
    K.tex = (key, w, h, paint, url) => memo("t" + key, () => {
      if (typeof document === "undefined") return new X.DataTexture(new Uint8Array([200, 200, 200, 255]), 1, 1);
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); paint(g, w, h);
      const t = new X.CanvasTexture(cv); t.colorSpace = X.SRGBColorSpace; t.anisotropy = 4;
      if (url) fetch(url).then((r) => r.json()).then((d) => { paint(g, w, h, d); t.needsUpdate = true; K.ask && K.ask(); }).catch(() => {});
      return t;
    });
    // Quả cầu có toạ độ địa lí: kinh độ 0 hướng về +x, cực Bắc hướng +z
    K.globe = (r, mat, n = 48) => { const pos = [], uv = [], nor = [], idx = [], m = n / 2; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const lo = (2 * Math.PI * i) / n - Math.PI, la = (Math.PI * j) / m - Math.PI / 2, u = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; nor.push(...u); pos.push(u[0] * r, u[1] * r, u[2] * r); uv.push(i / n, j / m); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new X.BufferGeometry(); g.setAttribute("position", new X.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new X.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new X.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return K.mesh(g, mat); };
    K.skinMat = (t, o = {}) => memo("m" + (o.key || t.uuid), () => new X.MeshStandardMaterial({ map: t, roughness: o.rough ?? 0.95, metalness: 0 }));
    K.stars = (r) => { const a = []; for (let i = 0; i < 420; i++) { const z = 2 * ((i * 0.618034) % 1) - 1, t = i * 2.39996 + Math.sin(i * 12.9) * 2, q = Math.sqrt(1 - z * z); a.push(r * q * Math.cos(t), r * q * Math.sin(t), r * z); } const g = new X.BufferGeometry(); g.setAttribute("position", new X.Float32BufferAttribute(a, 3)); const p = new X.Points(g, memo("stars", () => new X.PointsMaterial({ color: "#c8d4f2", size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.7, depthWrite: false }))); p.renderOrder = -6; add(p); };
    { const w = new X.Mesh(new X.PlaneGeometry(0.001, 0.001), memo("wipe", () => new X.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }))); w.frustumCulled = false; w.renderOrder = 3; w.onBeforeRender = (r) => K.book && r.clearDepth(); stat.add(w); }
    return K;
  }

  /* ---------- Gắn hình 3D vào trang ---------- */
  let GL = null; // dùng chung một bộ dựng hình cho mọi mô phỏng, trình duyệt chỉ cho mở ít ngữ cảnh WebGL
  const icon = (d) => `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const BTN = [["in", "Phóng to", "M10 4v12M4 10h12"], ["out", "Thu nhỏ", "M4 10h12"], ["home", "Về góc nhìn đầu", "M4.5 10a5.5 5.5 0 1 0 1.8-4.1M4 3.6v3.2h3.2"], ["full", "Mở toàn màn hình", "M4 8V4h4M12 4h4v4M16 12v4h-4M8 16H4v-4"]];
  let current = null;

  window.mount3D = function (root, def, opt = {}) {
    if (current) { current.stop(); current = null; }
    const s = def.state(), ctrls = def.ctrls || [], me = { stop() {} }; current = me;
    root.innerHTML = `<div class="fig fresh is3d">
      <p class="fig-goal"></p>
      <div class="plot-f"></div>
      <div class="f3${def.dark ? " dark" : ""}">
        <div class="f3-stage" tabindex="0" role="group" aria-label="${def.title}. Dùng phím mũi tên để xoay hình, phím cộng trừ để phóng to thu nhỏ."><p class="f3-wait"><span class="spin"></span> Đang dựng hình 3D…</p>
          <svg class="f3-ov"><g class="lb"></g><g class="ph">${(def.handles || []).map((h) => handleSVG(h.k)).join("")}</g></svg>
        </div>
        <div class="f3-bar">${def.views ? `<div class="f3-views" role="group" aria-label="Góc nhìn">${def.views.map(([l], i) => `<button type="button" data-view="${i}">${l}</button>`).join("")}</div>` : ""}<div class="f3-btns">${BTN.map(([k, l, d]) => `<button type="button" data-b="${k}" aria-label="${l}" title="${l}">${icon(d)}</button>`).join("")}</div></div>
        <svg class="f3-side" hidden></svg>
      </div>
      <p class="fig-hint">${def.hint || `Kéo trên hình để xoay${def.handles?.length ? ", kéo chấm tròn để đổi hình" : ""}${def.pick ? ", bấm vào từng phần để xem tên" : ""}.`}</p>
      ${ctrlsHTML(ctrls, s)}
      <div class="plot-note" aria-live="polite"></div>
    </div>`;
    const fig = root.firstElementChild, $ = (q) => fig.querySelector(q), stage = $(".f3-stage"), ov = $(".f3-ov"), side = $(".f3-side");
    const goal = goals($(".fig-goal"), def, s, opt), hands = [...fig.querySelectorAll(".hd")];
    let X, K, scene, camera, head = null, ready = false, dead = false, raf = 0, want = false, w = 1, h = 1, k = 1, seen = true;
    const cam0 = { yaw: 0.6, pit: 0.35, r: 3, at: [0, 0, 0], ...def.cam }, view = { yaw: cam0.yaw, pit: cam0.pit, zoom: 1 }, vel = [0, 0], goto = { t: 1 };
    const touched = () => { fig.classList.remove("fresh"); goal.touch(); };
    const live = () => ready && !!def.live && def.live(s) && !still();

    let noteWas = null;
    function words() {
      const o = def.info(s);
      if ($(".plot-f").innerHTML !== o.top) $(".plot-f").innerHTML = o.top || "";
      $(".plot-f").hidden = !o.top;
      if (o.note !== noteWas) put($(".plot-note"), (noteWas = o.note));
      goal.show(o); fig.classList.toggle("done", goal.won);
      if (o.side) { side.removeAttribute("hidden"); side.setAttribute("viewBox", `0 0 374 ${o.side.h}`); side.innerHTML = o.side.svg; } else side.setAttribute("hidden", "");
      sync();
    }
    let lean = def.lean ? def.lean(s) : null;
    function draw() { words(); if (lean) { const q = def.lean(s); view.yaw += q[0] - lean[0]; view.pit = clamp(view.pit + q[1] - lean[1], def.minPit ?? -1.2, 1.52); lean = q; } if (ready) { K._clear(); def.draw && def.draw(K, s); } ask(); }
    const sync = wire(fig, ctrls, s, draw, touched);
    me.state = s; me.draw = draw; me.view = view; me.settle = () => { snapFit = true; goto.t = 1; ask(); }; me.shot = () => { frame(performance.now()); return GL.domElement.toDataURL(); };

    /* Vẽ khung hình: chỉ vẽ khi có thay đổi, để điện thoại đỡ nóng */
    const ask = () => { if (!want && ready) { want = true; raf = requestAnimationFrame(frame); } };
    let t0 = 0;
    function frame(t) {
      want = false; if (dead) return;
      if (!fig.isConnected) return me.stop();
      const dt = Math.min(0.05, (t - (t0 || t)) / 1000); t0 = t;
      if (goto.t < 1) { goto.t = Math.min(1, goto.t + dt * 2.2 + (still() ? 1 : 0)); const q = goto.t * goto.t * (3 - 2 * goto.t); for (const a of ["yaw", "pit", "zoom"]) view[a] = goto.a[a] + (goto.b[a] - goto.a[a]) * q; ask(); }
      if (!last && Math.hypot(...vel) > 0.02 && !still()) { turn(vel[0] * dt * 60, vel[1] * dt * 60); vel[0] *= 0.9; vel[1] *= 0.9; ask(); }
      if (live() && seen) { def.tick(K, s, dt); if (def.sync !== false) words(); ask(); } else t0 = live() ? t0 : 0;
      if (def.fit) { const f = def.fit(s), q = snapFit || still() ? 1 : Math.min(1, dt * 7); snapFit = false; let far = Math.abs(f.r - box.r); box.r += (f.r - box.r) * q; f.at.forEach((v, i) => { far += Math.abs(v - box.at[i]); box.at[i] += (v - box.at[i]) * q; }); if (far > 0.004) ask(); }
      place(); K.views.forEach((f) => f(eyeP)); GL.render(scene, camera); overlay();
      if (def.after) def.after(K, s, GL, camera);
    }
    let eyeP = [0, 0, 0], snapFit = true; const box = { r: cam0.r, at: cam0.at.slice() };
    function place() {
      const f = (cam0.fov || 26) * Math.PI / 360, a = w / h, half = Math.min(f, Math.atan(Math.tan(f) * a)), D = box.r / Math.sin(half) / view.zoom, cp = Math.cos(view.pit), at = box.at;
      eyeP = [at[0] + D * Math.cos(view.yaw) * cp, at[1] + D * Math.sin(view.yaw) * cp, at[2] + D * Math.sin(view.pit)];
      camera.position.set(...eyeP); camera.up.set(0, 0, 1); camera.lookAt(...at); camera.near = D * 0.15; camera.far = D + box.r * (def.dark ? 40 : 8); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); if (head) { head.position.set(...eyeP); head.target.position.set(...at); }
    }
    const px = (P) => { const q = new X.Vector3(P[0], P[1], P[2]).project(camera); return [((q.x + 1) / 2) * w / k, ((1 - q.y) / 2) * h / k, q.z]; };
    const blocked = (P, c, r) => { const d = V3.sub(P, eyeP), L = V3.len(d), u = V3.mul(d, 1 / L), t = V3.dot(V3.sub(c, eyeP), u); return t < L - 1e-3 && V3.len(V3.sub(V3.add(eyeP, V3.mul(u, t)), c)) < r; };
    function overlay() {
      const W1 = w / k, H1 = h / k; let o = "";
      for (const l of K.labels) {
        if (l.hide || (l.occ && l.occ.some(([c, r]) => blocked(l.P, c, r)))) continue;
        let [x, y, z] = px(typeof l.P === "function" ? l.P() : l.P); if (z > 1) continue;
        if (l.from) { const c = px(l.from), dx = x - c[0], dy = y - c[1], d = Math.hypot(dx, dy) || 1; x += (dx / d) * l.r; y += (dy / d) * l.r; }
        const q = Math.min(W1 / 2 - 6, l.n * (l.c === "hl" ? 4.6 : 3.6)), [e0, e1] = l.a === "middle" ? [q, q] : l.a === "end" ? [2 * q, 0] : [0, 2 * q], tx = clamp(x + l.dx, 6 + e0, W1 - 6 - e1), ty = clamp(y + l.dy + 5, 14, H1 - 6);
        o += `<text class="${l.c}" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${l.a}"${l.fill || l.halo ? ` style="${l.fill ? `fill:${l.fill};` : ""}${l.halo ? `--halo:${l.halo}` : ""}"` : ""}>${l.t}</text>`;
      }
      $(".lb").innerHTML = o;
      hands.forEach((g, i) => {
        const d = def.handles[i]; if (d.hide && d.hide(s)) { g.style.display = "none"; return; } g.style.display = "";
        const [x, y] = px(where(d)); g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.setAttribute("aria-label", `${d.label(s)}. Dùng phím mũi tên để di chuyển.`);
      });
    }
    const where = (d) => { const t = d.get(s); if (d.ring) { const q = d.ring(s), a = (t * Math.PI) / 180; return [q.c[0] + q.r * Math.cos(a), q.c[1] + q.r * Math.sin(a), q.c[2]]; } return V3.lerp(...d.rail(s), t); };

    /* Xoay, phóng to, kéo điểm */
    const turn = (dx, dy) => { view.yaw -= dx * 0.009; view.pit = clamp(view.pit + dy * 0.008, def.minPit ?? -1.2, 1.52); };
    const zoom = (q) => { view.zoom = clamp(view.zoom * q, 0.6, 3.2); ask(); };
    const fly = (b) => { goto.a = { ...view }; const d = b.yaw - view.yaw; goto.b = { yaw: view.yaw + Math.atan2(Math.sin(d), Math.cos(d)), pit: b.pit, zoom: b.zoom || 1 }; goto.t = 0; t0 = 0; vel[0] = vel[1] = 0; ask(); };
    let last = null, moved = 0; const pts = new Map();
    stage.addEventListener("pointerdown", (e) => { if (e.target.closest(".hd, button")) return; pts.set(e.pointerId, [e.clientX, e.clientY]); stage.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; moved = 0; vel[0] = vel[1] = 0; goto.t = 1; stage.classList.add("drag"); });
    stage.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      if (pts.size === 2) { const o = [...pts.values()], d0 = Math.hypot(o[0][0] - o[1][0], o[0][1] - o[1][1]); pts.set(e.pointerId, [e.clientX, e.clientY]); const n = [...pts.values()], d1 = Math.hypot(n[0][0] - n[1][0], n[0][1] - n[1][1]); moved = 99; if (d0 > 5) zoom(d1 / d0); return; }
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved < 4) return;
      fig.classList.remove("fresh"); vel[0] = dx; vel[1] = dy; turn(dx, dy); last = [e.clientX, e.clientY]; pts.set(e.pointerId, last); ask();
    });
    const drop = (e) => { if (!pts.delete(e.pointerId)) return; if (!pts.size) { last = null; stage.classList.remove("drag"); if (e.type === "pointerup" && moved < 4) tap(e); else if (e.type !== "pointerup") vel[0] = vel[1] = 0; ask(); } else last = [...pts.values()][0]; };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => stage.addEventListener(n, drop));
    stage.addEventListener("wheel", (e) => { if (!e.ctrlKey && !fig.classList.contains("full")) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
    const ray = (e) => { const r = stage.getBoundingClientRect(), c = new X.Raycaster(); c.setFromCamera(new X.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera); return c; };
    function tap(e) { if (!ready || !def.pick || !K.picks.length) return; const hit = ray(e).intersectObjects(K.picks, false)[0]; touched(); if (def.pick(s, hit ? hit.object.userData.key : null) !== false) draw(); }
    stage.addEventListener("keydown", (e) => {
      if (e.target !== stage) return;
      const dx = { ArrowLeft: -14, ArrowRight: 14 }[e.key] || 0, dy = { ArrowDown: 14, ArrowUp: -14 }[e.key] || 0;
      if (dx || dy) { e.preventDefault(); goto.t = 1; turn(dx, dy); ask(); } else if (e.key === "+" || e.key === "=") zoom(1.15); else if (e.key === "-") zoom(1 / 1.15);
    });
    const full = (on) => { fig.classList.toggle("full", on); document.documentElement.classList.toggle("f3-lock", on); const b = $('[data-b="full"]'); b.setAttribute("aria-label", on ? "Thu nhỏ lại" : "Mở toàn màn hình"); b.title = b.getAttribute("aria-label"); fit(); };
    const onEsc = (e) => { if (e.key === "Escape" && fig.classList.contains("full")) full(false); };
    document.addEventListener("keydown", onEsc);
    fig.addEventListener("click", (e) => {
      const b = e.target.closest("[data-b]"), v = e.target.closest("[data-view]");
      if (v) { const [, yaw, pit, z] = def.views[+v.dataset.view]; fly({ yaw: typeof yaw === "function" ? yaw(s) : yaw, pit: typeof pit === "function" ? pit(s) : pit, zoom: z }); }
      if (!b) return;
      ({ in: () => zoom(1.25), out: () => zoom(0.8), home: () => fly({ yaw: cam0.yaw + (lean ? lean[0] : 0), pit: cam0.pit + (lean ? lean[1] : 0) }), full: () => full(!fig.classList.contains("full")) })[b.dataset.b]();
    });
    hands.forEach((g, i) => {
      const d = def.handles[i]; if (d.ring0) { g.classList.add("vong"); g.querySelectorAll(".hp,.hv").forEach((c) => c.setAttribute("r", d.ring0)); }
      const go = (t) => { if (t !== null && isFinite(t) && d.set(s, t)) draw(); };
      const to = (e) => {
        const r = ray(e).ray, o = r.origin.toArray(), u = r.direction.toArray();
        if (d.ring) { const q = d.ring(s); if (Math.abs(u[2]) < 0.03) return null; const t = (q.c[2] - o[2]) / u[2]; return (Math.atan2(o[1] + u[1] * t - q.c[1], o[0] + u[0] * t - q.c[0]) * 180) / Math.PI; }
        // Điểm trên đoạn AB gần tia nhìn nhất; đoạn bị nhìn dọc thì thôi
        const [A, B] = d.rail(s), a = V3.sub(B, A), m = V3.sub(A, o), aa = V3.dot(a, a), au = V3.dot(a, u), det = aa - au * au; if (det / aa < 0.02) return null;
        return clamp((V3.dot(m, u) * au - V3.dot(m, a)) / det, 0, 1);
      };
      g.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
      g.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!ready) return; touched(); g.setPointerCapture(e.pointerId); g.classList.add("drag"); g.focus({ preventScroll: true }); });
      g.addEventListener("pointermove", (e) => { if (g.hasPointerCapture(e.pointerId)) go(to(e)); });
      const up = () => g.classList.remove("drag");
      g.addEventListener("pointerup", up); g.addEventListener("lostpointercapture", up);
      g.addEventListener("keydown", (e) => { const q = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!q) return; e.preventDefault(); e.stopPropagation(); touched(); const t = d.get(s) + q * (d.step || (d.ring ? 7.5 : 0.05)); go(d.ring ? t : clamp(t, 0, 1)); });
    });

    function fit() {
      if (!ready) return; const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return;
      w = r.width; h = r.height; k = clamp(w / 400, 1, 1.25);
      GL.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); GL.setSize(w, h, false); camera.aspect = w / h; ov.setAttribute("viewBox", `0 0 ${(w / k).toFixed(1)} ${(h / k).toFixed(1)}`); ask();
    }
    const ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
    const io = window.IntersectionObserver ? new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) { t0 = 0; ask(); } }) : null;
    me.stop = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); ro && ro.disconnect(); io && io.disconnect(); document.removeEventListener("keydown", onEsc); document.documentElement.classList.remove("f3-lock"); if (K) K._dispose(); if (GL && GL.domElement.parentNode === stage) GL.domElement.remove(); if (current === me) current = null; };

    words();
    load().then((lib3) => {
      if (dead || !fig.isConnected) return;
      X = lib3;
      if (!GL) {
        GL = new X.WebGLRenderer({ antialias: true, alpha: true }); GL.shadowMap.enabled = true; GL.setClearColor(0x000000, 0);
        GL.domElement.addEventListener("webglcontextlost", (e) => e.preventDefault()); GL.domElement.addEventListener("webglcontextrestored", () => current && current.draw && current.draw());
      }
      GL.toneMapping = X.NoToneMapping; GL.autoClear = true; GL.setScissorTest(false);
      scene = new X.Scene(); camera = new X.PerspectiveCamera(cam0.fov || 26, 1, 0.1, 100);
      const R = cam0.r;
      if (!def.ownLight) {
        scene.add(new X.HemisphereLight("#ffffff", "#c3cee3", 1.55)); const sun = new X.DirectionalLight("#fff6ea", 1.75), at = cam0.at; sun.position.set(at[0] + R * 1.6, at[1] - R * 1.1, at[2] + R * 3); sun.target.position.set(...at); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = R * 0.008;
        Object.assign(sun.shadow.camera, { left: -R * 1.5, right: R * 1.5, top: R * 1.5, bottom: -R * 1.5, near: R * 0.5, far: R * 7 }); scene.add(sun, sun.target);
        head = new X.DirectionalLight("#f3f6ff", 1.15); scene.add(head, head.target); // đèn đi theo mắt để mặt nào quay về người xem cũng sáng
      }
      K = kit(X, scene, def); K.ask = ask; K._static(true); def.build && def.build(K, s); K._static(false);
      stage.prepend(GL.domElement); $(".f3-wait").remove(); ready = true; fig.classList.add("on"); fit(); ro && ro.observe(stage); io && io.observe(stage); draw();
    }).catch((e) => {
      if (dead) return; console.warn("3D:", e);
      me.stop();
      const flat = window.FIGS.find((f) => f.id === def.id);
      if (flat) return mountFig(root, flat, { ...opt, flat: true });
      stage.innerHTML = `<p class="f3-wait">Máy này chưa mở được hình 3D. Em thử cập nhật trình duyệt, hoặc mở bằng Chrome, Safari bản mới nhé.</p>`;
    });
    return me;
  };

  window.FIGS3D = {};
  function add3D(def) {
    window.FIGS3D[def.id] = def;
    const mount = (el) => { el.innerHTML = '<div class="plot app"></div>'; mountFig(el.firstChild, def); };
    const old = window.SIMS.find((m) => m.id === def.id); if (!def.tab) def.tab = (window.FIGS.find((f) => f.id === def.id) || {}).tab;
    if (old) return void Object.assign(old, { title: def.title || old.title, is3d: true, drag: true, mount });
    window.SIMS.push({ id: def.id, title: def.title, grades: def.grades || [def.grade], topic: def.topic, topics: def.topics, subj: def.subj, les: def.les, drag: true, is3d: true, mount });
  }
  // Hàm nhỏ dùng chung ở các file hình 3D
  const { tex } = window.FIGKIT, { sub: vsub, mul: vmul, len: vlen, lerp: vlerp } = V3;
  const H = {
    // Số đọc trên hình: có $...$ thì là chữ kèm công thức, không thì cả chuỗi là công thức
    row: (...a) => a.filter(Boolean).map(([t, c = ""]) => `<span class="${c}">${t.includes("$") ? T(t) : tex(t)}</span>`).join(""),
    snap: (v, k) => Math.round(v / k) * k, near: (a, b, e = 1e-6) => Math.abs(a - b) < e,
    hut: (v, zs, e) => { const z = zs.find((w) => Math.abs(w - v) < e); return z === undefined ? v : z; }, // hút vào giá trị đẹp khi ở gần
    ease: (t) => t * t * (3 - 2 * t), part: (t, a, b) => H.ease(clamp((t - a) / (b - a), 0, 1)),
    unit: (a) => vmul(a, 1 / (vlen(a) || 1)), mid: (a, b) => vlerp(a, b, 0.5), deg: (a) => (a * 180) / Math.PI, rad: (a) => (a * Math.PI) / 180,
    // Góc nhìn thẳng vào mặt phẳng có pháp tuyến n (lấy phía trên)
    facing: (n) => { const m = n[2] < -1e-9 ? vmul(n, -1) : n; return [Math.atan2(m[1], m[0]), Math.asin(clamp(m[2] / vlen(m), -1, 1))]; },
    bbox: (Ps, pad = 1) => { const lo = [0, 1, 2].map((i) => Math.min(...Ps.map((P) => P[i]))), hi = [0, 1, 2].map((i) => Math.max(...Ps.map((P) => P[i]))); return { at: vlerp(lo, hi, 0.5), r: (vlen(vsub(hi, lo)) / 2) * pad }; },
    gcd: (a, b) => (b ? H.gcd(b, a % b) : Math.abs(a)),
  };
  window.FIG3KIT = { add3D, kit, C, H, now: () => current };
})();
