// Mức độ câu hỏi (functions/_level.js): câu nào trong kho cũng có mức 1–4, dữ liệu cũ trong KV vẫn hiện đúng, bản sửa của thầy cô không kéo mức cũ về.
// Chạy: node scripts/test_level.mjs   (thoát mã 1 nếu có lỗi)
import { BANK } from "../functions/_data/all.js";
import MUC_CU from "../functions/_data/muc_cu.js";
import { levelOf, LEVELS, LEVEL_GUIDE } from "../functions/_level.js";
import { allQuestions } from "../functions/api/bank.js";
let bad = 0; const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log("LỖI", m, "ra", a, "cần", b); } };

const xau = BANK.filter((q) => ![1, 2, 3, 4].includes(q.level) || "difficulty" in q);
eq(xau.length, 0, `câu trong kho thiếu mức hoặc còn mức cũ (${xau.slice(0, 3).map((q) => q.id)})`);
eq([LEVELS.length, LEVEL_GUIDE.length], [5, 5], "đủ bốn mức");
const dem = {}; for (const q of BANK) (dem[(q.subj === "khtn" ? "KHTN " : "Toán ") + (q.grade || 9)] ||= [0, 0, 0, 0])[q.level - 1]++;
console.table(Object.fromEntries(Object.entries(dem).map(([k, v]) => [k, Object.fromEntries(v.map((n, i) => [LEVELS[i + 1], n]))])));

eq(levelOf({ level: 4, difficulty: 1 }), 4, "ưu tiên level"); eq(levelOf({ difficulty: 3 }), 3, "mức cũ 3"); eq(levelOf({ level: "2" }), 2, "chữ số từ ô chọn");
eq(levelOf({ id: "ex_dp1_0", difficulty: 2 }), 0, "câu từ đề gõ sẵn không có mức"); eq(levelOf({ level: 9 }), 0, "mức lạ"); eq(levelOf(null), 0, "rỗng");

// Bản sửa cũ luôn kèm difficulty: giống mức gốc thì theo mức mới của kho, khác thì theo ý thầy cô
const q2 = BANK.find((q) => q.level === 1 && MUC_CU.get(q.id) === 2), q3 = BANK.find((q) => q.level === 3 && MUC_CU.get(q.id) === 2);
const kv = { "bank:custom": [{ id: "c_1", question: "a", type: "tu_luan", difficulty: 2 }, { id: "c_2", question: "b", type: "tu_luan", level: 4 }],
  "bank:override": { [q2.id]: { answer: "X", difficulty: 2 }, [q3.id]: { answer: "Y", difficulty: 1 }, [BANK[5].id]: { level: 4 } } };
const all = new Map((await allQuestions({ DB: { get: async (k, o) => (k in kv ? ((o?.type || o) === "json" ? kv[k] : JSON.stringify(kv[k])) : null) } })).map((q) => [q.id, q]));
eq([all.get(q2.id).level, all.get(q2.id).answer], [1, "X"], "chỉ sửa đáp án: giữ mức mới"); eq(all.get(q3.id).level, 2, "thầy cô đã hạ xuống Cơ bản");
eq(all.get(BANK[5].id).level, 4, "thầy cô chọn mức mới"); eq([all.get("c_1").level, all.get("c_2").level], [2, 4], "câu thầy cô tạo");
eq([...all.values()].filter((q) => !q.level || "difficulty" in q).length, 0, "câu trả về web");
console.log(bad ? `${bad} lỗi` : "Không có lỗi"); process.exit(bad ? 1 : 0);
