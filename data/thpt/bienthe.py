"""Câu biến thể: cùng một dạng, máy chọn số khác và tự tính đáp số nên luyện nhiều lần không bị trùng.
Mỗi hàm @tpl(lớp, số câu) nhận bộ sinh số r; số xấu thì raise Skip để chọn lại."""
import random
import lib
from lib import *
from fig import *
from sympy import *
from itertools import product, combinations
x, t = symbols("x t", real=True)
R_ = Rational
class Skip(Exception): pass
def need(c):
    if not c: raise Skip
def tpl(g, n=5):
    def deco(f):
        grade(g); seen, k, last = set(), 0, 0
        for i in range(4000):
            if k >= 2*n or (k >= n and i-last > 250): break  # dạng ít số đẹp: đủ n là được
            r = random.Random(f"{f.__name__}-{i}"); before = len(lib.Q); lib._ctx["tpl"] = f.__name__
            try: f(r)
            except (Skip, AssertionError): del lib.Q[before:]; continue
            finally: lib._ctx["tpl"] = None
            key = lib.Q[-1]["question"]+str(lib.Q[-1]["choices"])
            if lib.Q[-1]["question"] in seen: del lib.Q[before:]; continue
            seen.add(lib.Q[-1]["question"]); k += 1; last = i
        assert k >= n, f"{f.__name__}: chỉ sinh được {k}"
        return f
    return deco
def V(*a): return Matrix(a)
def fr(v):
    v = nsimplify(v)
    if not v.is_Rational: return latex(v).replace("\\frac", "\\dfrac")
    return str(v) if v.q == 1 else ("-" if v < 0 else "")+rf"\dfrac{{{abs(v.p)}}}{{{v.q}}}"
def dv(v, nd=None): return vn(v, nd).replace(",", "{,}")   # số thập phân trong công thức
def exact(v, nd=2):  # số thập phân hữu hạn không quá nd chữ số
    v = nsimplify(v); need(v.is_Rational and (v*10**nd).q == 1); return vn(v)
def pl(cs, v="x"):
    """Đa thức từ hệ số bậc cao xuống"""
    n, out = len(cs)-1, ""
    for i, c in enumerate(cs):
        c = nsimplify(c); d = n-i
        if c == 0: continue
        a = abs(c); body = "" if d == 0 else v if d == 1 else f"{v}^{d}"
        s = (fr(a) if a != 1 or d == 0 else "")+body
        out += ("-" if c < 0 else "+" if out else "")+s
    return out or "0"
def lin(cs, vs):
    out = ""
    for c, v in zip(cs, vs):
        if c == 0: continue
        a = abs(c); s = (fr(a) if a != 1 or not v else "")+v; out += ("-" if c < 0 else "+" if out else "")+s
    return out
def pm(v, a):  # (x-a)
    return v if a == 0 else f"{v}{'-' if a > 0 else '+'}{abs(a)}"
def sq(v, a): return f"{v}^2" if a == 0 else f"({pm(v, a)})^2"
def pt(p): return "("+";\\,".join(fr(v) for v in p)+")"
def dsv(r, topic, diff, q, ys, fig=None, note=""):
    """ys: [(ý đúng, ý sai, giải thích)] x4; máy chọn mỗi ý đúng hay sai, luôn có ít nhất một ý mỗi loại"""
    k = [r.random() < 0.6 for _ in ys]
    if all(k): k[r.randrange(4)] = False
    if not any(k): k[r.randrange(4)] = True
    for a, b, _ in ys: assert a != b
    ds(topic, diff, q, [(a if v else b, v) for (a, b, _), v in zip(ys, k)],
       "\n\n".join(f"{'abcd'[i]}) {e}: **{'đúng' if v else 'sai'}**." for i, ((_, _, e), v) in enumerate(zip(ys, k))), k, fig, note)
def bang(head, cats, vals, lab="Số lượng"):
    return f"\n\n| {head} | " + " | ".join(cats) + " |\n|" + "---|"*(len(cats)+1) + f"\n| {lab} | " + " | ".join(map(str, vals)) + " |\n"
def iv(e): return [rf"$[{a};\,{b})$" for a, b in zip(e, e[1:])]
def gmean(e, f): return sum(R_(e[i]+e[i+1], 2)*f[i] for i in range(len(f)))/sum(f)
def gvar(e, f): g = gmean(e, f); return sum((R_(e[i]+e[i+1], 2)-g)**2*f[i] for i in range(len(f)))/sum(f)
def gq(e, f, k):
    p, c = R_(k*sum(f), 4), 0
    for i, v in enumerate(f):
        if c+v >= p: return e[i]+(p-c)/v*(e[i+1]-e[i]), i, c, p
        c += v
def med(a):
    a = sorted(a); k = len(a); return Integer(a[k//2]) if k % 2 else R_(a[k//2-1]+a[k//2], 2)
L10 = ["Mệnh đề và tập hợp", "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn", "Hệ thức lượng trong tam giác", "Vectơ", "Các số đặc trưng của mẫu số liệu không ghép nhóm", "Hàm số, đồ thị và ứng dụng", "Phương pháp tọa độ trong mặt phẳng", "Đại số tổ hợp", "Tính xác suất theo định nghĩa cổ điển"]
L11 = ["Hàm số lượng giác và phương trình lượng giác", "Dãy số. Cấp số cộng và cấp số nhân", "Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm", "Quan hệ song song trong không gian", "Giới hạn. Hàm số liên tục", "Hàm số mũ và hàm số lôgarit", "Quan hệ vuông góc trong không gian", "Các quy tắc tính xác suất", "Đạo hàm"]
L12 = ["Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số", "Vectơ và hệ trục tọa độ trong không gian", "Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm", "Nguyên hàm và tích phân", "Phương pháp tọa độ trong không gian", "Xác suất có điều kiện"]

# ================= LỚP 10 =================
@tpl(10, 4)
def t10_tap(r):
    a, b = r.randint(-6, -1), r.randint(2, 6); c, d = r.randint(a+1, b-1), r.randint(b+1, b+6)
    A, B = f"[{a};\\,{b})", f"({c};\\,{d}]"
    dsv(r, L10[0], 2, rf"Cho hai tập hợp $A={A}$ và $B={B}$.", [
        (rf"$A\cap B=({c};\,{b})$.", rf"$A\cap B=[{a};\,{d}]$.", rf"$A\cap B=\{{x\mid {c}<x<{b}\}}=({c};{b})$"),
        (rf"$A\cup B=[{a};\,{d}]$.", rf"$A\cup B=({c};\,{b})$.", rf"$A\cup B=\{{x\mid {a}\le x\le{d}\}}=[{a};{d}]$"),
        (rf"$A\setminus B=[{a};\,{c}]$.", rf"$A\setminus B=[{a};\,{c})$.", rf"${c}\notin B$ nên $A\setminus B=[{a};{c}]$"),
        (rf"Tập hợp $A\cap\mathbb{{Z}}$ có {b-a} phần tử.", rf"Tập hợp $A\cap\mathbb{{Z}}$ có {b-a+1} phần tử.", rf"Các số nguyên từ ${a}$ đến ${b-1}$, có {len(range(a, b))} số")])
@tpl(10, 4)
def t10_venn(r):
    n, a, b = r.randint(38, 48), r.randint(18, 28), r.randint(16, 26); k = r.randint(4, 9); u = n-k; c = a+b-u; need(3 <= c < min(a, b)-2)
    m1, m2 = r.choice([("bóng đá", "cầu lông"), ("bơi lội", "bóng rổ"), ("âm nhạc", "hội họa")])
    tln(L10[0], 2, f"Lớp có {n} học sinh, trong đó {a} em thích {m1}, {b} em thích {m2}, {k} em không thích môn nào trong hai môn. Có bao nhiêu em chỉ thích {m1} mà không thích {m2}?", str(a-c),
        rf"Số em thích ít nhất một môn: ${n}-{k}={u}$. Số em thích cả hai: ${a}+{b}-{u}={c}$. Chỉ thích {m1}: ${a}-{c}={a-c}$ em.", a-(a+b-(n-k)))
@tpl(10, 5)
def t10_qhtt(r):
    a = r.randint(6, 12); b, c = r.randint(3, a-2), r.randint(3, a-2); need(b+c > a); p, q = r.randint(2, 9), r.randint(2, 9); need(p != q)
    vs = [(0, 0), (b, 0), (b, a-b), (a-c, c), (0, c)]; vals = [p*u+q*v for u, v in vs]
    tln(L10[1], 2, rf"Tìm giá trị lớn nhất của biểu thức $F={p}x+{q}y$ trên miền nghiệm của hệ $\begin{{cases}}0\le x\le{b}\\0\le y\le{c}\\x+y\le{a}\end{{cases}}$.", str(max(vals)),
        "Miền nghiệm là miền ngũ giác có các đỉnh " + ", ".join(f"$({u};{v})$" for u, v in vs) + ". Giá trị của $F$ lần lượt là " + "; ".join(f"${v}$" for v in vals) + f". Giá trị lớn nhất là {max(vals)}.",
        Integer(max(p*u+q*v for u in range(b+1) for v in range(c+1) if u+v <= a)))
TRI = [(5, 8, 60, 7), (3, 8, 60, 7), (8, 15, 60, 13), (7, 15, 60, 13), (6, 16, 60, 14), (10, 16, 60, 14), (3, 5, 120, 7), (7, 8, 120, 13), (6, 10, 120, 14), (5, 16, 120, 19)]
@tpl(10, 6)
def t10_tamgiac(r):
    c, b, A, a = r.choice(TRI); S = simplify(R_(b*c, 2)*sin(A*pi/180)); Rr = simplify(a/(2*sin(A*pi/180))); cb = R_(a*a+c*c-b*b, 2*a*c)
    assert a*a == b*b+c*c-2*b*c*cos(A*pi/180)
    wa = simplify(sqrt(b*b+c*c+2*b*c*cos(A*pi/180)))
    dsv(r, L10[2], 2, rf"Cho tam giác $ABC$ có $AB={c}$, $AC={b}$, $\widehat A={A}^\circ$.", [
        (f"$BC={a}$.", f"$BC={fr(wa)}$.", rf"$BC^2={c}^2+{b}^2-2\cdot{c}\cdot{b}\cdot\cos{A}^\circ={a*a}\Rightarrow BC={a}$"),
        (f"Diện tích tam giác $ABC$ bằng ${fr(S)}$.", f"Diện tích tam giác $ABC$ bằng ${fr(2*S)}$.", rf"$S=\dfrac12\cdot{c}\cdot{b}\cdot\sin{A}^\circ={fr(S)}$"),
        (f"Bán kính đường tròn ngoại tiếp bằng ${fr(Rr)}$.", f"Bán kính đường tròn ngoại tiếp bằng ${fr(2*Rr)}$.", rf"$R=\dfrac{{BC}}{{2\sin A}}={fr(Rr)}$"),
        (rf"$\cos B={fr(cb)}$.", rf"$\cos B={fr(-cb)}$.", rf"$\cos B=\dfrac{{{c}^2+{a}^2-{b}^2}}{{2\cdot{c}\cdot{a}}}={fr(cb)}$")])
@tpl(10, 4)
def t10_sin(r):
    d, A, B = r.randrange(30, 121, 10), r.randrange(40, 81, 5), r.randrange(40, 81, 5); C = 180-A-B; need(C >= 25 and A != B)
    v = rnd(d*sin(B*pi/180)/sin(C*pi/180))
    tln(L10[2], 3, rf"Từ hai vị trí $A$ và $B$ trên bờ biển cách nhau {d} m, người ta cùng nhìn thấy một chiếc phao $C$. Biết $\widehat{{CAB}}={A}^\circ$ và $\widehat{{CBA}}={B}^\circ$. Khoảng cách từ $A$ đến phao là bao nhiêu mét (làm tròn đến hàng đơn vị)?", str(v),
        rf"$\widehat C=180^\circ-{A}^\circ-{B}^\circ={C}^\circ$. Định lí sin: $AC=\dfrac{{AB\sin B}}{{\sin C}}=\dfrac{{{d}\sin{B}^\circ}}{{\sin{C}^\circ}}\approx{v}$ (m).", v)
@tpl(10, 5)
def t10_vecto(r):
    A, B, C = [V(r.randint(-5, 5), r.randint(-5, 5)) for _ in range(3)]; u, w = B-A, C-A; need(u[0]*w[1] != u[1]*w[0] and u.norm() != w.norm() and 0 not in list(u)+list(w))
    G, D = (A+B+C)/3, A+C-B; dt = u.dot(w); need(D != A+B-C and G != (A+B+C)/2)
    dsv(r, L10[3], 2, rf"Trong mặt phẳng $Oxy$, cho ba điểm $A{pt(A)}$, $B{pt(B)}$, $C{pt(C)}$.", [
        (rf"$\overrightarrow{{AB}}={pt(u)}$.", rf"$\overrightarrow{{AB}}={pt(-u)}$.", rf"$\overrightarrow{{AB}}=(x_B-x_A;y_B-y_A)={pt(u)}$"),
        (rf"$\overrightarrow{{AB}}\cdot\overrightarrow{{AC}}={dt}$.", rf"$\overrightarrow{{AB}}\cdot\overrightarrow{{AC}}={u[0]*w[0]-u[1]*w[1]}$.", rf"$\overrightarrow{{AC}}={pt(w)}$, $\overrightarrow{{AB}}\cdot\overrightarrow{{AC}}=({u[0]})\cdot({w[0]})+({u[1]})\cdot({w[1]})={dt}$"),
        (rf"Trọng tâm của tam giác $ABC$ là $G{pt(G)}$.".replace("(", r"\left(").replace(")", r"\right)"), rf"Trọng tâm của tam giác $ABC$ là $G{pt((A+B+C)/2)}$.".replace("(", r"\left(").replace(")", r"\right)"), rf"Trung bình cộng tọa độ ba đỉnh: $x_G={fr(G[0])}$, $y_G={fr(G[1])}$"),
        (rf"Tứ giác $ABCD$ là hình bình hành khi $D{pt(D)}$.", rf"Tứ giác $ABCD$ là hình bình hành khi $D{pt(A+B-C)}$.", rf"$\overrightarrow{{AD}}=\overrightarrow{{BC}}\Rightarrow D{pt(D)}$")])
@tpl(10, 4)
def t10_solieu(r):
    a = sorted(r.choice(range(4, 11)) for _ in range(10)); m = R_(sum(a), 10); q1, q2, q3 = med(a[:5]), med(a), med(a[5:]); c = sorted({v: a.count(v) for v in a}.items(), key=lambda p: -p[1]); need(c[0][1] > c[1][1] and q3 > q1)
    dsv(r, L10[4], 2, "Điểm kiểm tra của 10 học sinh được sắp xếp như sau: "+"; ".join(map(str, a))+".", [
        (f"Số trung bình là ${dv(m)}$.", f"Số trung bình là ${dv(m+R_(1, 2))}$.", rf"Tổng bằng {sum(a)}, trung bình $\dfrac{{{sum(a)}}}{{10}}={dv(m)}$"),
        (f"Mốt của mẫu số liệu là ${c[0][0]}$.", f"Mốt của mẫu số liệu là ${c[1][0]}$.", f"Số {c[0][0]} xuất hiện nhiều nhất ({c[0][1]} lần)"),
        (f"Trung vị của mẫu số liệu là ${dv(q2)}$.", f"Trung vị của mẫu số liệu là ${dv(q2+1)}$.", rf"Trung bình cộng của số thứ 5 và thứ 6: $\dfrac{{{a[4]}+{a[5]}}}2={dv(q2)}$"),
        (f"Khoảng tứ phân vị là ${dv(q3-q1)}$.", f"Khoảng tứ phân vị là ${dv(q3-q1+1)}$.", rf"$Q_1={dv(q1)}$, $Q_3={dv(q3)}$, $\Delta_Q={dv(q3-q1)}$")])
@tpl(10, 5)
def t10_parabol(r):
    a, h, k = r.choice([1, 1, -1, 2, -2]), r.randint(-3, 3), r.randint(-6, 6); need(h and k); b, c = -2*a*h, a*h*h+k
    up = a > 0; y0 = c; need(c)
    dsv(r, L10[5], 2, f"Cho hàm số $y={pl([a, b, c])}$ có đồ thị là parabol $(P)$.", [
        (f"$(P)$ có đỉnh $I({h};\\,{k})$.", f"$(P)$ có đỉnh $I({-h};\\,{k})$.", rf"$x_I=-\dfrac b{{2a}}={h}$, $y_I={k}$"),
        (f"$(P)$ cắt trục tung tại điểm $(0;\\,{y0})$.", f"$(P)$ cắt trục tung tại điểm $(0;\\,{-y0})$.", f"$x=0\\Rightarrow y={y0}$"),
        (f"Hàm số đồng biến trên khoảng $({h};\\,+\\infty)$." if up else f"Hàm số đồng biến trên khoảng $(-\\infty;\\,{h})$.", f"Hàm số nghịch biến trên khoảng $({h};\\,+\\infty)$." if up else f"Hàm số nghịch biến trên khoảng $(-\\infty;\\,{h})$.", f"$a={a}{'>' if up else '<'}0$ nên hàm số đồng biến trên ${f'({h};+{chr(92)}infty)' if up else f'(-{chr(92)}infty;{h})'}$"),
        (f"Giá trị {'nhỏ' if up else 'lớn'} nhất của hàm số là ${k}$.", f"Giá trị {'nhỏ' if up else 'lớn'} nhất của hàm số là ${h}$.", f"Giá trị {'nhỏ' if up else 'lớn'} nhất đạt tại đỉnh, bằng ${k}$")])
@tpl(10, 5)
def t10_bpt2(r):
    a, b = sorted(r.sample(range(-6, 8), 2)); s, p = a+b, a*b; need(s and p and a != -b)
    ans, w = (rf"$[{a};\,{b}]$", rf"$(-\infty;\,{a}]\cup[{b};\,+\infty)$")
    ge = r.random() < 0.5
    if ge: ans, w = w, ans
    tn(L10[5], 1, rf"Tập nghiệm của bất phương trình ${pl([1, -s, p])}\{'ge' if ge else 'le'}0$ là", ans, [w, rf"$[{-b};\,{-a}]$", rf"$({a};\,{b})$"],
       rf"Tam thức có hai nghiệm ${a}$ và ${b}$, hệ số $a=1>0$: âm giữa hai nghiệm, dương ở ngoài. Tập nghiệm là {ans}.", expand((x-a)*(x-b)-(x**2-s*x+p)) == 0)
PY = [(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10), (5, 12, 13), (12, 5, 13)]
@tpl(10, 5)
def t10_tron(r):
    a, b = r.randint(-4, 4), r.randint(-4, 4); need(a and b); u, v, R = r.choice(PY[:4]); u *= r.choice([1, -1]); v *= r.choice([1, -1]); M = (a+u, b+v); c = a*a+b*b-R*R; need(c)
    A, B, C = u, v, -(u*M[0]+v*M[1]); g = gcd(gcd(A, B), C); A, B, C = A//g, B//g, C//g; need(C)
    if A < 0: A, B, C = -A, -B, -C
    dsv(r, L10[6], 2, rf"Trong mặt phẳng $Oxy$, cho đường tròn $(C)$: $x^2+y^2{lin([-2*a, -2*b, c], ['x', 'y', '']) if -2*a < 0 else '+'+lin([-2*a, -2*b, c], ['x', 'y', ''])}=0$.", [
        (f"$(C)$ có tâm $I({a};\\,{b})$.", f"$(C)$ có tâm $I({-a};\\,{-b})$.", f"$(C)$: ${sq('x', a)}+{sq('y', b)}={R*R}$, tâm $I({a};{b})$"),
        (f"$(C)$ có bán kính bằng ${R}$.", f"$(C)$ có bán kính bằng ${R*R}$.", rf"$R=\sqrt{{{a*a}+{b*b}-({c})}}={R}$"),
        (f"Điểm $M({M[0]};\\,{M[1]})$ thuộc $(C)$.", f"Điểm $M({M[0]};\\,{M[1]})$ nằm bên trong $(C)$.", rf"$IM=\sqrt{{{u*u}+{v*v}}}={R}=R$ nên $M$ thuộc $(C)$"),
        (f"Tiếp tuyến của $(C)$ tại $M({M[0]};\\,{M[1]})$ có phương trình ${lin([A, B, C], ['x', 'y', ''])}=0$.", f"Tiếp tuyến của $(C)$ tại $M({M[0]};\\,{M[1]})$ có phương trình ${lin([A, B, -C], ['x', 'y', ''])}=0$.", rf"Tiếp tuyến qua $M$, nhận $\overrightarrow{{IM}}=({u};{v})$ làm vectơ pháp tuyến: ${lin([A, B, C], ['x', 'y', ''])}=0$")])
@tpl(10, 4)
def t10_kc(r):
    a, b, h = r.choice(PY); b *= r.choice([1, -1]); c, m, n = r.randint(-9, 9), r.randint(-5, 5), r.randint(-5, 5); need(c); s = a*m+b*n+c; d = R_(abs(s), h); need(d and (d*10).q == 1 and d.q != 1)
    tln(L10[6], 2, rf"Trong mặt phẳng $Oxy$, tính khoảng cách từ điểm $M({m};\,{n})$ đến đường thẳng ${lin([a, b, c], ['x', 'y', ''])}=0$.", exact(d),
        rf"$d=\dfrac{{|{a}\cdot({m})+({b})\cdot({n})+({c})|}}{{\sqrt{{{a*a}+{b*b}}}}}=\dfrac{{{abs(s)}}}{{{h}}}={dv(d)}$.", d)
@tpl(10, 5)
def t10_chon(r):
    a, b = r.randint(5, 9), r.randint(4, 8); k = r.choice([3, 4]); j = r.randint(1, k-1); v = binomial(a, k-j)*binomial(b, j); need(v < 2000)
    tln(L10[7], 2, f"Một đội có {a} nam và {b} nữ. Có bao nhiêu cách chọn {k} người trong đó có đúng {j} nữ?", str(v),
        rf"Chọn {j} nữ: $C_{{{b}}}^{{{j}}}={binomial(b, j)}$ cách; chọn {k-j} nam: $C_{{{a}}}^{{{k-j}}}={binomial(a, k-j)}$ cách. Tổng cộng ${binomial(b, j)}\cdot{binomial(a, k-j)}={v}$ cách.",
        Integer(sum(1 for s in combinations(range(a+b), k) if sum(1 for i in s if i >= a) == j)))
@tpl(10, 4)
def t10_newton(r):
    a, b, n = r.choice([1, 2, 3]), r.choice([-3, -2, -1, 1, 2, 3]), r.choice([4, 5]); k = r.randint(1, n-1); need(abs(a*b) > 1); c = binomial(n, k)*a**k*b**(n-k)
    w = [-c, binomial(n, k), a**k*binomial(n, k)]; need(len({c, *w}) == 4)
    tn(L10[7], 2, f"Hệ số của $x{'^'+str(k) if k > 1 else ''}$ trong khai triển $({pl([a, b])})^{n}$ là", f"${c}$", [f"${v}$" for v in w],
       rf"Số hạng chứa $x^{{{k}}}$: $C_{n}^{{{k}}}({a}x)^{{{k}}}\cdot({b})^{{{n-k}}}$, hệ số ${binomial(n, k)}\cdot{a**k}\cdot({b**(n-k)})={c}$.", Poly((a*x+b)**n, x).coeff_monomial(x**k) == c)
@tpl(10, 5)
def t10_bi(r):
    a, b, c = r.randint(3, 6), r.randint(2, 5), r.randint(2, 4); n = a+b+c; T = binomial(n, 2); same = binomial(a, 2)+binomial(b, 2)+binomial(c, 2); no = binomial(n-a, 2)
    p1, p2, p3 = R_(binomial(a, 2), T), R_(same, T), 1-R_(no, T); need(len({p1, p2, p3, 1-p2, 1-p3}) == 5)
    dsv(r, L10[8], 2, f"Một hộp có {a} bi đỏ, {b} bi xanh và {c} bi vàng. Lấy ngẫu nhiên đồng thời 2 bi.", [
        (f"$n(\\Omega)={T}$.", f"$n(\\Omega)={n*(n-1)}$.", rf"$n(\Omega)=C_{{{n}}}^2={T}$"),
        (f"Xác suất lấy được 2 bi đỏ là ${fr(p1)}$.", f"Xác suất lấy được 2 bi đỏ là ${fr(R_(a, n)**2)}$.", rf"$\dfrac{{C_{a}^2}}{{{T}}}={fr(p1)}$"),
        (f"Xác suất lấy được 2 bi cùng màu là ${fr(p2)}$.", f"Xác suất lấy được 2 bi cùng màu là ${fr(1-p2)}$.", rf"$\dfrac{{C_{a}^2+C_{b}^2+C_{c}^2}}{{{T}}}={fr(p2)}$"),
        (f"Xác suất lấy được ít nhất 1 bi đỏ là ${fr(p3)}$.", f"Xác suất lấy được ít nhất 1 bi đỏ là ${fr(1-p3)}$.", rf"$1-\dfrac{{C_{{{n-a}}}^2}}{{{T}}}={fr(p3)}$")])

# ================= LỚP 11 =================
@tpl(11, 4)
def t11_cos(r):
    a, b, c = r.choice([(3, 4, 5), (4, 3, 5), (5, 12, 13), (12, 5, 13), (8, 15, 17), (15, 8, 17)])
    neg = r.random() < 0.6; q = r"\dfrac\pi2<\alpha<\pi" if neg else r"0<\alpha<\dfrac\pi2"; s = "-" if neg else ""; o = "" if neg else "-"
    tn(L11[0], 1, rf"Cho $\sin\alpha=\dfrac{{{a}}}{{{c}}}$ với ${q}$. Giá trị của $\cos\alpha$ là", rf"${s}\dfrac{{{b}}}{{{c}}}$", [rf"${o}\dfrac{{{b}}}{{{c}}}$", rf"${s}\dfrac{{{a}}}{{{b}}}$", rf"${s}\dfrac{{{b*b}}}{{{c*c}}}$"],
       rf"$\cos^2\alpha=1-\dfrac{{{a*a}}}{{{c*c}}}=\dfrac{{{b*b}}}{{{c*c}}}$. Vì ${q}$ nên $\cos\alpha{'<' if neg else '>'}0$, $\cos\alpha={s}\dfrac{{{b}}}{{{c}}}$.", a*a+b*b == c*c)
@tpl(11, 5)
def t11_trieu(r):
    A, B = r.randint(6, 12), r.randint(2, 5); need(A > B+1); t0 = r.choice([2, 4, 8, 10]); v = A+B*cos(pi*t0/6)
    dsv(r, L11[0], 3, rf"Mực nước tại một bến cảng lúc $t$ giờ trong ngày ($0\le t\le24$) là $h(t)={A}+{B}\cos\left(\dfrac{{\pi t}}6\right)$ (mét).", [
        (f"Lúc 0 giờ mực nước cao {A+B} m.", f"Lúc 0 giờ mực nước cao {A} m.", f"$h(0)={A}+{B}={A+B}$"),
        (f"Mực nước thấp nhất trong ngày là {A-B} m.", f"Mực nước thấp nhất trong ngày là {A} m.", rf"$\cos\ge-1$ nên $h\ge{A-B}$, dấu bằng khi $t=6$; $t=18$"),
        (f"Lúc {t0} giờ mực nước cao {vn(v)} m.", f"Lúc {t0} giờ mực nước cao {vn(2*A-v)} m.", rf"$h({t0})={A}+{B}\cos\dfrac{{{t0}\pi}}6={dv(v)}$"),
        ("Mực nước cao nhất vào các thời điểm 0 giờ, 12 giờ và 24 giờ.", "Mực nước cao nhất vào các thời điểm 6 giờ và 18 giờ.", r"$\cos\dfrac{\pi t}6=1\Leftrightarrow t=12k$, trong ngày có $t=0;12;24$")])
@tpl(11, 4)
def t11_nghiem(r):
    f, k, m = r.choice(["sin", "cos"]), r.choice([1, 2, 3]), r.choice([-1, R_(1, 2), -R_(1, 2), 0]); b = r.choice([1, 2]); F = sin if f == "sin" else cos
    s = list(solveset(F(k*x)-m, x, Interval(0, b*pi))); need(1 <= len(s) <= 8); n = len(s); s.sort(key=N)
    arg = "x" if k == 1 else f"{k}x"
    tln(L11[0], 3, rf"Phương trình $\{f} {arg}={fr(m)}$ có bao nhiêu nghiệm trên đoạn $[0;\,{b if b > 1 else ''}\pi]$?", str(n),
        "Các nghiệm trên đoạn đã cho: "+"; ".join(f"${latex(v).replace(chr(92)+'frac', chr(92)+'dfrac')}$" for v in s)+f". Có {n} nghiệm.", Integer(sum(1 for i in range(12*k*b+1) if F(k*pi*i/(12*k)) == m)))
@tpl(11, 5)
def t11_csc(r):
    u1, d = r.randint(-8, 12), r.choice([-4, -3, 2, 3, 4, 5]); n = r.choice([10, 12, 15, 20]); un = u1+(n-1)*d; S = R_(n*(u1+un), 2); need(u1 and S and un)
    k = r.randint(4, 8)
    dsv(r, L11[1], 2, f"Cho cấp số cộng $(u_n)$ có $u_1={u1}$ và $u_2={u1+d}$.", [
        (f"Công sai của cấp số cộng là $d={d}$.", f"Công sai của cấp số cộng là $d={-d}$.", f"$d=u_2-u_1={d}$"),
        (f"$u_{{{n}}}={un}$.", f"$u_{{{n}}}={un+d}$.", rf"$u_{{{n}}}={u1}+{n-1}\cdot({d})={un}$"),
        (f"Tổng của {n} số hạng đầu bằng ${S}$.", f"Tổng của {n} số hạng đầu bằng ${2*S}$.", rf"$S_{{{n}}}=\dfrac{{{n}({u1}+({un}))}}2={S}$"),
        (f"Số ${u1+(k-1)*d}$ là số hạng thứ {k} của cấp số cộng.", f"Số ${u1+(k-1)*d}$ là số hạng thứ {k+1} của cấp số cộng.", rf"${u1}+(n-1)\cdot({d})={u1+(k-1)*d}\Leftrightarrow n={k}$")])
@tpl(11, 4)
def t11_csn(r):
    u, q, n = r.choice([1, 2, 3, 4, 5]), r.choice([2, 3, -2]), r.randint(5, 8); v = u*(q**n-1)//(q-1); need(abs(v) < 5000)
    tln(L11[1], 2, f"Cho cấp số nhân có số hạng đầu $u_1={u}$ và công bội $q={q}$. Tính tổng {n} số hạng đầu.", str(v),
        rf"$S_{n}=\dfrac{{u_1(q^{n}-1)}}{{q-1}}=\dfrac{{{u}\left[({q})^{n}-1\right]}}{{{q-1}}}={v}$.", Integer(sum(u*q**i for i in range(n))))
@tpl(11, 4)
def t11_laikep(r):
    P, p = r.choice([50, 80, 100, 150, 200, 300]), r.choice([5, 6, 7, 8]); k = r.choice([R_(13, 10), R_(14, 10), R_(15, 10), R_(16, 10), 2]); T = P*k; n = next(i for i in range(1, 99) if (1+R_(p, 100))**i >= k)
    need((1+R_(p, 100))**n-k > R_(1, 100) and k-(1+R_(p, 100))**(n-1) > R_(1, 100))
    tln(L11[1], 3, f"Bà Hoa gửi {P} triệu đồng vào ngân hàng theo thể thức lãi kép, kì hạn một năm, lãi suất {p}% một năm. Sau ít nhất bao nhiêu năm bà nhận được không dưới {T} triệu đồng cả vốn lẫn lãi?", str(n),
        rf"$u_n={P}\cdot1{{,}}0{p}^n\ge{T}\Leftrightarrow1{{,}}0{p}^n\ge{dv(k)}$. $1{{,}}0{p}^{{{n-1}}}\approx{dv((1+R_(p, 100))**(n-1), 3)}$; $1{{,}}0{p}^{{{n}}}\approx{dv((1+R_(p, 100))**n, 3)}$. Vậy cần ít nhất {n} năm.", n)
@tpl(11, 5)
def t11_ghep(r):
    e0, w = r.choice([(0, 10), (10, 10), (20, 5), (40, 20), (150, 5)]); e = [e0+w*i for i in range(6)]; f = [r.randint(3, 6), r.randint(7, 12), r.randint(13, 18), r.randint(6, 12), r.randint(2, 6)]; need(sum(f) in (40, 50))
    N_ = sum(f); mean = gmean(e, f); need((mean*100).q == 1); me, i, c, p = gq(e, f, 2); j = f.index(max(f)); mo = e[j]+R_(f[j]-f[j-1], 2*f[j]-f[j-1]-f[j+1])*w; m2, mm = rnd(me, 1), rnd(mo, 1); need(m2 != mm and i == 2)
    what, unit = r.choice([("Thời gian tự học trong tuần (giờ)", "số học sinh"), ("Điểm thi đánh giá", "số thí sinh"), ("Khối lượng (kg)", "số bao hàng")])
    dsv(r, L11[2], 2, f"Kết quả khảo sát được cho trong bảng tần số ghép nhóm." + bang(what, iv(e), f, unit.capitalize()), [
        (f"Cỡ mẫu là ${N_}$.", f"Cỡ mẫu là ${N_+5}$.", f"${'+'.join(map(str, f))}={N_}$"),
        (f"Số trung bình của mẫu số liệu là ${dv(mean)}$.", f"Số trung bình của mẫu số liệu là ${dv(mean+R_(w, 2))}$.", rf"$\overline x=\dfrac{{{'+'.join(f'{v}{chr(92)}cdot{dv(R_(e[a]+e[a+1], 2))}' for a, v in enumerate(f))}}}{{{N_}}}={dv(mean)}$"),
        (rf"Trung vị (làm tròn đến hàng phần mười) là ${dv(m2)}$.", rf"Trung vị (làm tròn đến hàng phần mười) là ${dv(m2+1)}$.", rf"$\dfrac n2={dv(p)}$ thuộc nhóm $[{e[i]};{e[i+1]})$: $M_e={e[i]}+\dfrac{{{dv(p)}-{c}}}{{{f[i]}}}\cdot{w}\approx{dv(m2)}$"),
        (rf"Mốt (làm tròn đến hàng phần mười) là ${dv(mm)}$.", rf"Mốt (làm tròn đến hàng phần mười) là ${dv(mm+1)}$.", rf"$M_o={e[j]}+\dfrac{{{f[j]}-{f[j-1]}}}{{({f[j]}-{f[j-1]})+({f[j]}-{f[j+1]})}}\cdot{w}\approx{dv(mm)}$")])
@tpl(11, 5)
def t11_gh_huuti(r):
    a, b, k = r.randint(-5, 5), r.randint(-5, 5), r.choice([1, 1, 2]); need(a and b and a != b); v = k*(a-b)
    tln(L11[4], 2, rf"Tính $\lim\limits_{{x\to{a}}}\dfrac{{{pl([k, -k*(a+b), k*a*b])}}}{{{pm('x', a)}}}$.", str(v),
        rf"Tử thức bằng ${'' if k == 1 else k}({pm('x', a)})({pm('x', b)})$ nên giới hạn bằng ${'' if k == 1 else k}({a}-({b}))={v}$.", limit(k*(x-a)*(x-b)/(x-a), x, a))
@tpl(11, 4)
def t11_lientuc(r):
    a, b = r.randint(-4, 4), r.randint(-4, 4); need(a and b and a != b and a+b); v = a-b; x0 = next(k for k in (0, 1, 2, 3) if k != a); f0 = x0-b
    m1 = v+r.choice([1, 2, -1, -2])
    dsv(r, L11[4], 2, rf"Cho hàm số $f(x)=\begin{{cases}}\dfrac{{{pl([1, -(a+b), a*b])}}}{{{pm('x', a)}}}&\text{{khi }}x\ne{a}\\m&\text{{khi }}x={a}\end{{cases}}$ ($m$ là tham số).", [
        (f"$f({x0})={f0}$.", f"$f({x0})={-f0 if f0 else 1}$.", rf"Với $x\ne{a}$: $f(x)={pm('x', b)}$, $f({x0})={f0}$"),
        (rf"$\lim\limits_{{x\to{a}}}f(x)={v}$.", rf"$\lim\limits_{{x\to{a}}}f(x)={-v}$.", rf"$\lim\limits_{{x\to{a}}}f(x)={a}-({b})={v}$"),
        (f"Hàm số liên tục tại $x={a}$ khi $m={v}$.", f"Hàm số liên tục tại $x={a}$ khi $m={m1}$.", f"Liên tục khi $m=\\lim\\limits_{{x\\to{a}}}f(x)={v}$"),
        (f"Hàm số liên tục trên khoảng $({a};\\,+\\infty)$ với mọi $m$.", f"Hàm số gián đoạn tại $x={a}$ với mọi $m$.", f"Trên $({a};+\\infty)$ hàm số bằng ${pm('x', b)}$ nên liên tục; tại $x={a}$ hàm số liên tục nếu $m={v}$")])
@tpl(11, 5)
def t11_log(r):
    a, b = r.choice([2, 3, 5]), r.randint(-4, 5); c = r.randint(-3, 4); need(b and c and b != c and b+c and 2*b+c); m, n = r.choice([(2, 1), (1, 2), (3, 1), (2, 3)])
    v = m*b+n*c
    e = lambda s, k: s if k == 1 else f"{s}^{k}"
    tn(L11[5], 2, rf"Cho $\log_{a}x={b}$ và $\log_{a}y={c}$ ($x,y>0$). Giá trị của $\log_{a}\left({e('x', m)}{e('y', n)}\right)$ là", f"${v}$", [f"${m*n*b*c}$", f"${m*b-n*c}$", f"${b+c}$"],
       rf"$\log_{a}({e('x', m)}{e('y', n)})={m if m > 1 else ''}\log_{a}x+{n if n > 1 else ''}\log_{a}y={v}$.", simplify(log(Integer(a)**(m*b)*Integer(a)**(n*c), a)) == v)
@tpl(11, 4)
def t11_ptmu(r):
    a, i, j = r.choice([2, 3]), *sorted(r.sample(range(0, 5), 2)); u, v = a**i, a**j; need(i+j)
    tln(L11[5], 2, rf"Tính tổng các nghiệm của phương trình ${a*a}^x-{u+v}\cdot{a}^x+{u*v}=0$.", str(i+j),
        rf"Đặt $u={a}^x>0$: $u^2-{u+v}u+{u*v}=0\Leftrightarrow u={u}$ hoặc $u={v}$, suy ra $x={i}$ hoặc $x={j}$. Tổng bằng {i+j}.", sum(s for s in range(-3, 9) if (a*a)**s-(u+v)*a**s+u*v == 0))
@tpl(11, 4)
def t11_vikhuan(r):
    N0, k = r.choice([200, 300, 500, 800]), r.choice([2, 3, 4, 5]); m = r.choice([2, 3]); M = r.choice([10, 20, 50]); T = ceiling(k*log(M, 2)); need(T-k*log(M, 2) > 0.05)
    dsv(r, L11[5], 3, rf"Số vi khuẩn trong một mẫu nuôi cấy sau $t$ giờ là $N(t)={N0}\cdot2^{{\frac t{k}}}$ (con).", [
        (f"Lúc đầu mẫu có {N0} vi khuẩn.", f"Lúc đầu mẫu có {2*N0} vi khuẩn.", f"$N(0)={N0}$"),
        (f"Cứ sau {k} giờ số vi khuẩn lại tăng gấp đôi.", f"Cứ sau 2 giờ số vi khuẩn lại tăng gấp {k if k != 2 else 4} lần.", rf"$N(t+{k})={N0}\cdot2^{{\frac t{k}+1}}=2N(t)$"),
        (f"Sau {k*m} giờ mẫu có {N0*2**m} vi khuẩn.", f"Sau {k*m} giờ mẫu có {N0*2*m if m != 2 else N0*2} vi khuẩn.", rf"$N({k*m})={N0}\cdot2^{m}={N0*2**m}$"),
        (f"Từ giờ thứ {T} trở đi, số vi khuẩn luôn lớn hơn {M*N0}.", f"Sau {T-1} giờ số vi khuẩn đã lớn hơn {M*N0}.", rf"$2^{{\frac t{k}}}>{M}\Leftrightarrow t>{k}\log_2{M}\approx{dv(k*log(M, 2), 2)}$")])
CHOPV = poly3d({"S": (95, 18), "A": (95, 140), "B": (35, 205), "C": (205, 205), "D": (262, 140)}, solid=["SB", "SC", "SD", "BC", "CD"], hidden=["SA", "AB", "AD", "AC"], labels={"A": (-14, -6), "S": (-12, -4)})
@tpl(11, 5)
def t11_chop(r):
    a, h, s = r.choice([(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10), (5, 12, 13), (12, 5, 13)]); b = r.randint(2, 9); need(b != a); d = R_(a*h, s); Vv = R_(a*b*h, 3)
    dsv(r, L11[6], 3, rf"Cho hình chóp $S.ABCD$ có đáy là hình chữ nhật, $AB={a}$, $AD={b}$, $SA\perp(ABCD)$ và $SA={h}$.", [
        (r"$BC\perp(SAB)$.", r"$BC\perp(SAC)$.", r"$BC\perp AB$ và $BC\perp SA$ nên $BC\perp(SAB)$; $BC$ không vuông góc với $AC$"),
        (f"Thể tích khối chóp bằng ${fr(Vv)}$.", f"Thể tích khối chóp bằng ${fr(3*Vv)}$.", rf"$V=\dfrac13\cdot{a}\cdot{b}\cdot{h}={fr(Vv)}$"),
        (f"Khoảng cách từ $A$ đến mặt phẳng $(SBC)$ bằng ${fr(d)}$.", f"Khoảng cách từ $A$ đến mặt phẳng $(SBC)$ bằng ${h}$.", rf"Kẻ $AH\perp SB$ thì $AH\perp(SBC)$, $AH=\dfrac{{{a}\cdot{h}}}{{{s}}}={fr(d)}$"),
        (rf"Gọi $\alpha$ là góc giữa $SB$ và mặt phẳng đáy thì $\tan\alpha={fr(R_(h, a))}$.", rf"Gọi $\alpha$ là góc giữa $SB$ và mặt phẳng đáy thì $\tan\alpha={fr(R_(a, h))}$.", rf"$\alpha=\widehat{{SBA}}$, $\tan\alpha=\dfrac{{SA}}{{AB}}={fr(R_(h, a))}$")], CHOPV, "Hình chóp S.ABCD, cạnh bên SA vuông góc với mặt phẳng đáy")
@tpl(11, 4)
def t11_cheo(r):
    a, h, s = r.choice([(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10)]); k = r.choice([1, 2]); a, h, s = a*k, h*k, s*k; b = r.randint(2, 9); d = R_(a*h, s)
    S, A, B, D = V(0, 0, h), V(0, 0, 0), V(a, 0, 0), V(0, b, 0); w = (D-A).cross(B-S)
    tln(L11[6], 3, rf"Cho hình chóp $S.ABCD$ có đáy là hình chữ nhật với $AB={a}$, $AD={b}$, $SA\perp(ABCD)$, $SA={h}$. Tính khoảng cách giữa hai đường thẳng $AD$ và $SB$.", exact(d),
        rf"$AD\perp(SAB)$. Kẻ $AH\perp SB$ thì $AH$ là đoạn vuông góc chung. $AH=\dfrac{{SA\cdot AB}}{{SB}}=\dfrac{{{h}\cdot{a}}}{{{s}}}={dv(d)}$.", abs((S-A).dot(w))/w.norm())
@tpl(11, 5)
def t11_doclap(r):
    a, b = R_(r.randint(5, 9), 10), R_(r.randint(4, 9), 10); need(a != b); ab, o, un, one = a*b, a*(1-b), a+b-a*b, a*(1-b)+b*(1-a); need(len({ab, o, un, one, b*(1-a), 1-un}) == 6)
    A, B, act = r.choice([("Minh", "Tuấn", "ném trúng rổ"), ("Lan", "Hoa", "trả lời đúng câu hỏi"), ("Xạ thủ 1", "xạ thủ 2", "bắn trúng bia")])
    dsv(r, L11[7], 3, f"{A} và {B} mỗi người thực hiện một lượt, độc lập với nhau. Xác suất {A[0].lower()+A[1:] if A[0] == 'X' else A} {act} là ${dv(a)}$, xác suất {B} {act} là ${dv(b)}$.", [
        (f"Xác suất cả hai cùng {act} là ${dv(ab)}$.", f"Xác suất cả hai cùng {act} là ${dv(un)}$.", rf"${dv(a)}\cdot{dv(b)}={dv(ab)}$"),
        (f"Xác suất chỉ {A[0].lower()+A[1:] if A[0] == 'X' else A} {act} là ${dv(o)}$.", f"Xác suất chỉ {A[0].lower()+A[1:] if A[0] == 'X' else A} {act} là ${dv(b*(1-a))}$.", rf"${dv(a)}\cdot{dv(1-b)}={dv(o)}$"),
        (f"Xác suất có ít nhất một người {act} là ${dv(un)}$.", f"Xác suất có ít nhất một người {act} là ${dv(1-un)}$.", rf"$1-{dv(1-a)}\cdot{dv(1-b)}={dv(un)}$"),
        (f"Xác suất có đúng một người {act} là ${dv(one)}$.", f"Xác suất có đúng một người {act} là ${dv(un)}$.", rf"${dv(a)}\cdot{dv(1-b)}+{dv(1-a)}\cdot{dv(b)}={dv(one)}$")])
@tpl(11, 4)
def t11_hop(r):
    n = r.choice([40, 50, 60, 80, 100]); a, b, c = R_(r.randint(4, 7), 10), R_(r.randint(3, 6), 10), R_(r.randint(1, 3), 10); u = a+b-c; need(u < 1 and c < min(a, b) and len({u, a+b, a*b, 1-u}) == 4)
    tn(L11[7], 2, f"Trong một câu lạc bộ có {n} thành viên, {a*n} người biết chơi cờ vua, {b*n} người biết chơi cờ tướng, {c*n} người biết chơi cả hai. Chọn ngẫu nhiên một người, xác suất để người đó biết chơi ít nhất một loại cờ là", f"${dv(u)}$", [f"${dv(a+b)}$", f"${dv(a*b)}$", f"${dv(1-u)}$"],
       rf"$P(A\cup B)=\dfrac{{{a*n}+{b*n}-{c*n}}}{{{n}}}={dv(u)}$.", R_(a*n+b*n-c*n, n) == u)
@tpl(11, 5)
def t11_cd(r):
    p, q = sorted(r.sample(range(1, 7), 2)); need((p+q) % 2 == 0); s = [1, -R_(3*(p+q), 2), 3*p*q, 0]; v = [3, -3*(p+q), 3*p*q]; m = R_(p+q, 2); vm = 3*m*m-3*(p+q)*m+3*p*q; T = q+r.randint(0, 2)
    F = sum(c*t**(3-i) for i, c in enumerate(s)); assert expand(diff(F, t)-(3*(t-p)*(t-q))) == 0
    dsv(r, L11[8], 3, rf"Một chất điểm chuyển động thẳng với phương trình $s(t)={pl(s, 't')}$ ($t\ge0$ tính bằng giây, $s$ tính bằng mét).", [
        (f"Vận tốc tức thời của chất điểm là $v(t)={pl(v, 't')}$.", f"Vận tốc tức thời của chất điểm là $v(t)={pl([1, v[1], v[2]], 't')}$.", f"$v(t)=s'(t)={pl(v, 't')}$"),
        (f"Chất điểm có vận tốc bằng 0 tại $t={p}$ và $t={q}$.", f"Chất điểm chỉ có vận tốc bằng 0 tại $t={q}$.", rf"$v(t)=3(t-{p})(t-{q})=0\Leftrightarrow t={p}$ hoặc $t={q}$"),
        (f"Gia tốc của chất điểm tại $t={T}$ bằng ${6*T-3*(p+q)}$ m/s².", f"Gia tốc của chất điểm tại $t={T}$ bằng ${6*T-3*(p+q)+3}$ m/s².", f"$a(t)=v'(t)={pl([6, -3*(p+q)], 't')}$, $a({T})={6*T-3*(p+q)}$"),
        (f"Vận tốc nhỏ nhất của chất điểm là ${fr(vm)}$ m/s.", f"Vận tốc nhỏ nhất của chất điểm là $0$ m/s.", f"$v$ nhỏ nhất khi $t={fr(m)}$, $v({fr(m)})={fr(vm)}$")])
@tpl(11, 5)
def t11_tt(r):
    a, b, c = r.choice([1, 2, -1]), r.randint(-4, 4), r.randint(-5, 5); x0 = r.choice([-2, -1, 1, 2, 3]); need(b); f = a*x**2+b*x+c; k = 2*a*x0+b; y0 = f.subs(x, x0); m = y0-k*x0; need(k and m and abs(k) != 1 and m != y0)
    L = lambda k, m: f"$y={pl([k, m])}$"
    tn(L11[8], 2, rf"Tiếp tuyến của đồ thị hàm số $y={pl([a, b, c])}$ tại điểm có hoành độ $x_0={x0}$ có phương trình là", L(k, m), [L(k, y0), L(-k, m), L(k, -m)],
       rf"$y'={pl([2*a, b])}$, $y'({x0})={k}$, $y({x0})={y0}$. Tiếp tuyến: $y={k}({pm('x', x0)}){'+' if y0 >= 0 else ''}{y0}$, tức $y={pl([k, m])}$.", expand(f-(k*x+m)-a*(x-x0)**2) == 0)

# ================= LỚP 12 =================
@tpl(12, 6)
def t12_bacba(r):
    p, q = sorted(r.sample(range(-4, 5), 2)); need((p+q) % 2 == 0); s = r.choice([1, 1, -1]); d = r.randint(-5, 5); need(p+q)
    c = [s, -s*R_(3*(p+q), 2), 3*s*p*q, d]; f = sum(k*x**(3-i) for i, k in enumerate(c)); fp, fq = f.subs(x, p), f.subs(x, q); need(d and fp and fq and fp != fq)
    cd, ct = (p, q) if s > 0 else (q, p); xu = R_(p+q, 2); yu = f.subs(x, xu); need(f.subs(x, cd) != -f.subs(x, ct))
    assert expand(diff(f, x)-3*s*(x-p)*(x-q)) == 0
    mono = f"({p};\\,{q})"
    dsv(r, L12[0], 2, f"Cho hàm số $y=f(x)={pl(c)}$.", [
        (f"$f'(x)=0$ khi $x={p}$ hoặc $x={q}$.", f"$f'(x)=0$ khi $x={-q}$ hoặc $x={-p}$." if (-q, -p) != (p, q) else f"$f'(x)=0$ khi $x={p}$ hoặc $x={q+1}$.", rf"$f'(x)={pl([3*s, -3*s*(p+q), 3*s*p*q])}={'' if s > 0 else '-'}3({pm('x', p)})({pm('x', q)})$"),
        (f"Hàm số {'nghịch' if s > 0 else 'đồng'} biến trên khoảng ${mono}$.", f"Hàm số {'đồng' if s > 0 else 'nghịch'} biến trên khoảng ${mono}$.", f"$f'(x){'<' if s > 0 else '>'}0$ với ${p}<x<{q}$ nên hàm số {'nghịch' if s > 0 else 'đồng'} biến trên $({p};{q})$"),
        (f"Hàm số đạt cực đại tại $x={cd}$.", f"Hàm số đạt cực đại tại $x={ct}$.", f"$f'(x)$ đổi dấu từ dương sang âm khi qua $x={cd}$"),
        (f"Giá trị cực tiểu của hàm số bằng ${f.subs(x, ct)}$.", f"Giá trị cực tiểu của hàm số bằng ${f.subs(x, cd)}$.", f"$y_{{CT}}=f({ct})={f.subs(x, ct)}$")])
@tpl(12, 5)
def t12_max(r):
    p = r.choice([1, 2]); d = r.randint(-4, 6); f = x**3-3*p*p*x+d; a, b = r.choice([(0, 3), (-1, 3), (-3, 0), (0, 2), (-2, 3)]); need(d and p < b or a < -p)
    vals = {a: f.subs(x, a), b: f.subs(x, b)}
    for c in (-p, p):
        if a <= c <= b: vals[c] = f.subs(x, c)
    M, m = max(vals.values()), min(vals.values()); up = r.random() < 0.5; v = M if up else m; others = sorted({*vals.values(), d, d+1, v+2} - {v}, key=lambda k: abs(k-v))[:3]; need(len(others) == 3)
    tn(L12[0], 2, rf"Giá trị {'lớn' if up else 'nhỏ'} nhất của hàm số $f(x)={pl([1, 0, -3*p*p, d])}$ trên đoạn $[{a};\,{b}]$ là", f"${v}$", [f"${k}$" for k in others],
       rf"$f'(x)={pl([3, 0, -3*p*p])}=0\Leftrightarrow x=\pm{p}$. Xét các giá trị trong đoạn: "+"; ".join(f"$f({k})={vals[k]}$" for k in sorted(vals))+f". Giá trị {'lớn' if up else 'nhỏ'} nhất là ${v}$.", (maximum if up else minimum)(f, x, Interval(a, b)) == v)
@tpl(12, 4)
def t12_tiemcan(r):
    a, b, c, d = r.choice([1, 2, 3, -1, -2]), r.randint(-6, 6), 1, r.randint(-5, 5); need(b and d and a*d-b*c and a != -d and abs(a) != abs(d))
    tn(L12[0], 1, rf"Đồ thị hàm số $y=\dfrac{{{pl([a, b])}}}{{{pl([c, d])}}}$ có tiệm cận đứng và tiệm cận ngang lần lượt là", f"$x={-d}$, $y={a}$", [f"$x={a}$, $y={-d}$", f"$x={d}$, $y={a}$", f"$x={-d}$, $y={-a}$"],
       rf"Mẫu bằng 0 khi $x={-d}$ (tử khác 0) nên tiệm cận đứng là $x={-d}$; $\lim\limits_{{x\to\pm\infty}}y={a}$ nên tiệm cận ngang là $y={a}$.", limit((a*x+b)/(c*x+d), x, oo) == a and a*(-d)+b != 0)
@tpl(12, 4)
def t12_toiuu(r):
    a = r.choice([12, 18, 24, 30, 36, 42, 48, 60]); k = R_(a, 6); v = k*(a-2*k)**2
    ask = r.choice([0, 1]); f = x*(a-2*x)**2; assert k in solve(diff(f, x))
    if ask: need(v < 10000)
    tln(L12[0], 3, f"Từ một tấm bìa hình vuông cạnh {a} cm, người ta cắt ở bốn góc bốn hình vuông bằng nhau rồi gấp lại thành chiếc hộp không nắp. "+("Thể tích lớn nhất của chiếc hộp là bao nhiêu xăng-ti-mét khối?" if ask else "Để thể tích hộp lớn nhất thì cạnh hình vuông bị cắt bằng bao nhiêu xăng-ti-mét?"), vn(v if ask else k),
        rf"Gọi cạnh hình vuông bị cắt là $x$ ($0<x<{a//2}$). $V(x)=x({a}-2x)^2$, $V'(x)=({a}-2x)({a}-6x)=0\Leftrightarrow x={dv(k)}$. Thể tích lớn nhất đạt khi $x={dv(k)}$ cm và bằng ${v}\text{{ cm}}^3$.", maximum(f, x, Interval(0, R_(a, 2))) if ask else k)
def v3(r, m=4): return V(r.randint(-m, m), r.randint(-m, m), r.randint(-m, m))
@tpl(12, 5)
def t12_oxyz(r):
    A, B, C = v3(r), v3(r), v3(r); u, w = B-A, C-A; need(u.cross(w) != zeros(3, 1) and all(u) and all(w)); G = (A+B+C)/3; d = u.dot(w); D = A+C-B; need(D != A+B-C and d != -d)
    n2 = u.dot(u); lr = lambda s: s.replace("(", r"\left(").replace(")", r"\right)")
    dsv(r, L12[1], 2, rf"Trong không gian $Oxyz$, cho ba điểm $A{pt(A)}$, $B{pt(B)}$, $C{pt(C)}$.", [
        (rf"$\overrightarrow{{AB}}={pt(u)}$.", rf"$\overrightarrow{{AB}}={pt(A+B)}$.", rf"$\overrightarrow{{AB}}={pt(u)}$"),
        (rf"$AB={latex(sqrt(n2))}$.", rf"$AB={n2}$.", rf"$AB=\sqrt{{({u[0]})^2+({u[1]})^2+({u[2]})^2}}={latex(sqrt(n2))}$"),
        (rf"Góc $\widehat{{BAC}}$ là góc {'nhọn' if d > 0 else 'vuông' if d == 0 else 'tù'}.", rf"Góc $\widehat{{BAC}}$ là góc {'tù' if d >= 0 else 'nhọn'}.", rf"$\overrightarrow{{AB}}\cdot\overrightarrow{{AC}}={d}{'>' if d > 0 else '<' if d < 0 else '='}0$" if d else r"$\overrightarrow{AB}\cdot\overrightarrow{AC}=0$"),
        (rf"Tứ giác $ABCD$ là hình bình hành khi $D{pt(D)}$.", rf"Tứ giác $ABCD$ là hình bình hành khi $D{pt(A+B-C)}$.", rf"$\overrightarrow{{AD}}=\overrightarrow{{BC}}\Rightarrow D{pt(D)}$")])
@tpl(12, 4)
def t12_dodai(r):
    A, B = v3(r, 6), v3(r, 6); n = (B-A).dot(B-A); s = sqrt(n); need(n > 9 and all(B-A) and s.is_Integer)
    tln(L12[1], 1, rf"Trong không gian $Oxyz$ (đơn vị trên mỗi trục là mét), một sợi cáp căng thẳng nối hai điểm $A{pt(A)}$ và $B{pt(B)}$. Sợi cáp dài bao nhiêu mét?", str(s),
        rf"$AB=\sqrt{{({B[0]-A[0]})^2+({B[1]-A[1]})^2+({B[2]-A[2]})^2}}=\sqrt{{{n}}}={s}$ (m).", (A-B).norm())
@tpl(12, 5)
def t12_ghep(r):
    e0, w = r.choice([(0, 10), (10, 10), (20, 5), (30, 10), (5, 5)]); e = [e0+w*i for i in range(6)]; f = [r.randint(3, 7), r.randint(8, 12), r.randint(10, 16), r.randint(8, 12), r.randint(3, 7)]; need(sum(f) in (40, 50, 60))
    m, s2 = gmean(e, f), gvar(e, f); need((m*100).q == 1); q1, i1, c1, p1 = gq(e, f, 1); q3, i3, c3, p3 = gq(e, f, 3); need(i1 == 1 and i3 == 3); q = rnd(q3-q1, 1); s = rnd(sqrt(s2), 1); need(q != s)
    what = r.choice(["Thời gian đi xe đến trường (phút)", "Quãng đường đi mỗi ngày (km)", "Thời gian chờ khám (phút)"])
    dsv(r, L12[2], 2, f"Kết quả khảo sát {sum(f)} người được cho trong bảng tần số ghép nhóm." + bang(what, iv(e), f, "Số người"), [
        (f"Khoảng biến thiên của mẫu số liệu ghép nhóm là ${5*w}$.", f"Khoảng biến thiên của mẫu số liệu ghép nhóm là ${4*w}$.", f"$R={e[-1]}-{e[0]}={5*w}$"),
        (rf"Tứ phân vị thứ nhất thuộc nhóm $[{e[1]};\,{e[2]})$.", rf"Tứ phân vị thứ nhất thuộc nhóm $[{e[0]};\,{e[1]})$.", rf"$\dfrac n4={dv(p1)}$, tần số tích lũy của hai nhóm đầu là {f[0]} và {f[0]+f[1]}"),
        (rf"Khoảng tứ phân vị (làm tròn đến hàng phần mười) là ${dv(q)}$.", rf"Khoảng tứ phân vị (làm tròn đến hàng phần mười) là ${dv(q+w)}$.", rf"$Q_1={e[1]}+\dfrac{{{dv(p1)}-{c1}}}{{{f[1]}}}\cdot{w}\approx{dv(q1, 2)}$; $Q_3={e[3]}+\dfrac{{{dv(p3)}-{c3}}}{{{f[3]}}}\cdot{w}\approx{dv(q3, 2)}$; $\Delta_Q\approx{dv(q)}$"),
        (rf"Độ lệch chuẩn (làm tròn đến hàng phần mười) là ${dv(s)}$.", rf"Độ lệch chuẩn (làm tròn đến hàng phần mười) là ${dv(rnd(s2, 1))}$.", rf"$\overline x={dv(m)}$, $s^2\approx{dv(s2, 2)}$, $s\approx{dv(s)}$")])
@tpl(12, 5)
def t12_tp(r):
    a, b, c = r.choice([3, 6, -3]), r.choice([-4, -2, 2, 4]), r.randint(-5, 5); lo, hi = r.choice([(0, 1), (0, 2), (1, 2), (1, 3), (-1, 1)]); need(c); F = [R_(a, 3), R_(b, 2), c, 0]; f = a*x*x+b*x+c; v = integrate(f, (x, lo, hi))
    G = lambda s: sum(k*s**(3-i) for i, k in enumerate(F)); w = [G(hi)+G(lo) if G(lo) else v+1, f.subs(x, hi)-f.subs(x, lo), -v]; need(len({v, *w}) == 4)
    tn(L12[3], 1, rf"Giá trị của $\displaystyle\int_{{{lo}}}^{{{hi}}}({pl([a, b, c])})\,dx$ bằng", f"${v}$", [f"${k}$" for k in w],
       rf"Một nguyên hàm là $F(x)={pl(F)}$. Tích phân bằng $F({hi})-F({lo})={G(hi)}-({G(lo)})={v}$.", G(hi)-G(lo) == v)
@tpl(12, 5)
def t12_dientich(r):
    p, q = sorted(r.sample(range(-3, 5), 2)); k = r.randint(-2, 3); need(p+q+k and k); S = R_((q-p)**3, 6); b, c = p+q, -p*q  # x^2 - kx' ...
    f, g = [1, k-b, -c-0], None
    A, B = r.randint(-3, 3), 0; P = [1, A-(p+q), p*q]; L = [A, 0]; need(A and P[1])
    v = rnd(S, 2); need(len(vn(v)) <= 4); assert integrate((x-p)*(q-x), (x, p, q)) == S
    tln(L12[3], 2, rf"Tính diện tích hình phẳng giới hạn bởi parabol $y={pl(P)}$ và đường thẳng $y={pl(L)}$"+("" if v == S else " (làm tròn đến hàng phần trăm)")+".", vn(v),
        rf"Phương trình hoành độ giao điểm: ${pl([1, -(p+q), p*q])}=0\Leftrightarrow x={p}$ hoặc $x={q}$. $S=\int_{{{p}}}^{{{q}}}\left|{pl([1, -(p+q), p*q])}\right|dx={fr(S)}"+("" if v == S and S.q == 1 else (r"\approx" if v != S else "=")+dv(v))+"$.", rnd(integrate(Abs((x-p)*(x-q)), (x, p, q)), 2))
@tpl(12, 5)
def t12_phanh(r):
    v0, a = r.choice([10, 12, 15, 16, 18, 20, 24]), r.choice([2, 3, 4, 5]); need(R_(v0, a) <= 8); T = R_(v0, a); S = R_(v0*v0, 2*a); need((T*2).q == 1 and T > 2); L = floor(S)+r.choice([3, 5]); k = R_(18, 5)*v0; need(k.q == 1)
    dsv(r, L12[3], 3, rf"Một ô tô đang chạy với tốc độ {k} km/h thì người lái đạp phanh, từ đó xe chạy chậm dần đều với tốc độ $v(t)={v0}-{a}t$ (m/s), $t$ là số giây kể từ lúc đạp phanh.", [
        (f"Tốc độ của xe lúc bắt đầu đạp phanh là {v0} m/s.", f"Tốc độ của xe lúc bắt đầu đạp phanh là {a} m/s.", rf"$v(0)={v0}$, đúng bằng {k} km/h"),
        (f"Xe dừng hẳn sau {vn(T)} giây.", f"Xe dừng hẳn sau {vn(T+1)} giây.", rf"${v0}-{a}t=0\Leftrightarrow t={dv(T)}$"),
        (rf"Quãng đường xe đi được sau $t$ giây (khi chưa dừng) là $s(t)={v0}t-{fr(R_(a, 2)) if a != 2 else ''}t^2$ (m).", rf"Quãng đường xe đi được sau $t$ giây (khi chưa dừng) là $s(t)={v0}t-{a}t^2$ (m).", rf"$s(t)=\int_0^t({v0}-{a}u)\,du={v0}t-{fr(R_(a, 2)) if a != 2 else ''}t^2$"),
        (f"Từ lúc đạp phanh đến khi dừng, xe đi được {vn(S)} m.", f"Từ lúc đạp phanh đến khi dừng, xe đi được {vn(2*S)} m.", rf"$s({dv(T)})={dv(S)}$")])
@tpl(12, 4)
def t12_tronxoay(r):
    k, a, b = r.choice([1, 2, 3]), r.choice([0, 1]), r.choice([2, 3, 4]); n = r.choice([1, 2]); f = k*x**n if n == 2 else k*x+r.randint(1, 3); v = integrate(f**2, (x, a, b)); s = rnd(pi*v); need(v < 1500)
    ex = pl(Poly(f, x).all_coeffs())
    tln(L12[3], 2, rf"Cho hình phẳng giới hạn bởi đồ thị hàm số $y={ex}$, trục $Ox$ và hai đường thẳng $x={a}$, $x={b}$. Tính thể tích khối tròn xoay tạo thành khi quay hình phẳng đó quanh trục $Ox$ (làm tròn đến hàng đơn vị).", str(s),
        rf"$V=\pi\int_{{{a}}}^{{{b}}}\left({ex}\right)^2dx={fr(v)}\pi\approx{s}$.", s)
@tpl(12, 5)
def t12_cau(r):
    I_ = v3(r, 3); n = V(*r.choice([(2, 2, 1), (1, 2, 2), (2, -1, 2), (2, 1, -2), (1, -2, 2)])); R = r.randint(2, 5); k = r.choice([0, 1, 2]); dd = R+(k-1); need(all(I_) and dd > 0); D = 3*dd-n.dot(I_); need(D)
    c = I_.dot(I_)-R*R; need(c); H = I_-n*R_(n.dot(I_)+D, 9)
    rel = ["cắt", "tiếp xúc với", "không cắt"][k]; bad = ["không cắt", "không có điểm chung với", "cắt"][k]
    lhs = lin([-2*v for v in I_]+[c], ["x", "y", "z", ""]); lhs = lhs if lhs[0] == "-" else "+"+lhs
    dsv(r, L12[4], 3, rf"Trong không gian $Oxyz$, cho mặt cầu $(S)$: $x^2+y^2+z^2{lhs}=0$ và mặt phẳng $(P)$: ${lin([*n, D], ['x', 'y', 'z', ''])}=0$.", [
        (f"$(S)$ có tâm $I{pt(I_)}$.", f"$(S)$ có tâm $I{pt(-I_)}$.", f"$(S)$: ${sq('x', I_[0])}+{sq('y', I_[1])}+{sq('z', I_[2])}={R*R}$, tâm $I{pt(I_)}$"),
        (f"$(S)$ có bán kính $R={R}$.", f"$(S)$ có bán kính $R={R*R}$.", f"$R=\\sqrt{{{R*R}}}={R}$"),
        (f"Khoảng cách từ $I$ đến $(P)$ bằng ${dd}$.", f"Khoảng cách từ $I$ đến $(P)$ bằng ${3*dd}$.", rf"$d=\dfrac{{|{n.dot(I_)+D}|}}{{\sqrt{{{n[0]**2}+{n[1]**2}+{n[2]**2}}}}}={dd}$"),
        (f"$(P)$ {rel} $(S)$.", f"$(P)$ {bad} $(S)$.", f"$d={dd}{'<' if dd < R else '=' if dd == R else '>'}R={R}$ nên $(P)$ {rel} $(S)$")])
@tpl(12, 5)
def t12_mp(r):
    M, n = v3(r, 4), v3(r, 3); need(all(n) and any(M)); d = -n.dot(M); need(d and n[0] > 0)
    P = lambda m, e: f"${lin([*m, e], ['x', 'y', 'z', ''])}=0$"
    tn(L12[4], 1, rf"Trong không gian $Oxyz$, mặt phẳng đi qua $M{pt(M)}$ và có vectơ pháp tuyến $\vec n={pt(n)}$ có phương trình là", P(n, d), [P(n, -d), P(V(n[0], -n[1], n[2]), d), P(n, d+n[0]+1 if d+n[0]+1 else d-2)],
       rf"${lin([n[0]], [''])}({pm('x', M[0])}){'+' if n[1] > 0 else ''}{n[1]}({pm('y', M[1])}){'+' if n[2] > 0 else ''}{n[2]}({pm('z', M[2])})=0$, thu gọn được {P(n, d)}.", n.dot(M)+d == 0)
@tpl(12, 4)
def t12_kcmp(r):
    n = V(*r.choice([(2, 2, 1), (1, 2, 2), (2, -1, 2), (2, 1, -2), (2, 3, 6), (6, -2, 3)])); M, D = v3(r, 5), r.randint(-12, 12); s = n.dot(M)+D; d = abs(s)/n.norm(); need(D and s and d.is_Integer and all(M))
    tln(L12[4], 1, rf"Trong không gian $Oxyz$, tính khoảng cách từ điểm $M{pt(M)}$ đến mặt phẳng $(P)$: ${lin([*n, D], ['x', 'y', 'z', ''])}=0$.", str(d),
        rf"$d=\dfrac{{|{'+'.join(f'({a}){chr(92)}cdot({b})' for a, b in zip(n, M))}+({D})|}}{{{n.norm()}}}=\dfrac{{{abs(s)}}}{{{n.norm()}}}={d}$.", abs(s)/n.norm())
@tpl(12, 6)
def t12_bayes(r):
    p = R_(r.choice([30, 40, 45, 55, 60, 70]), 100); a, b = r.sample([1, 2, 3, 4, 5, 6], 2); a, b = R_(a, 100), R_(b, 100); P = p*a+(1-p)*b; k = p*a/P; kk = rnd(k, 2); need(kk != rnd(1-k, 2) and P != a+b)
    A, B, what = r.choice([("máy I", "máy II", "linh kiện"), ("xưởng A", "xưởng B", "áo"), ("nhà vườn A", "nhà vườn B", "trái cây")])
    dsv(r, L12[5], 3, f"Một kho hàng có {p*100}% số {what} do {A} cung cấp, còn lại do {B} cung cấp. Tỉ lệ sản phẩm hỏng của {A} là {a*100}%, của {B} là {b*100}%. Chọn ngẫu nhiên một sản phẩm trong kho.", [
        (f"Xác suất sản phẩm do {B} cung cấp là ${dv(1-p)}$.", f"Xác suất sản phẩm do {B} cung cấp là ${dv(p)}$.", f"$1-{dv(p)}={dv(1-p)}$"),
        (f"Biết sản phẩm do {A} cung cấp, xác suất nó không hỏng là ${dv(1-a)}$.", f"Biết sản phẩm do {A} cung cấp, xác suất nó không hỏng là ${dv(a)}$.", f"$1-{dv(a)}={dv(1-a)}$"),
        (f"Xác suất sản phẩm bị hỏng là ${dv(P, 4).rstrip('0')}$.", f"Xác suất sản phẩm bị hỏng là ${dv(a+b)}$.", rf"${dv(p)}\cdot{dv(a)}+{dv(1-p)}\cdot{dv(b)}={dv(P, 4).rstrip('0')}$"),
        (f"Biết sản phẩm bị hỏng, xác suất nó do {A} cung cấp xấp xỉ ${dv(kk, 2)}$.", f"Biết sản phẩm bị hỏng, xác suất nó do {A} cung cấp xấp xỉ ${dv(rnd(1-k, 2), 2)}$.", rf"$\dfrac{{{dv(p)}\cdot{dv(a)}}}{{{dv(P, 4).rstrip('0')}}}\approx{dv(kk, 2)}$")])
@tpl(12, 5)
def t12_cd(r):
    n = r.choice([30, 36, 40, 45]); a = r.randint(12, n-12); b = r.randint(4, a-4); c = r.randint(3, n-a-3); v = R_(b, b+c); s = rnd(v, 2)
    tln(L12[5], 2, f"Lớp có {n} học sinh gồm {a} nam và {n-a} nữ. Có {b} nam và {c} nữ tham gia câu lạc bộ tiếng Anh. Chọn ngẫu nhiên một học sinh, biết em đó tham gia câu lạc bộ. Xác suất em đó là nam bằng bao nhiêu"+("" if s == v else " (làm tròn đến hàng phần trăm)")+"?", vn(s),
        rf"Có ${b}+{c}={b+c}$ em tham gia câu lạc bộ, trong đó {b} nam. $P=\dfrac{{{b}}}{{{b+c}}}{'=' if s == v else chr(92)+'approx'}{dv(s)}$.", s)
@tpl(12, 4)
def t12_xsdk(r):
    pa, pb, pab = [R_(r.randint(2, 8), 10) for _ in range(2)]+[R_(r.randint(1, 6), 10)]; need(pab < min(pa, pb) and pa != pb and pa+pb-pab <= 1); v = pab/pb; w = [pab/pa, pa*pb, pab*pb]; need(len({v, *w}) == 4)
    tn(L12[5], 1, rf"Cho hai biến cố $A$, $B$ có $P(A)={dv(pa)}$, $P(B)={dv(pb)}$, $P(AB)={dv(pab)}$. Giá trị của $P(A\mid B)$ là", f"${fr(v)}$", [f"${fr(k)}$" for k in w],
       rf"$P(A\mid B)=\dfrac{{P(AB)}}{{P(B)}}=\dfrac{{{dv(pab)}}}{{{dv(pb)}}}={fr(v)}$.", v*pb == pab)
