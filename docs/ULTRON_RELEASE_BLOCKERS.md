# ULTRON — auditoria de bloqueios para a entrega Android

**Data da auditoria:** 2026-12-28  
**Branch:** `feat/ultron-settings-foundation`  
**PR:** #2 — manter aberto; não fazer merge.  
**Objetivo:** concentrar o que está confirmado, o que falta corrigir e o que precisa ser validado quando o GitHub Actions voltar a permitir execuções.

## Estado real

- O workflow `.github/workflows/ultron-android-apk.yml` existe e configura um build EAS Android no perfil `preview`, com saída APK.
- O segredo `EXPO_TOKEN` foi cadastrado pelo usuário no GitHub; a presença/validade do valor não pode ser inspecionada pela API e ainda precisa ser confirmada pelo próprio workflow.
- A conta GitHub bloqueou a inicialização de um job por motivo de cobrança/pagamentos recentes ou limite de gastos. Portanto, essa falha não é evidência de erro de compilação.
- A execução de build registrada anteriormente terminou em falha, mas os logs não estavam disponíveis. A causa técnica dessa execução permanece **não determinada**.
- Nenhum APK foi gerado ou validado. Não existe artefato de instalação confirmado.

## Achados confirmados na leitura dos arquivos

| Área | Achado | Situação |
|---|---|---|
| Build Android | `expo/eas.json` tem perfil `preview` com `distribution: internal` e `buildType: apk`. | Configuração presente; build não validado. |
| Identidade | Nome visível é ULTRON, mas `expo/app.json` ainda usa slug `orion-assistant`. | Resíduo de nome; não mudar sem conferir a identidade do projeto EAS existente. |
| Metadados do pacote | `expo/package.json` e `expo/bun.lock` ainda identificam o workspace como `lovable-app`. | Resíduo de nome; não é prova de falha de compilação. |
| Dependências | Projeto declara Expo SDK 58, React Native 0.88.2 e `llama.rn@0.13.1`; o lockfile Bun existe. | Compatibilidade nativa ainda precisa de build real. |
| Modelo local | O download deixa o GGUF em estado pendente; não há verificação SHA-256 implementada no fluxo descrito pelo código/documentação. | Não ativar nem afirmar inferência local pronta. |
| Hardware | O app coleta dados Android por módulo nativo local, mas não há compilação Kotlin/Gradle confirmada. | Pendente de prebuild/build. |
| Agentes | O roteador seleciona especialistas por regras e mantém Casa Inteligente limitada. | Não equivale a LLMs autônomos executando em paralelo. |
| Casa inteligente | Adaptadores Matter, MQTT e Home Assistant mostrados nas configurações são indisponíveis nesta versão. | Integração real pendente. |
| Voz | Há reconhecimento de fala e TTS integrados ao app, mas wake word em segundo plano está explicitamente desabilitada. | Não prometer escuta contínua. |
| Workflow de sistema | `ultron-os-check.yml` executa verificações em `os/`; seu nome interno ainda diz “ORION OS”. | Nome inconsistente; não é o workflow que gera o APK. |

## Pendências técnicas antes de chamar o APK de pronto

1. Quando o Actions estiver liberado, obter o log completo do job de APK e classificar cada falha como configuração, dependência, compilação nativa ou EAS.
2. Confirmar que o EAS reconhece o projeto existente pelo `projectId` configurado; não criar outro projeto nem alterar o identificador sem necessidade.
3. Confirmar instalação reproduzível das dependências a partir de `expo/bun.lock` no ambiente EAS.
4. Executar, em ambiente disponível, testes Bun, TypeScript, lint e verificação de dependências Expo.
5. Executar prebuild e compilação Android para descobrir incompatibilidades de módulos nativos, autolinking, Gradle, NDK e `llama.rn`.
6. Corrigir somente erros comprovados pelos logs e repetir as verificações pertinentes.
7. Gerar o APK de preview e conferir que o artefato existe, tem tamanho plausível, pode ser baixado e é identificado como APK.
8. Fazer validação de instalação e abertura em aparelho Android compatível. A compilação sozinha não comprova funcionamento de voz, notificações ou inferência local.
9. Só então habilitar a entrega pública/website de download. Até lá, manter qualquer botão de download desabilitado ou claramente marcado como indisponível.

## Limitações conhecidas do produto que não devem ser escondidas

- O runtime local depende de um arquivo GGUF local e de compatibilidade real do aparelho; a presença do pacote `llama.rn` não prova que o modelo roda.
- O cancelamento passado à função de geração verifica o sinal antes/depois da chamada; não há evidência nesta auditoria de que interrompa a inferência nativa em andamento.
- O candidato Qwen3 0.6B é uma opção inicial, não uma garantia de desempenho.
- Clima e pesquisa precisam de internet; recursos online não são offline.
- O consentimento salvo localmente não autentica a identidade de quem está falando.

## Regras de segurança para a próxima execução

- Não disparar Actions enquanto o limite/crédito estiver bloqueando a conta.
- Não remover testes, não ocultar falhas, não fazer merge do PR #2 e não tornar o repositório público.
- Não colar `EXPO_TOKEN` em issues, logs, commits ou mensagens. Se houver suspeita de exposição, revogar e criar outro.
- Não substituir o projeto EAS existente nem trocar package ID/slug como tentativa de contornar erro sem diagnóstico.
- Registrar no `orion/LOG.md` cada execução com SHA, run ID, resultado, etapas e artefatos efetivamente observados.

## Critério de conclusão

ULTRON só estará pronto para entrega Android quando houver: build EAS concluído com sucesso, APK anexado como artefato, download validado, instalação e abertura verificadas em Android, e limitações de recursos ainda não implementados claramente documentadas.
