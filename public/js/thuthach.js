// Thử thách nhiều câu cho các hình kéo thả ở dragsims.js, thptsims.js, khtnsims.js (mỗi hình ban đầu chỉ có một câu).
// Nạp sau khtnsims.js. q, win: chữ thường với $công thức$ và **đậm**; ok(s, o): s là trạng thái, o là kết quả draw().
(function () {
  const { moreTasks, dec, G } = window.FIGKIT, R = String.raw;
  const eq = (a, b, e = 1e-6) => Math.abs(a - b) < e, len = (v) => Math.hypot(v[0], v[1]);
  const goc = (s) => [G.ang(s.B, s.A, s.C), G.ang(s.A, s.B, s.C), G.ang(s.A, s.C, s.B)]; // ba góc A, B, C của tam giác
  const ucln = (a, b) => (b ? ucln(b, a % b) : a);
  const vong = (s) => ((Math.round(s.t * 360) % 360) + 360) % 360; // góc trên đường tròn lượng giác, độ

  moreTasks({
    /* ================= TOÁN 6–9 ================= */
    tile: [
      { q: "Nền $18 \\times 12$ dm. Tìm viên gạch vuông to nhất lát vừa khít.", ok: (s, o) => s.a === 18 && s.b === 12 && s.d === 6, win: "Gạch cạnh 6 dm: 6 là ước chung lớn nhất của 18 và 12." },
      { q: "Kéo góc nền để được nền $16 \\times 12$ dm rồi lát bằng **ít viên nhất**.", ok: (s) => s.a === 16 && s.b === 12 && s.d === 4, win: "Gạch to nhất vừa khít có cạnh 4 dm, cần $4 \\cdot 3 = 12$ viên." },
      { q: "Tạo một nền mà chỉ gạch cạnh 1 dm mới lát vừa khít.", ok: (s) => ucln(s.a, s.b) === 1 && s.d === 1, win: (s) => `${s.a} và ${s.b} không có ước chung nào khác 1. Hai số như vậy gọi là **nguyên tố cùng nhau**.` },
    ],
    corners: [
      { q: "Ghép ba góc của tam giác lại thì được góc gì?", ok: (s) => s.t === 1, win: "Góc bẹt, đúng $180^\\circ$." },
      { q: "Tách ba góc ra, kéo đỉnh để có **một góc tù** rồi ghép lại lần nữa.", ok: (s) => s.t === 1 && Math.max(...goc(s)) > 90.01, win: "Vẫn $180^\\circ$. Một góc đã quá $90^\\circ$ thì hai góc kia cộng lại chưa tới $90^\\circ$, nên tam giác chỉ có nhiều nhất một góc tù." },
      { q: "Kéo các đỉnh để được một tam giác **vuông cân**.", ok: (s) => { const g = goc(s).sort((a, b) => a - b); return eq(g[2], 90, 1e-4) && eq(g[0], 45, 1e-4); }, win: "Hai góc nhọn bằng nhau và cộng lại bằng $90^\\circ$, nên mỗi góc là $45^\\circ$." },
    ],
    centers: [
      { q: "Chọn Trung tuyến. Kéo $A$ để trung tuyến $AM$ vuông góc với $BC$.", ok: (s, o) => s.kind === "med" && o.done, win: "Khi đó $AB = AC$, tam giác cân tại $A$." },
      { q: "Chọn Phân giác. Kéo các đỉnh để điểm $I$ cách mỗi cạnh đúng 2 đơn vị.", ok: (s) => { const a = G.len(s.B, s.C), b = G.len(s.A, s.C), c = G.len(s.A, s.B), S = Math.abs((s.B[0] - s.A[0]) * (s.C[1] - s.A[1]) - (s.C[0] - s.A[0]) * (s.B[1] - s.A[1])); return s.kind === "bis" && eq(S / (a + b + c), 2); }, win: "Một cách là tam giác vuông có ba cạnh 6, 8, 10. $I$ luôn cách đều ba cạnh nên có đường tròn chạm cả ba." },
      { q: "Chọn Trung trực. Kéo để điểm $O$ nằm ngoài tam giác.", ok: (s) => s.kind === "per" && Math.max(...goc(s)) > 90.01, win: "Tam giác tù thì $O$ ra ngoài. $O$ vẫn cách đều ba đỉnh." },
      { q: "Chọn Đường cao. Kéo để trực tâm $H$ trùng với một đỉnh.", ok: (s, o) => s.kind === "alt" && o.done, win: "Tam giác vuông: hai cạnh góc vuông cũng là hai đường cao, nên $H$ nằm ngay ở đỉnh góc vuông." },
    ],
    pytha: [
      { q: "Vì sao $a^2 + b^2 = c^2$? Bấm Xếp lại.", ok: (s) => s.t === 1, win: "Cùng một phần trống, lúc đầu là $c^2$, lúc sau là $a^2 + b^2$." },
      { q: "Kéo điểm tròn để hình vuông cạnh $c$ có diện tích đúng bằng 29.", ok: (s) => s.a === 2 || s.a === 5, win: "$2^2 + 5^2 = 4 + 25 = 29$, nên $c = \\sqrt{29}$." },
      { q: "Giữ $a + b = 7$. Kéo để cạnh huyền $c$ **ngắn nhất**.", ok: (s) => s.a === 3.5, win: "Ngắn nhất khi $a = b = 3{,}5$: tam giác vuông cân. Càng lệch thì $c$ càng dài." },
    ],
    tangent: [
      { q: "Kéo $M$ để tam giác $MAB$ đều.", ok: (s, o) => o.done, win: "$OM = 2R$ thì $\\widehat{AMO} = 30^\\circ$, tam giác $MAB$ đều." },
      { q: "Kéo $M$ lại gần để $MAOB$ là hình vuông.", ok: (s) => eq(len(s.M), s.R * Math.SQRT2), win: "$OM = R\\sqrt2$ và $MA = R$. Hai tiếp tuyến lúc này vuông góc với nhau." },
      { q: "Đặt $R = 1{,}5$ rồi kéo $M$ để tiếp tuyến $MA$ dài đúng 2.", ok: (s) => eq(s.R, 1.5) && eq(len(s.M), 2.5, 0.006), win: "$OM = \\sqrt{1{,}5^2 + 2^2} = 2{,}5$, do $OA \\perp MA$." },
    ],
    cyclic: [
      { q: "Kéo $D$ lên đường tròn rồi xem tổng $\\widehat{B} + \\widehat{D}$.", ok: (s, o) => o.done, win: "$ABCD$ nội tiếp, tổng đúng $180^\\circ$." },
      { q: "Vẫn để $D$ trên đường tròn, kéo $A$ hoặc $C$ để $\\widehat{B} = 90^\\circ$.", ok: (s, o) => o.done && eq(G.ang(s.A, s.B, s.C), 90, 0.5), win: "$\\widehat{D}$ cũng bằng $90^\\circ$. $AC$ lúc này là đường kính, mỗi góc chắn một nửa đường tròn." },
      { q: "Đưa $D$ vào trong đường tròn sao cho $\\widehat{B} + \\widehat{D}$ lớn hơn $240^\\circ$.", ok: (s) => len(s.D) < 2.99 && G.ang(s.A, s.B, s.C) + G.ang(s.C, s.D, s.A) > 240, win: "$D$ ở trong thì tổng lớn hơn $180^\\circ$, ở ngoài thì nhỏ hơn. Chỉ đúng $180^\\circ$ khi $D$ nằm trên đường tròn." },
    ],

    /* ================= TOÁN 10–12 ================= */
    lp10: [
      { q: "Đẩy đường $4x + 5y = F$ ra xa nhất mà vẫn còn chạm miền nghiệm.", ok: (s, o) => o.done, win: "Lớn nhất $F = 22$ tại $(3;\\,2)$." },
      { q: "Phương án $x = 0,\\ y = 3{,}5$ lãi bao nhiêu? Kéo đường mức qua đúng đỉnh đó.", ok: (s) => eq(s.F, 17.5), win: "$F = 4 \\cdot 0 + 5 \\cdot 3{,}5 = 17{,}5$, còn kém đỉnh $(3;\\,2)$." },
      { q: "Có phương án nào được $F = 25$ không? Kéo tới đó xem.", ok: (s) => eq(s.F, 25), win: "Không. Đường $4x + 5y = 25$ không còn điểm chung nào với miền nghiệm." },
    ],
    cos10: [
      { q: "Kéo $C$ để $a^2$ lớn hơn $b^2 + c^2$ đúng một lượng $bc$.", ok: (s) => s.a === 120, win: "$-2\\cos A = 1$ khi $A = 120^\\circ$." },
      { q: "Kéo $C$ để định lí côsin trở về định lí Pythagore.", ok: (s) => s.a === 90, win: "$A = 90^\\circ$ thì $\\cos A = 0$, phần bù biến mất." },
      { q: "Cạnh $c = 5$. Kéo $C$ để tam giác $ABC$ đều.", ok: (s) => s.a === 60 && s.b === 5, win: "$b = 5,\\ A = 60^\\circ$: $a^2 = 25 + 25 - 2 \\cdot 25 \\cdot \\tfrac12 = 25$." },
    ],
    dot10: [
      { q: "Kéo $\\vec b$ để $\\vec a \\cdot \\vec b = 0$.", ok: (s, o) => o.done, win: "$\\vec a \\perp \\vec b$." },
      { q: "Kéo để hai vectơ **ngược hướng**. Tích vô hướng khi đó âm hay dương?", ok: (s) => eq(s.a[0] * s.b[0] + s.a[1] * s.b[1], -len(s.a) * len(s.b)), win: (s) => `Âm: $\\vec a \\cdot \\vec b = -|\\vec a| \\cdot |\\vec b| = ${dec(s.a[0] * s.b[0] + s.a[1] * s.b[1])}$, nhỏ nhất với hai độ dài này.` },
      { q: "Kéo để góc giữa hai vectơ bằng đúng $45^\\circ$.", ok: (s) => eq(s.a[0] * s.b[0] + s.a[1] * s.b[1], (len(s.a) * len(s.b)) / Math.SQRT2), win: (s) => `$\\cos\\varphi = \\dfrac{${dec(s.a[0] * s.b[0] + s.a[1] * s.b[1])}}{|\\vec a| \\cdot |\\vec b|} = \\dfrac{\\sqrt2}{2}$.` },
    ],
    conic10: [
      { q: "Với elip, kéo $M$ đến chỗ $MF_1 = 3\\,MF_2$.", ok: (s, o) => s.t === "e" && o.done, win: "$MF_1 = 6,\\ MF_2 = 2$, tổng vẫn là 8." },
      { q: "Chuyển sang hypebol, kéo $M$ sang nhánh gần $F_1$ hơn.", ok: (s) => s.t === "h" && s.x < 0, win: "Ở nhánh trái $MF_2 - MF_1 = 4$, ở nhánh phải $MF_1 - MF_2 = 4$. Giá trị tuyệt đối của hiệu không đổi." },
      { q: "Chuyển sang parabol, kéo $M$ đến chỗ $MF = 3$.", ok: (s, o) => s.t === "p" && o.done, win: "$MF$ bằng khoảng cách tới đường chuẩn: $x_M + 1 = 3$ nên $x_M = 2$." },
    ],
    unit11: [
      { q: "Tìm góc tù $x$ có $\\sin x = \\tfrac12$.", ok: (s) => vong(s) === 150, win: "$x = \\tfrac{5\\pi}{6}$, đối xứng với $\\tfrac{\\pi}{6}$ qua trục tung." },
      { q: "Chuyển sang cos. Tìm $x$ ở nửa dưới đường tròn có $\\cos x = -\\tfrac12$.", ok: (s) => s.f === "cos" && vong(s) === 240, win: "$x = \\tfrac{4\\pi}{3}$, đối xứng với $\\tfrac{2\\pi}{3}$ qua trục hoành." },
      { q: "Tìm góc có $\\sin x = -\\cos x$ mà $\\cos x > 0$.", ok: (s) => vong(s) === 315, win: "$x = \\tfrac{7\\pi}{4}$: $\\cos x = \\tfrac{\\sqrt2}{2}$, $\\sin x = -\\tfrac{\\sqrt2}{2}$." },
    ],
    trigeq11: [
      { q: "Kéo đường $y = m$ để phương trình có đúng **một** nghiệm trên $[0;\\,2\\pi]$.", ok: (s) => eq(Math.abs(s.m), 1), win: "Chỉ khi $m = 1$ hoặc $m = -1$." },
      { q: "Kéo để phương trình **vô nghiệm**.", ok: (s) => Math.abs(s.m) > 1.01, win: "$|m| > 1$ thì vô nghiệm, vì $-1 \\le \\sin x \\le 1$." },
      { q: "Kéo để có đúng **ba** nghiệm trên $[0;\\,2\\pi]$.", ok: (s) => eq(s.m, 0), win: "$\\sin x = 0$ tại $0,\\ \\pi,\\ 2\\pi$. Nhớ tính cả hai đầu mút của đoạn." },
    ],
    sec11: [
      { q: "Kéo $N$ trượt trên đồ thị về sát $M$ cho đến khi trùng.", ok: (s, o) => o.done, win: (s) => `Cát tuyến thành tiếp tuyến, hệ số góc $f'(${dec(s.m)}) = ${dec(s.m)}$.` },
      { q: "Tìm chỗ tiếp tuyến có hệ số góc bằng $-2$ rồi đưa cả $M$ và $N$ về đó.", ok: (s, o) => o.done && eq(s.m, -2), win: "$f'(x) = x = -2$, tiếp điểm là $(-2;\\,2)$." },
      { q: "Kéo $M$, $N$ ở hai chỗ khác nhau để cát tuyến **nằm ngang**.", ok: (s) => eq(s.m, -s.n) && !eq(s.m, s.n), win: "Hai điểm đối xứng qua trục tung nên $\\Delta y = 0$: tốc độ thay đổi trung bình bằng 0, dù ở từng điểm hàm số vẫn đang tăng hay giảm." },
    ],
    explog11: [
      { q: "Chỉnh cơ số $a$ để cả hai hàm số cùng nghịch biến.", ok: (s, o) => o.done, win: "Cơ số $0 < a < 1$. Khi đó bất phương trình phải đổi chiều." },
      { q: "Tìm $a$ và kéo $P$ để điểm $Q$ trên đồ thị lôgarit là $(4;\\,2)$.", ok: (s) => eq(s.a, 2, 0.01) && eq(s.x, 2), win: "$2^2 = 4$ nên $\\log_2 4 = 2$." },
      { q: "Kéo $P$ tới điểm mà đồ thị $y = a^x$ nào cũng đi qua.", ok: (s) => eq(s.x, 0), win: "$a^0 = 1$ nên luôn qua $(0;\\,1)$; đồ thị lôgarit luôn qua $(1;\\,0)$." },
    ],
    deriv12: [
      { q: "Kéo $M$ đến điểm cực đại của đồ thị.", ok: (s, o) => o.done, win: (s) => `Cực đại tại $x = ${dec(s.x)}$: $f'$ đổi dấu từ $+$ sang $-$.` },
      { q: "Dựng đồ thị nghịch biến đúng trên khoảng $(0;\\,3)$ và đồng biến ở hai bên.", ok: (s) => s.a === "+" && eq(s.p, 0) && eq(s.q, 3), win: "Hệ số $a > 0$ và $f'(x) = 0$ tại $x = 0,\\ x = 3$: dấu của $f'$ là $+,\\ -,\\ +$." },
      { q: "Dựng đồ thị có cực tiểu tại $x = -2$ và cực đại tại $x = 1$.", ok: (s) => s.a === "-" && eq(s.p, -2) && eq(s.q, 1), win: "Cực tiểu đứng trước cực đại thì $a < 0$: đồ thị đi xuống, lên, rồi lại xuống." },
    ],
    riemann12: [
      { q: "Tăng số hình chữ nhật để sai số nhỏ hơn 0,2.", ok: (s, o) => o.done, win: "Chia càng mịn, tổng càng sát diện tích thật." },
      { q: "Đưa về $n = 4$ và lấy chiều cao ở **mép phải**. Tổng thừa hay thiếu?", ok: (s) => Math.round(s.n) === 4 && s.m === "r", win: "Thừa, vì $f$ đồng biến trên $[0;\\,b]$ nên mép phải là chỗ cao nhất của mỗi đoạn." },
      { q: "Kéo $b$ để diện tích cần tính $\\int_0^b f(x)\\,dx$ bằng đúng 5,25.", ok: (s) => eq(s.b, 3), win: "$b = 3$: $\\left.\\left(x + \\tfrac{x^3}{12}\\right)\\right|_0^3 = 3 + 2{,}25 = 5{,}25$." },
    ],
    bayes12: [
      { q: "Chỉnh các thanh để người dương tính có ít nhất 50% khả năng mắc bệnh.", ok: (s, o) => o.done, win: "Để ý thanh Báo nhầm ảnh hưởng mạnh nhất." },
      { q: "Giữ tỉ lệ mắc 2%. Chỉ hạ Báo nhầm, làm sao để vượt 50%?", ok: (s, o) => s.p === 2 && o.done, win: (s) => `Báo nhầm ${s.fp}% là đủ. Bệnh hiếm thì xét nghiệm phải rất ít báo nhầm mới đáng tin.` },
      { q: "Đặt Bắt đúng 100%, Báo nhầm 10%, Tỉ lệ mắc 10%. Dương tính thì mấy phần trăm là có bệnh?", ok: (s) => s.se === 100 && s.fp === 10 && s.p === 10, win: "$\\dfrac{0{,}1 \\cdot 1}{0{,}1 \\cdot 1 + 0{,}9 \\cdot 0{,}1} \\approx 52{,}6\\%$, dù xét nghiệm không bỏ sót ai." },
    ],

    /* ================= KHTN ================= */
    loxo: [
      { q: "Lò xo chưa treo dài 10 cm. Kéo quả nặng để lò xo dài 16 cm.", ok: (s) => s.L === 16, win: "Dãn 6 cm, cần treo 300 g." },
      { q: "Treo quả nặng 450 g thì lò xo dài bao nhiêu? Kéo tới đúng chỗ.", ok: (s) => s.L === 19, win: "Cứ 50 g dãn 1 cm, 450 g dãn 9 cm, lò xo dài 19 cm." },
      { q: "Một vật làm lò xo dãn 5 cm. Kéo tới vị trí khi treo vật **nặng gấp đôi** vật đó.", ok: (s) => s.L === 20, win: "Độ dãn tỉ lệ thuận với khối lượng: dãn 10 cm. Chiều dài là 20 cm, không phải $2 \\cdot 15 = 30$ cm." },
    ],
    phanchia: [
      { q: "Phân chia liên tiếp mấy lần thì được 32 tế bào?", ok: (s) => s.n === 5, win: "$2^5 = 32$, vậy là 5 lần." },
      { q: "Vi khuẩn cứ 20 phút phân chia một lần. Từ 1 vi khuẩn, sau 1 giờ có bao nhiêu?", ok: (s) => s.n === 3, win: "1 giờ có 3 lần phân chia: $2^3 = 8$ vi khuẩn." },
      { q: "Cần ít nhất mấy lần phân chia để có hơn 100 tế bào?", ok: (s) => s.n === 7, win: "6 lần mới được 64, 7 lần được 128. Số tế bào tăng rất nhanh nhờ gấp đôi liên tục." },
    ],
    hoatri: [
      { q: "Nối Al với O: chỉnh $x$, $y$ để hai hàng dài bằng nhau, với số nhỏ nhất có thể.", ok: (s, o) => s.A === "Al" && s.B === "O" && o.done, win: "Đúng: $\\ce{Al2O3}$, vì $2 \\cdot 3 = 3 \\cdot 2$." },
      { q: "Lập công thức của hợp chất gồm Ca và O.", ok: (s, o) => s.A === "Ca" && s.B === "O" && o.done, win: "$\\ce{CaO}$. Cùng hoá trị II thì tỉ lệ là 1 : 1, không viết $\\ce{Ca2O2}$." },
      { q: "Lập công thức của hợp chất gồm Al và Cl.", ok: (s, o) => s.A === "Al" && s.B === "Cl" && o.done, win: "$\\ce{AlCl3}$: một Al hoá trị III giữ ba Cl hoá trị I." },
    ],
    dothist: [
      { q: "Kéo để xe đứng nghỉ ở đoạn AB, rồi chạy 60 km/h ở đoạn BC.", ok: (s, o) => o.done, win: "Nằm ngang là nghỉ, còn BC đi 60 km mỗi giờ." },
      { q: "Kéo để xe chạy đều 40 km/h suốt cả chặng OABC.", ok: (s) => [s.A, s.B, s.C].every(([t, d]) => eq(d, 40 * t)), win: "Ba đoạn thẳng hàng với nhau: tốc độ không đổi thì đồ thị là một đường thẳng đi qua O." },
      { q: "Xe tới C lúc 4 giờ, đi được 160 km, và **đoạn sau luôn nhanh hơn đoạn trước**.", ok: (s) => { const P = [[0, 0], s.A, s.B, s.C], v = [0, 1, 2].map((i) => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); return s.C[0] === 4 && s.C[1] === 160 && v[0] < v[1] && v[1] < v[2]; }, win: "Đồ thị dốc dần lên. Tốc độ trung bình cả chặng vẫn là $160 : 4 = 40$ km/h." },
    ],
    songam: [
      { q: "Lúc đầu là 200 Hz. Tạo một âm có tần số gấp đôi và nghe to hơn.", ok: (s, o) => o.done, win: "400 Hz với biên độ lớn hơn: cao hơn và to hơn. Bấm Nghe thử để kiểm tra." },
      { q: "Tạo âm **trầm hơn** 200 Hz nhưng nghe **to nhất**.", ok: (s) => s.f < 200 && s.A === 5, win: "To hay nhỏ do biên độ, trầm hay bổng do tần số. Hai chuyện độc lập với nhau." },
      { q: "Một vật thực hiện 1000 dao động trong 2 giây. Đặt đúng tần số của nó.", ok: (s) => s.f === 500, win: "$1000 : 2 = 500$ Hz. Tần số là số dao động trong 1 giây." },
    ],
    phanxa: [
      { q: "Kéo S để tia tới hợp với mặt gương góc $30^\\circ$. Góc phản xạ khi đó bằng bao nhiêu?", ok: (s) => s.i === 60, win: "Hợp với gương $30^\\circ$ thì $i = 60^\\circ$, nên $i' = 60^\\circ$." },
      { q: "Kéo S để tia phản xạ vuông góc với tia tới.", ok: (s) => s.i === 45, win: "$i + i' = 90^\\circ$ mà $i = i'$ nên $i = 45^\\circ$." },
      { q: "Kéo S để góc giữa tia tới và tia phản xạ bằng $50^\\circ$.", ok: (s) => s.i === 25, win: "Góc giữa hai tia bằng $2i$, nên $i = 25^\\circ$." },
    ],
    guongphang: [
      { q: "Kéo cả hai đầu mũi tên để A cách ảnh A′ của nó đúng 10 ô.", ok: (s, o) => o.done, win: "Vật cách gương 5 ô thì ảnh cũng cách gương 5 ô." },
      { q: "Kéo để ảnh A′B′ dài đúng 4 ô.", ok: (s) => eq(Math.hypot(s.A[0] - s.B[0], s.A[1] - s.B[1]), 4), win: "Ảnh qua gương phẳng luôn cao bằng vật, nên vật AB cũng dài 4 ô." },
      { q: "Kéo để mũi tên AB vuông góc với mặt gương, B ở gần gương hơn.", ok: (s) => s.A[1] === s.B[1] && s.B[0] > s.A[0], win: "B gần gương hơn thì B′ cũng gần gương hơn, nên mũi tên ảnh chỉ **ngược chiều** với vật." },
    ],
    canbang: [
      { q: "Đốt hydrogen: chỉnh ba hệ số để số nguyên tử hai bên bằng nhau.", ok: (s, o) => s.r === "h2o" && o.done, win: "$\\ce{2H2 + O2 -> 2H2O}$." },
      { q: "Chọn Tạo ammonia rồi cân bằng.", ok: (s, o) => s.r === "nh3" && o.done, win: "$\\ce{N2 + 3H2 -> 2NH3}$." },
      { q: "Chọn Đốt nhôm rồi cân bằng.", ok: (s, o) => s.r === "al2o3" && o.done, win: "$\\ce{4Al + 3O2 -> 2Al2O3}$. Mẹo: bắt đầu từ O, bội chung nhỏ nhất của 2 và 3 là 6." },
    ],
    thangph: [
      { q: "Tìm một dung dịch vừa làm quỳ tím hoá xanh, vừa làm phenolphthalein hoá hồng.", ok: (s, o) => o.done, win: "Đúng, đó là dung dịch base." },
      { q: "Tìm dung dịch **trung tính**.", ok: (s) => s.v === 7, win: "pH = 7, như nước tinh khiết. Quỳ tím và phenolphthalein đều không đổi màu." },
      { q: "Đất chua có pH khoảng 4,5. Kéo tới đó rồi xem màu quỳ tím.", ok: (s) => s.v === 4.5, win: "Quỳ tím hoá đỏ: đất có tính acid. Người ta bón vôi (một base) để khử chua." },
    ],
    donbay: [
      { q: "Bên trái 3 quả, bên phải 2 quả. Kéo hai điểm treo để thanh nằm ngang.", ok: (s, o) => o.done, win: (s) => `$3 \\cdot ${s.l} = 2 \\cdot ${s.r}$, thanh nằm ngang.` },
      { q: "Chỉ dùng **1 quả** bên trái để giữ thăng bằng 3 quả bên phải.", ok: (s) => s.a === 1 && s.b === 3 && s.l === 3 * s.r, win: "Lực nhỏ hơn 3 lần thì cánh tay đòn phải dài hơn 3 lần." },
      { q: "Bên trái 4 quả, cách trục 3 ô. Treo bên phải **ít quả hơn** mà thanh vẫn nằm ngang.", ok: (s) => s.a === 4 && s.l === 3 && s.b < 4 && s.b * s.r === 12, win: (s) => `$4 \\cdot 3 = ${s.b} \\cdot ${s.r}$. Càng xa trục, càng cần ít quả.` },
    ],
    conlac: [
      { q: "Tìm vị trí quả cầu chuyển động **nhanh nhất**.", ok: (s, o) => eq(s.t, 0.5, 0.006), win: "Ở điểm thấp nhất O: thế năng nhỏ nhất, động năng lớn nhất." },
      { q: "Tìm vị trí mà động năng bằng thế năng.", ok: (s, o) => o.done, win: "Bằng nhau khi độ cao còn một nửa lúc thả, $h = 0{,}25$ m." },
      { q: "Thả ở A, sang bên kia quả cầu lên cao nhất tới đâu? Kéo tới đúng chỗ đó.", ok: (s) => s.t > 0.995, win: "Lên tới B, cao bằng A. Bỏ qua lực cản thì cơ năng không đổi nên không thể lên cao hơn." },
    ],
    khucxa: [
      { q: "Cho tia sáng đi từ thuỷ tinh ra không khí, kéo tới khi không còn tia khúc xạ.", ok: (s, o) => o.done, win: "Từ khoảng $42^\\circ$ trở lên, thuỷ tinh giữ hết ánh sáng lại." },
      { q: "Chuyển sang nước ra không khí. Tìm góc tới **nhỏ nhất** (số độ tròn) bắt đầu có phản xạ toàn phần.", ok: (s) => s.m === "nkk" && s.i === 49, win: "Góc tới hạn của nước khoảng $48{,}6^\\circ$, lớn hơn của thuỷ tinh." },
      { q: "Cho tia sáng từ không khí vào nước mà **không bị gãy**.", ok: (s) => s.m === "kkn" && s.i === 0, win: "Tia tới vuông góc với mặt nước, $i = 0^\\circ$, thì truyền thẳng." },
    ],
    thaukinh: [
      { q: "Kéo vật AB tới chỗ ảnh thật cao đúng bằng vật.", ok: (s, o) => o.done, win: "Đặt ở $d = 2f$ thì $d' = 2f$, ảnh bằng vật." },
      { q: "Dùng làm **kính lúp**: kéo vật để ảnh ảo cao gấp đôi vật.", ok: (s) => eq(s.d, s.f / 2), win: "Vật ở giữa O và F, $d = \\tfrac{f}{2}$, thì ảnh ảo cùng chiều và cao gấp đôi." },
      { q: "Như **máy chiếu**: kéo vật để ảnh thật cao gấp đôi vật.", ok: (s) => eq(s.d, 1.5 * s.f), win: "$d = 1{,}5f$ cho $d' = 3f$, tỉ số $\\dfrac{d'}{d} = 2$. Ảnh ngược chiều nên phim phải lắp ngược." },
    ],
    machdien: [
      { q: "Nguồn 12 V. Mắc và chọn điện trở để dòng điện mạch chính đúng 5 A.", ok: (s, o) => o.done, win: (s) => `$R_1 = ${s.R1}$ Ω song song với $R_2 = ${s.R2}$ Ω cho cả mạch 2,4 Ω.` },
      { q: "Mắc **nối tiếp** để dòng điện chỉ còn 0,8 A.", ok: (s) => s.k === "nt" && s.R1 + s.R2 === 15, win: "$R = 12 : 0{,}8 = 15$ Ω, nên $R_1 + R_2 = 15$ Ω." },
      { q: "Mắc **song song** sao cho dòng qua $R_1$ gấp ba dòng qua $R_2$.", ok: (s) => s.k === "ss" && s.R2 === 3 * s.R1, win: "Cùng hiệu điện thế 12 V, điện trở nhỏ hơn 3 lần thì dòng điện lớn hơn 3 lần." },
    ],
    laimendel: [
      { q: "Chọn cây bố, cây mẹ để đời con có một nửa hoa tím, một nửa hoa trắng.", ok: (s, o) => o.done, win: "$Aa \\times aa$ cho tỉ lệ 1 : 1, đây chính là phép lai phân tích." },
      { q: "Bố mẹ khác màu hoa mà đời con **toàn hoa tím**.", ok: (s) => [s.me, s.bo].sort().join() === "AA,aa", win: "$AA \\times aa$ cho $100\\%\\ Aa$: đúng phép lai mở đầu của Mendel." },
      { q: "Đời con toàn hoa tím nhưng có **hai kiểu gene**.", ok: (s) => [s.me, s.bo].sort().join() === "AA,Aa", win: "$AA \\times Aa$ cho một nửa $AA$, một nửa $Aa$. Nhìn màu hoa thì không phân biệt được." },
    ],
  });
})();
