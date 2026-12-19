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

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function greeting(hour: number): string {
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

/** Returns ULTRON's spoken answer to what was heard, in Brazilian Portuguese. */
export function answerLocally(heard: string, now: Date = new Date()): string {
  const text = normalize(heard);
  const hour = now.getHours();
  const minute = now.getMinutes();

  if (/\b(que horas|horas sao|hora e|me diz a hora|qual a hora|horario)\b/.test(text)) {
    return minute === 0 ? `Agora são ${hour} horas em ponto.` : `Agora são ${hour} horas e ${minute} minutos.`;
  }
  if (/\b(que dia|dia e hoje|data de hoje|qual a data|dia da semana)\b/.test(text)) {
    return `Hoje é ${WEEKDAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]} de ${now.getFullYear()}.`;
  }
  if (/\b(quem e voce|seu nome|como voce se chama|o que voce e)\b/.test(text)) {
    return "Eu sou o Ultron, seu assistente de voz. Estou ouvindo você em português.";
  }
  if (/\b(o que voce (sabe|faz|pode)|ajuda|comandos)\b/.test(text)) {
    return "Por enquanto eu sei dizer a hora, a data de hoje e me apresentar. Em breve vou responder qualquer pergunta.";
  }
  if (/\b(obrigad[oa]|valeu)\b/.test(text)) {
    return "Disponha. Estou aqui quando precisar.";
  }
  if (/\b(ola|oi|bom dia|boa tarde|boa noite|e ai)\b/.test(text)) {
    return `${greeting(hour)}. Ultron online. Como posso ajudar?`;
  }
  return "Entendi o que você disse, mas minha inteligência completa ainda não está conectada. Por enquanto sei dizer a hora, a data de hoje e me apresentar.";
}
