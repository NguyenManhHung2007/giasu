// Sổ lỗi sai: câu học sinh làm chưa đúng khi luyện tập, luyện đề, làm bài được giao.
// Lưu trong stats:<id>.wrong (bản ghi vốn đã được ghi mỗi lần chấm) nên không tốn thêm lượt ghi KV.
// Mỗi mục: { id, s: môn, t: lần sai gần nhất, n: số lần sai, k: số lần đã làm đúng lại, d: đến lúc này thì cần làm lại }
//   id là mã câu trong kho, hoặc "x:<mã đề>:<phần>.<câu>" với câu chỉ có trong đề gõ sẵn.
// Làm đúng lại lần đầu: hẹn 3 ngày sau làm lại lần nữa. Đúng cả lần đó thì câu ra khỏi sổ.
import { EXAMS } from "./_data/all.js";
import { subjOf } from "./_grades.js";
import { isAuto, autoGrade } from "./_qtype.js";

export const MAX_WRONG = 200, WAIT = 3 * 864e5;

// Ghi kết quả một câu vào sổ. Trả về "vao" (vừa ghi), "hen" (hẹn làm lại lần nữa), "xong" (ra khỏi sổ) hoặc "" (sổ không đổi)
export function noteAnswer(st, id, s, ok, now = Date.now()) {
  const list = (st.wrong ||= []), i = list.findIndex((w) => w.id === id), w = list[i];
  if (!ok) {
    if (w) list.splice(i, 1);
    list.unshift({ id, s: subjOf(s), t: now, n: (w?.n || 0) + 1, k: 0, d: now });
    if (list.length > MAX_WRONG) list.length = MAX_WRONG;
    return "vao";
  }
  if (!w || w.d > now) return ""; // chưa đến hẹn thì làm đúng cũng chưa tính
  if (w.k >= 1) { list.splice(i, 1); return "xong"; }
  w.k = 1; w.d = now + WAIT;
  return "hen";
}

// Ghi cả bài thi: rows = [{ id, s, q, ans }], chỉ các câu chấm tự động. Trả về số câu sai vừa ghi.
// Câu bỏ trống cũng tính là chưa biết làm, trừ khi em bỏ quá nửa đề (mở ra xem rồi nộp).
export function noteAll(st, rows, now = Date.now()) {
  const auto = rows.filter((r) => r.id && isAuto(r.q)), did = auto.filter((r) => r.ans);
  const count = did.length * 2 >= auto.length ? auto : did;
  let n = 0;
  for (const r of [...count].reverse()) if (noteAnswer(st, r.id, r.s, autoGrade(r.q, r.ans).correct, now) === "vao") n++;
  return n;
}

// Câu lẻ trong đề gõ sẵn → dạng câu hỏi của kho
export function examQuestion(id) {
  const [x, eid, key] = String(id).split(":");
  if (x !== "x") return null;
  const e = EXAMS.find((y) => y.id === eid), [si, qi] = String(key).split(".");
  const q = e?.sections[si]?.questions[qi];
  if (!q) return null;
  return { id, question: q.stem || "", type: q.type, choices: q.choices || [], answer: q.answer, solution: q.solution || "", topic: q.topic || "", difficulty: q.difficulty || 2,
    figure: q.figure || null, figureNote: q.figureNote || null, hasFigure: !q.figure && !!q.figureNote, grade: e.grade || 9, subj: subjOf(e), from: `Câu ${q.num}, ${e.title}` };
}
export const slotId = (e, s) => s.q.bankId || `x:${e.id}:${s.key}`;
