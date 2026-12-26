import { gemini, tutorStyle } from "./_lib.js";
import { subjOf, isTHPT } from "./_grades.js";
import { isAuto, normAns, autoGrade } from "./_qtype.js";

// ---------- Quy tắc chấm tự luận (giáo viên yêu cầu chấm gắt, chấm theo ý) ----------
const RULES =
  "CÁCH CHẤM (chấm nghiêm như giáo viên chấm thi THCS theo hướng dẫn chấm):\n" +
  "1. Lập thang điểm theo ý (rubric) cho từng câu, tổng điểm các ý đúng bằng điểm tối đa của câu. Nếu lời giải tham khảo đã ghi điểm từng ý thì dùng đúng thang đó. " +
  "Nếu chưa có thì TỰ CHIA theo độ khó: các bước then chốt/khó (lập phương trình, chứng minh ý chính, biến đổi chính) nhiều điểm hơn, bước dễ (thay số, kết luận) ít điểm hơn; quy tắc trọng tâm mà câu muốn kiểm tra (vd đổi chiều khi chia bất phương trình cho số âm, loại nghiệm theo điều kiện, viết đủ họ nghiệm) là một ý riêng chiếm khoảng một nửa số điểm; mỗi ý là bội của 0,25 (nếu điểm tối đa nhỏ hơn 0,5 thì chỉ 1–2 ý).\n" +
  "2. Chỉ cho điểm một ý khi bài làm VIẾT RA đủ và đúng ý đó. Không cho điểm vì 'đúng hướng' nếu chưa có bước nào đúng. Không suy đoán thay học sinh, chữ không đọc được coi như không có.\n" +
  "3. Chỉ ghi đáp số, không có lập luận/biến đổi: tối đa 25% điểm câu. Sai ở bước nào thì các bước sau phụ thuộc vào kết quả sai không được điểm (bước độc lập vẫn chấm).\n" +
  "4. Trừ điểm (thường 0,25 mỗi lỗi, đưa vào rubric thành ý riêng hoặc trừ vào ý liên quan) khi: thiếu điều kiện xác định hoặc không đối chiếu điều kiện; giải bài toán bằng cách lập phương trình/hệ mà không đặt ẩn kèm đơn vị và điều kiện của ẩn; thiếu hoặc sai đơn vị ở kết quả; không có câu trả lời/kết luận ('Vậy …'); thiếu nghiệm hoặc thừa nghiệm; làm tròn sai yêu cầu. Khi phân vân giữa hai mức điểm thì cho mức thấp hơn.\n" +
  "5. Hình học: khẳng định không nêu căn cứ (vì…, theo định lí…) thì không được điểm ý đó; chứng minh vòng hoặc dùng điều phải chứng minh: 0 điểm ý đó.\n" +
  "6. Cách giải khác đúng vẫn cho đủ điểm. Đáp án tham khảo có thể sai do trích tự động: hãy tự giải lại để kiểm tra.\n" +
  "7. TRƯỚC KHI CHO ĐIỂM, soát bài làm từ dòng đầu đến dòng cuối: tính lại từng phép tính, từng biến đổi (cộng trừ phân số, chuyển vế đổi dấu, khai triển) và so đáp số cuối của học sinh với đáp số đúng. Ghi kết quả soát vào soat: bước SAI hoặc THIẾU đầu tiên và kết quả đúng của bước đó, ví dụ 'dòng 5: 1/12 - 1/30 = 1/20, em ghi 1/15'; đúng hết thì ghi 'đúng hết'. Điểm phải khớp với soat: đã có bước sai thì không cho đủ điểm.\n" +
  "Trả về soat, rubric = danh sách ý [{y: mô tả ngắn ý cần có, max: điểm tối đa của ý, got: điểm học sinh đạt}], score = tổng got / điểm tối đa (0..1), correct = kết quả cuối đúng và lập luận đủ. " +
  "Viết y và feedback bằng tiếng Việt CÓ DẤU. feedback: 2-4 câu, không chào hỏi, không ghi lại tổng điểm, nêu rõ ý nào thiếu/sai, vì sao bị trừ, và gợi ý sửa (LaTeX trong $...$).";
// Môn KHTN: giữ khung chấm theo ý, thay các lỗi trừ điểm và mục 5 (hình học) bằng quy tắc của Lí, Hoá, Sinh.
const RULES_KHTN = RULES
  .replace(/4\. Trừ điểm[\s\S]*?\n(?=5\.)/, "4. Trừ điểm (thường 0,25 mỗi lỗi, đưa vào rubric thành ý riêng hoặc trừ vào ý liên quan) khi: phương trình hoá học chưa cân bằng hoặc sai công thức chất (sai công thức chất thì không được điểm phương trình đó), thiếu điều kiện phản ứng khi đề yêu cầu; không ghi công thức trước khi thay số; không đổi đơn vị, thiếu hoặc sai đơn vị ở kết quả; làm tròn sai yêu cầu. Khi phân vân giữa hai mức điểm thì cho mức thấp hơn.\n")
  .replace(/5\. Hình học[\s\S]*?\n(?=6\.)/, "5. Câu giải thích, nêu khái niệm: chấm theo ý khoa học, chấp nhận diễn đạt khác SGK miễn đúng bản chất và đúng thuật ngữ; chỉ nêu kết luận mà không nêu nguyên nhân thì không được điểm phần giải thích. Tên chất chấp nhận cả tên IUPAC và tên tiếng Việt quen dùng. Sơ đồ (đường truyền tia sáng, mạch điện, sơ đồ lai) phải đủ kí hiệu, chiều mũi tên, tỉ lệ kiểu gen và kiểu hình mới được đủ điểm.\n");
// Toán cấp 3: cùng khung chấm theo ý, thay các lỗi trừ điểm và mục hình học bằng yêu cầu của bậc THPT.
const RULES_THPT = RULES
  .replace("chấm thi THCS theo hướng dẫn chấm", "chấm thi THPT theo hướng dẫn chấm")
  .replace(/4\. Trừ điểm[\s\S]*?\n(?=5\.)/, "4. Trừ điểm (thường 0,25 mỗi lỗi, đưa vào rubric thành ý riêng hoặc trừ vào ý liên quan) khi: thiếu tập xác định hoặc không đối chiếu điều kiện (mẫu khác 0, biểu thức dưới căn, cơ số và biểu thức trong lôgarit); thiếu $k \\in \\mathbb{Z}$ ở họ nghiệm lượng giác; thiếu hằng số $C$ của nguyên hàm; quên đổi cận khi đổi biến; xét dấu đạo hàm hoặc lập bảng biến thiên sai, kết luận khoảng đồng biến, nghịch biến bằng dấu hợp; tính xác suất không nêu số phần tử của không gian mẫu; bài toán tối ưu không đặt ẩn kèm điều kiện hoặc không chứng tỏ giá trị tìm được là lớn nhất, nhỏ nhất; thiếu hoặc sai đơn vị; thiếu kết luận; làm tròn sai yêu cầu hoặc làm tròn sớm ở bước trung gian. Khi phân vân giữa hai mức điểm thì cho mức thấp hơn.\n")
  .replace(/5\. Hình học[\s\S]*?\n(?=6\.)/, "5. Hình học không gian: khẳng định song song, vuông góc, xác định góc hoặc khoảng cách mà không nêu căn cứ thì không được điểm ý đó; xác định sai góc hoặc sai chân đường vuông góc thì phần tính sau đó không được điểm. Làm bằng tọa độ thì phải nêu cách chọn hệ trục.\n");
const rulesOf = (subj, thpt) => (subj === "khtn" ? RULES_KHTN : thpt ? RULES_THPT : RULES);
// Khối của bộ câu: có câu lớp 10–12 thì chấm theo yêu cầu THPT và bật suy nghĩ kĩ
const thptIn = (questions) => questions.some((q) => isTHPT(q.grade) && subjOf(q) === "toan");
const subjIn = (questions) => (questions.some((q) => subjOf(q) === "khtn") ? "khtn" : "toan");
const RUBRIC = { type: "ARRAY", items: { type: "OBJECT", properties: {
  y: { type: "STRING", description: "Ý cần có, viết tiếng Việt có dấu, vd: 'Tìm điều kiện xác định'" },
  max: { type: "NUMBER", description: "Điểm tối đa của ý, bội của 0,25" }, got: { type: "NUMBER", description: "Điểm học sinh đạt ở ý này" } }, required: ["y", "max", "got"] } };
const SOAT = { type: "STRING", description: "Kết quả soát từng dòng: bước sai hoặc thiếu đầu tiên và kết quả đúng, hoặc 'đúng hết'" };
const fmt = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
const snap = (x) => Math.round(x * 4) / 4;
// Tính điểm từ rubric (không tin con số score AI tự cộng), thêm bảng điểm từng ý vào nhận xét.
function fromRubric(r, maxPts = 1) {
  const items = (Array.isArray(r.rubric) ? r.rubric : []).filter((x) => x && +x.max > 0);
  let score = Math.max(0, Math.min(1, +r.score || 0)), feedback = r.feedback || "";
  if (items.length) {
    const tot = items.reduce((a, x) => a + +x.max, 0);
    const k = maxPts / tot; // đưa tổng thang về đúng điểm tối đa của câu
    const ms = items.map((x) => +x.max * k);
    if (maxPts >= 0.5 && maxPts * 4 === Math.round(maxPts * 4)) { // thang theo bội 0,25 như hướng dẫn chấm
      for (let i = 0; i < ms.length; i++) ms[i] = Math.max(0.25, snap(ms[i]));
      const diff = maxPts - ms.reduce((a, x) => a + x, 0), big = ms.indexOf(Math.max(...ms));
      if (ms[big] + diff >= 0.25) ms[big] += diff; else ms.forEach((_, i) => (ms[i] = maxPts / ms.length));
    }
    const rows = items.map((x, i) => { const m = ms[i]; const g = Math.max(0, Math.min(m, (+x.got || 0) * k)); return { y: String(x.y || ""), m, g: maxPts >= 0.5 ? Math.min(m, snap(g)) : g }; });
    const got = rows.reduce((a, x) => a + x.g, 0);
    score = Math.max(0, Math.min(1, got / maxPts));
    feedback += `\n\n**Chấm theo ý:**\n` + rows.map((x) => `- ${x.g >= x.m - 1e-9 ? "✅" : x.g > 0 ? "🟡" : "❌"} ${x.y}: **${fmt(x.g)}/${fmt(x.m)}**`).join("\n");
  }
  return { score, feedback };
}

// questions: [{question,type,choices,answer,solution}], answers: [{text, choice, image}]
// pause: AI bận thì nghỉ bao lâu rồi gọi lại (chấm nền không ai phải chờ nên nghỉ lâu hơn)
// Trả về [{score (0..1), correct, feedback}]; câu AI chưa chấm được có pending, thêm busy nếu chỉ là AI đang bận
export async function gradeAnswers(env, questions, answers, { pause } = {}) {
  const results = questions.map(() => null);
  const free = [];
  questions.forEach((q, i) => {
    const a = answers[i] || {};
    if (isAuto(q)) results[i] = autoGrade(q, a.choice);
    else if (!a.text?.trim() && !a.image) {
      results[i] = { score: 0, correct: false, feedback: "Chưa làm câu này." };
    } else free.push(i);
  });
  if (free.length) {
    const subj = subjIn(questions), thpt = thptIn(questions);
    const parts = [
      {
        text:
          `Chấm các câu tự luận sau của học sinh ${thpt ? "THPT" : "THCS"}. Với mỗi câu, so sánh bài làm với đáp án/lời giải tham khảo. ` +
          "Nếu học sinh gửi ảnh bài làm viết tay thì đọc ảnh để chấm. Không bịa nội dung học sinh không viết.\n" + rulesOf(subj, thpt),
      },
    ];
    free.forEach((i, k) => {
      const q = questions[i], a = answers[i] || {};
      parts.push({
        text: `\n### Câu ${k + 1} (index ${i}) – điểm tối đa: ${q.points || 1}\nĐề: ${q.question}${q.figureNote ? "\nHình vẽ của đề: " + q.figureNote : ""}\nĐáp án tham khảo: ${q.answer || "(không có, hãy tự giải)"}\nLời giải tham khảo: ${q.solution || ""}\nBài làm của học sinh (chữ): ${a.text || "(không có, xem ảnh)"}`,
      });
      if (a.image?.startsWith("data:image/")) {
        const [meta, data] = a.image.split(",");
        parts.push({ inline_data: { mime_type: meta.slice(5, meta.indexOf(";")), data } });
      }
    });
    try {
      const out = await gemini(env, {
        system: tutorStyle(subj, thpt ? 12 : 9),
        contents: [{ role: "user", parts }],
        level: "high", // "medium" thỉnh thoảng bỏ qua phần suy nghĩ rồi chấm sai 1–2 câu (đo 24/12/2026)
        maxTokens: 32768, // gồm cả phần AI suy nghĩ; để thấp thì bài nhiều câu bị cắt giữa chừng rồi phải chấm lại từ đầu
        pause, hedge: Math.min(18e3, 8500 + 1500 * free.length), timeout: 90e3, // một câu thường xong trong 4–9 giây, 8 câu 8–15 giây
        schema: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: { index: { type: "INTEGER" }, soat: SOAT, rubric: RUBRIC, score: { type: "NUMBER" }, correct: { type: "BOOLEAN" }, feedback: { type: "STRING" } },
            required: ["index", "soat", "rubric", "score", "correct", "feedback"],
            propertyOrdering: ["index", "soat", "rubric", "score", "correct", "feedback"],
          },
        },
      });
      for (const r of out) {
        if (free.includes(r.index)) results[r.index] = { ...fromRubric(r, questions[r.index].points || 1), correct: !!r.correct, ai: true };
      }
    } catch (e) {
      for (const i of free) if (!results[i]) results[i] = { score: 0, correct: false, feedback: "AI chưa chấm được (" + e.message + "). Giáo viên sẽ chấm sau.", pending: true, busy: (e.busy && !e.day) || undefined };
    }
    for (const i of free) if (!results[i]) results[i] = { score: 0, correct: false, feedback: "AI chưa chấm được câu này. Giáo viên sẽ chấm sau.", pending: true };
  }
  return results;
}

// Chấm theo chế độ "giáo viên chấm": trắc nghiệm, đúng/sai, trả lời ngắn vẫn chấm tự động (khách quan), tự luận để chờ GV.
export function gradeLocalOnly(questions, answers) {
  return questions.map((q, i) => {
    const a = answers[i] || {};
    if (isAuto(q)) return autoGrade(q, a.choice);
    if (!a.text?.trim() && !a.image && !a.fromWhole) return { score: 0, correct: false, feedback: "Chưa làm câu này." };
    return { score: 0, correct: false, feedback: "", pending: true };
  });
}

const toPart = (url) => {
  const [meta, data] = url.split(",");
  return { inline_data: { mime_type: meta.slice(5, meta.indexOf(";")), data } };
};

/* "Nộp cả bài": học sinh chụp/tải lên toàn bộ bài làm (nhiều trang). Làm hai bước, mỗi bước một việc cho chắc:
   (1) Gemini đọc tất cả các trang, tách và chép lại bài làm của từng câu (chữ + LaTeX, ghi trang);
   (2) nếu score=true thì chấm trên bài đã chép. Gộp hai việc vào một lần gọi thì AI hay bỏ sót lỗi tính của học sinh.
   Trả về { answers, grading } cùng độ dài với questions. Các câu học sinh đã làm trên web (chọn đáp án / gõ chữ) được giữ nguyên. */
export async function gradeWhole(env, questions, answers, pages, { score = true, pause } = {}) {
  const subj = subjIn(questions), thpt = thptIn(questions);
  const KIND = { trac_nghiem: " (trắc nghiệm)", dung_sai: " (đúng/sai 4 ý)", tra_loi_ngan: " (trả lời ngắn)" };
  const list = questions.map((q, i) => {
    const auto = isAuto(q);
    let s = `\n### index ${i} – Câu ${i + 1}${auto ? KIND[q.type] : ` (tự luận, điểm tối đa ${q.points || 1})`}\nĐề: ${q.question}${q.figureNote ? "\nHình vẽ của đề: " + q.figureNote : ""}`;
    if (auto && q.type !== "tra_loi_ngan") s += `\n${q.type === "dung_sai" ? "Các ý" : "Các lựa chọn"}: ${q.choices.map((c, k) => (q.type === "dung_sai" ? "abcd"[k] + ") " : "ABCD"[k] + ". ") + c).join("   ")}`;
    return s;
  }).join("\n");
  const prompt =
    `Dưới đây là ${pages.length} trang ảnh/PDF bài làm viết tay của một học sinh ${thpt ? "THPT" : "THCS"} cho cả bài kiểm tra (đánh số trang theo thứ tự gửi, bắt đầu từ 1). ` +
    "Nhiệm vụ: tách bài làm ra theo từng câu của đề. Học sinh có thể ghi 'Câu 1', 'Bài 1', '1)', 'a)'... hoặc làm không theo thứ tự; hãy đối chiếu nội dung với đề để biết đoạn nào thuộc câu nào. " +
    "Với mỗi câu (theo index): found = có tìm thấy bài làm không; pages = các số trang chứa bài làm câu đó; " +
    "work = chép lại trung thực bài làm của học sinh cho câu đó (giữ nguyên cả chỗ sai, xuống dòng giữa các bước; không tự sửa, không thêm bước học sinh không viết; chữ không đọc được ghi [không đọc được]). " +
    "Trong work, MỌI công thức, ký hiệu toán (kể cả BC^2, \\frac, \\widehat, \\cdot, ^\\circ, \\sin; công thức hoá học viết \\ce{...}) phải nằm trong cặp dấu $...$, chữ tiếng Việt để ngoài; " +
    "ví dụ đúng: 'Ta có $BC^2 = AB^2 + AC^2 = 169$, suy ra $BC = 13$ (cm). Vì $\\tan \\widehat{ACB} = \\frac{AB}{AC}$ nên…'; ví dụ SAI (không được viết): 'BC^2 = 169, \\tan \\widehat{ACB} = \\frac{AB}{AC}'. " +
    "choice = câu trắc nghiệm: chữ cái A/B/C/D học sinh chọn; câu đúng/sai: đúng 4 ký tự theo thứ tự ý a, b, c, d, mỗi ký tự là D (học sinh ghi Đúng), S (ghi Sai) hoặc - (bỏ trống), vd DS-D; câu trả lời ngắn: con số học sinh ghi làm đáp số, vd -2,5; câu tự luận hoặc không tìm thấy thì để trống. " +
    "Nếu bài làm có hình vẽ, sơ đồ thì thêm một dòng '[Hình vẽ: mô tả ngắn các điểm, đường, kí hiệu học sinh đã vẽ]'. KHÔNG chấm điểm, không nhận xét. " +
    "Trả về đúng một phần tử cho mỗi index.\n\nĐỀ BÀI:" + list;
  const parts = [...pages.map(toPart), { text: prompt }];
  const out = await gemini(env, {
    system: tutorStyle(subj, thpt ? 12 : 9),
    contents: [{ role: "user", parts }],
    maxTokens: 32768,
    pause, hedge: 15e3, timeout: 90e3,
    schema: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          index: { type: "INTEGER" }, found: { type: "BOOLEAN" }, pages: { type: "ARRAY", items: { type: "INTEGER" } },
          work: { type: "STRING" }, choice: { type: "STRING" },
        },
        required: ["index", "found", "work"],
        propertyOrdering: ["index", "found", "pages", "work", "choice"],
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
      if (!a.choice && isAuto(q) && normAns(q, r.choice)) a.choice = normAns(q, r.choice);
    }
    return a;
  });
  if (!score) return { answers: newAnswers, grading: gradeLocalOnly(questions, newAnswers) };
  const grading = await gradeAnswers(env, questions, newAnswers, { pause });
  newAnswers.forEach((a, i) => { if (!isAuto(questions[i]) && !a.text?.trim() && !a.image) grading[i].feedback = "Không tìm thấy bài làm câu này trong ảnh."; });
  return { answers: newAnswers, grading };
}
