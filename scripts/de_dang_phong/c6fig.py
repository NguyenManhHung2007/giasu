"""Hình vẽ cho lời giải Câu 6 (hình học) của 6 đề Đăng Phong.
Màu: đen = hình đề cho, xanh dương = vẽ thêm ở ý b, xanh lá = ý c, đỏ = góc vuông / góc cần chứng minh.
Ghi ra data/exams/fig/dp{n}.0.<chỉ số câu>.sol.svg
Chạy: python3 scripts/de_dang_phong/c6fig.py data/exams/fig"""
import math, sys, os

OUT = sys.argv[1] if len(sys.argv) > 1 else "data/exams/fig"
BLACK, BLUE, GREEN, RED = "#111827", "#2563eb", "#059669", "#dc2626"


def unit(p, q):
    dx, dy = q[0] - p[0], q[1] - p[1]; l = math.hypot(dx, dy); return (dx / l, dy / l)
def add(p, q, k=1): return (p[0] + k * q[0], p[1] + k * q[1])
def mid(p, q): return ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
def foot(p, a, b):  # chân đường vuông góc từ p xuống đường thẳng ab
    ux, uy = unit(a, b); t = (p[0] - a[0]) * ux + (p[1] - a[1]) * uy; return (a[0] + t * ux, a[1] + t * uy)
def inter(a, b, c, d):  # giao hai đường thẳng ab, cd
    x1, y1 = a; x2, y2 = b; x3, y3 = c; x4, y4 = d
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
def second(a, d, R=1):  # giao thứ hai (gần a) của đường thẳng a->d với đường tròn tâm O bán kính R
    dx, dy = d[0] - a[0], d[1] - a[1]
    A = dx * dx + dy * dy; B = 2 * (a[0] * dx + a[1] * dy); C = a[0] ** 2 + a[1] ** 2 - R * R
    ts = sorted([(-B - math.sqrt(B * B - 4 * A * C)) / (2 * A), (-B + math.sqrt(B * B - 4 * A * C)) / (2 * A)])
    return [(a[0] + t * dx, a[1] + t * dy) for t in ts]
def tangents(P, R=1):  # hai tiếp điểm từ P (trên trục ngang qua O khi P=(d,0))
    d = math.hypot(*P); ang = math.atan2(P[1], P[0]); t = math.acos(R / d)
    return (math.cos(ang + t) * R, math.sin(ang + t) * R), (math.cos(ang - t) * R, math.sin(ang - t) * R)


class Fig:
    def __init__(self, xmin, xmax, ymin, ymax, W=430):
        self.k = W / (xmax - xmin); self.x0, self.y1 = xmin, ymax
        self.W, self.H = W, round((ymax - ymin) * self.k)
        self.back, self.lines, self.marks, self.pts = [], [], [], []
    def P(self, p): return (round((p[0] - self.x0) * self.k, 1), round((self.y1 - p[1]) * self.k, 1))
    def circle(self, c, r, color=BLACK, w=1.8, fill="none", dash=False):
        x, y = self.P(c)
        self.lines.append(f'<circle cx="{x}" cy="{y}" r="{round(r * self.k, 1)}" fill="{fill}" stroke="{color}" stroke-width="{w}"{" stroke-dasharray=\"6 4\"" if dash else ""}/>')
    def seg(self, a, b, color=BLACK, w=1.8, dash=False):
        (x1, y1), (x2, y2) = self.P(a), self.P(b)
        self.lines.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{w}"{" stroke-dasharray=\"6 4\"" if dash else ""}/>')
    def poly(self, ps, fill, op=0.18):
        self.back.append(f'<polygon points="{" ".join("%s,%s" % self.P(p) for p in ps)}" fill="{fill}" fill-opacity="{op}" stroke="none"/>')
    def path(self, d, fill, op=0.18):
        self.back.append(f'<path d="{d}" fill="{fill}" fill-opacity="{op}" stroke="none"/>')
    def right(self, v, a, b, s=0.11, color=RED):
        e1, e2 = unit(v, a), unit(v, b)
        p1 = add(v, e1, s); p3 = add(v, e2, s); p2 = add(p1, e2, s)
        self.marks.append(f'<polyline points="{" ".join("%s,%s" % self.P(p) for p in (p1, p2, p3))}" fill="none" stroke="{color}" stroke-width="1.5"/>')
    def angle(self, v, a, b, r=0.22, color=RED, n=1, label=None):
        a1, a2 = math.atan2(a[1] - v[1], a[0] - v[0]), math.atan2(b[1] - v[1], b[0] - v[0])
        d = (a2 - a1) % (2 * math.pi)
        if d > math.pi: a1, a2, d = a2, a1, 2 * math.pi - d
        for i in range(n):
            rr = r + i * 0.05
            pts = [self.P((v[0] + rr * math.cos(a1 + d * j / 20), v[1] + rr * math.sin(a1 + d * j / 20))) for j in range(21)]
            self.marks.append(f'<polyline points="{" ".join("%s,%s" % p for p in pts)}" fill="none" stroke="{color}" stroke-width="1.6"/>')
        if label:
            am = a1 + d / 2; x, y = self.P((v[0] + (r + 0.14) * math.cos(am), v[1] + (r + 0.14) * math.sin(am)))
            self.marks.append(f'<text x="{x}" y="{y + 4}" font-size="12" fill="{color}" text-anchor="middle">{label}</text>')
    def pt(self, p, name, dx=0.0, dy=0.0, color=BLACK):
        x, y = self.P(p); lx, ly = self.P((p[0] + dx, p[1] + dy))
        self.pts.append(f'<circle cx="{x}" cy="{y}" r="2.8" fill="{color}"/><text x="{lx}" y="{ly + 5}" font-size="16" font-style="italic" fill="{color}" text-anchor="middle">{name}</text>')
    def arcpath(self, c, r, t0, t1, n=40):  # cung từ góc t0 đến t1 (radian, ngược chiều kim đồng hồ)
        return [(c[0] + r * math.cos(t0 + (t1 - t0) * i / n), c[1] + r * math.sin(t0 + (t1 - t0) * i / n)) for i in range(n + 1)]
    def svg(self, legend):
        leg = "".join(f'<tspan fill="{c}">■ {t}</tspan>  ' for c, t in legend)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.W} {self.H + 26}" width="{self.W}" style="max-width:100%;height:auto;font-family:Inter,Arial,sans-serif">'
                + "".join(self.back) + "".join(self.lines) + "".join(self.marks) + "".join(self.pts)
                + f'<text x="4" y="{self.H + 18}" font-size="11.5">{leg}</text></svg>')


QI = {2: 4, 3: 4}  # Đề 02, 03 thiếu Câu 5 (file gốc bị cắt) nên Câu 6 là câu thứ 5 trong JSON
def save(n, f, legend):
    open(os.path.join(OUT, f"dp{n}.0.{QI.get(n, 5)}.sol.svg"), "w", encoding="utf-8").write(f.svg(legend))


O = (0.0, 0.0)
LEG = [(BLACK, "đề cho"), (BLUE, "ý b"), (GREEN, "ý c"), (RED, "góc vuông / góc cần dùng")]

# ---------- Đề 01: M ngoài (O), OM = 2R; đường kính AC; tam giác MBC
M = (2.0, 0.0); A, B = tangents(M); H = foot(A, O, M); C = (-A[0], -A[1])
f = Fig(-1.35, 2.35, -1.25, 1.2)
f.poly([M, B, C], GREEN, 0.16); f.poly([O, B, C], GREEN, 0.10)
f.circle(O, 1); f.seg(M, A); f.seg(M, B); f.seg(O, M); f.seg(A, B)
f.seg(O, A, dash=True); f.seg(O, B, dash=True)
f.seg(A, C, BLUE); f.seg(B, C, BLUE); f.seg(M, C, GREEN, dash=True)
f.right(A, O, M); f.right(H, A, M); f.right(B, A, C)
f.pt(O, "O", -0.02, 0.13); f.pt(M, "M", 0.13, 0); f.pt(A, "A", 0, 0.14); f.pt(B, "B", 0.04, -0.17); f.pt(H, "H", 0.12, 0.1); f.pt(C, "C", -0.12, -0.12)
save(1, f, LEG)

# ---------- Đề 02: A ngoài (O); tiếp tuyến AB, AC; đường kính BD; AD cắt (O) tại E
A = (2.4, 0.0); B, C = tangents(A); H = foot(B, O, A); D = (-B[0], -B[1]); E = second(A, D)[0]
f = Fig(-1.3, 2.75, -1.25, 1.2)
f.poly([A, E, H], GREEN, 0.18); f.poly([A, O, D], GREEN, 0.08)
f.circle(O, 1); f.seg(A, B); f.seg(A, C); f.seg(O, A); f.seg(B, C)
f.seg(O, B, dash=True); f.seg(O, C, dash=True)
f.seg(B, D, BLUE); f.seg(A, D, BLUE); f.seg(B, E, BLUE, dash=True)
f.seg(H, E, GREEN); f.seg(O, D, GREEN, w=2.4)
f.right(B, A, O); f.right(H, A, B); f.right(E, B, A)
f.angle(H, A, E, 0.2, RED, 2); f.angle(D, A, O, 0.24, RED, 2)
f.pt(O, "O", -0.13, 0.05); f.pt(A, "A", 0.13, 0); f.pt(B, "B", 0, 0.14); f.pt(C, "C", 0.02, -0.17); f.pt(H, "H", 0.06, 0.13); f.pt(D, "D", -0.12, -0.1); f.pt(E, "E", 0.08, -0.16)
save(2, f, LEG)

# ---------- Đề 03: tam giác ABC nội tiếp, ba đường cao AD, BE, CF, trực tâm H; đường kính AK; I trung điểm BC
ang = lambda t: (math.cos(math.radians(t)), math.sin(math.radians(t)))
A, B, C = ang(112), ang(212), ang(332)
D, E, F = foot(A, B, C), foot(B, A, C), foot(C, A, B); H = inter(A, D, B, E); K = (-A[0], -A[1]); I = mid(B, C)
f = Fig(-1.3, 1.3, -1.25, 1.2, W=380)
f.poly([B, H, C, K], BLUE, 0.10)
f.circle(O, 1); f.seg(A, B); f.seg(B, C); f.seg(C, A); f.seg(A, D); f.seg(B, E); f.seg(C, F)
f.seg(A, K, BLUE); f.seg(B, K, BLUE); f.seg(C, K, BLUE); f.seg(H, K, BLUE, dash=True); f.seg(O, I, BLUE, dash=True)
f.seg(E, F, GREEN, w=2.4); f.seg(O, A, GREEN)
f.right(D, A, C); f.right(E, B, C); f.right(F, C, B); f.right(B, A, K, 0.09, BLUE); f.right(C, A, K, 0.09, BLUE)
f.pt(A, "A", 0, 0.14); f.pt(B, "B", -0.13, -0.05); f.pt(C, "C", 0.13, -0.06); f.pt(D, "D", 0.04, -0.16); f.pt(E, "E", 0.12, 0.05); f.pt(F, "F", -0.13, 0.03)
f.pt(H, "H", 0.11, 0.06); f.pt(O, "O", -0.14, -0.03); f.pt(K, "K", 0.05, -0.16); f.pt(I, "I", 0.03, -0.17)
save(3, f, LEG)

# ---------- Đề 04: M ngoài (O), MA = R√3 (OM = 2R); đường kính AC; MC cắt (O) tại E; tiếp tuyến tại C cắt MB tại I
M = (2.0, 0.0); A, B = tangents(M); H = foot(A, O, M); C = (-A[0], -A[1]); E = second(M, C)[0]
tC = (C[0] + C[1], C[1] - C[0])  # một điểm khác trên tiếp tuyến tại C
I = inter(C, tC, M, B)
f = Fig(-1.3, 2.35, -2.3, 1.2)
tA, tB = math.atan2(A[1], A[0]), math.atan2(B[1], B[0])
f.poly([O] + f.arcpath(O, 1, tB, tA) + [O], GREEN, 0.16)  # quạt OAB (cung nhỏ AB)
f.poly([O, B, I, C], GREEN, 0.16)
f.circle(O, 1); f.seg(M, A); f.seg(M, B); f.seg(O, M); f.seg(A, B)
f.seg(O, B, dash=True)
f.seg(A, C, BLUE); f.seg(M, C, BLUE); f.seg(A, E, BLUE, dash=True); f.seg(H, E, BLUE)
f.seg(C, I, GREEN); f.seg(B, I, GREEN); f.seg(O, I, GREEN, dash=True)
f.right(A, O, M); f.right(H, A, M); f.right(E, A, M); f.right(C, O, I, 0.1, GREEN)
f.pt(O, "O", -0.15, 0.05); f.pt(M, "M", 0.13, 0); f.pt(A, "A", 0, 0.14); f.pt(B, "B", 0.12, 0.02); f.pt(H, "H", 0.1, 0.11); f.pt(C, "C", -0.14, -0.06); f.pt(E, "E", 0.0, -0.17); f.pt(I, "I", 0.12, -0.05)
save(4, f, LEG)

# ---------- Đề 05: E ngoài (O), AB = R√3 (OE = 2R); đường kính AK; EK cắt (O) tại C; OD ⊥ KC; tiếp tuyến tại K cắt OD tại F
Ept = (2.0, 0.0); A, B = tangents(Ept); H = foot(A, O, Ept); K = (-A[0], -A[1]); C = second(Ept, K)[0]
D = foot(O, Ept, K); tK = (K[0] + K[1], K[1] - K[0]); F = inter(K, tK, O, D)
f = Fig(-1.3, 2.35, -2.15, 1.2)
f.poly([A, Ept, F, K], GREEN, 0.12)
f.circle(O, 1); f.seg(Ept, A); f.seg(Ept, B); f.seg(O, Ept); f.seg(A, B)
f.seg(A, K, BLUE); f.seg(Ept, K, BLUE); f.seg(O, F, BLUE); f.seg(K, F, BLUE); f.seg(B, F, BLUE, dash=True); f.seg(H, F, BLUE, dash=True)
f.seg(F, C, GREEN); f.seg(O, C, GREEN, dash=True); f.seg(K, B, GREEN, dash=True)
f.right(A, O, Ept); f.right(H, A, Ept); f.right(D, O, Ept, 0.09); f.right(K, O, F, 0.1); f.right(C, O, F, 0.1, GREEN)
f.pt(O, "O", -0.15, 0.05); f.pt(Ept, "E", 0.13, 0); f.pt(A, "A", 0, 0.14); f.pt(B, "B", 0.13, 0.02); f.pt(H, "H", 0.1, 0.11); f.pt(K, "K", -0.14, -0.06)
f.pt(C, "C", 0.02, -0.17); f.pt(D, "D", -0.12, 0.08); f.pt(F, "F", 0.12, -0.05)
save(5, f, LEG)

# ---------- Đề 06: A ngoài (O), OA > 2R; tiếp tuyến AB, AC; tia AC cắt BO tại F; E hình chiếu của B lên AC; K = BE ∩ AO
A = (2.6, 0.0); B, C = tangents(A); H = foot(B, O, A); F = inter(A, C, B, O); E = foot(B, A, C); K = inter(B, E, O, A)
f = Fig(-1.15, 2.85, -1.75, 1.2)
f.poly([A, H, E], BLUE, 0.14); f.poly([A, F, O], BLUE, 0.07)
f.circle(O, 1); f.seg(A, B); f.seg(A, C); f.seg(O, A); f.seg(B, C)
f.seg(O, B, dash=True); f.seg(O, C, dash=True)
f.seg(C, F, BLUE); f.seg(O, F, BLUE); f.seg(B, E, BLUE); f.seg(H, E, BLUE)
f.right(B, A, O); f.right(H, A, B); f.right(E, B, A)
f.angle(H, A, E, 0.18, RED, 2); f.angle(F, C, O, 0.2, RED, 2)
f.pt(O, "O", -0.14, 0.05); f.pt(A, "A", 0.13, 0); f.pt(B, "B", 0, 0.14); f.pt(C, "C", 0.08, -0.16); f.pt(H, "H", 0.0, 0.13)
f.pt(F, "F", -0.12, -0.1); f.pt(E, "E", 0.04, -0.17); f.pt(K, "K", 0.12, 0.1, GREEN)
save(6, f, LEG)
print("ok")
