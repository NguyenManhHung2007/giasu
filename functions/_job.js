/* Chấm bài chạy nền: nhận bài, lưu lại, trả lời học sinh ngay ("đã nhận bài"), rồi AI mới chấm và ghi điểm vào bài.
   Bài đang chấm có trường job = { id: mã lượt chấm, at: lúc bắt đầu, n: lượt thứ mấy, after: AI bận thì hẹn lúc này chấm lại }.
   Chấm xong thì bỏ job. Cloudflare chỉ cho máy chủ chạy tiếp 30 giây sau khi học sinh đóng trang, nên lượt chấm có thể bị cắt giữa chừng:
   quá LEASE mà job vẫn còn thì ai mở web lên trước (học sinh hoặc thầy cô, xem public/js/chambai.js) sẽ gọi action "run" để chấm tiếp. */
import { uid, json, streamReply, putJSON } from "./_lib.js";

export const LEASE = 180e3, CAP = 150e3, REST = 30e3, MAX_TRY = 3; // CAP < LEASE: lượt cũ chắc chắn đã dừng thì lượt mới mới được chạy
export const newJob = (old) => ({ id: uid(6), at: Date.now(), n: (old?.n || 0) + 1 });
const until = (job) => job.after || job.at + LEASE;
export const due = (job, now = Date.now()) => !!job && now >= until(job);
export const secsLeft = (job, now = Date.now()) => Math.max(1, Math.ceil((until(job) - now) / 1000));
export const stateOf = (x) => (!x ? "none" : !x.job ? "done" : due(x.job) ? "due" : "running");
// Bản gửi cho trình duyệt: giấu chi tiết lượt chấm, chỉ báo đang chấm hay không
export const pub = (x) => x && { ...x, job: undefined, running: x.job ? true : undefined };

// AI bận nhất thời (nhiều người dùng cùng lúc, quá tải) thì đáng chấm lại; hết lượt trong ngày thì không
export const busyErr = (e) => !!e?.busy && !e.day;
export function within(p, ms = CAP) {
  let t;
  return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(Object.assign(new Error("AI chấm quá lâu."), { busy: true })), ms); })]).finally(() => clearTimeout(t));
}

// KV chỉ cho ghi một khoá mỗi giây một lần: ghi trượt thì chờ rồi ghi lại, không để mất kết quả đã chấm
export async function keep(env, key, value) {
  for (let i = 0; ; i++) {
    try { return await putJSON(env, key, value); } catch (e) { if (i >= 3) throw e; await new Promise((ok) => setTimeout(ok, 1100)); }
  }
}

// Trả lời hai chặng: dòng {saved: 1, ...} ngay khi đã lưu bài, dòng {done: 1, ...} khi chấm xong. Trang web bản cũ (không xin stream) thì chờ như trước.
export async function twoStep(ctx, b, saved, work) {
  if (!b.stream) return json({ ...saved, ...(await work()) });
  return streamReply(ctx, async (send) => { send({ saved: 1, ...saved }); return work(); });
}
