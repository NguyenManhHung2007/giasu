/* Vẽ hình của đề bằng SVG từ một mô tả gọn (danh sách lệnh vẽ).
   fig = { w, h, items: [[lệnh, ...tham số], ...] }
   Lệnh:
   ["seg", x1,y1,x2,y2, opt]            đoạn thẳng (opt: {dash, color, width})
   ["poly", [[x,y],...], opt]           đa giác (opt.fill, opt.closed=true)
   ["line", [[x,y],...], opt]           đường gấp khúc (không đóng)
   ["circle", cx,cy,r, opt]             đường tròn (opt.fill)
   ["ellipse", cx,cy,rx,ry, opt]
   ["arc", cx,cy,r, a1,a2, opt]          cung tròn, góc độ (ngược chiều kim đồng hồ, 0° = hướng phải)
   ["pt", x,y, "A", pos]                điểm + nhãn (pos: "n","s","e","w","ne","nw","se","sw")
   ["label", x,y, "chữ", opt]           chữ (opt.size, opt.color, opt.italic, opt.anchor)
   ["angle", vx,vy, ax,ay, bx,by, "70°", opt] cung đánh dấu góc AVB (opt.r)
   ["right", vx,vy, ax,ay, bx,by]       kí hiệu góc vuông tại V
   ["dim", x1,y1,x2,y2, "chữ", off]     mũi tên kích thước hai đầu, chữ ở giữa (off: dịch chữ)
   ["rect", x,y,w,h, opt]
   ["tick", x1,y1,x2,y2, n]             gạch bằng nhau trên đoạn
*/
(function () {
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const st = (o = {}, def = {}) => {
    const c = o.color || def.color || "#1f2937", w = o.width || def.width || 2;
    return `stroke="${c}" stroke-width="${w}" fill="${o.fill || "none"}"${o.dash ? ` stroke-dasharray="${o.dash === true ? "6 5" : o.dash}"` : ""} stroke-linejoin="round" stroke-linecap="round"`;
  };
  const OFF = { n: [0, -12], s: [0, 20], e: [12, 5], w: [-12, 5], ne: [9, -9], nw: [-9, -9], se: [9, 18], sw: [-9, 18] };
  const ANCH = { n: "middle", s: "middle", e: "start", w: "end", ne: "start", nw: "end", se: "start", sw: "end" };
  function angleArc(vx, vy, ax, ay, bx, by, r) {
    let a1 = Math.atan2(ay - vy, ax - vx), a2 = Math.atan2(by - vy, bx - vx);
    let d = a2 - a1;
    while (d <= -Math.PI) d += 2 * Math.PI;
    while (d > Math.PI) d -= 2 * Math.PI;
    const p1 = [vx + r * Math.cos(a1), vy + r * Math.sin(a1)], p2 = [vx + r * Math.cos(a1 + d), vy + r * Math.sin(a1 + d)];
    const mid = a1 + d / 2;
    return { path: `M${p1[0]},${p1[1]} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]},${p2[1]}`, mid };
  }
  function render(fig) {
    if (fig && typeof fig.svg === "string") return fig.svg;
    if (!fig || !fig.items) return "";
    const out = [];
    for (let it of fig.items) {
      if (it && !Array.isArray(it) && typeof it === "object") {
        const key = Object.keys(it).find((x) => Array.isArray(it[x]));
        if (!key) continue;
        const style = Object.assign({}, it); delete style[key];
        it = [key, ...it[key], style];
      }
      if (!Array.isArray(it)) continue;
      const [k, ...a] = it;
      if (k === "seg") out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" ${st(a[4])}/>`);
      else if (k === "poly" || k === "line") out.push(`<${k === "poly" ? "polygon" : "polyline"} points="${a[0].map((p) => p.join(",")).join(" ")}" ${st(a[1])}/>`);
      else if (k === "circle") out.push(`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" ${st(a[3])}/>`);
      else if (k === "ellipse") out.push(`<ellipse cx="${a[0]}" cy="${a[1]}" rx="${a[2]}" ry="${a[3]}" ${st(a[4])}/>`);
      else if (k === "rect") out.push(`<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" ${st(a[4])}/>`);
      else if (k === "arc") {
        const [cx, cy, r, d1, d2, o] = a, t1 = (-d1 * Math.PI) / 180, t2 = (-d2 * Math.PI) / 180;
        const large = Math.abs(d2 - d1) % 360 > 180 ? 1 : 0;
        out.push(`<path d="M${cx + r * Math.cos(t1)},${cy + r * Math.sin(t1)} A${r},${r} 0 ${large} 0 ${cx + r * Math.cos(t2)},${cy + r * Math.sin(t2)}" ${st(o)}/>`);
      } else if (k === "pt") {
        const [x, y, name, pos = "ne"] = a, o = OFF[pos] || OFF.ne;
        out.push(`<circle cx="${x}" cy="${y}" r="2.8" fill="#1f2937"/>`);
        if (name) out.push(`<text x="${x + o[0]}" y="${y + o[1]}" text-anchor="${ANCH[pos] || "start"}" font-style="italic" font-size="16" font-family="'Times New Roman',serif">${esc(name)}</text>`);
      } else if (k === "label") {
        const [x, y, t, o = {}] = a;
        out.push(`<text x="${x}" y="${y}" text-anchor="${o.anchor || "middle"}" font-size="${o.size || 14}" fill="${o.color || "#1f2937"}"${o.italic ? ' font-style="italic"' : ""} font-family="'Times New Roman',serif"${o.rotate ? ` transform="rotate(${o.rotate} ${x} ${y})"` : ""}>${esc(t)}</text>`);
      } else if (k === "angle") {
        const [vx, vy, ax, ay, bx, by, t, o = {}] = a, r = o.r || 22;
        const { path, mid } = angleArc(vx, vy, ax, ay, bx, by, r);
        out.push(`<path d="${path}" stroke="${o.color || "#dc2626"}" stroke-width="1.6" fill="none"/>`);
        if (o.double) { const p2 = angleArc(vx, vy, ax, ay, bx, by, r + 4).path; out.push(`<path d="${p2}" stroke="${o.color || "#dc2626"}" stroke-width="1.6" fill="none"/>`); }
        if (t) { const tr = r + (o.tr || 14); out.push(`<text x="${vx + tr * Math.cos(mid)}" y="${vy + tr * Math.sin(mid) + 5}" text-anchor="middle" font-size="13" fill="${o.color || "#dc2626"}" font-family="'Times New Roman',serif">${esc(t)}</text>`); }
      } else if (k === "right") {
        const [vx, vy, ax, ay, bx, by] = a, s = 10;
        const ua = [(ax - vx), (ay - vy)], ub = [(bx - vx), (by - vy)];
        const la = Math.hypot(...ua), lb = Math.hypot(...ub);
        const p1 = [vx + (ua[0] / la) * s, vy + (ua[1] / la) * s], p3 = [vx + (ub[0] / lb) * s, vy + (ub[1] / lb) * s];
        const p2 = [p1[0] + p3[0] - vx, p1[1] + p3[1] - vy];
        out.push(`<polyline points="${p1.join(",")} ${p2.join(",")} ${p3.join(",")}" stroke="#1f2937" stroke-width="1.3" fill="none"/>`);
      } else if (k === "dim") {
        let [x1, y1, x2, y2, t, off = [0, -8]] = a;
        if (typeof off === "number") { const L = Math.hypot(x2 - x1, y2 - y1) || 1, d = Math.abs(off) < 12 ? (off < 0 ? -14 : 14) : off; off = [(-(y2 - y1) / L) * d * (x2 < x1 ? -1 : 1), ((x2 - x1) / L) * d * (x2 < x1 ? -1 : 1) + 5]; if (Math.abs(x2 - x1) < 1) off = [d < 0 ? -14 + d * 0.3 : 14 + d * 0.3, 5]; }
        else if (!Array.isArray(off)) off = [0, -8];
        if (typeof t === "string") t = t.replace(/\$/g, "");
        const vert = Math.abs(x2 - x1) < 1;
        out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#374151" stroke-width="1.2" marker-start="url(#arr)" marker-end="url(#arr)"/>`);
        if (t) out.push(`<text x="${(x1 + x2) / 2 + off[0]}" y="${(y1 + y2) / 2 + off[1]}" text-anchor="${vert ? (off[0] < 0 ? "end" : "start") : "middle"}" font-size="15" font-family="'Times New Roman',serif" font-style="italic" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(t)}</text>`);
      } else if (k === "tick") {
        const [x1, y1, x2, y2, n = 1] = a, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        for (let i = 0; i < n; i++) { const c = (i - (n - 1) / 2) * 5; out.push(`<line x1="${mx + ux * c - uy * 6}" y1="${my + uy * c + ux * 6}" x2="${mx + ux * c + uy * 6}" y2="${my + uy * c - ux * 6}" stroke="#1f2937" stroke-width="1.4"/>`); }
      }
    }
    return `<svg class="fig" viewBox="0 0 ${fig.w} ${fig.h}" width="${fig.w}" style="max-width:100%;height:auto" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#374151"/></marker></defs>${out.join("")}</svg>`;
  }
  window.renderFigure = render;
})();
