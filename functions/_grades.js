// Các khối lớp 6–9: chủ đề theo SGK Kết nối tri thức với cuộc sống. Dùng chung cho server và trang (qua /api/grades).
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
export const gradeOf = (x) => (GRADES[+x] ? +x : 9);
// Khối của học sinh: trường grade, nếu chưa có thì đoán từ tên lớp (vd "7A2" → 7), mặc định 9.
export const studentGrade = (s) => (s && GRADES[+s.grade] ? +s.grade : gradeOf(String(s?.className || "").match(/[6-9]/)?.[0]));
