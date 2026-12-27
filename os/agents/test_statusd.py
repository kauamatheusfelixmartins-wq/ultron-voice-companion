#!/usr/bin/env python3
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
DAEMON = ROOT / "os" / "agents" / "ultron-statusd.py"
ORCHESTRATOR = ROOT / "os" / "agents" / "ultron-orchestrator.py"


class StatusDaemonTests(unittest.TestCase):
    def test_once_writes_current_queue_snapshot(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue = pathlib.Path(tmp) / "tasks.jsonl"
            output = pathlib.Path(tmp) / "runtime" / "status.json"
            add = subprocess.run([
                sys.executable, str(ORCHESTRATOR), "--queue", str(queue),
                "add", "--agent", "planner", "--goal", "Check status daemon"
            ], text=True, capture_output=True)
            self.assertEqual(add.returncode, 0, add.stderr)
            result = subprocess.run([
                sys.executable, str(DAEMON), "--queue", str(queue),
                "--output", str(output), "--once"
            ], text=True, capture_output=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            snapshot = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(snapshot["total"], 1)
            self.assertEqual(snapshot["counts"]["queued"], 1)
            self.assertFalse(snapshot["execution_enabled"])

    def test_rejects_too_fast_interval(self):
        result = subprocess.run([
            sys.executable, str(DAEMON), "--interval", "0.01", "--once"
        ], text=True, capture_output=True)
        self.assertNotEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
