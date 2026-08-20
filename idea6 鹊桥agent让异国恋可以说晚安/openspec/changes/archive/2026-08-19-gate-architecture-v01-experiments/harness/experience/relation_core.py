"""我是关系核：第一晚能不能走完。A3 要证明有没有私人 Agent 桥都不改我这份文件。不要在这里画 UI 或接 Eazo。"""

from __future__ import annotations


def first_night(*, bridge: dict | None = None) -> dict:
    night = {
        "relation_id": "R-001",
        "night_entry": "assembled_from_allowlist",
        "heartbeat": "H-001",
        "complete": True,
        "personal_agent_required": False,
        "bridge_attached": bool(bridge),
        "bridge_kind": None if not bridge else bridge.get("kind"),
    }
    return night
