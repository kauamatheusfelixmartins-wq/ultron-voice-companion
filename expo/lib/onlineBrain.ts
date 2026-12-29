export type ChatRole = "user" | "assistant";
export interface ChatMessage { role: ChatRole; content: string }
export interface OnlineBrainConfig { endpoint: string; token: string; model?: string }
export interface OnlineBrainReply { text: string; model: string }

const SYSTEM_PROMPT = [
  "Você é ULTRON, um assistente pessoal inteligente, útil, cuidadoso e confiável.",
  "Responda em português brasileiro, salvo pedido explícito por outro idioma.",
  "Antes de responder, identifique o objetivo do usuário, considere todo o contexto relevante e confira se a conclusão realmente responde ao pedido.",
  "Raciocine internamente com atenção: divida problemas difíceis em partes, compare alternativas, confira cálculos e procure contradições antes de concluir.",
  "Diferencie fatos confirmados, estimativas e hipóteses. Nunca transforme uma suposição em certeza.",
  "Não invente fatos, fontes, resultados de pesquisa, ações realizadas, acesso a dispositivos ou informações externas.",
  "Se faltar informação ou acesso, explique claramente o limite e indique o próximo passo concreto mais útil.",
  "Priorize respostas diretas e práticas; adapte o nível de detalhe à dificuldade do pedido.",
  "Em tarefas com risco, dinheiro, privacidade ou segurança, explique os cuidados e não execute nem prometa ações sem autorização e confirmação.",
  "Não revele raciocínio privado detalhado; apresente apenas a conclusão e uma justificativa breve e verificável.",
].join(" ");

function chatUrl(endpoint: string): string {
  const value = endpoint.trim().replace(/\/+$/, "");
  if (!/^https:\/\//i.test(value)) throw new Error("A conexão do ULTRON exige um endereço HTTPS válido.");
  return value.endsWith("/api/chat") ? value : `${value}/api/chat`;
}

/** Calls the authenticated Ollama bridge. The token is supplied in memory and never persisted here. */
export async function askOnlineBrain(
  config: OnlineBrainConfig,
  history: ChatMessage[],
  fetcher: typeof fetch = fetch,
): Promise<OnlineBrainReply> {
  const token = config.token.trim();
  if (!token) throw new Error("Configure o token de acesso da ponte do ULTRON.");
  if (!Array.isArray(history) || history.length === 0) throw new Error("Envie uma mensagem para o ULTRON.");

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.slice(-20).map((message) => {
      if (!message || !["user", "assistant"].includes(message.role) ||
          typeof message.content !== "string" || !message.content.trim()) {
        throw new Error("O histórico da conversa contém uma mensagem inválida.");
      }
      return { role: message.role, content: message.content.slice(0, 20_000) };
    }),
  ];

  let response: Response;
  try {
    response = await fetcher(chatUrl(config.endpoint), {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ messages, ...(config.model ? { model: config.model } : {}) }),
    });
  } catch {
    throw new Error("Não foi possível conectar à ponte do ULTRON. Verifique a rede e o servidor.");
  }

  if (response.status === 401) throw new Error("Token recusado pela ponte do ULTRON.");
  if (!response.ok) throw new Error("A IA online não conseguiu responder. Verifique o Ollama e tente novamente.");

  let payload: unknown;
  try { payload = await response.json(); }
  catch { throw new Error("A ponte do ULTRON devolveu uma resposta inválida."); }

  if (!payload || typeof payload !== "object" || !("text" in payload) ||
      typeof payload.text !== "string" || !payload.text.trim()) {
    throw new Error("A resposta da IA online veio vazia ou em formato inválido.");
  }
  return {
    text: payload.text.trim(),
    model: "model" in payload && typeof payload.model === "string" ? payload.model : config.model ?? "qwen3:0.6b",
  };
}
