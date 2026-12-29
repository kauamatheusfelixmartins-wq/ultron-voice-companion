# Entrega do ULTRON ao Lovable

**Prompt do site de download:** [docs/LOVABLE_DOWNLOAD_SITE_PROMPT.md](LOVABLE_DOWNLOAD_SITE_PROMPT.md). Enviar esse arquivo ao Lovable somente para criar a página institucional/download; o aplicativo e a IA continuam sendo desenvolvidos neste repositório.

## Objetivo

**Correção de escopo:** o Lovable será usado somente para disponibilizar um link de download do aplicativo já finalizado e validado no GitHub. Não desenvolver, reconstruir, integrar modelos ou compilar o cérebro no Lovable. O APK deverá ser produzido e validado antes, no fluxo de build do projeto. Se necessário, hospedar o APK em GitHub Releases e apontar o link do Lovable para o artefato publicado. Não publicar link de APK inexistente.

## Fonte do projeto

- Repositório: `kauamatheusfelixmartins-wq/ultron-voice-companion`
- Branch: `feat/ultron-settings-foundation`
- Aplicativo: `expo/`
- Identidade: ULTRON
- PR #2 permanece aberto e não deve ser integrado automaticamente.

## Arquitetura obrigatória do cérebro

1. **OpenUltron é a base/orquestrador principal a ser avaliado e integrado.** Antes de importar qualquer código externo, verificar repositório oficial, licença, dependências, compatibilidade Expo/React Native e Android. Não copiar código sem preservar avisos/licença. Se a integração direta não for compatível, manter uma camada adaptadora e documentar exatamente o que foi possível integrar; não afirmar que OpenUltron foi integrado sem evidência.
2. O Comandante central recebe a solicitação, coordena os agentes especialistas, reúne resultados e produz uma única resposta.
3. Agentes especialistas trabalham em conjunto quando necessário: Analista (raciocínio/cálculos), Pesquisador (web e fontes), Planejador (tarefas/lembretes), Memória (memória local explícita), Comunicador (resposta/voz) e Casa Inteligente (dispositivos).
4. Os agentes não devem responder diretamente ao usuário em paralelo nem executar ferramentas por conta própria fora das permissões do Comandante. Compartilhar somente o contexto necessário.
5. O modelo generativo local é o motor de linguagem usado pelo orquestrador e pelos agentes; não é um agente separado. Ferramentas determinísticas continuam disponíveis como fallback.

## Acesso somente a pessoas autorizadas — requisito bloqueador

- Implementar cadastro local de administrador e lista explícita de pessoas autorizadas.
- A autenticação/autorização deve ocorrer **antes** de enviar qualquer texto/áudio ao modelo, Comandante, agentes, memória ou ferramentas.
- Pessoas não autorizadas não podem obter respostas nem executar ações. Não basta esconder botões na interface.
- Não tratar reconhecimento de voz isolado como autenticação forte. Preferir PIN/credencial local protegida e, quando disponível, biometria do sistema; voz pode ser um sinal complementar com consentimento.
- Permitir ao administrador adicionar, remover e revogar pessoas autorizadas; proteger alterações com reautenticação.
- Aplicar a autorização também a notificações, comandos de voz, integrações e automações. Não registrar áudio, senhas, tokens ou dados biométricos em logs.
- Se não houver sessão válida, negar por padrão e não encaminhar a solicitação ao motor.

## Motor local e download do modelo

- Preservar a integração de código `llama.rn`/llama.cpp existente em `expo/lib/localInference.ts`; isso ainda requer build nativo e teste real.
- Modelo inicial candidato: Qwen3 0.6B Instruct em GGUF quantizado Q4, sujeito a verificação da licença, arquivo oficial, checksum e compatibilidade. Não embutir pesos no repositório Git.
- Criar fluxo dentro do app: verificar Android/ABI/RAM disponível/armazenamento; mostrar nome, tamanho, licença, origem e espaço necessário; pedir consentimento; baixar de fonte oficial HTTPS ou permitir selecionar arquivo GGUF; validar tamanho e SHA-256; guardar no armazenamento privado do app; permitir pausar/cancelar, apagar e baixar novamente; então carregar no runtime e exibir estado/erros.
- Nunca baixar ou iniciar inferência silenciosamente. Não baixar HTML/arquivo inválido como se fosse modelo. Não deixar o app travado se o modelo não for compatível.
- Android 13 e 4 GB de RAM são o perfil informado como alvo, mas não provam ABI arm64, RAM livre ou desempenho. Fazer triagem no aparelho e testar temperatura, memória, velocidade e estabilidade. Não prometer funcionamento antes desses testes.
- O runtime atual usa contexto inicial conservador e CPU. Ajustar somente após medições. A interface web não executa inferência nativa.

## Preservação e validação

1. Importar a branch indicada e preservar Expo/React Native, rotas, módulos Android, permissões, lockfile, testes e CI.
2. Não converter em site simples, não remover código/testes e não fazer merge do PR.
3. Conectar o fluxo de conversa ao orquestrador, agentes e runtime local; manter fallback honesto quando não houver modelo carregado.
4. Implementar a barreira de autorização antes do processamento.
5. Rodar instalação reproduzível, typecheck, lint, testes, prebuild e build Android; apresentar logs e artefatos reais.
6. Testar download, verificação, carregamento e geração em Android 13 com 4 GB de RAM. Gerar APK/AAB apenas depois de build validado.
7. Reportar separadamente recursos não suportados pela plataforma. Não declarar pronto o que não foi testado.

## Estado conhecido na entrega

- Há um app Expo/React Native, roteador determinístico de agentes, memória explícita, lembretes e ferramentas de pesquisa/clima opcionais.
- Há dependência `llama.rn@0.13.1` e código adaptador para carregar GGUF e gerar texto; build nativo e inferência real ainda não foram validados.
- O gerenciador de modelos atual cadastra metadados; não faz download, hash, importação ou carregamento automático.
- OpenUltron ainda não foi comprovadamente importado/integrado nesta branch.
- A barreira completa de autenticação e autorização de pessoas ainda precisa ser implementada e testada.
- Os agentes atuais são roteamento/ferramentas determinísticas, não LLMs independentes já trabalhando em paralelo.
- Adaptadores Matter/MQTT/Home Assistant ainda não estão conectados.
- Nenhum APK foi produzido ou validado nesta revisão.

## Critério de conclusão

Só considerar a entrega pronta quando a autorização bloquear usuários não cadastrados antes do modelo, o Comandante coordenar os agentes, o modelo puder ser baixado/validado/carregado no aparelho e os testes/build Android passarem com evidência.

## Escopo final confirmado pelo usuário

O desenvolvimento, a integração OpenUltron/agentes, a autorização de pessoas, o download do modelo e a validação do APK devem ser concluídos no GitHub antes da etapa Lovable. O Lovable serve apenas como página/link para baixar o APK validado; não é responsável por implementar a IA. O link deve apontar para um artefato real, com versão e, preferencialmente, SHA-256. Não publicar sem autorização do usuário.
