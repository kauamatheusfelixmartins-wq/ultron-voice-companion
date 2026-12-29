#!/usr/bin/env python3
"""Small offline unit tests for ORION wake-word parsing."""
import importlib.util
import pathlib
import unittest

SCRIPT = pathlib.Path(__file__).resolve().parents[1] / "overlay/usr/bin/orion-listen"
SPEC = importlib.util.spec_from_file_location("orion_listen", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class WakeWordTests(unittest.TestCase):
    def test_ignores_unrelated_phrase(self):
        self.assertIsNone(MODULE.wake_query("bom dia computador"))

    def test_detects_wake_word(self):
        self.assertEqual(MODULE.wake_query("orion"), "")

    def test_extracts_question_after_wake_word(self):
        self.assertEqual(MODULE.wake_query("Órion, que horas são?"),
                         "que horas são?")

    def test_accepts_wake_word_after_leading_words(self):
        self.assertEqual(MODULE.wake_query("ei orion abra a agenda"),
                         "abra a agenda")


if __name__ == "__main__":
    unittest.main()
