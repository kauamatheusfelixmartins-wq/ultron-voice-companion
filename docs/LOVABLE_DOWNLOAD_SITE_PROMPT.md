# Prompt pronto para enviar ao Lovable — site de download do ULTRON

## Objetivo único

Crie um site oficial de apresentação e download do **ULTRON**, nossa própria IA/assistente multiplataforma. O site será apenas a vitrine e o ponto de distribuição. **Não recrie a IA, não implemente outro chatbot, não use Puter.js como se fosse o ULTRON e não altere o aplicativo.**

## Identidade e mensagem

- Nome: ULTRON
- Descrição: assistente pessoal inteligente, com arquitetura de orquestrador central e agentes especialistas.
- Idioma: português brasileiro (pt-BR).
- Visual: futurista, tecnológico, profissional, escuro, com detalhes ciano/azul, boa legibilidade e animações discretas.
- O site deve funcionar bem em celular, tablet e computador.
- Não usar marcas, personagens ou logotipos de terceiros.

## Estrutura da página

1. **Cabeçalho:** logotipo tipográfico ULTRON, links Início, Recursos, Segurança e Download.
2. **Hero:** título “Conheça o ULTRON”, subtítulo “Sua IA. Seu assistente. Sob seu controle.” e botão principal “Baixar ULTRON”.
3. **Como funciona:** explicar de forma simples que o Comandante/orquestrador central coordena agentes especialistas; o modelo de IA é o motor de linguagem, não um agente.
4. **Recursos planejados/em desenvolvimento:** IA local e online opcional, conversa em português, voz, memória e tarefas, pesquisa na web, integrações e expansão para outros dispositivos. Marcar claramente o que ainda está em desenvolvimento; não apresentar recursos futuros como já disponíveis.
5. **Privacidade e segurança:** explicar que permissões e integrações dependem de autorização; não prometer segurança ou funcionamento que não tenha sido validado.
6. **Área de download:** mostrar versão, plataforma, tamanho do arquivo, data da publicação, notas da versão e botão para baixar o APK Android.
7. **Requisitos e instalação:** instruções simples para baixar e instalar no Android, incluindo aviso de que o Android pode solicitar autorização para instalar apps obtidos fora da Play Store.
8. **FAQ e rodapé:** perguntas frequentes, contato/link do repositório e política de privacidade quando houver URL oficial.

## Regra crítica do botão de download

- Não inventar nem criar um APK fictício.
- Deixar a URL do APK configurável em uma única variável/registro de configuração, por exemplo `DOWNLOAD_APK_URL`.
- Enquanto não houver uma GitHub Release real com APK validado, exibir “Download ainda não disponível — estamos preparando a primeira versão validada”. O botão deve ficar desativado ou abrir uma mensagem informativa.
- Quando o responsável fornecer a URL oficial de uma release, apontar o botão diretamente para o arquivo APK dessa release ou para a página oficial da release.
- Não apontar para o chat Puter, para o código-fonte ZIP, para uma página de workflow ou para um APK de preview que não seja o aplicativo ULTRON completo.
- Exibir somente versões e requisitos confirmados. Não inventar número de versão, tamanho, compatibilidade ou data.

## Restrições técnicas

- Construir somente o site de download; não criar backend, login, banco de dados, chat de IA ou cobrança.
- Não pedir nem armazenar chaves de API, senhas ou tokens.
- Usar componentes acessíveis, contraste adequado, SEO básico, metadados e layout responsivo.
- Não adicionar dependências desnecessárias.
- Manter o conteúdo fácil de atualizar quando uma versão real do APK for publicada.

## Fonte de verdade do aplicativo

Repositório GitHub: https://github.com/kauamatheusfelixmartins-wq/ultron-voice-companion

O aplicativo e a IA são desenvolvidos nesse repositório. O Lovable deve apenas criar o site de apresentação/download e nunca afirmar que construiu, compilou ou validou a IA.

## Critério de conclusão do site

O site estará pronto quando estiver publicado, responsivo e com a área de download funcionando com uma URL oficial fornecida pelo responsável. Até existir APK completo e validado, o site deve deixar claro que o download ainda não está disponível.
