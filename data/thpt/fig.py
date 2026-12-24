"""Hình cho kho câu Toán cấp 3: bảng biến thiên, đồ thị, biểu đồ, hình không gian. Mỗi hàm trả về chuỗi SVG nền trắng."""
import math
INK, BLUE, ORG, GRAY = "#14213d", "#2f6bdb", "#d9531f", "#8a94a6"
FONT = 'font-family="KaTeX_Main,\'Times New Roman\',serif"'

def _svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" width="{w:g}" height="{h:g}" {FONT} font-size="16" fill="{INK}">{body}</svg>'

def f1(v): return f"{v:.1f}".rstrip("0").rstrip(".") if "." in f"{v:.1f}" else f"{v:.1f}"

def text(x, y, s, a="middle", extra=""):
    # x_1 -> chỉ số dưới; chữ cái la tinh đơn lẻ in nghiêng
    out, i, s = "", 0, str(s).replace("-", "−")
    while i < len(s):
        if s[i] == "_" and i + 1 < len(s):
            out += f'<tspan font-size="11" dy="4">{s[i+1]}</tspan><tspan dy="-4">&#8203;</tspan>'; i += 2; continue
        c = s[i].replace("&", "&amp;").replace("<", "&lt;")
        out += c; i += 1
    it = ' font-style="italic"' if s.replace("_", "").replace("'", "").replace("′", "").replace("(", "").replace(")", "").isalpha() and len(s) <= 5 and s.isascii() | ("′" in s) else ""
    return f'<text x="{f1(x)}" y="{f1(y)}" text-anchor="{a}"{it} {extra}>{out}</text>'

def line(x1, y1, x2, y2, c=INK, w=1.2, dash=""):
    return f'<line x1="{f1(x1)}" y1="{f1(y1)}" x2="{f1(x2)}" y2="{f1(y2)}" stroke="{c}" stroke-width="{w}"{f" stroke-dasharray=%s" % chr(34) + dash + chr(34) if dash else ""}/>'

def arrow(x1, y1, x2, y2, c=INK, w=1.2, s=7):
    a = math.atan2(y2 - y1, x2 - x1)
    p = [(x2 - s * math.cos(a - k), y2 - s * math.sin(a - k)) for k in (0.42, -0.42)]
    return line(x1, y1, x2, y2, c, w) + f'<path d="M{f1(p[0][0])} {f1(p[0][1])}L{f1(x2)} {f1(y2)}L{f1(p[1][0])} {f1(p[1][1])}" fill="none" stroke="{c}" stroke-width="{w}"/>'

def bbt(x, d, y, name="y", col=92):
    """Bảng biến thiên. x: các mốc; d: dấu y' xen kẽ [khoảng, mốc, khoảng, ...] ('0' hoặc '||' tại mốc trong);
    y: giá trị tại các mốc, mốc không xác định ghi cặp (trái, phải)."""
    n = len(x); L = 52; W = L + 30 + col * (n - 1) + 34; X = [L + 32 + col * i for i in range(n)]
    r1, r2, r3 = 30, 60, 150
    b = f'<rect x="1" y="1" width="{W-2}" height="{r3}" fill="#fff" stroke="{INK}" stroke-width="1.2"/>'
    b += line(1, r1, W - 1, r1) + line(1, r2, W - 1, r2) + line(L, 1, L, r3 + 1)
    b += text(L / 2, 21, "x") + text(L / 2, 51, name.replace("(x)", "") + "′" + ("(x)" if "(x)" in name else "")) + text(L / 2, 110, name)
    for i in range(n): b += text(X[i], 21, x[i])
    inc = [d[2 * i] == "+" for i in range(n - 1)]
    for i in range(n - 1): b += text((X[i] + X[i + 1]) / 2, 51, "+" if inc[i] else "−")
    top, bot, prev = 80, 140, None
    for i in range(n):
        mid = d[2 * i - 1] if 0 < i < n - 1 else None
        if mid == "0": b += text(X[i], 51, "0") + ""
        if mid == "||": b += line(X[i] - 2, r1, X[i] - 2, r3 + 1) + line(X[i] + 2, r1, X[i] + 2, r3 + 1)
        v = y[i]
        if isinstance(v, tuple):
            lt, rt = v; yl = top if inc[i - 1] else bot; yr = bot if inc[i] else top
            b += text(X[i] - 7, yl, lt, "end") + text(X[i] + 7, yr, rt, "start")
            here_l, here_r = (X[i] - 34, yl), (X[i] + 34, yr)
        else:
            yy = (bot if inc[0] else top) if i == 0 else (top if inc[i - 1] else bot)
            b += text(X[i], yy, v)
            hw = 8 + 4 * len(str(v)); here_l, here_r = (X[i] - hw, yy), (X[i] + hw, yy)
        if prev: b += arrow(prev[0], prev[1] - 5, here_l[0], here_l[1] - 5)
        prev = here_r
    return _svg(W, r3 + 2, b)

def graph(fs, x=(-4, 4), y=(-4, 4), u=30, ticks=(), yticks=(), pts=(), dash=(), asym=(), labels=(), fill=None, name="y"):
    """Đồ thị trên hệ trục Oxy. fs: [(hàm, x0, x1[, màu])]; pts: [(x, y)] nét đứt xuống hai trục; asym: [('x', a) | ('y', b) | (hàm)];
    fill: (hàm trên, hàm dưới, a, b) tô phần giữa hai đường."""
    W, H = (x[1] - x[0]) * u, (y[1] - y[0]) * u
    X = lambda v: (v - x[0]) * u
    Y = lambda v: (y[1] - v) * u
    b = f'<rect width="{f1(W)}" height="{f1(H)}" fill="#fff"/>'
    if fill:
        g, h, a, c = fill; N = 60; ps = [(a + (c - a) * i / N) for i in range(N + 1)]
        P = [(X(t), Y(g(t))) for t in ps] + [(X(t), Y(h(t))) for t in reversed(ps)]
        b += '<path d="M' + "L".join(f"{f1(p[0])} {f1(p[1])}" for p in P) + 'Z" fill="#fbd9cb"/>'
    b += arrow(0, Y(0), W - 2, Y(0), GRAY) + arrow(X(0), H, X(0), 2, GRAY)
    b += text(W - 9, Y(0) + 18, "x") + text(X(0) - 12, 14, name) + text(X(0) - 9, Y(0) + 17, "O")
    for a in asym:
        if callable(a): b += line(X(x[0]), Y(a(x[0])), X(x[1]), Y(a(x[1])), ORG, 1.2, "5 4")
        elif a[0] == "x": b += line(X(a[1]), 0, X(a[1]), H, ORG, 1.2, "5 4")
        else: b += line(0, Y(a[1]), W, Y(a[1]), ORG, 1.2, "5 4")
    for f in fs:
        fn, a, c = f[:3]; col = f[3] if len(f) > 3 else BLUE; N = 240; seg, out = [], []
        for i in range(N + 1):
            t = a + (c - a) * i / N
            try: v = fn(t)
            except (ZeroDivisionError, ValueError): v = None
            if v is None or isinstance(v, complex) or v < y[0] - 1 or v > y[1] + 1:
                if len(seg) > 1: out.append(seg)
                seg = []
            else: seg.append((X(t), Y(v)))
        if len(seg) > 1: out.append(seg)
        for s in out: b += f'<path d="M' + "L".join(f"{f1(p[0])} {f1(p[1])}" for p in s) + f'" fill="none" stroke="{col}" stroke-width="2"/>'
    for p in pts:
        if p[0] and p[1]: b += line(X(p[0]), Y(p[1]), X(p[0]), Y(0), GRAY, 1, "3 3") + line(X(p[0]), Y(p[1]), X(0), Y(p[1]), GRAY, 1, "3 3")
        b += f'<circle cx="{f1(X(p[0]))}" cy="{f1(Y(p[1]))}" r="3" fill="{INK}"/>'
    for t in ticks:
        v, s = t if isinstance(t, tuple) else (t, t); b += line(X(v), Y(0) - 3, X(v), Y(0) + 3) + text(X(v), Y(0) + 18, s)
    for t in yticks:
        v, s = t if isinstance(t, tuple) else (t, t); b += line(X(0) - 3, Y(v), X(0) + 3, Y(v)) + text(X(0) - 7, Y(v) + 5, s, "end")
    for lx, ly, s in labels: b += text(X(lx), Y(ly), s)
    return _svg(W, H, b)

def _cho_nhan(px, py, ox, oy, segs, w, h):
    """Chỗ đặt tên đỉnh: hướng ra ngoài; nếu đè lên cạnh thì xoay quanh đỉnh tìm chỗ thoáng nhất."""
    def ho(dx, dy):  # khoảng cách từ tâm chữ tới cạnh gần nhất
        X, Y, d = px + dx, py + dy, 99
        for (a, b), (c, e) in segs:
            u, v = c - a, e - b; t = max(0, min(1, ((X - a) * u + (Y - b) * v) / (u * u + v * v or 1))); d = min(d, math.hypot(X - a - t * u, Y - b - t * v))
        return d if 8 < X < w - 8 and 10 < Y < h - 6 else 0
    if ho(ox, oy) >= 9: return ox, oy
    a0 = math.atan2(oy, ox); c = [(r * math.cos(a0 + i * math.pi / 18), r * math.sin(a0 + i * math.pi / 18), abs(i), r) for r in (13, 16) for i in range(-18, 18)]
    x, y, *_ = max(c, key=lambda z: min(ho(z[0], z[1]), 11) - .08 * z[2] - .1 * z[3]); return x, y

def poly3d(pts, solid=(), hidden=(), labels=None, w=300, h=240, extra=""):
    """Hình không gian vẽ theo tọa độ phẳng đã chọn sẵn. pts: {tên: (x, y)}; cạnh ghi "AB"."""
    b = f'<rect width="{w}" height="{h}" fill="#fff"/>'
    k = lambda e: e if isinstance(e, tuple) else (e[0], e[1])
    for e in hidden: p, q = k(e); b += line(*pts[p], *pts[q], INK, 1.2, "5 4")
    for e in solid: p, q = k(e); b += line(*pts[p], *pts[q], INK, 1.5)
    b += extra
    cx = sum(p[0] for p in pts.values()) / len(pts); cy = sum(p[1] for p in pts.values()) / len(pts)
    for n, (px, py) in pts.items():
        dx, dy = px - cx, py - cy; m = math.hypot(dx, dy) or 1
        ox, oy = (labels or {}).get(n) or _cho_nhan(px, py, 13 * dx / m, 13 * dy / m, [(pts[p], pts[q]) for p, q in map(k, [*solid, *hidden])], w, h)
        b += text(px + ox, py + oy + 5, n, extra='paint-order="stroke" stroke="#fff" stroke-width="3"')
    return _svg(w, h, b)

def bars(cats, vals, ylab="", w=360, h=210):
    """Biểu đồ cột cho mẫu số liệu ghép nhóm (cột sát nhau)."""
    m = max(vals); n = len(vals); L, B, T = 36, 28, 14; cw = (w - L - 12) / n
    b = f'<rect width="{w}" height="{h}" fill="#fff"/>' + arrow(L, h - B, L, 4, GRAY) + line(L, h - B, w - 4, h - B, GRAY)
    for i, v in enumerate(vals):
        bh = (h - B - T - 14) * v / m; X = L + 4 + i * cw
        b += f'<rect x="{f1(X)}" y="{f1(h-B-bh)}" width="{f1(cw)}" height="{f1(bh)}" fill="#dbe6fb" stroke="{BLUE}"/>' + text(X + cw / 2, h - B - bh - 5, v) + text(X + cw / 2, h - 9, cats[i], extra='font-size="13"')
    return _svg(w, h, b + (text(L + 6, 14, ylab, "start") if ylab else ""))
