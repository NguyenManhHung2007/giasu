// Đồ thị kéo được ở trang chủ: parabol (P): y = ax² và đường thẳng (d) qua hai điểm kéo được.
// Bài toán giao điểm của (P) và (d) là dạng bài quen thuộc của Toán 9 (chương VI, SGK KNTT).
(function () {
  // ----- Số hữu tỉ, để hiện đúng phân số thay vì số thập phân -----
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const R = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return { p: p / g, q: q / g }; };
  const add = (x, y) => R(x.p * y.q + y.p * x.q, x.q * y.q);
  const sub = (x, y) => R(x.p * y.q - y.p * x.q, x.q * y.q);
  const mul = (x, y) => R(x.p * y.p, x.q * y.q);
  const div = (x, y) => R(x.p * y.q, x.q * y.p);
  const num = (x) => x.p / x.q;
  const isqrt = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; };

  // Số viết kiểu Việt Nam trong KaTeX: dấu phẩy thập phân, phân số khi cần
  const dec = (v) => {
    const r = Math.round(v * 100) / 100;
    const s = String(Math.abs(r)).replace(".", "{,}");
    return (r < 0 ? "-" : "") + s;
  };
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
      let body = v && abs.p === 1 && abs.q === 1 ? v : texR(abs) + v;
      out += out ? (neg ? " - " : " + ") + body : (neg ? "-" : "") + body;
    }
    return out || "0";
  };

  // ----- Khung vẽ -----
  const U = 34, X0 = -5.5, X1 = 5.5, Y0 = -2.5, Y1 = 6.5;
  const W = (X1 - X0) * U, H = (Y1 - Y0) * U;
  const sx = (x) => +((x - X0) * U).toFixed(2), sy = (y) => +((Y1 - y) * U).toFixed(2);
  const AS = [-2, -1.5, -1, -0.5, -0.25, 0.25, 0.5, 1, 1.5, 2];

  function staticSVG() {
    let g = "";
    for (let x = Math.ceil(X0); x <= X1; x++) g += `<path d="M${sx(x)} 0V${H}"/>`;
    for (let y = Math.ceil(Y0); y <= Y1; y++) g += `<path d="M0 ${sy(y)}H${W}"/>`;
    let t = "";
    for (let x = Math.ceil(X0); x <= Math.floor(X1); x++) if (x) t += `<text x="${sx(x)}" y="${sy(0) + 15}" text-anchor="middle">${x < 0 ? "−" + -x : x}</text>`;
    for (let y = Math.ceil(Y0); y <= Math.floor(Y1); y++) if (y) t += `<text x="${sx(0) - 6}" y="${sy(y) + 4}" text-anchor="end">${y < 0 ? "−" + -y : y}</text>`;
    t += `<text x="${sx(0) - 6}" y="${sy(0) + 15}" text-anchor="end" class="it">O</text>`;
    t += `<text x="${W - 6}" y="${sy(0) - 8}" text-anchor="end" class="it">x</text><text x="${sx(0) + 9}" y="14" class="it">y</text>`;
    const ax = `<path d="M0 ${sy(0)}H${W - 1}M${sx(0)} ${H}V1"/><path d="M${W - 8} ${sy(0) - 4}L${W - 1} ${sy(0)}L${W - 8} ${sy(0) + 4}M${sx(0) - 4} 8L${sx(0)} 1L${sx(0) + 4} 8" fill="none"/>`;
    return `<g class="pg">${g}</g><g class="pa">${ax}</g><g class="pt">${t}</g>`;
  }

  window.heroPlotHTML = () => `<figure class="plot" id="plot">
    <div class="plot-f"><span><span class="fP" id="fP"></span><span class="fD" id="fD"></span></span><small>Kéo hai điểm tròn</small></div>
    <svg viewBox="0 0 ${W} ${H}" id="plotsvg" role="img" aria-labelledby="plotcap">${staticSVG()}<g id="pv"></g><g id="ph"></g></svg>
    <div class="plot-ctrl"><label for="pa"><span>a</span><input type="range" id="pa" min="0" max="${AS.length - 1}" step="1" value="7"><output id="pao" for="pa"></output></label></div>
    <figcaption class="plot-note" id="plotcap" aria-live="polite"></figcaption>
  </figure>`;

  window.bindHeroPlot = () => {
    const svg = document.getElementById("plotsvg");
    if (!svg) return;
    const tex = (s) => (window.katex ? katex.renderToString(s, { throwOnError: false, strict: false }) : s);
    const pts = { P: { x: -3, y: -1 }, Q: { x: 3, y: 5 } };
    const aIn = document.getElementById("pa");

    function draw() {
      const av = AS[+aIn.value], a = R(av * 4, 4);
      const { P, Q } = pts;
      const m = R(Q.y - P.y, Q.x - P.x), n = sub(R(P.y), mul(m, R(P.x)));
      // Đường cong
      let d = "", pen = false;
      for (let i = 0; i <= 440; i++) {
        const x = X0 + (i / 440) * (X1 - X0), y = av * x * x;
        if (y < Y0 - 2 || y > Y1 + 2) { pen = false; continue; }
        d += (pen ? "L" : "M") + sx(x) + " " + sy(y);
        pen = true;
      }
      const lm = num(m), ln = num(n);
      const line = `<path class="ln" d="M${sx(X0)} ${sy(lm * X0 + ln)}L${sx(X1)} ${sy(lm * X1 + ln)}"/>`;
      // Giao điểm: ax² − mx − n = 0, Δ = m² + 4an
      const D = add(mul(m, m), mul(R(4), mul(a, n)));
      const roots = [];
      if (D.p >= 0) {
        const sp = isqrt(D.p), sq = isqrt(D.q);
        const two_a = mul(R(2), a);
        if (D.p === 0) roots.push({ x: div(m, two_a) });
        else if (sp !== null && sq !== null) {
          const s = R(sp, sq);
          roots.push({ x: div(sub(m, s), two_a) }, { x: div(add(m, s), two_a) });
        } else {
          const s = Math.sqrt(num(D)), ta = num(two_a);
          roots.push({ v: (lm - s) / ta }, { v: (lm + s) / ta });
        }
      }
      roots.forEach((r) => {
        if (r.x) { r.v = num(r.x); r.y = add(mul(m, r.x), n); r.tx = texR(r.x); r.ty = texR(r.y); }
        else { r.tx = "\\approx " + dec(r.v); r.ty = m.p === 0 ? texR(n) : "\\approx " + dec(lm * r.v + ln); }
        r.vy = lm * r.v + ln;
      });
      roots.sort((u, v) => u.v - v.v);
      const names = roots.length === 1 ? ["A"] : ["A", "B"];
      let ix = "";
      roots.forEach((r, i) => {
        const cx = sx(r.v), cy = sy(r.vy);
        if (r.vy < Y0 || r.vy > Y1 || r.v < X0 || r.v > X1) return;
        ix += `<path class="pj" d="M${cx} ${cy}V${sy(0)}"/><circle class="ix" cx="${cx}" cy="${cy}" r="5.5"/><text class="it nm" x="${cx + (i ? 9 : -9)}" y="${cy - 8}" text-anchor="${i ? "start" : "end"}">${names[i]}</text>`;
      });
      document.getElementById("pv").innerHTML = `<path class="cv" d="${d}"/>${line}${ix}`;
      ["P", "Q"].forEach((k) => {
        const g = svg.querySelector(`.hd[data-k="${k}"]`);
        g.querySelectorAll("circle").forEach((c) => { c.setAttribute("cx", sx(pts[k].x)); c.setAttribute("cy", sy(pts[k].y)); });
        g.setAttribute("aria-label", `Điểm ${k}(${pts[k].x}; ${pts[k].y}) trên đường thẳng d. Dùng phím mũi tên để di chuyển.`);
      });

      // Công thức và lời giải ngắn
      const fP = "(P)\\colon y = " + poly([[a, "x^2"]]);
      const fD = "(d)\\colon y = " + poly([[m, "x"], [n, ""]]);
      document.getElementById("fP").innerHTML = tex(fP);
      document.getElementById("fD").innerHTML = tex(fD);
      document.getElementById("pao").textContent = String(av).replace(".", ",").replace("-", "−");
      const eq = `<span class="eq">${tex(`${poly([[a, "x^2"]])} = ${poly([[m, "x"], [n, ""]])}`)}</span> <span class="eq">${tex(`\\Leftrightarrow ${poly([[a, "x^2"], [R(-m.p, m.q), "x"], [R(-n.p, n.q), ""]])} = 0`)}</span>`;
      const dl = tex(D.p === 0 ? "\\Delta = 0" : `\\Delta = ${texR(D)} ${D.p > 0 ? ">" : "<"} 0`);
      const pt = (r, i) => tex(`${names[i]}(${r.tx};\\,${r.ty})`);
      let res;
      if (D.p < 0) res = "nên (d) không cắt (P).";
      else if (D.p === 0) res = `nên (d) tiếp xúc với (P) tại ${pt(roots[0], 0)}.`;
      else res = `nên (d) cắt (P) tại ${pt(roots[0], 0)} và ${pt(roots[1], 1)}.`;
      document.getElementById("plotcap").innerHTML = `Hoành độ giao điểm là nghiệm của ${eq}. Có ${dl} ${res}`;
    }

    function setPt(k, x, y) {
      x = Math.max(Math.ceil(X0), Math.min(Math.floor(X1), x));
      y = Math.max(Math.ceil(Y0), Math.min(Math.floor(Y1), y));
      const o = pts[k === "P" ? "Q" : "P"];
      if (x === o.x) return; // không cho (d) thẳng đứng
      if (x === pts[k].x && y === pts[k].y) return;
      pts[k] = { x, y };
      draw();
    }

    // Hai nút kéo được tạo một lần, draw() chỉ dời vị trí nên không mất pointer capture
    document.getElementById("ph").innerHTML = ["P", "Q"].map((k) => `<g class="hd" data-k="${k}" tabindex="0" role="button"><circle class="hit" r="18"/><circle class="hv" r="7.5"/></g>`).join("");
    svg.querySelectorAll(".hd").forEach((g) => {
      const k = g.dataset.k;
      const move = (ev) => {
        if (!g.hasPointerCapture(ev.pointerId)) return;
        const pt = svg.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        setPt(k, Math.round(p.x / U + X0), Math.round(Y1 - p.y / U));
      };
      g.addEventListener("pointerdown", (e) => { e.preventDefault(); g.setPointerCapture(e.pointerId); g.classList.add("drag"); g.focus({ preventScroll: true }); });
      g.addEventListener("pointermove", move);
      const up = () => g.classList.remove("drag");
      g.addEventListener("pointerup", up);
      g.addEventListener("lostpointercapture", up);
      g.addEventListener("keydown", (e) => {
        const dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dy = { ArrowDown: -1, ArrowUp: 1 }[e.key] || 0;
        if (!dx && !dy) return;
        e.preventDefault();
        setPt(k, pts[k].x + dx, pts[k].y + dy);
      });
    });

    aIn.addEventListener("input", draw);
    draw();
  };
})();
