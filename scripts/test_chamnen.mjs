// Kiểm tra chấm bài chạy nền (functions/_job.js, api/exams, api/assignments) với KV giả và Gemini giả:
// nộp xong có câu trả lời ngay, chấm xong mới có điểm; lượt chấm bị ngắt thì chấm tiếp; không cộng XP hai lần; không đè điểm thầy cô.
// Chạy: node scripts/test_chamnen.mjs
import assert from "node:assert/strict";
import { makeSessionCookie } from "../functions/_lib.js";
import { LEASE, MAX_TRY } from "../functions/_job.js";
import * as exam from "../functions/api/exams/[id].js";
import * as examList from "../functions/api/exams/index.js";
import * as assign from "../functions/api/assignments/[id].js";
import * as assignList from "../functions/api/assignments/index.js";

// Các lần nghỉ chờ AI (hàng chục giây) rút còn 1/200
const realTimeout = globalThis.setTimeout;
globalThis.setTimeout = (f, ms, ...a) => realTimeout(f, (ms || 0) / 200, ...a);
const nap = (ms) => new Promise((ok) => realTimeout(ok, ms));

const store = new Map();
let puts = [];
const env = { GEMINI_API_KEY: "k", SESSION_SECRET: "s", DB: {
  get: async (k, t) => { const v = store.get(k); return v == null ? null : t === "json" ? JSON.parse(v) : v; },
  put: async (k, v) => { puts.push(k); store.set(k, v); }, delete: async (k) => void store.delete(k) } };
const kv = (k) => JSON.parse(store.get(k) ?? "null"), set = (k, v) => store.set(k, JSON.stringify(v));

// Gemini giả: chấm đúng hết mọi câu; hold: giữ câu trả lời tới khi gọi release()
let ai = 0, mode = "ok", gate = null, release = () => {};
const hold = () => { gate = new Promise((ok) => (release = () => { gate = null; ok(); })); };
globalThis.fetch = async (u, o) => {
  ai++;
  if (gate) await gate;
  if (mode !== "ok") return new Response(JSON.stringify({ error: { message: mode === "day" ? "GenerateRequestsPerDay" : "high demand" } }), { status: mode === "day" ? 429 : 503 });
  const body = JSON.parse(o.body), text = body.contents[0].parts.map((p) => p.text || "").join("\n"), idx = [...text.matchAll(/index (\d+)/g)].map((m) => +m[1]);
  const read = /tách bài làm ra theo từng câu/.test(text);
  const out = [...new Set(idx)].map((index) => (read ? { index, found: true, pages: [1], work: "$x = 1$", choice: "" } : { index, soat: "đúng hết", rubric: [{ y: "Cả bài", max: 1, got: 1 }], score: 1, correct: true, feedback: "Tốt." }));
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] }, finishReason: "STOP" }] }));
};

const cookie = async (who) => (await makeSessionCookie(env, who)).split(";")[0];
const HS = { role: "student", id: "hs1" }, GV = { role: "teacher", uid: "owner" };
async function call(fn, who, { id, body, q = "", method = body ? "POST" : "GET" } = {}) {
  const request = new Request("https://x/api/y" + q, { method, headers: { cookie: await cookie(who) }, body: body ? JSON.stringify(body) : undefined });
  const jobs = [];
  const r = await fn({ request, env, params: { id }, waitUntil: (p) => jobs.push(p) });
  return { r, jobs };
}
const ask = async (...a) => { const { r } = await call(...a); assert.match(r.headers.get("content-type"), /^application\/json/); return r.json(); };
// Đọc luồng trả lời hai chặng: saved() chờ dòng "đã nhận bài", done() chờ dòng có điểm
async function stream(...a) {
  const { r, jobs } = await call(...a);
  assert.match(r.headers.get("content-type"), /ndjson/);
  const rd = r.body.getReader(), dec = new TextDecoder(), rows = [];
  let buf = "";
  const until = async (f) => { for (;;) { const x = rows.find(f); if (x) return x; const { value, done } = await rd.read(); if (done) return null; buf += dec.decode(value, { stream: true }); const l = buf.split("\n"); buf = l.pop(); rows.push(...l.filter(Boolean).map((s) => JSON.parse(s))); } };
  return { saved: () => until((o) => o.saved), done: () => until((o) => o.done || o.error), jobs };
}
const old = (k, f) => { const v = kv(k); f(v); set(k, v); }; // sửa dữ liệu để giả lượt chấm đã quá hạn
function fresh() {
  store.clear(); puts = []; ai = 0; mode = "ok"; gate = null;
  set("teachers", [{ id: "owner", name: "Thầy", role: "admin", status: "active" }]);
  set("students", [{ id: "hs1", name: "Lan", grade: 9, teacherId: "owner" }]);
  const q = (id, type, x = {}) => ({ id, type, question: "Giải $x + 1 = 2$", choices: [], answer: "1", solution: "", points: 1, grade: 9, ...x });
  const base = { title: "Bài 1", studentIds: ["hs1"], teacherId: "owner", questions: [q("q1", "tu_luan"), q("q2", "trac_nghiem", { choices: ["1", "2", "3", "4"], answer: "A" })] };
  set("assignments", ["ai", "teacher", "both"].map((g) => ({ ...base, id: g, grading: g })));
}
const answers = { "0.0.0": "x = 1", "0.0": "bài làm" }, img = "data:image/jpeg;base64,AAAA";
const submit = (extra) => ({ action: "submit", mode: "ai", answers, stream: true, ...extra });
const work = [{ text: "x = 1" }, { choice: "A" }];
let n = 0;
const test = async (name, fn) => { fresh(); await fn(); n++; console.log("✓", name); };

// ---------- Luyện đề ----------
await test("luyện đề: báo đã nhận bài khi AI chưa chấm xong, chấm xong mới có điểm và XP", async () => {
  hold();
  const s = await stream(exam.onRequestPost, HS, { id: "dp1", body: submit({ pages: [img] }) });
  const a = (await s.saved()).attempt;
  assert.equal(a.status, "grading"); assert.equal(a.running, true); assert.equal(a.job, undefined); assert.equal(a.score, undefined);
  assert.equal(kv("examatt:hs1")[0].status, "grading"); assert.equal(kv("stats:hs1"), null);
  assert.equal((await ask(exam.onRequestGet, HS, { id: "dp1", q: `?attempt=${a.id}&status=1` })).state, "running");
  assert.equal((await ask(examList.onRequestGet, HS)).find((e) => e.id === "dp1").grading, a.id);
  const T = await ask(examList.onRequestGet, GV);
  assert.deepEqual(T.running.map((x) => [x.name, x.due]), [["Lan", false]]); assert.equal(T.queue.length, 0);
  release();
  const d = await s.done();
  assert.equal(d.attempt.status, "done"); assert.equal(d.attempt.score, d.attempt.total); assert.equal(d.attempt.running, undefined);
  assert.equal(d.xp, 100); assert.equal(kv("stats:hs1").xp, 100); assert.equal(kv("stats:hs1").exams, 1);
  assert.equal(kv("examatt:hs1").length, 1); assert.equal(kv("examatt:hs1")[0].job, undefined);
  assert.equal(s.jobs.length, 1); // giữ máy chủ chạy tiếp khi em đóng trang
  assert.deepEqual(puts.filter((k) => !k.startsWith("teachers")), [`exampages:hs1:${a.id}`, "examatt:hs1", "examatt:hs1", "stats:hs1"]);
  assert.equal((await ask(exam.onRequestGet, HS, { id: "dp1", q: `?attempt=${a.id}&status=1` })).state, "done");
});
await test("luyện đề: trang web bản cũ (không xin luồng) vẫn nhận đủ kết quả một lần", async () => {
  const d = await ask(exam.onRequestPost, HS, { id: "dp1", body: submit({ stream: undefined, pages: [img] }) });
  assert.equal(d.attempt.status, "done"); assert.equal(d.pages.length, 1); assert.equal(d.xp, 100); assert.ok(d.exam);
});
await test("luyện đề: bỏ trống hoặc tự chấm thì có kết quả ngay, không gọi AI", async () => {
  const a = await ask(exam.onRequestPost, HS, { id: "dp1", body: submit({ answers: {} }) });
  assert.equal(a.attempt.status, "done"); assert.equal(a.attempt.score, 0);
  const b = await ask(exam.onRequestPost, HS, { id: "dp1", body: submit({ mode: "self" }) });
  assert.equal(b.attempt.status, "selfcheck");
  const c = await ask(exam.onRequestPost, HS, { id: "dp1", body: submit({ mode: "teacher" }) });
  assert.equal(c.attempt.status, "teacher"); assert.equal(ai, 0);
  assert.deepEqual(kv("examatt:hs1").map((x) => x.status), ["teacher", "done"]); // bài tự chấm còn dở được thay bằng bài mới
});
await test("luyện đề: lượt chấm bị ngắt thì chờ hết hạn rồi chấm tiếp, XP cộng một lần", async () => {
  hold();
  const s = await stream(exam.onRequestPost, HS, { id: "dp1", body: submit({ pages: [img] }) }), id = (await s.saved()).attempt.id;
  const run = { action: "run", attemptId: id, stream: true };
  assert.ok((await ask(exam.onRequestPost, HS, { id: "dp1", body: run })).again > 100); // lượt đầu còn hạn: không chấm chồng
  old("examatt:hs1", (l) => (l[0].job.at -= LEASE + 1));
  assert.equal((await ask(examList.onRequestGet, GV)).running[0].due, true);
  const s2 = await stream(exam.onRequestPost, GV, { id: "dp1", body: { ...run, studentId: "hs1" } }); // thầy cô mở danh sách trước
  assert.equal((await s2.saved()).attempt.running, true); assert.equal(kv("examatt:hs1")[0].job.n, 2);
  release();
  assert.equal((await s2.done()).attempt.status, "done"); assert.ok((await s.done()).attempt); // lượt cũ về trễ: không ghi đè, không cộng XP
  assert.equal(kv("examatt:hs1")[0].status, "done");
  assert.equal(kv("stats:hs1").xp, 100); assert.equal(kv("examatt:hs1").length, 1);
});
await test("luyện đề: AI bận thì hẹn chấm lại, quá số lượt thì để em chọn cách khác, nhờ chấm lại được", async () => {
  mode = "busy";
  const s = await stream(exam.onRequestPost, HS, { id: "dp1", body: submit() }), id = (await s.saved()).attempt.id, d = await s.done();
  assert.equal(d.again, 30); assert.equal(d.attempt.running, true);
  for (let i = 2; i <= MAX_TRY; i++) {
    old("examatt:hs1", (l) => (l[0].job.after = 1));
    const x = await (await stream(exam.onRequestPost, HS, { id: "dp1", body: { action: "run", attemptId: id, stream: true } })).done();
    assert.equal(!!x.again, i < MAX_TRY);
  }
  let a = kv("examatt:hs1")[0];
  assert.equal(a.status, "selfcheck"); assert.ok(a.pendingKeys.length); assert.equal(a.job, undefined); assert.equal(kv("stats:hs1"), null);
  mode = "ok";
  const r = await stream(exam.onRequestPost, HS, { id: "dp1", body: { action: "run", retry: true, attemptId: id, stream: true } });
  assert.equal((await r.saved()).attempt.status, "grading");
  a = (await r.done()).attempt; assert.equal(a.status, "done"); assert.equal(kv("stats:hs1").xp > 0, true);
});
await test("luyện đề: hết lượt AI trong ngày thì báo ngay, không hẹn lại; bài gửi cả thầy cô thì chuyển thầy cô", async () => {
  mode = "day";
  const a = await (await stream(exam.onRequestPost, HS, { id: "dp1", body: submit({ pages: [img] }) })).done();
  assert.equal(a.again, undefined); assert.equal(a.attempt.status, "selfcheck"); assert.match(a.attempt.aiError, /hết lượt/);
  const b = await (await stream(exam.onRequestPost, HS, { id: "dp1", body: submit({ mode: "both" }) })).done();
  assert.equal(b.attempt.status, "teacher"); assert.equal((await ask(examList.onRequestGet, GV)).queue.length, 1);
});
await test("luyện đề: thầy cô chấm xong trước AI thì giữ điểm thầy cô", async () => {
  hold();
  const s = await stream(exam.onRequestPost, HS, { id: "dp1", body: submit({ mode: "both" }) }), id = (await s.saved()).attempt.id;
  await ask(exam.onRequestPost, GV, { id: "dp1", body: { action: "tgrade", studentId: "hs1", attemptId: id, scores: {} } });
  release();
  const d = await s.done();
  assert.equal(d.attempt.gradedBy, "teacher"); assert.equal(kv("examatt:hs1")[0].score, 0); assert.equal(kv("stats:hs1").xp, 30);
});
await test("luyện đề: thầy cô làm thử thì chờ có điểm, không lưu bài", async () => {
  const d = await ask(exam.onRequestPost, GV, { id: "dp1", body: submit({ stream: undefined }) });
  assert.equal(d.attempt.status, "done"); assert.ok(d.attempt.score > 0); assert.equal(kv("examatt:undefined"), null); assert.ok(!puts.some((k) => k.startsWith("exam")));
});

// ---------- Bài thầy cô giao ----------
await test("bài giao: báo đã nhận bài, phần trắc nghiệm có kết quả trước, chấm xong mới có điểm", async () => {
  hold();
  const s = await stream(assign.onRequestPost, HS, { id: "ai", body: { answers: work, stream: true } }), a = (await s.saved()).submission;
  assert.equal(a.running, true); assert.equal(a.score, null); assert.equal(a.grading[0].pending, true); assert.equal(a.grading[1].correct, true);
  const mine = (await ask(assignList.onRequestGet, HS)).find((x) => x.id === "ai").submitted;
  assert.equal(mine.running, true); assert.equal(mine.score, null);
  const st = (await ask(assignList.onRequestGet, GV)).find((x) => x.id === "ai").status.hs1;
  assert.deepEqual([st.running, st.due, st.pending], [true, false, false]);
  assert.match((await ask(assign.onRequestPost, HS, { id: "ai", body: { answers: work } })).error, /đã nộp/);
  release();
  const d = await s.done();
  assert.equal(d.submission.score, 10); assert.equal(d.xp, 100); assert.equal(d.submission.running, undefined);
  const x = kv("sub:ai:hs1"); assert.equal(x.job, undefined); assert.equal(x.ai.score, 10); assert.equal(kv("stats:hs1").submitted, 1); assert.equal(kv("stats:hs1").xp, 100);
});
await test("bài giao: nộp ảnh, câu trắc nghiệm chưa chọn chờ AI đọc chứ không báo sai", async () => {
  hold();
  const s = await stream(assign.onRequestPost, HS, { id: "both", body: { answers: [], pages: [img], stream: true } }), a = (await s.saved()).submission;
  assert.equal(a.grading[1].pending, true); release();
  const d = (await s.done()).submission; assert.equal(d.waitingTeacher, true); assert.equal(d.ai.score, 5);
});
await test("bài giao thầy cô chấm: không lộ điểm AI, có ảnh thì tách bài ngầm, thầy cô lưu điểm thì cộng XP đủ một lần", async () => {
  const s = await stream(assign.onRequestPost, HS, { id: "teacher", body: { answers: work, pages: [img], stream: true } });
  const a = (await s.saved()).submission; assert.equal(a.waiting, true); assert.equal(a.score, null);
  const d = await s.done(); assert.equal(d.xp, 20); assert.equal(d.submission.score, null); assert.match(d.submission.answers[0].text, /x = 1/);
  await ask(assign.onRequestPut, GV, { id: "teacher", method: "PUT", body: { studentId: "hs1", grading: [{ score: 1 }, { score: 1 }] } });
  assert.equal(kv("stats:hs1").xp, 100);
});
await test("bài giao: thầy cô chấm trước AI thì giữ điểm thầy cô, XP vẫn đủ", async () => {
  hold();
  const s = await stream(assign.onRequestPost, HS, { id: "ai", body: { answers: work, stream: true } }); await s.saved();
  assert.match((await ask(assign.onRequestPut, GV, { id: "ai", method: "PUT", body: { studentId: "hs1", aiGrade: true } })).error, /AI đang chấm/);
  await ask(assign.onRequestPut, GV, { id: "ai", method: "PUT", body: { studentId: "hs1", grading: [{ score: 0.5 }, { score: 1 }] } });
  release(); await s.done();
  const x = kv("sub:ai:hs1"); assert.equal(x.score, 7.5); assert.equal(x.reviewed, true); assert.equal(x.job, undefined);
  assert.equal(kv("stats:hs1").xp, 80); assert.equal(kv("stats:hs1").submitted, 1);
});
await test("bài giao: thầy cô cho làm lại lúc AI đang chấm thì bài cũ không sống lại", async () => {
  hold();
  const s = await stream(assign.onRequestPost, HS, { id: "ai", body: { answers: work, stream: true } }); await s.saved();
  await ask(assign.onRequestDelete, GV, { id: "ai", method: "DELETE", q: "?student=hs1" });
  release(); const d = await s.done();
  assert.equal(d.submission, null); assert.equal(kv("sub:ai:hs1"), null); assert.equal(kv("stats:hs1"), null);
});
await test("bài giao: lượt chấm bị ngắt, AI bận, quá số lượt thì để thầy cô chấm", async () => {
  mode = "busy";
  const s = await stream(assign.onRequestPost, HS, { id: "ai", body: { answers: work, stream: true } });
  assert.equal((await s.done()).again, 30);
  old("sub:ai:hs1", (x) => { x.job.after = undefined; x.job.at -= LEASE + 1; x.job.n = MAX_TRY; }); // lượt cuối bị ngắt
  const d = await ask(assign.onRequestPost, GV, { id: "ai", body: { action: "run", studentId: "hs1", stream: true } });
  assert.equal(d.submission.running, undefined); assert.equal(d.submission.grading[0].pending, true);
  assert.equal((await ask(assignList.onRequestGet, GV)).find((x) => x.id === "ai").status.hs1.pending, true);
});
await test("học sinh không chấm tiếp hộ bài của bạn khác", async () => {
  hold();
  const s = await stream(exam.onRequestPost, HS, { id: "dp1", body: submit() }), id = (await s.saved()).attempt.id;
  set("students", [...kv("students"), { id: "hs2", name: "Minh", grade: 9, teacherId: "owner" }]);
  const HS2 = { role: "student", id: "hs2" };
  assert.match((await ask(exam.onRequestPost, HS2, { id: "dp1", body: { action: "run", attemptId: id, studentId: "hs1" } })).error, /Không tìm thấy/);
  assert.equal((await ask(exam.onRequestGet, HS2, { id: "dp1", q: `?attempt=${id}&status=1` })).state, "none");
  assert.match((await ask(assign.onRequestPost, HS2, { id: "ai", body: { action: "run", studentId: "hs1" } })).error, /Không tìm thấy/);
  release(); await s.done();
});
await nap(20);
console.log(`Xong ${n} kiểm tra chấm bài chạy nền.`);
process.exit(0);
