// Ba dạng câu chấm tự động theo cấu trúc đề thi tốt nghiệp THPT từ 2025 (không cần AI):
//   trac_nghiem   4 phương án, answer "A".."D"
//   dung_sai      choices = 4 ý a) b) c) d), answer = chuỗi 4 chữ D (đúng) / S (sai), vd "DSSD"
//   tra_loi_ngan  answer là một số viết kiểu Việt Nam, vd "2,5" hoặc "-3"
// Học sinh trả lời bằng một chuỗi: "B", "DS-D" (dấu - là ý bỏ trống), "2,5".
// Trình duyệt có bản tương ứng ở public/js/qtypes.js; scripts/test_qtypes.mjs kiểm tra hai bản khớp nhau.
export const QTYPES = ["trac_nghiem", "dung_sai", "tra_loi_ngan", "tu_luan"];
export const isAuto = (q) => (q.type === "trac_nghiem" || q.type === "dung_sai" ? !!q.choices?.length : q.type === "tra_loi_ngan");

export const normMCQ = (s) => String(s ?? "").trim().toUpperCase().replace(/[^A-D]/g, "").slice(0, 1);
export const normDS = (s) => {
  const t = String(s ?? "").normalize("NFC").replace(/đúng/gi, "D").replace(/sai/gi, "S").replace(/[a-d]\s*[).:]/gi, " ").replace(/đ/gi, "D").toUpperCase().replace(/[^DS_-]/g, "").replace(/_/g, "-");
  return /[DS]/.test(t) ? (t + "----").slice(0, 4) : "";
};
// "2,5" "−3" "1 000" "3/4" "$0{,}25$" → số; không đọc được thì null
export function toNum(s) {
  const t = String(s ?? "").replace(/[$\s\u00a0]/g, "").replace(/\{,\}/g, ",").replace(/[−–]/g, "-").replace(/^\+/, "").replace(/\\d?frac\{(-?\d+)\}\{(\d+)\}/, "$1/$2");
  const f = t.match(/^(-?\d+)\/(\d+)$/);
  if (f) return +f[2] ? f[1] / f[2] : null;
  return /^-?\d+([.,]\d+)?$/.test(t) ? +t.replace(",", ".") : null;
}
const sameShort = (a, b) => {
  const x = toNum(a), y = toNum(b);
  if (x !== null && y !== null) return Math.abs(x - y) < 1e-9;
  const n = (s) => String(s ?? "").replace(/[$\s]/g, "").toLowerCase();
  return !!n(a) && n(a) === n(b);
};
export const normAns = (q, s) => (q.type === "dung_sai" ? normDS(s) : q.type === "tra_loi_ngan" ? String(s ?? "").trim().slice(0, 40) : normMCQ(s));

// Điểm câu đúng/sai theo số ý đúng: 1 ý 0,1; 2 ý 0,25; 3 ý 0,5; 4 ý 1 điểm
export const DS_SCORE = [0, 0.1, 0.25, 0.5, 1];
const vn = (x) => String(x).replace(".", ",");
// Chấm một câu: trả về { score 0..1, correct, feedback }
export function autoGrade(q, ans) {
  const a = normAns(q, ans);
  if (q.type === "dung_sai") {
    const key = normDS(q.answer), show = "Đáp án: " + [...key].map((c, i) => `${"abcd"[i]}) ${c === "D" ? "Đúng" : "Sai"}`).join(", ") + ".";
    if (!a) return { score: 0, correct: false, feedback: `Chưa làm câu này. ${show}` };
    const n = [...key].filter((c, i) => c === a[i]).length, score = DS_SCORE[n] ?? 0;
    return { score, correct: n === 4, feedback: n === 4 ? "Đúng cả 4 ý!" : `Đúng ${n} trên 4 ý, được ${vn(score)} điểm nếu câu này 1 điểm. ${show}` };
  }
  if (q.type === "tra_loi_ngan") {
    const ok = sameShort(a, q.answer);
    return { score: ok ? 1 : 0, correct: ok, feedback: !a ? `Chưa trả lời. Đáp số đúng là ${q.answer}.` : ok ? "Chính xác!" : `Chưa đúng. Đáp số đúng là ${q.answer}.` };
  }
  const ok = !!a && a === normMCQ(q.answer);
  return { score: ok ? 1 : 0, correct: ok, feedback: a ? (ok ? "Chính xác!" : `Chưa đúng. Đáp án đúng là ${normMCQ(q.answer)}.`) : "Chưa chọn đáp án." };
}
// Đáp án có đúng kiểu của dạng câu không (dùng khi AI hoặc giáo viên soạn câu)
export function badAnswer(q) {
  if (q.type === "trac_nghiem") return q.choices?.length !== 4 ? "trắc nghiệm không đủ 4 phương án" : /^[A-D]$/.test(String(q.answer).trim()) ? "" : "đáp án không phải A, B, C, D";
  if (q.type === "dung_sai") return q.choices?.length !== 4 ? "câu đúng/sai không đủ 4 ý" : /^[DS]{4}$/.test(normDS(q.answer)) ? "" : "đáp án đúng/sai không đủ 4 ý";
  if (q.type === "tra_loi_ngan") return toNum(q.answer) === null ? "đáp số trả lời ngắn phải là một số" : "";
  return "";
}
