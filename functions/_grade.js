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
        text: `\n### Câu ${k + 1} (index ${i})\nĐề: ${q.question}${q.figureNote ? "\nHình vẽ của đề: " + q.figureNote : ""}\nĐáp án tham khảo: ${q.answer || "(không có, hãy tự giải)"}\nLời giải tham khảo: ${q.solution || ""}\nBài làm của học sinh (chữ): ${a.text || "(không có, xem ảnh)"}`,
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

// Chấm theo chế độ "giáo viên chấm": trắc nghiệm vẫn chấm tự động (khách quan), tự luận để chờ GV.
export function gradeLocalOnly(questions, answers) {
  return questions.map((q, i) => {
    const a = answers[i] || {};
    if (q.type === "trac_nghiem" && q.choices?.length) {
      const ok = norm(a.choice) && norm(a.choice) === norm(q.answer);
      return { score: ok ? 1 : 0, correct: !!ok, feedback: a.choice ? (ok ? "Chính xác!" : `Chưa đúng. Đáp án đúng là ${norm(q.answer)}.`) : "Chưa chọn đáp án." };
    }
    if (!a.text?.trim() && !a.image && !a.fromWhole) return { score: 0, correct: false, feedback: "Chưa làm câu này." };
    return { score: 0, correct: false, feedback: "", pending: true };
  });
}

const toPart = (url) => {
  const [meta, data] = url.split(",");
  return { inline_data: { mime_type: meta.slice(5, meta.indexOf(";")), data } };
};

/* "Nộp cả bài": học sinh chụp/tải lên toàn bộ bài làm (nhiều trang). Gemini đọc tất cả các trang,
   tách phần bài làm của từng câu (chép lại bằng chữ + LaTeX, ghi trang), và nếu score=true thì chấm luôn.
   Trả về { answers, grading } cùng độ dài với questions. Các câu học sinh đã làm trên web (chọn đáp án / gõ chữ) được giữ nguyên. */
export async function gradeWhole(env, questions, answers, pages, { score = true } = {}) {
  const list = questions.map((q, i) => {
    const mcq = q.type === "trac_nghiem" && q.choices?.length;
    let s = `\n### index ${i} – Câu ${i + 1}${mcq ? " (trắc nghiệm)" : " (tự luận)"}\nĐề: ${q.question}${q.figureNote ? "\nHình vẽ của đề: " + q.figureNote : ""}`;
    if (mcq) s += `\nCác lựa chọn: ${q.choices.map((c, k) => "ABCD"[k] + ". " + c).join("   ")}`;
    if (score) s += `\nĐáp án tham khảo: ${q.answer || "(không có, hãy tự giải)"}\nLời giải tham khảo: ${q.solution || ""}`;
    return s;
  }).join("\n");
  const prompt =
    `Dưới đây là ${pages.length} trang ảnh/PDF bài làm viết tay của một học sinh lớp 9 cho cả bài kiểm tra (đánh số trang theo thứ tự gửi, bắt đầu từ 1). ` +
    "Nhiệm vụ: tách bài làm ra theo từng câu của đề. Học sinh có thể ghi 'Câu 1', 'Bài 1', '1)', 'a)'... hoặc làm không theo thứ tự; hãy đối chiếu nội dung với đề để biết đoạn nào thuộc câu nào. " +
    "Với mỗi câu (theo index): found = có tìm thấy bài làm không; pages = các số trang chứa bài làm câu đó; " +
    "work = chép lại trung thực bài làm của học sinh cho câu đó (giữ nguyên cả chỗ sai, công thức viết LaTeX trong $...$, xuống dòng giữa các bước; không tự sửa, không thêm bước học sinh không viết; chữ không đọc được ghi [không đọc được]); " +
    "choice = chữ cái A/B/C/D học sinh chọn nếu là câu trắc nghiệm (để trống nếu không có). " +
    (score
      ? "Sau đó chấm câu tự luận: score từ 0 đến 1 (cho điểm từng phần nếu đúng một phần; đúng hướng nhưng sai tính toán vẫn có điểm), correct = kết quả cuối đúng, feedback = nhận xét 2-4 câu chỉ ra chỗ đúng/sai và gợi ý sửa (LaTeX trong $...$). Đáp án tham khảo có thể sai do trích tự động, hãy tự giải lại để kiểm tra. "
      : "KHÔNG chấm điểm (giáo viên sẽ chấm); để score = 0, correct = false, feedback = ''. ") +
    "Trả về đúng một phần tử cho mỗi index.\n\nĐỀ BÀI:" + list;
  const parts = [...pages.map(toPart), { text: prompt }];
  const out = await gemini(env, {
    system: TUTOR_STYLE,
    contents: [{ role: "user", parts }],
    temperature: 0.1,
    maxTokens: 16384,
    schema: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          index: { type: "INTEGER" }, found: { type: "BOOLEAN" }, pages: { type: "ARRAY", items: { type: "INTEGER" } },
          work: { type: "STRING" }, choice: { type: "STRING" }, score: { type: "NUMBER" }, correct: { type: "BOOLEAN" }, feedback: { type: "STRING" },
        },
        required: ["index", "found", "work", "score", "correct", "feedback"],
      },
    },
  });
  const byIdx = {};
  for (const r of out || []) if (Number.isInteger(r.index) && r.index >= 0 && r.index < questions.length) byIdx[r.index] = r;
  const newAnswers = questions.map((q, i) => {
    const a = { ...(answers[i] || {}) }, r = byIdx[i];
    if (r?.found) {
      a.fromWhole = true;
      a.pages = (r.pages || []).filter((p) => p >= 1 && p <= pages.length);
      if (!a.text?.trim()) a.text = r.work || "";
      else a.text = a.text + "\n\n*(Phần trong ảnh)*\n" + (r.work || "");
      if (!a.choice && norm(r.choice)) a.choice = norm(r.choice);
    }
    return a;
  });
  const grading = score
    ? questions.map((q, i) => {
        const a = newAnswers[i], r = byIdx[i];
        if (q.type === "trac_nghiem" && q.choices?.length) return gradeLocalOnly([q], [a])[0];
        if (!a.text?.trim() && !a.image) return { score: 0, correct: false, feedback: "Không tìm thấy bài làm câu này trong ảnh." };
        if (!r) return { score: 0, correct: false, feedback: "AI chưa chấm được câu này. Giáo viên sẽ chấm sau.", pending: true };
        return { score: Math.max(0, Math.min(1, +r.score || 0)), correct: !!r.correct, feedback: r.feedback || "", ai: true };
      })
    : gradeLocalOnly(questions, newAnswers);
  return { answers: newAnswers, grading };
}
