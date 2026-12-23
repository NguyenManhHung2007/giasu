import { json, bad, readBody, getSession, gemini, tutorStyle, gradeLine, BEST_MODELS, getJSON, putJSON } from "../../_lib.js";
import { GRADES, gradeOf, subjOf, topicsOf } from "../../_grades.js";
import { allQuestions } from "../bank.js";
import { checkQuestions } from "../../_aicheck.js";

export const TOPICS = GRADES[9].topics; // giữ cho mã cũ

// Tạo bài tập mới bằng Gemini, bám theo các bài trong kho làm mẫu.
export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  const count = Math.max(1, Math.min(sess.role === "teacher" ? 10 : 3, +b.count || 3));
  const grade = gradeOf(sess.role === "student" ? sess.grade : b.grade);
  const subj = subjOf(b), khtn = subj === "khtn";
  const topics = topicsOf(subj, grade);
  const topic = topics.includes(b.topic) ? b.topic : topics[Math.floor(Math.random() * (topics.length - 1))];
  const difficulty = Math.max(1, Math.min(3, +b.difficulty || 2));
  const type = b.type === "trac_nghiem" ? "trac_nghiem" : b.type === "tu_luan" ? "tu_luan" : "tron";
  const samples = (await allQuestions(env)).filter((q) => subjOf(q) === subj && (q.grade || 9) === grade && q.topic === topic && !q.hasFigure).sort(() => Math.random() - 0.5).slice(0, 5);
  const prompt = `Tạo ${count} bài tập ${khtn ? "Khoa học tự nhiên" : "Toán"} ${grade} MỚI, chủ đề "${topic}", mức độ ${["", "nhận biết/thông hiểu", "vận dụng", "vận dụng cao"][difficulty]}, ` +
    `loại: ${type === "tron" ? "trộn trắc nghiệm 4 phương án và tự luận" : type === "trac_nghiem" ? "trắc nghiệm 4 phương án" : "tự luận"}. ` +
    `${b.extra ? "Yêu cầu thêm của giáo viên: " + String(b.extra).slice(0, 500) + ". " : ""}` +
    `Bám sát chương trình SGK Kết nối tri thức và phong cách đề kiểm tra của các trường THCS (TP.HCM, Hà Nội và các tỉnh). Ưu tiên bài gắn thực tế. Không cần hình vẽ (mô tả bằng lời nếu cần). ` +
    (khtn ? `Có cả câu giải thích hiện tượng và câu tính toán nếu chủ đề cho phép; hiện tượng, thí nghiệm và số liệu phải đúng thực tế khoa học. ` : "") +
    `Số liệu phải đẹp, đáp án phải chính xác: hãy giải nháp và kiểm tra kỹ TRƯỚC khi viết, chỉ ghi lời giải cuối cùng gọn gàng theo từng bước, không chào hỏi, tuyệt đối không ghi suy nghĩ nháp hay câu kiểu "chờ chút", "sửa lại". Viết lời giải xong rồi mới ghi answer, answer phải khớp kết luận của lời giải. ` +
    `Với trắc nghiệm: choices là 4 phương án không có chữ "A." đầu, đúng 1 phương án đúng, answer là A/B/C/D. ` +
    `MỌI công thức (kể cả trong choices) phải đặt trong $...$; chỉ dùng lệnh LaTeX chuẩn (\\sqrt cho căn, \\approx cho xấp xỉ, \\frac, \\cdot, \\begin{cases}${khtn ? ", \\ce{...} cho công thức và phương trình hoá học" : ""}), dùng đúng một dấu \\ trước lệnh, xuống dòng trong hệ dùng \\\\.\n\n` +
    (samples.length ? `Một vài bài mẫu từ đề cương của các trường:\n${samples.map((q, i) => `${i + 1}. ${q.question}`).join("\n")}` : "");
  const ask = (n) => gemini(env, {
    system: tutorStyle(subj) + gradeLine(grade, subj), prefer: BEST_MODELS, prompt: n === count ? prompt : prompt.replace(`Tạo ${count} bài`, `Tạo ${n} bài`), temperature: 0.5, maxTokens: 8192,
    schema: { type: "ARRAY", items: { type: "OBJECT", properties: {
      question: { type: "STRING" }, type: { type: "STRING", enum: ["tu_luan", "trac_nghiem"] }, choices: { type: "ARRAY", items: { type: "STRING" } },
      solution: { type: "STRING" }, answer: { type: "STRING" } }, required: ["question", "type", "choices", "solution", "answer"],
      propertyOrdering: ["question", "type", "choices", "solution", "answer"] } },
  });
  try {
    // Lọc câu lỗi (LaTeX lạ, lời giải tự sửa, đáp án mâu thuẫn); thiếu thì hỏi thêm đúng 1 lần.
    let items = checkQuestions(await ask(count)).good;
    if (items.length < count) items = items.concat(checkQuestions(await ask(count - items.length).catch(() => [])).good).slice(0, count);
    if (!items.length) return bad("AI tạo câu chưa đạt (đáp án không khớp lời giải). Bấm tạo lại nhé.", 502);
    const out = items.map((q, i) => ({ ...q, id: "g_" + Date.now().toString(36) + i, topic, difficulty, grade, subj, hasFigure: false, source: "Gemini tạo" }));
    // Luyện tập: lưu câu AI vừa tạo vào kho chung của khối để lần sau dùng lại, đỡ tốn lượt gọi Gemini.
    if (b.save) {
      out.forEach((q) => { q.id = "c_" + q.id.slice(2); q.source = "AI tạo khi luyện tập (cần kiểm tra)"; });
      const custom = await getJSON(env, "bank:custom", []);
      await putJSON(env, "bank:custom", [...custom, ...out].slice(-2000));
    }
    return json(out);
  } catch (e) {
    return bad(e.message, 502);
  }
}
