// Kiểm tra sổ lỗi sai (functions/_wrong.js) và đếm ngược ngày thi (public/js/grades.js). Chạy: node scripts/test_wrong.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { noteAnswer, noteAll, examQuestion, slotId, WAIT, MAX_WRONG } from "../functions/_wrong.js";
import { EXAMS } from "../functions/_data/all.js";
import { isAuto } from "../functions/_qtype.js";

// Sai → vào sổ, cần làm lại ngay; đúng → hẹn; chưa đến hẹn thì không tính; đúng lần nữa khi đến hẹn → ra khỏi sổ
const st = {}, t0 = 1_800_000_000_000;
assert.equal(noteAnswer(st, "a", "toan", true, t0), ""); // làm đúng ngay từ đầu: không vào sổ
assert.equal(noteAnswer(st, "a", "toan", false, t0), "vao");
assert.equal(noteAnswer(st, "a", "toan", false, t0 + 5), "vao");
assert.deepEqual(st.wrong, [{ id: "a", s: "toan", t: t0 + 5, n: 2, k: 0, d: t0 + 5 }]);
assert.equal(noteAnswer(st, "a", "toan", true, t0 + 9), "hen");
assert.equal(noteAnswer(st, "a", "toan", true, t0 + 99), "");
assert.equal(st.wrong[0].d, t0 + 9 + WAIT);
assert.equal(noteAnswer(st, "a", "toan", true, t0 + 9 + WAIT), "xong");
assert.equal(st.wrong.length, 0);
// Hẹn rồi mà sai lại: làm lại từ đầu
noteAnswer(st, "b", "khtn", false, t0); noteAnswer(st, "b", "khtn", true, t0); noteAnswer(st, "b", "khtn", false, t0 + WAIT);
assert.deepEqual(st.wrong[0], { id: "b", s: "khtn", t: t0 + WAIT, n: 2, k: 0, d: t0 + WAIT });
for (let i = 0; i < MAX_WRONG + 20; i++) noteAnswer(st, "c" + i, "toan", false, t0);
assert.equal(st.wrong.length, MAX_WRONG);
assert.equal(st.wrong[0].id, "c" + (MAX_WRONG + 19)); // giữ các câu mới nhất

// Mọi câu chấm tự động của mọi đề gõ sẵn đều lấy lại được từ sổ, đúng đề bài và đáp án
let n = 0;
for (const e of EXAMS) {
  assert(!e.id.includes(":"), e.id);
  const rows = [];
  e.sections.forEach((s, si) => s.questions.forEach((q, qi) => {
    if (!isAuto(q)) return;
    const id = slotId(e, { q, key: `${si}.${qi}` }), back = examQuestion(id);
    assert.equal(back.question, q.stem); assert.equal(back.answer, q.answer); assert.equal(back.grade, e.grade || 9);
    rows.push({ id, s: e.subj, q, ans: q.answer }); n++;
  }));
  const all = {}, blank = {}, half = {};
  assert.equal(noteAll(all, rows, t0), 0); assert.deepEqual(all.wrong || [], []); // đúng hết: sổ trống
  assert.equal(noteAll(blank, rows.map((r) => ({ ...r, ans: "" })), t0), 0); // mở ra rồi nộp giấy trắng: không ghi
  if (rows.length > 3) assert.equal(noteAll(half, rows.map((r, i) => (i ? r : { ...r, ans: "" })), t0), 1); // bỏ trống một câu: ghi câu đó
}
assert.equal(examQuestion("x:khong-co:0.0"), null); assert.equal(examQuestion("abc"), null);

// Đếm ngược
const src = fs.readFileSync(new URL("../public/js/grades.js", import.meta.url), "utf8").match(/const EXAM_DAY[\s\S]*?\n}\n/)[0];
const examDay = new Function(src + "return examDay;")();
const at = (s) => examDay(12, Date.parse(s + "+07:00"));
assert.deepEqual([at("2026-12-24T09:00").left, at("2026-12-24T09:00").days], [169, "11–12/6/2027"]);
assert.equal(at("2027-06-10T23:59").left, 1);
assert.equal(at("2027-06-11T00:01").left, 0);
assert.equal(at("2027-06-12T20:00").days, "11–12/6/2027");
assert.equal(at("2027-06-13T00:01").days, "11–12/6/2028");
assert.equal(examDay(11), null);
console.log(`Sổ lỗi sai: ${n} câu trong ${EXAMS.length} đề lấy lại được. Đếm ngược ngày thi đúng.`);
