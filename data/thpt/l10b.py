# Toán 10 (tập hai): hàm số bậc hai, tọa độ phẳng và conic, đại số tổ hợp, xác suất cổ điển
from lib import *
from fig import *
from sympy import *
from itertools import combinations, permutations, product
x, y = symbols("x y", real=True)
R_ = Rational
grade(10)
T6 = "Hàm số, đồ thị và ứng dụng"
T7 = "Phương pháp tọa độ trong mặt phẳng"
T8 = "Đại số tổ hợp"
T9 = "Tính xác suất theo định nghĩa cổ điển"
C = lambda n, k: binomial(n, k)
A_ = lambda n, k: ff(n, k)

# ---------- Hàm số bậc hai ----------
tn(T6, 1, r"Tập xác định của hàm số $y=\sqrt{x-3}$ là", r"$[3;\,+\infty)$", [r"$(3;\,+\infty)$", r"$(-\infty;\,3]$", r"$\mathbb{R}\setminus\{3\}$"], r"Điều kiện $x-3\ge0\Leftrightarrow x\ge3$.", True)
tn(T6, 1, r"Đỉnh của parabol $y=x^2-4x+1$ là", r"$I(2;\,-3)$", [r"$I(-2;\,13)$", r"$I(2;\,3)$", r"$I(4;\,1)$"], r"$x_I=-\dfrac b{2a}=2$, $y_I=4-8+1=-3$.", lambda: (x**2-4*x+1).subs(x, 2) == -3 and solve(diff(x**2-4*x+1, x)) == [2])
tn(T6, 2, r"Hàm số $y=-x^2+2x+3$ đồng biến trên khoảng", r"$(-\infty;\,1)$", [r"$(1;\,+\infty)$", r"$(-1;\,3)$", r"$(-\infty;\,3)$"], r"$a=-1<0$, $-\dfrac b{2a}=1$ nên hàm số đồng biến trên $(-\infty;1)$, nghịch biến trên $(1;+\infty)$.", lambda: solveset(diff(-x**2+2*x+3, x) > 0, x, S.Reals) == Interval.open(-oo, 1))
tn(T6, 2, r"Tập nghiệm của bất phương trình $x^2-5x+6\le0$ là", r"$[2;\,3]$", [r"$(2;\,3)$", r"$(-\infty;\,2]\cup[3;\,+\infty)$", r"$[-3;\,-2]$"], r"Tam thức có nghiệm 2 và 3, $a=1>0$ nên nhận giá trị không dương trên đoạn $[2;3]$.", lambda: solveset(x**2-5*x+6 <= 0, x, S.Reals) == Interval(2, 3))
tn(T6, 2, r"Đồ thị trong hình là của hàm số nào?", r"$y=x^2-2x-3$", [r"$y=x^2+2x-3$", r"$y=-x^2+2x+3$", r"$y=x^2-2x+3$"],
   r"Parabol quay bề lõm lên trên ($a>0$), cắt $Oy$ tại $(0;-3)$, đỉnh $(1;-4)$. Hàm số $y=x^2-2x-3$ thỏa mãn.", lambda: sorted(solve(x**2-2*x-3)) == [-1, 3] and (x**2-2*x-3).subs(x, 1) == -4,
   fig=graph([(lambda v: v*v-2*v-3, -2, 4)], x=(-2.6, 4.6), y=(-4.8, 2.4), u=36, ticks=[-1, (1, "1"), 3], yticks=[-3, -4], pts=[(1, -4)]), note="Parabol có đỉnh (1; −4), cắt trục Ox tại −1 và 3, cắt Oy tại −3")
tn(T6, 3, r"Tất cả các giá trị của $m$ để $x^2-2mx+m+6>0$ với mọi $x\in\mathbb{R}$ là", r"$-2<m<3$", [r"$m<-2$ hoặc $m>3$", r"$-2\le m\le3$", r"$-3<m<2$"], r"$\Delta'=m^2-m-6<0\Leftrightarrow-2<m<3$ (hệ số $a=1>0$).", lambda: solveset(x**2-x-6 < 0, x, S.Reals) == Interval.open(-2, 3))
ds(T6, 3, r"Một cửa hàng bán một loại áo. Nếu bán giá $x$ (nghìn đồng), $100\le x\le300$, thì mỗi tháng bán được $300-x$ chiếc. Giá nhập mỗi chiếc là 100 nghìn đồng.",
   [(r"Lợi nhuận mỗi tháng (nghìn đồng) là $L(x)=-x^2+400x-30000$.", True), (r"Nếu bán giá 150 nghìn đồng thì lợi nhuận là 7,5 triệu đồng.", True), (r"Lợi nhuận lớn nhất đạt được khi bán giá 220 nghìn đồng.", False), (r"Lợi nhuận lớn nhất mỗi tháng là 10 triệu đồng.", True)],
   r"a) $L=(x-100)(300-x)=-x^2+400x-30000$: **đúng**." "\n\n" r"b) $L(150)=50\cdot150=7500$: **đúng**." "\n\n" r"c) Đỉnh parabol $x=200$: **sai**." "\n\n" r"d) $L(200)=100\cdot100=10000$ nghìn đồng: **đúng**.",
   lambda: (lambda L: [expand((x-100)*(300-x)-L) == 0, L.subs(x, 150) == 7500, solve(diff(L, x)) == [220], maximum(L, x, Interval(100, 300)) == 10000])(-x**2+400*x-30000))
tln(T6, 2, r"Phương trình $\sqrt{2x+3}=x$ có nghiệm $x$ bằng bao nhiêu?", "3", r"Bình phương: $2x+3=x^2\Leftrightarrow x=-1$ hoặc $x=3$. Thử lại: $x=-1$ loại vì vế phải âm; $x=3$ thỏa mãn.", lambda: (lambda s: s[0] if len(s) == 1 else None)(solve(sqrt(2*x+3)-x)))
tln(T6, 2, r"Một quả bóng được ném lên từ độ cao 1,5 m, độ cao sau $t$ giây là $h(t)=-5t^2+10t+1{,}5$ (mét). Độ cao lớn nhất của quả bóng là bao nhiêu mét?", "6,5", r"$h$ lớn nhất khi $t=\dfrac{10}{2\cdot5}=1$; $h(1)=-5+10+1{,}5=6{,}5$ (m).", lambda: maximum(-5*x**2+10*x+R_(3, 2), x, Interval(0, 3)))
tln(T6, 3, r"Cổng một trường học có dạng parabol, chân cổng rộng 8 m, chiều cao lớn nhất 6 m. Một ô tô có thùng hình hộp rộng 4 m đi đúng giữa cổng. Thùng xe cao tối đa bao nhiêu mét thì vừa chạm cổng?", "4,5",
    r"Chọn gốc tọa độ tại điểm giữa hai chân cổng: $y=6-ax^2$, $y(4)=0\Rightarrow a=\dfrac38$. Tại $x=2$: $y=6-\dfrac38\cdot4=4{,}5$ (m).", lambda: 6-R_(6, 16)*4)

# ---------- Tọa độ trong mặt phẳng ----------
tn(T7, 1, r"Đường thẳng $2x-3y+1=0$ có một vectơ pháp tuyến là", r"$\vec n=(2;\,-3)$", [r"$\vec n=(3;\,2)$", r"$\vec n=(2;\,3)$", r"$\vec n=(-3;\,2)$"], r"Đường thẳng $ax+by+c=0$ có vectơ pháp tuyến $(a;b)$.", True)
tn(T7, 1, r"Đường tròn $(x-1)^2+(y+2)^2=9$ có tâm và bán kính là", r"$I(1;\,-2)$, $R=3$", [r"$I(-1;\,2)$, $R=3$", r"$I(1;\,-2)$, $R=9$", r"$I(-1;\,2)$, $R=9$"], r"Dạng $(x-a)^2+(y-b)^2=R^2$ với $a=1$, $b=-2$, $R=3$.", True)
tn(T7, 2, r"Phương trình đường thẳng đi qua $A(1;\,2)$ và vuông góc với đường thẳng $x+3y-1=0$ là", r"$3x-y-1=0$", [r"$x+3y-7=0$", r"$3x+y-5=0$", r"$3x-y+1=0$"], r"Đường thẳng cần tìm nhận $(3;-1)$ làm vectơ pháp tuyến: $3(x-1)-(y-2)=0\Leftrightarrow3x-y-1=0$.", lambda: 3*1-2-1 == 0 and 3*1+(-1)*3 == 0)
tn(T7, 1, r"Khoảng cách từ $M(3;\,-1)$ đến đường thẳng $3x-4y+2=0$ là", r"$3$", [r"$15$", r"$\dfrac{7}{5}$", r"$\dfrac{3}{5}$"], r"$d=\dfrac{|9+4+2|}{\sqrt{9+16}}=\dfrac{15}5=3$.", lambda: R_(abs(9+4+2), 5) == 3)
tn(T7, 1, r"Elip $\dfrac{x^2}{25}+\dfrac{y^2}{9}=1$ có tiêu cự bằng", r"$8$", [r"$4$", r"$10$", r"$2\sqrt{34}$"], r"$c^2=25-9=16\Rightarrow c=4$. Tiêu cự $2c=8$.", lambda: 2*sqrt(25-9) == 8)
tn(T7, 1, r"Parabol $y^2=8x$ có tiêu điểm là", r"$F(2;\,0)$", [r"$F(4;\,0)$", r"$F(8;\,0)$", r"$F(0;\,2)$"], r"$2p=8\Rightarrow p=4$, tiêu điểm $F\left(\dfrac p2;0\right)=(2;0)$.", lambda: R_(8, 4) == 2)
ds(T7, 2, r"Trong mặt phẳng $Oxy$, cho đường tròn $(C)$: $x^2+y^2-2x+4y-20=0$.",
   [(r"$(C)$ có tâm $I(1;\,-2)$.", True), (r"$(C)$ có bán kính $R=5$.", True), (r"Điểm $M(4;\,2)$ nằm bên trong $(C)$.", False), (r"Tiếp tuyến của $(C)$ tại $M(4;\,2)$ có phương trình $3x+4y-20=0$.", True)],
   r"$(x-1)^2+(y+2)^2=25$." "\n\n" r"a) **Đúng**." "\n\n" r"b) **Đúng**." "\n\n" r"c) $IM=\sqrt{9+16}=5=R$: $M$ nằm trên $(C)$: **sai**." "\n\n" r"d) Tiếp tuyến nhận $\overrightarrow{IM}=(3;4)$ làm vectơ pháp tuyến: $3(x-4)+4(y-2)=0\Leftrightarrow3x+4y-20=0$: **đúng**.",
   lambda: (lambda f: [expand(f-((x-1)**2+(y+2)**2-25)) == 0, True, bool(f.subs({x: 4, y: 2}) < 0), f.subs({x: 4, y: 2}) == 0 and 3*4+4*2 == 20 and R_(abs(3-8-20), 5) == 5])(x**2+y**2-2*x+4*y-20))
ds(T7, 2, r"Trong mặt phẳng $Oxy$, cho tam giác $ABC$ với $A(2;\,5)$, $B(-1;\,1)$, $C(3;\,-2)$.",
   [(r"Đường thẳng $BC$ có một vectơ chỉ phương là $(4;\,-3)$.", True), (r"Phương trình đường thẳng $BC$ là $3x+4y-1=0$.", True), (r"Độ dài đường cao kẻ từ $A$ của tam giác $ABC$ bằng $6$.", False), (r"Diện tích tam giác $ABC$ bằng $12{,}5$.", True)],
   r"a) $\overrightarrow{BC}=(4;-3)$: **đúng**." "\n\n" r"b) $3(x+1)+4(y-1)=0\Leftrightarrow3x+4y-1=0$: **đúng**." "\n\n" r"c) $d(A,BC)=\dfrac{|6+20-1|}5=5$: **sai**." "\n\n" r"d) $BC=5$, $S=\dfrac12\cdot5\cdot5=12{,}5$: **đúng**.",
   lambda: [True, 3*(-1)+4-1 == 0 and 9-8-1 == 0, R_(abs(6+20-1), 5) == 6, abs(Matrix([[-1-2, 1-5], [3-2, -2-5]]).det())/2 == R_(25, 2)])
tln(T7, 3, r"Một mái vòm hầm có mặt cắt là nửa elip, rộng 20 m, cao 6 m (tính từ tâm). Tại vị trí cách tâm 8 m theo phương ngang, vòm cao bao nhiêu mét?", "3,6",
    r"$\dfrac{x^2}{100}+\dfrac{y^2}{36}=1$. Với $x=8$: $\dfrac{y^2}{36}=1-0{,}64=0{,}36\Rightarrow y=3{,}6$ (m).", lambda: sqrt(36*(1-R_(64, 100))))
tln(T7, 2, r"Tính số đo (độ) của góc giữa hai đường thẳng $x-2y+1=0$ và $3x-y-4=0$.", "45",
    r"$\cos\varphi=\dfrac{|1\cdot3+(-2)(-1)|}{\sqrt5\cdot\sqrt{10}}=\dfrac5{5\sqrt2}=\dfrac{\sqrt2}2\Rightarrow\varphi=45^\circ$.", lambda: acos(5/(sqrt(5)*sqrt(10)))*180/pi)
tln(T7, 2, r"Hai trạm phát tín hiệu đặt tại $F_1$, $F_2$ cách nhau 100 km. Một con tàu nhận tín hiệu từ $F_2$ sớm hơn từ $F_1$, chứng tỏ tàu gần $F_2$ hơn $F_1$ đúng 60 km. Tàu nằm trên một hypebol có hai tiêu điểm $F_1$, $F_2$, phương trình chính tắc $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$ (đơn vị km). Tính $b$.", "40",
    r"$2a=60\Rightarrow a=30$; $2c=100\Rightarrow c=50$; $b=\sqrt{c^2-a^2}=\sqrt{2500-900}=40$.", lambda: sqrt(2500-900))

# ---------- Đại số tổ hợp ----------
tn(T8, 1, r"Một quán ăn có 5 món chính và 3 loại nước uống. Có bao nhiêu cách chọn một món chính và một loại nước uống?", r"$15$", [r"$8$", r"$125$", r"$10$"], r"Quy tắc nhân: $5\cdot3=15$ cách.", lambda: 5*3 == 15)
tn(T8, 1, r"Có bao nhiêu cách xếp 5 học sinh thành một hàng dọc?", r"$120$", [r"$25$", r"$5$", r"$60$"], r"Số hoán vị của 5 phần tử: $5!=120$.", lambda: factorial(5) == 120)
tn(T8, 1, r"Số cách chọn 3 học sinh từ 10 học sinh để đi trực nhật là", r"$120$", [r"$720$", r"$30$", r"$1000$"], r"Chọn 3 em không kể thứ tự: $C_{10}^3=120$.", lambda: C(10, 3) == 120)
tn(T8, 2, r"Hệ số của $x^2$ trong khai triển $(2x+1)^4$ là", r"$24$", [r"$6$", r"$32$", r"$12$"], r"Số hạng chứa $x^2$: $C_4^2(2x)^2\cdot1^2=6\cdot4x^2=24x^2$.", lambda: Poly((2*x+1)**4, x).coeff_monomial(x**2) == 24)
tn(T8, 2, r"Từ các chữ số 1, 2, 3, 4, 5 lập được bao nhiêu số tự nhiên có ba chữ số đôi một khác nhau?", r"$60$", [r"$125$", r"$10$", r"$20$"], r"$A_5^3=5\cdot4\cdot3=60$.", lambda: len(list(permutations(range(1, 6), 3))) == 60)
ds(T8, 3, r"Từ các chữ số 0, 1, 2, 3, 4, 5, lập các số tự nhiên có bốn chữ số đôi một khác nhau.",
   [(r"Có 360 số như vậy.", False), (r"Có 300 số như vậy.", True), (r"Trong đó có 156 số chẵn.", True), (r"Trong đó có 108 số chia hết cho 5.", True)],
   r"a), b) Chữ số hàng nghìn có 5 cách (khác 0), ba chữ số còn lại có $A_5^3=60$ cách: $5\cdot60=300$ số. Vậy a) **sai**, b) **đúng**." "\n\n" r"c) Tận cùng 0: $A_5^3=60$. Tận cùng 2 hoặc 4: $2\cdot4\cdot A_4^2=96$. Tổng 156: **đúng**." "\n\n" r"d) Tận cùng 0: 60. Tận cùng 5: $4\cdot A_4^2=48$. Tổng 108: **đúng**.",
   lambda: (lambda s: [len(s) == 360, len(s) == 300, sum(1 for v in s if v % 2 == 0) == 156, sum(1 for v in s if v % 5 == 0) == 108])([int("".join(map(str, p))) for p in permutations(range(6), 4) if p[0]]))
tln(T8, 2, r"Một tổ có 6 nam và 4 nữ. Có bao nhiêu cách chọn ra 3 bạn trong đó có đúng 1 bạn nữ?", "60", r"$C_4^1\cdot C_6^2=4\cdot15=60$.", lambda: C(4, 1)*C(6, 2))
tln(T8, 3, r"Có bao nhiêu cách xếp 4 bạn nam và 2 bạn nữ thành một hàng ngang sao cho hai bạn nữ đứng cạnh nhau?", "240", r"Coi hai bạn nữ là một nhóm: xếp 5 đối tượng có $5!=120$ cách, đổi chỗ hai bạn nữ có 2 cách. Tổng: $240$ cách.", lambda: Integer(sum(1 for p in permutations(range(6)) if abs(p.index(0)-p.index(1)) == 1)))
tln(T8, 2, r"Tìm số tự nhiên $n$ biết $C_n^2=45$.", "10", r"$\dfrac{n(n-1)}2=45\Leftrightarrow n^2-n-90=0\Leftrightarrow n=10$ (loại $n=-9$).", lambda: max(solve(x*(x-1)/2-45)))

# ---------- Xác suất cổ điển ----------
def P(space, cond): s = list(space); return R_(sum(1 for w in s if cond(w)), len(s))
D2 = lambda: product(range(1, 7), repeat=2)
tn(T9, 1, r"Gieo một con xúc xắc cân đối hai lần. Số phần tử của không gian mẫu là", r"$36$", [r"$12$", r"$6$", r"$64$"], r"$n(\Omega)=6\cdot6=36$.", lambda: len(list(D2())) == 36)
tn(T9, 1, r"Gieo một con xúc xắc cân đối. Xác suất xuất hiện mặt có số chấm là số nguyên tố là", r"$\dfrac12$", [r"$\dfrac23$", r"$\dfrac13$", r"$\dfrac16$"], r"Các mặt nguyên tố: 2, 3, 5. Xác suất $\dfrac36=\dfrac12$.", lambda: P(range(1, 7), isprime) == R_(1, 2))
tn(T9, 2, r"Gieo đồng thời hai con xúc xắc cân đối. Xác suất để tổng số chấm bằng 7 là", r"$\dfrac16$", [r"$\dfrac7{36}$", r"$\dfrac1{12}$", r"$\dfrac5{36}$"], r"Các kết quả: $(1;6),(2;5),(3;4),(4;3),(5;2),(6;1)$: 6 kết quả, xác suất $\dfrac6{36}=\dfrac16$.", lambda: P(D2(), lambda w: sum(w) == 7) == R_(1, 6))
tn(T9, 1, r"Cho biến cố $A$ có $P(A)=0{,}35$. Xác suất của biến cố đối $\overline A$ là", r"$0{,}65$", [r"$0{,}35$", r"$-0{,}35$", r"$1{,}35$"], r"$P(\overline A)=1-P(A)=0{,}65$.", lambda: 1-R_(35, 100) == R_(65, 100))
ds(T9, 2, r"Một hộp có 4 bi đỏ, 3 bi xanh và 2 bi vàng. Lấy ngẫu nhiên đồng thời 2 bi.",
   [(r"$n(\Omega)=36$.", True), (r"Xác suất lấy được 2 bi đỏ là $\dfrac16$.", True), (r"Xác suất lấy được 2 bi cùng màu là $\dfrac13$.", False), (r"Xác suất lấy được 2 bi khác màu là $\dfrac{13}{18}$.", True)],
   r"a) $C_9^2=36$: **đúng**." "\n\n" r"b) $\dfrac{C_4^2}{36}=\dfrac6{36}=\dfrac16$: **đúng**." "\n\n" r"c) $\dfrac{6+3+1}{36}=\dfrac5{18}$: **sai**." "\n\n" r"d) $1-\dfrac5{18}=\dfrac{13}{18}$: **đúng**.",
   lambda: (lambda b: (lambda s: [len(s) == 36, P(s, lambda w: b[w[0]] == b[w[1]] == "D") == R_(1, 6), P(s, lambda w: b[w[0]] == b[w[1]]) == R_(1, 3), P(s, lambda w: b[w[0]] != b[w[1]]) == R_(13, 18)])(list(combinations(range(9), 2))))("DDDDXXXVV"))
tln(T9, 2, r"Chọn ngẫu nhiên một số nguyên dương không vượt quá 50. Tính xác suất để số được chọn chia hết cho 6 (viết dưới dạng số thập phân).", "0,16", r"Các số chia hết cho 6: $6;12;\ldots;48$, có 8 số. Xác suất $\dfrac8{50}=0{,}16$.", lambda: P(range(1, 51), lambda v: v % 6 == 0))
tln(T9, 2, r"Gieo một đồng xu cân đối 4 lần. Xác suất để có đúng 2 lần xuất hiện mặt ngửa là bao nhiêu (làm tròn đến hàng phần trăm)?", "0,38", r"$n(\Omega)=2^4=16$, số kết quả có đúng 2 mặt ngửa: $C_4^2=6$. $P=\dfrac6{16}=0{,}375\approx0{,}38$.", lambda: rnd(P(product("NS", repeat=4), lambda w: w.count("N") == 2), 2))
tln(T9, 3, r"Xếp ngẫu nhiên 3 bạn nam và 3 bạn nữ thành một hàng ngang. Xác suất để nam và nữ đứng xen kẽ nhau bằng bao nhiêu?", "0,1", r"$n(\Omega)=6!=720$. Xen kẽ: nam đứng đầu hoặc nữ đứng đầu, mỗi trường hợp $3!\cdot3!=36$ cách, tổng 72. $P=\dfrac{72}{720}=0{,}1$.",
    lambda: P(permutations(range(6)), lambda p: all((p[i] < 3) != (p[i+1] < 3) for i in range(5))))
