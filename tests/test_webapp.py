import importlib
import json
import os
import threading
import unittest
from datetime import date
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest.mock import patch


def load_webapp(testcase: unittest.TestCase, overrides: dict[str, str]):
    patcher = patch.dict(os.environ, overrides, clear=False)
    testcase.addCleanup(patcher.stop)
    patcher.start()

    import api.common as common
    import api.webapp as webapp

    importlib.reload(common)
    return importlib.reload(webapp)


class DashboardBuilderTests(unittest.TestCase):
    def test_build_dashboard_aggregates_reports(self):
        webapp = load_webapp(
            self,
            {
                "BOT_TOKEN": "test-bot-token",
                "ALLOWED_GROUP_IDS": "101,202",
                "WHITELIST_USER_IDS": "7",
                "UPSTASH_REDIS_REST_URL": "",
                "UPSTASH_REDIS_REST_TOKEN": "",
            }
        )

        reports = {
            "report:2026-08-21:101": {
                "group_title": "Alpha",
                "scanned": 4,
                "files": 2,
                "urls": 2,
                "malicious": 1,
                "deleted": 1,
                "suspicious": 0,
                "errors": 0,
                "oversize": 1,
            },
            "report:2026-08-21:202": {
                "group_title": "Beta",
                "scanned": 5,
                "files": 3,
                "urls": 1,
                "malicious": 0,
                "deleted": 0,
                "suspicious": 2,
                "errors": 1,
                "oversize": 0,
            },
        }

        with patch.object(webapp, "groups_for_user", return_value=[101, 202]), patch.object(
            webapp, "local_date", return_value="2026-08-21"
        ), patch.object(webapp, "kv_json_get", side_effect=lambda key: reports.get(key)), patch.object(
            webapp, "get_chat", return_value=None
        ), patch.object(
            webapp,
            "fetch_group_events",
            return_value=[
                {"ts": 2, "group_id": 101, "result": "threat"},
                {"ts": 1, "group_id": 202, "result": "ok"},
                {"ts": 3, "group_id": 202, "result": "suspicious"},
            ],
        ):
            dashboard = webapp.build_dashboard(7, days=2)

        self.assertTrue(dashboard["authorized"])
        self.assertEqual(dashboard["user_id"], 7)
        self.assertEqual(dashboard["days"], 2)
        self.assertEqual(len(dashboard["groups"]), 2)
        self.assertEqual(dashboard["groups"][0]["title"], "Alpha")
        self.assertEqual(dashboard["groups"][1]["title"], "Beta")
        self.assertEqual(dashboard["groups"][0]["daily"][1]["scanned"], 4)
        self.assertEqual(dashboard["groups"][1]["daily"][1]["suspicious"], 2)
        self.assertEqual(dashboard["totals"]["scanned"], 9)
        self.assertEqual(dashboard["totals"]["malicious"], 1)
        self.assertEqual(dashboard["totals"]["suspicious"], 2)
        self.assertEqual(len(dashboard["threats"]), 2)


class WebAppHandlerSmokeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._env_patcher = patch.dict(
            os.environ,
            {
                "BOT_TOKEN": "test-bot-token",
                "ALLOWED_GROUP_IDS": "101",
                "WHITELIST_USER_IDS": "7",
                "UPSTASH_REDIS_REST_URL": "",
                "UPSTASH_REDIS_REST_TOKEN": "",
            },
            clear=False,
        )
        cls._env_patcher.start()

        import api.common as common
        import api.webapp as webapp

        importlib.reload(common)
        cls.webapp = importlib.reload(webapp)
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), cls.webapp.handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.thread.join(timeout=2)
        cls.server.server_close()
        cls._env_patcher.stop()

    def test_get_webapp_health(self):
        port = self.server.server_address[1]
        with urlopen(f"http://127.0.0.1:{port}/api/webapp") as response:
            body = json.loads(response.read().decode("utf-8"))

        self.assertEqual(response.status, 200)
        self.assertEqual(body, {"ok": True, "service": "Telegram Security Mini App"})

    def test_post_without_init_data_is_rejected(self):
        port = self.server.server_address[1]
        request = Request(
            f"http://127.0.0.1:{port}/api/webapp",
            data=b"{}",
            method="POST",
            headers={"Content-Type": "application/json"},
        )

        with self.assertRaises(HTTPError) as ctx:
            urlopen(request)

        self.assertEqual(ctx.exception.code, 401)
        ctx.exception.read()
        ctx.exception.close()
