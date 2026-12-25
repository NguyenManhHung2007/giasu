"""Hình minh hoạ (SVG) cho phần kiến thức môn Toán. Toạ độ toán học: trục y hướng lên.

FIGS[tên] là hàm trả về một chuỗi <svg>; file data/toan/*.txt gọi hình theo tên ở dòng "[ tên | chú thích".
Màu theo style.css; chữ lấy cỡ và phông từ CSS (.kf text, .kf .s).
"""
import math

INK, BL, CO, GR, YE, PU, MU, RL = "#14213d", "#2f6bdb", "#f26b3a", "#13804c", "#f2c14e", "#7a4fc9", "#5d697d", "#c8d0dc"
fB, fO, fG, fY, fP = "#dfe9fb", "#ffe3d7", "#d5efe0", "#fdf0cf", "#eae2f9"
FIGS = {}


def fig(fn):
    FIGS[fn.__name__] = fn
    return fn


def add(a, b): return (a[0] + b[0], a[1] + b[1])
def sub(a, b): return (a[0] - b[0], a[1] - b[1])
def mul(a, k): return (a[0] * k, a[1] * k)
def mid(a, b): return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
def lerp(a, b, t): return add(a, mul(sub(b, a), t))
def unit(a): return mul(a, 1 / math.hypot(*a))
def pol(c, r, d): return (c[0] + r * math.cos(math.radians(d)), c[1] + r * math.sin(math.radians(d)))
def ang(a, b): return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


def foot(p, a, b):
    d = sub(b, a)
    return add(a, mul(d, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)))


def meet(a, b, c, d):
    """giao điểm của ab và cd"""
    u, v, w = sub(b, a), sub(d, c), sub(c, a)
    return add(a, mul(u, (w[0] * v[1] - w[1] * v[0]) / (u[0] * v[1] - u[1] * v[0])))


def num(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


class F:
    """khung vẽ: x từ x1 đến x2, y từ y1 đến y2, s điểm ảnh cho một đơn vị"""

    def __init__(self, x1, x2, y1, y2, s=36, pad=6, sy=None):
        self.x1, self.y2, self.s, self.sy, self.pad = x1, y2, s, sy or s, pad
        self.w, self.h = (x2 - x1) * s + 2 * pad, (y2 - y1) * self.sy + 2 * pad
        self.xr, self.yr = (x1, x2), (y1, y2)
        self.o = []

    def X(self, x): return num((x - self.x1) * self.s + self.pad)
    def Y(self, y): return num((self.y2 - y) * self.sy + self.pad)
    def P(self, p): return f"{self.X(p[0])},{self.Y(p[1])}"

    def raw(self, s): self.o.append(s)

    def path(self, d, c=INK, w=1.7, fill="none", dash=None, op=None):
        self.raw(f'<path d="{d}" fill="{fill}"' + (f' stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if c else "")
                 + (f' stroke-dasharray="{dash}"' if dash else "") + (f' fill-opacity="{op}"' if op else "") + "/>")

    def l(self, a, b, c=INK, w=1.7, dash=None): self.path(f"M{self.P(a)}L{self.P(b)}", c, w, dash=dash)
    def h_(self, a, b, c=INK, w=1.5): self.l(a, b, c, w, "5 4")

    def p(self, pts, c=INK, w=1.7, fill="none", closed=True, dash=None, op=None):
        self.path("M" + "L".join(self.P(q) for q in pts) + ("Z" if closed else ""), c, w, fill, dash, op)

    def c(self, o, r, c=INK, w=1.7, fill="none", dash=None):
        self.raw(f'<circle cx="{self.X(o[0])}" cy="{self.Y(o[1])}" r="{num(r * self.s)}" fill="{fill}"' + (f' stroke="{c}" stroke-width="{w}"' if c else "") + (f' stroke-dasharray="{dash}"' if dash else "") + "/>")

    def e(self, o, rx, ry, c=INK, w=1.7, fill="none", dash=None):
        self.raw(f'<ellipse cx="{self.X(o[0])}" cy="{self.Y(o[1])}" rx="{num(rx * self.s)}" ry="{num(ry * self.sy)}" fill="{fill}"' + (f' stroke="{c}" stroke-width="{w}"' if c else "") + (f' stroke-dasharray="{dash}"' if dash else "") + "/>")

    def ring(self, o, rx, ry, c=INK, w=1.7):
        """đường tròn nằm ngang nhìn phối cảnh: nửa trước lien, nửa sau đứt"""
        a, b, R = (o[0] - rx, o[1]), (o[0] + rx, o[1]), f"{num(rx * self.s)},{num(ry * self.sy)}"
        self.path(f"M{self.P(a)}A{R} 0 0 1 {self.P(b)}", c, 1.4, dash="4 4")
        self.path(f"M{self.P(a)}A{R} 0 0 0 {self.P(b)}", c, w)

    def arc(self, o, r, a1, a2, c=INK, w=1.7, fill="none", sector=False, dash=None):
        p, q, R = pol(o, r, a1), pol(o, r, a2), num(r * self.s)
        big = 1 if (a2 - a1) % 360 > 180 else 0
        self.path((f"M{self.P(o)}L" if sector else "M") + f"{self.P(p)}A{R},{R} 0 {big} 0 {self.P(q)}" + ("Z" if sector else ""), c, w, fill, dash)

    def dot(self, p, c=INK, r=3): self.raw(f'<circle cx="{self.X(p[0])}" cy="{self.Y(p[1])}" r="{r}" fill="{c}"/>')

    def t(self, p, s, dx=0, dy=0, c=INK, at="middle", cls=None):
        """chữ toán (nghiêng); cls="s": chữ thường tiếng Việt, "n": số đứng"""
        x, y = num((p[0] - self.x1) * self.s + self.pad + dx), num((self.y2 - p[1]) * self.sy + self.pad - dy)
        s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        self.raw(f'<text x="{x}" y="{y}"' + (f' class="{cls}"' if cls else "") + (f' fill="{c}"' if c != INK else "") + (f' text-anchor="{at}"' if at != "middle" else "") + f">{s}</text>")

    def s_(self, p, s, dx=0, dy=0, c=INK, at="middle"): self.t(p, s, dx, dy, c, at, "s")
    def n(self, p, s, dx=0, dy=0, c=INK, at="middle"): self.t(p, str(s).replace("-", "−"), dx, dy, c, at, "n")

    def lb(self, p, s, a, d=13, c=INK, dot=False):
        if dot:
            self.dot(p, c if c != INK else INK)
        self.t(p, s, d * math.cos(math.radians(a)), d * math.sin(math.radians(a)), c)

    def ra(self, v, a, b, k=9, c=INK):
        u1, u2 = mul(unit(sub(a, v)), k / self.s), mul(unit(sub(b, v)), k / self.s)
        self.p([add(v, u1), add(add(v, u1), u2), add(v, u2)], c, 1.2, closed=False)

    def am(self, v, a, b, r=18, c=CO, n=1, fill=None):
        """đánh dấu góc a-v-b (góc nhỏ hơn 180°), r tính bằng điểm ảnh"""
        a1, a2 = ang(v, a), ang(v, b)
        if (a2 - a1) % 360 > 180:
            a1, a2 = a2, a1
        if fill:
            self.arc(v, r / self.s, a1, a2, None, 0, fill, True)
        for i in range(n):
            self.arc(v, (r + 4 * i) / self.s, a1, a2, c, 1.5)

    def tk(self, a, b, n=1, c=INK, k=5):
        """n gạch nhỏ giữa đoạn ab (đoạn bằng nhau)"""
        m, u = mid(a, b), unit(sub(b, a))
        v = (-u[1] * k / self.s, u[0] * k / self.s)
        for i in range(n):
            q = add(m, mul(u, (i - (n - 1) / 2) * 4 / self.s))
            self.l(add(q, v), sub(q, v), c, 1.4)

    def ar(self, a, b, c=INK, w=1.7, k=9):
        ax, ay, bx, by = (a[0] - self.x1) * self.s, -a[1] * self.sy, (b[0] - self.x1) * self.s, -b[1] * self.sy
        u = unit((bx - ax, by - ay))
        X, Y = float(self.X(b[0])), float(self.Y(b[1]))
        self.l(a, b, c, w)
        self.path(f"M{num(X)},{num(Y)}L{num(X - k * u[0] - k * .38 * u[1])},{num(Y - k * u[1] + k * .38 * u[0])}L{num(X - k * u[0] + k * .38 * u[1])},{num(Y - k * u[1] - k * .38 * u[0])}Z", c, .8, c)

    def ax(self, xl="x", yl="y", o=True, grid=False):
        (x1, x2), (y1, y2) = self.xr, self.yr
        if grid:
            for x in range(math.ceil(x1), math.floor(x2) + 1):
                self.l((x, y1), (x, y2), "#eaeef4", 1)
            for y in range(math.ceil(y1), math.floor(y2) + 1):
                self.l((x1, y), (x2, y), "#eaeef4", 1)
        self.ar((x1, 0), (x2, 0), INK, 1.3)
        self.ar((0, y1), (0, y2), INK, 1.3)
        self.t((x2, 0), xl, -4, -13)
        self.t((0, y2), yl, 11, -6)
        if o:
            self.t((0, 0), "O", -9, -10)

    def cv(self, f, a, b, c=BL, w=2.2, n=60, dash=None):
        self.p([(a + (b - a) * i / n, f(a + (b - a) * i / n)) for i in range(n + 1)], c, w, closed=False, dash=dash)

    def proj(self, p, c=MU, xs=None, ys=None):
        """đường gióng xuống hai trục và ghi số"""
        self.l((p[0], 0), p, c, 1.1, "3 3")
        self.l((0, p[1]), p, c, 1.1, "3 3")
        if xs is not None:
            self.n((p[0], 0), xs, 0, -11 if p[1] > 0 else 11)
        if ys is not None:
            self.n((0, p[1]), ys, -10 if p[0] > 0 else 10, 0)

    def svg(self):
        return f'<svg class="kf" viewBox="0 0 {num(self.w)} {num(self.h)}" width="{num(self.w)}" role="img">' + "".join(self.o) + "</svg>"


def names(f, pts, o=None, d=13, dot=False):
    """ghi tên các đỉnh, đẩy ra xa tâm o"""
    o = o or mul((sum(p[0] for p in pts.values()), sum(p[1] for p in pts.values())), 1 / len(pts))
    for k, p in pts.items():
        f.lb(p, k, ang(o, p), d, dot=dot)


# ------------------------------------------------------------------ Lớp 6
def truc(a, b, marks=(), s=30, lab="", o=0):
    f = F(a - .6, b + .8, -.75, .75, s)
    f.ar((a - .5, 0), (b + .75, 0), INK, 1.5)
    for k in range(a, b + 1):
        f.l((k, -.13), (k, .13), INK, 1.3)
        f.n((k, 0), k, 0, -15, CO if k in marks else INK)
    for m in marks:
        f.dot((m, 0), CO, 4.5)
    return f


@fig
def tia_so():
    f = F(-.3, 8.2, -.75, .6, 33)
    f.dot((0, 0))
    f.ar((0, 0), (8, 0), INK, 1.5)
    for k in range(8):
        f.l((k, -.12), (k, .12), INK, 1.3)
        f.n((k, 0), k, 0, -15, CO if k in (3, 5) else INK)
    f.dot((3, 0), CO, 4.5)
    f.dot((5, 0), CO, 4.5)
    return f.svg()


@fig
def truc_so_nguyen():
    return truc(-5, 4, (-4, -2), 28).svg()


@fig
def ba_hinh_deu():
    f = F(-.2, 8.2, -.25, 2.1, 34)
    t = [(0, 0), (2, 0), (1, 3 ** .5)]
    f.p(t, BL, 2, fB)
    for i in range(3):
        f.tk(t[i], t[(i + 1) % 3], 1, BL)
    q = [(2.8, 0), (4.6, 0), (4.6, 1.8), (2.8, 1.8)]
    f.p(q, GR, 2, fG)
    for i in range(4):
        f.tk(q[i], q[(i + 1) % 4], 1, GR)
        f.ra(q[i], q[i - 1], q[(i + 1) % 4], 8, GR)
    o = (6.9, .9)
    h = [pol(o, 1.05, 60 * k) for k in range(6)]
    f.p(h, CO, 2, fO)
    for i in range(3):
        f.l(h[i], h[i + 3], CO, 1.2, "4 3")
    return f.svg()


@fig
def bon_tu_giac():
    f = F(-.15, 8, -1.5, 3.3, 34)
    a = [(0, 1.7), (3.2, 1.7), (3.2, 3.2), (0, 3.2)]
    f.p(a, BL, 2, fB)
    for i in range(4):
        f.ra(a[i], a[i - 1], a[(i + 1) % 4], 8, BL)
    b = [(4.6, 2.45), (6.2, 1.65), (7.8, 2.45), (6.2, 3.25)]
    f.p(b, GR, 2, fG)
    for i in range(4):
        f.tk(b[i], b[(i + 1) % 4], 1, GR)
    c = [(0, -1.05), (2.4, -1.05), (3.2, .4), (.8, .4)]
    f.p(c, CO, 2, fO)
    f.tk(c[0], c[1], 1, CO); f.tk(c[2], c[3], 1, CO); f.tk(c[1], c[2], 2, CO); f.tk(c[3], c[0], 2, CO)
    d = [(4.5, -1.05), (7.9, -1.05), (7.1, .4), (5.3, .4)]
    f.p(d, PU, 2, fP)
    f.tk(d[1], d[2], 1, PU); f.tk(d[3], d[0], 1, PU)
    f.am(d[0], d[1], d[3], 14, PU); f.am(d[1], d[0], d[2], 14, PU)
    for x, y, s in [(1.6, 1.7, "hình chữ nhật"), (6.2, 1.7, "hình thoi"), (1.6, -1.05, "hình bình hành"), (6.2, -1.05, "hình thang cân")]:
        f.s_((x, y), s, 0, -13)
    return f.svg()


@fig
def truc_doi_xung():
    f = F(-.35, 8.6, -.4, 2.3, 33)
    def ax_(a, b): f.l(a, b, CO, 1.4, "5 4")
    q = [(0, 0), (1.8, 0), (1.8, 1.8), (0, 1.8)]
    f.p(q, INK, 1.8, fB)
    ax_((.9, -.3), (.9, 2.1)); ax_((-.3, .9), (2.1, .9)); ax_((-.2, -.2), (2, 2)); ax_((-.2, 2), (2, -.2))
    f.p([(2.5, .3), (4.5, .3), (4.5, 1.5), (2.5, 1.5)], INK, 1.8, fB)
    ax_((3.5, -.1), (3.5, 1.9)); ax_((2.25, .9), (4.75, .9))
    t = [(5.1, 0), (6.7, 0), (5.9, .8 * 3 ** .5)]
    f.p(t, INK, 1.8, fB)
    for i in range(3):
        m = mid(t[i - 1], t[i - 2])
        ax_(lerp(t[i], m, -.15), lerp(t[i], m, 1.15))
    f.p([(7, .3), (8.6, .3), (8.2, 1.5), (7.4, 1.5)], INK, 1.8, fB)
    ax_((7.8, -.1), (7.8, 1.9))
    return f.svg()


@fig
def tia():
    f = F(-3.6, 4, -.6, .6, 36)
    f.l((-3.5, 0), (3.9, 0), BL, 2)
    f.lb((0, 0), "O", -90, 15, dot=True)
    f.lb((2, 0), "A", -90, 15, dot=True)
    f.t((3.8, 0), "x", 0, 12); f.t((-3.4, 0), "y", 0, 12)
    return f.svg()


@fig
def cac_loai_goc():
    f = F(-.2, 8.6, -.6, 1.6, 34)
    for x, a, s, r in [(0, 50, "nhọn", 1.3), (1.9, 90, "vuông", 1.3), (4.5, 125, "tù", 1.3), (7.4, 180, "bẹt", 1.1)]:
        o = (x, 0)
        p, q = add(o, (r, 0)), pol(o, r, a)
        f.l(o, p, BL, 2); f.l(o, q, BL, 2)
        f.ra(o, p, q, 10, CO) if a == 90 else f.arc(o, .4, 0, a, CO, 1.6)
        f.dot(o)
        f.s_((x + (.6 if a < 100 else .25 if a < 180 else 0), 0), s, 0, -15)
    return f.svg()


def cot(vals, labs, ymax, step, series=1, colors=(BL, CO), w=None, unit_="", legend=None, lien=False):
    """biểu đồ cột; vals là danh sách số, hoặc danh sách các bộ số khi có nhiều dãy"""
    n = len(labs)
    gw = w or 1.6
    f = F(-.9, n * gw + .3, -.75, 4.25 if legend else 3.7, 36)
    k = 3.2 / ymax
    v = 0
    while v <= ymax:
        f.l((0, v * k), (n * gw + .15, v * k), RL if v else INK, 1)
        if v or not lien:
            f.n((0, v * k), f"{v}{unit_}", -7, 0, MU, "end")
        v += step
    for i, lab in enumerate(labs):
        vs = vals[i] if series > 1 else [vals[i]]
        bw = gw if lien else .85 if series == 1 else .55
        x0 = i * gw + (gw - bw * len(vs)) / 2
        for j, v in enumerate(vs):
            x = x0 + j * bw
            f.p([(x, 0), (x + bw, 0), (x + bw, v * k), (x, v * k)], "#fff" if lien else None, 1, colors[j % len(colors)])
            f.n((x + bw / 2, v * k), f"{v}{unit_}", 0, 9)
        if not lien:
            f.s_((i * gw + gw / 2, 0), lab, 0, -14)
    f.l((0, 0), (n * gw + .15, 0), INK, 1.4)
    if legend:
        x = 0
        for s, c in zip(legend, colors):
            f.p([(x, 3.9), (x + .3, 3.9), (x + .3, 4.2), (x, 4.2)], None, 0, c)
            f.s_((x + .42, 4.05), s, 0, 0, INK, "start")
            x += .9 + len(s) * .23
    return f


@fig
def bieu_do_cot():
    return cot([14, 9, 12, 5], ["bóng đá", "cầu lông", "bơi", "cờ vua"], 15, 5, w=1.75).svg()


@fig
def bieu_do_cot_kep():
    return cot([(20, 24), (25, 22), (30, 35)], ["tháng 9", "tháng 10", "tháng 11"], 40, 10, 2, w=1.9, legend=("Lớp 6A", "Lớp 6B")).svg()


# ------------------------------------------------------------------ Lớp 7
@fig
def truc_huu_ti():
    f = F(-1.35, 2.15, -.42, .42, 84)
    f.ar((-1.3, 0), (2.1, 0), INK, 1.5)
    for k in range(-4, 8):
        big = k % 4 == 0
        f.l((k / 4, -.09 if big else -.045), (k / 4, .09 if big else .045), INK, 1.6 if big else 1)
        if big:
            f.n((k / 4, 0), k // 4, 0, -19)
    for v, s in [(1.25, "5/4"), (-.75, "−3/4")]:
        f.dot((v, 0), CO, 4.5)
        f.n((v, 0), s, 0, 17, CO)
    return f.svg()


@fig
def gia_tri_tuyet_doi():
    f = truc(-4, 4, (-3, 3), 31)
    for a in (-1, 1):
        f.ar((1.15 * a, .45), (.05 * a, .45), CO, 1.3, 7); f.ar((1.85 * a, .45), (3 * a, .45), CO, 1.3, 7)
        f.n((1.5 * a, .45), 3, 0, 0, CO)
    return f.svg()


@fig
def doi_dinh():
    f = F(-2.4, 2.4, -1.5, 1.5, 40)
    o = (0, 0)
    a, b = pol(o, 2.3, 28), pol(o, 2.3, 152)
    f.arc(o, .5, 28, 152, None, 0, fY, True)
    for s, e in ((-28, 28), (152, 208)):
        f.arc(o, .5, s, e, None, 0, fO, True)
        f.arc(o, .5, s, e, CO, 1.6)
    f.l(a, mul(a, -1), BL, 2); f.l(b, mul(b, -1), BL, 2)
    f.dot(o)
    for a_, s in ((0, "1"), (90, "2"), (180, "3"), (270, "4")):
        f.n(pol(o, .85 if a_ % 180 == 0 else .75, a_), s)
    return f.svg()


@fig
def song_song():
    f = F(-2.9, 2.9, -1.9, 1.9, 38)
    A, B = (.55, .85), (-.55, -.85)
    f.l((-2.7, .85), (2.7, .85), BL, 2); f.l((-2.7, -.85), (2.7, -.85), BL, 2)
    c = unit(sub(A, B))
    f.l(add(A, mul(c, 1.1)), sub(B, mul(c, 1.1)), INK, 1.8)
    th = ang(B, A)
    for V in (A, B):
        f.arc(V, .33, 0, th, None, 0, fO, True); f.arc(V, .33, 0, th, CO, 1.6)
    f.arc(A, .33, 180, 180 + th, None, 0, fG, True); f.arc(A, .33, 180, 180 + th, GR, 1.6)
    for V, nm in ((A, "A"), (B, "B")):
        for k, a in enumerate((th / 2, 90 + th / 2, 180 + th / 2, 270 + th / 2)):
            f.n(pol(V, .58, a), k + 1)
        f.t(V, nm, -31 if nm == "A" else 33, 9 if nm == "A" else -10)
    f.t((2.7, .85), "a", 0, 11); f.t((2.7, -.85), "b", 0, 11)
    return f.svg()


@fig
def gap_khuc():
    f = F(-.4, 4.3, -1.5, 1.5, 42)
    A, B, M = (1.4, 1.2), (1.9, -1.2), (.2, 0)
    f.l(A, (4, 1.2), BL, 2); f.l(B, (4, -1.2), BL, 2)
    f.p([A, M, B], INK, 1.8, closed=False)
    f.l(M, (4, 0), CO, 1.7, "5 4")
    f.am(M, A, (4, 0), 26, CO)
    f.am(M, B, (4, 0), 22, GR, 2)
    for p, s, dx, dy in ((A, "A", -4, 12), (B, "B", -4, -13), (M, "M", -12, 0), ((4, 1.2), "x", 4, 11), ((4, -1.2), "y", 4, 11), ((4, 0), "z", 4, 11)):
        f.t(p, s, dx, dy)
    return f.svg()


@fig
def tong_ba_goc():
    f = F(-.4, 5.6, -.45, 2.7, 40)
    A, B, C, X = (1.5, 2.3), (0, 0), (3.7, 0), (5.4, 0)
    f.am(A, B, C, 20, CO, 1, fO); f.am(B, A, C, 22, GR, 1, fG)
    f.am(C, A, X, 22, BL, 1, fB)
    f.p([A, B, C], INK, 1.9); f.l(C, X, INK, 1.5)
    f.t(A, "A", 0, 12); f.t(B, "B", -8, -11); f.t(C, "C", 0, -13); f.t(X, "x", 0, 11)
    return f.svg()


def hai_tam_giac(f, x, mark):
    for j, dy in enumerate((0, 1.75)):
        t = [add((x, dy), p) for p in ((0, 0), (1.9, 0), (.65, 1.35))]
        f.p(t, BL if j else GR, 1.8, fB if j else fG)
        mark(f, t)


@fig
def ba_truong_hop():
    f = F(-.15, 7.7, -.55, 3.25, 34)
    def ccc(f, t): f.tk(t[0], t[1], 1); f.tk(t[1], t[2], 2); f.tk(t[2], t[0], 3)
    def cgc(f, t): f.tk(t[0], t[1], 1); f.tk(t[2], t[0], 2); f.am(t[0], t[1], t[2], 13)
    def gcg(f, t): f.tk(t[0], t[1], 1); f.am(t[0], t[1], t[2], 13); f.am(t[1], t[0], t[2], 15, GR, 2)
    for i, (m, s) in enumerate(((ccc, "c.c.c"), (cgc, "c.g.c"), (gcg, "g.c.g"))):
        hai_tam_giac(f, i * 2.75, m)
        f.s_((i * 2.75 + .95, 0), s, 0, -13)
    return f.svg()


@fig
def tam_giac_vuong_bn():
    f = F(-.15, 7.7, -1.1, 1.6, 34)
    T = [(0, 0), (1.55, 0), (0, 1.4)]
    for i, dx in enumerate((0, 1.95, 4.35, 6.1)):
        t = [add(p, (dx, 0)) for p in T]
        f.p(t, GR if i % 2 else BL, 1.8, fG if i % 2 else fB)
        f.ra(t[0], t[1], t[2], 8)
        f.tk(t[1], t[2], 2)
        f.am(t[1], t[0], t[2], 15) if i < 2 else f.tk(t[0], t[2], 1)
    for x, a in ((1.7, "góc nhọn"), (6, "cạnh góc vuông")):
        f.s_((x, 0), "cạnh huyền,", 0, -15); f.s_((x, 0), a, 0, -31)
    return f.svg()


@fig
def tam_giac_can():
    f = F(-1.9, 1.9, -.85, 3, 38)
    A, B, C = (0, 2.6), (-1.5, 0), (1.5, 0)
    f.p([A, B, C], INK, 1.9, fB)
    f.tk(A, B, 1); f.tk(A, C, 1)
    f.am(B, A, C, 16); f.am(C, A, B, 16)
    f.l((0, 2.95), (0, -.7), CO, 1.6, "5 4")
    f.ra((0, 0), C, A); f.tk(B, (0, 0), 2); f.tk((0, 0), C, 2)
    f.t(A, "A", -14, 4); f.t(B, "B", -7, -11); f.t(C, "C", 7, -11); f.t((0, -.7), "d", 10, 4, CO)
    return f.svg()


@fig
def bieu_do_quat():
    f = F(-1.95, 5.3, -1.95, 1.95, 38)
    a = 90
    for i, (v, s, c) in enumerate(((40, "đi bộ", BL), (25, "xe đạp", CO), (15, "xe buýt", GR), (20, "bố mẹ chở", PU))):
        b = a - 3.6 * v
        f.arc((0, 0), 1.85, b, a, "#fff", 1.5, c, True)
        f.n(pol((0, 0), 1.2, (a + b) / 2), f"{v}%", 0, 0, "#fff")
        y = 1.05 - i * .7
        f.p([(2.4, y - .16), (2.72, y - .16), (2.72, y + .16), (2.4, y + .16)], None, 0, c)
        f.s_((2.9, y), s, 0, 0, INK, "start")
        a = b
    return f.svg()


@fig
def bieu_do_doan_thang():
    d = [(1, 22), (2, 26), (3, 31), (4, 30), (5, 27)]
    f = F(-.75, 5.9, -.6, 3.5, 40)
    k = lambda v: (v - 15) * .19
    for v in (20, 25, 30):
        f.l((0, k(v)), (5.6, k(v)), RL, 1)
        f.n((0, k(v)), v, -7, 0, MU, "end")
    f.ar((0, 0), (5.85, 0), INK, 1.4); f.ar((0, 0), (0, 3.45), INK, 1.4)
    pts = [(x, k(v)) for x, v in d]
    f.p(pts, BL, 2.3, closed=False)
    for (x, v), p, h in zip(d, pts, (6, 9, 12, 15, 18)):
        f.dot(p, CO, 4)
        f.n(p, v, 0, 13)
        f.n((x, 0), h, 0, -14)
    f.s_((0, 3.4), "°C", 14, 0, MU); f.s_((5.7, 0), "giờ", 0, -14, MU)
    return f.svg()


@fig
def duong_xien():
    f = F(-1.3, 3.9, -.6, 2.6, 38)
    A, H, M = (.6, 2.2), (.6, 0), (3, 0)
    f.l((-1.2, 0), (3.8, 0), BL, 2)
    f.l(A, H, CO, 2.2); f.l(A, M, INK, 1.8)
    f.ra(H, M, A)
    f.t(A, "A", 0, 12); f.t(H, "H", 0, -14); f.t(M, "M", 0, -14); f.t((3.7, 0), "d", 0, 11)
    return f.svg()


@fig
def trong_tam():
    f = F(-.45, 4.5, -.5, 3, 40)
    A, B, C = (1.4, 2.6), (0, 0), (4.1, 0)
    f.p([A, B, C], INK, 1.9, fB)
    for V, P, Q, n in ((A, B, C, 1), (B, A, C, 2), (C, A, B, 3)):
        m = mid(P, Q)
        f.l(V, m, CO, 1.6)
        f.tk(P, m, n); f.tk(m, Q, n)
    G = mul(add(add(A, B), C), 1 / 3)
    f.dot(G, CO, 4); f.t(G, "G", 13, 8, CO)
    f.t(A, "A", 0, 12); f.t(B, "B", -8, -9); f.t(C, "C", 8, -9); f.t(mid(B, C), "M", 0, -14)
    return f.svg()


@fig
def truc_tam():
    f = F(-.45, 4.5, -.5, 3.3, 40)
    A, B, C = (1.5, 2.9), (0, 0), (4.1, 0)
    f.p([A, B, C], INK, 1.9, fB)
    fs = [foot(A, B, C), foot(B, A, C), foot(C, A, B)]
    for V, q, r in ((A, fs[0], C), (B, fs[1], A), (C, fs[2], B)):
        f.l(V, q, CO, 1.6)
        f.ra(q, V, r, 8)
    H = meet(A, fs[0], B, fs[1])
    f.dot(H, CO, 4); f.t(H, "H", 14, -3, CO)
    f.t(A, "A", 0, 12); f.t(B, "B", -8, -9); f.t(C, "C", 8, -9)
    f.t(fs[0], "D", 0, -14); f.t(fs[1], "E", 9, 9); f.t(fs[2], "F", -11, 6)
    return f.svg()


@fig
def lang_tru():
    f = F(-.4, 3.5, -1.15, 3, 38)
    A, B, C = (0, 0), (1.2, -.8), (3, .1)
    u = (0, 2.4)
    f.h_(A, C)
    f.p([A, B, add(B, u), add(A, u)], INK, 1.8, fB); f.p([B, C, add(C, u), add(B, u)], INK, 1.8, "#edf3fd")
    f.p([add(p, u) for p in (A, B, C)], INK, 1.8, fO)
    f.h_(A, C)
    f.t(A, "A", -10, -4); f.t(B, "B", 0, -13); f.t(C, "C", 11, -4)
    f.t(add(A, u), "A′", -13, 4); f.t(add(B, u), "B′", 12, -12); f.t(add(C, u), "C′", 13, 4)
    return f.svg()


# ------------------------------------------------------------------ Lớp 8
@fig
def binh_phuong_tong():
    f = F(-.5, 3.3, -.35, 3.35, 44)
    a, b = 2, 1
    for x, y, w, h, c, s in ((0, b, a, a, fB, "a²"), (a, b, b, a, fY, "ab"), (0, 0, a, b, fY, "ab"), (a, 0, b, b, fO, "b²")):
        f.p([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], INK, 1.6, c)
        f.t((x + w / 2, y + h / 2), s)
    f.t((1, 3), "a", 0, 11); f.t((2.5, 3), "b", 0, 11); f.t((0, 2), "a", -11); f.t((0, .5), "b", -11)
    return f.svg()


@fig
def hinh_thang_can():
    f = F(-.4, 4.4, -.45, 2.4, 40)
    D, C, B, A = (0, 0), (4, 0), (3, 2), (1, 2)
    f.p([A, B, C, D], INK, 1.9, fB)
    f.l(A, C, CO, 1.5); f.l(B, D, CO, 1.5)
    f.tk(A, D, 1); f.tk(B, C, 1); f.am(D, C, A, 16); f.am(C, D, B, 16)
    f.t(A, "A", -4, 12); f.t(B, "B", 4, 12); f.t(C, "C", 8, -9); f.t(D, "D", -8, -9)
    return f.svg()


@fig
def hinh_binh_hanh():
    f = F(-.4, 4.9, -.45, 2.4, 38)
    D, C, B, A = (0, 0), (3.4, 0), (4.5, 2), (1.1, 2)
    f.p([A, B, C, D], INK, 1.9, fB)
    O = mid(A, C)
    f.l(A, C, CO, 1.5); f.l(B, D, CO, 1.5)
    f.tk(A, O, 1); f.tk(O, C, 1); f.tk(B, O, 2); f.tk(O, D, 2)
    f.dot(O, CO); f.t(O, "O", 0, 13)
    f.t(A, "A", -4, 12); f.t(B, "B", 4, 12); f.t(C, "C", 6, -11); f.t(D, "D", -8, -9)
    return f.svg()


@fig
def thoi_vuong():
    f = F(-.3, 6.9, -.3, 2.9, 38)
    r = [(0, 1.3), (1.9, 0.25), (3.8, 1.3), (1.9, 2.35)]
    q = [(4.6, .3), (6.6, .3), (6.6, 2.3), (4.6, 2.3)]
    for p, c, g in ((r, GR, fG), (q, BL, fB)):
        f.p(p, c, 2, g)
        f.l(p[0], p[2], CO, 1.5); f.l(p[1], p[3], CO, 1.5)
        o = mid(p[0], p[2])
        f.ra(o, p[2], p[3])
        for i in range(4):
            f.tk(p[i], p[(i + 1) % 4], 1, c)
    for i in range(4):
        f.ra(q[i], q[i - 1], q[(i + 1) % 4], 8, BL)
    return f.svg()


@fig
def thales():
    f = F(-.4, 4.5, -.5, 2.9, 40)
    A, B, C = (1.4, 2.5), (0, 0), (4.1, 0)
    M, N = lerp(A, B, .6), lerp(A, C, .6)
    f.p([A, B, C], INK, 1.9, fB); f.l(M, N, CO, 2.1)
    f.t(A, "A", 0, 12); f.t(B, "B", -8, -9); f.t(C, "C", 8, -9); f.t(M, "M", -12, 3); f.t(N, "N", 12, 5)
    return f.svg()


@fig
def phan_giac():
    f = F(-.4, 4.6, -.5, 2.9, 40)
    A, B, C = (1.2, 2.5), (0, 0), (4.2, 0)
    ab, ac = math.dist(A, B), math.dist(A, C)
    D = lerp(B, C, ab / (ab + ac))
    f.p([A, B, C], INK, 1.9, fB); f.l(A, D, CO, 2)
    f.am(A, B, D, 19); f.am(A, D, C, 23)
    f.t(A, "A", 0, 12); f.t(B, "B", -8, -9); f.t(C, "C", 8, -9); f.t(D, "D", 0, -14)
    return f.svg()


@fig
def he_toa_do():
    f = F(-4.2, 3.6, -3.2, 3.9, 30)
    f.ax(grid=True)
    f.proj((2, 3), CO, 2, 3); f.proj((-3, -2), CO, -3, -2)
    f.dot((2, 3), CO, 4.5); f.dot((-3, -2), CO, 4.5)
    f.t((2, 3), "A(2; 3)", 24, 11); f.t((-3, -2), "B(−3; −2)", 12, -14)
    return f.svg()


@fig
def duong_thang():
    f = F(-1.6, 4.2, -4.6, 2.9, 30)
    f.ax(grid=True)
    f.cv(lambda x: 2 * x - 4, -.25, 3.35, BL, 2.3, 2)
    f.dot((2, 0), CO, 4.5); f.dot((0, -4), CO, 4.5)
    f.n((2, 0), 2, -9, 11); f.n((0, -4), -4, -13, 0)
    f.t((3.3, 2.6), "y = 2x − 4", -6, 0, BL, "end")
    return f.svg()


@fig
def dong_dang():
    f = F(-.4, 7.5, -.45, 2.7, 35)
    A, B, C = (1.2, 2.3), (0, 0), (3.6, 0)
    s = [add((5.1, 0), mul(p, .5)) for p in (A, B, C)]
    f.p([A, B, C], BL, 1.9, fB); f.p(s, GR, 1.9, fG)
    for t in ((A, B, C), s):
        f.am(t[1], t[0], t[2], 15); f.am(t[2], t[0], t[1], 15, BL, 2)
    f.t(A, "A", 0, 12); f.t(B, "B", -7, -10); f.t(C, "C", 7, -10)
    f.t(s[0], "A′", 0, 12); f.t(s[1], "B′", -7, -11); f.t(s[2], "C′", 9, -11)
    return f.svg()


@fig
def pythagore():
    k = .62
    f = F(-4.3 * k, 7.2 * k, -3.3 * k, 7.3 * k, 34)
    A, B, C = (0, 0), (3 * k, 0), (0, 4 * k)
    f.p([A, B, add(B, (0, -3 * k)), (0, -3 * k)], GR, 1.7, fG)
    f.p([A, C, (-4 * k, 4 * k), (-4 * k, 0)], BL, 1.7, fB)
    v = (4 * k, 3 * k)
    f.p([B, C, add(C, v), add(B, v)], CO, 1.7, fO)
    f.p([A, B, C], INK, 2, "#fff"); f.ra(A, B, C)
    f.t((1.5 * k, -1.5 * k), "c²", 0, 0, GR); f.t((-2 * k, 2 * k), "b²", 0, 0, BL); f.t(add(mid(B, C), mul(v, .5)), "a²", 0, 0, CO)
    return f.svg()


@fig
def duong_cao_vuong():
    f = F(-.4, 5.4, -.5, 2.8, 38)
    B, C = (0, 0), (5, 0)
    A = (1.8, 2.4)
    H = (1.8, 0)
    f.p([A, B, H], None, 0, fB); f.p([A, H, C], None, 0, fO)
    f.p([A, B, C], INK, 1.9); f.l(A, H, CO, 1.9)
    f.ra(A, B, C); f.ra(H, C, A)
    f.am(B, A, C, 16, GR); f.am(A, H, C, 20, GR)
    f.t(A, "A", 0, 12); f.t(B, "B", -8, -9); f.t(C, "C", 8, -9); f.t(H, "H", 0, -14)
    return f.svg()


@fig
def chop_tam_giac():
    f = F(-.4, 4.5, -1.15, 3.2, 40)
    A, B, C, S = (0, 0), (1.5, -.85), (4.1, .15), None
    O = mul(add(add(A, B), C), 1 / 3)
    S = (O[0], 2.8)
    M = mid(B, C)
    f.p([S, A, B], None, 0, "#edf3fd"); f.p([S, B, C], None, 0, fB)
    f.h_(A, C); f.h_(A, M); f.l(S, O, CO, 1.7, "5 4"); f.l(S, M, GR, 1.9)
    f.p([S, A, B, C], INK, 1.8); f.l(S, B)
    f.ra(O, M, S, 8, CO); f.dot(O, CO)
    f.t(S, "S", 0, 12); f.t(A, "A", -10, 0); f.t(B, "B", 0, -13); f.t(C, "C", 11, 0); f.t(O, "O", 1, -11); f.t(M, "M", 9, -10)
    return f.svg()


@fig
def chop_tu_giac():
    f = F(-.4, 4.9, -1.2, 3.1, 38)
    A, B, C, D = (1.3, .55), (0, -.8), (3.2, -.8), (4.5, .55)
    O = mid(A, C); S = (O[0], 2.7); M = mid(C, D)
    f.p([S, B, C], None, 0, fB); f.p([S, C, D], None, 0, "#edf3fd")
    for P, Q in ((A, B), (A, D), (A, S), (A, C), (B, D), (O, M)):
        f.h_(P, Q, INK, 1.2)
    f.l(S, O, CO, 1.7, "5 4"); f.l(S, M, GR, 1.9)
    f.p([S, B, C, D], INK, 1.8); f.l(S, C)
    f.ra(O, M, S, 8, CO); f.dot(O, CO)
    f.t(S, "S", 0, 12); f.t(A, "A", 1, -14); f.t(B, "B", -8, -9); f.t(C, "C", 5, -12); f.t(D, "D", 11, 0); f.t(O, "O", 0, -13); f.t(M, "M", 11, -6)
    return f.svg()


# ------------------------------------------------------------------ Lớp 9
@fig
def he_1():
    f = F(-1, 4.4, -1, 3.6, 32)
    f.ax()
    f.cv(lambda x: .5 * x + .5, -.9, 4.1, BL, 2.2, 2); f.cv(lambda x: -x + 3.5, .35, 4.1, CO, 2.2, 2)
    f.proj((2, 1.5)); f.dot((2, 1.5), INK, 4.5)
    f.t((2, 1.5), "(x₀; y₀)", 14, 29)
    return f.svg()


@fig
def he_2():
    f = F(-1, 4.4, -1, 3.6, 32)
    f.ax()
    f.cv(lambda x: .5 * x + 1.9, -.9, 3.3, BL, 2.2, 2); f.cv(lambda x: .5 * x + .7, -.9, 4.1, CO, 2.2, 2)
    return f.svg()


@fig
def ti_so_luong_giac():
    f = F(-1.5, 5.1, -.65, 3, 38)
    A, B, C = (0, 0), (4.3, 0), (0, 2.6)
    f.p([A, B, C], None, 0, "#f3f6fb")
    f.am(B, A, C, 30, CO, 1, fO)
    f.l(A, B, BL, 2.6); f.l(A, C, GR, 2.6); f.l(B, C, PU, 2.6)
    f.ra(A, B, C)
    f.t(B, "α", -42, 11, CO)
    f.t(A, "A", -8, -11); f.t(B, "B", 11, -4); f.t(C, "C", 0, 12)
    f.s_(mid(A, B), "cạnh kề", 0, -14, BL); f.s_(mid(A, C), "cạnh đối", -8, 0, GR, "end"); f.s_(mid(B, C), "cạnh huyền", 8, 12, PU, "start")
    return f.svg()


@fig
def goc_nang():
    f = F(-.2, 7.2, -.35, 4, 36)
    E, T, H = (.7, .9), (6.1, 3.6), (6.1, .9)
    f.l((0, 0), (7.1, 0), MU, 1.5)
    f.l((.7, 0), E, MU, 3.5); f.p([(5.85, 0), (6.35, 0), (6.18, 3.6), (6.02, 3.6)], INK, 1.5, fY)
    f.l(E, H, MU, 1.4, "5 4"); f.l(E, T, CO, 2); f.am(E, H, T, 42, CO)
    f.t(E, "α", 54, 13, CO); f.dot(E)
    f.s_((3.6, .9), "phương nằm ngang", 0, -13, MU); f.s_(E, "mắt", 0, 14); f.s_((3, 2.05), "tia nhìn", -8, 14, CO)
    return f.svg()


@fig
def vi_tri_diem():
    O = (0, 0)
    f = F(-2.2, 3.7, -2.2, 2.2, 32)
    f.c(O, 2, INK, 1.8, fB)
    for p, s, a, c in ((pol(O, 2, 45), "A", 45, INK), (pol(O, 3.2, -15), "B", 0, CO), (pol(O, 1.1, 160), "C", 140, GR)):
        f.l(O, p, MU, 1.1, "4 3"); f.lb(p, s, a, 14, c, True)
    f.lb(O, "O", -110, 13, INK, True)
    return f.svg()


@fig
def goc_o_tam():
    O = (0, 0)
    f = F(-2.5, 2.5, -2.4, 2.5, 34)
    A, B = pol(O, 2, 145), pol(O, 2, 35)
    f.c(O, 2)
    f.arc(O, 2, 35, 145, CO, 3.4); f.am(O, A, B, 18, CO, 1, fO); f.l(O, A); f.l(O, B)
    f.lb(O, "O", -90, 13, INK, True); f.lb(A, "A", 145, 13, INK, True); f.lb(B, "B", 35, 13, INK, True); f.t((0, 2), "m", 0, 11, CO)
    return f.svg()


@fig
def quat_vanh():
    f = F(-2.1, 6.7, -2.1, 2.2, 32)
    O, Q = (0, 0), (4.6, 0)
    f.c(O, 1.95, RL, 1.3, "none", "4 4")
    f.arc(O, 1.95, 15, 115, INK, 1.6, fY, True); f.arc(O, 1.95, 15, 115, CO, 3.2)
    f.dot(O); f.t(O, "O", -5, -13); f.t(pol(O, .75, 65), "n°"); f.t(pol(O, 1.95, 65), "l", 7, 10, CO); f.t(pol(O, 1, 15), "R", 3, -9)
    f.c(Q, 1.95, BL, 1.8, fB); f.c(Q, 1, BL, 1.8, "#fff"); f.dot(Q)
    f.l(Q, pol(Q, 1.95, 35), INK, 1.3); f.l(Q, pol(Q, 1, 160), INK, 1.3)
    f.t(pol(Q, 1.5, 35), "R", -6, 9); f.t(pol(Q, .55, 160), "r", 0, 9); f.t(Q, "O", 0, -12)
    return f.svg()


@fig
def hai_tiep_tuyen():
    O, P, R = (0, 0), (4.6, 0), 1.6
    a = math.degrees(math.acos(R / 4.6))
    A, B, H = pol(O, R, a), pol(O, R, -a), (R * R / 4.6, 0)
    f = F(-1.8, 5, -2, 2, 38)
    f.c(O, R, INK, 1.8, fB)
    f.l(P, lerp(P, A, 1.15), BL, 2); f.l(P, lerp(P, B, 1.15), BL, 2)
    f.l(O, P, MU, 1.4, "5 4"); f.l(A, B, CO, 1.6); f.l(O, A); f.l(O, B)
    f.ra(A, O, P); f.ra(B, O, P); f.ra(H, P, A, 7, CO); f.am(P, A, O, 30, CO); f.am(P, O, B, 34, CO)
    f.tk(P, A, 2, BL); f.tk(P, B, 2, BL)
    f.lb(O, "O", 180, 13, INK, True); f.lb(A, "A", 100, 14, INK, True); f.lb(B, "B", -100, 14, INK, True); f.lb(P, "P", 0, 13, INK, True); f.t(H, "H", 11, -11)
    return f.svg()


@fig
def hai_duong_tron():
    f = F(-1.15, 8.6, -1.5, 1.3, 31)
    for x, d, s in ((0, 1.35, "cắt nhau"), (3.5, 1.75, "tiếp xúc ngoài"), (7.4, .45, "tiếp xúc trong")):
        R, r = 1.1, .65
        O, Q = (x, .15), (x + d, .15)
        f.c(O, R, BL, 1.9); f.c(Q, r, CO, 1.9)
        f.dot(O, BL, 2.5); f.dot(Q, CO, 2.5)
        if d == 1.35:
            u = (d * d + R * R - r * r) / (2 * d); v = math.sqrt(R * R - u * u)
            f.dot((x + u, .15 + v)); f.dot((x + u, .15 - v))
        else:
            f.dot((x + R, .15))
        f.s_((x + (d / 2 if d > 1 else 0), -1.1), s, 0, -11)
    return f.svg()


@fig
def parabol():
    f = F(-3.4, 3.6, -3.1, 4.3, 30)
    f.ax()
    f.cv(lambda x: x * x / 2, -2.8, 2.8, BL); f.cv(lambda x: -x * x / 2, -2.4, 2.4, CO)
    for x in (-2, 2):
        f.l((x, 0), (x, 2), MU, 1.1, "3 3"); f.dot((x, 2), BL); f.n((x, 0), x, 0, -11)
    f.l((-2, 2), (2, 2), MU, 1.1, "3 3"); f.n((0, 2), 2, 8, 8)
    f.s_((2.8, 3.6), "a > 0", -14, 6, BL, "end"); f.s_((2.3, -2.8), "a < 0", 6, 6, CO, "start")
    return f.svg()


@fig
def tan_so():
    return cot([1, 3, 6, 6, 3, 1], ["5", "6", "7", "8", "9", "10"], 7, 1, w=1.15).svg()


@fig
def tan_so_ghep_nhom():
    f = cot([10, 20, 30, 30, 10], [""] * 5, 35, 10, w=1.2, unit_="%", lien=True)
    for i, v in enumerate((145, 150, 155, 160, 165, 170)):
        f.n((i * 1.2, 0), v, 0, -12)
    return f.svg()


@fig
def so_do_cay():
    f = F(-.2, 6.2, -.1, 4.4, 36)
    r = (0, 2)
    f.dot(r)
    for y, a in ((3, "S"), (1, "N")):
        f.l(r, (2 - .3, y), BL, 1.8); f.c((2, y), .3, BL, 1.6, fB); f.n((2, y), a)
        for dy, b in ((.48, "S"), (-.48, "N")):
            f.l((2.3, y), (4 - .3, y + dy), CO, 1.8); f.c((4, y + dy), .3, CO, 1.6, fO); f.n((4, y + dy), b)
            f.n((5.4, y + dy), a + b)
    for x, s in ((2, "lần 1"), (4, "lần 2"), (5.4, "kết quả")):
        f.s_((x, 4.2), s, 0, 0, MU)
    return f.svg()


@fig
def goc_noi_tiep():
    O = (0, 0)
    f = F(-2.5, 2.5, -2.4, 2.5, 36)
    A, B, C, D = (pol(O, 2, a) for a in (210, 330, 115, 62))
    f.c(O, 2)
    f.arc(O, 2, 210, 330, CO, 3.4)
    f.am(C, A, B, 20, BL, 1, fB); f.am(D, A, B, 20, GR, 1, fG); f.am(O, A, B, 14, CO, 1, fO)
    f.l(C, A, BL); f.l(C, B, BL); f.l(D, A, GR); f.l(D, B, GR); f.l(O, A); f.l(O, B)
    f.lb(O, "O", 90, 12, INK, True)
    for p, s, a in ((A, "A", 210), (B, "B", 330), (C, "C", 115), (D, "D", 62)):
        f.lb(p, s, a, 13, INK, True)
    return f.svg()


def tam_noi_ngoai(A, B, C):
    a, b, c = math.dist(B, C), math.dist(A, C), math.dist(A, B)
    I = mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c))
    m, n = mid(A, B), mid(B, C)
    O = meet(m, add(m, (-(B[1] - A[1]), B[0] - A[0])), n, add(n, (-(C[1] - B[1]), C[0] - B[0])))
    return O, I


@fig
def ngoai_tiep():
    A, B, C = (.9, 3), (-1.5, 0), (2.7, 0)
    O, _ = tam_noi_ngoai(A, B, C)
    R = math.dist(O, A)
    f = F(O[0] - R - .45, O[0] + R + .45, O[1] - R - .2, O[1] + R + .5, 32)
    f.c(O, R, BL, 1.9); f.p([A, B, C], INK, 1.9, fB)
    for i, (P, Q) in enumerate(((A, B), (B, C), (A, C))):
        m = mid(P, Q); u = unit(sub(O, m))
        f.l(add(m, mul(u, -.4)), add(O, mul(u, .35)), CO, 1.4, "5 4"); f.ra(m, Q, O, 7); f.tk(P, m, i + 1); f.tk(m, Q, i + 1)
    f.dot(O, CO, 4); f.t(O, "O", 18, 0, CO)
    f.t(A, "A", 2, 12); f.t(B, "B", -11, -5); f.t(C, "C", 11, -5)
    return f.svg()


@fig
def noi_tiep():
    A, B, C = (.9, 3), (-1.5, 0), (2.7, 0)
    _, I = tam_noi_ngoai(A, B, C)
    f = F(-1.95, 3.15, -.45, 3.4, 38)
    f.p([A, B, C], INK, 1.9, fG); f.c(I, I[1], BL, 1.9, "#fff")
    for V in (A, B, C):
        f.l(V, lerp(V, I, 1.15), CO, 1.4, "5 4")
    for P, Q in ((A, B), (B, C), (A, C)):
        f.dot(foot(I, P, Q), BL, 2.6)
    q = foot(I, B, C)
    f.l(I, q, BL, 1.5); f.ra(q, C, I, 7); f.t(mid(I, q), "r", 9, 0, BL)
    f.am(B, C, I, 22); f.am(B, I, A, 26)
    f.dot(I, CO, 4); f.t(I, "I", -8, 14, CO)
    f.t(A, "A", 0, 12); f.t(B, "B", -9, -8); f.t(C, "C", 9, -8)
    return f.svg()


@fig
def tu_giac_noi_tiep():
    O = (0, 0)
    f = F(-2.5, 2.5, -2.4, 2.4, 35)
    A, B, C, D = (pol(O, 2, a) for a in (130, 215, 325, 50))
    f.c(O, 2)
    f.p([A, B, C, D], INK, 1.9, fP)
    f.am(A, B, D, 17, CO, 1, fO); f.am(C, B, D, 17, CO, 1, fO)
    f.lb(O, "O", -90, 13, INK, True)
    for p, s, a in ((A, "A", 130), (B, "B", 215), (C, "C", 325), (D, "D", 50)):
        f.lb(p, s, a, 13, INK, True)
    return f.svg()


@fig
def luc_giac_deu():
    O = (0, 0)
    f = F(-2.5, 2.5, -2.4, 2.4, 35)
    h = [pol(O, 2, 60 * k) for k in range(6)]
    f.c(O, 2, MU, 1.4)
    f.am(O, h[0], h[1], 18, CO, 1, fO)
    f.p(h, BL, 2, fB, op=.5)
    for i in range(3):
        f.l(h[i], h[i + 3], CO, 1.2, "4 3")
    f.am(O, h[0], h[1], 18, CO); f.t(O, "60°", 32, 13, CO)
    for p, s, k in zip(h, "CBAFED", range(6)):
        f.lb(p, s, 60 * k, 13, INK, True)
    f.lb(O, "O", -90, 13, INK, True)
    return f.svg()


@fig
def hinh_tru():
    f = F(-1.8, 1.8, -.65, 3.3, 38)
    r, e, h = 1.4, .5, 2.7
    f.p([(-r, 0), (r, 0), (r, h), (-r, h)], None, 0, "#edf3fd")
    f.e((0, 0), r, e, None, 0, "#edf3fd"); f.ring((0, 0), r, e); f.e((0, h), r, e, INK, 1.7, fB)
    f.l((-r, 0), (-r, h)); f.l((r, 0), (r, h)); f.l((0, 0), (0, h), CO, 1.7, "5 4"); f.l((0, 0), (r, 0), BL, 1.8)
    f.dot((0, 0)); f.dot((0, h)); f.t((r / 2, 0), "r", 0, 10, BL); f.t((0, h / 2), "h", 10, 0, CO)
    return f.svg()


@fig
def hinh_non():
    f = F(-1.8, 1.8, -.65, 3.1, 38)
    r, e, h = 1.4, .5, 2.9
    f.p([(-r, 0), (r, 0), (0, h)], None, 0, "#edf3fd"); f.e((0, 0), r, e, None, 0, "#edf3fd")
    f.ring((0, 0), r, e); f.l((-r, 0), (0, h)); f.l((r, 0), (0, h), GR, 2.1)
    f.l((0, 0), (0, h), CO, 1.7, "5 4"); f.l((0, 0), (r, 0), BL, 1.8); f.ra((0, 0), (r, 0), (0, h), 8)
    f.dot((0, 0)); f.t((r / 2, 0), "r", 6, 10, BL); f.t((0, h / 2), "h", -10, 0, CO); f.t((r / 2, h / 2), "l", 11, 4, GR)
    return f.svg()


@fig
def hinh_cau():
    f = F(-1.9, 1.9, -1.8, 1.8, 40)
    f.c((0, 0), 1.7, INK, 1.8, "#edf3fd"); f.ring((0, 0), 1.7, .55)
    f.l((0, 0), (1.7, 0), BL, 1.9, "5 4"); f.dot((0, 0)); f.t((0, 0), "O", -11, 2); f.t((.9, 0), "R", 0, 10, BL)
    return f.svg()


# ------------------------------------------------------------------ Lớp 10
def hatch(f, pts, name, c=RL):
    """gạch bỏ một miền; name cố định để file sinh ra không đổi giữa các lần chạy"""
    f.raw(f'<defs><pattern id="kfh-{name}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0V7" stroke="{c}" stroke-width="2.4"/></pattern></defs>')
    f.path("M" + "L".join(f.P(p) for p in pts) + "Z", None, 0, f"url(#kfh-{name})")


@fig
def ven():
    f = F(-.2, 5.4, -.2, 3.1, 38)
    A, B, R = (1.9, 1.45), (3.3, 1.45), 1.4
    f.c(A, R, None, 0, "#eef4fe"); f.c(B, R, None, 0, "#fff1eb")
    y = math.sqrt(R * R - .7 * .7)
    r = num(R * f.s)
    f.path(f"M{f.P((2.6, 1.45 + y))}A{r},{r} 0 0 1 {f.P((2.6, 1.45 - y))}A{r},{r} 0 0 1 {f.P((2.6, 1.45 + y))}Z", None, 0, fY)
    f.c(A, R, BL, 2); f.c(B, R, CO, 2)
    f.t((1.1, 1.45), "A"); f.t((4.1, 1.45), "B"); f.t((2.6, 1.45), "A ∩ B")
    return f.svg()


@fig
def mien_nghiem_1():
    f = F(-1.4, 5.3, -1.2, 3.4, 32)
    d = lambda x: (4 - x) / 2
    hatch(f, [(-1.3, d(-1.3)), (5.1, d(5.1)), (5.1, 3.3), (-1.3, 3.3)], "mn1")
    f.ax()
    f.cv(d, -1.3, 5.1, BL, 2.3, 2)
    f.dot((4, 0), CO, 4); f.dot((0, 2), CO, 4); f.n((4, 0), 4, 0, -12); f.n((0, 2), 2, -9, -5)
    return f.svg()


@fig
def mien_da_giac():
    f = F(-.7, 5.6, -.7, 5.8, 32)
    # 2x + y <= 8, x + y <= 5 (thu nhỏ của bài bàn ghế)
    f.p([(0, 0), (4, 0), (3, 2), (0, 5)], None, 0, fY)
    f.ax()
    f.cv(lambda x: 8 - 2 * x, 1.35, 4.25, BL, 2, 2); f.cv(lambda x: 5 - x, -.4, 5.4, CO, 2, 2)
    for p, s, dx, dy in (((0, 0), "", 0, 0), ((4, 0), "A", -8, -12), ((3, 2), "B", 13, 7), ((0, 5), "C", 12, 6)):
        f.dot(p, INK, 4); s and f.t(p, s, dx, dy)
    return f.svg()


@fig
def nua_duong_tron_dv():
    f = F(-2.6, 2.7, -.5, 2.85, 42)
    f.ax()
    O = (0, 0)
    f.arc(O, 2, 0, 180, INK, 1.8)
    M = pol(O, 2, 130)
    f.l(O, M, CO, 2); f.arc(O, .5, 0, 130, CO, 1.6); f.t(pol(O, .72, 60), "α", 0, 0, CO)
    f.l(M, (M[0], 0), MU, 1.2, "3 3"); f.l(M, (0, M[1]), MU, 1.2, "3 3")
    f.dot(M, CO, 4); f.t(M, "M", -11, 7); f.t((M[0], 0), "cos α", -4, -12, BL); f.t((0, M[1]), "sin α", 7, 2, GR, "start")
    f.n((2, 0), 1, 0, -12); f.n((-2, 0), -1, 0, -12); f.n((0, 2), 1, 8, 8)
    return f.svg()


@fig
def tam_giac_abc():
    f = F(-.4, 4.7, -.6, 2.9, 40)
    A, B, C = (1.3, 2.5), (0, 0), (4.3, 0)
    f.p([A, B, C], INK, 1.9, fB)
    f.am(A, B, C, 18); f.am(B, A, C, 18, GR); f.am(C, A, B, 20, BL)
    f.t(A, "A", 0, 12); f.t(B, "B", -8, -9); f.t(C, "C", 8, -9)
    f.t(mid(B, C), "a", 0, -12, CO); f.t(mid(A, C), "b", 7, 10, GR); f.t(mid(A, B), "c", -10, 4, BL)
    return f.svg()


@fig
def vecto_bang_nhau():
    f = F(-.4, 4.9, -.5, 2.4, 38)
    D, C, B, A = (0, 0), (3.4, 0), (4.5, 1.9), (1.1, 1.9)
    f.l(A, D, MU, 1.4); f.l(B, C, MU, 1.4)
    f.ar(A, B, CO, 2.3, 11); f.ar(D, C, CO, 2.3, 11)
    f.t(A, "A", -7, 11); f.t(B, "B", 7, 11); f.t(C, "C", 8, -10); f.t(D, "D", -8, -10)
    return f.svg()


@fig
def quy_tac_hbh():
    f = F(-.4, 4.9, -.5, 2.4, 38)
    A, B, C, D = (0, 0), (3.2, 0), (4.4, 1.9), (1.2, 1.9)
    f.l(B, C, MU, 1.4, "5 4"); f.l(D, C, MU, 1.4, "5 4")
    f.ar(A, B, BL, 2.3, 11); f.ar(A, D, GR, 2.3, 11); f.ar(A, C, CO, 2.6, 12)
    f.t(A, "A", -8, -10); f.t(B, "B", 7, -11); f.t(C, "C", 8, 9); f.t(D, "D", -6, 11)
    return f.svg()


@fig
def hop_rau():
    f = F(-.3, 7.7, -.9, 1.7, 36)
    f.p([(2, .2), (4.8, .2), (4.8, 1.2), (2, 1.2)], BL, 2, fB)
    f.l((3.2, .2), (3.2, 1.2), CO, 2.6); f.l((.3, .7), (2, .7), BL, 2); f.l((4.8, .7), (7, .7), BL, 2)
    f.l((.3, .45), (.3, .95), BL, 2); f.l((7, .45), (7, .95), BL, 2)
    for x, s in ((.3, "nhỏ nhất"), (2, "Q₁"), (3.2, "Q₂"), (4.8, "Q₃"), (7, "lớn nhất")):
        (f.s_ if len(s) > 3 else f.t)((x, .1), s, 14 if x == .3 else -8 if x == 7 else 0, -14)
    f.ar((3.7, 1.45), (4.8, 1.45), MU, 1.1, 6); f.ar((3.1, 1.45), (2, 1.45), MU, 1.1, 6); f.t((3.4, 1.45), "Δ", 0, 0, MU)
    f.o[-1] = f.o[-1].replace("Δ", 'Δ<tspan dy="4" font-size="10">Q</tspan>')
    return f.svg()


@fig
def parabol_dinh():
    f = F(-1.1, 5.2, -1.7, 4.3, 32)
    f.ax()
    g = lambda x: x * x - 4 * x + 3
    f.l((2, -1.5), (2, 4), MU, 1.3, "5 4")
    f.cv(g, -.22, 4.22)
    f.dot((2, -1), CO, 4.5); f.t((2, -1), "I", 11, -5, CO)
    for p in ((1, 0), (3, 0), (0, 3), (4, 3)):
        f.dot(p, BL, 3.5)
    f.n((1, 0), 1, -8, -11); f.n((3, 0), 3, 9, -11); f.n((0, 3), 3, -9, -4); f.t((2, 4), "x = 2", 5, -3, MU, "start")
    return f.svg()


@fig
def dau_tam_thuc():
    f = F(-3, 3.2, -1.7, 2.4, 38)
    g = lambda x: .75 * (x * x - 1.7)
    r = math.sqrt(1.7)
    f.ar((-2.9, 0), (3.1, 0), INK, 1.4); f.t((3.1, 0), "x", -4, -13)
    f.cv(g, -2.2, -r, CO, 2.6); f.cv(g, -r, r, BL, 2.6); f.cv(g, r, 2.2, CO, 2.6)
    f.dot((-r, 0), INK, 4); f.dot((r, 0), INK, 4); f.t((-r, 0), "x₁", -9, -13); f.t((r, 0), "x₂", 11, -13)
    for x, s, c in ((-2.4, "+", CO), (0, "−", BL), (2.4, "+", CO)):
        f.n((x, 0), s, 0, 14, c)
    return f.svg()


@fig
def duong_tron_oxy():
    f = F(-.7, 5.6, -.7, 4.3, 34)
    f.ax()
    I, R = (2.4, 1.8), 1.5
    M = pol(I, R, 50)
    t = unit((-(M[1] - I[1]), M[0] - I[0]))
    f.c(I, R, BL, 2, "#f3f7fe"); f.l(add(M, mul(t, 1.7)), sub(M, mul(t, 2)), CO, 2); f.ar(I, M, GR, 2)
    f.ra(M, I, sub(M, t)); f.lb(I, "I", -120, 13, INK, True); f.t(M, "M", 12, 8); f.t(mid(I, M), "R", -8, 9, GR); f.dot(M)
    return f.svg()


@fig
def elip():
    a, b = 2.6, 1.6
    c = math.sqrt(a * a - b * b)
    f = F(-3.1, 3.2, -2, 2.2, 36)
    f.ax(o=False)
    f.e((0, 0), a, b, BL, 2.2)
    M = (a * math.cos(1), b * math.sin(1))
    f.l((-c, 0), M, CO, 1.6); f.l((c, 0), M, CO, 1.6)
    f.dot(M); f.t(M, "M", 8, 10); f.dot((-c, 0), CO, 4); f.dot((c, 0), CO, 4); f.t((-c, 0), "F₁", 0, -13); f.t((c, 0), "F₂", 0, -13)
    f.t((a, 0), "a", 7, 9); f.t((0, b), "b", -9, 9); f.t((0, 0), "O", -8, -10)
    return f.svg()


@fig
def hypebol():
    a, b = 1, .8
    c = math.sqrt(a * a + b * b)
    f = F(-3.1, 3.2, -2, 2.2, 36)
    f.ax(o=False)
    k = b / a
    f.l((-2.4, -2.4 * k), (2.4, 2.4 * k), RL, 1.3, "5 4"); f.l((-2.4, 2.4 * k), (2.4, -2.4 * k), RL, 1.3, "5 4")
    for s in (1, -1):
        f.p([(s * a * math.cosh(t / 10), b * math.sinh(t / 10)) for t in range(-15, 16)], BL, 2.2, closed=False)
        f.dot((s * c, 0), CO, 4)
    f.t((-c, 0), "F₁", -5, -14); f.t((c, 0), "F₂", 7, -14); f.t((0, 0), "O", -8, -11)
    return f.svg()


# ------------------------------------------------------------------ Lớp 11
@fig
def duong_tron_luong_giac():
    f = F(-2.7, 2.7, -2.6, 2.7, 38)
    f.ax()
    O = (0, 0)
    f.c(O, 2)
    M = pol(O, 2, 24)
    f.l(O, M, CO, 2); f.arc(O, .6, 0, 24, CO, 1.6); f.t(pol(O, .9, 12), "α", 0, 0, CO)
    f.l(M, (M[0], 0), MU, 1.2, "3 3"); f.l(M, (0, M[1]), MU, 1.2, "3 3"); f.dot(M, CO, 4); f.t(M, "M", 10, 7)
    for x, y, s in ((1.05, 1.62, "sin + cos +"), (-1, .85, "sin + cos −"), (-1, -.9, "sin − cos −"), (1, -.9, "sin − cos +")):
        a, b = s[:5], s[6:]
        if y > 1:
            continue
        f.s_((x, y), a, 0, 7, GR if "+" in a else BL); f.s_((x, y), b, 0, -8, GR if "+" in b else BL)
    f.s_((.62, 1.4), "sin +", 0, 7, GR); f.s_((.62, 1.4), "cos +", 0, -8, GR)
    f.t((2, 0), "A", 9, -11)
    return f.svg()


def luong_giac(g, s):
    f = F(-3.7, 6.9, -1.5, 1.95, 28, sy=36)
    f.ax(o=False)
    for y in (1, -1):
        f.l((-3.5, y), (6.6, y), RL, 1, "4 4"); f.n((0, y), y, -10 if s == "sin" else 11, 8 if y > 0 else -8)
    f.cv(g, -3.5, 6.6, BL, 2.3, 90)
    for v, t in ((-math.pi, "−π"), (-math.pi / 2, "−π/2"), (math.pi / 2, "π/2"), (math.pi, "π"), (3 * math.pi / 2, "3π/2"), (2 * math.pi, "2π")):
        f.l((v, -.07), (v, .07), INK, 1.2)
        zero = abs(g(v)) < .1  # ở chỗ đồ thị cắt trục, đẩy số sang bên phải, về phía trống
        up = g(v) < -.5 or (zero and g(v + .3) < 0)
        f.n((v, 0), t, 15 if zero and v < 6 else -9 if v > 6 and zero else 0, (12 if up else -12) if not (zero and v > 6) else 12)
    f.t((0, 0), "O", 9 if s == "sin" else -8, -11)
    return f.svg()


@fig
def do_thi_sin(): return luong_giac(math.sin, "sin")


@fig
def do_thi_cos(): return luong_giac(math.cos, "cos")


def day_chop(f, S, A, B, C, D, diag=True):
    f.p([S, B, C], None, 0, fB); f.p([S, C, D], None, 0, "#edf3fd")
    for P, Q in ((A, B), (A, D), (A, S)) + (((A, C), (B, D)) if diag else ()):
        f.h_(P, Q, INK, 1.3)
    f.p([S, B, C, D], INK, 1.8); f.l(S, C)


@fig
def chop_giao_tuyen():
    f = F(-.4, 4.9, -1.2, 3.1, 38)
    A, B, C, D, S = (1.2, .5), (0, -.8), (3.1, -.8), (4.5, .5), (1.8, 2.7)
    day_chop(f, S, A, B, C, D)
    O = meet(A, C, B, D)
    f.l(S, O, CO, 2.2, "6 4"); f.dot(O, CO, 4)
    f.t(S, "S", 0, 12); f.t(A, "A", -9, 7); f.t(B, "B", -8, -9); f.t(C, "C", 5, -12); f.t(D, "D", 11, 0); f.t(O, "O", 0, -14, CO)
    return f.svg()


def hop(f, w=2.6, h=1.9, d=(1, .75), O=(0, 0)):
    A, B = add(O, d), O
    C, D = add(O, (w, 0)), add(add(O, (w, 0)), d)
    u = (0, h)
    A1, B1, C1, D1 = (add(p, u) for p in (A, B, C, D))
    f.p([B, C, C1, B1], None, 0, fB); f.p([C, D, D1, C1], None, 0, "#edf3fd"); f.p([A1, B1, C1, D1], None, 0, "#f6f9fe")
    f.h_(A, B, INK, 1.3); f.h_(A, D, INK, 1.3); f.h_(A, A1, INK, 1.3)
    f.p([B, C, C1, B1], INK, 1.8); f.p([C, D, D1, C1], INK, 1.8, closed=False); f.p([D1, A1, B1], INK, 1.8, closed=False)
    return A, B, C, D, A1, B1, C1, D1


def ten_hop(f, v):
    for p, s, dx, dy in zip(v, ("A", "B", "C", "D", "A′", "B′", "C′", "D′"), (-9, -8, 5, 11, -4, -12, 12, 11), (6, -9, -12, -3, 12, 2, -9, 9)):
        f.t(p, s, dx, dy)


@fig
def hinh_hop():
    f = F(-.5, 4.1, -.45, 3.1, 40)
    ten_hop(f, hop(f))
    return f.svg()


@fig
def quy_tac_hinh_hop():
    f = F(-.5, 4.1, -.45, 3.1, 40)
    v = hop(f)
    A, B, C, D, A1, B1, C1, D1 = v
    f.ar(A, B, BL, 2.2, 9); f.ar(A, D, GR, 2.2, 9); f.ar(A, A1, PU, 2.2, 9); f.ar(A, C1, CO, 2.6, 11)
    ten_hop(f, v)
    return f.svg()


@fig
def mu_loga():
    f = F(-2.6, 4.4, -2.6, 4.4, 28)
    f.ax()
    f.l((-2.4, -2.4), (4.1, 4.1), RL, 1.4, "5 4")
    f.cv(lambda x: 2 ** x, -2.5, 2.05, BL); f.cv(lambda x: math.log2(x), .18, 4.2, CO)
    f.dot((0, 1), BL); f.dot((1, 0), CO); f.n((0, 1), 1, -9, 5); f.n((1, 0), 1, 3, -12)
    f.t((2, 4), "y = 2ˣ", 5, 0, BL, "start"); f.t((3.4, 1.5), "y = log₂x", 4, -13, CO); f.t((3.8, 3.1), "y = x", 4, 0, MU)
    return f.svg()


@fig
def chop_vuong():
    f = F(-.4, 4.9, -1.2, 3.3, 38)
    A, B, C, D = (1.2, .5), (0, -.8), (3.2, -.8), (4.4, .5)
    S = (1.2, 2.9)
    day_chop(f, S, A, B, C, D, False)
    f.l(S, A, CO, 2, "6 4")
    f.ra(A, D, S, 9, CO); f.ra(A, B, S, 9, CO); f.ra(B, C, S, 9, GR); f.ra(D, C, S, 9, GR)
    f.t(S, "S", 0, 12); f.t(A, "A", -11, 5); f.t(B, "B", -8, -9); f.t(C, "C", 5, -12); f.t(D, "D", 11, 0)
    return f.svg()


@fig
def tiep_tuyen_dt():
    f = F(-1.15, 4.7, -.8, 4.2, 36)
    f.ax()
    g = lambda x: .28 * (x - .6) ** 2 + .5
    d = .56 * 2
    x0 = 2.6
    M = (x0, g(x0))
    f.cv(g, -.7, 4.1); f.l((x0 - 1.4, M[1] - 1.4 * d), (x0 + 1.9, M[1] + 1.9 * d), CO, 2)
    f.proj(M); f.dot(M, INK, 4.5); f.t(M, "M", 11, -8); f.t((x0, 0), "x₀", 0, -13); f.t((0, M[1]), "f(x₀)", -4, 0, INK, "end")
    return f.svg()


# ------------------------------------------------------------------ Lớp 12
@fig
def do_thi_bac_3():
    f = F(-2.8, 2.9, -2.4, 4.2, 32)
    f.ax()
    g = lambda x: x ** 3 - 3 * x + 1
    f.cv(g, -2.08, 2.05)
    f.proj((-1, 3), MU, -1, 3); f.proj((1, -1), MU, 1, -1)
    f.dot((-1, 3), CO, 4.5); f.dot((1, -1), CO, 4.5)
    f.s_((-1, 3), "cực đại", 0, 14, CO); f.s_((1, -1), "cực tiểu", 4, -14, CO)
    return f.svg()


@fig
def tiem_can():
    f = F(-2.8, 5, -1.7, 5.6, 29)
    f.ax()
    g = lambda x: (2 * x - 1) / (x - 1)
    f.l((1, -1.6), (1, 5.4), CO, 1.6, "6 4"); f.l((-2.7, 2), (4.7, 2), CO, 1.6, "6 4")
    f.cv(g, -2.7, .72); f.cv(g, 1.3, 4.7)
    f.t((1, -1.4), "x = 1", 6, 0, CO, "start"); f.t((4.7, 2), "y = 2", 0, -12, CO, "end"); f.n((1, 0), 1, 8, -12); f.n((0, 2), 2, -9, -9)
    return f.svg()


@fig
def dang_bac_3():
    f = F(-1.2, 7.6, -5.2, 1.5, 33)
    for x, y, sg, k, s in ((0, 0, 1, 1, "a > 0, 2 cực trị"), (4.6, 0, -1, 1, "a < 0, 2 cực trị"), (0, -3.5, 1, 0, "a > 0, 0 cực trị"), (4.6, -3.5, -1, 0, "a < 0, 0 cực trị")):
        x += 1.1 if x < 1 else .6
        g = (lambda t: sg * (t ** 3 - 1.4 * t) * .9) if k else (lambda t: sg * (t ** 3 + .25 * t) * .62)
        r = 1.42 if k else 1.18
        f.p([(x + t / 20 * r, y + g(t / 20 * r)) for t in range(-20, 21)], BL if sg > 0 else CO, 2.4, closed=False)
        f.dot((x, y), INK, 3)
        f.s_((x, y - 1.2), s, 0, -10)
    return f.svg()


@fig
def oxyz():
    f = F(-2, 3.4, -1.9, 3.2, 38)
    O = (0, 0)
    ex, ey, ez = (-.62, -.55), (1, 0), (0, 1)
    P = lambda x, y, z: add(add(mul(ex, x), mul(ey, y)), mul(ez, z))
    f.ar(O, P(2.9, 0, 0), INK, 1.4); f.ar(O, P(0, 3.2, 0), INK, 1.4); f.ar(O, P(0, 0, 3), INK, 1.4)
    M, H = P(1.8, 2.2, 1.9), P(1.8, 2.2, 0)
    for a, b in ((M, H), (H, P(1.8, 0, 0)), (H, P(0, 2.2, 0)), (M, P(0, 0, 1.9)), (O, H)):
        f.l(a, b, MU, 1.2, "4 3")
    f.ar(O, P(1, 0, 0), BL, 2.4, 8); f.ar(O, P(0, 1, 0), GR, 2.4, 8); f.ar(O, P(0, 0, 1), PU, 2.4, 8)
    f.dot(M, CO, 4.5); f.t(M, "M(a; b; c)", 8, 0, CO, "start")
    f.t(P(2.9, 0, 0), "x", 11, -3); f.t(P(0, 3.2, 0), "y", -3, -12); f.t(P(0, 0, 3), "z", 11, -5); f.t(O, "O", -9, 5)
    f.t(P(1, 0, 0), "i", -7, 8, BL); f.t(P(0, .55, 0), "j", 0, 11, GR); f.t(P(0, 0, 1), "k", -9, 0, PU)
    return f.svg()


@fig
def hinh_thang_cong():
    f = F(-.7, 5, -.7, 3.3, 38)
    g = lambda x: .5 * math.sin(1.2 * x) + 1.7
    a, b = 1, 3.9
    f.p([(a, 0)] + [(a + (b - a) * i / 30, g(a + (b - a) * i / 30)) for i in range(31)] + [(b, 0)], None, 0, fY)
    f.ax()
    f.cv(g, .3, 4.5); f.l((a, 0), (a, g(a)), CO, 1.8); f.l((b, 0), (b, g(b)), CO, 1.8)
    f.t((a, 0), "a", 0, -12); f.t((b, 0), "b", 0, -12); f.t((2.5, .9), "S"); f.t((.75, g(.75)), "y = f(x)", 6, 16, BL)
    return f.svg()


@fig
def dien_tich_hai_dt():
    f = F(-2.6, 4.3, -.8, 5, 31)
    n = 30
    up = [(-1 + 3 * i / n, 1 + 3 * i / n) for i in range(n + 1)]
    f.p(up + [(x, x * x) for x, _ in reversed(up)], None, 0, fY)
    f.ax()
    f.cv(lambda x: x * x, -2.15, 2.15); f.cv(lambda x: x + 2, -2.4, 2.7, CO, 2.2, 2)
    f.proj((-1, 1), MU, -1); f.proj((2, 4), MU, 2); f.dot((-1, 1)); f.dot((2, 4))
    f.t((-2.1, 4.4), "y = x²", 8, 0, BL, "start"); f.t((2.3, 3.8), "y = x + 2", 0, 0, CO, "start"); f.t((.6, 1.45), "S")
    return f.svg()


@fig
def mat_phang_n():
    f = F(-.3, 5.4, -.4, 3.2, 38)
    f.p([(0, 0), (3.7, 0), (5.1, 1.5), (1.4, 1.5)], INK, 1.8, fB)
    M = (2.5, .75)
    f.ar(M, (2.5, 2.9), CO, 2.4, 11); f.l(M, (3.8, .75), MU, 1.4); f.l(M, (2, .2), MU, 1.4)
    f.ra(M, (3.8, .75), (2.5, 2.9)); f.ra(M, (2, .2), (2.5, 2.9), 8)
    f.dot(M); f.t(M, "M", 11, -11); f.t((2.5, 2.8), "n", 12, 0, CO); f.t((.55, .2), "P")
    f.path(f"M{num(float(f.X(2.5)) + 7)},{num(float(f.Y(2.8)) - 8)}h10m-3,-2.5l3,2.5l-3,2.5", CO, 1.1)
    return f.svg()


@fig
def mat_cau_cat():
    f = F(-2.1, 2.3, -2.1, 2, 40)
    I, R, d = (0, 0), 1.8, 1
    r = math.sqrt(R * R - d * d)
    f.c(I, R, INK, 1.8, "#edf3fd")
    H = (0, -d)
    f.e(H, r, .34, None, 0, fO); f.ring(H, r, .34, CO, 1.9)
    A = (r, -d)
    f.l(I, H, BL, 1.8, "5 4"); f.l(I, A, INK, 1.7); f.l(H, A, CO, 1.7); f.ra(H, A, I, 8)
    f.dot(I); f.dot(H, CO); f.t(I, "I", -10, 5); f.t(H, "H", -10, 1); f.t(mid(I, H), "d", -9, 0, BL); f.t(mid(I, A), "R", 8, 7); f.t(mid(H, A), "r", 2, -10, CO)
    return f.svg()


@fig
def so_do_cay_bayes():
    f = F(-.2, 6.1, -.1, 4.2, 40)
    r = (0, 2)
    f.dot(r)
    def bar(p, w=9): f.path(f"M{num(float(f.X(p[0])) - w / 2)},{num(float(f.Y(p[1])) - 8.5)}h{w}", INK, 1.3)
    for y, a, c in ((3.1, 0, BL), (.9, 1, BL)):
        f.l(r, (2.5 - .3, y), BL, 1.8); f.c((2.5, y), .3, BL, 1.6, fB); f.t((2.5, y), "B")
        if a:
            bar((2.5, y))
        f.t(lerp(r, (2.2, y), .5), "P(B)", -4, 13 if y > 2 else -13, BL)
        if a:
            q = lerp(r, (2.2, y), .5)
            f.path(f"M{num(float(f.X(q[0])) - 1)},{num(float(f.Y(q[1])) + 4.5)}h8", BL, 1.2)
        for dy, b in ((.55, 0), (-.55, 1)):
            f.l((2.8, y), (5.6 - .3, y + dy), CO, 1.8); f.c((5.6, y + dy), .3, CO, 1.6, fO if not b else "#fff"); f.t((5.6, y + dy), "A")
            if b:
                bar((5.6, y + dy))
        f.t((4.1, y + .33), "P(A | B)", 0, 13, CO)
        if a:
            f.path(f"M{num(float(f.X(4.1)) + 11)},{num(float(f.Y(y + .33)) - 21.5)}h8", CO, 1.2)
    return f.svg()
