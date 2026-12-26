exec(open("/tmp/dp/mk1.py").read().split("# ================= ĐỀ 01")[0])
# ================= ĐỀ 05 =================
save(5, "Khó – Vận dụng cao", [
Q(1, 1, r"Rút gọn biểu thức: $E=\sqrt{15-6\sqrt6}+\dfrac{6\sqrt3-6\sqrt2}{\sqrt3-\sqrt2}-\dfrac{4}{\sqrt6-2}+\sqrt{24}$.", r"$E=5-\sqrt6$",
r"""**Bước 1.** $15-6\sqrt6=9-2\cdot3\cdot\sqrt6+6=(3-\sqrt6)^2$, mà $3>\sqrt6$ nên $\sqrt{15-6\sqrt6}=3-\sqrt6$.

**Bước 2.** $\dfrac{6\sqrt3-6\sqrt2}{\sqrt3-\sqrt2}=\dfrac{6(\sqrt3-\sqrt2)}{\sqrt3-\sqrt2}=6$.

**Bước 3.** $\dfrac{4}{\sqrt6-2}=\dfrac{4(\sqrt6+2)}{6-4}=2\sqrt6+4$.

**Bước 4.** $\sqrt{24}=2\sqrt6$.

**Bước 5.** $E=(3-\sqrt6)+6-(2\sqrt6+4)+2\sqrt6=5-\sqrt6$."""),
Q(2, 3, "Giải các phương trình và bất phương trình sau:", parts=[
 ("a", r"$x^3-3x^2-4x+12=0$", 1, r"$x\in\{3;2;-2\}$",
  r"""**Bước 1.** Nhóm hạng tử: $x^2(x-3)-4(x-3)=0\Leftrightarrow(x-3)(x^2-4)=0$.

**Bước 2.** $(x-3)(x-2)(x+2)=0$.

**Bước 3.** $x=3$, $x=2$ hoặc $x=-2$. **Kết luận:** $S=\{3;2;-2\}$."""),
 ("b", r"$\dfrac{x+2}{x-2}-\dfrac{1}{x}=\dfrac{2}{x(x-2)}$", 1, r"$x=-1$",
  r"""**Bước 1. ĐKXĐ:** $x\ne0$, $x\ne2$.

**Bước 2.** Khử mẫu $x(x-2)$: $x(x+2)-(x-2)=2$.

**Bước 3.** $x^2+2x-x+2=2\Leftrightarrow x^2+x=0\Leftrightarrow x(x+1)=0$, nên $x=0$ hoặc $x=-1$.

**Bước 4.** Đối chiếu ĐKXĐ: loại $x=0$, nhận $x=-1$. **Kết luận:** $S=\{-1\}$."""),
 ("c", r"$\dfrac{(2x-1)^2}{6}-\dfrac{x(4x-3)}{6}\le\dfrac{5-2x}{4}$", 1, r"$x\le\dfrac{13}{4}$",
  r"""**Bước 1.** Nhân hai vế với $12$: $2(2x-1)^2-2x(4x-3)\le3(5-2x)$.

**Bước 2.** $8x^2-8x+2-8x^2+6x\le15-6x\Leftrightarrow-2x+2\le15-6x$.

**Bước 3.** $4x\le13\Leftrightarrow x\le\dfrac{13}{4}$.

**Kết luận:** nghiệm là $x\le\dfrac{13}{4}$.""")]),
Q(3, 1, r"Một cây cầu dây văng có trụ tháp chính $CD$ vuông góc với mặt cầu. Hai dây cáp $CA$ và $CB$ được neo từ đỉnh tháp $C$ xuống hai điểm $A$, $B$ nằm cùng phía trên mặt cầu (cách nhau $AB=25$ m), tạo với mặt cầu các góc lần lượt là $35^\circ$ và $55^\circ$. Tính chiều cao $CD$ của trụ tháp chính (kết quả làm tròn đến hàng phần mười của mét).",
 r"$CD\approx34{,}3$ m",
 r"""**Bước 1.** Đặt $CD=h$. $\triangle CDA$ vuông tại $D$, $\widehat{CAD}=35^\circ$: $AD=\dfrac{h}{\tan35^\circ}$.

**Bước 2.** $\triangle CDB$ vuông tại $D$, $\widehat{CBD}=55^\circ$: $BD=\dfrac{h}{\tan55^\circ}$.

**Bước 3.** $B$ nằm giữa $A$ và $D$ nên $AD-BD=AB$: $h\left(\dfrac{1}{\tan35^\circ}-\dfrac{1}{\tan55^\circ}\right)=25$.

**Bước 4.** $\dfrac{1}{\tan35^\circ}\approx1{,}4281$, $\dfrac{1}{\tan55^\circ}\approx0{,}7002$, nên $h\approx\dfrac{25}{0{,}7279}\approx34{,}3$ (m)."""),
Q(4, 1.5, r"Một công viên mini có dạng hình vuông cạnh $2x+4$ (m) ($x>0$). Ở chính giữa công viên có một đài phun nước hình tròn bán kính $x$ (m), bao quanh đài phun nước là lối đi hình vành khuyên rộng $2$ m lát đá hoa cương; phần đất còn lại của công viên dùng để trồng cỏ (lấy $\pi\approx3{,}14$).", parts=[
 ("a", r"Viết biểu thức đại số thu gọn $S$ biểu thị diện tích phần trồng cỏ theo $x$.", 0.75, r"$S=0{,}86x^2+3{,}44x+3{,}44$ (m²)",
  r"""**Bước 1.** Diện tích công viên: $(2x+4)^2=4(x+2)^2$.

**Bước 2.** Đài phun nước và lối đi tạo thành hình tròn bán kính $x+2$, diện tích $\pi(x+2)^2=3{,}14(x+2)^2$.

**Bước 3.** $S=4(x+2)^2-3{,}14(x+2)^2=0{,}86(x+2)^2=0{,}86x^2+3{,}44x+3{,}44$ (m²)."""),
 ("b", r"Biết diện tích phần trồng cỏ là $42{,}14\text{ m}^2$, tìm $x$.", 0.75, r"$x=5$",
  r"""**Bước 1.** $0{,}86(x+2)^2=42{,}14\Leftrightarrow(x+2)^2=49$.

**Bước 2.** Vì $x>0$ nên $x+2>0$, suy ra $x+2=7\Leftrightarrow x=5$.

**Kết luận:** $x=5$ m.""")]),
Q(5, 1, r"Trong phiên livestream bán nông sản, một nhà hàng đặt mua 4 combo Trái cây miền Tây và 5 combo Đặc sản Tây Nguyên với tổng giá niêm yết là $3\,000\,000$ đồng. Trong khung giờ vàng, gian hàng giảm $10\%$ cho mỗi combo Trái cây miền Tây và giảm $10\%$ cho mỗi combo Đặc sản Tây Nguyên; riêng combo Đặc sản Tây Nguyên từ combo thứ 4 trở đi được giảm tổng cộng $15\%$ so với giá niêm yết. Do tổng đơn sau giảm vẫn trên $2\,000\,000$ đồng nên nhà hàng được áp thêm mã giảm $5\%$ trên tổng hóa đơn và chỉ phải trả $2\,527\,000$ đồng. Hỏi giá niêm yết ban đầu của mỗi loại combo là bao nhiêu?",
 "Trái cây miền Tây: 250 000 đồng; Đặc sản Tây Nguyên: 400 000 đồng",
 r"""**Bước 1. Đặt ẩn:** gọi $x$, $y$ (đồng) là giá niêm yết một combo Trái cây miền Tây và một combo Đặc sản Tây Nguyên ($x,y>0$).

**Bước 2.** Tổng giá niêm yết: $4x+5y=3\,000\,000$. (1)

**Bước 3. Tiền sau giảm giờ vàng:**
- 4 combo Trái cây: $4\cdot0{,}9x=3{,}6x$.
- 3 combo Đặc sản đầu: $3\cdot0{,}9y=2{,}7y$; combo thứ 4, 5: $2\cdot0{,}85y=1{,}7y$.
- Tổng: $3{,}6x+4{,}4y$.

**Bước 4.** Giảm thêm $5\%$: $0{,}95(3{,}6x+4{,}4y)=2\,527\,000\Rightarrow3{,}6x+4{,}4y=2\,660\,000$. (2)

**Bước 5. Giải hệ (1), (2):** nhân (1) với $0{,}9$: $3{,}6x+4{,}5y=2\,700\,000$. Trừ cho (2): $0{,}1y=40\,000\Rightarrow y=400\,000$. Thay vào (1): $4x=1\,000\,000\Rightarrow x=250\,000$.

**Bước 6. Kiểm tra:** tổng sau giảm giờ vàng $3{,}6\cdot250\,000+4{,}4\cdot400\,000=2\,660\,000>2\,000\,000$ ✓ (đúng điều kiện áp mã), $0{,}95\cdot2\,660\,000=2\,527\,000$ ✓.

**Kết luận:** combo Trái cây miền Tây giá $250\,000$ đồng, combo Đặc sản Tây Nguyên giá $400\,000$ đồng."""),
Q(6, 2.5, r"Cho điểm $E$ nằm ngoài đường tròn $(O;R)$. Từ $E$ vẽ hai tiếp tuyến $EA$, $EB$ đến đường tròn $(O)$ ($A$, $B$ là các tiếp điểm). Đường thẳng $OE$ cắt $AB$ tại $H$.", parts=[
 ("a", r"Chứng minh $OE\perp AB$ và bốn điểm $E, A, O, B$ cùng thuộc một đường tròn.", 1, "",
  r"""**Bước 1.** $EA=EB$ (tính chất hai tiếp tuyến cắt nhau), $OA=OB$, nên $OE$ là trung trực của $AB$, suy ra $OE\perp AB$ tại $H$.

**Bước 2.** $\widehat{EAO}=\widehat{EBO}=90^\circ$ nên $A$, $B$ thuộc đường tròn đường kính $OE$. Vậy $E, A, O, B$ cùng thuộc một đường tròn."""),
 ("b", r"Vẽ đường kính $AK$ của $(O)$. Đường thẳng $EK$ cắt $(O)$ tại điểm thứ hai là $C$. Kẻ $OD\perp KC$ tại $D$. Tiếp tuyến tại $K$ của $(O)$ cắt đường thẳng $OD$ tại $F$. Chứng minh $OK^2=OD\cdot OF$ và ba điểm $A, B, F$ thẳng hàng.", 1, "",
  r"""**Bước 1.** $FK$ là tiếp tuyến nên $\triangle OKF$ vuông tại $K$. Vì $OD\perp KC$ nên $KD\perp OF$, tức $KD$ là đường cao. Do đó $OK^2=OD\cdot OF$.

**Bước 2.** $\triangle OAE$ vuông tại $A$, đường cao $AH$: $OA^2=OH\cdot OE$. Mà $OA=OK=R$ nên $OH\cdot OE=OD\cdot OF$.

**Bước 3.** Suy ra $\dfrac{OH}{OF}=\dfrac{OD}{OE}$; hai tam giác $OHF$ và $ODE$ có $\widehat{HOF}=\widehat{DOE}$ (góc chung) nên $\triangle OHF\backsim\triangle ODE$ (c.g.c).

**Bước 4.** Do đó $\widehat{OHF}=\widehat{ODE}=90^\circ$ (vì $D$ nằm trên đường thẳng $EK$ và $OD\perp EK$). Vậy $FH\perp OE$ tại $H$.

**Bước 5.** Lại có $AB\perp OE$ tại $H$. Qua $H$ chỉ có một đường thẳng vuông góc với $OE$, nên $F$ thuộc đường thẳng $AB$, tức $A, B, F$ thẳng hàng."""),
 ("c", r"Cho $AB=R\sqrt3$. Tính diện tích tứ giác $AEFK$ theo $R$ và chứng minh $FC$ là tiếp tuyến của đường tròn $(O)$.", 0.5, r"$S_{AEFK}=\dfrac{5\sqrt3R^2}{3}$",
  r"""**Bước 1. Chứng minh $FC$ là tiếp tuyến.** $\triangle OKC$ cân tại $O$, $OD\perp KC$ nên $OD$ là trung trực của $KC$; $F$ thuộc $OD$ nên $FK=FC$. Hai tam giác $OKF$ và $OCF$ có $OK=OC$, $FK=FC$, $OF$ chung nên bằng nhau (c.c.c), suy ra $\widehat{OCF}=\widehat{OKF}=90^\circ$. Vậy $FC$ là tiếp tuyến của $(O)$.

**Bước 2. Các độ dài.** $AH=\dfrac{AB}{2}=\dfrac{R\sqrt3}{2}$; $OH=\sqrt{R^2-\dfrac{3R^2}{4}}=\dfrac R2$; $OE=\dfrac{R^2}{OH}=2R$, nên $EH=OE-OH=\dfrac{3R}{2}$.

**Bước 3.** $\widehat{ABK}=90^\circ$ (chắn nửa đường tròn) nên $KB\perp AB$: $KB=\sqrt{AK^2-AB^2}=\sqrt{4R^2-3R^2}=R$. Khi đó $\sin\widehat{KAB}=\dfrac{KB}{AK}=\dfrac12\Rightarrow\widehat{KAB}=30^\circ$.

**Bước 4.** Góc tạo bởi tiếp tuyến $KF$ và dây $KB$: $\widehat{BKF}=\widehat{KAB}=30^\circ$. $\triangle KBF$ vuông tại $B$: $BF=KB\tan30^\circ=\dfrac{R\sqrt3}{3}$. Suy ra $AF=AB+BF=R\sqrt3+\dfrac{R\sqrt3}{3}=\dfrac{4R\sqrt3}{3}$.

**Bước 5.** Đường chéo $AF$ (nằm trên $AB$) chia tứ giác thành $\triangle AEF$ (chiều cao $EH=\dfrac{3R}{2}$) và $\triangle AKF$ (chiều cao $KB=R$):
$S_{AEFK}=\dfrac12\cdot AF\cdot(EH+KB)=\dfrac12\cdot\dfrac{4R\sqrt3}{3}\cdot\dfrac{5R}{2}=\dfrac{5\sqrt3R^2}{3}$.""")]),
])

# ================= ĐỀ 06 =================
save(6, "Khó – Vận dụng cao", [
Q(1, 1, r"Rút gọn biểu thức: $F=\dfrac{5\sqrt5-2\sqrt2}{\sqrt5-\sqrt2}-\sqrt{27-10\sqrt2}-\sqrt{10}$.", r"$F=2+\sqrt2$",
r"""**Bước 1.** Trục căn: $\dfrac{5\sqrt5-2\sqrt2}{\sqrt5-\sqrt2}=\dfrac{(5\sqrt5-2\sqrt2)(\sqrt5+\sqrt2)}{5-2}=\dfrac{25+5\sqrt{10}-2\sqrt{10}-4}{3}=\dfrac{21+3\sqrt{10}}{3}=7+\sqrt{10}$.

**Bước 2.** $27-10\sqrt2=25-2\cdot5\cdot\sqrt2+2=(5-\sqrt2)^2$, nên $\sqrt{27-10\sqrt2}=5-\sqrt2$.

**Bước 3.** $F=(7+\sqrt{10})-(5-\sqrt2)-\sqrt{10}=2+\sqrt2$."""),
Q(2, 3, "Giải các phương trình và bất phương trình sau:", parts=[
 ("a", r"$(x^2-4x-1)^2-16=0$", 1, r"$x\in\{5;-1;1;3\}$",
  r"""**Bước 1.** $(x^2-4x-1-4)(x^2-4x-1+4)=0\Leftrightarrow(x^2-4x-5)(x^2-4x+3)=0$.

**Bước 2.** $x^2-4x-5=(x-5)(x+1)=0\Leftrightarrow x=5$ hoặc $x=-1$.

**Bước 3.** $x^2-4x+3=(x-1)(x-3)=0\Leftrightarrow x=1$ hoặc $x=3$.

**Kết luận:** $S=\{5;-1;1;3\}$."""),
 ("b", r"$\dfrac{x+3}{x-3}-\dfrac{x-3}{x+3}=\dfrac{24}{x^2-9}$", 1, r"$x=2$",
  r"""**Bước 1. ĐKXĐ:** $x\ne\pm3$.

**Bước 2.** Khử mẫu $x^2-9$: $(x+3)^2-(x-3)^2=24\Leftrightarrow12x=24\Leftrightarrow x=2$.

**Bước 3.** $x=2$ thỏa mãn ĐKXĐ. **Kết luận:** $S=\{2\}$."""),
 ("c", r"$\dfrac{(x+2)^2}{3}-\dfrac{x(x+1)}{3}>\dfrac{3x-1}{2}-\dfrac{x-5}{6}$", 1, r"$x<3$",
  r"""**Bước 1.** Nhân hai vế với $6$: $2(x+2)^2-2x(x+1)>3(3x-1)-(x-5)$.

**Bước 2.** $2x^2+8x+8-2x^2-2x>9x-3-x+5\Leftrightarrow6x+8>8x+2$.

**Bước 3.** $-2x>-6\Leftrightarrow x<3$.

**Kết luận:** nghiệm là $x<3$.""")]),
Q(3, 1, r"Một chiếc thuyền đánh cá xuất phát từ bến $A$ đi theo hướng tạo với bờ biển thẳng $AB$ một góc $32^\circ$ để đến hòn đảo $C$ cách bến $A$ một khoảng $12$ km. Sau khi cập đảo $C$, thuyền tiếp tục đi thẳng về cảng $B$ nằm trên cùng bờ biển đó, tạo với bờ biển một góc $48^\circ$. Tính khoảng cách $AB$ dọc theo bờ biển giữa hai bến cảng (kết quả làm tròn đến hàng phần mười của ki-lô-mét).",
 r"$AB\approx15{,}9$ km",
 r"""**Bước 1.** Kẻ $CH\perp AB$ tại $H$ (vì $\widehat A$, $\widehat B$ đều nhọn nên $H$ nằm giữa $A$ và $B$).

**Bước 2.** $\triangle ACH$ vuông tại $H$: $CH=12\sin32^\circ\approx6{,}359$ km; $AH=12\cos32^\circ\approx10{,}177$ km.

**Bước 3.** $\triangle BCH$ vuông tại $H$: $BH=\dfrac{CH}{\tan48^\circ}\approx\dfrac{6{,}359}{1{,}1106}\approx5{,}726$ km.

**Bước 4.** $AB=AH+BH\approx10{,}177+5{,}726\approx15{,}9$ (km)."""),
Q(4, 1.5, r"Một chiếc huy chương thể thao hình tròn bằng đồng có bán kính $2x$ (cm) ($x>0$). Ở mặt trước, người ta khắc nổi một hình vuông nội tiếp trong đường tròn đồng tâm bán kính $x$ (cm) để in biểu tượng; phần diện tích còn lại của mặt huy chương được mạ vàng (lấy $\pi\approx3{,}14$).", parts=[
 ("a", r"Viết biểu thức đại số thu gọn $S$ biểu thị diện tích phần mạ vàng theo $x$.", 0.75, r"$S=10{,}56x^2$ (cm²)",
  r"""**Bước 1.** Diện tích mặt huy chương: $\pi(2x)^2=4\pi x^2=12{,}56x^2$.

**Bước 2.** Hình vuông nội tiếp đường tròn bán kính $x$ có đường chéo bằng đường kính $2x$, nên cạnh là $x\sqrt2$, diện tích $(x\sqrt2)^2=2x^2$.

**Bước 3.** $S=12{,}56x^2-2x^2=10{,}56x^2$ (cm²)."""),
 ("b", r"Biết diện tích phần mạ vàng là $42{,}24\text{ cm}^2$, tìm $x$.", 0.75, r"$x=2$ cm",
  r"""$10{,}56x^2=42{,}24\Leftrightarrow x^2=4\Leftrightarrow x=2$ (vì $x>0$).

**Kết luận:** $x=2$ cm.""")]),
Q(5, 1, r"Tại một nhà máy sản xuất xe điện, hai dây chuyền robot tự động Alpha và Beta cùng vận hành thì hoàn thành việc lắp ráp một lô pin tiêu chuẩn trong 6 giờ. Trong một ca sản xuất thực tế, dây chuyền Alpha chạy một mình trước trong 2 giờ, sau đó dây chuyền Beta mới khởi động để cùng chạy với Alpha thêm 3 giờ nữa. Đúng lúc này, dây chuyền Alpha phải tạm dừng để bảo trì định kì, nên kĩ sư đã kích hoạt chế độ tăng tốc giúp dây chuyền Beta tăng năng suất thêm $50\%$ và chạy một mình trong 3 giờ nữa thì vừa kịp hoàn thành toàn bộ lô pin. Hỏi nếu chạy một mình ở chế độ bình thường thì mỗi dây chuyền cần bao nhiêu giờ để hoàn thành lô pin đó?",
 "Alpha 10 giờ, Beta 15 giờ",
 r"""**Bước 1. Đặt ẩn:** gọi $x$, $y$ (giờ) là thời gian Alpha, Beta chạy một mình xong lô pin ($x,y>6$). Mỗi giờ Alpha làm $\dfrac1x$, Beta làm $\dfrac1y$ lô.

**Bước 2.** Hai dây chuyền cùng làm xong trong 6 giờ: $\dfrac1x+\dfrac1y=\dfrac16$. (1)

**Bước 3. Công việc thực tế:**
- Alpha chạy tổng cộng $2+3=5$ giờ: $\dfrac5x$.
- Beta chạy thường 3 giờ: $\dfrac3y$; chạy tăng tốc (năng suất $1{,}5\cdot\dfrac1y$) 3 giờ: $\dfrac{4{,}5}{y}$.
- Tổng: $\dfrac5x+\dfrac{7{,}5}{y}=1$. (2)

**Bước 4. Giải hệ:** đặt $u=\dfrac1x$, $v=\dfrac1y$: $\begin{cases}u+v=\dfrac16\\5u+7{,}5v=1\end{cases}$. Nhân (1) với 5: $5u+5v=\dfrac56$; trừ: $2{,}5v=\dfrac16\Rightarrow v=\dfrac1{15}$, $u=\dfrac16-\dfrac1{15}=\dfrac1{10}$.

**Bước 5.** $x=10$, $y=15$ (thỏa mãn). **Kết luận:** chạy một mình, Alpha cần 10 giờ, Beta cần 15 giờ.

*Thử lại:* $\dfrac5{10}+\dfrac3{15}+\dfrac{4{,}5}{15}=0{,}5+0{,}2+0{,}3=1$ ✓."""),
Q(6, 2.5, r"Từ điểm $A$ nằm ngoài đường tròn $(O;R)$ ($OA>2R$), vẽ hai tiếp tuyến $AB$, $AC$ của đường tròn ($B$, $C$ là các tiếp điểm). Gọi $H$ là giao điểm của $OA$ và $BC$.", parts=[
 ("a", r"Chứng minh $OA\perp BC$ tại $H$ và $AH\cdot AO=AB^2$.", 1, "",
  r"""**Bước 1.** $AB=AC$ (tính chất hai tiếp tuyến cắt nhau), $OB=OC$ nên $OA$ là trung trực của $BC$: $OA\perp BC$ tại $H$.

**Bước 2.** $\triangle ABO$ vuông tại $B$ ($AB\perp OB$), đường cao $BH$, nên $AB^2=AH\cdot AO$."""),
 ("b", r"Tia $AC$ cắt đường thẳng $BO$ tại điểm $F$. Gọi $E$ là hình chiếu vuông góc của $B$ lên $AC$. Chứng minh $\widehat{CFO}=\widehat{AHE}$.", 1, "",
  r"""**Bước 1.** $AB\perp BO$ nên $\triangle ABF$ vuông tại $B$, có $BE\perp AF$ là đường cao: $AB^2=AE\cdot AF$.

**Bước 2.** Kết hợp câu a: $AH\cdot AO=AE\cdot AF\Rightarrow\dfrac{AH}{AF}=\dfrac{AE}{AO}$.

**Bước 3.** $\triangle AHE$ và $\triangle AFO$ có $\widehat{HAE}=\widehat{FAO}$ (chung) nên $\triangle AHE\backsim\triangle AFO$ (c.g.c), suy ra $\widehat{AHE}=\widehat{AFO}$.

**Bước 4.** $C$ nằm giữa $A$ và $F$ nên $\widehat{AFO}=\widehat{CFO}$. Vậy $\widehat{CFO}=\widehat{AHE}$."""),
 ("c", r"Gọi $K$ là giao điểm của $BE$ và $AO$. Biết rằng $EK=a\cdot BK$ ($a>0$). Tính $\sin\widehat{BAE}$ và diện tích tam giác $ABC$ theo $a$ và $R$.", 0.5, r"$\sin\widehat{BAE}=\sqrt{1-a^2}$; $S_{ABC}=\dfrac{R^2(1+a)}{2}\sqrt{\dfrac{1+a}{1-a}}$",
  r"""**Bước 1.** $AO$ là phân giác của $\widehat{BAC}$ (tính chất hai tiếp tuyến), nên trong $\triangle ABE$, $AK$ là phân giác: $\dfrac{EK}{BK}=\dfrac{AE}{AB}$, tức $\dfrac{AE}{AB}=a$.

**Bước 2.** $\triangle ABE$ vuông tại $E$: $\cos\widehat{BAE}=\dfrac{AE}{AB}=a$, nên $\sin\widehat{BAE}=\sqrt{1-a^2}$. (Vì $OA>2R$ nên $\widehat{BAO}<30^\circ$, $\widehat{BAE}<60^\circ$, do đó $\dfrac12<a<1$.)

**Bước 3. Tính $\tan\widehat{BAO}$.** Đặt $\alpha=\widehat{BAO}=\widehat{EAK}$. Trong $\triangle ABE$ vuông tại $E$: $AE=a\cdot AB$, $BE=AB\sqrt{1-a^2}$.
Từ $EK=a\cdot BK$ và $EK+BK=BE$: $EK=\dfrac{a}{1+a}BE=\dfrac{a\sqrt{1-a^2}}{1+a}AB$.
$\triangle AEK$ vuông tại $E$: $\tan\alpha=\dfrac{EK}{AE}=\dfrac{\sqrt{1-a^2}}{1+a}=\sqrt{\dfrac{1-a}{1+a}}$.

**Bước 4. Tính $AB$.** $\triangle ABO$ vuông tại $B$: $AB=\dfrac{OB}{\tan\alpha}=R\sqrt{\dfrac{1+a}{1-a}}$.

**Bước 5. Tính diện tích.** $BE$ là đường cao ứng với cạnh $AC=AB$:
$S_{ABC}=\dfrac12AC\cdot BE=\dfrac12AB^2\sqrt{1-a^2}=\dfrac12R^2\cdot\dfrac{1+a}{1-a}\cdot\sqrt{1-a^2}=\dfrac{R^2(1+a)}{2}\sqrt{\dfrac{1+a}{1-a}}$.""")]),
])
