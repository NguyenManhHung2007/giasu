# Toán 12: chương 1 (khảo sát hàm số), chương 2 (vectơ, tọa độ trong không gian), chương 3 (độ phân tán)
from lib import *
from fig import *
from sympy import *
x, t = symbols("x t", real=True)
R_ = Rational
grade(12)
T1 = "Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số"
T2 = "Vectơ và hệ trục tọa độ trong không gian"
T3 = "Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm"

# ---------- Chương 1 ----------
tn(T1, 1, r"Cho hàm số $y=f(x)$ có bảng biến thiên như hình vẽ. Hàm số đã cho đồng biến trên khoảng nào dưới đây?",
   r"$(3;\,+\infty)$", [r"$(-1;\,3)$", r"$(-\infty;\,5)$", r"$(-27;\,5)$"],
   r"Trên khoảng $(3;\,+\infty)$ có $y'>0$ nên hàm số đồng biến. Khoảng đồng biến đọc ở dòng $x$, không đọc ở dòng $y$.",
   lambda: solve(diff(x**3-3*x**2-9*x, x)) == [-1, 3], fig=bbt(["-∞","-1","3","+∞"], ["+","0","-","0","+"], ["-∞","5","-27","+∞"]),
   note="Bảng biến thiên: y' dương trên (−∞;−1) và (3;+∞), âm trên (−1;3); y tăng từ −∞ lên 5 tại x=−1, giảm xuống −27 tại x=3, tăng lên +∞")
tn(T1, 1, r"Cho hàm số $y=f(x)$ có bảng biến thiên như hình vẽ. Giá trị cực tiểu của hàm số bằng",
   r"$-4$", [r"$1$", r"$-1$", r"$0$"],
   r"Đạo hàm đổi dấu từ âm sang dương khi qua $x=1$ nên $x_{CT}=1$ và giá trị cực tiểu là $y_{CT}=-4$. Điểm cực tiểu là $x=1$, còn giá trị cực tiểu là $-4$.",
   lambda: (x**3-3*x-2).subs(x, 1) == -4, fig=bbt(["-∞","-1","1","+∞"], ["+","0","-","0","+"], ["-∞","0","-4","+∞"]),
   note="Bảng biến thiên: y' dương, bằng 0 tại −1, âm, bằng 0 tại 1, dương; y từ −∞ lên 0 tại −1, xuống −4 tại 1, lên +∞")
tn(T1, 1, r"Đường tiệm cận ngang của đồ thị hàm số $y=\dfrac{3x-1}{x+2}$ có phương trình là",
   r"$y=3$", [r"$x=-2$", r"$y=-2$", r"$x=3$"],
   r"Có $\lim\limits_{x\to\pm\infty}\dfrac{3x-1}{x+2}=3$ nên tiệm cận ngang là đường thẳng $y=3$. Đường $x=-2$ là tiệm cận đứng.",
   lambda: limit((3*x-1)/(x+2), x, oo) == 3)
tn(T1, 2, r"Tiệm cận xiên của đồ thị hàm số $y=\dfrac{x^2-3x+4}{x-1}$ là đường thẳng",
   r"$y=x-2$", [r"$y=x-3$", r"$y=x+2$", r"$y=x-1$"],
   r"Chia đa thức: $\dfrac{x^2-3x+4}{x-1}=x-2+\dfrac{2}{x-1}$." "\n\n" r"Vì $\lim\limits_{x\to\pm\infty}\left[y-(x-2)\right]=\lim\limits_{x\to\pm\infty}\dfrac{2}{x-1}=0$ nên tiệm cận xiên là $y=x-2$.",
   lambda: limit((x**2-3*x+4)/(x-1)-(x-2), x, oo) == 0)
tn(T1, 1, r"Giá trị lớn nhất của hàm số $f(x)=x^3-3x+2$ trên đoạn $[0;\,2]$ bằng",
   r"$4$", [r"$2$", r"$0$", r"$6$"],
   r"$f'(x)=3x^2-3=0\Leftrightarrow x=\pm1$, chỉ $x=1\in(0;\,2)$." "\n\n" r"$f(0)=2$, $f(1)=0$, $f(2)=4$. Vậy $\max\limits_{[0;\,2]}f(x)=4$ khi $x=2$.",
   lambda: maximum(x**3-3*x+2, x, Interval(0, 2)) == 4)
tn(T1, 1, r"Đường cong trong hình vẽ là đồ thị của hàm số nào dưới đây?",
   r"$y=x^3-3x+1$", [r"$y=-x^3+3x+1$", r"$y=x^3-3x^2+1$", r"$y=x^3+3x+1$"],
   r"Nhánh cuối bên phải đi lên nên hệ số $a>0$, loại $y=-x^3+3x+1$. Đồ thị có hai điểm cực trị $x=\pm1$; $y=x^3+3x+1$ không có cực trị, còn $y=x^3-3x^2+1$ có cực trị tại $x=0$ và $x=2$. Vậy hàm số là $y=x^3-3x+1$.",
   lambda: solve(diff(x**3-3*x+1, x)) == [-1, 1], fig=graph([(lambda t: t**3-3*t+1, -2.3, 2.3)], (-3, 3), (-3, 4.5), ticks=[-1, 1], yticks=[3, -1], pts=[(-1, 3), (1, -1)]),
   note="Đồ thị hàm bậc ba có cực đại (−1;3), cực tiểu (1;−1), đi lên ở bên phải")
tn(T1, 1, r"Cho hàm số $y=\dfrac{ax+b}{cx+d}$ có đồ thị như hình vẽ. Tâm đối xứng của đồ thị là điểm",
   r"$(1;\,2)$", [r"$(2;\,1)$", r"$(-1;\,2)$", r"$(1;\,-2)$"],
   r"Đồ thị có tiệm cận đứng $x=1$ và tiệm cận ngang $y=2$. Giao điểm hai tiệm cận $I(1;\,2)$ là tâm đối xứng.",
   lambda: limit((2*x+1)/(x-1), x, oo) == 2, fig=graph([(lambda t: (2*t+1)/(t-1), -4, 6)], (-4, 6), (-4, 7), 26, ticks=[1], yticks=[2], asym=[("x", 1), ("y", 2)]),
   note="Đồ thị hàm phân thức bậc nhất trên bậc nhất có tiệm cận đứng x=1, tiệm cận ngang y=2")
tn(T1, 2, r"Cho hàm số $f(x)$ có đạo hàm $f'(x)=x(x-1)^2(x+2)^3$ với mọi $x\in\mathbb{R}$. Số điểm cực trị của hàm số là",
   r"$2$", [r"$3$", r"$1$", r"$6$"],
   r"$f'(x)=0$ có nghiệm $x=0$ (bội 1), $x=1$ (bội 2), $x=-2$ (bội 3). Đạo hàm chỉ đổi dấu khi qua nghiệm bội lẻ là $x=0$ và $x=-2$. Vậy hàm số có 2 điểm cực trị.",
   lambda: sum(1 for r, m in roots(Poly(x*(x-1)**2*(x+2)**3, x)).items() if m % 2) == 2)
tn(T1, 2, r"Cho hàm số $y=x^3-3mx^2+3x+1$ ($m$ là tham số). Tất cả các giá trị của $m$ để hàm số đồng biến trên $\mathbb{R}$ là",
   r"$-1\le m\le 1$", [r"$-1<m<1$", r"$m\le -1$ hoặc $m\ge 1$", r"$m\ge 1$"],
   r"$y'=3x^2-6mx+3$. Hàm số đồng biến trên $\mathbb{R}$ khi $y'\ge 0$ với mọi $x$, tức là $\Delta'=9m^2-9\le 0\Leftrightarrow -1\le m\le 1$." "\n\n" r"Khi $m=\pm1$, $y'$ chỉ bằng 0 tại một điểm nên hàm số vẫn đồng biến.",
   lambda: solveset(9*t**2-9 <= 0, t, S.Reals) == Interval(-1, 1))
tn(T1, 2, r"Giá trị nhỏ nhất của hàm số $y=x+\dfrac{4}{x}$ trên khoảng $(0;\,+\infty)$ bằng",
   r"$4$", [r"$2$", r"$5$", r"$8$"],
   r"$y'=1-\dfrac{4}{x^2}=0\Leftrightarrow x=2$ (vì $x>0$). $y'<0$ trên $(0;\,2)$ và $y'>0$ trên $(2;\,+\infty)$ nên $\min y=y(2)=4$.",
   lambda: (x+4/x).subs(x, 2) == 4)
ds(T1, 2, r"Cho hàm số $f(x)=\dfrac{x^2-2x+4}{x-2}$.",
   [(r"Tập xác định của hàm số là $\mathbb{R}\setminus\{2\}$.", True),
    (r"$f'(x)=\dfrac{x^2-4x}{(x-2)^2}$ với mọi $x\ne 2$.", True),
    (r"Giá trị cực đại của hàm số lớn hơn giá trị cực tiểu của hàm số.", False),
    (r"Tiệm cận xiên của đồ thị hàm số đi qua điểm $M(3;\,3)$.", True)],
   r"a) Mẫu khác 0 khi $x\ne2$: **đúng**." "\n\n" r"b) $f'(x)=\dfrac{(2x-2)(x-2)-(x^2-2x+4)}{(x-2)^2}=\dfrac{x^2-4x}{(x-2)^2}$: **đúng**." "\n\n" r"c) $f'(x)=0\Leftrightarrow x=0$ hoặc $x=4$. Hàm số đạt cực đại tại $x=0$ với $f(0)=-2$, đạt cực tiểu tại $x=4$ với $f(4)=6$. Giá trị cực đại nhỏ hơn giá trị cực tiểu: **sai**." "\n\n" r"d) $f(x)=x+\dfrac{4}{x-2}$ nên tiệm cận xiên là $y=x$, đường này đi qua $M(3;\,3)$: **đúng**.",
   lambda: (lambda f: [True, simplify(diff(f, x)-(x**2-4*x)/(x-2)**2) == 0, f.subs(x, 0) > f.subs(x, 4), limit(f-x, x, oo) == 0])((x**2-2*x+4)/(x-2)))
ds(T1, 3, r"Một công ty bán máy tính bảng. Nếu giá bán là $p$ triệu đồng một chiếc ($5\le p\le 15$) thì mỗi tháng bán được $300-20p$ chiếc. Chi phí mua vào là 4 triệu đồng một chiếc. Gọi $L(p)$ (triệu đồng) là lợi nhuận mỗi tháng.",
   [(r"Khi giá bán là 10 triệu đồng một chiếc, mỗi tháng công ty bán được 100 chiếc.", True),
    (r"$L(p)=-20p^2+380p-1200$.", True),
    (r"Hàm số $L(p)$ đồng biến trên khoảng $(5;\,10)$.", False),
    (r"Lợi nhuận mỗi tháng lớn nhất là 605 triệu đồng.", True)],
   r"a) $300-20\cdot10=100$: **đúng**." "\n\n" r"b) $L(p)=(p-4)(300-20p)=-20p^2+380p-1200$: **đúng**." "\n\n" r"c) $L'(p)=-40p+380=0\Leftrightarrow p=9{,}5$. $L'(p)<0$ khi $p>9{,}5$ nên trên $(9{,}5;\,10)$ hàm số nghịch biến: **sai**." "\n\n" r"d) $L(9{,}5)=5{,}5\cdot110=605$: **đúng**.",
   lambda: (lambda L: [300-200 == 100, expand(L-(-20*x**2+380*x-1200)) == 0, solve(diff(L, x))[0] >= 10, L.subs(x, solve(diff(L, x))[0]) == 605])((x-4)*(300-20*x)))
ds(T1, 2, r"Cho hàm số bậc ba $y=f(x)=x^3-6x^2+9x-2$ có đồ thị $(C)$.",
   [(r"Hàm số nghịch biến trên khoảng $(1;\,3)$.", True),
    (r"Khoảng cách giữa hai điểm cực trị của $(C)$ bằng $2\sqrt5$.", True),
    (r"Tâm đối xứng của $(C)$ là điểm $I(2;\,0)$.", True),
    (r"Phương trình $f(x)=m$ có ba nghiệm phân biệt khi và chỉ khi $-2\le m\le 2$.", False)],
   r"$f'(x)=3x^2-12x+9=0\Leftrightarrow x=1$ hoặc $x=3$." "\n\n" r"a) $f'(x)<0$ trên $(1;\,3)$: **đúng**." "\n\n" r"b) Hai điểm cực trị $A(1;\,2)$, $B(3;\,-2)$, $AB=\sqrt{2^2+4^2}=2\sqrt5$: **đúng**." "\n\n" r"c) $f''(x)=6x-12=0\Leftrightarrow x=2$, $f(2)=0$ nên $I(2;\,0)$: **đúng**." "\n\n" r"d) Có ba nghiệm phân biệt khi $-2<m<2$; tại $m=\pm2$ chỉ có hai nghiệm: **sai**.",
   lambda: (lambda f: [solve(diff(f, x)) == [1, 3], sqrt(4+(f.subs(x, 1)-f.subs(x, 3))**2) == 2*sqrt(5), f.subs(x, 2) == 0 and solve(diff(f, x, 2)) == [2], len(real_roots(f-2)) == 3 and len(set(real_roots(f-2))) == 3])(x**3-6*x**2+9*x-2))
tln(T1, 2, r"Hàm số $y=\dfrac{x^2+3}{x+1}$ đạt giá trị nhỏ nhất trên đoạn $[0;\,3]$ bằng bao nhiêu?", "2",
    r"$y'=\dfrac{x^2+2x-3}{(x+1)^2}=0\Leftrightarrow x=1$ hoặc $x=-3$ (loại). $y(0)=3$, $y(1)=2$, $y(3)=3$. Giá trị nhỏ nhất bằng $2$.",
    lambda: minimum((x**2+3)/(x+1), x, Interval(0, 3)))
tln(T1, 3, r"Từ một tấm bìa hình vuông cạnh 60 cm, người ta cắt ở bốn góc bốn hình vuông bằng nhau rồi gập lại thành một chiếc hộp không nắp. Thể tích lớn nhất của chiếc hộp là bao nhiêu lít?", "16",
    r"Gọi cạnh hình vuông bị cắt là $x$ (cm), $0<x<30$. Thể tích hộp: $V(x)=x(60-2x)^2$ (cm³)." "\n\n" r"$V'(x)=(60-2x)(60-6x)=0\Leftrightarrow x=10$ (nhận) hoặc $x=30$ (loại). $V'$ đổi dấu từ dương sang âm khi qua $x=10$." "\n\n" r"Vậy $\max V=V(10)=10\cdot40^2=16000$ cm³ $=16$ lít.",
    lambda: maximum(x*(60-2*x)**2, x, Interval(0, 30))/1000)
tln(T1, 3, r"Một hộ dân muốn rào một mảnh vườn hình chữ nhật có diện tích 200 m², một cạnh dọc theo bờ sông không cần rào. Cần ít nhất bao nhiêu mét hàng rào?", "40",
    r"Gọi cạnh song song với bờ sông là $x$ (m), $x>0$, cạnh kia là $\dfrac{200}{x}$. Độ dài hàng rào: $L(x)=x+\dfrac{400}{x}$." "\n\n" r"$L'(x)=1-\dfrac{400}{x^2}=0\Leftrightarrow x=20$. $L$ giảm trên $(0;\,20)$, tăng trên $(20;\,+\infty)$ nên $\min L=L(20)=40$ (m).",
    lambda: (x+400/x).subs(x, 20))
tln(T1, 3, r"Người ta cần làm một thùng hình trụ có nắp, thể tích $54\pi$ dm³, bằng tôn. Bán kính đáy của thùng là bao nhiêu đề-xi-mét để tốn ít tôn nhất?", "3",
    r"Gọi bán kính đáy là $r$ (dm), $r>0$, chiều cao $h=\dfrac{54}{r^2}$." "\n\n" r"Diện tích tôn: $S(r)=2\pi r^2+2\pi rh=2\pi\left(r^2+\dfrac{54}{r}\right)$. $S'(r)=2\pi\left(2r-\dfrac{54}{r^2}\right)=0\Leftrightarrow r^3=27\Leftrightarrow r=3$." "\n\n" r"$S'$ đổi dấu từ âm sang dương khi qua $r=3$ nên $S$ nhỏ nhất khi $r=3$ dm.",
    lambda: real_roots(2*x**3-54)[0])
tln(T1, 3, r"Một bệnh nhân được tiêm thuốc. Nồng độ thuốc trong máu sau $t$ giờ là $C(t)=\dfrac{0{,}28t}{t^2+4}$ (mg/L), $t\ge0$. Nồng độ thuốc trong máu lớn nhất là bao nhiêu mg/L?", "0,07",
    r"$C'(t)=\dfrac{0{,}28(4-t^2)}{(t^2+4)^2}=0\Leftrightarrow t=2$ (vì $t\ge0$). $C'$ đổi dấu từ dương sang âm khi qua $t=2$ nên $\max C=C(2)=\dfrac{0{,}56}{8}=0{,}07$ mg/L.",
    lambda: (R_(28, 100)*x/(x**2+4)).subs(x, 2))
tln(T1, 2, r"Có bao nhiêu giá trị nguyên của tham số $m$ để phương trình $x^3-3x^2=m$ có ba nghiệm phân biệt?", "3",
    r"Xét $f(x)=x^3-3x^2$, $f'(x)=3x^2-6x=0\Leftrightarrow x=0$ hoặc $x=2$; $f(0)=0$, $f(2)=-4$." "\n\n" r"Phương trình có ba nghiệm phân biệt khi $-4<m<0$, tức là $m\in\{-3;\,-2;\,-1\}$: có 3 giá trị.",
    lambda: Integer(sum(1 for m in range(-10, 10) if len(set(real_roots(x**3-3*x**2-m))) == 3)))
tln(T1, 3, r"Một con đường thẳng nối hai điểm $A$, $B$ cách nhau 10 km. Một nhà máy ở điểm $C$ cách đường $AB$ là 3 km, hình chiếu của $C$ trên $AB$ là $A$. Người ta làm đường ống từ $C$ đến điểm $M$ trên đoạn $AB$ rồi dọc theo đường đến $B$. Chi phí đoạn $CM$ là 5 tỉ đồng/km, đoạn $MB$ là 4 tỉ đồng/km. Chi phí thấp nhất là bao nhiêu tỉ đồng?", "49",
    r"Đặt $AM=x$ (km), $0\le x\le10$. Chi phí: $T(x)=5\sqrt{x^2+9}+4(10-x)$ (tỉ đồng)." "\n\n" r"$T'(x)=\dfrac{5x}{\sqrt{x^2+9}}-4=0\Leftrightarrow 25x^2=16(x^2+9)\Leftrightarrow x=4$." "\n\n" r"$T(0)=55$, $T(4)=25+24=49$, $T(10)=5\sqrt{109}\approx52{,}2$. Chi phí thấp nhất là 49 tỉ đồng.",
    lambda: (5*sqrt(x**2+9)+4*(10-x)).subs(x, solve(25*x**2-16*(x**2+9))[1]))
tn(T1, 2, r"Số đường tiệm cận (đứng và ngang) của đồ thị hàm số $y=\dfrac{x-2}{x^2-4}$ là",
   r"$2$", [r"$3$", r"$1$", r"$4$"],
   r"$y=\dfrac{x-2}{(x-2)(x+2)}=\dfrac{1}{x+2}$ với $x\ne2$, $x\neq-2$. Tiệm cận ngang $y=0$; tiệm cận đứng chỉ có $x=-2$ vì $\lim\limits_{x\to2}y=\dfrac14$ hữu hạn. Vậy có 2 tiệm cận.",
   lambda: limit((x-2)/(x**2-4), x, 2) == R_(1, 4) and limit((x-2)/(x**2-4), x, oo) == 0)

# ---------- Chương 2 ----------
def V(*a): return Matrix(a)
tn(T2, 1, r"Trong không gian $Oxyz$, cho $A(1;\,-2;\,3)$ và $B(4;\,0;\,1)$. Tọa độ của vectơ $\overrightarrow{AB}$ là",
   r"$(3;\,2;\,-2)$", [r"$(-3;\,-2;\,2)$", r"$(5;\,-2;\,4)$", r"$(3;\,-2;\,-2)$"],
   r"$\overrightarrow{AB}=(4-1;\,0-(-2);\,1-3)=(3;\,2;\,-2)$.", lambda: list(V(4, 0, 1)-V(1, -2, 3)) == [3, 2, -2])
tn(T2, 1, r"Trong không gian $Oxyz$, cho $\vec a=(2;\,-1;\,2)$ và $\vec b=(1;\,2;\,-1)$. Tích vô hướng $\vec a\cdot\vec b$ bằng",
   r"$-2$", [r"$2$", r"$6$", r"$0$"],
   r"$\vec a\cdot\vec b=2\cdot1+(-1)\cdot2+2\cdot(-1)=-2$.", lambda: V(2, -1, 2).dot(V(1, 2, -1)) == -2)
tn(T2, 1, r"Cho hình hộp $ABCD.A'B'C'D'$. Vectơ $\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}$ bằng",
   r"$\overrightarrow{AC'}$", [r"$\overrightarrow{AC}$", r"$\overrightarrow{BD'}$", r"$\overrightarrow{A'C}$"],
   r"Theo quy tắc hình hộp: $\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}=\overrightarrow{AC}+\overrightarrow{CC'}=\overrightarrow{AC'}$.", True)
tn(T2, 1, r"Trong không gian $Oxyz$, hình chiếu vuông góc của điểm $M(3;\,-1;\,5)$ trên mặt phẳng $(Oxy)$ là điểm",
   r"$(3;\,-1;\,0)$", [r"$(0;\,0;\,5)$", r"$(3;\,0;\,5)$", r"$(0;\,-1;\,5)$"],
   r"Chiếu vuông góc lên $(Oxy)$ thì giữ nguyên hoành độ, tung độ, còn cao độ bằng 0.", True)
tn(T2, 2, r"Trong không gian $Oxyz$, cho tam giác $ABC$ với $A(1;\,2;\,-1)$, $B(3;\,0;\,2)$, $C(2;\,1;\,5)$. Tọa độ trọng tâm $G$ của tam giác là",
   r"$(2;\,1;\,2)$", [r"$(3;\,\tfrac32;\,3)$", r"$(6;\,3;\,6)$", r"$(2;\,1;\,3)$"],
   r"$G\left(\dfrac{1+3+2}{3};\,\dfrac{2+0+1}{3};\,\dfrac{-1+2+5}{3}\right)=(2;\,1;\,2)$.", lambda: list((V(1, 2, -1)+V(3, 0, 2)+V(2, 1, 5))/3) == [2, 1, 2])
tn(T2, 2, r"Trong không gian $Oxyz$, góc giữa hai vectơ $\vec u=(1;\,0;\,1)$ và $\vec v=(0;\,-1;\,-1)$ bằng",
   r"$120^\circ$", [r"$60^\circ$", r"$30^\circ$", r"$150^\circ$"],
   r"$\cos(\vec u,\vec v)=\dfrac{\vec u\cdot\vec v}{|\vec u||\vec v|}=\dfrac{-1}{\sqrt2\cdot\sqrt2}=-\dfrac12$ nên góc bằng $120^\circ$. Góc giữa hai vectơ có thể tù.", lambda: acos(V(1, 0, 1).dot(V(0, -1, -1))/2) == 2*pi/3)
tn(T2, 2, r"Cho tứ diện đều $ABCD$ cạnh $a$. Tích vô hướng $\overrightarrow{AB}\cdot\overrightarrow{AC}$ bằng",
   r"$\dfrac{a^2}{2}$", [r"$a^2$", r"$-\dfrac{a^2}{2}$", r"$\dfrac{a^2\sqrt3}{2}$"],
   r"Tam giác $ABC$ đều nên $\overrightarrow{AB}\cdot\overrightarrow{AC}=a\cdot a\cdot\cos60^\circ=\dfrac{a^2}{2}$.", lambda: cos(pi/3) == R_(1, 2))
ds(T2, 2, r"Trong không gian $Oxyz$, cho ba điểm $A(2;\,0;\,1)$, $B(1;\,2;\,3)$, $C(0;\,-1;\,2)$.",
   [(r"$\overrightarrow{AB}=(-1;\,2;\,2)$.", True),
    (r"Độ dài đoạn $AC$ bằng $\sqrt6$.", True),
    (r"Tam giác $ABC$ vuông tại $A$.", False),
    (r"Điểm $D$ để $ABDC$ là hình bình hành có tọa độ $(-1;\,1;\,4)$.", True)],
   r"a) $\overrightarrow{AB}=(1-2;\,2-0;\,3-1)=(-1;\,2;\,2)$: **đúng**." "\n\n" r"b) $\overrightarrow{AC}=(-2;\,-1;\,1)$, $AC=\sqrt{4+1+1}=\sqrt6$: **đúng**." "\n\n" r"c) $\overrightarrow{AB}\cdot\overrightarrow{AC}=2-2+2=2\ne0$: **sai**." "\n\n" r"d) $ABDC$ là hình bình hành khi $\overrightarrow{AB}=\overrightarrow{CD}$, suy ra $D(0-1;\,-1+2;\,2+2)=(-1;\,1;\,4)$: **đúng**.",
   lambda: (lambda A, B, C: [list(B-A) == [-1, 2, 2], (C-A).norm() == sqrt(6), (B-A).dot(C-A) == 0, list(C+B-A) == [-1, 1, 4]])(V(2, 0, 1), V(1, 2, 3), V(0, -1, 2)))
ds(T2, 3, r"Một chiếc đèn chùm nặng, trọng lực có độ lớn 60 N, được treo cân bằng bởi ba sợi dây $SA$, $SB$, $SC$ dài bằng nhau, đôi một vuông góc với nhau tại $S$ (điểm treo đèn). Gọi $\vec F_1,\vec F_2,\vec F_3$ là lực căng của ba dây.",
   [(r"Ba lực căng có độ lớn bằng nhau.", True),
    (r"$\vec F_1+\vec F_2+\vec F_3+\vec P=\vec 0$.", True),
    (r"Độ lớn mỗi lực căng bằng 20 N.", False),
    (r"$\left|\vec F_1+\vec F_2+\vec F_3\right|=\left|\vec F_1\right|\sqrt3$.", True)],
   r"a) Hệ đối xứng (ba dây dài bằng nhau, các góc bằng nhau) nên ba lực căng có độ lớn bằng nhau: **đúng**." "\n\n" r"b) Đèn cân bằng nên tổng các lực bằng $\vec0$: **đúng**." "\n\n" r"d) Ba lực đôi một vuông góc, cùng độ lớn $F$ nên $|\vec F_1+\vec F_2+\vec F_3|^2=3F^2$: **đúng**." "\n\n" r"c) $F\sqrt3=60\Rightarrow F=20\sqrt3\approx34{,}6$ N: **sai**.",
   lambda: [True, True, solve(x*sqrt(3)-60)[0] == 20, V(1, 1, 1).norm() == sqrt(3)])
tln(T2, 2, r"Trong không gian $Oxyz$, cho $\vec a=(1;\,m;\,-2)$ và $\vec b=(4;\,-1;\,3)$. Tìm $m$ để $\vec a\perp\vec b$.", "-2",
    r"$\vec a\perp\vec b\Leftrightarrow 4-m-6=0\Leftrightarrow m=-2$.", lambda: solve(V(1, x, -2).dot(V(4, -1, 3)))[0])
tln(T2, 2, r"Trong không gian $Oxyz$ (đơn vị trên mỗi trục là ki-lô-mét), một chiếc máy bay ở vị trí $A(3;\,4;\,1)$ và trạm kiểm soát đặt tại gốc tọa độ. Khoảng cách từ máy bay đến trạm là bao nhiêu ki-lô-mét (làm tròn đến hàng phần mười)?", "5,1",
    r"$OA=\sqrt{3^2+4^2+1^2}=\sqrt{26}\approx5{,}1$ km.", lambda: rnd(sqrt(26), 1))
tln(T2, 3, r"Trong không gian $Oxyz$, một drone bay thẳng với vận tốc không đổi từ điểm $A(10;\,20;\,5)$ đến điểm $B(40;\,80;\,35)$ trong 3 phút (đơn vị trên mỗi trục là mét). Sau 2 phút kể từ khi rời $A$, drone ở độ cao bao nhiêu mét so với mặt đất $(Oxy)$?", "25",
    r"Sau 2 phút drone ở điểm $M$ với $\overrightarrow{AM}=\dfrac23\overrightarrow{AB}=\dfrac23(30;\,60;\,30)=(20;\,40;\,20)$. Suy ra $M(30;\,60;\,25)$, độ cao là 25 m.",
    lambda: 5+R_(2, 3)*(35-5))

# ---------- Chương 3 ----------
def gmean(e, n): return sum(R_(e[i]+e[i+1], 2)*n[i] for i in range(len(n)))/sum(n)
def gvar(e, n):
    m = gmean(e, n); return sum((R_(e[i]+e[i+1], 2)-m)**2*n[i] for i in range(len(n)))/sum(n)
def gquart(e, n, k):
    N = sum(n); p = R_(k*N, 4); c = 0
    for i, v in enumerate(n):
        if c+v >= p: return e[i]+(p-c)/v*(e[i+1]-e[i])
        c += v
def bang(head, cats, vals, lab="Số lượng"):
    return f"\n\n| {head} | " + " | ".join(cats) + " |\n|" + "---|"*(len(cats)+1) + f"\n| {lab} | " + " | ".join(map(str, vals)) + " |\n"
C1 = [r"$[0;\,10)$", r"$[10;\,20)$", r"$[20;\,30)$", r"$[30;\,40)$", r"$[40;\,50)$"]
tn(T3, 1, r"Thời gian tự học mỗi ngày (phút) của một nhóm học sinh được cho trong bảng." + bang("Thời gian", [r"$[30;\,60)$", r"$[60;\,90)$", r"$[90;\,120)$", r"$[120;\,150)$"], [4, 9, 12, 5], "Số học sinh") + r"Khoảng biến thiên của mẫu số liệu ghép nhóm này bằng",
   r"$120$", [r"$90$", r"$30$", r"$150$"],
   r"$R=150-30=120$ (phút): đầu mút phải của nhóm cuối trừ đầu mút trái của nhóm đầu.", lambda: 150-30 == 120)
tn(T3, 1, r"Phương sai của một mẫu số liệu ghép nhóm bằng $6{,}25$. Độ lệch chuẩn của mẫu số liệu đó bằng",
   r"$2{,}5$", [r"$39{,}0625$", r"$3{,}125$", r"$12{,}5$"], r"$s=\sqrt{s^2}=\sqrt{6{,}25}=2{,}5$.", lambda: sqrt(R_(625, 100)) == R_(5, 2))
tn(T3, 2, r"Bảng sau cho biết thời gian (phút) đi từ nhà đến trường của 40 học sinh." + bang("Thời gian", C1[:4], [6, 14, 12, 8], "Số học sinh") + r"Tứ phân vị thứ nhất của mẫu số liệu ghép nhóm này (làm tròn đến hàng phần trăm) là",
   r"$12{,}86$", [r"$10{,}00$", r"$13{,}57$", r"$14{,}29$"],
   r"$n=40$, $\dfrac n4=10$. Nhóm $[10;\,20)$ có tần số tích lũy $6+14=20\ge10$ nên chứa $Q_1$." "\n\n" r"$Q_1=10+\dfrac{10-6}{14}\cdot10\approx12{,}86$.",
   lambda: rnd(gquart([0, 10, 20, 30, 40], [6, 14, 12, 8], 1), 2) == R_(1286, 100))
tn(T3, 2, r"Hai cửa hàng $A$ và $B$ có doanh thu trung bình mỗi ngày bằng nhau. Độ lệch chuẩn doanh thu của $A$ là $2{,}1$ triệu đồng, của $B$ là $3{,}4$ triệu đồng. Khẳng định nào sau đây đúng?",
   r"Doanh thu của cửa hàng $A$ ổn định hơn.", [r"Doanh thu của cửa hàng $B$ ổn định hơn.", r"Tổng doanh thu của $B$ cao hơn.", r"Chưa đủ dữ kiện để so sánh độ ổn định."],
   r"Số trung bình bằng nhau, độ lệch chuẩn nhỏ hơn thì số liệu ít phân tán hơn, tức là ổn định hơn. Vậy cửa hàng $A$ ổn định hơn.", True)
ds(T3, 2, r"Cân nặng (kg) của 20 quả dưa hấu được ghi lại trong bảng." + bang("Cân nặng", [r"$[2;\,3)$", r"$[3;\,4)$", r"$[4;\,5)$", r"$[5;\,6)$"], [3, 7, 7, 3], "Số quả"),
   [(r"Khoảng biến thiên của mẫu số liệu là $4$ kg.", True), (r"Số trung bình của mẫu số liệu là $4$ kg.", True), (r"Phương sai của mẫu số liệu bằng $0{,}85$.", True), (r"Khoảng tứ phân vị của mẫu số liệu lớn hơn $1{,}5$ kg.", False)],
   r"a) $6-2=4$: **đúng**." "\n\n" r"b) $\overline x=\dfrac{3\cdot2{,}5+7\cdot3{,}5+7\cdot4{,}5+3\cdot5{,}5}{20}=4$: **đúng**." "\n\n" r"c) $s^2=\dfrac{3\cdot1{,}5^2+7\cdot0{,}5^2+7\cdot0{,}5^2+3\cdot1{,}5^2}{20}=0{,}85$: **đúng**." "\n\n" r"d) $Q_1=3+\dfrac{5-3}{7}=\dfrac{23}{7}$, $Q_3=4+\dfrac{15-10}{7}=\dfrac{33}{7}$, $\Delta_Q=\dfrac{10}{7}\approx1{,}43$: **sai**.",
   lambda: (lambda e, n: [e[-1]-e[0] == 4, gmean(e, n) == 4, gvar(e, n) == R_(85, 100), gquart(e, n, 3)-gquart(e, n, 1) > R_(3, 2)])([2, 3, 4, 5, 6], [3, 7, 7, 3]))
ds(T3, 3, r"Điểm khảo sát của hai lớp 12A và 12B (mỗi lớp 40 học sinh) được cho trong bảng." "\n\n" r"| Điểm | $[5;\,6)$ | $[6;\,7)$ | $[7;\,8)$ | $[8;\,9)$ | $[9;\,10)$ |" "\n|---|---|---|---|---|---|\n" "| 12A | 4 | 8 | 16 | 8 | 4 |\n| 12B | 8 | 8 | 8 | 8 | 8 |\n",
   [(r"Điểm trung bình của hai lớp bằng nhau và bằng $7{,}5$.", True), (r"Phương sai điểm của lớp 12A bằng $1{,}2$.", True), (r"Độ lệch chuẩn điểm của lớp 12B nhỏ hơn của lớp 12A.", False), (r"Điểm của lớp 12A đồng đều hơn lớp 12B.", True)],
   r"a) Cả hai bảng đối xứng qua nhóm $[7;\,8)$ nên trung bình đều là $7{,}5$: **đúng**." "\n\n" r"b) $s_A^2=\dfrac{4\cdot4+8\cdot1+16\cdot0+8\cdot1+4\cdot4}{40}=1{,}2$: **đúng**." "\n\n" r"c) $s_B^2=\dfrac{8(4+1+0+1+4)}{40}=2>1{,}2$ nên $s_B>s_A$: **sai**." "\n\n" r"d) Độ lệch chuẩn của 12A nhỏ hơn nên điểm đồng đều hơn: **đúng**.",
   lambda: (lambda e, a, b: [gmean(e, a) == gmean(e, b) == R_(15, 2), gvar(e, a) == R_(12, 10), gvar(e, b) < gvar(e, a), gvar(e, a) < gvar(e, b)])([5, 6, 7, 8, 9, 10], [4, 8, 16, 8, 4], [8]*5))
tln(T3, 2, r"Quãng đường (km) một tài xế chạy trong 30 ngày được ghi lại trong bảng." + bang("Quãng đường", [r"$[50;\,100)$", r"$[100;\,150)$", r"$[150;\,200)$", r"$[200;\,250)$"], [5, 10, 9, 6], "Số ngày") + r"Độ lệch chuẩn của mẫu số liệu ghép nhóm bằng bao nhiêu ki-lô-mét (làm tròn đến hàng đơn vị)?", "50",
    r"Giá trị đại diện: 75; 125; 175; 225. $\overline x=\dfrac{5\cdot75+10\cdot125+9\cdot175+6\cdot225}{30}=\dfrac{4550}{30}\approx151{,}67$." "\n\n" r"$s^2=\dfrac{5\cdot75^2+10\cdot125^2+9\cdot175^2+6\cdot225^2}{30}-\overline x^2\approx2455{,}6$, suy ra $s\approx49{,}6$, làm tròn được 50 km.",
    lambda: rnd(sqrt(gvar([50, 100, 150, 200, 250], [5, 10, 9, 6]))))
tln(T3, 2, r"Tuổi thọ (nghìn giờ) của 60 bóng đèn được cho trong bảng." + bang("Tuổi thọ", [r"$[2;\,4)$", r"$[4;\,6)$", r"$[6;\,8)$", r"$[8;\,10)$"], [12, 18, 20, 10], "Số bóng") + r"Khoảng tứ phân vị của mẫu số liệu ghép nhóm bằng bao nhiêu (làm tròn đến hàng phần trăm)?", "3,17",
    r"$n=60$: $\dfrac n4=15$ thuộc nhóm $[4;\,6)$ nên $Q_1=4+\dfrac{15-12}{18}\cdot2=\dfrac{13}{3}$." "\n\n" r"$\dfrac{3n}4=45$ thuộc nhóm $[6;\,8)$ nên $Q_3=6+\dfrac{45-30}{20}\cdot2=7{,}5$." "\n\n" r"$\Delta_Q=7{,}5-\dfrac{13}{3}\approx3{,}17$.",
    lambda: rnd(gquart([2, 4, 6, 8, 10], [12, 18, 20, 10], 3)-gquart([2, 4, 6, 8, 10], [12, 18, 20, 10], 1), 2))
