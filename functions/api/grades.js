import { GRADES } from "../_grades.js";
// Dữ liệu tĩnh, không đọc KV; cho phép trình duyệt lưu đệm 1 giờ.
export const onRequestGet = () => new Response(JSON.stringify(GRADES), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600" } });
