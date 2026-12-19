import json
def Q(num, pts, stem, answer="", solution="", parts=None):
    return {"num": num, "points": pts, "type": "tu_luan", "stem": stem, "choices": [], "answer": answer, "solution": solution,
            "parts": [{"label": l, "text": t, "points": p, "answer": a, "solution": s} for (l, t, p, a, s) in (parts or [])]}
def save(n, level, qs):
    json.dump({"title": f"Đề {n:02d}", "level": level, "duration": 90, "sections": [{"title": "Tự luận", "questions": qs}]},
              open(f"/tmp/dp/json/dp{n}.json", "w"), ensure_ascii=False, indent=1)

# ================= ĐỀ 01 =================
save(1, "Trung bình – Khá", [
Q(1, 1, r"Rút gọn biểu thức: $A=\sqrt{7-4\sqrt3}+\dfrac{6}{\sqrt3+1}-\dfrac{\sqrt{12}-2}{\sqrt3-1}$.", r"$A=2\sqrt3-3$",
r"""**Bước 1.** Đưa biểu thức dưới căn về bình phương: $7-4\sqrt3=4-2\cdot2\cdot\sqrt3+3=(2-\sqrt3)^2$.
Vì $2>\sqrt3$ nên $\sqrt{7-4\sqrt3}=|2-\sqrt3|=2-\sqrt3$.

**Bước 2.** Trục căn ở mẫu: $\dfrac{6}{\sqrt3+1}=\dfrac{6(\sqrt3-1)}{(\sqrt3+1)(\sqrt3-1)}=\dfrac{6(\sqrt3-1)}{2}=3\sqrt3-3$.

**Bước 3.** Đặt nhân tử chung: $\sqrt{12}-2=2\sqrt3-2=2(\sqrt3-1)$ nên $\dfrac{\sqrt{12}-2}{\sqrt3-1}=2$.

**Bước 4.** Cộng lại: $A=(2-\sqrt3)+(3\sqrt3-3)-2=2\sqrt3-3$."""),
Q(2, 3, "Giải các phương trình và bất phương trình sau:", parts=[
 ("a", r"$(2x-5)(x+3)-(2x-5)=0$", 1, r"$x=\dfrac52$ hoặc $x=-2$",
  r"""**Bước 1.** Đặt nhân tử chung $(2x-5)$: $(2x-5)\big[(x+3)-1\big]=0 \Leftrightarrow (2x-5)(x+2)=0$.

**Bước 2.** $2x-5=0 \Leftrightarrow x=\dfrac52$ hoặc $x+2=0\Leftrightarrow x=-2$.

**Kết luận:** $S=\left\{\dfrac52;\,-2\right\}$."""),
 ("b", r"$\dfrac{3}{x-2}+\dfrac{1}{x}=\dfrac{5x-6}{x(x-2)}$", 1, r"$x=4$",
  r"""**Bước 1. Điều kiện xác định:** $x\ne0$ và $x\ne2$.

**Bước 2.** Quy đồng mẫu $x(x-2)$ rồi khử mẫu: $3x+(x-2)=5x-6$.

**Bước 3.** $4x-2=5x-6 \Leftrightarrow x=4$.

**Bước 4.** $x=4$ thỏa mãn điều kiện. **Kết luận:** $S=\{4\}$."""),
 ("c", r"$\dfrac{3x-2}{4}-\dfrac{x+1}{3}\le\dfrac{5x-1}{6}$", 1, r"$x\ge-\dfrac85$",
  r"""**Bước 1.** Nhân hai vế với $12>0$ (giữ chiều): $3(3x-2)-4(x+1)\le2(5x-1)$.

**Bước 2.** Khai triển: $9x-6-4x-4\le10x-2 \Leftrightarrow 5x-10\le10x-2$.

**Bước 3.** Chuyển vế: $-5x\le8 \Leftrightarrow x\ge-\dfrac85$ (chia cho $-5<0$ nên đổi chiều).

**Kết luận:** nghiệm là $x\ge-\dfrac85$.""")]),
Q(3, 1, r"Một máy bay không người lái (flycam) đang bay ở vị trí $C$ có độ cao $CH=45$ m so với mặt đất để quay phim một sự kiện. Camera của flycam hướng xuống một sân khấu phía dưới, nhìn thấy mép gần $A$ dưới góc hạ $52^\circ$ và mép xa $B$ dưới góc hạ $34^\circ$ (biết $H, A, B$ thẳng hàng trên mặt đất). Tính chiều dài $AB$ của sân khấu (kết quả làm tròn đến hàng phần mười của mét).",
 r"$AB\approx31{,}6$ m",
 r"""**Bước 1.** Góc hạ từ $C$ bằng góc nâng từ mặt đất (so le trong), nên $\widehat{CAH}=52^\circ$, $\widehat{CBH}=34^\circ$; tam giác $CHA$, $CHB$ vuông tại $H$.

**Bước 2.** Trong $\triangle CHA$: $AH=\dfrac{CH}{\tan52^\circ}=\dfrac{45}{\tan52^\circ}\approx35{,}16$ (m).

**Bước 3.** Trong $\triangle CHB$: $BH=\dfrac{CH}{\tan34^\circ}=\dfrac{45}{\tan34^\circ}\approx66{,}72$ (m).

**Bước 4.** $A$ nằm giữa $H$ và $B$ nên $AB=BH-AH\approx66{,}72-35{,}16\approx31{,}6$ (m).

*(Tính gộp: $AB=45\left(\dfrac{1}{\tan34^\circ}-\dfrac{1}{\tan52^\circ}\right)\approx31{,}56$ m.)*"""),
Q(4, 1.5, r"Một chiếc đồng hồ treo tường nghệ thuật gồm một tấm gỗ hình chữ nhật có chiều rộng $x$ (cm) và chiều dài $2x$ (cm) ($x>0$). Ở chính giữa tấm gỗ, người ta gắn một mặt đồng hồ hình tròn có đường kính bằng chiều rộng $x$ (cm); phần gỗ xung quanh mặt đồng hồ được vẽ hoa văn trang trí (lấy $\pi\approx3{,}14$).", parts=[
 ("a", r"Viết biểu thức đại số thu gọn $S$ biểu thị diện tích phần gỗ vẽ hoa văn theo $x$.", 0.75, r"$S=1{,}215x^2$ (cm²)",
  r"""**Bước 1.** Diện tích tấm gỗ: $2x\cdot x=2x^2$ (cm²).

**Bước 2.** Mặt đồng hồ có bán kính $\dfrac x2$, diện tích $\pi\left(\dfrac x2\right)^2=\dfrac{3{,}14x^2}{4}=0{,}785x^2$ (cm²).

**Bước 3.** $S=2x^2-0{,}785x^2=1{,}215x^2$ (cm²)."""),
 ("b", r"Biết diện tích phần gỗ vẽ hoa văn là $486\text{ cm}^2$, tìm chiều rộng $x$ của tấm gỗ.", 0.75, r"$x=20$ cm",
  r"""**Bước 1.** $1{,}215x^2=486 \Leftrightarrow x^2=\dfrac{486}{1{,}215}=400$.

**Bước 2.** Vì $x>0$ nên $x=\sqrt{400}=20$.

**Kết luận:** chiều rộng tấm gỗ là $20$ cm.""")]),
Q(5, 1, r"Một nhóm học sinh lớp 9A ghé quán trà sữa mua tổng cộng 18 ly gồm hai loại: Trà sữa truyền thống giá $30\,000$ đồng/ly và Trà trái cây giá $35\,000$ đồng/ly. Hưởng ứng chương trình “Sống xanh”, quán giảm $5\,000$ đồng cho mỗi ly khách mang bình cá nhân đựng. Cả nhóm có 6 bạn mang bình cá nhân (và đều gọi trà trái cây) nên tổng số tiền phải trả là $555\,000$ đồng. Hỏi nhóm đã mua bao nhiêu ly mỗi loại?",
 "9 ly trà sữa truyền thống và 9 ly trà trái cây",
 r"""**Bước 1. Đặt ẩn:** gọi $x$, $y$ lần lượt là số ly trà sữa truyền thống và trà trái cây ($x,y\in\mathbb N$, $y\ge6$).

**Bước 2. Lập hệ:**
- Tổng số ly: $x+y=18$.
- Tiền trước giảm là $30\,000x+35\,000y$; 6 ly được giảm $6\cdot5\,000=30\,000$ đồng nên $30\,000x+35\,000y-30\,000=555\,000$, tức $30x+35y=585$ hay $6x+7y=117$.

**Bước 3. Giải hệ** $\begin{cases}x+y=18\\6x+7y=117\end{cases}$: thế $x=18-y$ vào phương trình sau: $108-6y+7y=117\Rightarrow y=9$, suy ra $x=9$.

**Bước 4.** $x=9$, $y=9$ thỏa mãn điều kiện ($y\ge6$). **Vậy** nhóm mua 9 ly trà sữa truyền thống và 9 ly trà trái cây.

*Thử lại:* $9\cdot30\,000+9\cdot35\,000-30\,000=555\,000$ ✓."""),
Q(6, 2.5, r"Cho điểm $M$ nằm ngoài đường tròn $(O;R)$. Từ $M$ vẽ hai tiếp tuyến $MA$, $MB$ đến đường tròn $(O)$ ($A$, $B$ là các tiếp điểm). Gọi $H$ là giao điểm của $OM$ và $AB$.", parts=[
 ("a", r"Chứng minh $OM\perp AB$ tại $H$ và $OH\cdot OM=R^2$.", 1, "",
  r"""**Bước 1.** Theo tính chất hai tiếp tuyến cắt nhau: $MA=MB$. Lại có $OA=OB=R$.
Suy ra $M$ và $O$ cùng cách đều $A$, $B$ nên $OM$ là đường trung trực của $AB$. Do đó $OM\perp AB$ tại $H$ (và $H$ là trung điểm $AB$).

**Bước 2.** $MA$ là tiếp tuyến nên $OA\perp MA$, tam giác $OAM$ vuông tại $A$, có $AH$ là đường cao.

**Bước 3.** Áp dụng hệ thức lượng trong tam giác vuông: $OA^2=OH\cdot OM$, tức $OH\cdot OM=R^2$."""),
 ("b", r"Vẽ đường kính $AC$ của đường tròn $(O)$. Chứng minh $BC\parallel OM$ và $BC=2OH$.", 1, "",
  r"""**Bước 1.** $\widehat{ABC}$ là góc nội tiếp chắn nửa đường tròn (vì $AC$ là đường kính) nên $\widehat{ABC}=90^\circ$, tức $BC\perp AB$.

**Bước 2.** Theo câu a, $OM\perp AB$. Hai đường thẳng cùng vuông góc với $AB$ nên $BC\parallel OM$.

**Bước 3.** Trong $\triangle ABC$: $O$ là trung điểm $AC$, $H$ là trung điểm $AB$ (câu a), nên $OH$ là đường trung bình. Do đó $OH=\dfrac12BC$, tức $BC=2OH$."""),
 ("c", r"Biết $OM=2R$. Tính diện tích tam giác $MBC$ theo $R$.", 0.5, r"$S_{MBC}=\dfrac{R^2\sqrt3}{4}$",
  r"""**Bước 1.** Từ $OH\cdot OM=R^2$ và $OM=2R$: $OH=\dfrac R2$, suy ra $BC=2OH=R$.

**Bước 2.** Trong $\triangle OHA$ vuông tại $H$: $AH=\sqrt{R^2-\dfrac{R^2}{4}}=\dfrac{R\sqrt3}{2}$, nên $AB=2AH=R\sqrt3$.

**Bước 3.** $\triangle ABC$ vuông tại $B$: $S_{ABC}=\dfrac12AB\cdot BC=\dfrac12\cdot R\sqrt3\cdot R=\dfrac{R^2\sqrt3}{2}$.

**Bước 4.** $O$ là trung điểm $AC$ nên $S_{OBC}=\dfrac12S_{ABC}=\dfrac{R^2\sqrt3}{4}$.

**Bước 5.** Vì $OM\parallel BC$ nên khoảng cách từ $M$ và từ $O$ đến đường thẳng $BC$ bằng nhau. Hai tam giác $MBC$ và $OBC$ chung đáy $BC$, cùng chiều cao, nên $S_{MBC}=S_{OBC}=\dfrac{R^2\sqrt3}{4}$.""")]),
])

# ================= ĐỀ 02 =================
save(2, "Trung bình – Khá", [
Q(1, 1, r"Rút gọn biểu thức: $B=\sqrt{11-6\sqrt2}+\dfrac{14}{3+\sqrt2}-\dfrac{\sqrt6-\sqrt2}{\sqrt3-1}$.", r"$B=9-4\sqrt2$",
r"""**Bước 1.** $11-6\sqrt2=9-2\cdot3\cdot\sqrt2+2=(3-\sqrt2)^2$, mà $3>\sqrt2$ nên $\sqrt{11-6\sqrt2}=3-\sqrt2$.

**Bước 2.** $\dfrac{14}{3+\sqrt2}=\dfrac{14(3-\sqrt2)}{9-2}=2(3-\sqrt2)=6-2\sqrt2$.

**Bước 3.** $\sqrt6-\sqrt2=\sqrt2(\sqrt3-1)$ nên $\dfrac{\sqrt6-\sqrt2}{\sqrt3-1}=\sqrt2$.

**Bước 4.** $B=(3-\sqrt2)+(6-2\sqrt2)-\sqrt2=9-4\sqrt2$."""),
Q(2, 3, "Giải các phương trình và bất phương trình sau:", parts=[
 ("a", r"$(x-2)^2-9=0$", 1, r"$x=5$ hoặc $x=-1$",
  r"""**Bước 1.** Dùng hằng đẳng thức $a^2-b^2$: $(x-2-3)(x-2+3)=0\Leftrightarrow(x-5)(x+1)=0$.

**Bước 2.** $x=5$ hoặc $x=-1$. **Kết luận:** $S=\{5;-1\}$."""),
 ("b", r"$\dfrac{x+2}{x-2}-\dfrac{x-2}{x+2}=\dfrac{24}{x^2-4}$", 1, r"$x=3$",
  r"""**Bước 1. ĐKXĐ:** $x\ne2$, $x\ne-2$. Mẫu chung $x^2-4=(x-2)(x+2)$.

**Bước 2.** Khử mẫu: $(x+2)^2-(x-2)^2=24$.

**Bước 3.** $(x^2+4x+4)-(x^2-4x+4)=24\Leftrightarrow8x=24\Leftrightarrow x=3$.

**Bước 4.** $x=3$ thỏa mãn ĐKXĐ. **Kết luận:** $S=\{3\}$."""),
 ("c", r"$\dfrac{2x+3}{5}-\dfrac{x-1}{2}>\dfrac{3+x}{10}$", 1, r"$x<4$",
  r"""**Bước 1.** Nhân hai vế với $10$: $2(2x+3)-5(x-1)>3+x$.

**Bước 2.** $4x+6-5x+5>3+x\Leftrightarrow -x+11>3+x$.

**Bước 3.** $-2x>-8\Leftrightarrow x<4$ (chia cho $-2$, đổi chiều).

**Kết luận:** nghiệm là $x<4$.""")]),
Q(3, 1, r"Trong một buổi dã ngoại, bạn An thả diều trên bãi cỏ phẳng. Khi dây diều căng thẳng, đoạn dây $AC$ dài $60$ m và tạo với phương ngang $AH$ một góc nâng $42^\circ$. Biết tay bạn An cầm cuộn dây tại điểm $A$ cách mặt đất $1{,}2$ m. Tính độ cao của con diều $C$ so với mặt đất (kết quả làm tròn đến hàng phần mười của mét).",
 r"$\approx41{,}3$ m",
 r"""**Bước 1.** Tam giác $ACH$ vuông tại $H$, có $AC=60$ m, $\widehat{CAH}=42^\circ$.

**Bước 2.** $CH=AC\cdot\sin42^\circ=60\sin42^\circ\approx40{,}15$ (m).

**Bước 3.** Đường ngang $AH$ cách mặt đất $1{,}2$ m nên độ cao của diều là $CH+1{,}2\approx40{,}15+1{,}2\approx41{,}3$ (m)."""),
Q(4, 1.5, r"Một sân chạy điền kinh mini gồm phần ở giữa là hình chữ nhật có chiều rộng $x$ (m), chiều dài $2x$ (m) ($x>0$) và hai đầu là hai nửa hình tròn có đường kính bằng chiều rộng $x$ (m) của hình chữ nhật (như hình vẽ; lấy $\pi\approx3{,}14$).", parts=[
 ("a", r"Viết biểu thức đại số thu gọn $P$ biểu thị chu vi đường chạy bao quanh sân theo $x$.", 0.75, r"$P=7{,}14x$ (m)",
  r"""**Bước 1.** Đường chạy gồm hai cạnh dài của hình chữ nhật: $2\cdot2x=4x$ (m).

**Bước 2.** Hai nửa đường tròn đường kính $x$ ghép lại thành một đường tròn, chu vi $\pi x=3{,}14x$ (m).

**Bước 3.** $P=4x+3{,}14x=7{,}14x$ (m)."""),
 ("b", r"Biết chu vi đường chạy bao quanh sân là $142{,}8$ m, tìm chiều rộng $x$ của phần hình chữ nhật.", 0.75, r"$x=20$ m",
  r"""$7{,}14x=142{,}8\Leftrightarrow x=\dfrac{142{,}8}{7{,}14}=20$ (thỏa mãn $x>0$).

**Kết luận:** chiều rộng phần hình chữ nhật là $20$ m.""")]),
Q(6, 3.5, r"Cho đường tròn $(O;R)$ và điểm $A$ nằm ngoài đường tròn. Từ $A$ vẽ hai tiếp tuyến $AB$, $AC$ đến đường tròn $(O)$ ($B$, $C$ là các tiếp điểm). Gọi $H$ là giao điểm của $OA$ và $BC$.", parts=[
 ("a", r"Chứng minh $OA\perp BC$ tại $H$ và bốn điểm $A, B, O, C$ cùng thuộc một đường tròn.", 1.5, "",
  r"""**Bước 1.** Theo tính chất hai tiếp tuyến cắt nhau: $AB=AC$; lại có $OB=OC=R$. Nên $OA$ là đường trung trực của $BC$, suy ra $OA\perp BC$ tại $H$.

**Bước 2.** $AB\perp OB$, $AC\perp OC$ (tính chất tiếp tuyến) nên $\widehat{ABO}=\widehat{ACO}=90^\circ$.

**Bước 3.** $B$ và $C$ cùng nhìn đoạn $OA$ dưới góc vuông, nên $B$, $C$ thuộc đường tròn đường kính $OA$. Vậy $A, B, O, C$ cùng thuộc đường tròn đường kính $OA$."""),
 ("b", r"Kẻ đường kính $BD$ của đường tròn $(O)$. Đường thẳng $AD$ cắt $(O)$ tại điểm thứ hai là $E$ ($E\ne D$). Chứng minh $AE\cdot AD=AH\cdot AO$.", 1, "",
  r"""**Bước 1.** $\widehat{BED}=90^\circ$ (góc nội tiếp chắn nửa đường tròn đường kính $BD$), nên $BE\perp AD$.

**Bước 2.** $\triangle ABD$ vuông tại $B$ ($AB\perp BD$), đường cao $BE$: $AB^2=AE\cdot AD$.

**Bước 3.** $\triangle ABO$ vuông tại $B$, đường cao $BH$ ($BH\perp OA$ theo câu a): $AB^2=AH\cdot AO$.

**Bước 4.** Từ hai đẳng thức trên: $AE\cdot AD=AH\cdot AO$."""),
 ("c", r"Chứng minh $\widehat{AHE}=\widehat{ADO}$.", 1, "",
  r"""**Bước 1.** Từ câu b: $AE\cdot AD=AH\cdot AO\Rightarrow\dfrac{AE}{AO}=\dfrac{AH}{AD}$.

**Bước 2.** Xét $\triangle AEH$ và $\triangle AOD$: có $\widehat{A}$ chung và $\dfrac{AE}{AO}=\dfrac{AH}{AD}$, nên $\triangle AEH\backsim\triangle AOD$ (c.g.c).

**Bước 3.** Suy ra hai góc tương ứng bằng nhau: $\widehat{AHE}=\widehat{ADO}$.""")]),
])
