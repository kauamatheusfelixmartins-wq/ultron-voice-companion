# ULTRON PRO — Stack de IA gratuita (sem Lovable e Base44)

Preferência do projeto registrada em 2026-12-26:
- Usar somente ferramentas e modelos gratuitos/de código aberto.
- Não depender de Lovable nem Base44 nesta fase.
- Não usar APIs pagas nem exigir cartão de crédito.
- Manter o app Android leve; modelos locais rodam em um computador/servidor, não no LG K11+.

## Opções recomendadas

### 1. Ollama + Qwen3:4b — motor local principal
- Ollama: https://github.com/ollama/ollama
- Qwen3: https://github.com/QwenLM/Qwen3
- Executa o modelo localmente e expõe uma API local compatível com o formato OpenAI.
- Qwen3 tem suporte a uso de ferramentas; validar chamadas de ferramentas com o modelo e a versão instalados.
- Requer computador/servidor com recursos suficientes e ligado na rede. Não executar Qwen3:4b no LG K11+.
- Sem cobrança por chamada de API; custos possíveis são hardware, energia e manutenção.

### 2. LangGraph.js — orquestração TypeScript
- Repositório: https://github.com/langchain-ai/langgraphjs
- Licença MIT.
- Permite montar fluxo com dois agentes, ramificações, estado, checkpoints e aprovação humana.
- É biblioteca gratuita; não inclui hospedagem de modelos. Usar Ollama como provedor para evitar API paga.

### 3. Reactive Agents (TypeScript) — alternativa para testar
- Repositório: https://github.com/tylerjrbuell/reactive-agents-ts
- Projeto aberto para agentes com execução local via Ollama, ferramentas e trilha de auditoria.
- Avaliar maturidade, licença e compatibilidade com o runtime do ULTRON antes de adotar; não adicionar automaticamente.

### 4. smolagents — alternativa Python
- Repositório: https://github.com/huggingface/smolagents
- Licença Apache-2.0.
- Pode usar modelos locais via Ollama e ferramentas.
- Exige serviço Python separado; não é a primeira escolha para a base TypeScript/Expo atual.

## Arquitetura gratuita para os dois agentes

1. O ULTRON recebe a mensagem no app.
2. Um backend próprio e gratuito/de código aberto encaminha a tarefa ao Ollama na rede privada.
3. Agente Planejador interpreta e divide a tarefa.
4. Agente Executor pesquisa/usa ferramentas permitidas.
5. Os agentes podem rodar em paralelo quando não houver dependência entre subtarefas.
6. Um sintetizador local compara os resultados e entrega uma resposta única.
7. Se Ollama estiver indisponível, o app mantém as funções locais atuais e informa que a IA avançada está offline. Não fazer fallback silencioso para serviço pago.

## Regras de segurança e custo

- Nenhuma API paga, gateway proprietário ou cartão como requisito.
- Não incluir chaves, tokens, senhas ou endereços privados no GitHub.
- Ollama deve ficar acessível apenas na rede confiável ou por túnel privado autenticado; não expor a porta diretamente à internet.
- Ferramentas que alterem arquivos, configurações ou contas exigem confirmação.
- Pesquisa na internet não é garantida apenas pelo modelo local: adicionar ferramenta de busca aberta separadamente, respeitando termos, limites e fontes; se não houver conexão, avisar.
- Não ativar microfone contínuo nem wake word sem consentimento explícito.
- Manter memória e notas locais por padrão.

## Plano de adoção

1. Mapear o runtime/backend real existente no repositório.
2. Implementar um adaptador mínimo para Ollama, sem dependência de fornecedor pago.
3. Testar Qwen3:4b no computador/servidor e medir memória, latência e qualidade de tool calling.
4. Implementar dois agentes e coordenação com limites de tempo, número de passos e orçamento de recursos.
5. Só depois conectar o app Expo ao backend.
6. Validar modo offline, falha de um agente, cancelamento, respostas contraditórias e permissões.

## Limites desta pesquisa

Esta lista registra opções e arquitetura sugerida; não significa que os pacotes foram instalados ou que os agentes já estão operacionais. A compatibilidade com o runtime do repositório precisa ser verificada antes de alterar dependências.

## Fontes
- https://github.com/ollama/ollama
- https://github.com/QwenLM/Qwen3
- https://github.com/langchain-ai/langgraphjs
- https://github.com/tylerjrbuell/reactive-agents-ts
- https://github.com/huggingface/smolagents
- https://huggingface.co/blog/tegridydev/ai-agents-list-2026-frameworks-agentic-harnesses
