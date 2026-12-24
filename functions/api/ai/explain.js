import { gradeOf, subjOf, isTHPT } from "../../_grades.js";
import { json, bad, readBody, getSession, gemini, tutorStyle, gradeLine, streamReply, recall, remember } from "../../_lib.js";
import { allQuestions } from "../bank.js";

// mode: "hint" (gợi ý, không lộ đáp án) | "solution" (giải chi tiết) | "mistake" (phân tích lỗi trong bài làm)
// stream: true thì trả lời dần. fresh: true (bấm lại lần nữa) thì viết câu trả lời mới thay vì lấy câu đã nhớ.
export async function onRequestPost(ctx) {
  const { request, env } = ctx;
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  let q = b.qid ? (await allQuestions(env)).find((x) => x.id === b.qid) : null;
  const question = q?.question || String(b.question || "").slice(0, 4000);
  if (!question) return bad("Thiếu đề bài.");
  const grade = gradeOf(q?.grade || sess.grade || b.grade), thpt = isTHPT(grade);
  const opts = q?.choices?.length ? "\n" + q.choices.map((c, i) => (q.type === "dung_sai" ? "abcd"[i] + ") " : "ABCD"[i] + ". ") + c).join("\n") : "";
  const ref = q ? `\n(Đáp án tham khảo, chỉ dùng để kiểm tra: ${q.answer}. Lời giải tham khảo: ${q.solution})` : "";
  const subj = thpt ? "toan" : subjOf(q || b);
  const mode = b.mode || "solution";
  const task = {
    hint: "Đưa ra 1-3 gợi ý từng bước để học sinh tự làm tiếp. TUYỆT ĐỐI không nêu đáp án cuối cùng.",
    solution: "Giải chi tiết từng bước, giải thích vì sao làm như vậy, nêu công thức/kiến thức đã dùng, cuối cùng ghi **Đáp số**. Thêm một mẹo nhớ hoặc lỗi hay gặp.",
    mistake: "Đọc bài làm của học sinh, chỉ ra chính xác bước nào sai và vì sao, sau đó hướng dẫn cách sửa. Khen những bước làm đúng.",
    similar: "Tạo 1 bài tập tương tự (cùng dạng, số liệu khác) để học sinh luyện thêm, kèm lời giải ngắn ở cuối trong mục **Lời giải** .",
  }[mode] || "Giải chi tiết.";
  const system = tutorStyle(subj, grade) + gradeLine(grade, subj);
  const prompt = `${task}\n\nĐề bài:\n${question}${opts}${ref}${b.studentAnswer ? `\n\nBài làm của học sinh:\n${String(b.studentAnswer).slice(0, 4000)}` : ""}`;
  // Gợi ý, lời giải chỉ phụ thuộc đề bài thì nhớ lại cho lần sau; có bài làm của học sinh thì không nhớ
  const keep = !b.studentAnswer && (mode === "hint" || mode === "solution") ? [system, prompt] : null;
  const old = keep && !b.fresh ? await recall(keep) : null;
  const ask = async (more) => {
    const text = await gemini(env, { system, prompt, ...more });
    if (keep) await remember(keep, text);
    return text;
  };
  if (b.stream) return streamReply(ctx, async (send) => {
    if (old) { send({ t: old }); return { text: old }; }
    return { text: await ask({ onText: (t) => send({ t }), onReset: () => send({ reset: 1 }) }) };
  });
  try {
    return json({ text: old || (await ask()) });
  } catch (e) {
    return bad(e.message, 502);
  }
}
