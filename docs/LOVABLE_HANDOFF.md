# Entrega do ULTRON ao Lovable

## Objetivo

Usar este repositório como fonte do projeto. O Lovable deve importar/conectar o código existente e preparar a aplicação, sem recriar o cérebro, substituir a arquitetura ou apagar recursos nativos.

## Fonte

- Repositório: `kauamatheusfelixmartins-wq/ultron-voice-companion`
- Branch de trabalho: `feat/ultron-settings-foundation`
- Aplicativo: diretório `expo/`
- Identidade visível: ULTRON

## Instruções para a etapa de importação

1. Importar o repositório e selecionar a branch de trabalho indicada.
2. Preservar o projeto Expo/React Native e suas rotas, componentes, bibliotecas, configurações Android e módulos nativos.
3. Não converter o aplicativo em uma página web simples nem substituir a implementação Android por telas demonstrativas.
4. Não remover testes, permissões, configurações de build ou arquivos nativos para fazer a prévia web funcionar.
5. Manter a experiência em português brasileiro, o tema escuro e a interface/identidade ULTRON.
6. Fazer uma revisão de compatibilidade e relatar arquivos que a plataforma não consiga importar ou executar, sem fingir que foram implementados.
7. Antes de publicar, executar e apresentar os resultados reais de lint, typecheck, testes, export web e build Android quando suportados.

## Estado técnico conhecido na preparação

- O app Expo está em `expo/`, com rotas, interface principal, avatar vetorial, voz por interação, lembretes, memória explícita local e pesquisa/clima opcionais pela internet.
- O roteador atual seleciona ferramentas determinísticas; não equivale a vários modelos generativos autônomos.
- O runtime de inferência local ainda não foi integrado. O cadastro de modelos guarda metadados e não carrega pesos.
- Matter, MQTT e Home Assistant ainda não têm adaptadores reais conectados.
- O módulo Android local `ultron-device-info` foi preparado com manifesto de pacote e configuração Expo; ainda depende de compilação/autolinking validados.
- O LG K11+ com Android 7.1.2/API 25 fica abaixo do requisito mínimo inicial API 28 do candidato de LLM catalogado.
- Nenhum APK foi produzido ou validado nesta revisão. As execuções recentes do GitHub Actions falharam antes de fornecer etapas/logs e não geraram artefatos.

## Critério de entrega

A etapa do Lovable só estará concluída quando o projeto importado estiver salvo, os arquivos essenciais preservados e os resultados de validação e publicação forem apresentados. Não declarar IA local, automação residencial ou APK prontos sem integração e teste reais.
