/* Mô phỏng tương tác lớp 6, 7, 8 (và thêm lớp 9), bám theo các chương SGK Toán Kết nối tri thức.
   Mỗi mô phỏng: {id, icon, title, grades, topic, mount(el, {md})}. */
(function () {
  const R = String.raw;
  const { setup, axes, plot, dot, fmt } = window.SIMKIT;
  const S = window.SIMS;
  const W = 900, H = 520;
  const add = (grades, topic, o) => S.push(typeof topic === "string" ? { ...o, grades, topic } : { ...o, grades, topic: topic[grades[0]], topics: topic });
  const on = (el, f) => { el.querySelectorAll("input,select").forEach((i) => (i.oninput = i.onchange = f)); f(); };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const deg = (r) => (r * 180) / Math.PI;
  // Góc tại B của tam giác ABC (độ)
  const ang = (A, B, C) => { const u = [A.x - B.x, A.y - B.y], v = [C.x - B.x, C.y - B.y]; return deg(Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)))))); };
  const len = (P, Q) => Math.hypot(P.x - Q.x, P.y - Q.y);
  // Kéo thả các điểm trên canvas (chuột và cảm ứng)
  function drag(cv, pts, cb) {
    let cur = -1;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * cv.width) / r.width, y: ((e.clientY - r.top) * cv.height) / r.height }; };
    cv.onpointerdown = (e) => { const p = pos(e); cur = pts.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < 28); if (cur >= 0) cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (cur < 0) return; const p = pos(e); pts[cur].x = Math.max(20, Math.min(cv.width - 20, p.x)); pts[cur].y = Math.max(20, Math.min(cv.height - 20, p.y)); cb(); };
    cv.onpointerup = cv.onpointercancel = () => (cur = -1);
  }
  function poly(g, P, stroke, fill, w = 3) {
    g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    g.strokeStyle = stroke; g.lineWidth = w; g.stroke();
  }
  function label(g, t, x, y, color = "#111827", size = 15) { g.fillStyle = color; g.font = `bold ${size}px sans-serif`; g.fillText(t, x, y); }
  function arcAt(g, B, A, C, r, color) {
    const a1 = Math.atan2(A.y - B.y, A.x - B.x), a2 = Math.atan2(C.y - B.y, C.x - B.x);
    let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    g.beginPath(); g.moveTo(B.x, B.y); g.arc(B.x, B.y, r, a1, a1 + d, d < 0); g.closePath(); g.fillStyle = color; g.fill();
  }
  const hint = (md, t) => `<div class="fb info small md" style="margin-top:8px">${md(t)}</div>`;

  /* ======================= LỚP 6 ======================= */
  add([6], "Tính chia hết trong tập hợp các số tự nhiên", { id: "sieve", icon: "🧮", title: "Sàng số nguyên tố, bội và ước", mount(el, { md }) {
    el.innerHTML = `${md(R`Bảng các số từ $1$ đến $100$. Chọn số $n$ để tô **các bội của $n$**, hoặc bấm **Sàng** để tìm số nguyên tố theo cách của Eratosthenes: lần lượt gạch bội của $2, 3, 5, 7$ (giữ lại chính số đó).`)}
    <div class="row"><div><label>Tô bội của n =</label><input type="number" id="n" value="3" min="2" max="50" style="width:90px"></div><div class="auto"><label>Xem ước của</label><input type="number" id="u" value="36" min="1" max="100" style="width:90px"></div>
    <button class="btn auto" id="sv">Sàng bước tiếp</button><button class="btn white auto" id="rs">Làm lại</button></div>
    <div id="grid" class="sgrid"></div><div class="md" id="simout"></div>`;
    const P = [2, 3, 5, 7]; let step = 0;
    const draw = () => {
      const n = Math.max(2, +el.querySelector("#n").value || 2), u = Math.max(1, Math.min(100, +el.querySelector("#u").value || 1));
      const crossed = (k) => k === 1 || P.slice(0, step).some((p) => k !== p && k % p === 0);
      el.querySelector("#grid").innerHTML = Array.from({ length: 100 }, (_, i) => { const k = i + 1; const cls = [step ? (crossed(k) ? "x" : "pr") : "", k % n === 0 ? "mul" : "", u % k === 0 ? "div" : ""].join(" "); return `<span class="${cls}">${k}</span>`; }).join("");
      const divs = Array.from({ length: u }, (_, i) => i + 1).filter((d) => u % d === 0);
      const primes = Array.from({ length: 100 }, (_, i) => i + 1).filter((k) => !crossed(k));
      el.querySelector("#simout").innerHTML = md(R`🟦 Bội của $${n}$ trong bảng: $${Math.floor(100 / n)}$ số ($${n}, ${2 * n}, ${3 * n}, \dots$).  🟩 Ư$(${u}) = \{${divs.join("; ")}\}$ có $${divs.length}$ ước${divs.length === 2 ? R` → $${u}$ là **số nguyên tố**` : u > 1 ? R` → $${u}$ là **hợp số**` : ""}.` +
        (step ? R`

Đã gạch bội của $${P.slice(0, step).join(", ")}$. ${step === 4 ? R`🎉 Còn lại đúng **$${primes.length}$ số nguyên tố** nhỏ hơn $100$ (ô viền đỏ).` : "Bấm tiếp để gạch bội của số nguyên tố kế tiếp."}` : ""));
    };
    el.querySelector("#sv").onclick = () => { step = Math.min(4, step + 1); draw(); };
    el.querySelector("#rs").onclick = () => { step = 0; draw(); };
    on(el, draw);
  } });

  add([6], "Số nguyên", { id: "intline", icon: "➖", title: "Cộng, trừ số nguyên trên trục số", mount(el, { md }) {
    const s = setup(el, { top: md(R`Bắt đầu ở $a$, cộng số dương thì đi sang **phải**, cộng số âm thì đi sang **trái**. Phép trừ $a - b$ chính là $a + (-b)$.`), bottom: `<div class="row"><label class="auto"><input type="checkbox" id="sub"> Phép trừ a − b</label></div>` },
      [{ id: "a", label: "a", min: -10, max: 10, step: 1, value: -3 }, { id: "b", label: "b", min: -10, max: 10, step: 1, value: 7 }]);
    const draw = () => {
      const v = s.val(), sub = el.querySelector("#sub").checked; s.show(v);
      const b = sub ? -v.b : v.b, r = v.a + b, { g } = s, k = 40, X = (x) => W / 2 + x * k, y0 = 300;
      g.clearRect(0, 0, W, H);
      g.strokeStyle = "#374151"; g.lineWidth = 2; g.beginPath(); g.moveTo(10, y0); g.lineTo(W - 10, y0); g.stroke();
      for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(X(i), y0 - 8); g.lineTo(X(i), y0 + 8); g.stroke(); label(g, i, X(i) - (i < 0 ? 9 : 4), y0 + 28, i === 0 ? "#111" : "#6b7280", 13); }
      const arrow = (x1, x2, y, c) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.moveTo(X(x1), y); g.lineTo(X(x2), y); g.stroke(); const d = Math.sign(x2 - x1) || 1; g.beginPath(); g.moveTo(X(x2), y); g.lineTo(X(x2) - d * 12, y - 7); g.lineTo(X(x2) - d * 12, y + 7); g.fillStyle = c; g.fill(); };
      arrow(0, v.a, 220, "#2f4fb0"); label(g, `a = ${v.a}`, X(v.a / 2) - 20, 205, "#2f4fb0");
      if (b) { arrow(v.a, r, 150, "#f97316"); label(g, `${sub ? "−b" : "b"} = ${b}`, X(v.a + b / 2) - 22, 135, "#f97316"); }
      dot(g, X(r), y0, "#1c7246", `kết quả ${r}`);
      if (Math.abs(r) > 10) label(g, "Kết quả nằm ngoài trục số đang vẽ", 300, 470, "#c52f29");
      s.out.innerHTML = md(sub ? R`$${v.a} - (${v.b}) = ${v.a} + (${-v.b}) = ${r}$` : R`$${v.a} + (${v.b}) = ${r}$. ${v.a * v.b < 0 ? "Hai số trái dấu: lấy hiệu hai giá trị tuyệt đối, dấu của số có giá trị tuyệt đối lớn hơn." : v.a && v.b ? "Hai số cùng dấu: cộng hai giá trị tuyệt đối rồi đặt dấu chung." : ""}`);
    };
    on(el, draw);
  } });

  add([6], "Phân số", { id: "frac", icon: "🍕", title: "So sánh và cộng phân số", mount(el, { md }) {
    const s = setup(el, { top: md(R`Mỗi thanh là **một đơn vị** chia thành các phần bằng nhau. Đưa hai phân số về **cùng mẫu** (mẫu chung là BCNN của hai mẫu) để so sánh và cộng.`) },
      [{ id: "a", label: "Tử a", min: 0, max: 12, step: 1, value: 2 }, { id: "b", label: "Mẫu b", min: 1, max: 12, step: 1, value: 3 }, { id: "c", label: "Tử c", min: 0, max: 12, step: 1, value: 3 }, { id: "d", label: "Mẫu d", min: 1, max: 12, step: 1, value: 4 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const L = (v.b * v.d) / gcd(v.b, v.d), x0 = 120, w = 700;
      const bar = (y, num, den, col, t) => {
        label(g, t, 20, y + 34);
        const units = Math.max(1, Math.ceil(num / den));
        for (let u = 0; u < units; u++) for (let i = 0; i < den; i++) { const x = x0 + (u * w) / units + (i * w) / units / den; g.fillStyle = u * den + i < num ? col : "#f3f4f6"; g.fillRect(x, y, w / units / den - 2, 50); }
        g.strokeStyle = "#111"; g.lineWidth = 2; for (let u = 0; u < units; u++) g.strokeRect(x0 + (u * w) / units, y, w / units - 2, 50);
      };
      bar(40, v.a, v.b, "#6f86cf", `${v.a}/${v.b}`);
      bar(130, v.c, v.d, "#fb923c", `${v.c}/${v.d}`);
      bar(240, (v.a * L) / v.b, L, "#6f86cf", `${(v.a * L) / v.b}/${L}`);
      bar(330, (v.c * L) / v.d, L, "#fb923c", `${(v.c * L) / v.d}/${L}`);
      const sn = (v.a * L) / v.b + (v.c * L) / v.d; bar(430, sn, L, "#34d399", `tổng`);
      const A = v.a / v.b, B = v.c / v.d, k = gcd(sn, L);
      s.out.innerHTML = md(R`Mẫu chung $= \text{BCNN}(${v.b}, ${v.d}) = ${L}$: $\dfrac{${v.a}}{${v.b}} = \dfrac{${(v.a * L) / v.b}}{${L}}$, $\dfrac{${v.c}}{${v.d}} = \dfrac{${(v.c * L) / v.d}}{${L}}$ → $\dfrac{${v.a}}{${v.b}} ${A > B ? ">" : A < B ? "<" : "="} \dfrac{${v.c}}{${v.d}}$.
Tổng: $\dfrac{${v.a}}{${v.b}} + \dfrac{${v.c}}{${v.d}} = \dfrac{${sn}}{${L}}${k > 1 ? R` = \dfrac{${sn / k}}{${L / k}}` : ""}$${k > 1 ? R` (rút gọn cho $${k}$)` : ""}.`);
    };
    on(el, draw);
  } });

  add([6], "Một số hình phẳng trong thực tiễn", { id: "area6", icon: "🔷", title: "Chu vi, diện tích hình phẳng", mount(el, { md }) {
    const s = setup(el, { top: `<div class="row"><div><label>Hình</label><select id="sh"><option value="cn">Hình chữ nhật</option><option value="vu">Hình vuông</option><option value="bh">Hình bình hành</option><option value="th">Hình thoi</option><option value="tg">Hình thang cân</option></select></div></div>` },
      [{ id: "a", label: "a (đáy lớn / cạnh / đường chéo 1)", min: 2, max: 12, step: 1, value: 8 }, { id: "b", label: "b (cạnh bên / đáy nhỏ / đường chéo 2)", min: 1, max: 10, step: 1, value: 5 }, { id: "h", label: "h (chiều cao)", min: 1, max: 8, step: 1, value: 4 }]);
    const draw = () => {
      const v = s.val(), sh = el.querySelector("#sh").value; s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const k = 32, ox = 200, oy = 420; let P = [], txt = "";
      g.strokeStyle = "#eef0f6"; g.lineWidth = 1; for (let x = ox % k; x < W; x += k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = oy % k; y < H; y += k) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      if (sh === "cn") { P = [[0, 0], [v.a, 0], [v.a, v.b], [0, v.b]]; txt = R`$C = 2(a + b) = 2(${v.a} + ${v.b}) = ${2 * (v.a + v.b)}$, $\quad S = a \cdot b = ${v.a} \cdot ${v.b} = ${v.a * v.b}$ (đơn vị diện tích = số ô vuông).`; }
      if (sh === "vu") { P = [[0, 0], [v.a, 0], [v.a, v.a], [0, v.a]]; txt = R`$C = 4a = ${4 * v.a}$, $\quad S = a^2 = ${v.a * v.a}$.`; }
      if (sh === "bh") { const t = Math.sqrt(Math.max(0, v.b * v.b - v.h * v.h)); const hh = Math.min(v.h, v.b); P = [[0, 0], [v.a, 0], [v.a + t, hh], [t, hh]]; txt = R`$C = 2(a + b) = ${2 * (v.a + v.b)}$, $\quad S = a \cdot h = ${v.a} \cdot ${hh} = ${v.a * hh}$. Cắt tam giác bên trái ghép sang phải sẽ được hình chữ nhật $a \times h$.`; }
      if (sh === "th") { P = [[0, v.b / 2], [v.a / 2, 0], [v.a, v.b / 2], [v.a / 2, v.b]]; const c = Math.hypot(v.a / 2, v.b / 2); txt = R`Hai đường chéo $m = ${v.a}$, $n = ${v.b}$ vuông góc tại trung điểm. $S = \dfrac{m \cdot n}{2} = ${fmt((v.a * v.b) / 2)}$, cạnh $= \sqrt{(m/2)^2 + (n/2)^2} \approx ${fmt(c)}$, $C = 4 \cdot \text{cạnh} \approx ${fmt(4 * c)}$.`; }
      if (sh === "tg") { const bb = Math.min(v.b, v.a - 1), t = (v.a - bb) / 2; P = [[0, 0], [v.a, 0], [v.a - t, v.h], [t, v.h]]; const c = Math.hypot(t, v.h); txt = R`Đáy lớn $a = ${v.a}$, đáy nhỏ $b = ${bb}$, cao $h = ${v.h}$: $S = \dfrac{(a + b) \cdot h}{2} = \dfrac{(${v.a} + ${bb}) \cdot ${v.h}}{2} = ${fmt(((v.a + bb) * v.h) / 2)}$, $C \approx ${fmt(v.a + bb + 2 * c)}$.`; }
      poly(g, P.map(([x, y]) => ({ x: ox + x * k, y: oy - y * k })), "#2f4fb0", "rgba(99,102,241,.18)");
      s.out.innerHTML = md(txt);
    };
    on(el, draw);
  } });

  add([6], "Tính đối xứng của hình phẳng trong tự nhiên", { id: "mirror", icon: "🦋", title: "Vẽ hình có trục / tâm đối xứng", mount(el, { md }) {
    el.innerHTML = `${md(R`Bấm (hoặc kéo) vào các ô bên **trái** để tô. Máy tự tô ô **đối xứng** qua trục (đường đỏ) hoặc qua tâm $O$. Thử vẽ con bướm, chữ cái, ngôi nhà…`)}
    <div class="row"><div><label>Kiểu đối xứng</label><select id="md"><option value="ax">Trục đối xứng (dọc)</option><option value="ct">Tâm đối xứng</option></select></div><div class="auto"><label>Màu</label><input type="color" id="col" value="#2f4fb0"></div><button class="btn white auto" id="cl">Xoá</button></div>
    <canvas width="900" height="520"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"), N = 13, k = 36, ox = (W - 2 * N * k) / 2, oy = 20;
    let cells = {};
    const draw = () => {
      const mode = el.querySelector("#md").value; g.clearRect(0, 0, W, H);
      for (let r = 0; r < N + 0; r++) for (let c = 0; c < 2 * N; c++) {
        const key = `${r},${c}`, src = c < N ? key : mode === "ax" ? `${r},${2 * N - 1 - c}` : `${N - 1 - r},${2 * N - 1 - c}`;
        g.fillStyle = cells[src] || (c < N ? "#fff" : "#fafafa"); g.fillRect(ox + c * k, oy + r * k, k - 1, k - 1);
        g.strokeStyle = "#e5e7eb"; g.strokeRect(ox + c * k, oy + r * k, k - 1, k - 1);
      }
      g.strokeStyle = "#c52f29"; g.lineWidth = 3;
      if (mode === "ax") { g.beginPath(); g.moveTo(ox + N * k, oy - 10); g.lineTo(ox + N * k, oy + N * k + 10); g.stroke(); }
      else dot(g, ox + N * k, oy + (N * k) / 2, "#c52f29", "O");
      el.querySelector("#simout").innerHTML = md(mode === "ax" ? "Mỗi ô bên phải là ảnh **lật gương** của ô bên trái qua trục đỏ: cùng hàng, cách trục cùng một khoảng." : R`Mỗi ô bên phải là ảnh của ô bên trái khi **quay $180^\circ$** quanh tâm $O$: $O$ là trung điểm của đoạn nối hai ô tương ứng.`);
    };
    let painting = false, erase = false;
    const hit = (e) => { const r = cv.getBoundingClientRect(); const x = ((e.clientX - r.left) * W) / r.width, y = ((e.clientY - r.top) * H) / r.height; const c = Math.floor((x - ox) / k), rr = Math.floor((y - oy) / k); return c >= 0 && c < N && rr >= 0 && rr < N ? `${rr},${c}` : null; };
    cv.onpointerdown = (e) => { const h = hit(e); if (!h) return; painting = true; erase = !!cells[h]; cv.setPointerCapture(e.pointerId); cv.onpointermove(e); };
    cv.onpointermove = (e) => { if (!painting) return; const h = hit(e); if (!h) return; if (erase) delete cells[h]; else cells[h] = el.querySelector("#col").value; draw(); };
    cv.onpointerup = () => (painting = false);
    el.querySelector("#cl").onclick = () => { cells = {}; draw(); };
    // hình mẫu: con bướm
    [[3, 10], [4, 9], [4, 10], [4, 11], [5, 8], [5, 9], [5, 10], [5, 11], [6, 9], [6, 10], [6, 11], [6, 12], [7, 10], [7, 11], [7, 12], [8, 9], [8, 10], [8, 11], [9, 10], [2, 12], [1, 11]].forEach(([r, c]) => (cells[`${r},${c}`] = "#8b5cf6"));
    el.querySelector("#md").onchange = draw; draw();
  } });

  add([6], "Những hình hình học cơ bản", { id: "angle6", icon: "📐", title: "Góc và số đo góc", mount(el, { md }) {
    const s = setup(el, { top: md(R`Kéo thanh trượt để mở rộng góc $\widehat{xOy}$. Quan sát: góc **nhọn** ($< 90^\circ$), **vuông** ($= 90^\circ$), **tù** ($90^\circ$ đến $180^\circ$), **bẹt** ($= 180^\circ$).`) },
      [{ id: "a", label: "Số đo góc xOy (độ)", min: 0, max: 180, step: 1, value: 55 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const O = { x: 450, y: 400 }, r = 300, t = (-v.a * Math.PI) / 180;
      g.fillStyle = "rgba(99,102,241,.15)"; g.beginPath(); g.moveTo(O.x, O.y); g.arc(O.x, O.y, 80, 0, t, true); g.fill();
      // thước đo góc
      g.strokeStyle = "#cbd5e1"; g.lineWidth = 1; g.beginPath(); g.arc(O.x, O.y, 200, Math.PI, 0); g.stroke();
      for (let d = 0; d <= 180; d += 10) { const a = (-d * Math.PI) / 180; g.beginPath(); g.moveTo(O.x + 190 * Math.cos(a), O.y + 190 * Math.sin(a)); g.lineTo(O.x + 200 * Math.cos(a), O.y + 200 * Math.sin(a)); g.stroke(); if (d % 30 === 0) label(g, d, O.x + 215 * Math.cos(a) - 10, O.y + 215 * Math.sin(a) + 5, "#94a3b8", 12); }
      g.strokeStyle = "#111827"; g.lineWidth = 3; g.beginPath(); g.moveTo(O.x, O.y); g.lineTo(O.x + r, O.y); g.moveTo(O.x, O.y); g.lineTo(O.x + r * Math.cos(t), O.y + r * Math.sin(t)); g.stroke();
      dot(g, O.x, O.y, "#111", "O"); label(g, "x", O.x + r + 8, O.y + 5); label(g, "y", O.x + r * Math.cos(t) + 8, O.y + r * Math.sin(t));
      if (v.a === 90) { g.strokeStyle = "#c52f29"; g.strokeRect(O.x, O.y - 22, 22, 22); }
      const kind = v.a === 0 ? "góc không" : v.a < 90 ? "góc nhọn" : v.a === 90 ? "góc vuông" : v.a < 180 ? "góc tù" : "góc bẹt";
      s.out.innerHTML = md(R`$\widehat{xOy} = ${v.a}^\circ$ → **${kind}**. ${v.a === 180 ? "Hai tia $Ox$, $Oy$ đối nhau." : ""}`);
    };
    on(el, draw);
  } });

  add([6], "Dữ liệu và xác suất thực nghiệm", { id: "coin", icon: "🪙", title: "Tung đồng xu – xác suất thực nghiệm", mount(el, { md }) {
    el.innerHTML = `${md(R`Tung đồng xu nhiều lần và đếm số lần xuất hiện mặt **N** (ngửa). Xác suất thực nghiệm $= \dfrac{\text{số lần xuất hiện N}}{\text{tổng số lần tung}}$ sẽ dần gần $\dfrac12$.`)}
    <div class="row"><button class="btn auto" data-n="1">Tung 1 lần</button><button class="btn auto" data-n="10">Tung 10 lần</button><button class="btn auto" data-n="100">Tung 100 lần</button><button class="btn auto" data-n="1000">Tung 1000 lần</button><button class="btn white auto" id="rs">Làm lại</button></div>
    <div id="last" style="font-size:40px;text-align:center;min-height:56px"></div><canvas width="900" height="360"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d");
    let n = 0, h = 0, hist = [];
    const draw = () => {
      g.clearRect(0, 0, 900, 360);
      g.strokeStyle = "#9ca3af"; g.lineWidth = 1; g.beginPath(); g.moveTo(50, 20); g.lineTo(50, 320); g.lineTo(880, 320); g.stroke();
      [0, 0.25, 0.5, 0.75, 1].forEach((p) => { label(g, p, 10, 324 - p * 300, "#6b7280", 12); });
      g.strokeStyle = "#c52f29"; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(50, 170); g.lineTo(880, 170); g.stroke(); g.setLineDash([]);
      g.strokeStyle = "#2f4fb0"; g.lineWidth = 2.5; g.beginPath(); hist.forEach((p, i) => { const x = 50 + (i / Math.max(1, hist.length - 1)) * 830, y = 320 - p * 300; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      el.querySelector("#simout").innerHTML = md(R`Đã tung $${n}$ lần, mặt N xuất hiện $${h}$ lần, mặt S $${n - h}$ lần. Xác suất thực nghiệm xuất hiện mặt N: $\dfrac{${h}}{${n || 1}} \approx ${fmt(n ? h / n : 0, 3)}$ (đường xanh), càng tung nhiều càng gần $0{,}5$ (đường đỏ).`);
    };
    el.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { let last; for (let i = 0; i < +b.dataset.n; i++) { last = Math.random() < 0.5; n++; if (last) h++; if (hist.length < 2000) hist.push(h / n); else hist[hist.length - 1] = h / n; } el.querySelector("#last").textContent = last ? "🟡 N" : "⚪ S"; draw(); }));
    el.querySelector("#rs").onclick = () => { n = h = 0; hist = []; el.querySelector("#last").textContent = ""; draw(); };
    draw();
  } });

  /* ======================= LỚP 7 ======================= */
  add([7], "Số hữu tỉ", { id: "rational", icon: "½", title: "Số hữu tỉ trên trục số và số thập phân", mount(el, { md }) {
    const s = setup(el, { top: md(R`Chọn phân số $\dfrac{a}{b}$. Điểm biểu diễn trên trục số được chia mỗi đơn vị thành $b$ phần. Nếu mẫu (sau khi rút gọn) **chỉ có ước nguyên tố 2 và 5** thì viết được thành số thập phân hữu hạn, ngược lại là số thập phân **vô hạn tuần hoàn**.`) },
      [{ id: "a", label: "Tử a", min: -12, max: 12, step: 1, value: 5 }, { id: "b", label: "Mẫu b", min: 1, max: 12, step: 1, value: 6 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const k = 140, X = (x) => W / 2 + x * k, y0 = 250, q = v.a / v.b;
      g.strokeStyle = "#374151"; g.lineWidth = 2; g.beginPath(); g.moveTo(10, y0); g.lineTo(W - 10, y0); g.stroke();
      for (let i = -3; i <= 3; i++) { g.lineWidth = 2; g.beginPath(); g.moveTo(X(i), y0 - 12); g.lineTo(X(i), y0 + 12); g.stroke(); label(g, i, X(i) - 5, y0 + 34, "#111", 15); for (let j = 1; j < v.b; j++) { g.lineWidth = 1; g.beginPath(); g.moveTo(X(i + j / v.b), y0 - 6); g.lineTo(X(i + j / v.b), y0 + 6); g.stroke(); } }
      if (Math.abs(q) <= 3.2) dot(g, X(q), y0, "#c52f29", `${v.a}/${v.b}`); else label(g, "Điểm nằm ngoài đoạn [−3; 3]", 330, 120, "#c52f29");
      const d0 = gcd(v.a, v.b), bb = v.b / d0; let m = bb; while (m % 2 === 0) m /= 2; while (m % 5 === 0) m /= 5;
      // chia lấy số thập phân, tìm chu kì
      let r = Math.abs(v.a) % v.b, digits = "", seen = {}, rep = -1;
      for (let i = 0; i < 30 && r; i++) { if (seen[r] !== undefined) { rep = seen[r]; break; } seen[r] = i; r *= 10; digits += Math.floor(r / v.b); r %= v.b; }
      const ip = Math.floor(Math.abs(v.a) / v.b), sg = q < 0 ? "-" : "";
      const dec = rep >= 0 ? `${sg}${ip}{,}${digits.slice(0, rep)}(${digits.slice(rep)})` : digits ? `${sg}${ip}{,}${digits}` : `${sg}${ip}`;
      s.out.innerHTML = md(R`$\dfrac{${v.a}}{${v.b}}${d0 > 1 ? R` = \dfrac{${v.a / d0}}{${bb}}` : ""} = ${dec}$. ` + (m === 1 ? R`Mẫu $${bb}$ chỉ có ước nguyên tố $2$ và $5$ → **số thập phân hữu hạn**.` : R`Mẫu $${bb}$ có ước nguyên tố khác $2$ và $5$ → **số thập phân vô hạn tuần hoàn**, chu kì $(${digits.slice(rep)})$.`));
    };
    on(el, draw);
  } });

  add([7], "Góc và đường thẳng song song", { id: "parallel", icon: "∥", title: "Hai đường thẳng song song và các cặp góc", mount(el, { md }) {
    const s = setup(el, { top: md(R`Đường thẳng $c$ cắt hai đường thẳng $a$, $b$. Kéo thanh **lệch** về $0$ để $a \parallel b$: khi đó các góc **so le trong** bằng nhau, **đồng vị** bằng nhau, **trong cùng phía** bù nhau.`) },
      [{ id: "t", label: "Góc giữa c và a (độ)", min: 20, max: 160, step: 1, value: 60 }, { id: "d", label: "Độ lệch của b so với a (độ)", min: -20, max: 20, step: 1, value: 8 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const t = (v.t * Math.PI) / 180, d = (v.d * Math.PI) / 180, u = { x: Math.cos(t), y: Math.sin(t) };
      const A = { x: 450 - (90 / Math.tan(t)), y: 170 }, B = { x: A.x + (180 / Math.tan(t)), y: 350 };
      const line = (P, dir, c, n) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(P.x - 700 * dir.x, P.y - 700 * dir.y); g.lineTo(P.x + 700 * dir.x, P.y + 700 * dir.y); g.stroke(); label(g, n, P.x + 400 * dir.x, P.y + 400 * dir.y - 10, c); };
      const da = { x: 1, y: 0 }, db = { x: Math.cos(d), y: -Math.sin(d) };
      line(A, da, "#2f4fb0", "a"); line(B, db, "#1c7246", "b"); line(A, u, "#f97316", "c");
      const Ar = { x: A.x + 100, y: A.y }, Bl = { x: B.x - 100 * db.x, y: B.y - 100 * db.y }, Br = { x: B.x + 100 * db.x, y: B.y + 100 * db.y };
      arcAt(g, A, Ar, B, 44, "rgba(99,102,241,.35)"); arcAt(g, B, Bl, A, 44, "rgba(5,150,105,.35)");
      dot(g, A.x, A.y, "#111", "A"); dot(g, B.x, B.y, "#111", "B");
      const a1 = ang(Ar, A, B), b1 = ang(Bl, B, A), b2 = ang(Br, B, A), par = v.d === 0;
      s.out.innerHTML = md(R`Cặp góc so le trong: $\widehat{A_1} \approx ${fmt(a1, 0)}^\circ$ (xanh dương), $\widehat{B_1} \approx ${fmt(b1, 0)}^\circ$ (xanh lá). Cặp góc trong cùng phía: $\widehat{A_1} + \widehat{B_2} \approx ${fmt(a1 + b2, 0)}^\circ$. ` + (par ? R`✅ $a \parallel b$ nên $\widehat{A_1} = \widehat{B_1}$ (so le trong bằng nhau), các góc đồng vị bằng nhau, hai góc trong cùng phía bù nhau.` : R`❌ $\widehat{A_1} \ne \widehat{B_1}$ nên $a$ **không** song song với $b$. Kéo độ lệch về $0$ để hai góc so le trong bằng nhau.`));
    };
    on(el, draw);
  } });

  add([7], "Quan hệ giữa các yếu tố trong một tam giác", { id: "tri7", icon: "🔺", title: "Tam giác: tổng ba góc, cạnh và góc đối diện", mount(el, { md }) {
    el.innerHTML = `${md(R`**Kéo các đỉnh** $A$, $B$, $C$. Quan sát: tổng ba góc luôn bằng $180^\circ$; góc lớn hơn đối diện cạnh lớn hơn; mỗi cạnh nhỏ hơn tổng hai cạnh kia (bất đẳng thức tam giác).`)}<canvas width="900" height="520"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"), out = el.querySelector("#simout");
    const P = [{ x: 220, y: 430 }, { x: 700, y: 440 }, { x: 380, y: 110 }];
    const draw = () => {
      g.clearRect(0, 0, W, H); const [A, B, C] = P;
      const cols = ["rgba(99,102,241,.3)", "rgba(249,115,22,.3)", "rgba(5,150,105,.3)"];
      arcAt(g, A, B, C, 40, cols[0]); arcAt(g, B, C, A, 40, cols[1]); arcAt(g, C, A, B, 40, cols[2]);
      poly(g, P, "#111827");
      ["A", "B", "C"].forEach((n, i) => dot(g, P[i].x, P[i].y, "#c52f29", n));
      const a = len(B, C) / 40, b = len(A, C) / 40, c = len(A, B) / 40, A1 = ang(B, A, C), B1 = ang(A, B, C), C1 = 180 - A1 - B1;
      const sides = [["BC", a, "A", A1], ["CA", b, "B", B1], ["AB", c, "C", C1]].sort((x, y) => y[1] - x[1]);
      out.innerHTML = md(R`$\widehat{A} \approx ${fmt(A1, 1)}^\circ$, $\widehat{B} \approx ${fmt(B1, 1)}^\circ$, $\widehat{C} \approx ${fmt(C1, 1)}^\circ$ → tổng $= 180^\circ$.
Cạnh: $BC \approx ${fmt(a, 1)}$, $CA \approx ${fmt(b, 1)}$, $AB \approx ${fmt(c, 1)}$. Cạnh lớn nhất $${sides[0][0]}$ đối diện góc lớn nhất $\widehat{${sides[0][2]}}$.
Bất đẳng thức tam giác: $${fmt(Math.abs(b - c), 1)} < BC < ${fmt(b + c, 1)}$ ✔️`);
    };
    drag(cv, P, draw); draw();
  } });

  add([7], "Tỉ lệ thức và đại lượng tỉ lệ", { id: "propo", icon: "⚖️", title: "Đại lượng tỉ lệ thuận, tỉ lệ nghịch", mount(el, { md }) {
    const s = setup(el, { top: `<div class="row"><div><label>Loại</label><select id="ty"><option value="t">Tỉ lệ thuận: y = kx</option><option value="n">Tỉ lệ nghịch: y = a/x</option></select></div></div>` },
      [{ id: "k", label: "Hệ số (k hoặc a)", min: 0.5, max: 12, step: 0.5, value: 2 }]);
    const draw = () => {
      const v = s.val(), t = el.querySelector("#ty").value; s.show(v);
      const { g, cv } = s, T = axes(g, cv.width, cv.height, 36, 60, cv.height - 50);
      const f = t === "t" ? (x) => v.k * x : (x) => (x > 0.05 ? v.k / x : NaN);
      plot(g, T, f, cv.width, "#2f4fb0");
      const xs = [1, 2, 3, 4, 6]; xs.forEach((x) => dot(g, T.X(x), T.Y(f(x)), "#f97316"));
      const row = (a) => a.map((x) => fmt(x, 2)).join(" & ");
      s.out.innerHTML = md((t === "t" ? R`$y$ **tỉ lệ thuận** với $x$ theo hệ số $k = ${fmt(v.k)}$: $\dfrac{y}{x} = k$ không đổi. Đồ thị là đường thẳng đi qua gốc toạ độ. $x$ tăng bao nhiêu lần thì $y$ tăng bấy nhiêu lần.` : R`$y$ **tỉ lệ nghịch** với $x$ theo hệ số $a = ${fmt(v.k)}$: $x \cdot y = a$ không đổi. $x$ tăng bao nhiêu lần thì $y$ giảm bấy nhiêu lần.`) +
        R`

$$\begin{array}{c|ccccc} x & ${row(xs)} \\ \hline y & ${row(xs.map(f))} \end{array}$$`);
    };
    on(el, draw);
  } });

  add([7], "Biểu thức đại số và đa thức một biến", { id: "poly7", icon: "🧮", title: "Đa thức một biến: giá trị và nghiệm", mount(el, { md }) {
    const s = setup(el, { top: md(R`Đa thức $P(x) = ax^2 + bx + c$. Kéo $x_0$ để tính $P(x_0)$. Điểm mà đồ thị cắt trục hoành ($P(x) = 0$) là **nghiệm** của đa thức.`) },
      [{ id: "a", label: "a", min: -2, max: 2, step: 0.5, value: 1 }, { id: "b", label: "b", min: -6, max: 6, step: 1, value: -1 }, { id: "c", label: "c", min: -8, max: 8, step: 1, value: -6 }, { id: "x", label: "x₀", min: -6, max: 6, step: 0.5, value: 2 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g, cv } = s, T = axes(g, cv.width, cv.height, 34);
      const P = (x) => v.a * x * x + v.b * x + v.c; plot(g, T, P, cv.width, "#2f4fb0");
      dot(g, T.X(v.x), T.Y(P(v.x)), "#f97316", `P(${fmt(v.x)}) = ${fmt(P(v.x))}`);
      const roots = []; for (let x = -12; x <= 12; x += 0.5) if (Math.abs(P(x)) < 1e-9) roots.push(x);
      roots.forEach((x) => dot(g, T.X(x), T.Y(0), "#1c7246"));
      const term = (k, t) => (k === 0 ? "" : `${k > 0 ? "+" : "-"} ${Math.abs(k) === 1 && t ? "" : fmt(Math.abs(k))}${t}`);
      const expr = `${term(v.a, "x^2")} ${term(v.b, "x")} ${term(v.c, "")}`.trim().replace(/^\+ /, "") || "0";
      const deg = v.a ? 2 : v.b ? 1 : 0;
      s.out.innerHTML = md(R`$P(x) = ${expr}$ có **bậc ${deg}**${v.c ? R`, hệ số tự do $${fmt(v.c)}$` : ""}. $P(${fmt(v.x)}) = ${fmt(P(v.x))}$${Math.abs(P(v.x)) < 1e-9 ? R` → $x = ${fmt(v.x)}$ **là nghiệm**` : ""}. ` + (roots.length ? R`Nghiệm (đọc trên đồ thị, chấm xanh): $${roots.map((x) => fmt(x)).join(";\ ")}$.` : "Thử đổi hệ số để đồ thị cắt trục hoành tại điểm có hoành độ đẹp."));
    };
    on(el, draw);
  } });

  add([7, 8], { 7: "Làm quen với biến cố và xác suất của biến cố", 8: "Mở đầu về tính xác suất của biến cố" }, { id: "bag", icon: "🎱", title: "Rút bóng trong hộp – biến cố và xác suất", mount(el, { md }) {
    el.innerHTML = `${md(R`Hộp có các quả bóng **đỏ** và **xanh** giống nhau về kích thước. Rút ngẫu nhiên một quả rồi trả lại. Xác suất rút được bóng đỏ $= \dfrac{\text{số bóng đỏ}}{\text{tổng số bóng}}$.`)}
    <div class="row"><div><label>Số bóng đỏ</label><input type="number" id="r" value="3" min="0" max="12" style="width:80px"></div><div class="auto"><label>Số bóng xanh</label><input type="number" id="b" value="5" min="0" max="12" style="width:80px"></div>
    <button class="btn auto" data-n="1">Rút 1 lần</button><button class="btn auto" data-n="20">Rút 20 lần</button><button class="btn auto" data-n="200">Rút 200 lần</button><button class="btn white auto" id="rs">Làm lại</button></div>
    <canvas width="900" height="300"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"); let n = 0, red = 0, last = -1;
    const get = () => [Math.max(0, Math.min(12, +el.querySelector("#r").value || 0)), Math.max(0, Math.min(12, +el.querySelector("#b").value || 0))];
    const draw = () => {
      const [r, b] = get(), t = r + b; g.clearRect(0, 0, 900, 300);
      g.strokeStyle = "#6b7280"; g.lineWidth = 3; g.strokeRect(40, 40, 420, 220);
      for (let i = 0; i < t; i++) { const x = 80 + (i % 6) * 64, y = 90 + Math.floor(i / 6) * 70; g.fillStyle = i < r ? "#ef4444" : "#3b82f6"; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); if (i === last) { g.strokeStyle = "#facc15"; g.lineWidth = 5; g.stroke(); } }
      const pe = n ? red / n : 0, pt = t ? r / t : 0;
      g.fillStyle = "#ef4444"; g.fillRect(540, 260 - pe * 200, 80, pe * 200); g.fillStyle = "#fca5a5"; g.fillRect(660, 260 - pt * 200, 80, pt * 200);
      label(g, "thực nghiệm", 535, 285, "#111", 13); label(g, "lí thuyết", 670, 285, "#111", 13);
      const kind = r === t && t ? "**chắc chắn**" : r === 0 ? "**không thể**" : "**ngẫu nhiên**";
      el.querySelector("#simout").innerHTML = md(R`Biến cố "rút được bóng đỏ" là biến cố ${kind}. Xác suất: $P = \dfrac{${r}}{${t || 1}} \approx ${fmt(pt, 3)}$. Đã rút $${n}$ lần, được bóng đỏ $${red}$ lần → tần số tương đối $\approx ${fmt(pe, 3)}$.`);
    };
    el.querySelectorAll("[data-n]").forEach((bt) => (bt.onclick = () => { const [r, b] = get(); if (!(r + b)) return; for (let i = 0; i < +bt.dataset.n; i++) { last = Math.floor(Math.random() * (r + b)); n++; if (last < r) red++; } draw(); }));
    el.querySelector("#rs").onclick = () => { n = red = 0; last = -1; draw(); };
    el.querySelectorAll("input").forEach((i) => (i.oninput = () => { n = red = 0; last = -1; draw(); }));
    draw();
  } });

  add([7], "Hình hộp chữ nhật, hình lập phương, lăng trụ đứng", { id: "box", icon: "📦", title: "Hình hộp chữ nhật, lăng trụ đứng", mount(el, { md }) {
    const s = setup(el, { top: `<div class="row"><div><label>Hình</label><select id="sh"><option value="h">Hình hộp chữ nhật</option><option value="t">Lăng trụ đứng tam giác</option></select></div></div>` },
      [{ id: "a", label: "Chiều dài a", min: 1, max: 8, step: 0.5, value: 6 }, { id: "b", label: "Chiều rộng b", min: 1, max: 6, step: 0.5, value: 3 }, { id: "c", label: "Chiều cao h", min: 1, max: 8, step: 0.5, value: 4 }]);
    const draw = () => {
      const v = s.val(), tri = el.querySelector("#sh").value === "t"; s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const k = 45, dx = 0.55 * k, dy = -0.45 * k, o = { x: 260, y: 440 };
      const p = (x, y, z) => ({ x: o.x + x * k + y * dx, y: o.y - z * k + y * dy });
      const V = tri ? [[0, 0, 0], [v.a, 0, 0], [v.a / 2, v.b, 0]] : [[0, 0, 0], [v.a, 0, 0], [v.a, v.b, 0], [0, v.b, 0]];
      const bot = V.map(([x, y]) => p(x, y, 0)), top = V.map(([x, y]) => p(x, y, v.c));
      poly(g, top, "#2f4fb0", "rgba(99,102,241,.15)");
      g.strokeStyle = "#2f4fb0"; g.lineWidth = 3;
      bot.forEach((P, i) => { const hidden = tri ? i === 2 : i === 3; g.setLineDash(hidden ? [7, 7] : []); g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(top[i].x, top[i].y); g.stroke(); const Q = bot[(i + 1) % bot.length]; const hid2 = tri ? i >= 1 : i >= 2; g.setLineDash(hid2 ? [7, 7] : []); g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(Q.x, Q.y); g.stroke(); });
      g.setLineDash([]);
      let txt;
      if (!tri) txt = R`$S_{xq} = 2(a + b) \cdot h = 2(${fmt(v.a)} + ${fmt(v.b)}) \cdot ${fmt(v.c)} = ${fmt(2 * (v.a + v.b) * v.c)}$; $\quad V = a \cdot b \cdot h = ${fmt(v.a * v.b * v.c)}$. ${v.a === v.b && v.b === v.c ? "✨ Ba kích thước bằng nhau: đây là **hình lập phương**, $V = a^3$." : ""}`;
      else { const e = Math.hypot(v.a / 2, v.b), Sd = (v.a * v.b) / 2, C = v.a + 2 * e; txt = R`Đáy là tam giác cân có đáy $a = ${fmt(v.a)}$, chiều cao $${fmt(v.b)}$: $S_{đáy} = ${fmt(Sd)}$, chu vi đáy $C \approx ${fmt(C)}$. $S_{xq} = C \cdot h \approx ${fmt(C * v.c)}$; $\quad V = S_{đáy} \cdot h = ${fmt(Sd * v.c)}$.`; }
      s.out.innerHTML = md(txt);
    };
    on(el, draw);
  } });

  /* ======================= LỚP 8 ======================= */
  add([8], "Hằng đẳng thức đáng nhớ và ứng dụng", { id: "ident", icon: "⭐", title: "Hằng đẳng thức qua diện tích hình vuông", mount(el, { md }) {
    const s = setup(el, { top: `<div class="row"><div><label>Hằng đẳng thức</label><select id="ty"><option value="1">(a + b)² = a² + 2ab + b²</option><option value="2">(a − b)² = a² − 2ab + b²</option><option value="3">a² − b² = (a − b)(a + b)</option></select></div></div>` },
      [{ id: "a", label: "a", min: 2, max: 9, step: 0.5, value: 6 }, { id: "b", label: "b", min: 1, max: 5, step: 0.5, value: 3 }]);
    const draw = () => {
      const v = s.val(), t = el.querySelector("#ty").value; s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const k = 40, o = { x: 120, y: 470 }; const R1 = (x, y, w, h, c, tx) => { g.fillStyle = c; g.fillRect(o.x + x * k, o.y - (y + h) * k, w * k, h * k); g.strokeStyle = "#111"; g.lineWidth = 2; g.strokeRect(o.x + x * k, o.y - (y + h) * k, w * k, h * k); if (tx) label(g, tx, o.x + (x + w / 2) * k - 12, o.y - (y + h / 2) * k + 5); };
      const a = v.a, b = Math.min(v.b, t === "1" ? v.b : a - 0.5);
      let txt;
      if (t === "1") { R1(0, 0, a, a, "#cfd8f1", "a²"); R1(a, 0, b, a, "#fed7aa", "ab"); R1(0, a, a, b, "#fed7aa", "ab"); R1(a, a, b, b, "#bbf7d0", "b²"); txt = R`Hình vuông cạnh $a + b = ${fmt(a + b)}$ gồm $a^2$, hai hình chữ nhật $ab$ và $b^2$: $${fmt((a + b) ** 2)} = ${fmt(a * a)} + 2 \cdot ${fmt(a * b)} + ${fmt(b * b)}$.`; }
      if (t === "2") { R1(0, 0, a, a, "#e5e7eb"); R1(0, 0, a - b, a - b, "#cfd8f1", "(a−b)²"); R1(a - b, 0, b, a, "rgba(251,146,60,.5)", "ab"); R1(0, a - b, a, b, "rgba(251,146,60,.35)", "ab"); R1(a - b, a - b, b, b, "#bbf7d0", "b²"); txt = R`Từ hình vuông $a^2$ bỏ đi hai dải $ab$ (phần chồng nhau $b^2$ bị bỏ hai lần nên cộng lại một lần): $(a - b)^2 = ${fmt((a - b) ** 2)} = ${fmt(a * a)} - 2 \cdot ${fmt(a * b)} + ${fmt(b * b)}$.`; }
      if (t === "3") { R1(0, 0, a, a, "#cfd8f1"); R1(a - b, a - b, b, b, "#fff", "b²"); R1(0, 0, a - b, a, "#a5b4fc", ""); R1(a - b, 0, b, a - b, "#fdba74", ""); R1(a + 1, 0, a - b, 0.001, "#fff"); R1(a + 1, 0, a + b - 0.001, a - b, "#ddd6fe", "(a+b)(a−b)"); txt = R`Bỏ hình vuông nhỏ $b^2$ khỏi $a^2$, cắt phần còn lại ghép thành hình chữ nhật kích thước $(a + b) \times (a - b)$: $${fmt(a * a)} - ${fmt(b * b)} = ${fmt(a + b)} \cdot ${fmt(a - b)} = ${fmt(a * a - b * b)}$.`; }
      s.out.innerHTML = md(txt);
    };
    on(el, draw);
  } });

  add([8], "Tứ giác", { id: "quad", icon: "⬛", title: "Từ hình bình hành đến hình vuông", mount(el, { md }) {
    const s = setup(el, { top: md(R`Hình bình hành $ABCD$ có cạnh $a$, $b$ và góc $\alpha$. Hai đường chéo luôn cắt nhau tại **trung điểm** mỗi đường. Thử cho $\alpha = 90^\circ$ (hình chữ nhật), $a = b$ (hình thoi), cả hai (hình vuông).`) },
      [{ id: "a", label: "Cạnh a = AB", min: 2, max: 9, step: 0.5, value: 7 }, { id: "b", label: "Cạnh b = AD", min: 2, max: 9, step: 0.5, value: 5 }, { id: "al", label: "Góc A = α (độ)", min: 30, max: 150, step: 1, value: 65 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const k = 40, t = (v.al * Math.PI) / 180, A = { x: 220, y: 440 }, B = { x: A.x + v.a * k, y: A.y }, D = { x: A.x + v.b * k * Math.cos(t), y: A.y - v.b * k * Math.sin(t) }, C = { x: B.x + D.x - A.x, y: B.y + D.y - A.y };
      poly(g, [A, B, C, D], "#2f4fb0", "rgba(99,102,241,.12)");
      g.strokeStyle = "#f97316"; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(C.x, C.y); g.moveTo(B.x, B.y); g.lineTo(D.x, D.y); g.stroke(); g.setLineDash([]);
      const O = { x: (A.x + C.x) / 2, y: (A.y + C.y) / 2 };
      [["A", A], ["B", B], ["C", C], ["D", D], ["O", O]].forEach(([n, P]) => dot(g, P.x, P.y, n === "O" ? "#f97316" : "#111", n));
      const d1 = len(A, C) / k, d2 = len(B, D) / k, rect = v.al === 90, rh = v.a === v.b;
      const name = rect && rh ? "hình vuông" : rect ? "hình chữ nhật" : rh ? "hình thoi" : "hình bình hành";
      s.out.innerHTML = md(R`Đây là **${name}**. Đường chéo $AC \approx ${fmt(d1)}$, $BD \approx ${fmt(d2)}$, cắt nhau tại trung điểm $O$. ` +
        (rect ? "Hai đường chéo **bằng nhau**. " : "") + (rh ? "Hai đường chéo **vuông góc** và là phân giác các góc. " : "") + R`Diện tích $S = a \cdot b \cdot \sin\alpha$, tức đáy $\times$ chiều cao $= ${fmt(v.a)} \cdot ${fmt(v.b * Math.sin(t))} \approx ${fmt(v.a * v.b * Math.sin(t))}$.`);
    };
    on(el, draw);
  } });

  add([8], "Định lí Thalès", { id: "thales", icon: "📏", title: "Định lí Thalès trong tam giác", mount(el, { md }) {
    el.innerHTML = `${md(R`Đường thẳng $MN \parallel BC$ cắt $AB$, $AC$. **Kéo các đỉnh** tam giác hoặc thanh trượt: các tỉ số $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$ luôn bằng nhau.`)}<div class="ctrl"><div><label>Vị trí MN: AM/AB = <b id="tv"></b></label><input type="range" id="t" min="0.1" max="0.9" step="0.05" value="0.4"></div></div><canvas width="900" height="520"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d"), out = el.querySelector("#simout");
    const P = [{ x: 420, y: 60 }, { x: 140, y: 460 }, { x: 780, y: 460 }];
    const draw = () => {
      const t = +el.querySelector("#t").value; el.querySelector("#tv").textContent = fmt(t);
      g.clearRect(0, 0, W, H); const [A, B, C] = P;
      const M = { x: A.x + t * (B.x - A.x), y: A.y + t * (B.y - A.y) }, N = { x: A.x + t * (C.x - A.x), y: A.y + t * (C.y - A.y) };
      poly(g, [A, B, C], "#111827", "rgba(99,102,241,.08)"); poly(g, [A, M, N], "#2f4fb0", "rgba(99,102,241,.2)");
      g.strokeStyle = "#f97316"; g.lineWidth = 4; g.beginPath(); g.moveTo(M.x - (N.x - M.x) * 0.3, M.y - (N.y - M.y) * 0.3); g.lineTo(N.x + (N.x - M.x) * 0.3, N.y + (N.y - M.y) * 0.3); g.stroke();
      [["A", A], ["B", B], ["C", C], ["M", M], ["N", N]].forEach(([n, Q]) => dot(g, Q.x, Q.y, "#111", n));
      const u = 40, AM = len(A, M) / u, AB = len(A, B) / u, AN = len(A, N) / u, AC = len(A, C) / u, MN = len(M, N) / u, BC = len(B, C) / u;
      out.innerHTML = md(R`$\dfrac{AM}{AB} = \dfrac{${fmt(AM)}}{${fmt(AB)}} = ${fmt(AM / AB)}$, $\quad \dfrac{AN}{AC} = \dfrac{${fmt(AN)}}{${fmt(AC)}} = ${fmt(AN / AC)}$, $\quad \dfrac{MN}{BC} = \dfrac{${fmt(MN)}}{${fmt(BC)}} = ${fmt(MN / BC)}$.
Hệ quả: $\triangle AMN \backsim \triangle ABC$ với tỉ số $k = ${fmt(t)}$. Ngoài ra $\dfrac{AM}{MB} = \dfrac{AN}{NC} = ${fmt(t / (1 - t))}$.`);
    };
    el.querySelector("#t").oninput = draw; drag(cv, P, draw); draw();
  } });

  add([8], "Phương trình bậc nhất và hàm số bậc nhất", { id: "linear8", icon: "📈", title: "Hàm số bậc nhất y = ax + b", mount(el, { md }) {
    const s = setup(el, { top: md(R`Đồ thị $y = ax + b$ ($a \ne 0$) là đường thẳng cắt trục tung tại $(0; b)$. $a > 0$: hàm **đồng biến**; $a < 0$: **nghịch biến**. Đường thứ hai $y = a'x + b'$ để xét vị trí tương đối.`) },
      [{ id: "a", label: "a", min: -4, max: 4, step: 0.5, value: 1.5 }, { id: "b", label: "b", min: -6, max: 6, step: 0.5, value: 1 }, { id: "a2", label: "a'", min: -4, max: 4, step: 0.5, value: 1.5 }, { id: "b2", label: "b'", min: -6, max: 6, step: 0.5, value: -3 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g, cv } = s, T = axes(g, cv.width, cv.height, 36);
      plot(g, T, (x) => v.a * x + v.b, cv.width, "#2f4fb0"); plot(g, T, (x) => v.a2 * x + v.b2, cv.width, "#f97316", 2.5);
      dot(g, T.X(0), T.Y(v.b), "#2f4fb0", `(0; ${fmt(v.b)})`); if (v.a) dot(g, T.X(-v.b / v.a), T.Y(0), "#2f4fb0", `(${fmt(-v.b / v.a)}; 0)`);
      let rel;
      if (v.a === v.a2) rel = v.b === v.b2 ? "**trùng nhau** ($a = a'$, $b = b'$)" : "**song song** ($a = a'$, $b \\ne b'$)";
      else { const x = (v.b2 - v.b) / (v.a - v.a2); dot(g, T.X(x), T.Y(v.a * x + v.b), "#1c7246", "giao điểm"); rel = R`**cắt nhau** ($a \ne a'$) tại $(${fmt(x)}; ${fmt(v.a * x + v.b)})$`; }
      s.out.innerHTML = md(v.a === 0 ? R`$a = 0$: $y = ${fmt(v.b)}$ là hàm hằng, **không** phải hàm số bậc nhất.` : R`$y = ${fmt(v.a)}x ${v.b >= 0 ? "+" : "-"} ${fmt(Math.abs(v.b))}$ ${v.a > 0 ? "đồng biến" : "nghịch biến"}, hệ số góc $a = ${fmt(v.a)}$, cắt trục hoành tại nghiệm của phương trình $${fmt(v.a)}x ${v.b >= 0 ? "+" : "-"} ${fmt(Math.abs(v.b))} = 0$ là $x = ${fmt(-v.b / v.a)}$. Hai đường thẳng ${rel}. ${v.a * v.a2 === -1 ? "Chúng **vuông góc** ($a \\cdot a' = -1$)." : ""}`);
    };
    on(el, draw);
  } });

  add([8], "Tam giác đồng dạng", { id: "similar", icon: "🔺", title: "Tam giác đồng dạng và định lí Pythagore", mount(el, { md }) {
    const s = setup(el, { top: md(R`$\triangle A'B'C'$ là ảnh phóng to/thu nhỏ của $\triangle ABC$ (vuông tại $A$) theo tỉ số $k$. Các góc tương ứng bằng nhau, cạnh tương ứng tỉ lệ $k$, **chu vi** tỉ lệ $k$ nhưng **diện tích** tỉ lệ $k^2$.`) },
      [{ id: "b", label: "AB", min: 1, max: 5, step: 0.5, value: 3 }, { id: "c", label: "AC", min: 1, max: 5, step: 0.5, value: 4 }, { id: "k", label: "Tỉ số k", min: 0.5, max: 2, step: 0.1, value: 1.5 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H); const u = 34;
      const tri = (o, kk, col, n) => { const A = o, B = { x: o.x, y: o.y - v.b * u * kk }, C = { x: o.x + v.c * u * kk, y: o.y }; poly(g, [A, B, C], col, col.replace("1)", ".15)")); g.strokeStyle = col; g.lineWidth = 2; g.strokeRect(A.x, A.y - 14, 14, 14); [["A", A], ["B", B], ["C", C]].forEach(([t, P]) => label(g, t + n, P.x + (t === "C" ? 6 : -26), P.y + (t === "B" ? 4 : 20), col)); };
      tri({ x: 80, y: 460 }, 1, "rgba(99,102,241,1)", ""); tri({ x: 380, y: 460 }, v.k, "rgba(249,115,22,1)", "'");
      const a = Math.hypot(v.b, v.c), P1 = v.b + v.c + a, S1 = (v.b * v.c) / 2;
      s.out.innerHTML = md(R`Pythagore: $BC = \sqrt{AB^2 + AC^2} = \sqrt{${fmt(v.b * v.b)} + ${fmt(v.c * v.c)}} \approx ${fmt(a)}$.
$\triangle A'B'C' \backsim \triangle ABC$: $\dfrac{A'B'}{AB} = \dfrac{A'C'}{AC} = \dfrac{B'C'}{BC} = ${fmt(v.k)}$. Chu vi: $${fmt(P1 * v.k)} : ${fmt(P1)} = ${fmt(v.k)}$; diện tích: $${fmt(S1 * v.k * v.k)} : ${fmt(S1)} = ${fmt(v.k * v.k)} = k^2$.`);
    };
    on(el, draw);
  } });

  add([8], "Hình chóp tam giác đều, hình chóp tứ giác đều", { id: "pyramid", icon: "🔻", title: "Hình chóp tứ giác đều", mount(el, { md }) {
    const s = setup(el, { top: md(R`Hình chóp tứ giác đều $S.ABCD$: đáy là hình vuông cạnh $a$, chân đường cao là tâm $O$ của đáy. **Trung đoạn** $d$ là đường cao của mặt bên kẻ từ $S$.`) },
      [{ id: "a", label: "Cạnh đáy a", min: 2, max: 8, step: 0.5, value: 6 }, { id: "h", label: "Chiều cao h = SO", min: 2, max: 9, step: 0.5, value: 5 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const k = 40, dx = 0.5 * k, dy = -0.35 * k, o = { x: 300, y: 430 }, p = (x, y, z) => ({ x: o.x + x * k + y * dx, y: o.y - z * k + y * dy });
      const A = p(0, 0, 0), B = p(v.a, 0, 0), C = p(v.a, v.a, 0), D = p(0, v.a, 0), O = p(v.a / 2, v.a / 2, 0), Sp = p(v.a / 2, v.a / 2, v.h), M = p(v.a / 2, 0, 0);
      g.fillStyle = "rgba(99,102,241,.12)"; g.beginPath(); [A, B, Sp].forEach((P, i) => (i ? g.lineTo(P.x, P.y) : g.moveTo(P.x, P.y))); g.fill();
      const seg = (P, Q, c, dash) => { g.strokeStyle = c; g.lineWidth = 3; g.setLineDash(dash ? [7, 7] : []); g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(Q.x, Q.y); g.stroke(); g.setLineDash([]); };
      seg(A, B, "#111"); seg(B, C, "#111"); seg(C, D, "#111", 1); seg(D, A, "#111", 1); seg(Sp, A, "#111"); seg(Sp, B, "#111"); seg(Sp, C, "#111"); seg(Sp, D, "#111", 1);
      seg(Sp, O, "#c52f29", 1); seg(Sp, M, "#f97316"); seg(O, M, "#94a3b8", 1);
      [["A", A], ["B", B], ["C", C], ["D", D], ["S", Sp], ["O", O], ["M", M]].forEach(([n, P]) => dot(g, P.x, P.y, n === "M" ? "#f97316" : "#111", n));
      const d = Math.hypot(v.h, v.a / 2), Sxq = 2 * v.a * d, V = (v.a * v.a * v.h) / 3;
      s.out.innerHTML = md(R`Trung đoạn $SM = d = \sqrt{SO^2 + OM^2} = \sqrt{${fmt(v.h * v.h)} + ${fmt((v.a / 2) ** 2)}} \approx ${fmt(d)}$.
$S_{xq} = p \cdot d = \dfrac{4a}{2} \cdot d \approx ${fmt(Sxq)}$, $\quad S_{tp} = S_{xq} + a^2 \approx ${fmt(Sxq + v.a * v.a)}$, $\quad V = \dfrac13 S_{đáy} \cdot h = \dfrac13 \cdot ${fmt(v.a * v.a)} \cdot ${fmt(v.h)} = ${fmt(V)}$.`);
    };
    on(el, draw);
  } });

  add([8], "Phân thức đại số", { id: "ratfn", icon: "➗", title: "Phân thức: điều kiện xác định và rút gọn", mount(el, { md }) {
    const s = setup(el, { top: md(R`Phân thức $\dfrac{x^2 - m^2}{x - m}$ xác định khi $x \ne m$. Rút gọn được $x + m$ nhưng đồ thị bị **thủng** tại $x = m$: phân thức không có giá trị tại đó.`) },
      [{ id: "m", label: "m", min: -4, max: 4, step: 1, value: 2 }, { id: "x", label: "x", min: -6, max: 6, step: 0.5, value: 1 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g, cv } = s, T = axes(g, cv.width, cv.height, 38);
      plot(g, T, (x) => x + v.m, cv.width, "#2f4fb0");
      g.fillStyle = "#fff"; g.strokeStyle = "#2f4fb0"; g.lineWidth = 3; g.beginPath(); g.arc(T.X(v.m), T.Y(2 * v.m), 7, 0, 7); g.fill(); g.stroke();
      const ok = v.x !== v.m;
      if (ok) dot(g, T.X(v.x), T.Y(v.x + v.m), "#f97316", `x = ${fmt(v.x)}`);
      s.out.innerHTML = md(R`$\dfrac{x^2 - ${v.m * v.m}}{x ${v.m >= 0 ? "-" : "+"} ${Math.abs(v.m)}} = \dfrac{(x - ${v.m})(x + ${v.m})}{x - ${v.m}} = x + ${v.m}$ với $x \ne ${v.m}$. ` + (ok ? R`Tại $x = ${fmt(v.x)}$: giá trị $= ${fmt(v.x + v.m)}$.` : R`❌ Tại $x = ${v.m}$ mẫu bằng $0$: phân thức **không xác định** (điểm tròn rỗng).`));
    };
    on(el, draw);
  } });

  /* ======================= LỚP 9 (thêm) ======================= */
  add([9], "Đa giác đều và phép quay", { id: "rotate", icon: "⬡", title: "Đa giác đều và phép quay", mount(el, { md }) {
    const s = setup(el, { top: md(R`Đa giác đều $n$ cạnh nội tiếp đường tròn tâm $O$. Quay quanh $O$ một góc $\alpha$: đa giác **trùng lại chính nó** khi $\alpha$ là bội của $\dfrac{360^\circ}{n}$.`) },
      [{ id: "n", label: "Số cạnh n", min: 3, max: 12, step: 1, value: 6 }, { id: "al", label: "Góc quay α (độ)", min: 0, max: 360, step: 1, value: 40 }]);
    const draw = () => {
      const v = s.val(); s.show(v); const { g } = s; g.clearRect(0, 0, W, H);
      const O = { x: 450, y: 260 }, r = 200, pts = (rot) => Array.from({ length: v.n }, (_, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / v.n + (rot * Math.PI) / 180; return { x: O.x + r * Math.cos(t), y: O.y + r * Math.sin(t) }; });
      g.strokeStyle = "#e5e7eb"; g.lineWidth = 1.5; g.beginPath(); g.arc(O.x, O.y, r, 0, 7); g.stroke();
      poly(g, pts(0), "#94a3b8", "rgba(148,163,184,.15)", 2);
      const Q = pts(-v.al); poly(g, Q, "#2f4fb0", "rgba(99,102,241,.2)"); dot(g, Q[0].x, Q[0].y, "#c52f29", "A'");
      dot(g, O.x, O.y, "#111", "O");
      const step = 360 / v.n, ok = Math.abs(v.al / step - Math.round(v.al / step)) < 1e-6;
      const inner = ((v.n - 2) * 180) / v.n;
      s.out.innerHTML = md(R`Mỗi góc ở tâm chắn một cạnh: $\dfrac{360^\circ}{${v.n}} = ${fmt(step)}^\circ$. Mỗi góc trong của đa giác đều: $\dfrac{(n - 2) \cdot 180^\circ}{n} = ${fmt(inner)}^\circ$. ` + (ok ? R`✅ Quay $${v.al}^\circ$ thì đa giác **trùng với chính nó**.` : R`Quay $${v.al}^\circ$ chưa trùng. Thử $\alpha = ${fmt(step)}^\circ, ${fmt(2 * step)}^\circ, \dots$`));
    };
    on(el, draw);
  } });

  add([9], "Tần số và tần số tương đối", { id: "freq9", icon: "📊", title: "Bảng tần số và biểu đồ tần số tương đối", mount(el, { md }) {
    el.innerHTML = `${md(R`Nhập dãy số liệu (cách nhau bởi dấu phẩy hoặc khoảng trắng), ví dụ điểm kiểm tra của lớp. Máy lập **bảng tần số**, **tần số tương đối** $f = \dfrac{n}{N}$ và vẽ biểu đồ cột.`)}
    <label>Dãy số liệu</label><input type="text" id="d" value="7 8 6 9 8 7 10 8 5 7 8 9 6 8 7 9 8 10 7 8">
    <canvas width="900" height="340"></canvas><div class="md" id="simout"></div>`;
    const cv = el.querySelector("canvas"), g = cv.getContext("2d");
    const draw = () => {
      const xs = el.querySelector("#d").value.split(/[\s,;]+/).filter((t) => t !== "").map((t) => Number(t.replace(",", "."))).filter(Number.isFinite);
      const N = xs.length, c = {}; xs.forEach((x) => (c[x] = (c[x] || 0) + 1));
      const keys = Object.keys(c).map(Number).sort((a, b) => a - b); g.clearRect(0, 0, 900, 340);
      const mx = Math.max(1, ...keys.map((k) => c[k])), bw = Math.min(90, 800 / Math.max(1, keys.length));
      keys.forEach((k, i) => { const h = (c[k] / mx) * 250, x = 60 + i * (bw + 10); g.fillStyle = "#6f86cf"; g.fillRect(x, 290 - h, bw, h); label(g, k, x + bw / 2 - 8, 312, "#111", 14); label(g, fmt((c[k] / N) * 100, 1) + "%", x + bw / 2 - 18, 282 - h, "#4338ca", 13); });
      el.querySelector("#simout").innerHTML = N ? md(R`$N = ${N}$.

$$\begin{array}{c|${"c".repeat(keys.length)}} \text{Giá trị } x & ${keys.join(" & ")} \\ \hline \text{Tần số } n & ${keys.map((k) => c[k]).join(" & ")} \\ \hline f\ (\%) & ${keys.map((k) => fmt((c[k] / N) * 100, 1)).join(" & ")} \end{array}$$

Giá trị có tần số lớn nhất: $${keys.filter((k) => c[k] === mx).join(", ")}$ (xuất hiện $${mx}$ lần). Tổng các tần số tương đối bằng $100\%$.`) : "Nhập ít nhất một số.";
    };
    el.querySelector("#d").oninput = draw; draw();
  } });
})();
