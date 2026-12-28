import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";

async function freePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

test("bridge rejects unauthorized requests and adapts Ollama responses", async (t) => {
  const port = await freePort();
  const token = "test-token-with-at-least-thirty-two-characters";
  const upstream = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    const parsed = JSON.parse(body);
    assert.equal(parsed.model, "qwen3:0.6b");
    assert.equal(parsed.stream, false);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ message: { content: " ULTRON conectado. " } }));
  });
  upstream.listen(0, "127.0.0.1");
  await once(upstream, "listening");
  const upstreamPort = upstream.address().port;
  const child = spawn(process.execPath, ["server.mjs"], {
    cwd: new URL(".", import.meta.url),
    env: { ...process.env, HOST: "127.0.0.1", PORT: String(port), ULTRON_BRIDGE_TOKEN: token,
      OLLAMA_URL: `http://127.0.0.1:${upstreamPort}`, OLLAMA_MODEL: "qwen3:0.6b" },
    stdio: "ignore",
  });
  t.after(() => { child.kill(); upstream.close(); });
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try { await fetch(`http://127.0.0.1:${port}/api/chat`, { method: "POST" }); ready = true; break; }
    catch { await new Promise((resolve) => setTimeout(resolve, 50)); }
  }
  assert.equal(ready, true, "bridge should start");

  const denied = await fetch(`http://127.0.0.1:${port}/api/chat`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  });
  assert.equal(denied.status, 401);

  const accepted = await fetch(`http://127.0.0.1:${port}/api/chat`, {
    method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ model: "qwen3:0.6b", messages: [{ role: "user", content: "hello" }] }),
  });
  assert.equal(accepted.status, 200);
  assert.deepEqual(await accepted.json(), { text: "ULTRON conectado.", model: "qwen3:0.6b" });
});
