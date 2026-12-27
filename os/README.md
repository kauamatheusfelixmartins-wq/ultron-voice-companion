# ORION OS — protótipo ARM64 no QEMU

## Objetivo
Construir e iniciar um Linux ARM64 mínimo no QEMU. O notebook é apenas a estação de desenvolvimento, compilação e transferência. O hardware final ainda não foi escolhido; não presumir telefone, LG K11+ ou qualquer placa específica.

## Vários dispositivos e controle pelo PC
O notebook/PC poderá ser usado como estação de desenvolvimento e, futuramente, para abrir o painel de administração do ORION pela rede local. O sistema deverá ter imagens distintas para cada alvo: ARM64 QEMU, x86_64 UEFI e placas específicas. Não existe ainda painel remoto funcional nem imagem x86_64 validada. Consulte [../docs/DEVICE_COMPATIBILITY_AND_REMOTE_CONTROL.md](../docs/DEVICE_COMPATIBILITY_AND_REMOTE_CONTROL.md).

## Ferramentas
- Buildroot: https://buildroot.org/
- QEMU: https://www.qemu.org/
- Configuração inicial: `qemu_aarch64_virt_defconfig`
- Ambiente recomendado: Ubuntu 24.04 ou WSL2 com Ubuntu.

No notebook com 4 GB de RAM, usar apenas um job de compilação (`make -j1`) e fechar programas pesados. A compilação precisa ser executada localmente; ainda não há resultado de build confirmado.

## Dependências no Ubuntu
```bash
sudo apt update
sudo apt install -y build-essential git wget cpio unzip rsync bc file python3 python3-dev libncurses-dev qemu-system-arm
```

## Preparar e compilar
Baixe uma versão estável do Buildroot, extraia e execute dentro da pasta:
```bash
make qemu_aarch64_virt_defconfig
cp .config ../orion-qemu.config
make -j1
```

Artefatos esperados: `output/images/Image` e `output/images/rootfs.ext4`. Se não existirem, o build não está pronto.

## Interface em telas de celular
A interface SDL2 mantém o mesmo shell do ORION e agora reorganiza os painéis em coluna quando a janela fica abaixo de 700 px. O tamanho mínimo foi reduzido para 360 × 600, e a faixa inferior permite acionar a fala local por toque/clique. Em telas maiores, permanece o painel em duas colunas. O avatar continua sendo uma representação 2D temporária; modelo 3D ainda não foi integrado.

## Executar no QEMU
```bash
qemu-system-aarch64 \
  -M virt -cpu cortex-a53 -m 1024 -smp 1 -nographic \
  -kernel output/images/Image \
  -append "rootwait root=/dev/vda console=ttyAMA0" \
  -drive file=output/images/rootfs.ext4,if=none,format=raw,id=hd0 \
  -device virtio-blk-device,drive=hd0
```

O primeiro marco só será aprovado quando houver log real mostrando kernel iniciado, root filesystem montado e login serial disponível.

O fluxo automatizado do projeto usa `os/build-qemu.sh`:
```bash
BUILDROOT_DIR="$HOME/src/buildroot" os/build-qemu.sh build
BUILDROOT_DIR="$HOME/src/buildroot" os/build-qemu.sh check
BUILDROOT_DIR="$HOME/src/buildroot" os/build-qemu.sh run
```
O comando `check` valida a configuração do overlay, OpenSSL, kernel, root filesystem e presença do QEMU sem iniciar a máquina. O comando `run` repete essa pré-verificação antes de iniciar a VM. São aceitos `rootfs.ext4`, `rootfs.ext2` ou `rootfs.ext3`. Isso não substitui a confirmação de boot real.


## Atualizações automáticas
- O ORION agenda uma verificação a cada 6 horas em `/etc/crontabs/root`.
- Configure `base_url=https://SEU-SERVIDOR/orion` em `/etc/orion/update.conf`. O servidor deve publicar `manifest` e o pacote indicado por `archive`; o manifesto contém `version=`, `archive=` e `sha256=`.
- O verificador exige HTTPS e assinatura digital destacada `manifest.sig` antes de confiar no manifesto. A chave pública confiável deve ser instalada em `/etc/orion/update-signing.pub`; a chave privada nunca deve ser colocada no dispositivo.
- Depois da assinatura, confere SHA-256, rejeita nomes/caminhos perigosos e prepara o pacote em `/var/lib/orion/updates/<versão>`. URL vazia mantém a função desligada.
- O Buildroot passa a incluir OpenSSL para validar a assinatura. O servidor deve publicar `manifest`, `manifest.sig` e o pacote. A assinatura protege a versão, o nome e o checksum do arquivo.
- **Limite de segurança:** esta versão baixa e prepara, mas não instala nem reinicia. Instalação automática ainda exige slots A/B, verificação de boot e rollback testado. A assinatura do manifesto não substitui a validação completa do conteúdo e da plataforma.

### Publicar uma versão assinada
Em uma máquina de confiança, gere uma chave RSA de 3072 bits e proteja a chave privada:
```sh
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out orion-update-private.pem
openssl pkey -in orion-update-private.pem -pubout -out update-signing.pub
```
Instale somente `update-signing.pub` na imagem preparada do ORION:
```sh
sh os/tools/install-update-public-key.sh update-signing.pub /caminho/para/rootfs
```
O script valida que o arquivo é uma chave pública PEM e a instala com permissão 0644 em `/etc/orion/update-signing.pub`. Mantenha `orion-update-private.pem` offline e fora do GitHub.
Gere uma publicação com:
```sh
sh os/tools/create-update-release.sh 0.2.0 orion-update.tar.gz orion-update-private.pem ./release-0.2.0
```
Envie os três arquivos gerados (`manifest`, `manifest.sig` e o pacote) para a pasta HTTPS indicada por `base_url`. Nunca publique a chave privada.

## Serviço de inicialização
O overlay contém `os/overlay/etc/init.d/S99ultron`. Ele registra o início em `/var/log/orion/boot.log`; não ativa microfone, rede, modelos ou agentes. Configure o caminho absoluto de `os/overlay` em Root filesystem overlay no Buildroot.

## Protótipos existentes
- GUI SDL2 2D: `os/gui/ultron-gui.c`; avatar atual é apenas um desenho placeholder, não 3D.
- Orquestrador: `os/agents/ultron-orchestrator.py`; registra tarefas e bloqueia risco alto.
- Serviço de status: `os/agents/ultron-statusd.py`; atualiza snapshot JSON.
- Nove papéis estão cadastrados, mas ainda não são nove modelos ativos. O runtime de IA não está configurado.
- Saída de voz local inicial: `orion-speak "mensagem"` usa eSpeak NG com voz `pt-br` (ou eSpeak como alternativa). Na GUI, pressione `V` para ouvir a mensagem de teste. O pacote e os dados de voz precisam estar incluídos na imagem Buildroot; a voz ainda não foi validada em boot real.
- Conversa por voz opt-in: `orion-listen` usa Vosk + ALSA (`arecord`) para detectar “ORION”, ouvir a pergunta seguinte e enviar o texto a um servidor LLM local compatível com a API `/v1/chat/completions`. A resposta é falada pelo `orion-speak`. Inicie manualmente; `Ctrl+C` encerra a escuta. O áudio fica no dispositivo e o script não envia áudio para a rede.
- Configuração padrão do LLM: `http://127.0.0.1:8080/v1/chat/completions`, modelo `local-model`. Ajuste com `ORION_LLM_URL`, `ORION_LLM_MODEL` e `ORION_LLM_TIMEOUT`; o modelo Vosk pode ser indicado por `ORION_VOSK_MODEL` e o microfone por `ORION_AUDIO_DEVICE`. Exemplo: `ORION_LLM_MODEL=meu-modelo orion-listen`.
- Dependências ainda não empacotadas/validadas na imagem: Python 3, pacote Vosk, modelo acústico pt-BR em `/opt/orion/models/vosk-pt-br`, ALSA utils, eSpeak NG + voz pt-BR e um servidor LLM local. Nenhuma dessas dependências ou o microfone foi validado em boot real.
- Para um servidor compatível, pode-se usar `llama.cpp` com `llama-server` e um modelo GGUF local, configurado para escutar em `127.0.0.1:8080`. O runtime/modelo não é incluído automaticamente e deve caber na memória do hardware escolhido.
- Os testes `os/tests/test_orion_voice.py` verificam a extração da palavra de ativação; eles não substituem testes reais de microfone, modelo ou fala.

## Critérios de aceite
- [ ] Buildroot termina sem erro.
- [ ] Kernel ARM64 inicia no QEMU.
- [ ] Root filesystem monta e login serial funciona.
- [ ] Serviço ORION inicia e grava logs.
- [ ] GUI abre e mostra status.
- [ ] Testes automatizados passam.
- [ ] Reinício da VM não corrompe o disco.

## Segurança, privacidade e cookies
Consulte [../docs/ORION_SECURITY_AND_COOKIES.md](../docs/ORION_SECURITY_AND_COOKIES.md) para os requisitos de segurança do sistema e a política de cookies dos componentes web futuros. O navegador e o painel remoto ainda não existem; por isso, cookies seguros e controles de sessão estão especificados, mas ainda não implementados.

## Segurança e limites
QEMU `virt` não representa a placa final. Um boot em QEMU não comprova compatibilidade com qualquer hardware físico. Não gravar imagens em aparelhos, não apagar Android/partições e não fazer flash. Primeiro escolher a plataforma, identificar componentes, confirmar drivers, backup e recuperação testada.

## Estado atual
O procedimento está documentado, mas nenhum build/boot real foi confirmado. A próxima evidência necessária é um log real do Buildroot e do QEMU.


### Consulta de agentes

Execute `python3 os/agents/ultron-orchestrator.py agents` para visualizar os nove papéis registrados, suas permissões e o estado do runtime. O comando apenas lê o registro; não inicia modelos nem agentes.
