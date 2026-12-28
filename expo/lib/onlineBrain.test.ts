import { expect, test } from "bun:test";
import { askOnlineBrain, type ChatMessage } from "./onlineBrain";

const history: ChatMessage[] = [{ role: "user", content: "Explique por que o céu é azul." }];

test("sends an authenticated request to the HTTPS chat endpoint", async () => {
  let requestedUrl = "";
  let requestInit: RequestInit | undefined;
  const reply = await askOnlineBrain(
    { endpoint: "https://orion.example", token: "secret", model: "qwen3:4b" },
    history,
    async (input, init) => {
      requestedUrl = String(input);
      requestInit = init;
      return new Response(JSON.stringify({ text: "A luz azul se espalha mais na atmosfera.", model: "qwen3:4b" }), { status: 200 });
    },
  );

  expect(requestedUrl).toBe("https://orion.example/api/chat");
  expect(new Headers(requestInit?.headers).get("authorization")).toBe("Bearer secret");
  const body = JSON.parse(String(requestInit?.body));
  expect(body.messages[0].role).toBe("system");
  expect(body.messages[0].content).toContain("confira cálculos");
  expect(body.messages[0].content).toContain("Diferencie fatos confirmados, estimativas e hipóteses");
  expect(body.messages[0].content).toContain("Não revele raciocínio privado detalhado");
  expect(body.messages.at(-1)).toEqual(history[0]);
  expect(reply.text).toContain("atmosfera");
  expect(reply.model).toBe("qwen3:4b");
});

test("rejects non-HTTPS endpoints before making a request", async () => {
  let called = false;
  await expect(askOnlineBrain(
    { endpoint: "http://orion.local", token: "secret" },
    history,
    async () => { called = true; return new Response("{}"); },
  )).rejects.toThrow("HTTPS");
  expect(called).toBe(false);
});

test("reports rejected credentials without exposing the token", async () => {
  await expect(askOnlineBrain(
    { endpoint: "https://orion.example", token: "private-token" },
    history,
    async () => new Response("{}", { status: 401 }),
  )).rejects.toThrow("Token recusado");
});

test("rejects empty or malformed model responses", async () => {
  await expect(askOnlineBrain(
    { endpoint: "https://orion.example", token: "secret" },
    history,
    async () => new Response(JSON.stringify({ text: "  " }), { status: 200 }),
  )).rejects.toThrow("vazia");
});
