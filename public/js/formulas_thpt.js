/* Sổ tay công thức Toán 10, 11, 12 (SGK Kết nối tri thức với cuộc sống). Mỗi chương: công thức, cách nhớ, lỗi hay mắc. */
(function () {
const R = String.raw, add = (grade, title, topic, items) => window.FORMULAS.push({ grade, title, topic, items });

// ================= LỚP 10 =================
add(10, "Mệnh đề và tập hợp", "Mệnh đề và tập hợp", [
  ["Mệnh đề kéo theo và đảo", R`$P\Rightarrow Q$ chỉ sai khi $P$ đúng, $Q$ sai. Mệnh đề đảo là $Q\Rightarrow P$. Khi cả hai cùng đúng: $P\Leftrightarrow Q$ ($P$ là điều kiện cần và đủ để có $Q$).`],
  ["Phủ định", R`- $\overline{\forall x\in X,\ P(x)}$ là $\exists x\in X,\ \overline{P(x)}$
- $\overline{\exists x\in X,\ P(x)}$ là $\forall x\in X,\ \overline{P(x)}$
- Phủ định của $>$ là $\le$, của $=$ là $\ne$.`],
  ["Các phép toán tập hợp", R`- Giao: $A\cap B=\{x\mid x\in A\text{ và }x\in B\}$
- Hợp: $A\cup B=\{x\mid x\in A\text{ hoặc }x\in B\}$
- Hiệu: $A\setminus B=\{x\mid x\in A\text{ và }x\notin B\}$
- Phần bù của $B$ trong $A$ ($B\subset A$): $C_AB=A\setminus B$`],
  ["Đếm phần tử", R`$n(A\cup B)=n(A)+n(B)-n(A\cap B)$. Tập hợp có $n$ phần tử có $2^n$ tập con.`],
  ["Lỗi hay mắc", R`Khi lấy giao, hợp, hiệu của các khoảng, đoạn: kiểm tra riêng từng đầu mút xem có thuộc tập kết quả không. Ví dụ $[1;4)\setminus(2;5)=[1;2]$ (số 2 vẫn thuộc).`],
]);
add(10, "Bất phương trình bậc nhất hai ẩn", "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn", [
  ["Biểu diễn miền nghiệm của $ax+by\\le c$", R`1) Vẽ đường thẳng $d$: $ax+by=c$.

2) Lấy một điểm không thuộc $d$ (thường là gốc $O$ khi $c\ne0$), thay vào bất phương trình.

3) Nếu đúng thì miền nghiệm là nửa mặt phẳng chứa điểm đó, nếu sai thì là nửa kia. Dấu $<$, $>$ thì không kể bờ $d$.`],
  ["Quy hoạch tuyến tính", R`Biểu thức $F=ax+by$ trên miền đa giác đạt giá trị lớn nhất, nhỏ nhất **tại một đỉnh** của đa giác. Tìm tọa độ các đỉnh, tính $F$ tại từng đỉnh rồi so sánh.`],
  ["Lập hệ từ bài toán thực tế", R`Đặt $x$, $y$ là hai đại lượng cần tìm, mỗi giới hạn (nguyên liệu, thời gian, tiền) cho một bất phương trình, đừng quên $x\ge0$, $y\ge0$.`],
]);
add(10, "Hệ thức lượng trong tam giác", "Hệ thức lượng trong tam giác", [
  ["Góc từ $0^\\circ$ đến $180^\\circ$", R`$\sin(180^\circ-\alpha)=\sin\alpha$; $\cos(180^\circ-\alpha)=-\cos\alpha$; $\tan(180^\circ-\alpha)=-\tan\alpha$.

$\sin^2\alpha+\cos^2\alpha=1$; $1+\tan^2\alpha=\dfrac1{\cos^2\alpha}$.`],
  ["Định lí côsin", R`$$a^2=b^2+c^2-2bc\cos A\qquad \cos A=\dfrac{b^2+c^2-a^2}{2bc}$$
Dùng khi biết hai cạnh và góc xen giữa, hoặc biết ba cạnh.`],
  ["Định lí sin", R`$$\dfrac a{\sin A}=\dfrac b{\sin B}=\dfrac c{\sin C}=2R$$
Dùng khi biết hai góc và một cạnh.`],
  ["Diện tích tam giác", R`$$S=\dfrac12ah_a=\dfrac12bc\sin A=\dfrac{abc}{4R}=pr=\sqrt{p(p-a)(p-b)(p-c)}$$
với $p=\dfrac{a+b+c}2$.`],
  ["Độ dài đường trung tuyến", R`$m_a^2=\dfrac{2(b^2+c^2)-a^2}4$`],
  ["Lỗi hay mắc", R`Tìm góc bằng định lí sin có thể ra hai đáp số ($\alpha$ và $180^\circ-\alpha$); nên tìm góc lớn nhất bằng định lí côsin trước. Kiểm tra máy tính đang ở chế độ độ (D), không phải radian (R).`],
]);
add(10, "Vectơ", "Vectơ", [
  ["Quy tắc cộng, trừ", R`- Ba điểm: $\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}$
- Hiệu: $\overrightarrow{AB}-\overrightarrow{AC}=\overrightarrow{CB}$
- Hình bình hành $ABCD$: $\overrightarrow{AB}+\overrightarrow{AD}=\overrightarrow{AC}$`],
  ["Trung điểm, trọng tâm", R`- $I$ là trung điểm $AB$: $\overrightarrow{IA}+\overrightarrow{IB}=\vec0$ và $\overrightarrow{MA}+\overrightarrow{MB}=2\overrightarrow{MI}$
- $G$ là trọng tâm tam giác $ABC$: $\overrightarrow{GA}+\overrightarrow{GB}+\overrightarrow{GC}=\vec0$ và $\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=3\overrightarrow{MG}$`],
  ["Ba điểm thẳng hàng", R`$A$, $B$, $C$ thẳng hàng khi và chỉ khi $\overrightarrow{AB}=k\overrightarrow{AC}$.`],
  ["Tọa độ", R`$\overrightarrow{AB}=(x_B-x_A;\,y_B-y_A)$; $AB=\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$.

Trung điểm: $\left(\dfrac{x_A+x_B}2;\,\dfrac{y_A+y_B}2\right)$; trọng tâm: $\left(\dfrac{x_A+x_B+x_C}3;\,\dfrac{y_A+y_B+y_C}3\right)$.`],
  ["Tích vô hướng", R`$$\vec a\cdot\vec b=|\vec a||\vec b|\cos(\vec a,\vec b)=x_1x_2+y_1y_2$$
$\vec a\perp\vec b\Leftrightarrow\vec a\cdot\vec b=0$; $\cos(\vec a,\vec b)=\dfrac{x_1x_2+y_1y_2}{\sqrt{x_1^2+y_1^2}\sqrt{x_2^2+y_2^2}}$.`],
  ["Lỗi hay mắc", R`Góc giữa hai vectơ chỉ đo được khi đặt **chung gốc**. Trong tam giác đều $ABC$: $(\overrightarrow{AB},\overrightarrow{BC})=120^\circ$, không phải $60^\circ$.`],
]);
add(10, "Số đặc trưng của mẫu số liệu", "Các số đặc trưng của mẫu số liệu không ghép nhóm", [
  ["Số gần đúng", R`Sai số tuyệt đối $\Delta_a=|\overline a-a|\le d$ viết $\overline a=a\pm d$. Sai số tương đối $\delta_a=\dfrac{\Delta_a}{|a|}$. Độ chính xác đến hàng nào thì quy tròn đến hàng **liền trước** nó (hàng lớn hơn).`],
  ["Xu thế trung tâm", R`- Trung bình: $\overline x=\dfrac{x_1+x_2+\cdots+x_n}n$
- Trung vị: sắp xếp tăng dần; $n$ lẻ lấy số ở giữa, $n$ chẵn lấy trung bình cộng hai số ở giữa
- Tứ phân vị: $Q_2$ là trung vị; $Q_1$, $Q_3$ là trung vị của nửa dưới, nửa trên (không kể $Q_2$ nếu $n$ lẻ)
- Mốt: giá trị có tần số lớn nhất`],
  ["Độ phân tán", R`$R=x_{\max}-x_{\min}$; $\Delta_Q=Q_3-Q_1$;
$$s^2=\dfrac{(x_1-\overline x)^2+\cdots+(x_n-\overline x)^2}n,\qquad s=\sqrt{s^2}$$`],
  ["Giá trị ngoại lệ", R`$x<Q_1-1{,}5\Delta_Q$ hoặc $x>Q_3+1{,}5\Delta_Q$.`],
  ["Bấm máy", R`Máy fx-580VN X: Menu, Thống kê, 1-Variable, nhập số liệu, bấm OPTN rồi chọn 1-Variable Calc để xem $\overline x$, $\sigma^2x$, $\sigma x$, $Q_1$, Med, $Q_3$.`],
]);
add(10, "Hàm số bậc hai và ứng dụng", "Hàm số, đồ thị và ứng dụng", [
  ["Tập xác định", R`$\dfrac1{A}$: $A\ne0$; $\sqrt A$: $A\ge0$; $\dfrac1{\sqrt A}$: $A>0$.`],
  ["Parabol $y=ax^2+bx+c$", R`Đỉnh $I\left(-\dfrac b{2a};\,-\dfrac\Delta{4a}\right)$, trục đối xứng $x=-\dfrac b{2a}$.

$a>0$: bề lõm quay lên, nghịch biến trên $\left(-\infty;-\dfrac b{2a}\right)$, đồng biến trên $\left(-\dfrac b{2a};+\infty\right)$. $a<0$: ngược lại.`],
  ["Dấu tam thức bậc hai", R`- $\Delta<0$: $f(x)$ luôn cùng dấu với $a$
- $\Delta=0$: cùng dấu với $a$ với mọi $x\ne-\dfrac b{2a}$
- $\Delta>0$: **trong trái, ngoài cùng** (giữa hai nghiệm trái dấu $a$, ngoài hai nghiệm cùng dấu $a$)`],
  ["Tam thức không đổi dấu", R`$f(x)>0\ \forall x\in\mathbb{R}\Leftrightarrow\begin{cases}a>0\\\Delta<0\end{cases}$; $f(x)<0\ \forall x\in\mathbb{R}\Leftrightarrow\begin{cases}a<0\\\Delta<0\end{cases}$. Nếu $a$ chứa tham số, xét riêng $a=0$.`],
  ["Phương trình chứa căn", R`$\sqrt{f(x)}=g(x)$: bình phương hai vế, giải rồi **thử lại** nghiệm vào phương trình đầu.`],
]);
add(10, "Tọa độ trong mặt phẳng", "Phương pháp tọa độ trong mặt phẳng", [
  ["Phương trình đường thẳng", R`- Tổng quát, qua $M(x_0;y_0)$, vectơ pháp tuyến $\vec n=(a;b)$: $a(x-x_0)+b(y-y_0)=0$
- Tham số, vectơ chỉ phương $\vec u=(u_1;u_2)$: $\begin{cases}x=x_0+u_1t\\y=y_0+u_2t\end{cases}$
- Nếu $\vec n=(a;b)$ thì $\vec u=(-b;a)$.`],
  ["Góc và khoảng cách", R`$$\cos\varphi=\dfrac{|a_1a_2+b_1b_2|}{\sqrt{a_1^2+b_1^2}\sqrt{a_2^2+b_2^2}},\qquad d(M,\Delta)=\dfrac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}$$`],
  ["Đường tròn", R`$(x-a)^2+(y-b)^2=R^2$: tâm $I(a;b)$, bán kính $R$.

$x^2+y^2-2ax-2by+c=0$ là đường tròn khi $a^2+b^2-c>0$, $R=\sqrt{a^2+b^2-c}$.

Tiếp tuyến tại $M(x_0;y_0)$: đi qua $M$, nhận $\overrightarrow{IM}$ làm vectơ pháp tuyến.`],
  ["Elip", R`$\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$ ($a>b>0$): $c=\sqrt{a^2-b^2}$, tiêu điểm $(\pm c;0)$, $MF_1+MF_2=2a$.`],
  ["Hypebol", R`$\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$: $c=\sqrt{a^2+b^2}$, tiêu điểm $(\pm c;0)$, $|MF_1-MF_2|=2a$.`],
  ["Parabol", R`$y^2=2px$ ($p>0$): tiêu điểm $F\left(\dfrac p2;0\right)$, đường chuẩn $x=-\dfrac p2$, $MF=d(M,\text{đường chuẩn})$.`],
]);
add(10, "Đại số tổ hợp", "Đại số tổ hợp", [
  ["Quy tắc đếm", R`Chia **trường hợp** thì cộng, chia **công đoạn** thì nhân.`],
  ["Hoán vị, chỉnh hợp, tổ hợp", R`$$P_n=n!,\qquad A_n^k=\dfrac{n!}{(n-k)!},\qquad C_n^k=\dfrac{n!}{k!(n-k)!}$$
Có kể thứ tự dùng $A_n^k$, không kể thứ tự dùng $C_n^k$.`],
  ["Tính chất", R`$C_n^k=C_n^{n-k}$; $C_{n}^{k}+C_{n}^{k+1}=C_{n+1}^{k+1}$.`],
  ["Nhị thức Newton", R`$(a+b)^4=a^4+4a^3b+6a^2b^2+4ab^3+b^4$

$(a+b)^5=a^5+5a^4b+10a^3b^2+10a^2b^3+5ab^4+b^5$

Số hạng tổng quát của $(a+b)^n$: $C_n^ka^{n-k}b^k$.`],
  ["Lỗi hay mắc", R`Lập số tự nhiên: chữ số đầu khác 0, đếm chữ số đầu trước. Bài “ít nhất một” thường dễ hơn khi đếm phần bù.`],
]);
add(10, "Xác suất cổ điển", "Tính xác suất theo định nghĩa cổ điển", [
  ["Công thức", R`$$P(A)=\dfrac{n(A)}{n(\Omega)},\qquad 0\le P(A)\le1$$
Các kết quả phải đồng khả năng.`],
  ["Biến cố đối", R`$P(\overline A)=1-P(A)$. Dùng khi gặp “ít nhất một”, “không phải tất cả”.`],
  ["Không gian mẫu thường gặp", R`Gieo $n$ xúc xắc: $6^n$. Gieo $n$ đồng xu: $2^n$. Lấy đồng thời $k$ vật từ $n$ vật: $C_n^k$. Xếp $n$ người thành hàng: $n!$.`],
]);

// ================= LỚP 11 =================
add(11, "Hàm số và phương trình lượng giác", "Hàm số lượng giác và phương trình lượng giác", [
  ["Radian và độ dài cung", R`$180^\circ=\pi$ rad; $\alpha^\circ=\dfrac{\pi\alpha}{180}$ rad; độ dài cung $l=R\alpha$ ($\alpha$ tính bằng radian).`],
  ["Công thức cộng", R`- $\sin(a\pm b)=\sin a\cos b\pm\cos a\sin b$
- $\cos(a\pm b)=\cos a\cos b\mp\sin a\sin b$
- $\tan(a\pm b)=\dfrac{\tan a\pm\tan b}{1\mp\tan a\tan b}$`],
  ["Nhân đôi, hạ bậc", R`$\sin2a=2\sin a\cos a$; $\cos2a=\cos^2a-\sin^2a=2\cos^2a-1=1-2\sin^2a$.

$\cos^2a=\dfrac{1+\cos2a}2$; $\sin^2a=\dfrac{1-\cos2a}2$.`],
  ["Tổng thành tích, tích thành tổng", R`$\cos a+\cos b=2\cos\dfrac{a+b}2\cos\dfrac{a-b}2$; $\cos a-\cos b=-2\sin\dfrac{a+b}2\sin\dfrac{a-b}2$

$\sin a+\sin b=2\sin\dfrac{a+b}2\cos\dfrac{a-b}2$; $\sin a-\sin b=2\cos\dfrac{a+b}2\sin\dfrac{a-b}2$

$\cos a\cos b=\dfrac12[\cos(a-b)+\cos(a+b)]$; $\sin a\cos b=\dfrac12[\sin(a-b)+\sin(a+b)]$`],
  ["Phương trình cơ bản", R`- $\sin x=\sin\alpha\Leftrightarrow x=\alpha+k2\pi$ hoặc $x=\pi-\alpha+k2\pi$
- $\cos x=\cos\alpha\Leftrightarrow x=\pm\alpha+k2\pi$
- $\tan x=\tan\alpha\Leftrightarrow x=\alpha+k\pi$; $\cot x=\cot\alpha\Leftrightarrow x=\alpha+k\pi$`],
  ["Chu kì và tập giá trị", R`$y=A\sin(\omega x+\varphi)+B$: chu kì $T=\dfrac{2\pi}{|\omega|}$, tập giá trị $[B-|A|;\,B+|A|]$. Hàm $\tan$, $\cot$ có chu kì $\pi$.`],
  ["Lỗi hay mắc", R`Đếm nghiệm trên một đoạn: viết đủ các họ nghiệm rồi giải bất phương trình theo số nguyên $k$; chú ý hai họ nghiệm có thể trùng nhau.`],
]);
add(11, "Dãy số, cấp số cộng, cấp số nhân", "Dãy số. Cấp số cộng và cấp số nhân", [
  ["Cấp số cộng", R`$$u_n=u_1+(n-1)d,\qquad S_n=\dfrac{n(u_1+u_n)}2=\dfrac{n[2u_1+(n-1)d]}2$$
$a,b,c$ lập thành cấp số cộng khi $a+c=2b$.`],
  ["Cấp số nhân", R`$$u_n=u_1q^{n-1},\qquad S_n=\dfrac{u_1(1-q^n)}{1-q}\ (q\ne1)$$
$a,b,c$ lập thành cấp số nhân khi $ac=b^2$ (và $b\neq0$).`],
  ["Lãi kép", R`Gửi $A$ đồng, lãi suất $r$ mỗi kì: sau $n$ kì có $A(1+r)^n$.

Gửi thêm $m$ đồng vào **đầu** mỗi kì: $\dfrac mr\left[(1+r)^n-1\right](1+r)$.

Vay $A$ đồng, trả góp đều $x$ đồng cuối mỗi kì, hết nợ sau $n$ kì: $x=\dfrac{Ar(1+r)^n}{(1+r)^n-1}$.`],
  ["Tăng, giảm, bị chặn", R`Dãy tăng khi $u_{n+1}>u_n$ với mọi $n\ge1$; bị chặn khi có $m$, $M$ để $m\le u_n\le M$ với mọi $n$.`],
]);
add(11, "Mẫu số liệu ghép nhóm: xu thế trung tâm", "Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm", [
  ["Số trung bình", R`$\overline x=\dfrac{m_1x_1+m_2x_2+\cdots+m_kx_k}n$ với $x_i$ là **giá trị đại diện** (trung điểm) của nhóm $i$.`],
  ["Trung vị", R`Nhóm chứa trung vị $[a_p;\,a_{p+1})$ là nhóm đầu tiên có tần số tích lũy $\ge\dfrac n2$:
$$M_e=a_p+\dfrac{\frac n2-(m_1+\cdots+m_{p-1})}{m_p}\cdot(a_{p+1}-a_p)$$`],
  ["Tứ phân vị", R`$Q_1$: thay $\dfrac n2$ bằng $\dfrac n4$; $Q_3$: thay $\dfrac n2$ bằng $\dfrac{3n}4$ (chọn lại nhóm tương ứng).`],
  ["Mốt", R`Nhóm có tần số lớn nhất $[a_j;\,a_{j+1})$:
$$M_o=a_j+\dfrac{m_j-m_{j-1}}{(m_j-m_{j-1})+(m_j-m_{j+1})}\cdot h$$`],
]);
add(11, "Quan hệ song song", "Quan hệ song song trong không gian", [
  ["Tìm giao tuyến của hai mặt phẳng", R`- Tìm **hai điểm chung**; hoặc
- Tìm một điểm chung và phương: nếu $a\subset(P)$, $b\subset(Q)$, $a\parallel b$ thì giao tuyến song song với $a$, $b$.`],
  ["Đường thẳng song song với mặt phẳng", R`$d\not\subset(P)$, $d\parallel a$, $a\subset(P)$ $\Rightarrow d\parallel(P)$.`],
  ["Hai mặt phẳng song song", R`$(P)$ chứa hai đường thẳng **cắt nhau** cùng song song với $(Q)$ thì $(P)\parallel(Q)$.`],
  ["Định lí Thalès trong không gian", R`Ba mặt phẳng đôi một song song chắn trên hai cát tuyến bất kì những đoạn thẳng tương ứng tỉ lệ.`],
  ["Tìm giao điểm của $d$ và $(P)$", R`Chọn mặt phẳng $(Q)$ chứa $d$, tìm giao tuyến $a=(P)\cap(Q)$, giao điểm là $d\cap a$.`],
  ["Lỗi hay mắc", R`Hình biểu diễn trên giấy có hai đường cắt nhau chưa chắc chúng cắt nhau thật: phải kiểm tra chúng cùng nằm trong một mặt phẳng.`],
]);
add(11, "Giới hạn và hàm số liên tục", "Giới hạn. Hàm số liên tục", [
  ["Giới hạn dãy số", R`$\lim\dfrac1{n^k}=0$; $\lim q^n=0$ khi $|q|<1$. Phân thức: chia cả tử và mẫu cho lũy thừa cao nhất của $n$.`],
  ["Tổng cấp số nhân lùi vô hạn", R`$S=\dfrac{u_1}{1-q}$ với $|q|<1$.`],
  ["Dạng $\\dfrac00$", R`Phân tích thành nhân tử rồi rút gọn $(x-x_0)$; có căn thì nhân biểu thức liên hợp.`],
  ["Dạng $\\dfrac\\infty\\infty$ và $\\infty-\\infty$", R`Chia cho lũy thừa cao nhất của $x$. Khi $x\to-\infty$: $\sqrt{x^2}=|x|=-x$.`],
  ["Giới hạn một bên", R`$\lim\limits_{x\to x_0}f(x)=L\Leftrightarrow\lim\limits_{x\to x_0^-}f(x)=\lim\limits_{x\to x_0^+}f(x)=L$.`],
  ["Liên tục tại $x_0$", R`$\lim\limits_{x\to x_0}f(x)=f(x_0)$.`],
  ["Chứng minh có nghiệm", R`$f$ liên tục trên $[a;b]$ và $f(a)\cdot f(b)<0$ thì phương trình $f(x)=0$ có ít nhất một nghiệm thuộc $(a;b)$.`],
]);
add(11, "Hàm số mũ và lôgarit", "Hàm số mũ và hàm số lôgarit", [
  ["Lũy thừa", R`$a^{\frac mn}=\sqrt[n]{a^m}$ ($a>0$); $a^m\cdot a^n=a^{m+n}$; $(a^m)^n=a^{mn}$; $a^{-n}=\dfrac1{a^n}$.`],
  ["Lôgarit", R`$\log_ab=c\Leftrightarrow a^c=b$ ($0<a\ne1$, $b>0$).

- $\log_a(xy)=\log_ax+\log_ay$; $\log_a\dfrac xy=\log_ax-\log_ay$
- $\log_ax^\alpha=\alpha\log_ax$; $\log_{a^\beta}x=\dfrac1\beta\log_ax$
- Đổi cơ số: $\log_ab=\dfrac{\log_cb}{\log_ca}$; $\log_ab=\dfrac1{\log_ba}$`],
  ["Đồ thị", R`$y=a^x$ và $y=\log_ax$: $a>1$ thì đồng biến, $0<a<1$ thì nghịch biến. Hai đồ thị đối xứng nhau qua đường thẳng $y=x$.`],
  ["Phương trình, bất phương trình", R`$a^{f(x)}=b\Leftrightarrow f(x)=\log_ab$; $\log_af(x)=b\Leftrightarrow f(x)=a^b$.

Bất phương trình: cơ số $a>1$ giữ chiều, $0<a<1$ **đổi chiều**. Luôn đặt điều kiện cho lôgarit.`],
  ["Mô hình thực tế", R`Tăng trưởng, phân rã: $N(t)=N_0a^{t}$ hoặc $N_0e^{rt}$; chu kì bán rã $T$: $m(t)=m_0\left(\dfrac12\right)^{\frac tT}$; độ pH $=-\log[H^+]$; mức cường độ âm $L=10\log\dfrac I{I_0}$.`],
]);
add(11, "Quan hệ vuông góc", "Quan hệ vuông góc trong không gian", [
  ["Đường thẳng vuông góc mặt phẳng", R`$d$ vuông góc với hai đường thẳng **cắt nhau** nằm trong $(P)$ thì $d\perp(P)$. Khi đó $d$ vuông góc với mọi đường thẳng trong $(P)$.`],
  ["Hai mặt phẳng vuông góc", R`$(P)$ chứa một đường thẳng vuông góc với $(Q)$ thì $(P)\perp(Q)$. Nếu $(P)\perp(Q)$ theo giao tuyến $c$, $a\subset(P)$, $a\perp c$ thì $a\perp(Q)$.`],
  ["Góc", R`- Giữa đường thẳng và mặt phẳng: góc giữa đường thẳng và **hình chiếu vuông góc** của nó trên mặt phẳng
- Góc phẳng nhị diện $[P,a,Q]$: hai tia vuông góc với cạnh $a$ tại cùng một điểm, nằm trong hai mặt. Số đo từ $0^\circ$ đến $180^\circ$`],
  ["Khoảng cách từ chân đường cao đến mặt bên", R`Hình chóp có $SA\perp(ABC)$: kẻ $AK\perp BC$, $AH\perp SK$ thì $AH=d(A,(SBC))$,
$$\dfrac1{AH^2}=\dfrac1{SA^2}+\dfrac1{AK^2}$$`],
  ["Đổi điểm tính khoảng cách", R`$MN$ cắt $(P)$ tại $I$: $\dfrac{d(M,(P))}{d(N,(P))}=\dfrac{MI}{NI}$; $MN\parallel(P)$ thì hai khoảng cách bằng nhau.`],
  ["Khoảng cách hai đường chéo nhau", R`Bằng độ dài đoạn vuông góc chung, hoặc bằng khoảng cách từ một đường đến mặt phẳng chứa đường kia và song song với nó.`],
  ["Thể tích", R`Chóp $V=\dfrac13Bh$; lăng trụ $V=Bh$; chóp cụt đều $V=\dfrac h3\left(S_1+S_2+\sqrt{S_1S_2}\right)$.`],
]);
add(11, "Các quy tắc tính xác suất", "Các quy tắc tính xác suất", [
  ["Công thức cộng", R`$$P(A\cup B)=P(A)+P(B)-P(AB)$$
$A$, $B$ xung khắc ($AB=\varnothing$): $P(A\cup B)=P(A)+P(B)$.`],
  ["Công thức nhân", R`$A$, $B$ **độc lập**: $P(AB)=P(A)\cdot P(B)$. Khi đó $\overline A$ và $B$, $A$ và $\overline B$, $\overline A$ và $\overline B$ cũng độc lập.`],
  ["Ít nhất một", R`$P(\text{ít nhất một})=1-P(\overline A)P(\overline B)\cdots$ khi các biến cố độc lập.`],
  ["Lỗi hay mắc", R`Xung khắc khác độc lập: hai biến cố xung khắc (có xác suất dương) thì không bao giờ độc lập, vì $P(AB)=0\ne P(A)P(B)$.`],
]);
add(11, "Đạo hàm", "Đạo hàm", [
  ["Định nghĩa", R`$$f'(x_0)=\lim\limits_{x\to x_0}\dfrac{f(x)-f(x_0)}{x-x_0}$$`],
  ["Bảng đạo hàm", R`- $(x^n)'=nx^{n-1}$; $(\sqrt x)'=\dfrac1{2\sqrt x}$; $\left(\dfrac1x\right)'=-\dfrac1{x^2}$
- $(\sin x)'=\cos x$; $(\cos x)'=-\sin x$; $(\tan x)'=\dfrac1{\cos^2x}$; $(\cot x)'=-\dfrac1{\sin^2x}$
- $(e^x)'=e^x$; $(a^x)'=a^x\ln a$; $(\ln x)'=\dfrac1x$; $(\log_ax)'=\dfrac1{x\ln a}$`],
  ["Quy tắc", R`$(uv)'=u'v+uv'$; $\left(\dfrac uv\right)'=\dfrac{u'v-uv'}{v^2}$; hàm hợp: $y'_x=y'_u\cdot u'_x$, vd $(\sin2x)'=2\cos2x$.

Tính nhanh: $\left(\dfrac{ax+b}{cx+d}\right)'=\dfrac{ad-bc}{(cx+d)^2}$.`],
  ["Tiếp tuyến", R`Tại $M(x_0;y_0)$: $y=f'(x_0)(x-x_0)+y_0$. Hệ số góc $k=f'(x_0)$. Song song với $y=ax+b$: $f'(x_0)=a$; vuông góc: $a\cdot f'(x_0)=-1$.`],
  ["Ý nghĩa vật lí", R`$v(t)=s'(t)$, $a(t)=v'(t)=s''(t)$.`],
]);

// ================= LỚP 12 =================
add(12, "Khảo sát hàm số", "Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số", [
  ["Đơn điệu và cực trị", R`$f'(x)>0$ trên $K$: đồng biến; $f'(x)<0$: nghịch biến. $f'$ đổi dấu $+\to-$: cực đại; $-\to+$: cực tiểu.`],
  ["Giá trị lớn nhất, nhỏ nhất trên $[a;b]$", R`Tính $f$ tại các điểm $f'(x)=0$ (hoặc không tồn tại) **thuộc** $(a;b)$ và tại hai đầu mút $a$, $b$ rồi so sánh.`],
  ["Tiệm cận", R`- Đứng: $x=x_0$ khi $\lim\limits_{x\to x_0^\pm}y=\pm\infty$
- Ngang: $y=y_0$ khi $\lim\limits_{x\to\pm\infty}y=y_0$
- Xiên: $y=ax+b$ với $a=\lim\limits_{x\to\pm\infty}\dfrac{f(x)}x$, $b=\lim\limits_{x\to\pm\infty}[f(x)-ax]$`],
  ["Hàm bậc ba $y=ax^3+bx^2+cx+d$", R`Có hai cực trị khi $b^2-3ac>0$. Tâm đối xứng là điểm có $y''=0$: $x=-\dfrac b{3a}$.`],
  ["Hàm phân thức", R`$y=\dfrac{ax+b}{cx+d}$: tiệm cận đứng $x=-\dfrac dc$, tiệm cận ngang $y=\dfrac ac$, tâm đối xứng là giao hai tiệm cận.

$y=\dfrac{ax^2+bx+c}{px+q}$: chia đa thức để viết $y=mx+n+\dfrac r{px+q}$, tiệm cận xiên $y=mx+n$.

Đường thẳng qua hai cực trị: $y=\dfrac{(ax^2+bx+c)'}{(px+q)'}=\dfrac{2ax+b}p$.`],
  ["Bài toán tối ưu", R`1) Chọn ẩn $x$ và tìm **điều kiện** của $x$. 2) Biểu diễn đại lượng cần tối ưu theo một ẩn. 3) Lập bảng biến thiên. 4) Trả lời đúng đại lượng và đơn vị đề hỏi.`],
  ["Lỗi hay mắc", R`Viết “đồng biến trên $(-\infty;1)\cup(2;+\infty)$” là sai: phải viết “trên các khoảng $(-\infty;1)$ và $(2;+\infty)$”. Phân biệt điểm cực trị của hàm số ($x$), giá trị cực trị ($y$) và điểm cực trị của đồ thị $(x;y)$.`],
]);
add(12, "Vectơ và hệ tọa độ trong không gian", "Vectơ và hệ trục tọa độ trong không gian", [
  ["Quy tắc hình hộp", R`$\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}=\overrightarrow{AC'}$. Trọng tâm tứ diện: $\overrightarrow{GA}+\overrightarrow{GB}+\overrightarrow{GC}+\overrightarrow{GD}=\vec0$.`],
  ["Tọa độ", R`$\overrightarrow{AB}=(x_B-x_A;\,y_B-y_A;\,z_B-z_A)$; $|\vec a|=\sqrt{a_1^2+a_2^2+a_3^2}$.`],
  ["Tích vô hướng, góc", R`$$\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3,\qquad\cos(\vec a,\vec b)=\dfrac{\vec a\cdot\vec b}{|\vec a||\vec b|}$$`],
  ["Hình chiếu của điểm $M(a;b;c)$", R`Lên $(Oxy)$: $(a;b;0)$; lên trục $Ox$: $(a;0;0)$. Khoảng cách đến $(Oxy)$: $|c|$; đến trục $Ox$: $\sqrt{b^2+c^2}$.`],
]);
add(12, "Mẫu số liệu ghép nhóm: độ phân tán", "Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm", [
  ["Khoảng biến thiên", R`$R=a_{k+1}-a_1$ (đầu mút phải nhóm cuối trừ đầu mút trái nhóm đầu, không tính các nhóm có tần số 0 ở hai đầu).`],
  ["Khoảng tứ phân vị", R`$\Delta_Q=Q_3-Q_1$ với
$$Q_r=a_p+\dfrac{\frac{rn}4-(m_1+\cdots+m_{p-1})}{m_p}\cdot(a_{p+1}-a_p)$$`],
  ["Phương sai, độ lệch chuẩn", R`$$s^2=\dfrac1n\left(m_1x_1^2+\cdots+m_kx_k^2\right)-\overline x^2,\qquad s=\sqrt{s^2}$$
$x_i$ là giá trị đại diện của nhóm.`],
  ["Ý nghĩa", R`Độ lệch chuẩn càng nhỏ, số liệu càng tập trung quanh số trung bình (đồng đều hơn, ít rủi ro hơn).`],
  ["Bấm máy", R`fx-580VN X: SHIFT MENU, mũi tên xuống, 3 (Thống kê), 1 (bật tần số). MENU 6, chọn 1-Variable, nhập giá trị đại diện và tần số. OPTN 3: đọc $\overline x$, $\sigma^2x$, $\sigma x$. Không dùng $Q_1$, $Q_3$ trên máy cho mẫu ghép nhóm.`],
]);
add(12, "Nguyên hàm và tích phân", "Nguyên hàm và tích phân", [
  ["Bảng nguyên hàm", R`- $\int x^\alpha dx=\dfrac{x^{\alpha+1}}{\alpha+1}+C$ ($\alpha\ne-1$); $\int\dfrac1xdx=\ln|x|+C$
- $\int e^xdx=e^x+C$; $\int a^xdx=\dfrac{a^x}{\ln a}+C$
- $\int\sin x\,dx=-\cos x+C$; $\int\cos x\,dx=\sin x+C$
- $\int\dfrac1{\cos^2x}dx=\tan x+C$; $\int\dfrac1{\sin^2x}dx=-\cot x+C$`],
  ["Biến là $ax+b$", R`$\int f(ax+b)\,dx=\dfrac1aF(ax+b)+C$. Ví dụ $\int e^{2x}dx=\dfrac12e^{2x}+C$; $\int\dfrac{dx}{ax+b}=\dfrac1a\ln|ax+b|+C$.`],
  ["Tích phân", R`$$\int_a^bf(x)\,dx=F(b)-F(a),\qquad\int_a^bf=\int_a^cf+\int_c^bf$$`],
  ["Diện tích hình phẳng", R`$$S=\int_a^b|f(x)-g(x)|\,dx$$
Tìm giao điểm, xét dấu $f-g$ trên từng khoảng rồi mới bỏ dấu giá trị tuyệt đối.`],
  ["Thể tích", R`Tròn xoay quanh $Ox$: $V=\pi\int_a^bf^2(x)\,dx$. Biết diện tích thiết diện: $V=\int_a^bS(x)\,dx$.`],
  ["Chuyển động", R`$s=\int_{t_1}^{t_2}|v(t)|\,dt$ (quãng đường); $\int_{t_1}^{t_2}v(t)\,dt$ (độ dịch chuyển); $v(t)=\int a(t)\,dt$.`],
  ["Mẹo parabol", R`Diện tích cổng parabol cao $h$, rộng $a$: $S=\dfrac23ah$. Diện tích giữa parabol $y=ax^2+bx+c$ và đường thẳng cắt nó tại $x_1$, $x_2$: $S=\dfrac{|a|}6|x_1-x_2|^3$.`],
  ["Lỗi hay mắc", R`Quên số $\pi$ khi tính thể tích tròn xoay; bình phương hiệu $(f-g)^2$ thay vì $f^2-g^2$ khi quay phần giữa hai đồ thị.`],
]);
add(12, "Phương pháp tọa độ trong không gian", "Phương pháp tọa độ trong không gian", [
  ["Tích có hướng", R`$$[\vec a,\vec b]=\left(a_2b_3-a_3b_2;\ a_3b_1-a_1b_3;\ a_1b_2-a_2b_1\right)$$
vuông góc với cả $\vec a$ và $\vec b$.`],
  ["Mặt phẳng", R`- Qua $M(x_0;y_0;z_0)$, vectơ pháp tuyến $(A;B;C)$: $A(x-x_0)+B(y-y_0)+C(z-z_0)=0$
- Qua ba điểm $A,B,C$: $\vec n=[\overrightarrow{AB},\overrightarrow{AC}]$
- Theo đoạn chắn: $\dfrac xa+\dfrac yb+\dfrac zc=1$`],
  ["Đường thẳng", R`Tham số: $\begin{cases}x=x_0+at\\y=y_0+bt\\z=z_0+ct\end{cases}$; chính tắc: $\dfrac{x-x_0}a=\dfrac{y-y_0}b=\dfrac{z-z_0}c$ ($abc\ne0$).`],
  ["Mặt cầu", R`$(x-a)^2+(y-b)^2+(z-c)^2=R^2$ hoặc $x^2+y^2+z^2-2ax-2by-2cz+d=0$ với $R=\sqrt{a^2+b^2+c^2-d}$.`],
  ["Khoảng cách", R`$$d(M,(P))=\dfrac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}$$
Từ $M$ đến đường thẳng qua $A$, chỉ phương $\vec u$: $\dfrac{\left|[\overrightarrow{AM},\vec u]\right|}{|\vec u|}$.`],
  ["Góc", R`- Hai đường thẳng: $\cos\varphi=\dfrac{|\vec u_1\cdot\vec u_2|}{|\vec u_1||\vec u_2|}$
- Đường thẳng và mặt phẳng: $\sin\varphi=\dfrac{|\vec u\cdot\vec n|}{|\vec u||\vec n|}$
- Hai mặt phẳng: $\cos\varphi=\dfrac{|\vec n_1\cdot\vec n_2|}{|\vec n_1||\vec n_2|}$`],
  ["Mặt phẳng và mặt cầu", R`$d(I,(P))<R$: cắt theo đường tròn bán kính $r=\sqrt{R^2-d^2}$; $=R$: tiếp xúc; $>R$: không cắt.`],
  ["Lỗi hay mắc", R`Góc giữa đường thẳng và mặt phẳng dùng **sin**, các góc còn lại dùng cos. Công thức chính tắc: dấu trong $x-x_0$ ngược với tọa độ điểm.`],
]);
add(12, "Xác suất có điều kiện", "Xác suất có điều kiện", [
  ["Định nghĩa", R`$$P(A\mid B)=\dfrac{P(AB)}{P(B)}\ (P(B)>0),\qquad P(AB)=P(B)\,P(A\mid B)$$`],
  ["Công thức xác suất toàn phần", R`$$P(A)=P(B)\,P(A\mid B)+P(\overline B)\,P(A\mid\overline B)$$`],
  ["Công thức Bayes", R`$$P(B\mid A)=\dfrac{P(B)\,P(A\mid B)}{P(B)\,P(A\mid B)+P(\overline B)\,P(A\mid\overline B)}$$`],
  ["Cách làm nhanh", R`Vẽ sơ đồ cây, nhân xác suất dọc theo nhánh, cộng các nhánh dẫn đến cùng kết quả. Hoặc giả sử có 1000 (10000) đối tượng rồi lập bảng $2\times2$.`],
  ["Lỗi hay mắc", R`$P(A\mid B)$ khác $P(B\mid A)$. Xét nghiệm đúng 95% không có nghĩa là người dương tính có 95% khả năng mắc bệnh.`],
]);
})();
