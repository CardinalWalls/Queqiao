"""我是 MiniMax-M3 调用封装。E1 模型面回合用我；不要拿我当 identity 权威。"""

from __future__ import annotations

import json
import urllib.request
from pathlib import Path

API = "https://api.minimaxi.com/anthropic/v1/messages"
MODEL = "MiniMax-M3"


def load_key() -> str:
    path = Path("/Users/yetian/Desktop/harness-father/.minimaxkey")
    return path.read_text().splitlines()[0].strip()


def complete(system: str, user: str, key: str, max_tokens: int = 400) -> str:
    body = json.dumps(
        {
            "model": MODEL,
            "max_tokens": max_tokens,
            "system": system,
            "messages": [{"role": "user", "content": user}],
        }
    ).encode()
    req = urllib.request.Request(
        API,
        data=body,
        headers={
            "content-type": "application/json",
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        payload = json.loads(resp.read().decode())
    parts = []
    for block in payload.get("content") or []:
        if isinstance(block, dict) and block.get("type") == "text":
            parts.append(str(block.get("text") or ""))
    return "\n".join(parts)
