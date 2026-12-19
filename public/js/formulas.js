/* Sổ tay công thức Toán 9 (SGK Kết nối tri thức với cuộc sống). */
const R = String.raw;
window.FORMULAS = [
  { icon: "⚖️", title: "Phương trình & hệ PT bậc nhất hai ẩn", topic: "Phương trình và hệ phương trình bậc nhất hai ẩn", sim: "linsys", items: [
    ["Phương trình bậc nhất hai ẩn", R`$ax + by = c$ với $a, b$ không đồng thời bằng $0$. Mỗi nghiệm $(x_0; y_0)$ là một điểm trên đường thẳng $ax+by=c$.`],
    ["Hệ hai phương trình", R`$$\begin{cases} ax + by = c \\ a'x + b'y = c' \end{cases}$$`],
    [R`Số nghiệm (khi $a',b',c' \ne 0$)`, R`- $\dfrac{a}{a'} \ne \dfrac{b}{b'}$: **một nghiệm duy nhất** (hai đường cắt nhau)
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
    [R`Tỉ số lượng giác góc nhọn $\alpha$`, R`$\sin\alpha = \dfrac{\text{đối}}{\text{huyền}},\ \cos\alpha = \dfrac{\text{kề}}{\text{huyền}},\ \tan\alpha = \dfrac{\text{đối}}{\text{kề}},\ \cot\alpha = \dfrac{\text{kề}}{\text{đối}}$
*Mẹo nhớ:* "**Sin đi học, Cos không hư, Tan đoàn kết, Cot kết đoàn**".`],
    [R`Góc phụ nhau ($\alpha + \beta = 90^\circ$)`, R`$\sin\alpha = \cos\beta,\ \cos\alpha = \sin\beta,\ \tan\alpha = \cot\beta,\ \cot\alpha = \tan\beta$`],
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
    [R`Độ dài cung $n^\circ$`, R`$l = \dfrac{\pi R n}{180}$`],
    [R`Diện tích hình quạt $n^\circ$`, R`$S_q = \dfrac{\pi R^2 n}{360} = \dfrac{l R}{2}$`],
    ["Hình vành khuyên", R`$S = \pi(R^2 - r^2)$`],
    ["Vị trí đường thẳng – đường tròn ($d$ = khoảng cách từ tâm)", R`$d < R$: cắt nhau (2 điểm chung) · $d = R$: tiếp xúc · $d > R$: không giao`],
    ["Tiếp tuyến", R`Tiếp tuyến **vuông góc** với bán kính tại tiếp điểm. Hai tiếp tuyến cắt nhau tại $M$: $MA = MB$, $MO$ là phân giác $\widehat{AMB}$.`],
    ["Dây và đường kính", R`Đường kính vuông góc với dây thì đi qua trung điểm dây. Dây lớn nhất là đường kính.`],
  ] },
  { icon: "📈", title: "Hàm số $y = ax^2$ & phương trình bậc hai", topic: "Hàm số y = ax² và phương trình bậc hai", sim: "parabola", items: [
    [R`Đồ thị $y = ax^2\ (a \ne 0)$`, R`Parabol đỉnh $O$, nhận $Oy$ làm trục đối xứng. $a > 0$: bề lõm hướng lên, $a<0$: hướng xuống.`],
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

// ---------- Lớp 6, 7, 8 (SGK Kết nối tri thức) ----------
window.FORMULAS.push(
  // Lớp 6
  { grade: 6, icon: "🔢", title: "Số tự nhiên và lũy thừa", topic: "Tập hợp các số tự nhiên", items: [
    ["Thứ tự thực hiện phép tính", R`Trong ngoặc trước: $( \,) \to [\,] \to \{\,\}$. Không có ngoặc: **lũy thừa → nhân, chia → cộng, trừ** (từ trái sang phải).`],
    ["Lũy thừa", R`$a^n = \underbrace{a \cdot a \cdots a}_{n \text{ thừa số}}$;  $a^1 = a$;  $a^0 = 1\ (a \ne 0)$`],
    ["Nhân, chia hai lũy thừa cùng cơ số", R`$a^m \cdot a^n = a^{m+n}$;  $a^m : a^n = a^{m-n}\ (a \ne 0,\ m \ge n)$`],
    ["Tính chất phép tính", R`Giao hoán, kết hợp; phân phối: $a(b + c) = ab + ac$, $a(b - c) = ab - ac$.`],
  ] },
  { grade: 6, icon: "➗", title: "Chia hết, ƯCLN, BCNN", topic: "Tính chia hết trong tập hợp các số tự nhiên", items: [
    ["Dấu hiệu chia hết", R`- Cho $2$: chữ số tận cùng chẵn. Cho $5$: tận cùng $0$ hoặc $5$.
- Cho $3$: tổng các chữ số chia hết cho $3$. Cho $9$: tổng các chữ số chia hết cho $9$.`],
    ["Tính chất chia hết của tổng", R`Nếu $a \,\vdots\, m$ và $b \,\vdots\, m$ thì $(a + b) \,\vdots\, m$. Nếu chỉ một số hạng không chia hết cho $m$ thì tổng không chia hết cho $m$.`],
    ["Số nguyên tố", R`Số tự nhiên lớn hơn $1$ chỉ có hai ước là $1$ và chính nó. Phân tích ra thừa số nguyên tố: vd $60 = 2^2 \cdot 3 \cdot 5$.`],
    ["Tìm ƯCLN", R`Phân tích ra thừa số nguyên tố → chọn thừa số **chung** → lấy số mũ **nhỏ nhất** → nhân lại.`],
    ["Tìm BCNN", R`Phân tích ra thừa số nguyên tố → chọn thừa số **chung và riêng** → lấy số mũ **lớn nhất** → nhân lại. Ghi nhớ: $\text{ƯCLN}(a,b) \cdot \text{BCNN}(a,b) = a \cdot b$.`],
  ] },
  { grade: 6, icon: "➖", title: "Số nguyên", topic: "Số nguyên", items: [
    ["Cộng hai số nguyên", R`Cùng dấu: cộng phần số tự nhiên, giữ dấu chung. Khác dấu: lấy số lớn trừ số nhỏ (phần số tự nhiên), dấu của số có phần số tự nhiên lớn hơn.`],
    ["Trừ số nguyên", R`$a - b = a + (-b)$`],
    ["Quy tắc dấu ngoặc", R`Trước ngoặc là dấu "$-$": bỏ ngoặc thì **đổi dấu** mọi số hạng trong ngoặc. Dấu "$+$": giữ nguyên.`],
    ["Nhân hai số nguyên", R`$(+)\cdot(+) = (+)$;  $(-)\cdot(-) = (+)$;  $(+)\cdot(-) = (-)$`],
  ] },
  { grade: 6, icon: "🍕", title: "Phân số", topic: "Phân số", items: [
    ["Tính chất cơ bản", R`$\dfrac{a}{b} = \dfrac{a \cdot m}{b \cdot m} = \dfrac{a : n}{b : n}$ ($m \ne 0$, $n$ là ước chung). Rút gọn tối giản: chia cả tử và mẫu cho ƯCLN.`],
    ["Hai phân số bằng nhau", R`$\dfrac{a}{b} = \dfrac{c}{d} \iff a \cdot d = b \cdot c$`],
    ["Cộng, trừ", R`Quy đồng mẫu (mẫu chung là BCNN các mẫu) rồi cộng/trừ tử, giữ mẫu: $\dfrac{a}{m} \pm \dfrac{b}{m} = \dfrac{a \pm b}{m}$.`],
    ["Nhân, chia", R`$\dfrac{a}{b} \cdot \dfrac{c}{d} = \dfrac{ac}{bd}$;  $\dfrac{a}{b} : \dfrac{c}{d} = \dfrac{a}{b} \cdot \dfrac{d}{c}$`],
    ["Giá trị phân số của một số", R`$\dfrac{m}{n}$ của $b$ là $b \cdot \dfrac{m}{n}$. Tìm một số biết $\dfrac{m}{n}$ của nó bằng $a$: lấy $a : \dfrac{m}{n}$.`],
  ] },
  { grade: 6, icon: "💯", title: "Số thập phân và tỉ số phần trăm", topic: "Số thập phân", items: [
    ["Tỉ số phần trăm của $a$ và $b$", R`$\dfrac{a}{b} \cdot 100\%$`],
    [R`$m\%$ của một số`, R`$m\%$ của $b$ là $b \cdot \dfrac{m}{100}$. Tìm số biết $m\%$ của nó là $a$: $a : \dfrac{m}{100}$.`],
    ["Làm tròn", R`Chữ số bỏ đi đầu tiên $\ge 5$: tăng chữ số giữ lại cuối cùng thêm $1$; $< 5$: giữ nguyên.`],
  ] },
  { grade: 6, icon: "🔷", title: "Hình phẳng trong thực tiễn", topic: "Một số hình phẳng trong thực tiễn", items: [
    ["Hình chữ nhật (dài $a$, rộng $b$)", R`$C = 2(a + b)$;  $S = a \cdot b$`],
    ["Hình vuông cạnh $a$", R`$C = 4a$;  $S = a^2$`],
    ["Hình thoi (hai đường chéo $m, n$)", R`$S = \dfrac{m \cdot n}{2}$;  $C = 4a$`],
    ["Hình bình hành (đáy $a$, cao $h$)", R`$S = a \cdot h$`],
    ["Hình thang (đáy $a, b$, cao $h$)", R`$S = \dfrac{(a + b) \cdot h}{2}$`],
  ] },
  { grade: 6, icon: "📍", title: "Điểm, đường thẳng, đoạn thẳng, góc", topic: "Những hình hình học cơ bản", items: [
    ["Trung điểm", R`$M$ là trung điểm $AB$ $\iff$ $M$ nằm giữa $A, B$ và $MA = MB = \dfrac{AB}{2}$.`],
    ["Cộng đoạn thẳng", R`$M$ nằm giữa $A$ và $B$ thì $AM + MB = AB$.`],
    ["Các loại góc", R`Góc nhọn $< 90^\circ$; góc vuông $= 90^\circ$; góc tù: từ $90^\circ$ đến $180^\circ$; góc bẹt $= 180^\circ$.`],
  ] },
  // Lớp 7
  { grade: 7, icon: "½", title: "Số hữu tỉ", topic: "Số hữu tỉ", items: [
    ["Số hữu tỉ", R`Viết được dưới dạng $\dfrac{a}{b}$ với $a, b \in \mathbb{Z}$, $b \ne 0$. Tập hợp kí hiệu $\mathbb{Q}$.`],
    ["Lũy thừa", R`$x^m \cdot x^n = x^{m+n}$;  $x^m : x^n = x^{m-n}$;  $(x^m)^n = x^{m \cdot n}$;  $(xy)^n = x^n y^n$;  $\left(\dfrac{x}{y}\right)^n = \dfrac{x^n}{y^n}$`],
    ["Quy tắc chuyển vế", R`Chuyển một số hạng sang vế kia thì **đổi dấu** số hạng đó: $x + a = b \Rightarrow x = b - a$.`],
  ] },
  { grade: 7, icon: "√", title: "Số thực, căn bậc hai, giá trị tuyệt đối", topic: "Số thực", items: [
    ["Căn bậc hai số học", R`Với $a \ge 0$: $\sqrt{a} = x \iff x \ge 0$ và $x^2 = a$. Vd $\sqrt{49} = 7$.`],
    ["Giá trị tuyệt đối", R`$|x| = x$ nếu $x \ge 0$;  $|x| = -x$ nếu $x < 0$. Luôn có $|x| \ge 0$.`],
    ["Số thực", R`Số thực gồm số hữu tỉ (thập phân hữu hạn hoặc vô hạn tuần hoàn) và số vô tỉ (thập phân vô hạn không tuần hoàn, vd $\sqrt{2}$, $\pi$).`],
  ] },
  { grade: 7, icon: "∥", title: "Góc và đường thẳng song song", topic: "Góc và đường thẳng song song", items: [
    ["Hai góc kề bù, đối đỉnh", R`Hai góc kề bù có tổng $180^\circ$. Hai góc đối đỉnh thì bằng nhau.`],
    ["Tia phân giác", R`$Oz$ là tia phân giác của $\widehat{xOy}$ thì $\widehat{xOz} = \widehat{zOy} = \dfrac{\widehat{xOy}}{2}$.`],
    ["Dấu hiệu hai đường thẳng song song", R`Đường thẳng cắt hai đường thẳng tạo ra một cặp góc **so le trong bằng nhau** hoặc **đồng vị bằng nhau** thì hai đường thẳng đó song song.`],
    ["Tiên đề Euclid", R`Qua một điểm ở ngoài một đường thẳng chỉ có **một** đường thẳng song song với đường thẳng đó.`],
  ] },
  { grade: 7, icon: "🔺", title: "Tam giác bằng nhau", topic: "Tam giác bằng nhau", items: [
    ["Tổng ba góc", R`$\widehat{A} + \widehat{B} + \widehat{C} = 180^\circ$. Góc ngoài bằng tổng hai góc trong không kề với nó.`],
    ["Các trường hợp bằng nhau", R`**c.c.c** (ba cạnh); **c.g.c** (hai cạnh và góc xen giữa); **g.c.g** (một cạnh và hai góc kề).`],
    ["Tam giác vuông bằng nhau", R`Hai cạnh góc vuông; cạnh góc vuông và góc nhọn kề; **cạnh huyền – góc nhọn**; **cạnh huyền – cạnh góc vuông**.`],
    ["Tam giác cân", R`Hai cạnh bên bằng nhau $\iff$ hai góc ở đáy bằng nhau. Tam giác đều: ba góc bằng $60^\circ$.`],
    ["Đường trung trực", R`Điểm nằm trên đường trung trực của đoạn thẳng thì cách đều hai đầu mút đoạn thẳng đó.`],
  ] },
  { grade: 7, icon: "⚖️", title: "Tỉ lệ thức và đại lượng tỉ lệ", topic: "Tỉ lệ thức và đại lượng tỉ lệ", items: [
    ["Tính chất tỉ lệ thức", R`$\dfrac{a}{b} = \dfrac{c}{d} \Rightarrow a \cdot d = b \cdot c$`],
    ["Dãy tỉ số bằng nhau", R`$\dfrac{a}{b} = \dfrac{c}{d} = \dfrac{e}{f} = \dfrac{a + c + e}{b + d + f} = \dfrac{a - c + e}{b - d + f}$ (mẫu khác $0$)`],
    ["Tỉ lệ thuận", R`$y = kx$ ($k \ne 0$): $\dfrac{y_1}{x_1} = \dfrac{y_2}{x_2} = k$`],
    ["Tỉ lệ nghịch", R`$y = \dfrac{a}{x}$ ($a \ne 0$): $x_1 y_1 = x_2 y_2 = a$`],
  ] },
  { grade: 7, icon: "🧮", title: "Đa thức một biến", topic: "Biểu thức đại số và đa thức một biến", items: [
    ["Bậc, hệ số", R`Sắp xếp theo lũy thừa giảm dần. Bậc là số mũ cao nhất (của hạng tử có hệ số khác $0$); hệ số tự do là hạng tử không chứa biến.`],
    ["Nghiệm của đa thức", R`$x = a$ là nghiệm của $P(x)$ nếu $P(a) = 0$.`],
    ["Nhân đa thức", R`Nhân từng hạng tử của đa thức này với từng hạng tử của đa thức kia rồi cộng lại, thu gọn.`],
    ["Chia đa thức", R`Đặt phép chia như chia số: $A = B \cdot Q + R$ (bậc $R$ nhỏ hơn bậc $B$).`],
  ] },
  { grade: 7, icon: "📐", title: "Quan hệ trong tam giác", topic: "Quan hệ giữa các yếu tố trong một tam giác", items: [
    ["Góc và cạnh đối diện", R`Trong một tam giác, góc lớn hơn đối diện cạnh lớn hơn và ngược lại.`],
    ["Bất đẳng thức tam giác", R`$|b - c| < a < b + c$`],
    ["Đường vuông góc, đường xiên", R`Đường vuông góc ngắn hơn mọi đường xiên kẻ từ cùng một điểm.`],
    ["Các điểm đồng quy", R`Trọng tâm $G$ (giao 3 trung tuyến): $AG = \dfrac{2}{3}AM$. Giao 3 phân giác cách đều 3 cạnh; giao 3 trung trực cách đều 3 đỉnh; 3 đường cao đồng quy tại trực tâm.`],
  ] },
  { grade: 7, icon: "🎲", title: "Biến cố và xác suất", topic: "Làm quen với biến cố và xác suất của biến cố", items: [
    ["Loại biến cố", R`Chắc chắn (xác suất $1$), không thể (xác suất $0$), ngẫu nhiên (giữa $0$ và $1$).`],
    ["Các kết quả đồng khả năng", R`Nếu có $n$ kết quả có khả năng như nhau thì xác suất của mỗi kết quả là $\dfrac{1}{n}$.`],
  ] },
  { grade: 7, icon: "📦", title: "Hình hộp, lập phương, lăng trụ đứng", topic: "Hình hộp chữ nhật, hình lập phương, lăng trụ đứng", items: [
    ["Hình hộp chữ nhật ($a, b, c$)", R`$S_{xq} = 2(a + b)c$;  $V = abc$`],
    ["Hình lập phương cạnh $a$", R`$S_{xq} = 4a^2$;  $S_{tp} = 6a^2$;  $V = a^3$`],
    ["Lăng trụ đứng", R`$S_{xq} = C_{đáy} \cdot h$;  $V = S_{đáy} \cdot h$`],
  ] },
  // Lớp 8
  { grade: 8, icon: "🧮", title: "Đa thức", topic: "Đa thức", items: [
    ["Đơn thức đồng dạng", R`Có hệ số khác $0$ và cùng phần biến. Cộng/trừ: cộng/trừ hệ số, giữ phần biến.`],
    ["Nhân đơn thức với đa thức", R`$A(B + C) = AB + AC$`],
    ["Nhân đa thức với đa thức", R`$(A + B)(C + D) = AC + AD + BC + BD$`],
    ["Chia đa thức cho đơn thức", R`Chia từng hạng tử của đa thức cho đơn thức (khi mỗi hạng tử chia hết).`],
  ] },
  { grade: 8, icon: "⭐", title: "7 hằng đẳng thức đáng nhớ", topic: "Hằng đẳng thức đáng nhớ và ứng dụng", items: [
    ["Bình phương", R`$(A + B)^2 = A^2 + 2AB + B^2$;  $(A - B)^2 = A^2 - 2AB + B^2$`],
    ["Hiệu hai bình phương", R`$A^2 - B^2 = (A - B)(A + B)$`],
    ["Lập phương", R`$(A + B)^3 = A^3 + 3A^2B + 3AB^2 + B^3$;  $(A - B)^3 = A^3 - 3A^2B + 3AB^2 - B^3$`],
    ["Tổng, hiệu hai lập phương", R`$A^3 + B^3 = (A + B)(A^2 - AB + B^2)$;  $A^3 - B^3 = (A - B)(A^2 + AB + B^2)$`],
    ["Phân tích thành nhân tử", R`Đặt nhân tử chung → dùng hằng đẳng thức → nhóm hạng tử (thường phối hợp nhiều cách).`],
  ] },
  { grade: 8, icon: "⬛", title: "Tứ giác", topic: "Tứ giác", items: [
    ["Tổng các góc", R`Tổng bốn góc của một tứ giác bằng $360^\circ$.`],
    ["Hình bình hành", R`Các cạnh đối song song và bằng nhau; các góc đối bằng nhau; hai đường chéo cắt nhau tại trung điểm mỗi đường.`],
    ["Hình chữ nhật", R`Hình bình hành có một góc vuông, hoặc có hai đường chéo bằng nhau.`],
    ["Hình thoi", R`Hình bình hành có hai cạnh kề bằng nhau, hoặc hai đường chéo vuông góc, hoặc một đường chéo là phân giác.`],
    ["Hình vuông", R`Hình chữ nhật có hai cạnh kề bằng nhau (hoặc hình thoi có một góc vuông).`],
  ] },
  { grade: 8, icon: "📏", title: "Định lí Thalès", topic: "Định lí Thalès", items: [
    ["Định lí Thalès", R`$MN \parallel BC$ ($M \in AB$, $N \in AC$) $\Rightarrow \dfrac{AM}{AB} = \dfrac{AN}{AC}$, $\dfrac{AM}{MB} = \dfrac{AN}{NC}$. Định lí đảo cũng đúng.`],
    ["Đường trung bình tam giác", R`Song song với cạnh thứ ba và bằng **nửa** cạnh ấy.`],
    ["Tính chất đường phân giác", R`$AD$ là phân giác của $\triangle ABC$ thì $\dfrac{DB}{DC} = \dfrac{AB}{AC}$.`],
  ] },
  { grade: 8, icon: "➗", title: "Phân thức đại số", topic: "Phân thức đại số", items: [
    ["Điều kiện xác định", R`$\dfrac{A}{B}$ xác định khi $B \ne 0$.`],
    ["Tính chất cơ bản", R`$\dfrac{A}{B} = \dfrac{A \cdot M}{B \cdot M}$ ($M \ne 0$). Rút gọn: phân tích tử, mẫu thành nhân tử rồi chia cho nhân tử chung.`],
    ["Cộng, trừ", R`Quy đồng mẫu thức rồi cộng/trừ tử: $\dfrac{A}{M} \pm \dfrac{B}{M} = \dfrac{A \pm B}{M}$.`],
    ["Nhân, chia", R`$\dfrac{A}{B} \cdot \dfrac{C}{D} = \dfrac{AC}{BD}$;  $\dfrac{A}{B} : \dfrac{C}{D} = \dfrac{A}{B} \cdot \dfrac{D}{C}$`],
  ] },
  { grade: 8, icon: "📈", title: "Phương trình bậc nhất, hàm số bậc nhất", topic: "Phương trình bậc nhất và hàm số bậc nhất", items: [
    ["Phương trình bậc nhất một ẩn", R`$ax + b = 0$ ($a \ne 0$) có nghiệm duy nhất $x = -\dfrac{b}{a}$.`],
    ["Giải bài toán bằng cách lập phương trình", R`1) Chọn ẩn, điều kiện → 2) Biểu diễn đại lượng, lập phương trình → 3) Giải → 4) Đối chiếu điều kiện, kết luận.`],
    ["Hàm số bậc nhất", R`$y = ax + b$ ($a \ne 0$): đồ thị là đường thẳng; $a$ là **hệ số góc**; cắt trục tung tại $(0; b)$.`],
    ["Vị trí hai đường thẳng", R`$y = ax + b$ và $y = a'x + b'$: song song $\iff a = a', b \ne b'$; cắt nhau $\iff a \ne a'$; trùng $\iff a = a', b = b'$.`],
  ] },
  { grade: 8, icon: "🔺", title: "Tam giác đồng dạng, định lí Pythagore", topic: "Tam giác đồng dạng", items: [
    ["Các trường hợp đồng dạng", R`**c.c.c** (ba cạnh tỉ lệ); **c.g.c** (hai cạnh tỉ lệ, góc xen giữa bằng nhau); **g.g** (hai góc bằng nhau).`],
    ["Tỉ số đồng dạng", R`$\triangle A'B'C' \backsim \triangle ABC$ tỉ số $k$: tỉ số chu vi bằng $k$, tỉ số diện tích bằng $k^2$.`],
    ["Định lí Pythagore", R`$\triangle ABC$ vuông tại $A$ $\iff BC^2 = AB^2 + AC^2$.`],
  ] },
  { grade: 8, icon: "🎲", title: "Xác suất của biến cố", topic: "Mở đầu về tính xác suất của biến cố", items: [
    ["Công thức xác suất", R`$P(A) = \dfrac{\text{số kết quả thuận lợi cho } A}{\text{tổng số kết quả có thể}}$ (các kết quả đồng khả năng)`],
    ["Xác suất thực nghiệm", R`$\dfrac{\text{số lần } A \text{ xảy ra}}{\text{tổng số lần thực hiện}}$; làm càng nhiều lần thì càng gần xác suất lí thuyết.`],
  ] },
  { grade: 8, icon: "🔻", title: "Hình chóp đều", topic: "Hình chóp tam giác đều, hình chóp tứ giác đều", items: [
    ["Diện tích xung quanh", R`$S_{xq} = p \cdot d$ ($p$: nửa chu vi đáy, $d$: trung đoạn)`],
    ["Thể tích", R`$V = \dfrac{1}{3} S_{đáy} \cdot h$`],
  ] },
);
