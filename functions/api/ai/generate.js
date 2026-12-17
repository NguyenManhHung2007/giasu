import { json, bad, readBody, getSession, gemini, TUTOR_STYLE } from "../../_lib.js";
import { allQuestions } from "../bank.js";

export const TOPICS = ["Phương trình và hệ phương trình bậc nhất hai ẩn","Phương trình và bất phương trình bậc nhất một ẩn","Căn bậc hai và căn bậc ba","Hệ thức lượng trong tam giác vuông","Đường tròn","Hàm số y = ax² và phương trình bậc hai","Tần số và tần số tương đối","Xác suất","Đường tròn ngoại tiếp và nội tiếp","Đa giác đều và phép quay","Hình trụ, hình nón, hình cầu","Khác"];

// Tạo bài tập mới bằng Gemini, bám theo các bài trong kho làm mẫu.
export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  const count = Math.max(1, Math.min(sess.role === "teacher" ? 10 : 3, +b.count || 3));
  const topic = TOPICS.includes(b.topic) ? b.topic : TOPICS[0];
  const difficulty = Math.max(1, Math.min(3, +b.difficulty || 2));
  const type = b.type === "trac_nghiem" ? "trac_nghiem" : b.type === "tu_luan" ? "tu_luan" : "tron";
  const samples = (await allQuestions(env)).filter((q) => q.topic === topic && !q.hasFigure).sort(() => Math.random() - 0.5).slice(0, 5);
  const prompt = `Tạo ${count} bài tập Toán 9 MỚI, chủ đề "${topic}", mức độ ${["", "nhận biết/thông hiểu", "vận dụng", "vận dụng cao"][difficulty]}, ` +
    `loại: ${type === "tron" ? "trộn trắc nghiệm 4 phương án và tự luận" : type === "trac_nghiem" ? "trắc nghiệm 4 phương án" : "tự luận"}. ` +
    `${b.extra ? "Yêu cầu thêm của giáo viên: " + String(b.extra).slice(0, 500) + ". " : ""}` +
    `Bám sát chương trình SGK Kết nối tri thức và phong cách đề kiểm tra TP.HCM. Ưu tiên bài gắn thực tế. Không cần hình vẽ (mô tả bằng lời nếu cần). ` +
    `Số liệu phải đẹp, đáp án phải chính xác: hãy giải nháp và kiểm tra kỹ TRƯỚC khi viết, chỉ ghi lời giải cuối cùng gọn gàng, tuyệt đối không ghi suy nghĩ nháp hay câu kiểu "chờ chút", "sửa lại". ` +
    `Với trắc nghiệm: choices là 4 phương án không có chữ "A." đầu, đúng 1 phương án đúng, answer là A/B/C/D. ` +
    `MỌI công thức (kể cả trong choices) phải đặt trong $...$; dùng đúng một dấu \\ trước lệnh LaTeX (vd \\frac, \\begin{cases}), xuống dòng trong hệ dùng \\\\.\n\n` +
    `Một vài bài mẫu từ đề cương của các trường:\n${samples.map((q, i) => `${i + 1}. ${q.question}`).join("\n")}`;
  try {
    const items = await gemini(env, {
      system: TUTOR_STYLE, prompt, temperature: 0.8, maxTokens: 8192,
      schema: { type: "ARRAY", items: { type: "OBJECT", properties: {
        question: { type: "STRING" }, type: { type: "STRING", enum: ["tu_luan", "trac_nghiem"] }, choices: { type: "ARRAY", items: { type: "STRING" } },
        answer: { type: "STRING" }, solution: { type: "STRING" } }, required: ["question", "type", "choices", "answer", "solution"] } },
    });
    return json(items.map((q, i) => ({ ...q, id: "g_" + Date.now().toString(36) + i, topic, difficulty, hasFigure: false, source: "Gemini tạo" })));
  } catch (e) {
    return bad(e.message, 502);
  }
}
