"""Telegram webhook handler for Songket."""
import json
import logging
import os
from http.server import BaseHTTPRequestHandler

import requests

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SongketWebhook")

BOT_TOKEN = os.environ.get("BOT_TOKEN", "")
WEB_APP_URL = os.environ.get("WEB_APP_URL", "")
TELEGRAM_API = f"https://api.telegram.org/bot{BOT_TOKEN}"


def telegram_post(method: str, payload: dict) -> dict:
    try:
        resp = requests.post(f"{TELEGRAM_API}/{method}", json=payload, timeout=15)
        return resp.json()
    except Exception as exc:
        logger.exception("Telegram %s failed: %s", method, exc)
        return {"ok": False, "error": str(exc)}


def start_keyboard() -> dict:
    return {
        "keyboard": [
            [
                {
                    "text": "Open App",
                    "web_app": {"url": WEB_APP_URL or "https://example.com/"},
                }
            ]
        ],
        "resize_keyboard": True,
        "one_time_keyboard": False,
        "is_persistent": True,
    }


class handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def do_GET(self):
        self._json(200, {"ok": True, "service": "Telegram webhook"})

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length) if length else b"{}"
            update = json.loads(raw or b"{}")
            message = update.get("message") or update.get("edited_message") or {}
            chat = message.get("chat") or {}
            text = (message.get("text") or "").strip()

            if chat.get("type") == "private" and text in {"/start", "/app"}:
                user = message.get("from") or {}
                first_name = user.get("first_name") or "friend"
                telegram_post(
                    "sendMessage",
                    {
                        "chat_id": chat.get("id"),
                        "text": (
                            f"Hi {first_name}, tap Open App to launch Songket.\n"
                            "The public page is available to everyone, and the dashboard is shown to whitelisted users."
                        ),
                        "reply_markup": start_keyboard(),
                    },
                )

            return self._json(200, {"ok": True})
        except Exception as exc:
            logger.exception("Webhook error: %s", exc)
            return self._json(500, {"ok": False, "error": "Server error"})

    def _json(self, status: int, obj: dict):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
