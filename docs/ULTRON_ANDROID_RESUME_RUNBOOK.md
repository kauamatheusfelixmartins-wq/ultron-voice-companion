# ULTRON — roteiro de retomada do APK Android

Use este roteiro quando o GitHub Actions voltar a aceitar jobs. Não iniciar enquanto a conta mostrar bloqueio de cobrança/limite.

## Antes de executar

- [ ] Confirmar que o limite/crédito do GitHub Actions foi renovado e que a conta permite iniciar jobs.
- [ ] Confirmar que o repositório continua privado e a branch é `feat/ultron-settings-foundation`.
- [ ] Confirmar que o PR #2 continua aberto e não foi integrado.
- [ ] Confirmar no GitHub Secrets que `EXPO_TOKEN` continua cadastrado. Nunca revelar seu valor.
- [ ] Revisar `docs/ULTRON_RELEASE_BLOCKERS.md` e os commits posteriores a esta auditoria.
- [ ] Conferir se o projeto EAS continua acessível pelo projectId já configurado em `expo/app.json`.

## Primeira rodada — diagnóstico controlado

1. Abrir o workflow [ULTRON Android APK](../.github/workflows/ultron-android-apk.yml) na aba Actions.
2. Executar manualmente **uma vez** somente depois de o bloqueio de billing ter sido resolvido.
3. Abrir o job `build-apk` e guardar o link, SHA do commit, logs e resultado de cada etapa.
4. Se falhar, parar e corrigir a causa observada. Não repetir o mesmo build sem alteração/diagnóstico.
5. Se passar, localizar o artefato `ULTRON-Android-APK` e confirmar que contém `ULTRON-preview.apk`.

## Verificações técnicas a fazer no diagnóstico

- Instalação de dependências pelo lockfile Bun.
- Configuração e autenticação do projeto EAS existente.
- Compatibilidade Expo SDK 58 / React Native 0.88 / módulos nativos.
- Autolinking e compilação do módulo `expo/modules/ultron-device-info`.
- Compilação nativa do `llama.rn`.
- Geração e exportação do APK no perfil `preview`.

Não assumir antecipadamente qual item falhou. Usar o log real do job.

## Depois de um build aprovado

- [ ] Baixar o artefato do GitHub Actions.
- [ ] Confirmar formato APK, nome e tamanho do arquivo.
- [ ] Instalar em aparelho Android compatível e abrir o ULTRON.
- [ ] Testar consentimento inicial, navegação, permissões de microfone, reconhecimento de fala e TTS.
- [ ] Testar notificações e armazenamento de preferências.
- [ ] Testar runtime local somente com aparelho que passe pela triagem de hardware e modelo com integridade verificada.
- [ ] Registrar resultados reais em `orion/LOG.md`.
- [ ] Só após essas verificações preparar o site DYAD com link de download real.

## Se a conta continuar bloqueando jobs

Não tentar contornar cobrança, não disparar loops de workflow e não alterar o projeto para consumir outro serviço pago. Manter a documentação atualizada e aguardar a liberação legítima da conta.

## Definição de pronto

O trabalho não termina quando o workflow é criado ou quando o EAS aceita a solicitação. Termina quando o APK é produzido, baixado, inspecionado e instalado/testado com sucesso. Até lá, informar “preparado, aguardando build e validação”, nunca “APK pronto”.
