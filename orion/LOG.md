# ORION OS — development log

## 2026-12-27 — CI diff hygiene check

- Repository: `kauamatheusfelixmartins-wq/ultron-voice-companion`
- Branch: `feat/ultron-settings-foundation`
- Starting revision inspected: `1ce9d0c8b301899a720a25eed900b7f37a07efc1`
- Change: added a GitHub Actions step running `git diff --check HEAD^ HEAD` before the existing ORION OS checks. This checks the commit's patch for whitespace errors without modifying build artifacts, boot configuration, or device storage.
- Implementation commit: `90ec51badfc078e8f3acf80799bb0eae15f0704a` (`ci: check commit diff for whitespace errors`).
- Inspection evidence: the workflow and `os/tests/static-check.sh` were read from the starting revision. The earlier run `52052365839` (run #223 for commit `1ce9d0c`) was `queued`, with no logs or conclusion.
- CI after this change: run `52054059576` (run #225 for implementation commit `90ec51b`) was created and reported `queued`; no job result or logs were available when checked.
- Tests executed locally in this session: none. Repository access was through the GitHub connector; no checkout or shell runner was available here. No claim is made that static checks, Python unit tests, SDL compilation, Buildroot compilation, or QEMU boot passed.
- Limitations: the new CI step is committed, but its execution result is pending. ARM64 image compilation, QEMU boot, and mobile/touch hardware validation remain unverified. No physical device was modified.


## 2026-12-27 — CI run #225 completed with failure; logs unavailable

- Repository: `kauamatheusfelixmartins-wq/ultron-voice-companion`
- Branch: `feat/ultron-settings-foundation`
- Run: [#225](https://github.com/kauamatheusfelixmartins-wq/ultron-voice-companion/actions/runs/52054059576), ID `52054059576`, for commit `90ec51badfc078e8f3acf80799bb0eae15f0704a`.
- Final run state: `completed`; conclusion: `failure`.
- Job returned: `shell-and-gui-check`, ID `160951586188`, state `completed`, conclusion `failure`.
- Evidence limitation: the job-steps endpoint returned an empty list (`steps: []`). The job-logs request failed with HTTP 404 / `BlobNotFound`. Therefore the failing step and its cause could not be established from available GitHub evidence.
- Repository inspection: branch tree resolved to `bc18730e5dcb173752d11035abc8d13aadf21d5f`; comparison with `1ce9d0c8b301899a720a25eed900b7f37a07efc1` showed 3 commits ahead and 0 behind. The current workflow, top-level `AGENTS.md`, `README.md`, `os/README.md`, coordinator/status-daemon sources and tests, registry, updater test, QEMU preflight test, and existing development log were reviewed through the GitHub connector.
- Changes in this entry: documentation only. No source code, workflow, tests, build artifacts, boot configuration, or device storage were changed.
- Tests executed in this session: none. The GitHub job's test outcomes cannot be inferred because its steps and logs were unavailable. No claim is made that static checks, Python unit tests, SDL compilation, Buildroot compilation, or QEMU boot passed.
- Next action is blocked pending accessible run logs or a user-provided run log. No failure was guessed or bypassed.

## 2026-12-27 — Duplicate GUI declarations

- Run #225 (52054059576): completed/failure; job 160951586188 completed/failure. Log download again returned 404 BlobNotFound; failing step remains unknown. No queued or in-progress runs were returned by the repository-wide queries at inspection time.
- Confirmed commit 4c687231d72370b2eb0749baf464646027513643 changed only this log.
- Fix: removed the second identical declarations of white, muted and cyan in os/gui/ultron-gui.c. This is a C redeclaration error, not a confirmed explanation of run #225.
- Fix commit: fe8ac58bd668526dfcce3d081d844a14e952939d. Regression check commit: 7231cd5c50e43e1675f8dcd51f291d431058aeac (os/tests/static-check.sh).
- Verification: fetched corrected source and counted each declaration: white=1, muted=1, cyan=1. Shell syntax check (sh -n) of the added test snippet passed. Full SDL build not run: local environment has no sdl2-config or SDL2 headers. CI and boot remain unverified.
- No boot image, device or installation changed.

## 2026-12-27 — GUI Portuguese preview

- Repository-wide queued and in-progress workflow queries returned zero at inspection time.
- Latest inspected run 52095379465 completed with failure; job steps unavailable. This is not a confirmed diagnosis of the OS build.
- Translated selected GUI preview labels to Portuguese in commit 6752a5c721f84e046b43c09f773ca458154214a5. Text-only change; no build or boot validation performed.

## 2026-12-27 — Visual polish pass

- Rechecked Actions before editing: no queued or in-progress workflows were reported. Latest ORION OS check (run `52095487992`) and Expo checks were completed with failure; the job logs endpoint returned 404 BlobNotFound, so the failing step remains unknown.
- Updated `os/gui/ultron-gui.c` in commit `5594916d115f7c3c74330c1d9abf85946182fc1f`: animated the avatar halo and translated remaining desktop/mobile labels to Portuguese. The avatar remains a 2D placeholder; no 3D asset or model runtime was added.
- No local compiler/Buildroot/QEMU execution was available through this GitHub-only session. No compile, boot, Android APK, hardware compatibility, microphone capture, or AI inference is claimed as passing.
- The project still needs a real build environment and a chosen target board before a bootable device image can be declared ready.

## 2026-12-27 — Voz mais acolhedora em português

- Antes das alterações, as consultas do GitHub retornaram zero workflows em execução e zero na fila. Branch: `feat/ultron-settings-foundation`, revisão inicial `6820e663f3335bb3c336b6df68c91b656930b388`.
- Ajustei `orion-speak` para usar ritmo inicial mais calmo (142 palavras/minuto), tom ligeiramente mais suave e pausas curtas. Os parâmetros de voz, velocidade, tom, volume e pausa podem ser personalizados por variáveis de ambiente `ORION_TTS_*`.
- Atualizei a saudação da interface para: “Oi! Que bom ter você por aqui. Eu sou o ORION. Pode falar comigo quando quiser.”
- Commits: `2c55e6be3c091a8ae2e18df615e7bb7708039177` (voz) e `6b4c37e05d06b053139c62f5f83deb5662f902a6` (saudação).
- Validação: alterações gravadas no GitHub; ainda não executei a voz num dispositivo nem confirmei como ela soa. eSpeak continua sendo uma voz sintetizada simples, então isto melhora o ritmo, mas não transforma a voz em uma voz humana. O pacote e a voz pt-BR ainda precisam estar presentes na imagem Buildroot.

## 2026-12-27 — Diagnóstico local da voz

- Melhoria: `orion-speak --check` identifica se `espeak-ng` ou `espeak` está disponível e mostra a voz e os parâmetros configurados, sem iniciar áudio.
- O diagnóstico não comprova que os dados da voz pt-BR estejam instalados nem que o áudio seja reproduzido.
- Adicionado `os/tests/test_orion_speak.sh` e integrado ao `os/tests/static-check.sh`.
- Testes executados nesta sessão em cópia temporária dos arquivos: `sh -n` no script de voz e no teste; teste funcional com executáveis simulados para preferência por espeak-ng, fallback para espeak, ausência de engine, configuração numérica inválida e argumentos extras. Todos passaram.
- Não executados: suíte `static-check.sh` completa, CI, compilação SDL/Buildroot, inicialização QEMU ou reprodução real de áudio.
- Sem alteração de segurança, boot, updater ou instalação física.


## 2026-12-27 — Auditoria independente do estado do GitHub e investigação de CI

- Repositório confirmado: `kauamatheusfelixmartins-wq/ultron-voice-companion`; branch inspecionada: `feat/ultron-settings-foundation`.
- HEAD confirmado pela listagem de commits da branch e pelos eventos Actions: `40a996851b9179feab4dcbe1f202173c341c3a56` (`fix(orion): correct diagnostic output formatting`). O commit anterior `4e3b97491214f583a0d01088dbbe5f4f83c40dcb` também existe e é seu pai direto.
- Comparação GitHub `4e3b974...40a9968`: 1 commit à frente, 0 atrás; o commit final alterou somente `os/overlay/usr/bin/orion-speak` (2 adições/3 remoções) e `os/tests/test_orion_speak.sh` (4 adições/4 remoções). A árvore registrada no HEAD é `a6c144533036926795f5a00d0eadfc37a6fb8771`.
- Estado remoto do PR #2: aberto, draft, não mesclado. O GitHub não fornece um “git status” de working tree local; portanto não afirmo que exista ou não diff local não commitado.
- Actions no HEAD:
  - Run `52097571806` (push, ORION OS script and GUI checks): completed/failure; job `shell-and-gui-check` (`161090697258`) failure.
  - Run `52097577133` (pull_request, ORION OS script and GUI checks, run #254): completed/failure; job `shell-and-gui-check` (`161090714183`) failure.
  - Run `52097577152` (pull_request, ULTRON Expo checks, run #124): completed/failure; jobs `shell-and-gui-check`? Não; os jobs efetivos são `Build Android APK` (`161090714200`) e `Typecheck, lint and web export` (`161090714559`), ambos failure.
- Investigação dos jobs: `fetch_workflow_run_jobs` devolveu os IDs e conclusões, mas `steps: null` e `logs_url: null`; `fetch_workflow_job_steps` devolveu listas vazias. Downloads dos logs para os três jobs falharam com HTTP 404 `BlobNotFound`. Os runs não têm artifacts publicados. Os check-runs indicam uma annotation por job, mas a rota de annotations não foi disponibilizada pelo conector (HTTP 400 / endpoint não permitido); os campos output title/summary/text vieram vazios. Tentativas de abrir as páginas de job e endpoints de logs do run também não forneceram o conteúdo.
- As falhas de CI, portanto, estão confirmadas, mas **a causa exata permanece indeterminada**. Os workflows mostram quais comandos deveriam executar, mas sem etapa/log/annotation legível não é possível afirmar qual comando falhou. Não desativei nem pulei testes e não alterei código de produção para adivinhar uma correção.
- Verificação de atividade antes deste registro: consultas específicas `status=queued` e `status=in_progress` retornaram 0 runs cada.
- Testes locais executados nesta auditoria, numa cópia temporária dos dois arquivos obtidos do HEAD: `sh -n /tmp/orion-ci-review/orion-speak` (passou); `sh -n /tmp/orion-ci-review/test_orion_speak.sh` (passou); `sh /tmp/orion-ci-review/test_orion_speak.sh /tmp/orion-ci-review/orion-speak` (passou: `ORION speech diagnostic tests passed.`). O teste usa executáveis simulados e cobre preferência espeak-ng, fallback espeak, engine ausente, configuração numérica inválida e argumentos extras.
- Não executados nesta auditoria: `os/tests/static-check.sh` completo, testes Python de agentes, compilação SDL, Buildroot, QEMU, export Expo ou build APK. A validação local acima não é resultado de CI.
- Sem alteração em código, workflows, mecanismos de segurança, build, boot ou dispositivo; sem merge e sem instalação física.


## 2026-12-27 — Consistência de idioma na GUI desktop

- Antes da alteração, as consultas de workflows para a branch retornaram zero itens em `queued` e zero em `in_progress`.
- Revisei a GUI SDL2: o layout móvel já apresentava os nove papéis em português, mas as três linhas equivalentes do layout desktop ainda estavam em inglês.
- Alteração: traduzi essas três linhas para português, sem mudar lógica, dimensões, serviços, voz ou comportamento.
- Validação disponível nesta sessão: conferência textual das três substituições antes de criar o commit. Não foi possível compilar a GUI nesta sessão; SDL2/SDL2_ttf e ambiente de build não foram executados. Não afirmo teste de compilação, CI ou boot.
- Os workflows associados ao HEAD anterior `f9fb26c` estavam concluídos com falha; as etapas/logs continuavam indisponíveis. Esta mudança não corrige nem explica essas falhas.
- Nenhuma imagem foi instalada, nenhum dispositivo foi alterado e o PR #2 permanece sem merge.


## 2026-12-27 — Português na interface de terminal e métricas móveis

- Verifiquei a branch antes de editar: zero workflows em fila e zero em execução.
- A interface de terminal ainda exibia títulos, status e descrições dos agentes em inglês; a tela móvel da GUI também mostrava métricas em inglês.
- Traduzi esses textos para português e acrescentei verificações estáticas para os rótulos das métricas e da central de agentes.
- Mudanças limitadas a textos e verificações por grep; nenhuma lógica de execução foi alterada.
- Validação realizada antes do commit: conferência de todas as strings esperadas no conteúdo obtido do GitHub. Não houve execução local da suíte, compilação SDL, CI ou boot nesta etapa.
- PR #2 continua em rascunho; nenhuma instalação, gravação de imagem ou merge foi realizado.

- Revisão pós-commit encontrou uma verificação estática com um espaço a mais no texto esperado do status. Corrigi a expectativa para corresponder exatamente à saída real e traduzi também os dois prompts restantes da interface de terminal. A suíte completa ainda precisa rodar no CI.


## 2026-12-27 — Auditoria de atualização da branch e nova rodada de CI

- Consulta direta ao Git ref confirmou que a branch `feat/ultron-settings-foundation` avançou além de `f9fb26cbddd466e748d1f842214c1ba21551e082`; o HEAD observado nesta auditoria foi `b621c9e543b01bf877d55ac79cd98facdba9c2c4`. O commit `b621c9e` tem como pai `e7caa5b8cf68e35a306ee6b3f6879592fbfefb5b`; o compare entre `f9fb26c` e `b621c9e` mostra 3 commits à frente e 0 atrás.
- O diff acumulado desde `f9fb26c` inclui `orion/LOG.md`, `os/gui/ultron-gui.c`, `os/overlay/usr/bin/ultron-ui` e `os/tests/static-check.sh`. O commit mais recente ajustou a asserção estática de `Modelo de IA: nao configurado` para remover um espaço excedente e traduziu os prompts do terminal para português. O próprio log do projeto registra que a suíte completa ainda precisa rodar.
- Os três workflows mais recentes associados ao HEAD `b621c9e` (runs `52101057752` push, `52101064192` pull_request ORION, e `52101064216` pull_request Expo) terminaram `completed/failure`. Os jobs correspondentes também terminaram em falha: `161101829003`, `161101848790`, `161101848649` e `161101849231`.
- A inspeção dos jobs retornou `steps: null`/listas vazias e `logs_url: null`; downloads dos quatro logs falharam com HTTP 404 `BlobNotFound`. Cada check-run informa uma annotation, mas as quatro consultas à rota de annotations foram recusadas pelo conector como endpoint não permitido (HTTP 400). Portanto, a etapa exata e a causa das falhas continuam sem comprovação.
- Os metadados dos runs confirmam eventos `push` e `pull_request` e associação ao PR #2, base `main`, head `b621c9e`. A leitura do workflow mostra os passos planejados (diff check, dependências SDL2, sintaxe shell, static checks, testes Python e compilação GUI; no Expo, typecheck/lint/build e APK), mas não identifica qual passo falhou.
- As consultas de `in_progress` e `queued` retornaram zero antes deste registro. Não houve rerun, alteração de código/testes/workflows, instalação ou merge. Este registro é documentação de evidência; não constitui validação de testes ou boot.

## 2026-12-27 — Prévia Android API 25

Adicionado protótipo nativo de interface em os/android-preview, separado do sistema Linux, para avaliar abertura no Android 7.1.2. Não substitui o Android; não inclui voz ou agentes. Workflow gera APK de teste se a compilação passar. Compatibilidade no LG ainda não testada.


## 2026-12-27 — Auditoria independente do HEAD 5725ffe e jobs CI

- Confirmação direta do Git ref: HEAD da branch `feat/ultron-settings-foundation` = `5725ffe26624562badebdf9c688ee95b4f458994` (`feat(orion): add Android API 25 interface preview`), pai `a412d5ad4ca89eedabb45071020f3b9846dc805b`. O commit adicionou workflow `.github/workflows/orion-android-preview.yml`, seis arquivos do protótipo Android e 4 linhas neste log; total informado pelo GitHub: 95 adições, 0 remoções.
- A comparação da branch e o conteúdo foram obtidos diretamente pela API do GitHub. O PR #2 continua aberto, em rascunho e não mesclado.
- Antes da análise e novamente antes deste registro, consultas por `in_progress` e `queued` retornaram zero.
- Cinco jobs associados ao HEAD terminaram em falha: ORION OS push `161136236623`, ORION Android preview push `161136236916`, ORION OS pull_request `161136249090`, Expo typecheck/lint/web `161136249733` e Expo Android APK `161136249347`. Runs: `52111778535`, `52111778642`, `52111782650` e `52111782752`. Todos os jobs consultáveis retornaram `steps: []`, `runner_id: 0` e `runner_name: ""`; durações observadas ficaram entre aproximadamente 7 e 14 segundos. Isso indica que os passos listados nos workflows não aparecem como executados, mas não determina a causa da falha.
- Nova tentativa de obter logs para os cinco jobs retornou HTTP 404 `BlobNotFound`. A leitura direta de annotations e de endpoints individuais de job foi recusada pelo conector como endpoint não permitido (HTTP 400). O run Android preview não publicou artifacts (`total_count: 0`). Não há evidência disponível para atribuir as falhas a um comando, dependência ou arquivo específico.
- Revisão do workflow Android preview: configura JDK 17, Android SDK platform/build-tools 35, Gradle 8.9 e executa `gradle assembleDebug`; o módulo declara `minSdk 25` e `targetSdk 25`. A revisão estática do manifesto e da Activity confirma apenas uma tela experimental 2D; o próprio texto declara que voz e agentes não estão disponíveis. Nenhuma compatibilidade com aparelho foi testada.
- Testes executados nesta rodada em cópia temporária do conteúdo recuperado do HEAD: `sh -n` no script `orion-speak`; `sh -n` no teste `test_orion_speak.sh`; `sh os/tests/test_orion_speak.sh` (com caminho explícito para a cópia temporária). Resultado: `ORION speech diagnostic tests passed.` O teste usa stubs de eSpeak e não verifica áudio real.
- Limitações de execução local: há `javac` e `git`, mas não há `gradle` nem `sdkmanager`; não foi possível compilar o APK Android. Não foram executados nesta rodada `os/tests/static-check.sh` completo, testes Python, compilação SDL/Buildroot, Expo export, APK, QEMU ou boot real.
- Decisão: nenhuma causa raiz de CI foi comprovada; por isso, nenhuma correção de código ou workflow foi aplicada. Este commit registra apenas evidências desta rodada. Sem rerun, sem alteração de testes para contornar falhas, sem instalação física e sem merge.


## 2026-12-27 — Compatibilidade Android do aplicativo original ORION

- Alterado `expo/app.json`: nome de exibição `ORION`, `android.minSdkVersion=25` e `versionCode=3`.
- Removido o plugin local que forçava API 26. O pacote Android e o scheme foram preservados para não trocar a identidade do aplicativo.
- Objetivo: permitir que o aplicativo Expo original seja compilado para Android 7.1.2 (API 25), em vez de usar apenas a tela nativa de prévia.
- Commit da configuração: `b84217f06aa1190cdb75846bb383a5390e2e241c`.
- Ainda não comprovado: compatibilidade de todas as dependências com API 25, compilação APK, instalação no LG K11+ e atualização sobre uma instalação anterior. O build anterior não disponibilizou logs nem artefato; nenhuma causa foi presumida.
- Nenhuma alteração no aparelho, nenhum merge e nenhuma instalação foram realizados.


## Android preview — verificação
- Branch: feat/ultron-settings-foundation. Gradle declara minSdk 25 (Android 7.1); não comprova instalação no aparelho.
- Workflow atualizado para permitir disparo manual e ajustar a etapa de licenças. Commit a2906f59e3b5f6b2105dc8f3191dc142dbd6fd24.
- Consulta de runs push desse commit não retornou execução. APK ainda não verificado; sem instalação física ou merge.


## 2026-12-28 — Investigação da falha do build Android
- Run `52371088601` (commit `c791a4fdffe1d4bbaa7fe2616d4708daf85765de`) terminou em failure em 7 segundos.
- A API de jobs retornou `runner_id: 0`, `runner_name` vazio e `steps: []`; portanto nenhum passo Gradle/Android chegou a executar. O endpoint de logs retornou BlobNotFound e não há diagnóstico de compilação disponível.
- Isso indica falha antes da inicialização do runner; não há evidência de erro no código Java/Gradle. Não foi possível confirmar pelo endpoint disponível se a causa é limite de minutos/faturamento ou outra restrição de Actions.
- Nenhuma alteração de código foi feita para mascarar a falha. APK novo não gerado nem validado.


## 2026-12-28 — Resposta falada na prévia Android

- Commit de implementação: `6b6bbc5c238c2e4f08f8ee85098bb1fade06675b`.
- A prévia Android inicializa o mecanismo nativo `TextToSpeech`, seleciona `pt-BR` e lê em voz alta a resposta recebida da ponte de IA quando o mecanismo informa suporte ao idioma.
- O mecanismo é encerrado junto com a Activity. Não foram adicionadas permissões de microfone; a captura continua usando o reconhecedor de fala do Android.
- Esta é uma integração com a síntese de voz instalada no aparelho, não uma voz humana nem funcionamento offline garantido. A disponibilidade da voz portuguesa depende dos dados instalados no Android.
- Validação de compilação ainda pendente: o último workflow Android consultado (run `52371088601`) falhou antes de disponibilizar logs e não publicou artefatos. A nova alteração dispara uma execução pelo gatilho de caminho; não se declara APK ou teste Android aprovado até obter evidência.
- Sem instalação física, merge ou alteração no dispositivo.


## 2026-12-28 — Data e hora na prévia Android

- Commit de implementação: `4f2f07ce2654ada56dca65d486df9f68bab00df6`.
- A tela da prévia Android agora mostra data e hora usando o relógio do aparelho, com formatação em português do Brasil; o texto é atualizado a cada 30 segundos.
- O callback de atualização é removido em `onDestroy` para não continuar após o encerramento da Activity.
- Verificação realizada por leitura do código gravado: imports de data/hora, formatação `pt-BR`, atualização periódica e remoção do callback estão presentes. Compilação Gradle, APK, execução no LG K11+ e funcionamento visual ainda não foram validados.
- Sem instalação física, merge ou alteração no dispositivo.


## 2026-12-28 — Persistência segura do endereço da ponte

- Commit de implementação: `61483569fefa1aeadc264ea257d7474f87b3bdf2`.
- A prévia Android agora recupera o endereço HTTPS da ponte salvo nas preferências privadas do aplicativo e grava o endereço informado ao iniciar uma consulta.
- O token de autenticação não é salvo; continua apenas no campo em memória durante o uso.
- Verificação por leitura do código: leitura e gravação da chave `bridge_url` presentes; nenhuma gravação do token adicionada. Não houve compilação Gradle, geração/validação de APK ou teste no LG K11+.
- Sem instalação física, merge ou alteração no dispositivo.


## 2026-12-28 — Entrada por teclado e validação do endereço HTTPS

- Commit de implementação: `d3ce8fd0fafe677f2895ef17951f8c3f470b6f8d`.
- O campo de mensagem aceita texto em várias linhas e permite enviar pelo botão de ação do teclado quando o IME disponibiliza `IME_ACTION_SEND`.
- A URL da ponte é validada antes da requisição: exige esquema HTTPS, host presente e rejeita credenciais embutidas no endereço. Mensagens de erro distinguem token ausente de URL inválida.
- Verificação por leitura do código: listener de ação do teclado e validação com `URL`/protocolo/host/userInfo presentes. Compilação Gradle, testes de interface, APK e execução no LG K11+ não foram validados.
- Sem instalação física, merge ou alteração no dispositivo.


## 2026-12-28 — Identidade ORION nas telas Expo

- Tela principal atualizada no commit `c02eed674174e7163751d99af7a434fe3305d03c`: textos visíveis, acessibilidade e botão de voz agora identificam o assistente como ORION.
- Configurações atualizadas no commit `8abc55a72be0eb9f9af8b3a441e11d0e62d7a0e8`: marca, descrições e nome da palavra de ativação exibem ORION.
- As chaves internas de preferências e o identificador técnico de tela foram preservados para não invalidar dados locais existentes. A ativação por palavra continua desabilitada e não foi implementada.
- Verificação realizada por leitura dos dois arquivos após a alteração: não restam ocorrências visíveis de “Ultron”/“ULTRON” nesses arquivos. Typecheck, lint, build Expo, APK e teste em aparelho ainda não foram executados devido à indisponibilidade atual dos jobs do Actions.
- Sem merge, instalação física ou alteração no dispositivo.


## 2026-12-28 — Identidade ORION no cérebro local

- Commit de implementação: `9b206b68b0c3a79d184b16be92527ef0817a28c3` (`expo/lib/brain.ts`).
- Atualizei comentários, apresentação falada, saudação e reconhecimento do nome do assistente para ORION. As regras locais de cálculo, data/hora, curiosidades e comandos de lembrete foram preservadas.
- Verificação por leitura após a gravação: não restam ocorrências de “Ultron”/“ULTRON”/“ultron” no arquivo `expo/lib/brain.ts`.
- Não foi executado typecheck, lint ou teste automatizado. A integração com o modelo Ollama ainda não está ligada à tela Expo; a ponte existente exige URL HTTPS, token e certificado confiável, e o app Expo ainda não tem fluxo seguro de configuração/armazenamento do token. Não foi inserido token no código nem em armazenamento inseguro.
- Sem merge, instalação física ou alteração no dispositivo.


## 2026-12-28 — Testes de identidade e saudação ORION

- Commit de testes: `b2653d8cf3b90e15e4d038f4bb8864e9c7b48990` (`expo/lib/brain.test.ts`).
- Adicionei cobertura automatizada para a resposta “quem é você”, reconhecimento do nome ORION, saudação e despedida em português.
- Os testes foram escritos com base no comportamento atual de `answerLocally` e no horário fixo já usado pelo arquivo de testes. A execução da suíte ainda depende de um runner disponível; não declaro os testes aprovados.
- Nenhuma regra de produção foi alterada nesta etapa.


## 2026-12-28 — Retorno da identidade ULTRON

- Commits de identidade: `58c0632ad1f922108d5f29c6dd1ae7b85d1cd77d`, `42ee6ded540236beba32439dfcd0eee993cb0302`, `fea26c7ebcf5a8f0f0cf118f81f6fafa15b9ab58`, `d8daae21d2679cda58dca8f4c29a82af4940b061` e `83741b49064df27ea3457f33431eb67252adba53`.
- Restaurei o nome visível ULTRON na tela principal, configurações, respostas faladas do cérebro local, testes de identidade e nome do aplicativo Expo. As chaves internas de preferências foram preservadas.
- O servidor local existente foi inspecionado: ele já encaminha mensagens para Ollama `/api/chat`, usa o modelo padrão `qwen3:4b`, exige token Bearer e HTTPS TLS 1.2 ou superior, e limita tamanho e quantidade de mensagens.
- A tela Expo ainda responde apenas por `answerLocally`; ela não chama essa ponte. Portanto, raciocínio generativo ainda não está ligado ao aplicativo. Não inseri token no bundle nem em AsyncStorage. A próxima etapa é criar configuração segura no cliente e conectar o fluxo de conversa à ponte, preservando fallback local.
- Verificação desta etapa por leitura das alterações gravadas no GitHub. Typecheck, testes, build e APK não foram executados; sem merge ou instalação física.


## 2026-12-28 — Cliente inicial do cérebro online ULTRON

- Revisei `expo/app/index.tsx`, `expo/lib/brain.ts`, `expo/lib/brain.test.ts`, `expo/package.json` e o contrato de `local-server/server.mjs` / `local-server/README.md` na branch `feat/ultron-settings-foundation`.
- Confirmei que a tela ainda chamava exclusivamente `answerLocally`; o servidor existente aceita `POST /api/chat` com mensagens `system/user/assistant`, autenticação Bearer e responde com `text` e `model`.
- Adicionei `expo/lib/onlineBrain.ts` (commit `8f2ceed6f60aeef0a3091e2e97f20fe7a80fa37a`): cliente tipado para esse contrato, prompt de sistema em português, envio limitado às últimas 20 mensagens, validação de HTTPS, tratamento de erros e token fornecido apenas em memória.
- Segurança: o módulo não salva token, não desativa validação TLS e não adiciona credenciais ao repositório.
- Limites: este commit adiciona o cliente, mas ainda não liga a tela a ele. Não existe configuração segura de endpoint/token no app; não adicionei armazenamento inseguro. Próxima etapa é implementar configuração segura compatível com Expo SDK 58 e Android API 25, depois integrar o histórico à tela.
- Validação: revisão estática do contrato e do código criado. Testes automatizados, typecheck, export web, build APK, chamada real ao Ollama e validação no LG K11+ não foram executados nesta sessão; nenhum deles é declarado aprovado. Nenhum merge ou instalação física foi feito.


## 2026-12-28 — Testes do cliente de IA online

- Adicionei `expo/lib/onlineBrain.test.ts` (commit `45305a99546952067921586320803b02e62ed726`).
- Cobertura escrita: endpoint HTTPS e caminho `/api/chat`, cabeçalho Bearer, inclusão do prompt de sistema e mensagem do usuário, recusa de HTTP, resposta 401 e payload vazio.
- Os testes foram adicionados, mas não executados nesta sessão. Não declarar aprovação de testes nem typecheck.
- A integração à tela permanece pendente. A revisão do servidor confirmou HTTPS obrigatório, token Bearer, corpo `{ messages, model? }` e resposta `{ text, model, done }`.
- Antes de integrar e persistir configurações, é necessário adicionar e validar armazenamento seguro compatível com Expo SDK 58 e Android minSdk 25. Não armazenar token em AsyncStorage nem embutir segredo no app.


## 2026-12-28 — Permissões de voz com identidade ULTRON

- Corrigi `expo/app.json` para que os textos de permissão de microfone e reconhecimento de fala identifiquem ULTRON, não ORION (commit `a8745297633bb45da4a2cd4cd9ac5a13497f695c`).
- Consultei a documentação oficial do Expo SDK 58: `expo-secure-store` recomendado em `~58.0.4`; o SDK 58 declara suporte a Android 7+ e, portanto, a plataforma-base inclui o Android 7.1.2 do LG K11+. Fontes: documentação SDK 58 e tabela oficial de suporte Android.
- Ainda não adicionei `expo-secure-store`: o projeto mantém `expo/bun.lock` e a inclusão correta exige atualizar o lockfile com o Bun, o que não é possível validar apenas editando o manifesto via GitHub. Evitei criar uma dependência sem lock consistente.
- O token continua sem persistência e o cérebro online ainda não está conectado à tela. Próxima ação segura: atualizar dependência e lockfile juntos em ambiente Bun, validar typecheck/testes e então integrar configuração segura.
- Validação desta alteração: arquivo relido após commit e identidade dos textos conferida. Nenhum teste, build APK ou instalação foi executado.


## 2026-12-28 — Qualidade de raciocínio do cérebro online

- Reforcei o prompt de sistema em `expo/lib/onlineBrain.ts`: o ULTRON deve identificar o objetivo, considerar o contexto, decompor problemas difíceis, conferir cálculos e contradições, distinguir fatos/estimativas/hipóteses e declarar limites sem inventar resultados.
- Mantive a regra de não expor raciocínio privado detalhado; a resposta deve trazer conclusão e justificativa breve.
- Ampliei `expo/lib/onlineBrain.test.ts` para verificar que as instruções essenciais de conferência, incerteza e privacidade são enviadas ao servidor.
- Commits: `4a2f47c9dcd6a1b3943cc65afe80757eeac2ce39` (prompt), `d07f88156d8f009972dd53a618168e078a527d15` (teste).
- A documentação oficial do Expo SDK 58 confirma `expo-secure-store ~58.0.4` e suporte do SDK a Android 7+. A dependência ainda não foi adicionada porque o lockfile Bun precisa ser regenerado junto com o manifesto.
- Validação: alterações registradas no branch. Testes não executados; cérebro online ainda não integrado à interface; APK não gerado nem validado.


## 2026-12-28 — Primeira integração do cérebro online na conversa

- Criei `expo/lib/onlineBrainSession.ts` para manter a configuração ativa somente em memória; o token não é gravado no AsyncStorage.
- Adicionei em `expo/app/settings.tsx` campos para endereço HTTPS e token, conexão/desconexão e estado visível. O endereço (não secreto) pode ser lembrado no AsyncStorage; o token é apagado do campo após conectar e precisa ser informado novamente após reiniciar o app.
- Integrei `expo/app/index.tsx` com `askOnlineBrain`: quando configurado, envia o histórico recente ao servidor; em falha, responde pelo cérebro local e informa que houve fallback.
- Mantive HTTPS obrigatório e o modelo padrão `qwen3:4b`.
- Corrigi o import de `TextInput` usado na nova configuração.
- Referência de compatibilidade: documentação oficial Expo SecureStore recomenda `~58.0.4`; SDK 58 suporta Android 7+. A dependência SecureStore ainda não foi adicionada porque não foi possível regenerar o lockfile Bun neste ambiente.
- Commits: `2e3828402c1d0173c3976832649200dc4f6a722f` (sessão em memória), `7fc3e8474f2255baf395c4ce8d51b18794c5f84d` (configuração), `68d83c4c3270091cd7e899aca630cf3893c07a31` (integração), `7725760671b4a4d933f49ed9450ef2647e9cef53` (import).
- Limitações: o token não persiste após reiniciar; não há teste executado, typecheck, build, APK ou teste real contra servidor. A integração é registrada no código, mas ainda não está validada em execução.


## 2026-12-28 — Saudação falada com data e hora

- Branch conferida antes da edição: `feat/ultron-settings-foundation`; HEAD inicial `a2b7873f35c3a91a9a0a61a98110a07e2fb32c04`.
- A tela principal já exibia a hora e a data locais, atualizadas pelo relógio do dispositivo. Mantive esse comportamento.
- Adicionei uma saudação falada em português com dia da semana, data completa e hora local, uma vez por sessão da tela e somente quando a preferência de voz estiver ativada.
- A tela agora informa explicitamente que o clima ainda não está conectado; nenhuma temperatura ou condição meteorológica foi inventada. A localização e a previsão real ficam para a próxima etapa, que exige integração de localização e fonte meteorológica.
- Não adicionei dependências, não alterei IDs de aplicativo, login, armazenamento, permissões ou servidor.
- Validação: conteúdo e pontos de inserção conferidos estaticamente via GitHub. Typecheck, lint, execução, fala real, previsão do tempo e APK não foram executados nesta etapa.


## 2026-12-28 — Clima online e transferência manual de dados

- Branch de trabalho: `feat/ultron-settings-foundation`. Foram lidos os arquivos atuais de tela inicial, configurações, notas, cliente online, servidor local e dependências antes da alteração.
- Clima: criado cliente sem dependência adicional usando geocodificação e previsão atual da Open-Meteo. A cidade é escolhida nas configurações; não foi solicitada permissão de GPS. A tela inicial apresenta temperatura, sensação térmica, umidade, vento e descrição, com atualização a cada 30 minutos.
- Transferência: adicionados exportação por compartilhamento do sistema e importação por colagem de JSON. O backup inclui preferências, notas/tarefas, cidade e endpoint; não inclui token do cérebro online nem credenciais. A importação valida versão e estrutura antes de gravar as chaves permitidas.
- Não foi implementado login Google: o repositório não contém fluxo OAuth nem Client ID OAuth configurado. Não inventei credenciais nem apresentei uma tela falsa como autenticação real. Para habilitar o login real, ainda será necessário criar/configurar o OAuth Client ID no Google Cloud e definir os redirects autorizados.
- Não foi implementada sincronização automática na nuvem. O backup atual é manual: compartilhar do celular para o notebook e importar no novo aparelho. A conexão online continua dependendo de um servidor HTTPS acessível pela rede, certificado confiável e token válido.
- Dependências e lockfile não foram alterados. Testes de unidade foram adicionados para o serviço meteorológico, mas não executados nesta sessão; typecheck, lint, APK e validação em aparelho também não foram executados.

- Ajuste posterior: a consulta meteorológica agora é reexecutada quando a tela inicial volta ao foco, para refletir a cidade salva nas configurações sem exigir reinício do aplicativo. Commit: `1631df9ad9cee4ce2fb816d8ffeb896efbbb1a3e`.


## 2026-12-28 — Núcleo padrão local-first do ULTRON

- Revisão inicial confirmada na branch `feat/ultron-settings-foundation`, HEAD `4a51a5627d003ccdc92c4db1d67909caef4b7b78`; PR #2 permanece aberto, draft e sem merge.
- A tela principal deixou de chamar automaticamente o cliente de cérebro remoto. O fluxo padrão usa `answerLocally` no próprio aparelho, sem endpoint HTTPS, token ou servidor externo.
- A tela de configurações removeu a configuração de ponte Ollama obrigatória e passou a explicar o funcionamento local e os limites atuais. O backup manual continua incluindo preferências, notas/tarefas e cidade, sem credenciais.
- Não removi `local-server/` nem os módulos `onlineBrain`: ainda existem no repositório, mas não são dependência do fluxo padrão após esta alteração. A remoção exige auditoria separada de referências e histórico.
- Limite importante: `answerLocally` é um conjunto de comandos e respostas por regras, não um modelo generativo offline. Não há LLM local nativo integrado nesta revisão.
- Validação nesta sessão: conferência estrutural dos arquivos e das substituições antes do commit via API GitHub. Não foi possível executar TypeScript, lint, testes, export Expo ou build APK neste ambiente. Nenhuma instalação física ou execução no LG K11+ foi feita.
- Próxima validação necessária: executar typecheck/lint/testes e então retomar a investigação do build Android; não declarar APK pronto até obter artefato e inspecionar assinatura e minSdk.


## 2026-12-28 — Perfil adaptativo de dispositivo

- Alvo de tablet: habilitado `supportsTablet` no iOS e removido o bloqueio de tela cheia; Android já pode executar o mesmo app em tablets. O layout permanece adaptativo/rolável. A validação visual em tablet real ainda não foi feita.

- Branch: `feat/ultron-settings-foundation`. Revisão anterior à implementação: `c5f2a15aeb92e7534172a5cf24a33c283c292107`.
- Adicionado `expo/lib/deviceProfile.ts`: identifica plataforma, versão do sistema, modelo quando exposto pelo sistema, dimensões da tela e classifica o formato como celular, tablet ou navegador/computador.
- A tela Configurações agora apresenta a recomendação de uso, os grupos de recursos indicados e uma opção mais forte marcada explicitamente como não recomendada quando faltam dados.
- O perfil é conservador: Android API 25–27 recebe recomendação básica; Android 11/API 30 ou superior pode avaliar agentes leves e só considerar modelo local pequeno após confirmar memória e armazenamento. Tablet e celular usam a mesma análise de capacidade; a interface identifica o formato pela menor dimensão da tela em dp.
- Limitação importante: esta primeira versão não mede RAM disponível, CPU, GPU, espaço livre nem temperatura. Portanto, não calcula capacidade real de inferência nem escolhe um modelo LLM automaticamente. Não afirma que um tablet específico é compatível sem conhecer o modelo e suas especificações.
- Não foram adicionadas dependências. Nenhum modelo foi baixado, nenhuma permissão nova foi solicitada e nenhuma configuração do aparelho foi alterada.
- Validação: arquivos gravados no GitHub e commit confirmado; typecheck, lint, export web, build APK e testes em aparelho não foram executados nesta sessão. Compatibilidade em Android 7.1.2/API 25 e em tablets permanece por validar em build real.


## 2026-12-28 — Primeira equipe de agentes no aplicativo ULTRON PRO

- Ajuste posterior: tablets também são reconhecidos quando o app é aberto pelo navegador; leitura das constantes do aparelho agora usa fallback seguro quando a plataforma não as expõe.

- Criado `expo/lib/agentRouter.ts`: um roteador central classifica pedidos e seleciona Comandante, Analista, Planejador, Pesquisador, Memória ou Comunicador.
- A tela principal identifica qual agente foi selecionado para a resposta.
- Configurações agora lista a equipe, missão, capacidade e estado real de cada agente. Pesquisador e Memória aparecem como limitados porque pesquisa web e memória conversacional ainda não estão conectadas ao fluxo do cérebro.
- O roteador não cria um LLM nem simula raciocínio generativo: a resposta continua usando `answerLocally`. Esta etapa implementa encaminhamento determinístico e transparente para preparar a arquitetura multiagente.
- Nenhuma API paga, servidor externo, modelo ou dependência nova foi adicionada. O fluxo continua local-first.
- Validação desta etapa: arquivos e commits conferidos pela API do GitHub. Typecheck, lint, testes, export web e APK não foram executados; não declarar build funcional até obter resultados reais.


## 2026-12-28 — Planejador conectado a alarmes e lembretes

- O agente Planejador agora usa `parseCommand` do cérebro local para interpretar criação, listagem e cancelamento de alarmes/lembretes.
- Os itens são persistidos no armazenamento local do aplicativo (`ultron.reminders.v1`).
- Em Android/iOS, o aplicativo solicita permissão de notificações quando necessário e agenda alertas locais para a data interpretada. O identificador de notificação é salvo para permitir cancelamento. No Android, a criação de canal só ocorre a partir da API 26; Android 7/API 25 não recebe configuração de canal.
- Ao pedir a lista, o ULTRON lê os itens salvos; ao pedir para apagar, cancela notificações agendadas e limpa a lista. No navegador, os lembretes são salvos localmente, mas a agenda de notificações nativas não está disponível por esta implementação.
- O handler de notificações permite exibição de alertas enquanto o app está aberto.
- Dependências: nenhuma adicionada; `expo-notifications ~58.1.12` já consta em `expo/package.json`.
- Limitações: comandos de lembrete dependem da interpretação determinística existente; não há repetição recorrente, sincronização entre dispositivos ou garantia de entrega após restrições de bateria/fabricante. A permissão é controlada pelo usuário.
- Validação: integração conferida nos arquivos do GitHub e API utilizada conforme documentação do Expo SDK 58. Typecheck, lint, testes e APK ainda não executados; notificações não foram testadas em aparelho físico.


## 2026-12-28 — Memória local explícita conectada ao agente Memória

- Criado `expo/lib/localMemory.ts` para interpretar pedidos explícitos de guardar, listar, esquecer uma informação e limpar a memória.
- O agente Memória agora persiste entradas em `ultron.local-memory.v1` via AsyncStorage no próprio aparelho; os dados não são enviados a um servidor.
- Comandos reconhecidos incluem “lembre que ...”, “guarde que ...”, “o que você lembra?” e pedidos para apagar uma informação ou limpar a memória.
- O roteador encaminha esses comandos ao agente Memória, agora marcado como ativo nas configurações.
- Privacidade: o aplicativo só grava quando o usuário pede explicitamente; conversas comuns não são armazenadas automaticamente.
- Limitações: memória textual simples, sem inferência, busca semântica, sincronização, criptografia própria ou recuperação automática em respostas gerais. A exclusão atua sobre correspondência textual normalizada.
- O agente Pesquisador continua limitado; não foi apresentada como concluída nenhuma pesquisa web dentro do app. A integração de pesquisa precisa de um mecanismo de busca e apresentação de fontes.
- Validação: alterações conferidas via GitHub. Testes unitários, typecheck, lint, export web, build Android e testes em aparelho não foram executados.


## 2026-12-28 — Pesquisador conectado a fontes gratuitas

- Criado `expo/lib/researcher.ts`: consulta a API MediaWiki da Wikipédia em português e o catálogo acadêmico OpenAlex, sem chave ou assinatura obrigatória.
- As consultas rodam em paralelo, com limite de 9 segundos por fonte, validação básica do JSON, limite de consulta de 240 caracteres, deduplicação por URL e tolerância a falha parcial.
- O resultado apresenta título, trecho disponível, provedor e link de cada fonte. O aplicativo informa quando apenas uma das fontes respondeu.
- O agente Pesquisador foi marcado como ativo no registro e conectado ao fluxo principal de respostas. Pedidos classificados como pesquisa passam a chamar as fontes pela internet; o restante do app mantém o cérebro local.
- Criado `expo/lib/researcher.test.ts` cobrindo resultados das duas fontes, falha parcial, consulta inválida e indisponibilidade total. Os testes foram escritos, mas não executados.
- Limites importantes: isto é busca em enciclopédia e catálogo acadêmico, não um mecanismo de busca geral da web; não há síntese generativa, leitura integral automática dos artigos, notícias em tempo real ou avaliação automática de credibilidade. O ULTRON apresenta as referências para consulta, sem inventar que verificou o conteúdo completo.
- As APIs são serviços externos e exigem internet; a função de pesquisa não envia a memória local do usuário. OpenAlex oferece uso básico sem chave e a Wikimedia documenta a API de busca e CORS.
- Validação: código e registro conferidos no GitHub. Typecheck, lint, testes Bun, export web, APK e chamadas reais a partir do aplicativo não foram executados.


## 2026-12-28 — Consistência da memória e roteamento de agentes

- Extraída e exportada `normalizeMemoryText()` em `expo/lib/localMemory.ts`, usando normalização Unicode, remoção de acentos, minúsculas e espaços externos.
- O app agora usa a mesma normalização para detectar memórias duplicadas e localizar itens a esquecer. Isso corrige a diferença anterior entre o parser (sem acentos) e a comparação no armazenamento (com acentos).
- Ajustada a prioridade do roteador: pedidos de pesquisa e comparação, inclusive perguntas como “quanto custa...”, são encaminhados ao Pesquisador antes da regra genérica de cálculos. Cálculos matemáticos continuam no Analista.
- Criados testes Bun para comandos e normalização da memória (`localMemory.test.ts`) e para prioridade/identificação de agentes (`agentRouter.test.ts`).
- Validação: alterações e arquivos conferidos pelo GitHub; os testes foram escritos, mas não executados. Typecheck, lint, build, APK e validação em aparelho continuam pendentes.


## 2026-12-28 — Conexão opcional do cérebro generativo

- Revalidei a branch `feat/ultron-settings-foundation` no HEAD `83fe49c6549bbf48a42528ba874e8670d5a83506` antes das alterações e reli o cliente `onlineBrain.ts`, a sessão em memória, as telas e os contratos existentes.
- Conectei o cliente generativo já existente ao fluxo principal apenas para conversa geral, cálculos e comunicação. Os comandos de memória, lembretes e pesquisa continuam passando pelos seus agentes especializados.
- Adicionei em Configurações uma conexão explicitamente opcional com uma ponte HTTPS compatível com `/api/chat` e autenticação Bearer. O endpoint pode ser lembrado localmente; o token fica somente na memória da sessão, é apagado do campo após conectar e precisa ser informado novamente após reiniciar.
- O modo local continua sendo o padrão e o fallback quando a ponte falha. Não foi adicionada API paga, chave embutida, dependência ou serviço hospedado. O servidor HTTPS e o modelo Ollama precisam ser providenciados e administrados pelo usuário.
- Limite: a conexão não foi testada contra um servidor real. O cliente envia apenas a mensagem atual, sem histórico de conversas nem memórias locais nesta primeira integração.
- Validação: revisão estática dos arquivos e commits via API GitHub. Testes, typecheck, lint, export, build APK e teste físico não foram executados.


## 2026-12-28 — Verificação real da ponte generativa

- A tela de configuração agora testa a ponte HTTPS com uma solicitação curta antes de ativar o provedor. Só marca a conexão como ativa depois de receber uma resposta válida do contrato ULTRON (`text` e modelo opcional).
- Se o teste falhar, a configuração ativa é limpa e o app permanece no modo local; a tela mostra o erro retornado pelo cliente. O botão impede tentativas duplicadas enquanto a chamada está em andamento.
- O teste exige servidor acessível, token Bearer válido e resposta no formato da ponte ULTRON; não basta apontar diretamente para a API HTTP padrão do Ollama sem um adaptador compatível.
- Validação realizada: inspeção estática do handler e conferência do commit pelo GitHub. Não executei testes automatizados, typecheck, lint, build ou teste com servidor real.


## 2026-12-28 — Guia de uso do cérebro generativo

- Adicionado `docs/ULTRON_GENERATIVE_BRAIN_SETUP.md` com o contrato exato da ponte HTTPS (`POST /api/chat`, Bearer e resposta JSON), passos da tela de configuração e requisitos para Ollama/Qwen3:4b.
- O guia esclarece que o endpoint padrão HTTP do Ollama não atende diretamente ao contrato do app sem um adaptador, que o endpoint pode ser salvo mas o token é apenas de sessão, e que o modo local não equivale a um LLM offline.
- Documenta limites atuais: modelo remoto opcional, sem histórico/memórias enviados, sem APK validado e sem teste em aparelho.
- Validação: conteúdo e commit conferidos pela API GitHub. Nenhum servidor Ollama real foi conectado; testes automatizados, typecheck, lint e build não foram executados.


## 2026-12-28 — Ponte Ollama segura para o cérebro generativo

- Criado `bridge/server.mjs`, serviço Node.js 20+ que adapta o contrato `POST /api/chat` do aplicativo à API `/api/chat` do Ollama, com resposta `{ text, model }`.
- Segurança implementada no adaptador: token Bearer obrigatório com comparação de tempo constante, segredo mínimo de 32 caracteres, modelo permitido por configuração, limite de corpo e mensagens, timeout de 90 segundos, CORS por allowlist opcional, sem registrar prompts ou credenciais e bind em loopback por padrão.
- Criados `bridge/.env.example`, `bridge/README.md` com instruções de instalação/HTTPS/teste e `bridge/server.test.mjs` com teste de autenticação e adaptação da resposta.
- Corrigido o guia de geração do segredo após revisão do Markdown.
- Limites: nenhum Ollama foi instalado ou iniciado; nenhum host HTTPS, DNS, certificado ou token real foi provisionado. A ponte ainda precisa ser instalada no computador/servidor do usuário e publicada atrás de proxy TLS. O celular não executa Qwen3:4b localmente nesta implementação.
- Validação: arquivos e commits conferidos pela API do GitHub. Os testes Node, typecheck, lint, export web e build APK não foram executados. Não disparei GitHub Actions para evitar consumo adicional de minutos/créditos. Nenhum APK foi gerado.


## 2026-12-28 — Instalação Windows e modelo leve

- Ajustado o modelo padrão da ponte e da tela de conexão para `qwen3:0.6b`, em vez de `qwen3:4b`, para reduzir a exigência de memória na máquina de configuração.
- Atualizados `bridge/server.mjs`, `bridge/.env.example`, `bridge/server.test.mjs`, `expo/app/settings.tsx` e `expo/lib/onlineBrain.ts` para usar o mesmo identificador de modelo.
- Reescritos `bridge/README.md` e `docs/ULTRON_GENERATIVE_BRAIN_SETUP.md` com passos Windows/PowerShell para instalar Ollama, baixar o modelo, conversar com ele, validar a API e iniciar/testar a ponte.
- O teste do app continua exigindo HTTPS válido; o endpoint HTTP local é apenas para validar Ollama/ponte no computador. Não expor a porta 11434.
- Limite operacional: não tenho acesso remoto ao Windows do usuário; portanto Ollama/Node/modelo não foram instalados no PC. Nenhum túnel HTTPS foi provisionado, nenhum aparelho foi conectado e nenhum APK foi gerado.
- Validação: arquivos e commits conferidos via GitHub API. Testes Node, typecheck, lint e build não executados. Não foi disparado GitHub Actions.


## 2026-12-28 — Correção da arquitetura multiplataforma e preparação Smart Home

- Correção de direção confirmada: ULTRON deve executar no próprio celular, tablet, computador ou dispositivo compatível. O notebook é somente estação de desenvolvimento, configuração, compilação e transferência; não é servidor, host de modelo ou requisito operacional.
- Revalidada a branch `feat/ultron-settings-foundation` no HEAD `936581ee977b135486edabe19c83880a6b47d009` antes desta rodada.
- Atualizada a tela `expo/app/settings.tsx`: removida a interface de conexão da ponte Ollama como caminho principal; o painel do cérebro agora descreve execução por dispositivo; adicionada seção ULTRON Smart Home com Matter, Wi-Fi/Bluetooth LE, MQTT e Home Assistant identificados explicitamente como planejados, ainda não conectados.
- Criado `docs/ULTRON_MULTIPLATFORM_ARCHITECTURE.md` com arquitetura local-first, plano de runtime nativo por plataforma, protocolos de casa inteligente, segurança, limitações e próximas etapas.
- Atualizado `docs/ULTRON_GENERATIVE_BRAIN_SETUP.md` para substituir o tutorial de Ollama no Windows pelo plano de inferência local no aparelho.
- Atualizado `bridge/README.md`: a ponte Ollama foi marcada como legado opcional de desenvolvimento, não como caminho recomendado ou obrigatório. Código e testes da ponte foram preservados, sem remoção destrutiva.
- Atualizado o README principal para restaurar a identidade ULTRON PRO e descrever os objetivos multiplataforma, IA no próprio dispositivo e integração futura de casa inteligente.
- Pesquisa técnica usada para orientar a decisão: documentação oficial do llama.cpp descreve integração Android e compilação NDK com exemplo Android API 28; a compatibilidade final depende de build nativo e validação por aparelho. A documentação Expo confirma que módulos nativos e config plugins podem estender projetos Expo. A CSA descreve Matter sobre Wi-Fi, Thread e Ethernet, com Bluetooth LE frequentemente usado no comissionamento.
- Limitações não resolvidas: nenhum runtime LLM nativo foi integrado; nenhum modelo foi baixado; Matter, MQTT e Home Assistant não foram implementados; nenhuma descoberta/ação real de dispositivo inteligente está disponível. O app ainda declara Android minSdk 25, enquanto a referência de compilação Android do llama.cpp consultada usa API 28; essa diferença precisa ser resolvida tecnicamente sem quebrar o perfil básico.
- Validação: alterações gravadas via GitHub Contents API e commits confirmados. Não executei typecheck, lint, testes, export web, build APK, instalação física ou testes com dispositivos inteligentes. Não disparei GitHub Actions para evitar consumo de créditos.


## 2026-12-28 — Primeiros contratos de IA local e casa inteligente

- Criado `expo/lib/localInference.ts`: contrato de runtime local com estado, carregamento/descarregamento, geração e cancelamento; o adaptador padrão declara indisponibilidade e não finge gerar respostas.
- Incluída triagem preliminar do candidato Qwen3 0.6B Instruct GGUF Q4. Os limites iniciais exigem Android API 28+, arm64-v8a, 4 GB RAM total e 2 GB de armazenamento livre. São filtros conservadores de elegibilidade para tentativa, não promessa de velocidade/compatibilidade. Nenhum modelo é baixado.
- A triagem não recebe ainda medições reais do dispositivo. O perfil atual continua sem acesso confiável à RAM, ABI e armazenamento livre; quando qualquer dado está ausente, a avaliação bloqueia a recomendação.
- Criado `expo/lib/smartHome.ts`: contrato para status, descoberta, pareamento e execução, validação de dispositivo autorizado, capacidade anunciada e confirmação explícita para ações sensíveis. Os adaptadores atuais retornam indisponível e não executam operações de rede.
- Criados testes unitários para triagem de modelo, estado indisponível do runtime, validação de ações Smart Home e roteamento de intenções domésticas. Os testes foram adicionados, mas não executados nesta sessão.
- Adicionado agente Casa Inteligente ao roteador, com status `limited`, e encaminhamento de pedidos relacionados a luzes, tomadas, Matter, sensores e outros aparelhos. O agente apenas classifica a intenção; não controla aparelhos.
- Atualizada a tela de configurações para mostrar o estado real do runtime e dos adaptadores Matter/MQTT/Home Assistant.
- Nota de compatibilidade importante: o app usa Expo SDK 58.1.4; o tutorial atual consultado para Expo Modules API 2.0 declara requisito SDK 59 ou posterior. A integração nativa deve usar uma abordagem compatível com SDK 58 ou passar por atualização planejada e validada do SDK; não foi adicionada dependência nativa prematuramente.
- Referências consultadas: documentação oficial llama.cpp Android e build Android NDK (arm64-v8a, exemplo com Android API 28); tutorial oficial Expo de módulo nativo/config plugin (requisito SDK 59+ para API 2.0); documentação Android Home APIs para comissionamento Matter.
- Validação: arquivos relidos pela API do GitHub e commits confirmados. Bun tests, typecheck, lint, prebuild, APK e testes em hardware não foram executados. Nenhuma GitHub Action foi disparada.


## 2026-12-28 — Coletor nativo de hardware Android

- Criado módulo local Expo em `expo/modules/ultron-device-info`, com registro de autolinking, Gradle Android e Kotlin usando Expo Modules API v1/ModuleDefinition.
- O método nativo `getHardwareFacts` coleta API Android, ABI primária, RAM física total, RAM disponível no momento e armazenamento disponível no diretório privado do aplicativo. Usa APIs do Android sem solicitar permissões perigosas.
- Criado `expo/lib/deviceHardware.ts` para consultar o módulo e retornar valores desconhecidos de forma segura quando estiver no Expo Go, web, iOS ou quando o módulo nativo não estiver instalado.
- Conectada a leitura nativa à tela Configurações. O painel mostra RAM total/disponível e espaço livre quando coletados, e separa CPU detalhada, GPU, temperatura e desempenho sustentado como capacidades ainda desconhecidas.
- Atualizada a triagem do candidato Qwen3 0.6B Instruct GGUF Q4 para exigir Android API 28+, arm64-v8a, 4 GB RAM total, 2 GB RAM disponível no momento e 2 GB de armazenamento livre. Esses limites são filtros heurísticos iniciais, não garantia de execução; o modelo não é baixado e a inferência ainda não existe.
- Corrigida a avaliação de elegibilidade para não marcar como bloqueado um aparelho que atenda aos filtros apenas porque uma mensagem informativa foi acrescentada.
- Teste adicional criado para bloquear tentativa quando a RAM disponível estiver abaixo do limite. Testes não foram executados.
- Pesquisa técnica: documentação oficial Expo indica módulos locais desde SDK 56, com API v1 padrão em SDK 56–58 e API 2.0 em SDK 59+; por isso o módulo usa API v1 sem alterar o SDK. A documentação llama.cpp confirma caminho Android NDK arm64-v8a e exemplo de compilação com Android API 28. A Arm publica AI Chat para inferência GGUF no dispositivo, mas seu tutorial de app exemplo pede minSdk 33; não foi adicionada dependência porque isso limitaria aparelhos Android 28–32 e exige avaliação separada.
- Validação: código e configurações foram relidos pela API do GitHub. Não foi possível compilar Kotlin/Gradle, rodar typecheck/lint/Bun tests, executar prebuild, gerar APK ou testar em aparelho. Nenhuma GitHub Action foi disparada.


## 2026-12-28 — Revisão de integração do coletor Android

- Confirmado que o app não possui lockfile npm/yarn/pnpm; há `expo/bun.lock`. Não adicionei dependências de terceiros nesta rodada para evitar alterar o lockfile manualmente ou introduzir instalação inconsistente.
- Ajustado o import JS do coletor para `requireNativeModule` de `expo-modules-core`, conforme a documentação da API v1/ModuleDefinition.
- Ajustada a tela para não listar RAM e armazenamento como desconhecidos quando o módulo nativo os retornar; CPU/GPU/temperatura/performance continuam desconhecidos.
- Revisada a avaliação do candidato: a elegibilidade considera primeiro todos os bloqueios e só depois acrescenta a mensagem informativa de validação futura. Teste de RAM disponível insuficiente foi adicionado.
- Documentada alternativa Arm AI Chat (`com.arm:ai-chat:0.1.0`, Apache-2.0/Maven Central) baseada em llama.cpp; o tutorial de app de exemplo solicita minSdk 33, por isso não foi escolhida como runtime universal do ULTRON que ainda declara minSdk 25.
- Referências oficiais consultadas: Expo Modules API v1 (funções nativas via `expo-modules-core`), Expo SDK 58 e versões de SecureStore (pesquisa para possível integração segura futura), llama.cpp Android e Google Home Commissioning API para Matter.
- Nenhuma dependência nova foi instalada, nenhum lockfile alterado, e nenhum serviço de casa inteligente foi conectado. O coletor Kotlin e o Gradle ainda não foram compilados; todos os testes seguem pendentes.


## 2026-12-28 — Gerenciador inicial de modelos e plano de integrações reais

- Criado `expo/lib/modelManager.ts`: cadastro/listagem/remoção de metadados de modelos GGUF locais em AsyncStorage, com validação do candidato, formato, URI file:// sem segmentos `..`, tamanho informado e URLs HTTPS de licença/origem.
- Criado `expo/lib/modelManager.test.ts` com casos para cadastro, persistência, rejeição de URI remota/path traversal, exigência de licença/origem, remoção de metadados e bloqueio quando o modelo não existe no cadastro. Testes não executados.
- Configurações agora lista nomes de modelos registrados e explica que isso ainda não importa, verifica, carrega nem executa pesos. Não mostra caminhos privados.
- Documentadas decisões técnicas e pré-requisitos para llama.cpp Android, Google Home APIs/Matter, MQTT com TLS e Home Assistant REST/WebSocket.
- Matter: documentação Google Home APIs pede Android 10+ e hub compatível; Thread também requer Thread Border Router. A integração não pode ser tratada como universal em Android API 25–29 nem como adaptador Matter independente.
- MQTT: Eclipse Paho Android documenta MQTT 3.1/3.1.1/5.0 e TLS/SSL. Antes de uso real, implementar verificação de certificado/hostname, credenciais seguras, ACL, allowlist de tópicos e controle de reconexão.
- Home Assistant: arquitetura futura exige token pessoal por instalação, armazenado em secure storage, URL validada e entidades explicitamente autorizadas; não foi criado conector sem armazenamento seguro disponível.
- llama.cpp: documentação atual confirma Android NDK arm64-v8a com Android API 28 e fluxo GGUF no app privado. Próximo passo de implementação é trazer o código nativo como dependência versionada/submódulo com licença e build reproduzível; não foi copiado código externo nem criada biblioteca nativa incompleta nesta etapa.
- Validação: commits e conteúdo foram confirmados pela API do GitHub. Nenhum teste, typecheck, Gradle, prebuild, APK ou teste físico foi executado. Nenhuma GitHub Action foi disparada.


## 2026-12-28 — Validação reforçada dos caminhos de modelos

- Revalidado o HEAD da branch antes das alterações: `378679cd8d4c6736f9ab4406d76ee4b88ad79f1c`.
- Endurecida a validação de URI do gerenciador: agora exige caminho absoluto `file:///`, rejeita host remoto, query/fragmento, caracteres de controle, barras invertidas e segmentos `.`/`..`, inclusive quando codificados na URI.
- Cadastro agora rejeita identificador/nome vazios e tamanho não finito; leitura do armazenamento também descarta registros com campos inválidos ou tamanho/data não finitos.
- Adicionados casos de teste para traversal codificado, host remoto, query string e metadados inválidos.
- Commits de implementação e testes: `0c5efbb86067e4be9eaeee49ceffac45fc427016` e `ab86eda7e0e228b8347d1fa07c5a7583ef9daa00`.
- A integração llama.cpp, importação real de arquivos e runtime continuam pendentes; o gerenciador segue sendo somente metadados.
- Validação: arquivos gravados via GitHub Contents API e conteúdo consultado. Não executei Bun tests, typecheck, lint, Gradle, prebuild, APK ou teste físico. Nenhuma GitHub Action foi disparada.


## 2026-12-28 — Correções de roteamento, validação e CI

- Corrigida a expressão regular do roteador Casa Inteligente: agora usa limites de palavra reais para reconhecer pedidos como luz, tomada, portão e Matter.
- Corrigida a validação de URI de modelos locais: rejeita barras invertidas simples, controles ASCII, query/fragmento, traversal literal/codificado e sequências percent-encoding inválidas.
- Endurecida a validação Smart Home: o risco sensível é derivado do nome/contexto do dispositivo e da capacidade solicitada, sem confiar no campo de risco informado pelo chamador; fechaduras, portões, garagens e alarmes exigem confirmação explícita.
- Acrescentados testes para roteamento de portão, URI com controles/escape inválido e tentativa de executar desbloqueio rotulado incorretamente como ação normal.
- Incluído script `test` e execução dos testes Bun no workflow; a instalação CI passa a usar o lockfile Bun com `--frozen-lockfile`, em vez de ignorá-lo com `npm install`.
- Validação desta atualização: conteúdo enviado e conferido via GitHub API. Não executei Bun tests, typecheck, lint, export web, Gradle, prebuild ou APK. Não disparei Actions; a conta havia reportado bloqueio de billing/spending limit. Adaptadores Matter/MQTT/Home Assistant e runtime LLM continuam indisponíveis e não são declarados prontos.

## 2026-12-28 — Resultado das execuções automáticas após a revisão

- As atualizações na branch dispararam automaticamente os workflows associados ao PR. As execuções mais recentes foram 52412590245 (ULTRON Expo checks) e 52412590398 (ORION OS script and GUI checks); ambas terminaram com falha antes de disponibilizar etapas ou logs.
- Os jobs do workflow Expo foram 162128050769 e 162128050965; ambos sem etapas/logs acessíveis. O workflow de sistema também não forneceu etapas/logs.
- A consulta de artefatos da execução Expo retornou lista vazia. Nenhum APK foi produzido ou validado.
- Não atribuo uma causa técnica nova sem log; o bloqueio de billing/spending limit já havia sido observado anteriormente na conta.

## 2026-12-28 — Preparação adicional para entrega ao Lovable

- A validação de risco de casa inteligente agora exige confirmação também para capacidades genéricas como abrir/fechar, armar/desarmar e acionar, mesmo quando o dispositivo tem nome genérico; foi acrescentado teste correspondente.
- O módulo local Android `ultron-device-info` recebeu `package.json` e `index.ts` para completar a estrutura de pacote local Expo. Autolinking e compilação ainda precisam ser confirmados por build.
- Criado `docs/LOVABLE_HANDOFF.md` com instruções para importar a branch existente, preservar Expo/React Native e não substituir funções nativas por telas demonstrativas. README aponta para esse checklist.
- A branch de trabalho segue 403 commits à frente de `main`, 0 atrás, conforme comparação consultada; o PR #2 permanece aberto, em rascunho e não integrado.
- Esta etapa foi conferida por leitura dos arquivos via GitHub API. Não executei testes, typecheck, lint, export web ou Gradle localmente. A execução automática anterior não produziu APK; nenhuma nova execução foi iniciada nesta etapa de documentação.

- Após a inclusão do pacote local Android, a execução de PR #2 registrada como 52413509215 (ULTRON Expo checks) também terminou em falha; jobs 162131129225 e 162131129780 sem etapas/logs acessíveis e nenhum artefato. Não há evidência para afirmar que o autolinking ou o build Android passaram.


## 2026-12-28 — Integração inicial do motor local llama.cpp

- Branch: `feat/ultron-settings-foundation`.
- Adicionada a dependência nativa `llama.rn@0.13.1`, baseada em llama.cpp, com scripts nativos confiáveis para instalação dos binários e configuração Expo do plugin.
- `expo/lib/localInference.ts` agora implementa carregamento de GGUF em armazenamento local, geração de resposta em português brasileiro e liberação do contexto. O contexto foi limitado inicialmente a 1024 tokens e execução CPU para reduzir pressão de memória em aparelhos móveis.
- O app declara React Native New Architecture, requisito informado pela documentação atual do llama.rn.
- A avaliação do modelo continua exigindo Android API 28+, ABI arm64-v8a, 4 GB de RAM total, 2 GB de RAM disponível e espaço livre; esses valores são triagem conservadora, não garantia. Android 13 satisfaz somente o requisito de versão, não comprova arquitetura ou memória livre.
- Modelo candidato Qwen3 0.6B GGUF; o arquivo de pesos ainda não é baixado automaticamente nem empacotado. O runtime precisa receber o URI local do arquivo e o fluxo de interface ainda precisa ser conectado ao carregamento/geração.
- Atualizado o workflow para instalar a dependência e seus artefatos nativos. O lockfile Bun precisa ser regenerado e persistido pela instalação; os testes, typecheck e build Android ainda não foram executados após esta integração.
- Nenhum APK foi gerado e nenhuma inferência foi testada em aparelho real. A integração é código preparado, não validação de funcionamento.

## 2026-12-28 — Conversa e motor local

- Commit 3f5c1f5: a tela de conversa passa a priorizar a geração local quando o runtime já estiver carregado; mantém o fallback existente. Não inicia download nem carregamento automaticamente.
- Alteração conferida por leitura do código. Não foram executados testes ou build nesta etapa. Ainda faltam o fluxo de instalação/carregamento do modelo, a autorização completa, a integração OpenUltron e a validação Android. Nenhum APK gerado.

## 2026-12-28 — Catálogo do modelo

- Commit 85ffcf5: criado expo/lib/modelCatalog.ts com URL oficial Qwen fixada em revisão, licença Apache-2.0, tamanho exibido de 397 MB e SHA-256 publicado no cartão do arquivo.
- Fonte: https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/blob/8e42d41f70cb6c571f58c3f31bd9287b372d97cc/Qwen3-0.6B-Q4_K_M.gguf
- Apenas metadados; download, verificação local, interface e carregamento ainda não implementados. Nenhum teste ou APK validado nesta etapa.

## 2026-12-28 — Local model download staging

- Added `expo/lib/modelDownload.ts` in commit 2043972a5c6e4d27df6b48be0d32f9cc2979707f.
- Helper stages the pinned Qwen model on explicit invocation and reports progress. It does not register or execute the file.
- SHA-256 verification, UI integration and device validation remain pending. No tests or APK build were run for this change.

## 2026-12-28 — Confirmed model download control

- Added a user-confirmed download action to Android settings for the pinned Qwen3 0.6B Q4_K_M model.
- Added progress feedback and staging-file cleanup on failed/aborted transfers; a basic expected-size range rejects obviously incomplete or unexpected downloads.
- The downloaded file remains pending. It is not registered or loaded because SHA-256 verification and runtime validation are not yet implemented.
- Relevant commits: `7f80d2e` (download cleanup/size sanity check), `a93588c` (settings download control).
- Expo SDK 58 documentation confirms `File.createDownloadTask`, progress callbacks, and AbortSignal support: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/
- No Android device test, typecheck, APK build, or SHA-256 verification was run. This is not a completed APK.


## 2026-12-28 — Bloqueio explícito de modelos ainda não verificados

- Branch: `feat/ultron-settings-foundation`.
- Commit: `d6e4cdc3f7d7ec0edd17be0efd12702c6606f6a5` (`security: keep downloaded models pending verification`).
- Alteração: registros criados pelo gerenciador agora ficam com estado `pending-verification`, e a avaliação informa explicitamente que a inferência permanece bloqueada enquanto o SHA-256 e a integridade do arquivo não forem verificados.
- Limite: isto é um bloqueio de estado/fluxo, não uma implementação de SHA-256. Não declarei o arquivo íntegro nem habilitei carregamento automático.
- Validação: alteração gravada no GitHub. Não executei typecheck, testes, build Expo ou build APK nesta sessão. Não houve merge nem alteração de visibilidade do repositório.


## 2026-12-28 — Plano de coordenação multiagente do ULTRON

- Branch: `feat/ultron-settings-foundation`.
- Adicionada a função `routeToAgents` em `expo/lib/agentRouter.ts`: o Comandante é sempre o primeiro estágio, todos os especialistas cujas intenções forem identificadas entram uma única vez e o Comunicador fecha o plano de resposta.
- A função antiga `routeToAgent` foi preservada para compatibilidade com chamadas existentes.
- Acrescentados testes para solicitação com múltiplas intenções, ordem do Comandante/Comunicador, ausência de duplicatas e estado limitado do agente Casa Inteligente.
- Limite explícito: isto implementa um plano local de roteamento/coordenação, não execução paralela de LLMs autônomos. Integração OpenUltron, execução de ferramentas com autorização e orquestração generativa continuam pendentes.
- Validação: arquivos atualizados via GitHub API. Não executei testes, typecheck, lint ou build; não disparei Actions para evitar consumo de créditos. Nenhum APK foi gerado.


## 2026-12-28 — Consentimento local antes do processamento

- Adicionada uma tela inicial de autorização explícita no app Expo. Até a confirmação ser salva, o fluxo de conversa não encaminha mensagens ao roteador, à memória, à pesquisa ou aos motores de IA.
- A autorização fica registrada no armazenamento local do aparelho e é verificada antes de liberar a tela principal. O callback de resposta também confere a autorização como segunda barreira.
- O texto explica que mensagens/transcrições podem ser processadas pela IA local ou pelo provedor online configurado, e que o Android solicita a permissão de microfone separadamente.
- Limite de segurança: isto é consentimento local, não autenticação de identidade, conta protegida, reconhecimento de voz ou controle multiusuário. Não substitui a futura camada de usuários autorizados e perfis familiares.
- Validação: alterações gravadas via GitHub API. Não executei testes, typecheck, lint, build Android ou Actions; nenhum APK foi gerado.
