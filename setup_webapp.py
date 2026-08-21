"""Register the Mini App URL as the bot's menu button."""
import os
import sys

import requests


BOT_TOKEN = os.environ.get("BOT_TOKEN", "")
WEB_APP_URL = os.environ.get("WEB_APP_URL", "")
WEB_APP_VERSION = os.environ.get("WEB_APP_VERSION", "")

if not BOT_TOKEN or not WEB_APP_URL:
    print("Set BOT_TOKEN and WEB_APP_URL first.")
    sys.exit(1)

if WEB_APP_VERSION:
    joiner = "&" if "?" in WEB_APP_URL else "?"
    WEB_APP_URL = f"{WEB_APP_URL}{joiner}v={WEB_APP_VERSION}"

API = f"https://api.telegram.org/bot{BOT_TOKEN}"


def call(method, payload):
    resp = requests.post(f"{API}/{method}", json=payload, timeout=15)
    data = resp.json()
    print(method, data)
    return data


call(
    "setChatMenuButton",
    {
        "menu_button": {
            "type": "web_app",
            "text": "Open App",
            "web_app": {"url": WEB_APP_URL},
        }
    },
)

print("Mini App:", WEB_APP_URL)
