import { gradeOf, subjOf } from "../../_grades.js";
import { json, bad, readBody, getSession, gemini, tutorStyle, gradeLine, BEST_MODELS } from "../../_lib.js";
import { allQuestions } from "../bank.js";

// mode: "hint" (gợi ý, không lộ đáp án) | "solution" (giải chi tiết) | "mistake" (phân tích lỗi trong bài làm)
export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  let q = b.qid ? (await allQuestions(env)).find((x) => x.id === b.qid) : null;
  const question = q?.question || String(b.question || "").slice(0, 4000);
  if (!question) return bad("Thiếu đề bài.");
  const ref = q ? `\n(Đáp án tham khảo, chỉ dùng để kiểm tra: ${q.answer}. Lời giải tham khảo: ${q.solution})` : "";
  const subj = subjOf(q || b);
  const mode = b.mode || "solution";
  const task = {
    hint: "Đưa ra 1-3 gợi ý từng bước để học sinh tự làm tiếp. TUYỆT ĐỐI không nêu đáp án cuối cùng.",
    solution: "Giải chi tiết từng bước, giải thích vì sao làm như vậy, nêu công thức/kiến thức đã dùng, cuối cùng ghi **Đáp số**. Thêm một mẹo nhớ hoặc lỗi hay gặp.",
    mistake: "Đọc bài làm của học sinh, chỉ ra chính xác bước nào sai và vì sao, sau đó hướng dẫn cách sửa. Khen những bước làm đúng.",
    similar: "Tạo 1 bài tập tương tự (cùng dạng, số liệu khác) để học sinh luyện thêm, kèm lời giải ngắn ở cuối trong mục **Lời giải** .",
  }[mode] || "Giải chi tiết.";
  const text = await gemini(env, {
    system: tutorStyle(subj) + gradeLine(gradeOf(q?.grade || sess.grade || b.grade), subj),
    prefer: mode === "hint" ? undefined : BEST_MODELS, // lời giải cần đúng: ưu tiên model mạnh nhất còn lượt
    prompt: `${task}\n\nĐề bài:\n${question}${ref}${b.studentAnswer ? `\n\nBài làm của học sinh:\n${String(b.studentAnswer).slice(0, 4000)}` : ""}`,
  }).catch((e) => ({ error: e.message }));
  if (text.error) return bad(text.error, 502);
  return json({ text });
}
