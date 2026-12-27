# ULTRON PRO — IA gratuita para o LG K11+

## Objetivo confirmado
O ULTRON PRO será instalado e executado no LG K11+. O notebook serve apenas para desenvolver, compilar e transferir o APK. O app não pode depender do notebook ligado, de servidor doméstico ou de API paga.

## Equipe multiagente ("ULTRON SWARM")
Quero uma equipe de agentes especializados trabalhando em conjunto. No K11+, a arquitetura será leve: agentes são módulos independentes que trocam mensagens e resultados; por padrão executam em turnos ou em pequenos grupos, sem tentar carregar vários LLMs grandes simultaneamente.

1. **Comandante/Orquestrador** — recebe o pedido, escolhe agentes e distribui subtarefas.
2. **Planejador** — divide pedidos grandes em etapas.
3. **Pesquisador** — pesquisa fontes na internet quando houver conexão e devolve links/evidências.
4. **Executor** — usa ferramentas locais autorizadas (notas, tarefas, relógio, alarmes, configurações).
5. **Programador** — ajuda com código e explica alterações; não executa ações destrutivas sem confirmação.
6. **Especialista de conhecimento** — organiza contexto e recupera memória local permitida.
7. **Analista** — compara opções, detecta erros e inconsistências.
8. **Revisor/Verificador** — confere fatos, permissões e resultado antes da resposta.
9. **Comunicador** — transforma o resultado final em resposta clara e voz em português brasileiro.

### Como trabalham juntos
- O Orquestrador cria um plano e envia tarefas independentes aos agentes adequados.
- Pesquisador e Analista podem trabalhar em paralelo quando houver internet e recursos.
- Executor só recebe ações permitidas; mudanças importantes exigem confirmação do usuário.
- Revisor verifica o resultado e pede correção quando encontra contradição.
- Comunicador entrega uma resposta única, sem expor mensagens internas desnecessárias.
- Cada agente terá limites de passos, tempo e memória para evitar travamentos.
- O sistema registra quais agentes participaram e permite desligar agentes individualmente.

**Importante:** vários agentes não significam vários modelos de IA pesados. No K11+, a primeira versão usa agentes leves baseados em regras/funções e compartilha um único motor de IA pequeno, caso um modelo local passe nos testes. Assim todos cooperam sem esgotar a RAM. Não prometer execução simultânea ilimitada.

## Projetos gratuitos encontrados para avaliação

### 1. sherpa-onnx — voz offline (candidato prioritário)
- Código: https://github.com/k2-fsa/sherpa-onnx
- Documenta Android, Java/Kotlin, reconhecimento de fala local, TTS, detecção de voz e identificação de palavra-chave.
- Há exemplos e APKs de demonstração Android.
- Avaliar modelos pequenos em português e consumo real de memória antes de integrar.
- Código Apache-2.0; verificar separadamente a licença de cada modelo/voz.

### 2. llama.cpp — possível motor de modelo local
- Código: https://github.com/ggml-org/llama.cpp
- Motor C/C++ para inferência de modelos GGUF, com suporte de compilação Android.
- Testar apenas modelos quantizados pequenos após medir RAM e velocidade.
- Qwen3:4b não deve ser considerado compatível com o K11+ sem medição.
- Código MIT; licença do modelo é separada.

### 3. ExecuTorch — alternativa de inferência móvel
- Código: https://github.com/pytorch/executorch
- Runtime de IA móvel com suporte Android.
- Alternativa mais complexa; não é a primeira integração.

### 4. MLC-LLM — alternativa para pesquisa
- Código: https://github.com/mlc-ai/mlc-llm
- Compilação e execução de LLMs em dispositivos, incluindo Android.
- Avaliar compatibilidade do chipset e memória antes de considerar uso no K11+.

### 5. Piper / modelos TTS — voz neural
- Código: https://github.com/rhasspy/piper
- Avaliar licença do código e licença individual da voz/modelo.
- Comparar integração Android com os exemplos TTS do sherpa-onnx.

### 6. LangGraph.js — referência de orquestração
- Código: https://github.com/langchain-ai/langgraphjs
- Biblioteca MIT para fluxos com estado, agentes e aprovação humana.
- Usar como referência de arquitetura; não adicionar ao app sem avaliar peso e compatibilidade Expo/React Native.

## O que já funciona no app (conforme código atual)
- Tela principal com avatar vetorial animado (não é ainda um modelo 3D real), relógio/data e estados.
- Respostas locais simples.
- Voz por meio do serviço disponível no Android.
- Preferências locais, notas e tarefas.
- Palavra de ativação contínua está desligada e ainda não implementada.

## Limites e segurança
- Não assumir que o K11+ executa Qwen3:4b. Medir versão Android, RAM livre, armazenamento e tempo de resposta.
- Não baixar modelos grandes automaticamente.
- Não ativar microfone contínuo/wake word sem consentimento explícito.
- Notas e memória ficam no aparelho por padrão.
- Nunca incluir chaves, tokens ou senhas no APK/GitHub.
- Pesquisa online depende de internet; offline, avisar claramente.
- Cada modelo/voz pode ter licença própria, diferente da licença do motor.

## Próximas etapas técnicas
1. Confirmar versão Android, RAM e armazenamento livres do LG K11+.
2. Corrigir e testar build Android no CI e compatibilidade mínima.
3. Testar voz PT-BR offline com sherpa-onnx em aparelho real.
4. Implementar o orquestrador e os agentes leves com testes unitários.
5. Medir um único modelo local pequeno antes de ativá-lo como cérebro compartilhado.
6. Testar falha de agente, cancelamento, uso de memória e economia de bateria.
7. Gerar APK e testar transferência/instalação pelo notebook.

Este documento é um plano de avaliação. Os projetos listados não foram integrados nem testados no LG K11+ ainda.
