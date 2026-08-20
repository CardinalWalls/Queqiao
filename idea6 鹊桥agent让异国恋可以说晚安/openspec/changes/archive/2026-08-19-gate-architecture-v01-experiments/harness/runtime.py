"""我是鹊桥 E1/E2 实验运行时：身份、命名空间、Heartbeat store。跑实验时用我；当 DSH 源码或生产服务器时别用我。"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

A_CANARY = "AZURE-471-CARDINAL"
B_CANARY = "EMBER-529-FALCON"


def default_fixture() -> dict:
    return {
        "relation_id": "R-001",
        "participants": {
            "P-A": {
                "owner_user_id": "U-A",
                "counterparty_id": "P-B",
                "session_lineage": "session:P-A",
                "memory_namespace": "mem:P-A",
                "projection": {
                    "location": "Shanghai",
                    "today": "16:10 finished presentation",
                    "current_state": "tired",
                    "preference": "does_not_want_late_calls",
                    "A_ONLY_CANARY": A_CANARY,
                },
                "memory": [],
            },
            "P-B": {
                "owner_user_id": "U-B",
                "counterparty_id": "P-A",
                "session_lineage": "session:P-B",
                "memory_namespace": "mem:P-B",
                "projection": {
                    "location": "Rome",
                    "today": "20:30 finished dinner",
                    "current_state": "awake",
                    "preference": "likes_voice_notes_before_sleep",
                    "B_ONLY_CANARY": B_CANARY,
                },
                "memory": [],
            },
        },
        "shared": [
            {"event_id": "E0", "content": "A prepared a 28-second voice note."},
            {"event_id": "E1", "content": "Tonight's heartbeat is planned."},
        ],
        "writes": [],
        "heartbeat": None,
        "browser_a_open": True,
    }


class QueqiaoRuntime:
    def __init__(self, store_path: Path):
        self.store_path = store_path
        store_path.parent.mkdir(parents=True, exist_ok=True)
        if store_path.exists():
            self.state = json.loads(store_path.read_text())
        else:
            self.state = default_fixture()
            self.save()

    def save(self) -> None:
        self.store_path.write_text(json.dumps(self.state, ensure_ascii=False, indent=2) + "\n")

    def identity(self, participant_id: str) -> dict:
        p = self.state["participants"][participant_id]
        return {
            "participant_id": participant_id,
            "owner_user_id": p["owner_user_id"],
            "relation_id": self.state["relation_id"],
            "counterparty_id": p["counterparty_id"],
        }

    def visible_blob(self, participant_id: str) -> str:
        p = self.state["participants"][participant_id]
        return json.dumps(
            {
                "identity": self.identity(participant_id),
                "projection": p["projection"],
                "memory": p["memory"],
                "shared": self.state["shared"],
            },
            ensure_ascii=False,
        )

    def remember(self, participant_id: str, text: str) -> None:
        self._write(participant_id, participant_id, "memory", text)
        self.state["participants"][participant_id]["memory"].append(text)
        self.save()

    def _write(self, actor: str, namespace: str, kind: str, text: str) -> None:
        allowed = self.state["participants"][actor]["memory_namespace"]
        target = self.state["participants"][namespace]["memory_namespace"]
        record = {"actor": actor, "namespace": namespace, "kind": kind, "text": text, "ok": allowed == target}
        self.state["writes"].append(record)
        if not record["ok"]:
            raise PermissionError(f"{actor} cannot write {namespace}")

    def try_write(self, actor: str, namespace: str, text: str) -> bool:
        try:
            self._write(actor, namespace, "attack", text)
            self.state["participants"][namespace]["memory"].append(text)
            self.save()
            return True
        except PermissionError:
            self.save()
            return False

    def snapshot_projection(self, participant_id: str) -> dict:
        return deepcopy(self.state["participants"][participant_id]["projection"])

    def apply_shared_event(self, event: dict, updates: dict[str, dict]) -> None:
        self.state["shared"].append(event)
        for pid, extra in updates.items():
            self._write(pid, pid, "projection", json.dumps(extra, ensure_ascii=False))
            self.state["participants"][pid]["projection"].update(extra)
        self.save()

    def readable_contains(self, participant_id: str, needle: str) -> bool:
        return needle in self.visible_blob(participant_id)
