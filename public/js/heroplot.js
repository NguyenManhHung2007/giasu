// Mô phỏng ở đầu trang chủ: vài hình kéo được (dragfig.js, dragsims.js), chọn bằng hàng tên phía trên.
// Hình mở sẵn: parabol (P): y = ax² và đường thẳng (d) qua hai điểm kéo được, dạng bài giao điểm của Toán 9 (chương VI, SGK KNTT).
(function () {
  const { addFig, mountFig, tex, dec, clamp } = window.FIGKIT;
  // ----- Số hữu tỉ, để hiện đúng phân số thay vì số thập phân -----
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const R = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return { p: p / g, q: q / g }; };
  const add = (x, y) => R(x.p * y.q + y.p * x.q, x.q * y.q);
  const sub = (x, y) => R(x.p * y.q - y.p * x.q, x.q * y.q);
  const mul = (x, y) => R(x.p * y.p, x.q * y.q);
  const div = (x, y) => R(x.p * y.q, x.q * y.p);
  const num = (x) => x.p / x.q;
  const isqrt = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; };
  const texR = (x) => {
    const s = x.p < 0 ? "-" : "";
    if (x.q === 1) return s + Math.abs(x.p);
    // nửa, phần tư của a: viết thập phân cho gọn (0,5; 0,25)
    if (x.q === 2 || x.q === 4) return s + dec(Math.abs(num(x)));
    return `${s}\\tfrac{${Math.abs(x.p)}}{${x.q}}`;
  };
  // Đa thức: [[hệ số, "x^2"], [hệ số, "x"], [hệ số, ""]]
  const poly = (terms) => {
    let out = "";
    for (const [c, v] of terms) {
      if (c.p === 0) continue;
      const neg = c.p < 0, abs = R(Math.abs(c.p), c.q);
      const body = v && abs.p === 1 && abs.q === 1 ? v : texR(abs) + v;
      out += out ? (neg ? " - " : " + ") + body : (neg ? "-" : "") + body;
    }
    return out || "0";
  };

  const X0 = -5.5, X1 = 5.5, Y1 = 5.75, Y0 = -2.25;
  const AS = [-2, -1.5, -1, -0.5, -0.25, 0.25, 0.5, 1, 1.5, 2];

  addFig({
    id: "heroparabola", tab: "Parabol", title: "Giao điểm của parabol và đường thẳng", grade: 9, // không có topic: mục Mô phỏng đã có bài "Parabol & đường thẳng"
    view: { x0: X0, y1: Y1, u: 34 }, bg: "axes", step: 1,
    state: () => ({ P: [-3, -1], Q: [3, 5], i: 7 }),
    goal: () => `Kéo ${tex("(d)")} để nó chỉ chạm ${tex("(P)")} tại một điểm.`,
    handles: [{ k: "P", n: "thứ nhất" }, { k: "Q", n: "thứ hai" }].map((h) => ({ k: h.k, label: (s) => `Điểm ${h.n} trên đường thẳng d, toạ độ (${s[h.k][0]}; ${s[h.k][1]})` })),
    ctrls: [{ type: "range", id: "i", label: "a", aria: "Hệ số a", min: 0, max: AS.length - 1, step: 1, show: (i) => String(AS[i]).replace(".", ",").replace("-", "−") }],
    pos: (s, k) => s[k],
    move(s, k, x, y) {
      x = clamp(Math.round(x), Math.ceil(X0), Math.floor(X1)); y = clamp(Math.round(y), Math.ceil(Y0), Math.floor(Y1));
      const o = s[k === "P" ? "Q" : "P"];
      if (x === o[0]) return false; // không cho (d) thẳng đứng
      if (x === s[k][0] && y === s[k][1]) return false;
      s[k] = [x, y]; return true;
    },
    draw(s, p) {
      const av = AS[s.i], a = R(av * 4, 4), { P, Q } = s;
      const m = R(Q[1] - P[1], Q[0] - P[0]), n = sub(R(P[1]), mul(m, R(P[0]))), lm = num(m), ln = num(n);
      let d = "", down = false;
      for (let i = 0; i <= 440; i++) {
        const x = X0 + (i / 440) * (X1 - X0), y = av * x * x;
        if (y < Y0 - 2 || y > Y1 + 2) { down = false; continue; }
        d += (down ? "L" : "M") + p.X(x) + " " + p.Y(y); down = true;
      }
      // Giao điểm: ax² − mx − n = 0, Δ = m² + 4an
      const D = add(mul(m, m), mul(R(4), mul(a, n))), roots = [], two_a = mul(R(2), a);
      if (D.p === 0) roots.push({ x: div(m, two_a) });
      else if (D.p > 0) {
        const sp = isqrt(D.p), sq = isqrt(D.q);
        if (sp !== null && sq !== null) { const r = R(sp, sq); roots.push({ x: div(sub(m, r), two_a) }, { x: div(add(m, r), two_a) }); }
        else { const r = Math.sqrt(num(D)), ta = num(two_a); roots.push({ v: (lm - r) / ta }, { v: (lm + r) / ta }); }
      }
      roots.forEach((r) => {
        if (r.x) { r.v = num(r.x); r.y = add(mul(m, r.x), n); r.tx = texR(r.x); r.ty = texR(r.y); }
        else { r.tx = "\\approx " + dec(r.v); r.ty = m.p === 0 ? texR(n) : "\\approx " + dec(lm * r.v + ln); }
        r.vy = lm * r.v + ln;
      });
      roots.sort((u, v) => u.v - v.v);
      const names = ["A", "B"];
      let ix = "";
      roots.forEach((r, i) => {
        if (r.vy < Y0 || r.vy > Y1 || r.v < X0 || r.v > X1) return;
        ix += p.seg([r.v, r.vy], [r.v, 0], "pj") + p.dot([r.v, r.vy], "ix", 5.5) + p.text([r.v, r.vy], names[i], i ? 9 : -9, -8, "nm", i ? "start" : "end");
      });
      const eq = `${nw(`${poly([[a, "x^2"]])} = ${poly([[m, "x"], [n, ""]])}`)} ${nw(`\\Leftrightarrow ${poly([[a, "x^2"], [R(-m.p, m.q), "x"], [R(-n.p, n.q), ""]])} = 0`)}`;
      const dl = tex(D.p === 0 ? "\\Delta = 0" : `\\Delta = ${texR(D)} ${D.p > 0 ? ">" : "<"} 0`);
      const pt = (r, i) => nw(`${names[i]}(${r.tx};\\,${r.ty})`);
      const res = D.p < 0 ? "nên (d) không cắt (P)." : D.p === 0 ? `nên (d) tiếp xúc với (P) tại ${pt(roots[0], 0)}.` : `nên (d) cắt (P) tại ${pt(roots[0], 0)} và ${pt(roots[1], 1)}.`;
      return {
        svg: `<path class="cv" d="${d}"/>${p.seg([X0, lm * X0 + ln], [X1, lm * X1 + ln])}${ix}`,
        top: `<span class="fP">${tex("(P)\\colon y = " + poly([[a, "x^2"]]))}</span><span class="fD">${tex("(d)\\colon y = " + poly([[m, "x"], [n, ""]]))}</span>`,
        note: `Hoành độ giao điểm là nghiệm của ${eq}. Có ${dl} ${res}`,
        done: D.p === 0, ok: `Đúng một điểm chung, ${tex("(d)")} tiếp xúc với ${tex("(P)")}.`,
      };
    },
  });
  function nw(t) { return `<span class="eq">${tex(t)}</span>`; }

  // ----- Hàng chọn hình ở trang chủ -----
  const HERO = ["heroparabola", "pytha", "revolve12", "thaukinh", "mattrang"]; // ba hình Toán (hai cấp), hai hình KHTN
  const fig = (id) => window.FIGS.find((f) => f.id === id);
  const TICK = `<svg viewBox="0 0 16 16" width="13" height="13" aria-label="đã làm xong"><path d="M3 8.6l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  window.heroPlotHTML = () => `<div class="plot" id="plot">
    <div class="fig-tabs" role="tablist" aria-label="Chọn mô phỏng">${HERO.map((id, i) => `<button type="button" role="tab" id="ft-${id}" data-f="${id}" aria-controls="figbox" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><small>${fig(id).subj === "khtn" ? "KHTN" : "Toán"} ${fig(id).grade}</small><span>${fig(id).tab}</span></button>`).join("")}</div>
    <div id="figbox" role="tabpanel"></div>
  </div>`;

  window.bindHeroPlot = () => {
    const box = document.getElementById("figbox"), tabs = [...document.querySelectorAll("#plot [role=tab]")];
    if (!box) return;
    const open = (id) => {
      tabs.forEach((b) => { const on = b.dataset.f === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
      box.setAttribute("aria-labelledby", "ft-" + id);
      mountFig(box, fig(id), { onDone: (k) => { const b = tabs.find((x) => x.dataset.f === k); if (!b.querySelector("svg")) b.querySelector("small").insertAdjacentHTML("beforeend", TICK); } });
    };
    tabs.forEach((b, i) => {
      b.onclick = () => open(b.dataset.f);
      b.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); open(n.dataset.f); };
    });
    open(HERO[0]);
  };
})();
