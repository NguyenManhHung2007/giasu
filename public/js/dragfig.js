/* Bộ khung cho mô phỏng kéo thả bằng SVG (trang chủ và mục Mô phỏng).
   Mỗi hình là một object:
   { id, tab, title, grade, topic, view: {x0, y1, u}, bg: "axes" | "grid" | "none",
     state()            trạng thái ban đầu
     goal(s)            câu thử thách (HTML)
     handles: [{k, label(s)}], pos(s, k) → [x, y], move(s, k, x, y) → true nếu có đổi
     step               bước phím mũi tên
     ctrls: [{type: "range" | "play" | "seg" | "act", ...}]   seg có thêm title (nhãn nhìn thấy); act: nút bấm gọi run(s)
     subj: "khtn" (không ghi là Toán), les: {khối: [số bài]}   để nối với trang Kiến thức từng bài
     orbit: true        hình không gian: kéo trên nền để xoay (đổi s.yaw, s.pit); dùng cam() để chiếu điểm (x, y, z) lên khung
     draw(s) → {svg, top, note, done, ok}   ok: câu hiện khi làm xong thử thách }
   Toạ độ trong move/pos là toạ độ toán học (y hướng lên), khung vẽ luôn W × H điểm. */
(function () {
  const W = 374, H = 272;
  const tex = (s) => (window.katex ? katex.renderToString(String(s), { throwOnError: false, strict: false }) : s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Số viết kiểu Việt Nam cho KaTeX: dấu phẩy thập phân, tối đa d chữ số
  const dec = (v, d = 2) => {
    const r = +(+v).toFixed(d);
    return (r < 0 ? "-" : "") + String(Math.abs(r)).replace(".", "{,}");
  };
  // Như dec nhưng kèm dấu = hoặc ≈ tuỳ số có bị làm tròn không
  const eqv = (v, d = 2) => (Math.abs(v - +(+v).toFixed(d)) < 1e-9 ? "= " : "\\approx ") + dec(v, d);
  // Số cho chữ trong SVG
  const plain = (v, d = 2) => String(+(+v).toFixed(d)).replace(".", ",").replace("-", "−");

  // ----- Hình học dùng chung (toạ độ toán học) -----
  const G = {
    sub: (P, Q) => [P[0] - Q[0], P[1] - Q[1]],
    dot: (u, v) => u[0] * v[0] + u[1] * v[1],
    cross: (u, v) => u[0] * v[1] - u[1] * v[0],
    len: (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]),
    mid: (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2],
    lerp: (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t],
    // Góc PQR (đỉnh Q), độ
    ang: (P, Q, R) => { const u = G.sub(P, Q), v = G.sub(R, Q); return (Math.atan2(Math.abs(G.cross(u, v)), G.dot(u, v)) * 180) / Math.PI; },
    // Chân đường vuông góc từ P xuống đường thẳng QR
    foot: (P, Q, R) => { const d = G.sub(R, Q), t = G.dot(G.sub(P, Q), d) / G.dot(d, d); return [Q[0] + d[0] * t, Q[1] + d[1] * t]; },
  };

  // ----- Bút vẽ: đổi toạ độ toán học sang chuỗi SVG -----
  function pen(view) {
    const { x0, y1, u } = view;
    const X = (x) => +((x - x0) * u).toFixed(2), Y = (y) => +((y1 - y) * u).toFixed(2);
    const at = (P) => `${X(P[0])} ${Y(P[1])}`;
    const p = {
      X, Y, u,
      seg: (P, Q, c = "ln") => `<path class="${c}" d="M${at(P)}L${at(Q)}"/>`,
      // Đường thẳng qua P, Q kéo dài hết khung
      line: (P, Q, c = "ln") => { const d = G.sub(Q, P), k = 60 / (Math.hypot(...d) || 1); return p.seg([P[0] - d[0] * k, P[1] - d[1] * k], [P[0] + d[0] * k, P[1] + d[1] * k], c); },
      poly: (Ps, c) => `<path class="${c}" d="M${Ps.map(at).join("L")}Z"/>`,
      circle: (O, r, c) => `<circle class="${c}" cx="${X(O[0])}" cy="${Y(O[1])}" r="${+(r * u).toFixed(2)}"/>`,
      dot: (P, c = "ix", r = 4.5) => `<circle class="${c}" cx="${X(P[0])}" cy="${Y(P[1])}" r="${r}"/>`,
      // Chữ đặt cách P một đoạn (dx, dy) điểm ảnh; luôn nằm trong khung
      text: (P, t, dx = 0, dy = 0, c = "nm", anchor = "middle") => `<text class="${c}" x="${clamp(X(P[0]) + dx, 9, W - 9)}" y="${clamp(Y(P[1]) + dy, 14, H - 6)}" text-anchor="${anchor}">${t}</text>`,
      // Tên điểm, đẩy ra xa điểm C (thường là tâm hình)
      name: (P, t, C, r = 16, c = "nm") => { const d = [P[0] - C[0], P[1] - C[1]], l = Math.hypot(...d) || 1; return p.text(P, t, (d[0] / l) * r, (-d[1] / l) * r + 6, c); },
      // Hình quạt góc PQR tại đỉnh Q, bán kính r
      wedge: (P, Q, R, r, c) => {
        const a = Math.atan2(P[1] - Q[1], P[0] - Q[0]), b = Math.atan2(R[1] - Q[1], R[0] - Q[0]);
        let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI;
        const A = [Q[0] + r * Math.cos(a), Q[1] + r * Math.sin(a)], B = [Q[0] + r * Math.cos(b), Q[1] + r * Math.sin(b)];
        return `<path class="${c}" d="M${at(Q)}L${at(A)}A${(r * u).toFixed(2)} ${(r * u).toFixed(2)} 0 0 ${d > 0 ? 0 : 1} ${at(B)}Z"/>`;
      },
      // Điểm trên tia phân giác góc PQR, cách Q một đoạn r
      inner: (P, Q, R, r) => { const n = (V) => { const d = G.sub(V, Q), l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }, a = n(P), b = n(R), s = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...s) || 1; return [Q[0] + (s[0] / l) * r, Q[1] + (s[1] / l) * r]; },
      // Kí hiệu góc vuông tại Q, hai cạnh hướng về P và R
      right: (P, Q, R, k = 9, c = "sq") => { const n = (V) => { const d = G.sub(V, Q), l = Math.hypot(...d) || 1, z = k / u; return [Q[0] + (d[0] / l) * z, Q[1] + (d[1] / l) * z]; }, a = n(P), b = n(R); return `<path class="${c}" d="M${at(a)}L${at([a[0] + b[0] - Q[0], a[1] + b[1] - Q[1]])}L${at(b)}"/>`; },
      // Vạch đánh dấu đoạn bằng nhau ở giữa PQ
      tick: (P, Q, n = 1) => { const m = G.mid(P, Q), d = G.sub(Q, P), l = Math.hypot(...d) || 1, e = [d[0] / l, d[1] / l]; let o = ""; for (let i = 0; i < n; i++) { const s = ((i - (n - 1) / 2) * 4) / u, c = [m[0] + e[0] * s, m[1] + e[1] * s], z = 5 / u; o += p.seg([c[0] - e[1] * z, c[1] + e[0] * z], [c[0] + e[1] * z, c[1] - e[0] * z], "tk"); } return o; },
    };
    return p;
  }

  // ----- Hình không gian: phép chiếu vuông góc, trục Oz hướng lên như hình vẽ trong SGK -----
  const V3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(...a), lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  };
  function cam(s, c = [0, 0]) { // c: chỗ đặt gốc toạ độ không gian trên khung
    const ca = Math.cos(s.yaw), sa = Math.sin(s.yaw), cb = Math.cos(s.pit), sb = Math.sin(s.pit);
    const at = ([x, y, z]) => [c[0] - x * sa + y * ca, c[1] + z * cb - (x * ca + y * sa) * sb];
    const eye = [ca * cb, sa * cb, sb]; // hướng từ hình tới mắt
    return {
      at, eye, depth: (P) => V3.dot(P, eye),
      // Vị trí t (0..1) trên đoạn AB gần điểm (x, y) của khung nhất; đoạn bị nhìn dọc thì trả về null
      along: (A, B, x, y) => { const a = at(A), d = G.sub(at(B), a), l = G.dot(d, d); return l < 0.02 ? null : G.dot([x - a[0], y - a[1]], d) / l; },
      seg: (p, A, B, k) => p.seg(at(A), at(B), k), poly: (p, Ps, k) => p.poly(Ps.map(at), k), dot: (p, A, ...a) => p.dot(at(A), ...a),
      name: (p, A, t, C, ...a) => p.name(at(A), t, at(C), ...a),
      right: (p, A, Q, B, k = 0.35) => { const n = (M) => { const d = V3.sub(M, Q); return V3.mul(d, k / (V3.len(d) || 1)); }, a = n(A), b = n(B); return `<path class="sq" d="M${[V3.add(Q, a), V3.add(V3.add(Q, a), b), V3.add(Q, b)].map((M) => { const [x, y] = at(M); return `${p.X(x)} ${p.Y(y)}`; }).join("L")}"/>`; },
      // Khối đa diện lồi: V = {tên: điểm}, F = ["SAB", ...]; cạnh khuất vẽ nét đứt
      solid(p, V, F, { fill = "f3", skip = "" } = {}) {
        const pts = Object.values(V), O = pts.reduce((a, b) => V3.add(a, b), [0, 0, 0]).map((v) => v / pts.length), E = {}; let faces = "";
        for (const f of F) {
          const Q = [...f].map((k) => V[k]); let n = V3.cross(V3.sub(Q[1], Q[0]), V3.sub(Q[2], Q[0])); if (V3.dot(n, V3.sub(Q[0], O)) < 0) n = V3.mul(n, -1);
          const front = V3.dot(n, eye) > 1e-6; if (front && fill) faces += p.poly(Q.map(at), fill);
          [...f].forEach((a, i) => { const b = f[(i + 1) % f.length], k = a < b ? a + b : b + a; E[k] = E[k] || front; });
        }
        return faces + Object.entries(E).sort((a, b) => a[1] - b[1]).map(([k, on]) => (skip.includes(k) ? "" : p.seg(at(V[k[0]]), at(V[k[1]]), on ? "ln" : "ds"))).join("");
      },
    };
  }

  function background(def) {
    const { x0, y1, u } = def.view, x1 = x0 + W / u, y0 = y1 - H / u, p = pen(def.view);
    if (def.bg === "none") return "";
    let g = "", t = "", ax = "";
    for (let x = Math.ceil(x0); x <= x1; x++) g += `<path d="M${p.X(x)} 0V${H}"/>`;
    for (let y = Math.ceil(y0); y <= y1; y++) g += `<path d="M0 ${p.Y(y)}H${W}"/>`;
    if (def.bg === "axes") {
      const OX = p.X(0), OY = p.Y(0);
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) if (x) t += `<text x="${p.X(x)}" y="${OY + 15}" text-anchor="middle">${plain(x)}</text>`;
      for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) if (y) t += `<text x="${OX - 6}" y="${p.Y(y) + 4}" text-anchor="end">${plain(y)}</text>`;
      t += `<text x="${OX - 6}" y="${OY + 15}" text-anchor="end" class="it">O</text><text x="${W - 6}" y="${OY - 8}" text-anchor="end" class="it">x</text><text x="${OX + 9}" y="14" class="it">y</text>`;
      ax = `<path d="M0 ${OY}H${W - 1}M${OX} ${H}V1"/><path d="M${W - 8} ${OY - 4}L${W - 1} ${OY}L${W - 8} ${OY + 4}M${OX - 4} 8L${OX} 1L${OX + 4} 8" fill="none"/>`;
    }
    return `<g class="pg">${g}</g><g class="pa">${ax}</g><g class="pt">${t}</g>`;
  }

  const TICK = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.6l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function ctrlHTML(c, s) {
    if (c.type === "act") return `<div class="fig-act"><button type="button" class="btn sm white" data-act="${c.id}">${c.label}</button></div>`;
    if (c.type === "seg" && c.title) return `<div class="fig-segt"><span>${c.title}</span>${ctrlHTML({ ...c, title: "" }, s)}</div>`;
    if (c.type === "seg") return `<div class="fig-seg${c.options.length === 3 ? " s3" : ""}" role="group" aria-label="${c.label}">${c.options.map(([v, l]) => `<button type="button" data-seg="${c.id}" data-v="${v}" aria-pressed="${s[c.id] === v}">${l}</button>`).join("")}</div>`;
    const range = `<input type="range" data-r="${c.id}" min="${c.min ?? 0}" max="${c.max ?? 1}" step="${c.step ?? 0.005}" value="${s[c.id]}" aria-label="${c.aria || c.label}">`;
    if (c.type === "play") return `<div class="fig-play"><button type="button" class="btn sm white" data-play="${c.id}">${c.label}</button>${range}</div>`;
    return `<label><span${c.words ? ' class="w"' : ""}>${c.label}</span>${range}<output></output></label>`;
  }

  // Gắn một hình vào root. opt.onDone(id): gọi lần đầu làm xong thử thách.
  function mountFig(root, def, opt = {}) {
    const s = def.state(), ctrls = def.ctrls || [];
    let raf = 0, solved = false, lastGoal = null;
    root.innerHTML = `<div class="fig fresh">
      <p class="fig-goal"></p>
      <div class="plot-f"></div>
      <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${def.title}">${background(def)}<g class="pv"></g><g class="ph"></g></svg>
      ${def.orbit ? `<p class="fig-hint">Kéo ngang trên nền hình để xoay${def.handles?.length ? ", kéo chấm tròn để đổi hình" : ""}.</p>` : ""}
      ${ctrls.length ? `<div class="plot-ctrl">${ctrls.map((c) => ctrlHTML(c, s)).join("")}</div>` : ""}
      <div class="plot-note" aria-live="polite"></div>
    </div>`;
    const fig = root.firstElementChild, $ = (q) => fig.querySelector(q);
    const svg = $("svg"), p = pen(def.view);

    $(".ph").innerHTML = (def.handles || []).map((h) => `<g class="hd" data-k="${h.k}" tabindex="0" role="button"><circle class="hit" r="21"/><circle class="hp" r="7.5"/><circle class="hv" r="7.5"/></g>`).join("");
    const hands = [...fig.querySelectorAll(".hd")];

    // Dấu câu đứng ngay sau công thức không được rớt xuống dòng một mình: đưa nó vào cuối công thức
    const put = (sel, h) => {
      const el = $(sel); el.innerHTML = h || "";
      el.querySelectorAll(".katex").forEach((k) => { const t = k.nextSibling, b = k.querySelectorAll(".katex-html > .base"), m = t && t.nodeType === 3 && /^[.,;:?!)]+/.exec(t.data); if (m && b.length) { b[b.length - 1].append(m[0]); t.data = t.data.slice(m[0].length); } });
    };
    function draw() {
      const o = def.draw(s, p);
      $(".pv").innerHTML = o.svg;
      if ($(".plot-f").innerHTML !== o.top) $(".plot-f").innerHTML = o.top || "";
      $(".plot-f").hidden = !o.top;
      put(".plot-note", o.note);
      const goal = o.done ? `<span class="ok">${TICK}<span>${o.ok}</span></span>` : def.goal(s);
      if (goal !== lastGoal) { put(".fig-goal", goal); lastGoal = goal; }
      fig.classList.toggle("done", !!o.done);
      if (o.done && !solved) { solved = true; opt.onDone && opt.onDone(def.id); }
      hands.forEach((g, i) => {
        const [x, y] = def.pos(s, g.dataset.k);
        g.setAttribute("transform", `translate(${p.X(x)} ${p.Y(y)})`);
        g.setAttribute("aria-label", `${def.handles[i].label(s)}. Dùng phím mũi tên để di chuyển.`);
      });
      ctrls.forEach((c) => {
        if (c.type === "act") return;
        if (c.type === "seg") return fig.querySelectorAll(`[data-seg="${c.id}"]`).forEach((b) => b.setAttribute("aria-pressed", s[c.id] === b.dataset.v));
        const r = $(`[data-r="${c.id}"]`);
        if (+r.value !== s[c.id]) r.value = s[c.id];
        if (c.type === "play") $(`[data-play="${c.id}"]`).textContent = s[c.id] >= 1 ? c.back : c.label;
        else r.parentNode.querySelector("output").textContent = c.show ? c.show(s[c.id]) : plain(s[c.id]);
      });
    }

    const touched = () => fig.classList.remove("fresh");
    hands.forEach((g) => {
      const k = g.dataset.k;
      const go = (x, y) => { if (def.move(s, k, x, y)) draw(); };
      // Kéo điểm bằng ngón tay thì trang đứng yên; vuốt chỗ khác trên hình vẫn cuộn trang (touch-action trên thẻ con của SVG không đủ)
      g.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
      g.addEventListener("pointerdown", (e) => { e.preventDefault(); touched(); g.setPointerCapture(e.pointerId); g.classList.add("drag"); g.focus({ preventScroll: true }); });
      g.addEventListener("pointermove", (e) => {
        if (!g.hasPointerCapture(e.pointerId)) return;
        const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        go(def.view.x0 + clamp(q.x, 4, W - 4) / p.u, def.view.y1 - clamp(q.y, 4, H - 4) / p.u);
      });
      const up = () => g.classList.remove("drag");
      g.addEventListener("pointerup", up);
      g.addEventListener("lostpointercapture", up);
      g.addEventListener("keydown", (e) => {
        const dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dy = { ArrowDown: -1, ArrowUp: 1 }[e.key] || 0;
        if (!dx && !dy) return;
        e.preventDefault(); touched();
        const [x, y] = def.pos(s, k), st = def.step || 1;
        go(x + dx * st, y + dy * st);
      });
    });

    if (def.orbit) { // xoay hình không gian; trên điện thoại vuốt dọc vẫn cuộn trang (touch-action: pan-y)
      svg.classList.add("orbit"); svg.setAttribute("tabindex", "0"); svg.setAttribute("aria-label", `${def.title}. Dùng phím mũi tên để xoay hình.`);
      const turn = (dx, dy) => { s.yaw -= dx * 0.011; s.pit = clamp(s.pit + dy * 0.009, 0.02, 1.5); draw(); };
      let last = null;
      svg.addEventListener("pointerdown", (e) => { if (e.target.closest(".hd")) return; touched(); last = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId); svg.classList.add("drag"); });
      svg.addEventListener("pointermove", (e) => { if (!last || !svg.hasPointerCapture(e.pointerId)) return; turn(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; });
      const stop = () => { last = null; svg.classList.remove("drag"); };
      svg.addEventListener("pointerup", stop); svg.addEventListener("pointercancel", stop); svg.addEventListener("lostpointercapture", stop);
      svg.addEventListener("keydown", (e) => {
        if (e.target !== svg) return;
        const dx = { ArrowLeft: -12, ArrowRight: 12 }[e.key] || 0, dy = { ArrowDown: 12, ArrowUp: -12 }[e.key] || 0;
        if (dx || dy) { e.preventDefault(); touched(); turn(dx, dy); }
      });
    }

    fig.addEventListener("input", (e) => {
      const id = e.target.dataset.r; if (!id) return;
      cancelAnimationFrame(raf); touched(); s[id] = +e.target.value; draw();
    });
    fig.addEventListener("click", (e) => {
      const seg = e.target.closest("[data-seg]"), play = e.target.closest("[data-play]"), act = e.target.closest("[data-act]");
      if (act) { touched(); ctrls.find((c) => c.id === act.dataset.act).run(s); }
      if (seg) { touched(); s[seg.dataset.seg] = seg.dataset.v; draw(); }
      if (play) {
        cancelAnimationFrame(raf); touched();
        const id = play.dataset.play, from = s[id] >= 1 ? 1 : s[id], to = from >= 1 ? 0 : 1, ms = (ctrls.find((c) => c.id === id).ms || 2200) * Math.abs(to - from);
        if (still()) { s[id] = to; return draw(); }
        const t0 = performance.now();
        const tickf = (t) => {
          if (!fig.isConnected) return;
          const q = clamp((t - t0) / ms, 0, 1);
          s[id] = from + (to - from) * q; draw();
          if (q < 1) raf = requestAnimationFrame(tickf);
        };
        raf = requestAnimationFrame(tickf);
      }
    });
    draw();
    return { state: s, draw };
  }

  window.FIGS = [];
  // Đăng ký hình; hình có topic thì cũng xuất hiện trong mục Mô phỏng của khối đó.
  function addFig(def) {
    window.FIGS.push(def);
    if (def.topic && window.SIMS) window.SIMS.push({ id: def.id, title: def.title, grades: [def.grade], topic: def.topic, subj: def.subj, les: def.les, drag: true, mount(el) { el.innerHTML = '<div class="plot app"></div>'; mountFig(el.firstChild, def); } });
  }
  window.FIGKIT = { mountFig, addFig, cam, V3, pen, tex, dec, eqv, plain, clamp, G, W, H };
})();
