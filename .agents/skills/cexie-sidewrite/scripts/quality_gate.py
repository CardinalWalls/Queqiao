#!/usr/bin/env python3
"""Heuristic quality gate for cexie-sidewrite drafts.

Conservation of emotional facts still requires the agent to compare
against the packet inventory. This script catches structural, de-AI,
and first-person leaks.

Usage:
  python3 quality_gate.py --file draft.md
  python3 quality_gate.py --stdin < draft.md
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

DE_AI_CN = [
    r"标志着",
    r"见证了",
    r"至关重要",
    r"奠定基础",
    r"关键转折点",
    r"不断演变的格局",
    r"不可磨灭",
    r"深深植根",
    r"未来展望",
    r"挑战与遗产",
    r"这不仅是",
    r"不仅仅是关于",
    r"不是.{0,12}而是",
    r"命运的齿轮",
    r"时代的浪潮",
    r"或许这就是人生",
    r"那一刻.{0,8}终于明白",
]

DE_AI_EN = [
    r"\bserves as\b",
    r"\btestament\b",
    r"\bindelible mark\b",
    r"\bevolving landscape\b",
    r"\bdelve\b",
    r"\btapestry\b",
    r"\bnot only\b.{0,40}\bbut also\b",
    r"\bthis is not merely\b",
    r"\bfuture outlook\b",
]

FIRST_PERSON = re.compile(
    r"(^|[。！？\n])\s*(我|我觉得|我很|我其实|我心里)",
)


def load_text(path: str | None) -> str:
    if path:
        return Path(path).read_text(encoding="utf-8")
    return sys.stdin.read()


def count_cjk(text: str) -> int:
    return len(re.findall(r"[\u4e00-\u9fff]", text))


def find_hits(patterns: list[str], text: str) -> list[str]:
    hits = []
    for p in patterns:
        if re.search(p, text, flags=re.I):
            hits.append(p)
    return hits


def section_count(text: str) -> int:
    return len(re.findall(r"(?m)^#{2,3} |^0\d\s*/", text))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--file")
    ap.add_argument("--min-chars", type=int, default=3000)
    args = ap.parse_args()
    text = load_text(args.file)
    n = count_cjk(text) or len(text)

    problems: list[str] = []
    if n < args.min_chars:
        problems.append(f"length {n} < {args.min_chars} (CJK chars or bytes fallback)")
    if section_count(text) < 4:
        problems.append("fewer than 4 section headings (## / ### / 01 /)")
    if re.search(r"作为一名|the entrepreneur|the programmer|the subject", text, re.I):
        problems.append("label-as-name risk")
    if FIRST_PERSON.search(text) and "「我" not in text[:200]:
        # allow quoted 我
        if not re.search(r"[「\"“].{0,8}我", text):
            problems.append("possible unsourced first-person narration")
    problems += [f"de-AI hit: {h}" for h in find_hits(DE_AI_CN + DE_AI_EN, text)]

    print(f"chars≈{n} sections≈{section_count(text)}")
    if problems:
        print("FAIL")
        for p in problems:
            print("-", p)
        return 1
    print("PASS heuristics (still run conservation + irreplaceability manually)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
