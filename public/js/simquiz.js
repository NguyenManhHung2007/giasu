// Câu hỏi nhanh dưới mỗi mô phỏng: [câu hỏi, [đáp án đúng, sai, sai, …], lời giải thích]. Thứ tự đáp án được xáo khi hiện.
// Chữ viết với $công thức$ và **đậm** (FIGKIT.T). Mỗi mô phỏng trong SIMS phải có ít nhất 3 câu (scripts/test_simquiz.mjs kiểm tra).
(function () {
  const R = String.raw;
  const Q = {
    /* ================= TOÁN 6 ================= */
    sieve: [
      ["Số nào sau đây là số nguyên tố?", ["37", "39", "51", "57"], R`$39 = 3 \cdot 13$, $51 = 3 \cdot 17$, $57 = 3 \cdot 19$. Số 37 chỉ chia hết cho 1 và 37.`],
      ["Sàng các số từ 2 đến 50, chỉ cần gạch bội của những số nguyên tố nào?", ["2, 3, 5, 7", "2, 3, 5", "Mọi số nguyên tố dưới 50", "2, 3, 5, 7, 11, 13"], R`Hợp số không quá 50 luôn có một ước nguyên tố $p$ với $p^2 \le 50$, tức là $p \le 7$.`],
      ["Có bao nhiêu số nguyên tố chẵn?", ["1", "0", "5", "Vô số"], "Chỉ có số 2. Các số chẵn khác đều chia hết cho 2 nên là hợp số."],
    ],
    intline: [
      [R`$(-7) + 4$ bằng bao nhiêu?`, [R`$-3$`, R`$3$`, R`$-11$`, R`$11$`], "Từ −7 đi sang phải 4 bước, dừng ở −3."],
      [R`$5 - (-3)$ bằng bao nhiêu?`, [R`$8$`, R`$2$`, R`$-8$`, R`$-2$`], R`Trừ một số là cộng với số đối của nó: $5 + 3 = 8$.`],
      ["Buổi sáng −2 °C, đến trưa tăng thêm 9 °C. Nhiệt độ buổi trưa là bao nhiêu?", ["7 °C", "11 °C", "−11 °C", "−7 °C"], R`$(-2) + 9 = 7$.`],
    ],
    frac: [
      [R`Trong hai phân số $\dfrac{3}{4}$ và $\dfrac{5}{6}$, phân số nào lớn hơn?`, [R`$\dfrac{5}{6}$`, R`$\dfrac{3}{4}$`, "Hai phân số bằng nhau"], R`Quy đồng mẫu 12: $\dfrac{9}{12} < \dfrac{10}{12}$.`],
      [R`$\dfrac{1}{2} + \dfrac{1}{3}$ bằng bao nhiêu?`, [R`$\dfrac{5}{6}$`, R`$\dfrac{2}{5}$`, R`$\dfrac{1}{5}$`, R`$\dfrac{2}{6}$`], R`Phải đưa về các phần bằng nhau trước: $\dfrac{3}{6} + \dfrac{2}{6} = \dfrac{5}{6}$. Không cộng tử với tử, mẫu với mẫu.`],
      [R`Phân số nào bằng $\dfrac{6}{8}$?`, [R`$\dfrac{9}{12}$`, R`$\dfrac{7}{9}$`, R`$\dfrac{12}{18}$`, R`$\dfrac{4}{6}$`], R`Cả hai đều rút gọn được về $\dfrac{3}{4}$.`],
    ],
    area6: [
      ["Hình bình hành có cạnh đáy 8 cm, chiều cao 5 cm, cạnh bên 6 cm. Diện tích là bao nhiêu?", ["40 cm²", "48 cm²", "30 cm²", "28 cm²"], "Lấy đáy nhân chiều cao: 8 · 5 = 40. Cạnh bên không dùng tới."],
      ["Ghép hai tam giác giống hệt nhau thì được hình gì để suy ra công thức diện tích tam giác?", ["Hình bình hành", "Hình thoi", "Hình tròn", "Lục giác đều"], "Hình bình hành có cùng đáy và chiều cao, nên tam giác bằng một nửa."],
      ["Hình thang có hai đáy 6 cm và 10 cm, chiều cao 4 cm. Diện tích là bao nhiêu?", ["32 cm²", "64 cm²", "240 cm²", "40 cm²"], "(6 + 10) · 4 : 2 = 32."],
    ],
    mirror: [
      ["Hình bình hành (không phải hình thoi hay hình chữ nhật) có tính đối xứng nào?", ["Chỉ có tâm đối xứng", "Chỉ có trục đối xứng", "Có cả hai", "Không có tính đối xứng nào"], "Quay nửa vòng quanh giao điểm hai đường chéo thì hình trùng với chính nó, nhưng gấp đôi thì không khít."],
      ["Hình vuông có mấy trục đối xứng?", ["4", "2", "1", "8"], "Hai đường chéo và hai đường thẳng nối trung điểm các cạnh đối."],
      ["Chữ in hoa nào có tâm đối xứng mà không có trục đối xứng?", ["S", "A", "H", "T"], "Quay chữ S nửa vòng vẫn là S. Chữ A và T chỉ có trục, chữ H có cả hai."],
    ],
    angle6: [
      ["Góc nào là góc tù?", ["Góc 130°", "Góc 90°", "Góc 180°", "Góc 65°"], "Góc tù lớn hơn 90° và nhỏ hơn 180°."],
      ["Kéo dài hai cạnh của một góc 40° ra gấp đôi. Số đo góc lúc này là bao nhiêu?", ["40°", "80°", "20°", "Không xác định"], "Số đo góc chỉ phụ thuộc độ mở, không phụ thuộc cạnh vẽ dài hay ngắn."],
      ["Lúc 3 giờ đúng, kim giờ và kim phút tạo thành góc gì?", ["Góc vuông", "Góc nhọn", "Góc tù", "Góc bẹt"], "Mỗi khoảng giờ là 30°, ba khoảng là 90°."],
    ],
    coin: [
      ["Tung đồng xu 50 lần, có 28 lần ngửa. Xác suất thực nghiệm của mặt ngửa là bao nhiêu?", [R`$\dfrac{28}{50}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{22}{50}$`, R`$\dfrac{28}{22}$`], "Lấy số lần xảy ra chia cho tổng số lần tung."],
      ["Vừa ra ngửa 5 lần liền. Lần tung tiếp theo thì sao?", ["Vẫn ngửa hoặc sấp với khả năng như nhau", "Chắc chắn ra sấp", "Dễ ra sấp hơn", "Dễ ra ngửa hơn"], "Đồng xu không nhớ các lần trước, lần nào cũng như nhau."],
      ["Khi tung càng nhiều lần, xác suất thực nghiệm của mặt ngửa thường thay đổi thế nào?", ["Càng gần 0,5", "Càng gần 1", "Càng gần 0", "Luôn đúng bằng 0,5"], "Tỉ số dao động ít dần quanh 0,5, nhưng hiếm khi bằng đúng 0,5."],
    ],
    tile: [
      ["ƯCLN(24, 36) bằng bao nhiêu?", ["12", "6", "72", "4"], R`$24 = 2^3 \cdot 3$, $36 = 2^2 \cdot 3^2$ nên ƯCLN là $2^2 \cdot 3 = 12$.`],
      ["Hai số nguyên tố cùng nhau là hai số như thế nào?", ["Có ước chung lớn nhất bằng 1", "Đều là số nguyên tố", "Đều là số lẻ", "Có tích là số nguyên tố"], "Chẳng hạn 8 và 9 đều là hợp số nhưng nguyên tố cùng nhau."],
      ["Chia 30 quyển vở và 18 cái bút thành các phần quà giống hệt nhau. Nhiều nhất được mấy phần?", ["6", "3", "9", "12"], "Số phần là ước chung lớn nhất của 30 và 18."],
    ],

    /* ================= TOÁN 7 ================= */
    rational: [
      [R`Số nào nhỏ hơn $-0{,}5$?`, [R`$-\dfrac{2}{3}$`, R`$-\dfrac{1}{3}$`, R`$0$`, R`$-\dfrac{1}{4}$`], R`$-\dfrac{2}{3} \approx -0{,}67$ nằm bên trái $-0{,}5$ trên trục số.`],
      ["Phân số nào viết được thành số thập phân hữu hạn?", [R`$\dfrac{7}{20}$`, R`$\dfrac{1}{6}$`, R`$\dfrac{5}{9}$`, R`$\dfrac{4}{15}$`], "Phân số tối giản có mẫu chỉ gồm thừa số 2 và 5 thì viết được. 20 = 2² · 5."],
      [R`Số đối của $-\dfrac{3}{5}$ là số nào?`, [R`$\dfrac{3}{5}$`, R`$-\dfrac{5}{3}$`, R`$\dfrac{5}{3}$`, R`$-\dfrac{3}{5}$`], "Hai số đối nhau nằm hai phía của 0 và cách 0 một khoảng bằng nhau."],
    ],
    parallel: [
      ["Hai đường thẳng song song bị một đường thẳng cắt. Hai góc so le trong thì sao?", ["Bằng nhau", "Bù nhau", "Phụ nhau", "Không có quan hệ gì"], "So le trong và đồng vị đều bằng nhau, còn trong cùng phía thì bù nhau."],
      [R`$a \parallel b$, một góc trong cùng phía bằng 110°. Góc trong cùng phía còn lại bằng bao nhiêu?`, ["70°", "110°", "20°", "90°"], "Hai góc trong cùng phía bù nhau: 180° − 110° = 70°."],
      ["Muốn chứng minh hai đường thẳng song song, dấu hiệu nào dùng được?", ["Có một cặp góc đồng vị bằng nhau", "Có một cặp góc trong cùng phía bằng nhau", "Có một cặp góc kề bù", "Có một cặp góc đối đỉnh bằng nhau"], "Góc đối đỉnh lúc nào cũng bằng nhau, còn góc trong cùng phía phải bù nhau mới được."],
    ],
    tri7: [
      ["Bộ ba độ dài nào là ba cạnh của một tam giác?", ["4 cm, 5 cm, 8 cm", "2 cm, 3 cm, 6 cm", "3 cm, 4 cm, 7 cm", "1 cm, 5 cm, 9 cm"], "Tổng hai cạnh ngắn phải lớn hơn cạnh dài nhất: 4 + 5 > 8. Còn 3 + 4 = 7 thì ba điểm thẳng hàng."],
      ["Tam giác có hai cạnh 5 cm và 9 cm. Cạnh thứ ba có thể dài bao nhiêu?", ["6 cm", "4 cm", "14 cm", "3 cm"], "Cạnh thứ ba phải lớn hơn 9 − 5 = 4 và nhỏ hơn 9 + 5 = 14."],
      ["Tam giác cân có hai cạnh dài 3 cm và 7 cm. Chu vi là bao nhiêu?", ["17 cm", "13 cm", "10 cm", "13 cm hoặc 17 cm"], "Cạnh thứ ba không thể là 3 vì 3 + 3 < 7. Vậy nó là 7, chu vi 3 + 7 + 7 = 17."],
    ],
    corners: [
      ["Tam giác có hai góc 50° và 60°. Góc còn lại bằng bao nhiêu?", ["70°", "110°", "80°", "60°"], "180° − 50° − 60° = 70°."],
      ["Góc ngoài tại một đỉnh của tam giác bằng gì?", ["Tổng hai góc trong không kề với nó", "Góc trong kề với nó", "Tổng ba góc trong", "Nửa góc trong kề với nó"], "Góc ngoài và góc trong kề bù nhau, nên góc ngoài bằng tổng hai góc trong còn lại."],
      ["Một tam giác có nhiều nhất mấy góc tù?", ["1", "2", "3", "0"], "Hai góc tù thì tổng đã hơn 180°."],
    ],
    centers: [
      [R`Trung tuyến $AM = 12$ cm, trọng tâm $G$. $AG$ dài bao nhiêu?`, ["8 cm", "4 cm", "6 cm", "9 cm"], R`$AG = \dfrac{2}{3} AM = 8$ cm.`],
      ["Điểm nào cách đều ba đỉnh của tam giác?", ["Giao điểm ba đường trung trực", "Giao điểm ba đường phân giác", "Giao điểm ba đường trung tuyến", "Giao điểm ba đường cao"], "Mỗi điểm trên trung trực cách đều hai đầu đoạn thẳng. Giao điểm ba phân giác thì cách đều ba **cạnh**."],
      ["Trực tâm của tam giác tù nằm ở đâu?", ["Bên ngoài tam giác", "Bên trong tam giác", "Trên cạnh dài nhất", "Tại đỉnh góc tù"], "Phải kéo dài các đường cao mới gặp nhau, điểm gặp nằm ngoài tam giác."],
    ],
    propo: [
      ["5 người làm xong một việc trong 12 ngày. 6 người (sức làm như nhau) làm trong mấy ngày?", ["10 ngày", "14,4 ngày", "11 ngày", "6 ngày"], "Số người và số ngày tỉ lệ nghịch: 5 · 12 = 6 · 10."],
      [R`$y$ tỉ lệ thuận với $x$, khi $x = 4$ thì $y = 10$. Khi $x = 6$ thì $y$ bằng bao nhiêu?`, ["15", "12", "20", R`$\dfrac{20}{3}$`], R`$y = 2{,}5x$ nên $y = 2{,}5 \cdot 6 = 15$.`],
      ["Cặp đại lượng nào tỉ lệ nghịch?", ["Tốc độ và thời gian đi hết một quãng đường cố định", "Số quyển vở và số tiền phải trả", "Cạnh hình vuông và chu vi của nó", "Cạnh hình vuông và diện tích của nó"], "Tích tốc độ với thời gian bằng quãng đường, không đổi. Cạnh và diện tích hình vuông không tỉ lệ thuận, cũng không tỉ lệ nghịch."],
    ],
    poly7: [
      [R`Số nào là nghiệm của $P(x) = x^2 - 5x + 6$?`, ["3", "1", "6", R`$-2$`], R`$P(3) = 9 - 15 + 6 = 0$. Nghiệm còn lại là 2.`],
      ["Trên đồ thị, nghiệm của đa thức là gì?", ["Hoành độ chỗ đồ thị cắt trục hoành", "Tung độ chỗ đồ thị cắt trục tung", "Điểm thấp nhất của đồ thị", "Điểm cao nhất của đồ thị"], R`Tại đó giá trị $P(x) = 0$.`],
      [R`Bậc của $2x^3 - x + 7 - 2x^3$ là bao nhiêu?`, ["1", "3", "0", "6"], R`Thu gọn còn $-x + 7$, bậc 1. Nhớ thu gọn trước khi tìm bậc.`],
    ],
    bag: [
      ["Túi có 3 bóng đỏ và 7 bóng xanh, giống nhau về kích thước. Xác suất lấy được bóng đỏ là bao nhiêu?", [R`$\dfrac{3}{10}$`, R`$\dfrac{3}{7}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{7}{10}$`], "3 kết quả thuận lợi trong 10 kết quả đồng khả năng."],
      ["Trong túi chỉ có bóng xanh. Biến cố “lấy được bóng đỏ” là gì?", ["Biến cố không thể", "Biến cố chắc chắn", "Biến cố ngẫu nhiên"], "Không thể xảy ra, xác suất bằng 0."],
      ["Lấy 200 lần có trả lại, được 58 lần bóng đỏ. Trong túi có 10 quả, đoán hợp lí nhất là mấy quả đỏ?", ["3", "6", "5", "1"], "58 : 200 = 0,29, gần với 3 : 10."],
    ],
    box: [
      ["Lăng trụ đứng tam giác có mấy mặt bên?", ["3", "5", "6", "2"], "Mỗi cạnh đáy ứng với một mặt bên hình chữ nhật, thêm 2 đáy là 5 mặt tất cả."],
      ["Hộp chữ nhật dài 5 cm, rộng 3 cm, cao 4 cm. Diện tích xung quanh là bao nhiêu?", ["64 cm²", "94 cm²", "60 cm²", "32 cm²"], "Chu vi đáy nhân chiều cao: 2 · (5 + 3) · 4 = 64."],
      ["Tăng gấp đôi cả ba kích thước của hình hộp chữ nhật thì thể tích gấp mấy lần?", ["8 lần", "2 lần", "4 lần", "6 lần"], "Mỗi chiều gấp 2, thể tích gấp 2 · 2 · 2."],
    ],

    /* ================= TOÁN 8 ================= */
    ident: [
      [R`$(a + b)^2$ bằng biểu thức nào?`, [R`$a^2 + 2ab + b^2$`, R`$a^2 + b^2$`, R`$a^2 + ab + b^2$`, R`$2a + 2b$`], R`Hình vuông cạnh $a + b$ gồm hai hình vuông và **hai** hình chữ nhật $ab$.`],
      [R`Tính nhanh $53 \cdot 47$.`, ["2491", "2509", "2500", "2401"], R`$(50 + 3)(50 - 3) = 50^2 - 3^2 = 2491$.`],
      [R`$x^2 - 6x + 9$ viết thành bình phương nào?`, [R`$(x - 3)^2$`, R`$(x + 3)^2$`, R`$(x - 9)^2$`, R`$(x - 6)^2$`], R`$9 = 3^2$ và $6x = 2 \cdot x \cdot 3$.`],
    ],
    cube8: [
      [R`Trong hình lập phương cạnh $a + b$ có mấy khối thể tích $a^2 b$?`, ["3", "1", "2", "6"], R`Nên $(a + b)^3 = a^3 + 3a^2 b + 3ab^2 + b^3$.`],
      [R`$(x + 2)^3$ có hệ số của $x$ bằng bao nhiêu?`, ["12", "6", "8", "4"], R`$3 \cdot x \cdot 2^2 = 12x$.`],
      [R`$101^3$ bằng bao nhiêu?`, ["1 030 301", "1 000 001", "1 010 101", "1 003 001"], R`$(100 + 1)^3 = 1\,000\,000 + 30\,000 + 300 + 1$.`],
    ],
    quad: [
      ["Hình bình hành có hai đường chéo bằng nhau là hình gì?", ["Hình chữ nhật", "Hình thoi", "Hình thang cân", "Hình vuông"], "Có thêm hai đường chéo vuông góc nữa mới là hình vuông."],
      ["Hình bình hành có hai đường chéo vuông góc là hình gì?", ["Hình thoi", "Hình chữ nhật", "Hình vuông", "Hình thang vuông"], "Khi đó hai cạnh kề bằng nhau, nên bốn cạnh bằng nhau."],
      ["Câu nào đúng?", ["Hình vuông cũng là hình thoi", "Hình thoi nào cũng là hình vuông", "Hình chữ nhật nào cũng là hình thoi", "Hình thang nào cũng là hình bình hành"], "Hình vuông có bốn cạnh bằng nhau nên là hình thoi, và có bốn góc vuông nên cũng là hình chữ nhật."],
    ],
    thales: [
      [R`$MN \parallel BC$, $AM = 2$, $MB = 3$, $AN = 4$. $NC$ bằng bao nhiêu?`, ["6", "5", R`$\dfrac{8}{3}$`, "10"], R`$\dfrac{AM}{MB} = \dfrac{AN}{NC}$ nên $NC = 4 \cdot 3 : 2 = 6$.`],
      [R`$M$, $N$ là trung điểm của $AB$, $AC$ và $BC = 10$ cm. $MN$ dài bao nhiêu?`, ["5 cm", "10 cm", "20 cm", "2,5 cm"], "Đường trung bình song song với cạnh thứ ba và bằng nửa cạnh ấy."],
      ["Định lí Thalès đảo dùng để làm gì?", ["Chứng minh hai đường thẳng song song", "Tính diện tích tam giác", "Chứng minh hai góc phụ nhau", "Chứng minh hai đường thẳng vuông góc"], "Có hai tỉ số bằng nhau thì suy ra đường thẳng song song với cạnh còn lại."],
    ],
    linear8: [
      [R`Đường thẳng $y = -2x + 3$ cắt trục tung tại điểm nào?`, [R`$(0;\,3)$`, R`$(3;\,0)$`, R`$(0;\,-2)$`, R`$(1{,}5;\,0)$`], R`Cho $x = 0$ được $y = 3$.`],
      ["Hai đường thẳng nào song song với nhau?", [R`$y = 2x + 1$ và $y = 2x - 4$`, R`$y = 2x + 1$ và $y = -2x + 1$`, R`$y = x + 2$ và $y = 2x + 2$`, R`$y = 3x$ và $y = \dfrac{1}{3}x$`], "Cùng hệ số góc, khác tung độ gốc."],
      [R`Hệ số góc $a < 0$ thì đường thẳng trông thế nào?`, ["Đi xuống từ trái sang phải", "Đi lên từ trái sang phải", "Nằm ngang", "Thẳng đứng"], R`$x$ tăng thì $y$ giảm.`],
    ],
    similar: [
      ["Hai tam giác đồng dạng tỉ số 3. Tỉ số diện tích là bao nhiêu?", ["9", "3", "6", "27"], "Bình phương tỉ số đồng dạng. Tỉ số chu vi thì vẫn là 3."],
      ["Bản đồ tỉ lệ 1 : 1000. Mảnh đất trên bản đồ rộng 1 cm², ngoài thật rộng bao nhiêu?", ["100 m²", "10 m²", "1000 m²", "1 m²"], "1 cm ứng với 10 m, nên 1 cm² ứng với 10 m · 10 m."],
      ["Hai tam giác có hai cặp góc bằng nhau thì sao?", ["Đồng dạng", "Bằng nhau", "Có diện tích bằng nhau", "Chưa kết luận được gì"], "Trường hợp góc, góc. Muốn bằng nhau phải có thêm một cặp cạnh tương ứng bằng nhau."],
    ],
    ratfn: [
      [R`Điều kiện xác định của $\dfrac{x + 1}{x - 2}$ là gì?`, [R`$x \ne 2$`, R`$x \ne -1$`, R`$x \ne 0$`, R`$x \ne 2$ và $x \ne -1$`], "Chỉ mẫu cần khác 0."],
      [R`Rút gọn $\dfrac{x^2 - 9}{x - 3}$ (với $x \ne 3$).`, [R`$x + 3$`, R`$x - 3$`, R`$x^2 - 3$`, R`$x + 9$`], R`$x^2 - 9 = (x - 3)(x + 3)$, chia cả tử và mẫu cho $x - 3$.`],
      [R`Đồ thị của $\dfrac{x^2 - 9}{x - 3}$ khác đường thẳng $y = x + 3$ ở điểm nào?`, [R`Bị thủng tại $x = 3$`, "Không khác gì", R`Bị thủng tại $x = -3$`, "Dốc hơn"], R`Rút gọn xong vẫn phải giữ điều kiện $x \ne 3$.`],
    ],
    pytha: [
      ["Tam giác vuông có hai cạnh góc vuông 6 cm và 8 cm. Cạnh huyền dài bao nhiêu?", ["10 cm", "14 cm", "100 cm", "12 cm"], R`$\sqrt{36 + 64} = 10$.`],
      ["Bộ ba nào là ba cạnh của tam giác vuông?", ["5, 12, 13", "4, 5, 6", "6, 7, 8", "2, 3, 4"], R`$5^2 + 12^2 = 169 = 13^2$.`],
      ["Thang dài 2,5 m dựa vào tường, chân thang cách tường 0,7 m. Đầu thang cao bao nhiêu?", ["2,4 m", "1,8 m", "2,6 m", "3,2 m"], R`$\sqrt{2{,}5^2 - 0{,}7^2} = \sqrt{5{,}76} = 2{,}4$.`],
    ],
    pyramid: [
      ["Hình chóp và hình lăng trụ có cùng đáy, cùng chiều cao. Thể tích hình chóp bằng mấy phần?", [R`$\dfrac{1}{3}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{2}{3}$`, R`$\dfrac{1}{4}$`], "Đong nước ba lần bằng hình chóp mới đầy lăng trụ."],
      ["Trung đoạn của hình chóp đều là đoạn nào?", ["Đường cao của mặt bên, kẻ từ đỉnh hình chóp", "Đường cao của hình chóp", "Cạnh bên", "Đoạn nối tâm đáy với một đỉnh của đáy"], "Trung đoạn dùng tính diện tích xung quanh, còn đường cao dùng tính thể tích."],
      ["Chóp tứ giác đều có cạnh đáy 6 cm, trung đoạn 5 cm. Diện tích xung quanh là bao nhiêu?", ["60 cm²", "120 cm²", "96 cm²", "30 cm²"], R`Bốn mặt bên, mỗi mặt $\dfrac{1}{2} \cdot 6 \cdot 5 = 15$.`],
    ],

    /* ================= TOÁN 9 ================= */
    parabola: [
      [R`Đồ thị $y = ax^2$ với $a < 0$ nằm ở đâu?`, ["Phía dưới trục hoành", "Phía trên trục hoành", "Bên trái trục tung", "Bên phải trục tung"], R`$ax^2 \le 0$ với mọi $x$, chỉ chạm trục hoành tại O.`],
      [R`Đường thẳng tiếp xúc với parabol khi phương trình hoành độ giao điểm có $\Delta$ thế nào?`, [R`$\Delta = 0$`, R`$\Delta > 0$`, R`$\Delta < 0$`, R`$\Delta \ge 0$`], "Nghiệm kép, chỉ có một điểm chung."],
      [R`Parabol $y = ax^2$ đi qua $(2;\,-8)$. Hệ số $a$ bằng bao nhiêu?`, [R`$-2$`, R`$-4$`, R`$2$`, R`$-16$`], R`$-8 = a \cdot 4$ nên $a = -2$.`],
    ],
    linsys: [
      ["Hai đường thẳng song song (không trùng nhau) thì hệ phương trình có mấy nghiệm?", ["0", "1", "2", "Vô số"], "Không có điểm chung nên hệ vô nghiệm."],
      [R`Nghiệm của hệ $x + y = 5$ và $x - y = 1$ là cặp nào?`, [R`$(3;\,2)$`, R`$(2;\,3)$`, R`$(4;\,1)$`, R`$(6;\,-1)$`], R`Cộng hai phương trình: $2x = 6$, nên $x = 3$, $y = 2$.`],
      [R`Hệ $x + 2y = 3$ và $2x + 4y = 6$ có bao nhiêu nghiệm?`, ["Vô số nghiệm", "Vô nghiệm", "Một nghiệm", "Hai nghiệm"], "Phương trình sau gấp đôi phương trình đầu, hai đường thẳng trùng nhau."],
    ],
    trig: [
      ["Trong tam giác vuông, sin của góc nhọn là tỉ số nào?", ["Cạnh đối chia cạnh huyền", "Cạnh kề chia cạnh huyền", "Cạnh đối chia cạnh kề", "Cạnh kề chia cạnh đối"], "Cos là kề chia huyền, tan là đối chia kề."],
      [R`$\sin 35^\circ$ bằng giá trị nào?`, [R`$\cos 55^\circ$`, R`$\cos 35^\circ$`, R`$\sin 55^\circ$`, R`$\tan 55^\circ$`], "Hai góc phụ nhau thì sin góc này bằng cos góc kia."],
      ["Phóng to tam giác vuông gấp 3 lần thì sin của góc nhọn thay đổi thế nào?", ["Không đổi", "Gấp 3 lần", "Gấp 9 lần", "Giảm 3 lần"], "Các tam giác đồng dạng nên tỉ số hai cạnh giữ nguyên."],
    ],
    circle: [
      ["Cung 90° của đường tròn bán kính 8 cm dài bao nhiêu?", [R`$4\pi$ cm`, R`$16\pi$ cm`, R`$8\pi$ cm`, R`$2\pi$ cm`], R`Một phần tư chu vi: $\dfrac{90}{180} \cdot \pi \cdot 8 = 4\pi$.`],
      ["Hình quạt 60°, bán kính 6 cm có diện tích bao nhiêu?", [R`$6\pi$ cm²`, R`$36\pi$ cm²`, R`$2\pi$ cm²`, R`$12\pi$ cm²`], R`$\dfrac{60}{360} \cdot \pi \cdot 6^2 = 6\pi$.`],
      ["Hình vành khuyên giới hạn bởi hai đường tròn bán kính 5 cm và 3 cm có diện tích bao nhiêu?", [R`$16\pi$ cm²`, R`$4\pi$ cm²`, R`$34\pi$ cm²`, R`$2\pi$ cm²`], R`$\pi(5^2 - 3^2) = 16\pi$. Không phải $\pi(5 - 3)^2$.`],
    ],
    inscribed: [
      ["Góc ở tâm chắn cung AB bằng 100°. Góc nội tiếp chắn cung nhỏ AB bằng bao nhiêu?", ["50°", "100°", "200°", "80°"], "Góc nội tiếp bằng nửa góc ở tâm cùng chắn một cung."],
      ["Góc nội tiếp chắn nửa đường tròn bằng bao nhiêu?", ["90°", "180°", "45°", "60°"], "Nửa của 180°. Đây là cách quen thuộc để có góc vuông."],
      ["Di chuyển đỉnh M trên cùng một cung, góc nội tiếp AMB thay đổi thế nào?", ["Không đổi", "Tăng khi M gần A", "Lớn nhất khi M ở giữa cung", "Giảm khi M gần B"], "Vẫn chắn đúng một cung AB nên số đo giữ nguyên."],
    ],
    prob: [
      ["Gieo hai con xúc xắc khác màu, không gian mẫu có bao nhiêu kết quả?", ["36", "12", "6", "11"], "6 · 6 = 36, vì (1; 2) và (2; 1) là hai kết quả khác nhau."],
      ["Xác suất tổng số chấm bằng 7 là bao nhiêu?", [R`$\dfrac{1}{6}$`, R`$\dfrac{1}{12}$`, R`$\dfrac{7}{36}$`, R`$\dfrac{1}{11}$`], "Có 6 kết quả: (1; 6), (2; 5), (3; 4), (4; 3), (5; 2), (6; 1)."],
      ["Tổng nào dễ xuất hiện hơn: 7 hay 12?", ["7", "12", "Như nhau"], "Tổng 12 chỉ có một kết quả (6; 6), tổng 7 có sáu kết quả."],
    ],
    sqrt: [
      [R`$\sqrt{50}$ nằm giữa hai số tự nhiên liên tiếp nào?`, ["7 và 8", "6 và 7", "24 và 26", "5 và 10"], R`$7^2 = 49 < 50 < 64 = 8^2$.`],
      ["Số 16 có những căn bậc hai nào?", ["4 và −4", "Chỉ có 4", "Chỉ có 8", "8 và −8"], R`Hai số bình phương lên bằng 16. Kí hiệu $\sqrt{16}$ chỉ căn bậc hai số học là 4.`],
      [R`$\sqrt{(-3)^2}$ bằng bao nhiêu?`, ["3", "−3", "9", "Không xác định"], R`$\sqrt{a^2} = |a|$ nên bằng $|-3| = 3$.`],
    ],
    rotate: [
      ["Quay ngũ giác đều quanh tâm góc nhỏ nhất bao nhiêu độ thì trùng với chính nó?", ["72°", "108°", "60°", "36°"], "360° : 5 = 72°."],
      ["Mỗi góc của lục giác đều bằng bao nhiêu?", ["120°", "60°", "108°", "135°"], R`Tổng các góc là $(6 - 2) \cdot 180^\circ = 720^\circ$, chia cho 6.`],
      ["Phép quay 90° quanh tâm giữ nguyên hình nào?", ["Hình vuông", "Tam giác đều", "Hình chữ nhật không vuông", "Lục giác đều"], "Lục giác đều cần góc quay là bội của 60°, 90° thì không khớp."],
    ],
    freq9: [
      ["Trong 40 học sinh có 10 bạn đi xe đạp. Tần số tương đối của đi xe đạp là bao nhiêu?", ["25%", "10%", "40%", "4%"], "10 : 40 = 25%."],
      ["Nhóm chiếm 25% thì hình quạt tương ứng có góc ở tâm bao nhiêu độ?", ["90°", "25°", "45°", "100°"], "25% của 360°."],
      ["Tổng các tần số tương đối của một bảng bằng bao nhiêu?", ["100%", "Bằng số nhóm", "Bằng số học sinh", "Tuỳ từng bảng"], "Các phần cộng lại là toàn bộ dữ liệu."],
    ],
    tangent: [
      [R`$MA$, $MB$ là hai tiếp tuyến kẻ từ $M$. Điều nào luôn đúng?`, [R`$MA = MB$`, R`$MA = OA$`, R`$MA \parallel MB$`, R`Tam giác $MAB$ đều`], R`Hai tam giác vuông $OAM$, $OBM$ bằng nhau (cạnh huyền chung, $OA = OB$).`],
      [R`$OM = 10$, $R = 6$. Tiếp tuyến $MA$ dài bao nhiêu?`, ["8", "4", "16", R`$\sqrt{136}$`], R`$OA \perp MA$ nên $MA = \sqrt{10^2 - 6^2} = 8$.`],
      ["Từ một điểm nằm trong đường tròn kẻ được mấy tiếp tuyến?", ["0", "1", "2", "Vô số"], "Đường thẳng nào qua điểm đó cũng cắt đường tròn tại hai điểm."],
    ],
    cyclic: [
      [R`$ABCD$ nội tiếp, $\widehat{A} = 75^\circ$. $\widehat{C}$ bằng bao nhiêu?`, ["105°", "75°", "15°", "285°"], "Hai góc đối bù nhau."],
      ["Hình nào **luôn** nội tiếp được đường tròn?", ["Hình chữ nhật", "Hình bình hành", "Hình thoi", "Hình thang vuông"], "Hai góc đối của hình chữ nhật cộng lại bằng 180°."],
      ["Muốn chứng minh một tứ giác nội tiếp, có thể chỉ ra điều gì?", ["Bốn đỉnh cách đều một điểm", "Hai góc đối bằng nhau", "Hai đường chéo vuông góc", "Hai cạnh đối song song"], "Bốn đỉnh cách đều một điểm thì cùng nằm trên một đường tròn. Hai góc đối phải **bù nhau**, không phải bằng nhau."],
    ],
    spin9: [
      ["Quay tam giác vuông quanh một cạnh góc vuông thì được hình gì?", ["Hình nón", "Hình trụ", "Hình cầu", "Hình chóp"], "Cạnh huyền quét thành mặt xung quanh, gọi là đường sinh."],
      ["Quay nửa hình tròn quanh đường kính thì được hình gì?", ["Hình cầu", "Hình trụ", "Hình nón", "Nửa hình cầu"], "Cung tròn quét thành mặt cầu."],
      ["Quay hình chữ nhật 3 cm × 5 cm quanh cạnh dài 5 cm. Hình trụ có bán kính đáy bao nhiêu?", ["3 cm", "5 cm", "1,5 cm", "2,5 cm"], "Cạnh nằm trên trục là chiều cao, cạnh kia là bán kính."],
    ],
    unroll9: [
      ["Trải mặt xung quanh của hình trụ ra thì được hình gì?", ["Hình chữ nhật", "Hình quạt tròn", "Hình tròn", "Hình thang"], R`Một cạnh là chu vi đáy $2\pi r$, cạnh kia là chiều cao $h$.`],
      ["Hình nón bán kính đáy 3 cm, đường sinh 5 cm. Diện tích xung quanh là bao nhiêu?", [R`$15\pi$ cm²`, R`$30\pi$ cm²`, R`$12\pi$ cm²`, R`$24\pi$ cm²`], R`$\pi r l = 15\pi$. Dùng đường sinh, không dùng chiều cao.`],
      ["Trải mặt nón ra hình quạt. Độ dài cung của hình quạt bằng gì?", ["Chu vi đáy hình nón", "Đường sinh", "Chiều cao hình nón", "Đường kính đáy"], "Mép quạt chính là vòng tròn đáy được duỗi ra."],
    ],
    solids: [
      ["Hình nón và hình trụ cùng đáy, cùng chiều cao. Đổ mấy hình nón nước thì đầy hình trụ?", ["3", "2", "4", "1,5"], R`Hình nón có $V = \dfrac{1}{3}\pi r^2 h$, hình trụ có $V = \pi r^2 h$.`],
      ["Bán kính hình cầu tăng gấp đôi thì thể tích gấp mấy lần?", ["8 lần", "2 lần", "4 lần", "6 lần"], R`$V = \dfrac{4}{3}\pi r^3$, $2^3 = 8$. Diện tích mặt cầu thì gấp 4.`],
      [R`Hình cầu bán kính $r$ nằm khít trong hình trụ cao $2r$. Hình cầu chiếm mấy phần thể tích hình trụ?`, [R`$\dfrac{2}{3}$`, R`$\dfrac{1}{2}$`, R`$\dfrac{3}{4}$`, R`$\dfrac{1}{3}$`], R`$\dfrac{4}{3}\pi r^3 : 2\pi r^3 = \dfrac{2}{3}$.`],
    ],

    /* ================= TOÁN 10 ================= */
    lp10: [
      ["Miền nghiệm là một đa giác. Biểu thức bậc nhất đạt giá trị lớn nhất ở đâu?", ["Tại một đỉnh của đa giác", "Ở chính giữa đa giác", "Tại gốc toạ độ", "Ngoài miền nghiệm"], "Đường mức quét song song, lần chạm cuối cùng luôn đi qua một đỉnh."],
      [R`Điểm nào thuộc miền nghiệm của $x + 2y \le 7$?`, [R`$(1;\,3)$`, R`$(3;\,3)$`, R`$(5;\,2)$`, R`$(0;\,4)$`], R`$1 + 2 \cdot 3 = 7 \le 7$, nằm ngay trên biên và biên vẫn được tính.`],
      [R`Các đỉnh $(0;0)$, $(4;0)$, $(3;2)$, $(0;3)$. Giá trị lớn nhất của $F = 2x + 3y$ là bao nhiêu?`, ["12", "8", "9", "17"], R`Tính lần lượt: 0, 8, 12, 9.`],
    ],
    cos10: [
      [R`Tam giác có $b = 5$, $c = 8$, $A = 60^\circ$. Cạnh $a$ bằng bao nhiêu?`, ["7", R`$\sqrt{89}$`, R`$\sqrt{129}$`, "49"], R`$a^2 = 25 + 64 - 2 \cdot 5 \cdot 8 \cdot \dfrac{1}{2} = 49$.`],
      [R`Nếu $a^2 > b^2 + c^2$ thì góc $A$ là góc gì?`, ["Góc tù", "Góc nhọn", "Góc vuông", "Chưa kết luận được"], R`$\cos A = \dfrac{b^2 + c^2 - a^2}{2bc} < 0$.`],
      ["Biết ba cạnh của tam giác, muốn tính một góc thì dùng gì?", ["Định lí côsin", "Định lí sin", "Định lí Pythagore", "Công thức Heron"], "Định lí sin cần biết sẵn ít nhất một góc."],
    ],
    dot10: [
      [R`$\vec a = (2;\,-3)$, $\vec b = (4;\,1)$. $\vec a \cdot \vec b$ bằng bao nhiêu?`, ["5", "11", R`$(8;\,-3)$`, R`$-10$`], R`$2 \cdot 4 + (-3) \cdot 1 = 5$. Kết quả là một số, không phải vectơ.`],
      [R`$\vec a \cdot \vec b < 0$ thì góc giữa hai vectơ thế nào?`, ["Lớn hơn 90°", "Nhỏ hơn 90°", "Bằng 90°", "Bằng 0°"], "Côsin của góc lớn hơn 90° là số âm."],
      [R`Tìm $m$ để $\vec a = (m;\,2)$ vuông góc với $\vec b = (3;\,-6)$.`, ["4", "−4", "1", "−1"], R`$3m - 12 = 0$ nên $m = 4$.`],
    ],
    conic10: [
      [R`Elip $\dfrac{x^2}{25} + \dfrac{y^2}{16} = 1$ có tiêu cự bằng bao nhiêu?`, ["6", "3", "10", "9"], R`$c^2 = 25 - 16 = 9$, $c = 3$, tiêu cự $2c = 6$.`],
      ["Tập hợp điểm cách đều một điểm và một đường thẳng cố định (điểm nằm ngoài đường thẳng) là gì?", ["Parabol", "Elip", "Hypebol", "Đường tròn"], "Điểm đó là tiêu điểm, đường thẳng đó là đường chuẩn."],
      [R`Parabol $y^2 = 8x$ có tiêu điểm là điểm nào?`, [R`$(2;\,0)$`, R`$(8;\,0)$`, R`$(4;\,0)$`, R`$(0;\,2)$`], R`$2p = 8$, $p = 4$, tiêu điểm $\left(\dfrac{p}{2};\,0\right)$.`],
    ],
    conecut10: [
      ["Cắt mặt nón bằng mặt phẳng song song với đúng một đường sinh thì giao là đường gì?", ["Parabol", "Elip", "Hypebol", "Đường tròn"], "Mặt phẳng nghiêng ít hơn thì ra elip, dốc hơn thì ra hypebol."],
      ["Mặt phẳng vuông góc với trục (không qua đỉnh) cắt mặt nón theo đường gì?", ["Đường tròn", "Parabol", "Hypebol", "Hai đường thẳng"], "Đường tròn là trường hợp đặc biệt khi mặt phẳng không nghiêng."],
      ["Khi nào mặt phẳng cắt cả hai nửa của mặt nón?", ["Khi giao là hypebol", "Khi giao là elip", "Khi giao là parabol", "Khi giao là đường tròn"], "Vì vậy hypebol có hai nhánh."],
    ],

    /* ================= TOÁN 11 ================= */
    unit11: [
      [R`$\cos x$ là toạ độ nào của điểm trên đường tròn lượng giác?`, ["Hoành độ", "Tung độ", "Bán kính", "Độ dài cung"], R`Điểm biểu diễn góc $x$ có toạ độ $(\cos x;\,\sin x)$.`],
      [R`Hàm số $y = \sin x$ tuần hoàn với chu kì bao nhiêu?`, [R`$2\pi$`, R`$\pi$`, R`$\dfrac{\pi}{2}$`, R`$4\pi$`], R`Đi hết một vòng tròn thì giá trị lặp lại. Chu kì $\pi$ là của tan và cot.`],
      [R`$\sin(\pi - x)$ bằng gì?`, [R`$\sin x$`, R`$-\sin x$`, R`$\cos x$`, R`$-\cos x$`], "Hai góc bù nhau đối xứng qua trục tung nên cùng tung độ."],
    ],
    trigeq11: [
      [R`Phương trình $\sin x = 1{,}2$ có mấy nghiệm?`, ["Vô nghiệm", "Một nghiệm", "Hai nghiệm", "Vô số nghiệm"], R`$\sin x$ không vượt quá 1.`],
      [R`Nghiệm của $\sin x = 1$ là gì ($k \in \mathbb{Z}$)?`, [R`$x = \dfrac{\pi}{2} + k2\pi$`, R`$x = \dfrac{\pi}{2} + k\pi$`, R`$x = k\pi$`, R`$x = \pi + k2\pi$`], R`Mỗi vòng chỉ có một điểm có tung độ 1.`],
      [R`$\sin x = \dfrac{1}{2}$ có mấy nghiệm trên $[0;\,4\pi]$?`, ["4", "2", "3", "6"], "Hai vòng, mỗi vòng hai nghiệm."],
    ],
    sec11: [
      [R`$f'(x_0)$ có ý nghĩa hình học gì?`, [R`Hệ số góc của tiếp tuyến tại $x_0$`, R`Tung độ của đồ thị tại $x_0$`, "Diện tích dưới đồ thị", "Độ dài của cát tuyến"], R`Khi $N$ tiến về $M$, cát tuyến tiến tới tiếp tuyến.`],
      [R`Đạo hàm của $y = x^2$ tại $x = 3$ bằng bao nhiêu?`, ["6", "9", "3", "2"], R`$y' = 2x$, thay $x = 3$.`],
      [R`Vật chuyển động $s(t) = t^2$ (m, giây). Tốc độ tức thời lúc $t = 2$ là bao nhiêu?`, ["4 m/s", "2 m/s", "8 m/s", "1 m/s"], R`$s'(t) = 2t$. Tốc độ tức thời là đạo hàm của quãng đường.`],
    ],
    explog11: [
      [R`$\log_2 32$ bằng bao nhiêu?`, ["5", "16", "4", "6"], R`$2^5 = 32$.`],
      [R`Đồ thị $y = a^x$ và $y = \log_a x$ đối xứng nhau qua đâu?`, [R`Đường thẳng $y = x$`, "Trục hoành", "Trục tung", "Gốc toạ độ"], R`Điểm $(p;\,q)$ thuộc đồ thị này thì $(q;\,p)$ thuộc đồ thị kia.`],
      [R`Giải $\left(\dfrac{1}{2}\right)^x > 4$.`, [R`$x < -2$`, R`$x > -2$`, R`$x > 2$`, R`$x < 2$`], R`$4 = \left(\dfrac{1}{2}\right)^{-2}$, cơ số nhỏ hơn 1 nên đổi chiều.`],
    ],
    section11: [
      ["Mặt phẳng cắt hình lập phương thì thiết diện có nhiều nhất mấy cạnh?", ["6", "4", "5", "8"], "Mỗi mặt cho nhiều nhất một cạnh, mà hình lập phương có 6 mặt."],
      ["Mặt phẳng cắt hai mặt đối diện của hình hộp thì hai giao tuyến thế nào?", ["Song song với nhau", "Cắt nhau", "Chéo nhau", "Vuông góc với nhau"], "Hai mặt đối diện song song nên giao tuyến với mặt phẳng thứ ba cũng song song."],
      ["Thiết diện nào **không thể** có khi cắt hình lập phương?", ["Ngũ giác đều", "Tam giác đều", "Hình vuông", "Lục giác đều"], "Ngũ giác thì có, nhưng luôn có hai cặp cạnh song song nên không thể đều."],
    ],
    skew11: [
      ["Đường vuông góc chung của hai đường thẳng chéo nhau có tính chất gì?", ["Cắt và vuông góc với cả hai", "Song song với một trong hai", "Vuông góc với một, song song với đường kia", "Nằm trong cùng mặt phẳng với cả hai"], "Đoạn nối hai chân của nó là đoạn ngắn nhất nối hai đường thẳng."],
      ["Khoảng cách giữa hai đường thẳng chéo nhau bằng khoảng cách nào?", ["Từ một đường đến mặt phẳng chứa đường kia và song song với nó", "Giữa hai điểm bất kì trên hai đường", "Từ gốc toạ độ đến mỗi đường", "Giữa hai trung điểm"], "Cách này hay dùng vì khỏi phải dựng đường vuông góc chung."],
      [R`Hình lập phương $ABCD.A'B'C'D'$ cạnh $a$. Khoảng cách giữa $AB$ và $CC'$ là bao nhiêu?`, [R`$a$`, R`$a\sqrt2$`, R`$\dfrac{a\sqrt2}{2}$`, R`$a\sqrt3$`], R`$BC$ vuông góc với cả hai và cắt cả hai, $BC = a$.`],
    ],
    pyr11: [
      [R`$SA \perp (ABCD)$. Góc giữa $SC$ và mặt phẳng $(ABCD)$ là góc nào?`, [R`$\widehat{SCA}$`, R`$\widehat{SCB}$`, R`$\widehat{SCD}$`, R`$\widehat{CSA}$`], R`$AC$ là hình chiếu của $SC$ lên đáy.`],
      [R`$SA \perp (ABCD)$, $ABCD$ là hình vuông. Khẳng định nào đúng?`, [R`$BC \perp (SAB)$`, R`$BC \perp (SAC)$`, R`$SC \perp (ABCD)$`, R`$SB \perp (SAD)$`], R`$BC \perp AB$ và $BC \perp SA$.`],
      ["Muốn đo góc phẳng nhị diện, ta lấy hai tia như thế nào?", ["Cùng vuông góc với cạnh nhị diện tại một điểm", "Cùng song song với cạnh nhị diện", "Nằm trên cạnh nhị diện", "Bất kì, miễn là chung gốc"], "Mỗi tia nằm trong một mặt. Nếu không vuông góc với cạnh thì số đo sẽ khác."],
    ],
    shadow11: [
      ["Phép chiếu song song **giữ nguyên** điều gì?", ["Tính song song của hai đường thẳng (khi bóng không trùng nhau)", "Độ dài đoạn thẳng", "Số đo góc", "Diện tích"], "Trung điểm và tỉ số trên cùng một đường thẳng cũng được giữ nguyên."],
      ["Hình biểu diễn của hình vuông trong không gian thường được vẽ là hình gì?", ["Hình bình hành", "Hình thang cân", "Hình tròn", "Tam giác"], "Hai cặp cạnh song song vẫn song song, còn góc vuông thì có thể mất."],
      ["Đường thẳng song song với phương chiếu có hình chiếu là gì?", ["Một điểm", "Một đường thẳng", "Một tia", "Không có hình chiếu"], "Tia nắng đi dọc theo cây gậy thì bóng của nó chỉ là một chấm."],
    ],

    /* ================= TOÁN 12 ================= */
    deriv12: [
      [R`$f'(x)$ đổi dấu từ âm sang dương khi qua $x_0$. $x_0$ là điểm gì?`, ["Điểm cực tiểu", "Điểm cực đại", "Điểm uốn", "Không phải cực trị"], "Đồ thị đang đi xuống rồi quay lên."],
      [R`Hàm số $y = x^3 - 3x$ nghịch biến trên khoảng nào?`, [R`$(-1;\,1)$`, R`$(-\infty;\,-1)$`, R`$(1;\,+\infty)$`, R`$(0;\,3)$`], R`$y' = 3x^2 - 3 < 0$ khi $-1 < x < 1$.`],
      [R`$y = x^3$ có $y'(0) = 0$. Tại $x = 0$ hàm số có cực trị không?`, ["Không, vì đạo hàm không đổi dấu", "Có, cực đại", "Có, cực tiểu", "Có, vừa cực đại vừa cực tiểu"], R`$y' = 3x^2 \ge 0$ ở cả hai phía, hàm số luôn đồng biến.`],
    ],
    box12: [
      ["Bìa vuông cạnh 12, cắt bốn góc vuông cạnh x rồi gấp hộp không nắp. Đáy hộp có cạnh bao nhiêu?", [R`$12 - 2x$`, R`$12 - x$`, R`$12 - 4x$`, R`$x$`], "Mỗi đầu mất một đoạn x."],
      [R`$V(x) = x(12 - 2x)^2$ lớn nhất trên $(0;\,6)$ khi $x$ bằng bao nhiêu?`, ["2", "3", "4", "6"], R`$V' = (12 - 2x)(12 - 6x) = 0$ tại $x = 2$, khi đó $V = 128$.`],
      [R`Tìm giá trị lớn nhất của hàm số trên một đoạn thì so sánh những giá trị nào?`, ["Tại các điểm tới hạn trong đoạn và hai đầu mút", "Chỉ tại hai đầu mút", "Chỉ tại các điểm cực đại", "Tại mọi số nguyên trong đoạn"], "Quên hai đầu mút là lỗi hay gặp nhất."],
    ],
    riemann12: [
      [R`$\displaystyle\int_0^2 3x^2\,dx$ bằng bao nhiêu?`, ["8", "12", "6", "4"], R`$x^3\big|_0^2 = 8$.`],
      [R`Hàm số đồng biến, lấy chiều cao ở mép trái thì tổng Riemann so với tích phân thế nào?`, ["Nhỏ hơn", "Lớn hơn", "Bằng nhau", "Lúc lớn lúc nhỏ"], "Mép trái là chỗ thấp nhất của mỗi đoạn nên các hình chữ nhật nằm gọn dưới đồ thị."],
      [R`$f(x) < 0$ trên $[a;\,b]$. Diện tích hình phẳng giữa đồ thị và trục hoành là gì?`, [R`$-\displaystyle\int_a^b f(x)\,dx$`, R`$\displaystyle\int_a^b f(x)\,dx$`, R`$\displaystyle\int_a^b f^2(x)\,dx$`, R`$\pi\displaystyle\int_a^b f(x)\,dx$`], "Tích phân lúc này âm, diện tích thì phải dương."],
    ],
    revolve12: [
      [R`Quay miền giữa đồ thị $y = f(x)$ và $Ox$ (từ $a$ đến $b$) quanh $Ox$. Thể tích là gì?`, [R`$\pi\displaystyle\int_a^b f^2(x)\,dx$`, R`$\displaystyle\int_a^b f^2(x)\,dx$`, R`$2\pi\displaystyle\int_a^b f(x)\,dx$`, R`$\pi\displaystyle\int_a^b f(x)\,dx$`], R`Mỗi lát cắt là hình tròn bán kính $f(x)$, diện tích $\pi f^2(x)$.`],
      [R`Quay miền giữa $y = \sqrt{x}$ và $Ox$, $0 \le x \le 4$, quanh $Ox$. Thể tích bằng bao nhiêu?`, [R`$8\pi$`, R`$16\pi$`, R`$4\pi$`, R`$\dfrac{16\pi}{3}$`], R`$\pi\displaystyle\int_0^4 x\,dx = 8\pi$.`],
      ["Thiết diện vuông góc với trục của một khối tròn xoay là hình gì?", ["Hình tròn", "Hình vuông", "Elip", "Hình chữ nhật"], "Có khi là hình vành khuyên, nếu khối bị rỗng ở giữa."],
    ],
    sphere12: [
      ["Mặt cầu bán kính 5, mặt phẳng cách tâm 3. Bán kính đường tròn giao tuyến là bao nhiêu?", ["4", "2", R`$\sqrt{34}$`, "8"], R`$r = \sqrt{R^2 - d^2} = \sqrt{25 - 9} = 4$.`],
      [R`Mặt cầu $(x-1)^2 + (y+2)^2 + z^2 = 9$ có tâm và bán kính là gì?`, [R`$I(1;\,-2;\,0)$, $R = 3$`, R`$I(-1;\,2;\,0)$, $R = 3$`, R`$I(1;\,-2;\,0)$, $R = 9$`, R`$I(1;\,2;\,0)$, $R = 3$`], "Đổi dấu các số trong ngoặc, còn vế phải là bình phương bán kính."],
      [R`Mặt phẳng tiếp xúc với mặt cầu khi nào?`, [R`$d(I, (P)) = R$`, R`$d(I, (P)) < R$`, R`$d(I, (P)) > R$`, R`$d(I, (P)) = 0$`], "Khi đó tiếp điểm là hình chiếu vuông góc của tâm lên mặt phẳng."],
    ],
    plane12: [
      [R`Mặt phẳng $2x - y + 3z - 5 = 0$ có một vectơ pháp tuyến là gì?`, [R`$(2;\,-1;\,3)$`, R`$(2;\,1;\,3)$`, R`$(2;\,-1;\,-5)$`, R`$(-1;\,3;\,-5)$`], "Lấy ba hệ số của x, y, z."],
      [R`Mặt phẳng cắt ba trục tại $(2;0;0)$, $(0;3;0)$, $(0;0;4)$ có phương trình nào?`, [R`$\dfrac{x}{2} + \dfrac{y}{3} + \dfrac{z}{4} = 1$`, R`$2x + 3y + 4z = 1$`, R`$\dfrac{x}{2} + \dfrac{y}{3} + \dfrac{z}{4} = 0$`, R`$2x + 3y + 4z = 0$`], "Phương trình mặt phẳng theo đoạn chắn."],
      [R`Khoảng cách từ $O$ đến mặt phẳng $x + 2y + 2z - 6 = 0$ bằng bao nhiêu?`, ["2", "6", "3", R`$\dfrac{6}{5}$`], R`$\dfrac{|-6|}{\sqrt{1 + 4 + 4}} = 2$.`],
    ],
    oxyz12: [
      [R`Hình chiếu vuông góc của $M(2;\,-1;\,5)$ lên mặt phẳng $(Oxy)$ là điểm nào?`, [R`$(2;\,-1;\,0)$`, R`$(0;\,0;\,5)$`, R`$(2;\,0;\,5)$`, R`$(-2;\,1;\,5)$`], R`Giữ $x$, $y$, cho $z = 0$.`],
      [R`Điểm đối xứng với $M(1;\,2;\,3)$ qua mặt phẳng $(Oyz)$ là điểm nào?`, [R`$(-1;\,2;\,3)$`, R`$(1;\,-2;\,-3)$`, R`$(-1;\,-2;\,-3)$`, R`$(1;\,2;\,-3)$`], R`Mặt phẳng $(Oyz)$ có $x = 0$ nên chỉ đổi dấu $x$.`],
      [R`Khoảng cách từ $O$ đến $M(2;\,3;\,6)$ là bao nhiêu?`, ["7", "11", R`$\sqrt{13}$`, "49"], R`$\sqrt{4 + 9 + 36} = 7$.`],
    ],
    cross12: [
      [R`$[\vec a, \vec b]$ có phương thế nào?`, [R`Vuông góc với cả $\vec a$ và $\vec b$`, R`Cùng phương với $\vec a$`, R`Nằm trong mặt phẳng chứa $\vec a$, $\vec b$`, R`Cùng phương với $\vec a + \vec b$`], "Vì vậy nó hay được dùng làm vectơ pháp tuyến của mặt phẳng."],
      [R`Độ dài của $[\vec a, \vec b]$ bằng gì?`, [R`Diện tích hình bình hành dựng trên $\vec a$, $\vec b$`, R`Chu vi hình bình hành dựng trên $\vec a$, $\vec b$`, R`$\vec a \cdot \vec b$`, R`$|\vec a| + |\vec b|$`], R`$|[\vec a, \vec b]| = |\vec a| \cdot |\vec b| \cdot \sin(\vec a, \vec b)$.`],
      [R`Đổi thứ tự thành $[\vec b, \vec a]$ thì kết quả thế nào?`, ["Đổi hướng ngược lại, độ dài giữ nguyên", "Không thay đổi", "Bằng vectơ-không", "Dài gấp đôi"], R`$[\vec b, \vec a] = -[\vec a, \vec b]$.`],
    ],
    bayes12: [
      ["Bệnh càng hiếm thì khả năng có bệnh khi dương tính thay đổi thế nào (xét nghiệm giữ nguyên)?", ["Giảm đi", "Tăng lên", "Không đổi", "Luôn bằng 95%"], "Người khoẻ quá đông nên số bị báo nhầm lấn át số có bệnh thật."],
      [R`Công thức Bayes tính $P(B \mid A)$ là gì?`, [R`$\dfrac{P(B)\,P(A \mid B)}{P(A)}$`, R`$\dfrac{P(A)\,P(A \mid B)}{P(B)}$`, R`$P(A)\,P(B)$`, R`$P(A \mid B)$`], R`$P(B \mid A)$ và $P(A \mid B)$ là hai xác suất khác nhau, nhầm hai số này là lỗi rất hay gặp.`],
      ["Hộp I có 1 bi đỏ, 3 bi xanh; hộp II có 3 bi đỏ, 1 bi xanh. Chọn ngẫu nhiên một hộp rồi lấy một bi. Xác suất lấy được bi đỏ là bao nhiêu?", [R`$\dfrac{1}{2}$`, R`$\dfrac{1}{4}$`, R`$\dfrac{3}{4}$`, R`$\dfrac{3}{8}$`], R`$\dfrac{1}{2} \cdot \dfrac{1}{4} + \dfrac{1}{2} \cdot \dfrac{3}{4} = \dfrac{1}{2}$.`],
    ],

    /* ================= KHTN 6 ================= */
    loxo: [
      ["Treo 100 g thì lò xo dãn 2 cm. Treo 250 g (vẫn trong giới hạn) thì dãn bao nhiêu?", ["5 cm", "2,5 cm", "4 cm", "10 cm"], "Độ dãn tỉ lệ thuận với khối lượng treo: 250 g gấp 2,5 lần 100 g."],
      ["Lò xo dài 12 cm khi chưa treo, dài 15 cm khi treo vật. Độ dãn là bao nhiêu?", ["3 cm", "15 cm", "27 cm", "12 cm"], "Độ dãn là phần dài thêm, không phải cả chiều dài lò xo."],
      ["Dụng cụ nào hoạt động dựa trên sự dãn của lò xo?", ["Lực kế", "Cân đòn", "Nhiệt kế", "Đồng hồ bấm giây"], "Kéo càng mạnh, lò xo càng dãn, kim chỉ số càng lớn."],
    ],
    chuyenthe: [
      ["Nước đá đang tan, vẫn đun đều. Nhiệt độ của nước đá thế nào?", ["Giữ nguyên 0 °C", "Tăng đều", "Giảm dần", "Tăng rất nhanh"], "Nhiệt nhận được dùng để phá sự sắp xếp của các hạt, chưa làm nhiệt độ tăng."],
      ["Ở thể nào các hạt ở xa nhau và chuyển động tự do?", ["Thể khí", "Thể rắn", "Thể lỏng"], "Vì thế khí lan ra chiếm đầy bình và dễ bị nén."],
      ["Nước lỏng chuyển thành hơi ở **ngay trên bề mặt**, tại mọi nhiệt độ, gọi là gì?", ["Sự bay hơi", "Sự sôi", "Sự nóng chảy", "Sự ngưng tụ"], "Sự sôi xảy ra cả trong lòng chất lỏng và ở một nhiệt độ xác định."],
    ],
    mattrang: [
      ["Vì sao ta thấy Mặt Trăng sáng?", ["Nó phản xạ ánh sáng Mặt Trời", "Nó tự phát sáng", "Nó phản xạ ánh sáng của Trái Đất là chính", "Nó đang cháy"], "Lúc nào cũng có một nửa Mặt Trăng được Mặt Trời chiếu sáng."],
      ["Ngày trăng tròn, ba thiên thể ở vị trí nào?", ["Trái Đất ở giữa Mặt Trời và Mặt Trăng", "Mặt Trăng ở giữa Mặt Trời và Trái Đất", "Mặt Trời ở giữa", "Tạo thành góc vuông"], "Khi đó ta nhìn thấy trọn nửa được chiếu sáng."],
      ["Từ trăng tròn này đến trăng tròn kế tiếp khoảng bao lâu?", ["29,5 ngày", "7 ngày", "15 ngày", "365 ngày"], "Gần bằng một tháng âm lịch (29 hoặc 30 ngày)."],
    ],
    phanchia: [
      ["Một tế bào phân chia liên tiếp 4 lần thì tạo ra bao nhiêu tế bào?", ["16", "8", "4", "32"], R`$2^4 = 16$.`],
      ["Cơ thể đa bào lớn lên chủ yếu nhờ đâu?", ["Tế bào tăng số lượng và kích thước", "Chỉ nhờ tế bào to ra mãi", "Nhờ uống nhiều nước", "Nhờ số lượng cơ quan tăng"], "Tế bào chỉ lớn tới một mức rồi phân chia."],
      ["Vết thương ngoài da lành lại được là nhờ đâu?", ["Tế bào mới sinh ra thay tế bào đã mất", "Máu khô biến thành da", "Tế bào cũ sống lại", "Da bị kéo dãn ra"], "Sự sinh sản của tế bào giúp cơ thể lớn lên và thay thế tế bào già, tổn thương."],
    ],
    ngaydem: [
      ["Vì sao có ngày và đêm?", ["Trái Đất tự quay quanh trục", "Trái Đất quay quanh Mặt Trời", "Mặt Trời quay quanh Trái Đất", "Mặt Trăng che Mặt Trời"], "Nửa quay về phía Mặt Trời là ngày, nửa kia là đêm."],
      ["Trái Đất tự quay theo chiều nào?", ["Từ tây sang đông", "Từ đông sang tây", "Từ bắc xuống nam", "Đổi chiều theo mùa"], "Vì vậy ta thấy Mặt Trời mọc ở phía đông, lặn ở phía tây."],
      ["Trái Đất tự quay một vòng hết khoảng bao lâu?", ["24 giờ", "12 giờ", "365 ngày", "29,5 ngày"], "Một ngày đêm. Còn 365 ngày là thời gian quay một vòng quanh Mặt Trời."],
    ],
    hemattroi: [
      ["Hành tinh nào gần Mặt Trời nhất?", ["Thuỷ tinh", "Kim tinh", "Trái Đất", "Hoả tinh"], "Thứ tự từ trong ra: Thuỷ, Kim, Trái Đất, Hoả, Mộc, Thổ, Thiên Vương, Hải Vương."],
      ["Hành tinh ở càng xa Mặt Trời thì thời gian quay một vòng thế nào?", ["Càng dài", "Càng ngắn", "Bằng nhau", "Không theo quy luật nào"], "Quỹ đạo dài hơn và hành tinh cũng chuyển động chậm hơn."],
      ["Hành tinh nào lớn nhất trong hệ Mặt Trời?", ["Mộc tinh", "Thổ tinh", "Trái Đất", "Hải Vương tinh"], "Đường kính Mộc tinh gấp khoảng 11 lần Trái Đất. Mặt Trời lớn hơn nữa nhưng là một ngôi sao."],
    ],
    tebao3d: [
      ["Thành phần nào điều khiển mọi hoạt động sống của tế bào?", ["Nhân", "Màng tế bào", "Tế bào chất", "Lục lạp"], "Nhân (hoặc vùng nhân ở tế bào nhân sơ) chứa vật chất di truyền."],
      ["Bào quan nào có ở tế bào thực vật mà không có ở tế bào động vật?", ["Lục lạp", "Nhân", "Màng tế bào", "Ti thể"], "Lục lạp chứa chất diệp lục, là nơi quang hợp."],
      ["Màng tế bào có vai trò gì?", ["Bao bọc và kiểm soát các chất ra vào", "Quang hợp", "Chứa toàn bộ vật chất di truyền", "Giữ cho tế bào động vật cứng cáp"], "Tế bào thực vật còn có thêm thành tế bào ở ngoài giúp cứng cáp."],
    ],

    /* ================= KHTN 7 ================= */
    nguyentu: [
      ["Nguyên tử trung hoà về điện vì sao?", ["Số proton bằng số electron", "Số proton bằng số neutron", "Số neutron bằng số electron", "Không có hạt nào mang điện"], "Điện tích dương của hạt nhân bằng tổng điện tích âm của lớp vỏ."],
      ["Lớp electron thứ nhất chứa tối đa mấy electron?", ["2", "8", "1", "18"], "Lớp thứ hai chứa tối đa 8."],
      ["Khối lượng nguyên tử tập trung chủ yếu ở đâu?", ["Hạt nhân", "Lớp electron ngoài cùng", "Lớp electron trong cùng", "Khoảng trống giữa các lớp"], "Proton và neutron nặng hơn electron khoảng 1800 lần."],
    ],
    hoatri: [
      ["Fe có hoá trị III, O có hoá trị II. Công thức hoá học là gì?", [R`$\ce{Fe2O3}$`, R`$\ce{Fe3O2}$`, R`$\ce{FeO}$`, R`$\ce{FeO3}$`], R`$2 \cdot 3 = 3 \cdot 2$.`],
      [R`Trong $\ce{NH3}$, N có hoá trị mấy (H hoá trị I)?`, ["III", "I", "II", "IV"], R`$1 \cdot x = 3 \cdot 1$.`],
      [R`Trong $\ce{SO2}$, S có hoá trị mấy (O hoá trị II)?`, ["IV", "II", "VI", "I"], R`$1 \cdot x = 2 \cdot 2$.`],
    ],
    phantu7: [
      ["Liên kết trong phân tử nước được tạo thành do đâu?", ["Các nguyên tử dùng chung electron", "Nguyên tử H nhường hẳn electron cho O", "Các hạt nhân dính vào nhau", "Lực hút của Trái Đất"], "Đó là liên kết cộng hoá trị. Mỗi H góp 1 electron, O góp 2 electron."],
      [R`Trong tinh thể muối ăn $\ce{NaCl}$, liên kết là loại gì?`, ["Liên kết ion", "Liên kết cộng hoá trị", "Không có liên kết"], R`Na nhường 1 electron thành $\ce{Na+}$, Cl nhận thành $\ce{Cl-}$, hai ion trái dấu hút nhau.`],
      ["Phân tử nào là đơn chất?", [R`$\ce{O2}$`, R`$\ce{CO2}$`, R`$\ce{H2O}$`, R`$\ce{CH4}$`], "Đơn chất chỉ gồm nguyên tử của một nguyên tố."],
    ],
    dothist: [
      ["Đồ thị s – t là đoạn thẳng nằm ngang. Vật đang thế nào?", ["Đứng yên", "Chạy đều", "Chạy nhanh dần", "Đi lùi"], "Thời gian trôi mà quãng đường không tăng."],
      ["Hai xe xuất phát cùng lúc, đồ thị xe A dốc hơn xe B. Kết luận nào đúng?", ["Xe A nhanh hơn", "Xe B nhanh hơn", "Hai xe nhanh như nhau", "Chưa kết luận được"], "Cùng một khoảng thời gian, xe A đi được quãng đường dài hơn."],
      ["Xe đi 90 km hết 1,5 giờ. Tốc độ là bao nhiêu?", ["60 km/h", "135 km/h", "45 km/h", "90 km/h"], "90 : 1,5 = 60."],
    ],
    songam: [
      ["Độ cao của âm phụ thuộc vào gì?", ["Tần số dao động", "Biên độ dao động", "Môi trường truyền âm", "Khoảng cách tới tai"], "Tần số càng lớn, âm càng cao (càng bổng). Biên độ quyết định to hay nhỏ."],
      ["Vật thực hiện 300 dao động trong 5 giây. Tần số là bao nhiêu?", ["60 Hz", "300 Hz", "1500 Hz", "5 Hz"], "300 : 5 = 60 dao động mỗi giây."],
      ["Âm **không** truyền được trong môi trường nào?", ["Chân không", "Nước", "Thép", "Không khí"], "Phải có hạt vật chất dao động thì âm mới truyền đi được."],
    ],
    phanxa: [
      ["Góc tới là góc giữa tia tới và gì?", ["Pháp tuyến tại điểm tới", "Mặt gương", "Tia phản xạ", "Mép gương"], "Đo từ pháp tuyến, không đo từ mặt gương."],
      ["Tia tới hợp với mặt gương góc 20°. Góc phản xạ bằng bao nhiêu?", ["70°", "20°", "40°", "90°"], "Góc tới là 90° − 20° = 70°, góc phản xạ bằng góc tới."],
      ["Vì sao tờ giấy trắng không soi gương được dù nó hắt sáng tốt?", ["Bề mặt gồ ghề nên phản xạ theo mọi hướng", "Giấy hấp thụ hết ánh sáng", "Ánh sáng đi xuyên qua giấy", "Định luật phản xạ không đúng với giấy"], "Đó là phản xạ khuếch tán. Ở từng điểm nhỏ, định luật phản xạ vẫn đúng."],
    ],
    guongphang: [
      ["Bạn đứng cách gương phẳng 1,5 m. Ảnh cách **bạn** bao xa?", ["3 m", "1,5 m", "0,75 m", "4,5 m"], "Ảnh cách gương 1,5 m ở phía sau, cộng lại là 3 m."],
      ["Ảnh qua gương phẳng là ảnh gì?", ["Ảnh ảo, lớn bằng vật", "Ảnh thật, lớn bằng vật", "Ảnh ảo, nhỏ hơn vật", "Ảnh thật, lớn hơn vật"], "Không hứng được trên màn chắn."],
      ["Vì sao chữ trên xe cứu thương thường được viết ngược?", ["Để tài xế xe trước đọc đúng qua gương chiếu hậu", "Để tiết kiệm sơn", "Để dễ nhìn vào ban đêm", "Do in nhầm"], "Ảnh trong gương bị đảo trái phải nên chữ viết ngược sẽ hiện xuôi."],
    ],
    namcham: [
      ["Bên ngoài thanh nam châm, đường sức từ đi theo chiều nào?", ["Ra từ cực Bắc, vào cực Nam", "Ra từ cực Nam, vào cực Bắc", "Vòng tròn quanh giữa thanh", "Không có chiều"], "Đó là chiều mà cực Bắc của kim nam châm chỉ theo."],
      ["Đưa hai cực Bắc lại gần nhau thì sao?", ["Đẩy nhau", "Hút nhau", "Không có gì xảy ra", "Lúc hút lúc đẩy"], "Cùng cực thì đẩy, khác cực thì hút."],
      ["Chỗ đường sức từ dày hơn cho biết điều gì?", ["Từ trường mạnh hơn", "Từ trường yếu hơn", "Có nhiều mạt sắt hơn nên đẹp hơn", "Chỗ đó không có từ trường"], "Ở gần hai cực, đường sức dày nhất."],
    ],

    /* ================= KHTN 8 ================= */
    canbang: [
      ["Khi cân bằng phương trình hoá học, ta được đổi cái gì?", ["Hệ số trước công thức", "Chỉ số trong công thức", "Kí hiệu nguyên tố", "Tên chất"], "Đổi chỉ số là đổi thành chất khác."],
      [R`Cân bằng $\ce{CH4 + O2 -> CO2 + H2O}$, hệ số của $\ce{O2}$ là bao nhiêu?`, ["2", "1", "3", "4"], R`$\ce{CH4 + 2O2 -> CO2 + 2H2O}$: mỗi bên có 4 nguyên tử O.`],
      ["Đốt 4 g hydrogen với vừa đủ 32 g oxygen. Khối lượng nước tạo thành là bao nhiêu?", ["36 g", "32 g", "28 g", "18 g"], "Bảo toàn khối lượng: 4 + 32 = 36."],
    ],
    thangph: [
      ["Dung dịch có pH = 2 là môi trường gì?", ["Acid mạnh", "Base mạnh", "Trung tính", "Base yếu"], "pH nhỏ hơn 7 là acid, càng nhỏ tính acid càng mạnh."],
      ["Quỳ tím hoá xanh trong dung dịch nào?", ["Nước vôi trong", "Giấm ăn", "Nước chanh", "Nước cất"], "Nước vôi trong có tính base."],
      [R`Phản ứng giữa acid và base tạo ra gì?`, ["Muối và nước", "Hydrogen", "Oxygen và nước", "Chỉ có nước"], "Đó là phản ứng trung hoà."],
    ],
    archimedes: [
      ["Lực đẩy Archimedes bằng gì?", ["Trọng lượng phần chất lỏng bị vật chiếm chỗ", "Trọng lượng của vật", "Áp suất ở đáy bình", "Khối lượng riêng của vật"], R`$F_A = d \cdot V$, với $V$ là thể tích phần chìm.`],
      [R`Gỗ có khối lượng riêng 600 kg/m³ thả vào nước (1000 kg/m³). Bao nhiêu phần thể tích chìm?`, ["60%", "40%", "100%", "6%"], "Khi nổi cân bằng, phần chìm bằng tỉ số hai khối lượng riêng."],
      ["Tàu bằng thép nặng mà vẫn nổi, vì sao?", ["Tàu rỗng nên khối lượng riêng trung bình nhỏ hơn nước", "Thép nhẹ hơn nước", "Động cơ đẩy tàu lên", "Nước biển không có trọng lượng"], "Thép đặc thì chìm. Phần rỗng chứa không khí làm thể tích chiếm nước rất lớn."],
    ],
    donbay: [
      ["Đứa bé nặng 20 kg ngồi cách trục bập bênh 3 m. Người 30 kg phải ngồi cách trục bao nhiêu để cân bằng?", ["2 m", "3 m", "4,5 m", "1 m"], "20 · 3 = 30 · 2."],
      ["Dùng búa nhổ đinh, cầm ở đâu thì đỡ tốn sức nhất?", ["Cuối cán búa", "Giữa cán búa", "Sát đầu búa", "Chỗ nào cũng như nhau"], "Cánh tay đòn càng dài thì lực cần dùng càng nhỏ."],
      ["Tác dụng làm quay của lực phụ thuộc vào gì?", ["Độ lớn lực và khoảng cách từ trục quay đến giá của lực", "Chỉ độ lớn lực", "Chỉ màu sắc vật", "Chỉ khối lượng riêng của vật"], "Vì vậy tay nắm cửa đặt xa bản lề."],
    ],

    /* ================= KHTN 9 ================= */
    conlac: [
      ["Con lắc đi từ vị trí cao nhất xuống thấp nhất, năng lượng chuyển hoá thế nào?", ["Thế năng thành động năng", "Động năng thành thế năng", "Cả hai cùng tăng", "Cả hai cùng giảm"], "Càng xuống thấp càng nhanh."],
      ["Bỏ qua lực cản, đại lượng nào không đổi trong lúc con lắc dao động?", ["Cơ năng", "Động năng", "Thế năng", "Tốc độ"], "Cơ năng bằng tổng động năng và thế năng."],
      ["Tốc độ của vật tăng gấp đôi thì động năng thế nào?", ["Gấp 4", "Gấp 2", "Không đổi", "Gấp 8"], R`Động năng bằng $\dfrac{1}{2} m v^2$, tỉ lệ với bình phương tốc độ.`],
    ],
    khucxa: [
      ["Tia sáng đi từ không khí vào nước (góc tới khác 0°). Góc khúc xạ so với góc tới thế nào?", ["Nhỏ hơn", "Lớn hơn", "Bằng nhau", "Luôn bằng 90°"], "Nước có chiết suất lớn hơn nên tia khúc xạ gãy lại gần pháp tuyến."],
      ["Muốn có phản xạ toàn phần cần điều kiện gì?", ["Đi từ chiết suất lớn sang nhỏ và góc tới đủ lớn", "Đi từ chiết suất nhỏ sang lớn", "Góc tới bằng 0°", "Chỉ cần góc tới lớn hơn 45°"], "Góc tới phải lớn hơn hoặc bằng góc tới hạn."],
      ["Ứng dụng nào dựa vào phản xạ toàn phần?", ["Sợi quang (cáp quang)", "Gương phẳng", "Kính lúp", "Bóng đèn sợi đốt"], "Ánh sáng bị giữ lại, đi dọc theo sợi rất xa mà hao hụt ít."],
    ],
    langkinh9: [
      ["Ánh sáng trắng qua lăng kính tách thành nhiều màu vì sao?", ["Chiết suất của lăng kính khác nhau với từng màu", "Lăng kính nhuộm màu cho ánh sáng", "Ánh sáng bị nóng lên", "Do phản xạ ở đáy lăng kính"], "Ánh sáng trắng vốn đã là hỗn hợp nhiều màu."],
      ["Màu nào bị lệch nhiều nhất?", ["Tím", "Đỏ", "Vàng", "Lục"], "Với màu tím, chiết suất của thuỷ tinh lớn nhất."],
      ["Chiếu ánh sáng trắng vào tờ giấy đỏ, ta thấy giấy màu đỏ vì sao?", ["Giấy phản xạ ánh sáng đỏ, hấp thụ phần lớn màu khác", "Giấy hấp thụ ánh sáng đỏ", "Giấy tự phát ánh sáng đỏ", "Mắt chỉ nhìn được màu đỏ"], "Chiếu ánh sáng xanh lam vào thì tờ giấy đó trông gần như đen."],
    ],
    thaukinh: [
      ["Tia sáng song song với trục chính qua thấu kính hội tụ thì đi thế nào?", ["Qua tiêu điểm chính", "Truyền thẳng", "Quay ngược lại", "Song song với trục chính"], "Còn tia qua quang tâm O thì truyền thẳng."],
      ["Vật đặt trong khoảng tiêu cự của thấu kính hội tụ cho ảnh gì?", ["Ảnh ảo, cùng chiều, lớn hơn vật", "Ảnh thật, ngược chiều", "Ảnh ảo, nhỏ hơn vật", "Không có ảnh"], "Đó là cách dùng kính lúp."],
      [R`$f = 10$ cm, vật cách kính 30 cm. Ảnh cách kính bao nhiêu?`, ["15 cm", "20 cm", "30 cm", "7,5 cm"], R`$\dfrac{1}{d'} = \dfrac{1}{10} - \dfrac{1}{30} = \dfrac{1}{15}$.`],
    ],
    machdien: [
      ["Hai điện trở 3 Ω và 6 Ω mắc song song. Điện trở tương đương là bao nhiêu?", ["2 Ω", "9 Ω", "4,5 Ω", "18 Ω"], R`$\dfrac{3 \cdot 6}{3 + 6} = 2$. Luôn nhỏ hơn từng điện trở thành phần.`],
      ["Trong đoạn mạch nối tiếp, đại lượng nào bằng nhau ở mọi điện trở?", ["Cường độ dòng điện", "Hiệu điện thế", "Công suất", "Nhiệt lượng"], "Chỉ có một đường cho dòng điện đi qua."],
      ["Đồ điện trong nhà mắc song song để làm gì?", ["Dùng độc lập và đều nhận đủ 220 V", "Để giảm hiệu điện thế", "Để dòng điện qua mọi đồ dùng bằng nhau", "Để tiết kiệm dây"], "Tắt một đèn thì các đồ khác vẫn chạy."],
    ],
    mayphat9: [
      ["Dòng điện cảm ứng xuất hiện trong khung dây kín khi nào?", ["Số đường sức từ qua khung thay đổi", "Khung đứng yên trong từ trường không đổi", "Có nam châm đặt gần", "Khung làm bằng đồng"], "Để yên thì dù nam châm mạnh mấy cũng không có dòng điện."],
      ["Quay khung đều trong từ trường thì dòng điện tạo ra là gì?", ["Dòng điện xoay chiều", "Dòng điện một chiều không đổi", "Không có dòng điện", "Tia lửa điện"], "Số đường sức qua khung lúc tăng lúc giảm nên chiều dòng điện luân phiên thay đổi."],
      ["Quay khung nhanh gấp đôi thì sao?", ["Tần số gấp đôi, điện áp cực đại cũng lớn hơn", "Không có gì thay đổi", "Dòng điện thành một chiều", "Tần số giảm một nửa"], "Đường sức qua khung thay đổi nhanh hơn."],
    ],
    laimendel: [
      [R`Lai $Aa \times Aa$, tỉ lệ kiểu gene ở đời con là gì?`, [R`$1AA : 2Aa : 1aa$`, R`$3AA : 1aa$`, R`$1AA : 1aa$`, R`$1Aa : 1aa$`], "Kiểu hình thì 3 trội : 1 lặn."],
      ["Phép lai phân tích là lai cá thể trội với cá thể nào?", ["Cá thể mang tính trạng lặn", "Cá thể trội thuần chủng", "Cá thể có cùng kiểu gene", "Chính nó"], "Nhìn đời con là biết cá thể trội thuần chủng hay không."],
      ["Bố mẹ đều hoa tím mà có con hoa trắng. Kiểu gene bố mẹ là gì?", [R`$Aa$ và $Aa$`, R`$AA$ và $AA$`, R`$AA$ và $Aa$`, R`$AA$ và $aa$`], R`Con $aa$ phải nhận một $a$ từ mỗi bên.`],
    ],
    adn9: [
      ["Theo nguyên tắc bổ sung, A liên kết với gì?", ["T", "G", "C", "A"], "A với T bằng 2 liên kết hydrogen, G với C bằng 3 liên kết hydrogen."],
      ["Một mạch DNA là A T G C C A. Mạch bổ sung là gì?", ["T A C G G T", "A T G C C A", "U A C G G U", "T A G C C T"], "U chỉ có ở RNA."],
      ["Từ 1 phân tử DNA nhân đôi 3 lần thì có bao nhiêu phân tử?", ["8", "3", "6", "9"], R`$2^3 = 8$. Mỗi phân tử con có một mạch cũ, một mạch mới.`],
    ],
    huuco9: [
      ["Trong hợp chất hữu cơ, carbon luôn có hoá trị mấy?", ["IV", "II", "III", "VI"], "Mỗi C có 4 liên kết, tính cả liên kết đôi là hai."],
      ["Chất nào làm mất màu nước bromine?", [R`Ethylene $\ce{C2H4}$`, R`Methane $\ce{CH4}$`, R`Ethane $\ce{C2H6}$`, "Nước cất"], "Phân tử ethylene có liên kết đôi, một liên kết kém bền dễ đứt để cộng bromine."],
      ["Nhóm nào làm nên tính acid của acetic acid?", [R`$\ce{-COOH}$`, R`$\ce{-OH}$`, R`$\ce{-CH3}$`, R`$\ce{-CH2-}$`], R`Ethylic alcohol có nhóm $\ce{-OH}$ nhưng không có tính acid như vậy.`],
    ],
    nguyenphan9: [
      ["Một tế bào 2n nguyên phân một lần cho ra gì?", ["2 tế bào con, mỗi tế bào 2n", "4 tế bào con, mỗi tế bào n", "2 tế bào con, mỗi tế bào n", "4 tế bào con, mỗi tế bào 2n"], "Bộ nhiễm sắc thể được giữ nguyên."],
      ["Giảm phân có mấy lần nhân đôi DNA và mấy lần phân bào?", ["1 lần nhân đôi, 2 lần phân bào", "2 lần nhân đôi, 2 lần phân bào", "1 lần nhân đôi, 1 lần phân bào", "2 lần nhân đôi, 1 lần phân bào"], "Vì thế số nhiễm sắc thể giảm một nửa, tạo ra 4 tế bào n."],
      ["Người có 2n = 46. Tinh trùng hoặc trứng có bao nhiêu nhiễm sắc thể?", ["23", "46", "92", "22"], "Khi thụ tinh, 23 + 23 lại thành 46."],
    ],
  };
  // ----- Giao diện: từng câu một, chọn là biết đúng sai và xem lời giải thích ngay -----
  const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.4 3.4L13 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function mount(el, id) {
    const list = Q[id]; if (!list) return;
    const T = window.FIGKIT.T; let i = 0, right = 0, order = [];
    el.innerHTML = '<div class="sq"><div class="sq-h"><h3>Câu hỏi nhanh</h3><span class="small muted sq-n" aria-live="polite"></span></div><div class="sq-b"></div></div>';
    const n = el.querySelector(".sq-n"), b = el.querySelector(".sq-b");
    const ask = () => {
      const [q, opts] = list[i]; order = shuffle(opts.map((_, k) => k));
      n.textContent = `Câu ${i + 1}/${list.length}`;
      b.innerHTML = `<p class="sq-q" tabindex="-1">${T(q)}</p><div class="choices">${order.map((k, j) => `<button type="button" class="choice" data-k="${k}"><span class="L">${"ABCD"[j]}</span><span>${T(opts[k])}</span></button>`).join("")}</div><div class="sq-e" role="status"></div>`;
    };
    const end = () => {
      n.textContent = "";
      b.innerHTML = `<p class="sq-q" tabindex="-1">Bạn đúng ${right}/${list.length} câu.${right < list.length ? " Kéo lại hình phía trên để kiểm tra chỗ còn sai." : ""}</p><button type="button" class="btn sm white" data-go="0">Làm lại</button>`;
    };
    el.addEventListener("click", (e) => {
      const go = e.target.closest("[data-go]"), c = e.target.closest(".choice");
      if (go) { i = +go.dataset.go; if (i === 0) right = 0; if (i < list.length) ask(); else end(); b.querySelector(".sq-q").focus({ preventScroll: true }); return; }
      if (!c || c.disabled) return;
      const ok = c.dataset.k === "0"; if (ok) right++;
      b.querySelectorAll(".choice").forEach((x) => { x.disabled = true; if (x.dataset.k === "0") x.classList.add("right"); });
      if (!ok) c.classList.add("wrong");
      b.querySelector(".sq-e").innerHTML = `<p>${ok ? `<b class="ok">${TICK}Đúng rồi.</b>` : '<b class="no">Chưa đúng.</b>'} ${T(list[i][2])}</p><button type="button" class="btn sm" data-go="${i + 1}">${i + 1 < list.length ? "Câu tiếp theo" : "Xem kết quả"}</button>`;
    });
    ask();
  }
  window.SIMQUIZ = { data: Q, mount };
})();
