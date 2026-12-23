# Toán 11 (tập hai): mũ và lôgarit, quan hệ vuông góc, quy tắc tính xác suất, đạo hàm
from lib import *
from fig import *
from sympy import *
x, t = symbols("x t", real=True)
R_ = Rational
grade(11)
T6 = "Hàm số mũ và hàm số lôgarit"
T7 = "Quan hệ vuông góc trong không gian"
T8 = "Các quy tắc tính xác suất"
T9 = "Đạo hàm"
def V(*a): return Matrix(a)
def goc_dt_mp(u, n): return asin(abs(u.dot(n))/(u.norm()*n.norm()))
def kc(M, n, A): return abs((M-A).dot(n))/n.norm()

# ---------- Mũ, lôgarit ----------
tn(T6, 1, r"Với $a>0$, biểu thức $a^{\frac23}\cdot\sqrt a$ bằng", r"$a^{\frac76}$", [r"$a^{\frac13}$", r"$a^{\frac56}$", r"$a^{\frac43}$"],
   r"$a^{\frac23}\cdot a^{\frac12}=a^{\frac23+\frac12}=a^{\frac76}$.", lambda: R_(2, 3)+R_(1, 2) == R_(7, 6))
tn(T6, 1, r"Với $a>0$, $\log_2(8a)$ bằng", r"$3+\log_2a$", [r"$3\log_2a$", r"$8\log_2a$", r"$3-\log_2a$"],
   r"$\log_2(8a)=\log_28+\log_2a=3+\log_2a$.", lambda: log(8, 2) == 3)
tn(T6, 1, r"Tập xác định của hàm số $y=\log_3(x-2)$ là", r"$(2;\,+\infty)$", [r"$[2;\,+\infty)$", r"$(0;\,+\infty)$", r"$\mathbb{R}\setminus\{2\}$"],
   r"Điều kiện $x-2>0\Leftrightarrow x>2$.", True)
tn(T6, 1, r"Nghiệm của phương trình $3^{x-1}=27$ là", r"$x=4$", [r"$x=3$", r"$x=2$", r"$x=10$"],
   r"$3^{x-1}=3^3\Leftrightarrow x-1=3\Leftrightarrow x=4$.", lambda: solve(3**(x-1)-27) == [4])
tn(T6, 2, r"Tập nghiệm của bất phương trình $\log_{\frac12}(x-1)>-2$ là", r"$(1;\,5)$", [r"$(5;\,+\infty)$", r"$(-\infty;\,5)$", r"$(1;\,2)$"],
   r"Điều kiện $x>1$. Cơ số $\dfrac12<1$ nên đổi chiều: $x-1<\left(\dfrac12\right)^{-2}=4\Leftrightarrow x<5$. Kết hợp điều kiện: $1<x<5$.",
   lambda: [bool(log(v-1, R_(1, 2)) > -2) for v in (R_(3, 2), R_(49, 10), R_(51, 10))] == [True, True, False])
tn(T6, 2, r"Cho $\log_ab=3$ ($a,b>0$, $a\ne1$). Giá trị của $\log_a(a^2b)$ là", r"$5$", [r"$6$", r"$9$", r"$1$"],
   r"$\log_a(a^2b)=\log_aa^2+\log_ab=2+3=5$.", lambda: 2+3 == 5)
tn(T6, 1, r"Hàm số nào sau đây nghịch biến trên $\mathbb{R}$?", r"$y=\left(\dfrac23\right)^x$", [r"$y=\left(\dfrac{\pi}3\right)^x$", r"$y=e^x$", r"$y=\left(\sqrt2\right)^x$"],
   r"Hàm số $y=a^x$ nghịch biến trên $\mathbb{R}$ khi $0<a<1$. Trong các cơ số chỉ có $\dfrac23<1$; $\dfrac\pi3>1$, $e>1$, $\sqrt2>1$.", lambda: bool(pi/3 > 1))
ds(T6, 2, r"Cho hai số thực dương $a$, $b$ thỏa mãn $\log_2a=3$ và $\log_2b=-1$.",
   [(r"$a=8$.", True), (r"$\log_2(ab)=2$.", True), (r"$\log_2\dfrac{a}{b}=2$.", False), (r"$\log_4\left(a^2b^2\right)=2$.", True)],
   r"a) $a=2^3=8$: **đúng**." "\n\n" r"b) $\log_2a+\log_2b=2$: **đúng**." "\n\n" r"c) $\log_2a-\log_2b=3+1=4$: **sai**." "\n\n" r"d) $\log_4(ab)^2=\dfrac12\cdot2\log_2(ab)=2$: **đúng**.",
   lambda: (lambda a, b: [a == 8, log(a*b, 2) == 2, log(a/b, 2) == 2, simplify(log(a**2*b**2, 4)) == 2])(Integer(8), R_(1, 2)))
ds(T6, 3, r"Số lượng vi khuẩn trong một mẫu nuôi cấy sau $t$ giờ được cho bởi $N(t)=500\cdot2^{\frac t3}$ (con), $t\ge0$.",
   [(r"Lúc đầu mẫu có 500 vi khuẩn.", True), (r"Cứ sau 3 giờ số vi khuẩn tăng gấp đôi.", True), (r"Sau 6 giờ mẫu có 1000 vi khuẩn.", False), (r"Sau ít nhất 13 giờ (làm tròn lên đến giờ) mẫu có trên 10000 vi khuẩn.", True)],
   r"a) $N(0)=500$: **đúng**." "\n\n" r"b) $N(t+3)=500\cdot2^{\frac t3+1}=2N(t)$: **đúng**." "\n\n" r"c) $N(6)=500\cdot4=2000$: **sai**." "\n\n" r"d) $500\cdot2^{\frac t3}>10000\Leftrightarrow2^{\frac t3}>20\Leftrightarrow t>3\log_220\approx12{,}97$: **đúng**.",
   lambda: (lambda N: [N(0) == 500, simplify(N(t+3)/N(t)) == 2, N(6) == 1000, bool(N(13) > 10000) and bool(N(12) <= 10000)])(lambda s: 500*2**(sympify(s)/3)))
tln(T6, 2, r"Tính tổng các nghiệm của phương trình $4^x-6\cdot2^x+8=0$.", "3",
    r"Đặt $u=2^x>0$: $u^2-6u+8=0\Leftrightarrow u=2$ hoặc $u=4$. Suy ra $x=1$ hoặc $x=2$. Tổng bằng 3.", lambda: sum(log(u, 2) for u in solve(x**2-6*x+8)))
tln(T6, 3, r"Mức cường độ âm $L$ (dB) được tính bởi $L=10\log\dfrac{I}{I_0}$, trong đó $I$ là cường độ âm và $I_0$ là cường độ âm chuẩn. Tiếng ồn ngoài đường có mức cường độ âm 80 dB, trong thư viện là 40 dB. Cường độ âm ngoài đường gấp $10^k$ lần cường độ âm trong thư viện. Tìm $k$.", "4",
    r"$L_1-L_2=10\log\dfrac{I_1}{I_2}\Rightarrow40=10\log\dfrac{I_1}{I_2}\Rightarrow\dfrac{I_1}{I_2}=10^4$. Vậy $k=4$.", lambda: R_(80-40, 10))
tln(T6, 3, r"Một người gửi 100 triệu đồng vào ngân hàng với lãi suất 7% một năm, lãi kép kì hạn một năm. Sau ít nhất bao nhiêu năm người đó nhận được cả vốn lẫn lãi nhiều hơn 150 triệu đồng?", "6",
    r"$100\cdot1{,}07^n>150\Leftrightarrow n>\log_{1{,}07}1{,}5\approx5{,}99$. Vậy cần ít nhất 6 năm.", lambda: next(k for k in range(1, 50) if R_(107, 100)**k > R_(3, 2)))

# ---------- Quan hệ vuông góc ----------
SABCD = poly3d({"S": (95, 18), "A": (95, 140), "B": (35, 205), "C": (205, 205), "D": (262, 140)}, solid=["SB", "SC", "SD", "BC", "CD"], hidden=["SA", "AB", "AD", "AC"], labels={"A": (-14, -6), "S": (-12, -4)})
NSA = "Hình chóp S.ABCD, cạnh bên SA vuông góc với mặt phẳng đáy"
tn(T7, 1, r"Cho hình chóp $S.ABCD$ có đáy là hình vuông và $SA\perp(ABCD)$. Góc giữa đường thẳng $SC$ và mặt phẳng $(ABCD)$ là", r"$\widehat{SCA}$", [r"$\widehat{SCB}$", r"$\widehat{SCD}$", r"$\widehat{CSA}$"],
   r"$A$ là hình chiếu vuông góc của $S$ trên $(ABCD)$ nên $AC$ là hình chiếu của $SC$. Góc cần tìm là $\widehat{SCA}$.",
   lambda: (lambda S, C: abs(N(goc_dt_mp(S-C, V(0, 0, 1))-atan(3/sqrt(2)))) < 1e-12)(V(0, 0, 3), V(1, 1, 0)), fig=SABCD, note=NSA)
tn(T7, 2, r"Cho hình chóp $S.ABCD$ có đáy là hình vuông và $SA\perp(ABCD)$. Khẳng định nào sau đây **sai**?", r"$SC\perp(ABCD)$", [r"$BC\perp(SAB)$", r"$CD\perp(SAD)$", r"$BD\perp(SAC)$"],
   r"$BC\perp AB$, $BC\perp SA$ nên $BC\perp(SAB)$; tương tự $CD\perp(SAD)$; $BD\perp AC$, $BD\perp SA$ nên $BD\perp(SAC)$. Qua $S$ chỉ có một đường vuông góc với đáy là $SA$ nên $SC\perp(ABCD)$ là sai.",
   lambda: (lambda S, A, B, C, D: [(B-D).dot(C-A), (B-D).dot(S-A), (C-B).dot(S-A), (C-B).dot(B-A)] == [0, 0, 0, 0] and (S-C).cross(V(0, 0, 1)) != zeros(3, 1))(V(0, 0, 3), V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0)), fig=SABCD, note=NSA)
tn(T7, 1, r"Thể tích khối chóp có diện tích đáy $B=6\text{ cm}^2$ và chiều cao $h=4\text{ cm}$ là", r"$8\text{ cm}^3$", [r"$24\text{ cm}^3$", r"$12\text{ cm}^3$", r"$72\text{ cm}^3$"],
   r"$V=\dfrac13Bh=\dfrac13\cdot6\cdot4=8\ (\text{cm}^3)$.", lambda: R_(24, 3) == 8)
tn(T7, 2, r"Cho hình lập phương $ABCD.A'B'C'D'$ cạnh $a$. Góc giữa hai đường thẳng $AC$ và $A'D$ bằng", r"$60^\circ$", [r"$45^\circ$", r"$90^\circ$", r"$30^\circ$"],
   r"$A'D\parallel B'C$ nên góc cần tìm là góc giữa $AC$ và $B'C$. Tam giác $AB'C$ có ba cạnh cùng bằng $a\sqrt2$ nên là tam giác đều, góc $\widehat{ACB'}=60^\circ$.",
   lambda: (lambda u, v: acos(abs(u.dot(v))/(u.norm()*v.norm())) == pi/3)(V(1, 1, 0), V(0, 1, -1)))
tn(T7, 2, r"Cho hình chóp $S.ABC$ có $SA\perp(ABC)$, tam giác $ABC$ vuông tại $B$, $AB=a$, $SA=a\sqrt3$. Số đo góc phẳng nhị diện $[S,BC,A]$ là", r"$60^\circ$", [r"$30^\circ$", r"$45^\circ$", r"$90^\circ$"],
   r"$BC\perp AB$, $BC\perp SA$ nên $BC\perp(SAB)\Rightarrow BC\perp SB$. Góc phẳng nhị diện là $\widehat{SBA}$, $\tan\widehat{SBA}=\dfrac{SA}{AB}=\sqrt3\Rightarrow\widehat{SBA}=60^\circ$.", lambda: atan(sqrt(3)) == pi/3)
ds(T7, 3, r"Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $2$, $SA\perp(ABCD)$ và $SA=2$.",
   [(r"$BC\perp SB$.", True), (r"Thể tích khối chóp $S.ABCD$ bằng $\dfrac83$.", True), (r"Khoảng cách từ $A$ đến mặt phẳng $(SBC)$ bằng $2$.", False), (r"Khoảng cách giữa hai đường thẳng $SC$ và $BD$ bằng $\dfrac{\sqrt6}3$.", True)],
   r"a) $BC\perp(SAB)$ nên $BC\perp SB$: **đúng**." "\n\n" r"b) $V=\dfrac13\cdot4\cdot2=\dfrac83$: **đúng**." "\n\n" r"c) Kẻ $AH\perp SB$ thì $AH\perp(SBC)$; $AH=\dfrac{2\cdot2}{2\sqrt2}=\sqrt2$: **sai**." "\n\n" r"d) $BD\perp(SAC)$. Kẻ $OK\perp SC$ ($O$ là tâm đáy) thì $OK$ là đoạn vuông góc chung. $\triangle CKO\backsim\triangle CAS$: $OK=\dfrac{OC\cdot SA}{SC}=\dfrac{\sqrt2\cdot2}{2\sqrt3}=\dfrac{\sqrt6}3$: **đúng**.",
   lambda: (lambda S, A, B, C, D: [(C-B).dot(S-B) == 0, R_(1, 3)*4*2 == R_(8, 3), simplify(kc(A, (B-S).cross(C-S), S)) == 2, simplify(abs((B-S).dot((C-S).cross(D-B)))/((C-S).cross(D-B)).norm()-sqrt(6)/3) == 0])(V(0, 0, 2), V(0, 0, 0), V(2, 0, 0), V(2, 2, 0), V(0, 2, 0)), fig=SABCD, note=NSA)
ds(T7, 3, r"Cho hình lăng trụ đứng $ABC.A'B'C'$ có đáy $ABC$ là tam giác vuông tại $A$, $AB=3$, $AC=4$, $AA'=5$.",
   [(r"Thể tích khối lăng trụ bằng $30$.", True), (r"$AB\perp(ACC'A')$.", True), (r"Góc giữa $BA'$ và mặt phẳng $(ABC)$ lớn hơn $60^\circ$.", False), (r"Khoảng cách giữa $AA'$ và $BC$ bằng $2{,}4$.", True)],
   r"a) $V=\dfrac{3\cdot4}2\cdot5=30$: **đúng**." "\n\n" r"b) $AB\perp AC$, $AB\perp AA'$: **đúng**." "\n\n" r"c) Góc là $\widehat{A'BA}$, $\tan\widehat{A'BA}=\dfrac53\approx1{,}67<\sqrt3$ nên góc nhỏ hơn $60^\circ$: **sai**." "\n\n" r"d) Kẻ $AH\perp BC$; $AH\perp AA'$ nên $AH$ là đoạn vuông góc chung, $AH=\dfrac{3\cdot4}5=2{,}4$: **đúng**.",
   lambda: [R_(12, 2)*5 == 30, True, bool(atan(R_(5, 3)) > pi/3), (lambda A, B, C, w: abs((B-A).dot(w.cross(C-B)))/(w.cross(C-B)).norm() == R_(12, 5))(V(0, 0, 0), V(3, 0, 0), V(0, 4, 0), V(0, 0, 5))])
tln(T7, 3, r"Kim tự tháp có dạng hình chóp tứ giác đều, cạnh đáy 230 m, chiều cao 147 m. Tính độ dài cạnh bên của kim tự tháp (đơn vị mét, làm tròn đến hàng đơn vị).", "219",
    r"Nửa đường chéo đáy: $\dfrac{230\sqrt2}2=115\sqrt2$ (m). Cạnh bên: $\sqrt{147^2+(115\sqrt2)^2}=\sqrt{21609+26450}=\sqrt{48059}\approx219$ (m).", lambda: rnd(sqrt(147**2+2*115**2)))
tln(T7, 3, r"Cho hình chóp $S.ABC$ có $SA\perp(ABC)$, $SA=3$, đáy $ABC$ là tam giác đều cạnh $2$. Tính khoảng cách từ $A$ đến mặt phẳng $(SBC)$ (làm tròn đến hàng phần trăm).", "1,5",
    r"Gọi $M$ là trung điểm $BC$: $AM=\sqrt3$, $BC\perp(SAM)$. Kẻ $AH\perp SM$ thì $AH\perp(SBC)$." "\n\n" r"$\dfrac1{AH^2}=\dfrac1{SA^2}+\dfrac1{AM^2}=\dfrac19+\dfrac13=\dfrac49\Rightarrow AH=\dfrac32=1{,}5$.",
    lambda: (lambda A, B, C, S: simplify(kc(A, (B-S).cross(C-S), S)))(V(0, 0, 0), V(2, 0, 0), V(1, sqrt(3), 0), V(0, 0, 3)))
tln(T7, 3, r"Một chậu cây có dạng hình chóp cụt tứ giác đều, cạnh đáy lớn 40 cm, cạnh đáy nhỏ 20 cm, chiều cao 30 cm. Chậu chứa được bao nhiêu lít đất?", "28",
    r"$V=\dfrac h3\left(S_1+S_2+\sqrt{S_1S_2}\right)=\dfrac{30}3(1600+400+800)=28000\ (\text{cm}^3)=28$ lít.", lambda: R_(30, 3)*(1600+400+800)/1000)

# ---------- Quy tắc tính xác suất ----------
tn(T8, 1, r"Cho $A$, $B$ là hai biến cố xung khắc, $P(A)=0{,}3$, $P(B)=0{,}4$. Khi đó $P(A\cup B)$ bằng", r"$0{,}7$", [r"$0{,}12$", r"$0{,}58$", r"$0{,}1$"],
   r"$A$, $B$ xung khắc nên $P(A\cup B)=P(A)+P(B)=0{,}7$.", lambda: R_(3, 10)+R_(4, 10) == R_(7, 10))
tn(T8, 1, r"Cho $A$, $B$ là hai biến cố độc lập, $P(A)=0{,}5$, $P(B)=0{,}6$. Khi đó $P(AB)$ bằng", r"$0{,}3$", [r"$1{,}1$", r"$0{,}8$", r"$0{,}1$"],
   r"$P(AB)=P(A)P(B)=0{,}5\cdot0{,}6=0{,}3$.", lambda: R_(1, 2)*R_(6, 10) == R_(3, 10))
tn(T8, 2, r"Lớp 11B có 40 học sinh, trong đó 18 em thích bóng đá, 15 em thích cầu lông, 8 em thích cả hai môn. Chọn ngẫu nhiên một học sinh. Xác suất để em đó thích ít nhất một trong hai môn là", r"$0{,}625$", [r"$0{,}825$", r"$0{,}2$", r"$0{,}375$"],
   r"$P(A\cup B)=\dfrac{18}{40}+\dfrac{15}{40}-\dfrac8{40}=\dfrac{25}{40}=0{,}625$.", lambda: R_(18+15-8, 40) == R_(5, 8))
tn(T8, 2, r"Gieo một con xúc xắc hai lần. Gọi $A$: “Lần thứ nhất xuất hiện mặt 6 chấm”, $B$: “Lần thứ hai xuất hiện mặt chẵn chấm”. Khẳng định nào đúng?", r"$A$ và $B$ độc lập.", [r"$A$ và $B$ xung khắc.", r"$P(AB)=\dfrac23$.", r"$A$ và $B$ đối nhau."],
   r"Kết quả của lần gieo này không ảnh hưởng lần gieo kia nên $A$, $B$ độc lập; $P(AB)=\dfrac16\cdot\dfrac12=\dfrac1{12}$. Hai biến cố vẫn có thể cùng xảy ra nên không xung khắc.",
   lambda: sum(1 for a in range(1, 7) for b in range(1, 7) if a == 6 and b % 2 == 0) == 3)
ds(T8, 3, r"Hai bạn An và Bình cùng giải một bài toán một cách độc lập. Xác suất giải được bài của An là $0{,}8$, của Bình là $0{,}7$.",
   [(r"Xác suất cả hai cùng giải được là $0{,}56$.", True), (r"Xác suất chỉ An giải được là $0{,}24$.", True), (r"Xác suất có ít nhất một bạn giải được là $0{,}94$.", True), (r"Xác suất đúng một bạn giải được là $0{,}44$.", False)],
   r"a) $0{,}8\cdot0{,}7=0{,}56$: **đúng**." "\n\n" r"b) $0{,}8\cdot0{,}3=0{,}24$: **đúng**." "\n\n" r"c) $1-0{,}2\cdot0{,}3=0{,}94$: **đúng**." "\n\n" r"d) $0{,}8\cdot0{,}3+0{,}2\cdot0{,}7=0{,}38$: **sai**.",
   lambda: (lambda a, b: [a*b == R_(56, 100), a*(1-b) == R_(24, 100), 1-(1-a)*(1-b) == R_(94, 100), a*(1-b)+b*(1-a) == R_(44, 100)])(R_(8, 10), R_(7, 10)))
tln(T8, 3, r"Một ô tô có hai hệ thống phanh hoạt động độc lập. Xác suất hỏng của hệ thống thứ nhất là $0{,}02$, của hệ thống thứ hai là $0{,}05$. Xác suất để có ít nhất một hệ thống phanh hoạt động tốt là bao nhiêu phần trăm?", "99,9",
    r"$P=1-0{,}02\cdot0{,}05=1-0{,}001=0{,}999=99{,}9\%$.", lambda: 100*(1-R_(2, 100)*R_(5, 100)))
tln(T8, 3, r"Một hộp có 5 bi đỏ và 4 bi xanh. Lấy ngẫu nhiên đồng thời 3 bi. Tính xác suất để 3 bi lấy ra cùng màu (làm tròn đến hàng phần trăm).", "0,17",
    r"$n(\Omega)=C_9^3=84$. Hai biến cố “3 bi đỏ” và “3 bi xanh” xung khắc: $P=\dfrac{C_5^3+C_4^3}{84}=\dfrac{10+4}{84}=\dfrac16\approx0{,}17$.", lambda: rnd(R_(binomial(5, 3)+binomial(4, 3), binomial(9, 3)), 2))
tln(T8, 2, r"Một xạ thủ bắn mỗi viên trúng bia với xác suất $0{,}9$, các lần bắn độc lập. Xác suất để xạ thủ bắn 3 viên đều trúng bằng bao nhiêu (làm tròn đến hàng phần trăm)?", "0,73",
    r"$0{,}9^3=0{,}729\approx0{,}73$.", lambda: rnd(R_(9, 10)**3, 2))

# ---------- Đạo hàm ----------
tn(T9, 1, r"Đạo hàm của hàm số $y=x^3-2x+1$ là", r"$y'=3x^2-2$", [r"$y'=3x^2-2x$", r"$y'=x^2-2$", r"$y'=3x^2-1$"], r"$(x^3)'=3x^2$, $(2x)'=2$, $(1)'=0$.", lambda: diff(x**3-2*x+1, x) == 3*x**2-2)
tn(T9, 1, r"Đạo hàm của hàm số $y=\sin2x$ là", r"$y'=2\cos2x$", [r"$y'=\cos2x$", r"$y'=-2\cos2x$", r"$y'=2\sin x$"], r"$(\sin u)'=u'\cos u$ với $u=2x$.", lambda: diff(sin(2*x), x) == 2*cos(2*x))
tn(T9, 2, r"Đạo hàm của hàm số $y=\dfrac{2x-1}{x+1}$ là", r"$y'=\dfrac3{(x+1)^2}$", [r"$y'=\dfrac1{(x+1)^2}$", r"$y'=\dfrac{-3}{(x+1)^2}$", r"$y'=2$"],
   r"$y'=\dfrac{2(x+1)-(2x-1)}{(x+1)^2}=\dfrac3{(x+1)^2}$.", lambda: simplify(diff((2*x-1)/(x+1), x)-3/(x+1)**2) == 0)
tn(T9, 2, r"Phương trình tiếp tuyến của đồ thị hàm số $y=x^2$ tại điểm $M(1;1)$ là", r"$y=2x-1$", [r"$y=2x+1$", r"$y=x$", r"$y=2x$"],
   r"$y'=2x$, $y'(1)=2$. Tiếp tuyến: $y=2(x-1)+1=2x-1$.", lambda: solve(x**2-(2*x-1)) == [1], fig=graph([(lambda v: v*v, -2, 2), (lambda v: 2*v-1, -0.6, 2, ORG)], x=(-2.4, 2.9), y=(-1.6, 3.6), u=40, pts=[(1, 1)], ticks=[1], yticks=[1]), note="Parabol y = x bình phương và tiếp tuyến tại M(1; 1)")
tn(T9, 2, r"Đạo hàm của hàm số $y=x\ln x$ ($x>0$) là", r"$y'=\ln x+1$", [r"$y'=\dfrac1x$", r"$y'=\ln x$", r"$y'=1$"], r"$y'=(x)'\ln x+x\cdot\dfrac1x=\ln x+1$.", lambda: (lambda p: diff(p*log(p), p) == log(p)+1)(symbols("p", positive=True)))
tn(T9, 1, r"Đạo hàm cấp hai của hàm số $y=x^4$ là", r"$y''=12x^2$", [r"$y''=4x^3$", r"$y''=12x^3$", r"$y''=24x$"], r"$y'=4x^3$, $y''=12x^2$.", lambda: diff(x**4, x, 2) == 12*x**2)
ds(T9, 3, r"Một vật chuyển động thẳng có phương trình $s(t)=t^3-6t^2+9t$ ($t\ge0$ tính bằng giây, $s$ tính bằng mét).",
   [(r"Vận tốc của vật tại thời điểm $t$ là $v(t)=3t^2-12t+9$.", True), (r"Vật dừng lại tức thời tại các thời điểm $t=1$ và $t=3$.", True), (r"Gia tốc của vật tại thời điểm $t=3$ bằng $0$.", False), (r"Vận tốc nhỏ nhất của vật là $-3$ m/s.", True)],
   r"a) $v=s'=3t^2-12t+9$: **đúng**." "\n\n" r"b) $v=0\Leftrightarrow t=1$ hoặc $t=3$: **đúng**." "\n\n" r"c) $a=v'=6t-12$, $a(3)=6$: **sai**." "\n\n" r"d) $v=3(t-2)^2-3\ge-3$: **đúng**.",
   lambda: (lambda s: (lambda v: [expand(v-(3*t**2-12*t+9)) == 0, sorted(solve(v, t)) == [1, 3], diff(v, t).subs(t, 3) == 0, v.subs(t, 2) == -3])(diff(s, t)))(t**3-6*t**2+9*t))
ds(T9, 2, r"Cho hàm số $f(x)=x^3-3x^2+2$ có đồ thị $(C)$.",
   [(r"$f'(x)=3x^2-6x$.", True), (r"Hệ số góc của tiếp tuyến của $(C)$ tại điểm có hoành độ $1$ bằng $3$.", False), (r"Tiếp tuyến của $(C)$ tại điểm có hoành độ $0$ song song hoặc trùng với trục hoành.", True), (r"$(C)$ có đúng hai tiếp tuyến có hệ số góc bằng $9$.", True)],
   r"a) **Đúng**." "\n\n" r"b) $f'(1)=3-6=-3$: **sai**." "\n\n" r"c) $f'(0)=0$: tiếp tuyến nằm ngang $y=2$: **đúng**." "\n\n" r"d) $3x^2-6x=9\Leftrightarrow x=-1$ hoặc $x=3$. Hai tiếp tuyến $y=9x+7$ và $y=9x-25$ khác nhau: **đúng**.",
   lambda: (lambda f: (lambda g: [expand(g-(3*x**2-6*x)) == 0, g.subs(x, 1) == 3, g.subs(x, 0) == 0, len({f.subs(x, a)-9*a for a in solve(g-9)}) == 2])(diff(f, x)))(x**3-3*x**2+2))
tln(T9, 2, r"Cho hàm số $f(x)=\sqrt{3x+1}$. Tính $f'(1)$.", "0,75", r"$f'(x)=\dfrac3{2\sqrt{3x+1}}$, $f'(1)=\dfrac3{2\cdot2}=0{,}75$.", lambda: diff(sqrt(3*x+1), x).subs(x, 1))
tln(T9, 3, r"Một viên đạn được bắn thẳng đứng lên cao từ mặt đất với phương trình độ cao $h(t)=196t-4{,}9t^2$ (mét), $t$ tính bằng giây. Viên đạn đạt độ cao lớn nhất sau bao nhiêu giây?", "20",
    r"Tại điểm cao nhất vận tốc bằng 0: $h'(t)=196-9{,}8t=0\Leftrightarrow t=20$ (giây).", lambda: solve(diff(196*t-R_(49, 10)*t**2, t))[0])
tln(T9, 3, r"Tiếp tuyến của đồ thị hàm số $y=\dfrac1x$ tại điểm có hoành độ $2$ cắt hai trục tọa độ tại $A$, $B$. Tính diện tích tam giác $OAB$.", "2",
    r"$y'=-\dfrac1{x^2}$, $y'(2)=-\dfrac14$. Tiếp tuyến: $y=-\dfrac14(x-2)+\dfrac12=-\dfrac x4+1$." "\n\n" r"$A(4;0)$, $B(0;1)$. $S=\dfrac12\cdot4\cdot1=2$.", lambda: (lambda L: solve(L)[0]*L.subs(x, 0)/2)(diff(1/x, x).subs(x, 2)*(x-2)+R_(1, 2)))
