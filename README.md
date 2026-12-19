# Dạy Tốt – Web gia sư Toán 9

Web gia sư cho giáo viên và học sinh lớp 9, chạy trên **Cloudflare Pages** (miễn phí), dùng **Gemini** để chấm bài, giải thích, tạo bài tập.

## Tính năng

**Giáo viên**
- Quản lý học sinh: thêm/sửa/xoá, mỗi em có một mã đăng nhập riêng; xem XP, chuỗi ngày học, số câu luyện tập.
- Giao bài: chọn câu từ kho (lọc theo chủ đề, mức độ, dạng), chọn ngẫu nhiên, hoặc để AI tạo; đặt hạn nộp.
- Theo dõi: bảng ai đã làm / chưa làm / quá hạn, điểm từng bài.
- Chấm bài: Gemini chấm sơ bộ (cho điểm từng phần, đọc được ảnh bài viết tay); giáo viên sửa điểm, nhận xét, cho làm lại.
- Kho bài tập ~900 câu trích từ các đề cương, đề thi và SGK Toán 9 Kết nối tri thức (công thức LaTeX). Sửa được đáp án/lời giải.
- Tạo bài bằng AI theo chủ đề, mức độ; trợ lý AI soạn đề, giáo án, nhận xét.

**Học sinh**
- Làm bài được giao: trắc nghiệm, tự luận (gõ hoặc chụp ảnh), xin gợi ý, tự lưu nháp; xem kết quả, lời giải, nhờ AI giải thích chỗ sai.
- Luyện tập không giới hạn theo chủ đề, “bài tương tự” do AI tạo.
- Gia sư AI trò chuyện (gợi mở kiểu Socrates, gửi được ảnh đề bài).
- Sổ tay công thức Toán 9 và 8 mô phỏng tương tác (parabol, hệ phương trình, lượng giác, cung tròn, góc nội tiếp, xác suất, hình khối, căn bậc hai).
- Tạo hứng thú: XP, cấp độ, chuỗi ngày học 🔥, huy hiệu, bảng xếp hạng, pháo hoa khi làm tốt.

## Cấu trúc

```
public/            giao diện (HTML/CSS/JS thuần, không cần build)
functions/api/     API chạy trên Cloudflare Pages Functions
functions/_data/   kho bài tập (bank.js, tự sinh)
scripts/           công cụ trích bài từ PDF bằng Gemini
```

## Triển khai trên Cloudflare Pages

1. Tạo dự án Pages nối với repo này. Build command: *(để trống)*. Build output directory: `public`.
2. Tạo một **KV namespace** (vd `giasu-db`), rồi vào *Settings → Bindings* thêm KV binding tên **`DB`** trỏ tới namespace đó.
3. Vào *Settings → Variables and Secrets* thêm secret **`GEMINI_API_KEY`** = key Gemini (lấy ở https://aistudio.google.com/apikey). **Không** ghi key vào code.
4. (Tuỳ chọn) biến `GEMINI_MODEL` để chọn model ưu tiên. Mặc định dùng `gemini-3.5-flash-lite`, tự chuyển model khác khi quá tải.
5. Deploy lại. Lần đầu mở web, chọn **Giáo viên** để đặt mật khẩu giáo viên.

## Chạy trên máy

```bash
npm install
echo "GEMINI_API_KEY=..." > .dev.vars   # file này đã được .gitignore
npm run dev                              # http://localhost:8788
```

## Thêm bài vào kho từ PDF

```bash
GEMINI_API_KEY=... python3 scripts/extract_pdf.py de.pdf bank_raw/de.json "Tên nguồn"   # nên cắt PDF ~6 trang/lần
python3 scripts/build_bank.py bank_raw
```

Lưu ý: đáp án trong kho do Gemini trích và tự giải nên có thể có chỗ sai; giáo viên sửa được trong trang Kho bài tập. Gói miễn phí của Gemini có giới hạn số lượt mỗi ngày.
