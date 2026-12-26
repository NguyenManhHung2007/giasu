import { json, bad, readBody, getJSON, putJSON, uid, getSession, requireRole } from "../_lib.js";
import { checkQuestions } from "../_aicheck.js";
import { BANK } from "../_data/all.js";
import { gradeOf, subjOf } from "../_grades.js";
import { QTYPES, normDS } from "../_qtype.js";
import { levelOf } from "../_level.js";
import MUC_CU from "../_data/muc_cu.js";

const typeOf = (t) => (QTYPES.includes(t) ? t : "tu_luan");
// Câu đúng/sai lưu đáp án dạng "DSSD", các dạng khác giữ nguyên
const answerOf = (type, a) => (type === "dung_sai" ? normDS(a) : String(a || ""));

// Câu của kho mà thầy cô đã sửa. Bản sửa trước 25/12/2026 luôn kèm mức cũ (difficulty 1–3) dù không đổi mức: chỉ theo khi thầy cô đã chọn khác mức gốc.
function patched(q, { difficulty, ...o }) {
  if (!o.level && difficulty && MUC_CU.has(q.id) && difficulty !== MUC_CU.get(q.id)) o.level = [0, Math.min(2, q.level), 3, 4][difficulty];
  return { ...q, ...o, edited: true };
}
const withLevel = ({ difficulty, ...q }) => ({ ...q, level: levelOf({ ...q, difficulty }) || 2 });

export async function allQuestions(env) {
  const [custom, over] = await Promise.all([getJSON(env, "bank:custom", []), getJSON(env, "bank:override", {})]);
  // Câu AI tự lưu khi luyện tập (id c_) trước khi có bộ lọc: ẩn câu lỗi, sửa lệnh LaTeX bịa.
  const auto = (q) => String(q.source || "").startsWith("AI tạo khi luyện tập") && !q.edited;
  const ai = checkQuestions(custom.filter(auto)).good;
  const mine = custom.filter((q) => !auto(q));
  return [...[...mine, ...ai].map(withLevel), ...BANK.map((q) => (over[q.id] ? patched(q, over[q.id]) : q))];
}
export const strip = ({ answer, solution, ...q }) => q;

export async function onRequestGet({ request, env }) {
  const sess = await getSession(request, env);
  if (!sess) return bad("Cần đăng nhập.", 401);
  // ?subj=toan|khtn&grade=6..12: chỉ lấy câu của một môn, một khối cho nhẹ; không có thì trả hết
  const p = new URL(request.url).searchParams, want = p.get("subj"), g = +p.get("grade");
  const all = (await allQuestions(env)).filter((q) => (!want || subjOf(q) === subjOf(want)) && (!g || (q.grade || 9) === g));
  return json(sess.role === "teacher" ? all : all.map(strip));
}

export async function onRequestPost({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const b = await readBody(request);
  const items = (Array.isArray(b.items) ? b.items : []).filter((q) => q.question).map((q) => ({
    id: "c_" + uid(8), question: q.question, type: typeOf(q.type), choices: q.choices || [],
    answer: answerOf(q.type, q.answer), solution: q.solution || "", topic: q.topic || "Khác", level: levelOf(q) || 2, hasFigure: false,
    source: q.source || "Giáo viên tạo", grade: gradeOf(q.grade), subj: subjOf(q),
  }));
  const custom = await getJSON(env, "bank:custom", []);
  await putJSON(env, "bank:custom", [...items, ...custom].slice(0, 2000));
  return json(items);
}

// GV sửa đáp án / lời giải / chủ đề của một câu
export async function onRequestPut({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const b = await readBody(request);
  const patch = {};
  for (const k of ["question", "answer", "solution", "topic"]) if (typeof b[k] === "string") patch[k] = b[k].slice(0, 8000);
  if (levelOf(b)) patch.level = levelOf(b);
  if (QTYPES.includes(b.type)) { patch.type = b.type; if (patch.answer !== undefined) patch.answer = answerOf(b.type, patch.answer); }
  if (Array.isArray(b.choices)) patch.choices = b.type === "tu_luan" || b.type === "tra_loi_ngan" ? [] : b.choices.map((c) => String(c).slice(0, 1000)).slice(0, 6);
  if (String(b.id).startsWith("c_")) {
    const custom = await getJSON(env, "bank:custom", []);
    const q = custom.find((x) => x.id === b.id);
    if (!q) return bad("Không tìm thấy.", 404);
    Object.assign(q, patch, { edited: true });
    await putJSON(env, "bank:custom", custom);
    return json(q);
  }
  const base = BANK.find((q) => q.id === b.id);
  if (!base) return bad("Không tìm thấy.", 404);
  const over = await getJSON(env, "bank:override", {}), o = (over[b.id] = { ...(over[b.id] || {}), ...patch });
  if (patch.level) { delete o.difficulty; if (o.level === base.level) delete o.level; } // chỉ lưu mức khi khác mức của kho
  await putJSON(env, "bank:override", over);
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  const sess = await getSession(request, env);
  if (!requireRole(sess, "teacher")) return bad("Chỉ giáo viên.", 403);
  const id = new URL(request.url).searchParams.get("id");
  const custom = await getJSON(env, "bank:custom", []);
  await putJSON(env, "bank:custom", custom.filter((q) => q.id !== id));
  return json({ ok: true });
}
