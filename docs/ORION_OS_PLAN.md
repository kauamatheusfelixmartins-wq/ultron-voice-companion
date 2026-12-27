# ORION OS — plano do sistema operacional próprio

## Objetivo oficial
Construir um sistema operacional próprio chamado **ORION OS**, com inicialização direta, interface própria, avatar 3D, voz e uma equipe de agentes de IA coordenada pela IA principal **ORION**. Não é um aplicativo Android. O notebook é somente a ferramenta temporária para desenvolver, compilar e transferir o sistema.

## Hardware
O hardware final **ainda não foi escolhido nem identificado**. Não assumir LG K11+ ou qualquer outro celular como destino. A plataforma poderá ser uma placa própria ou outro dispositivo compatível, com tela e componentes definidos posteriormente.

Antes de escolher a plataforma, precisamos conhecer: arquitetura/SoC, RAM, armazenamento, GPU, display, touchscreen, áudio, Wi-Fi/Bluetooth, alimentação, boot ROM/bootloader e disponibilidade de drivers e documentação.

## Estratégia técnica
A primeira versão usará um kernel Linux compatível e um root filesystem próprio. Isso permite criar inicialização, serviços, interface, áudio, rede, armazenamento, permissões e agentes sem escrever um kernel do zero. Buildroot + QEMU ARM64 é o ambiente inicial de prototipagem; QEMU não prova compatibilidade com a placa física.

## Fases de desenvolvimento

### Fase 1 — base do sistema em QEMU
1. Fixar uma versão estável do Buildroot e registrar sua origem.
2. Gerar kernel e root filesystem ARM64 para QEMU.
3. Iniciar a VM, validar login serial, logs e reinicialização.
4. Integrar o serviço de inicialização ORION e testes automatizados.
5. Manter o build leve, inicialmente com um único job.

### Fase 2 — núcleo ORION
1. Serviço de estado e logs.
2. Interface própria em tela cheia, primeiro 2D e leve.
3. Gerenciador de configurações, permissões e atualizações.
4. Avatar 3D somente depois de medir GPU, RAM e desempenho.
5. Voz PT-BR como módulo opcional, com microfone desligado até consentimento.

### Fase 3 — inteligência e agentes
1. Orquestrador com fila, limites e trilha de auditoria.
2. Agentes especializados com permissões mínimas.
3. Integrar motores e modelos gratuitos/open-source após conferir licenças e requisitos.
4. Medir memória, CPU, latência e temperatura antes de habilitar paralelismo.
5. Memória persistente opt-in e controlável pelo usuário.

### Fase 4 — plataforma física
1. Escolher placa e componentes com suporte Linux documentado.
2. Criar matriz de compatibilidade e configurar kernel/device tree.
3. Validar display, toque, armazenamento, áudio, rede e energia.
4. Testar recuperação e restauração antes de qualquer instalação permanente.
5. Só declarar instalável após boot real e testes reproduzíveis no hardware escolhido.

## Equipe multiagente
Os nove papéis iniciais são Comandante, Planejador, Pesquisador, Analista, Programador, Executor, Memória, Verificador e Comunicador. Eles são papéis de software, não nove modelos independentes. Um mesmo modelo pode ser compartilhado em turnos; execução paralela depende de medições e recursos reais.

## Uso em vários dispositivos e controle pelo computador
O ORION OS terá como objetivo funcionar em diferentes classes de hardware e ser administrado por um PC/notebook através de um painel local autenticado. Cada arquitetura e placa exigirá uma imagem própria, drivers e testes. O PC pode ser apenas a estação de controle; não é requisito que hospede a IA. Consulte [DEVICE_COMPATIBILITY_AND_REMOTE_CONTROL.md](DEVICE_COMPATIBILITY_AND_REMOTE_CONTROL.md) para os alvos, segurança, painel remoto e fases.

## Segurança
- Não apagar Android, partições ou firmware de nenhum aparelho.
- Não fazer flash em hardware sem identificação exata, backup integral e recuperação testada.
- Microfone, wake word, rede e memória persistente permanecem desligados até configuração e consentimento.
- Ações destrutivas, compras e mensagens externas exigem aprovação humana.
- Sem Lovable, Base44 ou APIs pagas como dependência obrigatória.
- Priorizar software gratuito e open-source; verificar separadamente licença do código, modelo, voz e dados.

## Estado real
Há protótipos de fila multiagente, serviço de snapshot de status e GUI SDL2. O orquestrador ainda não executa modelos nem ferramentas. A GUI é 2D e usa um avatar desenhado como placeholder, não um personagem 3D. Voz e modelo de IA não estão integrados. O build Buildroot/QEMU ainda precisa ser executado; não há evidência de boot real. O hardware final permanece indefinido.

## Critérios para declarar a primeira versão funcional
- Build reproduzível concluído.
- Kernel e root filesystem iniciam no QEMU.
- Serviço ORION inicia e registra logs.
- Interface abre e lê o estado do sistema.
- Testes automatizados passam.
- Limitações e artefatos do build são documentados.


## Consulta de agentes
O comando `python3 os/agents/ultron-orchestrator.py agents` lista os nove papéis cadastrados e informa que o runtime de modelos continua não configurado. A listagem não executa agentes.
