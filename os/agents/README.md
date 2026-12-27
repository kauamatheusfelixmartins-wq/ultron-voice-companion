# ULTRON task coordinator prototype

A small Python 3 standard-library prototype for the central task queue.

## Try it on Ubuntu
```sh
python3 os/agents/ultron-orchestrator.py add --agent planner --goal "Plan the next UI milestone"
python3 os/agents/ultron-orchestrator.py list
```

For testing without writing to the default queue:
```sh
python3 os/agents/ultron-orchestrator.py --queue /tmp/ultron-demo.jsonl add --agent researcher --goal "Review an offline speech engine"
```

High-risk tasks are stored as `blocked` and require human approval. This prototype
only stores and lists tasks. It does not call AI models, execute shell commands,
access the network, or activate agents. Agent IDs are validated against
`os/agents/registry.json`.

This is not yet part of the Buildroot image. Python 3 must be deliberately added
to the target image after RAM/storage measurements. The initial QEMU image remains
a separate milestone.

## Atualização automática do painel

O serviço `ultron-statusd.py` atualiza o snapshot que a GUI lê, sem executar
tarefas nem iniciar modelos de IA:

```sh
python3 os/agents/ultron-statusd.py --queue /tmp/ultron/tasks.jsonl --output /tmp/ultron/status.json --interval 1
```

Em outro terminal, abra a GUI com `./os/gui/ultron-gui --status /tmp/ultron/status.json`.
Para validar uma atualização única, acrescente `--once`. O serviço ainda não
é iniciado pelo boot do Buildroot: isso depende de incluir e medir Python 3
na imagem-alvo. Encerrar o serviço com Ctrl+C.
