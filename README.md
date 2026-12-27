# ORION OS

**ORION OS** é o objetivo principal deste repositório: um sistema operacional próprio, com interface e inicialização ORION, voz e uma equipe de agentes de IA trabalhando em conjunto.

O notebook é apenas a estação temporária para desenvolver, compilar e transferir a imagem. O hardware final ainda será definido e deverá funcionar sem o notebook.

## Estado real
- O repositório ainda contém um protótipo Expo/Android de interface e funções locais.
- O protótipo não é o sistema operacional final e não substitui o Android.
- A compatibilidade de um Linux próprio com o LG K11+ ainda não foi comprovada.
- Não há imagem de sistema pronta para instalação no aparelho.
- Nenhuma partição do aparelho deve ser apagada antes de existir backup e recuperação verificados.

## Plano técnico
Leia [docs/ULTRON_OS_PLAN.md](docs/ORION_OS_PLAN.md) para a arquitetura, riscos de hardware, fases de desenvolvimento e critérios de instalação.

Leia [docs/ANDROID_ON_DEVICE_AI.md](docs/ANDROID_ON_DEVICE_AI.md) para os motores de voz/IA gratuitos avaliados e a equipe multiagente.

## Princípios
- Software gratuito e de código aberto sempre que possível.
- Sem Lovable, Base44 ou APIs pagas como dependência.
- Agentes leves coordenados por um orquestrador; modelos grandes não serão presumidos compatíveis com hardware limitado.
- Dados locais por padrão, permissões explícitas e ações destrutivas com confirmação.
- Só declarar o sistema instalável após teste de boot real e procedimento de restauração validado.

## Desenvolvimento
As ferramentas de desenvolvimento e compilação serão escolhidas conforme a arquitetura do sistema. O fluxo de trabalho atual Expo é apenas protótipo e não representa a cadeia final de build do ORION OS.
