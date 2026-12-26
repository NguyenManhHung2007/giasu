// Kiểm tra phần gọi AI (functions/_lib.js) bằng Gemini giả: đổi model khi lỗi, chạy dự phòng khi chậm, trả lời dần, nhớ lại câu trả lời.
// Chạy: node scripts/test_ai.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { gemini, race, streamReply, meter, recall, remember, FAST_MODELS, STRONG_MODELS } from "../functions/_lib.js";
import { gradeAnswers, gradeWhole } from "../functions/_grade.js";

const env = { GEMINI_API_KEY: "k" };
const wait = (ms, sig) => new Promise((res, rej) => { const t = setTimeout(res, ms); sig?.addEventListener("abort", () => { clearTimeout(t); rej(new DOMException("aborted", "AbortError")); }); });
const ans = (text, finishReason = "STOP") => ({ candidates: [{ content: { parts: [{ text }] }, finishReason }] });
const reply = (o, status = 200) => new Response(JSON.stringify(o), { status });
const err = (status, message = "") => reply({ error: { code: status, message } }, status);
// Luồng SSE: mỗi phần tử là một đoạn; cắt ngang giữa chữ để thử việc ghép lại
const sse = (chunks, cut = 7) => { const raw = new TextEncoder().encode(chunks.map((c) => "data: " + JSON.stringify(c) + "\r\n\r\n").join("")); return new Response(new ReadableStream({ start(c) { for (let i = 0; i < raw.length; i += cut) c.enqueue(raw.slice(i, i + cut)); c.close(); } })); };
const part = (text, extra = {}) => ({ candidates: [{ content: { parts: [{ text, ...extra }] } }] });

let calls = [];
const mock = (fn) => { calls = []; globalThis.fetch = async (u, o) => { const model = String(u).match(/models\/([^:]+)/)[1], body = JSON.parse(o.body); calls.push({ model, body, url: String(u) }); return fn(model, body, o.signal, calls.length); }; };
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log("✓", name); };

await test("model nhanh đứng đầu, luôn bật suy nghĩ", async () => {
  mock(() => reply(ans("ok")));
  assert.equal(await gemini(env, { prompt: "x" }), "ok");
  assert.equal(calls[0].model, FAST_MODELS[0]);
  assert.equal(calls[0].body.generationConfig.thinkingConfig.thinkingLevel, "medium");
  assert.ok(calls[0].body.generationConfig.maxOutputTokens >= 16384);
});
await test("quá tải thì sang model kế tiếp; 3.5 Flash Lite được nâng mức suy nghĩ", async () => {
  mock((m) => (m === "a" ? err(503, "high demand") : reply(ans(m))));
  assert.equal(await gemini(env, { prompt: "x", prefer: ["a", "gemini-3.5-flash-lite"] }), "gemini-3.5-flash-lite");
  assert.equal(calls[1].body.generationConfig.thinkingConfig.thinkingLevel, "high");
});
await test("model đầu treo thì chạy dự phòng, huỷ model treo", async () => {
  let killed = false;
  mock(async (m, b, sig) => { if (m === "treo") { try { await wait(5000, sig); } catch (e) { killed = true; throw e; } } return reply(ans(m)); });
  const t = Date.now();
  assert.equal(await gemini(env, { prompt: "x", prefer: ["treo", "nhanh"], hedge: 40 }), "nhanh");
  assert.ok(Date.now() - t < 1000); await wait(5); assert.ok(killed);
});
await test("model trả lời kịp thì không gọi thêm model dự phòng", async () => {
  mock(async (m, b, sig) => { await wait(20, sig); return reply(ans(m)); });
  assert.equal(await gemini(env, { prompt: "x", prefer: ["m1", "m2"], hedge: 60 }), "m1");
  await wait(80); assert.equal(calls.length, 1);
});
await test("quá thời gian thì bỏ model đó", async () => {
  mock(async (m, b, sig) => { if (m === "lau") await wait(5000, sig); return reply(ans(m)); });
  assert.equal(await gemini(env, { prompt: "x", prefer: ["lau", "kip"], timeout: 30, hedge: 0 }), "kip");
});
await test("key sai thì báo ngay, không thử model khác", async () => {
  mock(() => err(400, "API key not valid"));
  await assert.rejects(gemini(env, { prompt: "x" }), /Key Gemini không hợp lệ/);
  assert.equal(calls.length, 1);
});
await test("tất cả đều bận thì chờ rồi thử lại đúng một lần", async () => {
  mock((m, b, s, k) => (k <= 7 ? err(503) : reply(ans("được"))));
  assert.equal(await gemini(env, { prompt: "x", prefer: ["p1", "p2"], pause: 5 }), "được");
  assert.equal(calls.length, 8);
  mock(() => err(429, "quota"));
  await assert.rejects(gemini(env, { prompt: "x", prefer: ["q1"], pause: 5 }), /thử lại sau một phút/);
  assert.equal(calls.length, 12);
});
await test("mọi model đều hết lượt trong ngày thì báo luôn, không chờ gọi lại", async () => {
  mock(() => err(429, "GenerateRequestsPerDay"));
  await assert.rejects(gemini(env, { prompt: "x", prefer: ["d1"], pause: 5000 }), (e) => /hết lượt miễn phí trong ngày/.test(e.message) && e.day);
  assert.equal(calls.length, 6);
  mock((m, b, s, k) => (k === 1 ? err(503) : k <= 6 ? err(429, "GenerateRequestsPerDay") : reply(ans("được")))); // còn model chỉ bận nhất thời: vẫn thử lại
  assert.equal(await gemini(env, { prompt: "x", prefer: ["d2"], pause: 5 }), "được");
});
await test("JSON bị cắt vì hết token thì sang model khác", async () => {
  mock((m) => (m === "cut" ? reply(ans('[{"a":1', "MAX_TOKENS")) : reply(ans('[{"a":2}]'))));
  assert.deepEqual(await gemini(env, { prompt: "x", prefer: ["cut", "du"], schema: { type: "ARRAY" } }), [{ a: 2 }]);
});
await test("trả lời dần: ghép đúng chữ tiếng Việt, bỏ phần suy nghĩ", async () => {
  mock(() => sse([part("nháp", { thought: true }), part("Chào "), part("em, số đẹp: "), ans("$x^2$")]));
  let got = "";
  assert.equal(await gemini(env, { prompt: "x", onText: (t) => (got += t) }), "Chào em, số đẹp: $x^2$");
  assert.equal(got, "Chào em, số đẹp: $x^2$");
  assert.match(calls[0].url, /streamGenerateContent\?alt=sse/);
});
await test("đang trả lời mà bị ngắt thì xoá phần dở và viết lại bằng model khác", async () => {
  for (const [k, broken] of [() => sse([part("Dở dang")]), () => sse([part("Dở dang"), { error: { code: 503, message: "overloaded" } }]), () => sse([part("Dở dang"), ans("", "RECITATION")])].entries()) { // tên model khác nhau: model vừa lỗi sẽ bị xếp cuối 30 giây
    mock((m) => (m === "dut" + k ? broken() : sse([part("Đủ "), ans("câu")])));
    let got = "", resets = 0;
    assert.equal(await gemini(env, { prompt: "x", prefer: ["dut" + k, "lanh"], onText: (t) => (got += t), onReset: () => { got = ""; resets++; } }), "Đủ câu");
    assert.equal(got, "Đủ câu"); assert.equal(resets, 1);
  }
});
await test("hai model cùng chạy: chỉ hiện chữ của một model", async () => {
  mock(async (m, b, sig) => { await wait(m === "cham" ? 60 : 10, sig); return sse([part(m + " "), ans("xong")]); });
  let got = "";
  assert.equal(await gemini(env, { prompt: "x", prefer: ["cham", "du-phong"], hedge: 20, onText: (t) => (got += t) }), "du-phong xong");
  await wait(80); assert.equal(got, "du-phong xong");
});
await test("một model có mặt hai lần: lần đầu treo thì lần gọi lại được dùng", async () => {
  mock(async (m, b, sig, k) => { if (k === 1) await wait(5000, sig); return m === "ban" ? err(503) : reply(ans(m + k)); });
  assert.equal(await gemini(env, { prompt: "x", prefer: ["l1", "ban", "l1"], hedge: 20 }), "l13");
});
await test("hai lần gọi đầu cùng treo thì có lần thứ ba, không quá ba lần cùng lúc", async () => {
  let live = 0, most = 0;
  mock(async (m, b, sig, k) => { most = Math.max(most, ++live); try { if (k <= 2) await wait(5000, sig); return reply(ans(m)); } finally { live--; } });
  assert.equal(await gemini(env, { prompt: "x", prefer: ["t1", "t2", "t3", "t4"], hedge: 20 }), "t3");
  await wait(60); assert.equal(calls.length, 3); assert.equal(most, 3);
});
await test("không gửi temperature (Gemini 3 để thấp thì hay nghĩ lòng vòng)", async () => {
  mock((m) => reply(ans(m)));
  await gemini(env, { prompt: "x" });
  assert.ok(!("temperature" in calls[0].body.generationConfig));
});
await test("cổng trung gian không cho trả lời dần thì tự gọi kiểu thường", async () => {
  for (const no of [() => err(404, "no route"), () => new Response("{}", { status: 200 })]) {
    let got = "";
    globalThis.fetch = async (u) => (/stream/.test(String(u)) ? no() : reply(ans("đủ câu")));
    assert.equal(await gemini(env, { prompt: "x", prefer: ["g1", "g2"], onText: (t) => (got += t) }), "đủ câu"); assert.equal(got, "đủ câu");
  }
});
await test("trình duyệt hiện chữ đều tay dù chữ về cả một lượt", async () => {
  const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8"), a = src.indexOf("function typist("), b = src.indexOf("\n}\n", a) + 2;
  const make = (hidden) => new Function("document", src.slice(a, b) + "\nreturn typist;")({ hidden, addEventListener() {}, removeEventListener() {} });
  const full = "Định lí Vi-ét nói về tổng và tích hai nghiệm. ".repeat(8), seen = [];
  let pen = make(false)((t) => seen.push(t));
  const t0 = Date.now(); pen.put(full); await pen.end();
  assert.equal(seen.at(-1), full); assert.ok(seen.length >= 8, `chỉ có ${seen.length} bước`); assert.ok(Date.now() - t0 < 2500);
  for (const s of seen) { assert.ok(full.startsWith(s)); assert.ok(s === full || /\s/.test(full[s.length])); } // trọn từ
  pen.put("Viết lại"); await pen.end(); assert.equal(seen.at(-1), "Viết lại"); // model khác viết lại từ đầu
  const once = []; pen = make(true)((t) => once.push(t)); pen.put(full); await pen.end(); assert.deepEqual(once, [full]); // tab đang ẩn
});
await test("race: hết model thì báo lỗi cuối", async () => {
  await assert.rejects(race(["a", "b"], async (m) => { throw new Error("lỗi " + m); }), /lỗi b/);
});
await test("streamReply gửi từng dòng, lỗi cũng thành một dòng", async () => {
  const read = async (work) => (await streamReply({}, work).text()).trim().split("\n").map((l) => JSON.parse(l)).filter((o) => !o.wait);
  assert.deepEqual(await read(async (send) => { send({ t: "a" }); send({ reset: 1 }); send({ t: "b" }); return { text: "b" }; }), [{ t: "a" }, { reset: 1 }, { t: "b" }, { done: 1, text: "b" }]);
  assert.deepEqual(await read(async () => { throw new Error("hỏng"); }), [{ error: "hỏng" }]);
});
await test("meter đếm đúng số câu dù khoá bị cắt ngang", async () => {
  const out = [], m = meter((o) => out.push(o.n), "question"), s = '[{"question":"a"},{"question":"b"},{"question":"c"}]';
  for (let i = 0; i < s.length; i += 3) m.onText(s.slice(i, i + 3));
  assert.deepEqual(out, [1, 2, 3]); m.onReset(); m.onText('{"question"'); assert.deepEqual(out.slice(3), [0, 1]);
});
await test("nhớ lại câu trả lời; môi trường không có bộ nhớ đệm vẫn chạy", async () => {
  assert.equal(await recall(["a"]), null); await remember(["a"], "x");
  const store = new Map(), had = Object.getOwnPropertyDescriptor(globalThis, "caches");
  Object.defineProperty(globalThis, "caches", { configurable: true, value: { default: { match: async (r) => store.get(r.url)?.clone(), put: async (r, v) => { store.set(r.url, v); } } } });
  await remember(["he", "de 1"], "Gợi ý 1");
  assert.equal(await recall(["he", "de 1"]), "Gợi ý 1"); assert.equal(await recall(["he", "de 2"]), null);
  had ? Object.defineProperty(globalThis, "caches", had) : delete globalThis.caches;
});
await test("nộp ảnh cả bài: đọc trước, chấm sau; câu không có bài làm được 0 điểm", async () => {
  const qs = [{ type: "tu_luan", question: "Giải x+1=2", answer: "x=1", points: 1 }, { type: "tu_luan", question: "Giải x+2=2", answer: "x=0", points: 1 }, { type: "trac_nghiem", question: "1+1", choices: ["1", "2", "3", "4"], answer: "B", points: 1 }];
  mock((m, b, s, k) => reply(ans(JSON.stringify(k === 1
    ? [{ index: 0, found: true, pages: [1], work: "$x = 1$", choice: "" }, { index: 1, found: false, work: "", choice: "" }, { index: 2, found: true, pages: [1], work: "", choice: "B" }]
    : [{ index: 0, soat: "đúng hết", rubric: [{ y: "Tìm x", max: 1, got: 1 }], score: 1, correct: true, feedback: "Tốt." }]))));
  const r = await gradeWhole(env, qs, [{}, {}, {}], ["data:image/jpeg;base64,AAAA"]);
  assert.equal(calls.length, 2);
  assert.ok(JSON.stringify(calls[0].body).includes("inline_data") && !JSON.stringify(calls[0].body).includes("rubric"));
  assert.ok(!JSON.stringify(calls[1].body).includes("inline_data"));
  assert.deepEqual(r.grading.map((g) => g.score), [1, 0, 1]);
  assert.match(r.grading[1].feedback, /Không tìm thấy bài làm/);
  mock(() => reply(ans(JSON.stringify([{ index: 0, found: true, pages: [1], work: "a", choice: "" }]))));
  await gradeWhole(env, qs, [{}, {}, {}], ["data:image/jpeg;base64,AAAA"], { score: false });
  assert.equal(calls.length, 1); // thầy cô chấm: chỉ đọc bài, không gọi AI chấm
});
await test("chấm bài lỗi thì để chờ thầy cô, không cho 0 điểm oan", async () => {
  mock(() => err(400, "API key not valid"));
  const [g] = await gradeAnswers(env, [{ type: "tu_luan", question: "q", answer: "a" }], [{ text: "bài" }]);
  assert.equal(g.pending, true);
});
assert.ok(!STRONG_MODELS.slice(0, 3).some((m) => /lite/.test(m)));
console.log(`Xong ${n} kiểm tra phần gọi AI.`);
