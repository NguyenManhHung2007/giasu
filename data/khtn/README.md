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
?1 câu trắc nghiệm mức 1 (nhận biết), ?2 thông hiểu, ?3 vận dụng
+ phương án đúng
- phương án sai (đủ ba dòng)
= lời giải ngắn
#2 câu tự luận mức 2
= đáp án
== lời giải, viết được nhiều dòng
```

Thứ tự A, B, C, D xếp theo nội dung câu nên build lại không đổi đáp án.

## Đề: `de/6.txt` … `de/9.txt`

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
