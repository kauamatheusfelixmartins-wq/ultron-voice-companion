# ULTRON GUI — primeiro protótipo SDL2

Este diretório contém a primeira implementação gráfica em C com SDL2 e SDL2_ttf.
Ela desenha o painel inicial, o estado dos nove papéis e a área reservada ao avatar.

## Dependências no Ubuntu
```sh
sudo apt install build-essential libsdl2-dev libsdl2-ttf-dev
```

## Compilar e executar
```sh
make
./ultron-gui
```
Pressione Esc para sair. O programa precisa de um ambiente gráfico SDL2 funcional.

## Limites
- Ainda não está integrado ao Buildroot nem inicia automaticamente.
- O painel do avatar é um espaço reservado; não existe modelo 3D nesta etapa.
- Não conecta a modelos, agentes, microfone ou rede.
- A fonte DejaVu Sans deve existir em um dos caminhos listados no código.
- Primeiro validar em desktop/QEMU com vídeo; depois portar para DRM/KMS na placa escolhida.

## Estado real dos agentes na interface

A GUI lê um snapshot JSON local e atualiza os números a cada segundo.
Gere/atualize o snapshot antes ou durante a execução:

```sh
python3 os/agents/ultron-orchestrator.py status --output /tmp/ultron/status.json
make
./ultron-gui --status /tmp/ultron/status.json
```

O arquivo é uma fotografia da fila no momento da geração. A GUI não
executa agentes nem atualiza a fila sozinha. Gere novamente o snapshot
para refletir novas tarefas. Se o arquivo não existir ou estiver inválido,
a interface informa que o estado está indisponível.
