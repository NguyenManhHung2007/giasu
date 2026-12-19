/* Mô phỏng tương tác lớp 9 (lớp 6–8 ở sims2.js). Mỗi mô phỏng: {id, icon, title, mount(el, {md})}. */
(function () {
  const R = String.raw;
  const fmt = (x, d = 2) => (Math.abs(x) < 1e-9 ? 0 : +x.toFixed(d)).toLocaleString("vi-VN");

  function setup(el, html, ctrls) {
    el.innerHTML = `${html.top || ""}<div class="ctrl">${ctrls.map((c) => `<div><label>${c.label}: <b id="v_${c.id}"></b></label><input type="range" id="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></div>`).join("")}</div><canvas width="900" height="520"></canvas><div class="md" id="simout" style="margin-top:10px"></div>${html.bottom || ""}`;
    const cv = el.querySelector("canvas");
    const g = cv.getContext("2d");
    const val = () => Object.fromEntries(ctrls.map((c) => [c.id, +el.querySelector("#" + c.id).value]));
    return { cv, g, val, out: el.querySelector("#simout"), show: (v) => ctrls.forEach((c) => (el.querySelector("#v_" + c.id).textContent = fmt(v[c.id], 2))) };
  }

  // Hệ trục toạ độ
  function axes(g, W, H, scale, ox = W / 2, oy = H / 2) {
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "#eef0f6"; g.lineWidth = 1;
    for (let x = ox % scale; x < W; x += scale) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = oy % scale; y < H; y += scale) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = "#9ca3af"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, oy); g.lineTo(W, oy); g.moveTo(ox, 0); g.lineTo(ox, H); g.stroke();
    g.fillStyle = "#6b7280"; g.font = "13px sans-serif";
    for (let i = -20; i <= 20; i++) { const x = ox + i * scale; if (i && x > 0 && x < W) g.fillText(i, x - 4, oy + 15); const y = oy - i * scale; if (i && y > 0 && y < H) g.fillText(i, ox + 5, y + 4); }
    g.fillText("O", ox + 4, oy + 15); g.fillText("x", W - 12, oy - 6); g.fillText("y", ox + 6, 12);
    return { X: (x) => ox + x * scale, Y: (y) => oy - y * scale, x: (px) => (px - ox) / scale };
  }
  function plot(g, T, f, W, color, width = 3) {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    let first = true;
    for (let px = 0; px <= W; px += 2) { const y = f(T.x(px)); const py = T.Y(y); if (!isFinite(py) || py < -2000 || py > 3000) { first = true; continue; } first ? g.moveTo(px, py) : g.lineTo(px, py); first = false; }
    g.stroke();
  }
  function dot(g, x, y, color, label) {
    g.fillStyle = color; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
    if (label) { g.font = "bold 14px sans-serif"; g.fillStyle = "#111827"; g.fillText(label, x + 9, y - 9); }
  }

  const SIMS = [];

  SIMS.push({ id: "parabola", icon: "📈", title: "Parabol & đường thẳng", mount(el, { md }) {
    const s = setup(el, { top: md(R`Kéo thanh trượt để thay đổi parabol $(P): y = ax^2$ và đường thẳng $(d): y = mx + n$. Giao điểm chính là nghiệm của phương trình $ax^2 - mx - n = 0$.`) },
      [{ id: "a", label: "a", min: -3, max: 3, step: 0.1, value: 1 }, { id: "m", label: "m", min: -5, max: 5, step: 0.5, value: 1 }, { id: "n", label: "n", min: -5, max: 8, step: 0.5, value: 2 }]);
    const draw = () => {
      const v = s.val(); if (v.a === 0) v.a = 0.1; s.show(v);
      const { g, cv } = s, T = axes(g, cv.width, cv.height, 40, cv.width / 2, cv.height * 0.62);
      plot(g, T, (x) => v.a * x * x, cv.width, "#6366f1");
      plot(g, T, (x) => v.m * x + v.n, cv.width, "#f97316");
      const D = v.m * v.m + 4 * v.a * v.n;
      let txt = R`Phương trình hoành độ giao điểm: $${fmt(v.a)}x^2 ${v.m >= 0 ? "-" : "+"} ${fmt(Math.abs(v.m))}x ${v.n >= 0 ? "-" : "+"} ${fmt(Math.abs(v.n))} = 0$, $\Delta = m^2 + 4an = ${fmt(D)}$. `;
      if (D > 1e-9) {
        const x1 = (v.m - Math.sqrt(D)) / (2 * v.a), x2 = (v.m + Math.sqrt(D)) / (2 * v.a);
        [x1, x2].forEach((x, i) => dot(g, T.X(x), T.Y(v.a * x * x), "#059669", `(${fmt(x)}; ${fmt(v.a * x * x)})`));
        txt += R`$\Delta > 0$ → **cắt nhau tại 2 điểm**, $x_1 = ${fmt(x1)},\ x_2 = ${fmt(x2)}$. Kiểm tra Vi-ét: $x_1 + x_2 = ${fmt(x1 + x2)} = \frac{m}{a}$, $x_1x_2 = ${fmt(x1 * x2)} = \frac{-n}{a}$.`;
      } else if (Math.abs(D) <= 1e-9) { const x = v.m / (2 * v.a); dot(g, T.X(x), T.Y(v.a * x * x), "#059669", "tiếp điểm"); txt += R`$\Delta = 0$ → **tiếp xúc** tại $x = ${fmt(x)}$.`; }
      else txt += R`$\Delta < 0$ → **không cắt nhau**.`;
      s.out.innerHTML = md(txt);
    };
    el.querySelectorAll("input").forEach((i) => (i.oninput = draw)); draw();
  } });

  SIMS.push({ id: "linsys", icon: "⚖️", title: "Hệ phương trình = giao hai đường thẳng", mount(el, { md }) {
    const s = setup(el, { top: md(R`Hệ $\begin{cases} a x + b y = c \\ a' x + b' y = c' \end{cases}$. Mỗi phương trình là một đường thẳng; nghiệm của hệ là **giao điểm**.`) },
      [{ id: "a", label: "a", min: -5, max: 5, step: 1, value: 1 }, { id: "b", label: "b", min: -5, max: 5, step: 1, value: 1 }, { id: "c", label: "c", min: -10, max: 10, step: 1, value: 3 },
       { id: "a2", label: "a'", min: -5, max: 5, step: 1, value: 2 }, { id: "b2", label: "b'", min: -5, max: 5, step: 1, value: -1 }, { id: "c2", label: "c'", min: -10, max: 10, step: 1, value: 0 }]);
    const line = (g, T, a, b, c, col, W, H) => {
      g.strokeStyle = col; g.lineWidth = 3; g.beginPath();
      if (b !== 0) { const f = (x) => (c - a * x) / b; g.moveTo(0, T.Y(f(T.x(0)))); g.lineTo(W, T.Y(f(T.x(W)))); }
      else if (a !== 0) { g.moveTo(T.X(c / a), 0); g.lineTo(T.X(c / a), H); }
      g.stroke();
    };
    const draw = () => {
      const v = s.val(); s.show(v);
      const { g, cv } = s, T = axes(g, cv.width, cv.height, 36);
      line(g, T, v.a, v.b, v.c, "#6366f1", cv.width, cv.height); line(g, T, v.a2, v.b2, v.c2, "#f97316", cv.width, cv.height);
      const D = v.a * v.b2 - v.a2 * v.b, Dx = v.c * v.b2 - v.c2 * v.b, Dy = v.a * v.c2 - v.a2 * v.c;
      const sys = R`$\begin{cases} ${v.a}x ${v.b >= 0 ? "+" : "-"} ${Math.abs(v.b)}y = ${v.c} \\ ${v.a2}x ${v.b2 >= 0 ? "+" : "-"} ${Math.abs(v.b2)}y = ${v.c2} \end{cases}$`;
      let txt;
      if ((v.a === 0 && v.b === 0) || (v.a2 === 0 && v.b2 === 0)) txt = "Hệ số a, b của một phương trình không được cùng bằng 0.";
      else if (D !== 0) { const x = Dx / D, y = Dy / D; dot(g, T.X(x), T.Y(y), "#059669", `(${fmt(x)}; ${fmt(y)})`); txt = R`${sys} → hai đường **cắt nhau**, hệ có nghiệm duy nhất $(x; y) = (${fmt(x)}; ${fmt(y)})$.`; }
      else if (Dx === 0 && Dy === 0) txt = R`${sys} → hai đường **trùng nhau**, hệ có **vô số nghiệm**.`;
      else txt = R`${sys} → hai đường **song song**, hệ **vô nghiệm**.`;
      s.out.innerHTML = md(txt);
    };
    el.querySelectorAll("input").forEach((i) => (i.oninput = draw)); draw();
  } });

  SIMS.push({ id: "trig", icon: "📐", title: "Tỉ số lượng giác", mount(el, { md }) {
    const s = setup(el, { top: md(R`Tam giác $ABC$ vuông tại $A$, góc nhọn $\alpha = \widehat{B}$. Thay đổi góc và cạnh huyền để thấy tỉ số lượng giác **chỉ phụ thuộc vào góc**.`) },
      [{ id: "al", label: "Góc α (độ)", min: 5, max: 85, step: 1, value: 35 }, { id: "h", label: "Cạnh huyền BC", min: 3, max: 10, step: 0.5, value: 8 }]);
    const draw = () => {
      const v = s.val(); s.show(v);
      const { g, cv } = s, W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
      const r = (v.al * Math.PI) / 180, k = 40, adj = v.h * Math.cos(r), opp = v.h * Math.sin(r);
      const B = [80, H - 60], A = [80 + adj * k, H - 60], C = [80 + adj * k, H - 60 - opp * k];
      g.lineWidth = 4;
      [[B, A, "#059669"], [A, C, "#e11d48"], [B, C, "#6366f1"]].forEach(([p, q, c]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); });
      g.strokeStyle = "#111"; g.lineWidth = 1.5; g.strokeRect(A[0] - 14, A[1] - 14, 14, 14);
      g.beginPath(); g.arc(...B, 40, -r, 0); g.stroke();
      g.font = "bold 16px sans-serif"; g.fillStyle = "#111";
      g.fillText("B", B[0] - 20, B[1] + 6); g.fillText("A", A[0] + 6, A[1] + 18); g.fillText("C", C[0] + 6, C[1] - 4); g.fillText("α", B[0] + 46, B[1] - 8);
      g.fillStyle = "#059669"; g.fillText("kề = " + fmt(adj), (B[0] + A[0]) / 2 - 30, B[1] + 24);
      g.fillStyle = "#e11d48"; g.fillText("đối = " + fmt(opp), A[0] + 10, (A[1] + C[1]) / 2);
      g.fillStyle = "#6366f1"; g.fillText("huyền = " + fmt(v.h), (B[0] + C[0]) / 2 - 90, (B[1] + C[1]) / 2 - 10);
      s.out.innerHTML = md(R`$\sin\alpha = \dfrac{\color{#e11d48}{đối}}{\color{#6366f1}{huyền}} = ${fmt(Math.sin(r), 4)}$, $\cos\alpha = \dfrac{\color{#059669}{kề}}{\color{#6366f1}{huyền}} = ${fmt(Math.cos(r), 4)}$, $\tan\alpha = \dfrac{đối}{kề} = ${fmt(Math.tan(r), 4)}$, $\cot\alpha = ${fmt(1 / Math.tan(r), 4)}$

Kiểm tra: $\sin^2\alpha + \cos^2\alpha = ${fmt(Math.sin(r) ** 2 + Math.cos(r) ** 2, 4)}$ ✔.  Góc $\widehat{C} = ${90 - v.al}^\circ$ nên $\sin\alpha = \cos C$.`);
    };
    el.querySelectorAll("input").forEach((i) => (i.oninput = draw)); draw();
  } });

  SIMS.push({ id: "circle", icon: "⭕", title: "Cung tròn & hình quạt", mount(el, { md }) {
    const s = setup(el, { top: md(R`Đổi bán kính $R$ và số đo cung $n^\circ$ để xem độ dài cung và diện tích hình quạt.`) },
      [{ id: "R", label: "Bán kính R (cm)", min: 1, max: 10, step: 0.5, value: 5 }, { id: "n", label: "Số đo cung n (độ)", min: 0, max: 360, step: 5, value: 120 }]);
    const draw = () => {
      const v = s.val(); s.show(v);
      const { g, cv } = s, W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
      const O = [W / 2, H / 2], rp = v.R * 22, a = (v.n * Math.PI) / 180;
      g.strokeStyle = "#d1d5db"; g.lineWidth = 2; g.beginPath(); g.arc(...O, rp, 0, 7); g.stroke();
      g.fillStyle = "rgba(99,102,241,.25)"; g.beginPath(); g.moveTo(...O); g.arc(...O, rp, 0, -a, true); g.closePath(); g.fill();
      g.strokeStyle = "#e11d48"; g.lineWidth = 5; g.beginPath(); g.arc(...O, rp, 0, -a, true); g.stroke();
      dot(g, ...O, "#111", "O");
      const l = (Math.PI * v.R * v.n) / 180, Sq = (Math.PI * v.R * v.R * v.n) / 360;
      s.out.innerHTML = md(R`Độ dài cung: $l = \dfrac{\pi R n}{180} = \dfrac{\pi \cdot ${fmt(v.R)} \cdot ${v.n}}{180} \approx \color{#e11d48}{${fmt(l)}}$ cm.
Diện tích quạt: $S = \dfrac{\pi R^2 n}{360} \approx \color{#6366f1}{${fmt(Sq)}}$ cm² (chiếm $${fmt((v.n / 360) * 100, 1)}\%$ hình tròn $\pi R^2 \approx ${fmt(Math.PI * v.R * v.R)}$ cm²).`);
    };
    el.querySelectorAll("input").forEach((i) => (i.oninput = draw)); draw();
  } });

  SIMS.push({ id: "inscribed", icon: "🔷", title: "Góc nội tiếp & góc ở tâm", mount(el, { md }) {
    el.innerHTML = `${md(R`**Kéo các điểm** $A$, $B$, $M$ trên đường tròn. Góc nội tiếp $\widehat{AMB}$ luôn bằng **nửa** góc ở tâm $\widehat{AOB}$ cùng chắn cung $AB$.`)}<canvas width="900" height="520"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"), out = el.querySelector("#simout");
    const O = [450, 260], Rr = 200; const P = { A: 200, B: 340, M: 90 };
    const pt = (deg) => [O[0] + Rr * Math.cos((deg * Math.PI) / 180), O[1] - Rr * Math.sin((deg * Math.PI) / 180)];
    const ang = (p, q, r) => { const u = [p[0] - q[0], p[1] - q[1]], w = [r[0] - q[0], r[1] - q[1]]; return (Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180) / Math.PI; };
    const draw = () => {
      g.clearRect(0, 0, 900, 520);
      g.strokeStyle = "#9ca3af"; g.lineWidth = 2; g.beginPath(); g.arc(...O, Rr, 0, 7); g.stroke();
      const A = pt(P.A), B = pt(P.B), M = pt(P.M);
      // cung AB không chứa M
      const inArc = (d, s, e) => ((d - s + 360) % 360) <= ((e - s + 360) % 360);
      const [s0, e0] = inArc(P.M, P.A, P.B) ? [P.B, P.A] : [P.A, P.B];
      g.strokeStyle = "#e11d48"; g.lineWidth = 6; g.beginPath(); g.arc(...O, Rr, (-e0 * Math.PI) / 180, (-s0 * Math.PI) / 180); g.stroke();
      g.lineWidth = 3; g.strokeStyle = "#6366f1"; g.beginPath(); g.moveTo(...A); g.lineTo(...M); g.lineTo(...B); g.stroke();
      g.strokeStyle = "#f97316"; g.beginPath(); g.moveTo(...A); g.lineTo(...O); g.lineTo(...B); g.stroke();
      dot(g, ...O, "#f97316", "O"); dot(g, ...A, "#111", "A"); dot(g, ...B, "#111", "B"); dot(g, ...M, "#6366f1", "M");
      const arc = (e0 - s0 + 360) % 360, ins = ang(A, M, B);
      out.innerHTML = md(R`Số đo cung $AB$ (không chứa $M$) $= \color{#e11d48}{${fmt(arc, 1)}^\circ}$. Góc ở tâm $\widehat{AOB} = ${fmt(arc, 1)}^\circ$${arc > 180 ? " (góc lớn hơn 180°)" : ""}. Góc nội tiếp $\widehat{AMB} = \color{#6366f1}{${fmt(ins, 1)}^\circ} = \dfrac{${fmt(arc, 1)}^\circ}{2}$ ✔`);
    };
    let drag = null;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * 900) / r.width, ((e.clientY - r.top) * 520) / r.height]; };
    cv.onpointerdown = (e) => { const p = pos(e); drag = Object.keys(P).find((k) => Math.hypot(pt(P[k])[0] - p[0], pt(P[k])[1] - p[1]) < 30); if (drag) cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (!drag) return; const p = pos(e); P[drag] = ((Math.atan2(O[1] - p[1], p[0] - O[0]) * 180) / Math.PI + 360) % 360; draw(); };
    cv.onpointerup = () => (drag = null);
    draw();
  } });

  SIMS.push({ id: "prob", icon: "🎲", title: "Gieo xúc xắc – xác suất thực nghiệm", mount(el, { md }) {
    el.innerHTML = `${md(R`Gieo **hai con xúc xắc**. Chọn tổng $k$ rồi gieo nhiều lần: tần số tương đối sẽ tiến dần tới xác suất lý thuyết $P = \dfrac{n(A)}{36}$.`)}
    <div class="row"><div><label>Biến cố A: tổng hai mặt bằng</label><select id="k">${Array.from({ length: 11 }, (_, i) => `<option ${i + 2 === 7 ? "selected" : ""}>${i + 2}</option>`).join("")}</select></div>
    <button class="btn auto" data-n="1">Gieo 1 lần</button><button class="btn auto" data-n="10">Gieo 10 lần</button><button class="btn auto" data-n="100">Gieo 100</button><button class="btn auto" data-n="1000">Gieo 1000</button><button class="btn white auto" id="rs">Làm lại</button></div>
    <div id="dice" style="font-size:54px;text-align:center;height:70px"></div><canvas width="900" height="360"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"), out = el.querySelector("#simout");
    const F = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    let cnt = Array(13).fill(0), N = 0;
    const draw = () => {
      const k = +el.querySelector("#k").value, nA = 6 - Math.abs(7 - k);
      g.clearRect(0, 0, 900, 360);
      const max = Math.max(...cnt.slice(2).map((c) => c / (N || 1)), 6 / 36) * 1.15;
      for (let s = 2; s <= 12; s++) {
        const x = 40 + (s - 2) * 78, f = N ? cnt[s] / N : 0, th = (6 - Math.abs(7 - s)) / 36;
        g.fillStyle = s === k ? "#6366f1" : "#c7d2fe"; g.fillRect(x, 320 - (f / max) * 290, 50, (f / max) * 290);
        g.strokeStyle = "#e11d48"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 6, 320 - (th / max) * 290); g.lineTo(x + 56, 320 - (th / max) * 290); g.stroke();
        g.fillStyle = "#111"; g.font = "14px sans-serif"; g.fillText(s, x + 20, 340);
      }
      g.fillStyle = "#e11d48"; g.fillText("— xác suất lý thuyết", 700, 20); g.fillStyle = "#6366f1"; g.fillText("■ tần số tương đối", 700, 40);
      out.innerHTML = md(R`Đã gieo $N = ${N}$ lần, tổng bằng $${k}$ xuất hiện $${cnt[k]}$ lần → tần số tương đối $\approx ${fmt(N ? cnt[k] / N : 0, 3)}$.
Lý thuyết: có $${nA}$ kết quả thuận lợi trong $36$ nên $P(A) = \dfrac{${nA}}{36} \approx ${fmt(nA / 36, 3)}$.`);
    };
    el.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => {
      let a, c; for (let i = 0; i < +b.dataset.n; i++) { a = 1 + Math.floor(Math.random() * 6); c = 1 + Math.floor(Math.random() * 6); cnt[a + c]++; N++; }
      el.querySelector("#dice").textContent = F[a - 1] + " " + F[c - 1]; draw();
    }));
    el.querySelector("#rs").onclick = () => { cnt = Array(13).fill(0); N = 0; el.querySelector("#dice").textContent = ""; draw(); };
    el.querySelector("#k").onchange = draw; draw();
  } });

  SIMS.push({ id: "solids", icon: "🧊", title: "Hình trụ, nón, cầu", mount(el, { md }) {
    const s = setup(el, { top: md(R`So sánh thể tích: với cùng bán kính $r$ và chiều cao $h = 2r$, ta có $V_{nón} : V_{cầu} : V_{trụ} = 1 : 2 : 3$ (phát hiện của Archimedes!).`) },
      [{ id: "r", label: "Bán kính r", min: 1, max: 5, step: 0.5, value: 3 }, { id: "h", label: "Chiều cao h (trụ, nón)", min: 1, max: 10, step: 0.5, value: 6 }]);
    const ell = (g, x, y, rx, ry, fill, dash) => { g.beginPath(); g.setLineDash(dash ? [6, 6] : []); g.ellipse(x, y, rx, ry, 0, 0, 7); fill ? g.fill() : g.stroke(); g.setLineDash([]); };
    const draw = () => {
      const v = s.val(); s.show(v);
      const { g, cv } = s; g.clearRect(0, 0, 900, 520);
      const k = 26, r = v.r * k, h = v.h * k, base = 440;
      g.lineWidth = 2.5; g.font = "bold 16px sans-serif";
      // trụ
      let x = 160; g.fillStyle = "rgba(99,102,241,.18)"; g.fillRect(x - r, base - h, 2 * r, h); g.strokeStyle = "#6366f1";
      g.beginPath(); g.moveTo(x - r, base); g.lineTo(x - r, base - h); g.moveTo(x + r, base); g.lineTo(x + r, base - h); g.stroke(); ell(g, x, base - h, r, r / 4); ell(g, x, base, r, r / 4);
      g.fillStyle = "#111"; g.fillText("Hình trụ", x - 36, 480);
      // nón
      x = 450; g.fillStyle = "rgba(249,115,22,.18)"; g.beginPath(); g.moveTo(x - r, base); g.lineTo(x, base - h); g.lineTo(x + r, base); g.fill(); g.strokeStyle = "#f97316";
      g.beginPath(); g.moveTo(x - r, base); g.lineTo(x, base - h); g.lineTo(x + r, base); g.stroke(); ell(g, x, base, r, r / 4); g.beginPath(); g.setLineDash([5, 5]); g.moveTo(x, base); g.lineTo(x, base - h); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#111"; g.fillText("Hình nón", x - 36, 480);
      // cầu
      x = 740; g.fillStyle = "rgba(16,185,129,.18)"; g.beginPath(); g.arc(x, base - r, r, 0, 7); g.fill(); g.strokeStyle = "#059669"; g.beginPath(); g.arc(x, base - r, r, 0, 7); g.stroke(); ell(g, x, base - r, r, r / 4, false, true);
      g.fillStyle = "#111"; g.fillText("Hình cầu", x - 36, 480);
      const l = Math.hypot(v.r, v.h), P = Math.PI;
      s.out.innerHTML = md(R`| | Diện tích xung quanh / mặt cầu | Thể tích |
|---|---|---|
| **Trụ** | $2\pi rh \approx ${fmt(2 * P * v.r * v.h)}$ | $\pi r^2 h \approx ${fmt(P * v.r ** 2 * v.h)}$ |
| **Nón** ($l = \sqrt{r^2+h^2} \approx ${fmt(l)}$) | $\pi r l \approx ${fmt(P * v.r * l)}$ | $\frac13\pi r^2 h \approx ${fmt((P * v.r ** 2 * v.h) / 3)}$ |
| **Cầu** | $4\pi r^2 \approx ${fmt(4 * P * v.r ** 2)}$ | $\frac43\pi r^3 \approx ${fmt((4 / 3) * P * v.r ** 3)}$ |

${Math.abs(v.h - 2 * v.r) < 1e-9 ? "✨ Bây giờ $h = 2r$: tỉ lệ thể tích nón : cầu : trụ đúng bằng $1 : 2 : 3$!" : "Thử đặt $h = 2r$ xem tỉ lệ thể tích ra sao nhé."}`);
    };
    el.querySelectorAll("input").forEach((i) => (i.oninput = draw)); draw();
  } });

  SIMS.push({ id: "sqrt", icon: "√", title: "Căn bậc hai = cạnh hình vuông", mount(el, { md }) {
    const s = setup(el, { top: md(R`Một hình vuông có diện tích $a$ thì cạnh của nó là $\sqrt{a}$. Kéo thanh trượt để thấy vì sao $\sqrt{a}$ tăng chậm hơn $a$.`) },
      [{ id: "a", label: "Diện tích a", min: 0, max: 100, step: 1, value: 20 }]);
    const draw = () => {
      const v = s.val(); s.show(v);
      const { g, cv } = s; g.clearRect(0, 0, 900, 520);
      const side = Math.sqrt(v.a), k = 45;
      g.fillStyle = "rgba(99,102,241,.2)"; g.strokeStyle = "#6366f1"; g.lineWidth = 3;
      g.fillRect(60, 480 - side * k, side * k, side * k); g.strokeRect(60, 480 - side * k, side * k, side * k);
      g.strokeStyle = "#eef0f6"; g.lineWidth = 1;
      for (let i = 1; i <= 10; i++) { g.beginPath(); g.moveTo(60 + i * k, 480); g.lineTo(60 + i * k, 30); g.moveTo(60, 480 - i * k); g.lineTo(510, 480 - i * k); g.stroke(); }
      g.fillStyle = "#111"; g.font = "bold 16px sans-serif"; g.fillText(`S = ${v.a}`, 70 + (side * k) / 2 - 30, 480 - (side * k) / 2);
      g.fillText(`cạnh = √${v.a} ≈ ${fmt(side, 3)}`, 70, 505);
      // đồ thị y = √x
      const ox = 560, oy = 480, kx = 3, ky = 40;
      g.strokeStyle = "#9ca3af"; g.beginPath(); g.moveTo(ox, oy); g.lineTo(890, oy); g.moveTo(ox, oy); g.lineTo(ox, 50); g.stroke();
      g.strokeStyle = "#e11d48"; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 100; x += 0.5) { const px = ox + x * kx, py = oy - Math.sqrt(x) * ky; x ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
      dot(g, ox + v.a * kx, oy - side * ky, "#6366f1"); g.fillStyle = "#111"; g.font = "14px sans-serif"; g.fillText("y = √x", 840, oy - 10 * ky - 10);
      const perfect = Number.isInteger(side);
      s.out.innerHTML = md(R`$\sqrt{${v.a}} ${perfect ? "=" : "\\approx"} ${fmt(side, 4)}$ vì $${fmt(side, 4)}^2 ${perfect ? "=" : "\\approx"} ${v.a}$. ${perfect ? `🎯 $${v.a}$ là **số chính phương**!` : `$${v.a}$ không phải số chính phương nên $\sqrt{${v.a}}$ là số vô tỉ, nằm giữa $${Math.floor(side)}$ và $${Math.floor(side) + 1}$.`}`);
    };
    el.querySelectorAll("input").forEach((i) => (i.oninput = draw)); draw();
  } });

  // Mô phỏng lớp 9 theo chương SGK KNTT
  const T9 = { parabola: "Hàm số y = ax² và phương trình bậc hai", linsys: "Phương trình và hệ phương trình bậc nhất hai ẩn", trig: "Hệ thức lượng trong tam giác vuông", circle: "Đường tròn", inscribed: "Đường tròn ngoại tiếp và nội tiếp", prob: "Xác suất", solids: "Hình trụ, hình nón, hình cầu", sqrt: "Căn bậc hai và căn bậc ba" };
  SIMS.forEach((s) => { s.grades = [9]; s.topic = T9[s.id]; });
  window.SIMS = SIMS;
  window.SIMKIT = { setup, axes, plot, dot, fmt };
})();
