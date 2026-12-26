import { gradeOf, subjOf, isTHPT } from "../../_grades.js";
import { json, bad, readBody, getSession, gemini, tutorStyle, gradeLine, streamReply } from "../../_lib.js";

// Gia sư AI trò chuyện. Body {messages:[{role:"user"|"model", text, image?}], subj?: "toan"|"khtn", stream?: true (trả lời dần)}
export async function onRequestPost(ctx) {
  const { request, env } = ctx;
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  const msgs = (b.messages || []).slice(-16);
  if (!msgs.length) return bad("Chưa có câu hỏi.");
  const contents = msgs.map((m) => {
    const parts = [{ text: String(m.text || "").slice(0, 6000) || "(ảnh)" }];
    if (m.image?.startsWith("data:image/") && m.image.length < 1_500_000) {
      const [meta, data] = m.image.split(",");
      parts.push({ inline_data: { mime_type: meta.slice(5, meta.indexOf(";")), data } });
    }
    return { role: m.role === "model" ? "model" : "user", parts };
  });
  const grade = gradeOf(sess.grade || b.grade), subj = isTHPT(grade) ? "toan" : subjOf(b);
  const style = sess.role === "student"
    ? "\nVới học sinh: ưu tiên hỏi gợi mở và gợi ý từng bước để em tự nghĩ (phương pháp Socrates); chỉ đưa lời giải đầy đủ khi em đã thử hoặc xin rõ ràng. Nếu câu hỏi không liên quan học tập, nhẹ nhàng hướng em quay lại bài học."
    : "\nVới giáo viên: trả lời như trợ lý chuyên môn, có thể soạn đề, giáo án, nhận xét, ma trận đề.";
  const ask = (more) => gemini(env, { system: tutorStyle(subj, grade) + gradeLine(grade, subj) + style, contents, ...more });
  if (b.stream) return streamReply(ctx, async (send) => ({ text: await ask({ onText: (t) => send({ t }), onReset: () => send({ reset: 1 }) }) }));
  try {
    return json({ text: await ask() });
  } catch (e) {
    return bad(e.message, 502);
  }
}
