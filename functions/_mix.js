// Đề Toán cấp 3 do máy ghép từ kho câu theo đúng khuôn đề tốt nghiệp THPT từ năm 2025: 12 trắc nghiệm, 4 đúng/sai, 6 trả lời ngắn, 90 phút.
// Mã đề: mix-<loại>-<hạt giống>. Cùng một mã luôn ra cùng một đề; bài đã nộp còn lưu danh sách câu (qids) nên sau này kho thay đổi vẫn xem lại đúng đề đã làm.
// Hạt giống 7 ký tự trở lên có chữ số đầu là đợt kho câu (vd 2abc123: dùng câu đợt 1 và 2). Thêm câu mới vào kho thì ghi "v" cho câu và tăng số này ở public/js/exams.js, đề đã giao trước đó giữ nguyên.
// Đợt 3 chưa có câu mới (câu thêm tiếp theo ghi "v": 4 và đổi chữ số đầu thành 4), chỉ xếp câu theo mức độ chia lại (level); đợt 1 và 2 vẫn xếp theo mức cũ (_data/muc_cu.js) nên thứ tự câu không đổi.
import { BANK } from "./_data/all.js";
import MUC_CU from "./_data/muc_cu.js";
import { GRADES } from "./_grades.js";

// ch: {lớp: trọng số từng chương}; đề tốt nghiệp nghiêng về lớp 12 theo tỉ lệ các đề của Bộ
export const MIXES = {
  tn: { name: "Thi tốt nghiệp THPT", grade: 12, ch: { 12: [5, 2.5, 1.5, 4, 4.5, 3], 11: [0.8, 0.8, 0, 0, 0, 1.2, 2, 0, 0], 10: [0, 0, 0, 0, 0, 0, 0, 0.5, 0.4] } },
  "12c": { name: "Giữa kì 1 lớp 12", grade: 12, ch: { 12: [4, 2.5] } },
  "12d": { name: "Giữa kì 2 lớp 12", grade: 12, ch: { 12: [0, 0, 0, 3, 3] } },
  "11c": { name: "Giữa kì 1 lớp 11", grade: 11, ch: { 11: [3, 3, 1.5] } },
  "11d": { name: "Giữa kì 2 lớp 11", grade: 11, ch: { 11: [0, 0, 0, 0, 0, 3, 3] } },
  "10c": { name: "Giữa kì 1 lớp 10", grade: 10, ch: { 10: [2, 2, 2.5] } },
  "10d": { name: "Giữa kì 2 lớp 10", grade: 10, ch: { 10: [0, 0, 0, 0, 0, 3, 3] } },
  "12a": { name: "Cuối kì 1 lớp 12", grade: 12, ch: { 12: [3, 2, 1.5] } },
  "12b": { name: "Cuối kì 2 lớp 12", grade: 12, ch: { 12: [0, 0, 0, 3, 3, 2] } },
  "11a": { name: "Cuối kì 1 lớp 11", grade: 11, ch: { 11: [2, 2, 1, 1.5, 2] } },
  "11b": { name: "Cuối kì 2 lớp 11", grade: 11, ch: { 11: [0, 0, 0, 0, 0, 2, 2.5, 1.5, 2] } },
  "10a": { name: "Cuối kì 1 lớp 10", grade: 10, ch: { 10: [1.5, 1.5, 2, 2, 1.2] } },
  "10b": { name: "Cuối kì 2 lớp 10", grade: 10, ch: { 10: [0, 0, 0, 0, 0, 2, 2.5, 1.5, 1.5] } },
};
const PARTS = [
  ["trac_nghiem", 12, 0.25, "Phần I. Trắc nghiệm nhiều phương án lựa chọn", "Mỗi câu chỉ chọn một phương án. Mỗi câu đúng được 0,25 điểm."],
  ["dung_sai", 4, 1, "Phần II. Trắc nghiệm đúng sai", "Mỗi ý chọn đúng hoặc sai. Đúng 1 ý được 0,1 điểm, 2 ý được 0,25 điểm, 3 ý được 0,5 điểm, cả 4 ý được 1 điểm."],
  ["tra_loi_ngan", 6, 0.5, "Phần III. Trả lời ngắn", "Điền đáp số là một số. Mỗi câu đúng được 0,5 điểm."],
];
export const isMix = (id) => /^mix-[a-z0-9]{2,3}-[a-z0-9]{4,10}$/.test(String(id)) && !!MIXES[String(id).split("-")[1]];

const THPT = BANK.filter((q) => (q.grade || 9) >= 10);
const verOf = (seed) => (seed.length > 6 && +seed[0]) || 1;
const byId = new Map(THPT.map((q) => [q.id, q]));
function rng(s) { // mulberry32 với hạt giống băm từ chuỗi
  let h = 1779033703; for (const c of s) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Chọn n câu một dạng: rải đều các chương, không lấy hai câu cùng khuôn (tpl), dễ xếp trước
function pick(chs, type, n, r, used, ver) {
  const pools = chs.map(({ topic, grade, w }) => ({ w, got: 0, at: r(), list: shuffle(THPT.filter((q) => (q.v || 1) <= ver && q.type === type && q.topic === topic && q.grade === grade && !used.has(q.id)), r) }));
  const out = [];
  while (out.length < n) {
    pools.sort((a, b) => (a.got + a.at) / a.w - (b.got + b.at) / b.w); // chương nào đang thiếu so với trọng số thì lấy trước
    let ok = false;
    for (const p of pools) {
      const k = p.list.findIndex((q) => (!q.tpl || !used.has(q.tpl)) && (ver < 2 || !used.has(q.question)));
      if (k < 0) continue;
      const q = p.list.splice(k, 1)[0];
      out.push(q); used.add(q.id); used.add(q.question); if (q.tpl) used.add(q.tpl); p.got++; ok = true; break;
    }
    if (!ok) break;
  }
  const lv = (q) => (ver < 3 ? MUC_CU.get(q.id) : q.level);
  return out.sort((a, b) => lv(a) - lv(b));
}

export function mixIds(id) {
  const [, kind, seed] = id.split("-"), m = MIXES[kind], r = rng(id + seed), used = new Set();
  const chs = Object.entries(m.ch).flatMap(([g, ws]) => ws.map((w, i) => ({ topic: GRADES[g].topics[i], grade: +g, w })).filter((c) => c.w));
  return PARTS.map(([type, n]) => pick(chs, type, n, r, used, verOf(seed)).map((q) => q.id));
}
export function mixExam(id, qids) {
  const [, kind, seed] = id.split("-"), m = MIXES[kind];
  const ids = qids || mixIds(id);
  const sections = PARTS.map(([type, , points, title, note], i) => ({ title, note, questions: (ids[i] || []).map((qid) => byId.get(qid)).filter(Boolean).map((q, k) => ({
    num: k + 1, points, type, stem: q.question, choices: q.choices, answer: q.answer, solution: q.solution, topic: q.topic, level: q.level, bankId: q.id, parts: [], figure: q.figure || null, solFigure: null, figureNote: q.figureNote || null })) })).filter((s) => s.questions.length);
  return { id, subj: "toan", grade: m.grade, mix: kind, title: `${m.name}, đề số ${seed.toUpperCase()}`, group: "Đề máy ghép từ kho câu", source: "", url: null, duration: 90, totalPoints: Math.round(sections.reduce((s, x) => s + x.questions.length * x.questions[0].points, 0) * 100) / 100, sections };
}
