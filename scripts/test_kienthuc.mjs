// Kiểm tra phần Kiến thức từng bài (public/js/kienthuc.js):
// - nút Kiến thức dưới mỗi câu mở đúng bài: đo trên các câu KHTN có ghi số bài và các câu Toán có ghi chương
// - mô phỏng ghi ở mỗi bài đều có thật, link SGK của bài nào cũng có
// Chạy: node scripts/test_kienthuc.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { BANK } from "../functions/_data/all.js";

const read = (f) => fs.readFileSync(new URL("../public/" + f, import.meta.url), "utf8");
const fold = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const web = new Function("fold", "addEventListener", "document", read("js/kienthuc.js") + "\nreturn { ktLessons, ktFor, sgkOf };")(fold, () => {}, {});
const lessons = (mon, g) => web.ktLessons(JSON.parse(read(`kt/${mon}/${g}.json`)));

// Câu đã ghi số bài thì mở đúng bài đó
const k9 = lessons("khtn", 9), q9 = BANK.find((q) => q.id === "k9-10-1");
assert.equal(web.ktFor(k9, q9).n, 10);

// Câu không ghi số bài: chọn theo lời văn
let n = 0, inTopic = 0, inGrade = 0;
for (const g of [6, 7, 8, 9]) {
  const all = lessons("khtn", g);
  for (const q of BANK) if (q.subj === "khtn" && q.grade === g && q.bai) {
    n++;
    inTopic += web.ktFor(all, { ...q, bai: 0 }).n === q.bai;
    inGrade += web.ktFor(all, { ...q, bai: 0, topic: "" }).n === q.bai;
  }
}
console.log(`KHTN: ${n} câu, chọn đúng bài ${(100 * inTopic / n).toFixed(1)}% khi biết chương, ${(100 * inGrade / n).toFixed(1)}% khi chỉ biết khối`);
assert(inTopic / n > 0.9 && inGrade / n > 0.87);
for (const [g, min] of [[9, 0.7], [10, 0.9], [11, 0.85], [12, 0.93]]) {
  const all = lessons("toan", g), qs = BANK.filter((q) => q.subj !== "khtn" && (q.grade || 9) === g && q.topic !== "Khác");
  const ok = qs.filter((q) => web.ktFor(all, { ...q, topic: "" }).tp === q.topic).length / qs.length;
  assert(qs.every((q) => web.ktFor(all, q).tp === q.topic), `Toán ${g}: có câu mở bài khác chương`);
  console.log(`Toán ${g}: ${qs.length} câu, bỏ tên chương vẫn đoán đúng chương ${(100 * ok).toFixed(1)}%`);
  assert(ok > min);
}

// Mô phỏng của bài và link SGK
const jsDir = new URL("../public/js/", import.meta.url);
const sims = new Set(fs.readdirSync(jsDir).filter((f) => /sims/.test(f)).flatMap((f) => [...read("js/" + f).matchAll(/\bid: ?"([\w-]+)"/g)].map((m) => m[1])));
// Hình 3D đang làm ở PR riêng: bài nào ghi sẵn thì nút Mô phỏng tự hiện khi hình có trên web, chưa có thì web bỏ qua
const SAP_CO = new Set(["cube8", "unroll9", "spin9", "oxyz12", "cross12"]);
let withSim = 0;
for (const [mon, gs] of [["toan", [6, 7, 8, 9, 10, 11, 12]], ["khtn", [6, 7, 8, 9]]]) for (const g of gs) for (const l of lessons(mon, g)) {
  if (mon === "toan") { (l.s || []).forEach((id) => assert(sims.has(id) || SAP_CO.has(id), `Toán ${g} bài ${l.n}: không có mô phỏng "${id}"`)); withSim += !!l.s?.length; }
  assert.match(web.sgkOf(g, mon, l), /href="https:\/\/[^"]+\d"/, `${mon} ${g} bài ${l.n}: thiếu link SGK`);
  if (mon === "khtn") assert(l.p > 0, `KHTN ${g} bài ${l.n}: thiếu trang SGK`);
}
console.log(`${withSim} bài Toán có mô phỏng. Phần kiến thức đạt.`);
