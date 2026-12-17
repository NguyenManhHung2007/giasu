import { gemini, TUTOR_STYLE } from "./_lib.js";

const norm = (s) => String(s ?? "").trim().toUpperCase().replace(/[^A-D]/g, "").slice(0, 1);

// questions: [{question,type,choices,answer,solution}], answers: [{text, choice, image}]
// Trả về [{score (0..1), correct, feedback}]
export async function gradeAnswers(env, questions, answers) {
  const results = questions.map(() => null);
  const free = [];
  questions.forEach((q, i) => {
    const a = answers[i] || {};
    if (q.type === "trac_nghiem" && q.choices?.length) {
      const ok = norm(a.choice) && norm(a.choice) === norm(q.answer);
      results[i] = {
        score: ok ? 1 : 0,
        correct: !!ok,
        feedback: a.choice ? (ok ? "Chính xác!" : `Chưa đúng. Đáp án đúng là ${norm(q.answer)}.`) : "Chưa chọn đáp án.",
      };
    } else if (!a.text?.trim() && !a.image) {
      results[i] = { score: 0, correct: false, feedback: "Chưa làm câu này." };
    } else free.push(i);
  });
  if (free.length) {
    const parts = [
      {
        text:
          "Chấm các câu tự luận sau của học sinh lớp 9. Với mỗi câu, so sánh bài làm với đáp án/lời giải tham khảo. " +
          "Cho điểm score từ 0 đến 1 (cho điểm từng phần nếu đúng một phần, đúng hướng nhưng sai tính toán thì vẫn có điểm), " +
          "correct = true nếu kết quả cuối cùng đúng. feedback: nhận xét ngắn (2-4 câu) chỉ ra chỗ đúng, chỗ sai và gợi ý sửa, dùng LaTeX trong $...$. " +
          "Nếu học sinh gửi ảnh bài làm viết tay thì đọc ảnh để chấm. Không bịa nội dung học sinh không viết. " +
          "Lưu ý: đáp án tham khảo có thể bị sai do trích tự động; hãy tự giải lại để kiểm tra, nếu bài làm của học sinh đúng về mặt toán học thì vẫn chấm đúng.",
      },
    ];
    free.forEach((i, k) => {
      const q = questions[i], a = answers[i] || {};
      parts.push({
        text: `\n### Câu ${k + 1} (index ${i})\nĐề: ${q.question}\nĐáp án tham khảo: ${q.answer || "(không có, hãy tự giải)"}\nLời giải tham khảo: ${q.solution || ""}\nBài làm của học sinh (chữ): ${a.text || "(không có, xem ảnh)"}`,
      });
      if (a.image?.startsWith("data:image/")) {
        const [meta, data] = a.image.split(",");
        parts.push({ inline_data: { mime_type: meta.slice(5, meta.indexOf(";")), data } });
      }
    });
    try {
      const out = await gemini(env, {
        system: TUTOR_STYLE,
        contents: [{ role: "user", parts }],
        temperature: 0.1,
        schema: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: { index: { type: "INTEGER" }, score: { type: "NUMBER" }, correct: { type: "BOOLEAN" }, feedback: { type: "STRING" } },
            required: ["index", "score", "correct", "feedback"],
          },
        },
      });
      for (const r of out) {
        if (free.includes(r.index)) results[r.index] = { score: Math.max(0, Math.min(1, r.score)), correct: r.correct, feedback: r.feedback, ai: true };
      }
    } catch (e) {
      for (const i of free) if (!results[i]) results[i] = { score: 0, correct: false, feedback: "AI chưa chấm được (" + e.message + "). Giáo viên sẽ chấm sau.", pending: true };
    }
    for (const i of free) if (!results[i]) results[i] = { score: 0, correct: false, feedback: "AI chưa chấm được câu này. Giáo viên sẽ chấm sau.", pending: true };
  }
  return results;
}
