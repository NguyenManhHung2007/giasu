import { GRADES, KHTN } from "../_grades.js";
// Dữ liệu tĩnh, không đọc KV; cho phép trình duyệt lưu đệm 1 giờ.
// Khoá 6..12 là môn Toán (giữ như cũ), khtn là môn Khoa học tự nhiên cùng cấu trúc.
export const onRequestGet = () => new Response(JSON.stringify({ ...GRADES, khtn: KHTN }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600" } });
