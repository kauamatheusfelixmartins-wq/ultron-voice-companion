# ULTRON OS — contrato inicial da equipe multiagente

## Objetivo
Definir uma equipe extensível de agentes gratuitos e substituíveis, sem exigir que vários modelos grandes fiquem carregados simultaneamente.

## Regra principal
Um orquestrador controla uma fila de tarefas. Cada agente recebe somente:
- identificador e objetivo da tarefa;
- contexto mínimo necessário;
- ferramentas explicitamente permitidas;
- limite de tempo, memória e tentativas;
- formato de saída esperado.

Agentes podem compartilhar o mesmo modelo local, executando em turnos. Paralelismo só será habilitado após medições no hardware final.

## Papéis iniciais
| ID | Agente | Responsabilidade | Permissões iniciais |
|---|---|---|---|
| commander | Comandante | Classificar pedido e distribuir tarefas | Criar tarefas |
| planner | Planejador | Dividir objetivo em etapas | Criar plano |
| researcher | Pesquisador | Consultar fontes e registrar referências | Leitura |
| analyst | Analista | Comparar evidências e encontrar riscos | Leitura |
| developer | Programador | Propor alterações de código | Workspace de teste |
| executor | Executor | Rodar tarefas aprovadas | Sandbox sem privilégios |
| memory | Memória | Gerir fatos aprovados pelo usuário | Memória opt-in |
| verifier | Verificador | Testar, revisar e exigir evidências | Leitura/testes |
| communicator | Comunicador | Apresentar resultado e pedir decisões | Sem ações externas |

## Formato de tarefa
Cada tarefa deve ter:
- `task_id`: identificador único;
- `agent_id`: papel responsável;
- `goal`: resultado esperado;
- `inputs`: referências e contexto mínimo;
- `allowed_tools`: lista explícita;
- `risk_level`: low, medium ou high;
- `status`: queued, running, blocked, failed ou done;
- `evidence`: logs, testes ou fontes que sustentam o resultado.

## Segurança obrigatória
- Nenhum agente recebe acesso root por padrão.
- Ações destrutivas, compras, envio de mensagens, flash de firmware e alterações de partição exigem aprovação humana explícita.
- Memória persistente é opt-in e deve permitir revisão.
- Microfone/wake word ficam desligados até consentimento e configuração.
- Pesquisador registra URL, licença, versão e data de verificação de cada projeto externo.
- Executor trabalha em sandbox e salva logs.
- Verificador não pode marcar tarefa como concluída sem evidência reproduzível.

## Como adicionar novos agentes
1. Criar um ID único e uma responsabilidade que não duplique outro papel.
2. Declarar entradas, saídas, ferramentas e permissões mínimas.
3. Verificar licença do código, licença dos modelos e licença dos dados/vozes separadamente.
4. Testar isoladamente no QEMU.
5. Medir RAM, CPU, tempo e comportamento em falhas.
6. Só então habilitar no registro principal.

## Estado atual do protótipo
- Existe um coordenador local em Python que registra tarefas em JSONL e valida os IDs no registro.
- `add` coloca tarefas de risco baixo/médio na fila; risco alto fica bloqueado e exige aprovação.
- `list` mostra as tarefas e `status` devolve um resumo JSON por estado e agente. `status --output /caminho/status.json` grava o snapshot de forma atômica, com `schema_version: 1`, para futura leitura pela interface.
- O campo `execution_enabled` permanece `false`: o protótipo ainda não executa agentes, chama modelos, acessa ferramentas ou inicia tarefas automaticamente.
- A interface gráfica ainda não consome esse resumo; a integração visual é uma etapa futura.
- Nenhum modelo de IA foi integrado ou testado no dispositivo.
