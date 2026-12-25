// Mức độ câu hỏi: bốn mức theo cách chia của Bộ GDĐT (nhận biết, thông hiểu, vận dụng và vận dụng cao), lưu ở trường level 1–4.
// Tiêu chí từng mức và văn bản của Bộ: mục "Mức độ câu hỏi" trong README.md. Bản dùng ở trình duyệt: MUC trong public/js/app.js.
export const LEVELS = ["", "nhận biết", "thông hiểu", "vận dụng", "vận dụng cao"];
export const LEVEL_GUIDE = ["",
  "chỉ cần nhận ra, nhắc lại định nghĩa, công thức, tính chất, đọc thẳng từ hình, bảng, hoặc thay số một bước vào công thức",
  "hiểu kiến thức và làm đúng cách làm mẫu trong SGK, vài bước quen thuộc; bài thực tế dịch thẳng từng câu thành phép tính hay phương trình vẫn thuộc mức này",
  "phải kết hợp từ hai kiến thức trở lên, nhiều bước, hoặc tự lập mô hình cho một tình huống mới",
  "tình huống lạ hoặc phức hợp, phải tự tìm ra ý tưởng giải (bài tối ưu, bài nhiều giai đoạn, bài hình cần dựng thêm), học sinh khá giỏi mới làm được"];

// Dữ liệu trong KV lưu trước 25/12/2026 chỉ có difficulty 1–3 (tên cũ: Cơ bản, Vận dụng, Nâng cao). So với bốn mức, tên cũ gọi cao hơn một bậc nên giữ nguyên con số.
// Trả về 0 khi chưa biết mức (câu lấy từ đề gõ sẵn).
export function levelOf(q) {
  const l = Math.round(+q?.level), d = Math.round(+q?.difficulty);
  return l >= 1 && l <= 4 ? l : d >= 1 && d <= 3 && !String(q.id || "").startsWith("ex_") ? d : 0;
}
