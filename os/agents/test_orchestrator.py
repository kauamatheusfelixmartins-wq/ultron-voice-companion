#!/usr/bin/env python3
import json
import pathlib
import subprocess
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
PROGRAM = ROOT / "os" / "agents" / "ultron-orchestrator.py"


class OrchestratorTests(unittest.TestCase):
    def run_cli(self, queue, *args):
        return subprocess.run(
            ["python3", str(PROGRAM), "--queue", str(queue), *args],
            text=True, capture_output=True, check=False)

    def test_agents_command_lists_nine_registered_roles(self):
        result = subprocess.run(
            ["python3", str(PROGRAM), "agents"],
            text=True, capture_output=True, check=False)
        self.assertEqual(result.returncode, 0, result.stderr)
        data = json.loads(result.stdout)
        self.assertEqual(data["system"], "ORION OS")
        self.assertEqual(len(data["agents"]), 9)
        self.assertEqual(data["model_runtime"], "not_configured")

    def test_low_risk_task_is_queued(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue = pathlib.Path(tmp) / "tasks.jsonl"
            result = self.run_cli(queue, "add", "--agent", "planner",
                                  "--goal", "Plan a local demo")
            self.assertEqual(result.returncode, 0, result.stderr)
            task = json.loads(result.stdout)
            self.assertEqual(task["status"], "queued")
            self.assertFalse(task["approval_required"])

    def test_high_risk_task_is_blocked(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue = pathlib.Path(tmp) / "tasks.jsonl"
            result = self.run_cli(queue, "add", "--agent", "executor",
                                  "--goal", "Change firmware", "--risk", "high")
            self.assertEqual(result.returncode, 0, result.stderr)
            task = json.loads(result.stdout)
            self.assertEqual(task["status"], "blocked")
            self.assertTrue(task["approval_required"])

    def test_status_reports_queue_without_execution(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue = pathlib.Path(tmp) / "tasks.jsonl"
            added = self.run_cli(queue, "add", "--agent", "planner",
                                 "--goal", "Prepare status test")
            self.assertEqual(added.returncode, 0, added.stderr)
            result = self.run_cli(queue, "status")
            self.assertEqual(result.returncode, 0, result.stderr)
            status = json.loads(result.stdout)
            self.assertEqual(status["total"], 1)
            self.assertEqual(status["counts"]["queued"], 1)
            self.assertFalse(status["execution_enabled"])

    def test_status_can_write_atomic_snapshot_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue = pathlib.Path(tmp) / "tasks.jsonl"
            output = pathlib.Path(tmp) / "runtime" / "status.json"
            added = self.run_cli(queue, "add", "--agent", "researcher",
                                 "--goal", "Create UI status snapshot")
            self.assertEqual(added.returncode, 0, added.stderr)
            result = self.run_cli(queue, "status", "--output", str(output))
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertTrue(output.is_file())
            status = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(status["schema_version"], 1)
            self.assertEqual(status["total"], 1)
            self.assertFalse(output.with_suffix(".json.tmp").exists())

    def test_unknown_agent_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue = pathlib.Path(tmp) / "tasks.jsonl"
            result = self.run_cli(queue, "add", "--agent", "unknown",
                                  "--goal", "Do something")
            self.assertNotEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
