// What ULTRON can answer on the phone itself, without any server.

const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  tres: 3,
  quatro: 4,
  cinco: 5,
  seis: 6,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
  onze: 11,
  doze: 12,
  treze: 13,
  quatorze: 14,
  catorze: 14,
  quinze: 15,
  dezesseis: 16,
  dezessete: 17,
  dezoito: 18,
  dezenove: 19,
  vinte: 20,
  trinta: 30,
  quarenta: 40,
  cinquenta: 50,
  sessenta: 60,
  setenta: 70,
  oitenta: 80,
  noventa: 90,
  cem: 100,
  mil: 1000,
};

const JOKES = [
  "Por que o livro de matemática estava triste? Porque tinha muitos problemas.",
  "O que o zero disse para o oito? Que cinto bonito!",
  "Por que o computador foi ao médico? Porque estava com vírus.",
  "O que é um pontinho azul brilhando no escuro? Sou eu, esperando você falar.",
  "Qual é o café mais perigoso do mundo? O ex-presso.",
  "Por que a planta não usa celular? Porque já tem raiz.",
];

const FACTS = [
  "O mel não estraga. Já foram encontrados potes com milhares de anos ainda bons para comer.",
  "Um polvo tem três corações.",
  "A luz do Sol leva cerca de oito minutos para chegar à Terra.",
  "As bananas são levemente radioativas, por causa do potássio que elas têm.",
  "Cerca de sessenta por cento da Floresta Amazônica fica no Brasil.",
  "O coração de um adulto bate por volta de cem mil vezes por dia.",
];

const CHEERS = [
  "Um passo de cada vez. O importante é não parar.",
  "Você já passou por dias difíceis antes e chegou até aqui. Vai dar certo.",
  "Comece pelo mais simples. O resto vem depois.",
  "Respire fundo. Você dá conta disso.",
];

const NUM = "(\\d+(?:\\.\\d+)?)";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Lowercase text with digits for number words, keeping the signs a sum needs. */
function mathText(heard: string): string {
  return heard
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/(\d)\.(\d{3})\b/g, "$1$2")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/[^a-z0-9.+\-*/x÷% ]/g, " ")
    .replace(/[a-z]+/g, (word) => (word in NUMBER_WORDS ? String(NUMBER_WORDS[word]) : word))
    .replace(/\s+/g, " ")
    .trim();
}

/** "20 e 5" said as one number becomes 25. */
function joinTens(text: string): string {
  return text.replace(/\b([2-9]0) e (\d)\b/g, (_, tens: string, units: string) => String(Number(tens) + Number(units)));
}

function say(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded).replace(".", ",");
}

function pick<T>(list: readonly T[], random: () => number): T {
  return list[Math.min(list.length - 1, Math.floor(random() * list.length))] as T;
}

function calculate(text: string): string | null {
  let m = new RegExp(`${NUM} ?(?:por cento|%) (?:de|do|da) ${NUM}`).exec(text);
  if (m) return `${say(Number(m[1]))} por cento de ${say(Number(m[2]))} é ${say((Number(m[1]) * Number(m[2])) / 100)}.`;

  m = new RegExp(`raiz quadrada de ${NUM}`).exec(text);
  if (m) return `A raiz quadrada de ${say(Number(m[1]))} é ${say(Math.sqrt(Number(m[1])))}.`;

  m = new RegExp(`${NUM} (?:ao quadrado|elevado a 2)`).exec(text);
  if (m) return `${say(Number(m[1]))} ao quadrado é ${say(Number(m[1]) ** 2)}.`;

  m = new RegExp(`${NUM} ?(mais|\\+|menos|-|vezes|x|\\*|multiplicado por|dividido por|/|÷) ?${NUM}`).exec(text);
  if (!m) return null;
  const a = Number(m[1]);
  const b = Number(m[3]);
  const op = m[2] as string;
  if (op === "mais" || op === "+") return `${say(a)} mais ${say(b)} é ${say(a + b)}.`;
  if (op === "menos" || op === "-") return `${say(a)} menos ${say(b)} é ${say(a - b)}.`;
  if (op === "dividido por" || op === "/" || op === "÷") {
    if (b === 0) return "Não dá para dividir por zero.";
    return `${say(a)} dividido por ${say(b)} é ${say(a / b)}.`;
  }
  return `${say(a)} vezes ${say(b)} é ${say(a * b)}.`;
}

function greeting(hour: number): string {
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

function fullDate(day: Date): string {
  return `${WEEKDAYS[day.getDay()]}, ${day.getDate()} de ${MONTHS[day.getMonth()]} de ${day.getFullYear()}`;
}

function shifted(now: Date, days: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
}

/** Whole days from today until the next time this day and month come around. */
function daysUntil(now: Date, month: number, day: number): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let target = new Date(now.getFullYear(), month, day);
  if (target.getTime() < today.getTime()) target = new Date(now.getFullYear() + 1, month, day);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function countdown(days: number, name: string): string {
  if (days === 0) return `Hoje é ${name}!`;
  if (days === 1) return `Falta 1 dia para ${name}.`;
  return `Faltam ${days} dias para ${name}.`;
}

/** Returns ULTRON's spoken answer to what was heard, in Brazilian Portuguese. */
export function answerLocally(heard: string, now: Date = new Date(), random: () => number = Math.random): string {
  const text = normalize(heard);
  const numbers = mathText(heard);
  const hour = now.getHours();
  const minute = now.getMinutes();

  const range = new RegExp(`(?:entre|de) ${NUM} (?:e|a|ate) ${NUM}`).exec(numbers);
  if (range && /\b(numero|sorteia|sorteie|sortear|escolhe|escolha)\b/.test(text)) {
    const low = Math.ceil(Math.min(Number(range[1]), Number(range[2])));
    const high = Math.floor(Math.max(Number(range[1]), Number(range[2])));
    return `O número sorteado é ${low + Math.min(high - low, Math.floor(random() * (high - low + 1)))}.`;
  }

  const sum = calculate(joinTens(numbers));
  if (sum) return sum;

  if (/\b(cara ou coroa|joga uma moeda|jogue uma moeda|moeda)\b/.test(text)) {
    return random() < 0.5 ? "Deu cara." : "Deu coroa.";
  }
  if (/\b(dado)\b/.test(text)) {
    return `O dado caiu no ${1 + Math.min(5, Math.floor(random() * 6))}.`;
  }
  if (/\b(piada|me faz rir|me faca rir|algo engracado)\b/.test(text)) return pick(JOKES, random);
  if (/\b(curiosidade|fato|me ensina|me ensine|algo interessante)\b/.test(text)) return pick(FACTS, random);
  if (/\b(motiva|animo|anima|triste|cansad[oa]|desanimad[oa]|frase do dia)\b/.test(text)) return pick(CHEERS, random);

  if (/\b(natal)\b/.test(text)) return countdown(daysUntil(now, 11, 25), "o Natal");
  if (/\b(ano novo|reveillon|virada)\b/.test(text)) return countdown(daysUntil(now, 0, 1), "o Ano Novo");

  if (/\b(depois de amanha)\b/.test(text)) return `Depois de amanhã será ${fullDate(shifted(now, 2))}.`;
  if (/\b(amanha)\b/.test(text)) return `Amanhã será ${fullDate(shifted(now, 1))}.`;
  if (/\b(ontem)\b/.test(text)) return `Ontem foi ${fullDate(shifted(now, -1))}.`;
  if (/\b(que ano|qual o ano|em que ano)\b/.test(text)) return `Estamos em ${now.getFullYear()}.`;
  if (/\b(que mes|qual o mes|em que mes)\b/.test(text)) return `Estamos em ${MONTHS[now.getMonth()]}.`;

  if (/\b(que horas|horas sao|hora e|me diz a hora|qual a hora|horario)\b/.test(text)) {
    return minute === 0 ? `Agora são ${hour} horas em ponto.` : `Agora são ${hour} horas e ${minute} minutos.`;
  }
  if (/\b(que dia|dia e hoje|data de hoje|qual a data|dia da semana|hoje e)\b/.test(text)) {
    return `Hoje é ${fullDate(now)}.`;
  }

  const echo = /^(?:repita|repete|repetir|fale|fala|diga|diz) (.+)$/.exec(heard.trim().toLowerCase());
  if (echo?.[1]) return echo[1].charAt(0).toUpperCase() + echo[1].slice(1);

  if (/\b(quem e voce|seu nome|como voce se chama|o que voce e)\b/.test(text)) {
    return "Eu sou o ULTRON, seu assistente de voz. Estou ouvindo você em português.";
  }
  if (/\b(quem te (criou|fez)|seu criador)\b/.test(text)) {
    return "Fui criado para ser o seu assistente de voz, aqui mesmo no seu celular.";
  }
  if (/\b(o que voce (sabe|faz|pode)|ajuda|comandos)\b/.test(text)) {
    return "Eu crio alarmes e lembretes, faço contas, digo a hora e a data, conto os dias para o Natal, sorteio números, jogo moeda e dado, conto piadas e curiosidades e repito o que você pedir.";
  }
  if (/\b(tudo bem|como voce esta|como vai|beleza)\b/.test(text)) {
    return "Tudo funcionando por aqui. E com você, tudo bem?";
  }
  if (/\b(obrigad[oa]|valeu)\b/.test(text)) return "Disponha. Estou aqui quando precisar.";
  if (/\b(tchau|ate logo|ate mais|boa noite ultron)\b/.test(text)) return "Até logo. Vou ficar por aqui.";
  if (/\b(ola|oi|bom dia|boa tarde|boa noite|e ai)\b/.test(text)) {
    return `${greeting(hour)}. ULTRON online. Como posso ajudar?`;
  }
  return "Essa eu não sei responder. Posso criar alarmes e lembretes, fazer contas, dizer a hora e a data, sortear números, contar piadas e curiosidades.";
}

// MARK: - Alarms and reminders

export type ReminderKind = "alarm" | "reminder";

export interface Reminder {
  id: string;
  kind: ReminderKind;
  /** What to remember, or "" when the person gave only a time. */
  label: string;
  /** Epoch milliseconds. */
  at: number;
}

export type VoiceCommand =
  | { type: "create"; kind: ReminderKind; label: string; at: Date; reply: string }
  | { type: "list" }
  | { type: "clear" }
  | { type: "unclear"; reply: string };

const UNIT_WORDS = "um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove";
const ALL_WORDS = Object.keys(NUMBER_WORDS)
  .sort((a, b) => b.length - a.length)
  .join("|");
// A number as digits or words, up to "cinquenta e nove".
const N = `(?:\\d{1,3}|(?:vinte|trinta|quarenta|cinquenta)(?: e (?:${UNIT_WORDS}))?|${ALL_WORDS})\\b`;
const MINUTES = `(?: e (${N}|meia)(?: minutos?)?)?`;
const TO = "\\b(?:(?:para|pra) )?(?:as |a |ao |pras )?";

const ALARM_WORDS = /\b(?:alarme|despertador|me acord[ae]|acord[ae] me|me despert[ae])\b/;
const REMINDER_WORDS = /\b(?:lembrete|me lembr[ae]r?|lembr[ae] me|me avis[ae]r?|avis[ae] me|lembr[ae]r)\b/;
const COMMAND_WORDS = new Set(
  "cria criar crie coloca colocar coloque programa programar programe define defina definir ajusta ajuste ajustar adiciona adicione adicionar marca marque marcar faz faca fazer bota bote botar poe ponha um uma novo nova quero queria por favor ultron pode voce me o a para pra de que eu".split(
    " ",
  ),
);
const LEADING = new Set(["de", "para", "pra", "que", "eu", "e"]);
const TRAILING = new Set(["de", "do", "da", "para", "pra", "as", "a", "e", "no", "na", "em"]);

function toNumber(words: string): number {
  if (/^\d+$/.test(words)) return Number(words);
  return words.split(" e ").reduce((sum, word) => sum + (NUMBER_WORDS[word] ?? Number.NaN), 0);
}

function toMinutes(words: string | undefined): number {
  if (!words) return 0;
  return words === "meia" ? 30 : toNumber(words);
}

/**
 * The sentence twice, same length: `folded` without accents for matching, `text` with them for showing.
 * A cut blanks the same span in both, so what is left over is the reminder's own words.
 */
function cutter(heard: string) {
  let text = heard
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}: ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  let folded = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (folded.length !== text.length) text = folded;
  return {
    get text() {
      return text;
    },
    get folded() {
      return folded;
    },
    cut(pattern: RegExp): RegExpExecArray | null {
      const m = pattern.exec(folded);
      if (!m) return null;
      const blank = " ".repeat(m[0].length);
      const end = m.index + m[0].length;
      folded = folded.slice(0, m.index) + blank + folded.slice(end);
      text = text.slice(0, m.index) + blank + text.slice(end);
      return m;
    },
  };
}

type Cutter = ReturnType<typeof cutter>;

/** Takes the time out of the sentence: a date, a problem to say back, or null when no time was said. */
function takeTime(c: Cutter, kind: ReminderKind, now: Date): Date | string | null {
  const dayShift = c.cut(/\bdepois de amanha\b/) ? 2 : c.cut(/\bamanha\b/) ? 1 : null;
  const saidToday = dayShift === null && !!c.cut(/\bhoje\b/);

  const from = "\\b(?:daqui a|daqui|em|dentro de) ";
  const inHours = c.cut(new RegExp(`${from}(${N}|meia) horas?${MINUTES}`));
  const inMinutes = inHours ? null : c.cut(new RegExp(`${from}(${N}) minutos?`));
  if (inHours || inMinutes) {
    const minutes = inHours
      ? (inHours[1] === "meia" ? 30 : toNumber(inHours[1] as string) * 60) + toMinutes(inHours[2])
      : toNumber((inMinutes as RegExpExecArray)[1] as string);
    if (!(minutes > 0)) return "Não entendi em quanto tempo. Diga, por exemplo: daqui a 20 minutos.";
    return new Date(now.getTime() + minutes * 60000);
  }

  let hour: number;
  let minute: number;
  let m = c.cut(new RegExp(`${TO}(\\d{1,2}) ?(?::|h) ?(\\d{2})\\b(?: horas?)?`));
  if (m) {
    hour = Number(m[1]);
    minute = Number(m[2]);
  } else if ((m = c.cut(new RegExp(`${TO}(\\d{1,2})h\\b`)))) {
    hour = Number(m[1]);
    minute = 0;
  } else if ((m = c.cut(new RegExp(`${TO}(meio dia|meia noite)${MINUTES}`)))) {
    hour = m[1] === "meio dia" ? 12 : 0;
    minute = toMinutes(m[2]);
  } else if (
    (m = c.cut(new RegExp(`${TO}(${N}) horas?${MINUTES}`))) ||
    (m = c.cut(new RegExp(`\\b(?:(?:para|pra) )?(?:as|pras) (${N})${MINUTES}`))) ||
    (kind === "alarm" && (m = c.cut(new RegExp(`\\b(?:(?:para|pra) )?(\\d{1,2})\\b${MINUTES}`))))
  ) {
    hour = toNumber(m[1] as string);
    minute = toMinutes(m[2]);
  } else {
    return null;
  }

  const period = c.cut(/\b(?:da|de|a|na) (manha|tarde|noite|madrugada)\b/)?.[1];
  if ((period === "tarde" || period === "noite") && hour < 12) hour += 12;
  else if (period === "noite" && hour === 12) hour = 0;
  else if ((period === "manha" || period === "madrugada") && hour === 12) hour = 0;

  if (!(hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59)) {
    return "Não entendi o horário. Diga, por exemplo: às 7 e meia, ou às 15 horas.";
  }
  const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (dayShift ?? 0), hour, minute);
  if (at.getTime() > now.getTime()) return at;
  if (saidToday) return "Esse horário de hoje já passou. Diga outro horário.";
  // A time already past today means the next time the clock shows it.
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hour, minute);
}

function trimWords(text: string, drop?: Set<string>): string {
  const fold = (word: string) => word.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let words = text.split(" ").filter(Boolean);
  if (drop) words = words.filter((word) => !drop.has(fold(word)));
  while (words.length && LEADING.has(fold(words[0] as string))) words.shift();
  while (words.length && TRAILING.has(fold(words[words.length - 1] as string))) words.pop();
  const label = words.join(" ").slice(0, 80);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function clock(at: Date): string {
  return `${at.getHours()}:${String(at.getMinutes()).padStart(2, "0")}`;
}

/** "hoje às 7:05", "amanhã às 15:30", "sexta-feira, 25 de dezembro às 9:00". */
export function whenText(at: Date, now: Date = new Date()): string {
  const days = Math.round((shifted(at, 0).getTime() - shifted(now, 0).getTime()) / 86400000);
  const day =
    days === 0
      ? "hoje"
      : days === 1
        ? "amanhã"
        : days === 2
          ? "depois de amanhã"
          : `${WEEKDAYS[at.getDay()]}, ${at.getDate()} de ${MONTHS[at.getMonth()]}`;
  return `${day} às ${clock(at)}`;
}

export function reminderName(reminder: Pick<Reminder, "kind" | "label">): string {
  return reminder.label || (reminder.kind === "alarm" ? "Alarme" : "Lembrete");
}

/** What ULTRON says when the time of an alarm or reminder comes. */
export function dueText(reminder: Reminder): string {
  const time = clock(new Date(reminder.at));
  if (reminder.kind === "alarm") return reminder.label ? `Alarme das ${time}: ${reminder.label}.` : `Alarme das ${time}.`;
  return reminder.label ? `Lembrete: ${reminder.label}.` : `Lembrete das ${time}.`;
}

export function listReply(list: Reminder[], now: Date = new Date()): string {
  if (list.length === 0) return "Você não tem alarmes nem lembretes marcados.";
  const items = list.map((r) => `${reminderName(r)}, ${whenText(new Date(r.at), now)}`);
  return `${list.length === 1 ? "Você tem 1 marcado" : `Você tem ${list.length} marcados`}: ${items.join("; ")}.`;
}

export function clearedReply(count: number): string {
  if (count === 0) return "Não havia alarmes nem lembretes para apagar.";
  return count === 1 ? "Pronto. Apaguei 1 alarme ou lembrete." : `Pronto. Apaguei ${count} alarmes e lembretes.`;
}

/** Understands a spoken alarm or reminder command; null when the sentence is about something else. */
export function parseCommand(heard: string, now: Date = new Date()): VoiceCommand | null {
  const c = cutter(heard);
  const alarm = ALARM_WORDS.exec(c.folded);
  const reminder = REMINDER_WORDS.exec(c.folded);
  const hasNoun = /\b(?:alarmes?|lembretes?|despertador)\b/.test(c.folded);
  if (!alarm && !reminder && !hasNoun) return null;

  if (hasNoun && /\b(?:cancel|apag|remov|exclu|delet|desativ|deslig)\w*/.test(c.folded)) return { type: "clear" };

  const trigger = alarm && reminder ? (alarm.index < reminder.index ? alarm : reminder) : (alarm ?? reminder);
  const kind: ReminderKind = trigger === alarm && alarm ? "alarm" : reminder ? "reminder" : /lembrete/.test(c.folded) ? "reminder" : "alarm";

  const time = takeTime(c, kind, now);
  if (time === null) {
    if (hasNoun && /\b(?:quais|qual|meus|lista|listar|liste|mostra|mostrar|mostre|tenho|tem)\b/.test(c.folded)) {
      return { type: "list" };
    }
    return {
      type: "unclear",
      reply:
        kind === "alarm"
          ? "Para que horas? Diga, por exemplo: alarme para as 7 horas."
          : "Para quando? Diga, por exemplo: me lembra de beber água daqui a 20 minutos.",
    };
  }
  if (typeof time === "string") return { type: "unclear", reply: time };

  let label = "";
  if (trigger) {
    const end = trigger.index + trigger[0].length;
    label = trimWords(c.text.slice(end)) || trimWords(c.text.slice(0, trigger.index), COMMAND_WORDS);
  }
  const when = whenText(time, now);
  const name = kind === "alarm" ? "Alarme" : "Lembrete";
  return {
    type: "create",
    kind,
    label,
    at: time,
    reply: label ? `${name} criado para ${when}: ${label}.` : `${name} criado para ${when}.`,
  };
}
