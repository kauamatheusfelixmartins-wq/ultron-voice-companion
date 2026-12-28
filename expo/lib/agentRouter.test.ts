import { expect, test } from "bun:test";
import { routeToAgent } from "./agentRouter";

test("routes research requests to the researcher before generic calculation intent", () => {
  expect(routeToAgent("Pesquise energia solar").id).toBe("researcher");
  expect(routeToAgent("quanto custa uma bicicleta?").id).toBe("researcher");
  expect(routeToAgent("compare fontes de energia").id).toBe("researcher");
});

test("routes local calculations, reminders and memory to their specialists", () => {
  expect(routeToAgent("quanto é 12 vezes 8").id).toBe("analyst");
  expect(routeToAgent("me lembra amanhã às 8").id).toBe("planner");
  expect(routeToAgent("lembre que gosto de café").id).toBe("memory");
});

test("normalizes accents when identifying intent", () => {
  expect(routeToAgent("pesquise notícias sobre ciência").id).toBe("researcher");
  expect(routeToAgent("o que você lembra?").id).toBe("memory");
});

test("routes smart home requests to the limited home specialist", () => {
  expect(routeToAgent("ULTRON, apague a luz da sala").id).toBe("home");
  expect(routeToAgent("ligue a tomada inteligente").id).toBe("home");
  expect(routeToAgent("quero conectar Matter").id).toBe("home");
  expect(routeToAgent("abra o portão").id).toBe("home");
});

test("marks smart home as limited until real protocol adapters exist", async () => {
  const agent = (await import("./agentRouter")).listSpecialistAgents().find((item) => item.id === "home");
  expect(agent?.status).toBe("limited");
  expect(agent?.capability).toContain("ainda não conectados");
});
