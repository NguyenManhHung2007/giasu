# Toán 12: chương 4 (nguyên hàm, tích phân), chương 5 (đường thẳng, mặt phẳng, mặt cầu), chương 6 (xác suất có điều kiện)
from lib import *
from fig import *
from sympy import *
x, t, u = symbols("x t u", real=True)
R_ = Rational
grade(12)
T4 = "Nguyên hàm và tích phân"
T5 = "Phương pháp tọa độ trong không gian"
T6 = "Xác suất có điều kiện"
def V(*a): return Matrix(a)
I = lambda f, a, b: integrate(f, (x, a, b))

# ---------- Chương 4 ----------
tn(T4, 1, r"Họ nguyên hàm của hàm số $f(x)=3x^2+\cos x$ là",
   r"$x^3+\sin x+C$", [r"$x^3-\sin x+C$", r"$6x-\sin x+C$", r"$x^3+\cos x+C$"],
   r"$\int(3x^2+\cos x)\,dx=x^3+\sin x+C$. Kiểm tra: $(x^3+\sin x)'=3x^2+\cos x$.", lambda: diff(x**3+sin(x), x) == 3*x**2+cos(x))
tn(T4, 1, r"Cho $\displaystyle\int_1^3 f(x)\,dx=5$ và $\displaystyle\int_1^3 g(x)\,dx=-2$. Giá trị của $\displaystyle\int_1^3\left[2f(x)-3g(x)\right]dx$ bằng",
   r"$16$", [r"$4$", r"$7$", r"$12$"], r"$2\cdot5-3\cdot(-2)=16$.", lambda: 2*5-3*(-2) == 16)
tn(T4, 1, r"Cho $\displaystyle\int_0^2 f(x)\,dx=3$ và $\displaystyle\int_0^5 f(x)\,dx=10$. Khi đó $\displaystyle\int_2^5 f(x)\,dx$ bằng",
   r"$7$", [r"$13$", r"$-7$", r"$30$"], r"$\int_2^5f(x)\,dx=\int_0^5f(x)\,dx-\int_0^2f(x)\,dx=10-3=7$.", lambda: 10-3 == 7)
tn(T4, 2, r"Biết $F(x)$ là một nguyên hàm của $f(x)=e^{2x}$ và $F(0)=1$. Giá trị của $F(1)$ là",
   r"$\dfrac{e^2+1}{2}$", [r"$\dfrac{e^2}{2}$", r"$e^2$", r"$2e^2-1$"],
   r"$F(x)=\dfrac12e^{2x}+C$, $F(0)=\dfrac12+C=1\Rightarrow C=\dfrac12$. Vậy $F(1)=\dfrac{e^2+1}{2}$.", lambda: simplify(1+I(exp(2*x), 0, 1)-(E**2+1)/2) == 0)
tn(T4, 1, r"Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=f(x)$ (liên tục trên $[a;\,b]$), trục $Ox$ và hai đường thẳng $x=a$, $x=b$ ($a<b$) được tính theo công thức",
   r"$S=\displaystyle\int_a^b|f(x)|\,dx$", [r"$S=\displaystyle\int_a^bf(x)\,dx$", r"$S=\pi\displaystyle\int_a^bf^2(x)\,dx$", r"$S=\left|\displaystyle\int_a^bf(x)\,dx\right|$"],
   r"Diện tích luôn lấy giá trị tuyệt đối của hàm số **bên trong** dấu tích phân: $S=\int_a^b|f(x)|\,dx$. Lấy trị tuyệt đối ở ngoài sẽ sai khi $f(x)$ đổi dấu trên $[a;\,b]$.", True)
tn(T4, 2, r"Diện tích hình phẳng giới hạn bởi parabol $y=x^2-2x$ và đường thẳng $y=x$ (phần tô màu) bằng",
   r"$\dfrac92$", [r"$\dfrac{27}{2}$", r"$9$", r"$\dfrac94$"],
   r"Phương trình hoành độ giao điểm: $x^2-2x=x\Leftrightarrow x=0$ hoặc $x=3$." "\n\n" r"$S=\int_0^3\left[x-(x^2-2x)\right]dx=\left.\left(\dfrac{3x^2}2-\dfrac{x^3}3\right)\right|_0^3=\dfrac{27}2-9=\dfrac92$.",
   lambda: I(3*x-x**2, 0, 3) == R_(9, 2), fig=graph([(lambda t: t*t-2*t, -1.2, 3.4), (lambda t: t, -1.5, 4, ORG)], (-2, 5), (-2, 5), ticks=[3], yticks=[3], pts=[(3, 3)], fill=(lambda t: t, lambda t: t*t-2*t, 0, 3)),
   note="Parabol y=x²−2x và đường thẳng y=x cắt nhau tại x=0, x=3; tô phần giữa hai đường")
tn(T4, 2, r"Cho hình phẳng $D$ giới hạn bởi $y=\sqrt{x}$, trục $Ox$ và $x=4$. Thể tích khối tròn xoay khi quay $D$ quanh trục $Ox$ bằng",
   r"$8\pi$", [r"$8$", r"$\dfrac{16\pi}{3}$", r"$16\pi$"],
   r"$V=\pi\int_0^4\left(\sqrt x\right)^2dx=\pi\int_0^4x\,dx=\pi\cdot\dfrac{16}2=8\pi$.", lambda: I(x, 0, 4) == 8)
tn(T4, 2, r"Một vật chuyển động với vận tốc $v(t)=3t^2-6t+5$ (m/s). Quãng đường vật đi được trong 3 giây đầu tiên là",
   r"$15$ m", [r"$14$ m", r"$12$ m", r"$27$ m"],
   r"$v(t)=3(t-1)^2+2>0$ nên quãng đường $S=\int_0^3(3t^2-6t+5)\,dt=\left.(t^3-3t^2+5t)\right|_0^3=27-27+15=15$ (m).", lambda: I(3*x**2-6*x+5, 0, 3) == 15)
tn(T4, 1, r"Họ nguyên hàm của hàm số $f(x)=\dfrac{1}{2x-1}$ trên khoảng $\left(\dfrac12;\,+\infty\right)$ là",
   r"$\dfrac12\ln(2x-1)+C$", [r"$\ln(2x-1)+C$", r"$2\ln(2x-1)+C$", r"$-\dfrac{2}{(2x-1)^2}+C$"],
   r"$\int\dfrac{dx}{ax+b}=\dfrac1a\ln|ax+b|+C$ với $a=2$, và $2x-1>0$ trên khoảng đang xét.", lambda: simplify(diff(log(2*x-1)/2, x)-1/(2*x-1)) == 0)
ds(T4, 2, r"Một ô tô đang chạy với vận tốc 20 m/s thì người lái đạp phanh. Từ lúc đó ô tô chuyển động chậm dần đều với vận tốc $v(t)=20-5t$ (m/s), $t$ là thời gian tính bằng giây kể từ lúc đạp phanh.",
   [(r"Sau 4 giây kể từ lúc đạp phanh thì ô tô dừng hẳn.", True), (r"Quãng đường ô tô đi được trong 2 giây đầu sau khi đạp phanh là 30 m.", True), (r"Gia tốc của ô tô khi phanh là $5$ m/s².", False), (r"Từ lúc đạp phanh đến khi dừng hẳn, ô tô đi thêm được 40 m.", True)],
   r"a) $v(t)=0\Leftrightarrow t=4$: **đúng**." "\n\n" r"b) $\int_0^2(20-5t)\,dt=40-10=30$: **đúng**." "\n\n" r"c) $a(t)=v'(t)=-5$ m/s²: **sai**, gia tốc âm vì xe chậm dần." "\n\n" r"d) $\int_0^4(20-5t)\,dt=80-40=40$: **đúng**.",
   lambda: [solve(20-5*x) == [4], I(20-5*x, 0, 2) == 30, diff(20-5*x, x) == 5, I(20-5*x, 0, 4) == 40])
ds(T4, 3, r"Cho hàm số $f(x)=x^3-4x$ có đồ thị $(C)$. Gọi $D$ là hình phẳng giới hạn bởi $(C)$ và trục $Ox$.",
   [(r"$F(x)=\dfrac{x^4}4-2x^2+1$ là một nguyên hàm của $f(x)$.", True), (r"$\displaystyle\int_{-2}^2f(x)\,dx=0$.", True), (r"Diện tích của $D$ bằng $4$.", False), (r"$\displaystyle\int_0^2f(x)\,dx<0$.", True)],
   r"a) $F'(x)=x^3-4x=f(x)$: **đúng**." "\n\n" r"b) $f$ là hàm số lẻ nên tích phân trên đoạn đối xứng bằng 0: **đúng**." "\n\n" r"c) $S=\int_{-2}^2|x^3-4x|\,dx=2\int_0^2(4x-x^3)\,dx=2(8-4)=8$: **sai**." "\n\n" r"d) $\int_0^2(x^3-4x)\,dx=4-8=-4<0$: **đúng**.",
   lambda: (lambda f: [expand(diff(x**4/4-2*x**2+1, x)-f) == 0, I(f, -2, 2) == 0, 2*I(-f, 0, 2) == 4, I(f, 0, 2) < 0])(x**3-4*x))
ds(T4, 3, r"Tốc độ tăng dân số của một thị trấn sau $t$ năm kể từ đầu năm 2020 được ước tính bởi $P'(t)=120+40t$ (người/năm). Đầu năm 2020 thị trấn có 5000 người.",
   [(r"$P(t)=20t^2+120t+5000$.", True), (r"Đầu năm 2025 thị trấn có 6100 người.", True), (r"Trong năm 2020 dân số tăng thêm 120 người.", False), (r"Dân số thị trấn vượt 7000 người vào năm 2028.", False)],
   r"a) $P(t)=120t+20t^2+C$, $P(0)=5000$ nên $C=5000$: **đúng**." "\n\n" r"b) $P(5)=500+600+5000=6100$: **đúng**." "\n\n" r"c) $P(1)-P(0)=\int_0^1(120+40t)\,dt=140$: **sai**." "\n\n" r"d) $20t^2+120t=2000\Leftrightarrow t=-3+\sqrt{109}\approx7{,}44$, tức là trong năm 2027: **sai**.",
   lambda: (lambda P: [expand(diff(P, x)-120-40*x) == 0 and P.subs(x, 0) == 5000, P.subs(x, 5) == 6100, P.subs(x, 1)-5000 == 120, 8 <= max(solve(P-7000)) < 9])(20*x**2+120*x+5000))
tln(T4, 2, r"Biết $\displaystyle\int_1^2\frac{x^2+2x}{x^2}\,dx=a+b\ln2$ với $a,b$ là các số nguyên. Tính $a+b$.", "3",
    r"$\int_1^2\left(1+\dfrac2x\right)dx=\left.(x+2\ln x)\right|_1^2=1+2\ln2$. Vậy $a=1$, $b=2$, $a+b=3$.", lambda: 3 if simplify(I((x**2+2*x)/x**2, 1, 2)-1-2*log(2)) == 0 else 0)
tln(T4, 3, r"Một chiếc cổng hình parabol cao 8 m, hai chân cổng cách nhau 6 m. Diện tích phần bên trong cổng là bao nhiêu mét vuông?", "32",
    r"Chọn trục $Ox$ trùng mặt đất, gốc $O$ ở chính giữa hai chân cổng. Parabol có đỉnh $(0;\,8)$ và đi qua $(\pm3;\,0)$: $y=8-\dfrac89x^2$." "\n\n" r"$S=\int_{-3}^3\left(8-\dfrac89x^2\right)dx=48-16=32$ (m²).",
    lambda: I(8-R_(8, 9)*x**2, -3, 3), fig=graph([(lambda t: 8-8*t*t/9, -3, 3)], (-4.5, 4.5), (-1.2, 9), 24, ticks=[-3, 3], yticks=[8], fill=(lambda t: 8-8*t*t/9, lambda t: 0, -3, 3)), note="Parabol đỉnh (0;8), cắt trục Ox tại −3 và 3")
tln(T4, 3, r"Một bình hoa có dạng khối tròn xoay tạo thành khi quay hình phẳng giới hạn bởi $y=\sqrt{x+1}$, trục $Ox$, $x=0$ và $x=8$ quanh trục $Ox$ (đơn vị trên trục là đề-xi-mét, bỏ qua độ dày). Thể tích của bình là bao nhiêu đề-xi-mét khối (làm tròn đến hàng đơn vị)?", "126",
    r"$V=\pi\int_0^8(x+1)\,dx=\pi\left.\left(\dfrac{x^2}2+x\right)\right|_0^8=40\pi\approx126$ (dm³).", lambda: rnd(pi*I(x+1, 0, 8)))
tln(T4, 2, r"Tính diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=x^2-4x+3$, trục $Ox$ và hai đường thẳng $x=0$, $x=3$ (làm tròn đến hàng phần trăm).", "2,67",
    r"$x^2-4x+3=0\Leftrightarrow x=1$ hoặc $x=3$. Hàm số dương trên $(0;\,1)$, âm trên $(1;\,3)$." "\n\n" r"$S=\int_0^1(x^2-4x+3)\,dx-\int_1^3(x^2-4x+3)\,dx=\dfrac43+\dfrac43=\dfrac83\approx2{,}67$.",
    lambda: rnd(I(x**2-4*x+3, 0, 1)-I(x**2-4*x+3, 1, 3), 2))
tln(T4, 3, r"Cắt một vật thể bởi các mặt phẳng vuông góc với trục $Ox$. Mặt phẳng đi qua điểm có hoành độ $x$ ($0\le x\le3$) cắt vật thể theo thiết diện là hình vuông cạnh $\sqrt{9-x^2}$. Tính thể tích của vật thể.", "18",
    r"$S(x)=9-x^2$. $V=\int_0^3(9-x^2)\,dx=27-9=18$. Ở đây không nhân $\pi$ vì thiết diện là hình vuông, không phải hình tròn.", lambda: I(9-x**2, 0, 3))

# ---------- Chương 5 ----------
tn(T5, 1, r"Trong không gian $Oxyz$, một vectơ pháp tuyến của mặt phẳng $(P)\colon 2x-3y+z-5=0$ là",
   r"$\vec n=(2;\,-3;\,1)$", [r"$\vec n=(2;\,3;\,1)$", r"$\vec n=(-3;\,1;\,-5)$", r"$\vec n=(2;\,-3;\,-5)$"],
   r"Mặt phẳng $Ax+By+Cz+D=0$ có vectơ pháp tuyến $(A;\,B;\,C)$.", True)
tn(T5, 1, r"Trong không gian $Oxyz$, đường thẳng $d\colon\dfrac{x-1}{2}=\dfrac{y+2}{-1}=\dfrac{z}{3}$ đi qua điểm nào dưới đây?",
   r"$M(1;\,-2;\,0)$", [r"$N(-1;\,2;\,0)$", r"$P(2;\,-1;\,3)$", r"$Q(1;\,2;\,0)$"],
   r"Thay $x=1$, $y=-2$, $z=0$ được ba tỉ số cùng bằng 0. Bộ $(2;\,-1;\,3)$ là vectơ chỉ phương, không phải điểm thuộc $d$.", True)
tn(T5, 1, r"Trong không gian $Oxyz$, mặt cầu $(S)\colon x^2+y^2+z^2-2x+4y-6z-2=0$ có tâm $I$ và bán kính $R$ là",
   r"$I(1;\,-2;\,3)$, $R=4$", [r"$I(-1;\,2;\,-3)$, $R=4$", r"$I(1;\,-2;\,3)$, $R=16$", r"$I(1;\,-2;\,3)$, $R=2\sqrt3$"],
   r"$a=1$, $b=-2$, $c=3$, $d=-2$. $R=\sqrt{1+4+9-(-2)}=\sqrt{16}=4$.", lambda: sqrt(1+4+9+2) == 4)
tn(T5, 1, r"Trong không gian $Oxyz$, khoảng cách từ điểm $A(1;\,2;\,-1)$ đến mặt phẳng $(P)\colon 2x-y+2z+5=0$ bằng",
   r"$1$", [r"$3$", r"$\dfrac{11}{3}$", r"$\dfrac13$"],
   r"$d(A,(P))=\dfrac{|2\cdot1-2+2\cdot(-1)+5|}{\sqrt{4+1+4}}=\dfrac33=1$.", lambda: Abs(2-2-2+5)/sqrt(9) == 1)
tn(T5, 2, r"Trong không gian $Oxyz$, mặt phẳng đi qua ba điểm $A(1;\,0;\,0)$, $B(0;\,2;\,0)$, $C(0;\,0;\,3)$ có phương trình là",
   r"$6x+3y+2z-6=0$", [r"$x+2y+3z-1=0$", r"$6x+3y+2z=0$", r"$x+2y+3z-6=0$"],
   r"Phương trình theo đoạn chắn: $\dfrac x1+\dfrac y2+\dfrac z3=1\Leftrightarrow 6x+3y+2z-6=0$.", lambda: all(6*a+3*b+2*c == 6 for a, b, c in [(1, 0, 0), (0, 2, 0), (0, 0, 3)]))
tn(T5, 2, r"Trong không gian $Oxyz$, đường thẳng đi qua $A(2;\,-1;\,3)$ và vuông góc với mặt phẳng $(P)\colon x-2y+4z+1=0$ có phương trình tham số là",
   r"$\begin{cases}x=2+t\\y=-1-2t\\z=3+4t\end{cases}$", [r"$\begin{cases}x=1+2t\\y=-2-t\\z=4+3t\end{cases}$", r"$\begin{cases}x=2+t\\y=-1+2t\\z=3+4t\end{cases}$", r"$\begin{cases}x=-2+t\\y=1-2t\\z=-3+4t\end{cases}$"],
   r"Đường thẳng vuông góc với $(P)$ nhận vectơ pháp tuyến $\vec n=(1;\,-2;\,4)$ làm vectơ chỉ phương và đi qua $A(2;\,-1;\,3)$.", True)
tn(T5, 2, r"Trong không gian $Oxyz$, côsin của góc giữa hai mặt phẳng $(P)\colon x+2y-2z+1=0$ và $(Q)\colon 2x-2y-z+3=0$ bằng",
   r"$0$", [r"$\dfrac49$", r"$1$", r"$\dfrac89$"],
   r"$\cos\left((P),(Q)\right)=\dfrac{|1\cdot2+2\cdot(-2)+(-2)\cdot(-1)|}{3\cdot3}=\dfrac{|2-4+2|}9=0$: hai mặt phẳng vuông góc.", lambda: V(1, 2, -2).dot(V(2, -2, -1)) == 0)
tn(T5, 2, r"Trong không gian $Oxyz$, mặt cầu tâm $I(1;\,2;\,-1)$ và tiếp xúc với mặt phẳng $(P)\colon x-2y-2z-8=0$ có phương trình là",
   r"$(x-1)^2+(y-2)^2+(z+1)^2=9$", [r"$(x-1)^2+(y-2)^2+(z+1)^2=3$", r"$(x+1)^2+(y+2)^2+(z-1)^2=9$", r"$(x-1)^2+(y-2)^2+(z+1)^2=81$"],
   r"$R=d(I,(P))=\dfrac{|1-4+2-8|}{3}=3$. Phương trình: $(x-1)^2+(y-2)^2+(z+1)^2=9$.", lambda: Abs(1-4+2-8)/sqrt(9) == 3)
ds(T5, 2, r"Trong không gian $Oxyz$, cho điểm $A(1;\,1;\,2)$, đường thẳng $d\colon\dfrac{x-3}{1}=\dfrac{y}{2}=\dfrac{z-1}{-2}$ và mặt phẳng $(P)\colon 2x+y+2z-4=0$.",
   [(r"$\vec u=(1;\,2;\,-2)$ là một vectơ chỉ phương của $d$.", True), (r"Đường thẳng $d$ song song với mặt phẳng $(P)$.", True), (r"Khoảng cách từ $A$ đến $(P)$ bằng $1$.", True), (r"Mặt phẳng đi qua $A$ và vuông góc với $d$ có phương trình $x+2y-2z-1=0$.", False)],
   r"a) **Đúng**, đọc từ mẫu số của phương trình chính tắc." "\n\n" r"b) $\vec u\cdot\vec n=2+2-4=0$ và điểm $M(3;\,0;\,1)\in d$ có $6+0+2-4=4\ne0$ nên $d\parallel(P)$: **đúng**." "\n\n" r"c) $d(A,(P))=\dfrac{|2+1+4-4|}3=1$: **đúng**." "\n\n" r"d) Mặt phẳng cần tìm: $(x-1)+2(y-1)-2(z-2)=0\Leftrightarrow x+2y-2z+1=0$: **sai**.",
   lambda: [True, V(1, 2, -2).dot(V(2, 1, 2)) == 0 and 2*3+0+2-4 != 0, R_(Abs(2+1+4-4), 3) == 1, 1+2-4-1 == 0])
ds(T5, 3, r"Trong không gian $Oxyz$ (mỗi đơn vị là 1 km), một trạm radar đặt tại $O$ phát hiện được vật thể trong phạm vi 10 km. Một máy bay bay thẳng, đều theo hướng $\vec u=(-2;\,-1;\,0)$. Lúc bắt đầu theo dõi máy bay ở $A(14;\,7;\,6)$.",
   [(r"Đường bay của máy bay có phương trình tham số $x=14-2t$, $y=7-t$, $z=6$.", True), (r"Máy bay luôn bay ở độ cao 6 km.", True), (r"Lúc bắt đầu theo dõi, máy bay đã nằm trong vùng phát hiện của radar.", False), (r"Khoảng cách ngắn nhất giữa máy bay và trạm radar là 6 km.", True)],
   r"a) **Đúng**, đường thẳng qua $A$ với vectơ chỉ phương $\vec u$." "\n\n" r"b) $z=6$ không đổi: **đúng**." "\n\n" r"c) $OA=\sqrt{196+49+36}=\sqrt{281}\approx16{,}8>10$: **sai**." "\n\n" r"d) $OM^2=(14-2t)^2+(7-t)^2+36=5(7-t)^2+36\ge36$, dấu bằng khi $t=7$. Khoảng cách ngắn nhất là 6 km: **đúng**.",
   lambda: [True, True, 14**2+7**2+36 < 100, minimum((14-2*x)**2+(7-x)**2+36, x, Interval(0, oo)) == 36])
ds(T5, 3, r"Trong không gian $Oxyz$, cho mặt cầu $(S)\colon(x-2)^2+(y+1)^2+(z-3)^2=25$ và mặt phẳng $(P)\colon 2x-2y+z+c=0$ ($c$ là tham số).",
   [(r"Tâm của $(S)$ là $I(2;\,-1;\,3)$.", True), (r"Khi $c=0$, khoảng cách từ tâm $I$ đến $(P)$ bằng $3$.", True), (r"Khi $c=0$, $(P)$ cắt $(S)$ theo một đường tròn bán kính $4$.", True), (r"Có đúng một giá trị của $c$ để $(P)$ tiếp xúc với $(S)$.", False)],
   r"a) **Đúng**." "\n\n" r"b) $d(I,(P))=\dfrac{|4+2+3|}3=3$: **đúng**." "\n\n" r"c) $r=\sqrt{R^2-d^2}=\sqrt{25-9}=4$: **đúng**." "\n\n" r"d) Tiếp xúc khi $\dfrac{|9+c|}3=5\Leftrightarrow c=6$ hoặc $c=-24$: có hai giá trị, **sai**.",
   lambda: [True, R_(9, 3) == 3, sqrt(25-9) == 4, len(solve(Abs(9+x)-15)) == 1])
tln(T5, 2, r"Trong không gian $Oxyz$, đường thẳng $d\colon\begin{cases}x=1+t\\y=2-t\\z=3+2t\end{cases}$ cắt mặt phẳng $(P)\colon x+y+z-10=0$ tại điểm có cao độ bằng bao nhiêu?", "7",
    r"Thay vào $(P)$: $(1+t)+(2-t)+(3+2t)-10=0\Leftrightarrow 2t=4\Leftrightarrow t=2$. Cao độ $z=3+2\cdot2=7$.", lambda: 3+2*solve(1+x+2-x+3+2*x-10)[0])
tln(T5, 2, r"Trong không gian $Oxyz$, tính góc (đơn vị độ, làm tròn đến hàng đơn vị) giữa đường thẳng $d\colon\dfrac{x}{1}=\dfrac{y-1}{2}=\dfrac{z}{2}$ và mặt phẳng $(Oxy)$.", "42",
    r"$\vec u=(1;\,2;\,2)$, $(Oxy)$ có vectơ pháp tuyến $\vec k=(0;\,0;\,1)$. $\sin\varphi=\dfrac{|\vec u\cdot\vec k|}{|\vec u||\vec k|}=\dfrac23\Rightarrow\varphi\approx42^\circ$.", lambda: rnd(asin(R_(2, 3))*180/pi))
tln(T5, 3, r"Trong không gian $Oxyz$, cho hai điểm $A(1;\,2;\,3)$ và $B(3;\,4;\,1)$. Điểm $M$ thay đổi trên mặt phẳng $(Oxy)$. Giá trị nhỏ nhất của $MA^2+MB^2$ bằng bao nhiêu?", "14",
    r"Gọi $I(2;\,3;\,2)$ là trung điểm $AB$. $MA^2+MB^2=2MI^2+\dfrac{AB^2}2$ với $AB^2=4+4+4=12$." "\n\n" r"$MI$ nhỏ nhất bằng $d(I,(Oxy))=2$. Vậy giá trị nhỏ nhất là $2\cdot4+6=14$.",
    lambda: 2*4+R_(12, 2))
tln(T5, 3, r"Trong không gian $Oxyz$ (đơn vị mét), một mái nhà phẳng đi qua ba điểm $A(0;\,0;\,4)$, $B(6;\,0;\,4)$, $C(0;\,8;\,10)$. Mặt đất là mặt phẳng $(Oxy)$. Góc giữa mái nhà và mặt đất bằng bao nhiêu độ (làm tròn đến hàng đơn vị)?", "37",
    r"$\overrightarrow{AB}=(6;\,0;\,0)$, $\overrightarrow{AC}=(0;\,8;\,6)$, $\left[\overrightarrow{AB},\overrightarrow{AC}\right]=(0;\,-36;\,48)$, chọn $\vec n=(0;\,-3;\,4)$." "\n\n" r"$\cos\varphi=\dfrac{|4|}{5}=0{,}8\Rightarrow\varphi\approx37^\circ$.",
    lambda: rnd(acos(V(6, 0, 0).cross(V(0, 8, 6))[2]/V(6, 0, 0).cross(V(0, 8, 6)).norm())*180/pi))
tln(T5, 2, r"Trong không gian $Oxyz$, tính khoảng cách giữa hai mặt phẳng song song $(P)\colon x+2y+2z-10=0$ và $(Q)\colon x+2y+2z+5=0$.", "5",
    r"Lấy $M(10;\,0;\,0)\in(P)$. $d((P),(Q))=d(M,(Q))=\dfrac{|10+5|}3=5$.", lambda: R_(15, 3))

# ---------- Chương 6 ----------
tn(T6, 1, r"Cho hai biến cố $A$ và $B$ với $P(B)=0{,}4$ và $P(AB)=0{,}1$. Xác suất $P(A\mid B)$ bằng",
   r"$0{,}25$", [r"$0{,}04$", r"$0{,}5$", r"$0{,}3$"], r"$P(A\mid B)=\dfrac{P(AB)}{P(B)}=\dfrac{0{,}1}{0{,}4}=0{,}25$.", lambda: R_(1, 10)/R_(4, 10) == R_(1, 4))
tn(T6, 1, r"Cho hai biến cố độc lập $A$, $B$ với $P(A)=0{,}3$ và $P(B)=0{,}7$. Khi đó $P(A\mid B)$ bằng",
   r"$0{,}3$", [r"$0{,}21$", r"$0{,}7$", r"$\dfrac37$"], r"$A$, $B$ độc lập nên việc $B$ xảy ra không ảnh hưởng tới $A$: $P(A\mid B)=P(A)=0{,}3$.", True)
tn(T6, 2, r"Gieo một con xúc xắc cân đối. Biết rằng số chấm xuất hiện là số chẵn, xác suất để số chấm đó lớn hơn 3 bằng",
   r"$\dfrac23$", [r"$\dfrac12$", r"$\dfrac13$", r"$\dfrac56$"], r"Khi biết số chấm chẵn, chỉ còn 3 khả năng 2; 4; 6. Có 2 khả năng lớn hơn 3 là 4 và 6. Xác suất là $\dfrac23$.", lambda: R_(len([i for i in (2, 4, 6) if i > 3]), 3) == R_(2, 3))
tn(T6, 2, r"Cho $P(A)=0{,}6$, $P(B\mid A)=0{,}5$, $P(B\mid\overline A)=0{,}2$. Xác suất $P(B)$ bằng",
   r"$0{,}38$", [r"$0{,}7$", r"$0{,}3$", r"$0{,}35$"], r"Công thức xác suất toàn phần: $P(B)=P(A)P(B\mid A)+P(\overline A)P(B\mid\overline A)=0{,}6\cdot0{,}5+0{,}4\cdot0{,}2=0{,}38$.", lambda: R_(6, 10)*R_(5, 10)+R_(4, 10)*R_(2, 10) == R_(38, 100))
tn(T6, 2, r"Một hộp có 5 bi đỏ và 3 bi xanh. Lấy lần lượt hai viên bi, không trả lại. Biết viên thứ nhất màu đỏ, xác suất viên thứ hai cũng màu đỏ là",
   r"$\dfrac47$", [r"$\dfrac58$", r"$\dfrac5{14}$", r"$\dfrac12$"], r"Sau khi lấy 1 bi đỏ, hộp còn 7 viên trong đó có 4 bi đỏ. Xác suất là $\dfrac47$. Số $\dfrac5{14}$ là xác suất cả hai viên cùng đỏ, không phải xác suất có điều kiện.", lambda: R_(4, 7)*R_(5, 8) == R_(5, 14))
tn(T6, 3, r"Một xưởng có hai máy. Máy I làm ra 60% số sản phẩm với tỉ lệ phế phẩm 2%, máy II làm ra 40% số sản phẩm với tỉ lệ phế phẩm 3%. Lấy ngẫu nhiên một sản phẩm thấy đó là phế phẩm. Xác suất sản phẩm đó do máy I làm ra là",
   r"$0{,}5$", [r"$0{,}6$", r"$0{,}012$", r"$0{,}4$"], r"$P(\text{phế phẩm})=0{,}6\cdot0{,}02+0{,}4\cdot0{,}03=0{,}024$." "\n\n" r"Công thức Bayes: $\dfrac{0{,}6\cdot0{,}02}{0{,}024}=0{,}5$.", lambda: R_(12, 1000)/R_(24, 1000) == R_(1, 2))
ds(T6, 2, r"Trong một trường THPT, 55% học sinh là nữ. Tỉ lệ học sinh tham gia câu lạc bộ thể thao trong số nữ là 30%, trong số nam là 60%. Chọn ngẫu nhiên một học sinh. Gọi $A$ là biến cố chọn được học sinh nữ, $B$ là biến cố chọn được học sinh tham gia câu lạc bộ thể thao.",
   [(r"$P(\overline A)=0{,}45$.", True), (r"$P(B\mid\overline A)=0{,}3$.", False), (r"$P(B)=0{,}435$.", True), (r"Biết học sinh được chọn có tham gia câu lạc bộ thể thao, xác suất đó là học sinh nữ lớn hơn $0{,}5$.", False)],
   r"a) $1-0{,}55=0{,}45$: **đúng**." "\n\n" r"b) $P(B\mid\overline A)$ là tỉ lệ trong số nam, bằng $0{,}6$: **sai**." "\n\n" r"c) $P(B)=0{,}55\cdot0{,}3+0{,}45\cdot0{,}6=0{,}165+0{,}27=0{,}435$: **đúng**." "\n\n" r"d) $P(A\mid B)=\dfrac{0{,}165}{0{,}435}\approx0{,}38<0{,}5$: **sai**.",
   lambda: (lambda pb: [1-R_(55, 100) == R_(45, 100), R_(6, 10) == R_(3, 10), pb == R_(435, 1000), R_(165, 1000)/pb > R_(1, 2)])(R_(55, 100)*R_(3, 10)+R_(45, 100)*R_(6, 10)))
ds(T6, 3, r"Một bệnh có tỉ lệ mắc trong cộng đồng là 1%. Một xét nghiệm cho kết quả dương tính với 95% người mắc bệnh và 4% người không mắc bệnh. Chọn ngẫu nhiên một người làm xét nghiệm.",
   [(r"Xác suất người đó không mắc bệnh là $0{,}99$.", True), (r"Xác suất người đó mắc bệnh và có kết quả dương tính là $0{,}0095$.", True), (r"Xác suất người đó có kết quả dương tính là $0{,}0491$.", True), (r"Nếu kết quả dương tính thì xác suất người đó thực sự mắc bệnh lớn hơn $50\%$.", False)],
   r"a) $1-0{,}01=0{,}99$: **đúng**." "\n\n" r"b) $0{,}01\cdot0{,}95=0{,}0095$: **đúng**." "\n\n" r"c) $0{,}0095+0{,}99\cdot0{,}04=0{,}0095+0{,}0396=0{,}0491$: **đúng**." "\n\n" r"d) $\dfrac{0{,}0095}{0{,}0491}\approx19{,}3\%$: **sai**. Bệnh hiếm nên phần lớn người dương tính lại là người không mắc bệnh.",
   lambda: (lambda a, b: [True, a == R_(95, 10000), a+b == R_(491, 10000), a/(a+b) > R_(1, 2)])(R_(1, 100)*R_(95, 100), R_(99, 100)*R_(4, 100)))
ds(T6, 3, r"Có hai hộp bút. Hộp I có 6 bút xanh và 4 bút đen, hộp II có 3 bút xanh và 7 bút đen. Gieo một con xúc xắc cân đối: nếu ra mặt 1 hoặc 2 chấm thì chọn hộp I, ngược lại chọn hộp II. Từ hộp được chọn lấy ngẫu nhiên một bút.",
   [(r"Xác suất chọn hộp I là $\dfrac13$.", True), (r"Nếu đã chọn hộp II thì xác suất lấy được bút xanh là $0{,}3$.", True), (r"Xác suất lấy được bút xanh là $0{,}45$.", False), (r"Biết lấy được bút xanh, xác suất bút đó thuộc hộp I bằng $0{,}5$.", True)],
   r"a) $\dfrac26=\dfrac13$: **đúng**." "\n\n" r"b) $\dfrac3{10}=0{,}3$: **đúng**." "\n\n" r"c) $\dfrac13\cdot0{,}6+\dfrac23\cdot0{,}3=0{,}2+0{,}2=0{,}4$: **sai**." "\n\n" r"d) $\dfrac{0{,}2}{0{,}4}=0{,}5$: **đúng**.",
   lambda: (lambda p: [R_(2, 6) == R_(1, 3), True, p == R_(45, 100), R_(1, 3)*R_(6, 10)/p == R_(1, 2)])(R_(1, 3)*R_(6, 10)+R_(2, 3)*R_(3, 10)))
tln(T6, 2, r"Một lớp có 40 học sinh, trong đó 25 em thích bóng đá, 18 em thích cầu lông và 10 em thích cả hai môn. Chọn ngẫu nhiên một em trong lớp. Biết em đó thích bóng đá, xác suất em đó cũng thích cầu lông là bao nhiêu?", "0,4",
    r"$P=\dfrac{n(\text{cả hai})}{n(\text{bóng đá})}=\dfrac{10}{25}=0{,}4$.", lambda: R_(10, 25))
tln(T6, 3, r"Hộp thư của Lan tự lọc thư rác. Có 30% số thư gửi đến là thư rác. Bộ lọc chặn đúng 90% số thư rác nhưng cũng chặn nhầm 5% số thư thường. Một bức thư bị chặn, xác suất để đó thực sự là thư rác là bao nhiêu (làm tròn đến hàng phần trăm)?", "0,89",
    r"$P(\text{bị chặn})=0{,}3\cdot0{,}9+0{,}7\cdot0{,}05=0{,}27+0{,}035=0{,}305$." "\n\n" r"$P(\text{rác}\mid\text{bị chặn})=\dfrac{0{,}27}{0{,}305}\approx0{,}89$.", lambda: rnd(R_(27, 100)/(R_(27, 100)+R_(35, 1000)), 2))
tln(T6, 3, r"Hai xạ thủ cùng bắn một mục tiêu, mỗi người bắn một viên. Xác suất bắn trúng của người thứ nhất là $0{,}8$, của người thứ hai là $0{,}5$, hai người bắn độc lập. Biết có đúng một viên trúng, xác suất viên đó của người thứ nhất là bao nhiêu?", "0,8",
    r"$P(\text{đúng một viên trúng})=0{,}8\cdot0{,}5+0{,}2\cdot0{,}5=0{,}5$." "\n\n" r"$P=\dfrac{0{,}8\cdot0{,}5}{0{,}5}=0{,}8$.", lambda: R_(4, 10)/R_(5, 10))
tln(T6, 2, r"Từ một bộ bài 52 lá, rút lần lượt hai lá, không trả lại. Xác suất để cả hai lá đều là át, viết dưới dạng $\dfrac1n$ với $n$ nguyên dương. Tìm $n$.", "221",
    r"$P=\dfrac4{52}\cdot\dfrac3{51}=\dfrac1{13}\cdot\dfrac1{17}=\dfrac1{221}$. Vậy $n=221$.", lambda: 1/(R_(4, 52)*R_(3, 51)))
