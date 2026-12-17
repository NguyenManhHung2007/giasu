parts=[]
A=parts.append
A(r'''<div class="cover"><div class="kicker">Dạy Tốt · Toán 9</div><h1>Cẩm nang 6 dạng bài<br>ôn thi cuối học kì 1</h1>
<p class="sub">Rút ra từ bộ 6 đề ôn thi cuối HK1 (từ Trung bình đến Vận dụng cao). Mỗi dạng có: cách nhận dạng, các bước làm, công thức cần nhớ, bẫy hay gặp, ví dụ giải mẫu và bài tự luyện.</p>
<table class="map"><tr><th>Câu</th><th>Dạng bài</th><th>Điểm</th><th>Mức độ</th></tr>
<tr><td>1</td><td>Rút gọn biểu thức chứa căn</td><td>1</td><td>Dễ, theo khuôn</td></tr>
<tr><td>2</td><td>Phương trình tích, phương trình chứa ẩn ở mẫu, bất phương trình</td><td>3</td><td>Dễ, theo khuôn</td></tr>
<tr><td>3</td><td>Tỉ số lượng giác trong bài toán thực tế</td><td>1</td><td>Trung bình</td></tr>
<tr><td>4</td><td>Diện tích hình ghép có hình tròn</td><td>1,5</td><td>Dễ, theo khuôn</td></tr>
<tr><td>5</td><td>Giải bài toán bằng cách lập hệ phương trình</td><td>1</td><td>Trung bình</td></tr>
<tr><td>6</td><td>Hình học đường tròn (hai tiếp tuyến)</td><td>2,5</td><td>a, b: Khá · c: Giỏi</td></tr></table>
<div class="tip"><b>Chiến thuật:</b> Câu 1, 2, 4 chiếm 5,5 điểm và gần như đề nào cũng giống nhau, nên phải làm đúng hết. Thêm Câu 3, Câu 5 và ý a, b Câu 6 là đã chạm mốc 8,5 đến 9 điểm. Ý c Câu 6 để làm sau cùng.</div>
<p class="time"><b>Gợi ý chia 90 phút:</b> Câu 1 + 2: 20 phút · Câu 3 + 4: 15 phút · Câu 5: 12 phút · Câu 6: 35 phút · Soát bài: 8 phút.</p></div>''')

# ---------- Câu 1
A(r'<section><h2><span>Dạng 1</span> Rút gọn biểu thức chứa căn</h2>')
A(box('id','🔎 Nhận dạng',r'Biểu thức gồm ba phần cộng trừ với nhau: một căn lồng căn $\sqrt{a-b\sqrt c}$, một phân số có căn ở mẫu, và một phân số mà tử, mẫu có nhân tử chung.'))
A(box('st','🪜 Các bước làm',r'''**Bước 1. Khử căn lồng căn.** Viết $a-b\sqrt c$ thành $a-2\sqrt{k}$, rồi tìm hai số có **tổng bằng $a$, tích bằng $k$**. Ví dụ $7-4\sqrt3=7-2\sqrt{12}$; hai số có tổng 7, tích 12 là 4 và 3, nên $7-4\sqrt3=(\sqrt4-\sqrt3)^2=(2-\sqrt3)^2$.

**Bước 2. Khai căn có trị tuyệt đối:** $\sqrt{(2-\sqrt3)^2}=|2-\sqrt3|=2-\sqrt3$ (vì $2>\sqrt3$).

**Bước 3. Trục căn ở mẫu** bằng cách nhân cả tử và mẫu với biểu thức liên hợp.

**Bước 4. Phân tích tử thành nhân tử** để rút gọn với mẫu.

**Bước 5. Cộng trừ các kết quả**, gom phần có căn với nhau, phần số với nhau.'''))
A(box('fm','📐 Công thức cần nhớ',r'''- $\sqrt{A^2}=|A|$
- $(\sqrt a\pm\sqrt b)^2=a+b\pm2\sqrt{ab}$
- $(\sqrt a+\sqrt b)(\sqrt a-\sqrt b)=a-b$
- $\dfrac{c}{\sqrt a+b}=\dfrac{c(\sqrt a-b)}{a-b^2}$, $\quad\dfrac{c}{\sqrt a-\sqrt b}=\dfrac{c(\sqrt a+\sqrt b)}{a-b}$
- Đặt nhân tử: $\sqrt{12}-2=2(\sqrt3-1)$, $\quad\sqrt6-\sqrt2=\sqrt2(\sqrt3-1)$, $\quad\sqrt{ab}+\sqrt a=\sqrt a(\sqrt b+1)$'''))
A(box('tr','⚠️ Bẫy hay gặp',r'''- Quên trị tuyệt đối: $\sqrt{(1-\sqrt2)^2}=\sqrt2-1$, **không phải** $1-\sqrt2$.
- Nhân liên hợp chỉ ở mẫu mà quên nhân ở tử.
- Mẫu sau khi nhân liên hợp: $(\sqrt3+1)(\sqrt3-1)=3-1=2$, không phải $3+1$.
- Dấu trừ đứng trước phân số: $-\dfrac{\sqrt{12}-2}{\sqrt3-1}$ là trừ **cả** kết quả.'''))
A(ex_q(1,1))
A(practice([(strip(q(n,1)['stem']),q(n,1)['answer']) for n in range(2,7)]))
A('</section>')

# ---------- Câu 2
A(r'<section><h2><span>Dạng 2</span> Phương trình và bất phương trình</h2>')
A(box('id','🔎 Nhận dạng',r'Luôn có 3 ý theo đúng thứ tự: **a)** phương trình tích, **b)** phương trình chứa ẩn ở mẫu, **c)** bất phương trình bậc nhất có mẫu số.'))
A(r'<h3>2a. Phương trình tích</h3>')
A(box('st','🪜 Các bước làm',r'''**Bước 1.** Chuyển hết sang vế trái, vế phải bằng 0.

**Bước 2.** Phân tích vế trái thành tích bằng một trong ba cách:
- Đặt nhân tử chung: $(2x-5)(x+3)-(2x-5)=(2x-5)(x+2)$.
- Hiệu hai bình phương: $A^2-B^2=(A-B)(A+B)$, ví dụ $(x-2)^2-9=(x-5)(x+1)$.
- Nhóm hạng tử: $x^3-3x^2-4x+12=x^2(x-3)-4(x-3)=(x-3)(x-2)(x+2)$.

**Bước 3.** $A\cdot B=0\Leftrightarrow A=0$ hoặc $B=0$. Giải từng phương trình nhỏ.

**Bước 4.** Kết luận tập nghiệm $S$.'''))
A(box('tr','⚠️ Bẫy hay gặp',r'''- **Chia hai vế cho biểu thức chứa $x$** sẽ làm mất nghiệm. Luôn đặt nhân tử chung.
- $(x^2-4x-1)^2-16=0$ phân tích ra $(x^2-4x-5)(x^2-4x+3)=0$, rồi còn phải phân tích tiếp mỗi thừa số: $(x-5)(x+1)(x-1)(x-3)=0$, được 4 nghiệm.'''))
A(r'<h3>2b. Phương trình chứa ẩn ở mẫu</h3>')
A(box('st','🪜 Bốn bước bắt buộc',r'''**Bước 1. Tìm điều kiện xác định (ĐKXĐ):** mọi mẫu khác 0. Phân tích mẫu trước: $x^2-4=(x-2)(x+2)$, $x^2-4x+3=(x-1)(x-3)$.

**Bước 2. Quy đồng mẫu** rồi khử mẫu.

**Bước 3. Giải** phương trình vừa nhận được.

**Bước 4. Đối chiếu ĐKXĐ**, loại nghiệm không thỏa mãn rồi kết luận.'''))
A(box('fm','💡 Mẹo nhanh',r'Dạng $\dfrac{x+a}{x-a}-\dfrac{x-a}{x+a}=\dfrac{m}{x^2-a^2}$ (Đề 02, 03, 06) khử mẫu xong được $(x+a)^2-(x-a)^2=m$, mà $(x+a)^2-(x-a)^2=4ax$. Nên $4ax=m$, ra nghiệm ngay.'))
A(box('tr','⚠️ Bẫy hay gặp',r'''- Bỏ qua ĐKXĐ ở đầu bài là mất điểm, kể cả khi nghiệm đúng.
- Đề 05: khử mẫu được $x^2+x=0$, tức $x=0$ hoặc $x=-1$. Nghiệm $x=0$ **bị loại** vì ĐKXĐ là $x\ne0$, $x\ne2$. Chỉ còn $S=\{-1\}$.'''))
A(ex_part(2,2,'b','Ví dụ mẫu (Đề 02, Câu 2b)'))
A(r'<h3>2c. Bất phương trình bậc nhất có mẫu</h3>')
A(box('st','🪜 Các bước làm',r'''**Bước 1.** Tìm mẫu số chung (MSC) **dương**, nhân cả hai vế với MSC, giữ nguyên chiều.

**Bước 2.** Bỏ ngoặc, khai triển bình phương. Phần $x^2$ hai vế thường **triệt tiêu**.

**Bước 3.** Chuyển vế: hạng tử chứa $x$ một bên, số một bên.

**Bước 4.** Chia cho hệ số của $x$: **chia cho số âm thì đổi chiều** bất đẳng thức.'''))
A(box('tr','⚠️ Bẫy hay gặp',r'''- Dấu trừ trước phân số: $-\dfrac{x+1}{3}$ nhân 12 thành $-4(x+1)=-4x-4$, không phải $-4x+4$.
- Quên đổi chiều khi chia cho số âm: $-5x\le8\Leftrightarrow x\ge-\dfrac85$.
- Khai triển sai $(x-2)^2=x^2-4x+4$ (không phải $x^2-4$).'''))
A(ex_part(1,2,'c','Ví dụ mẫu (Đề 01, Câu 2c)'))
it=[]
for n in range(2,7):
    for p in q(n,2)['parts']: it.append((f'(Đề 0{n}) '+strip(p['text']),p['answer']))
A(practice(it))
A('</section>')

# ---------- Câu 3
A(r'<section><h2><span>Dạng 3</span> Tỉ số lượng giác trong thực tế</h2>')
A(box('id','🔎 Nhận dạng',r'Bài toán thực tế (diều, flycam, cần cẩu, tàu ngầm, cầu dây văng, thuyền) cho một góc và một độ dài, hỏi một độ dài khác, có yêu cầu **làm tròn**.'))
A('<div class="figs">'+tri(1)+tri(2)+tri(3)+'</div>')
A(box('st','🪜 Các bước làm',r'''**Bước 1. Vẽ hình**, tìm tam giác vuông (thường vuông tại chân đường cao $H$).

**Bước 2. Đổi góc:** góc hạ (nhìn xuống) bằng góc nâng (nhìn lên) vì là hai góc so le trong.

**Bước 3. Chọn tỉ số** chứa đúng cạnh đã biết và cạnh cần tìm (xem phần công thức bên dưới).

**Bước 4.** Nếu có hai tam giác chung cạnh $CH$: tính từng đoạn rồi **trừ** (cùng phía) hoặc **cộng** (khác phía).

**Bước 5.** Cộng hoặc trừ phần chênh độ cao (tay cầm, chân khớp, dây cáp), **làm tròn ở bước cuối**.'''))
A(box('fm','📐 Công thức cần nhớ',r'''- $\sin\alpha=\dfrac{\text{đối}}{\text{huyền}}$, $\cos\alpha=\dfrac{\text{kề}}{\text{huyền}}$, $\tan\alpha=\dfrac{\text{đối}}{\text{kề}}$, $\cot\alpha=\dfrac{\text{kề}}{\text{đối}}$
- Biết **huyền**: đối $=$ huyền $\cdot\sin\alpha$; kề $=$ huyền $\cdot\cos\alpha$.
- Biết **cạnh góc vuông**: đối $=$ kề $\cdot\tan\alpha$; kề $=\dfrac{\text{đối}}{\tan\alpha}$.
- Hai góc cùng phía với chung đường cao $h$: $AB=h\left(\dfrac1{\tan\beta}-\dfrac1{\tan\alpha}\right)$, nên $h=\dfrac{AB}{\cot\beta-\cot\alpha}$.'''))
A(box('tr','⚠️ Bẫy hay gặp',r'''- Máy tính phải để chế độ **độ (D)**, không phải radian.
- Làm tròn giữa chừng làm sai kết quả cuối; giữ ít nhất 2 chữ số thập phân ở các bước.
- Quên cộng chiều cao tay cầm (Đề 02: $+1{,}2$ m), chân khớp (Đề 03: $+15$ m) hoặc quên trừ đoạn dây thả xuống (Đề 03: $-12$ m).
- Đề 06 là tam giác thường $ABC$: phải **kẻ đường cao** $CH$ để tạo hai tam giác vuông.'''))
A(ex_q(2,3,title='Ví dụ 1: một tam giác (Đề 02, Câu 3)'))
A(ex_q(1,3,title='Ví dụ 2: hai tam giác cùng phía (Đề 01, Câu 3)'))
A(practice([(f'(Đề 0{n}) '+strip(q(n,3)['stem']),q(n,3)['answer']) for n in (3,4,5,6)]))
A('</section>')

# ---------- Câu 4
A(r'<section><h2><span>Dạng 4</span> Diện tích hình ghép có hình tròn</h2>')
A(box('id','🔎 Nhận dạng',r'Một vật thật (đồng hồ, sân vườn, tấm thiệp...) ghép từ hình chữ nhật, hình vuông với hình tròn hoặc nửa hình tròn, kích thước theo $x$. Ý a: viết biểu thức $S$ theo $x$; ý b: cho $S$, tìm $x$. Luôn lấy $\pi\approx3{,}14$.'))
A('<div class="figs"><figure>'+fig4()+'<figcaption>Hình mẫu Đề 01: tấm gỗ $2x\\times x$, mặt đồng hồ đường kính $x$</figcaption></figure></div>')
A(box('st','🪜 Các bước làm',r'''**Bước 1. Tách hình:** hình lớn là gì, phần bị khoét hoặc ghép thêm là gì.

**Bước 2. Tính từng phần theo $x$.** Chú ý đề cho **đường kính** hay **bán kính**.

**Bước 3. Cộng hoặc trừ** rồi thu gọn về dạng $S=kx^2$.

**Bước 4 (ý b).** $kx^2=S_0\Rightarrow x^2=\dfrac{S_0}{k}$. Số liệu luôn được cho để $x^2$ là số chính phương (400, 49, 16, 4). Vì $x>0$ nên lấy $x=\sqrt{x^2}$.'''))
A(box('fm','📐 Công thức cần nhớ',r'''- Hình tròn bán kính $r$: $S=\pi r^2$, chu vi $C=2\pi r$. Nếu đường kính là $x$ thì $r=\dfrac x2$, $S=\dfrac{\pi x^2}{4}=0{,}785x^2$.
- Nửa hình tròn: $S=\dfrac{\pi r^2}{2}$. Hình quạt góc $n^\circ$: $S=\dfrac{\pi r^2 n}{360}$.
- Hình chữ nhật: $S=a\cdot b$. Hình vuông: $S=a^2$.
- Hai kết quả hay ra: $2x^2-0{,}785x^2=1{,}215x^2$ (Đề 01, 03); $x^2-0{,}785x^2=0{,}215x^2$.'''))
A(box('tr','⚠️ Bẫy hay gặp',r'''- Dùng đường kính làm bán kính: $r=\dfrac x2$ thì $r^2=\dfrac{x^2}{4}$, không phải $\dfrac{x^2}{2}$.
- Quên loại nghiệm âm: $x^2=400\Rightarrow x=20$ (loại $x=-20$).
- Quên đơn vị $\text{cm}^2$ ở diện tích, $\text{cm}$ ở độ dài.'''))
A(ex_q(1,4))
A(practice([(f'(Đề 0{n}) '+strip(q(n,4)['stem'])+' '+' '.join(f'<b>{p["label"]})</b> '+strip(p['text']) for p in q(n,4)['parts']),'; '.join(p['answer'] for p in q(n,4)['parts'] if p['answer'])) for n in range(2,7)]))
A('</section>')

# ---------- Câu 5
A(r'<section><h2><span>Dạng 5</span> Giải bài toán bằng cách lập hệ phương trình</h2>')
A(box('id','🔎 Nhận dạng',r'Có **hai đại lượng chưa biết** và **hai dữ kiện** (tổng số lượng và tổng tiền, hoặc hai lần làm việc). Hay gặp nhất: mua bán có giảm giá hoặc phiếu khuyến mãi; đôi khi là làm chung, làm riêng.'))
A(box('st','🪜 Năm bước',r'''**Bước 1. Đặt ẩn và điều kiện:** gọi $x$, $y$ là... (đơn vị), $x,y\in\mathbb N$ nếu là số lượng, hoặc $x,y>0$.

**Bước 2. Biểu diễn** các đại lượng còn lại theo $x$, $y$ (giá sau giảm, phần việc làm được...).

**Bước 3. Lập hai phương trình** từ hai dữ kiện.

**Bước 4. Giải hệ** bằng phương pháp thế hoặc cộng đại số. Chia bớt cho $1\,000$ hoặc $10\,000$ để số gọn.

**Bước 5. Đối chiếu điều kiện**, trả lời bằng lời, có thể thử lại.'''))
A(box('fm','📐 Công thức cần nhớ',r'''- Giảm $p\%$: giá mới $=$ giá cũ $\cdot\left(1-\dfrac{p}{100}\right)$. Giảm $10\%$ là nhân $0{,}9$; giảm $15\%$ là nhân $0{,}85$.
- Phiếu giảm giá cố định: trừ thẳng số tiền vào giá từng món.
- Làm chung, làm riêng: làm xong một mình trong $x$ giờ thì **1 giờ làm được $\dfrac1x$ công việc**. Hai đội làm chung xong trong 6 giờ: $\dfrac1x+\dfrac1y=\dfrac16$. Sau đó đặt $u=\dfrac1x$, $v=\dfrac1y$ để giải.'''))
A(box('tr','⚠️ Bẫy hay gặp',r'''- Quên điều kiện của ẩn, hoặc quên đối chiếu (số ly, số hộp phải là số tự nhiên).
- Đề 05: combo thứ 4 trở đi mới được giảm $15\%$; đọc kỹ món nào được giảm bao nhiêu.
- Viết câu trả lời cuối bằng lời, đủ đơn vị.'''))
A(ex_q(4,5))
A(practice([(f'(Đề 0{n}) '+strip(q(n,5)['stem']),q(n,5)['answer']) for n in (1,5,6)]))
A('</section>')

# ---------- Câu 6
A(r'<section><h2><span>Dạng 6</span> Hình học: hai tiếp tuyến cắt nhau</h2>')
A(box('id','🔎 Nhận dạng',r'5 trên 6 đề dùng cùng một hình gốc: **từ điểm $A$ (hoặc $M$, $E$) nằm ngoài $(O;R)$ kẻ hai tiếp tuyến $AB$, $AC$; $H$ là giao điểm của $OA$ và $BC$.** Tên điểm đổi theo đề nhưng cách làm giống nhau.'))
A('<div class="figs"><figure>'+fig6()+'<figcaption>Hình gốc (Đề 02): hai tiếp tuyến $AB$, $AC$; đường kính $BD$; $AD$ cắt $(O)$ tại $E$</figcaption></figure></div>')
A(box('fm','📐 Kiến thức dùng nhiều nhất',r'''- Tiếp tuyến vuông góc với bán kính tại tiếp điểm: $AB\perp OB$, $AC\perp OC$.
- Hai tiếp tuyến cắt nhau: $AB=AC$; $AO$ là tia phân giác của $\widehat{BAC}$ và $\widehat{BOC}$; **$OA$ là trung trực của $BC$**, nên $OA\perp BC$ tại $H$ và $H$ là trung điểm $BC$.
- Hai điểm cùng nhìn một đoạn dưới góc vuông thì cùng nằm trên đường tròn có đường kính là đoạn đó.
- Góc nội tiếp chắn nửa đường tròn bằng $90^\circ$.
- Hệ thức lượng trong tam giác vuông (vuông tại $B$, đường cao $BH$): $AB^2=AH\cdot AO$, $\;OB^2=OH\cdot OA$, $\;BH^2=AH\cdot OH$.
- Từ $AE\cdot AD=AH\cdot AO$ suy ra $\dfrac{AE}{AO}=\dfrac{AH}{AD}$, cộng góc chung là có hai tam giác **đồng dạng c.g.c**.
- Giá trị đặc biệt: $\sin30^\circ=\dfrac12$, $\cos30^\circ=\dfrac{\sqrt3}2$, $\tan60^\circ=\sqrt3$. Nếu $OA=2R$ thì $\widehat{OAB}=30^\circ$, $\widehat{AOB}=60^\circ$; nếu $AB=R\sqrt3$ thì $\widehat{AOB}=60^\circ$.'''))
A(box('st','🪜 Sơ đồ làm từng ý',r'''**Ý a (1 điểm):** Chứng minh $OA\perp BC$: dùng $AB=AC$ và $OB=OC$, suy ra $OA$ là trung trực của $BC$. Chứng minh 4 điểm $A, B, O, C$ cùng thuộc một đường tròn: $\widehat{ABO}=\widehat{ACO}=90^\circ$, nên $B$, $C$ thuộc đường tròn đường kính $OA$. Nếu đề hỏi hệ thức: dùng tam giác $OBA$ vuông tại $B$ với đường cao $BH$.

**Ý b (1 điểm):** Thường cho **vẽ đường kính** $BD$ (hoặc $AC$, $AK$). Bước quen thuộc:
- Góc nội tiếp chắn nửa đường tròn bằng $90^\circ$, nên có thêm một đường cao mới (ví dụ $BE\perp AD$).
- Viết hệ thức lượng cho **hai tam giác vuông** cùng có cạnh $AB$: $AB^2=AE\cdot AD$ và $AB^2=AH\cdot AO$.
- Suy ra $AE\cdot AD=AH\cdot AO$.

**Ý c (0,5 điểm):** Hai kiểu:
- *Chứng minh góc bằng nhau:* từ đẳng thức tích ở ý b lập tỉ số, chứng minh hai tam giác đồng dạng c.g.c, suy ra cặp góc tương ứng.
- *Tính diện tích theo $R$:* dùng dữ kiện đặc biệt để ra góc $30^\circ$ hoặc $60^\circ$, tính các cạnh theo $R$, rồi ghép hoặc trừ diện tích (tam giác, hình quạt).'''))
A(box('tr','⚠️ Bẫy hay gặp',r'''- Vẽ hình nhỏ hoặc sai tỉ lệ làm khó nhìn ra góc vuông. Vẽ đường tròn to, $A$ cách $O$ khoảng 2 lần bán kính.
- Dùng kết quả câu trước phải ghi rõ "theo câu a", "theo câu b".
- Viết tam giác đồng dạng phải đúng thứ tự đỉnh tương ứng: $\triangle AEH\backsim\triangle AOD$ thì $\widehat{AHE}=\widehat{ADO}$.
- Không làm được ý a vẫn được dùng kết quả ý a để làm ý b, c.'''))
A(ex_q(2,6,title='Ví dụ mẫu chứng minh (Đề 02, Câu 6)'))
A('<div class="figs"><figure>'+open('/home/user/giasu/data/exams/fig/dp1.0.5.sol.svg').read()+'<figcaption>Hình Đề 01: đường kính $AC$, tam giác $MBC$ (tô xanh lá)</figcaption></figure></div>')
A(ex_part(1,6,'c','Ví dụ mẫu tính diện tích (Đề 01, Câu 6c, đã có $OH\\cdot OM=R^2$ và $BC=2OH$ từ ý a, b)'))
A(box('id','📌 Riêng Đề 03: tam giác nội tiếp có ba đường cao',r'''Cho $\triangle ABC$ nhọn nội tiếp $(O)$, các đường cao $AD$, $BE$, $CF$ cắt nhau tại $H$. Những điều hay dùng:
- $\widehat{BEC}=\widehat{BFC}=90^\circ$ nên $B, C, E, F$ cùng thuộc đường tròn đường kính $BC$.
- $\triangle AEB\backsim\triangle AFC$ (g.g) nên $AE\cdot AC=AF\cdot AB$.
- Kẻ đường kính $AK$: $BHCK$ là hình bình hành nên $H$, $I$ (trung điểm $BC$), $K$ thẳng hàng và $AH=2OI$.
- $OA\perp EF$; nếu $\widehat{BAC}=60^\circ$ thì $EF=\dfrac{BC}{2}=\dfrac{R\sqrt3}{2}$.'''))
it=[]
for n in (4,5,6):
    x=q(n,6); it.append((f'(Đề 0{n}) '+strip(x['stem'])+'<br>'+'<br>'.join(f'<b>{p["label"]})</b> '+strip(p['text']) for p in x['parts']),'; '.join(p['answer'] for p in x['parts'] if p['answer'])))
A(practice(it))
A('</section>')
A(r'''<section class="last"><h2><span>Trước khi nộp</span> Bảng soát bài 1 phút</h2><ul class="check">
<li>Câu 1: đã lấy trị tuyệt đối đúng dấu chưa? Kết quả đã gọn nhất chưa?</li>
<li>Câu 2b: đã ghi ĐKXĐ và loại nghiệm chưa?</li>
<li>Câu 2c: chia cho số âm đã đổi chiều chưa?</li>
<li>Câu 3: máy tính ở chế độ độ (D)? Đã cộng/trừ chiều cao phụ? Làm tròn đúng yêu cầu?</li>
<li>Câu 4: bán kính hay đường kính? Loại nghiệm âm? Có đơn vị?</li>
<li>Câu 5: có điều kiện ẩn, đối chiếu, câu trả lời bằng lời?</li>
<li>Câu 6: hình vẽ đủ điểm, ghi "theo câu a/b" khi dùng lại kết quả?</li></ul></section>''')

body='\n'.join(parts)
page=f'''<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Cẩm nang 6 dạng bài Toán 9 HK1</title>
<link rel="stylesheet" href="file:///home/user/giasu/public/vendor/katex/katex.min.css">
<script src="file:///home/user/giasu/public/vendor/katex/katex.min.js"></script>
<link rel="stylesheet" href="file:///tmp/guide/style.css"></head><body>{body}
<script>
function walk(n){{for(const c of [...n.childNodes]){{if(c.nodeType===3){{const t=c.nodeValue;if(!t.includes('$'))continue;
const span=document.createElement('span');span.innerHTML=t.replace(/[&<>]/g,m=>({{'&':'&amp;','<':'&lt;','>':'&gt;'}})[m]).replace(/\\$([^$]+?)\\$/g,(m,x)=>{{try{{return katex.renderToString(x.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'),{{throwOnError:true}})}}catch(e){{window.__err=(window.__err||[]).concat(x+' :: '+e.message);return m}}}});c.replaceWith(span)}}else if(c.nodeType===1&&!['SCRIPT','STYLE','svg'].includes(c.nodeName))walk(c)}}}}
walk(document.body);document.body.dataset.done=1;</script></body></html>'''
open('/tmp/guide/guide.html','w').write(page)
print(len(page))
