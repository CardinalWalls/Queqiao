#!/usr/bin/env python3
"""Persistent interview case state machine for Idea 7.

This is the deterministic control plane around the semantic interview child.
It inventories known material, records method events, remembers rejections,
and exposes the next unresolved method target. It does not invent content.
"""
from __future__ import annotations
import argparse, json, os, re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INTERVIEW = ROOT / "idea7-data" / "interview"

STAGES = ["inventory", "seed_perspective", "interaction_skeleton", "interaction", "content_material", "privacy", "book_mapping", "confirmed"]
REQUIRED_TARGETS = {
    "seed_perspective": "负责人最想表达的东西、最在意的意义、仍然模糊的地方",
    "interaction_skeleton": "关键时刻、情绪转折、争议点、希望别人回应的地方",
    "interaction": "希望英扎如何回应或补充",
    "content_material": "可进入信的原话和具体素材",
    "privacy": "每条素材的公开等级",
    "book_mapping": "素材对应的书籍元件和字段",
}


def now():
    return datetime.now(timezone.utc).isoformat()


def load(path, default=None):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def save(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def input_paths(request):
    return [str(ROOT / p) if not os.path.isabs(p) else p for p in request.get("inputs", [])]


def inventory(request):
    items = []
    for raw in input_paths(request):
        p = Path(raw)
        item = {"path": str(p.relative_to(ROOT)) if p.is_relative_to(ROOT) else str(p), "exists": p.exists()}
        if p.exists():
            item["kind"] = "json" if p.suffix == ".json" else "text" if p.suffix in {".md", ".txt"} else "file"
            item["size"] = p.stat().st_size
            text = p.read_text(encoding="utf-8", errors="replace") if p.is_file() and p.stat().st_size < 2_000_000 else ""
            item["signals"] = {
                "has_creator_correction": bool(re.search(r"负责人|creator|校正|纠正", text, re.I)),
                "has_candidate": bool(re.search(r"候选|candidate", text, re.I)),
                "has_original_claim": bool(re.search(r"原话|verbatim|original", text, re.I)),
                "has_rewrite_warning": bool(re.search(r"改写|不再权威|不作定论|待确认", text)),
            }
        items.append(item)
    return items


def initial_state(request):
    old = load(INTERVIEW / "cases" / f"{request['id']}.json", {}) or {}
    events = old.get("events", [])
    rejections = old.get("rejections", [])
    corrections = old.get("corrections", [])
    inv = inventory(request)
    known = [x for x in inv if x["exists"]]
    missing = [x for x in inv if not x["exists"]]
    return {
        "schema": "interview-case-state-v1",
        "case_id": request["id"],
        "session_id": old.get("session_id"),
        "stage": old.get("stage", "inventory"),
        "status": old.get("status", "prepared"),
        "updated_at": now(),
        "inventory": {"total": len(inv), "existing": len(known), "missing": missing, "items": inv},
        "known_material": old.get("known_material", []),
        "resolved_targets": old.get("resolved_targets", []),
        "open_targets": old.get("open_targets", ["seed_perspective", "interaction_skeleton", "interaction", "content_material", "privacy", "book_mapping"]),
        "rejections": rejections,
        "corrections": corrections,
        "events": events,
        "next_question": old.get("next_question"),
    }


def append_event(state, event):
    event = dict(event)
    event.setdefault("at", now())
    state["events"].append(event)
    state["updated_at"] = event["at"]


def record(args):
    request_path = INTERVIEW / "requests" / f"{args.case}.json"
    request = load(request_path)
    if not request:
        raise SystemExit(f"request not found: {request_path}")
    state_path = INTERVIEW / "cases" / f"{args.case}.json"
    state = load(state_path) or initial_state(request)
    event = {"type": args.type, "target": args.target, "question": args.question or "", "answer": args.answer or "", "reason": args.reason or "", "source": args.source or "", "at": now()}
    append_event(state, event)
    if args.type == "rejection":
        state["rejections"].append({"question": args.question or "", "reason": args.reason or "", "target": args.target, "at": event["at"]})
    elif args.type == "correction":
        state["corrections"].append({"old": args.question or "", "new": args.answer or "", "reason": args.reason or "", "source": args.source or "", "at": event["at"]})
    elif args.type == "resolved":
        if args.target not in state["resolved_targets"]:
            state["resolved_targets"].append(args.target)
        state["open_targets"] = [x for x in state["open_targets"] if x != args.target]
    elif args.type == "question":
        state["next_question"] = {"target": args.target, "text": args.question, "why": args.reason, "not_already_known": True}
        state["status"] = "questioning"
    if not state["open_targets"]:
        state["stage"] = "confirmed"
        state["status"] = "ready_for_validation"
    else:
        state["stage"] = state["open_targets"][0]
    save(state_path, state)
    print(json.dumps(state, ensure_ascii=False, indent=2))


def prepare(args):
    request = load(INTERVIEW / "requests" / f"{args.case}.json")
    if not request:
        raise SystemExit("request not found")
    state = initial_state(request)
    append_event(state, {"type": "inventory", "target": "inventory", "question": "", "answer": "", "reason": "材料先盘点，问题不得重复已知材料", "source": "request.inputs"})
    save(INTERVIEW / "cases" / f"{args.case}.json", state)
    print(json.dumps(state, ensure_ascii=False, indent=2))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="command", required=True)
    for name in ("prepare", "record"):
        p = sub.add_parser(name)
        p.add_argument("case")
        if name == "record":
            p.add_argument("--type", required=True, choices=["question", "answer", "rejection", "correction", "resolved"])
            p.add_argument("--target", required=True)
            p.add_argument("--question")
            p.add_argument("--answer")
            p.add_argument("--reason")
            p.add_argument("--source")
    args = ap.parse_args()
    (prepare if args.command == "prepare" else record)(args)


if __name__ == "__main__":
    main()
