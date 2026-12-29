# ULTRON — ponte Ollama legada (opcional)

> **Não é a arquitetura principal do ULTRON.** O notebook não deve hospedar o modelo, a ponte, uma API ou qualquer serviço necessário ao uso diário do aplicativo.

Este diretório é mantido temporariamente para preservar o adaptador experimental e seus testes. Ele conecta um app a um Ollama executado em outro host, portanto contradiz o requisito de IA independente no celular/tablet. Não configure esta ponte como etapa de instalação do ULTRON.

## Uso restrito

Somente para desenvolvimento/diagnóstico temporário em ambiente controlado. Se alguém optar por testar, deverá administrar o host, TLS, autenticação, firewall e exposição de rede por conta própria. Nunca exponha a porta 11434 diretamente à internet e nunca coloque tokens no repositório.

## Limitações conhecidas

- Exige um host externo ligado e acessível.
- Não instala nem executa modelo no celular ou tablet.
- Não funciona offline se o host/servidor não estiver disponível.
- Não é necessário para o funcionamento local básico do app.
- A tela principal/configurações do ULTRON não oferece mais essa conexão como caminho padrão.

## Caminho recomendado

A IA generativa deve ser integrada dentro de cada dispositivo compatível por runtime nativo. Consulte [docs/ULTRON_MULTIPLATFORM_ARCHITECTURE.md](../docs/ULTRON_MULTIPLATFORM_ARCHITECTURE.md) e [docs/ULTRON_GENERATIVE_BRAIN_SETUP.md](../docs/ULTRON_GENERATIVE_BRAIN_SETUP.md).

Nenhum serviço foi iniciado e nenhum modelo foi instalado por esta documentação.
