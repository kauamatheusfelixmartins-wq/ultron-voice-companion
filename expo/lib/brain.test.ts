import { expect, test } from "bun:test";

import { answerLocally } from "./brain";

const at = new Date(2026, 11, 18, 21, 48);

test("says the time in Portuguese", () => {
  expect(answerLocally("Que horas são?", at)).toBe("Agora são 21 horas e 48 minutos.");
});

test("says today's date in Portuguese", () => {
  expect(answerLocally("que dia é hoje", at)).toBe("Hoje é sexta-feira, 18 de dezembro de 2026.");
});

test("is honest about what it cannot answer yet", () => {
  expect(answerLocally("qual a capital da França", at)).toContain("ainda não está conectada");
});
