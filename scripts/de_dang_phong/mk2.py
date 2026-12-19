exec(open("/tmp/dp/mk1.py").read().split("# ================= ĐỀ 01")[0])
# ================= ĐỀ 03 =================
save(3, "Khá – Giỏi", [
Q(1, 1, r"Rút gọn biểu thức: $C=\sqrt{13-4\sqrt3}+\sqrt{28-16\sqrt3}-\dfrac{6}{2-\sqrt3}$.", r"$C=-9-6\sqrt3$",
r"""**Bước 1.** $13-4\sqrt3=12-2\cdot2\sqrt3\cdot1+1=(2\sqrt3-1)^2$, mà $2\sqrt3>1$ nên $\sqrt{13-4\sqrt3}=2\sqrt3-1$.

**Bước 2.** $28-16\sqrt3=16-2\cdot4\cdot2\sqrt3+12=(4-2\sqrt3)^2$, mà $4>2\sqrt3$ (vì $16>12$) nên $\sqrt{28-16\sqrt3}=4-2\sqrt3$.

**Bước 3.** $\dfrac{6}{2-\sqrt3}=\dfrac{6(2+\sqrt3)}{4-3}=12+6\sqrt3$.

**Bước 4.** $C=(2\sqrt3-1)+(4-2\sqrt3)-(12+6\sqrt3)=-9-6\sqrt3$."""),
Q(2, 3, "Giải các phương trình và bất phương trình sau:", parts=[
 ("a", r"$x^2-5x+6+(x-2)(2x+1)=0$", 1, r"$x=2$ hoặc $x=\dfrac23$",
  r"""**Bước 1.** Phân tích $x^2-5x+6=(x-2)(x-3)$.

**Bước 2.** Phương trình thành $(x-2)(x-3)+(x-2)(2x+1)=0\Leftrightarrow(x-2)(3x-2)=0$.

**Bước 3.** $x=2$ hoặc $x=\dfrac23$. **Kết luận:** $S=\left\{2;\dfrac23\right\}$."""),
 ("b", r"$\dfrac{x+1}{x-1}-\dfrac{x-1}{x+1}=\dfrac{12}{x^2-1}$", 1, r"$x=3$",
  r"""**Bước 1. ĐKXĐ:** $x\ne\pm1$.

**Bước 2.** Khử mẫu $x^2-1$: $(x+1)^2-(x-1)^2=12\Leftrightarrow4x=12\Leftrightarrow x=3$.

**Bước 3.** $x=3$ thỏa mãn ĐKXĐ. **Kết luận:** $S=\{3\}$."""),
 ("c", r"$\dfrac{(x-2)^2}{4}-\dfrac{x(x-1)}{4}\ge\dfrac{3-2x}{6}$", 1, r"$x\le\dfrac65$",
  r"""**Bước 1.** Nhân hai vế với $12$: $3(x-2)^2-3x(x-1)\ge2(3-2x)$.

**Bước 2.** $3x^2-12x+12-3x^2+3x\ge6-4x\Leftrightarrow-9x+12\ge6-4x$.

**Bước 3.** $-5x\ge-6\Leftrightarrow x\le\dfrac65$.

**Kết luận:** nghiệm là $x\le\dfrac65$.""")]),
Q(3, 1, r"Tại một công trường xây dựng, cần cẩu tháp có tay cần $AB$ dài $28$ m nghiêng một góc $38^\circ$ so với phương ngang $AH$. Biết chân khớp xoay $A$ cách mặt đất $15$ m và dây cáp thả thẳng đứng từ đầu cần $B$ xuống khối bê tông $C$ dài $12$ m. Tính độ cao của khối bê tông $C$ so với mặt đất (kết quả làm tròn đến hàng phần mười của mét).",
 r"$\approx20{,}2$ m",
 r"""**Bước 1.** Gọi $H$ là hình chiếu của $B$ trên đường ngang qua $A$. Tam giác $ABH$ vuông tại $H$: $BH=AB\sin38^\circ=28\sin38^\circ\approx17{,}24$ (m).

**Bước 2.** Độ cao của đầu cần $B$ so với mặt đất: $15+17{,}24=32{,}24$ (m).

**Bước 3.** Khối bê tông treo thấp hơn $B$ đúng $12$ m nên độ cao của $C$ là $32{,}24-12\approx20{,}2$ (m)."""),
Q(4, 1.5, r"Một tấm biển quảng cáo hình chữ nhật có chiều dài $2x$ (m) và chiều rộng $x$ (m) ($x>0$). Ở một góc tấm biển, người ta trang trí một hình quạt tròn có bán kính bằng chiều rộng $x$ (m) và góc ở tâm là $90^\circ$; phần còn lại của tấm biển được sơn màu xanh (lấy $\pi\approx3{,}14$).", parts=[
 ("a", r"Viết biểu thức đại số thu gọn $S$ biểu thị diện tích phần sơn màu xanh theo $x$.", 0.75, r"$S=1{,}215x^2$ (m²)",
  r"""**Bước 1.** Diện tích tấm biển: $2x\cdot x=2x^2$.

**Bước 2.** Hình quạt $90^\circ$ bán kính $x$ bằng $\dfrac14$ hình tròn: $\dfrac{\pi x^2}{4}=0{,}785x^2$.

**Bước 3.** $S=2x^2-0{,}785x^2=1{,}215x^2$ (m²)."""),
 ("b", r"Biết diện tích phần sơn màu xanh là $19{,}44\text{ m}^2$, tìm chiều rộng $x$ của tấm biển.", 0.75, r"$x=4$ m",
  r"""$1{,}215x^2=19{,}44\Leftrightarrow x^2=16\Leftrightarrow x=4$ (vì $x>0$).

**Kết luận:** chiều rộng tấm biển là $4$ m.""")]),
Q(6, 3.5, r"Cho tam giác $ABC$ có ba góc nhọn ($AB<AC$) nội tiếp đường tròn $(O;R)$. Ba đường cao $AD$, $BE$, $CF$ cắt nhau tại $H$.", parts=[
 ("a", r"Chứng minh bốn điểm $B, C, E, F$ cùng thuộc một đường tròn và $AE\cdot AC=AF\cdot AB$.", 1, "",
  r"""**Bước 1.** $\widehat{BEC}=\widehat{BFC}=90^\circ$ (vì $BE$, $CF$ là đường cao), nên $E$, $F$ cùng nhìn $BC$ dưới góc vuông. Vậy $B, C, E, F$ cùng thuộc đường tròn đường kính $BC$.

**Bước 2.** Xét $\triangle AEB$ và $\triangle AFC$: $\widehat{AEB}=\widehat{AFC}=90^\circ$, $\widehat{A}$ chung, nên $\triangle AEB\backsim\triangle AFC$ (g.g).

**Bước 3.** Suy ra $\dfrac{AE}{AF}=\dfrac{AB}{AC}$, tức $AE\cdot AC=AF\cdot AB$."""),
 ("b", r"Vẽ đường kính $AK$ của đường tròn $(O)$. Gọi $I$ là trung điểm của $BC$. Chứng minh ba điểm $H, I, K$ thẳng hàng và $AH=2OI$.", 1.5, "",
  r"""**Bước 1.** $\widehat{ABK}=90^\circ$ (góc nội tiếp chắn nửa đường tròn) nên $BK\perp AB$. Mà $CH\perp AB$ ($CF$ là đường cao). Suy ra $BK\parallel CH$.

**Bước 2.** Tương tự $\widehat{ACK}=90^\circ$ nên $CK\perp AC$, mà $BH\perp AC$, suy ra $CK\parallel BH$.

**Bước 3.** Tứ giác $BHCK$ có các cặp cạnh đối song song nên là hình bình hành. Hai đường chéo $BC$ và $HK$ cắt nhau tại trung điểm mỗi đường; $I$ là trung điểm $BC$ nên $I$ cũng là trung điểm $HK$. Vậy $H, I, K$ thẳng hàng.

**Bước 4.** Trong $\triangle AHK$: $O$ là trung điểm $AK$, $I$ là trung điểm $HK$, nên $OI$ là đường trung bình, suy ra $OI=\dfrac12AH$, tức $AH=2OI$."""),
 ("c", r"Chứng minh $OA\perp EF$. Biết $\widehat{BAC}=60^\circ$, tính độ dài $EF$ theo $R$.", 1, r"$EF=\dfrac{R\sqrt3}{2}$",
  r"""**Bước 1. Chứng minh $OA\perp EF$.** Vẽ tiếp tuyến $Ax$ của $(O)$ tại $A$ (về phía $B$), có $Ax\perp OA$.
Góc tạo bởi tiếp tuyến và dây: $\widehat{xAB}=\widehat{ACB}$.
Tứ giác $BCEF$ nội tiếp (câu a) nên $\widehat{AFE}=\widehat{ACB}$ (cùng bù với $\widehat{BFE}$).
Suy ra $\widehat{xAB}=\widehat{AFE}$, hai góc ở vị trí so le trong nên $Ax\parallel EF$. Do đó $OA\perp EF$.

**Bước 2. Tính $BC$.** $\widehat{BOC}=2\widehat{BAC}=120^\circ$ (góc ở tâm). $\triangle OBC$ cân tại $O$, $OI\perp BC$ và $OI$ là phân giác nên $\widehat{BOI}=60^\circ$. Khi đó $BI=OB\sin60^\circ=\dfrac{R\sqrt3}{2}$, suy ra $BC=R\sqrt3$.

**Bước 3. Tính $EF$.** Từ câu a, $\dfrac{AE}{AB}=\dfrac{AF}{AC}$ và $\widehat A$ chung nên $\triangle AEF\backsim\triangle ABC$ (c.g.c), tỉ số $\dfrac{AE}{AB}=\cos\widehat{BAE}=\cos60^\circ=\dfrac12$ (vì $\triangle ABE$ vuông tại $E$).

**Bước 4.** $EF=\dfrac12BC=\dfrac{R\sqrt3}{2}$.""")]),
])

# ================= ĐỀ 04 =================
save(4, "Khá – Giỏi", [
Q(1, 1, r"Rút gọn biểu thức: $D=\dfrac{10-2\sqrt{15}}{\sqrt5-\sqrt3}-\sqrt{28-10\sqrt3}+\dfrac{6}{3+\sqrt3}$.", r"$D=2\sqrt5-2$",
r"""**Bước 1.** $10-2\sqrt{15}=2\sqrt5\cdot\sqrt5-2\sqrt5\cdot\sqrt3=2\sqrt5(\sqrt5-\sqrt3)$, nên $\dfrac{10-2\sqrt{15}}{\sqrt5-\sqrt3}=2\sqrt5$.

**Bước 2.** $28-10\sqrt3=25-2\cdot5\cdot\sqrt3+3=(5-\sqrt3)^2$, nên $\sqrt{28-10\sqrt3}=5-\sqrt3$.

**Bước 3.** $\dfrac{6}{3+\sqrt3}=\dfrac{6(3-\sqrt3)}{9-3}=3-\sqrt3$.

**Bước 4.** $D=2\sqrt5-(5-\sqrt3)+(3-\sqrt3)=2\sqrt5-2$."""),
Q(2, 3, "Giải các phương trình và bất phương trình sau:", parts=[
 ("a", r"$(3x-2)^2-(x+4)^2=0$", 1, r"$x=3$ hoặc $x=-\dfrac12$",
  r"""**Bước 1.** $\big[(3x-2)-(x+4)\big]\big[(3x-2)+(x+4)\big]=0\Leftrightarrow(2x-6)(4x+2)=0$.

**Bước 2.** $2x-6=0\Leftrightarrow x=3$; $4x+2=0\Leftrightarrow x=-\dfrac12$.

**Kết luận:** $S=\left\{3;-\dfrac12\right\}$."""),
 ("b", r"$\dfrac{2x}{x^2-4x+3}-\dfrac{1}{x-1}=\dfrac{2}{x-3}$", 1, r"$x=5$",
  r"""**Bước 1.** $x^2-4x+3=(x-1)(x-3)$. **ĐKXĐ:** $x\ne1$, $x\ne3$.

**Bước 2.** Khử mẫu $(x-1)(x-3)$: $2x-(x-3)=2(x-1)$.

**Bước 3.** $x+3=2x-2\Leftrightarrow x=5$ (thỏa mãn ĐKXĐ).

**Kết luận:** $S=\{5\}$."""),
 ("c", r"$\dfrac{3x-1}{4}-\dfrac{(x-2)^2}{6}>\dfrac{5-x(x-1)}{6}$", 1, r"$x>\dfrac75$",
  r"""**Bước 1.** Nhân hai vế với $12$: $3(3x-1)-2(x-2)^2>2\big(5-x(x-1)\big)$.

**Bước 2.** $9x-3-2x^2+8x-8>10-2x^2+2x\Leftrightarrow17x-11>10+2x$.

**Bước 3.** $15x>21\Leftrightarrow x>\dfrac75$.

**Kết luận:** nghiệm là $x>\dfrac75$.""")]),
Q(3, 1, r"Một chiếc tàu ngầm đang thám hiểm ở vị trí $A$ dưới mặt nước biển. Khi bắt đầu nổi lên theo một đường thẳng tạo với mặt biển phẳng một góc $22^\circ$, tàu đi được quãng đường $AB=400$ m thì chạm mặt nước tại điểm $B$. Tính độ sâu ban đầu $AH$ của tàu ngầm so với mặt biển và khoảng cách theo phương ngang $BH$ mà tàu đã di chuyển được (kết quả làm tròn đến hàng đơn vị).",
 r"$AH\approx150$ m, $BH\approx371$ m",
 r"""**Bước 1.** $H$ là hình chiếu của $A$ lên mặt biển nên $\triangle AHB$ vuông tại $H$, $\widehat{ABH}=22^\circ$, $AB=400$ m.

**Bước 2.** Độ sâu: $AH=AB\sin22^\circ=400\sin22^\circ\approx149{,}8\approx150$ (m).

**Bước 3.** Khoảng cách ngang: $BH=AB\cos22^\circ=400\cos22^\circ\approx370{,}9\approx371$ (m)."""),
Q(4, 1.5, r"Một chiếc bàn ăn thông minh ban đầu có mặt bàn hình tròn bán kính $x$ (m) ($x>0$). Khi nhà có khách, người ta kéo tách hai nửa mặt bàn ra và lắp thêm vào giữa một tấm gỗ hình chữ nhật có chiều rộng $x$ (m) và chiều dài $2x$ (m) (tạo thành mặt bàn hình bầu dục như hình vẽ; lấy $\pi\approx3{,}14$).", parts=[
 ("a", r"Viết biểu thức đại số thu gọn $P$ biểu thị chu vi của mặt bàn sau khi đã mở rộng theo $x$.", 0.75, r"$P=8{,}28x$ (m)",
  r"""**Bước 1.** Hai nửa mặt bàn tròn ghép lại có chu vi bằng chu vi đường tròn bán kính $x$: $2\pi x=6{,}28x$.

**Bước 2.** Tấm gỗ chèn vào có cạnh dài $2x$ áp vào hai đường kính của nửa bàn, nên chỉ hai cạnh $x$ nằm trên viền: $2\cdot x=2x$.

**Bước 3.** $P=6{,}28x+2x=8{,}28x$ (m)."""),
 ("b", r"Biết chu vi của mặt bàn sau khi mở rộng là $4{,}14$ m, tìm bán kính $x$.", 0.75, r"$x=0{,}5$ m",
  r"""$8{,}28x=4{,}14\Leftrightarrow x=0{,}5$ (thỏa mãn $x>0$).

**Kết luận:** bán kính mặt bàn là $0{,}5$ m.""")]),
Q(5, 1, r"Một cửa hàng đồ chơi nghệ thuật bán hai dòng hộp mù (Blind Box): dòng Thường giá $180\,000$ đồng/hộp và dòng Đặc biệt giá $250\,000$ đồng/hộp. Trong ngày hội sưu tầm, cứ mua 1 hộp dòng Thường khách được tặng phiếu giảm giá $20\,000$ đồng, cứ mua 1 hộp dòng Đặc biệt được tặng phiếu giảm giá $30\,000$ đồng (trừ trực tiếp vào hóa đơn). Bạn Lan mua tổng cộng 10 hộp và sau khi áp dụng toàn bộ phiếu giảm giá, bạn trả đúng $1\,840\,000$ đồng. Hỏi bạn Lan đã mua mỗi dòng bao nhiêu hộp?",
 "6 hộp dòng Thường và 4 hộp dòng Đặc biệt",
 r"""**Bước 1. Đặt ẩn:** gọi $x$, $y$ là số hộp dòng Thường và dòng Đặc biệt ($x,y\in\mathbb N$).

**Bước 2.** Sau khi trừ phiếu, mỗi hộp Thường còn $180\,000-20\,000=160\,000$ đồng, mỗi hộp Đặc biệt còn $250\,000-30\,000=220\,000$ đồng.

**Bước 3. Lập hệ:** $\begin{cases}x+y=10\\160\,000x+220\,000y=1\,840\,000\end{cases}\Leftrightarrow\begin{cases}x+y=10\\8x+11y=92\end{cases}$

**Bước 4. Giải:** $x=10-y\Rightarrow80-8y+11y=92\Rightarrow3y=12\Rightarrow y=4$, $x=6$ (thỏa mãn).

**Kết luận:** Lan mua 6 hộp dòng Thường và 4 hộp dòng Đặc biệt.

*Thử lại:* $6\cdot160\,000+4\cdot220\,000=960\,000+880\,000=1\,840\,000$ ✓."""),
Q(6, 2.5, r"Cho điểm $M$ nằm ngoài đường tròn $(O;R)$. Từ $M$ vẽ hai tiếp tuyến $MA$, $MB$ đến đường tròn $(O)$ ($A$, $B$ là các tiếp điểm). Gọi $H$ là giao điểm của $OM$ và $AB$.", parts=[
 ("a", r"Chứng minh $OM\perp AB$ và bốn điểm $M, A, O, B$ cùng thuộc một đường tròn.", 1, "",
  r"""**Bước 1.** $MA=MB$ (tính chất hai tiếp tuyến cắt nhau), $OA=OB=R$, nên $OM$ là trung trực của $AB$, suy ra $OM\perp AB$ tại $H$.

**Bước 2.** $\widehat{MAO}=\widehat{MBO}=90^\circ$ (tính chất tiếp tuyến), nên $A$, $B$ thuộc đường tròn đường kính $OM$. Vậy $M, A, O, B$ cùng thuộc một đường tròn."""),
 ("b", r"Vẽ đường kính $AC$ của $(O)$, đoạn thẳng $MC$ cắt $(O)$ tại $E$ ($E\ne C$). Chứng minh $MA^2=MH\cdot MO=ME\cdot MC$ và $\widehat{MHE}=\widehat{MCO}$.", 1, "",
  r"""**Bước 1.** $\triangle MAO$ vuông tại $A$, đường cao $AH$: $MA^2=MH\cdot MO$.

**Bước 2.** $\widehat{AEC}=90^\circ$ (góc nội tiếp chắn nửa đường tròn) nên $AE\perp MC$. $\triangle MAC$ vuông tại $A$ ($MA\perp AC$), đường cao $AE$: $MA^2=ME\cdot MC$.

**Bước 3.** Vậy $MA^2=MH\cdot MO=ME\cdot MC$.

**Bước 4.** Từ $MH\cdot MO=ME\cdot MC\Rightarrow\dfrac{MH}{MC}=\dfrac{ME}{MO}$; $\triangle MHE$ và $\triangle MCO$ có $\widehat M$ chung nên đồng dạng (c.g.c). Suy ra $\widehat{MHE}=\widehat{MCO}$."""),
 ("c", r"Qua $C$ vẽ tiếp tuyến với $(O)$ cắt đường thẳng $MB$ tại $I$. Giả sử $MA=R\sqrt3$, tính diện tích phần hình phẳng giới hạn bởi đường kính $AC$, đoạn thẳng $CI$, đoạn thẳng $IB$ và cung nhỏ $BA$ theo $R$.", 0.5, r"$S=\dfrac{(\pi+\sqrt3)R^2}{3}$",
  r"""**Bước 1.** Trong $\triangle MAO$ vuông tại $A$: $\tan\widehat{AOM}=\dfrac{MA}{OA}=\sqrt3\Rightarrow\widehat{AOM}=60^\circ$, nên $\widehat{AOB}=2\cdot60^\circ=120^\circ$ và $\widehat{BOC}=180^\circ-120^\circ=60^\circ$.

**Bước 2.** Hình cần tính gồm **hình quạt $OAB$** (cung nhỏ $AB$, góc $120^\circ$) ghép với **tứ giác $OBIC$** (chung cạnh $OB$).

**Bước 3.** $S_{\text{quạt }OAB}=\dfrac{\pi R^2\cdot120}{360}=\dfrac{\pi R^2}{3}$.

**Bước 4.** $IB$, $IC$ là hai tiếp tuyến cắt nhau tại $I$ nên $OI$ là phân giác: $\widehat{COI}=30^\circ$, $IC=OC\tan30^\circ=\dfrac{R}{\sqrt3}$.
$S_{OBIC}=2S_{OCI}=2\cdot\dfrac12\cdot R\cdot\dfrac{R}{\sqrt3}=\dfrac{R^2\sqrt3}{3}$.

**Bước 5.** $S=\dfrac{\pi R^2}{3}+\dfrac{\sqrt3R^2}{3}=\dfrac{(\pi+\sqrt3)R^2}{3}$.""")]),
])
