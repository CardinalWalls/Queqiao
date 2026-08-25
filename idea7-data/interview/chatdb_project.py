#!/usr/bin/env python3
"""Build non-authoritative ChatDB candidates from one completed interview case.

It refuses to promote content without a real run/data-case and keeps every
candidate linked to a run turn. Formal tabular/graph promotion is a separate
owner-confirmed step.
"""
from __future__ import annotations
import argparse, json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INTERVIEW = ROOT / "idea7-data" / "interview"

def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))

def now():
    return datetime.now(timezone.utc).isoformat()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("case")
    ap.add_argument("--run", required=True)
    args = ap.parse_args()
    run = ROOT / args.run
    dc_path = run / "data-case.json"
    if not dc_path.exists():
        raise SystemExit("REFUSED: no data-case.json; no Tabular candidates can be promoted")
    dc = load(dc_path)
    state = load(INTERVIEW / "cases" / f"{args.case}.json")
    out = run
    candidates = []
    relations = []
    field_map = []
    def add(kind, value, source, target, state_value):
        if not source or not isinstance(source, str):
            raise SystemExit(f"REFUSED: candidate without source: {kind}")
        candidates.append({
            "id": f"cand:{args.case}:{len(candidates)+1}",
            "kind": kind,
            "value": value,
            "source_record_id": source,
            "case_id": args.case,
            "derived_by": "chatdb",
            "derived_at": now(),
            "state": state_value,
            "destination": target,
        })
    for item in dc.get("impression_candidates", []):
        add("impression", item.get("value"), item.get("source"), "we.impressions", item.get("state", "candidate"))
    for item in dc.get("content_material", []):
        add("content_material", item.get("value"), item.get("source"), "letters.items[0].content", item.get("state", "candidate"))
    for item in dc.get("corrections", []):
        add("correction", item.get("new"), item.get("source"), "interview.corrections", item.get("state", "corrected"))
    skeleton = dc.get("interaction_skeleton") or {}
    for key, vals in skeleton.items():
        if isinstance(vals, list):
            for value in vals:
                src = dc.get("sources", [""])[0] if dc.get("sources") else ""
                if src:
                    add(f"interaction_{key}", value, src, "tonight.interaction", "candidate")
    # Relations are only emitted when the data-case explicitly names both ends.
    for rel in dc.get("relations", []):
        if all(rel.get(k) for k in ("from", "to", "relation", "source")):
            relations.append({**rel, "case_id": args.case, "derived_by": "chatdb", "derived_at": now(), "state": rel.get("state", "candidate")})
    for c in candidates:
        field_map.append({"candidate_id": c["id"], "destination": c["destination"], "source_record_id": c["source_record_id"], "state": c["state"]})
    report = {
        "schema": "chatdb-report-v1",
        "case_id": args.case,
        "run": args.run,
        "at": now(),
        "candidate_count": len(candidates),
        "relation_count": len(relations),
        "promoted_to_tabular": False,
        "promoted_to_graph": False,
        "reason": "候选必须经负责人确认；Graph 只能从确认后的 Tabular 投影",
        "state_machine": {"interview_stage": state.get("stage"), "interview_status": state.get("status")},
    }
    (out / "tabular-candidates.json").write_text(json.dumps({"schema":"tabular-candidates-v1","candidates":candidates}, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    (out / "relation-candidates.json").write_text(json.dumps({"schema":"relation-candidates-v1","relations":relations}, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    (out / "book-field-map.json").write_text(json.dumps({"schema":"book-field-map-v1","mappings":field_map}, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    (out / "chatdb-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == "__main__": main()
