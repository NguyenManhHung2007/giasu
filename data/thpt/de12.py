# Đề luyện thi tốt nghiệp THPT môn Toán, cấu trúc từ 2025: 12 câu trắc nghiệm, 4 câu đúng/sai, 6 câu trả lời ngắn (90 phút)
import lib
from lib import *
from fig import *
from sympy import *
from itertools import permutations, product, combinations
x, t, m = symbols("x t m", real=True)
R_ = Rational
def V(*a): return Matrix(a)
def bang(head, cats, vals, lab="Số lượng"):
    return f"\n\n| {head} | " + " | ".join(cats) + " |\n|" + "---|"*(len(cats)+1) + f"\n| {lab} | " + " | ".join(map(str, vals)) + " |\n"
def gmean(e, f): return sum(R_(e[i]+e[i+1], 2)*f[i] for i in range(len(f)))/sum(f)
def gvar(e, f): g = gmean(e, f); return sum((R_(e[i]+e[i+1], 2)-g)**2*f[i] for i in range(len(f)))/sum(f)
def gq(e, f, k):
    p, c = R_(k*sum(f), 4), 0
    for i, v in enumerate(f):
        if c+v >= p: return e[i]+(p-c)/v*(e[i+1]-e[i])
        c += v
I = lambda f, a, b: integrate(f, (x, a, b))
near = lambda a, b: abs(N(a-b, 30)) < 1e-12
E12 = []
def de(id, title):
    lib._ctx["grade"] = 12; lib._ctx["exam"] = L = []; E12.append({"id": id, "title": title, "qs": L})
KS = "Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số"; VT = "Vectơ và hệ trục tọa độ trong không gian"; TK = "Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm"
NH = "Nguyên hàm và tích phân"; OX = "Phương pháp tọa độ trong không gian"; XS = "Xác suất có điều kiện"
LG = "Hàm số lượng giác và phương trình lượng giác"; DSO = "Dãy số. Cấp số cộng và cấp số nhân"; ML = "Hàm số mũ và hàm số lôgarit"; VG = "Quan hệ vuông góc trong không gian"; TH = "Đại số tổ hợp"

# ================= ĐỀ 1 =================
de("thpt-luyen-01", "Đề luyện thi tốt nghiệp THPT số 1")
tn(NH, 1, r"Họ nguyên hàm của hàm số $f(x)=e^x-2x$ là", r"$e^x-x^2+C$", [r"$e^x-2+C$", r"$e^x-2x^2+C$", r"$xe^{x-1}-x^2+C$"], r"$\int(e^x-2x)\,dx=e^x-x^2+C$.", lambda: diff(exp(x)-x**2, x) == exp(x)-2*x)
tn(NH, 2, r"Cho hình phẳng giới hạn bởi đồ thị hàm số $y=\sqrt x$, trục $Ox$ và hai đường thẳng $x=1$, $x=4$ quay quanh trục $Ox$. Thể tích khối tròn xoay tạo thành là", r"$\dfrac{15\pi}2$", [r"$\dfrac{15}2$", r"$\dfrac{14\pi}3$", r"$15\pi$"],
   r"$V=\pi\int_1^4(\sqrt x)^2dx=\pi\int_1^4x\,dx=\pi\cdot\dfrac{16-1}2=\dfrac{15\pi}2$.", lambda: pi*I(x, 1, 4) == 15*pi/2)
tn(TK, 1, r"Thời gian đọc sách mỗi ngày (phút) của 40 học sinh được cho trong bảng." + bang("Thời gian", [r"$[0;\,20)$", r"$[20;\,40)$", r"$[40;\,60)$", r"$[60;\,80)$"], [6, 14, 12, 8], "Số học sinh") + r"Khoảng biến thiên của mẫu số liệu ghép nhóm là", r"$80$", [r"$60$", r"$20$", r"$8$"], r"$R=80-0=80$ (phút).", lambda: 80-0 == 80)
tn(OX, 1, r"Trong không gian $Oxyz$, đường thẳng đi qua $A(1;\,-2;\,3)$ và có vectơ chỉ phương $\vec u=(2;\,1;\,-1)$ có phương trình là", r"$\dfrac{x-1}2=\dfrac{y+2}1=\dfrac{z-3}{-1}$", [r"$\dfrac{x+1}2=\dfrac{y-2}1=\dfrac{z+3}{-1}$", r"$\dfrac{x-2}1=\dfrac{y-1}{-2}=\dfrac{z+1}3$", r"$\dfrac{x-1}2=\dfrac{y-2}1=\dfrac{z-3}{-1}$"],
   r"Phương trình chính tắc: $\dfrac{x-x_0}a=\dfrac{y-y_0}b=\dfrac{z-z_0}c$ với $(x_0;y_0;z_0)=(1;-2;3)$, $(a;b;c)=(2;1;-1)$.", True)
tn(KS, 1, r"Cho hàm số $y=f(x)$ có bảng biến thiên như hình vẽ. Hàm số nghịch biến trên khoảng nào?", r"$(0;\,2)$", [r"$(-\infty;\,0)$", r"$(2;\,+\infty)$", r"$(-1;\,3)$"], r"$y'<0$ trên khoảng $(0;2)$ nên hàm số nghịch biến trên $(0;2)$. Chú ý $-1$ và $3$ là giá trị của $y$.", True,
   fig=bbt(["-∞", "0", "2", "+∞"], ["+", "0", "-", "0", "+"], ["-∞", "3", "-1", "+∞"]), note="Bảng biến thiên: đồng biến trên (−∞; 0) và (2; +∞), nghịch biến trên (0; 2); y(0) = 3, y(2) = −1")
tn(ML, 2, r"Tập nghiệm của bất phương trình $\log_2(x+1)\le3$ là", r"$(-1;\,7]$", [r"$(-\infty;\,7]$", r"$[-1;\,7]$", r"$(-1;\,8]$"], r"Điều kiện $x>-1$. $x+1\le2^3=8\Leftrightarrow x\le7$. Vậy $S=(-1;7]$.", lambda: log(8, 2) == 3)
tn(OX, 1, r"Trong không gian $Oxyz$, mặt phẳng $(P)$: $2x-y+2z-5=0$ có một vectơ pháp tuyến là", r"$\vec n=(2;\,-1;\,2)$", [r"$\vec n=(2;\,1;\,2)$", r"$\vec n=(2;\,-1;\,-5)$", r"$\vec n=(-1;\,2;\,-5)$"], r"Hệ số của $x$, $y$, $z$ cho vectơ pháp tuyến $(2;-1;2)$.", True)
tn(VG, 2, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật và $SA\perp(ABCD)$. Mặt phẳng nào sau đây vuông góc với mặt phẳng $(SAB)$?", r"$(SBC)$", [r"$(SBD)$", r"$(SCD)$", r"$(SAC)$"],
   r"$BC\perp AB$ và $BC\perp SA$ nên $BC\perp(SAB)$, mà $BC\subset(SBC)$, do đó $(SBC)\perp(SAB)$.",
   lambda: (lambda S, A, B, C, D: (lambda n, k: [n(S, A, B).dot(n(*p)) == 0 for p in ((S, B, C), (S, B, D), (S, C, D), (S, A, C))] == [True, False, False, False])(lambda a, b, c: (b-a).cross(c-a), 0))(V(0, 0, 3), V(0, 0, 0), V(2, 0, 0), V(2, 5, 0), V(0, 5, 0)))
tn(ML, 1, r"Nghiệm của phương trình $5^{2x-1}=125$ là", r"$x=2$", [r"$x=3$", r"$x=1$", r"$x=13$"], r"$5^{2x-1}=5^3\Leftrightarrow2x-1=3\Leftrightarrow x=2$.", lambda: 5**(2*2-1) == 125)
tn(DSO, 1, r"Cấp số cộng $(u_n)$ có $u_1=2$ và $u_5=14$. Công sai của cấp số cộng là", r"$3$", [r"$4$", r"$12$", r"$\dfrac{12}5$"], r"$u_5=u_1+4d\Rightarrow4d=12\Rightarrow d=3$.", lambda: R_(14-2, 4) == 3)
tn(VT, 2, r"Cho hình hộp $ABCD.A'B'C'D'$. Vectơ $\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}$ bằng", r"$\overrightarrow{AC'}$", [r"$\overrightarrow{AC}$", r"$\overrightarrow{BD'}$", r"$\overrightarrow{A'C}$"], r"Quy tắc hình hộp: $\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}=\overrightarrow{AC'}$.", True)
tn(KS, 2, r"Đường cong trong hình là đồ thị của hàm số nào?", r"$y=\dfrac{x+1}{x-1}$", [r"$y=\dfrac{x-1}{x+1}$", r"$y=\dfrac{2x+1}{x-1}$", r"$y=\dfrac{x+2}{x-1}$"],
   r"Tiệm cận đứng $x=1$, tiệm cận ngang $y=1$, đồ thị cắt $Oy$ tại $(0;-1)$. Trong bốn hàm số chỉ có $y=\dfrac{x+1}{x-1}$ thỏa mãn cả ba điều kiện.", lambda: (lambda f: limit(f, x, oo) == 1 and f.subs(x, 0) == -1)((x+1)/(x-1)),
   fig=graph([(lambda v: (v+1)/(v-1), -4, 0.99), (lambda v: (v+1)/(v-1), 1.01, 5)], x=(-4, 5), y=(-4, 5), u=30, asym=[("x", 1), ("y", 1)], ticks=[(1, "1"), (-1, "−1")], yticks=[-1], pts=[(0, -1), (-1, 0)]), note="Đồ thị có tiệm cận x = 1, y = 1, cắt Oy tại −1, cắt Ox tại −1")
ds(KS, 2, r"Cho hàm số $f(x)=2\sin x-x$ trên đoạn $\left[0;\,\dfrac\pi2\right]$.",
   [(r"$f(0)=0$ và $f\left(\dfrac\pi2\right)=2-\dfrac\pi2$.", True), (r"$f'(x)=2\cos x-1$.", True), (r"Nghiệm của phương trình $f'(x)=0$ trên đoạn $\left[0;\,\dfrac\pi2\right]$ là $\dfrac\pi6$.", False), (r"Giá trị lớn nhất của $f(x)$ trên đoạn $\left[0;\,\dfrac\pi2\right]$ là $\sqrt3-\dfrac\pi3$.", True)],
   r"a) $f(0)=0$, $f\left(\dfrac\pi2\right)=2-\dfrac\pi2$: **đúng**." "\n\n" r"b) **Đúng**." "\n\n" r"c) $2\cos x=1\Leftrightarrow\cos x=\dfrac12\Leftrightarrow x=\dfrac\pi3$: **sai**." "\n\n" r"d) $f(0)=0$; $f\left(\dfrac\pi3\right)=\sqrt3-\dfrac\pi3\approx0{,}685$; $f\left(\dfrac\pi2\right)=2-\dfrac\pi2\approx0{,}429$: **đúng**.",
   lambda: (lambda f: [f.subs(x, 0) == 0 and f.subs(x, pi/2) == 2-pi/2, diff(f, x) == 2*cos(x)-1, diff(f, x).subs(x, pi/6) == 0, maximum(f, x, Interval(0, pi/2)) == sqrt(3)-pi/3])(2*sin(x)-x))
ds(NH, 3, r"Một ô tô đang chạy với tốc độ 72 km/h thì người lái đạp phanh. Từ lúc đó ô tô chuyển động chậm dần đều với tốc độ $v(t)=20-5t$ (m/s), $t$ là số giây kể từ lúc đạp phanh.",
   [(r"Tốc độ của ô tô lúc bắt đầu đạp phanh là 20 m/s.", True), (r"Ô tô dừng hẳn sau 5 giây kể từ lúc đạp phanh.", False), (r"Quãng đường ô tô đi được sau $t$ giây ($t\le4$) là $s(t)=20t-\dfrac52t^2$ (m).", True), (r"Nếu phía trước cách ô tô 45 m có chướng ngại vật nằm yên thì ô tô dừng lại trước khi va chạm.", True)],
   r"a) $72\text{ km/h}=20\text{ m/s}=v(0)$: **đúng**." "\n\n" r"b) $20-5t=0\Leftrightarrow t=4$: **sai**." "\n\n" r"c) $s(t)=\int_0^t(20-5u)\,du=20t-\dfrac52t^2$: **đúng**." "\n\n" r"d) $s(4)=80-40=40<45$: **đúng**.",
   lambda: [R_(72000, 3600) == 20, 20-25 == 0, expand(integrate(20-5*x, (x, 0, t))-(20*t-R_(5, 2)*t**2)) == 0, I(20-5*x, 0, 4) < 45])
ds(XS, 3, r"Một nhà máy có hai dây chuyền. Dây chuyền I làm ra 60% số sản phẩm, dây chuyền II làm ra 40%. Tỉ lệ sản phẩm lỗi của dây chuyền I là 2%, của dây chuyền II là 3%. Lấy ngẫu nhiên một sản phẩm của nhà máy.",
   [(r"Xác suất để sản phẩm do dây chuyền I làm ra là $0{,}6$.", True), (r"Biết sản phẩm do dây chuyền II làm ra, xác suất để nó không bị lỗi là $0{,}97$.", True), (r"Xác suất để sản phẩm bị lỗi là $0{,}05$.", False), (r"Biết sản phẩm bị lỗi, xác suất nó do dây chuyền I làm ra bằng xác suất nó do dây chuyền II làm ra.", True)],
   r"a) **Đúng**." "\n\n" r"b) $1-0{,}03=0{,}97$: **đúng**." "\n\n" r"c) $0{,}6\cdot0{,}02+0{,}4\cdot0{,}03=0{,}024$: **sai**." "\n\n" r"d) $0{,}6\cdot0{,}02=0{,}4\cdot0{,}03=0{,}012$ nên cả hai xác suất đều bằng $\dfrac{0{,}012}{0{,}024}=0{,}5$: **đúng**.",
   lambda: [True, True, R_(60*2+40*3, 10000) == R_(5, 100), 60*2 == 40*3])
ds(OX, 3, r"Trong không gian $Oxyz$ (đơn vị trên trục là kilômét), một trạm ra đa đặt tại gốc tọa độ $O$ có thể phát hiện vật thể cách nó không quá 10 km. Một máy bay bay theo đường thẳng từ $A(12;\,0;\,5)$ với vectơ vận tốc $\vec v=(-4;\,3;\,0)$ (km/phút).",
   [(r"Vị trí của máy bay sau $t$ phút là $M(12-4t;\,3t;\,5)$.", True), (r"Tốc độ của máy bay là 5 km/phút.", True), (r"Tại vị trí $A$ máy bay đã bị trạm ra đa phát hiện.", False), (r"Khoảng cách nhỏ nhất từ máy bay đến trạm ra đa nhỏ hơn 9 km.", True)],
   r"a) $\overrightarrow{OM}=\overrightarrow{OA}+t\vec v$: **đúng**." "\n\n" r"b) $|\vec v|=\sqrt{16+9}=5$: **đúng**." "\n\n" r"c) $OA=\sqrt{144+25}=13>10$: **sai**." "\n\n" r"d) $OM^2=(12-4t)^2+9t^2+25=25t^2-96t+169$, nhỏ nhất khi $t=1{,}92$: $OM^2=76{,}84$, $OM\approx8{,}77<9$: **đúng**.",
   lambda: (lambda d: [True, V(-4, 3, 0).norm() == 5, d.subs(t, 0) <= 100, d.subs(t, solve(diff(d, t))[0]) < 81])(expand((12-4*t)**2+9*t**2+25)))
tln(VG, 3, r"Cho hình chóp $S.ABCD$ có đáy là hình vuông cạnh $4$, $SA\perp(ABCD)$ và $SA=3$. Tính khoảng cách giữa hai đường thẳng $AD$ và $SB$.", "2,4",
    r"Kẻ $AH\perp SB$. $AD\perp(SAB)$ nên $AD\perp AH$, do đó $AH$ là đoạn vuông góc chung của $AD$ và $SB$." "\n\n" r"$AH=\dfrac{SA\cdot AB}{SB}=\dfrac{3\cdot4}5=2{,}4$.",
    lambda: (lambda S, A, B, D: abs((S-A).dot((D-A).cross(B-S)))/((D-A).cross(B-S)).norm())(V(0, 0, 3), V(0, 0, 0), V(4, 0, 0), V(0, 4, 0)))
_w = {frozenset(k): v for k, v in {("A", "B"): 7, ("A", "C"): 9, ("A", "D"): 6, ("B", "C"): 5, ("B", "D"): 8, ("C", "D"): 4}.items()}
def _tour():
    return Integer(min(sum(_w[frozenset(p)] for p in zip(("A",)+q, q+("A",))) for q in permutations("BCD")))
tln(TH, 3, r"Một nhân viên giao hàng xuất phát từ kho $A$, phải đến mỗi địa điểm $B$, $C$, $D$ đúng một lần rồi trở về $A$. Độ dài các con đường (km): $AB=7$, $AC=9$, $AD=6$, $BC=5$, $BD=8$, $CD=4$. Quãng đường ngắn nhất người đó phải đi là bao nhiêu km?", "22",
    r"Có $3!=6$ thứ tự đi, mỗi thứ tự và thứ tự ngược lại có cùng độ dài nên chỉ cần xét 3 lộ trình:" "\n\n" r"$A\to B\to C\to D\to A$: $7+5+4+6=22$." "\n\n" r"$A\to B\to D\to C\to A$: $7+8+4+9=28$." "\n\n" r"$A\to C\to B\to D\to A$: $9+5+8+6=28$." "\n\n" r"Ngắn nhất là 22 km.", _tour,
    fig=poly3d({"A": (40, 40), "B": (260, 40), "C": (230, 200), "D": (70, 200)}, solid=["AB", "AC", "AD", "BC", "BD", "CD"], extra=text(150, 32, "7")+text(118, 92, "9")+text(44, 125, "6")+text(258, 125, "5")+text(182, 92, "8")+text(150, 218, "4")), note="Bốn địa điểm A, B, C, D và độ dài các con đường nối chúng")
tln(OX, 3, r"Trong không gian $Oxyz$ (đơn vị mét), một mái nhà phẳng đi qua ba điểm $A(0;\,0;\,4)$, $B(6;\,0;\,4)$, $C(0;\,4;\,7)$. Người ta muốn dựng một cột ăng-ten vuông góc với mái. Góc giữa cột ăng-ten và phương thẳng đứng bằng bao nhiêu độ (làm tròn đến hàng đơn vị)?", "37",
    r"$\overrightarrow{AB}=(6;0;0)$, $\overrightarrow{AC}=(0;4;3)$. $\left[\overrightarrow{AB},\overrightarrow{AC}\right]=(0;-18;24)$, chọn $\vec n=(0;-3;4)$." "\n\n" r"$\cos\varphi=\dfrac{|4|}{5\cdot1}=0{,}8\Rightarrow\varphi\approx37^\circ$.",
    lambda: rnd((lambda n: acos(abs(n[2])/n.norm())*180/pi)(V(6, 0, 0).cross(V(0, 4, 3)))))
tln(NH, 3, r"Một chiếc cổng hình parabol cao 9 m, chân cổng rộng 6 m. Người ta trang trí kín phần bên trong cổng bằng bạt, giá 120 nghìn đồng mỗi mét vuông. Chi phí tiền bạt là bao nhiêu triệu đồng (làm tròn đến hàng phần trăm)?", "4,32",
    r"Chọn trục: $y=9-x^2$, $-3\le x\le3$. $S=\int_{-3}^3(9-x^2)\,dx=54-18=36\ (\text{m}^2)$. Chi phí: $36\cdot120=4320$ nghìn đồng $=4{,}32$ triệu đồng.", lambda: I(9-x**2, -3, 3)*120/1000)
tln(KS, 3, r"Một công ty du lịch tổ chức tham quan. Nếu đoàn có 30 người thì giá mỗi người là 2 triệu đồng. Cứ thêm một người thì giá mỗi người (tính cho cả đoàn) giảm 20 nghìn đồng. Đoàn có bao nhiêu người thì doanh thu của công ty lớn nhất?", "65",
    r"Gọi $x$ là số người tăng thêm. Doanh thu (nghìn đồng): $T(x)=(30+x)(2000-20x)=-20x^2+1400x+60000$." "\n\n" r"$T'(x)=-40x+1400=0\Leftrightarrow x=35$. Khi đó đoàn có $30+35=65$ người.", lambda: 30+solve(diff((30+x)*(2000-20*x), x))[0])
tln(XS, 3, r"Hộp thứ nhất có 4 bi xanh và 3 bi đỏ, hộp thứ hai có 2 bi xanh và 4 bi đỏ. Lấy ngẫu nhiên một bi từ hộp thứ nhất bỏ sang hộp thứ hai, rồi lấy ngẫu nhiên một bi từ hộp thứ hai. Biết bi lấy ra từ hộp thứ hai là bi xanh, xác suất để bi chuyển từ hộp thứ nhất sang cũng là bi xanh bằng bao nhiêu (làm tròn đến hàng phần trăm)?", "0,67",
    r"Gọi $A$: “bi chuyển sang là xanh”, $B$: “bi lấy từ hộp hai là xanh”. $P(A)=\dfrac47$, $P(B\mid A)=\dfrac37$, $P(B\mid\overline A)=\dfrac27$." "\n\n" r"$P(B)=\dfrac47\cdot\dfrac37+\dfrac37\cdot\dfrac27=\dfrac{18}{49}$. $P(A\mid B)=\dfrac{12/49}{18/49}=\dfrac23\approx0{,}67$.", lambda: rnd(R_(12, 18), 2))

# ================= ĐỀ 2 =================
de("thpt-luyen-02", "Đề luyện thi tốt nghiệp THPT số 2")
tn(NH, 1, r"Họ nguyên hàm của hàm số $f(x)=\dfrac1x+\sin x$ trên khoảng $(0;\,+\infty)$ là", r"$\ln x-\cos x+C$", [r"$\ln x+\cos x+C$", r"$-\dfrac1{x^2}+\cos x+C$", r"$-\dfrac1{x^2}-\cos x+C$"], r"$\int\dfrac1xdx=\ln x$ (với $x>0$), $\int\sin x\,dx=-\cos x$.", lambda: simplify(diff(log(x)-cos(x), x)-(1/x+sin(x))) == 0)
tn(KS, 1, r"Tiệm cận xiên của đồ thị hàm số $y=x+2+\dfrac3{x-1}$ là đường thẳng", r"$y=x+2$", [r"$x=1$", r"$y=x-1$", r"$y=x+3$"], r"$\lim\limits_{x\to\pm\infty}\left[y-(x+2)\right]=\lim\limits_{x\to\pm\infty}\dfrac3{x-1}=0$.", lambda: limit(3/(x-1), x, oo) == 0)
tn(OX, 1, r"Trong không gian $Oxyz$, mặt cầu $(S)$: $(x-2)^2+(y+1)^2+z^2=16$ có tâm và bán kính là", r"$I(2;\,-1;\,0)$, $R=4$", [r"$I(-2;\,1;\,0)$, $R=4$", r"$I(2;\,-1;\,0)$, $R=16$", r"$I(-2;\,1;\,0)$, $R=16$"], r"Dạng $(x-a)^2+(y-b)^2+(z-c)^2=R^2$: $a=2$, $b=-1$, $c=0$, $R=4$.", True)
tn(ML, 1, r"Với $a$ là số thực dương, $\log_3(9a)$ bằng", r"$2+\log_3a$", [r"$9\log_3a$", r"$2\log_3a$", r"$9+\log_3a$"], r"$\log_3(9a)=\log_39+\log_3a=2+\log_3a$.", lambda: log(9, 3) == 2)
tn(LG, 1, r"Tập nghiệm của phương trình $\sin x=1$ là", r"$\left\{\dfrac\pi2+k2\pi\mid k\in\mathbb{Z}\right\}$", [r"$\left\{\dfrac\pi2+k\pi\mid k\in\mathbb{Z}\right\}$", r"$\{k2\pi\mid k\in\mathbb{Z}\}$", r"$\{k\pi\mid k\in\mathbb{Z}\}$"], r"$\sin x=1\Leftrightarrow x=\dfrac\pi2+k2\pi$, $k\in\mathbb{Z}$.", lambda: sin(pi/2) == 1 and sin(3*pi/2) == -1)
tn(TK, 2, r"Điểm kiểm tra của 40 học sinh được cho trong bảng." + bang("Điểm", [r"$[4;\,6)$", r"$[6;\,8)$", r"$[8;\,10)$"], [10, 20, 10], "Số học sinh") + r"Phương sai của mẫu số liệu ghép nhóm là", r"$2$", [r"$\sqrt2$", r"$4$", r"$1$"], r"$\overline x=\dfrac{10\cdot5+20\cdot7+10\cdot9}{40}=7$; $s^2=\dfrac{10\cdot4+20\cdot0+10\cdot4}{40}=2$.", lambda: gvar([4, 6, 8, 10], [10, 20, 10]) == 2)
tn(VT, 1, r"Trong không gian $Oxyz$, cho $A(1;\,2;\,-1)$, $B(3;\,0;\,5)$. Trung điểm của đoạn thẳng $AB$ là", r"$I(2;\,1;\,2)$", [r"$I(4;\,2;\,4)$", r"$I(1;\,-1;\,3)$", r"$I(2;\,-2;\,6)$"], r"$I\left(\dfrac{1+3}2;\dfrac{2+0}2;\dfrac{-1+5}2\right)=(2;1;2)$.", lambda: (V(1, 2, -1)+V(3, 0, 5))/2 == V(2, 1, 2))
tn(OX, 2, r"Trong không gian $Oxyz$, mặt phẳng đi qua $M(1;\,0;\,-2)$ và vuông góc với đường thẳng $\dfrac{x-1}{2}=\dfrac{y}{-1}=\dfrac{z+3}{3}$ có phương trình là", r"$2x-y+3z+4=0$", [r"$2x-y+3z-4=0$", r"$x-2z-5=0$", r"$2x+y+3z+4=0$"], r"Mặt phẳng nhận $\vec u=(2;-1;3)$ làm vectơ pháp tuyến: $2(x-1)-(y-0)+3(z+2)=0\Leftrightarrow2x-y+3z+4=0$.", lambda: 2*1-0+3*(-2)+4 == 0)
tn(DSO, 1, r"Cấp số nhân $(u_n)$ có $u_1=5$ và công bội $q=2$. Số hạng $u_4$ bằng", r"$40$", [r"$80$", r"$11$", r"$20$"], r"$u_4=u_1q^3=5\cdot8=40$.", lambda: 5*2**3 == 40)
tn(KS, 2, r"Giá trị lớn nhất của hàm số $f(x)=x^3-3x+2$ trên đoạn $[0;\,2]$ là", r"$4$", [r"$0$", r"$2$", r"$6$"], r"$f'(x)=3x^2-3=0\Leftrightarrow x=1$ (trong đoạn). $f(0)=2$; $f(1)=0$; $f(2)=4$. Giá trị lớn nhất là 4.", lambda: maximum(x**3-3*x+2, x, Interval(0, 2)) == 4)
tn(NH, 1, r"Cho $\displaystyle\int_0^3f(x)\,dx=6$. Giá trị của $\displaystyle\int_0^3\left[f(x)+2x\right]dx$ là", r"$15$", [r"$12$", r"$24$", r"$9$"], r"$6+\int_0^32x\,dx=6+9=15$.", lambda: 6+I(2*x, 0, 3) == 15)
tn(VG, 2, r"Cho hình lập phương $ABCD.A'B'C'D'$ cạnh bằng 2. Khoảng cách từ $A$ đến mặt phẳng $(BDD'B')$ bằng", r"$\sqrt2$", [r"$2$", r"$2\sqrt2$", r"$1$"], r"Gọi $O=AC\cap BD$. $AO\perp BD$, $AO\perp BB'$ nên $AO\perp(BDD'B')$. $AO=\dfrac{2\sqrt2}2=\sqrt2$.", lambda: (lambda n: abs(V(2, 0, 0).dot(n))/n.norm() == sqrt(2))(V(1, 1, 0)))
ds(KS, 3, r"Cho hàm số $y=\dfrac{x^2-x+4}{x-1}$ có đồ thị $(C)$.",
   [(r"Hàm số xác định với mọi $x\ne1$.", True), (r"$y'=\dfrac{x^2-2x-3}{(x-1)^2}$.", True), (r"Hàm số đạt cực đại tại $x=3$.", False), (r"Khoảng cách giữa hai điểm cực trị của $(C)$ bằng $4\sqrt5$.", True)],
   r"a) **Đúng**." "\n\n" r"b) $y'=\dfrac{(2x-1)(x-1)-(x^2-x+4)}{(x-1)^2}=\dfrac{x^2-2x-3}{(x-1)^2}$: **đúng**." "\n\n" r"c) $y'=0\Leftrightarrow x=-1$ hoặc $x=3$; $y'$ đổi dấu từ âm sang dương khi qua $x=3$ nên $x=3$ là điểm cực tiểu: **sai**." "\n\n" r"d) Hai điểm cực trị $(-1;\,-3)$ và $(3;\,5)$, khoảng cách $\sqrt{4^2+8^2}=4\sqrt5$: **đúng**.",
   lambda: (lambda f: (lambda d: [True, simplify(d-(x**2-2*x-3)/(x-1)**2) == 0, diff(f, x, 2).subs(x, 3) < 0, sqrt((3+1)**2+(f.subs(x, 3)-f.subs(x, -1))**2) == 4*sqrt(5)])(diff(f, x)))((x**2-x+4)/(x-1)))
ds(NH, 3, r"Nước chảy vào một bể rỗng với tốc độ $r(t)=0{,}3t^2+0{,}4t$ (m³/giờ), $t$ là số giờ kể từ lúc bắt đầu bơm. Bể có dung tích 20 m³.",
   [(r"Lượng nước trong bể sau $t$ giờ (khi bể chưa đầy) là $V(t)=0{,}1t^3+0{,}2t^2$ (m³).", True), (r"Sau 2 giờ trong bể có 1,6 m³ nước.", True), (r"Sau 5 giờ bể đã đầy nước.", False), (r"Lượng nước chảy vào bể trong giờ thứ ba nhiều hơn 2,8 m³.", True)],
   r"a) $V(t)=\int_0^t(0{,}3u^2+0{,}4u)\,du=0{,}1t^3+0{,}2t^2$: **đúng**." "\n\n" r"b) $V(2)=0{,}8+0{,}8=1{,}6$: **đúng**." "\n\n" r"c) $V(5)=12{,}5+5=17{,}5<20$: **sai**." "\n\n" r"d) $V(3)-V(2)=4{,}5-1{,}6=2{,}9>2{,}8$: **đúng**.",
   lambda: (lambda F: [expand(F(t)-(t**3/10+t**2/5)) == 0, F(2) == R_(16, 10), F(5) >= 20, F(3)-F(2) > R_(28, 10)])(lambda b: integrate(R_(3, 10)*x**2+R_(4, 10)*x, (x, 0, b))))
ds(XS, 3, r"Một bệnh có tỉ lệ người mắc trong dân số là 1%. Một loại xét nghiệm cho kết quả dương tính với 95% người mắc bệnh và 4% người không mắc bệnh. Chọn ngẫu nhiên một người đi xét nghiệm.",
   [(r"Xác suất người đó không mắc bệnh là $0{,}99$.", True), (r"Nếu người đó mắc bệnh thì xác suất xét nghiệm âm tính là $0{,}05$.", True), (r"Xác suất người đó có kết quả dương tính là $0{,}0491$.", True), (r"Nếu người đó có kết quả dương tính thì khả năng mắc bệnh trên 50%.", False)],
   r"a) **Đúng**." "\n\n" r"b) $1-0{,}95=0{,}05$: **đúng**." "\n\n" r"c) $0{,}01\cdot0{,}95+0{,}99\cdot0{,}04=0{,}0095+0{,}0396=0{,}0491$: **đúng**." "\n\n" r"d) $\dfrac{0{,}0095}{0{,}0491}\approx0{,}193$, tức khoảng 19%: **sai**.",
   lambda: [True, True, R_(95+99*4, 10000) == R_(491, 10000), R_(95, 95+396) > R_(1, 2)])
ds(OX, 3, r"Trong không gian $Oxyz$, cho mặt cầu $(S)$: $x^2+y^2+z^2-2x+4z-4=0$ và mặt phẳng $(P)$: $2x+2y-z+5=0$.",
   [(r"$(S)$ có tâm $I(1;\,0;\,-2)$.", True), (r"$(S)$ có bán kính $R=3$.", True), (r"$(P)$ tiếp xúc với $(S)$.", True), (r"Tiếp điểm của $(P)$ và $(S)$ có hoành độ bằng $1$.", False)],
   r"$(x-1)^2+y^2+(z+2)^2=9$." "\n\n" r"a), b) **Đúng**." "\n\n" r"c) $d(I,(P))=\dfrac{|2+0+2+5|}3=3=R$: **đúng**." "\n\n" r"d) Tiếp điểm $H=I-\dfrac{9}{9}(2;2;-1)=(-1;\,-2;\,-1)$, hoành độ bằng $-1$: **sai**.",
   lambda: (lambda c, n: (lambda k: [True, 1+4+4 == 9, abs(k)/n.norm() == 3, (c-n*k/n.dot(n))[0] == 1])(c.dot(n)+5))(V(1, 0, -2), V(2, 2, -1)))
tln(VG, 3, r"Cho hình chóp tứ giác đều $S.ABCD$ có cạnh đáy bằng 4 và chiều cao bằng $2\sqrt3$. Tính số đo (độ) của góc phẳng nhị diện $[S,CD,A]$.", "60",
    r"Gọi $O$ là tâm đáy, $M$ là trung điểm $CD$. $OM\perp CD$, $SM\perp CD$ nên góc cần tìm là $\widehat{SMO}$." "\n\n" r"$\tan\widehat{SMO}=\dfrac{SO}{OM}=\dfrac{2\sqrt3}2=\sqrt3\Rightarrow\widehat{SMO}=60^\circ$.", lambda: atan(2*sqrt(3)/2)*180/pi)
tln(KS, 3, r"Người ta muốn làm một thùng đựng nước hình hộp chữ nhật không nắp, đáy là hình vuông, thể tích 4 m³. Giá vật liệu làm đáy và thành thùng đều là 150 nghìn đồng/m². Chi phí vật liệu ít nhất là bao nhiêu triệu đồng?", "1,8",
    r"Gọi cạnh đáy là $x$ (m), chiều cao $h=\dfrac4{x^2}$. Diện tích vật liệu: $S(x)=x^2+4xh=x^2+\dfrac{16}x$." "\n\n" r"$S'(x)=2x-\dfrac{16}{x^2}=0\Leftrightarrow x=2$; $S(2)=4+8=12\ (\text{m}^2)$. Chi phí: $12\cdot150=1800$ nghìn đồng $=1{,}8$ triệu đồng.", lambda: (4+R_(16, 2))*150/1000 if solve(2*x**3-16) == [2] else 0)
tln(NH, 3, r"Một vật trang trí được tạo thành khi quay hình phẳng giới hạn bởi đồ thị hàm số $y=\sqrt{x}\,(4-x)$ với $0\le x\le4$ và trục $Ox$ quanh trục $Ox$ (đơn vị trên trục là cm). Tính thể tích của vật (đơn vị cm³, làm tròn đến hàng đơn vị).", "67",
    r"$V=\pi\int_0^4x(4-x)^2dx=\pi\int_0^4(16x-8x^2+x^3)\,dx=\pi\left(128-\dfrac{512}3+64\right)=\dfrac{64\pi}3\approx67\ (\text{cm}^3)$.", lambda: rnd(pi*I(x*(4-x)**2, 0, 4)))
tln(OX, 3, r"Trong không gian $Oxyz$ (đơn vị mét), một camera đặt tại $C(2;\,3;\,6)$. Sàn nhà là mặt phẳng $z=0$. Một điểm $M$ di động trên đường thẳng $d$ nằm trên sàn: $x=t$, $y=1$, $z=0$. Khoảng cách ngắn nhất từ camera đến $M$ là bao nhiêu mét (làm tròn đến hàng phần trăm)?", "6,32",
    r"$CM^2=(t-2)^2+(1-3)^2+(0-6)^2=(t-2)^2+40\ge40$. Khoảng cách ngắn nhất là $\sqrt{40}\approx6{,}32$ (m), khi $t=2$.", lambda: rnd(sqrt(40), 2))
tln(TH, 3, r"Một mã khóa gồm 4 chữ số (mỗi chữ số từ 0 đến 9). Xác suất để một mã được đặt ngẫu nhiên có bốn chữ số đôi một khác nhau là bao nhiêu (làm tròn đến hàng phần trăm)?", "0,5",
    r"$n(\Omega)=10^4$; số mã có bốn chữ số khác nhau: $A_{10}^4=5040$. $P=0{,}504\approx0{,}50$.", lambda: rnd(R_(sum(1 for v in range(10000) if len(set(f"{v:04d}")) == 4), 10000), 2))
tln(XS, 3, r"Trong một trò chơi, người chơi chọn một trong ba hộp giống nhau, chỉ một hộp có thưởng. Người dẫn chương trình biết hộp nào có thưởng và luôn mở một hộp không có thưởng trong hai hộp còn lại (nếu có hai lựa chọn thì chọn ngẫu nhiên một). Nếu người chơi đổi sang hộp chưa mở kia thì xác suất trúng thưởng là bao nhiêu (làm tròn đến hàng phần trăm)?", "0,67",
    r"Lúc đầu xác suất chọn đúng hộp có thưởng là $\dfrac13$. Nếu chọn sai (xác suất $\dfrac23$), người dẫn chương trình buộc phải mở hộp trống còn lại nên đổi hộp chắc chắn trúng; nếu chọn đúng thì đổi hộp sẽ trượt." "\n\n" r"Vậy xác suất trúng khi đổi là $\dfrac23\approx0{,}67$.",
    lambda: rnd(sum(R_(1, 9)*(1 if c != g else 0) for g in range(3) for c in range(3)), 2))
for d in E12: assert [q["type"] for q in d["qs"]] == ["trac_nghiem"]*12+["dung_sai"]*4+["tra_loi_ngan"]*6, d["id"]
lib._ctx["exam"] = None
