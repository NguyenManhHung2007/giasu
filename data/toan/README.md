# Kiến thức từng bài môn Toán lớp 6–12 (Kết nối tri thức)

Sửa file `.txt` ở đây, rồi chạy `pip install sympy` (một lần) và `python3 scripts/build_toan.py [lớp ...]`. Đừng sửa file sinh ra `public/kt/toan/*.json`.

Mỗi lớp có hai file: `9a.txt` (tập một), `9b.txt` (tập hai). Đủ 230 bài theo đúng số bài và tên bài trong SGK. Script dừng lại nếu thiếu bài, thiếu kiến thức hoặc dạng bài, sai tên hình, hoặc một đáp số tính lại không khớp.

```
@@ Tên chương trong SGK | chủ đề luyện tập (ghi khi khác tên chương, xem functions/_grades.js)
@ 7 | Tên bài | chủ đề luyện tập riêng của bài (ít khi cần)
- một ý cần nhớ (**in đậm** được, công thức viết trong $...$)
* Tên công thức :: $\sqrt{A^2} = |A|$
[ tên hình | chú thích          hình vẽ ở scripts/toan_figs.py
& Tên dạng bài
> một bước làm (nhiều dòng thì thành danh sách đánh số)
: đề của ví dụ
= lời giải, viết được nhiều dòng
=? 3**2 + 4**2 == 5**2          Python/sympy phải ra đúng; để máy tính lại đáp số, không hiện trên web
! chỗ hay nhầm
% mẹo làm bài
^ id mô phỏng, id khác          nút mở mô phỏng của bài (id trong public/js/*sims*.js)
```

Công thức dài thì ngăn bằng `; ` và mở `$` mới (`$...$; $\ ...$`) để điện thoại xuống dòng giữa hai công thức.

Môn KHTN dùng chung cách viết này cho phần cách làm bài: `data/khtn/cach-lam/`.
