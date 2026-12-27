#!/usr/bin/env python3
"""Refresh the local ULTRON GUI status snapshot; never executes agent tasks."""
import argparse
import pathlib
import subprocess
import sys
import time


def refresh(orchestrator, queue, output):
    command = [
        sys.executable, str(orchestrator), "--queue", str(queue),
        "status", "--output", str(output)
    ]
    return subprocess.run(command, check=False).returncode


def main():
    parser = argparse.ArgumentParser(description="ULTRON local status snapshot service")
    parser.add_argument("--orchestrator", type=pathlib.Path,
                        default=pathlib.Path(__file__).with_name("ultron-orchestrator.py"))
    parser.add_argument("--queue", type=pathlib.Path,
                        default=pathlib.Path("/tmp/ultron/tasks.jsonl"))
    parser.add_argument("--output", type=pathlib.Path,
                        default=pathlib.Path("/tmp/ultron/status.json"))
    parser.add_argument("--interval", type=float, default=1.0)
    parser.add_argument("--once", action="store_true",
                        help="write one snapshot and exit (useful for tests)")
    args = parser.parse_args()
    if args.interval < 0.2:
        parser.error("--interval must be at least 0.2 seconds")
    if not args.orchestrator.is_file():
        parser.error("orchestrator script not found")
    if args.once:
        return refresh(args.orchestrator, args.queue, args.output)
    while True:
        started = time.monotonic()
        code = refresh(args.orchestrator, args.queue, args.output)
        if code:
            print("ultron-statusd: snapshot refresh failed", file=sys.stderr)
        delay = max(0.0, args.interval - (time.monotonic() - started))
        time.sleep(delay)


if __name__ == "__main__":
    raise SystemExit(main())
