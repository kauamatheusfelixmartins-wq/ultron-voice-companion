export type AgentId = "commander" | "analyst" | "planner" | "researcher" | "memory" | "communicator" | "home";

export type AgentInfo = {
  id: AgentId;
  name: string;
  mission: string;
  capability: string;
  status: "active" | "limited";
};

const AGENTS: AgentInfo[] = [
  { id: "commander", name: "Comandante", mission: "Entender a intenção e encaminhar a solicitação", capability: "Coordenação local", status: "active" },
  { id: "analyst", name: "Analista", mission: "Resolver cálculos e perguntas objetivas locais", capability: "Cálculos e respostas determinísticas", status: "active" },
  { id: "planner", name: "Planejador", mission: "Organizar alarmes, lembretes e próximos passos", capability: "Interpretação de comandos e planejamento simples", status: "active" },
  { id: "researcher", name: "Pesquisador", mission: "Localizar informações e comparar fontes", capability: "Busca gratuita na Wikipedia e no catálogo acadêmico OpenAlex", status: "active" },
  { id: "memory", name: "Memória", mission: "Acessar informações salvas localmente", capability: "Memória explícita persistida neste aparelho; sem gravação automática", status: "active" },
  { id: "communicator", name: "Comunicador", mission: "Formular e apresentar a resposta em português", capability: "Respostas locais e voz do sistema", status: "active" },
  { id: "home", name: "Casa Inteligente", mission: "Interpretar pedidos sobre aparelhos e automações residenciais", capability: "Roteamento e validação de intenção; adaptadores Matter/MQTT ainda não conectados", status: "limited" },
];

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function listSpecialistAgents(): AgentInfo[] {
  return AGENTS.map((agent) => ({ ...agent }));
}

export function routeToAgent(request: string): AgentInfo {
  const text = normalize(request);
  if (/\b(lampada|luzes|luz|tomada inteligente|casa inteligente|ar condicionado|televisao|tv|fechadura|portao|sensor|matter|mqtt)\b/.test(text)) return AGENTS[6]!;
  if (/\b(pesquisa|pesquise|procura|procure|noticia|fontes|preco|quanto custa|compare)\b/.test(text)) return AGENTS[3]!;
  if (/\b(quanto|calcula|calcule|soma|vezes|dividido|por cento|raiz quadrada|multiplica)\b/.test(text)) return AGENTS[1]!;
  if (/\b(alarme|despertador|lembrete|me lembra|me avisa|agenda|planeja|organiza)\b/.test(text)) return AGENTS[2]!;
  if (/\b(lembra de mim|o que eu falei|minhas preferencias|minhas notas|minhas tarefas|guarde|guarda|salve na memoria|lembre que|o que voce lembra|o que lembra|esqueca|apague da memoria)\b/.test(text)) return AGENTS[4]!;
  if (/\b(ola|oi|bom dia|boa tarde|boa noite|obrigado|obrigada|tchau|quem e voce)\b/.test(text)) return AGENTS[5]!;
  return AGENTS[0]!;
}


/**
 * Builds the local coordination plan: the Commander always owns the request,
 * every matching specialist is included once, and the Communicator is the
 * final response stage. This is routing metadata only; it does not execute
 * autonomous LLM agents or authorize tools.
 */
export function routeToAgents(request: string): AgentInfo[] {
  const text = normalize(request);
  const selected: AgentInfo[] = [AGENTS[0]!];
  const add = (agent: AgentInfo) => {
    if (!selected.some((item) => item.id === agent.id)) selected.push(agent);
  };

  if (/\\b(lampada|luzes|luz|tomada inteligente|casa inteligente|ar condicionado|televisao|tv|fechadura|portao|sensor|matter|mqtt)\\b/.test(text)) add(AGENTS[6]!);
  if (/\\b(pesquisa|pesquise|procura|procure|noticia|fontes|preco|quanto custa|compare)\\b/.test(text)) add(AGENTS[3]!);
  if (/\\b(quanto|calcula|calcule|soma|vezes|dividido|por cento|raiz quadrada|multiplica)\\b/.test(text)) add(AGENTS[1]!);
  if (/\\b(alarme|despertador|lembrete|me lembra|me avisa|agenda|planeja|organiza)\\b/.test(text)) add(AGENTS[2]!);
  if (/\\b(lembra de mim|o que eu falei|minhas preferencias|minhas notas|minhas tarefas|guarde|guarda|salve na memoria|lembre que|o que voce lembra|o que lembra|esqueca|apague da memoria)\\b/.test(text)) add(AGENTS[4]!);
  if (/\\b(ola|oi|bom dia|boa tarde|boa noite|obrigado|obrigada|tchau|quem e voce)\\b/.test(text)) add(AGENTS[5]!);

  if (selected.length === 1) add(AGENTS[5]!);
  return selected;
}
