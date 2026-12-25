# Dữ liệu môn Khoa học tự nhiên 6–9 (Kết nối tri thức)

Sửa file `.txt` ở đây, rồi chạy `python3 scripts/build_khtn.py`. Đừng sửa các file sinh ra (`public/kt/khtn/*.json`, `functions/_data/bank_khtn.js`, `functions/_data/exams_khtn.js`).

Muốn in lại PDF trong thư viện (`public/tl/khtn/<lớp>/`): chạy web ở máy (`npm run dev`) rồi `node scripts/khtn_pdf.mjs`.

Công thức viết trong `$...$` (KaTeX), chất và phản ứng viết `$\ce{2H2 + O2 -> 2H2O}$`. Tên chương phải trùng `functions/_grades.js`.

## Kiến thức và câu hỏi: `6a.txt` … `9b.txt`

```
@@ Tên chương
@ 5 | Tên bài
- một ý cần nhớ (**in đậm** được)
* Tên công thức :: $W = \dfrac{1}{2}mv^2$
~ ví dụ
! chỗ dễ nhầm
?1 câu trắc nghiệm mức 1 (nhận biết), ?2 thông hiểu, ?3 vận dụng, ?4 vận dụng cao (tiêu chí từng mức ở README.md của web)
+ phương án đúng
- phương án sai (đủ ba dòng)
= lời giải ngắn
#2 câu tự luận mức 2
= đáp án
== lời giải, viết được nhiều dòng
```

Thứ tự A, B, C, D xếp theo nội dung câu nên build lại không đổi đáp án.

## Cách làm bài: `cach-lam/6.txt` … `cach-lam/9.txt`

Các dạng bài, bước làm, ví dụ có lời giải và mẹo của từng bài, ghép vào bài cùng số khi build. Bài nào cũng phải có ít nhất một dạng.

```
@ 5
& Tên dạng bài
> một bước làm
: đề của ví dụ
= lời giải, viết được nhiều dòng
=? 0.5 * 2 * 3**2 == 9        Python phải ra đúng; để máy tính lại đáp số, không hiện trên web
% mẹo làm bài
! chỗ hay nhầm
```

## Đề: `de/6.txt` … `de/9.txt`

Mã đề: `k6ck2` là đề số 1, `k6ck2b`, `k6ck2c` là đề số 2, 3 cùng loại; `k6hsg1`, `k6hsg2`… là đề học sinh giỏi tự soạn, web xếp thành nhóm riêng. Sửa đề xong chạy lại `scripts/build_khtn.py` rồi `scripts/khtn_pdf.mjs`.

```
%% k9gk1 | 9 | Tiêu đề đề | 60
% I. Trắc nghiệm (4,0 điểm) | 0.25
? câu trắc nghiệm, các dòng sau như trên
% II. Tự luận (6,0 điểm)
#1.5 câu tự luận 1,5 điểm
a) ý nhỏ | 0.5
= đáp án
== lời giải
```

## Đối chiếu với SGK

`sgk.json` ghi link bản đọc trực tuyến của NXB Giáo dục Việt Nam và trang bắt đầu của từng bài (trang có khung "Mục tiêu" của bài; mục lục SGK KHTN 9 ghi bài 35 và 39 sớm hơn một trang).
Script build ghi trang này vào mỗi bài (`p`) và số chương đúng như SGK (`no`): KHTN 7, 8, 9 có bài mở đầu đứng trước chương I, nên bài mở đầu mang số 0 và không hiện số chương.
Trang web chỉ dẫn link tới sách, không chép lại sách.
