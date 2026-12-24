// Đề Toán cấp 3 máy ghép (functions/_mix.js): đúng 12 + 4 + 6 câu, 10 điểm, không trùng câu, không hai câu cùng khuôn, cùng mã thì cùng đề.
// Chạy: node scripts/test_mix.mjs   (thoát mã 1 nếu có lỗi)
import { MIXES, isMix, mixExam, mixIds } from "../functions/_mix.js";
import { BANK } from "../functions/_data/all.js";
const by = new Map(BANK.map((q) => [q.id, q])); let bad = 0; const no = (...a) => { bad++; console.log("LỖI", ...a); };
for (const k of Object.keys(MIXES)) {
  const all = new Set();
  for (let i = 0; i < 60; i++) {
    const id = `mix-${k}-2t${(i * 7919).toString(36).padStart(5, "0")}`, e = mixExam(id), n = e.sections.map((s) => s.questions.length);
    if (!isMix(id)) no(id, "mã không hợp lệ");
    if (n.join() !== "12,4,6" || e.totalPoints !== 10) no(id, n, e.totalPoints);
    const ids = mixIds(id).flat(), t = ids.map((x) => by.get(x).tpl).filter(Boolean);
    if (new Set(ids).size !== ids.length) no(id, "trùng câu"); if (new Set(t).size !== t.length) no(id, "hai câu cùng khuôn");
    if (JSON.stringify(mixIds(id)) !== JSON.stringify(mixIds(id)) || JSON.stringify(mixExam(id, mixIds(id))) !== JSON.stringify(e)) no(id, "không ổn định");
    ids.forEach((x) => all.add(x));
    if (i === 0) { const c = {}; ids.forEach((x) => { const q = by.get(x); c[q.grade + " " + q.topic.slice(0, 22)] = (c[q.grade + " " + q.topic.slice(0, 22)] || 0) + 1; }); console.log(k, JSON.stringify(c)); }
  }
  console.log(`  ${k}: 60 đề dùng ${all.size} câu khác nhau`);
}
for (const k of Object.keys(MIXES).filter((k) => !/[cd]$/.test(k))) for (let i = 0; i < 20; i++) if (mixIds(`mix-${k}-t${1e4 + i}`).flat().some((x) => by.get(x).v > 1)) no(k, "đề mã cũ dùng câu đợt mới");
if (isMix("mix-xx-abcd") || isMix("mix-tn-") || isMix("dp1")) no("nhận mã sai");
console.log(bad ? `${bad} lỗi` : "Không có lỗi"); process.exit(bad ? 1 : 0);
