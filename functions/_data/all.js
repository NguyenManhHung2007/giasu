// Gộp dữ liệu có sẵn của hai môn. Mục nào không có subj là môn Toán (xem subjOf trong _grades.js).
import BANK_TOAN from "./bank.js";
import BANK_KHTN from "./bank_khtn.js";
import EXAMS_TOAN from "./exams.js";
import EXAMS_KHTN from "./exams_khtn.js";

export const BANK = [...BANK_TOAN, ...BANK_KHTN];
export const EXAMS = [...EXAMS_TOAN, ...EXAMS_KHTN];
