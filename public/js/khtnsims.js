/* Mô phỏng môn Khoa học tự nhiên 6–9 (dùng khung ở dragfig.js), bám các bài SGK Kết nối tri thức.
   Hầu hết hình vẽ trực tiếp theo điểm ảnh của khung 374 × 272 (y hướng xuống) nên view là PX;
   pos/move của khung nhận y hướng lên, đổi qua lại bằng hàm fl. */
(function () {
  const { addFig, tex, dec, eqv, plain, clamp, W, H } = window.FIGKIT;
  const R = String.raw, PX = { x0: 0, y1: H, u: 1 };
  const fl = (y) => H - y;
  const snap = (v, k) => Math.round(v / k) * k;
  const row = (...a) => a.map(([t, c = ""]) => `<span class="${c}">${t}</span>`).join("");
  const nw = (t) => `<span class="eq">${t}</span>`;
  const add = (def) => addFig({ subj: "khtn", handles: [], view: PX, bg: "none", ...def });

  // ----- Bút vẽ theo điểm ảnh -----
  const BL = "#2f6bdb", BLs = "#c9d9f7", CO = "#f26b3a", COs = "#ffd9c9", INK = "#14213d", GRN = "#13804c", GRNs = "#bfe5cf", YE = "#f2c14e", MU = "#5d697d", RL = "#c8d0dc";
  const n2 = (v) => +(+v).toFixed(2);
  const ln = (x1, y1, x2, y2, c = "ln") => `<path class="${c}" d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}"/>`;
  const col = (x1, y1, x2, y2, st, w = 2, dash = "") => `<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}" fill="none" stroke="${st}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const rect = (x, y, w, h, f, st = "none", r = 0, sw = 1.6) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(Math.max(0, w))}" height="${n2(Math.max(0, h))}" rx="${r}" fill="${f}" stroke="${st}" stroke-width="${sw}"/>`;
  const circ = (x, y, r, f, st = "none", w = 1.5) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`;
  const tx = (x, y, t, c = "dg", a = "middle", fill = "") => `<text class="${c}" x="${n2(x)}" y="${n2(y)}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ""}>${t}</text>`;
  // Mũi tên từ (x1, y1) tới (x2, y2); mid: đầu mũi tên ở giữa (đường truyền tia sáng)
  const arrow = (x1, y1, x2, y2, st = INK, w = 2.2, mid = false) => {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return "";
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, k = 4 + w * 1.6;
    const [hx, hy] = mid ? [x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55] : [x2, y2];
    return col(x1, y1, mid ? x2 : x2 - ux * k * 0.6, mid ? y2 : y2 - uy * k * 0.6, st, w)
      + `<path d="M${n2(hx)} ${n2(hy)}L${n2(hx - ux * k - uy * k * 0.55)} ${n2(hy - uy * k + ux * k * 0.55)}L${n2(hx - ux * k + uy * k * 0.55)} ${n2(hy - uy * k - ux * k * 0.55)}Z" fill="${st}"/>`;
  };
  // Hệ trục nhỏ vẽ theo điểm ảnh: gốc (x, y), rộng w, cao h
  const axes = (x, y, w, h, lx, ly) => arrow(x, y, x + w, y, INK, 1.3) + arrow(x, y, x, y - h, INK, 1.3) + tx(x + w, y - 8, lx, "sm", "end") + tx(x + 8, y - h + 8, ly, "sm", "start");
  const oC = `<span class="eq">°C</span>`;

  /* ================= LỚP 6 ================= */

  /* Lực trong đời sống: biến dạng của lò xo */
  const SP = { x: 104, top: 30, k: 9 };
  add({
    id: "loxo", tab: "Lò xo", title: "Lò xo dãn bao nhiêu khi treo quả nặng?", grade: 6, topic: "Lực trong đời sống", les: { 6: [42, 43] }, step: 9,
    state: () => ({ L: 12 }),
    goal: () => `Lò xo chưa treo dài 10 cm. Kéo quả nặng để lò xo dài 16 cm.`,
    handles: [{ k: "m", label: (s) => `Quả nặng ${(s.L - 10) * 50} gam, lò xo dài ${s.L} cm` }],
    pos: (s) => [SP.x, fl(SP.top + s.L * SP.k + 18)],
    move(s, k, x, y) { const L = clamp(snap((fl(y) - 18 - SP.top) / SP.k, 1), 10, 22); if (L === s.L) return false; s.L = L; return true; },
    draw(s) {
      const { x, top, k } = SP, end = top + s.L * k, d = s.L - 10, m = d * 50;
      let z = `M${x} ${top}V${top + 8}`;
      const n = 12, y0 = top + 8, h = (end - 8 - y0) / n;
      for (let i = 0; i < n; i++) z += `L${x + (i % 2 ? -13 : 13)} ${n2(y0 + h * (i + 0.5))}`;
      z += `L${x} ${n2(end - 8)}V${n2(end)}`;
      let ruler = rect(36, top, 26, 22 * k + 6, "#fff", RL, 2, 1.2);
      for (let c = 0; c <= 22; c++) ruler += col(62, top + c * k, 62 - (c % 5 ? 6 : 11), top + c * k, MU, 1) + (c % 5 ? "" : tx(30, top + c * k + 4, c, "dg", "end"));
      // Đồ thị độ dãn theo khối lượng
      const gx = 212, gy = 222, sx = 140 / 600, sy = 150 / 12;
      let g = axes(gx, gy, 156, 178, "m (g)", "độ dãn (cm)");
      [200, 400, 600].forEach((v) => (g += tx(gx + v * sx, gy + 15, v)));
      [4, 8, 12].forEach((v) => (g += tx(gx - 6, gy - v * sy + 4, v, "dg", "end")));
      g += col(gx, gy, gx + 600 * sx, gy - 12 * sy, BLs, 2.4) + col(gx, gy, gx + m * sx, gy - d * sy, BL, 2.6) + circ(gx + m * sx, gy - d * sy, 5, CO, "#fff", 2);
      const svg = rect(64, top - 10, 80, 8, INK) + ruler + `<path d="${z}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` + col(62, end, x, end, CO, 1.2, "4 4")
        + rect(x - 17, end + 3, 34, 30, COs, INK, 4) + g;
      return {
        svg, top: row([`dài ${tex(`\\ell = ${s.L}`)} cm`], [`dãn ${tex(`\\Delta \\ell = ${d}`)} cm`, "fP"], [`${tex(`m = ${m}`)} g`, "fA"]),
        note: d ? `Độ dãn bằng chiều dài lúc treo trừ chiều dài ban đầu: ${nw(tex(`${s.L} - 10 = ${d}`) + " cm")}. Cứ thêm 100 g thì lò xo dãn thêm 2 cm, nên độ dãn tỉ lệ thuận với khối lượng vật treo. Trọng lượng quả nặng lúc này là ${nw(tex(`P = 10m = ${dec(m / 100)}`) + " N")}.` : `Chưa treo gì, lò xo dài đúng 10 cm. Kéo xuống để treo thêm quả nặng.`,
        done: s.L === 16, ok: `Dãn 6 cm, gấp ba lần 2 cm, nên quả nặng là 300 g.`,
      };
    },
  });

  /* Chất quanh ta: sự chuyển thể của nước */
  const T1 = 0.12, T2 = 0.36, T3 = 0.7; // mốc thời gian: hết đá lạnh, tan hết, bắt đầu sôi
  const tempAt = (t) => (t < T1 ? -20 + (20 * t) / T1 : t < T2 ? 0 : t < T3 ? (100 * (t - T2)) / (T3 - T2) : 100);
  add({
    id: "chuyenthe", tab: "Đun nước đá", title: "Đun nước đá tới khi sôi", grade: 6, topic: "Chất quanh ta", les: { 6: [10] },
    state: () => ({ t: 0 }),
    goal: () => `Đun rồi dừng lại lúc nước đá đang tan. Lúc đó nhiệt độ có tăng không?`,
    ctrls: [{ type: "play", id: "t", label: "Đun", back: "Làm lạnh", aria: "Thời gian đun", ms: 9000 }],
    draw(s) {
      const t = s.t, T = tempAt(t), melt = clamp((t - T1) / (T2 - T1), 0, 1), boil = clamp((t - T3) / (1 - T3), 0, 1);
      // Bên trái: cốc nước và các hạt
      const bx = 22, by = 96, bw = 118, bh = 118;
      const lvl = by + 34 + 14 * melt + 26 * boil;
      let hat = "";
      for (let i = 0; i < 24; i++) {
        const c = i % 6, r = Math.floor(i / 6), ph = i * 2.4;
        const ice = [44 + c * 15, 206 - r * 15];
        const wob = 3.2 * Math.sin(t * 90 + ph), wob2 = 3.2 * Math.cos(t * 70 + ph * 1.7);
        const liq = [bx + 11 + c * 19 + ((i * 37) % 11) - 5 + wob, 204 - r * 15.5 - ((i * 23) % 7) + wob2];
        const m = clamp(melt * 24 - (23 - i), 0, 1), v = clamp(boil * 12 - (23 - i), 0, 1); // hạt trên cùng tan và bay lên trước
        let x = ice[0] + (liq[0] - ice[0]) * m, y = ice[1] + (liq[1] - ice[1]) * m;
        x += (bx + 8 + (((23 - i) * 41) % 102) - x) * v; y += (16 + (((23 - i) * 29) % 68) - y) * v;
        hat += circ(x, y, 5.2, v > 0.5 ? "#fff" : m > 0.5 ? BL : "#7fa6ee", BL, 1.4);
      }
      const fire = [0, 1, 2].map((i) => { const x = 56 + i * 25, h = 15 + 4 * Math.sin(t * 60 + i * 2); return `<path d="M${x - 7} 246Q${x - 8} ${n2(246 - h * 0.6)} ${x} ${n2(246 - h)}Q${x + 8} ${n2(246 - h * 0.6)} ${x + 7} 246Z" fill="${CO}"/>`; }).join("");
      const cup = (melt > 0 ? rect(bx + 2, lvl, bw - 4, by + bh - lvl - 2, "rgba(47,107,219,.10)") : "") + `<path d="M${bx} ${by}V${by + bh}H${bx + bw}V${by}" fill="none" stroke="${INK}" stroke-width="2"/>` + col(bx - 8, by + bh + 4, bx + bw + 8, by + bh + 4, INK, 2.4);
      // Bên phải: đồ thị nhiệt độ theo thời gian
      const gx = 196, gy = 214, w = 160, X = (q) => gx + q * w, Y = (v) => gy - 26 - v * 1.28;
      const pts = [[0, -20], [T1, 0], [T2, 0], [T3, 100], [1, 100]], path = (P) => "M" + P.map(([a, b]) => `${n2(X(a))} ${n2(Y(b))}`).join("L");
      const gone = pts.filter(([a]) => a < t).concat([[t, T]]);
      const g = axes(gx, gy, 172, 192, "thời gian", "nhiệt độ") + [0, 100].map((v) => col(gx, Y(v), X(1), Y(v), RL, 1, "3 4") + tx(gx - 6, Y(v) + 4, v, "dg", "end")).join("")
        + `<path d="${path(pts)}" fill="none" stroke="${BLs}" stroke-width="2.4"/><path d="${path(gone)}" fill="none" stroke="${BL}" stroke-width="2.8" stroke-linejoin="round"/>` + circ(X(t), Y(T), 5.5, CO, "#fff", 2)
        + tx(X(0.2), Y(0) - 9, "đang tan", "sm") + tx(X((T3 + 1) / 2), Y(100) - 9, "đang sôi", "sm");
      const st = t < T1 ? ["thể rắn", "Nước đá còn lạnh dưới 0 °C: các hạt xếp sát nhau, có trật tự, chỉ rung tại chỗ."]
        : t <= T2 ? ["thể rắn và thể lỏng", `Đang <b>nóng chảy</b> ở 0 °C. Vẫn đun mà nhiệt độ đứng yên: nhiệt dùng để phá trật tự của các hạt, chưa làm nước nóng lên.`]
        : t < T3 ? ["thể lỏng", "Nước lỏng nóng dần. Các hạt vẫn gần nhau nhưng trượt lên nhau được nên nước chảy và có hình dạng của cốc."]
        : ["thể lỏng và thể hơi", `Đang <b>sôi</b> ở 100 °C, nhiệt độ lại đứng yên. Các hạt tách hẳn khỏi nhau, bay lên thành hơi nước.`];
      const on = t > T1 && t < T2;
      return { svg: fire + cup + hat + g, top: row([`Nhiệt độ ${tex(dec(T, 0))}${oC}`, "fA"], [`Nước ở ${st[0]}`]), note: st[1], done: on, ok: "Đang tan thì nhiệt độ giữ nguyên ở 0 °C." };
    },
  });

  /* Trái Đất và bầu trời: các hình dạng nhìn thấy của Mặt Trăng */
  const EA = [128, 140], RO = 88;
  const phase = (e) => (e < 10 || e > 350 ? "không trăng" : e < 82 || e > 278 ? "trăng lưỡi liềm" : e <= 98 || e >= 262 ? "trăng bán nguyệt" : e < 172 || e > 188 ? "trăng khuyết" : "trăng tròn");
  add({
    id: "mattrang", tab: "Mặt Trăng", title: "Vì sao Mặt Trăng lúc tròn lúc khuyết?", grade: 6, topic: "Trái Đất và bầu trời", les: { 6: [53] }, step: 12,
    state: () => ({ e: 45 }), // góc giữa hướng Mặt Trời và hướng Mặt Trăng, nhìn từ Trái Đất
    goal: () => `Kéo Mặt Trăng tới vị trí ta thấy trăng tròn.`,
    handles: [{ k: "M", label: (s) => `Mặt Trăng, đang thấy ${phase(s.e)}` }],
    pos: (s) => { const a = ((180 + s.e) * Math.PI) / 180; return [EA[0] + RO * Math.cos(a), fl(EA[1]) + RO * Math.sin(a)]; },
    move(s, k, x, y) { const a = (Math.atan2(y - fl(EA[1]), x - EA[0]) * 180) / Math.PI, e = (((snap(a - 180, 7.5) % 360) + 360) % 360); if (e === s.e) return false; s.e = e; return true; },
    draw(s) {
      const e = s.e, a = ((180 + e) * Math.PI) / 180, mx = EA[0] + RO * Math.cos(a), my = EA[1] - RO * Math.sin(a);
      let rays = ""; for (let i = 0; i < 6; i++) rays += arrow(2, 32 + i * 43, 26, 32 + i * 43, YE, 2.4);
      const half = (x, y, r, dark) => circ(x, y, r, dark) + `<path d="M${n2(x)} ${n2(y - r)}A${r} ${r} 0 0 0 ${n2(x)} ${n2(y + r)}Z" fill="#fff6d8"/>` + circ(x, y, r, "none", INK, 1.4);
      const space = rect(0, 0, 244, H, "#eef2fa") + rays + `<circle cx="${EA[0]}" cy="${EA[1]}" r="${RO}" fill="none" stroke="${MU}" stroke-width="1.2" stroke-dasharray="4 5"/>` + half(EA[0], EA[1], 19, "#5b86d6") + tx(EA[0], EA[1] + 36, "Trái Đất", "sm")
        + half(mx, my, 13, "#5d697d") + tx(6, 20, "Ánh sáng Mặt Trời", "sm", "start");
      // Hình nhìn từ Trái Đất (Bắc bán cầu): nửa đầu tháng sáng bên phải
      const r = 40, cx = 309, cy = 116, c = Math.cos((e * Math.PI) / 180), wax = e <= 180, rx = n2(Math.abs(c) * r);
      const side = wax ? 1 : 0, back = c > 0 ? 1 - side : side;
      const lit = `<path d="M${cx} ${cy - r}A${r} ${r} 0 0 ${side} ${cx} ${cy + r}A${rx} ${r} 0 0 ${back} ${cx} ${cy - r}Z" fill="#fff1b8"/>`;
      const d = Math.max(1, Math.round((e / 360) * 29.5)), ten = phase(e)[0].toUpperCase() + phase(e).slice(1);
      const view = rect(244, 0, 130, H, INK) + circ(cx, cy, r, "#2b3a5c") + lit
        + `<g class="onk">${tx(cx, 40, "Nhìn từ Trái Đất", "sm", "middle", "#fff") + tx(cx, 188, ten, "sm hl", "middle", "#fff1b8") + tx(cx, 209, d <= 10 ? `khoảng mùng ${d}` : `khoảng ngày ${d}`, "sm", "middle", "#fff")}</g>`;
      return {
        svg: space + view, top: row([`Thấy <b>${phase(e)}</b>`, "fA"]),
        note: `Mặt Trời luôn chiếu sáng một nửa Mặt Trăng. Mặt Trăng quay quanh Trái Đất nên ta thấy phần sáng đó nhiều hay ít khác nhau: ${e === 180 ? "lúc này Mặt Trăng ở phía đối diện Mặt Trời, cả nửa sáng quay về phía ta" : phase(e) === "không trăng" ? "lúc này nửa sáng quay hẳn về phía Mặt Trời, ta không thấy gì" : wax ? "đang tròn dần, phần sáng ở bên phải" : "đang khuyết dần, phần sáng ở bên trái"}. Cả vòng mất khoảng một tháng âm lịch.`,
        done: e === 180, ok: "Trăng tròn khi Trái Đất nằm giữa Mặt Trời và Mặt Trăng.",
      };
    },
  });

  /* Tế bào: sự phân chia tế bào */
  add({
    id: "phanchia", tab: "Tế bào phân chia", title: "Một tế bào phân chia thành bao nhiêu?", grade: 6, topic: "Tế bào", les: { 6: [20] },
    state: () => ({ n: 1 }),
    goal: () => `Phân chia liên tiếp mấy lần thì được 32 tế bào?`,
    ctrls: [{ type: "range", id: "n", label: "Số lần", words: true, aria: "Số lần phân chia", min: 0, max: 7, step: 1 }],
    draw(s) {
      const N = 2 ** s.n, r = Math.min(46, (104 / Math.sqrt(N)) * 0.78), cells = [];
      for (let i = 0; i < N; i++) { const d = N === 1 ? 0 : Math.sqrt((i + 0.5) / N) * (118 - r), a = i * 2.39996; cells.push([187 + d * 1.35 * Math.cos(a), 136 + d * Math.sin(a)]); }
      const svg = cells.map(([x, y]) => circ(x, y, r, GRNs, GRN, 1.8) + circ(x, y, r * 0.36, "#8b6bd0") + circ(x + r * 0.08, y - r * 0.06, r * 0.13, "#4c3391")).join("");
      return {
        svg, top: row([`${tex(`2^{${s.n}} = ${N}`)} tế bào`, "fA"]),
        note: s.n ? `Mỗi lần phân chia, một tế bào mẹ tách thành hai tế bào con, số tế bào gấp đôi: ${nw(tex(Array.from({ length: s.n + 1 }, (_, i) => 2 ** i).join(R` \to `)))}. Nhờ lớn lên và phân chia, cơ thể lớn thêm và thay được tế bào già, chết.` : `Bắt đầu từ một tế bào. Kéo thanh trượt để nó phân chia.`,
        done: N === 32, ok: `${tex("2^5 = 32")}, vậy là 5 lần.`,
      };
    },
  });

  /* ================= LỚP 7 ================= */

  /* Mô hình nguyên tử của 20 nguyên tố đầu */
  const EL = "H Hydrogen 1|He Helium 4|Li Lithium 7|Be Beryllium 9|B Boron 11|C Carbon 12|N Nitrogen 14|O Oxygen 16|F Fluorine 19|Ne Neon 20|Na Sodium 23|Mg Magnesium 24|Al Aluminium 27|Si Silicon 28|P Phosphorus 31|S Sulfur 32|Cl Chlorine 35,5|Ar Argon 40|K Potassium 39|Ca Calcium 40".split("|").map((x) => x.split(" "));
  const shells = (Z) => { const o = []; for (const c of [2, 8, 8, 8]) { if (Z <= 0) break; o.push(Math.min(c, Z)); Z -= c; } return o; };
  const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  add({
    id: "nguyentu", tab: "Nguyên tử", title: "Xếp electron vào các lớp", grade: 7, topic: "Nguyên tử. Sơ lược về bảng tuần hoàn các nguyên tố hoá học", les: { 7: [2, 3, 4] },
    state: () => ({ Z: 8 }),
    goal: () => `Tìm nguyên tố có 3 lớp electron và 7 electron ở lớp ngoài cùng.`,
    ctrls: [{ type: "range", id: "Z", label: "Số proton", words: true, aria: "Số proton", min: 1, max: 20, step: 1 }],
    draw(s) {
      const [sym, name, ma] = EL[s.Z - 1], sh = shells(s.Z), out = sh[sh.length - 1], cx = 128, cy = 136;
      let svg = "";
      sh.forEach((n, i) => {
        const r = 46 + i * 25, last = i === sh.length - 1;
        svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${last ? BL : RL}" stroke-width="1.6"/>`;
        for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (2 * Math.PI * k) / n; svg += circ(cx + r * Math.cos(a), cy + r * Math.sin(a), 5.4, last ? BL : "#7fa6ee", "#fff", 1.5); }
      });
      svg += circ(cx, cy, 25, COs, CO, 2) + tx(cx, cy + 6, `+${s.Z}`, "dg", "middle", "#b4401a");
      svg += rect(270, 62, 88, 104, "#fff", INK, 6) + tx(280, 82, s.Z, "dg", "start") + `<text x="314" y="124" text-anchor="middle" style="font:600 36px var(--sans);fill:${INK}">${sym}</text>` + tx(314, 145, name, "sm") + tx(314, 160, ma, "dg");
      const grp = s.Z === 2 ? 8 : out, noble = s.Z === 2 || out === 8;
      return {
        svg, top: row([`${s.Z} proton, ${s.Z} electron`], [`lớp ngoài cùng ${out} electron`, "fP"]),
        note: `Các lớp có lần lượt ${nw(sh.join(", "))} electron. Số lớp electron bằng số thứ tự chu kì, số electron lớp ngoài cùng bằng số thứ tự nhóm A: ${name} ở <b>chu kì ${sh.length}, nhóm ${ROMAN[grp]}A</b>${s.Z === 2 ? " (Helium là ngoại lệ: chỉ có 2 electron nhưng xếp cùng nhóm khí hiếm)" : ""}.${noble ? " Lớp ngoài cùng đã đủ nên đây là khí hiếm, rất ít phản ứng." : ""}`,
        done: s.Z === 17, ok: `Chlorine: ${tex("2 + 8 + 7 = 17")} electron.`,
      };
    },
  });

  /* Lập công thức hoá học theo hoá trị */
  const KL = { Na: [1, "Sodium"], Ca: [2, "Calcium"], Al: [3, "Aluminium"] }, PK = { Cl: [1, "chloride"], O: [2, "oxide"] };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  add({
    id: "hoatri", tab: "Hoá trị", title: "Lập công thức hoá học theo hoá trị", grade: 7, topic: "Phân tử. Liên kết hoá học", les: { 7: [7] },
    state: () => ({ A: "Al", B: "O", x: 1, y: 1 }),
    goal: () => `Chỉnh ${tex("x")}, ${tex("y")} để hai hàng dài bằng nhau, với số nhỏ nhất có thể.`,
    ctrls: [
      { type: "seg", id: "A", label: "Nguyên tố thứ nhất", title: "Kim loại", options: [["Na", "Na (I)"], ["Ca", "Ca (II)"], ["Al", "Al (III)"]] },
      { type: "seg", id: "B", label: "Nguyên tố thứ hai", title: "Phi kim", options: [["Cl", "Cl (I)"], ["O", "O (II)"]] },
      { type: "range", id: "x", label: "x", aria: "Số nguyên tử kim loại", min: 1, max: 4, step: 1 }, { type: "range", id: "y", label: "y", aria: "Số nguyên tử phi kim", min: 1, max: 6, step: 1 }],
    draw(s) {
      const a = KL[s.A][0], b = PK[s.B][0], U = 28, x0 = 19, eq = s.x * a === s.y * b, min = gcd(s.x, s.y) === 1;
      const bar = (n, v, sym, y, f, st) => { let o = ""; for (let i = 0; i < n; i++) { const X = x0 + i * v * U; o += rect(X + 1, y, v * U - 2, 46, f, st, 7) + tx(X + (v * U) / 2, y + 29, sym, "dg"); for (let k = 0; k < v; k++) o += circ(X + (k + 0.5) * U, f === COs ? y + 46 : y, 4, st); } return o; };
      const la = s.x * a * U, lb = s.y * b * U;
      const svg = tx(x0, 40, `${s.x} nguyên tử ${s.A}, mỗi nguyên tử hoá trị ${ROMAN[a]}`, "sm", "start") + bar(s.x, a, s.A, 50, COs, CO) + bar(s.y, b, s.B, 128, BLs, BL)
        + tx(x0, 196, `${s.y} nguyên tử ${s.B}, mỗi nguyên tử hoá trị ${ROMAN[b]}`, "sm", "start")
        + Array.from({ length: Math.min(s.x * a, s.y * b) }, (_, i) => col(x0 + (i + 0.5) * U, 98, x0 + (i + 0.5) * U, 126, INK, 1.6)).join("")
        + (eq ? col(x0 + la, 44, x0 + la, 180, GRN, 2, "5 4") : col(x0 + la, 44, x0 + la, 102, CO, 1.6, "4 4") + col(x0 + lb, 122, x0 + lb, 180, BL, 1.6, "4 4"));
      const f = `${s.A}${s.x > 1 ? s.x : ""}${s.B}${s.y > 1 ? s.y : ""}`, rule = nw(tex(`${s.x} \\cdot ${a} ${eq ? "=" : "\\ne"} ${s.y} \\cdot ${b}`));
      return {
        svg, top: row([`${tex(`x \\cdot ${a} = ${s.x * a}`)}`, "fA"], [`${tex(`y \\cdot ${b} = ${s.y * b}`)}`, "fP"]),
        note: eq ? (min ? `Quy tắc hoá trị đúng: ${rule}. Công thức là ${nw(tex(`\\ce{${f}}`))}, tên gọi ${KL[s.A][1]} ${PK[s.B][1]}.` : `Bằng nhau rồi: ${rule}, nhưng công thức hoá học lấy số nguyên tử nhỏ nhất. Chia cả hai số cho ${gcd(s.x, s.y)}.`)
          : `${rule}: còn hoá trị chưa có liên kết. Tích của chỉ số và hoá trị hai bên phải bằng nhau.`,
        done: eq && min, ok: `Đúng: ${tex(`\\ce{${f}}`)}.`,
      };
    },
  });

  /* Tốc độ: đồ thị quãng đường – thời gian */
  const GX = 46, GY = 236, KT = 76, KS = 1.22; // gốc đồ thị; điểm ảnh cho 1 giờ và 1 km
  add({
    id: "dothist", tab: "Đồ thị s – t", title: "Đọc đồ thị quãng đường, thời gian", grade: 7, topic: "Tốc độ", les: { 7: [8, 10] }, step: 38,
    state: () => ({ A: [1, 40], B: [2, 60], C: [3.5, 120] }),
    goal: () => `Kéo để xe đứng nghỉ ở đoạn AB, rồi chạy 60 km/h ở đoạn BC.`,
    handles: ["A", "B", "C"].map((k) => ({ k, label: (s) => `Điểm ${k}: ${plain(s[k][0])} giờ, ${s[k][1]} kilômét` })),
    pos: (s, k) => [GX + s[k][0] * KT, fl(GY - s[k][1] * KS)],
    move(s, k, x, y) {
      const lo = { A: [0, 0], B: s.A, C: s.B }[k], hi = { A: s.B, B: s.C, C: [4.5, 170] }[k];
      const t = clamp(snap((x - GX) / KT, 0.5), lo[0] + 0.5, k === "C" ? 4 : hi[0] - 0.5), d = clamp(snap((GY - fl(y)) / KS, 10), lo[1], k === "C" ? 160 : hi[1]);
      if (t === s[k][0] && d === s[k][1]) return false; s[k] = [t, d]; return true;
    },
    draw(s) {
      const P = [[0, 0], s.A, s.B, s.C], X = (t) => GX + t * KT, Y = (d) => GY - d * KS;
      let g = "";
      for (let t = 0.5; t <= 4; t += 0.5) g += col(X(t), GY, X(t), 34, "#eaeef4", 1);
      for (let d = 20; d <= 160; d += 20) g += col(GX, Y(d), X(4), Y(d), "#eaeef4", 1) + (d % 40 ? "" : tx(GX - 6, Y(d) + 4, d, "dg", "end"));
      for (let t = 1; t <= 4; t++) g += tx(X(t), GY + 16, t);
      g += axes(GX, GY, 320, 216, "t (h)", "s (km)");
      const C = [BL, CO, GRN], v = [0, 1, 2].map((i) => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
      const seg = [0, 1, 2].map((i) => col(X(P[i][0]), Y(P[i][1]), X(P[i + 1][0]), Y(P[i + 1][1]), C[i], 3.2)).join("");
      const nm = ["O", "A", "B", "C"].map((n, i) => (i ? tx(X(P[i][0]) - 4, Y(P[i][1]) - 14, n, "nm") : "")).join("");
      const say = (i, a, b) => `<span class="eq" style="color:${["var(--plot-1)", "var(--pri-ink)", GRN][i]}">${a}${b}: ${v[i] ? tex(dec(v[i], 1)) + " km/h" : "đứng yên"}</span>`;
      return {
        svg: g + seg + nm, top: say(0, "O", "A") + say(1, "A", "B") + say(2, "B", "C"),
        note: `Đoạn BC: tốc độ ${nw(tex(R`v = \dfrac{s}{t} = \dfrac{${s.C[1]} - ${s.B[1]}}{${dec(s.C[0])} - ${dec(s.B[0])}} ${eqv(v[2], 1)}`) + " km/h")}. Đường càng dốc thì đi càng nhanh; đoạn nằm ngang nghĩa là quãng đường không đổi, xe đang dừng.`,
        done: v[1] === 0 && v[2] === 60, ok: "Nằm ngang là nghỉ, còn BC đi 60 km mỗi giờ.",
      };
    },
  });

  /* Âm thanh: độ to và độ cao */
  let AC;
  const beep = (s) => {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume && AC.resume();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime, v = 0.03 * s.A;
      o.type = "sine"; o.frequency.value = s.f; o.connect(g); g.connect(AC.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.04); g.gain.setValueAtTime(v, t + 0.9); g.gain.linearRampToValueAtTime(0, t + 1.05);
      o.start(t); o.stop(t + 1.1);
    } catch {}
  };
  add({
    id: "songam", tab: "Sóng âm", title: "Âm to hay nhỏ, cao hay thấp?", grade: 7, topic: "Âm thanh", les: { 7: [12, 13] },
    state: () => ({ A: 2, f: 200 }),
    goal: () => `Lúc đầu là 200 Hz. Tạo một âm có tần số gấp đôi và nghe to hơn.`,
    ctrls: [{ type: "range", id: "A", label: "Biên độ", words: true, aria: "Biên độ", min: 1, max: 5, step: 1 }, { type: "range", id: "f", label: "Tần số", words: true, aria: "Tần số (Hz)", min: 100, max: 1000, step: 50 }, { type: "act", id: "nghe", label: "Nghe thử", run: beep }],
    draw(s) {
      const x0 = 22, w = 330, cy = 142, k = 17; let d = "";
      for (let i = 0; i <= w; i += 1.5) d += `${i ? "L" : "M"}${n2(x0 + i)} ${n2(cy - s.A * k * Math.sin((2 * Math.PI * s.f * i) / w / 100))}`; // cả khung là 10 ms
      const T = Math.min(w, (w * 100) / s.f);
      const svg = rect(x0, cy - 98, w, 196, "#f7f9fd", RL, 6, 1) + col(x0, cy, x0 + w, cy, MU, 1) + `<path d="${d}" fill="none" stroke="${BL}" stroke-width="2.4" stroke-linejoin="round"/>`
        + arrow(x0 + T / 4, cy, x0 + T / 4, cy - s.A * k, CO, 2) + tx(x0 + w, cy + 114, "thời gian, cả khung dài 0,01 s", "sm", "end")
        + (T < w - 4 ? col(x0, cy + 90, x0 + T, cy + 90, GRN, 2.4) + col(x0, cy + 84, x0, cy + 96, GRN, 2) + col(x0 + T, cy + 84, x0 + T, cy + 96, GRN, 2) + tx(x0 + T + 6, cy + 94, "một dao động", "sm", "start") : "");
      return {
        svg, top: row([`tần số ${tex(String(s.f))} Hz`, "fP"], [`biên độ ${tex(String(s.A))} ô`, "fA"]),
        note: `Tần số ${tex(String(s.f))} Hz là ${tex(String(s.f))} dao động mỗi giây; tần số càng lớn thì âm càng <b>cao</b>. Biên độ càng lớn thì âm càng <b>to</b>, còn độ cao không đổi. Tai người nghe được từ 20 Hz tới 20 000 Hz.`,
        done: s.f === 400 && s.A > 2, ok: "400 Hz với biên độ lớn hơn: cao hơn và to hơn. Bấm Nghe thử để kiểm tra.",
      };
    },
  });

  /* Ánh sáng: định luật phản xạ */
  const MI = [187, 216];
  add({
    id: "phanxa", tab: "Phản xạ", title: "Định luật phản xạ ánh sáng", grade: 7, topic: "Ánh sáng", les: { 7: [16] }, step: 8,
    state: () => ({ i: 35 }),
    goal: () => `Kéo S để tia tới hợp với mặt gương góc 30°. Góc phản xạ khi đó bằng bao nhiêu?`,
    handles: [{ k: "S", label: (s) => `Nguồn sáng S, góc tới ${s.i} độ` }],
    pos: (s) => { const a = (s.i * Math.PI) / 180; return [MI[0] - 168 * Math.sin(a), fl(MI[1]) + 168 * Math.cos(a)]; },
    move(s, k, x, y) { const i = clamp(Math.round((Math.atan2(MI[0] - x, Math.max(1, y - fl(MI[1]))) * 180) / Math.PI), 5, 80); if (i === s.i) return false; s.i = i; return true; },
    draw(s) {
      const a = (s.i * Math.PI) / 180, [x, y] = MI, L = 168, sx = x - L * Math.sin(a), sy = y - L * Math.cos(a), rx = 2 * x - sx;
      let hatch = ""; for (let k = 20; k < 356; k += 11) hatch += col(k, y + 10, k + 8, y + 2, MU, 1);
      const arc = (r, d, st) => { const ex = x + d * r * Math.sin(a), ey = y - r * Math.cos(a); return `<path d="M${x} ${y}V${y - r}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${n2(ex)} ${n2(ey)}Z" fill="${st}"/>`; };
      const lab = (d, r, t, c) => tx(x + d * r * Math.sin(a / 2), y - r * Math.cos(a / 2) + 5, t, "dg", "middle", c);
      const svg = arc(46, -1, "rgba(242,107,58,.35)") + arc(46, 1, "rgba(47,107,219,.3)") + col(14, y, 360, y, INK, 3) + hatch + col(x, y, x, 30, MU, 1.3, "5 4") + tx(x + 6, 26, "pháp tuyến", "sm", "start")
        + arrow(sx, sy, x, y, CO, 2.6, true) + arrow(x, y, rx, sy, BL, 2.6, true) + lab(-1, 64, "i", "#b4401a") + lab(1, 64, "i′", BL) + tx(x, y + 26, "I", "nm") + tx(sx - 4, sy - 14, "S", "nm") + tx(rx + 4, sy - 8, "R", "nm");
      return {
        svg, top: row([`góc tới ${tex(`i = ${s.i}^\\circ`)}`, "fA"], [`góc phản xạ ${tex(`i' = ${s.i}^\\circ`)}`, "fP"]),
        note: `Góc tới và góc phản xạ đều tính với <b>pháp tuyến</b>, không tính với mặt gương. Tia tới hợp với gương góc ${nw(tex(`90^\\circ - ${s.i}^\\circ = ${90 - s.i}^\\circ`))}. Kéo S đi đâu thì ${nw(tex("i' = i"))} vẫn đúng.`,
        done: s.i === 60, ok: `Hợp với gương 30° thì ${tex(R`i = 60^\circ`)}, nên ${tex(R`i' = 60^\circ`)}.`,
      };
    },
  });

  /* Ánh sáng: ảnh qua gương phẳng */
  addFig({
    subj: "khtn", id: "guongphang", tab: "Gương phẳng", title: "Ảnh của vật qua gương phẳng", grade: 7, topic: "Ánh sáng", les: { 7: [17] },
    view: { x0: -7, y1: 5.05, u: 26.7 }, bg: "grid", step: 1,
    state: () => ({ A: [-3, -2], B: [-2, 2] }),
    goal: () => `Kéo cả hai đầu mũi tên để A cách ảnh A′ của nó đúng 10 ô.`,
    handles: ["A", "B"].map((k) => ({ k, label: (s) => `Điểm ${k}, cách gương ${plain(-s[k][0])} ô` })),
    pos: (s, k) => s[k],
    move(s, k, x, y) { const N = [clamp(snap(x, 0.5), -6, -0.5), clamp(snap(y, 0.5), -4, 4)], o = s[k === "A" ? "B" : "A"]; if (Math.hypot(N[0] - o[0], N[1] - o[1]) < 1 || (N[0] === s[k][0] && N[1] === s[k][1])) return false; s[k] = N; return true; },
    draw(s, p) {
      const { A, B } = s, m = ([x, y]) => [-x, y], A1 = m(A), B1 = m(B), O = [0, 5.05], Q = [0, -5.05];
      const ar = (P, T, st, dash) => arrow(p.X(P[0]), p.Y(P[1]), p.X(T[0]), p.Y(T[1]), st, 3) + (dash ? "" : "");
      let hatch = ""; for (let y = -5; y < 5.2; y += 0.45) hatch += p.seg([0.06, y], [0.36, y + 0.3], "tk");
      const svg = p.seg(A, A1, "pj") + p.seg(B, B1, "ds") + p.seg(O, Q, "ln") + hatch + p.right([0, 5], [0, A[1]], A) + p.tick(A, [0, A[1]], 1) + p.tick([0, A[1]], A1, 1)
        + ar(A, B, CO) + `<g opacity=".55">${ar(A1, B1, BL)}</g>` + p.text(A, "A", 0, 24) + p.text(B, "B", 0, -13) + p.text(A1, "A′", 4, 24) + p.text(B1, "B′", 4, -13) + p.text([0, 4.5], "gương", -26, 0, "sm");
      const h = Math.hypot(A[0] - B[0], A[1] - B[1]), d = -A[0];
      return {
        svg, top: row([`A cách gương ${tex(dec(d))} ô`, "fA"], [`${tex(`AA' = ${dec(2 * d)}`)} ô`, "fP"]),
        note: `Ảnh đối xứng với vật qua gương nên ${nw(tex(`AA' = 2 \\cdot ${dec(d)} = ${dec(2 * d)}`) + " ô")}, và cao đúng bằng vật: ${nw(tex(`A'B' = AB ${eqv(h)}`) + " ô")}. Đây là ảnh ảo, không hứng được trên màn chắn.`,
        done: d === 5, ok: "Vật cách gương 5 ô thì ảnh cũng cách gương 5 ô.",
      };
    },
  });

  /* ================= LỚP 8 ================= */

  /* Cân bằng phương trình hoá học */
  const AT = { H: ["#fff", INK], O: ["#f4a08a", "#b4401a"], N: ["#a9c3f2", BL], Al: ["#c8d0dc", MU] };
  const RX = {
    h2o: { l: [["H2", { H: 2 }], ["O2", { O: 2 }]], r: ["H2O", { H: 2, O: 1 }], ten: "Đốt hydrogen", sol: [2, 1, 2] },
    nh3: { l: [["N2", { N: 2 }], ["H2", { H: 2 }]], r: ["NH3", { N: 1, H: 3 }], ten: "Tạo ammonia", sol: [1, 3, 2] },
    al2o3: { l: [["Al", { Al: 1 }], ["O2", { O: 2 }]], r: ["Al2O3", { Al: 2, O: 3 }], ten: "Đốt nhôm", sol: [4, 3, 2] },
  };
  // Vẽ một phân tử quanh (x, y)
  const SHAPE = {
    H2: [["H", -7, 0], ["H", 7, 0]], O2: [["O", -8, 0], ["O", 8, 0]], N2: [["N", -8, 0], ["N", 8, 0]], Al: [["Al", 0, 0]],
    H2O: [["H", -11, 6], ["H", 11, 6], ["O", 0, -2]], NH3: [["H", -12, 5], ["H", 12, 5], ["H", 0, 12], ["N", 0, -2]], Al2O3: [["O", -20, 5], ["Al", -10, -4], ["O", 0, 5], ["Al", 10, -4], ["O", 20, 5]],
  };
  const mol = (f, x, y) => SHAPE[f].map(([e, dx, dy]) => circ(x + dx, y + dy, e === "H" ? 6.5 : 9.5, AT[e][0], AT[e][1], 1.5) + (e === "H" ? "" : `<text x="${n2(x + dx)}" y="${n2(y + dy + 3.4)}" text-anchor="middle" style="font:600 9.5px var(--sans);fill:${INK}">${e}</text>`)).join("");
  add({
    id: "canbang", tab: "Cân bằng PTHH", title: "Cân bằng phương trình hoá học", grade: 8, topic: "Phản ứng hoá học", les: { 8: [5, 6] },
    state: () => ({ r: "h2o", a: 1, b: 1, c: 1 }),
    goal: () => `Chỉnh ba hệ số để số nguyên tử mỗi nguyên tố ở hai bên bằng nhau.`,
    ctrls: [{ type: "seg", id: "r", label: "Phản ứng", options: Object.entries(RX).map(([k, v]) => [k, v.ten]) },
      { type: "range", id: "a", label: "Hệ số 1", words: true, aria: "Hệ số của chất phản ứng thứ nhất", min: 1, max: 4, step: 1 }, { type: "range", id: "b", label: "Hệ số 2", words: true, aria: "Hệ số của chất phản ứng thứ hai", min: 1, max: 4, step: 1 }, { type: "range", id: "c", label: "Hệ số 3", words: true, aria: "Hệ số của sản phẩm", min: 1, max: 4, step: 1 }],
    draw(s) {
      const x = RX[s.r], [[fa, ca], [fb, cb]] = x.l, [fc, cc] = x.r, els = Object.keys(cc), L = (e) => s.a * (ca[e] || 0) + s.b * (cb[e] || 0), Rr = (e) => s.c * cc[e];
      const ok = els.every((e) => L(e) === Rr(e)), min = gcd(gcd(s.a, s.b), s.c) === 1, stack = (f, n, X) => Array.from({ length: n }, (_, i) => mol(f, X, 34 + i * 40)).join("");
      const svg = rect(8, 8, 196, 170, "#f7f9fd", RL, 8, 1) + rect(242, 8, 124, 170, "#f7f9fd", RL, 8, 1) + stack(fa, s.a, 58) + stack(fb, s.b, 152) + tx(105, 98, "+", "big") + arrow(209, 93, 237, 93, INK, 2.2) + stack(fc, s.c, 304)
        + els.map((e, i) => { const y = 206 + i * 32, same = L(e) === Rr(e), c = same ? GRN : "#cc3232"; return tx(18, y + 5, e, "dg", "start") + rect(48, y - 9, L(e) * 12, 18, same ? GRNs : "#f8cfcf", c, 3, 1.2) + tx(56 + L(e) * 12, y + 5, L(e), "dg", "start", c) + rect(242, y - 9, Rr(e) * 8, 18, same ? GRNs : "#f8cfcf", c, 3, 1.2) + tx(250 + Rr(e) * 8, y + 5, Rr(e), "dg", "start", c); }).join("");
      const co = (n) => (n > 1 ? n : ""), eqn = `\\ce{${co(s.a)}${fa} + ${co(s.b)}${fb} -> ${co(s.c)}${fc}}`, bad = els.filter((e) => L(e) !== Rr(e));
      return {
        svg, top: row([tex(eqn)]),
        note: ok ? (min ? `Hai bên đều có ${els.map((e) => `${L(e)} nguyên tử ${e}`).join(" và ")}. Nguyên tử chỉ ghép lại theo cách khác, không mất đi, nên tổng khối lượng được bảo toàn.` : `Đã bằng nhau nhưng các hệ số còn chia được cho ${gcd(gcd(s.a, s.b), s.c)}. Hãy đưa về bộ số nguyên nhỏ nhất.`)
          : `Chưa cân bằng: ${bad.map((e) => `${e} bên trái ${L(e)}, bên phải ${Rr(e)}`).join("; ")}. Chỉ được đổi <b>hệ số</b> đứng trước công thức, không được đổi chỉ số trong công thức.`,
        done: ok && min, ok: `Cân bằng rồi: ${tex(eqn)}.`,
      };
    },
  });

  /* Thang pH */
  const PHC = ["#d7263d", "#e2492f", "#ee6c2b", "#f48f2a", "#f6b02c", "#f3d13c", "#c9d844", "#7cc04b", "#3fa66b", "#2a8f8c", "#2b75a9", "#2f5bb0", "#3f45a3", "#4d3591", "#4b2478"];
  const STUFF = [[0, "dung dịch HCl 1 M"], [1.5, "dịch dạ dày"], [2.5, "nước chanh"], [3, "giấm ăn"], [4.5, "cà chua"], [5.5, "nước mưa"], [6.5, "sữa tươi"], [7, "nước tinh khiết"], [8, "nước biển"], [9, "dung dịch baking soda"], [10, "nước xà phòng"], [12, "nước vôi trong"], [13.5, "dung dịch NaOH loãng"]];
  add({
    id: "thangph", tab: "Thang pH", title: "Thang pH và giấy quỳ tím", grade: 8, topic: "Một số hợp chất thông dụng", les: { 8: [8, 9] }, step: 12,
    state: () => ({ v: 3 }),
    goal: () => `Tìm một dung dịch vừa làm quỳ tím hoá xanh, vừa làm phenolphthalein hoá hồng.`,
    handles: [{ k: "v", label: (s) => `pH bằng ${plain(s.v)}` }],
    pos: (s) => [19 + s.v * 24, fl(62)],
    move(s, k, x) { const v = clamp(snap((x - 19) / 24, 0.5), 0, 14); if (v === s.v) return false; s.v = v; return true; },
    draw(s) {
      const v = s.v, c = PHC[Math.round(v)], near = STUFF.reduce((a, b) => (Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a));
      const quy = v < 5 ? ["#e0455a", "đỏ"] : v > 8 ? ["#3d5fc4", "xanh"] : ["#8d6bb8", "tím"], phe = v >= 8.5 ? ["#ee7bb0", "hồng"] : ["#fbfcff", "không màu"];
      let svg = PHC.map((f, i) => rect(7 + i * 24, 44, 24.4, 36, f) + tx(19 + i * 24, 98, i)).join("") + tx(8, 34, "acid mạnh dần", "sm", "start") + tx(366, 34, "base mạnh dần", "sm", "end") + tx(187, 34, "trung tính", "sm");
      const tube = (x, f, name, res, inner = "") => `<path d="M${x - 22} 130V212A22 22 0 0 0 ${x + 22} 212V130" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${x - 20.5} 158V212A20.5 20.5 0 0 0 ${x + 20.5} 212V158Z" fill="${f}" stroke="${RL}" stroke-width=".8"/>${inner}` + tx(x, 252, name, "sm") + tx(x, 266, res, "sm", "middle", INK);
      svg += tube(66, "#eef4ff", "giấy quỳ tím", quy[1], rect(60, 118, 12, 78, "#8d6bb8", "none", 1) + rect(60, 158, 12, 38, quy[0], "none", 1)) + tube(180, phe[0], "phenolphthalein", phe[1]) + tube(302, c, "chỉ thị vạn năng", `pH ${plain(v)}`);
      const kind = v < 7 ? "acid" : v > 7 ? "base" : "trung tính";
      return {
        svg, top: row([tex(`\\mathrm{pH} = ${dec(v)}`), "fA"], [`môi trường ${kind}`], [`gần với ${near[1]}`]),
        note: `${v < 7 ? "pH nhỏ hơn 7 là môi trường acid, pH càng nhỏ thì tính acid càng mạnh" : v > 7 ? "pH lớn hơn 7 là môi trường base, pH càng lớn thì tính base càng mạnh" : "pH bằng 7 là môi trường trung tính"}. ${quy[1] === "tím" ? "Quỳ tím chưa đổi màu rõ" : `Quỳ tím hoá ${quy[1]}`}; phenolphthalein ${phe[1] === "hồng" ? "chuyển hồng" : "không đổi màu"}.`,
        done: v >= 8.5, ok: "Đúng, đó là dung dịch base.",
      };
    },
  });

  /* Lực đẩy Archimedes */
  const LIQ = { dau: [800, "Dầu hoả", "#f6e3a8"], nuoc: [1000, "Nước", "#c9ddf9"], bien: [1030, "Nước biển", "#b5d3f5"] };
  add({
    id: "archimedes", tab: "Vật nổi, vật chìm", title: "Vì sao vật nổi hay chìm?", grade: 8, topic: "Khối lượng riêng và áp suất", les: { 8: [13, 17] },
    state: () => ({ D: 1200, q: "nuoc" }),
    goal: () => `Chỉnh khối lượng riêng để khối hộp nổi trên nước, chìm đúng một nửa.`,
    ctrls: [{ type: "seg", id: "q", label: "Chất lỏng", options: Object.entries(LIQ).map(([k, v]) => [k, v[1]]) }, { type: "range", id: "D", label: "D của vật", words: true, aria: "Khối lượng riêng của vật (kg/m³)", min: 200, max: 2000, step: 50 }],
    draw(s) {
      const [Dl, name, f] = LIQ[s.q], S = 76, top = 96, bot = 252, x = 86, frac = Math.min(1, s.D / Dl), sink = s.D > Dl + 1e-9;
      const y = sink ? bot - S - 2 : top - S * (1 - frac), P = s.D / 100, F = sink ? Dl / 100 : P, k = 4.4; // khối 1 dm³: P = 10 D V
      const cx = x + S / 2, cy = y + S / 2;
      const svg = rect(18, top, 222, bot - top, f) + `<path d="M18 60V${bot}H240V60" fill="none" stroke="${INK}" stroke-width="2.2"/>`
        + rect(x, y, S, S, s.D > 1500 ? "#b7bfcc" : s.D > 950 ? "#d9b48f" : "#efcf9f", INK, 3) + (frac < 1 ? col(18, top, x, top, BL, 1.6) + col(x + S, top, 240, top, BL, 1.6) + col(x, top, x + S, top, BL, 1.4, "4 4") : col(18, top, 240, top, BL, 1.6))
        + arrow(cx - 7, cy, cx - 7, cy + P * k, CO, 3) + arrow(cx + 7, cy, cx + 7, cy - F * k, BL, 3) + circ(cx - 7, cy, 3, INK) + circ(cx + 7, cy, 3, INK)
        + tx(256, 84, `Khối hộp 1 dm³`, "sm", "start") + rect(256, 102, 12, 12, CO, "none", 2) + tx(274, 113, `P = ${plain(P, 1)} N`, "dg", "start") + rect(256, 126, 12, 12, BL, "none", 2) + tx(274, 137, `F = ${plain(F, 1)} N`, "dg", "start") + tx(256, 168, `chìm ${Math.round(frac * 100)}% thể tích`, "sm", "start");
      return {
        svg, top: row([`vật ${tex(`D = ${s.D}`)} kg/m³`, "fA"], [`${name.toLowerCase()} ${tex(String(Dl))} kg/m³`, "fP"]),
        note: sink ? `Vật chìm: ngập hoàn toàn mà lực đẩy chỉ ${nw(tex(`F_A = 10 \\cdot ${Dl} \\cdot 0{,}001 = ${dec(F, 1)}`) + " N")}, nhỏ hơn trọng lượng ${nw(tex(`P = ${dec(P, 1)}`) + " N")}.`
          : s.D === Dl ? `Khối lượng riêng bằng nhau: ${nw(tex("F_A = P"))} khi vật vừa ngập hết, vật lơ lửng trong chất lỏng.`
          : `Vật nổi: chỉ cần ngập ${Math.round(frac * 100)}% là lực đẩy đã bằng trọng lượng, ${nw(tex(`F_A = P = ${dec(P, 1)}`) + " N")}. Phần chìm bằng ${nw(tex(R`\dfrac{${s.D}}{${Dl}}`))} thể tích vật.`,
        done: s.q === "nuoc" && s.D === 500, ok: `${tex(R`500 = \tfrac{1}{2} \cdot 1000`)}: nhẹ bằng nửa nước thì chìm một nửa.`,
      };
    },
  });

  /* Đòn bẩy, moment lực */
  add({
    id: "donbay", tab: "Đòn bẩy", title: "Đòn bẩy cân bằng khi nào?", grade: 8, topic: "Tác dụng làm quay của lực", les: { 8: [18, 19] }, step: 27,
    state: () => ({ l: 4, r: 4, a: 3, b: 2 }),
    goal: () => `Bên trái 3 quả, bên phải 2 quả. Kéo hai điểm treo để thanh nằm ngang.`,
    handles: [{ k: "l", label: (s) => `Điểm treo bên trái, cách trục ${s.l} đoạn` }, { k: "r", label: (s) => `Điểm treo bên phải, cách trục ${s.r} đoạn` }],
    ctrls: [{ type: "range", id: "a", label: "Bên trái", words: true, aria: "Số quả nặng bên trái", min: 1, max: 4, step: 1 }, { type: "range", id: "b", label: "Bên phải", words: true, aria: "Số quả nặng bên phải", min: 1, max: 4, step: 1 }],
    tilt: (s) => clamp((s.a * s.l - s.b * s.r) * 1.1, -9, 9),
    pos(s, k) { const t = (this.tilt(s) * Math.PI) / 180, d = (k === "l" ? -s.l : s.r) * 27; return [187 + d * Math.cos(t), fl(104) + d * Math.sin(t)]; },
    move(s, k, x) { const v = clamp(Math.round(((x - 187) / 27) * (k === "l" ? -1 : 1)), 1, 6); if (v === s[k]) return false; s[k] = v; return true; },
    draw(s) {
      const A = s.a * s.l, B = s.b * s.r, ang = this.tilt(s), t = (ang * Math.PI) / 180, at = (d) => [187 + d * 27 * Math.cos(t), 104 - d * 27 * Math.sin(t)];
      let beam = `<g transform="rotate(${n2(-ang)} 187 104)">${rect(187 - 172, 98, 344, 12, "#efcf9f", INK, 3)}`;
      for (let i = -6; i <= 6; i++) if (i) beam += col(187 + i * 27, 98, 187 + i * 27, 110, INK, 1.1) + tx(187 + i * 27, 91, Math.abs(i));
      beam += "</g>";
      const hang = (d, n, f, st) => { const [x, y] = at(d); let o = col(x, y, x, y + 22, INK, 1.4); for (let i = 0; i < n; i++) o += rect(x - 13, y + 22 + i * 19, 26, 17, f, st, 3); return o; };
      const svg = `<path d="M187 110L160 262H214Z" fill="#e1e6ee" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` + col(130, 262, 244, 262, INK, 2.4) + hang(-s.l, s.a, COs, CO) + hang(s.r, s.b, BLs, BL) + beam + circ(187, 104, 5, INK)
        + tx(60, 30, "quay sang trái", "sm") + tx(60, 48, `${s.a} · ${s.l} = ${A}`, "dg", "middle", "#b4401a") + tx(314, 30, "quay sang phải", "sm") + tx(314, 48, `${s.b} · ${s.r} = ${B}`, "dg", "middle", BL);
      const eq = A === B;
      return {
        svg, top: row([`trái ${tex(`${s.a} \\cdot ${s.l} = ${A}`)}`, "fA"], [`phải ${tex(`${s.b} \\cdot ${s.r} = ${B}`)}`, "fP"]),
        note: `Tác dụng làm quay (moment lực) bằng lực nhân với khoảng cách tới trục quay. ${eq ? `Hai bên bằng nhau, ${nw(tex(`${s.a} \\cdot ${s.l} = ${s.b} \\cdot ${s.r}`))}, nên thanh cân bằng. Bên nặng hơn phải treo gần trục hơn.` : `Bên ${A > B ? "trái" : "phải"} lớn hơn nên thanh nghiêng sang ${A > B ? "trái" : "phải"}.`}`,
        done: eq && s.a === 3 && s.b === 2, ok: `${tex(`3 \\cdot ${s.l} = 2 \\cdot ${s.r}`)}, thanh nằm ngang.`,
      };
    },
  });

  /* ================= LỚP 9 ================= */

  /* Cơ năng: con lắc */
  const PV = [187, 20], PL = 190, AM = 60;
  const thOf = (t) => -AM * Math.cos(Math.PI * t);
  add({
    id: "conlac", tab: "Con lắc", title: "Động năng và thế năng của con lắc", grade: 9, topic: "Năng lượng cơ học", les: { 9: [2, 3] }, step: 14,
    state: () => ({ t: 0 }),
    goal: () => `Tìm vị trí mà động năng bằng thế năng.`,
    handles: [{ k: "m", label: (s) => `Quả cầu, dây lệch ${Math.round(Math.abs(thOf(s.t)))} độ` }],
    ctrls: [{ type: "play", id: "t", label: "Thả", back: "Quay lại", aria: "Vị trí trên quỹ đạo", ms: 1800 }],
    pos: (s) => { const a = (thOf(s.t) * Math.PI) / 180; return [PV[0] + PL * Math.sin(a), fl(PV[1] + PL * Math.cos(a))]; },
    move(s, k, x, y) {
      let th = clamp((Math.atan2(x - PV[0], Math.max(1, PV[1] - fl(y) < 0 ? fl(y) - PV[1] : 1)) * 180) / Math.PI, -AM, AM);
      const eq = (Math.acos(0.75) * 180) / Math.PI; // h bằng nửa độ cao ban đầu
      for (const v of [0, eq, -eq]) if (Math.abs(th - v) < 2) th = v;
      const t = Math.acos(clamp(-th / AM, -1, 1)) / Math.PI; if (Math.abs(t - s.t) < 1e-9) return false; s.t = t; return true;
    },
    draw(s) {
      const th = thOf(s.t), a = (th * Math.PI) / 180, x = PV[0] + PL * Math.sin(a), y = PV[1] + PL * Math.cos(a), hm = 1 - Math.cos((AM * Math.PI) / 180);
      const h = Math.max(0, 1 - Math.cos(a)), Wt = h / hm, Wd = 1 - Wt, E = 0.5; // dây 1 m, quả cầu 0,1 kg: cơ năng 0,5 J
      const ax = PL * Math.sin((AM * Math.PI) / 180), ay = PV[1] + PL * Math.cos((AM * Math.PI) / 180), low = PV[1] + PL;
      const svg = rect(150, 10, 74, 9, INK) + `<path d="M${n2(PV[0] - ax)} ${n2(ay)}A${PL} ${PL} 0 0 0 ${n2(PV[0] + ax)} ${n2(ay)}" fill="none" stroke="${MU}" stroke-width="1.3" stroke-dasharray="5 5"/>` + col(20, low + 13, 354, low + 13, RL, 1.4)
        + col(PV[0], PV[1], x, y, INK, 1.8) + circ(x, y, 13, COs, CO, 2) + (h > 0.02 ? arrow(x, low + 11, x, y + 15, GRN, 1.6) + tx(x + 6, (y + low) / 2 + 16, "h", "it", "start") : "")
        + tx(PV[0] - ax - 4, ay - 18, "A", "nm") + tx(PV[0] + ax + 4, ay - 18, "B", "nm") + tx(PV[0], low + 30, "O", "nm")
        + rect(24, 246, 326 * Wd, 14, BL) + rect(24 + 326 * Wd, 246, 326 * Wt, 14, GRN) + rect(24, 246, 326, 14, "none", INK, 0, 1.4);
      const J = (v) => tex(dec(v * E, 2)) + " J";
      const same = Math.abs(Wt - 0.5) < 0.012;
      return {
        svg, top: `<span class="fP">động năng ${J(Wd)}</span><span style="color:${GRN}">thế năng ${J(Wt)}</span>`,
        note: `Độ cao ${nw(tex(`h ${eqv(h, 2)}`) + " m")}. ${Wt > 0.99 ? "Ở vị trí cao nhất, quả cầu dừng trong khoảnh khắc: động năng bằng 0, thế năng lớn nhất." : Wt < 0.01 ? "Ở vị trí thấp nhất, thế năng bằng 0, quả cầu nhanh nhất." : "Xuống thấp thì thế năng chuyển thành động năng, lên cao thì ngược lại."} Bỏ qua ma sát và lực cản, tổng luôn là ${nw(tex("0{,}5") + " J")}: cơ năng bảo toàn.`,
        done: same, ok: `Bằng nhau khi độ cao còn một nửa lúc thả, ${tex("h = 0{,}25")} m.`,
      };
    },
  });

  /* Khúc xạ ánh sáng, phản xạ toàn phần */
  const MED = { kkn: ["Không khí", 1, "Nước", 1.33, "#fbfcff", "#c9ddf9"], nkk: ["Nước", 1.33, "Không khí", 1, "#c9ddf9", "#fbfcff"], ttkk: ["Thuỷ tinh", 1.5, "Không khí", 1, "#d5ece6", "#fbfcff"] };
  add({
    id: "khucxa", tab: "Khúc xạ", title: "Khúc xạ và phản xạ toàn phần", grade: 9, topic: "Ánh sáng", les: { 9: [5, 6] }, step: 6,
    state: () => ({ i: 40, m: "kkn" }),
    goal: () => `Cho tia sáng đi từ thuỷ tinh ra không khí, kéo tới khi không còn tia khúc xạ.`,
    handles: [{ k: "S", label: (s) => `Nguồn sáng, góc tới ${s.i} độ` }],
    ctrls: [{ type: "seg", id: "m", label: "Hai môi trường", options: [["kkn", "Không khí vào nước"], ["nkk", "Nước ra không khí"], ["ttkk", "Thuỷ tinh ra không khí"]] }],
    pos: (s) => { const a = (s.i * Math.PI) / 180; return [187 - 116 * Math.sin(a), fl(136 - 116 * Math.cos(a))]; },
    move(s, k, x, y) { const i = clamp(Math.round((Math.atan2(187 - x, Math.max(1, y - fl(136))) * 180) / Math.PI), 0, 85); if (i === s.i) return false; s.i = i; return true; },
    draw(s) {
      const [A, n1, B, nb, fa, fb] = MED[s.m], a = (s.i * Math.PI) / 180, sr = (n1 * Math.sin(a)) / nb, tir = sr > 1, r = tir ? 0 : Math.asin(sr), O = [187, 136];
      const e = (L, g, up, d) => [O[0] + d * L * Math.sin(g), O[1] + (up ? -1 : 1) * L * Math.cos(g)], S = e(116, a, true, -1), P = e(128, a, true, 1), K = e(150, r, false, 1);
      const deg = (r * 180) / Math.PI, crit = n1 > nb ? (Math.asin(nb / n1) * 180) / Math.PI : 0;
      const arc = (R0, g, up, d, c) => { const q = e(R0, g, up, d); return g < 0.02 ? "" : `<path d="M${O[0]} ${O[1] + (up ? -R0 : R0)}A${R0} ${R0} 0 0 ${(up ? 1 : 0) ^ (d < 0 ? 1 : 0)} ${n2(q[0])} ${n2(q[1])}" fill="none" stroke="${c}" stroke-width="1.6"/>`; };
      const lab = (R0, g, up, d, t, c) => { const q = e(R0, g / 2, up, d); return tx(q[0], q[1] + 5, t, "dg", "middle", c); };
      const svg = rect(0, 0, W, 136, fa) + rect(0, 136, W, 136, fb) + col(0, 136, W, 136, INK, 1.8) + col(187, 14, 187, 258, MU, 1.2, "5 4") + tx(10, 126, `${A}, n = ${plain(n1)}`, "sm", "start") + tx(10, 156, `${B}, n = ${plain(nb)}`, "sm", "start")
        + `<g opacity="${tir ? 1 : 0.38}">${arrow(O[0], O[1], P[0], P[1], BL, tir ? 2.8 : 1.8, true)}</g>` + arrow(S[0], S[1], O[0], O[1], CO, 2.8, true) + (tir ? "" : arrow(O[0], O[1], K[0], K[1], GRN, 2.8, true))
        + arc(34, a, true, -1, "#b4401a") + lab(48, a, true, -1, "i", "#b4401a") + (tir ? arc(34, a, true, 1, BL) + lab(48, a, true, 1, "i′", BL) : arc(34, r, false, 1, GRN) + lab(48, r, false, 1, "r", GRN));
      return {
        svg, top: row([tex(`i = ${s.i}^\\circ`), "fA"], [tir ? "không có tia khúc xạ" : tex(`r ${eqv(deg, 1)}^\\circ`)]),
        note: tir ? `Góc tới ${tex(`${s.i}^\\circ`)} lớn hơn góc tới hạn ${nw(tex(`i_{th} ${eqv(crit, 1)}^\\circ`))}: toàn bộ ánh sáng phản xạ trở lại. Đây là <b>phản xạ toàn phần</b>, dùng trong sợi quang.`
          : `${nw(tex(R`${dec(n1)}\sin ${s.i}^\circ = ${dec(nb)}\sin r`))}, suy ra ${nw(tex(`r ${eqv(deg, 1)}^\\circ`))}. ${n1 < nb ? "Vào môi trường có chiết suất lớn hơn, tia sáng lệch lại gần pháp tuyến." : `Ra môi trường có chiết suất nhỏ hơn, tia sáng lệch xa pháp tuyến. Góc tới hạn là ${nw(tex(`${dec(crit, 1)}^\\circ`))}.`}`,
        done: tir && s.m === "ttkk", ok: "Từ khoảng 42° trở lên, thuỷ tinh giữ hết ánh sáng lại.",
      };
    },
  });

  /* Thấu kính hội tụ */
  addFig({
    subj: "khtn", id: "thaukinh", tab: "Thấu kính", title: "Ảnh qua thấu kính hội tụ", grade: 9, topic: "Ánh sáng", les: { 9: [8, 10] },
    view: { x0: -11, y1: 8, u: 17 }, bg: "none", step: 0.5,
    state: () => ({ d: 9, h: 2, f: 3 }),
    goal: () => `Kéo vật AB tới chỗ ảnh thật cao đúng bằng vật.`,
    handles: [{ k: "B", label: (s) => `Đỉnh B của vật, cách thấu kính ${plain(s.d)}` }],
    ctrls: [{ type: "range", id: "f", label: "f", aria: "Tiêu cự f", min: 2, max: 4, step: 0.5 }],
    pos: (s) => [-s.d, s.h],
    move(s, k, x, y) { const d = clamp(snap(-x, 0.5), 1, 10), h = clamp(snap(y, 0.5), 1, 4); if (d === s.d && h === s.h) return false; s.d = d; s.h = h; return true; },
    draw(s, p) {
      const { d, h, f } = s, B = [-d, h], A = [-d, 0], I = [0, h], no = d === f, d1 = no ? 0 : (d * f) / (d - f), h1 = no ? 0 : (-h * d1) / d, B1 = [d1, h1], A1 = [d1, 0], real = d > f;
      const ext = (P, Q, X) => { const m = (Q[1] - P[1]) / (Q[0] - P[0]); return [X, P[1] + m * (X - P[0])]; };
      const ar = (P, Q, c, w = 2.2) => arrow(p.X(P[0]), p.Y(P[1]), p.X(Q[0]), p.Y(Q[1]), c, w), mk = (x, t) => p.dot([x, 0], "pt0", 3) + p.text([x, 0], t, 0, 18, "it");
      const thin = (P, Q, c, dash) => col(p.X(P[0]), p.Y(P[1]), p.X(Q[0]), p.Y(Q[1]), c, 1.8, dash);
      const mid = (P, Q, c) => arrow(p.X(P[0]), p.Y(P[1]), p.X(Q[0]), p.Y(Q[1]), c, 1.8, true);
      const e1 = ext(I, [f, 0], 11.2), e2 = ext(B, [0, 0], 11.2);
      let svg = p.seg([-11, 0], [11, 0], "ln2") + ar([0, 0], [0, 7.2], BL, 2.6) + ar([0, 0], [0, -7.2], BL, 2.6) + mk(-f, "F") + mk(f, "F′") + mk(-2 * f, "2f") + mk(2 * f, "2f") + p.text([0, 0], "O", -9, 16, "it")
        + mid(B, I, CO) + mid(I, e1, CO) + mid(B, [0, 0], GRN) + mid([0, 0], e2, GRN) + ar(A, B, INK, 3) + p.name(A, "A", [-d, 1], 17) + p.name(B, "B", [-d, 0], 20);
      if (!no) svg += (real ? "" : thin(I, ext(I, [f, 0], d1), CO, "4 4") + thin([0, 0], B1, GRN, "4 4")) + `<g opacity="${real ? 1 : 0.6}">${ar(A1, B1, "#b4401a", 3)}</g>` + (Math.abs(h1) < 7 && Math.abs(d1) < 10.6 ? p.name(A1, "A′", [d1, h1], 16) + p.name(B1, "B′", [d1, 0], 19) : "");
      const kind = no ? "" : real ? `ảnh thật, ngược chiều, ${Math.abs(h1) > h + 1e-9 ? "lớn hơn vật" : Math.abs(h1) < h - 1e-9 ? "nhỏ hơn vật" : "bằng vật"}` : "ảnh ảo, cùng chiều, lớn hơn vật (kính lúp)";
      return {
        svg, top: row([tex(`d = ${dec(d)}`)], [tex(`f = ${dec(f)}`), "fP"], [no ? "không có ảnh" : tex(`d' ${eqv(Math.abs(d1))}`), "fA"]),
        note: no ? `Vật ở đúng tiêu điểm F: hai tia ló song song, không cắt nhau nên không có ảnh.` : `${kind[0].toUpperCase() + kind.slice(1)}. ${real ? `${nw(tex(R`\dfrac{1}{f} = \dfrac{1}{d} + \dfrac{1}{d'}`))} cho ${nw(tex(`d' ${eqv(d1)}`))}, ` : ""}tỉ số ${nw(tex(R`\dfrac{A'B'}{AB} = \dfrac{d'}{d} ${eqv(Math.abs(d1) / d)}`))}.`,
        done: d === 2 * f, ok: `Đặt ở ${tex("d = 2f")} thì ${tex("d' = 2f")}, ảnh bằng vật.`,
      };
    },
  });

  /* Định luật Ohm, mạch nối tiếp và song song */
  add({
    id: "machdien", tab: "Mạch điện", title: "Mạch nối tiếp và mạch song song", grade: 9, topic: "Điện", les: { 9: [11, 12] },
    state: () => ({ k: "nt", R1: 6, R2: 6 }),
    goal: () => `Nguồn 12 V. Mắc và chọn điện trở để dòng điện mạch chính đúng 5 A.`,
    ctrls: [{ type: "seg", id: "k", label: "Cách mắc", options: [["nt", "Nối tiếp"], ["ss", "Song song"]] }, { type: "range", id: "R1", label: "R₁", aria: "Điện trở R1 (ôm)", min: 1, max: 12, step: 1 }, { type: "range", id: "R2", label: "R₂", aria: "Điện trở R2 (ôm)", min: 1, max: 12, step: 1 }],
    draw(s) {
      const U = 12, { R1, R2 } = s, nt = s.k === "nt", Rt = nt ? R1 + R2 : (R1 * R2) / (R1 + R2), I = U / Rt, I1 = nt ? I : U / R1, I2 = nt ? I : U / R2;
      const wire = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      const res = (x, y, n, v) => rect(x - 32, y - 11, 64, 22, "#fff", INK, 0, 2.2) + tx(x, y + 5, `R${n ? (n === 1 ? "₁" : "₂") : ""} = ${v} Ω`, "dg");
      const flow = (x, y, i, c, d = 1) => arrow(x - 13 * d, y, x + 13 * d, y, c, Math.min(5, 1.6 + i * 0.35));
      const bat = `<g>${rect(176, 30, 22, 20, "#fcfdff")}${col(180, 24, 180, 56, INK, 2.4)}${col(194, 31, 194, 49, INK, 4.5)}</g>` + tx(172, 22, "+", "dg", "end") + tx(203, 22, "−", "dg", "start") + tx(187, 74, "U = 12 V", "dg");
      const lab = (x, y, t, c) => tx(x, y, t, "dg", "middle", c);
      const svg = nt
        ? wire("M180 40H36V206H338V40H194") + bat + res(116, 206, 1, R1) + res(258, 206, 2, R2) + flow(187, 206, I, CO) + flow(100, 40, I, CO, -1) + lab(100, 26, `I = ${plain(I)} A`, "#b4401a") + lab(116, 240, `U₁ = ${plain(I * R1)} V`, BL) + lab(258, 240, `U₂ = ${plain(I * R2)} V`, GRN)
        : wire("M180 40H24V172H92M282 172H350V40H194M92 126V218H282V126H92") + bat + res(187, 126, 1, R1) + res(187, 218, 2, R2) + flow(100, 40, I, CO, -1) + lab(100, 26, `I = ${plain(I)} A`, "#b4401a") + flow(122, 126, I1, BL) + lab(128, 110, `I₁ = ${plain(I1)} A`, BL) + flow(122, 218, I2, GRN) + lab(128, 243, `I₂ = ${plain(I2)} A`, GRN) + circ(92, 172, 4, INK) + circ(282, 172, 4, INK);
      return {
        svg, top: row([`cả mạch ${tex(`R ${eqv(Rt)}`)} Ω`, "fP"], [`${tex(`I ${eqv(I)}`)} A`, "fA"]),
        note: nt ? `Nối tiếp: ${nw(tex(`R = R_1 + R_2 = ${Rt}`) + " Ω")}, dòng điện như nhau ở mọi chỗ, ${nw(tex(R`I = \dfrac{U}{R} ${eqv(I)}`) + " A")}. Hiệu điện thế chia theo điện trở.`
          : `Song song: hai nhánh cùng hiệu điện thế 12 V, dòng điện cộng lại ${nw(tex(`I = I_1 + I_2 ${eqv(I)}`) + " A")}. Điện trở tương đương ${nw(tex(R`R = \dfrac{R_1 R_2}{R_1 + R_2} ${eqv(Rt)}`) + " Ω")}, nhỏ hơn từng điện trở.`,
        done: Math.abs(I - 5) < 1e-9, ok: `Được 5 A: ${tex(`R_1 = ${R1}`)} Ω song song với ${tex(`R_2 = ${R2}`)} Ω.`,
      };
    },
  });

  /* Lai một cặp tính trạng (Mendel) */
  const flower = (x, y, purple, r = 9) => { let o = ""; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; o += circ(x + r * 0.95 * Math.cos(a), y + r * 0.95 * Math.sin(a), r * 0.78, purple ? "#a77bd6" : "#fff", purple ? "#6b3fa0" : MU, 1.2); } return o + circ(x, y, r * 0.5, YE, "#b98500", 1); };
  add({
    id: "laimendel", tab: "Lai Mendel", title: "Lai một cặp tính trạng", grade: 9, topic: "Di truyền học Mendel. Cơ sở phân tử của hiện tượng di truyền", les: { 9: [36, 37] },
    state: () => ({ me: "Aa", bo: "Aa" }),
    goal: () => `Chọn cây bố, cây mẹ để đời con có một nửa hoa tím, một nửa hoa trắng.`,
    ctrls: [{ type: "seg", id: "me", label: "Kiểu gene cây mẹ", title: "Cây mẹ", options: ["AA", "Aa", "aa"].map((g) => [g, g]) }, { type: "seg", id: "bo", label: "Kiểu gene cây bố", title: "Cây bố", options: ["AA", "Aa", "aa"].map((g) => [g, g]) }],
    draw(s) {
      const m = [...s.me], b = [...s.bo], kid = (x, y) => [x, y].sort().join(""), kids = m.flatMap((x) => b.map((y) => kid(x, y))), cnt = (g) => kids.filter((k) => k === g).length, tim = kids.filter((k) => k !== "aa").length;
      const x0 = 150, y0 = 74, cw = 92, ch = 82, gam = (x, y, g, c) => circ(x, y, 15, "#fff", c, 2) + tx(x, y + 5, g, "it");
      let svg = rect(x0, y0, cw * 2, ch * 2, "#fff", INK, 6) + col(x0 + cw, y0, x0 + cw, y0 + ch * 2, RL, 1.4) + col(x0, y0 + ch, x0 + cw * 2, y0 + ch, RL, 1.4);
      b.forEach((g, i) => (svg += gam(x0 + cw * (i + 0.5), 52, g, BL))); m.forEach((g, i) => (svg += gam(122, y0 + ch * (i + 0.5), g, CO)));
      m.forEach((x, i) => b.forEach((y, j) => { const k = kid(x, y), X = x0 + cw * (j + 0.5), Y = y0 + ch * (i + 0.5); svg += flower(X, Y - 10, k !== "aa", 11) + tx(X, Y + 30, k, "it"); }));
      svg += flower(44, 156, s.me !== "aa", 13) + tx(44, 196, `mẹ ${s.me}`, "dg", "middle", "#b4401a") + flower(x0 - 60, 44, s.bo !== "aa", 13) + tx(x0 - 88, 50, `bố ${s.bo}`, "dg", "end", BL) + tx(x0 + cw, 262, "bốn khả năng như nhau", "sm");
      const kg = ["AA", "Aa", "aa"].filter(cnt), ratio = tim === 4 ? "100% hoa tím" : tim === 0 ? "100% hoa trắng" : tim === 3 ? "3 hoa tím : 1 hoa trắng" : "1 hoa tím : 1 hoa trắng";
      return {
        svg, top: row([ratio, "fA"], [kg.map((g) => `${cnt(g) === 4 ? "100%" : tex(cnt(g) + "/4")} ${tex(g)}`).join(", ")]),
        note: `Mỗi cây cho giao tử mang một allele. ${tex("A")} (hoa tím) trội hoàn toàn so với ${tex("a")} (hoa trắng), nên chỉ cây ${tex("aa")} mới có hoa trắng. Kiểu gene đời con: ${kg.map((g) => `${cnt(g)} ${tex(g)}`).join(" : ")}${kg.length > 1 && cnt(kg[0]) === 2 && kg.length === 2 ? ", tức 1 : 1" : ""}.`,
        done: tim === 2, ok: `${tex(R`Aa \times aa`)} cho tỉ lệ 1 : 1, đây chính là phép lai phân tích.`,
      };
    },
  });
})();
