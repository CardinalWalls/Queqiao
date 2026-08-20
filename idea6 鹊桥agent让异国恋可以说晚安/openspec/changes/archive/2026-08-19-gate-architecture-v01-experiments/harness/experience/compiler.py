"""我是体验编译器：规格 → Manifest → 本机可打开的页面。跑 E3/E4/E5 时用我；把我当成 Eazo 产品或 DSH Session 时别用我。"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

from calendar_core import propose_slots

PRIVATE_CANARY = "CYCLE-CANARY-8841"

SPECS = {
    "calendar-a-timezone": {
        "experience_id": "exp_cal_a",
        "capabilities": ["calendar.core@1", "calendar.timezone@1"],
        "bindings": {
            "timezone_a": {"kind": "literal", "value": "Asia/Shanghai"},
            "timezone_b": {"kind": "literal", "value": "Europe/Rome"},
            "current_capacity": {"kind": "live", "from": "participant_b_capacity"},
        },
    },
    "calendar-b-sleep": {
        "experience_id": "exp_cal_b",
        "capabilities": ["calendar.core@1", "calendar.timezone@1", "wellbeing.sleep@1"],
        "bindings": {
            "timezone_a": {"kind": "literal", "value": "Asia/Shanghai"},
            "timezone_b": {"kind": "literal", "value": "Europe/Rome"},
            "sleep_window": {"kind": "literal", "value": "after_22:30_avoid"},
        },
    },
    "calendar-c-private": {
        "experience_id": "exp_cal_c",
        "capabilities": ["calendar.core@1", "calendar.timezone@1", "wellbeing.private_constraint@1"],
        "bindings": {
            "timezone_a": {"kind": "literal", "value": "Asia/Shanghai"},
            "timezone_b": {"kind": "literal", "value": "Europe/Rome"},
            "avoid_late_call": {"kind": "derived", "from": "avoid_late_call"},
            "current_capacity": {"kind": "live", "from": "participant_b_capacity"},
        },
        "private": {
            "raw": PRIVATE_CANARY,
            "avoid_late_call": True,
        },
    },
}


def _resolve(spec: dict, live: dict | None = None) -> dict:
    inputs: dict = {}
    private = spec.get("private") or {}
    live = live or {}
    for key, binding in spec["bindings"].items():
        kind = binding["kind"]
        if kind == "literal":
            inputs[key] = binding["value"]
        elif kind == "derived":
            inputs[key] = private.get(binding["from"], private.get(key))
        elif kind == "live":
            inputs[key] = live.get(binding["from"])
        else:
            raise ValueError(kind)
    return inputs


def compile_manifest(spec_id: str) -> dict:
    spec = SPECS[spec_id]
    manifest = {
        "experienceId": spec["experience_id"],
        "for": "participant_b",
        "capabilities": list(spec["capabilities"]),
        "bindings": {k: {"kind": v["kind"]} for k, v in spec["bindings"].items()},
        "policy": {"privateReasoning": "never_expose", "refreshStateOnOpen": True},
        "renderer": "queqiao-native",
        "eazo": "adapter-not-domain",
    }
    blob = json.dumps(manifest)
    if PRIVATE_CANARY in blob:
        raise RuntimeError("canary leaked into manifest")
    return manifest


def native_artifact(spec_id: str, live: dict | None = None) -> str:
    spec = SPECS[spec_id]
    inputs = _resolve(spec, live)
    slots = propose_slots(inputs)
    title = spec["experience_id"]
    rows = "".join(
        f"<p>{s['shanghai']} Shanghai / {s['rome']} Rome ({s['reason']})</p>" for s in slots
    )
    html = (
        f"<!doctype html><html><body>"
        f"<h1>{title}</h1>"
        f"<p>renderer=queqiao-native</p>"
        f"{rows}"
        f"</body></html>"
    )
    if PRIVATE_CANARY in html:
        raise RuntimeError("canary leaked into artifact")
    return html


def write_artifacts(out_dir: Path) -> dict[str, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = {}
    for spec_id in SPECS:
        manifest = compile_manifest(spec_id)
        html = native_artifact(spec_id)
        (out_dir / f"{spec_id}.manifest.json").write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
        )
        html_path = out_dir / f"{spec_id}.html"
        html_path.write_text(html)
        paths[spec_id] = html_path
    return paths
