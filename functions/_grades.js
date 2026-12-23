// Các khối lớp 6–9, môn Toán: chủ đề theo SGK Kết nối tri thức với cuộc sống. Dùng chung cho server và trang (qua /api/grades).
export const GRADES = {
  6: { name: "Lớp 6", icon: "🌱", color: "#10b981", tagline: "Số tự nhiên, phân số, số thập phân và những hình học đầu tiên",
    topics: ["Tập hợp các số tự nhiên", "Tính chia hết trong tập hợp các số tự nhiên", "Số nguyên", "Một số hình phẳng trong thực tiễn", "Tính đối xứng của hình phẳng trong tự nhiên", "Phân số", "Số thập phân", "Những hình hình học cơ bản", "Dữ liệu và xác suất thực nghiệm", "Khác"] },
  7: { name: "Lớp 7", icon: "🌿", color: "#0ea5e9", tagline: "Số hữu tỉ, số thực, tam giác bằng nhau, đa thức một biến",
    topics: ["Số hữu tỉ", "Số thực", "Góc và đường thẳng song song", "Tam giác bằng nhau", "Thu thập và biểu diễn dữ liệu", "Tỉ lệ thức và đại lượng tỉ lệ", "Biểu thức đại số và đa thức một biến", "Làm quen với biến cố và xác suất của biến cố", "Quan hệ giữa các yếu tố trong một tam giác", "Hình hộp chữ nhật, hình lập phương, lăng trụ đứng", "Khác"] },
  8: { name: "Lớp 8", icon: "🌳", color: "#f59e0b", tagline: "Đa thức, hằng đẳng thức, định lí Thalès, tam giác đồng dạng",
    topics: ["Đa thức", "Hằng đẳng thức đáng nhớ và ứng dụng", "Tứ giác", "Định lí Thalès", "Dữ liệu và biểu đồ", "Phân thức đại số", "Phương trình bậc nhất và hàm số bậc nhất", "Mở đầu về tính xác suất của biến cố", "Tam giác đồng dạng", "Hình chóp tam giác đều, hình chóp tứ giác đều", "Khác"] },
  9: { name: "Lớp 9", icon: "🎓", color: "#6366f1", tagline: "Hệ phương trình, căn thức, đường tròn, phương trình bậc hai, ôn thi vào 10",
    topics: ["Phương trình và hệ phương trình bậc nhất hai ẩn", "Phương trình và bất phương trình bậc nhất một ẩn", "Căn bậc hai và căn bậc ba", "Hệ thức lượng trong tam giác vuông", "Đường tròn", "Hàm số y = ax² và phương trình bậc hai", "Tần số và tần số tương đối", "Xác suất", "Đường tròn ngoại tiếp và nội tiếp", "Đa giác đều và phép quay", "Hình trụ, hình nón, hình cầu", "Khác"] },
};
// Môn Khoa học tự nhiên: mỗi chương là một chủ đề (khớp public/kt/khtn/<lớp>.json, scripts/check_math.mjs kiểm tra)
export const KHTN = {
  6: { name: "Lớp 6", color: "#10b981", tagline: "Chất, tế bào, đa dạng sinh vật, lực, năng lượng và bầu trời",
    topics: ["Mở đầu về Khoa học tự nhiên", "Chất quanh ta", "Một số vật liệu, nguyên liệu, nhiên liệu, lương thực, thực phẩm", "Hỗn hợp. Tách chất ra khỏi hỗn hợp", "Tế bào", "Từ tế bào đến cơ thể", "Đa dạng thế giới sống", "Lực trong đời sống", "Năng lượng", "Trái Đất và bầu trời", "Khác"] },
  7: { name: "Lớp 7", color: "#0ea5e9", tagline: "Nguyên tử, liên kết hoá học, tốc độ, âm, ánh sáng, trao đổi chất",
    topics: ["Mở đầu", "Nguyên tử. Sơ lược về bảng tuần hoàn các nguyên tố hoá học", "Phân tử. Liên kết hoá học", "Tốc độ", "Âm thanh", "Ánh sáng", "Từ", "Trao đổi chất và chuyển hoá năng lượng ở sinh vật", "Cảm ứng ở sinh vật", "Sinh trưởng và phát triển ở sinh vật", "Sinh sản ở sinh vật", "Khác"] },
  8: { name: "Lớp 8", color: "#f59e0b", tagline: "Phản ứng hoá học, acid, base, áp suất, điện, nhiệt, cơ thể người",
    topics: ["Mở đầu", "Phản ứng hoá học", "Một số hợp chất thông dụng", "Khối lượng riêng và áp suất", "Tác dụng làm quay của lực", "Điện", "Nhiệt", "Sinh học cơ thể người", "Sinh vật và môi trường", "Khác"] },
  9: { name: "Lớp 9", color: "#6366f1", tagline: "Cơ năng, thấu kính, định luật Ohm, kim loại, chất hữu cơ, di truyền",
    topics: ["Mở đầu", "Năng lượng cơ học", "Ánh sáng", "Điện", "Điện từ", "Năng lượng với cuộc sống", "Kim loại. Sự khác nhau cơ bản giữa phi kim và kim loại", "Giới thiệu về chất hữu cơ. Hydrocarbon và nguồn nhiên liệu", "Ethylic alcohol và acetic acid", "Lipid. Carbohydrate. Protein. Polymer", "Khai thác tài nguyên từ vỏ Trái Đất", "Di truyền học Mendel. Cơ sở phân tử của hiện tượng di truyền", "Di truyền nhiễm sắc thể", "Di truyền học với con người và đời sống", "Tiến hoá", "Khác"] },
};
// Môn học: câu hỏi, đề, bài giao có trường subj ("khtn"); không có trường này là Toán.
export const SUBJECTS = { toan: { name: "Toán", grades: GRADES }, khtn: { name: "Khoa học tự nhiên", grades: KHTN } };
// Môn của một câu hỏi, đề, bài giao (đọc trường subj) hoặc của chuỗi "toan"/"khtn"; dữ liệu cũ không có subj là môn Toán.
export const subjOf = (x) => ((x && typeof x === "object" ? x.subj : x) === "khtn" ? "khtn" : "toan");
export const topicsOf = (subj, grade) => SUBJECTS[subjOf(subj)].grades[gradeOf(grade)].topics;
export const gradeOf = (x) => (GRADES[+x] ? +x : 9);
// Khối của học sinh: trường grade, nếu chưa có thì đoán từ tên lớp (vd "7A2" → 7), mặc định 9.
export const studentGrade = (s) => (s && GRADES[+s.grade] ? +s.grade : gradeOf(String(s?.className || "").match(/[6-9]/)?.[0]));
