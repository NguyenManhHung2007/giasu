"""Câu biến thể, phần 2: bù cho các chương còn ít câu trắc nghiệm, đúng/sai hoặc trả lời ngắn (lớp 10, 11, 12)."""
import lib
from lib import *
from fig import *
from sympy import *
from itertools import product, combinations, permutations
from bienthe import tpl, need, V, fr, dv, exact, pl, lin, pm, sq, pt, dsv, bang, iv, gmean, gvar, gq, med, L10, L11, L12, R_, x, t
def st(a): return r"\{" + r";\,".join(map(str, sorted(a))) + r"\}"
def nr(a): return ", ".join(map(str, a))
def kieu(k):  # mỗi kiểu hỏi trong một mẫu là một khuôn riêng, đề ghép chỉ tránh lặp cùng khuôn
    lib._ctx["tpl"] = f"{lib._ctx['tpl'].split('#')[0]}#{k}"; return k

# ================= LỚP 10 =================
@tpl(10, 4)
def t10b_menhde(r):
    b, c = r.choice([-1, 1])*r.randint(1, 6), r.choice([-1, 1])*r.randint(1, 9); f = pl([1, b, c]); rel, neg = r.choice([(">", r"\le"), ("<", r"\ge"), (r"\ge", "<"), (r"\le", ">"), ("=", r"\ne")]); a = r.random() < .5
    q1, q2 = (r"\forall", r"\exists") if a else (r"\exists", r"\forall"); m = lambda q, o: rf"${q} x\in\mathbb{{R}},\ {f}{o}0$"
    tn(L10[0], 1, rf"Phủ định của mệnh đề “{m(q1, rel)}” là mệnh đề", "“"+m(q2, neg)+"”", ["“"+m(q1, neg)+"”", "“"+m(q2, rel)+"”", "“"+m(q2, {">": "<", "<": ">", r"\ge": r"\le", r"\le": r"\ge", "=": "="}[rel] if rel != "=" else ">")+"”"],
       rf"Đổi ${q1[0:]}$ thành ${q2}$ và thay “${rel}$” bằng phủ định của nó là “${neg}$”.", True)
@tpl(10, 5)
def t10b_taphop(r):
    U = range(1, 10); A, B = sorted(r.sample(U, 5)), sorted(r.sample(U, 4)); A_, B_ = set(A), set(B); I_, D, E, H = A_ & B_, A_-B_, B_-A_, A_ | B_
    need(min(map(len, (I_, D, E))) >= 1 and len({frozenset(s) for s in (I_, D, E, H)}) == 4)
    ten, dung = r.choice([(r"A\cap B", I_), (r"A\setminus B", D), (r"B\setminus A", E), (r"A\cup B", H)])
    ly = {r"A\cap B": "các phần tử thuộc cả $A$ và $B$", r"A\setminus B": "các phần tử thuộc $A$ nhưng không thuộc $B$", r"B\setminus A": "các phần tử thuộc $B$ nhưng không thuộc $A$", r"A\cup B": "các phần tử thuộc $A$ hoặc thuộc $B$"}[ten]
    tn(L10[0], 1, rf"Cho hai tập hợp $A={st(A)}$ và $B={st(B)}$. Tập hợp ${ten}$ là", f"${st(dung)}$", [f"${st(s)}$" for s in (I_, D, E, H) if s != dung], rf"${ten}$ gồm {ly}, đó là ${st(dung)}$.", True)
@tpl(10, 4)
def t10b_khoang(r):
    a = r.randint(-5, -1); b, c = a+r.randint(2, 4), a+r.randint(5, 8); k = r.randint(0, 2)
    A, B = rf"[{a};\,{c})", rf"({b};\,+\infty)"
    q, d, w, s = [(rf"A\cap B", rf"$({b};\,{c})$", [rf"$[{b};\,{c}]$", rf"$[{a};\,+\infty)$", rf"$[{a};\,{b}]$"], rf"Số thuộc cả hai tập phải thỏa mãn $x>{b}$ và $x<{c}$"),
                  (rf"A\cup B", rf"$[{a};\,+\infty)$", [rf"$({a};\,+\infty)$", rf"$({b};\,{c})$", rf"$({b};\,+\infty)$"], rf"Gộp hai tập lại được mọi số từ ${a}$ trở lên"),
                  (rf"A\setminus B", rf"$[{a};\,{b}]$", [rf"$[{a};\,{b})$", rf"$({b};\,{c})$", rf"$[{c};\,+\infty)$"], rf"Lấy các số thuộc $A$ nhưng không lớn hơn ${b}$; vì ${b}\notin B$ nên giữ lại ${b}$")][k]
    tn(L10[0], 2, rf"Cho $A={A}$ và $B={B}$. Tập hợp ${q}$ là", d, w, s+f", kết quả là {d}.", a < b < c)
@tpl(10, 5)
def t10b_nghiembpt(r):
    a, b, c = r.randint(1, 4), r.choice([-1, 1])*r.randint(1, 4), r.randint(2, 9); P = [(u, v) for u in range(-3, 6) for v in range(-3, 5)]; r.shuffle(P)
    ok_ = [p for p in P if a*p[0]+b*p[1] < c]; ko = [p for p in P if a*p[0]+b*p[1] >= c]; need(len(ko) >= 3 and len(ok_) >= 1)
    g, w = ok_[0], ko[:3]
    tn(L10[1], 1, rf"Điểm nào sau đây thuộc miền nghiệm của bất phương trình ${lin([a, b], ['x', 'y'])}<{c}$?", f"$({g[0]};\\,{g[1]})$", [f"$({u};\\,{v})$" for u, v in w],
       rf"Thay tọa độ vào vế trái: với $({g[0]};{g[1]})$ được ${a*g[0]+b*g[1]}<{c}$, đúng. Ba điểm còn lại cho " + ", ".join(f"${a*u+b*v}$" for u, v in w) + rf", đều không nhỏ hơn ${c}$.", a*g[0]+b*g[1] < c and all(a*u+b*v >= c for u, v in w))
@tpl(10, 4)
def t10b_dinh(r):
    a, b = r.randint(3, 7), r.randint(2, 6); need(a != b); p, q = r.randint(2, 6), r.randint(2, 6); v = {(0, 0): 0, (a, 0): p*a, (0, b): q*b}; need(p*a != q*b)
    m = max(v.values()); k = max(v, key=v.get); w = [p*a+q*b, min(p*a, q*b), p*a+q*b-m+1]; need(len({m, *w}) == 4)
    tn(L10[1], 2, rf"Miền nghiệm của hệ $\begin{{cases}}x\ge0\\y\ge0\\{lin([b, a], ['x', 'y'])}\le{a*b}\end{{cases}}$ là miền tam giác $OAB$ với $A({a};\,0)$, $B(0;\,{b})$. Giá trị lớn nhất của $F={p}x+{q}y$ trên miền nghiệm đó là", f"${m}$", [f"${z}$" for z in w],
       rf"$F$ đạt giá trị lớn nhất tại một đỉnh: $F(0;0)=0$, $F({a};0)={p*a}$, $F(0;{b})={q*b}$. Giá trị lớn nhất là ${m}$.", lambda: max(p*R_(i, 6)+q*R_(j, 6) for i in range(6*a+1) for j in range(6*b+1) if b*i+a*j <= 6*a*b) == m)
@tpl(10, 6)
def t10b_dsbpt(r):
    g1, g2 = r.choice([(20, 30), (15, 25), (10, 20), (25, 40), (30, 50)]); sp = r.choice([("vở", "bút"), ("vé người lớn", "vé trẻ em"), ("hộp sữa", "gói bánh"), ("áo", "mũ")]); T = g1*r.randint(3, 6)+g2*r.randint(3, 6)
    p = (r.randint(1, 5), r.randint(1, 5)); s = g1*p[0]+g2*p[1]; need(s != T); mx = T//g2; h1, h2 = g1//gcd(g1, g2), g2//gcd(g1, g2); need(T % gcd(g1, g2) == 0)
    T1 = T//gcd(g1, g2); dung = s <= T
    ds(L10[1], 2, rf"Bạn An có {T} nghìn đồng để mua {sp[0]} và {sp[1]}. Giá mỗi {sp[0]} là {g1} nghìn đồng, mỗi {sp[1]} là {g2} nghìn đồng. Gọi $x$, $y$ lần lượt là số {sp[0]} và số {sp[1]} bạn An mua ($x,y\in\mathbb N$).",
       [(rf"Số tiền An phải trả là ${g1}x+{g2}y$ (nghìn đồng).", True), (rf"Điều kiện để An đủ tiền là ${lin([h1, h2], ['x', 'y'])}\ge{T1}$.", False), (rf"An đủ tiền mua {p[0]} {sp[0]} và {p[1]} {sp[1]}.", dung), (rf"Nếu chỉ mua {sp[1]} thì An mua được nhiều nhất {mx} {sp[1]}.", True)],
       rf"a) Mua $x$ {sp[0]} hết ${g1}x$, mua $y$ {sp[1]} hết ${g2}y$ (nghìn đồng): **đúng**." "\n\n" rf"b) Số tiền không vượt quá {T} nghìn đồng: ${g1}x+{g2}y\le{T}\Leftrightarrow {lin([h1, h2], ['x', 'y'])}\le{T1}$: **sai**." "\n\n" rf"c) ${g1}\cdot{p[0]}+{g2}\cdot{p[1]}={s}$ (nghìn đồng), {'không quá' if dung else 'lớn hơn'} {T} nghìn đồng: **{'đúng' if dung else 'sai'}**." "\n\n" rf"d) ${g2}y\le{T}\Leftrightarrow y\le{fr(R_(T, g2))}$ nên $y$ lớn nhất bằng ${mx}$: **đúng**.",
       lambda: [True, False, g1*p[0]+g2*p[1] <= T, max(y for y in range(200) if g2*y <= T) == mx])
@tpl(10, 5)
def t10b_cosin(r):
    b, c, A, a = r.choice([(5, 8, 60, 7), (3, 8, 60, 7), (8, 15, 60, 13), (7, 15, 60, 13), (6, 16, 60, 14), (3, 5, 120, 7), (7, 8, 120, 13), (6, 10, 120, 14), (5, 16, 120, 19), (5, 21, 60, 19)])
    w = [b*b+c*c-(b*c if A == 60 else -b*c), b*b+c*c, b*b+c*c+(b*c if A == 60 else -b*c)]
    if r.random() < .5: tn(L10[2], 1, rf"Cho tam giác $ABC$ có $AB={c}$, $AC={b}$, $\widehat A={A}^\circ$. Độ dài cạnh $BC$ bằng", f"${a}$", [f"${a*a}$", rf"${fr(sqrt(w[1]))}$", rf"${fr(sqrt(w[2]))}$"], rf"$BC^2={c}^2+{b}^2-2\cdot{c}\cdot{b}\cos{A}^\circ={a*a}$ nên $BC={a}$.", lambda: b*b+c*c-2*b*c*cos(A*pi/180) == a*a)
    else: tn(L10[2], 2, rf"Cho tam giác $ABC$ có $AB={c}$, $AC={b}$, $BC={a}$. Số đo góc $A$ bằng", rf"${A}^\circ$", [rf"${180-A}^\circ$", r"$30^\circ$", r"$150^\circ$"], rf"$\cos A=\dfrac{{{c}^2+{b}^2-{a}^2}}{{2\cdot{c}\cdot{b}}}={fr(cos(A*pi/180))}$ nên $\widehat A={A}^\circ$.", lambda: R_(c*c+b*b-a*a, 2*b*c) == cos(A*pi/180))
@tpl(10, 5)
def t10b_dientich(r):
    k = kieu(r.randrange(2))
    if k:
        a, b, c, S_ = r.choice([(13, 14, 15, 84), (5, 12, 13, 30), (7, 15, 20, 42), (9, 10, 17, 36), (10, 13, 13, 60), (8, 15, 17, 60), (11, 13, 20, 66), (13, 20, 21, 126)]); p = R_(a+b+c, 2)
        rr = S_/p; R0 = R_(a*b*c, 4*S_); need(len({rr, R0, 2*rr, p}) == 4)
        tn(L10[2], 2, rf"Tam giác có độ dài ba cạnh là ${a}$, ${b}$, ${c}$. Bán kính đường tròn nội tiếp tam giác đó bằng", f"${fr(rr)}$", [f"${fr(v)}$" for v in (R0, 2*rr, p)], rf"$p={fr(p)}$, $S=\sqrt{{p(p-a)(p-b)(p-c)}}={S_}$, $r=\dfrac Sp={fr(rr)}$.", lambda: sqrt(p*(p-a)*(p-b)*(p-c)) == S_)
    else:
        a, b = r.randint(4, 12), r.randint(4, 12); C = r.choice([30, 45, 60, 120, 135, 150]); S_ = simplify(R_(a*b, 2)*sin(C*pi/180)); w = [2*S_, simplify(R_(a*b, 2)*abs(cos(C*pi/180))), Integer(a*b)]
        tn(L10[2], 1, rf"Tam giác $ABC$ có $BC={a}$, $CA={b}$, $\widehat C={C}^\circ$. Diện tích tam giác $ABC$ bằng", f"${fr(S_)}$", [f"${fr(v)}$" for v in w], rf"$S=\dfrac12\cdot BC\cdot CA\cdot\sin C=\dfrac12\cdot{a}\cdot{b}\cdot\sin{C}^\circ={fr(S_)}$.", True)
@tpl(10, 5)
def t10b_toadovt(r):
    a, b = [(r.randint(-5, 5), r.randint(-5, 5)) for _ in range(2)]; m, n = r.randint(2, 3), r.choice([-3, -2, -1, 1, 2]); need(0 not in (*a, *b)); u = (m*a[0]+n*b[0], m*a[1]+n*b[1])
    w = [(m*a[0]-n*b[0], m*a[1]-n*b[1]), (u[1], u[0]), (a[0]+n*b[0], a[1]+n*b[1])]
    tn(L10[3], 1, rf"Trong mặt phẳng $Oxy$, cho $\vec a={pt(a)}$ và $\vec b={pt(b)}$. Tọa độ của vectơ ${lin([m, n], [chr(92)+'vec a', chr(92)+'vec b'])}$ là", f"${pt(u)}$", [f"${pt(v)}$" for v in w],
       rf"Hoành độ: ${m}\cdot({a[0]})+({n})\cdot({b[0]})={u[0]}$. Tung độ: ${m}\cdot({a[1]})+({n})\cdot({b[1]})={u[1]}$.", True)
@tpl(10, 5)
def t10b_vuonggoc(r):
    a, b = r.choice([-1, 1])*r.randint(1, 6), r.randint(2, 6); k = r.choice([-1, 1])*r.randint(1, 5); m = R_(-b*k, a); need(m.q == 1 and m not in (-m, 0) and abs(a) != b); w = [-m, R_(a*k, b), R_(-a*k, b)]
    tn(L10[3], 2, rf"Trong mặt phẳng $Oxy$, cho hai vectơ $\vec a=({a};\,{b})$ và $\vec b=(m;\,{k})$. Giá trị của $m$ để $\vec a\perp\vec b$ là", f"$m={fr(m)}$", [f"$m={fr(v)}$" for v in w], rf"$\vec a\perp\vec b\Leftrightarrow\vec a\cdot\vec b=0\Leftrightarrow {lin([a], ['m'])}{'+' if b*k > 0 else '-'}{abs(b*k)}=0\Leftrightarrow m={fr(m)}$.", lambda: V(a, b).dot(V(m, k)) == 0)
@tpl(10, 6)
def t10b_vtln(r):
    k = kieu(r.randrange(3))
    if k == 0:
        A, B, C = [(r.randint(-6, 6), r.randint(-6, 6)) for _ in range(3)]; D = (A[0]+C[0]-B[0], A[1]+C[1]-B[1]); need((B[0]-A[0])*(C[1]-A[1]) != (B[1]-A[1])*(C[0]-A[0]))
        tln(L10[3], 2, rf"Trong mặt phẳng $Oxy$, cho ba điểm $A{pt(A)}$, $B{pt(B)}$, $C{pt(C)}$. Điểm $D(a;\,b)$ thỏa mãn $ABCD$ là hình bình hành. Tính $a+b$.", str(sum(D)), rf"$ABCD$ là hình bình hành khi $\overrightarrow{{AD}}=\overrightarrow{{BC}}=({C[0]-B[0]};{C[1]-B[1]})$. Suy ra $D{pt(D)}$ và $a+b={sum(D)}$.", Integer(sum(V(*A)+V(*C)-V(*B))))
    elif k == 1:
        F1, F2 = r.choice([(3, 4), (6, 8), (5, 12), (9, 12), (8, 15), (12, 16), (10, 24)]); u = r.choice([1, 10])
        tln(L10[3], 2, rf"Hai lực $\overrightarrow{{F_1}}$, $\overrightarrow{{F_2}}$ cùng tác dụng vào một vật tại điểm $O$ và có phương vuông góc với nhau. Biết cường độ của hai lực lần lượt là {F1*u} N và {F2*u} N. Cường độ của lực tổng hợp bằng bao nhiêu niutơn?", str(int(sqrt(F1**2+F2**2)*u)), rf"Dựng hình chữ nhật có hai cạnh là hai lực, lực tổng hợp là đường chéo: $\sqrt{{{F1*u}^2+{F2*u}^2}}={int(sqrt(F1**2+F2**2)*u)}$ (N).", sqrt(F1**2+F2**2)*u)
    else:
        a, b, A = r.choice([(4, 6, 60), (6, 10, 60), (8, 5, 60), (6, 8, 120), (4, 9, 120), (10, 7, 60), (12, 5, 120)]); c_ = R_(a*b)*cos(A*pi/180); m = r.randint(2, 4)
        tln(L10[3], 2, rf"Cho hai vectơ $\vec a$, $\vec b$ có $|\vec a|={a}$, $|\vec b|={b}$ và góc giữa hai vectơ bằng ${A}^\circ$. Tính $\vec a\cdot(\vec a+{m}\vec b)$.", vn(a*a+m*c_), rf"$\vec a\cdot\vec b={a}\cdot{b}\cdot\cos{A}^\circ={fr(c_)}$." "\n\n" rf"$\vec a\cdot(\vec a+{m}\vec b)=|\vec a|^2+{m}\,\vec a\cdot\vec b={a*a}+{m}\cdot({fr(c_)})={fr(a*a+m*c_)}$.", a*a+m*c_)
@tpl(10, 5)
def t10b_dactrung(r):
    n = r.choice([7, 8, 9]); a = sorted(r.randint(2, 14) for _ in range(n)); b = a[:]; r.shuffle(b); h = n//2; lo, hi = a[:h], a[h+(n % 2):]; q1, q2, q3 = med(lo), med(a), med(hi); need(len({q1, q2, q3}) == 3)
    k = kieu(r.randrange(3))
    if k == 0:
        w = [q1, q3, R_(sum(a), n)]; need(len({q2, *w}) == 4 and w[2].q <= 4 or True); w[2] = Integer(b[h]) if b[h] not in (q1, q2, q3) else q2+1
        tn(L10[4], 1, f"Trung vị của mẫu số liệu {nr(b)} là", f"${dv(q2)}$", [f"${dv(v)}$" for v in w], f"Sắp xếp: {nr(a)}. " + (f"Mẫu có {n} số nên trung vị là số thứ {h+1}, bằng ${dv(q2)}$." if n % 2 else rf"Mẫu có {n} số nên trung vị là trung bình cộng của số thứ {h} và thứ {h+1}: $\dfrac{{{a[h-1]}+{a[h]}}}2={dv(q2)}$."), med(a) == q2)
    elif k == 1:
        d = q3-q1; w = [Integer(a[-1]-a[0]), q3, d+R_(1, 2)]
        tn(L10[4], 2, f"Khoảng tứ phân vị của mẫu số liệu {nr(b)} là", f"${dv(d)}$", [f"${dv(v)}$" for v in w], rf"Sắp xếp: {nr(a)}. Nửa dưới {nr(lo)} có trung vị $Q_1={dv(q1)}$, nửa trên {nr(hi)} có trung vị $Q_3={dv(q3)}$. Khoảng tứ phân vị $\Delta_Q=Q_3-Q_1={dv(d)}$.", med(hi)-med(lo) == d)
    else:
        R = a[-1]-a[0]; w = [a[-1], a[0], a[-1]+a[0]]
        tn(L10[4], 1, f"Khoảng biến thiên của mẫu số liệu {nr(b)} là", f"${R}$", [f"${v}$" for v in w], rf"$R={a[-1]}-{a[0]}={R}$ (số lớn nhất trừ số nhỏ nhất).", max(b)-min(b) == R)
@tpl(10, 5)
def t10b_sltn(r):
    k = kieu(r.randrange(3))
    if k == 0:
        n = r.choice([5, 6, 8]); a = [r.randint(4, 10) for _ in range(n-1)]; m = R_(r.randint(12, 18), 2); y = m*n-sum(a); need(y.q == 1 and 4 <= y <= 10)
        tln(L10[4], 2, f"Điểm {n} bài kiểm tra của một học sinh là {nr(a)} và $x$. Biết điểm trung bình của {n} bài là ${dv(m)}$. Tìm $x$.", str(y), rf"Tổng điểm ${n}\cdot{dv(m)}={fr(m*n)}$. Tổng {n-1} bài đã biết là ${sum(a)}$. Vậy $x={fr(m*n)}-{sum(a)}={y}$.", m*n-sum(a))
    elif k == 1:
        a = [r.randint(3, 11) for _ in range(5)]; m = R_(sum(a), 5); s = sum((R_(v)-m)**2 for v in a)/5; need(m.q == 1 and s > 0)
        tln(L10[4], 2, f"Tính phương sai của mẫu số liệu {nr(a)}.", exact(s, 2), rf"$\overline x=\dfrac{{{'+'.join(map(str, a))}}}5={m}$." "\n\n" rf"$s^2=\dfrac{{{'+'.join(f'({v}-{m})^2' for v in a)}}}5=\dfrac{{{s*5}}}5={dv(s)}$.", s)
    else:
        q1, q3 = r.randint(20, 40), r.randint(44, 60); d = q3-q1; hi = r.random() < .5; lim = R_(q3)+R_(3, 2)*d if hi else R_(q1)-R_(3, 2)*d
        tln(L10[4], 2, rf"Một mẫu số liệu có $Q_1={q1}$ và $Q_3={q3}$. Giá trị $x$ của mẫu được coi là bất thường nếu $x{'>' if hi else '<'}a$. Tìm $a$.", exact(lim, 1), rf"$\Delta_Q={q3}-{q1}={d}$. Giá trị bất thường ở phía {'trên' if hi else 'dưới'} {'lớn hơn' if hi else 'nhỏ hơn'} ${'Q_3+1{,}5' if hi else 'Q_1-1{,}5'}\Delta_Q={dv(lim)}$.", lim)
@tpl(10, 6)
def t10b_hsln(r):
    k = kieu(r.randrange(3))
    if k == 0:
        v = r.randint(4, 12); h = r.randint(1, 3); R = -5*x**2+2*v*5*x/5+h; tt = R_(v, 5); m = simplify(-5*tt**2+2*v*tt+h)
        tln(L10[5], 3, rf"Một quả bóng được ném lên từ độ cao {h} m. Độ cao (mét) của bóng sau $t$ giây là $h(t)=-5t^2+{2*v}t+{h}$. Độ cao lớn nhất của bóng là bao nhiêu mét?", exact(m, 2), rf"Tọa độ đỉnh: $t=-\dfrac b{{2a}}=\dfrac{{{2*v}}}{{10}}={dv(tt)}$ (giây). Độ cao lớn nhất: $h({dv(tt)})={dv(m)}$ (m).", (-5*x**2+2*v*x+h).subs(x, solve(diff(-5*x**2+2*v*x+h, x), x)[0]))
    elif k == 1:
        a, b = r.randint(-6, 0), r.randint(2, 7); n = len([z for z in range(a, b+1)])
        tln(L10[5], 2, rf"Bất phương trình ${pl([1, -(a+b), a*b])}\le0$ có bao nhiêu nghiệm nguyên?", str(n), rf"Tam thức có hai nghiệm $x={a}$ và $x={b}$, hệ số $a=1>0$ nên bất phương trình có nghiệm ${a}\le x\le{b}$. Số nghiệm nguyên: ${b}-({a})+1={n}$.", Integer(len([z for z in range(-60, 60) if z*z-(a+b)*z+a*b <= 0])))
    else:
        s, e = r.randint(1, 6), r.randint(1, 5); c = s*s+0; X = r.randint(3, 9); p, q = 1, 0
        m = X-e; need(m >= 1); N0 = m*m-X  # sqrt(x+N0)=x-e nhận x=X
        rs = solve((x-e)**2-(x+N0), x); gd = [z for z in rs if z >= e]; need(gd == [X] and len(rs) == 2 and N0 != 0)
        o = [z for z in rs if z != X][0]
        tln(L10[5], 2, rf"Tìm nghiệm của phương trình $\sqrt{{{pl([1, N0])}}}=x-{e}$.", str(X), rf"Bình phương hai vế: ${pl([1, N0])}=(x-{e})^2\Leftrightarrow {pl([1, -2*e-1, e*e-N0])}=0\Leftrightarrow x={X}$ hoặc $x={fr(o)}$. Thử lại, với $x={fr(o)}$ vế phải âm nên loại. Nghiệm là $x={X}$.", X if sqrt(X+N0) == X-e else -1)
@tpl(10, 6)
def t10b_duongthang(r):
    k = kieu(r.randrange(4)); a, b = r.choice([-1, 1])*r.randint(1, 5), r.randint(1, 5); need(gcd(a, b) == 1 and abs(a) != b); A = (r.randint(-4, 4), r.randint(-4, 4)); c = -(a*A[0]+b*A[1]); f = lambda p, q, s: f"${lin([p, q, s], ['x', 'y', ''])}=0$"
    if k == 0: tn(L10[6], 1, rf"Trong mặt phẳng $Oxy$, đường thẳng đi qua $A{pt(A)}$ và có vectơ pháp tuyến $\vec n=({a};\,{b})$ có phương trình là", f(a, b, c), [f(b, -a, -(b*A[0]-a*A[1])), f(a, b, -c if c else 1), f(a, -b, -(a*A[0]-b*A[1]))], rf"${a}\,(x-({A[0]}))+{b}\,(y-({A[1]}))=0$, thu gọn được {f(a, b, c)}.", a*A[0]+b*A[1]+c == 0)
    elif k == 1: tn(L10[6], 1, rf"Trong mặt phẳng $Oxy$, đường thẳng đi qua $A{pt(A)}$ và có vectơ chỉ phương $\vec u=({b};\,{-a})$ có phương trình tổng quát là", f(a, b, c), [f(b, -a, -(b*A[0]-a*A[1])), f(a, b, -c if c else 1), f(a, -b, -(a*A[0]-b*A[1]))], rf"$\vec u=({b};{-a})$ nên một vectơ pháp tuyến là $\vec n=({a};{b})$. Phương trình: {f(a, b, c)}.", a*A[0]+b*A[1]+c == 0 and a*b-b*a == 0)
    elif k == 2:
        p = r.choice([(3, 4), (4, 3), (5, 12), (8, 6), (12, 5)]); M = (r.randint(-3, 5), r.randint(-3, 5)); cc = r.randint(-9, 9); v = abs(p[0]*M[0]+p[1]*M[1]+cc); L = int(sqrt(p[0]**2+p[1]**2)); need(v and cc); d = R_(v, L)
        tn(L10[6], 1, rf"Trong mặt phẳng $Oxy$, khoảng cách từ điểm $M{pt(M)}$ đến đường thẳng ${lin([*p, cc], ['x', 'y', ''])}=0$ bằng", f"${fr(d)}$", [f"${v}$", f"${fr(R_(v, p[0]+p[1]))}$", f"${fr(R_(v, L*L))}$"], rf"$d=\dfrac{{|{p[0]}\cdot({M[0]})+{p[1]}\cdot({M[1]}){'+' if cc > 0 else '-'}{abs(cc)}|}}{{\sqrt{{{p[0]}^2+{p[1]}^2}}}}=\dfrac{{{v}}}{{{L}}}" + ("" if d.q == L else f"={fr(d)}") + "$.", True)
    else:
        I_, R = (r.randint(-5, 5), r.randint(-5, 5)), r.randint(2, 7); need(0 not in I_)
        g = lambda i, j, z: f"${sq('x', i)}+{sq('y', j)}={z}$"
        tn(L10[6], 1, rf"Trong mặt phẳng $Oxy$, đường tròn tâm $I{pt(I_)}$ bán kính $R={R}$ có phương trình là", g(*I_, R*R), [g(-I_[0], -I_[1], R*R), g(*I_, R), g(*I_, 2*R)], rf"$(x-a)^2+(y-b)^2=R^2$ với $a={I_[0]}$, $b={I_[1]}$, $R^2={R*R}$.", True)
@tpl(10, 4)
def t10b_conic(r):
    k = kieu(r.randrange(3))
    if k == 0:
        a, b, c = r.choice([(5, 4, 3), (5, 3, 4), (13, 12, 5), (10, 8, 6), (13, 5, 12), (10, 6, 8), (17, 15, 8)]); tn(L10[6], 1, rf"Elip $\dfrac{{x^2}}{{{a*a}}}+\dfrac{{y^2}}{{{b*b}}}=1$ có một tiêu điểm là", f"$({c};\\,0)$", [f"$(0;\\,{c})$", f"$({2*c};\\,0)$", f"$({a};\\,0)$"], rf"$c=\sqrt{{a^2-b^2}}=\sqrt{{{a*a}-{b*b}}}={c}$. Hai tiêu điểm $(-{c};0)$ và $({c};0)$.", a*a-b*b == c*c)
    elif k == 1:
        a, b, c = r.choice([(3, 4, 5), (4, 3, 5), (5, 12, 13), (6, 8, 10), (12, 5, 13), (8, 6, 10)]); tn(L10[6], 1, rf"Hypebol $\dfrac{{x^2}}{{{a*a}}}-\dfrac{{y^2}}{{{b*b}}}=1$ có tiêu cự bằng", f"${2*c}$", [f"${c}$", f"${2*a}$", f"${2*b}$"], rf"$c=\sqrt{{a^2+b^2}}=\sqrt{{{a*a}+{b*b}}}={c}$, tiêu cự $2c={2*c}$.", a*a+b*b == c*c)
    else:
        p = r.randint(1, 8); tn(L10[6], 1, rf"Parabol $y^2={4*p}x$ có đường chuẩn là", f"$x=-{p}$", [f"$x={p}$", f"$x=-{2*p}$", f"$y=-{p}$"], rf"$y^2=2px$ với $2p={4*p}$ nên $p={2*p}$. Đường chuẩn $x=-\dfrac p2=-{p}$.", True)
@tpl(10, 7)
def t10b_dstohop(r):
    n1, n2 = r.randint(4, 8), r.randint(4, 8); k = r.randint(3, 4); a = binomial(n1+n2, k); i = r.randint(1, k-1); b = binomial(n1, i)*binomial(n2, k-i); c = a-binomial(n2, k); need(n1 != n2)
    e = ff(n1+n2, 3)
    dsv(r, L10[7], 2, f"Đội văn nghệ của trường có {n1} bạn nam và {n2} bạn nữ.", [
        (f"Có {a} cách chọn {k} bạn bất kì.", f"Có {ff(n1+n2, k)} cách chọn {k} bạn bất kì.", rf"Chọn không kể thứ tự: $C_{{{n1+n2}}}^{k}={a}$"),
        (f"Có {b} cách chọn {k} bạn, trong đó có đúng {i} bạn nam.", f"Có {binomial(n1, i)+binomial(n2, k-i)} cách chọn {k} bạn, trong đó có đúng {i} bạn nam.", rf"$C_{{{n1}}}^{i}\cdot C_{{{n2}}}^{k-i}={b}$"),
        (f"Có {c} cách chọn {k} bạn, trong đó có ít nhất một bạn nam.", f"Có {n1*binomial(n1+n2-1, k-1)} cách chọn {k} bạn, trong đó có ít nhất một bạn nam.", rf"Lấy tất cả trừ đi số cách chọn toàn nữ: ${a}-C_{{{n2}}}^{k}={a}-{binomial(n2, k)}={c}$"),
        (f"Có {e} cách chọn 3 bạn làm đội trưởng, đội phó và thư kí (mỗi người một việc).", f"Có {binomial(n1+n2, 3)} cách chọn 3 bạn làm đội trưởng, đội phó và thư kí (mỗi người một việc).", rf"Ba vai trò khác nhau nên có kể thứ tự: $A_{{{n1+n2}}}^3={e}$")])
@tpl(10, 6)
def t10b_xacsuat(r):
    k = kieu(r.randrange(3))
    if k == 0:
        a, b = r.randint(3, 7), r.randint(3, 7); T = binomial(a+b, 2); p = R_(a*b, T); w = [R_(binomial(a, 2), T), R_(a*b, (a+b)**2), R_(binomial(a, 2)+binomial(b, 2), T)]
        tn(L10[8], 2, f"Một hộp có {a} viên bi đỏ và {b} viên bi xanh cùng kích thước. Lấy ngẫu nhiên đồng thời 2 viên. Xác suất để lấy được hai viên khác màu là", f"${fr(p)}$", [f"${fr(v)}$" for v in w], rf"$n(\Omega)=C_{{{a+b}}}^2={T}$. Chọn 1 đỏ và 1 xanh: ${a}\cdot{b}={a*b}$ cách. $P=\dfrac{{{a*b}}}{{{T}}}" + ("" if p.p == a*b else f"={fr(p)}") + "$.", lambda: R_(sum(1 for i, j in combinations(range(a+b), 2) if (i < a) != (j < a)), T) == p)
    elif k == 1:
        s = r.choice([4, 5, 6, 8, 9, 10]); m = sum(1 for i, j in product(range(1, 7), repeat=2) if i+j == s); p = R_(m, 36); w = [R_(m+1, 36), R_(1, 11), R_(s, 36)]
        tn(L10[8], 1, f"Gieo đồng thời hai con xúc xắc cân đối. Xác suất để tổng số chấm trên hai con xúc xắc bằng {s} là", f"${fr(p)}$", [f"${fr(v)}$" for v in w], f"Không gian mẫu có 36 kết quả. Các kết quả có tổng bằng {s}: " + ", ".join(f"$({i};{s-i})$" for i in range(1, 7) if 1 <= s-i <= 6) + f", có {m} kết quả. $P=\\dfrac{{{m}}}{{36}}" + ("" if p.q == 36 else f"={fr(p)}") + "$.", True)
    else:
        n = r.choice([20, 25, 30, 40, 50]); d = r.choice([3, 4, 6, 7]); m = n//d; p = R_(m, n); w = [R_(m+1, n), R_(1, d), R_(d, n)]
        tn(L10[8], 1, f"Chọn ngẫu nhiên một số nguyên từ 1 đến {n}. Xác suất để số được chọn chia hết cho {d} là", f"${fr(p)}$", [f"${fr(v)}$" for v in w], rf"Các số chia hết cho {d}: ${d};{2*d};\ldots;{d*m}$, có {m} số. $P=\dfrac{{{m}}}{{{n}}}" + ("" if p.q == n else f"={fr(p)}") + "$.", len([i for i in range(1, n+1) if i % d == 0]) == m)
@tpl(10, 6)
def t10b_xsln(r):
    a, b, k = r.randint(4, 8), r.randint(3, 7), 3; T = binomial(a+b, k); h = r.randrange(3)
    if h == 0: p, q, s = 1-R_(binomial(b, k), T), "có ít nhất một học sinh nam", rf"Biến cố đối: chọn được toàn học sinh nữ, có $C_{{{b}}}^3={binomial(b, k)}$ cách. $P=1-\dfrac{{{binomial(b, k)}}}{{{T}}}"
    elif h == 1: p, q, s = R_(binomial(a, 2)*b, T), "có đúng hai học sinh nam", rf"Số cách chọn 2 nam và 1 nữ: $C_{{{a}}}^2\cdot{b}={binomial(a, 2)*b}$. $P=\dfrac{{{binomial(a, 2)*b}}}{{{T}}}"
    else: p, q, s = R_(binomial(a, 3)+binomial(b, 3), T), "gồm ba học sinh cùng giới tính", rf"Số cách chọn: $C_{{{a}}}^3+C_{{{b}}}^3={binomial(a, 3)+binomial(b, 3)}$. $P=\dfrac{{{binomial(a, 3)+binomial(b, 3)}}}{{{T}}}"
    v = rnd(p, 2); need(p != v and abs(p*100 % 1-R_(1, 2)) > R_(1, 50))
    f = {0: lambda c: any(i < a for i in c), 1: lambda c: sum(i < a for i in c) == 2, 2: lambda c: sum(i < a for i in c) in (0, 3)}[h]
    tln(L10[8], 2, f"Một nhóm có {a} học sinh nam và {b} học sinh nữ. Chọn ngẫu nhiên 3 học sinh. Tính xác suất để nhóm được chọn {q} (làm tròn kết quả đến hàng phần trăm).", vn(v, 2).rstrip("0").rstrip(","), rf"$n(\Omega)=C_{{{a+b}}}^3={T}$." "\n\n" + s + rf"\approx{dv(v, 2)}$.", rnd(R_(sum(1 for c in combinations(range(a+b), 3) if f(c)), T), 2))

# ================= LỚP 11 =================
@tpl(11, 6)
def t11b_day(r):
    k = kieu(r.randrange(4))
    if k == 0:
        u, d, n = r.randint(-6, 9), r.choice([-1, 1])*r.randint(2, 6), r.randint(8, 25); v = u+(n-1)*d; tn(L11[1], 1, rf"Cho cấp số cộng $(u_n)$ có $u_1={u}$ và công sai $d={d}$. Số hạng $u_{{{n}}}$ bằng", f"${v}$", [f"${v+d}$", f"${v-d}$", f"${u*d+n}$"], rf"$u_{{{n}}}=u_1+{n-1}d={u}+{n-1}\cdot({d})={v}$.", True)
    elif k == 1:
        u, q, n = r.randint(1, 5), r.choice([-3, -2, 2, 3]), r.randint(4, 6); v = u*q**(n-1); tn(L11[1], 1, rf"Cho cấp số nhân $(u_n)$ có $u_1={u}$ và công bội $q={q}$. Số hạng $u_{n}$ bằng", f"${v}$", [f"${v*q}$", f"${-v}$", f"${u+(n-1)*q}$"], rf"$u_{n}=u_1q^{n-1}={u}\cdot({q})^{n-1}={v}$.", True)
    elif k == 2:
        a, b = r.randint(2, 5), r.randint(1, 9); n = r.randint(5, 12); tn(L11[1], 1, rf"Cho dãy số $(u_n)$ với $u_n={a}n^2-{b}n$. Số hạng thứ {n} của dãy số là", f"${a*n*n-b*n}$", [f"${a*n-b*n}$", f"${a*(n+1)**2-b*(n+1)}$", f"${a*n*n-b}$"], rf"$u_{{{n}}}={a}\cdot{n}^2-{b}\cdot{n}={a*n*n-b*n}$.", True)
    else:
        u, d, n = r.randint(1, 8), r.randint(2, 5), r.choice([10, 12, 15, 20, 30]); s = R_(n*(2*u+(n-1)*d), 2); tn(L11[1], 2, rf"Cấp số cộng $(u_n)$ có $u_1={u}$ và $d={d}$. Tổng {n} số hạng đầu của cấp số cộng là", f"${s}$", [f"${2*s}$", f"${R_(n*(2*u+n*d), 2)}$", f"${s-(u+(n-1)*d)}$"], rf"$S_{{{n}}}=\dfrac{{{n}}}2\left[2u_1+{n-1}d\right]=\dfrac{{{n}}}2({2*u}+{(n-1)*d})={s}$.", sum(u+i*d for i in range(n)) == s)
def _bs(r, chia):
    s, w = r.choice([(0, 10), (10, 10), (20, 5), (30, 10), (40, 5), (0, 20), (50, 10), (150, 5)]); e = [s+w*i for i in range(6)]
    f = [r.randint(3, 6), r.randint(6, 12), r.randint(10, 18), r.randint(5, 11), r.randint(2, 6)]; need(sum(f) % chia == 0)
    ten = {0: ("Thời gian đọc sách (phút)", "Số học sinh"), 10: ("Thời gian đi học (phút)", "Số học sinh"), 20: ("Tuổi", "Số người"), 30: ("Quãng đường (km)", "Số xe"), 40: ("Cân nặng (kg)", "Số học sinh"), 50: ("Điểm rèn luyện", "Số sinh viên"), 150: ("Chiều cao (cm)", "Số học sinh")}[s]
    return e, f, ten
@tpl(11, 6)
def t11b_ghepnhom(r):
    e, f, (T, S_) = _bs(r, 1); n, h = sum(f), e[1]-e[0]; B = bang(T, iv(e), f, S_); k = kieu(r.randrange(3))
    if k == 0:
        m = gmean(e, f); need((m*100).q == 1); w = [m+h, m-h, m+R_(h, 2)]
        tn(L11[2], 1, "Cho mẫu số liệu ghép nhóm sau." + B + "Số trung bình của mẫu số liệu là", f"${dv(m)}$", [f"${dv(v)}$" for v in w], rf"Dùng giá trị đại diện của mỗi nhóm: $\overline x=\dfrac{{{'+'.join(f'{c}{chr(92)}cdot{dv(R_(a+b, 2))}' for a, b, c in zip(e, e[1:], f))}}}{{{n}}}={dv(m)}$.", True)
    elif k == 1:
        i = f.index(max(f)); need(f.count(max(f)) == 1 and 0 < i < 4); m = e[i]+R_(f[i]-f[i-1], 2*f[i]-f[i-1]-f[i+1])*h; need((m*100).q == 1); w = [R_(e[i]+e[i+1], 2), Integer(max(f)), m+h]
        tn(L11[2], 2, "Cho mẫu số liệu ghép nhóm sau." + B + "Mốt của mẫu số liệu là", f"${dv(m)}$", [f"${dv(v)}$" for v in w], rf"Nhóm có tần số lớn nhất là $[{e[i]};{e[i+1]})$. $M_o={e[i]}+\dfrac{{{f[i]}-{f[i-1]}}}{{({f[i]}-{f[i-1]})+({f[i]}-{f[i+1]})}}\cdot{h}={dv(m)}$.", True)
    else:
        q, i, c, p = gq(e, f, r.choice([1, 2, 3])); kk = p*4/n; need(p != c+f[i])
        tn(L11[2], 1, "Cho mẫu số liệu ghép nhóm sau." + B + {1: "Tứ phân vị thứ nhất", 2: "Trung vị", 3: "Tứ phân vị thứ ba"}[int(kk)] + " của mẫu số liệu thuộc nhóm nào?", iv(e)[i], [z for j, z in enumerate(iv(e)) if j != i][:3], rf"Cỡ mẫu $n={n}$, vị trí cần tìm là ${dv(p)}$. Tần số tích lũy đến hết nhóm trước là {c}, đến hết nhóm $[{e[i]};{e[i+1]})$ là {c+f[i]}. Vậy giá trị cần tìm thuộc nhóm $[{e[i]};{e[i+1]})$.", c < p <= c+f[i])
@tpl(11, 6)
def t11b_ghepln(r):
    e, f, (T, S_) = _bs(r, 1); n, h = sum(f), e[1]-e[0]; B = bang(T, iv(e), f, S_); k = kieu(r.choice([1, 2, 3])); q, i, c, p = gq(e, f, k); v = rnd(q, 1); need(abs(q*10 % 1-R_(1, 2)) > R_(1, 50))
    tln(L11[2], 2, "Cho mẫu số liệu ghép nhóm sau." + B + f"Tính {['', 'tứ phân vị thứ nhất $Q_1$', 'trung vị', 'tứ phân vị thứ ba $Q_3$'][k]} của mẫu số liệu (làm tròn kết quả đến hàng phần mười).", vn(v), rf"Cỡ mẫu $n={n}$, $\dfrac{{{'' if k == 1 else k}n}}4={dv(p)}$. Giá trị cần tìm thuộc nhóm $[{e[i]};{e[i+1]})$ vì tần số tích lũy trước nhóm này là {c} và đến hết nhóm là {c+f[i]}." "\n\n" rf"Giá trị đó bằng ${e[i]}+\dfrac{{{dv(p)}-{c}}}{{{f[i]}}}\cdot{h}{'=' if v == q else chr(92)+'approx '}{dv(v)}$.", v)
@tpl(11, 6)
def t11b_gioihan(r):
    k = kieu(r.randrange(4))
    if k == 0:
        a, b, c, d = r.randint(2, 9), r.randint(1, 9), r.randint(2, 7), r.randint(1, 9); need(gcd(a, c) == 1 and a*d != b*c and a != c)
        tn(L11[4], 1, rf"$\lim\limits_{{n\to+\infty}}\dfrac{{{a}n+{b}}}{{{c}n-{d}}}$ bằng", f"${fr(R_(a, c))}$", [f"${fr(-R_(b, d))}$", r"$+\infty$", "$0$"], rf"Chia cả tử và mẫu cho $n$: $\lim\limits_{{n\to+\infty}}\dfrac{{{a}+\frac{b}n}}{{{c}-\frac{d}n}}={fr(R_(a, c))}$.", limit((a*x+b)/(c*x-d), x, oo) == R_(a, c))
    elif k == 1:
        p, q = r.choice([-1, 1])*r.randint(1, 6), r.choice([-1, 1])*r.randint(1, 6); need(p != q and p+q and p*q); v = p-q
        tn(L11[4], 1, rf"$\lim\limits_{{x\to{p}}}\dfrac{{{pl([1, -(p+q), p*q])}}}{{{pm('x', p)}}}$ bằng", f"${v}$", [f"${p+q}$", "$0$", r"$+\infty$"], rf"Tử số phân tích được thành $({pm('x', p)})({pm('x', q)})$. Rút gọn được $\lim\limits_{{x\to{p}}}({pm('x', q)})={v}$.", limit((x-p)*(x-q)/(x-p), x, p) == v)
    elif k == 2:
        a, b, c = r.randint(1, 4), r.randint(-7, 9), r.randint(1, 5); s = r.choice(["+", "-"]); need(a*c+b); v = limit((a*x+b)/(x-c), x, c, s); w = oo if v == -oo else -oo; f = lambda z: r"$+\infty$" if z == oo else r"$-\infty$"
        tn(L11[4], 2, rf"$\lim\limits_{{x\to{c}^{s}}}\dfrac{{{pl([a, b])}}}{{x-{c}}}$ bằng", f(v), [f(w), f"${a}$", "$0$"], rf"Khi $x\to{c}^{s}$, tử số dần tới ${a*c+b}{'>' if a*c+b > 0 else '<'}0$, mẫu số dần tới $0$ và mang dấu {'dương' if s == '+' else 'âm'}. Vậy giới hạn bằng {f(v)}.", True)
    else:
        u, q = r.randint(1, 8), R_(1, r.randint(2, 5))*r.choice([-1, 1]); v = u/(1-q); need(v != u/(1+q)); w = [u/(1+q), u*q/(1-q), v+1]
        tn(L11[4], 2, rf"Cấp số nhân lùi vô hạn có số hạng đầu $u_1={u}$ và công bội $q={fr(q)}$ có tổng bằng", f"${fr(v)}$", [f"${fr(z)}$" for z in w], rf"$S=\dfrac{{u_1}}{{1-q}}=\dfrac{{{u}}}{{1-\left({fr(q)}\right)}}={fr(v)}$.", True)
@tpl(11, 6)
def t11b_vuonggoc(r):
    k = kieu(r.randrange(4))
    if k == 0:
        a, b, h = r.randint(3, 9), r.randint(3, 9), r.randint(3, 12); v = R_(a*b*h, 3); need(v.q == 1); tn(L11[6], 1, rf"Khối chóp $S.ABCD$ có đáy là hình chữ nhật với $AB={a}$, $BC={b}$, cạnh bên $SA$ vuông góc với đáy và $SA={h}$. Thể tích khối chóp bằng", f"${v}$", [f"${a*b*h}$", f"${fr(R_(a*b*h, 6))}$", f"${fr(R_(a*b*h, 2))}$"], rf"$V=\dfrac13\cdot S_{{ABCD}}\cdot SA=\dfrac13\cdot{a}\cdot{b}\cdot{h}={v}$.", True)
    elif k == 1:
        a, c = r.choice([(3, 60), (1, 30), (2, 45)]); s = r.choice([2, 3, 4, 5, 6]); sa = {60: sqrt(3)*s, 30: s/sqrt(3), 45: Integer(s)}[c]
        tn(L11[6], 2, rf"Cho hình chóp $S.ABC$ có $SA\perp(ABC)$, $SA={fr(sa)}$, tam giác $ABC$ vuông tại $B$ và $AB={s}$. Góc giữa đường thẳng $SB$ và mặt phẳng $(ABC)$ bằng", rf"${c}^\circ$", [rf"${z}^\circ$" for z in (30, 45, 60, 90) if z != c], rf"Hình chiếu của $SB$ lên $(ABC)$ là $AB$ nên góc cần tìm là $\widehat{{SBA}}$. $\tan\widehat{{SBA}}=\dfrac{{SA}}{{AB}}={fr(simplify(sa/s))}$, suy ra góc bằng ${c}^\circ$.", simplify(tan(c*pi/180)-sa/s) == 0)
    elif k == 2:
        a, b, c = r.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15), (15, 20, 25)]); d = R_(a*b, c)
        tn(L11[6], 2, rf"Cho hình chóp $S.ABC$ có $SA\perp(ABC)$, tam giác $ABC$ vuông tại $B$, $SA={a}$, $AB={b}$. Khoảng cách từ $A$ đến mặt phẳng $(SBC)$ bằng", f"${fr(d)}$", [f"${c}$", f"${min(a, b)}$", f"${fr(R_(a*b, 2*c))}$"], rf"$BC\perp AB$, $BC\perp SA$ nên $BC\perp(SAB)$. Kẻ $AH\perp SB$ thì $AH\perp(SBC)$. $AH=\dfrac{{SA\cdot AB}}{{SB}}=\dfrac{{{a}\cdot{b}}}{{{c}}}={fr(d)}$.", a*a+b*b == c*c)
    else:
        a, h = r.choice([(2, 3), (4, 3), (6, 5), (2, 6), (4, 9), (6, 4)]); v = simplify(R_(a*a, 4)*sqrt(3)*h); tn(L11[6], 1, rf"Khối lăng trụ tam giác đều có cạnh đáy bằng ${a}$ và chiều cao bằng ${h}$ có thể tích bằng", f"${fr(v)}$", [f"${fr(v/3)}$", f"${fr(v*2)}$", f"${a*a*h}$"], rf"Diện tích đáy $\dfrac{{{a}^2\sqrt3}}4$. $V=\dfrac{{{a}^2\sqrt3}}4\cdot{h}={fr(v)}$.", True)
@tpl(11, 6)
def t11b_xsln(r):
    a, b = R_(r.randint(5, 9), 10), R_(r.randint(4, 9), 10); need(a != b); k = kieu(r.randrange(3)); n1, n2 = r.choice([("Minh", "Nam"), ("An", "Bình"), ("Hà", "Lan")])
    q = rf"{n1} và {n2} cùng ném bóng vào rổ, mỗi người ném một lần. Xác suất ném trúng của {n1} là ${dv(a)}$, của {n2} là ${dv(b)}$. Hai người ném độc lập với nhau. Tính xác suất để "
    if k == 0: v, s, e = a+b-a*b, "có ít nhất một người ném trúng.", rf"Xác suất cả hai cùng trượt: $(1-{dv(a)})(1-{dv(b)})={dv((1-a)*(1-b))}$. Vậy xác suất có ít nhất một người trúng là $1-{dv((1-a)*(1-b))}={dv(a+b-a*b)}$."
    elif k == 1: v, s, e = a*(1-b)+b*(1-a), "có đúng một người ném trúng.", rf"Hai trường hợp xung khắc: ${dv(a)}\cdot{dv(1-b)}+{dv(1-a)}\cdot{dv(b)}={dv(a*(1-b)+b*(1-a))}$."
    else: v, s, e = 1-a*b, "có ít nhất một người ném trượt.", rf"Xác suất cả hai cùng trúng: ${dv(a)}\cdot{dv(b)}={dv(a*b)}$. Vậy xác suất cần tìm là $1-{dv(a*b)}={dv(1-a*b)}$."
    tln(L11[7], 2, q+s, exact(v, 2), e, sum((a if i else 1-a)*(b if j else 1-b) for i in (0, 1) for j in (0, 1) if [i+j >= 1, i+j == 1, i+j <= 1][k]))
@tpl(11, 6)
def t11b_dhln(r):
    k = kieu(r.randrange(3))
    if k == 0:
        a, b, c = r.randint(1, 3), r.randint(-6, 6), r.randint(1, 9); T0 = r.randint(2, 5); s = a*x**3+b*x**2+c*x; v, w = diff(s, x).subs(x, T0), diff(s, x, 2).subs(x, T0); need(v > 0 and b and all(diff(s, x).subs(x, R_(i, 4)) > 0 for i in range(4*T0+1))); g = r.random() < .5
        S_ = f"{pl([a, b, c, 0], 't')}"
        tln(L11[8], 2, rf"Một chất điểm chuyển động thẳng theo phương trình $s(t)={S_}$, trong đó $t$ tính bằng giây, $s$ tính bằng mét. " + (rf"Gia tốc của chất điểm tại thời điểm $t={T0}$ giây bằng bao nhiêu m/s²?" if g else rf"Vận tốc của chất điểm tại thời điểm $t={T0}$ giây bằng bao nhiêu m/s?"), str(w if g else v),
            rf"$v(t)=s'(t)={pl([3*a, 2*b, c], 't')}$." + (rf" $a(t)=v'(t)={pl([6*a, 2*b], 't')}$, $a({T0})={w}$ (m/s²)." if g else rf" $v({T0})={v}$ (m/s)."), w if g else v)
    elif k == 1:
        a, b, c = r.randint(1, 3), r.randint(-5, 5), r.randint(-6, 6); X = r.choice([-2, -1, 1, 2, 3]); f = a*x**2+b*x+c; m = diff(f, x).subs(x, X); n = f.subs(x, X)-m*X; need(b and c and m)
        tln(L11[8], 2, rf"Tiếp tuyến của đồ thị hàm số $y={pl([a, b, c])}$ tại điểm có hoành độ ${X}$ có phương trình $y=mx+n$. Tính $m+n$.", str(m+n), rf"$y'={pl([2*a, b])}$, $m=y'({X})={m}$; $y({X})={f.subs(x, X)}$. Tiếp tuyến: $y={lin([m], [''])}(x-({X}))+({f.subs(x, X)})$, tức là $y={pl([m, n])}$. Vậy $m+n={m+n}$.", (m*x+n).subs(x, 1))
    else:
        a, b, c, d = r.randint(1, 5), r.randint(-5, 5), 1, r.randint(1, 5); X = r.randint(0, 3); f = (a*x+b)/(x+d); v = diff(f, x).subs(x, X); need(b and a*d-b); 
        tln(L11[8], 1, rf"Cho hàm số $f(x)=\dfrac{{{pl([a, b])}}}{{x+{d}}}$. Tính $f'({X})$.", exact(v, 2), rf"$f'(x)=\dfrac{{{a}\cdot{d}-({b})}}{{(x+{d})^2}}=\dfrac{{{a*d-b}}}{{(x+{d})^2}}$ nên $f'({X})={dv(v)}$.", v)

# ================= LỚP 12 =================
@tpl(12, 6)
def t12b_vectotn(r):
    k = kieu(r.randrange(4)); A, B, C = [[r.randint(-5, 5) for _ in range(3)] for _ in range(3)]; need(0 not in A+B)
    if k == 0:
        M = [R_(a+b, 2) for a, b in zip(A, B)]; need(all(m.q == 1 for m in M)); tn(L12[1], 1, rf"Trong không gian $Oxyz$, cho hai điểm $A{pt(A)}$ và $B{pt(B)}$. Tọa độ trung điểm của đoạn thẳng $AB$ là", f"${pt(M)}$", [f"${pt([2*m for m in M])}$", f"${pt([b-a for a, b in zip(A, B)])}$", f"${pt([R_(b-a, 2) for a, b in zip(A, B)])}$"], rf"Lấy trung bình cộng từng tọa độ: $\left(\dfrac{{{A[0]}+({B[0]})}}2;\dfrac{{{A[1]}+({B[1]})}}2;\dfrac{{{A[2]}+({B[2]})}}2\right)={pt(M)}$.", True)
    elif k == 1:
        v = sum(a*b for a, b in zip(A, B)); w = [-v, A[0]*B[0]+A[1]*B[1]-A[2]*B[2], sum(A)+sum(B)]; tn(L12[1], 1, rf"Trong không gian $Oxyz$, cho $\vec a={pt(A)}$ và $\vec b={pt(B)}$. Tích vô hướng $\vec a\cdot\vec b$ bằng", f"${v}$", [f"${z}$" for z in w], rf"$\vec a\cdot\vec b={A[0]}\cdot({B[0]})+({A[1]})\cdot({B[1]})+({A[2]})\cdot({B[2]})={v}$.", V(*A).dot(V(*B)) == v)
    elif k == 2:
        a = r.choice([(1, 2, 2), (2, 3, 6), (1, 4, 8), (2, 6, 9), (4, 4, 7), (2, 1, 2), (6, 2, 3), (3, 4, 12)]); a = [r.choice([-1, 1])*z for z in a]; n = int(sqrt(sum(z*z for z in a))); tn(L12[1], 1, rf"Trong không gian $Oxyz$, độ dài của vectơ $\vec a={pt(a)}$ bằng", f"${n}$", [f"${n*n}$", f"${sum(map(abs, a))}$", f"${n+1}$"], rf"$|\vec a|=\sqrt{{{'+'.join(f'({z})^2' for z in a)}}}=\sqrt{{{n*n}}}={n}$.", True)
    else:
        m, n = 2, r.choice([-3, -2, -1, 3]); u = [m*a+n*b for a, b in zip(A, B)]; tn(L12[1], 1, rf"Trong không gian $Oxyz$, cho $\vec a={pt(A)}$ và $\vec b={pt(B)}$. Tọa độ của vectơ ${lin([m, n], [chr(92)+'vec a', chr(92)+'vec b'])}$ là", f"${pt(u)}$", [f"${pt([m*a-n*b for a, b in zip(A, B)])}$", f"${pt([a+n*b for a, b in zip(A, B)])}$", f"${pt([m*a+b for a, b in zip(A, B)])}$"], "Tính theo từng tọa độ: " + ", ".join(rf"${m}\cdot({a})+({n})\cdot({b})={c}$" for a, b, c in zip(A, B, u)) + rf". Vậy tọa độ là ${pt(u)}$.", True)
@tpl(12, 6)
def t12b_phantan(r):
    e, f, (T, S_) = _bs(r, 4); n, h = sum(f), e[1]-e[0]; B = bang(T, iv(e), f, S_); k = kieu(r.randrange(2))
    if k == 0:
        i = r.choice([0, 1]); g = f[:]; 
        if i: g[0] = 0
        R = e[-1]-(e[1] if i else e[0]); B = bang(T, iv(e), g, S_)
        tn(L12[2], 1, "Cho mẫu số liệu ghép nhóm sau." + B + "Khoảng biến thiên của mẫu số liệu ghép nhóm là", f"${R}$", [f"${R-h}$", f"${R+h}$", f"${max(g)-min(z for z in g if z)}$"], (rf"Nhóm $[{e[0]};{e[1]})$ có tần số 0 nên không tính. " if i else "") + rf"$R={e[-1]}-{e[1] if i else e[0]}={R}$ (đầu phải của nhóm cuối trừ đầu trái của nhóm đầu, chỉ xét nhóm có số liệu).", True)
    else:
        q1, i1, c1, p1 = gq(e, f, 1); q3, i3, c3, p3 = gq(e, f, 3); d = q3-q1; need((d*10).q == 1 and (q1*100).q == 1); w = [d+h, q3, Integer(e[-1]-e[0])]
        tn(L12[2], 2, "Cho mẫu số liệu ghép nhóm sau." + B + "Khoảng tứ phân vị của mẫu số liệu ghép nhóm là", f"${dv(d)}$", [f"${dv(z)}$" for z in w], rf"$n={n}$. $Q_1={e[i1]}+\dfrac{{{dv(p1)}-{c1}}}{{{f[i1]}}}\cdot{h}={dv(q1)}$; $Q_3={e[i3]}+\dfrac{{{dv(p3)}-{c3}}}{{{f[i3]}}}\cdot{h}={dv(q3)}$. $\Delta_Q=Q_3-Q_1={dv(d)}$.", True)
@tpl(12, 7)
def t12b_phantanln(r):
    e, f, (T, S_) = _bs(r, 4); n, h = sum(f), e[1]-e[0]; B = bang(T, iv(e), f, S_); m = gmean(e, f); s2 = gvar(e, f); need((m*100).q == 1); k = kieu(r.randrange(2)); v = rnd(sqrt(s2) if k else s2, 1); need(abs(N((sqrt(s2) if k else s2)*10) % 1-.5) > .02)
    tln(L12[2], 2, "Cho mẫu số liệu ghép nhóm sau." + B + f"Tính {'độ lệch chuẩn' if k else 'phương sai'} của mẫu số liệu ghép nhóm (làm tròn kết quả đến hàng phần mười).", vn(v), rf"Giá trị đại diện các nhóm: {', '.join('$'+dv(R_(a+b, 2))+'$' for a, b in zip(e, e[1:]))}. Số trung bình $\overline x={dv(m)}$." "\n\n" rf"$s^2=\dfrac1{{{n}}}\left[{'+'.join(f'{c}({dv(R_(a+b, 2))}-{dv(m)})^2' for a, b, c in zip(e, e[1:], f))}\right]\approx{dv(rnd(s2, 2), 2)}$" + (rf", $s=\sqrt{{s^2}}\approx{dv(v)}$." if k else rf", làm tròn được ${dv(v)}$."), v)

# ================= QUAN HỆ SONG SONG (lớp 11), soạn tay =================
grade(11); T4 = L11[3]
def giao(P, Q, R, A, B):  # giao điểm của AB với mặt phẳng PQR
    n_ = (Q-P).cross(R-P); s = n_.dot(P-A)/n_.dot(B-A); return A+s*(B-A)
_S, _A, _B, _C, _D = V(1, 2, 6), V(0, 0, 0), V(4, 0, 0), V(6, 4, 0), V(2, 4, 0)   # đáy ABCD là hình bình hành
par = lambda u, v: u.cross(v) == V(0, 0, 0)
ptp = lambda P, Q, A, B, C: (Q-P).dot((B-A).cross(C-A)) == 0 and (P-A).dot((B-A).cross(C-A)) != 0   # đường PQ song song mp ABC
tn(T4, 1, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$, $N$ lần lượt là trung điểm của $SA$ và $SB$. Khẳng định nào sau đây đúng?", r"$MN\parallel(ABCD)$", [r"$MN\parallel(SAB)$", r"$MN\parallel(SBC)$", r"$MN\parallel(SAD)$"], r"$MN$ là đường trung bình của tam giác $SAB$ nên $MN\parallel AB$. Vì $AB\subset(ABCD)$ và $MN\not\subset(ABCD)$ nên $MN\parallel(ABCD)$. $MN$ nằm trong $(SAB)$ và cắt hai mặt phẳng $(SBC)$, $(SAD)$.", lambda: (lambda M, N_: [ptp(M, N_, *p) for p in ((_A, _B, _C), (_S, _A, _B), (_S, _B, _C), (_S, _A, _D))] == [True, False, False, False])((_S+_A)/2, (_S+_B)/2))
tn(T4, 1, r"Trong không gian, khẳng định nào sau đây đúng?", r"Nếu đường thẳng $a$ không nằm trong mặt phẳng $(P)$ và song song với một đường thẳng nằm trong $(P)$ thì $a\parallel(P)$.", [r"Hai đường thẳng cùng song song với một mặt phẳng thì song song với nhau.", r"Hai mặt phẳng cùng song song với một đường thẳng thì song song với nhau.", r"Hai đường thẳng không cắt nhau thì song song với nhau."], r"Đó là dấu hiệu nhận biết đường thẳng song song với mặt phẳng. Ba khẳng định còn lại sai: hai đường thẳng cùng song song với một mặt phẳng có thể cắt nhau hoặc chéo nhau, hai mặt phẳng cùng song song với một đường thẳng có thể cắt nhau, hai đường thẳng không cắt nhau có thể chéo nhau.", True)
tn(T4, 1, r"Cho hình hộp $ABCD.A'B'C'D'$. Mặt phẳng $(ABB'A')$ song song với mặt phẳng nào sau đây?", r"$(CDD'C')$", [r"$(BCC'B')$", r"$(ABCD)$", r"$(ADD'A')$"], r"$AB\parallel CD$ và $AA'\parallel DD'$, hai cặp đường thẳng cắt nhau tương ứng nằm trong hai mặt phẳng nên $(ABB'A')\parallel(CDD'C')$. Đó là hai mặt đối diện của hình hộp.", True, fig=poly3d({"A": (95, 128), "B": (32, 190), "C": (182, 190), "D": (245, 128), "A'": (117, 34), "B'": (54, 96), "C'": (204, 96), "D'": (267, 34)}, solid=[("B", "C"), ("C", "D"), ("B", "B'"), ("C", "C'"), ("D", "D'"), ("A'", "B'"), ("B'", "C'"), ("C'", "D'"), ("D'", "A'")], hidden=[("A", "B"), ("A", "D"), ("A", "A'")], w=300, h=220), note="Hình hộp ABCD.A'B'C'D'")
tn(T4, 2, r"Cho tứ diện $ABCD$. Gọi $G$ và $E$ lần lượt là trọng tâm của các tam giác $ABD$ và $ABC$. Khẳng định nào sau đây đúng?", r"$GE\parallel CD$", [r"$GE\parallel AB$", r"$GE$ cắt $CD$", r"$GE$ và $CD$ chéo nhau"], r"Gọi $M$ là trung điểm $AB$. Trọng tâm $G$ thuộc $MD$, $E$ thuộc $MC$ và $\dfrac{MG}{MD}=\dfrac{ME}{MC}=\dfrac13$. Theo định lí Thalès đảo, $GE\parallel CD$.", lambda: (lambda A, B, C, D: par((A+B+D)/3-(A+B+C)/3, D-C) and not par((A+B+D)/3-(A+B+C)/3, B-A))(V(0, 0, 0), V(3, 1, 0), V(1, 4, 0), V(1, 1, 5)))
tn(T4, 2, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang với $AD\parallel BC$. Giao tuyến của hai mặt phẳng $(SAD)$ và $(SBC)$ là đường thẳng đi qua $S$ và song song với", r"$AD$", [r"$AB$", r"$CD$", r"$AC$"], r"Hai mặt phẳng có chung điểm $S$ và lần lượt chứa hai đường thẳng song song $AD$, $BC$ nên giao tuyến đi qua $S$ và song song với $AD$ (và $BC$).", True)
tn(T4, 2, r"Cho hình lăng trụ $ABC.A'B'C'$. Gọi $M$, $N$ lần lượt là trung điểm của $BC$ và $B'C'$. Mặt phẳng $(A'BN)$ song song với mặt phẳng nào sau đây?", r"$(AMC')$", [r"$(ABC)$", r"$(ACC'A')$", r"$(AMN)$"], r"$MC'\parallel BN$ (vì $BMC'N$ là hình bình hành) và $AM\parallel A'N$ (vì $AMNA'$ là hình bình hành). Hai đường thẳng $AM$, $MC'$ cắt nhau nằm trong $(AMC')$ nên $(A'BN)\parallel(AMC')$.", lambda: (lambda A, B, C, u: par((B-(A+u)).cross((B+C)/2+u-(A+u)), ((B+C)/2-A).cross(C+u-A)))(V(0, 0, 0), V(4, 0, 0), V(1, 3, 0), V(1, 1, 5)))
ds(T4, 2, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M$, $N$ lần lượt là trung điểm của $SA$ và $SD$.",
   [(r"$MN\parallel BC$.", True), (r"$OM\parallel(SBC)$.", True), (r"Hai mặt phẳng $(OMN)$ và $(SBC)$ cắt nhau.", False), (r"Giao tuyến của hai mặt phẳng $(SAC)$ và $(SBD)$ là đường thẳng $SO$.", True)],
   r"a) $MN$ là đường trung bình của tam giác $SAD$ nên $MN\parallel AD$, mà $AD\parallel BC$: **đúng**." "\n\n" r"b) $O$ là trung điểm $AC$, $M$ là trung điểm $SA$ nên $OM\parallel SC$, do đó $OM\parallel(SBC)$: **đúng**." "\n\n" r"c) $OM\parallel(SBC)$ và $MN\parallel(SBC)$, hai đường thẳng $OM$, $MN$ cắt nhau nên $(OMN)\parallel(SBC)$: **sai**." "\n\n" r"d) $S$ và $O$ là hai điểm chung của hai mặt phẳng: **đúng**.",
   lambda: (lambda M, N_, O: [par(N_-M, _C-_B), ptp(O, M, _S, _B, _C), not par((M-O).cross(N_-O), (_B-_S).cross(_C-_S)), True])((_S+_A)/2, (_S+_D)/2, (_A+_C)/2))
ds(T4, 3, r"Cho tứ diện $ABCD$. Gọi $M$, $N$ lần lượt là trung điểm của $AB$, $AC$; $P$ là điểm trên cạnh $BD$ sao cho $BP=2PD$.",
   [(r"$MN\parallel(BCD)$.", True), (r"Hai đường thẳng $MP$ và $AD$ cắt nhau.", True), (r"Hai đường thẳng $MN$ và $CD$ cắt nhau.", False), (r"Giao tuyến của hai mặt phẳng $(MNP)$ và $(BCD)$ là đường thẳng qua $P$ và song song với $BC$.", True)],
   r"a) $MN\parallel BC$ (đường trung bình của tam giác $ABC$) nên $MN\parallel(BCD)$: **đúng**." "\n\n" r"b) $MP$ và $AD$ cùng nằm trong $(ABD)$. $\dfrac{BM}{MA}=1$ còn $\dfrac{BP}{PD}=2$ nên $MP$ không song song với $AD$, hai đường thẳng cắt nhau: **đúng**." "\n\n" r"c) $MN\parallel(BCD)$ nên $MN$ không có điểm chung với $CD$: **sai**." "\n\n" r"d) $P$ là điểm chung; $(MNP)$ chứa $MN$, $(BCD)$ chứa $BC$ mà $MN\parallel BC$ nên giao tuyến đi qua $P$ và song song với $BC$: **đúng**.",
   lambda: (lambda A, B, C, D: (lambda M, N_, P: [ptp(M, N_, B, C, D), not par(P-M, D-A), False if ptp(M, N_, B, C, D) else True, par((N_-M).cross(P-M).cross((C-B).cross(D-B)), C-B)])((A+B)/2, (A+C)/2, B+(D-B)*R_(2, 3)))(V(1, 1, 5), V(0, 0, 0), V(5, 1, 0), V(2, 4, 0)))
ds(T4, 2, r"Cho hình hộp $ABCD.A'B'C'D'$ có $O$ là tâm của hình bình hành $ABCD$ và $O'$ là tâm của hình bình hành $A'B'C'D'$.",
   [(r"$(ADD'A')\parallel(BCC'B')$.", True), (r"$OO'\parallel AA'$.", True), (r"$(AB'D')\parallel(BC'D)$.", True), (r"Đường thẳng $AC'$ song song với mặt phẳng $(BC'D)$.", False)],
   r"a) Hai mặt đối diện của hình hộp song song với nhau: **đúng**." "\n\n" r"b) $AOO'A'$ là hình bình hành vì $AO$ và $A'O'$ song song và bằng nhau: **đúng**." "\n\n" r"c) $AB'\parallel DC'$ và $B'D'\parallel BD$ nên $(AB'D')\parallel(BC'D)$: **đúng**." "\n\n" r"d) $AC'$ có điểm $C'$ thuộc $(BC'D)$ nên không thể song song: **sai**.",
   lambda: (lambda A, B, D, u: (lambda C: [True, par((A+C)/2+u-(A+C)/2, u), par((B+u-A).cross(D+u-A), (C+u-B).cross(D-B)), ptp(A, C+u, B, C+u, D)])(B+D-A))(V(0, 0, 0), V(4, 1, 0), V(1, 3, 0), V(1, 1, 5)))
ds(T4, 3, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$ là trung điểm của $SC$, $K$ là giao điểm của đường thẳng $AM$ với mặt phẳng $(SBD)$.",
   [(r"$SA\parallel(MBD)$.", True), (r"$K$ là trọng tâm của tam giác $SAC$.", True), (r"$AK=3KM$.", False), (r"$K$ thuộc đoạn thẳng $SO$ với $O$ là giao điểm của $AC$ và $BD$.", True)],
   r"a) $O$ là trung điểm $AC$, $M$ là trung điểm $SC$ nên $OM\parallel SA$, do đó $SA\parallel(MBD)$: **đúng**." "\n\n" r"b) Trong $(SAC)$, $AM$ và $SO$ là hai đường trung tuyến của tam giác $SAC$ và $SO\subset(SBD)$ nên giao điểm của chúng là $K$, trọng tâm tam giác $SAC$: **đúng**." "\n\n" r"c) Theo tính chất trọng tâm $AK=2KM$: **sai**." "\n\n" r"d) Theo ý b: **đúng**.",
   lambda: (lambda M, O: (lambda K: [ptp(_S, _A, M, _B, _D), K == (_S+_A+_C)/3, K-_A == 3*(M-K), par(K-_S, O-_S)])(giao(_S, _B, _D, _A, M)))((_S+_C)/2, (_A+_C)/2))
tln(T4, 2, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành và $AB=6$. Mặt phẳng $(P)$ song song với đáy, cắt các cạnh $SA$, $SB$ lần lượt tại $M$, $N$. Biết $SM=2MA$, tính độ dài đoạn thẳng $MN$.", "4", r"$(P)\parallel(ABCD)$ nên $MN\parallel AB$. Từ $SM=2MA$ suy ra $\dfrac{SM}{SA}=\dfrac23$. Theo định lí Thalès, $MN=\dfrac23AB=4$.", R_(2, 3)*6)
tln(T4, 3, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$ là trung điểm của $SB$, $G$ là trọng tâm của tam giác $SAD$. Đường thẳng $MG$ cắt mặt phẳng $(ABCD)$ tại $I$. Tỉ số $\dfrac{IG}{IM}$ bằng bao nhiêu (làm tròn kết quả đến hàng phần trăm)?", "0,67",
    r"Gọi $h$ là khoảng cách từ $S$ đến $(ABCD)$. $M$ là trung điểm $SB$ nên cách đáy $\dfrac h2$. $G$ là trọng tâm tam giác $SAD$ nên cách đáy $\dfrac h3$." "\n\n" r"$M$, $G$ cùng phía với đáy và $M$, $G$, $I$ thẳng hàng nên $\dfrac{IG}{IM}=\dfrac{h/3}{h/2}=\dfrac23\approx0,67$.",
    lambda: (lambda M, G: (lambda I_: rnd((G-I_).norm()/(M-I_).norm(), 2))(giao(_A, _B, _C, M, G)))((_S+_B)/2, (_S+_A+_D)/3))
tln(T4, 3, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$, $N$ lần lượt là trung điểm của $AB$ và $SC$. Đường thẳng $MN$ cắt mặt phẳng $(SBD)$ tại $J$. Tính tỉ số $\dfrac{MN}{MJ}$.", "2",
    r"Gọi $E=MC\cap BD$. Vì $MB\parallel CD$ và $MB=\dfrac12CD$ nên $\dfrac{ME}{EC}=\dfrac12$. Trong $(SMC)$, $J=MN\cap SE$." "\n\n" r"Kẻ $NF\parallel SE$ với $F\in EC$. $N$ là trung điểm $SC$ nên $F$ là trung điểm $EC$, suy ra $ME=EF=FC$." "\n\n" r"$E$ là trung điểm $MF$ và $EJ\parallel FN$ nên $J$ là trung điểm $MN$. Vậy $\dfrac{MN}{MJ}=2$.",
    lambda: (lambda M, N_: (N_-M).norm()/(giao(_S, _B, _D, M, N_)-M).norm())((_A+_B)/2, (_S+_C)/2))
tln(T4, 2, r"Cho tứ diện $ABCD$ có $AB=8$ và $CD=6$. Điểm $M$ thuộc cạnh $BC$ sao cho $BM=\dfrac14BC$. Mặt phẳng qua $M$, song song với $AB$ và $CD$, cắt tứ diện theo một hình bình hành. Tính chu vi của hình bình hành đó.", "15",
    r"Cạnh qua $M$ song song với $CD$ có độ dài $\dfrac{BM}{BC}\cdot CD=\dfrac14\cdot6=1,5$." "\n\n" r"Cạnh qua $M$ song song với $AB$ có độ dài $\dfrac{CM}{CB}\cdot AB=\dfrac34\cdot8=6$." "\n\n" r"Chu vi hình bình hành: $2(1,5+6)=15$.", 2*(R_(6, 4)+R_(3*8, 4)))
