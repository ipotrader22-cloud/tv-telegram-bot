# Private watchdog Telegram setup

Handbook update required: YES. This helper addresses the November 30 report
that pasting Render values into the local watchdog's hidden PowerShell prompts
returned a combined invalid-format error. The original values were not saved
or inspected, so no particular paste error is asserted as the cause.

Canonical source: `scripts/windows/configure_ngrok_watchdog_telegram.py`.
Installed helper: `C:\ib_bridge\ngrok_watchdog\configure_telegram_gui.py`.
The installed watchdog module remains authoritative for DPAPI, atomic storage,
credential loading and redirect-rejecting HTTPS transport. The helper uses
Python's standard library and Tkinter; no dependency installation is required.

## Owner procedure

Run locally as the same Windows user who runs the watchdog:

```powershell
& C:\ib_bridge\.venv\Scripts\pythonw.exe -B C:\ib_bridge\ngrok_watchdog\configure_telegram_gui.py
```

Paste the actual `TELEGRAM_TOKEN` value from the existing Render service into
the masked token field. Paste the personal numeric `ADMIN_CHAT_ID` (or existing
`PASSWORD_REQUEST_CHAT_ID` fallback) into the masked chat field. Do not paste
the variable names, placeholder dots, or the trading publication `CHAT_ID`.
Click **Verify and save**. The fields support normal Windows paste; their
contents are never shown in diagnostics or written to plaintext files.

The helper removes only surrounding whitespace, paired quotes, and boundary
BOM/zero-width-space artifacts. Internal alterations, malformed tokens,
non-ASCII digits, usernames and non-positive private IDs remain invalid.
It reports which field is invalid without echoing any part of its value.

Before writing, Telegram `getMe` must confirm a bot and `getChat` must confirm
the exact supplied numeric ID with type `private`. An inaccessible chat prompts
the owner to open the bot, press Start and recheck the ID. Groups/channels are
not accepted by this private-operator setup. Verification does not consume
updates, change webhooks, rotate tokens, or send a message.

Only after verification does the helper call the installed watchdog's
user-scoped DPAPI/atomic writer and verify decryption locally. It writes
`telegram.dpapi.json` in the existing version-1 format plus a credential-free
`telegram-setup-status.json` indicating verification time and `delivery=not_tested`.
The running watchdog loads credentials when sending a notice; no bridge,
tunnel or watchdog restart is needed. Existing disabled historical notices are
not replayed. Errors never include raw HTTP responses, exception URLs or tokens.

Then run the existing explicitly owner-requested notification test once:

```powershell
& C:\ib_bridge\.venv\Scripts\python.exe -B C:\ib_bridge\ngrok_watchdog\watchdog.py --test-telegram
```

`sent` means Telegram accepted the message, not that the owner read it. An
unknown result must not be blindly retried. Keep natural alert/fill/publication
and EOD verification separate; neither setup nor this notification test sends
trading commands or establishes that acceptance.

## Checks and rollback

Seven isolated tests cover pasted wrappers, field-specific redaction, rejection
of non-private formats, bot/chat verification before encrypted save, mismatched
destinations, decryption failure and secret-safe network errors. They passed on
the installed Windows Python runtime; syntax also passed. Fixture success is
not real credential or delivery evidence.

The helper installation leaves the original watchdog code and all existing
runtime/configuration/state unchanged. A narrow revert PR removes the repository
helper, tests and documentation. Locally, close the setup window and remove only
the optional helper if rollback is needed. Do not delete active encrypted
credentials or notification state, stop the tunnel, or restore old trading
journals as incidental rollback. GitHub/Render deployment does not install the
local helper. No production environment variables are changed by this work.

Telegram method reference: <https://core.telegram.org/bots/api#getchat>.
