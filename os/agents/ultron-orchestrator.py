#!/usr/bin/env python3
"""ORION local task coordinator prototype (stdlib only; no model/tool execution)."""
import argparse
import json
import os
import pathlib
import sys
import time
import uuid

ROOT = pathlib.Path(__file__).resolve().parents[2]
REGISTRY = ROOT / "os" / "agents" / "registry.json"
DEFAULT_QUEUE = pathlib.Path(os.environ.get("ORION_QUEUE", "/tmp/orion/tasks.jsonl"))
RISK = {"low", "medium", "high"}
STATUSES = {"queued", "blocked", "done", "failed"}


def load_registry():
    data = json.loads(REGISTRY.read_text(encoding="utf-8"))
    agents = {item["id"]: item for item in data["agents"]}
    return data, agents


def read_tasks(path):
    if not path.exists():
        return []
    tasks = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            tasks.append(json.loads(line))
    return tasks


def write_tasks(path, tasks):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text("".join(json.dumps(t, ensure_ascii=False) + "\n" for t in tasks),
                    encoding="utf-8")
    temp.replace(path)


def add_task(args):
    _, agents = load_registry()
    if args.agent not in agents:
        raise ValueError("unknown agent id")
    if args.risk not in RISK:
        raise ValueError("invalid risk level")
    task = {
        "task_id": str(uuid.uuid4()),
        "agent_id": args.agent,
        "goal": args.goal,
        "inputs": [],
        "allowed_tools": [],
        "risk_level": args.risk,
        "status": "blocked" if args.risk == "high" else "queued",
        "approval_required": args.risk == "high",
        "created_at": int(time.time()),
        "evidence": []
    }
    tasks = read_tasks(args.queue)
    tasks.append(task)
    write_tasks(args.queue, tasks)
    print(json.dumps(task, ensure_ascii=False, indent=2))


def show_status(args):
    tasks = read_tasks(args.queue)
    counts = {status: 0 for status in sorted(STATUSES)}
    by_agent = {}
    for task in tasks:
        status = task.get("status", "unknown")
        counts[status] = counts.get(status, 0) + 1
        agent = task.get("agent_id", "unknown")
        by_agent[agent] = by_agent.get(agent, 0) + 1
    snapshot = {
        "schema_version": 1,
        "total": len(tasks),
        "counts": counts,
        "by_agent": by_agent,
        "queue_file": str(args.queue),
        "execution_enabled": False
    }
    rendered = json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        temp = args.output.with_suffix(args.output.suffix + ".tmp")
        temp.write_text(rendered, encoding="utf-8")
        temp.replace(args.output)
    else:
        print(rendered, end="")


def list_agents(args):
    registry, _ = load_registry()
    print(json.dumps({
        "system": registry.get("system", "ORION OS"),
        "execution_mode": registry.get("execution_policy", {}).get("mode", "unknown"),
        "model_runtime": registry.get("execution_policy", {}).get("model_runtime", "unknown"),
        "agents": registry["agents"]
    }, ensure_ascii=False, indent=2))


def show_tasks(args):
    tasks = read_tasks(args.queue)
    if not tasks:
        print("No tasks.")
        return
    for task in tasks:
        print("{} | {} | {} | {}".format(
            task["task_id"], task["status"], task["agent_id"], task["goal"]))


def main():
    parser = argparse.ArgumentParser(description="ORION task queue prototype")
    parser.add_argument("--queue", type=pathlib.Path, default=DEFAULT_QUEUE)
    sub = parser.add_subparsers(dest="command", required=True)
    add = sub.add_parser("add", help="queue a task")
    add.add_argument("--agent", required=True)
    add.add_argument("--goal", required=True)
    add.add_argument("--risk", choices=sorted(RISK), default="low")
    add.set_defaults(func=add_task)
    agents = sub.add_parser("agents", help="list registered agent roles and status")
    agents.set_defaults(func=list_agents)
    listing = sub.add_parser("list", help="list queued tasks")
    listing.set_defaults(func=show_tasks)
    status = sub.add_parser("status", help="show or write a JSON task summary")
    status.add_argument("--output", type=pathlib.Path,
                        help="atomically write the status snapshot to this file")
    status.set_defaults(func=show_status)
    args = parser.parse_args()
    try:
        args.func(args)
    except (ValueError, KeyError, json.JSONDecodeError, OSError) as exc:
        print("orion-orchestrator: " + str(exc), file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
