import { json, gemini, cleanToken } from "../_lib.js";

// Kiểm tra nhanh cấu hình: có KV, có key Gemini, gọi thử Gemini được không. Không bao giờ trả key ra ngoài.
export async function onRequestGet({ env }) {
  const out = { db: !!env.DB, geminiKey: !!env.GEMINI_API_KEY, baseUrl: env.GEMINI_BASE_URL ? "AI Gateway/tuỳ chỉnh" : "mặc định", gatewayToken: !!env.GEMINI_GATEWAY_TOKEN };
  if (env.GEMINI_GATEWAY_TOKEN) {
    const raw = String(env.GEMINI_GATEWAY_TOKEN), c = cleanToken(raw);
    out.gatewayTokenRawLength = raw.length;
    out.gatewayTokenCleanLength = c.length;
    out.gatewayTokenHadOddChars = raw.trim().replace(/^Bearer\s+/i, "") !== c;
  }
  if (env.GEMINI_API_KEY) {
    const k = String(env.GEMINI_API_KEY).trim();
    out.keyFormat = k.startsWith("AQ.") ? "AQ." : k.startsWith("AIza") ? "AIza" : "lạ";
    out.keyLength = k.length;
    out.keyHadSpaces = k !== env.GEMINI_API_KEY || /\s/.test(k);
    try {
      out.gemini = (await gemini(env, { prompt: "Trả lời đúng một chữ: OK", maxTokens: 512, level: "low" })).trim().slice(0, 20);
    } catch (e) {
      out.geminiError = e.message.slice(0, 400);
    }
  }
  return json(out);
}
