# ULTRON

Assistente pessoal multiplataforma, local-first e extensível. O objetivo é funcionar de forma independente em celulares, tablets, computadores e, futuramente, em um dispositivo físico próprio.

## Regra principal de arquitetura

**O ULTRON roda no próprio dispositivo.** O notebook é somente ferramenta de desenvolvimento, configuração, compilação e transferência/instalação. Não é servidor, não hospeda o modelo e não precisa ficar ligado para o ULTRON funcionar.

## Estado real do repositório

- O projeto contém atualmente um aplicativo Expo/React Native para Android, iOS e web.
- Há interface adaptativa, perfil básico do dispositivo, núcleo local com 10 agentes especialistas, comandos locais, lembretes, memória explícita local e pesquisa/clima opcionais pela internet.
- O núcleo coordena 10 agentes por regras locais: Comandante, Analista, Planejador, Pesquisador, Memória, Comunicador, Casa Inteligente, Programador, Criador e Financeiro. Eles são gratuitos e locais; ainda não são 10 LLMs autônomos independentes.
- Ainda não existe runtime de LLM nativo integrado nem geração generativa offline comprovada; o fallback determinístico continua funcionando sem token.
- O painel de configurações documenta a preparação para casa inteligente, mas Matter, MQTT e Home Assistant ainda não estão conectados.
- A antiga ponte Ollama permanece no repositório como ferramenta legada opcional e não é requisito do produto.

## Direção de produto

- **Multiplataforma:** celulares, tablets, computadores e dispositivos próprios compatíveis.
- **IA local:** modelo executado no próprio hardware quando capacidade, sistema e runtime forem compatíveis.
- **Fallback:** recursos locais leves continuam disponíveis em aparelhos sem capacidade para LLM.
- **Casa inteligente:** preparar integração com Matter, Wi-Fi/Ethernet, Bluetooth LE, MQTT e Home Assistant, priorizando controle local e autorização explícita.
- **Privacidade:** memória e configurações locais por padrão; integrações online opcionais.
- **Custo:** priorizar software e modelos gratuitos/open-weight; APIs pagas nunca são dependência obrigatória.
- **Segurança:** permissões mínimas, dispositivos autorizados e confirmação para ações sensíveis.

## Documentação

- [Arquitetura multiplataforma, IA local e casa inteligente](docs/ULTRON_MULTIPLATFORM_ARCHITECTURE.md)
- [Estado e plano de integração do cérebro generativo local](docs/ULTRON_GENERATIVE_BRAIN_SETUP.md)
- [Prompt pronto para criar somente o site de download no Lovable](docs/LOVABLE_DOWNLOAD_SITE_PROMPT.md)
- [Checklist de entrega e importação no Lovable](docs/LOVABLE_HANDOFF.md)
- [Ponte Ollama legada (opcional)](bridge/README.md)

## Limitações e validação

A arquitetura e a interface ainda estão em desenvolvimento. Não declarar APK pronto, inferência local, compatibilidade universal ou controle de dispositivos inteligentes antes de compilar e testar em aparelhos e acessórios reais. Nenhum build APK, instalação física ou teste de integração Matter foi realizado nesta revisão.
