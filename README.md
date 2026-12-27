# ORION OS

**Nome do projeto:** ORION OS

**Descrição:** Sistema operacional independente, com interface futurista e realista, avatar 3D, voz em português brasileiro, memória local e uma equipe de agentes de inteligência artificial gratuitos e de código aberto. O notebook é somente a estação temporária de desenvolvimento, compilação e transferência; o sistema final deverá funcionar no hardware próprio, sem depender do notebook.

## Estado real
- O repositório ainda contém um protótipo Expo/Android de interface e funções locais.
- O protótipo não é o sistema operacional final e não substitui o Android.
- O hardware final ainda será definido; não presumir LG K11+ nem outro aparelho.
- Não existe imagem pronta para instalação em hardware físico.
- A interface SDL2 é um protótipo visual; o avatar atual é 2D, não um modelo 3D.

## Plano técnico
Leia [docs/ORION_OS_PLAN.md](docs/ORION_OS_PLAN.md) para a arquitetura, riscos de hardware, fases de desenvolvimento e critérios de instalação.

Leia [docs/ANDROID_ON_DEVICE_AI.md](docs/ANDROID_ON_DEVICE_AI.md) para os motores gratuitos de voz/IA avaliados e a equipe multiagente.

## Direção visual
- Identidade ORION OS, visual sci-fi elegante e legível.
- Fundo escuro com textura procedural discreta, profundidade, brilho e painéis.
- Avatar provisório com sombreamento e iluminação; modelo 3D real será uma etapa separada.
- Interface adaptável a diferentes resoluções.
- Não exibir recursos como ativos quando ainda forem apenas planejados.

## Princípios
- Software gratuito e de código aberto sempre que possível.
- Sem Lovable, Base44 ou APIs pagas como dependência.
- Agentes leves coordenados por um orquestrador; modelos grandes não serão presumidos compatíveis com hardware limitado.
- Dados locais por padrão, permissões explícitas e ações destrutivas com confirmação.
- Só declarar o sistema instalável após teste de boot real e procedimento de restauração validado.

## Desenvolvimento
As ferramentas de desenvolvimento e compilação serão escolhidas conforme a arquitetura do sistema. O fluxo Expo existente é apenas protótipo e não representa a cadeia final de build do ORION OS.
