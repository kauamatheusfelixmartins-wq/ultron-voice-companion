# ULTRON OS — primeiro protótipo ARM64 no QEMU

## Objetivo
Construir e iniciar um Linux ARM64 mínimo dentro do QEMU, sem usar nem alterar o LG K11+ ou qualquer placa física. Este é o primeiro teste de boot do projeto; ainda não é uma imagem para telefone.

## Por que Buildroot + QEMU
- Buildroot gera um sistema Linux pequeno e reproduzível, incluindo kernel e root filesystem.
- A configuração oficial `qemu_aarch64_virt_defconfig` prepara uma máquina virtual ARM64.
- O QEMU emula CPU, memória, armazenamento e rede; não reproduz os drivers específicos do K11+.
- A máquina virtual serve para testar boot, serviços, interface inicial, logs e equipe de agentes.

Referências oficiais:
- Configuração: https://github.com/buildroot/buildroot/blob/master/configs/qemu_aarch64_virt_defconfig
- Comando de execução: https://github.com/buildroot/buildroot/blob/master/board/qemu/aarch64-virt/readme.txt
- Site: https://buildroot.org/
- QEMU: https://www.qemu.org/

## Ambiente de compilação
Preferência: Linux Ubuntu 24.04 LTS ou WSL2 com Ubuntu no notebook. Windows puro não é o ambiente recomendado para compilar Buildroot.

Pacotes comuns no Ubuntu:
```bash
sudo apt update
sudo apt install -y build-essential git wget cpio unzip rsync bc file   python3 python3-dev libncurses-dev qemu-system-arm
```

O notebook conhecido tem 4 GB de RAM. Por isso:
- Começar com um build mínimo e um único job de compilação (`make -j1`).
- Fechar programas pesados antes de compilar.
- Reservar espaço livre em disco; o código-fonte e os artefatos ocupam espaço.
- Se faltar memória ou espaço, parar e ajustar; não insistir em builds paralelos.
- A compilação ainda precisa ser executada e medida no notebook; não foi executada por este commit.

## Obter e configurar Buildroot
Usar uma versão estável publicada do Buildroot, não depender de alterações aleatórias do branch master. Depois de baixar e extrair a versão escolhida:

```bash
cd buildroot
make qemu_aarch64_virt_defconfig
```

A configuração define arquitetura AArch64 e gera kernel e root filesystem para QEMU. Antes de compilar, salvar a configuração usada:

```bash
cp .config ../ultron-qemu.config
```

## Compilar
```bash
make -j1
```

Artefatos esperados:
- `output/images/Image` — kernel ARM64.
- `output/images/rootfs.ext4` — sistema de arquivos raiz.

Se esses arquivos não forem gerados, o build não está pronto. Guardar o log completo do erro e corrigir antes de avançar.

## Iniciar no QEMU
Com QEMU para ARM64 instalado no ambiente Linux:

```bash
qemu-system-aarch64 \
  -M virt -cpu cortex-a53 -m 1024 -smp 1 -nographic \
  -kernel output/images/Image \
  -append "rootwait root=/dev/vda console=ttyAMA0" \
  -netdev user,id=eth0 -device virtio-net-device,netdev=eth0 \
  -drive file=output/images/rootfs.ext4,if=none,format=raw,id=hd0 \
  -device virtio-blk-device,drive=hd0
```

O teste inicial é considerado aprovado quando o kernel inicia, monta o root filesystem e apresenta o prompt de login no terminal. Registrar a saída serial e a configuração exata.

## Primeiro serviço ULTRON (overlay)

O repositório inclui `os/overlay/etc/init.d/S99ultron`, um serviço inicial compatível com BusyBox init. Ele apenas registra o estado local em `/var/log/ultron/boot.log`; não ativa microfone, rede, modelos ou execução de agentes.

Ao configurar Buildroot, habilitar o overlay em `System configuration → Root filesystem overlay` com o caminho absoluto para `os/overlay`. Depois recompilar com `make -j1`. Confirmar no QEMU que o arquivo existe e que o serviço aparece no log. Esta integração ainda precisa ser executada e validada.

Contrato dos agentes: `docs/ULTRON_MULTI_AGENT_CONTRACT.md`.

## Fases dentro da VM
1. Boot e login estáveis.
2. Nome do sistema, identificação visual e serviço de inicialização ULTRON.
3. Serviço de logs e estado do sistema.
4. Interface em tela cheia, inicialmente 2D e leve.
5. Avatar 3D somente depois de medir memória e desempenho.
6. Orquestrador multiagente com tarefas em fila, permissões e logs.
7. Voz local como módulo opcional após validar os recursos disponíveis.

## Arquitetura inicial de agentes
Os nove papéis são módulos de software, não nove modelos pesados:
- Comandante/orquestrador
- Planejador
- Pesquisador
- Programador
- Executor
- Analista
- Memória
- Verificador
- Comunicador

Primeiro implementar os papéis com regras e ferramentas simples. Um modelo de linguagem local será adicionado somente depois de medir RAM, CPU, latência e licença do modelo. A execução paralela fica limitada por uma fila e por orçamento de recursos.

## Critérios de aceite do protótipo
- [ ] Buildroot termina sem erro.
- [ ] Kernel ARM64 inicia no QEMU.
- [ ] Root filesystem monta.
- [ ] Login serial funciona.
- [ ] Logs do boot são guardados.
- [ ] Reiniciar a VM não corrompe o disco.
- [ ] Um serviço ULTRON inicia automaticamente.
- [ ] Testes não acessam nem modificam partições de dispositivos físicos.

## Limites importantes
- QEMU `virt` não emula o hardware do LG K11+.
- Boot bem-sucedido no QEMU não comprova compatibilidade com MT6750, display, touchscreen, modem, câmera, áudio ou bootloader de telefone.
- Não gravar os artefatos do QEMU no celular.
- Não desbloquear bootloader, formatar ou apagar Android nesta fase.
- A primeira interface será simples; avatar 3D, voz e agentes serão adicionados gradualmente após testes de recursos.

## Estado
Documento e procedimento planejados. Nenhum build foi executado ainda. O próximo resultado válido será um log real do Buildroot e do QEMU, não apenas a existência deste guia.

## Compilação automatizada pelo script do projeto

Depois de instalar as dependências e extrair uma versão estável do Buildroot:

```bash
BUILDROOT_DIR="$HOME/src/buildroot" ./os/build-qemu.sh build
BUILDROOT_DIR="$HOME/src/buildroot" ./os/build-qemu.sh run
```

O script aplica a configuração oficial qemu_aarch64_virt_defconfig, adiciona o overlay do ULTRON e compila com apenas um job. Ele não baixa Buildroot automaticamente e não grava nada em hardware físico. A etapa run exige que a compilação tenha gerado Image e rootfs.ext4.

O workflow .github/workflows/ultron-os-check.yml verifica a sintaxe dos scripts em cada alteração relevante. Essa verificação não substitui uma compilação real do Buildroot nem o teste de boot no QEMU.
## Primeira interface do ULTRON

O overlay inclui `os/overlay/usr/bin/ultron-ui`, uma tela inicial de terminal leve para validar identidade visual, navegação e apresentação do estado do sistema. Após compilar, executar `ultron-ui` no terminal do QEMU.

Esta tela é apenas um protótipo textual: os nove agentes aparecem como planejados/inativos, pois o runtime ainda não existe. Voz, microfone, memória persistente, avatar 3D e modelo de IA continuam desligados/não integrados.

Os testes estáticos estão em `os/tests/static-check.sh` e são chamados pelo workflow de GitHub Actions.
## Interface gráfica e avatar 3D

Leia `os/GUI_AND_AVATAR_ARCHITECTURE.md` para a direção visual e a arquitetura proposta. A primeira GUI será 2D e leve; avatar 3D só será habilitado depois de confirmar suporte DRM/KMS/OpenGL ES e medir memória/temperatura na placa real.

O QEMU usado pelo primeiro marco continua em console serial. A interface gráfica ainda não está implementada; o protótipo disponível é a tela textual `ultron-ui`.