import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const OLLAMA_URL = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/+$/, "");
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || "qwen3:0.6b";
const ACCESS_TOKEN = process.env.ULTRON_BRIDGE_TOKEN || "";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "").split(",").map((v) => v.trim()).filter(Boolean);
const MAX_BODY_BYTES = 128 * 1024;
const REQUEST_TIMEOUT_MS = 90_000;

if (ACCESS_TOKEN.length < 32) {
  throw new Error("ULTRON_BRIDGE_TOKEN must contain at least 32 characters.");
}
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

function authorized(value) {
  if (typeof value !== "string" || !value.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(value.slice(7));
  const expected = Buffer.from(ACCESS_TOKEN);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function sendJson(response, status, payload, origin) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    ...(origin ? { "access-control-allow-origin": origin, vary: "Origin" } : {}),
  });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error("Payload too large"), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw Object.assign(new Error("Invalid JSON"), { status: 400 }); }
}

function validMessages(value) {
  return Array.isArray(value) && value.length > 0 && value.length <= 21 &&
    value.every((item) => item && ["system", "user", "assistant"].includes(item.role) &&
      typeof item.content === "string" && item.content.trim().length > 0 && item.content.length <= 20_000);
}

const server = createServer(async (request, response) => {
  const origin = request.headers.origin;
  const corsOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : "";
  if (request.method === "OPTIONS" && request.url === "/api/chat") {
    if (origin && !corsOrigin) return sendJson(response, 403, { error: "Origin not allowed" });
    response.writeHead(204, {
      ...(corsOrigin ? { "access-control-allow-origin": corsOrigin, vary: "Origin" } : {}),
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
      "access-control-max-age": "600",
    });
    return response.end();
  }
  if (request.method !== "POST" || request.url !== "/api/chat") {
    return sendJson(response, 404, { error: "Not found" });
  }
  if (origin && !corsOrigin) return sendJson(response, 403, { error: "Origin not allowed" });
  if (!authorized(request.headers.authorization)) {
    return sendJson(response, 401, { error: "Unauthorized" }, corsOrigin);
  }
  if (!String(request.headers["content-type"] || "").toLowerCase().includes("application/json")) {
    return sendJson(response, 415, { error: "Content-Type must be application/json" }, corsOrigin);
  }

  try {
    const body = await readJson(request);
    if (!body || !validMessages(body.messages)) {
      return sendJson(response, 400, { error: "Invalid messages" }, corsOrigin);
    }
    const model = typeof body.model === "string" && body.model.trim() ? body.model.trim() : DEFAULT_MODEL;
    if (model !== DEFAULT_MODEL) {
      return sendJson(response, 400, { error: "Requested model is not allowed" }, corsOrigin);
    }

    const upstream = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: DEFAULT_MODEL, messages: body.messages, stream: false }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!upstream.ok) {
      return sendJson(response, 502, { error: "Model server unavailable" }, corsOrigin);
    }
    const result = await upstream.json();
    const text = result?.message?.content;
    if (typeof text !== "string" || !text.trim()) {
      return sendJson(response, 502, { error: "Model returned an empty response" }, corsOrigin);
    }
    return sendJson(response, 200, { text: text.trim(), model: DEFAULT_MODEL }, corsOrigin);
  } catch (error) {
    const status = Number.isInteger(error?.status) ? error.status : 502;
    const message = status === 413 ? "Payload too large" : status === 400 ? "Invalid JSON" : "Model server unavailable";
    return sendJson(response, status, { error: message }, corsOrigin);
  }
});

server.listen(PORT, HOST, () => {
  process.stdout.write(`ULTRON bridge listening on ${HOST}:${PORT}; Ollama: ${OLLAMA_URL}; model: ${DEFAULT_MODEL}\n`);
});
