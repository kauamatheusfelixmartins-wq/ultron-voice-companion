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
