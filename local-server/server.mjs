import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";

const HOST = process.env.ULTRON_HOST || "127.0.0.1";
const TLS_CERT_FILE = process.env.ULTRON_TLS_CERT_FILE || "";
const TLS_KEY_FILE = process.env.ULTRON_TLS_KEY_FILE || "";
const PORT = Number(process.env.ULTRON_PORT || 8787);
const TOKEN = process.env.ULTRON_TOKEN || "";
const OLLAMA_URL = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
const MODEL = process.env.OLLAMA_MODEL || "qwen3:4b";
const MAX_BODY = 1024 * 1024;
const MAX_MESSAGES = 40;
const MAX_CONTENT = 20_000;

function json(response, status, payload) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  response.end(JSON.stringify(payload));
}

function authorized(request) {
  const supplied = request.headers.authorization || "";
  const expected = `Bearer ${TOKEN}`;
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return Boolean(TOKEN) && a.length === b.length && timingSafeEqual(a, b);
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) throw new Error("BODY_TOO_LARGE");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function validMessages(value) {
  return Array.isArray(value) &&
    value.length > 0 &&
    value.length <= MAX_MESSAGES &&
    value.every((item) =>
      item &&
      ["system", "user", "assistant"].includes(item.role) &&
      typeof item.content === "string" &&
      item.content.length > 0 &&
      item.content.length <= MAX_CONTENT
    );
}

const handler = async (request, response) => {
  const path = new URL(request.url || "/", "http://localhost").pathname;

  if (request.method === "GET" && path === "/health") {
    return json(response, 200, { ok: true, service: "ultron-local-bridge" });
  }

  if (request.method !== "POST" || path !== "/api/chat") {
    return json(response, 404, { error: "not_found" });
  }

  if (!authorized(request)) {
    return json(response, 401, { error: "unauthorized" });
  }

  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === "BODY_TOO_LARGE";
    return json(response, tooLarge ? 413 : 400, { error: tooLarge ? "body_too_large" : "invalid_json" });
  }

  if (!validMessages(body?.messages)) {
    return json(response, 400, {
      error: "invalid_messages",
      message: "Envie uma lista de mensagens válidas (system, user ou assistant).",
    });
  }

  const model = typeof body.model === "string" && /^[a-zA-Z0-9._:-]{1,100}$/.test(body.model)
    ? body.model
    : MODEL;

  try {
    const upstream = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model,
        messages: body.messages,
        stream: false,
      }),
      signal: AbortSignal.timeout(120_000),
    });

    if (!upstream.ok) {
      return json(response, 502, { error: "ollama_unavailable", message: "O Ollama não conseguiu processar a solicitação." });
    }

    const result = await upstream.json();
    const content = result?.message?.content;
    if (typeof content !== "string") {
      return json(response, 502, { error: "invalid_model_response" });
    }

    return json(response, 200, {
      text: content,
      model: typeof result.model === "string" ? result.model : model,
      done: result.done === true,
    });
  } catch {
    return json(response, 503, {
      error: "ollama_connection_failed",
      message: "Não foi possível alcançar o Ollama neste computador.",
    });
  }
};

if (!TOKEN) {
  console.error("Defina ULTRON_TOKEN antes de iniciar. O servidor não será iniciado sem autenticação.");
  process.exit(1);
}

if (!TLS_CERT_FILE || !TLS_KEY_FILE) {
  console.error("Defina ULTRON_TLS_CERT_FILE e ULTRON_TLS_KEY_FILE com um certificado TLS válido. HTTP não é iniciado.");
  process.exit(1);
}

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error("ULTRON_PORT inválida.");
  process.exit(1);
}

let server;
try {
  server = createServer({
    cert: readFileSync(TLS_CERT_FILE),
    key: readFileSync(TLS_KEY_FILE),
    minVersion: "TLSv1.2",
  }, handler);
} catch (error) {
  console.error("Não foi possível carregar o certificado/chave TLS:", error.message);
  process.exit(1);
}

server.listen(PORT, HOST, () => {
  console.log(`ULTRON local bridge HTTPS ativo em https://${HOST}:${PORT}`);
  console.log(`Modelo padrão: ${MODEL}. O endpoint do Ollama não é exposto diretamente.`);
});
