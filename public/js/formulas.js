/* Sổ tay công thức Toán 9 (SGK Kết nối tri thức với cuộc sống). */
const R = String.raw;
window.FORMULAS = [
  { icon: "⚖️", title: "Phương trình & hệ PT bậc nhất hai ẩn", topic: "Phương trình và hệ phương trình bậc nhất hai ẩn", sim: "linsys", items: [
    ["Phương trình bậc nhất hai ẩn", R`$ax + by = c$ với $a, b$ không đồng thời bằng $0$. Mỗi nghiệm $(x_0; y_0)$ là một điểm trên đường thẳng $ax+by=c$.`],
    ["Hệ hai phương trình", R`$$\begin{cases} ax + by = c \\ a'x + b'y = c' \end{cases}$$`],
    ["Số nghiệm (khi $a',b',c' \ne 0$)", R`- $\dfrac{a}{a'} \ne \dfrac{b}{b'}$: **một nghiệm duy nhất** (hai đường cắt nhau)
- $\dfrac{a}{a'} = \dfrac{b}{b'} \ne \dfrac{c}{c'}$: **vô nghiệm** (song song)
- $\dfrac{a}{a'} = \dfrac{b}{b'} = \dfrac{c}{c'}$: **vô số nghiệm** (trùng nhau)`],
    ["Phương pháp thế", R`Từ một phương trình rút $x$ (hoặc $y$) rồi thế vào phương trình kia.`],
    ["Phương pháp cộng đại số", R`Nhân hai vế để hệ số của một ẩn bằng nhau (hoặc đối nhau) rồi trừ (hoặc cộng) hai phương trình.`],
    ["Giải bài toán bằng cách lập hệ", R`1) Chọn ẩn, đặt điều kiện → 2) Biểu diễn các đại lượng, lập hệ → 3) Giải hệ → 4) Đối chiếu điều kiện, kết luận.`],
  ] },
  { icon: "📏", title: "Phương trình & bất phương trình một ẩn", topic: "Phương trình và bất phương trình bậc nhất một ẩn", items: [
    ["Phương trình tích", R`$A(x)\cdot B(x) = 0 \iff A(x) = 0$ hoặc $B(x) = 0$`],
    ["Phương trình chứa ẩn ở mẫu", R`1) Tìm **điều kiện xác định** (mẫu $\ne 0$) → 2) Quy đồng, khử mẫu → 3) Giải → 4) Loại nghiệm không thỏa ĐKXĐ.`],
    ["Bất đẳng thức – tính chất", R`- $a < b \Rightarrow a + c < b + c$
- $a < b,\ c > 0 \Rightarrow ac < bc$
- $a < b,\ c < 0 \Rightarrow ac > bc$ (**đổi chiều**!)
- $a < b,\ b < c \Rightarrow a < c$ (bắc cầu)`],
    ["Bất phương trình bậc nhất một ẩn", R`$ax + b > 0\ (a \ne 0)$: nếu $a>0$ thì $x > -\dfrac{b}{a}$; nếu $a<0$ thì $x < -\dfrac{b}{a}$.`],
  ] },
  { icon: "√", title: "Căn bậc hai & căn bậc ba", topic: "Căn bậc hai và căn bậc ba", sim: "sqrt", items: [
    ["Căn bậc hai số học", R`$\sqrt{a} = x \iff x \ge 0$ và $x^2 = a$ (với $a \ge 0$)`],
    ["Hằng đẳng thức", R`$\sqrt{A^2} = |A| = \begin{cases} A & \text{nếu } A \ge 0 \\ -A & \text{nếu } A < 0 \end{cases}$`],
    ["Điều kiện xác định", R`$\sqrt{A}$ xác định $\iff A \ge 0$;  $\dfrac{1}{\sqrt{A}}$ xác định $\iff A > 0$`],
    ["Khai phương tích, thương", R`$\sqrt{AB} = \sqrt{A}\cdot\sqrt{B}\ (A,B \ge 0)$;  $\sqrt{\dfrac{A}{B}} = \dfrac{\sqrt{A}}{\sqrt{B}}\ (A \ge 0, B > 0)$`],
    ["Đưa thừa số ra ngoài / vào trong", R`$\sqrt{A^2B} = |A|\sqrt{B}\ (B\ge0)$;  $A\sqrt{B} = \sqrt{A^2B}$ nếu $A\ge0$, $= -\sqrt{A^2B}$ nếu $A<0$`],
    ["Trục căn thức ở mẫu", R`$\dfrac{A}{\sqrt{B}} = \dfrac{A\sqrt{B}}{B}$;  $\dfrac{C}{\sqrt{A} \pm \sqrt{B}} = \dfrac{C(\sqrt{A} \mp \sqrt{B})}{A - B}$`],
    ["Căn bậc ba", R`$\sqrt[3]{a} = x \iff x^3 = a$ (mọi số thực $a$);  $\sqrt[3]{ab} = \sqrt[3]{a}\cdot\sqrt[3]{b}$`],
  ] },
  { icon: "📐", title: "Hệ thức lượng trong tam giác vuông", topic: "Hệ thức lượng trong tam giác vuông", sim: "trig", items: [
    ["Tỉ số lượng giác góc nhọn $\alpha$", R`$\sin\alpha = \dfrac{\text{đối}}{\text{huyền}},\ \cos\alpha = \dfrac{\text{kề}}{\text{huyền}},\ \tan\alpha = \dfrac{\text{đối}}{\text{kề}},\ \cot\alpha = \dfrac{\text{kề}}{\text{đối}}$
*Mẹo nhớ:* "**Sin đi học, Cos không hư, Tan đoàn kết, Cot kết đoàn**".`],
    ["Góc phụ nhau ($\alpha + \beta = 90^\circ$)", R`$\sin\alpha = \cos\beta,\ \cos\alpha = \sin\beta,\ \tan\alpha = \cot\beta,\ \cot\alpha = \tan\beta$`],
    ["Hệ thức cơ bản", R`$\sin^2\alpha + \cos^2\alpha = 1$;  $\tan\alpha\cdot\cot\alpha = 1$;  $\tan\alpha = \dfrac{\sin\alpha}{\cos\alpha}$`],
    ["Góc đặc biệt", R`| | $30^\circ$ | $45^\circ$ | $60^\circ$ |
|---|---|---|---|
| $\sin$ | $\frac12$ | $\frac{\sqrt2}{2}$ | $\frac{\sqrt3}{2}$ |
| $\cos$ | $\frac{\sqrt3}{2}$ | $\frac{\sqrt2}{2}$ | $\frac12$ |
| $\tan$ | $\frac{\sqrt3}{3}$ | $1$ | $\sqrt3$ |`],
    ["Cạnh và góc (tam giác $ABC$ vuông tại $A$)", R`$b = a\sin B = a\cos C$;  $b = c\tan B = c\cot C$  (cạnh góc vuông = huyền × sin góc đối = cạnh kia × tan góc đối)`],
  ] },
  { icon: "⭕", title: "Đường tròn", topic: "Đường tròn", sim: "circle", items: [
    ["Chu vi, diện tích", R`$C = 2\pi R$;  $S = \pi R^2$`],
    ["Độ dài cung $n^\circ$", R`$l = \dfrac{\pi R n}{180}$`],
    ["Diện tích hình quạt $n^\circ$", R`$S_q = \dfrac{\pi R^2 n}{360} = \dfrac{l R}{2}$`],
    ["Hình vành khuyên", R`$S = \pi(R^2 - r^2)$`],
    ["Vị trí đường thẳng – đường tròn ($d$ = khoảng cách từ tâm)", R`$d < R$: cắt nhau (2 điểm chung) · $d = R$: tiếp xúc · $d > R$: không giao`],
    ["Tiếp tuyến", R`Tiếp tuyến **vuông góc** với bán kính tại tiếp điểm. Hai tiếp tuyến cắt nhau tại $M$: $MA = MB$, $MO$ là phân giác $\widehat{AMB}$.`],
    ["Dây và đường kính", R`Đường kính vuông góc với dây thì đi qua trung điểm dây. Dây lớn nhất là đường kính.`],
  ] },
  { icon: "📈", title: "Hàm số $y = ax^2$ & phương trình bậc hai", topic: "Hàm số y = ax² và phương trình bậc hai", sim: "parabola", items: [
    ["Đồ thị $y = ax^2\ (a \ne 0)$", R`Parabol đỉnh $O$, nhận $Oy$ làm trục đối xứng. $a > 0$: bề lõm hướng lên, $a<0$: hướng xuống.`],
    ["Biệt thức", R`$ax^2 + bx + c = 0\ (a\ne0)$, $\Delta = b^2 - 4ac$`],
    ["Công thức nghiệm", R`- $\Delta > 0$: $x_{1,2} = \dfrac{-b \pm \sqrt{\Delta}}{2a}$
- $\Delta = 0$: nghiệm kép $x = -\dfrac{b}{2a}$
- $\Delta < 0$: vô nghiệm`],
    ["Công thức nghiệm thu gọn ($b = 2b'$)", R`$\Delta' = b'^2 - ac$, $x_{1,2} = \dfrac{-b' \pm \sqrt{\Delta'}}{a}$`],
    ["Định lí Vi-ét", R`$$x_1 + x_2 = -\frac{b}{a},\qquad x_1 x_2 = \frac{c}{a}$$`],
    ["Nhẩm nghiệm", R`- $a + b + c = 0 \Rightarrow x_1 = 1,\ x_2 = \dfrac{c}{a}$
- $a - b + c = 0 \Rightarrow x_1 = -1,\ x_2 = -\dfrac{c}{a}$`],
    ["Tìm hai số biết tổng $S$, tích $P$", R`Là nghiệm của $X^2 - SX + P = 0$ (điều kiện $S^2 \ge 4P$)`],
    ["Biểu thức đối xứng", R`$x_1^2 + x_2^2 = S^2 - 2P$;  $\dfrac{1}{x_1} + \dfrac{1}{x_2} = \dfrac{S}{P}$;  $(x_1 - x_2)^2 = S^2 - 4P$`],
  ] },
  { icon: "📊", title: "Tần số & tần số tương đối", topic: "Tần số và tần số tương đối", items: [
    ["Tần số", R`Số lần giá trị $x_i$ xuất hiện, kí hiệu $n_i$; tổng các tần số $= N$ (cỡ mẫu).`],
    ["Tần số tương đối", R`$f_i = \dfrac{n_i}{N}\cdot 100\%$`],
    ["Ghép nhóm", R`Nhóm $[a; b)$ có độ dài $b - a$; tần số nhóm là số giá trị thuộc nhóm. Biểu diễn bằng biểu đồ cột/tần số tương đối dạng cột, đoạn thẳng, hình quạt.`],
  ] },
  { icon: "🎲", title: "Xác suất", topic: "Xác suất", sim: "prob", items: [
    ["Không gian mẫu", R`$\Omega$ là tập tất cả kết quả có thể của phép thử; $n(\Omega)$ là số phần tử.`],
    ["Xác suất của biến cố $A$", R`$P(A) = \dfrac{n(A)}{n(\Omega)}$ (các kết quả đồng khả năng), $0 \le P(A) \le 1$`],
    ["Mẹo", R`Liệt kê bằng **bảng** (gieo 2 xúc xắc: $6\times6 = 36$ kết quả) hoặc **sơ đồ cây**.`],
  ] },
  { icon: "🔷", title: "Đường tròn ngoại tiếp, nội tiếp", topic: "Đường tròn ngoại tiếp và nội tiếp", sim: "inscribed", items: [
    ["Góc nội tiếp", R`Bằng **nửa** số đo cung bị chắn. Góc nội tiếp chắn nửa đường tròn là góc vuông.`],
    ["Góc ở tâm", R`Bằng số đo cung bị chắn.`],
    ["Tứ giác nội tiếp", R`Tổng hai góc đối $= 180^\circ$. Dấu hiệu: hai đỉnh kề cùng nhìn một cạnh dưới hai góc bằng nhau.`],
    ["Tam giác vuông", R`Tâm đường tròn ngoại tiếp là **trung điểm cạnh huyền**, $R = \dfrac{\text{huyền}}{2}$.`],
    ["Tam giác đều cạnh $a$", R`$R = \dfrac{a\sqrt3}{3}$,  $r = \dfrac{a\sqrt3}{6}$`],
  ] },
  { icon: "⬡", title: "Đa giác đều & phép quay", topic: "Đa giác đều và phép quay", items: [
    ["Đa giác đều $n$ cạnh", R`Mỗi góc trong bằng $\dfrac{(n-2)\cdot180^\circ}{n}$`],
    ["Phép quay giữ nguyên đa giác đều", R`Phép quay tâm $O$ góc $\dfrac{k\cdot 360^\circ}{n}$ ($k = 1, 2, …, n$) biến đa giác đều $n$ cạnh thành chính nó.`],
  ] },
  { icon: "🧊", title: "Hình trụ, hình nón, hình cầu", topic: "Hình trụ, hình nón, hình cầu", sim: "solids", items: [
    ["Hình trụ (bán kính $r$, chiều cao $h$)", R`$S_{xq} = 2\pi r h$;  $S_{tp} = 2\pi r h + 2\pi r^2$;  $V = \pi r^2 h$`],
    ["Hình nón (đường sinh $l$)", R`$S_{xq} = \pi r l$;  $S_{tp} = \pi r l + \pi r^2$;  $V = \dfrac{1}{3}\pi r^2 h$;  $l^2 = r^2 + h^2$`],
    ["Hình cầu", R`$S = 4\pi R^2$;  $V = \dfrac{4}{3}\pi R^3$`],
  ] },
];
