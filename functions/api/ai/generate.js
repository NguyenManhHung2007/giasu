import { json, bad, readBody, getSession, gemini, tutorStyle, gradeLine, BEST_MODELS, THPT_THINK, getJSON, putJSON } from "../../_lib.js";
import { GRADES, gradeOf, subjOf, topicsOf, isTHPT } from "../../_grades.js";
import { QTYPES } from "../../_qtype.js";
import { allQuestions } from "../bank.js";
import { checkQuestions, doubleCheck } from "../../_aicheck.js";

export const TOPICS = GRADES[9].topics; // giữ cho mã cũ

// Tạo bài tập mới bằng Gemini, bám theo các bài trong kho làm mẫu.
export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  const count = Math.max(1, Math.min(sess.role === "teacher" ? 10 : 3, +b.count || 3));
  const grade = gradeOf(sess.role === "student" ? sess.grade : b.grade);
  const thpt = isTHPT(grade), subj = thpt ? "toan" : subjOf(b), khtn = subj === "khtn";
  const topics = topicsOf(subj, grade);
  const topic = topics.includes(b.topic) ? b.topic : topics[Math.floor(Math.random() * (topics.length - 1))];
  const difficulty = Math.max(1, Math.min(3, +b.difficulty || 2));
  const TYPES = thpt ? QTYPES : ["trac_nghiem", "tu_luan"]; // đúng/sai và trả lời ngắn chỉ có ở đề cấp 3
  const type = TYPES.includes(b.type) ? b.type : "tron";
  const TYPE_NAME = { trac_nghiem: "trắc nghiệm 4 phương án", dung_sai: "đúng/sai 4 ý", tra_loi_ngan: "trả lời ngắn", tu_luan: "tự luận", tron: thpt ? "trộn trắc nghiệm 4 phương án, đúng/sai 4 ý và trả lời ngắn" : "trộn trắc nghiệm 4 phương án và tự luận" };
  const samples = (await allQuestions(env)).filter((q) => subjOf(q) === subj && (q.grade || 9) === grade && q.topic === topic && !q.hasFigure && (!thpt || type === "tron" || q.type === type)).sort(() => Math.random() - 0.5).slice(0, thpt ? 4 : 5);
  const prompt = `Tạo ${count} bài tập ${khtn ? "Khoa học tự nhiên" : "Toán"} ${grade} MỚI, chủ đề "${topic}", mức độ ${["", "nhận biết/thông hiểu", "vận dụng", "vận dụng cao"][difficulty]}, ` +
    `loại: ${TYPE_NAME[type]}. ` +
    `${b.extra ? "Yêu cầu thêm của giáo viên: " + String(b.extra).slice(0, 500) + ". " : ""}` +
    `Bám sát chương trình SGK Kết nối tri thức và phong cách ${thpt ? "đề thi tốt nghiệp THPT từ năm 2025 và đề kiểm tra của các trường THPT" : "đề kiểm tra của các trường THCS (TP.HCM, Hà Nội và các tỉnh)"}. Ưu tiên bài gắn thực tế. Không cần hình vẽ (mô tả bằng lời nếu cần). ` +
    (khtn ? `Có cả câu giải thích hiện tượng và câu tính toán nếu chủ đề cho phép; hiện tượng, thí nghiệm và số liệu phải đúng thực tế khoa học. ` : "") +
    `Số liệu phải đẹp, đáp án phải chính xác: hãy giải nháp và kiểm tra kỹ TRƯỚC khi viết, chỉ ghi lời giải cuối cùng gọn gàng theo từng bước, không chào hỏi, tuyệt đối không ghi suy nghĩ nháp hay câu kiểu "chờ chút", "sửa lại". Viết lời giải xong rồi mới ghi answer, answer phải khớp kết luận của lời giải. ` +
    `Với trắc nghiệm: choices là 4 phương án không có chữ "A." đầu, đúng 1 phương án đúng, answer là A/B/C/D. ` +
    (thpt ? `Ba phương án sai phải là kết quả của lỗi học sinh hay mắc (nhầm công thức, sót điều kiện, sai dấu), không đặt số bừa. ` +
      `Với đúng/sai: question là đoạn dẫn chung nêu một tình huống, choices là đúng 4 ý khẳng định (không ghi "a)" ở đầu) xếp từ dễ đến khó, có ít nhất 1 ý đúng và 1 ý sai, answer là 4 ký tự D hoặc S theo thứ tự (vd DSDS), solution xét riêng từng ý. ` +
      `Với trả lời ngắn: đáp số là MỘT số, viết tối đa 4 ký tự kể cả dấu trừ và dấu phẩy (vd 12, -3, 2,5, 0,75), câu hỏi ghi rõ làm tròn đến hàng nào nếu kết quả lẻ, answer chỉ ghi con số đó, choices rỗng. ` : "") +
    `MỌI công thức (kể cả trong choices) phải đặt trong $...$; chỉ dùng lệnh LaTeX chuẩn (\\sqrt cho căn, \\approx cho xấp xỉ, \\frac, \\cdot, \\begin{cases}${khtn ? ", \\ce{...} cho công thức và phương trình hoá học" : ""}), dùng đúng một dấu \\ trước lệnh, xuống dòng trong hệ dùng \\\\.\n\n` +
    (samples.length ? `Một vài bài mẫu ${thpt ? "đã kiểm tra đáp án (học cách ra đề và cách trình bày, không chép lại số liệu)" : "từ đề cương của các trường"}:\n${samples.map((q, i) => `${i + 1}. ${q.question}` +
      (thpt ? `${q.choices?.length ? "\n" + q.choices.map((c, k) => (q.type === "dung_sai" ? "abcd"[k] + ") " : "ABCD"[k] + ". ") + c).join("\n") : ""}\nĐáp án: ${q.answer}\nLời giải: ${q.solution}` : "")).join("\n")}` : "");
  const ask = (n) => gemini(env, {
    system: tutorStyle(subj, grade) + gradeLine(grade, subj), prefer: BEST_MODELS, prompt: n === count ? prompt : prompt.replace(`Tạo ${count} bài`, `Tạo ${n} bài`), temperature: 0.5, maxTokens: 8192, ...(thpt ? THPT_THINK : {}),
    schema: { type: "ARRAY", items: { type: "OBJECT", properties: {
      question: { type: "STRING" }, type: { type: "STRING", enum: TYPES }, choices: { type: "ARRAY", items: { type: "STRING" } },
      solution: { type: "STRING" }, answer: { type: "STRING" } }, required: ["question", "type", "choices", "solution", "answer"],
      propertyOrdering: ["question", "type", "choices", "solution", "answer"] } },
  });
  // Toán cấp 3: AI giải lại độc lập từng câu, có chạy mã để kiểm tra phép tính; chỉ giữ câu hai lần giải khớp nhau
  const verify = (items) => (thpt ? doubleCheck(items, (p, schema) => gemini(env, { system: tutorStyle(subj, grade), prompt: p, schema, temperature: 0.2, ...THPT_THINK, prefer: ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"], code: true })) : items);
  const make = async (n) => verify(checkQuestions(await ask(n)).good);
  try {
    // Lọc câu lỗi (LaTeX lạ, lời giải tự sửa, đáp án mâu thuẫn); thiếu thì hỏi thêm đúng 1 lần.
    let items = await make(count);
    if (items.length < count) items = items.concat(await make(count - items.length).catch(() => [])).slice(0, count);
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
