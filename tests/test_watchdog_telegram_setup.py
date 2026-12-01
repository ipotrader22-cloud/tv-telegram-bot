"""Offline setup fixtures: no real credentials, network, or DPAPI writes."""
import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import Mock

path = Path(__file__).resolve().parents[1] / "scripts/windows/configure_ngrok_watchdog_telegram.py"
spec = importlib.util.spec_from_file_location("setup", path)
s = importlib.util.module_from_spec(spec)
spec.loader.exec_module(s)
TOKEN = "123:" + "a" * 30


class SetupTests(unittest.TestCase):
    def test_plain_and_wrapped_values(self):
        for t, c in [(TOKEN, "12345"), (' "' + TOKEN + '" ', " '12345' "),
                     ("\ufeff" + TOKEN + "\u200b", "\u201c12345\u201d")]:
            self.assertEqual(s.validate(t, c), (TOKEN, "12345"))

    def test_token_error_is_specific_and_redacted(self):
        for token in ["TELEGRAM_TOKEN=" + TOKEN, "*****", TOKEN + "\x16", TOKEN[:10] + " " + TOKEN[10:]]:
            with self.assertRaises(s.SetupError) as error:
                s.validate(token, "12345")
            self.assertIn("Bot token", str(error.exception))
            self.assertNotIn(token, str(error.exception))

    def test_non_private_shapes_rejected_before_network(self):
        for chat in ["-10012345", "@name", "ADMIN_CHAT_ID=12345", "123 45", "0", "\u0661\u0662"]:
            with self.assertRaises(s.SetupError):
                s.validate(TOKEN, chat)

    def run_config(self, bot=None, target=None):
        w = Mock()
        w.dpapi.return_value = b"encrypted"
        w.telegram_credentials.return_value = (TOKEN, "12345")
        request = Mock(side_effect=[bot if bot is not None else {"is_bot": True},
                                    target if target is not None else {"type": "private", "id": 12345}])
        return w, request

    def test_verification_precedes_encrypted_save(self):
        w, request = self.run_config()
        s.configure(w, Path("fixture"), TOKEN, "12345", request)
        self.assertEqual([c.args[2] for c in request.call_args_list], ["getMe", "getChat"])
        self.assertEqual(json.loads(w.dpapi.call_args.args[0]), {"token": TOKEN, "chat": "12345"})
        credential_data = w.atomic_json.call_args_list[0].args[1]
        self.assertNotIn(TOKEN, json.dumps(credential_data))
        status = w.atomic_json.call_args_list[1].args[1]
        self.assertEqual(status["delivery"], "not_tested")
        self.assertNotIn("12345", json.dumps(status))

    def test_wrong_identity_or_chat_never_saved(self):
        for bot, target in [({"is_bot": False}, None), (None, {"type": "channel", "id": 12345}),
                            (None, {"type": "private", "id": 67890}), (None, {})]:
            w, request = self.run_config(bot, target)
            with self.assertRaises(s.SetupError):
                s.configure(w, Path("fixture"), TOKEN, "12345", request)
            w.dpapi.assert_not_called()
            w.atomic_json.assert_not_called()

    def test_readback_failure_never_marks_configured(self):
        w, request = self.run_config()
        w.telegram_credentials.return_value = None
        with self.assertRaises(s.SetupError):
            s.configure(w, Path("fixture"), TOKEN, "12345", request)
        self.assertEqual(w.atomic_json.call_count, 1)

    def test_network_errors_do_not_disclose_secret_url(self):
        w = Mock()
        w.EXTERNAL.open.side_effect = OSError("https://api.telegram.org/bot" + TOKEN)
        with self.assertRaises(s.SetupError) as error:
            s.api(w, TOKEN, "getMe", {})
        self.assertNotIn(TOKEN, str(error.exception))


if __name__ == "__main__":
    unittest.main()
