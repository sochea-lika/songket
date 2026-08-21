import hashlib
import hmac
import importlib
import json
import os
import time
import unittest
from urllib.parse import urlencode
from typing import Optional
from unittest.mock import patch


def load_common(testcase: unittest.TestCase, overrides: dict[str, str]):
    patcher = patch.dict(os.environ, overrides, clear=False)
    testcase.addCleanup(patcher.stop)
    patcher.start()

    import api.common as common

    return importlib.reload(common)


def make_init_data(bot_token: str, user: dict, auth_date: Optional[int] = None) -> str:
    payload = {
        "auth_date": str(auth_date or int(time.time())),
        "query_id": "AAHdF6IQAAAAAN8v7L9qvQAA",
        "user": json.dumps(user, separators=(",", ":")),
    }
    data_check_string = "\n".join(f"{key}={value}" for key, value in sorted(payload.items()))
    secret_key = hmac.new(b"WebAppData", bot_token.encode("utf-8"), hashlib.sha256).digest()
    payload["hash"] = hmac.new(secret_key, data_check_string.encode("utf-8"), hashlib.sha256).hexdigest()
    return urlencode(payload)


class VerifyTelegramInitDataTests(unittest.TestCase):
    def test_accepts_valid_payload(self):
        common = load_common(
            self,
            {
                "BOT_TOKEN": "test-bot-token",
                "UPSTASH_REDIS_REST_URL": "",
                "UPSTASH_REDIS_REST_TOKEN": "",
            }
        )
        init_data = make_init_data(
            "test-bot-token",
            {"id": 123456789, "first_name": "Sam", "username": "samdev"},
        )

        user = common.verify_telegram_init_data(init_data, max_age_seconds=3600)

        self.assertIsNotNone(user)
        self.assertEqual(user["id"], 123456789)
        self.assertEqual(user["first_name"], "Sam")
        self.assertEqual(user["username"], "samdev")

    def test_rejects_invalid_hash(self):
        common = load_common(
            self,
            {
                "BOT_TOKEN": "test-bot-token",
                "UPSTASH_REDIS_REST_URL": "",
                "UPSTASH_REDIS_REST_TOKEN": "",
            }
        )
        init_data = make_init_data(
            "test-bot-token",
            {"id": 123456789, "first_name": "Sam"},
        )
        tampered = init_data.replace("user=", "user=x", 1)

        self.assertIsNone(common.verify_telegram_init_data(tampered))


class GroupAccessTests(unittest.TestCase):
    def test_whitelist_ids_ignores_invalid_values(self):
        common = load_common(
            self,
            {
                "BOT_TOKEN": "test-bot-token",
                "WHITELIST_USER_IDS": "1, 2, bad-value, 3",
                "UPSTASH_REDIS_REST_URL": "",
                "UPSTASH_REDIS_REST_TOKEN": "",
            }
        )

        with patch.object(common.logger, "warning") as warning:
            self.assertEqual(common.whitelist_ids(), {1, 2, 3})
            warning.assert_called_once()

    def test_explicit_group_map_is_truncated(self):
        common = load_common(
            self,
            {
                "BOT_TOKEN": "test-bot-token",
                "GROUP_HANDLERS_JSON": json.dumps({"123": [10, 11, 12, 13]}),
                "MAX_DASHBOARD_GROUPS": "2",
                "UPSTASH_REDIS_REST_URL": "",
                "UPSTASH_REDIS_REST_TOKEN": "",
            }
        )

        self.assertEqual(common.explicit_group_map(), {123: [10, 11]})
        self.assertEqual(common.groups_for_user(123, {10, 11, 12, 13}), [10, 11])

    def test_groups_for_user_falls_back_to_admin_discovery(self):
        common = load_common(
            self,
            {
                "BOT_TOKEN": "test-bot-token",
                "MAX_DASHBOARD_GROUPS": "5",
                "UPSTASH_REDIS_REST_URL": "",
                "UPSTASH_REDIS_REST_TOKEN": "",
            }
        )

        with patch.object(common, "explicit_group_map", return_value={}), patch.object(
            common, "is_group_admin", side_effect=lambda user_id, group_id: group_id in {2, 4}
        ):
            self.assertEqual(common.groups_for_user(999, {1, 2, 3, 4}), [2, 4])
