"""Local masked setup; never prints credentials or sends trading/test messages."""
import base64
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import re
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request

HOME = Path(r"C:\ib_bridge\ngrok_watchdog")


class SetupError(Exception):
    """Only fixed, credential-free messages may be shown in the UI."""


def clean(value):
    value = value.strip().strip("\ufeff\u200b").strip()
    pairs = {'"': '"', "'": "'", "\u201c": "\u201d", "\u2018": "\u2019"}
    if len(value) >= 2 and pairs.get(value[0]) == value[-1]:
        value = value[1:-1].strip()
    return value


def validate(token, chat):
    token, chat = clean(token), clean(chat)
    if not re.fullmatch(r"[0-9]+:[A-Za-z0-9_-]{20,}", token):
        raise SetupError("Bot token format is invalid. Copy only TELEGRAM_TOKEN's value, not its name or a masked placeholder.")
    if not re.fullmatch(r"[1-9][0-9]*", chat):
        raise SetupError("Private chat ID must be a positive number. Use your personal ADMIN_CHAT_ID, not a channel ID, @username, or variable name.")
    return token, chat


def api(watchdog, token, method, fields):
    request = Request("https://api.telegram.org/bot" + token + "/" + method,
                      data=urlencode(fields).encode("utf-8"), method="POST")
    try:
        with watchdog.EXTERNAL.open(request, timeout=8) as response:
            body = json.loads(response.read(1024 * 1024))
        if not isinstance(body, dict) or body.get("ok") is not True:
            raise SetupError("Telegram could not verify these settings. Nothing saved.")
        return body.get("result", {})
    except HTTPError as exc:
        code = exc.code
        exc.close()
        if code in (401, 404):
            raise SetupError("Telegram rejected the bot token. Check that you copied its full current value.") from None
        if method == "getChat" and code in (400, 403):
            raise SetupError("This bot cannot access that chat. Open your bot in Telegram, press Start, and check your personal chat ID.") from None
        raise SetupError("Telegram verification failed. Nothing saved; try again later.") from None
    except SetupError:
        raise
    except Exception:
        # HTTP exception text can contain the secret URL. Never surface it.
        raise SetupError("Could not contact Telegram securely. Nothing saved; check connectivity.") from None


def configure(watchdog, home, raw_token, raw_chat, request=api):
    token, chat = validate(raw_token, raw_chat)
    bot = request(watchdog, token, "getMe", {})
    if not isinstance(bot, dict) or bot.get("is_bot") is not True:
        raise SetupError("Telegram did not confirm a bot identity. Nothing saved.")
    target = request(watchdog, token, "getChat", {"chat_id": chat})
    if (not isinstance(target, dict) or target.get("type") != "private"
            or type(target.get("id")) is not int or target["id"] != int(chat)):
        raise SetupError("Telegram did not confirm this exact private chat. Nothing saved.")
    encrypted = watchdog.dpapi(json.dumps({"token": token, "chat": chat}).encode("utf-8"))
    watchdog.atomic_json(home / "telegram.dpapi.json", {
        "version": 1, "encrypted": base64.b64encode(encrypted).decode("ascii")})
    if watchdog.telegram_credentials(home) != (token, chat):
        raise SetupError("Encrypted settings could not be read back. Delivery remains unverified.")
    watchdog.atomic_json(home / "telegram-setup-status.json", {
        "status": "configured", "private_chat_verified": True,
        "verified_at": datetime.now(timezone.utc).isoformat(),
        "delivery": "not_tested"})


def load_watchdog():
    spec = importlib.util.spec_from_file_location("installed_ngrok_watchdog", HOME / "watchdog.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main():
    import tkinter as tk
    from tkinter import ttk
    root = tk.Tk()
    root.title("VIXALE - private Telegram notification setup")
    root.geometry("660x370")
    root.resizable(False, False)
    frame = ttk.Frame(root, padding=20)
    frame.pack(fill="both", expand=True)
    ttk.Label(frame, text="Paste the Render values with Ctrl+V. Both fields stay hidden.").pack(anchor="w")
    ttk.Label(frame, text="No trading messages are sent. Only this computer's watchdog settings are saved.",
              wraplength=610).pack(anchor="w", pady=(5, 12))
    ttk.Label(frame, text="Bot token - TELEGRAM_TOKEN value").pack(anchor="w")
    token = ttk.Entry(frame, show="*", width=85)
    token.pack(fill="x", pady=(3, 10))
    ttk.Label(frame, text="Your private numeric chat ID - ADMIN_CHAT_ID value").pack(anchor="w")
    chat = ttk.Entry(frame, show="*", width=85)
    chat.pack(fill="x", pady=(3, 10))
    status = tk.StringVar(value="Paste values only. Do not paste the variable names.")
    ttk.Label(frame, textvariable=status, wraplength=610).pack(anchor="w", pady=10)

    def save():
        button.state(["disabled"])
        status.set("Verifying bot and private chat with Telegram...")
        root.update_idletasks()
        try:
            configure(load_watchdog(), HOME, token.get(), chat.get())
        except SetupError as exc:
            status.set(str(exc))
            button.state(["!disabled"])
        except Exception:
            status.set("Local encrypted save failed. Credentials were not printed. Ask for a local setup check.")
            button.state(["!disabled"])
        else:
            token.delete(0, "end")
            chat.delete(0, "end")
            status.set("Saved and verified for this Windows user. Return to Codex for the notification test.")

    button = ttk.Button(frame, text="Verify and save", command=save)
    button.pack(anchor="w")
    token.focus_set()
    root.mainloop()


if __name__ == "__main__":
    main()
