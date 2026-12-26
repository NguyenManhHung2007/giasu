# Dạy Tốt – Web gia sư Toán 6–12 và Khoa học tự nhiên 6–9

Web gia sư cho giáo viên và học sinh lớp 6 đến 12, chạy trên **Cloudflare Pages** (miễn phí), dùng **Gemini** để chấm bài, giải thích, tạo bài tập.

## Hai môn: Toán và Khoa học tự nhiên

- Nút đổi môn ở thanh bên (máy tính) và thanh trên (điện thoại). Kho bài, luyện tập, đề, sổ công thức, mô phỏng, thư viện, gia sư AI đều theo môn đang chọn. Dữ liệu cũ không ghi môn được hiểu là Toán.
- KHTN soạn theo mục lục SGK Kết nối tri thức với cuộc sống: 195 bài có kiến thức, các dạng bài kèm lời giải mẫu và câu tự kiểm tra (`#/khtn/<lớp>/<bài>`), 575 câu trong kho, 24 đề (18 đề giữa kì, cuối kì và 6 đề học sinh giỏi lớp 6, 7 tự soạn), 29 mô phỏng (`khtnsims.js`, `sims3d_khtn.js`). Nguồn và cách sửa: `data/khtn/README.md`.
- Thư viện KHTN ở `public/tl/khtn/<lớp>/`: file tự soạn (dòng `"w":1` trong `index.json`, sinh bằng `scripts/khtn_pdf.mjs`) và 412 đề, tài liệu lấy về: đề giữa kì, cuối kì, đề cương của các trường, đề học sinh giỏi, đề vào lớp 10 (chung, chuyên, thi thử).
- Danh sách chương của cả hai môn ở `functions/_grades.js`.

## Kiến thức

- Đủ 425 bài theo SGK Kết nối tri thức: 230 bài Toán lớp 6 đến 12 (`#/lop/<lớp>/<bài>`), 195 bài KHTN lớp 6 đến 9 (`#/khtn/<lớp>/<bài>`). Mỗi bài có kiến thức cần nhớ, công thức, hình vẽ (Toán), các dạng bài với bước làm và ví dụ giải mẫu, chỗ hay nhầm, mẹo làm bài. Xem được khi chưa đăng nhập, in được.
- Nút **Kiến thức** nằm dưới mỗi câu khi luyện tập, làm bài thầy cô giao, luyện đề và xem lại kết quả. Khung mở ngay trong trang nên không bị tính là rời trang. Câu có ghi số bài thì mở đúng bài đó, câu khác thì chọn bài có lời văn gần nhất (`ktFor` trong `public/js/kienthuc.js`), học sinh đổi bài ở đầu khung được.
- Nguồn: `data/toan/*.txt` (cách viết: `data/toan/README.md`), `data/khtn/*.txt` và `data/khtn/cach-lam/*.txt`. Sửa xong chạy `python3 scripts/build_toan.py`, `python3 scripts/build_khtn.py` (cần `pip install sympy`): script tính lại đáp số các ví dụ, sai một chỗ là dừng.

## Toán cấp 3 (lớp 10, 11, 12)

- Chỉ có môn Toán. Ngoài trắc nghiệm và tự luận còn hai dạng của đề tốt nghiệp THPT từ năm 2025: `dung_sai` (đáp án 4 ký tự, vd `DSSD`; đúng 1, 2, 3, 4 ý được 0,1; 0,25; 0,5; 1 điểm) và `tra_loi_ngan` (đáp án là một số, vd `2,5`). Luật chấm ở `functions/_qtype.js`, giao diện ở `public/js/qtypes.js`.
- Kho câu và đề luyện nằm ở `data/thpt/*.py`. Mỗi câu có đoạn tính lại đáp số bằng sympy, sai một câu là dừng build. Sinh lại dữ liệu: `pip install sympy && python3 scripts/build_thpt.py`.
- `functions/_mix.js` ghép đề mới từ kho câu theo cấu trúc 12 trắc nghiệm, 4 đúng/sai, 6 trả lời ngắn (id dạng `mix-tn-<seed>`, cùng seed ra cùng đề). Câu thêm sau có `v` (đợt kho câu): thêm câu mới thì tăng `v` và chữ số đầu của seed ở `public/js/exams.js` để đề đã giao trước đó không đổi.
- Đề thi tốt nghiệp của Bộ (tham khảo 2025, mã 0123 năm 2025, mã 0101 và 0102 năm 2026) gõ lại kèm lời giải ở `data/thpt/debo.py`.
- Đề khảo sát, thi thử của các sở (Hà Nội 2025 và 2026, Quảng Ninh, Tuyên Quang, Vĩnh Long, liên trường Nghệ An 2026) ở `data/thpt/deso.py`, cùng cách kiểm tra đáp số.
- Sổ lỗi sai (mọi khối, mọi môn): câu làm chưa đúng khi luyện tập, luyện đề, làm bài được giao tự vào sổ, xem `functions/_wrong.js`; lưu chung trong `stats:<id>` nên không tốn thêm lượt ghi KV. Kiểm tra: `node scripts/test_wrong.mjs`.
- Đếm ngược ngày thi tốt nghiệp THPT: `EXAM_DAY` trong `public/js/grades.js`. Bộ mới dự kiến 11–12/6/2027, có lịch chính thức khác thì sửa ở đó.
- Thư viện `public/tl/10`, `11`, `12`: file tự soạn (dòng `"w":1`, sinh bằng `scripts/thpt_pdf.mjs`: sổ công thức, chuyên đề từng chương, đề cương, đề giữa kì, cuối kì, luyện thi, đều có lời giải) và đề thi thử, khảo sát của các sở, các trường.
- 22 mô phỏng ở `public/js/thptsims.js` và `public/js/sims3d_thpt.js` (11 hình 3D). Hình `orbit: true` trong `thptsims.js` là bản SVG dự phòng khi máy không chạy được WebGL. Sổ công thức ở `public/js/formulas_thpt.js`.
- Gemini luôn phải bật mức suy nghĩ (`level` trong `gemini()` ở `functions/_lib.js`), để mặc định thì model Lite sai nhiều. Câu AI tạo cho học sinh luyện tập và câu cấp 3 được giải lại độc lập, hai lần khác đáp số thì bỏ câu đó.

## Mức độ câu hỏi

Mỗi câu trong kho có `level` 1–4 theo bốn mức của Bộ GDĐT, tính theo sức một học sinh của chính lớp đó. Câu nhiều ý hoặc câu đúng/sai lấy mức của ý khó nhất.

| `level` | Tên | Tiêu chí dùng khi chia |
|---|---|---|
| 1 | Nhận biết | Nhận ra, nhắc lại định nghĩa, công thức, tính chất; đọc thẳng từ hình, bảng; thay số một bước vào công thức quen thuộc |
| 2 | Thông hiểu | Làm đúng cách làm mẫu trong SGK, vài bước quen thuộc. Bài thực tế dịch thẳng từng câu thành phép tính hay phương trình vẫn ở mức này |
| 3 | Vận dụng | Kết hợp từ hai kiến thức, nhiều bước, tự lập mô hình (năng suất, chuyển động, phần trăm, nồng độ), chứng minh hình nhiều bước, tính theo phương trình hoá học có nồng độ, hiệu suất hoặc hỗn hợp |
| 4 | Vận dụng cao | Tình huống lạ hoặc phức hợp, phải tự tìm ra ý tưởng: tối ưu, thẳng hàng, đồng quy, dựng thêm hình, bài nhiều giai đoạn |

- Căn cứ: [Công văn 7991/BGDĐT-GDTrH](https://hoatieu.vn/phap-luat/cong-van-7991-bgddt-gdtrh-2024-kiem-tra-danh-gia-cap-thcs-thpt-227764) (17/12/2024, ma trận đề chia Biết, Hiểu, Vận dụng) và [Công văn 8773/BGDĐT-GDTrH](https://luatvietnam.vn/giao-duc/cong-van-8773-bgddt-gdtrh-244486-d6.html) (30/12/2010, tách vận dụng thành cấp độ thấp và cấp độ cao). Văn bản của Bộ chỉ đặt tên và cách dùng các mức, tiêu chí chi tiết trong bảng là do web tự cụ thể hoá.
- Sửa mức: Toán 9 ở `functions/_data/bank.js`; KHTN là chữ số sau `?`, `#` trong `data/khtn/*.txt`; Toán 10–12 là tham số thứ hai của `tn`, `ds`, `tln` trong `data/thpt/*.py` (rồi build lại). Thầy cô cũng đổi được ngay trên web, nút "Sửa đáp án/lời giải" ở Kho bài tập.
- Máy chủ và lời nhắc cho AI dùng `functions/_level.js`, trình duyệt dùng `MUC` trong `public/js/app.js`. Câu trong các đề gõ sẵn (Luyện đề) chưa chia mức nên không hiện mức.
- Trước 25/12/2026 web dùng `difficulty` 1–3. Mức cũ giữ ở `functions/_data/muc_cu.js` để đề ghép đã giao không đổi thứ tự câu; đừng xoá. Kiểm tra: `node scripts/test_level.mjs`, `node scripts/test_mix.mjs`.

## Tính năng

**Giáo viên**
- Quản lý học sinh: thêm/sửa/xoá, mỗi em có một mã đăng nhập riêng; xem XP, chuỗi ngày học, số câu luyện tập.
- Giao bài: chọn câu từ kho (lọc theo chủ đề, mức độ, dạng), chọn ngẫu nhiên, hoặc để AI tạo; đặt hạn nộp.
- Theo dõi: bảng ai đã làm / chưa làm / quá hạn, điểm từng bài.
- Chấm bài: Gemini chấm sơ bộ (cho điểm từng phần, đọc được ảnh bài viết tay); giáo viên sửa điểm, nhận xét, cho làm lại.
- Chấm chạy nền: học sinh nộp xong là làm việc khác được ngay, có điểm thì web hiện thông báo và trang đang mở tự cập nhật. Bài đang chấm có trường `job` (`functions/_job.js`); phần trình duyệt ở `public/js/chambai.js`. Cloudflare chỉ cho máy chủ chạy thêm 30 giây sau khi học sinh đóng trang, nên lượt chấm bị ngắt thì lần mở web kế tiếp của học sinh hoặc giáo viên sẽ chấm tiếp. Kiểm tra: `node scripts/test_chamnen.mjs`.
- Kho bài tập ~900 câu trích từ các đề cương, đề thi và SGK Toán 9 Kết nối tri thức (công thức LaTeX). Sửa được đáp án/lời giải.
- Tạo bài bằng AI theo chủ đề, mức độ; trợ lý AI soạn đề, giáo án, nhận xét.

**Học sinh**
- Làm bài được giao: trắc nghiệm, tự luận (gõ hoặc chụp ảnh), xin gợi ý, tự lưu nháp; xem kết quả, lời giải, nhờ AI giải thích chỗ sai.
- Luyện tập không giới hạn theo chủ đề, “bài tương tự” do AI tạo.
- Gia sư AI trò chuyện (gợi mở kiểu Socrates, gửi được ảnh đề bài).
- Sổ tay công thức và 91 mô phỏng tương tác lớp 6–12 (62 Toán, 29 KHTN), trong đó 31 hình 3D. Mỗi mô phỏng có thử thách nhiều câu và ba câu hỏi nhanh.
  - Hình phẳng kéo thả (SVG), khung `dragfig.js`: `sims69.js`, `dragsims.js`, `thptsims.js`, `khtnsims.js`; thử thách thêm cho ba file sau nằm ở `thuthach.js`. Kiểm tra: `node scripts/test_dragsims.mjs [id ...]`.
  - Hình 3D (WebGL), khung `fig3d.js`: `sims3d_toan.js`, `sims3d_thpt.js`, `sims3d_khtn.js`. Kiểm tra: `node scripts/test_sims3d.mjs [id ...]`. Thư viện three.js chỉ lấy phần cần dùng, đóng gói sẵn ở `public/vendor/three` và chỉ tải khi mở hình 3D; đóng gói lại bằng `npm i && node scripts/build_three.mjs`.
  - Câu hỏi nhanh: `simquiz.js`, kiểm tra bằng `node scripts/test_simquiz.mjs`.
  - Năm hình ở đầu trang chủ chọn trong danh sách `HERO` của `heroplot.js`. Đường bờ biển trên quả địa cầu: Natural Earth (phạm vi công cộng).
- Tạo hứng thú: XP, cấp độ, chuỗi ngày học 🔥, huy hiệu, bảng xếp hạng, pháo hoa khi làm tốt.

## Tài khoản, đăng ký và quản trị

- **Đăng ký**: học sinh và giáo viên tự tạo tài khoản bằng email (`#/dang-ky`), nhận **mã OTP 6 số** qua email để xác nhận. Có **Quên mật khẩu** (mã OTP), trang **Tài khoản** để đổi mật khẩu, gắn/đổi email. Học sinh vẫn đăng nhập được bằng mã 6 ký tự như cũ.
- **Link mời**: mỗi giáo viên có link `#/dang-ky/hs/<id>`; học sinh đăng ký qua link tự vào danh sách của giáo viên đó.
- **Quản trị** (`#/admin`, chỉ quản trị viên): duyệt/từ chối đăng ký, khoá/mở khoá, đặt lại mật khẩu, đổi vai trò (giáo viên/quản trị viên), đổi giáo viên phụ trách, tạo tài khoản, phân quyền theo vai trò và riêng từng người, bật/tắt đăng ký, nhật ký.
- Tài khoản giáo viên cũ (chỉ có mật khẩu) tự trở thành **quản trị viên**; đăng nhập bằng cách để trống ô email, rồi gắn email ở trang Tài khoản.
- Quyền được kiểm tra ở máy chủ (`functions/api/_middleware.js`). Giáo viên không có quyền “xem của giáo viên khác” chỉ thấy học sinh và bài giao của mình.

### Gửi email mã xác nhận

Cách miễn phí, không cần tên miền: vào **Quản trị → Đăng ký và email**, làm theo 5 bước (dán đoạn Google Apps Script có sẵn vào script.google.com bằng Gmail của thầy cô, triển khai dạng Ứng dụng web, dán link vào web). Gmail thường gửi được 100 thư/ngày. Khi chưa cài, mã vẫn được tạo và hiện ở bảng “Mã xác nhận đang chờ” để quản trị viên đọc cho người dùng.

Cũng có thể cấu hình bằng biến môi trường Cloudflare: `MAIL_WEBHOOK_URL` + `MAIL_WEBHOOK_SECRET` (Apps Script), hoặc `BREVO_API_KEY` + `MAIL_FROM`, hoặc `RESEND_API_KEY` + `MAIL_FROM` (cần tên miền riêng). Tên người gửi đặt ở ô “Tên người gửi” trong trang Quản trị hoặc biến `MAIL_FROM_NAME` (mặc định là tên quản trị viên).

Để thư ít bị Gmail xếp vào Thư rác, thư của web viết như thư cá nhân: tiêu đề thường (không mở đầu bằng con số), không có đường link (link `*.pages.dev` hay bị lọc vì kẻ gian dùng nhiều), có bản chữ thường kèm HTML đơn giản, ký tên người gửi thật. Người nhận bấm “Báo cáo không phải là thư rác” ở thư đầu tiên thì các thư sau vào hộp thư đến.

## Cấu trúc

```
public/            giao diện (HTML/CSS/JS thuần, không cần build)
functions/api/     API chạy trên Cloudflare Pages Functions
functions/_data/   kho bài tập và đề (tự sinh; all.js gộp hai môn)
data/toan/         nguồn kiến thức từng bài Toán 6–12
data/khtn/         nguồn môn KHTN: kiến thức, cách làm bài, câu hỏi, đề
public/kt/         kiến thức từng bài Toán, KHTN (tự sinh)
public/tl/         thư viện PDF (Toán: tl/<lớp>, KHTN: tl/khtn/<lớp>)
scripts/           công cụ trích bài từ PDF bằng Gemini
```

## Triển khai trên Cloudflare Pages

1. Tạo dự án Pages nối với repo này. Build command: *(để trống)*. Build output directory: `public`.
2. Tạo một **KV namespace** (vd `giasu-db`), rồi vào *Settings → Bindings* thêm KV binding tên **`DB`** trỏ tới namespace đó.
3. Vào *Settings → Variables and Secrets* thêm secret **`GEMINI_API_KEY`** = key Gemini (lấy ở https://aistudio.google.com/apikey). **Không** ghi key vào code.
4. (Tuỳ chọn) biến `GEMINI_MODEL` để chọn model ưu tiên. Mặc định (đo 24/12/2026): trò chuyện, gợi ý, giải bài, chấm bài, luyện tập dùng `gemini-3.1-flash-lite` có bật suy nghĩ (`FAST_MODELS`); đọc file đề và soạn câu cho giáo viên lớp 6–9 dùng model mạnh (`STRONG_MODELS`). Model hết lượt, quá tải hoặc trả lời chậm thì tự chuyển sang model khác.
5. Deploy lại. Lần đầu mở web, bấm **Đăng ký → Giáo viên**: tài khoản đầu tiên là quản trị viên.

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
