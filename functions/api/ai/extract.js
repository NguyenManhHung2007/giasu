import { json, bad, readBody, getSession, requireRole, gemini, tutorStyle, STRONG_MODELS, streamReply, meter } from "../../_lib.js";
import { gradeOf, subjOf, topicsOf, isTHPT } from "../../_grades.js";
import { QTYPES, normDS, badAnswer } from "../../_qtype.js";
import { LEVELS, LEVEL_GUIDE, levelOf } from "../../_level.js";

/* Giáo viên tải lên file đề (PDF hoặc ảnh, nhiều trang) hoặc bấm "Giao đề" ở thư viện đề thi
   (trình duyệt đổi các trang PDF thành ảnh rồi gửi lên). Gemini đọc đề, tách từng câu hỏi
   (giữ nguyên số liệu, công thức viết LaTeX). Đáp án, lời giải lấy từ phần đáp án/hướng dẫn chấm
   có trong file; câu nào file không có đáp án thì AI tự giải (dùng model mạnh nhất còn lượt).
   Báo vị trí hình vẽ (nếu có) để trình duyệt cắt hình từ ảnh gốc.
   Trả về { items, model } cho giáo viên xem lại, sửa rồi mới giao. */
const MAX_PAGES = 10;
const cleanPages = (pages) => (Array.isArray(pages) ? pages : [])
  .filter((p) => typeof p === "string" && /^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(p) && p.length < 6_000_000)
  .slice(0, MAX_PAGES);
const toPart = (url) => {
  const [meta, data] = url.split(",");
  return { inline_data: { mime_type: meta.slice(5, meta.indexOf(";")), data } };
};

export async function onRequestPost(ctx) {
  const { request, env } = ctx;
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const b = await readBody(request);
  const pages = cleanPages(b.pages);
  if (!pages.length) return bad("Chưa có file đề (PDF hoặc ảnh).");
  if (pages.reduce((n, p) => n + p.length, 0) > 20_000_000) return bad("File quá nặng, thầy cô bớt số trang hoặc chụp nhỏ hơn nhé.");
  const grade = gradeOf(b.grade), thpt = isTHPT(grade), subj = thpt ? "toan" : subjOf(b), khtn = subj === "khtn", TOPICS = topicsOf(subj, grade);
  const name = String(b.name || "").replace(/\s+/g, " ").trim().slice(0, 150); // tên file đề trong thư viện (nếu có)
  const prompt =
    `Đây là ${pages.length} trang (ảnh hoặc PDF) của một đề bài tập/kiểm tra ${khtn ? "Khoa học tự nhiên" : "Toán"} lớp ${grade}, đánh số trang theo thứ tự gửi, bắt đầu từ 1. ` +
    "Hãy đọc và tách TỪNG câu hỏi của đề thành một phần tử. Quy tắc:\n" +
    "- question: chép lại đề TRUNG THỰC, đầy đủ số liệu, không tự sửa đề. Mọi công thức viết LaTeX trong $...$ (dùng một dấu \\ trước lệnh, vd \\frac, \\sqrt). " +
    (khtn ? "Công thức và phương trình hoá học viết $\\ce{...}$ (vd $\\ce{H2SO4}$, $\\ce{Fe + 2HCl -> FeCl2 + H2 ^}$). Câu đúng/sai nhiều ý hoặc câu ghép nối thì để type 'tu_luan', chép đủ các ý. " : "") +
    "Câu có nhiều ý a), b), c) thì giữ chung một câu: question PHẢI gồm cả đoạn dẫn chung đứng trước các ý (mô tả tình huống, số liệu), sau đó mỗi ý xuống một dòng bắt đầu bằng **a)**, **b)**... Không chép số thứ tự câu (\"Câu 1:\", \"Bài 2.\") vào đầu question.\n" +
    "- type: 'trac_nghiem' nếu có các phương án A, B, C, D; khi đó choices là 4 phương án (bỏ chữ 'A.' ở đầu), còn question chỉ là phần hỏi. Ngược lại 'tu_luan' và choices rỗng.\n" +
    (thpt
      ? "- Đề cấp 3 thường có ba phần. Câu ĐÚNG/SAI (đoạn dẫn rồi 4 ý a, b, c, d để xét đúng sai): type 'dung_sai', question là đoạn dẫn, choices là 4 ý (bỏ chữ 'a)' ở đầu), answer là đúng 4 ký tự D (đúng) hoặc S (sai) theo thứ tự, vd DSSD; KHÔNG chép các ý vào question. " +
        "Câu TRẢ LỜI NGẮN (đáp số là một con số để tô phiếu): type 'tra_loi_ngan', choices rỗng, answer chỉ ghi con số kiểu Việt Nam, vd 2,5 hoặc -3, không kèm đơn vị, không đặt trong $. Câu có đáp số không phải một con số thì để 'tu_luan'. " +
        "Đề không ghi điểm thì points: trắc nghiệm 0.25, đúng/sai 1, trả lời ngắn 0.5.\n"
      : "") +
    "- File có thể kèm phần ĐÁP ÁN / HƯỚNG DẪN CHẤM / LỜI GIẢI (thường ở các trang cuối, hoặc bảng đáp án trắc nghiệm). KHÔNG tách phần đó thành câu hỏi. " +
    "Câu nào có đáp án trong file thì answer, solution lấy THEO ĐÁP ÁN CỦA FILE (chép lại đầy đủ các bước, viết gọn lại cho dễ đọc) và answerFrom = 'de'. " +
    "Câu nào file không có đáp án thì TỰ GIẢI cẩn thận để có đáp án và lời giải theo từng bước (giải nháp và kiểm tra trước, chỉ ghi lời giải cuối cùng gọn gàng), answerFrom = 'ai'.\n" +
    "- answer, solution: công thức cũng trong $...$. Trắc nghiệm thì answer là A/B/C/D.\n" +
    "- points: điểm của câu nếu đề hoặc hướng dẫn chấm có ghi (vd '(1,5 điểm)'), không có thì 1.\n" +
    `- topic: một trong các chủ đề: ${TOPICS.join("; ")}.\n` +
    `- level: mức độ theo bốn mức của Bộ Giáo dục, tính theo sức một học sinh lớp ${grade}, câu nhiều ý lấy ý khó nhất: ${[1, 2, 3, 4].map((k) => `${k} ${LEVELS[k]} (${LEVEL_GUIDE[k]})`).join("; ")}. Phân vân giữa hai mức thì chọn mức thấp.\n` +
    "- hasFigure: true nếu câu có hình vẽ/bảng/biểu đồ in trong đề. Khi đó BẮT BUỘC: figurePage = số trang chứa hình, figureBox = [ymin, xmin, ymax, xmax] là khung bao quanh hình theo thang 0–1000 của trang đó (bao trọn hình kể cả nhãn trên hình, không lấy chữ đề), " +
    "figureNote = mô tả ngắn gọn hình bằng lời (các điểm, độ dài, góc ghi trên hình). Nếu không có hình: figurePage = 0, figureBox = [0,0,0,0], figureNote = ''.\n" +
    "Nếu các trang chứa nhiều MÃ ĐỀ của cùng một bài kiểm tra (vd Đề A và Đề B, mã đề 101 và 102, nội dung gần giống nhau) thì chỉ lấy mã đề đầu tiên.\n" +
    "Xuống dòng bằng ký tự xuống dòng thật trong chuỗi JSON, không viết chữ \\n. " +
    "Bỏ qua phần không phải câu hỏi (tiêu đề trường, ma trận đề, bảng đặc tả, thông tin học sinh, hướng dẫn chung, số điện thoại, quảng cáo). Giữ đúng thứ tự câu trong đề.";
  const work = async (watch) => {
    const { data: out, model } = await gemini(env, {
      system: tutorStyle(subj, grade),
      contents: [{ role: "user", parts: [...pages.map(toPart), { text: prompt }] }],
      maxTokens: 65536,
      prefer: STRONG_MODELS, // model Lite đọc nhầm hình và nhầm cột trong bảng đáp án nhiều mã đề nên không dùng ở đây
      level: thpt ? "high" : "medium", // đề cấp 3 dài và khó: cho nghĩ kĩ
      hedge: 65e3, timeout: 240e3, // model đầu thường xong trong 60 giây; chạy dự phòng sớm hơn chỉ tốn thêm lượt miễn phí
      ...watch,
      withModel: true,
      schema: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            question: { type: "STRING" }, type: { type: "STRING", enum: thpt ? QTYPES : ["tu_luan", "trac_nghiem"] }, choices: { type: "ARRAY", items: { type: "STRING" } },
            answer: { type: "STRING" }, solution: { type: "STRING" }, answerFrom: { type: "STRING", enum: ["de", "ai"] }, points: { type: "NUMBER" }, topic: { type: "STRING" }, level: { type: "INTEGER" },
            hasFigure: { type: "BOOLEAN" }, figurePage: { type: "INTEGER" }, figureBox: { type: "ARRAY", items: { type: "NUMBER" } }, figureNote: { type: "STRING" },
          },
          required: ["question", "type", "choices", "answer", "solution", "answerFrom", "points", "hasFigure", "figurePage", "figureBox", "figureNote"],
        },
      },
    });
    const stamp = Date.now().toString(36);
    // Model đôi khi viết "\n" thành chữ: đổi lại thành xuống dòng (không đụng \neq, \nu, \ne... của LaTeX)
    const nl = (x) => String(x || "").replace(/\\n(?=\*\*|\s|$|[A-ZĐ0-9(]|[a-h]\))/g, "\n").trim();
    for (const q of out || []) { q.question = nl(q.question); q.answer = nl(q.answer); q.solution = nl(q.solution); q.choices = (q.choices || []).map(nl); }
    const items = (out || []).filter((q) => q.question?.trim()).slice(0, 50).map((q, i) => {
      const box = Array.isArray(q.figureBox) && q.figureBox.length === 4 ? q.figureBox.map((v) => Math.max(0, Math.min(1000, +v || 0))) : null;
      // Dạng câu: đáp án không đúng kiểu của dạng đó thì chuyển về tự luận để thầy cô xem lại
      let type = QTYPES.includes(q.type) ? q.type : "tu_luan";
      if (type === "trac_nghiem" && !(q.choices?.length >= 2)) type = "tu_luan";
      if ((type === "dung_sai" || type === "tra_loi_ngan") && badAnswer({ ...q, choices: (q.choices || []).slice(0, 4) })) {
        if (type === "dung_sai") q.question += "\n" + (q.choices || []).map((c, k) => `**${"abcd"[k]})** ${c}`).join("\n");
        type = "tu_luan";
      }
      const hasOpts = type === "trac_nghiem" || type === "dung_sai";
      return {
        id: "f_" + stamp + i, question: q.question.trim(), type,
        choices: hasOpts ? (q.choices || []).slice(0, 4) : [], answer: type === "dung_sai" ? normDS(q.answer) : q.answer || "", solution: q.solution || "",
        points: Math.max(0.25, Math.min(10, +q.points || 1)), topic: TOPICS.includes(q.topic) ? q.topic : "Khác", grade, subj, level: levelOf(q) || 2,
        hasFigure: !!q.hasFigure, figureNote: q.hasFigure ? q.figureNote || "" : "",
        figurePage: q.hasFigure && q.figurePage >= 1 && q.figurePage <= pages.length ? q.figurePage : null,
        figureBox: q.hasFigure && box && box[2] > box[0] && box[3] > box[1] ? box : null,
        answerFrom: q.answerFrom === "de" && q.answer ? "de" : "ai",
        source: name ? `${name} – Câu ${i + 1}` : "Tải lên từ file đề",
      };
    });
    if (!items.length) throw new Error("AI không tìm thấy câu hỏi nào trong file. Thầy cô thử ảnh rõ hơn nhé.");
    return { items, model };
  };
  if (b.stream) return streamReply(ctx, (send) => work(meter(send, "question")));
  try {
    return json(await work());
  } catch (e) {
    return bad(e.message, 502);
  }
}
