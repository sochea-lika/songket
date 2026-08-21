"""Run the Vercel Python API functions locally for frontend development.

The Mini App frontend calls POST /api/webapp. On Vercel this is handled by
api/webapp.py; locally you can serve the same handler with this script.

Usage (from the project root):
    python local_api.py

Then in another terminal:
    cd frontend
    npm run dev

The Vite dev server proxies /api/* to http://127.0.0.1:8000 (see
frontend/vite.config.ts), so the dashboard can reach the backend.

Environment variables are read from the process environment and from a .env
file in the project root if one exists (BOT_TOKEN, WHITELIST_USER_IDS, ...).
"""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))


def load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key, value = key.strip(), value.strip().strip("'\"")
        os.environ.setdefault(key, value)


def main() -> None:
    load_dotenv(ROOT / ".env")

    from api.webapp import handler
    from http.server import ThreadingHTTPServer

    port = int(os.environ.get("LOCAL_API_PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    print(f"Local Songket API listening on http://127.0.0.1:{port}")
    print("  GET  /api/webapp   -> service info")
    print("  POST /api/webapp   -> dashboard data (requires valid Telegram initData)")
    print(f"BOT_TOKEN set: {bool(os.environ.get('BOT_TOKEN'))}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
