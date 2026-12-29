# Pesquisa de agentes e modelos para o ULTRON PRO

Data da pesquisa: 2026-12-26

## Objetivo

Adicionar capacidades de IA ao ULTRON existente, mantendo o aplicativo Expo leve no Android e executando chamadas de modelos no servidor. O fluxo desejado é de dois agentes cooperando: um planejador/conversador e um executor/pesquisador, com um coordenador que valida e entrega uma resposta única.

## Recomendações

### 1. OpenAI Agents SDK para JavaScript/TypeScript — candidato principal para protótipo
- Repositório: https://github.com/openai/openai-agents-js
- Documentação: https://openai.github.io/openai-agents-js/
- Oferece agentes, ferramentas, handoffs/delegação, guardrails e tracing.
- A versão JS/TS combina melhor com a base TypeScript existente do que introduzir um serviço Python apenas para orquestração.
- Usar somente no runtime servidor compatível; nunca importar no app React Native/browser nem expor segredos.
- A integração deve ser validada com o gateway Lovable antes de escolher o transporte/model provider. Não presumir compatibilidade automática entre o SDK e o gateway.

### 2. LangGraph.js — alternativa para fluxos mais controlados
- Repositório: https://github.com/langchain-ai/langgraphjs
- Documentação: https://langchain-ai.github.io/langgraphjs/
- Adequado quando o ULTRON precisar de estado explícito, etapas recuperáveis, ramificações, ciclos de revisão e execução durável.
- Mais estrutura do que o necessário para a primeira prova de conceito; considerar se o fluxo crescer.

### 3. Ollama + Qwen3:4b — opção local
- Ollama: https://github.com/ollama/ollama
- Documentação de tool calling: https://docs.ollama.com/capabilities/tool-calling
- A API do Ollama suporta chamadas de ferramentas e fluxos com múltiplas chamadas; Qwen3:4b pode ser testado como modelo local de planejamento ou execução.
- O servidor Ollama deve ficar em um computador/servidor acessível na rede; não tentar executar Qwen3:4b no LG K11+.
- A URL do servidor deve ser configurável, protegida por autenticação/rede privada e indisponível por padrão até configuração explícita.

### 4. CrewAI — alternativa Python
- Repositório: https://github.com/crewAIInc/crewAI
- Bom para protótipos com papéis de agentes definidos. Entretanto, exige runtime Python separado e aumenta a complexidade operacional. Não é a primeira escolha para a base TypeScript atual.

## Arquitetura sugerida

1. **Orquestrador** recebe a solicitação e cria um identificador de execução.
2. **Agente planejador** interpreta intenção, divide subtarefas e define critérios de sucesso.
3. **Agente executor** pesquisa ou usa ferramentas permitidas para cumprir as subtarefas.
4. Quando fizer sentido, os dois agentes podem rodar em paralelo; tarefas dependentes devem aguardar a etapa anterior.
5. **Validador/sintetizador** verifica contradições, fontes e resultado; pede revisão ao agente responsável se necessário.
6. O app recebe uma resposta única, status online/offline, provedores usados, fontes e erros parciais.

## Contratos e controles obrigatórios

- Interface de provedor independente do modelo: `provider`, `model`, `messages`, `tools`, `timeout`, `signal`.
- Saída padronizada: `text`, `status`, `providerUsed`, `modelUsed`, `sources`, `warnings`, `runId`.
- Timeout, cancelamento, limite de tentativas e orçamento de tokens/custo por execução.
- Tratar falha de um agente sem descartar resultado válido do outro; informar claramente quando a resposta for parcial.
- Ações com efeitos no aparelho, arquivos, contas ou serviços externos exigem permissão e confirmação do usuário.
- Segredos somente em Secrets/servidor; nunca em código do app, GitHub ou logs.
- Não enviar notas/memórias pessoais aos provedores sem consentimento e política explícita.
- Preservar o cérebro local atual como fallback offline.

## Plano de implementação recomendado

1. Confirmar o runtime de servidor e o mecanismo real de chamadas de IA disponibilizado pelo projeto Lovable.
2. Criar uma interface de provedor e testes de contrato, sem alterar a tela principal.
3. Implementar primeiro um protótipo com dois agentes usando o provedor já suportado pelo gateway.
4. Adicionar Ollama como provedor opcional configurável e testar indisponibilidade/rede local.
5. Testar: dois agentes em paralelo, tarefa sequencial, falha de um agente, timeout, cancelamento, saída inválida, fontes e confirmação de ações.
6. Só depois conectar o fluxo à interface do ULTRON.

## Decisão

**Começar avaliando OpenAI Agents SDK JS/TS no servidor**, mantendo a orquestração desacoplada para poder trocar por LangGraph.js ou chamadas diretas ao gateway se houver incompatibilidade. **Não adicionar dependências nem ativar chamadas reais antes de validar o runtime e os Secrets do projeto.**

## Fontes consultadas

- OpenAI Agents SDK (conceitos, handoffs, ferramentas e guardrails): https://openai.github.io/openai-agents-python/
- OpenAI Agents SDK JS tracing: https://openai.github.io/openai-agents-js/guides/tracing/
- Ollama tool calling: https://github.com/ollama/ollama/blob/main/docs/capabilities/tool-calling.mdx
- Ollama structured outputs/API: https://docs.ollama.com/capabilities/structured-outputs
- Comparação de frameworks de agentes (LangChain): https://www.langchain.com/resources/ai-agent-frameworks

Esta pesquisa é uma proposta técnica, não indica que os agentes já estejam instalados ou funcionando.
