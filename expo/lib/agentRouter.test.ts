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
