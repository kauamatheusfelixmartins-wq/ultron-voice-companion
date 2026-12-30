export type AgentId =
  | "commander"
  | "analyst"
  | "planner"
  | "researcher"
  | "memory"
  | "communicator"
  | "home"
  | "developer"
  | "creator"
  | "finance"
  | "reasoner";

export type AgentInfo = {
  id: AgentId;
  name: string;
  mission: string;
  capability: string;
  status: "active" | "limited";
};

const AGENTS: AgentInfo[] = [
  { id: "commander", name: "Comandante", mission: "Entender o pedido e coordenar a equipe", capability: "Núcleo de coordenação local", status: "active" },
  { id: "analyst", name: "Analista", mission: "Resolver cálculos e perguntas objetivas", capability: "Cálculos e respostas determinísticas", status: "active" },
  { id: "planner", name: "Planejador", mission: "Organizar tarefas, alarmes e próximos passos", capability: "Lembretes e planejamento local", status: "active" },
  { id: "researcher", name: "Pesquisador", mission: "Pesquisar e comparar informações", capability: "Wikipedia e OpenAlex quando houver internet", status: "active" },
  { id: "memory", name: "Memória", mission: "Guardar e recuperar informações autorizadas", capability: "Memória explícita persistida no aparelho", status: "active" },
  { id: "communicator", name: "Comunicador", mission: "Responder em português por texto e voz", capability: "Resposta e voz do sistema", status: "active" },
  { id: "home", name: "Casa Inteligente", mission: "Interpretar comandos para aparelhos e automações", capability: "Roteamento local; adaptadores ainda precisam ser conectados", status: "limited" },
  { id: "developer", name: "Programador", mission: "Ajudar a criar e corrigir sites, apps e código", capability: "Planejamento e geração de código", status: "active" },
  { id: "creator", name: "Criador", mission: "Criar jogos, documentos, imagens e projetos", capability: "Organização de projetos e criação assistida", status: "active" },
  { id: "finance", name: "Financeiro", mission: "Organizar orçamento, preços e comparações", capability: "Cálculos e planejamento financeiro sem executar pagamentos", status: "active" },
  { id: "reasoner", name: "Raciocinador Nemotron", mission: "Aprofundar planos e decisões complexas", capability: "NVIDIA Nemotron 3 Ultra como provedor opcional; não roda localmente no celular", status: "limited" },
];

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const matches = (text: string, pattern: RegExp) => pattern.test(text);

export function listSpecialistAgents(): AgentInfo[] {
  return AGENTS.map((agent) => ({ ...agent }));
}

export function routeToAgent(request: string): AgentInfo {
  const text = normalize(request);
  if (matches(text, /\b(lampada|luzes|luz|tomada|casa inteligente|ar condicionado|televisao|tv|xbox|fechadura|portao|sensor|matter|mqtt)\b/)) return AGENTS[6]!;
  if (matches(text, /\b(site|sites|programa|programar|codigo|app|aplicativo|erro|bug|html|javascript|python|banco de dados)\b/)) return AGENTS[7]!;
  if (matches(text, /\b(jogo|jogos|roblox|imagem|imagens|documento|documentos|video|criar projeto)\b/)) return AGENTS[8]!;
  if (matches(text, /\b(dinheiro|financa|financas|orcamento|preco|precos|custo|custos|investimento|gasto|gastos)\b/)) return AGENTS[9]!;
  if (matches(text, /\b(nemotron|raciocinio|raciocínio|analise profunda|análise profunda|plano complexo|decisao complexa|decisão complexa)\b/)) return AGENTS[10]!;
  if (matches(text, /\b(pesquisa|pesquise|procura|procure|noticia|fontes|compare)\b/)) return AGENTS[3]!;
  if (matches(text, /\b(quanto|calcula|calcule|soma|vezes|dividido|por cento|raiz quadrada|multiplica)\b/)) return AGENTS[1]!;
  if (matches(text, /\b(alarme|despertador|lembrete|me lembra|me avisa|agenda|planeja|organiza)\b/)) return AGENTS[2]!;
  if (matches(text, /\b(lembra de mim|o que eu falei|minhas preferencias|minhas notas|minhas tarefas|guarde|guarda|salve na memoria|lembre que|o que voce lembra|esqueca|apague da memoria)\b/)) return AGENTS[4]!;
  if (matches(text, /\b(ola|oi|bom dia|boa tarde|boa noite|obrigado|obrigada|tchau|quem e voce)\b/)) return AGENTS[5]!;
  return AGENTS[0]!;
}

/**
 * Builds the local coordination plan. The Commander always owns the request,
 * matching specialists are included once, and the Communicator is the final
 * response stage. This routes work; it does not pretend that every agent is
 * an autonomous LLM or authorize sensitive actions.
 */
export function routeToAgents(request: string): AgentInfo[] {
  const text = normalize(request);
  const selected: AgentInfo[] = [AGENTS[0]!];
  const add = (agent: AgentInfo) => {
    if (!selected.some((item) => item.id === agent.id)) selected.push(agent);
  };

  if (matches(text, /\b(lampada|luzes|luz|tomada|casa inteligente|ar condicionado|televisao|tv|xbox|fechadura|portao|sensor|matter|mqtt)\b/)) add(AGENTS[6]!);
  if (matches(text, /\b(site|sites|programa|programar|codigo|app|aplicativo|erro|bug|html|javascript|python|banco de dados)\b/)) add(AGENTS[7]!);
  if (matches(text, /\b(jogo|jogos|roblox|imagem|imagens|documento|documentos|video|criar projeto)\b/)) add(AGENTS[8]!);
  if (matches(text, /\b(dinheiro|financa|financas|orcamento|preco|precos|custo|custos|investimento|gasto|gastos)\b/)) add(AGENTS[9]!);
  if (matches(text, /\b(nemotron|raciocinio|raciocínio|analise profunda|análise profunda|plano complexo|decisao complexa|decisão complexa)\b/)) add(AGENTS[10]!);
  if (matches(text, /\b(pesquisa|pesquise|procura|procure|noticia|fontes|compare)\b/)) add(AGENTS[3]!);
  if (matches(text, /\b(quanto|calcula|calcule|soma|vezes|dividido|por cento|raiz quadrada|multiplica)\b/)) add(AGENTS[1]!);
  if (matches(text, /\b(alarme|despertador|lembrete|me lembra|me avisa|agenda|planeja|organiza)\b/)) add(AGENTS[2]!);
  if (matches(text, /\b(lembra de mim|o que eu falei|minhas preferencias|minhas notas|minhas tarefas|guarde|guarda|salve na memoria|lembre que|o que voce lembra|esqueca|apague da memoria)\b/)) add(AGENTS[4]!);

  add(AGENTS[5]!);
  return selected;
}
