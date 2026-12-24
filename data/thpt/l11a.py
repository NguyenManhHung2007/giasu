# Toán 11 (tập một): lượng giác, dãy số, số đặc trưng xu thế trung tâm, quan hệ song song, giới hạn
from lib import *
from fig import *
from sympy import *
x, t = symbols("x t", real=True)
n = symbols("n", positive=True, integer=True)
R_ = Rational
grade(11)
T1 = "Hàm số lượng giác và phương trình lượng giác"
T2 = "Dãy số. Cấp số cộng và cấp số nhân"
T3 = "Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm"
T4 = "Quan hệ song song trong không gian"
T5 = "Giới hạn. Hàm số liên tục"
def nghiem(f, a, b):
    """Số nghiệm phân biệt của f(x)=0 trên [a; b] (đếm bằng cách quét đổi dấu và chạm 0)"""
    s = solveset(f, x, Interval(a, b)); return len(list(s))

# ---------- Lượng giác ----------
tn(T1, 1, r"Đổi số đo góc $150^\circ$ sang radian ta được", r"$\dfrac{5\pi}6$", [r"$\dfrac{2\pi}3$", r"$\dfrac{3\pi}4$", r"$\dfrac{5\pi}{12}$"],
   r"$150^\circ=150\cdot\dfrac{\pi}{180}=\dfrac{5\pi}6$ (rad).", lambda: 150*pi/180 == 5*pi/6)
tn(T1, 1, r"Cho $\sin\alpha=\dfrac35$ và $\dfrac\pi2<\alpha<\pi$. Giá trị của $\cos\alpha$ là", r"$-\dfrac45$", [r"$\dfrac45$", r"$-\dfrac34$", r"$\dfrac{16}{25}$"],
   r"$\cos^2\alpha=1-\dfrac9{25}=\dfrac{16}{25}$. Vì $\dfrac\pi2<\alpha<\pi$ nên $\cos\alpha<0$, do đó $\cos\alpha=-\dfrac45$.", lambda: cos(pi-asin(R_(3, 5))) == -R_(4, 5))
tn(T1, 1, r"Tập xác định của hàm số $y=\tan x$ là", r"$\mathbb{R}\setminus\left\{\dfrac\pi2+k\pi\mid k\in\mathbb{Z}\right\}$",
   [r"$\mathbb{R}\setminus\{k\pi\mid k\in\mathbb{Z}\}$", r"$\mathbb{R}\setminus\left\{\dfrac\pi2+k2\pi\mid k\in\mathbb{Z}\right\}$", r"$\mathbb{R}$"],
   r"$\tan x=\dfrac{\sin x}{\cos x}$ xác định khi $\cos x\ne0\Leftrightarrow x\ne\dfrac\pi2+k\pi$, $k\in\mathbb{Z}$.", True)
tn(T1, 1, r"Nghiệm của phương trình $\cos x=\dfrac12$ là", r"$x=\pm\dfrac\pi3+k2\pi$, $k\in\mathbb{Z}$",
   [r"$x=\pm\dfrac\pi6+k2\pi$, $k\in\mathbb{Z}$", r"$x=\dfrac\pi3+k2\pi$, $k\in\mathbb{Z}$", r"$x=\pm\dfrac\pi3+k\pi$, $k\in\mathbb{Z}$"],
   r"$\cos x=\cos\dfrac\pi3\Leftrightarrow x=\dfrac\pi3+k2\pi$ hoặc $x=-\dfrac\pi3+k2\pi$, $k\in\mathbb{Z}$.", lambda: cos(pi/3) == cos(-pi/3) == R_(1, 2))
tn(T1, 2, r"Giá trị lớn nhất của hàm số $y=3-2\cos2x$ là", r"$5$", [r"$1$", r"$3$", r"$7$"],
   r"$-1\le\cos2x\le1\Rightarrow1\le3-2\cos2x\le5$. Giá trị lớn nhất là 5 khi $\cos2x=-1$.", lambda: maximum(3-2*cos(2*x), x, Interval(0, pi)) == 5)
tn(T1, 2, r"Chu kì tuần hoàn của hàm số $y=\sin\left(2x-\dfrac\pi3\right)$ là", r"$\pi$", [r"$2\pi$", r"$\dfrac\pi2$", r"$4\pi$"],
   r"Hàm số $y=\sin(ax+b)$ có chu kì $T=\dfrac{2\pi}{|a|}=\dfrac{2\pi}2=\pi$.", lambda: periodicity(sin(2*x-pi/3), x) == pi)
tn(T1, 2, r"Rút gọn biểu thức $\cos^4x-\sin^4x$ ta được", r"$\cos2x$", [r"$1$", r"$\sin2x$", r"$-\cos2x$"],
   r"$\cos^4x-\sin^4x=(\cos^2x-\sin^2x)(\cos^2x+\sin^2x)=\cos2x$.", lambda: simplify(cos(x)**4-sin(x)**4-cos(2*x)) == 0)
ds(T1, 2, r"Cho phương trình $2\sin x-1=0$.",
   [(r"Phương trình tương đương với $\sin x=\sin\dfrac\pi6$.", True), (r"$x=\dfrac\pi6+k\pi$, $k\in\mathbb{Z}$ là tất cả các nghiệm của phương trình.", False), (r"Trên đoạn $[0;\,2\pi]$ phương trình có đúng hai nghiệm.", True), (r"Tổng các nghiệm của phương trình trên đoạn $[0;\,2\pi]$ bằng $\pi$.", True)],
   r"a) $\sin x=\dfrac12=\sin\dfrac\pi6$: **đúng**." "\n\n" r"b) Các nghiệm là $x=\dfrac\pi6+k2\pi$ và $x=\dfrac{5\pi}6+k2\pi$: **sai**, vd $x=\dfrac{7\pi}6$ không là nghiệm." "\n\n" r"c) Hai nghiệm $\dfrac\pi6$ và $\dfrac{5\pi}6$: **đúng**." "\n\n" r"d) $\dfrac\pi6+\dfrac{5\pi}6=\pi$: **đúng**.",
   lambda: (lambda s: [sin(pi/6) == R_(1, 2), sin(7*pi/6) == R_(1, 2), len(s) == 2, sum(s) == pi])(list(solveset(2*sin(x)-1, x, Interval(0, 2*pi)))))
ds(T1, 3, r"Mực nước ở một cảng biển thay đổi theo giờ trong ngày, được mô tả bởi $h(t)=8+3\cos\left(\dfrac{\pi t}6\right)$ (mét), với $t$ là số giờ tính từ 0 giờ, $0\le t\le24$.",
   [(r"Lúc 0 giờ mực nước cao 11 m.", True), (r"Mực nước thấp nhất trong ngày là 5 m.", True), (r"Trong một ngày có đúng một thời điểm mực nước thấp nhất.", False), (r"Lúc 4 giờ mực nước cao 6,5 m.", True)],
   r"a) $h(0)=8+3=11$: **đúng**." "\n\n" r"b) $\cos\ge-1$ nên $h\ge5$: **đúng**." "\n\n" r"c) $\cos\dfrac{\pi t}6=-1\Leftrightarrow t=6+12k$, trong ngày có $t=6$ và $t=18$: **sai**." "\n\n" r"d) $h(4)=8+3\cos\dfrac{2\pi}3=8-1{,}5=6{,}5$: **đúng**.",
   lambda: (lambda h: [h(0) == 11, h(6) == 5, sum(1 for k in range(0, 25) if h(k) == 5) == 1, h(4) == R_(13, 2)])(lambda k: 8+3*cos(pi*Integer(k)/6)))
tln(T1, 2, r"Phương trình $\sin2x=0$ có bao nhiêu nghiệm trên đoạn $[0;\,2\pi]$?", "5",
    r"$2x=k\pi\Leftrightarrow x=\dfrac{k\pi}2$. $0\le\dfrac{k\pi}2\le2\pi\Leftrightarrow0\le k\le4$: có 5 giá trị $k$, vậy có 5 nghiệm.", lambda: Integer(nghiem(sin(2*x), 0, 2*pi)))
tln(T1, 3, r"Một vòng quay có tâm cao 60 m, bán kính 50 m, quay một vòng hết 24 phút. Độ cao của cabin sau $t$ phút là $h(t)=60-50\cos\left(\dfrac{\pi t}{12}\right)$ (mét). Trong vòng quay đầu tiên, cabin ở độ cao trên 85 m trong bao nhiêu phút?", "8",
    r"$h(t)>85\Leftrightarrow\cos\dfrac{\pi t}{12}<-\dfrac12\Leftrightarrow\dfrac{2\pi}3<\dfrac{\pi t}{12}<\dfrac{4\pi}3\Leftrightarrow8<t<16$. Thời gian là $16-8=8$ phút.",
    lambda: 12/pi*(4*pi/3-2*pi/3) if cos(2*pi/3) == -R_(1, 2) else 0)
tln(T1, 2, r"Cho $\tan\alpha=2$. Tính giá trị của biểu thức $\dfrac{3\sin\alpha+\cos\alpha}{\sin\alpha-\cos\alpha}$.", "7",
    r"Chia cả tử và mẫu cho $\cos\alpha\ne0$: $\dfrac{3\tan\alpha+1}{\tan\alpha-1}=\dfrac{7}{1}=7$.", lambda: R_(3*2+1, 2-1))

# ---------- Dãy số ----------
tn(T2, 1, r"Cho cấp số cộng $(u_n)$ có $u_1=3$ và công sai $d=4$. Số hạng $u_{10}$ bằng", r"$39$", [r"$43$", r"$40$", r"$36$"],
   r"$u_{10}=u_1+9d=3+36=39$.", lambda: 3+9*4 == 39)
tn(T2, 1, r"Cho cấp số nhân $(u_n)$ có $u_1=2$ và $u_2=-6$. Công bội của cấp số nhân là", r"$q=-3$", [r"$q=-8$", r"$q=3$", r"$q=-\dfrac13$"],
   r"$q=\dfrac{u_2}{u_1}=\dfrac{-6}2=-3$. (Lấy hiệu $-8$ là cách tính công sai của cấp số cộng.)", lambda: -6/2 == -3)
tn(T2, 1, r"Dãy số nào sau đây là dãy số tăng?", r"$u_n=2n-5$", [r"$u_n=\dfrac1n$", r"$u_n=(-2)^n$", r"$u_n=3-n$"],
   r"$u_{n+1}-u_n=2(n+1)-5-(2n-5)=2>0$ với mọi $n$ nên $u_n=2n-5$ là dãy tăng. Dãy $(-2)^n$ đổi dấu liên tục, hai dãy còn lại là dãy giảm.", lambda: simplify((2*(n+1)-5)-(2*n-5)) == 2)
tn(T2, 2, r"Tổng 20 số hạng đầu của cấp số cộng có $u_1=5$, $d=3$ bằng", r"$670$", [r"$620$", r"$1340$", r"$700$"],
   r"$S_{20}=\dfrac{20\left(2u_1+19d\right)}2=10(10+57)=670$.", lambda: sum(5+3*k for k in range(20)) == 670)
tn(T2, 2, r"Ba số $x-1$, $x+1$, $x+5$ theo thứ tự lập thành một cấp số nhân. Giá trị của $x$ là", r"$x=3$", [r"$x=-3$", r"$x=2$", r"$x=5$"],
   r"$(x+1)^2=(x-1)(x+5)\Leftrightarrow x^2+2x+1=x^2+4x-5\Leftrightarrow x=3$. Khi đó ba số là 2; 4; 8.", lambda: solve((x+1)**2-(x-1)*(x+5)) == [3])
ds(T2, 2, r"Một rạp hát có 15 hàng ghế. Hàng đầu có 20 ghế, mỗi hàng sau nhiều hơn hàng liền trước 2 ghế.",
   [(r"Số ghế ở các hàng lập thành một cấp số cộng có công sai $d=2$.", True), (r"Hàng thứ 15 có 50 ghế.", False), (r"Rạp có tất cả 510 ghế.", True), (r"Nếu mỗi vé bán 100 nghìn đồng và bán hết vé thì rạp thu được 51 triệu đồng.", True)],
   r"a) **Đúng**." "\n\n" r"b) $u_{15}=20+14\cdot2=48$: **sai**." "\n\n" r"c) $S_{15}=\dfrac{15(20+48)}2=510$: **đúng**." "\n\n" r"d) $510\cdot100=51000$ nghìn đồng, tức 51 triệu đồng: **đúng**.",
   lambda: (lambda s: [True, s[-1] == 50, sum(s) == 510, sum(s)*100 == 51000])([20+2*k for k in range(15)]))
ds(T2, 3, r"Ông An gửi 200 triệu đồng vào ngân hàng theo thể thức lãi kép, kì hạn một năm, lãi suất 6% một năm, không đổi trong suốt thời gian gửi. Gọi $u_n$ (triệu đồng) là số tiền cả vốn lẫn lãi sau $n$ năm.",
   [(r"$u_1=212$.", True), (r"$(u_n)$ là một cấp số nhân có công bội $q=1{,}06$.", True), (r"Sau 5 năm số tiền nhận được nhiều hơn 270 triệu đồng.", False), (r"Cần ít nhất 12 năm để số tiền nhận được không ít hơn 400 triệu đồng.", True)],
   r"a) $200\cdot1{,}06=212$: **đúng**." "\n\n" r"b) $u_{n+1}=1{,}06u_n$: **đúng**." "\n\n" r"c) $200\cdot1{,}06^5\approx267{,}6$: **sai**." "\n\n" r"d) $1{,}06^{11}\approx1{,}898<2$, $1{,}06^{12}\approx2{,}012\ge2$: **đúng**.",
   lambda: (lambda q: [200*q == 212, True, 200*q**5 > 270, q**11 < 2 <= q**12])(R_(106, 100)))
tln(T2, 2, r"Cho cấp số cộng $(u_n)$ có $u_3=7$ và $u_8=22$. Tính công sai của cấp số cộng.", "3",
    r"$u_8-u_3=5d=15\Rightarrow d=3$.", lambda: R_(22-7, 5))
tln(T2, 3, r"Một quả bóng rơi từ độ cao 8 m. Mỗi lần chạm đất nó nảy lên độ cao bằng một nửa độ cao trước đó. Tổng quãng đường bóng đi được (cả lên và xuống) từ lúc rơi đến khi dừng hẳn là bao nhiêu mét?", "24",
    r"Quãng đường rơi xuống: $8+4+2+\cdots=\dfrac8{1-\frac12}=16$ (m). Quãng đường nảy lên: $4+2+1+\cdots=\dfrac4{1-\frac12}=8$ (m). Tổng là 24 m.",
    lambda: 8/(1-R_(1, 2))+4/(1-R_(1, 2)))
tln(T2, 2, r"Số hạng đầu của cấp số nhân $(u_n)$ là $u_1=3$, công bội $q=2$. Số 384 là số hạng thứ mấy?", "8",
    r"$3\cdot2^{n-1}=384\Leftrightarrow2^{n-1}=128=2^7\Leftrightarrow n=8$.", lambda: log(128, 2)+1)

# ---------- Số đặc trưng xu thế trung tâm ----------
def bang(head, cats, vals, lab="Số lượng"):
    return f"\n\n| {head} | " + " | ".join(cats) + " |\n|" + "---|"*(len(cats)+1) + f"\n| {lab} | " + " | ".join(map(str, vals)) + " |\n"
def gmean(e, f): return sum(R_(e[i]+e[i+1], 2)*f[i] for i in range(len(f)))/sum(f)
def gq(e, f, k):
    N = sum(f); p = R_(k*N, 4); c = 0
    for i, v in enumerate(f):
        if c+v >= p: return e[i]+(p-c)/v*(e[i+1]-e[i])
        c += v
def gmode(e, f):
    j = f.index(max(f)); a = f[j]-(f[j-1] if j else 0); b = f[j]-(f[j+1] if j+1 < len(f) else 0); return e[j]+R_(a, a+b)*(e[j+1]-e[j])
CC = [r"$[150;\,155)$", r"$[155;\,160)$", r"$[160;\,165)$", r"$[165;\,170)$"]
tn(T3, 1, r"Chiều cao (cm) của 40 học sinh được cho trong bảng." + bang("Chiều cao", CC, [6, 14, 13, 7], "Số học sinh") + r"Nhóm chứa mốt của mẫu số liệu là", r"$[155;\,160)$", [r"$[150;\,155)$", r"$[160;\,165)$", r"$[165;\,170)$"],
   r"Nhóm $[155;\,160)$ có tần số lớn nhất (14) nên chứa mốt.", lambda: max([6, 14, 13, 7]) == 14)
tn(T3, 1, r"Giá trị đại diện của nhóm $[20;\,35)$ là", r"$27{,}5$", [r"$20$", r"$15$", r"$55$"], r"$\dfrac{20+35}2=27{,}5$.", lambda: R_(55, 2) == R_(275, 10))
tn(T3, 2, r"Thời gian (phút) làm bài của 30 học sinh được cho trong bảng." + bang("Thời gian", [r"$[10;\,20)$", r"$[20;\,30)$", r"$[30;\,40)$", r"$[40;\,50)$"], [4, 9, 12, 5], "Số học sinh") + r"Thời gian trung bình (làm tròn đến hàng phần mười) là", r"$31{,}0$ phút", [r"$30{,}0$ phút", r"$32{,}5$ phút", r"$26{,}0$ phút"],
   r"$\overline x=\dfrac{4\cdot15+9\cdot25+12\cdot35+5\cdot45}{30}=\dfrac{930}{30}=31$ (phút).", lambda: gmean([10, 20, 30, 40, 50], [4, 9, 12, 5]) == 31)
tn(T3, 2, r"Trung vị của mẫu số liệu ghép nhóm cho biết điều gì?", r"Khoảng 50% số liệu nhỏ hơn trung vị và khoảng 50% số liệu lớn hơn trung vị.",
   [r"Giá trị xuất hiện nhiều nhất trong mẫu.", r"Mức độ phân tán của mẫu số liệu.", r"Khoảng 75% số liệu nhỏ hơn trung vị."], r"Trung vị (cũng là $Q_2$) chia mẫu số liệu thành hai phần có số lượng xấp xỉ bằng nhau.", True)
ds(T3, 2, r"Tiền điện (nghìn đồng) trong một tháng của 50 hộ gia đình được cho trong bảng." + bang("Tiền điện", [r"$[200;\,300)$", r"$[300;\,400)$", r"$[400;\,500)$", r"$[500;\,600)$"], [8, 16, 20, 6], "Số hộ"),
   [(r"Có 24 hộ trả dưới 400 nghìn đồng.", True), (r"Số trung bình của mẫu số liệu là 398 nghìn đồng.", True), (r"Trung vị của mẫu số liệu là 405 nghìn đồng.", True), (r"Mốt của mẫu số liệu nhỏ hơn 420 nghìn đồng.", False)],
   r"a) $8+16=24$: **đúng**." "\n\n" r"b) $\overline x=\dfrac{8\cdot250+16\cdot350+20\cdot450+6\cdot550}{50}=\dfrac{19900}{50}=398$: **đúng**." "\n\n" r"c) $\dfrac n2=25$ thuộc nhóm $[400;\,500)$: $M_e=400+\dfrac{25-24}{20}\cdot100=405$: **đúng**." "\n\n" r"d) $M_o=400+\dfrac{20-16}{(20-16)+(20-6)}\cdot100\approx422{,}2$: **sai**.",
   lambda: (lambda e, f: [f[0]+f[1] == 24, gmean(e, f) == 398, gq(e, f, 2) == 405, gmode(e, f) < 420])([200, 300, 400, 500, 600], [8, 16, 20, 6]))
tln(T3, 2, r"Cân nặng (kg) của 40 học sinh lớp 11A được cho trong bảng." + bang("Cân nặng", [r"$[40;\,45)$", r"$[45;\,50)$", r"$[50;\,55)$", r"$[55;\,60)$"], [5, 12, 15, 8], "Số học sinh") + r"Tính trung vị của mẫu số liệu ghép nhóm.", "51",
    r"$\dfrac n2=20$; tần số tích lũy đến nhóm $[45;\,50)$ là 17 nên trung vị thuộc nhóm $[50;\,55)$." "\n\n" r"$M_e=50+\dfrac{20-17}{15}\cdot5=51$ (kg).", lambda: gq([40, 45, 50, 55, 60], [5, 12, 15, 8], 2))
tln(T3, 2, r"Số tiền (nghìn đồng) mà 60 khách hàng chi ở một quán nước được cho trong bảng." + bang("Số tiền", [r"$[20;\,40)$", r"$[40;\,60)$", r"$[60;\,80)$", r"$[80;\,100)$"], [15, 25, 13, 7], "Số khách") + r"Mốt của mẫu số liệu ghép nhóm bằng bao nhiêu nghìn đồng (làm tròn đến hàng đơn vị)?", "49",
    r"Nhóm chứa mốt: $[40;\,60)$. $M_o=40+\dfrac{25-15}{(25-15)+(25-13)}\cdot20=40+\dfrac{10}{22}\cdot20\approx49$.", lambda: rnd(gmode([20, 40, 60, 80, 100], [15, 25, 13, 7])))

# ---------- Quan hệ song song ----------
CHOP = poly3d({"S": (120, 18), "A": (95, 130), "B": (30, 200), "C": (210, 200), "D": (262, 130), "O": (152, 163)}, solid=["SB", "SC", "SD", "BC", "CD"], hidden=["SA", "AB", "AD", "AC", "BD", "SO"], labels={"A": (-14, -6), "O": (0, 16), "D": (14, 0)})
tn(T4, 1, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Giao tuyến của hai mặt phẳng $(SAC)$ và $(SBD)$ là đường thẳng", r"$SO$", [r"$SA$", r"$AC$", r"$BD$"],
   r"$S$ là điểm chung. $O=AC\cap BD$ nên $O$ cũng thuộc cả hai mặt phẳng. Vậy giao tuyến là $SO$.", True, fig=CHOP, note="Hình chóp S.ABCD đáy hình bình hành, AC cắt BD tại O")
tn(T4, 2, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Giao tuyến của $(SAB)$ và $(SCD)$ là đường thẳng", r"đi qua $S$ và song song với $AB$", [r"đi qua $S$ và song song với $AD$", r"đi qua $S$ và tâm $O$ của đáy", r"đi qua $S$ và song song với $AC$"],
   r"$S$ là điểm chung, $AB\subset(SAB)$, $CD\subset(SCD)$ và $AB\parallel CD$ nên giao tuyến là đường thẳng qua $S$, song song với $AB$ và $CD$.", True)
tn(T4, 1, r"Khẳng định nào sau đây đúng?", r"Hai đường thẳng chéo nhau thì không cùng nằm trong một mặt phẳng.", [r"Hai đường thẳng không có điểm chung thì song song.", r"Hai đường thẳng phân biệt cùng song song với một mặt phẳng thì song song với nhau.", r"Hai đường thẳng không song song thì cắt nhau."],
   r"Hai đường thẳng không có điểm chung có thể song song hoặc chéo nhau; hai đường thẳng cùng song song với một mặt phẳng có thể cắt nhau hoặc chéo nhau. Theo định nghĩa, hai đường thẳng chéo nhau không đồng phẳng.", True)
tn(T4, 2, r"Cho tứ diện $ABCD$. Gọi $M$, $N$ lần lượt là trung điểm của $AB$ và $AC$. Đường thẳng $MN$ song song với mặt phẳng", r"$(BCD)$", [r"$(ABC)$", r"$(ACD)$", r"$(ABD)$"],
   r"$MN$ là đường trung bình của tam giác $ABC$ nên $MN\parallel BC$. Vì $BC\subset(BCD)$ và $MN\not\subset(BCD)$ nên $MN\parallel(BCD)$.", True)
ds(T4, 2, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M$ là trung điểm của $SC$.",
   [(r"$OM$ song song với $SA$.", True), (r"$OM$ song song với mặt phẳng $(SAD)$.", True), (r"$SA$ và $BC$ là hai đường thẳng song song.", False), (r"Giao điểm $I$ của $AM$ và $(SBD)$ thỏa mãn $IA=2IM$.", True)],
   r"a) $OM$ là đường trung bình của tam giác $SAC$: **đúng**." "\n\n" r"b) $OM\parallel SA$, $SA\subset(SAD)$, $OM\not\subset(SAD)$: **đúng**." "\n\n" r"c) $SA$ và $BC$ chéo nhau: **sai**." "\n\n" r"d) Trong $(SAC)$, $AM$ cắt $SO$ tại $I$. $AM$, $SO$ là hai trung tuyến của tam giác $SAC$ nên $I$ là trọng tâm, $IA=2IM$: **đúng**.",
   lambda: (lambda S, A, B, C: (lambda O, M: (lambda I: [(M-O).cross(A-S) == zeros(3, 1), Matrix.hstack(M-O, S-A, (A+C-B)-A).det() == 0, (A-S).cross(C-B) == zeros(3, 1), I == S+(O-S)*R_(2, 3)])(A+(M-A)*R_(2, 3)))((A+C)/2, (S+C)/2))(Matrix([1, 2, 5]), Matrix([0, 0, 0]), Matrix([4, 0, 0]), Matrix([5, 3, 0])))
ds(T4, 3, r"Cho hình lăng trụ $ABC.A'B'C'$. Gọi $M$, $M'$ lần lượt là trung điểm của $BC$ và $B'C'$.",
   [(r"$(ABC)\parallel(A'B'C')$.", True), (r"Tứ giác $AMM'A'$ là hình bình hành.", True), (r"Đường thẳng $A'M$ cắt mặt phẳng $(AB'C')$ tại trung điểm của $AM'$.", True), (r"$AM$ và $B'C'$ là hai đường thẳng cắt nhau.", False)],
   r"a) Hai đáy của lăng trụ song song: **đúng**." "\n\n" r"b) $MM'\parallel BB'\parallel AA'$ và $MM'=BB'=AA'$: **đúng**." "\n\n" r"c) $A'M$ và $AM'$ là hai đường chéo của hình bình hành $AMM'A'$ nên cắt nhau tại trung điểm; $AM'\subset(AB'C')$: **đúng**." "\n\n" r"d) $AM\subset(ABC)$, $B'C'\subset(A'B'C')$, hai mặt phẳng song song nên hai đường này không có điểm chung: **sai**.",
   [True, True, True, False])
tln(T4, 3, r"Cho hình chóp $S.ABCD$ có đáy là hình bình hành. Gọi $M$ là điểm trên cạnh $SA$ sao cho $SM=2MA$. Mặt phẳng qua $M$ và song song với đáy cắt $SB$, $SC$, $SD$ tại $N$, $P$, $Q$. Tỉ số diện tích của tứ giác $MNPQ$ và $ABCD$ bằng bao nhiêu (làm tròn đến hàng phần trăm)?", "0,44",
    r"$MNPQ$ đồng dạng với $ABCD$ theo tỉ số $k=\dfrac{SM}{SA}=\dfrac23$. Tỉ số diện tích bằng $k^2=\dfrac49\approx0{,}44$.", lambda: rnd(R_(4, 9), 2))
tln(T4, 2, r"Cho tứ diện $ABCD$ có $AB=6$, $CD=8$. Gọi $M$, $N$, $P$ lần lượt là trung điểm của $AC$, $BC$, $BD$. Biết $AB$ vuông góc với $CD$. Tính độ dài $MP$.", "5",
    r"$MN$ là đường trung bình của tam giác $ABC$: $MN\parallel AB$, $MN=3$. $NP$ là đường trung bình của tam giác $BCD$: $NP\parallel CD$, $NP=4$." "\n\n" r"$AB\perp CD$ nên $MN\perp NP$. Vậy $MP=\sqrt{3^2+4^2}=5$.", lambda: sqrt(9+16))

# ---------- Giới hạn ----------
tn(T5, 1, r"$\lim\limits_{n\to+\infty}\dfrac{3n^2-n+1}{2n^2+5}$ bằng", r"$\dfrac32$", [r"$0$", r"$+\infty$", r"$\dfrac15$"],
   r"Chia tử và mẫu cho $n^2$: $\lim\dfrac{3-\frac1n+\frac1{n^2}}{2+\frac5{n^2}}=\dfrac32$.", lambda: limit((3*x**2-x+1)/(2*x**2+5), x, oo) == R_(3, 2))
tn(T5, 1, r"$\lim\limits_{x\to2}\dfrac{x^2-4}{x-2}$ bằng", r"$4$", [r"$0$", r"$2$", r"$+\infty$"],
   r"$\dfrac{x^2-4}{x-2}=x+2$ với $x\ne2$ nên giới hạn bằng $2+2=4$.", lambda: limit((x**2-4)/(x-2), x, 2) == 4)
tn(T5, 2, r"$\lim\limits_{x\to1^+}\dfrac{2x-5}{x-1}$ bằng", r"$-\infty$", [r"$+\infty$", r"$2$", r"$-3$"],
   r"Khi $x\to1^+$: tử tiến đến $-3<0$, mẫu tiến đến 0 và $x-1>0$. Vậy giới hạn là $-\infty$.", lambda: limit((2*x-5)/(x-1), x, 1, "+") == -oo)
tn(T5, 2, r"Tổng của cấp số nhân lùi vô hạn $1+\dfrac13+\dfrac19+\cdots$ bằng", r"$\dfrac32$", [r"$\dfrac43$", r"$2$", r"$3$"],
   r"$S=\dfrac{u_1}{1-q}=\dfrac1{1-\frac13}=\dfrac32$.", lambda: 1/(1-R_(1, 3)) == R_(3, 2))
tn(T5, 2, r"$\lim\limits_{x\to-\infty}\dfrac{\sqrt{x^2+1}}{x}$ bằng", r"$-1$", [r"$1$", r"$0$", r"$-\infty$"],
   r"Khi $x<0$: $\sqrt{x^2+1}=|x|\sqrt{1+\dfrac1{x^2}}=-x\sqrt{1+\dfrac1{x^2}}$. Suy ra giới hạn bằng $-1$.", lambda: limit(sqrt(x**2+1)/x, x, -oo) == -1)
ds(T5, 2, r"Cho hàm số $f(x)=\begin{cases}\dfrac{x^2-3x+2}{x-1}&\text{khi }x\ne1\\m&\text{khi }x=1\end{cases}$ ($m$ là tham số).",
   [(r"$f(3)=1$.", True), (r"$\lim\limits_{x\to1}f(x)=1$.", False), (r"Hàm số liên tục tại $x=1$ khi $m=-1$.", True), (r"Với $m=0$, hàm số gián đoạn tại $x=1$.", True)],
   r"Với $x\ne1$: $f(x)=\dfrac{(x-1)(x-2)}{x-1}=x-2$." "\n\n" r"a) $f(3)=1$: **đúng**." "\n\n" r"b) $\lim\limits_{x\to1}f(x)=1-2=-1$: **sai**." "\n\n" r"c) Liên tục khi $m=\lim\limits_{x\to1}f(x)=-1$: **đúng**." "\n\n" r"d) $m=0\ne-1$ nên hàm số gián đoạn tại $x=1$: **đúng**.",
   lambda: (lambda f: [f.subs(x, 3) == 1, limit(f, x, 1) == 1, limit(f, x, 1) == -1, limit(f, x, 1) != 0])((x**2-3*x+2)/(x-1)))
tln(T5, 2, r"Tính $\lim\limits_{x\to3}\dfrac{\sqrt{x+1}-2}{x-3}$.", "0,25",
    r"Nhân với biểu thức liên hợp: $\dfrac{x+1-4}{(x-3)(\sqrt{x+1}+2)}=\dfrac1{\sqrt{x+1}+2}\to\dfrac14=0{,}25$.", lambda: limit((sqrt(x+1)-2)/(x-3), x, 3))
tln(T5, 3, r"Biết $\lim\limits_{x\to1}\dfrac{x^2+ax+b}{x-1}=5$ với $a,b$ là các số thực. Tính $a-b$.", "7",
    r"Giới hạn hữu hạn nên tử bằng 0 khi $x=1$: $1+a+b=0\Rightarrow b=-1-a$." "\n\n" r"$x^2+ax-1-a=(x-1)(x+1+a)$, giới hạn bằng $2+a=5\Rightarrow a=3$, $b=-4$. Vậy $a-b=7$.",
    lambda: 7 if limit((x**2+3*x-4)/(x-1), x, 1) == 5 else 0)
tln(T5, 3, r"Một bể chứa 1000 lít nước ngọt. Người ta bơm nước muối nồng độ 30 g/lít vào bể với tốc độ 25 lít/phút. Nồng độ muối trong bể sau $t$ phút là $C(t)=\dfrac{30t}{40+t}$ (g/lít). Khi $t$ càng lớn, nồng độ muối trong bể tiến dần đến bao nhiêu gam trên lít?", "30",
    r"$\lim\limits_{t\to+\infty}\dfrac{30t}{40+t}=\lim\limits_{t\to+\infty}\dfrac{30}{\frac{40}t+1}=30$ (g/lít), đúng bằng nồng độ nước muối bơm vào.", lambda: limit(30*x/(40+x), x, oo))
