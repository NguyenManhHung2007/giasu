# Toán 10 (tập một): mệnh đề, tập hợp; bất phương trình bậc nhất hai ẩn; hệ thức lượng; vectơ; số đặc trưng
from lib import *
from fig import *
from sympy import *
x, y = symbols("x y", real=True)
R_ = Rational
grade(10)
T1 = "Mệnh đề và tập hợp"
T2 = "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn"
T3 = "Hệ thức lượng trong tam giác"
T4 = "Vectơ"
T5 = "Các số đặc trưng của mẫu số liệu không ghép nhóm"
def V(*a): return Matrix(a)
def cosA(a, b, c): return R_(b*b+c*c-a*a, 2*b*c)

# ---------- Mệnh đề, tập hợp ----------
tn(T1, 1, r"Câu nào sau đây là mệnh đề?", r"Số 15 chia hết cho 7.", [r"Hôm nay trời đẹp quá!", r"Bạn học lớp mấy?", r"$x+3>5$."],
   r"“Số 15 chia hết cho 7” là câu khẳng định sai, nên là một mệnh đề (sai). Câu cảm thán, câu hỏi không phải mệnh đề; “$x+3>5$” là mệnh đề chứa biến.", True)
tn(T1, 1, r"Phủ định của mệnh đề “$\forall x\in\mathbb{R},\ x^2+1>0$” là", r"$\exists x\in\mathbb{R},\ x^2+1\le0$", [r"$\forall x\in\mathbb{R},\ x^2+1\le0$", r"$\exists x\in\mathbb{R},\ x^2+1>0$", r"$\exists x\in\mathbb{R},\ x^2+1<0$"],
   r"Phủ định của “$\forall x\in X,\ P(x)$” là “$\exists x\in X,\ \overline{P(x)}$”; phủ định của $>$ là $\le$.", True)
tn(T1, 1, r"Cho $A=\{1;2;3;4\}$ và $B=\{2;4;6\}$. Tập hợp $A\setminus B$ là", r"$\{1;3\}$", [r"$\{2;4\}$", r"$\{6\}$", r"$\{1;2;3;4;6\}$"], r"$A\setminus B$ gồm các phần tử thuộc $A$ nhưng không thuộc $B$: $\{1;3\}$.", lambda: {1, 2, 3, 4}-{2, 4, 6} == {1, 3})
tn(T1, 2, r"Cho $A=(-3;\,2]$ và $B=[0;\,5)$. Tập hợp $A\cap B$ là", r"$[0;\,2]$", [r"$(0;\,2)$", r"$(-3;\,5)$", r"$(-3;\,0)$"], r"Các số thuộc cả hai tập là $0\le x\le2$.", lambda: Interval.Lopen(-3, 2) & Interval.Ropen(0, 5) == Interval(0, 2))
tn(T1, 1, r"Tập hợp $\{a;b;c\}$ có bao nhiêu tập hợp con?", r"$8$", [r"$3$", r"$6$", r"$7$"], r"Tập hợp có $n$ phần tử có $2^n$ tập con: $2^3=8$ (kể cả $\varnothing$ và chính nó).", lambda: 2**3 == 8)
ds(T1, 2, r"Cho hai tập hợp $A=\{x\in\mathbb{Z}\mid-2\le x<3\}$ và $B=\{x\in\mathbb{R}\mid x^2-3x+2=0\}$.",
   [(r"$A$ có 5 phần tử.", True), (r"$B\subset A$.", True), (r"$A\cap B=\{1;2;3\}$.", False), (r"$A\setminus B=\{-2;-1;0\}$.", True)],
   r"$A=\{-2;-1;0;1;2\}$, $B=\{1;2\}$." "\n\n" r"a) **Đúng**." "\n\n" r"b) **Đúng**." "\n\n" r"c) $A\cap B=\{1;2\}$: **sai**." "\n\n" r"d) **Đúng**.",
   lambda: (lambda A, B: [len(A) == 5, B <= A, A & B == {1, 2, 3}, A-B == {-2, -1, 0}])(set(range(-2, 3)), {int(v) for v in solve(x**2-3*x+2)}))
tln(T1, 2, r"Lớp 10A có 45 học sinh, trong đó 25 em thích môn Toán, 20 em thích môn Tiếng Anh, 9 em không thích môn nào trong hai môn này. Có bao nhiêu em thích cả hai môn?", "9",
    r"Số em thích ít nhất một môn: $45-9=36$. Số em thích cả hai môn: $25+20-36=9$.", lambda: 25+20-(45-9))
tln(T1, 3, r"Cho $A=[m;\,m+2]$ và $B=[1;\,6]$. Có bao nhiêu số nguyên $m$ để $A\subset B$?", "4",
    r"$A\subset B\Leftrightarrow m\ge1$ và $m+2\le6\Leftrightarrow1\le m\le4$: có 4 số nguyên.", lambda: sum(1 for m in range(-20, 21) if Interval(m, m+2).is_subset(Interval(1, 6))))

# ---------- Bất phương trình bậc nhất hai ẩn ----------
tn(T2, 1, r"Cặp số nào sau đây là nghiệm của bất phương trình $2x-3y<6$?", r"$(1;\,1)$", [r"$(4;\,0)$", r"$(3;\,0)$", r"$(5;\,1)$"], r"Thay $(1;1)$: $2-3=-1<6$ đúng. Các cặp còn lại cho $8$; $6$; $7$, đều không nhỏ hơn 6.", lambda: [2*a-3*b < 6 for a, b in ((1, 1), (4, 0), (3, 0), (5, 1))] == [True, False, False, False])
tn(T2, 1, r"Bất phương trình nào sau đây là bất phương trình bậc nhất hai ẩn?", r"$3x-y\ge2$", [r"$x^2+y>1$", r"$xy<4$", r"$\dfrac1x+y\le3$"], r"Bất phương trình bậc nhất hai ẩn có dạng $ax+by\ge c$ (hoặc $>,<,\le$) với $a$, $b$ không đồng thời bằng 0.", True)
tn(T2, 2, r"Miền nghiệm của hệ $\begin{cases}x\ge0\\y\ge0\\x+y\le4\end{cases}$ là", r"một miền tam giác (kể cả các cạnh)", [r"một miền tứ giác", r"một nửa mặt phẳng", r"một góc phần tư mặt phẳng"],
   r"Ba đường $x=0$, $y=0$, $x+y=4$ đôi một cắt nhau tại $O(0;0)$, $A(4;0)$, $B(0;4)$; miền nghiệm là miền tam giác $OAB$ kể cả cạnh.", True,
   fig=graph([(lambda v: 4-v, -0.6, 4.6)], x=(-1, 5), y=(-1, 5), u=34, ticks=[4], yticks=[4], fill=(lambda v: 4-v, lambda v: 0, 0, 4)), note="Miền tam giác OAB giới hạn bởi hai trục tọa độ và đường x + y = 4")
def lp(f, cons, pts=None):
    """(nhỏ nhất, lớn nhất) của f trên miền đa giác cho bởi các bất phương trình c>=0"""
    vs = set()
    for i in range(len(cons)):
        for j in range(i):
            s = solve([cons[i], cons[j]], [x, y], dict=True)
            if s and len(s[0]) == 2 and all(c.subs(s[0]) >= 0 for c in cons): vs.add((s[0][x], s[0][y]))
    v = [f.subs({x: a, y: b}) for a, b in vs]; return min(v), max(v), vs
tn(T2, 2, r"Giá trị lớn nhất của $F=3x+2y$ trên miền nghiệm của hệ $\begin{cases}x\ge0\\y\ge0\\x+y\le5\\x\le3\end{cases}$ là", r"$13$", [r"$15$", r"$10$", r"$9$"],
   r"Miền nghiệm là miền tứ giác có các đỉnh $(0;0)$, $(3;0)$, $(3;2)$, $(0;5)$. Giá trị của $F$ lần lượt là $0$; $9$; $13$; $10$. Giá trị lớn nhất là 13.", lambda: lp(3*x+2*y, [x, y, 5-x-y, 3-x])[1] == 13)
ds(T2, 3, r"Một xưởng làm hai loại bánh. Mỗi hộp bánh loại I cần 2 kg bột và 1 giờ làm; mỗi hộp bánh loại II cần 1 kg bột và 2 giờ làm. Xưởng có 80 kg bột và 70 giờ làm. Lãi mỗi hộp loại I là 40 nghìn đồng, loại II là 50 nghìn đồng. Gọi $x$, $y$ là số hộp loại I, loại II ($x,y\ge0$).",
   [(r"Điều kiện về bột là $2x+y\le80$.", True), (r"Cặp $(30;\,25)$ thỏa mãn mọi điều kiện của xưởng.", False), (r"Miền nghiệm là miền tứ giác có một đỉnh là $(30;\,20)$.", True), (r"Lãi lớn nhất xưởng có thể đạt là 2,2 triệu đồng.", True)],
   r"Hệ: $2x+y\le80$; $x+2y\le70$; $x\ge0$; $y\ge0$." "\n\n" r"a) **Đúng**." "\n\n" r"b) $2\cdot30+25=85>80$: **sai**." "\n\n" r"c) Các đỉnh: $(0;0)$, $(40;0)$, $(30;20)$, $(0;35)$: **đúng**." "\n\n" r"d) $F=40x+50y$ tại các đỉnh: $0$; $1600$; $2200$; $1750$ (nghìn đồng). Lớn nhất là 2200 nghìn đồng: **đúng**.",
   lambda: (lambda r: [True, 2*30+25 <= 80 and 30+50 <= 70, len(r[2]) == 4 and (30, 20) in r[2], r[1] == 2200])(lp(40*x+50*y, [80-2*x-y, 70-x-2*y, x, y])))
tln(T2, 3, r"Một người cần ít nhất 600 calo và 20 g đạm từ hai loại thực phẩm. Mỗi phần loại A có 200 calo, 5 g đạm, giá 10 nghìn đồng; mỗi phần loại B có 100 calo, 10 g đạm, giá 8 nghìn đồng. Số tiền ít nhất phải chi là bao nhiêu nghìn đồng (có thể mua lẻ phần)?", "32",
    r"Gọi $x$, $y$ là số phần loại A, B: $2x+y\ge6$; $x+2y\ge4$; $x,y\ge0$. $F=10x+8y$." "\n\n" r"Các đỉnh: $(0;6)$, $\left(\dfrac83;\dfrac23\right)$, $(4;0)$ cho $F=48$; $32$; $40$. Nhỏ nhất là $\dfrac{80}3+\dfrac{16}3=32$ nghìn đồng.",
    lambda: lp(10*x+8*y, [200*x+100*y-600, 5*x+10*y-20, x, y])[0])
tln(T2, 2, r"Có bao nhiêu cặp số nguyên $(x;\,y)$ thỏa mãn hệ $\begin{cases}x\ge0\\y\ge0\\x+2y\le4\end{cases}$?", "9",
    r"$y=0$: $x\in\{0;1;2;3;4\}$ (5 cặp). $y=1$: $x\in\{0;1;2\}$ (3 cặp). $y=2$: $x=0$ (1 cặp). Tổng cộng 9 cặp.", lambda: sum(1 for a in range(9) for b in range(9) if a+2*b <= 4))

# ---------- Hệ thức lượng ----------
tn(T3, 1, r"Tam giác $ABC$ có $AB=5$, $AC=8$, $\widehat A=60^\circ$. Độ dài $BC$ là", r"$7$", [r"$\sqrt{129}$", r"$\sqrt{89}$", r"$49$"], r"$BC^2=5^2+8^2-2\cdot5\cdot8\cos60^\circ=25+64-40=49\Rightarrow BC=7$.", lambda: sqrt(25+64-2*40*cos(pi/3)) == 7)
tn(T3, 1, r"Tam giác $ABC$ có $BC=10$, $\widehat A=30^\circ$. Bán kính đường tròn ngoại tiếp tam giác là", r"$10$", [r"$5$", r"$20$", r"$10\sqrt3$"], r"$R=\dfrac{BC}{2\sin A}=\dfrac{10}{2\cdot\frac12}=10$.", lambda: 10/(2*sin(pi/6)) == 10)
tn(T3, 1, r"Giá trị của $\cos120^\circ$ là", r"$-\dfrac12$", [r"$\dfrac12$", r"$-\dfrac{\sqrt3}2$", r"$\dfrac{\sqrt3}2$"], r"$\cos120^\circ=-\cos60^\circ=-\dfrac12$.", lambda: cos(2*pi/3) == -R_(1, 2))
tn(T3, 2, r"Tam giác có ba cạnh 5, 6, 7 có diện tích bằng", r"$6\sqrt6$", [r"$15$", r"$9$", r"$12\sqrt6$"], r"$p=9$, $S=\sqrt{9\cdot4\cdot3\cdot2}=\sqrt{216}=6\sqrt6$ (công thức Heron).", lambda: sqrt(9*4*3*2) == 6*sqrt(6))
tn(T3, 2, r"Tam giác $ABC$ có $AB=3$, $BC=7$, $CA=5$. Số đo góc $A$ là", r"$120^\circ$", [r"$60^\circ$", r"$150^\circ$", r"$135^\circ$"], r"$\cos A=\dfrac{3^2+5^2-7^2}{2\cdot3\cdot5}=\dfrac{-15}{30}=-\dfrac12\Rightarrow\widehat A=120^\circ$.", lambda: acos(cosA(7, 5, 3)) == 2*pi/3)
ds(T3, 2, r"Cho tam giác $ABC$ có $AB=6$, $AC=10$, $\widehat A=120^\circ$.",
   [(r"$BC=14$.", True), (r"Diện tích tam giác $ABC$ bằng $15\sqrt3$.", True), (r"Bán kính đường tròn ngoại tiếp tam giác bằng $14$.", False), (r"$\cos B=\dfrac{11}{14}$.", True)],
   r"a) $BC^2=36+100+60=196\Rightarrow BC=14$: **đúng**." "\n\n" r"b) $S=\dfrac12\cdot6\cdot10\cdot\sin120^\circ=15\sqrt3$: **đúng**." "\n\n" r"c) $R=\dfrac{14}{2\sin120^\circ}=\dfrac{14}{\sqrt3}\approx8{,}1$: **sai**." "\n\n" r"d) $\cos B=\dfrac{6^2+14^2-10^2}{2\cdot6\cdot14}=\dfrac{132}{168}=\dfrac{11}{14}$: **đúng**.",
   lambda: [sqrt(36+100-120*cos(2*pi/3)) == 14, R_(1, 2)*60*sin(2*pi/3) == 15*sqrt(3), 14/(2*sin(2*pi/3)) == 14, cosA(10, 6, 14) == R_(11, 14)])
tln(T3, 2, r"Để đo khoảng cách từ $A$ đến một gốc cây $C$ bên kia sông, người ta chọn điểm $B$ cùng bờ với $A$, $AB=50$ m, và đo được $\widehat{CAB}=45^\circ$, $\widehat{CBA}=70^\circ$. Tính $AC$ (đơn vị mét, làm tròn đến hàng đơn vị).", "52",
    r"$\widehat C=180^\circ-45^\circ-70^\circ=65^\circ$. Định lí sin: $AC=\dfrac{AB\sin B}{\sin C}=\dfrac{50\sin70^\circ}{\sin65^\circ}\approx52$ (m).", lambda: rnd(50*sin(70*pi/180)/sin(65*pi/180)))
tln(T3, 2, r"Hai tàu cùng xuất phát từ một cảng, đi theo hai hướng tạo với nhau góc $60^\circ$ với tốc độ lần lượt là 30 km/h và 40 km/h. Sau 2 giờ hai tàu cách nhau bao nhiêu km (làm tròn đến hàng đơn vị)?", "72",
    r"Quãng đường đi được: 60 km và 80 km. $d^2=60^2+80^2-2\cdot60\cdot80\cos60^\circ=5200\Rightarrow d\approx72$ (km).", lambda: rnd(sqrt(60**2+80**2-2*60*80*cos(pi/3))))
tln(T3, 3, r"Từ hai điểm $A$, $B$ trên mặt đất cách nhau 30 m và thẳng hàng với chân tháp, người ta nhìn đỉnh tháp dưới các góc nâng $35^\circ$ (tại $A$) và $50^\circ$ (tại $B$, gần tháp hơn). Bỏ qua chiều cao người đo, tháp cao bao nhiêu mét (làm tròn đến hàng đơn vị)?", "51",
    r"Gọi $D$ là đỉnh tháp: $\widehat{ADB}=50^\circ-35^\circ=15^\circ$. $BD=\dfrac{30\sin35^\circ}{\sin15^\circ}\approx66{,}48$ (m)." "\n\n" r"$h=BD\sin50^\circ\approx51$ (m).", lambda: rnd(30*sin(35*pi/180)/sin(15*pi/180)*sin(50*pi/180)))

# ---------- Vectơ ----------
tn(T4, 1, r"Cho ba điểm $A$, $B$, $C$ bất kì. Khẳng định nào đúng?", r"$\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}$", [r"$\overrightarrow{AB}+\overrightarrow{AC}=\overrightarrow{BC}$", r"$\overrightarrow{AB}-\overrightarrow{AC}=\overrightarrow{BC}$", r"$\overrightarrow{AB}+\overrightarrow{CA}=\overrightarrow{BC}$"],
   r"Quy tắc ba điểm: $\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}$. (Với phép trừ: $\overrightarrow{AB}-\overrightarrow{AC}=\overrightarrow{CB}$.)", True)
tn(T4, 1, r"Trong mặt phẳng $Oxy$, cho $A(1;\,-2)$, $B(4;\,2)$. Độ dài vectơ $\overrightarrow{AB}$ là", r"$5$", [r"$7$", r"$25$", r"$\sqrt7$"], r"$\overrightarrow{AB}=(3;4)$, $|\overrightarrow{AB}|=\sqrt{9+16}=5$.", lambda: (V(4, 2)-V(1, -2)).norm() == 5)
tn(T4, 1, r"Cho $\vec a=(2;\,-3)$, $\vec b=(4;\,1)$. Tích vô hướng $\vec a\cdot\vec b$ bằng", r"$5$", [r"$11$", r"$-5$", r"$8$"], r"$2\cdot4+(-3)\cdot1=5$.", lambda: V(2, -3).dot(V(4, 1)) == 5)
tn(T4, 2, r"Cho hình vuông $ABCD$ cạnh $a$. Giá trị của $\left|\overrightarrow{AB}+\overrightarrow{AD}\right|$ là", r"$a\sqrt2$", [r"$2a$", r"$a$", r"$0$"], r"Quy tắc hình bình hành: $\overrightarrow{AB}+\overrightarrow{AD}=\overrightarrow{AC}$, $AC=a\sqrt2$.", lambda: V(1, 1).norm() == sqrt(2))
tn(T4, 2, r"Cho tam giác $ABC$ có trọng tâm $G$, $M$ là trung điểm $BC$. Khẳng định nào **sai**?", r"$\overrightarrow{GA}=2\overrightarrow{GM}$", [r"$\overrightarrow{GA}+\overrightarrow{GB}+\overrightarrow{GC}=\vec0$", r"$\overrightarrow{AB}+\overrightarrow{AC}=2\overrightarrow{AM}$", r"$\overrightarrow{AG}=\dfrac23\overrightarrow{AM}$"],
   r"$\overrightarrow{GA}$ và $\overrightarrow{GM}$ ngược hướng nên $\overrightarrow{GA}=-2\overrightarrow{GM}$.",
   lambda: (lambda A, B, C: (lambda G, M: A-G == -2*(M-G) and A-G+B-G+C-G == zeros(2, 1))((A+B+C)/3, (B+C)/2))(V(0, 7), V(-2, 1), V(5, 1)))
ds(T4, 2, r"Trong mặt phẳng $Oxy$, cho ba điểm $A(1;\,3)$, $B(-1;\,-1)$, $C(5;\,1)$.",
   [(r"$\overrightarrow{AB}=(-2;\,-4)$.", True), (r"Tam giác $ABC$ vuông tại $A$.", True), (r"Trọng tâm tam giác $ABC$ là $G\left(\dfrac53;\,1\right)$.", True), (r"Tứ giác $ABDC$ là hình bình hành khi $D(7;\,5)$.", False)],
   r"a) $(-1-1;\,-1-3)=(-2;-4)$: **đúng**." "\n\n" r"b) $\overrightarrow{AC}=(4;-2)$, $\overrightarrow{AB}\cdot\overrightarrow{AC}=-8+8=0$: **đúng**." "\n\n" r"c) $\left(\dfrac{1-1+5}3;\dfrac{3-1+1}3\right)$: **đúng**." "\n\n" r"d) $ABDC$ là hình bình hành khi $\overrightarrow{AB}=\overrightarrow{CD}$, suy ra $D(3;\,-3)$: **sai**.",
   lambda: (lambda A, B, C: [B-A == V(-2, -4), (B-A).dot(C-A) == 0, (A+B+C)/3 == V(R_(5, 3), 1), C+B-A == V(7, 5)])(V(1, 3), V(-1, -1), V(5, 1)))
tln(T4, 2, r"Tìm $m$ để hai vectơ $\vec a=(m;\,4)$ và $\vec b=(2;\,-3)$ vuông góc với nhau.", "6", r"$\vec a\cdot\vec b=2m-12=0\Leftrightarrow m=6$.", lambda: solve(2*x-12)[0])
tln(T4, 2, r"Hai lực $\overrightarrow{F_1}$, $\overrightarrow{F_2}$ cùng tác dụng vào một vật, có độ lớn lần lượt là 6 N và 10 N, góc giữa hai lực bằng $60^\circ$. Tính độ lớn của hợp lực (đơn vị N).", "14",
    r"$|\overrightarrow{F_1}+\overrightarrow{F_2}|^2=6^2+10^2+2\cdot6\cdot10\cos60^\circ=196\Rightarrow$ hợp lực có độ lớn 14 N.", lambda: sqrt(36+100+120*cos(pi/3)))
tln(T4, 2, r"Một lực có độ lớn 50 N kéo một vật đi được 8 m trên mặt sàn nằm ngang, phương của lực hợp với phương chuyển động góc $60^\circ$. Công sinh bởi lực đó là bao nhiêu jun?", "200",
    r"$A=\vec F\cdot\vec s=50\cdot8\cdot\cos60^\circ=200$ (J).", lambda: 400*cos(pi/3))

# ---------- Số đặc trưng (không ghép nhóm) ----------
def med(a):
    a = sorted(a); k = len(a); return Integer(a[k//2]) if k % 2 else R_(a[k//2-1]+a[k//2], 2)
def quart(a):
    a = sorted(a); k = len(a); return med(a[:k//2]), med(a), med(a[(k+1)//2:])
def var(a): m = R_(sum(a), len(a)); return sum((v-m)**2 for v in a)/len(a)
tn(T5, 2, r"Viết số quy tròn của $a=2\,841\,275$ với độ chính xác $d=300$.", r"$2\,841\,000$", [r"$2\,841\,300$", r"$2\,840\,000$", r"$2\,842\,000$"], r"Độ chính xác $d=300$ đến hàng trăm nên quy tròn đến hàng nghìn: $2\,841\,000$.", lambda: round(2841275, -3) == 2841000)
tn(T5, 1, r"Mẫu số liệu 3; 5; 6; 7; 9; 10; 12 có trung vị bằng", r"$7$", [r"$6$", r"$8$", r"$7{,}4$"], r"Mẫu có 7 số liệu đã sắp xếp, trung vị là số ở vị trí thứ 4: $M_e=7$.", lambda: med([3, 5, 6, 7, 9, 10, 12]) == 7)
tn(T5, 2, r"Mẫu số liệu 2; 4; 5; 7; 8; 9; 11; 14 có khoảng tứ phân vị bằng", r"$5{,}5$", [r"$12$", r"$7{,}5$", r"$4{,}5$"], r"$Q_1=\dfrac{4+5}2=4{,}5$; $Q_3=\dfrac{9+11}2=10$. $\Delta_Q=10-4{,}5=5{,}5$.", lambda: (lambda q: q[2]-q[0] == R_(11, 2))(quart([2, 4, 5, 7, 8, 9, 11, 14])))
tn(T5, 2, r"Phương sai của mẫu số liệu 4; 6; 8; 10; 12 là", r"$8$", [r"$2\sqrt2$", r"$10$", r"$40$"], r"$\overline x=8$; $s^2=\dfrac{16+4+0+4+16}5=8$.", lambda: var([4, 6, 8, 10, 12]) == 8)
ds(T5, 2, r"Điểm kiểm tra của 10 học sinh: 5; 6; 6; 7; 7; 7; 8; 8; 9; 10.",
   [(r"Điểm trung bình là $7{,}3$.", True), (r"Mốt của mẫu số liệu là $7$.", True), (r"Khoảng biến thiên bằng $4$.", False), (r"Khoảng tứ phân vị bằng $2$.", True)],
   r"a) Tổng bằng 73, trung bình $7{,}3$: **đúng**." "\n\n" r"b) Số 7 xuất hiện nhiều nhất (3 lần): **đúng**." "\n\n" r"c) $R=10-5=5$: **sai**." "\n\n" r"d) $Q_1=6$, $Q_3=8$, $\Delta_Q=2$: **đúng**.",
   lambda: (lambda a: [R_(sum(a), 10) == R_(73, 10), max(set(a), key=a.count) == 7, max(a)-min(a) == 4, quart(a)[2]-quart(a)[0] == 2])([5, 6, 6, 7, 7, 7, 8, 8, 9, 10]))
tln(T5, 2, r"Mẫu số liệu 10; 12; $x$; 15; 18 (đã sắp xếp không giảm) có số trung bình bằng 13,8. Tìm $x$.", "14", r"$10+12+x+15+18=5\cdot13{,}8=69\Rightarrow x=14$ (thỏa mãn $12\le x\le15$).", lambda: 5*R_(138, 10)-55)
tln(T5, 2, r"Mẫu số liệu 1; 12; 13; 14; 14; 15; 16; 17; 30 có bao nhiêu giá trị ngoại lệ (nhỏ hơn $Q_1-1{,}5\Delta_Q$ hoặc lớn hơn $Q_3+1{,}5\Delta_Q$)?", "2",
    r"$Q_2=14$; $Q_1=\dfrac{12+13}2=12{,}5$; $Q_3=\dfrac{16+17}2=16{,}5$; $\Delta_Q=4$." "\n\n" r"$Q_1-1{,}5\Delta_Q=6{,}5$; $Q_3+1{,}5\Delta_Q=22{,}5$. Các giá trị ngoại lệ: 1 và 30.",
    lambda: (lambda a: (lambda q: Integer(sum(1 for v in a if v < q[0]-R_(3, 2)*(q[2]-q[0]) or v > q[2]+R_(3, 2)*(q[2]-q[0]))))(quart(a)))([1, 12, 13, 14, 14, 15, 16, 17, 30]))
