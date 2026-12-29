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

import { type Reminder, clearedReply, dueText, listReply, parseCommand } from "./brain";

function created(heard: string) {
  const command = parseCommand(heard, at);
  if (command?.type !== "create") throw new Error(`not created: ${JSON.stringify(command)}`);
  return command;
}

test("creates an alarm for the next time the clock shows that hour", () => {
  const alarm = created("criar alarme para as 7 horas");
  expect(alarm.kind).toBe("alarm");
  expect(alarm.at).toEqual(new Date(2026, 11, 19, 7, 0));
  expect(alarm.reply).toBe("Alarme criado para amanhã às 7:00.");
  expect(created("me acorda às seis e meia da manhã").at).toEqual(new Date(2026, 11, 19, 6, 30));
  expect(created("alarme às 8 da noite").at).toEqual(new Date(2026, 11, 19, 20, 0));
  expect(created("coloca um alarme para 7:30").at).toEqual(new Date(2026, 11, 19, 7, 30));
  expect(created("alarme às 23h").at).toEqual(new Date(2026, 11, 18, 23, 0));
});

test("creates a reminder from now, keeping what to remember", () => {
  const reminder = created("Me lembra de tomar remédio daqui a 20 minutos");
  expect(reminder.kind).toBe("reminder");
  expect(reminder.at).toEqual(new Date(2026, 11, 18, 22, 8));
  expect(reminder.label).toBe("Tomar remédio");
  expect(reminder.reply).toBe("Lembrete criado para hoje às 22:08: Tomar remédio.");
  expect(created("me avisa em uma hora e meia").at).toEqual(new Date(2026, 11, 18, 23, 18));
  expect(created("me lembre daqui a meia hora de desligar o forno").label).toBe("Desligar o forno");
});

test("creates a reminder for a day and time", () => {
  const reminder = created("Lembrete amanhã às 15:30 reunião com o cliente");
  expect(reminder.at).toEqual(new Date(2026, 11, 19, 15, 30));
  expect(reminder.label).toBe("Reunião com o cliente");
  expect(created("cria um lembrete depois de amanhã às 9 horas para pagar a conta").at).toEqual(new Date(2026, 11, 20, 9, 0));
  expect(created("me lembra ao meio dia de almoçar").at).toEqual(new Date(2026, 11, 19, 12, 0));
});

test("asks again instead of guessing a time", () => {
  expect(parseCommand("me lembra de ligar para a mãe", at)?.type).toBe("unclear");
  expect(parseCommand("cria um alarme", at)?.type).toBe("unclear");
  expect(parseCommand("alarme hoje às 8 da noite", at)).toEqual({
    type: "unclear",
    reply: "Esse horário de hoje já passou. Diga outro horário.",
  });
});

test("lists and clears, and leaves other questions alone", () => {
  expect(parseCommand("quais são meus lembretes", at)).toEqual({ type: "list" });
  expect(parseCommand("cancelar todos os alarmes", at)).toEqual({ type: "clear" });
  expect(parseCommand("quanto é 2 mais 2", at)).toBeNull();
  expect(parseCommand("que horas são", at)).toBeNull();
});

test("says what is scheduled and what is due", () => {
  const list: Reminder[] = [
    { id: "a", kind: "alarm", label: "", at: new Date(2026, 11, 19, 7, 0).getTime() },
    { id: "b", kind: "reminder", label: "Beber água", at: new Date(2026, 11, 18, 22, 0).getTime() },
  ];
  expect(listReply(list, at)).toBe("Você tem 2 marcados: Alarme, amanhã às 7:00; Beber água, hoje às 22:00.");
  expect(listReply([], at)).toBe("Você não tem alarmes nem lembretes marcados.");
  expect(dueText(list[0] as Reminder)).toBe("Alarme das 7:00.");
  expect(dueText(list[1] as Reminder)).toBe("Lembrete: Beber água.");
  expect(clearedReply(2)).toBe("Pronto. Apaguei 2 alarmes e lembretes.");
});


test("identifies itself as ULTRON in Brazilian Portuguese", () => {
  expect(answerLocally("quem é você", at)).toBe("Eu sou o ULTRON, seu assistente de voz. Estou ouvindo você em português.");
  expect(answerLocally("qual é seu nome", at)).toContain("ULTRON");
});

test("uses the ULTRON identity in greetings and goodbye", () => {
  expect(answerLocally("oi", at)).toBe("Boa noite. ULTRON online. Como posso ajudar?");
  expect(answerLocally("tchau", at)).toBe("Até logo. Vou ficar por aqui.");
});
