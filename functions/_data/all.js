// Gộp dữ liệu có sẵn của hai môn (Toán 6–9, KHTN 6–9, Toán 10–12). Mục nào không có subj là môn Toán (xem subjOf trong _grades.js).
import BANK_TOAN from "./bank.js";
import BANK_KHTN from "./bank_khtn.js";
import BANK_THPT from "./bank_thpt.js";
import EXAMS_TOAN from "./exams.js";
import EXAMS_KHTN from "./exams_khtn.js";
import EXAMS_THPT from "./exams_thpt.js";

export const BANK = [...BANK_TOAN, ...BANK_KHTN, ...BANK_THPT];
export const EXAMS = [...EXAMS_TOAN, ...EXAMS_KHTN, ...EXAMS_THPT];
