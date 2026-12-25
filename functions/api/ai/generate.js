import { json, bad, readBody, getSession, gemini, tutorStyle, gradeLine, STRONG_MODELS, streamReply, meter, getJSON, putJSON } from "../../_lib.js";
import { GRADES, gradeOf, subjOf, topicsOf, isTHPT } from "../../_grades.js";
import { QTYPES } from "../../_qtype.js";
import { allQuestions } from "../bank.js";
import { checkQuestions, doubleCheck } from "../../_aicheck.js";
import { LEVELS, LEVEL_GUIDE, levelOf } from "../../_level.js";

export const TOPICS = GRADES[9].topics; // giữ cho mã cũ

// Tạo bài tập mới bằng Gemini, bám theo các bài trong kho làm mẫu.
// Học sinh luyện tập: model nhanh rồi cho AI giải lại độc lập để loại câu sai (khoảng 10 giây). Thầy cô soạn bài lớp 6–9: model mạnh, câu phong phú hơn.
export async function onRequestPost(ctx) {
  const { request, env } = ctx;
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  const count = Math.max(1, Math.min(sess.role === "teacher" ? 10 : 3, +b.count || 3));
  const grade = gradeOf(sess.role === "student" ? sess.grade : b.grade);
  const thpt = isTHPT(grade), subj = thpt ? "toan" : subjOf(b), khtn = subj === "khtn";
  const topics = topicsOf(subj, grade);
  const topic = topics.includes(b.topic) ? b.topic : topics[Math.floor(Math.random() * (topics.length - 1))];
  const level = levelOf(b) || 2;
  const bai = Number.isInteger(+b.bai) && +b.bai > 0 && +b.bai < 100 ? +b.bai : 0; // luyện riêng một bài trong SGK: ghi lại số bài để lần sau lọc được
  const TYPES = thpt ? QTYPES : ["trac_nghiem", "tu_luan"]; // đúng/sai và trả lời ngắn chỉ có ở đề cấp 3
  const type = TYPES.includes(b.type) ? b.type : "tron";
  const TYPE_NAME = { trac_nghiem: "trắc nghiệm 4 phương án", dung_sai: "đúng/sai 4 ý", tra_loi_ngan: "trả lời ngắn", tu_luan: "tự luận", tron: thpt ? "trộn trắc nghiệm 4 phương án, đúng/sai 4 ý và trả lời ngắn" : "trộn trắc nghiệm 4 phương án và tự luận" };
  const pool = (await allQuestions(env)).filter((q) => subjOf(q) === subj && (q.grade || 9) === grade && q.topic === topic && !q.hasFigure && (!thpt || type === "tron" || q.type === type)).sort(() => Math.random() - 0.5)
    .sort((x, y) => Math.abs(x.level - level) - Math.abs(y.level - level)); // bài mẫu cùng mức độ đứng trước để AI ra đề đúng tầm
  // kinds: dạng của từng câu (chỉ khi trộn dạng ở cấp 3); part: nhóm thứ mấy, mỗi nhóm nhận bài mẫu khác nhau nên không ra đề giống nhau
  const promptOf = (n, kinds, part = 0) => { const samples = thpt ? pool.slice(part * 3, part * 3 + 3) : pool.slice(0, 5); return `Tạo ${n} bài tập ${khtn ? "Khoa học tự nhiên" : "Toán"} ${grade} MỚI, chủ đề "${topic}", mức độ ${LEVELS[level]} theo bốn mức của Bộ Giáo dục (${LEVEL_GUIDE[level]}; tính theo sức một học sinh lớp ${grade}, không ra đề dễ hơn hay khó hơn mức này), ` +
    `loại: ${kinds ? kinds.map((k, i) => `bài ${i + 1} dạng ${TYPE_NAME[k]}`).join(", ") : TYPE_NAME[type]}. ` +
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
      (thpt ? `${q.choices?.length ? "\n" + q.choices.map((c, k) => (q.type === "dung_sai" ? "abcd"[k] + ") " : "ABCD"[k] + ". ") + c).join("\n") : ""}\nĐáp án: ${q.answer}\nLời giải: ${q.solution}` : "")).join("\n")}` : ""); };
  const strong = sess.role === "teacher" && !thpt && !b.save;
  let watch = {}; // báo dần số câu đã soạn (khi thầy cô chờ model mạnh)
  const ask = (n, kinds, part) => gemini(env, {
    system: tutorStyle(subj, grade) + gradeLine(grade, subj), prompt: promptOf(n, kinds, part), maxTokens: 32768,
    ...(strong ? { prefer: STRONG_MODELS, hedge: 25e3, timeout: 90e3 } : { hedge: 10e3, timeout: 45e3 }), ...(strong ? watch : {}),
    schema: { type: "ARRAY", items: { type: "OBJECT", properties: {
      question: { type: "STRING" }, type: { type: "STRING", enum: TYPES }, choices: { type: "ARRAY", items: { type: "STRING" } },
      solution: { type: "STRING" }, answer: { type: "STRING" } }, required: ["question", "type", "choices", "solution", "answer"],
      propertyOrdering: ["question", "type", "choices", "solution", "answer"] } },
  });
  // AI giải lại độc lập từng câu (mức suy nghĩ cao); chỉ giữ câu hai lần giải khớp nhau
  const verify = (items) => doubleCheck(items, (p, schema) => gemini(env, { system: tutorStyle(subj, grade), prompt: p, schema, level: "high", hedge: 10e3, timeout: 35e3 }));
  const one = async (n, kinds, part) => verify(checkQuestions(await ask(n, kinds, part)).good);
  // Cấp 3 AI phải nghĩ lâu: chia nhóm 2 câu, soạn và kiểm tra song song để cả lượt chỉ lâu bằng nhóm chậm nhất
  let part = 0;
  const make = async (n) => {
    if (strong) return checkQuestions(await ask(n)).good; // thầy cô xem lại từng câu trước khi giao
    if (!thpt) return (await one(n + 1)).slice(0, n); // soạn dư một câu, phòng khi có câu bị loại
    const kinds = type === "tron" ? QTYPES.filter((t) => t !== "tu_luan").sort(() => Math.random() - 0.5) : null, jobs = [];
    for (let i = 0; i < n; i += 2) { const m = Math.min(2, n - i); jobs.push(one(m, kinds && Array.from({ length: m }, (_, k) => kinds[(i + k) % kinds.length]), part++)); }
    const done = await Promise.allSettled(jobs), ok = done.filter((x) => x.status === "fulfilled");
    if (!ok.length) throw done[0].reason;
    return ok.flatMap((x) => x.value);
  };
  const work = async () => {
    // Lọc câu lỗi (LaTeX lạ, lời giải tự sửa, đáp án mâu thuẫn); thiếu thì hỏi thêm đúng 1 lần.
    // Học sinh luyện tập làm từng câu một nên có từ 1 câu là đưa ra ngay, không bắt em chờ soạn bù cho đủ.
    let items = await make(count);
    if (items.length < (sess.role === "student" ? 1 : count)) items = items.concat(await make(count - items.length).catch(() => [])).slice(0, count);
    if (!items.length) throw new Error("AI tạo câu chưa đạt (đáp án không khớp lời giải). Bấm tạo lại nhé.");
    const out = items.map((q, i) => ({ ...q, id: "g_" + Date.now().toString(36) + i, topic, level, grade, subj, ...(bai ? { bai } : {}), hasFigure: false, source: "Gemini tạo" }));
    // Luyện tập: lưu câu AI vừa tạo vào kho chung của khối để lần sau dùng lại, đỡ tốn lượt gọi Gemini.
    if (b.save) {
      out.forEach((q) => { q.id = "c_" + q.id.slice(2); q.source = "AI tạo khi luyện tập (cần kiểm tra)"; });
      const custom = await getJSON(env, "bank:custom", []);
      await putJSON(env, "bank:custom", [...custom, ...out].slice(-2000));
    }
    return out;
  };
  if (b.stream) return streamReply(ctx, async (send) => { watch = meter(send, "answer"); return { items: await work() }; });
  try {
    return json(await work());
  } catch (e) {
    return bad(e.message, 502);
  }
}
