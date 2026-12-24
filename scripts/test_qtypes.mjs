// Ba dạng câu chấm tự động: bản trên trình duyệt (public/js/qtypes.js) và trên máy chủ (functions/_qtype.js) phải hiểu câu trả lời giống nhau,
// và điểm câu đúng/sai theo đúng cách tính của Bộ (1 ý 0,1; 2 ý 0,25; 3 ý 0,5; 4 ý 1 điểm).
// Chạy: node scripts/test_qtypes.mjs   (thoát mã 1 nếu có lỗi)
import { readFileSync } from "fs";
import * as S from "../functions/_qtype.js";
globalThis.window = {};
new Function(readFileSync(new URL("../public/js/qtypes.js", import.meta.url), "utf8"))();
const C = window.QT;
let bad = 0;
const eq = (what, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log(`LỖI ${what}: ${JSON.stringify(a)} khác ${JSON.stringify(b)}`); } };

for (const s of ["DSSD", "Đ S S Đ", "a) Đúng, b) Sai, c) Sai, d) Đúng", "a) Đ; b) S; c) S; d) Đ", "ds-d", "", "----", "Đúng Sai", null]) eq("normDS " + s, C.normDS(s), S.normDS(s));
eq("đọc đúng/sai viết chữ", S.normDS("a) Đúng, b) Sai, c) Sai, d) Đúng"), "DSSD");
for (const [s, v] of [["2,5", 2.5], ["2.5", 2.5], ["−3", -3], ["1 200", 1200], ["$0{,}25$", 0.25], ["3/4", 0.75], ["\\frac{1}{4}", 0.25], ["abc", null], ["", null], ["1/0", null], ["12 cm", null]]) { eq("toNum " + s, S.toNum(s), v); eq("toNum trình duyệt " + s, C.toNum(s), v); }

const ds = { type: "dung_sai", choices: ["a", "b", "c", "d"], answer: "DSSD" };
for (const [a, v] of [["DSSD", 1], ["DSSS", 0.5], ["DSDS", 0.25], ["DDDS", 0.1], ["SDDS", 0], ["", 0], ["DSS-", 0.5]]) { eq("điểm " + a, S.autoGrade(ds, a).score, v); eq("đúng hết " + a, C.right(ds, a), S.autoGrade(ds, a).correct); }
const tln = { type: "tra_loi_ngan", answer: "2,5" };
for (const [a, v] of [["2,5", 1], ["2.50", 1], ["5/2", 1], ["2", 0], ["", 0]]) { eq("trả lời ngắn " + a, S.autoGrade(tln, a).score, v); eq("trả lời ngắn trình duyệt " + a, C.right(tln, a), !!v); }
const tn = { type: "trac_nghiem", choices: ["1", "2", "3", "4"], answer: "B" };
for (const [a, v] of [["B", 1], ["b", 1], ["A", 0], ["", 0]]) { eq("trắc nghiệm " + a, S.autoGrade(tn, a).score, v); eq("trắc nghiệm trình duyệt " + a, C.right(tn, a), !!v); }
for (const q of [ds, tln, tn, { type: "tu_luan" }]) eq("isAuto " + q.type, C.isAuto(q), S.isAuto(q));

// Kho câu và đề có sẵn: câu chấm tự động phải có đáp án dùng được và tự chấm đúng chính đáp án đó; không trùng mã câu
const { BANK, EXAMS } = await import("../functions/_data/all.js");
const autoQ = [...BANK.filter((q) => !q.hasFigure).map((q) => [q.id, q]), ...EXAMS.flatMap((e) => e.sections.flatMap((s, i) => s.questions.map((q, k) => [`${e.id} ${i}.${k}`, q])))].filter(([, q]) => S.isAuto(q) && q.answer);
for (const [id, q] of autoQ) {
  if (q.type !== "trac_nghiem" && S.badAnswer(q)) eq("đáp án " + id, q.answer, "đúng khuôn");
  if (q.type !== "trac_nghiem" || /^[A-D]$/.test(q.answer)) eq("tự chấm " + id, S.autoGrade(q, q.answer).score, 1);
}
eq("số mã câu", new Set(BANK.map((q) => q.id)).size, BANK.length);
eq("số mã đề", new Set(EXAMS.map((e) => e.id)).size, EXAMS.length);
console.log(`${autoQ.length} câu chấm tự động trong kho và đề`);
console.log(bad ? `${bad} lỗi` : "Không có lỗi");
process.exit(bad ? 1 : 0);
