/* Mô phỏng kéo thả Toán lớp 6–9 (khung ở dragfig.js). Mỗi hình có vài câu thử thách nối tiếp (tasks).
   Hình không gian lớp 7–9 nằm ở sims3d_toan.js. */
(function () {
  const { addFig, T, tex, dec, eqv, plain, clamp, G } = window.FIGKIT;
  const R = String.raw, PI = Math.PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  const hat = (x) => R`\widehat{${x}}`;
  // Số đọc trên hình: có $...$ thì là chữ kèm công thức, không thì cả chuỗi là công thức
  const row = (...a) => a.filter(Boolean).map(([t, c = ""]) => `<span class="${c}">${t.includes("$") ? T(t) : tex(t)}</span>`).join("");
  const snap = (v, k) => Math.round(v / k) * k, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), lcm = (a, b) => (a / gcd(a, b)) * b;
  const pol = (r, d, O = [0, 0]) => [O[0] + r * Math.cos(rad(d)), O[1] + r * Math.sin(rad(d))];
  const C = { ink: "#14213d", ink2: "#4b5a75", pri: "#f26b3a", priL: "#ffd9c9", blue: "#2f6bdb", blueL: "#c9d9f7", green: "#1f9a5c", greenL: "#cdebdc", yellow: "#f2c14e", yellowL: "#fdeec4", rule: "#d5dcea", red: "#d6303f", redL: "#fbd3d6" };
  // Hình vẽ theo điểm ảnh (không có hệ trục): toạ độ tung trong tap/pos/move là số âm
  const PX = { x0: 0, y1: 0, u: 1 };
  const tx = (x, y, t, c = "sm", a = "middle", st = "") => `<text class="${c}" x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" text-anchor="${a}"${st ? ` style="${st}"` : ""}>${t}</text>`;
  const rc = (x, y, w, h, st, r = 0) => `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+Math.max(0, w).toFixed(1)}" height="${+Math.max(0, h).toFixed(1)}" rx="${r}" style="${st}"/>`;
  const ln = (x1, y1, x2, y2, c = "ln2") => `<path class="${c}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
  const frac = (x, y, a, b, col = C.ink) => tx(x, y - 5, a, "dg", "middle", `fill:${col};font-size:17px`) + `<path d="M${x - 12} ${y}h24" stroke="${col}" stroke-width="1.6"/>` + tx(x, y + 17, b, "dg", "middle", `fill:${col};font-size:17px`);
  const arrow = (x1, y1, x2, y2, col, w = 3) => { const d = Math.hypot(x2 - x1, y2 - y1); if (d < 2) return ""; const u = [(x2 - x1) / d, (y2 - y1) / d], h = Math.min(11, d), q = [x2 - u[0] * h, y2 - u[1] * h]; return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" fill="none"/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(q[0] - u[1] * h * 0.55).toFixed(1)} ${(q[1] + u[0] * h * 0.55).toFixed(1)}L${(q[0] + u[1] * h * 0.55).toFixed(1)} ${(q[1] - u[0] * h * 0.55).toFixed(1)}Z" fill="${col}"/>`; };
  const par = (v) => (v < 0 ? `(${dec(v)})` : dec(v)); // số âm trong phép tính thì để trong ngoặc
  const N = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " "); // 1000 → 1 000

  /* ================= LỚP 6 ================= */

  const isP = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const divs = (n) => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
  const SV = { 2: ["#c9d9f7", "#9db3dd"], 3: ["#cdebdc", "#8fc4a8"], 5: ["#fdeec4", "#d9bd6b"], 7: ["#f3d6ef", "#cf9cc7"] };
  addFig({
    id: "sieve", tab: "Sàng số nguyên tố", title: "Sàng số nguyên tố, bội và ước", grade: 6, topic: "Tính chia hết trong tập hợp các số tự nhiên",
    view: PX, bg: "none", state: () => ({ w: "s", cut: [], last: 0, n: 10 }),
    ctrls: [{ type: "seg", id: "w", label: "Phần xem", options: [["s", "Sàng số nguyên tố"], ["b", "Bội và ước"]] }, { type: "act", id: "re", label: "Xoá các vết gạch", when: (s) => s.w === "s" && s.cut.length > 0, run(s) { s.cut = []; s.last = 0; } }],
    tap(s, x, y) { const c = Math.floor((x - 7) / 36), r = Math.floor((-y - 6) / 26); if (c < 0 || c > 9 || r < 0 || r > 9) return false; const n = r * 10 + c + 1; if (s.w === "b") s.n = n; else { s.last = n; if (isP(n) && !s.cut.includes(n)) s.cut = [...s.cut, n]; } return true; },
    tasks: [
      { q: "Bấm lần lượt vào 2, 3, 5, 7 để gạch bỏ các bội của chúng. Những số không bị gạch là số gì?", ok: (s) => s.w === "s" && [2, 3, 5, 7].every((k) => s.cut.includes(k)), win: "Trừ số 1, đó là 25 số nguyên tố nhỏ hơn 100. Không cần gạch bội của 11 vì $11 \\cdot 11 > 100$." },
      { q: "Chọn Bội và ước. Tìm số nhỏ nhất có đúng 6 ước.", ok: (s) => s.w === "b" && s.n === 12, win: "Ư(12) = {1; 2; 3; 4; 6; 12}." },
      { q: "Tìm số lớn hơn 30 trong bảng có đúng 3 ước.", ok: (s) => s.w === "b" && s.n === 49, win: "Ư(49) = {1; 7; 49}. Chỉ bình phương của một số nguyên tố mới có đúng 3 ước." }],
    draw(s) {
      let g = "", left = 0; const all = [2, 3, 5, 7].every((k) => s.cut.includes(k)), D = divs(s.n);
      for (let n = 1; n <= 100; n++) {
        const x = 7 + ((n - 1) % 10) * 36, y = 6 + Math.floor((n - 1) / 10) * 26; let fill = "#fff", st = C.rule, col = C.ink, wt = 400, extra = "";
        if (s.w === "s") {
          const q = s.cut.filter((p) => n % p === 0 && n !== p).sort((a, b) => a - b)[0];
          if (q) { fill = (SV[q] || ["#e7eaf1"])[0]; col = "#8592ab"; extra = `<path d="M${x + 7} ${y + 19}L${x + 27} ${y + 6}" stroke="${(SV[q] || ["", "#a9b3c6"])[1]}" stroke-width="1.8"/>`; } else if (n > 1) { left++; if (s.cut.includes(n) || (all && n > 1)) { fill = C.priL; st = C.pri; wt = 700; } }
        } else { const b = n % s.n === 0, u = s.n % n === 0; if (n === s.n) { fill = C.ink; col = "#fff"; wt = 700; } else if (u) { fill = C.priL; st = C.pri; wt = 700; } else if (b) { fill = C.blueL; st = C.blue; } }
        const num = tx(x + 17, y + 17.5, n, "dg", "middle", `fill:${col};font-weight:${wt}`); g += rc(x, y, 34, 24, `fill:${fill};stroke:${st}`, 4) + (col === "#fff" ? `<g class="onk">${num}</g>` : num) + extra;
      }
      if (s.w === "s") { const l = s.last, f = l > 1 && !isP(l) ? divs(l)[1] : 0; return { svg: g, top: row([all ? "$25$ số nguyên tố nhỏ hơn $100$" : `còn $${left}$ số chưa bị gạch`, "fA"]), note: T(f ? `$${l} = ${f} \\cdot ${l / f}$ nên ${l} là hợp số. Hãy bấm vào một số nguyên tố.` : l === 1 ? "Số 1 chỉ có một ước nên không là số nguyên tố, cũng không là hợp số." : "Bấm vào một số nguyên tố, mọi bội lớn hơn nó sẽ bị gạch vì có thêm ước khác 1 và chính nó. Đây là cách nhà toán học Hy Lạp Eratosthenes tìm số nguyên tố.") }; }
      return { svg: g, top: row([`Ư($${s.n}$) có $${D.length}$ ước`, "fA"], isP(s.n) && ["số nguyên tố$\\,$"]), note: T(`Ư(${s.n}) = {${D.join("; ")}} tô cam. B(${s.n}) = {0; ${[1, 2, 3].map((k) => k * s.n).join("; ")}; …} tô xanh. ${s.n === 1 ? "Số 1 là ước của mọi số." : isP(s.n) ? "Chỉ có hai ước là 1 và chính nó nên đây là số nguyên tố." : "Có nhiều hơn hai ước nên đây là hợp số."}`) };
    },
  });

  addFig({
    id: "intline", tab: "Số nguyên", title: "Cộng, trừ số nguyên trên trục số", grade: 6, topic: "Số nguyên",
    view: { x0: -11, y1: 7.6, u: 17 }, bg: "none", state: () => ({ op: "+", a: 4, b: -7 }),
    ctrls: [{ type: "seg", id: "op", label: "Phép tính", options: [["+", "a + b"], ["-", "a − b"]] }],
    handles: [{ k: "a", label: (s) => `Số a bằng ${s.a}` }, { k: "b", label: (s) => `Số b bằng ${s.b}` }],
    pos: (s, k) => (k === "a" ? [s.a, 5.2] : [s.a + (s.op === "+" ? s.b : -s.b), 1.9]),
    move(s, k, x) { x = clamp(Math.round(x), -10, 10); const g = s.op === "+" ? 1 : -1, r = s.a + g * s.b; if (k === "a") { if (x === s.a || Math.abs(x + g * s.b) > 10) return false; s.a = x; } else { if (x === r) return false; s.b = g * (x - s.a); } if (s.b === 0) s.b = 0; return true; },
    tasks: [
      { q: "Tạo phép cộng hai số nguyên âm có tổng bằng $-8$.", ok: (s) => s.op === "+" && s.a < 0 && s.b < 0 && s.a + s.b === -8, win: "Hai mũi tên cùng hướng về bên trái: cộng hai phần số tự nhiên rồi đặt dấu trừ trước kết quả." },
      { q: "Tạo phép cộng hai số khác 0 có tổng bằng $0$.", ok: (s) => s.op === "+" && s.a !== 0 && s.a + s.b === 0, win: (s) => `$${s.a}$ và $${s.b}$ là hai số đối nhau. Mũi tên thứ hai đưa ta về đúng số 0.` },
      { q: "Chọn $a - b$ rồi kéo cho $b$ âm. Kết quả lớn hơn hay nhỏ hơn $a$?", ok: (s) => s.op === "-" && s.b < 0, win: (s) => `Lớn hơn: $${s.a} - (${s.b}) = ${s.a} + ${-s.b} = ${s.a - s.b}$. Trừ một số là cộng với số đối của nó.` }],
    draw(s, p) {
      const g = s.op === "+" ? 1 : -1; if (Math.abs(s.a + g * s.b) > 10) s.b = g * (Math.sign(s.a + g * s.b) * 10 - s.a);
      const r = s.a + g * s.b, X = p.X, Y = p.Y, y0 = Y(-1.4); let v = ln(4, y0, 368, y0, "ln") + `<path d="M362 ${y0 - 5}L370 ${y0}L362 ${y0 + 5}" fill="none" class="ln"/>`;
      for (let i = -10; i <= 10; i++) v += ln(X(i), y0 - (i % 5 ? 4 : 6), X(i), y0 + (i % 5 ? 4 : 6)) + (i % 2 === 0 ? tx(X(i), y0 + 21, plain(i), "dg", "middle", `font-weight:${i ? 400 : 700}`) : "");
      const st = Math.sign(r - s.a); for (let i = s.a; i !== r; i += st) v += `<path d="M${X(i)} ${y0}Q${X(i + st / 2)} ${y0 - 21} ${X(i + st)} ${y0}" fill="none" stroke="${C.pri}" stroke-width="1.6"/>`;
      v += ln(X(0), Y(6.4), X(0), y0, "ds") + ln(X(s.a), Y(5.2), X(s.a), y0, "ds") + ln(X(r), Y(1.9), X(r), y0, "pj");
      v += arrow(X(0), Y(5.2), X(s.a), Y(5.2), C.blue) + arrow(X(s.a), Y(1.9), X(r), Y(1.9), C.pri);
      v += tx(clamp(X(s.a / 2), 30, 344), Y(5.2) - 14, `a = ${plain(s.a)}`, "dg", "middle", `fill:${C.blue};font-weight:700;font-size:16px`) + tx(clamp(X((s.a + r) / 2), 40, 334), Y(1.9) - 14, `${s.op === "+" ? "cộng" : "trừ"} ${s.b < 0 ? `(${plain(s.b)})` : s.b}`, "hl", "middle", "fill:var(--pri-ink);font-weight:600;font-size:15px");
      v += `<circle cx="${X(r)}" cy="${y0}" r="6" fill="${C.pri}" stroke="#fff" stroke-width="2"/>` + tx(clamp(X(r), 40, 334), y0 + 44, `kết quả ${plain(r)}`, "hl", "middle", "font-weight:600;font-size:15px");
      const A = Math.abs(s.a), B = Math.abs(s.b), b = g * s.b;
      const rule = s.a === 0 || s.b === 0 ? "Cộng hay trừ với số 0 thì số kia giữ nguyên hoặc đổi dấu." : s.a > 0 === b > 0 ? `${s.op === "-" ? `Trừ $${par(s.b)}$ là cộng với số đối $${par(-s.b)}$. ` : ""}Hai số cùng dấu: cộng hai phần số tự nhiên $${A} + ${B} = ${A + B}$, giữ nguyên dấu.` : `${s.op === "-" ? `Trừ $${par(s.b)}$ là cộng với số đối $${par(-s.b)}$. ` : ""}Hai số khác dấu: lấy phần số tự nhiên lớn trừ phần nhỏ $${Math.max(A, B)} - ${Math.min(A, B)} = ${Math.abs(A - B)}$, ${A === B ? "được 0" : "lấy dấu của số có phần số tự nhiên lớn hơn"}.`;
      return { svg: v, top: row([`${dec(s.a)} ${s.op} ${par(s.b)} = ${dec(r)}`, "fA"]), note: T(`Sang phải là cộng thêm số dương, sang trái là cộng thêm số âm. ${rule}`) };
    },
  });

  const red = (a, b) => { const g = gcd(a, b) || 1; return [a / g, b / g]; }, fr = (a, b) => (b === 1 ? `${a}` : R`\dfrac{${a}}{${b}}`), rfr = (a, b) => fr(...red(a, b));
  addFig({
    id: "frac", tab: "Phân số", title: "So sánh, quy đồng và cộng phân số", grade: 6, topic: "Phân số",
    view: PX, bg: "none", state: () => ({ w: "s", a: 2, b: 3, c: 1, d: 4 }),
    ctrls: [{ type: "seg", id: "w", label: "Phần xem", options: [["s", "So sánh"], ["q", "Quy đồng"], ["c", "Cộng"]] }, { type: "range", id: "b", label: "Mẫu thứ nhất", words: true, min: 1, max: 12, step: 1 }, { type: "range", id: "d", label: "Mẫu thứ hai", words: true, min: 1, max: 12, step: 1 }],
    tap(s, x, y) { const r = -y >= 10 && -y <= 66 ? "a" : -y >= 76 && -y <= 132 ? "c" : ""; if (!r || x < 40) return false; const m = r === "a" ? s.b : s.d, v = x < 62 ? 0 : clamp(Math.floor(((x - 62) / 300) * m) + 1, 0, m); s[r] = s[r] === v ? v - 1 : v; return true; },
    tasks: [
      { q: "Bấm vào các phần để tô hai phân số **bằng nhau** có mẫu khác nhau.", ok: (s) => s.a > 0 && s.b !== s.d && s.a * s.d === s.b * s.c, win: (s) => `$${fr(s.a, s.b)} = ${fr(s.c, s.d)}$. Nhân hay chia cả tử và mẫu với cùng một số khác 0 thì được phân số bằng nó.` },
      { q: "Tô hai phân số cùng tử, khác mẫu. Phân số nào lớn hơn?", ok: (s) => s.a > 0 && s.a === s.c && s.b !== s.d, win: "Cùng tử dương thì mẫu **nhỏ hơn** cho phân số lớn hơn, vì cái bánh chia ít phần hơn thì mỗi phần to hơn." },
      { q: "Chọn Cộng. Tạo hai phân số khác mẫu có tổng đúng bằng 1.", ok: (s) => s.w === "c" && s.a > 0 && s.c > 0 && s.b !== s.d && s.a * s.d + s.b * s.c === s.b * s.d, win: (s) => { const m = lcm(s.b, s.d); return `$${fr(s.a, s.b)} + ${fr(s.c, s.d)} = ${fr((s.a * m) / s.b, m)} + ${fr((s.c * m) / s.d, m)} = 1$.`; } }],
    draw(s) {
      s.a = Math.min(s.a, s.b); s.c = Math.min(s.c, s.d);
      const m = lcm(s.b, s.d), A = (s.a * m) / s.b, Cc = (s.c * m) / s.d, q = s.w !== "s", x0 = 62, w = 300;
      const bar = (y, n, k, f1, f2, col) => { let o = ""; for (let i = 0; i < n; i++) o += rc(x0 + (i * w) / n, y, w / n, 44, `fill:${i < k ? f2 : "#fff"};stroke:${col};stroke-width:1.8`); if (q && m !== n && m <= 60) for (let i = 1; i < m; i++) if (i % (m / n)) o += `<path d="M${x0 + (i * w) / m} ${y + 4}v36" stroke="${col}" stroke-width="1" stroke-dasharray="3 3" opacity="0.75"/>`; return o; };
      let g = bar(16, s.b, s.a, "", "#9dbbf3", C.blue) + bar(82, s.d, s.c, "", "#ffb48f", "#d9531f") + frac(30, 38, s.a, s.b, C.blue) + frac(30, 104, s.c, s.d, "#c4481c");
      if (s.w === "c") {
        const u = 150, y = 164, k = m <= 36; g += rc(x0, y, u * 2, 44, "fill:#fff;stroke:none") + rc(x0, y, (u * s.a) / s.b, 44, "fill:#9dbbf3") + rc(x0 + (u * s.a) / s.b, y, (u * s.c) / s.d, 44, "fill:#ffb48f");
        if (k) for (let i = 1; i < 2 * m; i++) if (i !== m) g += `<path d="M${x0 + (i * u) / m} ${y}v44" stroke="${C.ink2}" stroke-width="0.8" opacity="0.55"/>`;
        g += rc(x0, y, u, 44, `fill:none;stroke:${C.ink};stroke-width:2`) + rc(x0 + u, y, u, 44, `fill:none;stroke:${C.ink};stroke-width:2`) + frac(30, 186, A + Cc, m); [0, 1, 2].forEach((i) => (g += tx(x0 + i * u, y + 63, i, "dg"))); g += tx(x0 + u, y - 9, "ghép hai phần tô lại, mỗi khung là 1 đơn vị", "sm");
      } else {
        const y = 196; g += ln(x0, y, x0 + w, y, "ln"); for (let i = 0; i <= m && m <= 60; i++) if (q || i === 0 || i === m) g += ln(x0 + (i * w) / m, y - 4, x0 + (i * w) / m, y + 4); g += tx(x0, y + 21, 0, "dg") + tx(x0 + w, y + 21, 1, "dg") + tx(30, y + 5, "trục số", "sm");
        const xa = x0 + (w * s.a) / s.b, xc = x0 + (w * s.c) / s.d; g += `<path d="M${xa} 60V${y}" stroke="${C.blue}" stroke-width="1.2" stroke-dasharray="4 4"/><path d="M${xc} 126V${y}" stroke="${C.pri}" stroke-width="1.2" stroke-dasharray="4 4"/><circle cx="${xa}" cy="${y}" r="6.5" fill="${C.blue}" stroke="#fff" stroke-width="2"/><circle cx="${xc}" cy="${y}" r="${near(xa, xc) ? 3.5 : 6.5}" fill="${C.pri}" stroke="#fff" stroke-width="${near(xa, xc) ? 0 : 2}"/>`;
        if (q) g += frac(clamp(xa, 76, 348) + (near(xa, xc) ? 0 : 0), y + 34, A, m, C.blue) + (near(xa, xc) ? "" : Math.abs(xa - xc) < 26 ? "" : frac(clamp(xc, 76, 348), y + 34, Cc, m, "#c4481c"));
      }
      const d = A - Cc, sg = d === 0 ? "=" : d > 0 ? ">" : "<";
      return { svg: g, top: row(s.w === "c" ? [`${fr(s.a, s.b)} + ${fr(s.c, s.d)} = ${fr(A + Cc, m)}${gcd(A + Cc, m) > 1 && A + Cc ? ` = ${rfr(A + Cc, m)}` : ""}`, "fA"] : s.w === "q" ? [`${fr(s.a, s.b)} = ${fr(A, m)},\\quad ${fr(s.c, s.d)} = ${fr(Cc, m)}`, "fA"] : [`${fr(s.a, s.b)} ${sg} ${fr(s.c, s.d)}`, "fA"]),
        note: T(s.w === "c" ? "Muốn cộng hai phân số khác mẫu, chia lại cả hai thành các phần nhỏ **bằng nhau** (quy đồng mẫu) rồi cộng tử, giữ nguyên mẫu." : s.w === "q" ? `Mẫu chung là BCNN(${s.b}, ${s.d}) = ${m}: cả hai thanh được chia thành ${m} phần bằng nhau (nét đứt), nên so sánh hay cộng chỉ cần đếm số phần.` : `Bấm vào từng phần để tô. Phân số lớn hơn thì phần tô dài hơn và nằm bên phải trên trục số.`) };
    },
  });

  const FL = { b: ["Hình bình hành", "Cắt ghép"], t: ["Hình thang", "Ghép thêm một hình"], o: ["Hình thoi", "Cắt ghép"] };
  addFig({
    id: "area6", tab: "Diện tích", title: "Cắt ghép để tính diện tích hình phẳng", grade: 6, topic: "Một số hình phẳng trong thực tiễn",
    view: { x0: -0.7, y1: 9.4, u: 26 }, bg: "grid", state: () => ({ k: "b", t: 0, a: 7, x: 2, h: 5, A: 7, B: 4, X: 1, H: 5, p: 5, q: 3 }),
    ctrls: [{ type: "seg", id: "k", label: "Hình", options: Object.entries(FL).map(([k, v]) => [k, v[0]]) }, { type: "play", id: "t", label: "Cắt ghép", back: "Trả lại", aria: "Cắt ghép hình", ms: 1800 }],
    handles: [{ k: "1", label: () => "Đỉnh để đổi độ dài cạnh" }, { k: "2", label: () => "Đỉnh để đổi chiều cao" }],
    pos: (s, k) => (s.t > 0.02 ? null : s.k === "b" ? (k === "1" ? [s.a, 0] : [s.x, s.h]) : s.k === "t" ? (k === "1" ? [s.A, 0] : [s.X + s.B, s.H]) : k === "1" ? [6.5 + s.p, 4] : [6.5, 4 + s.q]),
    move(s, k, x, y) {
      x = Math.round(x); y = Math.round(y); const o = JSON.stringify(s);
      if (s.k === "b") { if (k === "1") s.a = clamp(x, Math.max(2, s.x), 12 - s.x); else { s.x = clamp(x, 0, Math.min(s.a, 12 - s.a)); s.h = clamp(y, 1, 8); } } else if (s.k === "t") { if (k === "1") s.A = clamp(x, s.B, 8); else { s.B = clamp(x - s.X, 1, Math.min(5, s.A)); s.H = clamp(y, 1, 8); } } else if (k === "1") s.p = clamp(x - 6.5 > 0 ? Math.round(x - 6.5) : 1, 1, 6); else s.q = clamp(y - 4, 1, 4);
      return JSON.stringify(s) !== o;
    },
    tasks: [
      { q: "Bấm Cắt ghép. Hình bình hành biến thành hình gì?", ok: (s) => s.k === "b" && s.t === 1, win: "Hình chữ nhật có cùng cạnh đáy $a$ và chiều cao $h$, nên diện tích hình bình hành là $S = a \\cdot h$." },
      { q: "Trả lại rồi kéo để hình bình hành có diện tích $24\\ \\mathrm{cm}^2$.", ok: (s) => s.k === "b" && s.a * s.h === 24, win: "Đẩy đỉnh trên sang trái, sang phải thì diện tích không đổi, chỉ chu vi thay đổi. Kéo thử xem." },
      { q: "Chọn hình thang, kéo để diện tích bằng $20\\ \\mathrm{cm}^2$.", ok: (s) => s.k === "t" && (s.A + s.B) * s.H === 40, win: (s) => `$S = \\dfrac{(${s.A} + ${s.B}) \\cdot ${s.H}}{2} = 20\\ \\mathrm{cm}^2$.` },
      { q: "Chọn hình thoi, kéo để hai đường chéo bằng nhau. Đó là hình gì?", ok: (s) => s.k === "o" && s.p === s.q, win: "Hình vuông. Diện tích vẫn bằng nửa tích hai đường chéo." }],
    draw(s, p) {
      const e = s.t * s.t * (3 - 2 * s.t); let g = "", top, note;
      if (s.k === "b") {
        const { a, x, h } = s, m = a * e, c = Math.hypot(x, h); g += p.poly([[x, 0], [a, 0], [a + x, h], [x, h]], "tri") + p.poly([[m, 0], [x + m, 0], [x + m, h]], "em") + p.seg([x, 0], [x, h], "pj") + (x ? p.right([x + 1, 0], [x, 0], [x, 1]) : "") + (e > 0.02 ? p.poly([[0, 0], [a, 0], [a + x, h], [x, h]], "ds nf") : "") + p.text([(a + (e > 0.5 ? 2 * x : 0)) / 2, 0], `a = ${a}`, 0, 18, "it") + p.text([x, h / 2], `h = ${h}`, 24, 5, "it");
        top = [`S = ${a} \\cdot ${h} = ${a * h}\\ \\mathrm{cm}^2`, "fA"]; note = `Cắt tam giác vuông bên trái, đẩy sang phải thì được hình chữ nhật ${a} × ${h}. Chu vi hình bình hành là $2(${a} + ${dec(c, 1)}) ${eqv(2 * (a + c), 1)}$ cm.`; top = row(top, [`chu vi $${eqv(2 * (a + c), 1)}$ cm`, "fP"]);
      } else if (s.k === "t") {
        const { A, B, X, H } = s, P = [[0, 0], [A, 0], [X + B, H], [X, H]], M = G.mid(P[1], P[2]), th = -PI * e, Q = P.map(([x, y]) => [M[0] + (x - M[0]) * Math.cos(th) - (y - M[1]) * Math.sin(th), M[1] + (x - M[0]) * Math.sin(th) + (y - M[1]) * Math.cos(th)]), c = Math.hypot(X, H) + Math.hypot(A - X - B, H);
        g += (e > 0.02 ? p.poly(Q, "em") : "") + p.poly(P, "tri") + p.seg([X, 0], [X, H], "pj") + p.right([X + 1, 0], [X, 0], [X, 1]) + p.text([A / 2, 0], `a = ${A}`, 0, 18, "it") + p.text([X + B / 2, H], `b = ${B}`, 0, -7, "it") + p.text([X, H / 2], `h = ${H}`, 24, 5, "it");
        top = row([R`S = \dfrac{(${A} + ${B}) \cdot ${H}}{2} = ${dec(((A + B) * H) / 2)}\ \mathrm{cm}^2`, "fA"], [`chu vi $${eqv(A + B + c, 1)}$ cm`, "fP"]); note = `Ghép thêm một hình thang giống hệt nhưng quay ngược lại thì được hình bình hành có đáy $a + b = ${A + B}$, cao $${H}$. Diện tích hình thang bằng một nửa hình đó.`;
      } else {
        const { p: P, q } = s, O = [6.5, 4], at = (x, y, d = [0, 0]) => [O[0] + x + d[0] * e, O[1] + y + d[1] * e], c = Math.hypot(P, q); g += p.poly([at(-P, 0), at(P, 0), at(0, q)], "tri") + p.poly([at(0, 0, [P, q]), at(-P, 0, [P, q]), at(0, -q, [P, q])], "em") + p.poly([at(0, 0, [-P, q]), at(P, 0, [-P, q]), at(0, -q, [-P, q])], "em") + (e > 0.02 ? p.poly([at(-P, 0), at(0, q), at(P, 0), at(0, -q)].map((v, i) => (e ? [O[0] + [-P, 0, P, 0][i], O[1] + [0, q, 0, -q][i]] : v)), "ds nf") : "") + p.seg(at(-P, 0), at(P, 0), "ln2") + p.seg([O[0], O[1] - (e > 0.5 ? 0 : q)], [O[0], O[1] + q], "ln2") + p.right(at(1, 0), O, at(0, 1)) + p.text(O, `m = ${2 * P}`, P * 13, e > 0.5 ? 18 : -6, "it") + p.text([O[0], O[1] + q], `n = ${2 * q}`, 0, -14, "it");
        top = row([R`S = \dfrac{${2 * P} \cdot ${2 * q}}{2} = ${2 * P * q}\ \mathrm{cm}^2`, "fA"], [`chu vi $${eqv(4 * c, 1)}$ cm`, "fP"]); note = `Hai đường chéo cắt hình thoi thành bốn tam giác vuông. Đưa hai tam giác dưới lên trên thì được hình chữ nhật có hai cạnh là $m$ và $\\dfrac{n}{2}$, nên $S = \\dfrac{m \\cdot n}{2}$.`;
      }
      return { svg: g, top, note: T(note) };
    },
  });

  const HALF = {
    d: ["", "2 3 4", "1 5", "1 6", "1", "2", "3", "4", "5", "6"], // nửa trái tim
    t: ["", "4 5 6", "3", "3", "4 5 6", "", "", "3", "4 5 6", ""], // nửa chữ S
  };
  const given = (k) => HALF[k].flatMap((r, y) => (r ? r.split(" ").map((x) => `${x},${y}`) : [])), img = (k, c) => { const [x, y] = c.split(",").map(Number); return k === "d" ? `${13 - x},${y}` : `${13 - x},${9 - y}`; };
  const need = { d: given("d").map((c) => img("d", c)), t: given("t").map((c) => img("t", c)) };
  addFig({
    id: "mirror", tab: "Đối xứng", title: "Vẽ nốt hình có trục đối xứng, tâm đối xứng", grade: 6, topic: "Tính đối xứng của hình phẳng trong tự nhiên",
    view: PX, bg: "none", brush: true, state: () => ({ k: "d", d: {}, t: {}, v: {}, pen: 1 }),
    ctrls: [{ type: "seg", id: "k", label: "Kiểu đối xứng", options: [["d", "Có trục đối xứng"], ["t", "Có tâm đối xứng"], ["v", "Vẽ tự do"]] }, { type: "act", id: "x", label: "Xoá hình đang vẽ", when: (s) => Object.keys(s[s.k]).length > 0, run(s) { s[s.k] = {}; } }],
    tap(s, x, y, first) { const c = Math.floor((x - 5) / 26), r = Math.floor((-y - 6) / 26), m = s[s.k], k = `${c},${r}`; if (c < 0 || c > 13 || r < 0 || r > 9 || (s.k !== "v" && c < 7)) return false; if (first) s.pen = m[k] ? 0 : 1; if (!!m[k] === !!s.pen) return false; const L = s.k === "v" ? [k, `${13 - c},${r}`, `${c},${9 - r}`, `${13 - c},${9 - r}`] : [k]; L.forEach((q) => { if (s.pen) m[q] = 1; else delete m[q]; }); return true; },
    tasks: [
      { q: "Tô nốt nửa bên phải để hình nhận đường nét đứt làm **trục đối xứng**.", ok: (s, o) => s.k === "d" && o.full, win: "Gấp hình theo trục thì hai nửa chồng khít: mỗi ô và ô đối xứng cách đều trục." },
      { q: "Chọn Có tâm đối xứng, tô nốt để điểm $O$ là **tâm đối xứng** của hình.", ok: (s, o) => s.k === "t" && o.full, win: "Quay hình nửa vòng quanh $O$ thì hình trùng với chính nó. Mỗi ô và ô đối xứng nằm hai phía, cách đều $O$." },
      { q: "Chọn Vẽ tự do, tô vài ô để tạo một hình có hai trục đối xứng. Hình đó có tâm đối xứng không?", ok: (s) => s.k === "v" && Object.keys(s.v).length >= 16, win: "Có. Lật qua trục dọc rồi lật qua trục ngang cũng giống như quay nửa vòng, nên giao điểm hai trục là tâm đối xứng." }],
    draw(s) {
      const m = s[s.k], v = s.k === "v", G0 = v ? [] : given(s.k), E1 = v ? [] : need[s.k]; let g = "", bad = 0, good = 0;
      for (let r = 0; r < 10; r++) for (let c = 0; c < 14; c++) { const k = `${c},${r}`, on = m[k], gi = G0.includes(k), ok = E1.includes(k); if (on && !v) ok ? good++ : bad++; g += rc(5 + c * 26, 6 + r * 26, 26, 26, `fill:${gi ? "#8fb0ee" : on ? (v || ok ? "#ffb48f" : "#f7a3aa") : !v && c < 7 ? "#f4f6fb" : "#fff"};stroke:${C.rule}`); if (on && !v && !ok) g += `<path d="M${11 + c * 26} ${12 + r * 26}l14 14m0 -14l-14 14" stroke="${C.red}" stroke-width="2"/>`; }
      if (s.k !== "t") g += `<path d="M187 2V270" stroke="${C.ink}" stroke-width="2" stroke-dasharray="7 5"/>`; if (v) g += `<path d="M3 136H371" stroke="${C.ink}" stroke-width="2" stroke-dasharray="7 5"/>`; if (s.k !== "d") g += `<circle cx="187" cy="136" r="5" fill="${C.ink}" stroke="#fff" stroke-width="1.5"/>` + tx(199, 131, "O", "it");
      const full = !v && good === E1.length && !bad;
      return { svg: g, full, top: row(v ? ["tô một ô, ba ô đối xứng tự hiện$\\,$", "fA"] : [`đã tô đúng $${good}/${E1.length}$ ô`, "fA"], bad > 0 && [`sai $${bad}$ ô`]), note: T(v ? "Bấm hoặc quét ngón tay để tô, bấm lại để xoá. Nhiều hoa văn gạch hoa, bông tuyết được tạo ra theo cách này." : s.k === "d" ? "Bấm hoặc quét ngón tay để tô. Ô đối xứng nằm cùng hàng, ở phía bên kia và cách trục đúng bằng ô đã cho." : "Ô đối xứng qua $O$ nằm trên đường thẳng nối ô đã cho với $O$ kéo dài thêm một đoạn bằng thế: sang phải bao nhiêu thì xuống dưới (hoặc lên trên) bấy nhiêu.") };
    },
  });

  addFig({
    id: "angle6", tab: "Góc", title: "Đo góc bằng thước đo góc", grade: 6, topic: "Những hình hình học cơ bản",
    view: { x0: -5.5, y1: 5.5, u: 34 }, bg: "none", step: 0.25, state: () => ({ x: 0, y: 55, lx: 4.2, ly: 4.2, p: "1" }),
    ctrls: [{ type: "seg", id: "p", label: "Thước đo góc", options: [["1", "Đặt thước"], ["0", "Cất thước"]] }],
    handles: [{ k: "x", label: () => "Cạnh Ox" }, { k: "y", label: () => "Cạnh Oy" }],
    pos: (s, k) => pol(s["l" + k], s[k]),
    move(s, k, x, y) { const l = clamp(Math.hypot(x, y), 1.4, 5.2); let a = Math.round(deg(Math.atan2(y, x))); const o = s[k === "x" ? "y" : "x"]; for (const d of [0, 45, 90, 135, 180, -45, -90, -135]) if (Math.abs(((a - o - d + 540) % 360) - 180) < 2) a = o + d; if (Math.sin(rad(a)) * l < -2.4) return false; s[k] = ((a % 360) + 360) % 360; s["l" + k] = l; return true; },
    tasks: [
      { q: "Kéo để góc $xOy$ bằng $120^\\circ$. Đó là góc nhọn hay góc tù?", ok: (s, o) => o.m === 120, win: "Góc tù, vì số đo lớn hơn $90^\\circ$ và nhỏ hơn $180^\\circ$." },
      { q: "Quay cả tia $Ox$ sang hướng khác mà góc $xOy$ vẫn là góc vuông.", ok: (s, o) => o.m === 90 && s.x !== 0, win: "Góc vuông có thể nằm nghiêng. Số đo chỉ phụ thuộc hai cạnh mở rộng bao nhiêu, không phụ thuộc hướng." },
      { q: "Làm cho góc $xOy$ là góc bẹt.", ok: (s, o) => o.m === 180, win: "Góc bẹt bằng $180^\\circ$: hai cạnh là hai tia đối nhau." },
      { q: "Kéo dài cả hai cạnh hết cỡ, giữ góc bằng $60^\\circ$. Số đo góc có đổi không?", ok: (s, o) => o.m === 60 && s.lx > 4.8 && s.ly > 4.8, win: "Không đổi. Vẽ cạnh dài hay ngắn thì góc vẫn thế." }],
    draw(s, p) {
      const w = ((s.y - s.x + 540) % 360) - 180, m = w === -180 ? 180 : Math.abs(w), sg = w < 0 && w !== -180 ? -1 : 1, O = [0, 0], X = pol(s.lx, s.x), Y = pol(s.ly, s.y), r = 3.1; let g = "";
      if (s.p === "1") {
        const at = (k, d) => pol(k, s.x + sg * d), A = Array.from({ length: 37 }, (_, i) => at(r, i * 5)); g += p.poly(A, "fb1") + `<path class="tg1 nf" d="M${A.map((P) => `${p.X(P[0])} ${p.Y(P[1])}`).join("L")}Z"/>`;
        for (let d = 0; d <= 180; d += 5) g += p.seg(at(r, d), at(r - (d % 30 === 0 ? 0.26 : d % 10 === 0 ? 0.18 : 0.1), d), "ci"); for (let d = 0; d <= 180; d += 30) g += p.text(at(r - 0.52, d), d, 0, 5, "dg");
      }
      g += m === 180 ? `<path class="wa" d="M${p.X(pol(0.8, s.x)[0])} ${p.Y(pol(0.8, s.x)[1])}A${0.8 * 34} ${0.8 * 34} 0 0 ${sg > 0 ? 0 : 1} ${p.X(pol(0.8, s.x + 180)[0])} ${p.Y(pol(0.8, s.x + 180)[1])}Z"/>` : m === 90 ? p.right(X, O, Y, 17, "tg nf") : m ? p.wedge(X, O, Y, 0.8, "wa") : "";
      g += p.seg(O, X) + p.seg(O, Y, "tg") + p.dot(O, "pt0", 4) + p.name(X, "x", O, 17, "it") + p.name(Y, "y", O, 17, "it") + p.text(O, "O", -Math.cos(rad(s.x + (sg * m) / 2)) * 15, Math.sin(rad(s.x + (sg * m) / 2)) * 15 + 5, "it");
      const ten = m === 0 ? "góc không" : m < 90 ? "góc nhọn" : m === 90 ? "góc vuông" : m < 180 ? "góc tù" : "góc bẹt";
      return { svg: g, m, top: row([`${hat("xOy")} = ${m}^\\circ`, "fA"], [`${ten}$\\,$`]), note: T("Cách đo: đặt tâm thước trùng đỉnh $O$, vạch 0 nằm trên cạnh $Ox$, rồi đọc số ở chỗ cạnh $Oy$ đi qua. Góc nhọn dưới $90^\\circ$, góc vuông bằng $90^\\circ$, góc tù từ trên $90^\\circ$ đến dưới $180^\\circ$, góc bẹt bằng $180^\\circ$.") };
    },
  });

  // Gieo nhiều lần, giữ lại tối đa 160 điểm của đường tỉ số
  const toss = (st, n, hit) => { const step = Math.max(1, Math.floor(n / 80)); for (let i = 1; i <= n; i++) { st.n++; if (hit()) st.h++; if (st.n <= 40 || i % step === 0 || i === n) st.path.push([st.n, st.h / st.n]); } if (st.path.length > 160) st.path = st.path.filter((_, i, a) => i % 2 === 0 || i === a.length - 1); };
  // Đường tỉ số theo số lần thử trong khung x..x+w, y..y+h; pr: xác suất
  const trend = (st, x, y, w, h, pr, lab) => { const M = st.n <= 20 ? 20 : [50, 100, 200, 500, 1000, 2000, 5000, 1e4, 2e4, 5e4, 1e5].find((v) => v >= st.n) || st.n, X = (n) => x + (w * n) / M, Y = (v) => y + h - h * v; return ln(x, y + h, x + w, y + h) + ln(x, y, x, y + h) + [0, 0.5, 1].map((v) => tx(x - 6, Y(v) + 4, plain(v), "dg", "end")).join("") + tx(x + w, y + h + 17, `${N(M)} lần`, "sm", "end") + `<path d="M${x} ${Y(pr).toFixed(1)}h${w}" class="ds"/>` + tx(x + w, Y(pr) - 6, lab, "sm", "end") + (st.path.length ? `<path d="${st.path.map(([n, v], i) => `${i ? "L" : "M"}${X(n).toFixed(1)} ${Y(v).toFixed(1)}`).join("")}" class="tg nf"/><circle class="ix" cx="${X(st.n).toFixed(1)}" cy="${Y(st.h / st.n).toFixed(1)}" r="4.5"/>` : ""); };
  const zero = () => ({ n: 0, h: 0, path: [], last: [] });
  const coinTos = (n) => (s) => { const st = s.st[s.k]; toss(st, n, () => { const a = Math.random() < 0.5, b = Math.random() < 0.5; st.last = [...st.last, s.k === "1" ? [a] : [a, b]].slice(s.k === "1" ? -10 : -6); return s.k === "1" ? a : a && b; }); };
  addFig({
    id: "coin", tab: "Tung đồng xu", title: "Tung đồng xu: xác suất thực nghiệm", grade: 6, topic: "Dữ liệu và xác suất thực nghiệm",
    view: PX, bg: "none", state: () => ({ k: "1", st: { 1: zero(), 2: zero() } }),
    ctrls: [{ type: "seg", id: "k", label: "Số đồng xu", options: [["1", "Một đồng xu"], ["2", "Hai đồng xu"]] }, { type: "acts", items: [[1, "Tung 1 lần"], [10, "10 lần"], [100, "100 lần"], [1000, "1 000 lần"]].map(([n, l]) => ({ id: "t" + n, label: l, run: coinTos(n) })) }, { type: "act", id: "re", label: "Làm lại từ đầu", when: (s) => s.st[s.k].n > 0, run(s) { s.st[s.k] = zero(); } }],
    tasks: [
      { q: "Tung một đồng xu 10 lần. Có đúng 5 lần ngửa không?", ok: (s) => s.st[1].n >= 10, win: (s) => `Lần này có ${s.st[1].h} lần ngửa trong ${s.st[1].n} lần. Tung ít thì tỉ số lên xuống thất thường, khó đoán trước.` },
      { q: "Tung tiếp tới ít nhất 1 000 lần rồi nhìn đường gấp khúc màu cam.", ok: (s) => s.st[1].n >= 1000, win: "Tung càng nhiều, tỉ số càng ổn định quanh $0{,}5$, dù từng lần tung vẫn không đoán được." },
      { q: "Chọn Hai đồng xu, tung ít nhất 1 000 lần. Cả hai cùng ngửa chiếm khoảng bao nhiêu phần?", ok: (s) => s.st[2].n >= 1000, win: "Khoảng $\\dfrac{1}{4}$ số lần. Có bốn kết quả như nhau: ngửa ngửa, ngửa sấp, sấp ngửa, sấp sấp." }],
    draw(s) {
      const st = s.st[s.k], one = s.k === "1", face = (x, y, up) => `<circle cx="${x}" cy="${y}" r="15" fill="${up ? "#f9c9a4" : "#cbd6ea"}" stroke="${up ? "#c4481c" : C.ink2}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="11.5" fill="none" stroke="${up ? "#c4481c" : C.ink2}" stroke-width="0.8" opacity="0.6"/>` + tx(x, y + 5, up ? "N" : "S", "dg", "middle", `font-weight:700;fill:${up ? "#a63a12" : C.ink}`);
      let g = st.n ? "" : tx(187, 30, one ? "N là ngửa, S là sấp" : "mỗi lần tung hai đồng xu cùng lúc", "sm"); st.last.forEach((v, i) => { if (one) g += face(24 + i * 36, 26, v[0]); else { const x = 34 + i * 61; g += face(x - 8, 26, v[0]) + face(x + 16, 26, v[1]); } });
      g += trend(st, 40, 66, 322, 166, one ? 0.5 : 0.25, one ? "0,5" : "0,25");
      return { svg: g, top: row([st.n ? R`\dfrac{${st.h}}{${st.n}} ${eqv(st.h / st.n, 3)}` : "$0$ lần tung", "fA"], [one ? "số lần ngửa trên số lần tung$\\,$" : "số lần cả hai ngửa trên số lần tung$\\,$"]), note: T(`Xác suất thực nghiệm của sự kiện ${one ? "mặt ngửa" : "cả hai mặt ngửa"} bằng số lần sự kiện đó xảy ra chia cho tổng số lần tung. Đường cam ghi lại tỉ số này sau mỗi lần tung.`) };
    },
  });

  /* ================= LỚP 7 ================= */

  // Viết a/b (b > 0) thành số thập phân, chu kì để trong ngoặc
  function thapphan(a, b) { const neg = a < 0; a = Math.abs(a); let r = a % b, o = "", seen = {}; const I = Math.floor(a / b); while (r && seen[r] === undefined) { seen[r] = o.length; r *= 10; o += Math.floor(r / b); r %= b; } return { t: `${neg ? "-" : ""}${I}${o ? `{,}${r ? `${o.slice(0, seen[r])}(${o.slice(seen[r])})` : o}` : ""}`, inf: !!r }; }
  const sfr = (a, b) => (a < 0 ? "-" : "") + fr(Math.abs(a), b);
  addFig({
    id: "rational", tab: "Số hữu tỉ", title: "Số hữu tỉ trên trục số và dạng thập phân", grade: 7, topic: "Số hữu tỉ",
    view: { x0: -2.2, y1: 1.75, u: 85 }, bg: "none", step: 1 / 12, state: () => ({ a: 5, b: 4 }),
    ctrls: [{ type: "range", id: "b", label: "Chia mỗi đơn vị thành", words: true, aria: "Mẫu số", min: 1, max: 12, step: 1, show: (v) => `${v} phần` }],
    handles: [{ k: "A", label: (s) => `Điểm A biểu diễn ${s.a} phần ${s.b}` }], pos: (s) => [s.a / s.b, 0.75],
    move(s, k, x) { const c = s.a / s.b; let a = clamp(Math.round(x * s.b), -2 * s.b, 2 * s.b); if (a === s.a && Math.abs(x - c) > 1e-9 && Math.abs(Math.abs(x - c) - 1 / 12) < 1e-9) a = clamp(s.a + Math.sign(x - c), -2 * s.b, 2 * s.b); if (a === s.a) return false; s.a = a; return true; },
    tasks: [
      { q: "Đặt điểm $A$ biểu diễn số $-\\dfrac{3}{4}$.", ok: (s) => near(s.a / s.b, -0.75), win: "Chia mỗi đơn vị thành 4 phần bằng nhau, lấy 3 phần về bên trái số 0." },
      { q: "Tìm một số viết được thành số thập phân **vô hạn tuần hoàn**.", ok: (s, o) => o.inf, win: (s) => `$${sfr(...red(s.a, s.b))} = ${thapphan(s.a, s.b).t}$. Mẫu của phân số tối giản có ước nguyên tố khác 2 và 5.` },
      { q: "Tìm một số hữu tỉ nằm giữa $\\dfrac{1}{2}$ và $\\dfrac{3}{5}$.", ok: (s) => s.a / s.b > 0.5 + 1e-9 && s.a / s.b < 0.6 - 1e-9, win: "Giữa hai số hữu tỉ khác nhau, dù gần đến đâu, lúc nào cũng còn số hữu tỉ khác." }],
    draw(s, p) {
      s.a = clamp(s.a, -2 * s.b, 2 * s.b); const v = s.a / s.b, y = 0.75, y2 = -0.62, X = p.X, Y = p.Y, d = thapphan(s.a, s.b), [ra, rb] = red(s.a, s.b); let g = ln(2, Y(y), 372, Y(y), "ln") + ln(2, Y(y2), 372, Y(y2), "ln2");
      if (v) g += rc(X(Math.min(0, v)), Y(y) - 4, Math.abs(v) * 85, 8, `fill:${C.priL}`);
      for (let i = -2 * s.b; i <= 2 * s.b; i++) { const k = i % s.b === 0; g += ln(X(i / s.b), Y(y) - (k ? 9 : 5), X(i / s.b), Y(y) + (k ? 9 : 5), k ? "ln" : "tg1"); if (k) g += tx(X(i / s.b), Y(y) + 27, plain(i / s.b), "dg"); }
      for (let i = -20; i <= 20; i++) { g += ln(X(i / 10), Y(y2) - (i % 5 ? 4 : 7), X(i / 10), Y(y2) + (i % 5 ? 4 : 7)); if (i % 5 === 0) g += tx(X(i / 10), Y(y2) + 24, plain(i / 10), "dg"); }
      g += ln(X(v), Y(y), X(v), Y(y2), "pj") + `<circle class="ix" cx="${X(v)}" cy="${Y(y2)}" r="4.5"/>`; if (v) g += `<circle cx="${X(-v)}" cy="${Y(y)}" r="5.5" fill="#fff" stroke="${C.pri}" stroke-width="2"/>` + tx(X(-v), Y(y) - 16, "số đối", "sm");
      const px = clamp(X(v), 24, 350); g += tx(px + (v < 0 ? 18 : -18), Y(y) - 34, "A", "nm") + frac(px + (v < 0 ? -6 : 6), Y(y) - 36, plain(s.a), s.b, "#c4481c") + tx(6, Y(y2) + 46, "thước chia tới phần mười", "sm", "start");
      return { svg: g, inf: d.inf, top: row([`${sfr(s.a, s.b)}${rb !== s.b && s.a ? ` = ${sfr(ra, rb)}` : ""} = ${d.t}`, "fA"], [d.inf ? "vô hạn tuần hoàn$\\,$" : "số thập phân hữu hạn$\\,$"]), note: T(d.inf ? `Chia ${Math.abs(s.a)} cho ${s.b}, số dư lặp lại nên các chữ số trong ngoặc lặp mãi. Vì thế điểm $A$ không bao giờ trùng vạch nào của thước thập phân, dù chia nhỏ tới đâu.` : `Phép chia ${Math.abs(s.a)} cho ${s.b} dừng lại nên viết được thành số thập phân hữu hạn. Hai số đối nhau nằm hai phía và cách đều điểm 0.`) };
    },
  });

  addFig({
    id: "parallel", tab: "Song song", title: "Hai đường thẳng song song và các cặp góc", grade: 7, topic: "Góc và đường thẳng song song",
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "none", step: 0.2, state: () => ({ t: 62, d: 11, k: "s" }),
    ctrls: [{ type: "seg", id: "k", label: "Cặp góc", options: [["s", "So le trong"], ["v", "Đồng vị"], ["p", "Trong cùng phía"]] }],
    handles: [{ k: "b", label: (s) => `Đường thẳng b, lệch ${s.d} độ so với a` }, { k: "c", label: (s) => `Đường thẳng c, tạo với a góc ${s.t} độ` }],
    pos: (s, k) => { if (k === "c") return pol(3.55 / Math.sin(rad(s.t)), s.t); const B = [-1.5 / Math.tan(rad(s.t)), -1.5]; return [4.7, B[1] + (4.7 - B[0]) * Math.tan(rad(s.d))]; },
    move(s, k, x, y) { if (k === "c") { const t = clamp(Math.round(deg(Math.atan2(Math.max(y, 0.5), x))), 45, 135), q = Math.abs(t - 90) < 2 ? 90 : t; if (q === s.t) return false; s.t = q; } else { const B = [-1.5 / Math.tan(rad(s.t)), -1.5]; let d = clamp(Math.round(deg(Math.atan2(y - B[1], Math.max(x - B[0], 0.6)))), -16, 20); if (Math.abs(d) < 2) d = 0; if (d === s.d) return false; s.d = d; } return true; },
    tasks: [
      { q: "Kéo đường thẳng $b$ cho song song với $a$. Hai góc so le trong lúc đó thế nào?", ok: (s) => s.d === 0, win: "Hai góc so le trong **bằng nhau**. Ngược lại, thấy hai góc so le trong bằng nhau là kết luận được $a \\parallel b$." },
      { q: "Giữ $a \\parallel b$, chọn cặp góc có tổng bằng $180^\\circ$.", ok: (s) => s.d === 0 && s.k === "p", win: (s) => `Hai góc trong cùng phía bù nhau: $${180 - s.t}^\\circ + ${s.t}^\\circ = 180^\\circ$.` },
      { q: "Giữ $a \\parallel b$, kéo $c$ vuông góc với $a$. Còn với $b$ thì sao?", ok: (s) => s.d === 0 && s.t === 90, win: "$c$ cũng vuông góc với $b$: một đường vuông góc với một trong hai đường thẳng song song thì vuông góc với đường kia." }],
    draw(s, p) {
      const { t, d, k } = s, A = [1.5 / Math.tan(rad(t)), 1.5], B = [-A[0], -1.5], dir = (P, a, l = 3) => pol(l, a, P), aA = k === "p" ? 180 - t : t, aB = t - d, W1 = k === "v" ? [dir(A, 0), dir(A, t)] : k === "s" ? [dir(A, 180), dir(A, t + 180)] : [dir(A, 0), dir(A, t + 180)], W2 = [dir(B, d), dir(B, t)], ok = d === 0;
      const lab = (V, P, a) => p.text(p.inner(V[0], P, V[1], 1.35), `${a}°`, 0, 5, "dg"), sq = (V, P, a, c) => (a === 90 ? p.right(V[0], P, V[1], 15, c === "wa" ? "tg nf" : "tg1 nf") : p.wedge(V[0], P, V[1], 0.78, c));
      const g = p.line(A, dir(A, 0), "ln") + p.line(B, dir(B, d), ok ? "ln" : "tg1") + p.line(A, B, "ln") + sq(W1, A, aA, "wa") + sq(W2, B, aB, "wb") + lab(W1, A, aA) + lab(W2, B, aB) + p.dot(A, "pt0", 4) + p.dot(B, "pt0", 4) + p.text(A, "A", t < 90 ? -14 : 14, -9, "nm") + p.text(B, "B", t < 90 ? 15 : -15, 20, "nm") + p.text([-5.2, 1.5], "a", 0, -8, "it") + p.text([-5.2, B[1] + (-5.2 - B[0]) * Math.tan(rad(d))], "b", 0, -8, "it") + p.text(dir(A, t, 1.5 / Math.sin(rad(t))), "c", 15, 16, "it");
      const name = { s: "so le trong", v: "đồng vị", p: "trong cùng phía" }[k];
      return { svg: g, top: row([`${hat("A")} = ${aA}^\\circ`, "fA"], [`${hat("B")} = ${aB}^\\circ`, "fP"], [k === "p" ? `${hat("A")} + ${hat("B")} = ${aA + aB}^\\circ` : ok ? "bằng nhau$\\,$" : `lệch $${Math.abs(aA - aB)}^\\circ$`]), note: T(ok ? `$a \\parallel b$ nên hai góc ${name} ${k === "p" ? "**bù nhau**" : "**bằng nhau**"}. Kéo $c$ nghiêng thế nào thì điều này vẫn đúng.` : `Hai góc ${name} ${k === "p" ? "chưa có tổng $180^\\circ$" : "chưa bằng nhau"} nên $a$ và $b$ không song song: kéo dài về bên ${d > 0 ? "phải" : "trái"} thì chúng cắt nhau.`) };
    },
  });

  addFig({
    id: "tri7", tab: "Ba cạnh", title: "Ba đoạn thẳng nào ghép được thành tam giác?", grade: 7, topic: "Quan hệ giữa các yếu tố trong một tam giác",
    view: { x0: -4.9, y1: 8.6, u: 26 }, bg: "none", state: () => ({ a: 7, b: 6, c: 4 }),
    ctrls: [["a", "BC"], ["b", "CA"], ["c", "AB"]].map(([id, l]) => ({ type: "range", id, label: l, aria: `Độ dài ${l}`, min: 1, max: 9, step: 1, show: (v) => `${v} cm` })),
    tasks: [
      { q: "Chỉnh ba thanh để chúng **không** ghép được thành tam giác.", ok: (s, o) => !o.tri, win: "Khi tổng hai cạnh ngắn không lớn hơn cạnh dài nhất, hai đầu thanh không với tới nhau được." },
      { q: "Đặt $AB = 3$ cm, $CA = 7$ cm. Cạnh $BC$ là số nguyên dài nhất bao nhiêu?", ok: (s) => s.c === 3 && s.b === 7 && s.a === 9, win: "9 cm, vì $BC < 3 + 7 = 10$. Ngắn nhất là 5 cm vì $BC > 7 - 3 = 4$." },
      { q: "Ghép một tam giác có góc $B$ lớn nhất.", ok: (s, o) => o.tri && s.b > s.a && s.b > s.c, win: "Góc lớn nhất nằm đối diện với cạnh dài nhất. Góc $B$ đối diện với cạnh $CA$." },
      { q: "Ghép một tam giác có một góc vuông.", ok: (s, o) => o.tri && o.A.some((v) => near(v, 90)), win: "Ba cạnh 3 cm, 4 cm, 5 cm. Người xưa dùng dây thắt 12 nút theo bộ số này để dựng góc vuông." }],
    draw(s, p) {
      const { a, b, c } = s, B = [2.3 - a / 2, 0], Cc = [2.3 + a / 2, 0], L = Math.max(a, b, c), tri = a + b + c > 2 * L; let g = p.circle(B, c, "ci") + p.circle(Cc, b, "ci"), A = [], note;
      if (tri) {
        const x = (a * a + c * c - b * b) / (2 * a), P = [B[0] + x, Math.sqrt(c * c - x * x)]; A = [G.ang(B, P, Cc), G.ang(P, B, Cc), G.ang(P, Cc, B)]; const M = G.mid(G.mid(P, B), Cc);
        g += p.poly([P, B, Cc], "fb1") + [[B, P, Cc, "wa"], [P, B, Cc, "wb"], [P, Cc, B, "wc"]].map(([u, v, w, k], i) => (near(A[i], 90) ? p.right(u, v, w, 12) : p.wedge(u, v, w, 0.7, k))).join("") + p.seg(B, Cc) + p.seg(B, P, "tg") + p.seg(Cc, P, "tg1") + p.dot(P) + p.name(P, "A", M) + p.name(B, "B", M) + p.name(Cc, "C", M);
        g += p.text(G.mid(B, P), c, -13, 0, "dg") + p.text(G.mid(Cc, P), b, 13, 0, "dg") + p.text(G.mid(B, Cc), a, 0, 19, "dg"); const o = [["A", a, "BC"], ["B", b, "CA"], ["C", c, "AB"]].sort((u, v) => v[1] - u[1]);
        note = `Vẽ đoạn $BC$, lấy $B$ làm tâm quay cung bán kính ${c}, lấy $C$ làm tâm quay cung bán kính ${b}: hai cung cắt nhau tại $A$. ${o[0][1] === o[2][1] ? "Ba cạnh bằng nhau nên ba góc bằng nhau, đều là $60^\\circ$." : `Cạnh dài hơn thì góc đối diện lớn hơn: góc $${o[0][0]}$${o[0][1] === o[1][1] ? ` và góc $${o[1][0]}$` : ""} lớn nhất.`}`;
      } else {
        const near2 = a === L, P = [B[0] + c, 0.28], Q = near2 ? [Cc[0] - b, 0.28] : [Cc[0] + (b > a + c - 1e-9 ? -b : b), 0.28]; g += p.seg(B, Cc) + p.seg([B[0], 0.28], P, "tg") + p.seg([Cc[0], -0.28], [Q[0], -0.28], "tg1") + p.dot([P[0], 0.28]) + `<circle cx="${p.X(Q[0])}" cy="${p.Y(-0.28)}" r="4.5" fill="${C.blue}" stroke="#fff" stroke-width="2"/>` + p.dot(B, "pt0", 4) + p.dot(Cc, "pt0", 4) + p.text(B, "B", -14, 6) + p.text(Cc, "C", 14, 6);
        const S = [a, b, c].sort((u, v) => u - v); note = `$${S[0]} + ${S[1]} ${S[0] + S[1] === S[2] ? "=" : "<"} ${S[2]}$: hai cung ${S[0] + S[1] === S[2] ? "chỉ chạm nhau ngay trên đường thẳng $BC$, ba thanh nằm bẹp trên một đường" : "không cắt nhau, hai đầu thanh không gặp nhau"}. Muốn có tam giác thì tổng hai cạnh bất kì phải **lớn hơn** cạnh còn lại.`;
      }
      return { svg: g, tri, A, top: tri ? row(...[["A", "fA"], ["B", "fP"], ["C", "fD"]].map(([n, k], i) => [`${hat(n)} ${eqv(A[i], 0)}^\\circ`, k])) : row(["không ghép được tam giác$\\,$", "fA"]), note: T(note) };
    },
  });

  addFig({
    id: "propo", tab: "Tỉ lệ", title: "Tỉ lệ thuận, tỉ lệ nghịch: thay đổi cùng nhau thế nào?", grade: 7, topic: "Tỉ lệ thức và đại lượng tỉ lệ",
    view: PX, bg: "none", step: 25, state: () => ({ k: "t", x: 2 }),
    ctrls: [{ type: "seg", id: "k", label: "Tình huống", options: [["t", "Mua vở"], ["n", "Thợ sơn nhà"]] }],
    handles: [{ k: "M", label: (s) => (s.k === "t" ? `${s.x} quyển vở` : `${s.x} thợ`) }], pos: (s) => [46 + s.x * 25, -(222 - (s.k === "t" ? 8 * s.x * 1.95 : (48 / s.x) * 3.9))],
    move(s, k, x) { const v = clamp(Math.round((x - 46) / 25), 1, 12); if (v === s.x) return false; s.x = v; return true; },
    tasks: [
      { q: "Mua 2 quyển vở hết 16 nghìn đồng. Kéo để số vở **gấp 3 lần**. Số tiền gấp mấy lần?", ok: (s) => s.k === "t" && s.x === 6, win: "Cũng gấp 3 lần. Hai đại lượng tỉ lệ thuận: đại lượng này gấp lên bao nhiêu lần thì đại lượng kia gấp lên bấy nhiêu lần." },
      { q: "Chọn Thợ sơn nhà. 2 thợ làm xong trong 24 ngày. Kéo để số thợ **gấp 4 lần**.", ok: (s) => s.k === "n" && s.x === 8, win: "Chỉ còn 6 ngày, giảm 4 lần. Hai đại lượng tỉ lệ nghịch: cái này gấp lên thì cái kia giảm đi bấy nhiêu lần." },
      { q: "Muốn sơn xong trong đúng 4 ngày thì cần bao nhiêu thợ?", ok: (s) => s.k === "n" && s.x === 12, win: "12 thợ, vì tích số thợ và số ngày luôn bằng $48$." }],
    draw(s) {
      const t = s.k === "t", X = (v) => 46 + v * 25, Y = (v) => 222 - v * (t ? 1.95 : 3.9), f = (x) => (t ? 8 * x : 48 / x), y = f(s.x); let g = "";
      for (const v of t ? [0, 20, 40, 60, 80, 100] : [0, 10, 20, 30, 40, 50]) g += `<path d="M46 ${Y(v)}H356" stroke="${C.rule}"/>` + tx(40, Y(v) + 4, v, "dg", "end");
      for (let i = 1; i <= 12; i++) g += rc(X(i) - 7, Y(f(i)), 14, 222 - Y(f(i)), `fill:${i === s.x ? "#ffb48f" : i === 2 ? "#9dbbf3" : "#e6edfb"}`, 2) + tx(X(i), 239, i, "dg", "middle", i === s.x || i === 2 ? "font-weight:700" : "");
      g += ln(46, 222, 362, 222, "ln") + ln(46, 222, 46, 16, "ln") + `<path class="ci" d="${Array.from({ length: 89 }, (_, i) => { const x = 1 + i / 8; return `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }).join("")}"/>` + tx(358, 258, t ? "số quyển vở x" : "số thợ x", "sm", "end") + tx(52, 18, t ? "số tiền y (nghìn đồng)" : "số ngày y", "sm", "start") + tx(clamp(X(s.x), 60, 330), Math.max(32, Y(y) - 14), plain(y, 1), "dg", "middle", "font-weight:700;fill:#b9441b;font-size:16px");
      const r = s.x / 2; return { svg: g, top: row(t ? [R`\dfrac{y}{x} = \dfrac{${y}}{${s.x}} = 8`, "fA"] : [`x \\cdot y = ${s.x} \\cdot ${dec(y, 2)} ${near(+y.toFixed(2) * s.x, 48) ? "=" : "\\approx"} 48`, "fA"], r !== 1 && [`so với $x = 2$: $x$ ${r > 1 ? `gấp $${dec(r)}$` : "giảm $2$"} lần, $y$ ${t === r > 1 ? "gấp" : "giảm"} $${dec(r > 1 ? r : 2)}$ lần`]), note: T(t ? "Mỗi quyển 8 nghìn đồng nên $y = 8x$. **Tỉ số** $\\dfrac{y}{x}$ không đổi, $y$ tỉ lệ thuận với $x$ theo hệ số tỉ lệ 8." : "Công việc cần 48 ngày công, chia đều cho các thợ: $y = \\dfrac{48}{x}$. **Tích** $x \\cdot y$ không đổi, $y$ tỉ lệ nghịch với $x$ theo hệ số tỉ lệ 48.") };
    },
  });

  // Viết đa thức ax² + bx + c
  const poly = (cs, v = "x") => { let o = ""; cs.forEach((k, i) => { const e = cs.length - 1 - i; if (!k) return; const m = Math.abs(k), t = (m === 1 && e ? "" : dec(m)) + (e ? v + (e > 1 ? `^${e}` : "") : ""); o += o ? (k < 0 ? " - " : " + ") + t : (k < 0 ? "-" : "") + t; }); return o || "0"; };
  addFig({
    id: "poly7", tab: "Nghiệm đa thức", title: "Đa thức một biến: giá trị và nghiệm", grade: 7, topic: "Biểu thức đại số và đa thức một biến",
    view: PX, bg: "none", step: 17, state: () => ({ a: 1, b: -1, c: -6, x: 1, hit: {} }),
    ctrls: [["a", "Hệ số của x²", -2, 2], ["b", "Hệ số của x", -5, 5], ["c", "Hệ số tự do", -8, 8]].map(([id, label, min, max]) => ({ type: "range", id, label, words: true, min, max, step: 1 })),
    handles: [{ k: "x", label: (s) => `x bằng ${plain(s.x)}` }], pos: (s) => [187 + s.x * 34, -136], move(s, k, x) { const v = clamp(snap((x - 187) / 34, 0.5), -5, 5); if (v === s.x) return false; s.x = v; return true; },
    tasks: [
      { q: "Kéo $x$ tới một nghiệm của $P(x) = x^2 - x - 6$.", ok: (s, o) => o.org && o.v === 0, win: (s) => `$P(${dec(s.x)}) = 0$ nên $x = ${dec(s.x)}$ là một nghiệm. Đa thức này còn một nghiệm nữa.` },
      { q: "Tìm cả hai nghiệm của $P(x) = x^2 - x - 6$.", ok: (s) => s.hit[3] && s.hit[-2], win: "Hai nghiệm là $x = 3$ và $x = -2$. Đa thức bậc hai có nhiều nhất hai nghiệm." },
      { q: "Chỉnh hệ số để $P(x)$ có bậc 1.", ok: (s) => s.a === 0 && s.b !== 0, win: "Bậc của đa thức là số mũ cao nhất của $x$ còn có mặt. Khi hệ số của $x^2$ bằng 0 thì chỉ còn $x$ mũ 1." },
      { q: "Chỉnh hệ số của $x$ bằng 0 và làm cho $P(x)$ **không** có nghiệm nào.", ok: (s) => s.b === 0 && s.a * s.c > 0, win: (s) => `$${poly([s.a, 0, s.c])}$ luôn ${s.a > 0 ? "dương" : "âm"} với mọi $x$ vì $x^2 \\ge 0$.` }],
    draw(s) {
      const { a, b, c, x } = s, f = (t) => a * t * t + b * t + c, v = f(x), org = a === 1 && b === -1 && c === -6; if (org && v === 0) s.hit = { ...s.hit, [x]: 1 };
      const X = (t) => 187 + t * 34, Y = (t) => 136 - t * 8.6; let g = "", m = "", pen = 0; for (let i = -5; i <= 5; i++) g += `<path d="M${X(i)} 4V268" stroke="#eaeef6"/>` + (i ? tx(X(i), 152, plain(i), "dg") : ""); for (const t of [-15, -10, -5, 5, 10, 15]) g += `<path d="M6 ${Y(t)}H368" stroke="#eaeef6"/>` + tx(181, Y(t) + 4, plain(t), "dg", "end");
      g += ln(4, 136, 370, 136) + ln(187, 268, 187, 4); for (let t = -5.4; t <= 5.4; t += 0.1) { const y = Y(f(t)); if (y < 0 || y > 272) { pen = 0; continue; } m += `${pen ? "L" : "M"}${X(t).toFixed(1)} ${y.toFixed(1)}`; pen = 1; } g += `<path class="ci" d="${m}"/>`;
      for (let i = -10; i <= 10; i++) { const y = f(i / 2), Q = Y(y); if (Q > 2 && Q < 270) g += y === 0 ? `<circle cx="${X(i / 2)}" cy="136" r="8.5" fill="none" stroke="${C.green}" stroke-width="2.4"/>` : i % 2 === 0 ? `<circle cx="${X(i / 2)}" cy="${Q}" r="2.6" fill="${C.blue}"/>` : ""; }
      const Q = clamp(Y(v), 6, 266); g += `<path d="M${X(x)} 136V${Q}" class="tg"/>` + (Math.abs(Y(v) - Q) < 1 ? `<circle cx="${X(x)}" cy="${Q}" r="5" fill="${C.blue}" stroke="#fff" stroke-width="2"/>` : "") + (v ? tx(clamp(X(x) + (x > 3 ? -10 : 10), 12, 362), clamp(Q + (v > 0 ? 16 : -6), 18, 264), `P = ${plain(v)}`, "dg", x > 3 ? "end" : "start", "font-weight:700") : "");
      const dg = a ? 2 : b ? 1 : c ? 0 : -1, dt = b * b - 4 * a * c, no = a ? dt < 0 : !b && !!c;
      return { svg: g, v, org, top: row([`P(x) = ${poly([a, b, c])}`, "fP"], [`P(${dec(x)}) = ${dec(v)}`, "fA"]), note: T(`${a || b ? `Thay $x = ${dec(x)}$: $${[a && `${dec(a)} \\cdot ${par(x)}^2`, b && `${par(b)} \\cdot ${par(x)}`, c && par(c)].filter(Boolean).join(" + ")} = ${dec(v)}$. ` : ""}${v === 0 && dg > 0 ? `Giá trị bằng 0 nên $x = ${dec(x)}$ là **nghiệm** của $P(x)$. ` : ""}${dg < 0 ? "Đây là đa thức không, không có bậc." : `Đa thức có bậc ${dg}.`}${no ? " Đa thức này không có nghiệm." : ""} Vòng xanh lá đánh dấu các nghiệm nằm đúng vạch.`) };
    },
  });

  const BL = [["r", "Bóng đỏ", "#e0402f"], ["b", "Bóng xanh", C.blue], ["y", "Bóng vàng", "#f0b429"]];
  const rut = (n) => (s) => { const t = s.r + s.b + s.y; if (!t) return false; for (let i = 0; i < n; i++) { const k = Math.random() * t, c = k < s.r ? "r" : k < s.r + s.b ? "b" : "y"; s.st[c]++; s.last = c; } };
  addFig({
    id: "bag", tab: "Rút bóng", title: "Rút bóng trong túi: biến cố và xác suất", grades: [7, 8], grade: 7, topic: "Làm quen với biến cố và xác suất của biến cố", topics: { 7: "Làm quen với biến cố và xác suất của biến cố", 8: "Mở đầu về tính xác suất của biến cố" },
    view: PX, bg: "none", state: () => ({ r: 3, b: 4, y: 1, st: { r: 0, b: 0, y: 0 }, key: "3,4,1", last: "" }),
    ctrls: [...BL.map(([id, label]) => ({ type: "range", id, label, words: true, min: 0, max: 8, step: 1 })), { type: "acts", items: [[1, "Lấy 1 lần"], [100, "100 lần"], [1000, "1 000 lần"]].map(([n, l]) => ({ id: "l" + n, label: l, run: rut(n) })) }],
    tasks: [
      { q: "Gọi $E$ là biến cố lấy được bóng đỏ. Chỉnh túi để $E$ là biến cố **chắc chắn**.", ok: (s) => s.r > 0 && !s.b && !s.y, win: "Trong túi chỉ có bóng đỏ nên lấy lần nào cũng được bóng đỏ. Xác suất bằng 1." },
      { q: "Chỉnh túi để $E$ là biến cố **không thể**.", ok: (s) => !s.r && s.b + s.y > 0, win: "Không có bóng đỏ nào thì không bao giờ lấy được. Xác suất bằng 0." },
      { q: "Bỏ vào túi ít nhất 6 quả sao cho xác suất của $E$ bằng $\\dfrac{1}{3}$.", ok: (s) => s.r + s.b + s.y >= 6 && s.r * 3 === s.r + s.b + s.y, win: (s) => `$\\dfrac{${s.r}}{${s.r + s.b + s.y}} = \\dfrac{1}{3}$. Chỉ cần cứ 3 quả thì có 1 quả đỏ, tổng nhiều hay ít không quan trọng.` },
      { q: "Lấy ít nhất 1 000 lần rồi so sánh hai thanh của mỗi màu.", ok: (s) => s.st.r + s.st.b + s.st.y >= 1000, win: "Lấy nhiều lần thì tỉ lệ thực tế rất gần xác suất tính được." }],
    draw(s) {
      const k = `${s.r},${s.b},${s.y}`; if (k !== s.key) { s.key = k; s.st = { r: 0, b: 0, y: 0 }; s.last = ""; }
      const t = s.r + s.b + s.y, n = s.st.r + s.st.b + s.st.y, B = [...BL.flatMap(([id, , c]) => Array(s[id]).fill(c))]; let g = `<path d="M34 62C8 110 4 250 40 258H130C166 250 162 110 136 62Z" fill="#f3ead9" stroke="#a58a5c" stroke-width="2"/><path d="M34 62C50 72 120 72 136 62C120 50 50 50 34 62Z" fill="#dccba6" stroke="#a58a5c" stroke-width="2"/>`;
      B.forEach((c, i) => { const j = (i * 7) % B.length, r = Math.floor(j / 5); g += `<circle cx="${41 + (j % 5) * 22 + (r % 2 ? 0 : 0)}" cy="${242 - r * 25}" r="10.5" fill="${c}"/><circle cx="${37.5 + (j % 5) * 22}" cy="${238 - r * 25}" r="3" fill="#fff" opacity="0.55"/>`; });
      if (s.last) { const c = BL.find((q) => q[0] === s.last)[2]; g += `<circle cx="85" cy="24" r="14" fill="${c}"/><circle cx="80" cy="19" r="4" fill="#fff" opacity="0.55"/>` + tx(106, 29, "vừa lấy", "sm", "start"); }
      BL.forEach(([id, l, c], i) => { const y = 30 + i * 74, pr = t ? s[id] / t : 0, ex = n ? s.st[id] / n : 0; g += tx(188, y, l, "hl", "start", "font-weight:600;font-size:14px") + rc(188, y + 8, 176, 15, "fill:#eef1f7", 3) + rc(188, y + 8, 176 * pr, 15, `fill:${c}`, 3) + rc(188, y + 27, 176, 9, "fill:#eef1f7", 3) + rc(188, y + 27, 176 * ex, 9, `fill:${C.ink2}`, 3) + tx(364, y, t ? `${s[id]}/${t}` : "", "dg", "end", "font-weight:700"); }); g += tx(188, 246, n ? `thanh đậm nhỏ: tỉ lệ sau ${N(n)} lần lấy` : "thanh màu: xác suất tính được", "sm", "start");
      const E1 = !t ? "" : s.r === t ? "chắc chắn" : !s.r ? "không thể" : "ngẫu nhiên";
      return { svg: g, top: t ? row([R`P(E) = \dfrac{${s.r}}{${t}}${gcd(s.r, t) > 1 || s.r === 0 ? ` = ${rfr(s.r, t)}` : ""}`, "fA"], [`biến cố ${E1}$\\,$`]) : row(["túi đang rỗng$\\,$", "fA"]), note: T(`$E$: lấy được bóng đỏ. ${t ? `Các quả bóng giống nhau trừ màu nên khả năng lấy mỗi quả như nhau: có ${t} kết quả có thể, ${s.r} kết quả thuận lợi.` : "Bỏ thêm bóng vào túi."}${n ? ` Đã lấy ${N(n)} lần, được ${N(s.st.r)} lần bóng đỏ (${plain((100 * s.st.r) / n, 1)}%). Lấy xong đều trả bóng lại túi.` : ""}`) };
    },
  });

  /* ================= LỚP 8 ================= */

  addFig({
    id: "ident", tab: "Hằng đẳng thức", title: "Hằng đẳng thức qua diện tích hình vuông", grade: 8, topic: "Hằng đẳng thức đáng nhớ và ứng dụng",
    view: { x0: -3, y1: 13.9, u: 18 }, bg: "none", state: () => ({ k: "p", a: 7, b: 4, t: 0 }),
    ctrls: [{ type: "seg", id: "k", label: "Hằng đẳng thức", options: [["p", "(a + b)²"], ["m", "(a − b)²"], ["h", "a² − b²"]] }, { type: "play", id: "t", label: "Cắt ghép", back: "Trả lại", aria: "Tách các mảnh", ms: 1700 }],
    handles: [{ k: "a", label: (s) => `a bằng ${s.a}` }, { k: "b", label: (s) => `b bằng ${s.b}` }],
    pos: (s, k) => (s.t > 0.02 ? null : s.k === "p" ? (k === "a" ? [s.a, 0] : [s.a + s.b, s.a + s.b]) : k === "a" ? [s.a, 0] : [s.a, s.a - s.b]),
    move(s, k, x, y) { const o = [s.a, s.b].join(); if (s.k === "p") { if (k === "a") { const q = s.a + s.b; s.a = clamp(Math.round(x), 1, q - 1); s.b = q - s.a; } else { const q = clamp(Math.round((x + y) / 2), s.a + 1, 13); s.b = q - s.a; } } else if (k === "a") s.a = clamp(Math.round(x), s.b + 1, s.k === "h" ? 12 : 10); else s.b = clamp(s.a - Math.round(y), 1, s.a - 1); if (s.k !== "p" && s.a + s.b > 15) s.b = 15 - s.a; return o !== [s.a, s.b].join(); },
    tasks: [
      { q: "Tính nhẩm $13^2$ bằng $(a + b)^2$: kéo cho $a = 10$, $b = 3$.", ok: (s) => s.k === "p" && s.a === 10 && s.b === 3, win: "$13^2 = 100 + 2 \\cdot 30 + 9 = 169$. Quên hai hình chữ nhật $ab$ là lỗi hay gặp nhất." },
      { q: "Chọn $(a - b)^2$ rồi tính nhẩm $9^2$ với $a = 10$, $b = 1$.", ok: (s) => s.k === "m" && s.a === 10 && s.b === 1, win: "$9^2 = 100 - 2 \\cdot 10 + 1 = 81$. Bớt hai dải $ab$ thì ô vuông $b^2$ ở góc bị bớt hai lần, phải cộng lại một lần." },
      { q: "Chọn $a^2 - b^2$ rồi bấm Cắt ghép. Hình mới có hai cạnh bằng bao nhiêu?", ok: (s) => s.k === "h" && s.t === 1, win: (s) => `Hai cạnh là $a - b = ${s.a - s.b}$ và $a + b = ${s.a + s.b}$, nên $a^2 - b^2 = (a - b)(a + b)$.` }],
    draw(s, p) {
      if (s.k !== "p" && s.b >= s.a) s.b = s.a - 1 || 1; if (s.k === "p" && s.a + s.b > 13) s.b = 13 - s.a; if (s.k !== "p") s.a = clamp(s.a, 2, s.k === "h" ? 12 : 10); if (s.k !== "p" && s.a + s.b > 15) s.b = 15 - s.a;
      const { a, b } = s, e = s.t * s.t * (3 - 2 * s.t), bx = (x, y, w, h, c, t, o = "") => p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c) + (t && Math.min(w, h) * 18 > 15 ? p.text([x + w / 2, y + h / 2], t, 0, 6, "it") : "") + o; let g = "", top, note;
      if (s.k === "p") {
        const d = 0.7 * e; g = bx(0, 0, a, a, "tri", "a²") + bx(a + d, 0, b, a, "em", "ab") + bx(0, a + d, a, b, "em", "ab") + bx(a + d, a + d, b, b, "f3b ln2", "b²") + p.text([a / 2, 0], `a = ${a}`, 0, 20, "it") + p.text([a + b / 2 + d, 0], `b = ${b}`, b < 2 ? 10 : 0, b < 2 && a > 2 ? 20 : 20, "it");
        top = row([`(${a} + ${b})^2 = ${a * a} + 2 \\cdot ${a * b} + ${b * b} = ${(a + b) ** 2}`, "fA"]); note = "Hình vuông cạnh $a + b$ gồm một hình vuông $a^2$, một hình vuông $b^2$ và **hai** hình chữ nhật $ab$: $(a + b)^2 = a^2 + 2ab + b^2$.";
      } else if (s.k === "m") {
        const c = a - b, d = 0.8 * e, x = c + (b + 0.8) * e, w = b * 18 > 30; g = bx(0, 0, c, c, "tri", c > 2 ? "(a − b)²" : "") + p.poly([[0, 0], [a, 0], [a, a], [0, a]], "ds nf") + bx(x, 0, b, a, "em", "") + bx(0, c + d, a, b, "em", "") + bx(c, c + d, b, b, "wa", e > 0.5 && w ? "b²" : "") + (e > 0.02 ? bx(x, c, b, b, "wa", e > 0.5 && w ? "b²" : "") : "") + p.text([c / 2, 0], `a − b = ${c}`, 0, 20, "it") + (e < 0.02 ? p.text([a, a / 2], `a = ${a}`, 32, 5, "it") + p.text([c + b / 2, 0], `b = ${b}`, 0, 20, "it") : e > 0.9 ? p.text([x + b / 2, 0], `b = ${b}`, 0, 20, "it") + p.text([x + b, a / 2], `a = ${a}`, 28, 5, "it") : "");
        top = row([`(${a} - ${b})^2 = ${a * a} - 2 \\cdot ${a * b} + ${b * b} = ${c * c}`, "fA"]); note = "Lấy hình vuông $a^2$ bớt đi hai dải $a \\times b$. Ô vuông $b^2$ (đậm) thuộc cả hai dải nên bị bớt hai lần, phải cộng trả lại: $(a - b)^2 = a^2 - 2ab + b^2$.";
      } else {
        const c = a - b, m = [c / 2, c + b / 2], q = [a + b / 2, c / 2], O = G.lerp(m, q, e), th = (-PI / 2) * e, P = [[-c / 2, -b / 2], [c / 2, -b / 2], [c / 2, b / 2], [-c / 2, b / 2]].map(([x, y]) => [O[0] + x * Math.cos(th) - y * Math.sin(th), O[1] + Math.sin(PI * e) * 1.2 + x * Math.sin(th) + y * Math.cos(th)]);
        g = bx(0, 0, a, c, "tri", "") + p.poly(P, "em") + p.poly([[0, 0], [a, 0], [a, a], [0, a]], "ds nf") + (e < 0.5 ? p.text([c + b / 2, c + b / 2], "bỏ b²", 0, 5, "sm") + p.text([a / 2, 0], `a = ${a}`, 0, 20, "it") + p.text([a, c / 2], `a − b = ${c}`, 46, 5, "it") : p.text([(a + b) / 2, 0], `a + b = ${a + b}`, 0, 20, "it") + p.text([0, c / 2], c, -12, 5, "it")) + (e < 0.02 ? p.text([a, c + b / 2], `b = ${b}`, 30, 5, "it") : "");
        top = row([`${a}^2 - ${b}^2 = ${c} \\cdot ${a + b} = ${a * a - b * b}`, "fA"]); note = `Hình vuông $a^2$ bỏ đi góc $b^2$ còn lại hình chữ L. Cắt mảnh cam, xoay rồi ghép sang phải thì được hình chữ nhật cạnh $a - b$ và $a + b$. Tính nhẩm: $${a + b} \\cdot ${c} = ${a}^2 - ${b}^2$.`;
      }
      return { svg: g, top, note: T(note) };
    },
  });

  addFig({
    id: "quad", tab: "Tứ giác", title: "Từ hình bình hành đến hình chữ nhật, hình thoi, hình vuông", grade: 8, topic: "Tứ giác",
    view: { x0: -2.1, y1: 7.5, u: 30 }, bg: "none", step: 0.25, state: () => ({ a: 6, D: [1.6, 3.6] }),
    handles: [{ k: "B", label: (s) => `Đỉnh B, AB dài ${plain(s.a)}` }, { k: "D", label: () => "Đỉnh D" }], pos: (s, k) => (k === "B" ? [s.a, 0] : s.D),
    move(s, k, x, y) {
      if (k === "B") { let a = clamp(x, 2, 7); const l = Math.hypot(...s.D); a = Math.abs(a - l) < 0.18 ? l : snap(a, 0.1); if (a + s.D[0] > 9.6 || near(a, s.a, 1e-9)) return false; s.a = a; return true; }
      x = clamp(x, -1.6, 3.4); y = clamp(y, 1.4, 6.6); if (Math.abs(x) < 0.2) x = 0; const l = Math.hypot(x, y); if (Math.abs(l - s.a) < 0.2) { const y2 = Math.sqrt(Math.max(0, s.a * s.a - x * x)); if (y2 >= 1.4 && y2 <= 6.7) y = y2; } if (s.a + x > 9.6) return false; s.D = [x, y]; return true;
    },
    tasks: [
      { q: "Kéo để hai đường chéo **bằng nhau** nhưng hai cạnh kề không bằng nhau.", ok: (s, o) => o.R && !o.Q, win: "Hình bình hành có hai đường chéo bằng nhau là **hình chữ nhật**." },
      { q: "Kéo để hai đường chéo **vuông góc** nhưng góc $A$ không vuông.", ok: (s, o) => o.Q && !o.R, win: "Hình bình hành có hai đường chéo vuông góc là **hình thoi**. Lúc này $AB = AD$." },
      { q: "Kéo để hai đường chéo vừa bằng nhau, vừa vuông góc.", ok: (s, o) => o.R && o.Q, win: "**Hình vuông**, vừa là hình chữ nhật vừa là hình thoi." }],
    draw(s, p) {
      const A = [0, 0], B = [s.a, 0], D = s.D, Cc = [s.a + D[0], D[1]], O = G.mid(A, Cc), R1 = near(D[0], 0), Q = near(Math.hypot(...D), s.a, 1e-4), ac = G.len(A, Cc), bd = G.len(B, D), w = G.ang(A, O, B); let g = p.poly([A, B, Cc, D], R1 && Q ? "em" : "tri") + p.seg(A, Cc, "tg") + p.seg(B, D, "tg1");
      g += (Q ? p.right(A, O, B, 12, "tg nf") : p.wedge(A, O, B, 0.55, "wb")) + (R1 ? p.right(B, A, D, 13) + p.right(A, B, Cc, 13) + p.right(B, Cc, D, 13) + p.right(Cc, D, A, 13) : p.wedge(B, A, D, 0.7, "wa")) + p.tick(A, B, Q ? 1 : 1) + p.tick(D, Cc, 1) + p.tick(A, D, Q ? 1 : 2) + p.tick(B, Cc, Q ? 1 : 2) + p.dot(O, "pt0", 3.5) + p.dot(A, "pt0", 4) + p.dot(Cc, "pt0", 4) + p.name(A, "A", O) + p.name(B, "B", O) + p.name(Cc, "C", O) + p.name(D, "D", O) + p.text(O, "O", -15, 5, "it");
      const ten = R1 && Q ? "hình vuông" : R1 ? "hình chữ nhật" : Q ? "hình thoi" : "hình bình hành";
      return { svg: g, R: R1, Q, top: row([`**${ten}**$\\,$`, "fA"], [`AC ${eqv(ac, 1)}`, "fA"], [`BD ${eqv(bd, 1)}`, "fP"], [`góc giữa hai đường chéo $${eqv(Math.min(w, 180 - w), 0)}^\\circ$`]), note: T(`Kéo thế nào thì $ABCD$ vẫn là hình bình hành: các cạnh đối song song và bằng nhau, $O$ luôn là trung điểm của cả hai đường chéo. ${R1 && Q ? "Hình vuông có đủ tính chất của hình chữ nhật và hình thoi." : R1 ? "Có một góc vuông nên bốn góc đều vuông, hai đường chéo bằng nhau." : Q ? "Hai cạnh kề bằng nhau nên bốn cạnh bằng nhau, mỗi đường chéo là đường phân giác của hai góc." : "Thêm một góc vuông thì được hình chữ nhật, thêm hai cạnh kề bằng nhau thì được hình thoi."}`) };
    },
  });

  addFig({
    id: "thales", tab: "Thalès", title: "Định lí Thalès và định lí đảo", grade: 8, topic: "Định lí Thalès",
    view: { x0: -5.5, y1: 4.2, u: 34 }, bg: "none", step: 0.2, state: () => ({ k: "s", A: [-1.2, 3.2], m: 0.65, n: 0.4 }),
    ctrls: [{ type: "seg", id: "k", label: "Kiểu", options: [["s", "MN song song BC"], ["t", "M, N kéo tự do"]] }],
    handles: [{ k: "A", label: () => "Đỉnh A" }, { k: "M", label: (s) => `Điểm M, AM bằng ${plain(s.m)} AB` }, { k: "N", label: (s) => `Điểm N, AN bằng ${plain(s.n)} AC` }],
    pos: (s, k) => (k === "A" ? s.A : k === "M" ? G.lerp(s.A, [-4.4, -2.9], s.m) : s.k === "t" ? G.lerp(s.A, [4.4, -2.9], s.n) : null),
    move(s, k, x, y) { if (k === "A") { s.A = [snap(clamp(x, -4, 4), 0.2), snap(clamp(y, 0.6, 3.5), 0.1)]; return true; } const E = k === "M" ? [-4.4, -2.9] : [4.4, -2.9], d = G.sub(E, s.A); let t = clamp(G.dot(G.sub([x, y], s.A), d) / G.dot(d, d), 0.1, 0.95); const o = k === "M" ? s.n : s.m, h = [1 / 3, 2 / 3, 0.25, 0.5, 0.75].find((v) => Math.abs(v - t) < 0.022); t = h || snap(t, 0.05); if (s.k === "t" && Math.abs(t - o) < 0.03) t = o; const q = k === "M" ? "m" : "n"; if (near(s[q], t, 1e-9)) return false; s[q] = t; return true; },
    tasks: [
      { q: "Kéo $M$ để $AN = \\dfrac{1}{3} AC$.", ok: (s) => s.k === "s" && near(s.m, 1 / 3), win: "Chỉ cần $AM = \\dfrac{1}{3} AB$. Đường thẳng song song với $BC$ chia hai cạnh kia thành những đoạn tỉ lệ." },
      { q: "Kéo $M$ tới trung điểm của $AB$. $MN$ bằng bao nhiêu phần $BC$?", ok: (s) => s.k === "s" && s.m === 0.5, win: "$MN = \\dfrac{1}{2} BC$: đó là **đường trung bình** của tam giác." },
      { q: "Chọn M, N kéo tự do. Đặt $M$, $N$ không phải trung điểm mà $MN$ vẫn song song với $BC$.", ok: (s) => s.k === "t" && near(s.m, s.n) && s.m !== 0.5, win: "Khi $\\dfrac{AM}{AB} = \\dfrac{AN}{AC}$ thì $MN \\parallel BC$. Đây là định lí Thalès đảo." }],
    draw(s, p) {
      const { A } = s, B = [-4.4, -2.9], Cc = [4.4, -2.9], n = s.k === "s" ? s.m : s.n, M = G.lerp(A, B, s.m), Nn = G.lerp(A, Cc, n), ok = near(s.m, n), l = (P, Q) => G.len(P, Q), O = [0, -1];
      const g = p.poly([A, B, Cc], "fb0") + p.poly([A, M, Nn], "fa") + p.seg(A, B) + p.seg(A, Cc) + p.seg(B, Cc) + p.seg(A, M, "tg") + p.seg(A, Nn, "tg1") + p.line(M, Nn, ok ? "pj" : "ds") + p.seg(M, Nn, ok ? "tg" : "ln2") + p.dot(B, "pt0", 4) + p.dot(Cc, "pt0", 4) + (s.k === "s" ? p.dot(Nn, "pt0", 4) : "") + p.name(A, "A", O) + p.text(B, "B", -8, 20) + p.text(Cc, "C", 8, 20) + p.text(M, "M", -16, -4) + p.text(Nn, "N", 16, -4) + p.text(G.mid(B, Cc), `BC = ${plain(8.8, 1)}`, 0, 19, "dg") + p.text(G.mid(M, Nn), `MN ${near(l(M, Nn), +l(M, Nn).toFixed(1)) ? "=" : "≈"} ${plain(l(M, Nn), 1)}`, 0, 19, "dg");
      const f = (a, b, v) => R`\dfrac{${a}}{${b}} ${eqv(v)}`;
      return { svg: g, top: row([f("AM", "AB", s.m), "fA"], [f("AN", "AC", n), "fP"], [ok ? f("MN", "BC", s.m) : "MN \\not\\parallel BC"]), note: T(ok ? `$MN \\parallel BC$ nên $\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$, và $\\dfrac{AM}{MB} = \\dfrac{AN}{NC} ${eqv(s.m / (1 - s.m))}$. Kéo $A$ đi đâu thì các tỉ số vẫn thế.` : "Hai tỉ số $\\dfrac{AM}{AB}$ và $\\dfrac{AN}{AC}$ khác nhau nên $MN$ cắt đường thẳng $BC$. Kéo cho hai tỉ số bằng nhau xem điều gì xảy ra.") };
    },
  });

  const duong = (a, b) => (a === 0 ? dec(b) : poly([a, b]));
  addFig({
    id: "linear8", tab: "Đường thẳng", title: "Hàm số bậc nhất y = ax + b", grade: 8, topic: "Phương trình bậc nhất và hàm số bậc nhất",
    view: { x0: -7.2, y1: 5.25, u: 26 }, bg: "axes", step: 0.5, state: () => ({ b: 1, q: 2 }),
    handles: [{ k: "P", label: (s) => `Giao điểm với trục Oy, b bằng ${plain(s.b)}` }, { k: "Q", label: () => "Điểm thứ hai trên đường thẳng" }], pos: (s, k) => (k === "P" ? [0, s.b] : [2, s.q]),
    move(s, k, x, y) { y = clamp(Math.round(y), -4, 4); if (k === "P") { if (y === s.b) return false; const d = s.q - s.b; s.b = y; s.q = clamp(y + d, -4, 4); } else { if (y === s.q) return false; s.q = y; } return true; },
    tasks: [
      { q: "Kéo để vẽ đồ thị hàm số $y = 2x - 1$.", ok: (s) => s.b === -1 && s.q === 3, win: "Đồ thị cắt trục tung tại $-1$. Đi sang phải 1 đơn vị thì lên 2 đơn vị: đó là hệ số góc." },
      { q: "Kéo để đường thẳng **song song** với đường nét đứt $y = -x + 2$.", ok: (s) => (s.q - s.b) / 2 === -1 && s.b !== 2, win: "Cùng hệ số góc $a = a'$ và khác tung độ gốc $b \\ne b'$ thì hai đường thẳng song song." },
      { q: "Kéo để hai đường thẳng cắt nhau ngay trên trục tung.", ok: (s) => s.b === 2 && (s.q - s.b) / 2 !== -1, win: "Cùng $b = 2$ nhưng khác hệ số góc nên cắt nhau tại điểm $(0; 2)$." }],
    draw(s, p) {
      const a = (s.q - s.b) / 2, b = s.b, f = (x) => a * x + b; let g = p.line([0, 2], [1, 1], "ds") + p.text([4.4, -2.4], "y = −x + 2", 40, 0, "sm") + p.line([0, b], [2, s.q], "tg"), xo = a ? -b / a : NaN;
      if (a && Math.abs(xo) < 6.8) { const th = deg(Math.atan(a)), X0 = [xo, 0]; g += p.wedge([xo + 1, 0], X0, pol(1, a > 0 ? th : th + 180, X0), 0.75, "wa") + p.dot(X0, "pt0", 4); } if (a) g += p.seg([0, b], [1, b], "pj") + p.seg([1, b], [1, f(1)], "pj");
      const same = a === -1, X1 = same ? 0 : (2 - b) / (a + 1); if (!same && Math.abs(X1) < 7 && Math.abs(2 - X1) < 5) g += `<circle cx="${p.X(X1)}" cy="${p.Y(2 - X1)}" r="6.5" fill="none" stroke="${C.green}" stroke-width="2.4"/>`;
      const al = a ? (deg(Math.atan(a)) + 180) % 180 : 0;
      return { svg: g, top: row([`y = ${duong(a, b)}`, "fA"], [`a = ${dec(a)},\\ b = ${dec(b)}`]), note: T(`${a ? `Góc tạo bởi đường thẳng và trục $Ox$ là góc ${a > 0 ? "nhọn" : "tù"}, khoảng $${dec(al, 0)}^\\circ$, vì $a ${a > 0 ? ">" : "<"} 0$. Đồ thị cắt $Ox$ tại $x = -\\dfrac{b}{a} ${eqv(xo)}$. ` : "$a = 0$ nên đây không còn là hàm số bậc nhất, đồ thị nằm ngang. "}${same ? (b === 2 ? "Hai đường thẳng trùng nhau." : "Hai đường thẳng song song.") : `So với đường nét đứt: cắt nhau tại $(${eqv(X1).replace(/^(= |\\approx )/, "")}; ${eqv(2 - X1).replace(/^(= |\\approx )/, "")})$.`}`) };
    },
  });

  addFig({
    id: "similar", tab: "Đồng dạng", title: "Tam giác đồng dạng: tỉ số cạnh, chu vi, diện tích", grade: 8, topic: "Tam giác đồng dạng",
    view: { x0: -5.5, y1: 5.6, u: 34 }, bg: "none", step: 0.25, state: () => ({ w: "z", k: 1.5, x: 0.2 }),
    ctrls: [{ type: "seg", id: "w", label: "Phần xem", options: [["z", "Phóng to, thu nhỏ"], ["c", "Đo chiều cao cây"]] }],
    handles: [{ k: "B", label: (s) => `Tỉ số đồng dạng ${plain(s.k)}` }, { k: "P", label: (s) => `Người đứng cách gốc cây ${plain(s.x + 4.4)} mét` }], pos: (s, k) => (s.w === "z" ? (k === "B" ? [-0.8 + 3 * s.k, -1.4] : null) : k === "P" ? [s.x, -1.4] : null),
    move(s, k, x) { if (k === "B") { const v = clamp(snap((x + 0.8) / 3, 0.25), 0.5, 2); if (v === s.k) return false; s.k = v; } else { const v = snap(clamp(x, -3.4, 4), 0.2); if (near(v, s.x)) return false; s.x = v; } return true; },
    tasks: [
      { q: "Phóng to để các cạnh dài **gấp 2 lần**. Diện tích gấp mấy lần?", ok: (s) => s.w === "z" && s.k === 2, win: "Gấp 4 lần: xếp vừa đúng 4 tam giác nhỏ. Tỉ số diện tích bằng **bình phương** tỉ số đồng dạng." },
      { q: "Thu nhỏ để diện tích chỉ còn $\\dfrac{1}{4}$ tam giác ban đầu.", ok: (s) => s.w === "z" && s.k === 0.5, win: "Tỉ số đồng dạng là $\\dfrac{1}{2}$, vì $\\left(\\dfrac{1}{2}\\right)^2 = \\dfrac{1}{4}$." },
      { q: "Chọn Đo chiều cao cây. Dời người cao 1,6 m tới chỗ bóng của đỉnh đầu trùng với bóng của ngọn cây.", ok: (s) => s.w === "c" && near(s.x, 1.6), win: "Hai tam giác vuông có chung góc nhọn nên đồng dạng: $\\dfrac{h}{1{,}6} = \\dfrac{8{,}4}{2{,}4}$, suy ra $h = 5{,}6$ m. Không cần trèo lên cây." }],
    draw(s, p) {
      if (s.w === "z") {
        const k = s.k, tr = (O, q) => [O, [O[0] + 3 * q, O[1]], [O[0] + 0.9 * q, O[1] + 2.1 * q]], S = tr([-5, -1.4], 1), L = tr([-0.8, -1.4], k), d = S.map((P, i) => G.len(P, S[(i + 1) % 3])), nm = (V, a, sfx) => { const O = G.mid(G.mid(V[0], V[1]), V[2]); return V.map((P, i) => (i === 2 ? p.name(P, "C" + sfx, O, 15) : p.text(P, "AB"[i] + sfx, i ? 4 : -2, 24))).join(""); }; let g = p.poly(S, "tri") + p.poly(L, "em");
        if (Number.isInteger(k * 2)) { const n = k * 2, h = 0.5; if (k === 2 || k === 1.5) for (let i = 1; i < n; i++) { const t = i / n, a = (P, Q) => G.lerp(P, Q, t); if (k === 2 && i % 2) continue; if (k === 1.5) continue; g += p.seg(a(L[0], L[1]), a(L[0], L[2]), "ds") + p.seg(a(L[0], L[1]), a(L[2], L[1]), "ds") + p.seg(a(L[0], L[2]), a(L[1], L[2]), "ds"); } }
        const side = (V, q) => [0, 1, 2].map((i) => { const P = V[i], Q = V[(i + 1) % 3]; return p.text(G.mid(P, Q), plain(d[i] * q, 1), i === 1 ? 16 : i === 2 ? -16 : 0, i === 0 ? 20 : -2, "dg"); }).join("");
        g += nm(S, 1, "") + nm(L, k, "′") + side(S, 1) + side(L, k) + [[S, 1], [L, k]].map(([V, q]) => p.wedge(V[1], V[0], V[2], 0.42, "wa") + p.wedge(V[0], V[1], V[2], 0.42, "wb")).join("");
        return { svg: g, top: row([`k = ${dec(k)}`, "fA"], [`chu vi gấp $${dec(k)}$ lần$\\,$`], [`diện tích gấp $${dec(k * k, 4)}$ lần`, "fP"]), note: T("Phóng to hay thu nhỏ không làm đổi các góc. Ba cặp cạnh tương ứng cùng tỉ số $k$, chu vi cũng tỉ số $k$, còn diện tích có tỉ số $k^2$ vì cả đáy lẫn chiều cao đều nhân với $k$.") };
      }
      const y0 = -1.4, X0 = -4.4, F = [4, y0], top = [X0, y0 + 5.6], x = s.x, H = [x, y0 + 1.6], tip = [x + 2.4, y0], on = near(x, 1.6); let g = rc(0, p.Y(y0), 374, 100, "fill:#eef3e6") + p.seg([-5.5, y0], [5.5, y0]) + p.poly([[X0, y0], top, F], "fb0") + p.seg(F, G.lerp(F, top, 1.22), "pj") + p.seg(tip, G.lerp(tip, H, on ? 1 : 3.4), "pj") + p.seg([X0, y0], F, "ds");
      g += `<path d="M${p.X(X0)} ${p.Y(y0)}V${p.Y(y0 + 2.6)}" stroke="#8a5a34" stroke-width="9"/>` + [[0, 4.2, 1.15], [-0.45, 3.2, 0.9], [0.5, 3.2, 0.9], [0, 4.75, 0.85]].map(([dx, dy, r]) => `<circle cx="${p.X(X0 + dx)}" cy="${p.Y(y0 + dy)}" r="${r * 34}" fill="#58a66b"/>`).join("") + p.dot(top, "ix", 4);
      g += `<path d="M${p.X(x)} ${p.Y(y0)}L${p.X(x)} ${p.Y(y0 + 0.75)}M${p.X(x)} ${p.Y(y0 + 1.25)}V${p.Y(y0 + 0.7)}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><circle cx="${p.X(x)}" cy="${p.Y(y0 + 1.42)}" r="7" fill="${C.ink}"/>` + p.seg([x, y0 - 0.02], tip, "tg") + p.dot(F, "pt0", 4) + p.dot(tip, "ix", 4.5) + p.text([x, y0 + 1.6], "1,6 m", 0, -8, "dg") + p.text([x + 1.2, y0], "bóng 2,4 m", 0, 22, "dg") + p.text([0, y0], "bóng của cây 8,4 m", -60, 46, "dg") + p.text([X0, y0 + 2], "h", 16, 5, "it");
      return { svg: g, top: row([on ? "h = 1{,}6 \\cdot 8{,}4 : 2{,}4 = 5{,}6\\ \\mathrm{m}" : `hai đầu bóng cách nhau $${dec(Math.abs(tip[0] - F[0]), 1)}$ m`, "fA"]), note: T("Tia nắng song song nên người và cây cùng tạo với bóng của mình những tam giác vuông đồng dạng: $\\dfrac{h}{\\text{1{,}6}} = \\dfrac{8{,}4}{2{,}4}$. Nhà toán học Thalès từng dùng cách này để đo kim tự tháp.".replace("\\text{1{,}6}", "1{,}6")) };
    },
  });

  addFig({
    id: "ratfn", tab: "Phân thức", title: "Phân thức: điều kiện xác định và rút gọn", grade: 8, topic: "Phân thức đại số",
    view: { x0: -7.2, y1: 6.3, u: 26 }, bg: "axes", step: 1, state: () => ({ k: "r", x: 1 }),
    ctrls: [{ type: "seg", id: "k", label: "Phân thức", options: [["r", "(x² − 4) : (x − 2)"], ["h", "4 : (x − 1)"]] }],
    handles: [{ k: "x", label: (s) => `x bằng ${s.x}` }], pos: (s) => [s.x, 0], move(s, k, x) { x = clamp(Math.round(x), -6, 6); if (x === s.x) return false; s.x = x; return true; },
    tasks: [
      { q: "Kéo $x$ tới giá trị làm phân thức **không xác định**.", ok: (s, o) => o.bad, win: "Tại đó mẫu bằng 0, mà không có phép chia cho 0. Vì vậy phải viết điều kiện xác định: mẫu khác 0." },
      { q: "Tìm $x$ để $\\dfrac{x^2 - 4}{x - 2} = 0$.", ok: (s) => s.k === "r" && s.x === -2, win: "$x = -2$. Còn $x = 2$ cũng làm tử bằng 0 nhưng không thoả điều kiện xác định nên phải loại." },
      { q: "Chọn phân thức thứ hai. Tìm số nguyên $x$ **lớn nhất** để $\\dfrac{4}{x - 1}$ là số nguyên.", ok: (s) => s.k === "h" && s.x === 5, win: "$x - 1$ phải là ước của 4. Ước lớn nhất là 4 nên $x = 5$." }],
    draw(s, p) {
      const r = s.k === "r", h = r ? 2 : 1, f = (x) => (r ? x + 2 : 4 / (x - 1)), bad = s.x === h, v = f(s.x); let g = "";
      if (r) g += p.line([0, 2], [1, 3], "cv") + `<circle cx="${p.X(2)}" cy="${p.Y(4)}" r="6" fill="#fff" stroke="${C.blue}" stroke-width="2.4"/>`; else { [[-7.2, 0.35], [1.62, 7.2]].forEach(([a, b]) => { let d = ""; for (let i = 0; i <= 60; i++) { const x = a + ((b - a) * i) / 60; d += `${i ? "L" : "M"}${p.X(x)} ${p.Y(f(x))}`; } g += `<path class="cv" d="${d}"/>`; }); g += p.seg([1, 7], [1, -5], "ds"); for (let x = -6; x <= 6; x++) if (x !== 1 && Number.isInteger(f(x))) g += p.dot([x, f(x)], "pt0", 3.4); }
      if (bad) g += p.seg([h, 0], [h, r ? 4 : 5.6], "pj") + p.text([h, r ? 4 : 5.3], "không xác định", r ? 58 : 58, 6, "hl"); else g += p.seg([s.x, 0], [s.x, v], "pj") + p.seg([0, v], [s.x, v], "pj") + p.dot([s.x, v]);
      const F = r ? R`\dfrac{x^2 - 4}{x - 2}` : R`\dfrac{4}{x - 1}`, num = r ? s.x * s.x - 4 : 4;
      return { svg: g, bad, top: row([bad ? `$${F}$ không xác định tại $x = ${h}$` : R`${F} = \dfrac{${num}}{${s.x - h}} ${eqv(v)}`, "fA"]), note: T(r ? "Điều kiện xác định: $x \\ne 2$. Khi đó $\\dfrac{x^2 - 4}{x - 2} = \\dfrac{(x - 2)(x + 2)}{x - 2} = x + 2$. Đồ thị giống hệt đường thẳng $y = x + 2$ nhưng **thủng** một điểm tại $x = 2$." : `Điều kiện xác định: $x \\ne 1$. Các chấm đậm là những số nguyên $x$ cho giá trị nguyên${bad ? "" : `. Với $x = ${dec(s.x)}$ thì mẫu là $${dec(s.x - 1)}$${Number.isInteger(v) ? ", là một ước của 4" : ", không phải ước của 4"}`}.`) };
    },
  });

  /* ================= LỚP 9 ================= */

  addFig({
    id: "parabola", tab: "Parabol và đường thẳng", title: "Parabol y = ax² và đường thẳng", grades: [9, 10], grade: 9, topic: "Hàm số y = ax² và phương trình bậc hai", topics: { 10: "Hàm số, đồ thị và ứng dụng" },
    view: { x0: -7.2, y1: 8.4, u: 26 }, bg: "axes", step: 1, state: () => ({ a: 0.5, n: 4, q: 6 }),
    handles: [{ k: "A", label: (s) => `Điểm trên parabol, a bằng ${plain(s.a)}` }, { k: "N", label: () => "Giao của đường thẳng với trục Oy" }, { k: "K", label: () => "Điểm thứ hai trên đường thẳng" }],
    pos: (s, k) => (k === "A" ? [-2, 4 * s.a] : k === "N" ? [0, s.n] : [3, s.q]),
    move(s, k, x, y) { y = Math.round(y); if (k === "A") { const a = clamp(y, -1, 8) / 4; if (!a || a === s.a) return false; s.a = a; } else { y = clamp(y, -1, 8); const q = k === "N" ? "n" : "q"; if (s[q] === y) return false; s[q] = y; } return true; },
    tasks: [
      { q: "Kéo đường thẳng để nó **không cắt** parabol.", ok: (s, o) => o.D < -1e-9, win: "Phương trình hoành độ giao điểm vô nghiệm: $\\Delta < 0$." },
      { q: "Kéo để đường thẳng **tiếp xúc** với parabol.", ok: (s, o) => near(o.D, 0), win: "Chỉ có một điểm chung, phương trình có nghiệm kép: $\\Delta = 0$." },
      { q: "Kéo để đường thẳng cắt parabol tại hai điểm nằm **cùng một phía** của trục tung.", ok: (s, o) => o.D > 1e-9 && o.x1 * o.x2 > 1e-9, win: "Hai nghiệm cùng dấu: $\\Delta > 0$ và tích $x_1 x_2 = \\dfrac{c}{a} > 0$ theo định lí Viète." }],
    draw(s, p) {
      const { a, n } = s, m = (s.q - n) / 3, D = m * m + 4 * a * n, x1 = D < -1e-9 ? NaN : (m - Math.sqrt(Math.max(0, D))) / (2 * a), x2 = D < -1e-9 ? NaN : (m + Math.sqrt(Math.max(0, D))) / (2 * a); let d = "", pen = 0; for (let x = -7.2; x <= 7.2; x += 0.1) { const y = a * x * x; if (y > 9 || y < -3) { pen = 0; continue; } d += `${pen ? "L" : "M"}${p.X(x)} ${p.Y(y)}`; pen = 1; }
      let g = `<path class="cv" d="${d}"/>` + p.line([0, n], [3, s.q], "tg"); const pts = D < -1e-9 ? [] : near(D, 0) ? [x1] : [x1, x2]; pts.forEach((x) => { const y = a * x * x; if (Math.abs(x) < 7.1 && y < 8.4 && y > -2.1) g += p.seg([x, 0], [x, y], "pj") + `<circle cx="${p.X(x)}" cy="${p.Y(y)}" r="6.5" fill="none" stroke="${C.green}" stroke-width="2.6"/>`; });
      const sm = Number.isInteger(m), M = sm ? dec(m) : `${m < 0 ? "-" : ""}${rfr(Math.abs(s.q - n), 3)}`, ly = !m ? dec(n) : `${m === 1 ? "" : m === -1 ? "-" : M}x${n ? (n > 0 ? ` + ${n}` : ` - ${-n}`) : ""}`, eq = `${poly([a, 0, 0])} ${m ? (m > 0 ? "- " : "+ ") + (Math.abs(m) === 1 ? "" : sm ? dec(Math.abs(m)) : rfr(Math.abs(s.q - n), 3)) + "x " : ""}${n ? (n > 0 ? `- ${n}` : `+ ${-n}`) : ""} = 0`;
      return { svg: g, D, x1, x2, top: row([`y = ${poly([a, 0, 0])}`, "fP"], [`y = ${ly}`, "fA"], [`\\Delta ${eqv(D)}`]), note: T(`Phương trình hoành độ giao điểm: $${eq}$. ${D < -1e-9 ? "$\\Delta < 0$ nên hai đồ thị không có điểm chung." : near(D, 0) ? `$\\Delta = 0$ nên tiếp xúc tại điểm có hoành độ $x ${eqv(x1)}$.` : `$\\Delta > 0$ nên có hai giao điểm với hoành độ $${dec(Math.min(x1, x2))}$ và $${dec(Math.max(x1, x2))}$.`} ${a > 0 ? "$a > 0$: bề lõm quay lên, $a$ càng lớn thì parabol càng hẹp." : "$a < 0$: bề lõm quay xuống, $O$ là điểm cao nhất."}`) };
    },
  });

  // Phương trình ax + by = c của đường thẳng qua hai điểm nguyên, hệ số gọn nhất
  const lineEq = (P, Q) => { let a = Q[1] - P[1], b = P[0] - Q[0], c = a * P[0] + b * P[1]; const g = gcd(gcd(a, b), c) || 1; [a, b, c] = [a / g, b / g, c / g]; if (a < 0 || (a === 0 && b < 0)) [a, b, c] = [-a, -b, -c]; return [a + 0, b + 0, c + 0]; };
  const eqTex = ([a, b, c]) => `${a ? (a === 1 ? "x" : `${a}x`) : ""}${b ? (a ? (b > 0 ? " + " : " - ") : "") + (Math.abs(b) === 1 ? "y" : `${Math.abs(b)}y`) : ""} = ${c}`;
  addFig({
    id: "linsys", tab: "Hệ phương trình", title: "Hệ phương trình bậc nhất hai ẩn: giao của hai đường thẳng", grade: 9, topic: "Phương trình và hệ phương trình bậc nhất hai ẩn",
    view: { x0: -7.2, y1: 5.25, u: 26 }, bg: "axes", state: () => ({ P: [-2, 3], Q: [3, -2], S: [-3, -2], U: [3, 4] }),
    handles: [["P", "đường thẳng xanh"], ["Q", "đường thẳng xanh"], ["S", "đường thẳng cam"], ["U", "đường thẳng cam"]].map(([k, t]) => ({ k, label: () => `Điểm trên ${t}` })), pos: (s, k) => s[k],
    move(s, k, x, y) { x = clamp(Math.round(x), -6, 6); y = clamp(Math.round(y), -4, 4); const o = s[{ P: "Q", Q: "P", S: "U", U: "S" }[k]]; if ((x === s[k][0] && y === s[k][1]) || (x === o[0] && y === o[1])) return false; s[k] = [x, y]; return true; },
    tasks: [
      { q: "Kéo các điểm để hệ có nghiệm duy nhất là $(2; 1)$.", ok: (s, o) => o.n === 1 && near(o.x, 2) && near(o.y, 1), win: "Cặp số $(2; 1)$ thoả mãn cả hai phương trình vì điểm đó nằm trên cả hai đường thẳng." },
      { q: "Kéo để hệ **vô nghiệm**.", ok: (s, o) => o.n === 0, win: "Hai đường thẳng song song thì không có điểm chung." },
      { q: "Kéo để hệ có **vô số nghiệm**.", ok: (s, o) => o.n === 2, win: "Hai đường thẳng trùng nhau, hai phương trình là một." }],
    draw(s, p) {
      const A = lineEq(s.P, s.Q), B = lineEq(s.S, s.U), D = A[0] * B[1] - B[0] * A[1], n = D ? 1 : A.join() === B.join() ? 2 : 0, x = D ? (A[2] * B[1] - B[2] * A[1]) / D : 0, y = D ? (A[0] * B[2] - B[0] * A[2]) / D : 0; let g = p.line(s.P, s.Q, "cv") + p.line(s.S, s.U, n === 2 ? "pj" : "tg");
      if (D && Math.abs(x) < 7 && Math.abs(y) < 5) g += p.seg([x, 0], [x, y], "pj") + p.seg([0, y], [x, y], "pj") + `<circle cx="${p.X(x)}" cy="${p.Y(y)}" r="8" fill="none" stroke="${C.green}" stroke-width="2.6"/>`;
      return { svg: g, n, x, y, top: row([eqTex(A), "fP"], [eqTex(B), "fA"]), note: T(n === 1 ? `Hai đường thẳng cắt nhau nên hệ có nghiệm duy nhất $(x; y) ${near(x, +x.toFixed(2)) && near(y, +y.toFixed(2)) ? "=" : "\\approx"} (${dec(x)}; ${dec(y)})$. ${Math.abs(x) >= 7 || Math.abs(y) >= 5 ? "Giao điểm nằm ngoài khung hình." : "Nhìn hình đoán nghiệm rồi giải bằng phương pháp thế hoặc cộng đại số để kiểm tra."}` : n ? "Hai đường thẳng trùng nhau: mọi điểm trên đường thẳng đều cho một nghiệm." : "Hai đường thẳng song song, không có điểm chung: hệ vô nghiệm. Hệ số của $x$, $y$ tỉ lệ với nhau nhưng vế phải thì không.") };
    },
  });

  addFig({
    id: "trig", tab: "Tỉ số lượng giác", title: "Tỉ số lượng giác của góc nhọn", grade: 9, topic: "Hệ thức lượng trong tam giác vuông",
    view: { x0: -1, y1: 7.2, u: 34 }, bg: "none", step: 0.25, state: () => ({ w: "g", B: 38, l: 7.5, d: 2.6 }),
    ctrls: [{ type: "seg", id: "w", label: "Phần xem", options: [["g", "Tam giác vuông"], ["t", "Thang dựa tường"]] }],
    handles: [{ k: "C", label: (s) => `Đỉnh C, góc B bằng ${s.B} độ` }, { k: "T", label: (s) => `Chân thang cách tường ${plain(s.d)} mét` }], pos: (s, k) => (s.w === "g" ? (k === "C" ? pol(s.l, s.B) : null) : k === "T" ? [7.4 - s.d * 1.6, 0] : null),
    move(s, k, x, y) { if (k === "T") { const d = snap(clamp((7.4 - x) / 1.6, 0.4, 3.8), 0.05); if (near(d, s.d)) return false; s.d = d; return true; } const B = clamp(Math.round(deg(Math.atan2(y, x))), 12, 78), q = [30, 45, 60].find((v) => Math.abs(v - B) < 2) || B; let l = clamp(Math.hypot(x, y), 2.5, 9.5); l = Math.min(l, 6.75 / Math.sin(rad(q)), 9.3 / Math.cos(rad(q))); if (q === s.B && near(l, s.l, 1e-3)) return false; s.B = q; s.l = l; return true; },
    tasks: [
      { q: "Kéo $C$ để góc $B$ bằng $30^\\circ$. Cạnh đối bằng bao nhiêu phần cạnh huyền?", ok: (s) => s.w === "g" && s.B === 30, win: "Đúng một nửa: $\\sin 30^\\circ = \\dfrac{1}{2}$." },
      { q: "Kéo $C$ để $\\tan B = 1$.", ok: (s) => s.w === "g" && s.B === 45, win: "Góc $45^\\circ$: tam giác vuông cân nên cạnh đối bằng cạnh kề." },
      { q: "Giữ góc $B = 60^\\circ$ và kéo $C$ ra xa để $BC$ dài hơn 7. Các tỉ số có đổi không?", ok: (s) => s.w === "g" && s.B === 60 && s.l > 7, win: "Không đổi. Các tam giác vuông có cùng góc nhọn thì đồng dạng, nên tỉ số lượng giác chỉ phụ thuộc vào **góc**." },
      { q: "Chọn Thang dựa tường. Thang dài 4 m, kéo chân thang để góc với mặt đất là $65^\\circ$ cho an toàn.", ok: (s, o) => s.w === "t" && o.g === 65, win: "Chân thang cách tường $4 \\cdot \\cos 65^\\circ \\approx 1{,}7$ m. Để xa quá thì thang dễ trượt, để gần quá thì dễ ngã ngửa." }],
    draw(s, p) {
      if (s.w === "g") {
        const B = [0, 0], Cc = pol(s.l, s.B), A = [Cc[0], 0], r = rad(s.B), O = G.mid(G.mid(A, B), Cc), g = p.poly([A, B, Cc], "fb0") + p.wedge(A, B, Cc, 0.95, "wa") + p.right(B, A, Cc, 12) + p.seg(B, A, "tg1") + p.seg(A, Cc, "tg") + p.seg(B, Cc) + p.dot(B, "pt0", 4) + p.dot(A, "pt0", 4) + p.text(B, "B", -15, 8) + p.text(A, "A", 15, 14) + p.name(Cc, "C", O) + p.text(p.inner(A, B, Cc, 1.45), `${s.B}°`, 0, 5, "dg") + p.text(G.mid(B, A), `kề ${plain(A[0], 1)}`, 0, 19, "dg") + p.text(G.mid(A, Cc), `đối ${plain(Cc[1], 1)}`, 8, 5, "dg", "start") + p.text(G.mid(B, Cc), `huyền ${plain(s.l, 1)}`, -10, -8, "dg", "end");
        return { svg: g, g: s.B, top: row([`\\sin B ${eqv(Math.sin(r), 3)}`, "fA"], [`\\cos B ${eqv(Math.cos(r), 3)}`, "fP"], [`\\tan B ${eqv(Math.tan(r), 3)}`]), note: T(`$\\sin B = \\dfrac{\\text{đối}}{\\text{huyền}}$, $\\cos B = \\dfrac{\\text{kề}}{\\text{huyền}}$, $\\tan B = \\dfrac{\\text{đối}}{\\text{kề}}$.`.replace(/\\text\{đối\}/g, "AC").replace(/\\text\{huyền\}/g, "BC").replace(/\\text\{kề\}/g, "AB") + ` Hai góc phụ nhau: $\\sin B = \\cos C$ với $${hat("C")} = ${90 - s.B}^\\circ$.`) };
      }
      const k = 1.6, d = s.d, h = Math.sqrt(16 - d * d), F = [7.4 - d * k, 0], Q = [7.4, h * k], W0 = [7.4, 0], g0 = deg(Math.acos(d / 4)), g1 = Math.round(g0), ok = g1 >= 60 && g1 <= 70; let g = rc(p.X(7.4), 0, 20, p.Y(0), "fill:#f0dccb") + rc(0, p.Y(0), 374, 60, "fill:#e9edf4") + p.seg([7.4, 7.2], W0) + p.seg([-1, 0], [10, 0]); for (let i = 0; i < 11; i++) g += `<path d="M${p.X(7.4)} ${i * 24}h20" stroke="#d3b59c" stroke-width="1"/>`;
      const u = G.sub(Q, F), L = Math.hypot(...u), n = [-u[1] / L * 0.16, u[0] / L * 0.16], sh = (P, q) => [P[0] + n[0] * q, P[1] + n[1] * q]; g += p.seg(sh(F, 1), sh(Q, 1), "tg") + p.seg(sh(F, -1), sh(Q, -1), "tg"); for (let i = 1; i < 12; i++) { const P = G.lerp(F, Q, i / 12); g += p.seg(sh(P, 1), sh(P, -1), "tg"); }
      g += p.wedge(W0, F, Q, 0.9, ok ? "wb" : "wa") + p.right(F, W0, Q, 12) + p.text(p.inner(W0, F, Q, 1.45), `${g1}°`, 0, 5, "dg") + p.text(G.mid(F, W0), `${plain(d)} m`, 0, 20, "dg") + p.text(G.mid(F, Q), "thang 4 m", -14, -6, "dg", "end") + p.text([7.4, h * k / 2], `${plain(h)} m`, 26, 5, "dg", "start");
      return { svg: g, g: g1, top: row([`\\cos \\alpha = \\dfrac{${dec(d)}}{4} ${eqv(d / 4, 3)}`, "fP"], [`\\alpha \\approx ${g1}^\\circ`, "fA"], [ok ? "góc khá an toàn$\\,$" : g1 < 60 ? "dễ trượt chân thang$\\,$" : "dễ ngã ra sau$\\,$"]), note: T(`Biết cạnh huyền là thang 4 m và cạnh kề là khoảng cách tới tường thì dùng **côsin** để tìm góc. Đầu thang chạm tường ở độ cao $4 \\cdot \\sin \\alpha ${eqv(h)}$ m.`) };
    },
  });

  addFig({
    id: "circle", tab: "Cung và quạt", title: "Độ dài cung, hình quạt tròn, hình vành khuyên", grade: 9, topic: "Đường tròn",
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "none", step: 0.5, state: () => ({ w: "q", R: 3, n: 75, r: 1.5 }),
    ctrls: [{ type: "seg", id: "w", label: "Hình", options: [["q", "Hình quạt tròn"], ["v", "Hình vành khuyên"]] }],
    handles: [{ k: "B", label: (s) => `Bán kính lớn ${plain(s.R)}, góc ${s.n} độ` }, { k: "r", label: (s) => `Bán kính nhỏ ${plain(s.r)}` }], pos: (s, k) => (k === "B" ? pol(s.R, s.w === "q" ? s.n : 40) : s.w === "v" ? pol(s.r, 0) : null),
    move(s, k, x, y) { const l = Math.hypot(x, y), o = [s.R, s.n, s.r].join(); if (k === "r") s.r = clamp(snap(l, 0.5), 0.5, s.R - 0.5); else { s.R = clamp(snap(l, 0.5), s.w === "v" ? s.r + 0.5 : 1.5, 3.5); if (s.w === "q" && l > 0.4) { const a = (Math.round(deg(Math.atan2(y, x))) + 360) % 360, q = snap(a, 15); s.n = clamp(Math.abs(a - q) < 2 ? q : a, 1, 359); } } return o !== [s.R, s.n, s.r].join(); },
    tasks: [
      { q: "Kéo để hình quạt chiếm đúng $\\dfrac{1}{3}$ hình tròn.", ok: (s) => s.w === "q" && s.n === 120, win: "Cung $120^\\circ$, vì $\\dfrac{120}{360} = \\dfrac{1}{3}$. Độ dài cung cũng bằng $\\dfrac{1}{3}$ chu vi." },
      { q: "Kéo để độ dài cung gần **bằng bán kính** nhất.", ok: (s) => s.w === "q" && s.n >= 56 && s.n <= 58, win: "Khoảng $57^\\circ$, dù đường tròn to hay nhỏ. Lên lớp 11 góc này được gọi là 1 rađian." },
      { q: "Chọn Hình vành khuyên, kéo để diện tích bằng $5\\pi\\ \\mathrm{cm}^2$.", ok: (s) => s.w === "v" && near(s.R ** 2 - s.r ** 2, 5), win: "$R = 3$ cm, $r = 2$ cm: $\\pi(3^2 - 2^2) = 5\\pi$." }],
    draw(s, p) {
      const O = [0, 0]; if (s.r > s.R - 0.5) s.r = s.R - 0.5; const { R: Rr, n, r } = s;
      if (s.w === "v") { const k = Rr * Rr - r * r, c = (q, f) => { const X = p.X(0), Y = p.Y(0), z = q * 34; return `M${X - z} ${Y}a${z} ${z} 0 1 ${f} ${2 * z} 0a${z} ${z} 0 1 ${f} ${-2 * z} 0Z`; }, P = pol(Rr, 40), Q = pol(r, 0); return { svg: `<path class="wa" fill-rule="evenodd" d="${c(Rr, 1)}${c(r, 0)}"/>` + p.circle(O, Rr, "tg nf") + p.circle(O, r, "cv") + p.seg(O, P) + p.seg(O, Q, "tg1") + p.dot(O, "pt0", 4) + p.text(O, "O", -13, 6, "it") + p.text(G.lerp(O, P, 0.45), `R = ${plain(Rr)}`, -24, -8, "dg") + p.text(G.mid(O, Q), `r = ${plain(r)}`, 0, 18, "dg"), top: row([`S = \\pi(${dec(Rr)}^2 - ${dec(r)}^2) = ${dec(k)}\\pi \\approx ${dec(PI * k, 1)}\\ \\mathrm{cm}^2`, "fA"]), note: T("Hình vành khuyên là phần nằm giữa hai đường tròn cùng tâm. Lấy diện tích hình tròn lớn trừ diện tích hình tròn nhỏ: $S = \\pi(R^2 - r^2)$.") }; }
      const A = [Rr, 0], B = pol(Rr, n), z = Rr * 34, l = (PI * Rr * n) / 180, S = (l * Rr) / 2, M = pol(Rr, n / 2), arc = `M${p.X(Rr)} ${p.Y(0)}A${z} ${z} 0 ${n > 180 ? 1 : 0} 0 ${p.X(B[0])} ${p.Y(B[1])}`;
      const g = p.circle(O, Rr, "ci") + `<path class="wa" d="${arc}L${p.X(0)} ${p.Y(0)}Z"/>` + `<path class="tg nf" style="stroke-width:4" d="${arc}"/>` + p.seg(O, A) + p.seg(O, B) + p.dot(A, "pt0", 4) + p.dot(O, "pt0", 4) + p.text(O, "O", -Math.cos(rad(n / 2)) * 14, Math.sin(rad(n / 2)) * 14 + 5, "it") + p.text(pol(0.95, n / 2), `${n}°`, 0, 5, "dg") + p.text(G.mid(O, A), `R = ${plain(Rr)}`, 0, n > 330 ? -8 : 18, "dg") + p.text(M, "l", Math.cos(rad(n / 2)) * 15, -Math.sin(rad(n / 2)) * 15 + 6, "nm") + p.name(A, "A", O, 15, "it") + p.name(B, "B", O, 18, "it");
      return { svg: g, top: row([`l = \\dfrac{${n}}{180}\\pi \\cdot ${dec(Rr)} \\approx ${dec(l, 2)}\\ \\mathrm{cm}`, "fA"], [`S = \\dfrac{l \\cdot R}{2} \\approx ${dec(S, 2)}\\ \\mathrm{cm}^2`, "fP"]), note: T(`Cung $n^\\circ$ chiếm $\\dfrac{n}{360}$ cả đường tròn, ở đây khoảng ${plain((n / 360) * 100, 1)}%. Vì vậy $l = \\dfrac{n}{180}\\pi R$ và $S = \\dfrac{n}{360}\\pi R^2$.`) };
    },
  });

  addFig({
    id: "inscribed", tab: "Góc nội tiếp", title: "Góc nội tiếp và góc ở tâm cùng chắn một cung", grade: 9, topic: "Đường tròn ngoại tiếp và nội tiếp",
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "none", step: 0.25, state: () => ({ A: 215, B: 325, M: 100, mv: 0 }),
    handles: [{ k: "A", label: () => "Điểm A trên đường tròn" }, { k: "B", label: () => "Điểm B trên đường tròn" }, { k: "M", label: () => "Điểm M trên đường tròn" }], pos: (s, k) => pol(3.2, s[k]),
    move(s, k, x, y) { const a = (Math.round(deg(Math.atan2(y, x))) + 360) % 360, far = (u, v) => Math.abs(((u - v + 540) % 360) - 180) >= 12; if (a === s[k] || ["A", "B", "M"].some((q) => q !== k && !far(a, s[q]))) return false; s[k] = a; if (k === "M") s.mv++; return true; },
    tasks: [
      { q: "Giữ $A$, $B$, kéo $M$ chạy trên cung lớn. Góc $AMB$ có thay đổi không?", ok: (s, o) => o.g === 55 && Math.abs(((s.M - 100 + 540) % 360) - 180) > 25, win: "Không đổi. Các góc nội tiếp cùng chắn một cung thì bằng nhau, và bằng nửa góc ở tâm." },
      { q: "Kéo $A$ hoặc $B$ để góc $AMB$ là góc vuông. Khi đó $AB$ là gì?", ok: (s, o) => o.g === 90, win: "$AB$ là **đường kính**. Góc nội tiếp chắn nửa đường tròn là góc vuông." },
      { q: "Kéo $M$ sang cung nhỏ $AB$ để góc $AMB$ là góc tù.", ok: (s, o) => o.g > 90, win: "Lúc này góc $AMB$ chắn cung **lớn** $AB$, nên bằng nửa số đo cung lớn." }],
    draw(s, p) {
      const O = [0, 0], r = 3.2, A = pol(r, s.A), B = pol(r, s.B), M = pol(r, s.M), ccw = (u, v) => (v - u + 360) % 360, ab = ccw(s.A, s.B), inn = ccw(s.A, s.M) < ab, arc = inn ? 360 - ab : ab, g0 = arc / 2, cen = Math.min(ab, 360 - ab), z = r * 34, [F, E] = inn ? [s.B, s.A] : [s.A, s.B], P = pol(r, F), Q = pol(r, E);
      const g = p.circle(O, r, "ci") + `<path class="tg nf" style="stroke-width:5;opacity:.75" d="M${p.X(P[0])} ${p.Y(P[1])}A${z} ${z} 0 ${arc > 180 ? 1 : 0} 0 ${p.X(Q[0])} ${p.Y(Q[1])}"/>` + (cen === 180 ? "" : p.wedge(A, O, B, 0.6, "wb")) + (g0 === 90 ? p.right(A, M, B, 13, "tg nf") : p.wedge(A, M, B, 0.8, "wa")) + p.seg(O, A, "tg1") + p.seg(O, B, "tg1") + p.seg(M, A) + p.seg(M, B) + p.dot(O, "pt0", 4) + p.text(O, "O", 0, cen === 180 || (Math.sin(rad(s.A)) + Math.sin(rad(s.B))) < 0 ? -9 : 20, "it") + p.name(A, "A", O) + p.name(B, "B", O) + p.name(M, "M", O);
      return { svg: g, g: g0, top: row([`${hat("AMB")} = ${dec(g0, 1)}^\\circ`, "fA"], [`${hat("AOB")} = ${cen}^\\circ`, "fP"], [`cung bị chắn $${arc}^\\circ$`]), note: T(`Góc nội tiếp $${hat("AMB")}$ bằng **nửa số đo cung bị chắn** (cung tô cam): $${arc}^\\circ : 2 = ${dec(g0, 1)}^\\circ$. ${arc <= 180 ? `Góc ở tâm $${hat("AOB")}$ cùng chắn cung ấy nên gấp đôi góc nội tiếp.` : `Góc $AMB$ chắn cung lớn, còn góc ở tâm $${hat("AOB")}$ chắn cung nhỏ, nên $${hat("AMB")} + \\dfrac{1}{2}${hat("AOB")} = 180^\\circ$.`}`) };
    },
  });

  const DICE = { t: (s, a, b) => a + b === s.v, g: (s, a, b) => a === b, s: (s, a, b) => a === 6 || b === 6 };
  const gieo = (n) => (s) => { for (let i = 0; i < n; i++) { const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6); s.c[(a - 1) * 6 + b - 1]++; s.last = [a, b]; } s.n += n; };
  const mat = (x, y, k, z = 30) => rc(x, y, z, z, `fill:#fff;stroke:${C.ink};stroke-width:1.8`, 6) + ({ 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [2, 0], [2, 2], [1, 1]], 6: [[0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]] }[k]).map(([u, v]) => `<circle cx="${x + z * (0.25 + u * 0.25)}" cy="${y + z * (0.25 + v * 0.25)}" r="${z * 0.085}" fill="${C.ink}"/>`).join("");
  addFig({
    id: "prob", tab: "Gieo xúc xắc", title: "Gieo hai con xúc xắc: không gian mẫu và xác suất", grade: 9, topic: "Xác suất",
    view: PX, bg: "none", state: () => ({ e: "t", v: 4, c: Array(36).fill(0), n: 0, last: null }),
    ctrls: [{ type: "seg", id: "e", label: "Biến cố", options: [["t", "Tổng bằng…"], ["g", "Hai mặt giống nhau"], ["s", "Có mặt 6 chấm"]] }, { type: "range", id: "v", label: "Tổng số chấm", words: true, min: 2, max: 12, step: 1, when: (s) => s.e === "t" }, { type: "acts", items: [[1, "Gieo 1 lần"], [100, "100 lần"], [1000, "1 000 lần"]].map(([n, l]) => ({ id: "g" + n, label: l, run: gieo(n) })) }],
    tasks: [
      { q: "Tổng số chấm bằng bao nhiêu thì dễ xảy ra **nhất**?", ok: (s) => s.e === "t" && s.v === 7, win: "Bằng 7: có 6 kết quả thuận lợi, nằm trên một đường chéo của bảng. $P = \\dfrac{6}{36} = \\dfrac{1}{6}$." },
      { q: "Chọn biến cố có xác suất bằng $\\dfrac{11}{36}$.", ok: (s) => s.e === "s", win: "Có 6 ô ở hàng 6 và 6 ô ở cột 6, nhưng ô $(6; 6)$ bị đếm hai lần nên chỉ có 11 kết quả." },
      { q: "Gieo ít nhất 1 000 lần rồi so sánh hai thanh bên phải.", ok: (s) => s.n >= 1000, win: "Tần số tương đối khi gieo nhiều lần rất gần xác suất tính bằng lí thuyết." }],
    draw(s) {
      const ev = DICE[s.e]; let g = "", k = 0, h = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const x = 34 + (b - 1) * 33, y = 40 + (a - 1) * 33, on = ev(s, a, b), L = s.last && s.last[0] === a && s.last[1] === b; if (on) { k++; h += s.c[(a - 1) * 6 + b - 1]; } g += rc(x, y, 31, 31, `fill:${on ? "#ffb48f" : "#f1f4fa"};stroke:${L ? C.ink : on ? C.pri : C.rule};stroke-width:${L ? 2.6 : 1}`, 4) + tx(x + 15.5, y + 20.5, `${a};${b}`, "dg", "middle", on ? "font-weight:700" : `fill:${C.ink2}`); }
      for (let i = 1; i <= 6; i++) g += mat(39 + (i - 1) * 33, 12, i, 21) + mat(6, 45 + (i - 1) * 33, i, 21);
      const P = k / 36, f = s.n ? h / s.n : 0, bar = (y, v, c, l, t) => tx(246, y, l, "sm", "start") + rc(246, y + 7, 116, 20, "fill:#eef1f7", 3) + rc(246, y + 7, 116 * Math.min(1, v * 2), 20, `fill:${c}`, 3) + tx(246, y + 44, t, "dg", "start", "font-weight:700"); g += bar(100, P, C.pri, "xác suất", `${k}/36 ≈ ${plain(P, 3)}`) + bar(168, f, C.blue, "tần số tương đối", s.n ? `${N(h)}/${N(s.n)} ≈ ${plain(f, 3)}` : "chưa gieo") + tx(246, 234, "(thanh đầy là 0,5)", "sm", "start"); if (s.last) g += mat(256, 34, s.last[0], 38) + mat(304, 34, s.last[1], 38); else g += tx(246, 52, "bấm Gieo để thử", "sm", "start");
      return { svg: g, top: row([R`P = \dfrac{${k}}{36}${gcd(k, 36) > 1 ? ` = ${rfr(k, 36)}` : ""}`, "fA"], [`$${k}$ kết quả thuận lợi trong $36$ kết quả`]), note: T(`Mỗi ô $(a; b)$ là một kết quả: con thứ nhất ra $a$ chấm, con thứ hai ra $b$ chấm. Bảng có $6 \\cdot 6 = 36$ kết quả đồng khả năng. $(2; 5)$ và $(5; 2)$ là hai kết quả khác nhau.`) };
    },
  });

  addFig({
    id: "sqrt", tab: "Căn bậc hai", title: "Căn bậc hai là cạnh hình vuông: tìm từng chữ số", grade: 9, topic: "Căn bậc hai và căn bậc ba",
    view: PX, bg: "none", state: () => ({ a: 10, key: 10, lo: 0, d: 0, msg: "" }),
    ctrls: [{ type: "range", id: "a", label: "Diện tích a", words: true, min: 2, max: 60, step: 1, show: (v) => `${v} cm²` }, { type: "act", id: "re", label: "Tìm lại từ đầu", when: (s) => s.d > 0, run(s) { s.lo = 0; s.d = 0; s.msg = ""; } }],
    tap(s, x, y) { if (s.d >= 4 || s.ex || -y < 176) return false; const i = clamp(Math.floor((x - 22) / 33), 0, 9), st = 10 ** -s.d, lo = +(s.lo + i * st).toFixed(4), hi = +(lo + st).toFixed(4), eps = 1e-9; if (lo * lo <= s.a + eps && s.a < hi * hi - eps) { s.lo = lo; s.d++; s.msg = ""; } else s.msg = lo * lo > s.a ? `$${dec(lo, 4)}^2 = ${dec(lo * lo, 6)}$ đã lớn hơn $${s.a}$, phải tìm về bên trái.` : `$${dec(hi, 4)}^2 = ${dec(hi * hi, 6)}$ vẫn ${near(hi * hi, s.a) ? "bằng" : "nhỏ hơn"} $${s.a}$, phải tìm về bên phải.`; return true; },
    tasks: [
      { q: "$\\sqrt{10}$ nằm giữa hai số nguyên liên tiếp nào? Bấm vào khoảng đó trên trục số.", ok: (s) => s.a === 10 && s.d >= 1, win: "Giữa 3 và 4, vì $3^2 = 9 < 10 < 16 = 4^2$. Trục số vừa được phóng to 10 lần." },
      { q: "Bấm tiếp để tìm $\\sqrt{10}$ chính xác tới hai chữ số thập phân.", ok: (s) => s.a === 10 && s.d >= 3, win: "$3{,}16 < \\sqrt{10} < 3{,}17$. Làm mãi vẫn không hết vì $\\sqrt{10}$ là số vô tỉ." },
      { q: "Chọn diện tích lớn hơn 25 để cạnh hình vuông là **số nguyên**.", ok: (s) => s.a > 25 && Number.isInteger(Math.sqrt(s.a)), win: (s) => `$\\sqrt{${s.a}} = ${Math.sqrt(s.a)}$ vì $${Math.sqrt(s.a)}^2 = ${s.a}$. Những số như 1, 4, 9, 16, 25, 36, 49 gọi là số chính phương.` }],
    draw(s) {
      if (s.key !== s.a) Object.assign(s, { key: s.a, lo: 0, d: 0, msg: "" }); const r = Math.sqrt(s.a), z = 12 + r * 18, st = 10 ** -s.d, X = (i) => 22 + i * 33, ex = s.d > 0 && near(s.lo * s.lo, s.a); s.ex = ex; const y = 214; let g = rc(24, 160 - z, z, z, `fill:${C.blueL};stroke:${C.ink};stroke-width:1.8`) + tx(24 + z / 2, 160 - z / 2 + 6, `${s.a} cm²`, "dg", "middle", "font-size:16px") + tx(24 + z + 9, 160 - z / 2 + 5, "?", "nm", "start");
      const lo = s.lo, hi = s.d ? +(lo + 10 ** -(s.d - 1)).toFixed(4) : 10; g += tx(196, 36, s.d ? "đã biết" : "cạnh dài bao nhiêu?", "sm", "start") + (ex ? tx(196, 66, `√${s.a} = ${plain(lo)}`, "dg", "start", "font-size:21px;font-weight:700") : s.d ? tx(196, 64, `${plain(lo, 4)} < √${s.a} < ${plain(hi, 4)}`, "dg", "start", "font-size:17px;font-weight:700") + tx(196, 92, `${plain(lo * lo, 6)} < ${s.a} < ${plain(hi * hi, 6)}`, "dg", "start") : "");
      if (!ex && s.d < 4) { g += rc(X(0), y - 30, 330, 30, "fill:#fff3ec") + ln(X(0), y, X(10), y, "ln"); for (let i = 0; i <= 10; i++) g += ln(X(i), y - 30, X(i), y + 6, "ln2") + (s.d < 2 || i % 2 === 0 ? tx(X(i), y + 23, plain(lo + i * st, 4), "dg") : ""); g += tx(187, y + 46, s.d ? `đã phóng to ${N(10 ** s.d)} lần, bấm vào khoảng chứa √${s.a}` : `bấm vào khoảng chứa √${s.a}`, "sm"); } else g += tx(187, y, ex ? "tìm được đúng cạnh hình vuông" : "đủ ba chữ số sau dấu phẩy", "hl", "middle", "font-weight:600;font-size:15px");
      return { svg: g, top: row([`x^2 = ${s.a}`, "fP"], [ex ? `x = ${dec(lo)}` : s.d ? `x \\approx ${dec(lo, 4)}\\ldots` : "x = \\sqrt{" + s.a + "}", "fA"]), note: T(s.msg || `$\\sqrt{${s.a}}$ là số **không âm** có bình phương bằng ${s.a}, cũng là cạnh hình vuông diện tích ${s.a} cm². Số ${s.a} có hai căn bậc hai là $\\sqrt{${s.a}}$ và $-\\sqrt{${s.a}}$.`) };
    },
  });

  addFig({
    id: "rotate", tab: "Phép quay", title: "Đa giác đều và phép quay giữ nguyên hình", grade: 9, topic: "Đa giác đều và phép quay",
    view: { x0: -5.5, y1: 4, u: 34 }, bg: "none", step: 0.3, state: () => ({ n: 6, al: 25 }),
    ctrls: [{ type: "range", id: "n", label: "Số cạnh", words: true, min: 3, max: 10, step: 1 }],
    handles: [{ k: "P", label: (s) => `Quay hình ${s.al} độ` }], pos: (s) => pol(3.3, 90 + s.al),
    move(s, k, x, y) { let a = (Math.round(deg(Math.atan2(y, x))) - 90 + 720) % 360; const u = 360 / s.n, q = Math.round(a / u) * u; if (Math.abs(a - q) < 2.5) a = q % 360; if (near(a, s.al)) return false; s.al = a; return true; },
    tasks: [
      { q: "Quay lục giác đều một góc nhỏ nhất (khác $0^\\circ$) để nó trùng khít với chính nó.", ok: (s) => s.n === 6 && (near(s.al, 60) || near(s.al, 300)), win: "$60^\\circ$, vì $360^\\circ : 6 = 60^\\circ$. Quay thuận hay ngược chiều kim đồng hồ đều được." },
      { q: "Chọn ngũ giác đều rồi tìm góc quay nhỏ nhất như thế.", ok: (s) => s.n === 5 && (near(s.al, 72) || near(s.al, 288)), win: "$360^\\circ : 5 = 72^\\circ$." },
      { q: "Đa giác đều nào quay $45^\\circ$ thì trùng khít, quay góc nhỏ hơn thì không?", ok: (s) => s.n === 8 && (near(s.al, 45) || near(s.al, 315)), win: "Bát giác đều 8 cạnh, vì $360^\\circ : 45^\\circ = 8$." }],
    draw(s, p) {
      const { n, al } = s, O = [0, 0], V = (d) => Array.from({ length: n }, (_, i) => pol(3.3, 90 + d + (360 / n) * i)), P = V(0), Q = V(al), ok = near(al % (360 / n), 0) || near(al % (360 / n), 360 / n), it = (180 * (n - 2)) / n; let g = p.circle(O, 3.3, "ci") + p.poly(P, "ds nf") + p.poly(Q, ok ? "tri" : "em");
      if (al) { const z = 0.9 * 34, A = pol(0.9, 90), B = pol(0.9, 90 + al), big = al > 180; g += p.seg(O, P[0], "ds") + p.seg(O, Q[0], "tg") + `<path class="wa" d="M${p.X(0)} ${p.Y(0)}L${p.X(A[0])} ${p.Y(A[1])}A${z} ${z} 0 ${big ? 0 : 0} ${big ? 1 : 0} ${p.X(B[0])} ${p.Y(B[1])}Z"/>` + p.text(pol(1.4, big ? 90 + al + (360 - al) / 2 : 90 + al / 2), `${plain(big ? 360 - al : al, 0)}°`, 0, 5, "dg"); } g += p.dot(O, "pt0", 4) + p.text(O, "O", 0, 20, "it") + (al ? p.dot(P[0], "pt0", 3.5) + p.name(P[0], "A", O, 15, "it") : "") + p.name(Q[0], al ? "A′" : "A", O, 20, "nm");
      const ds = Array.from({ length: Math.min(n, 6) }, (_, i) => `${plain((360 / n) * (i + 1), 1)}°`).join("; ") + (n > 6 ? "; …; 360°" : "");
      return { svg: g, top: row([al ? `quay ${al > 180 ? "thuận" : "ngược"} chiều kim đồng hồ $${dec(al > 180 ? 360 - al : al, 1)}^\\circ$` : "chưa quay$\\,$", "fA"], al > 0 && [ok ? "trùng khít$\\,$" : "chưa trùng$\\,$"]), note: T(`Hình đều ${n} cạnh có tất cả các cạnh bằng nhau và mỗi góc bằng $\\dfrac{${n - 2} \\cdot 180^\\circ}{${n}} ${eqv(it, 1)}^\\circ$. Quay quanh tâm $O$ các góc ${ds} thì hình giữ nguyên.`) };
    },
  });

  const HOURS = ["6", "7", "8", "9", "10"], PIE = ["#9db3dd", "#8fc4a8", "#f2c14e", "#f26b3a", "#c08bd0"];
  addFig({
    id: "freq9", tab: "Tần số", title: "Tần số, tần số tương đối và biểu đồ hình quạt", grade: 9, topic: "Tần số và tần số tương đối",
    view: PX, bg: "none", step: 13, state: () => ({ w: "c", f: [4, 8, 12, 9, 3] }),
    ctrls: [{ type: "seg", id: "w", label: "Biểu đồ", options: [["c", "Biểu đồ cột"], ["q", "Biểu đồ hình quạt"]] }],
    handles: HOURS.map((h, i) => ({ k: String(i), label: (s) => `Điểm ${h}: ${s.f[i]} học sinh` })), pos: (s, k) => (s.w === "c" ? [76 + +k * 64, -(228 - s.f[+k] * 12.4)] : null),
    move(s, k, x, y) { const v = clamp(Math.round((228 + y) / 12.4), 0, 16), f = s.f.slice(); if (v === f[+k]) return false; f[+k] = v; if (!f.some(Boolean)) return false; s.f = f; return true; },
    tasks: [
      { q: "Biểu đồ cho biết điểm kiểm tra của một lớp. Kéo một cột để lớp có đủ **40 học sinh**.", ok: (s, o) => o.n === 40, win: "Tổng các tần số bằng số học sinh của lớp, gọi là cỡ mẫu." },
      { q: "Kéo để tần số tương đối của điểm 8 bằng đúng $25\\%$.", ok: (s, o) => s.f[2] * 4 === o.n, win: (s, o) => `$\\dfrac{${s.f[2]}}{${o.n}} = 0{,}25 = 25\\%$.` },
      { q: "Chọn số liệu rồi mở biểu đồ hình quạt sao cho phần của điểm 9 là **góc vuông**.", ok: (s, o) => s.w === "q" && s.f[3] * 4 === o.n, win: "Góc $90^\\circ$ ứng với $25\\%$, vì $360^\\circ \\cdot 25\\% = 90^\\circ$." }],
    draw(s) {
      const n = s.f.reduce((a, b) => a + b, 0), pc = s.f.map((v) => (100 * v) / n); let g = "";
      if (s.w === "c") { for (const v of [0, 4, 8, 12, 16]) g += `<path d="M42 ${228 - v * 12.4}H366" stroke="${C.rule}"/>` + tx(36, 232 - v * 12.4, v, "dg", "end"); s.f.forEach((v, i) => { const x = 76 + i * 64; g += rc(x - 22, 228 - v * 12.4, 44, v * 12.4, `fill:${PIE[i]}`, 2) + tx(x, 246, `điểm ${HOURS[i]}`, "sm") + tx(x, 263, `${plain(pc[i], 1)}%`, "dg", "middle", "font-weight:700") + (v ? tx(x, Math.min(222, 228 - v * 12.4 + 26), v, "dg", "middle", "font-weight:700") : ""); }); g += ln(42, 228, 368, 228, "ln"); } else {
        let a = 0; const O = [120, 136], r = 112; s.f.forEach((v, i) => { const t = (360 * v) / n, P = (d, q = r) => [O[0] + q * Math.sin(rad(d)), O[1] - q * Math.cos(rad(d))], A = P(a), B = P(a + t), M = P(a + t / 2, r * 0.66); if (v) g += (v === n ? `<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="${PIE[i]}"/>` : `<path d="M${O.join(" ")}L${A.map((q) => q.toFixed(1)).join(" ")}A${r} ${r} 0 ${t > 180 ? 1 : 0} 1 ${B.map((q) => q.toFixed(1)).join(" ")}Z" fill="${PIE[i]}" stroke="#fff" stroke-width="2"/>`) + (t > 24 ? tx(M[0], M[1] + 5, `${plain(pc[i], 1)}%`, "dg", "middle", "font-weight:700") : ""); g += rc(250, 48 + i * 36, 16, 16, `fill:${PIE[i]}`, 3) + tx(274, 61 + i * 36, `điểm ${HOURS[i]}: ${plain(t, 0)}°`, "dg", "start"); a += t; }); }
      const m = s.f.indexOf(Math.max(...s.f)); return { svg: g, n, top: row([`n = ${n}$ học sinh`.replace(/^/, "$"), "fA"], [`điểm trung bình $${eqv(s.f.reduce((q, v, i) => q + v * (6 + i), 0) / n)}$`, "fP"]), note: T(s.w === "c" ? `Tần số là số lần xuất hiện của mỗi điểm. **Tần số tương đối** là tần số chia cho cỡ mẫu, viết dạng phần trăm: điểm ${HOURS[m]} có $\\dfrac{${s.f[m]}}{${n}} ${eqv(pc[m] / 100, 3)}$.` : "Mỗi hình quạt có góc bằng tần số tương đối nhân với $360^\\circ$. Tổng các tần số tương đối luôn bằng $100\\%$ nên các hình quạt ghép kín hình tròn. Muốn đổi số liệu, quay lại biểu đồ cột.") };
    },
  });
})();
