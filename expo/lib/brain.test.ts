import { expect, test } from "bun:test";

import { answerLocally } from "./brain";

const at = new Date(2026, 11, 18, 21, 48);
const first = () => 0;

test("says the time in Portuguese", () => {
  expect(answerLocally("Que horas são?", at)).toBe("Agora são 21 horas e 48 minutos.");
});

test("says today's and tomorrow's date", () => {
  expect(answerLocally("que dia é hoje", at)).toBe("Hoje é sexta-feira, 18 de dezembro de 2026.");
  expect(answerLocally("que dia é amanhã?", at)).toBe("Amanhã será sábado, 19 de dezembro de 2026.");
});

test("does sums from digits and from spoken numbers", () => {
  expect(answerLocally("quanto é 12 vezes 8", at)).toBe("12 vezes 8 é 96.");
  expect(answerLocally("vinte e cinco mais dezessete", at)).toBe("25 mais 17 é 42.");
  expect(answerLocally("10 dividido por 4", at)).toBe("10 dividido por 4 é 2,5.");
  expect(answerLocally("quanto é 20% de 150", at)).toBe("20 por cento de 150 é 30.");
  expect(answerLocally("raiz quadrada de 81", at)).toBe("A raiz quadrada de 81 é 9.");
  expect(answerLocally("8 dividido por zero", at)).toBe("Não dá para dividir por zero.");
});

test("counts the days to Christmas", () => {
  expect(answerLocally("quantos dias faltam para o Natal", at)).toBe("Faltam 7 dias para o Natal.");
});

test("draws a number inside the range asked for", () => {
  expect(answerLocally("sorteia um número entre 5 e 10", at, first)).toBe("O número sorteado é 5.");
  expect(answerLocally("sorteia um número entre 5 e 10", at, () => 0.999)).toBe("O número sorteado é 10.");
});

test("repeats what it is asked to say", () => {
  expect(answerLocally("Repita o carro está pronto", at)).toBe("O carro está pronto");
});

test("is honest about what it cannot answer", () => {
  expect(answerLocally("qual a capital da França", at)).toContain("não sei responder");
});
