import { json, bad, readBody, getJSON, putJSON, getSession, addXP, awardBadges } from "../_lib.js";
import { allQuestions } from "./bank.js";
import { gradeAnswers } from "../_grade.js";
import { subjOf } from "../_grades.js";
import { noteAnswer, examQuestion } from "../_wrong.js";
import { levelOf } from "../_level.js";

const XP = [20, 10, 15, 20, 30]; // XP thưởng thêm khi đúng cả câu, theo mức độ 1–4 (ô đầu: câu chưa rõ mức)

// Học sinh (hoặc GV thử) nộp 1 câu luyện tập → chấm + nhận XP
export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  const b = await readBody(request);
  let q = (await allQuestions(env)).find((x) => x.id === b.qid);
  // Bài do Gemini vừa tạo (chưa lưu vào kho) được gửi kèm nguyên câu hỏi
  if (!q && b.q && String(b.q.id || "").startsWith("g_")) q = { ...b.q, level: levelOf(b.q) || 1 };
  // Câu lẻ của đề gõ sẵn: chỉ mở khi câu đó nằm trong sổ lỗi sai của em (để không lộ đáp án đề chưa làm)
  if (!q && sess.role === "student" && String(b.qid).startsWith("x:") && (await getJSON(env, `stats:${sess.id}`, {})).wrong?.some((w) => w.id === b.qid)) q = examQuestion(b.qid);
  if (!q) return bad("Không tìm thấy câu hỏi.", 404);
  const [r] = await gradeAnswers(env, [q], [{ text: b.text, choice: b.choice, image: b.image }]);
  let stats = null, newBadges = [];
  if (sess.role === "student" && !r.pending) {
    const gained = r.score > 0 ? Math.round(5 + r.score * XP[levelOf(q)]) : 1; // làm sai vẫn được 1 XP vì đã cố gắng
    stats = await addXP(env, sess.id, gained, "Luyện tập");
    stats.practiced++;
    if (r.correct) stats.correct++;
    stats.topics = stats.topics || {};
    if (q.topic) {
      const t = (stats.topics[q.topic] ||= { n: 0, c: 0 });
      t.n++; if (r.correct) t.c++;
    }
    if (!String(q.id).startsWith("g_")) r.book = noteAnswer(stats, q.id, subjOf(q), r.correct); // câu AI vừa soạn, chưa lưu vào kho thì không ghi sổ
    newBadges = awardBadges(stats);
    await putJSON(env, `stats:${sess.id}`, stats);
    r.xp = gained;
  }
  return json({ ...r, answer: q.answer, solution: q.solution, stats, newBadges });
}
