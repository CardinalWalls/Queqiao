#!/usr/bin/env python3
"""
Idea 7 工作环账本（work-loop-status）。

是什么：读工单 / 路演卡 / 访谈请求 / runs / 书管线报告 / 插件源码是否存在，
打印「现在真正在执行什么」。不改任何文件。

何时跑：每个 Cursor session 做 idea7 活之前；任何「系统怎么转」的问题。
何时没用：你已经拿着某一个文件在改，不需要总览。
"""
from __future__ import annotations

import json
import os
import sys

# 本文件在 idea7-data/db/schema/ → 上三级是工作区根
WS = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../..")
)


def load(rel):
    path = os.path.join(WS, rel)
    if not os.path.isfile(path):
        return None, path
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f), path
    except Exception as e:
        return {"_error": str(e)}, path


def exists(rel):
    return os.path.exists(os.path.join(WS, rel))


def dir_entries(rel):
    path = os.path.join(WS, rel)
    if not os.path.isdir(path):
        return None
    return sorted(x for x in os.listdir(path) if not x.startswith("."))


def main():
    lines = []
    lines.append(f"workspace: {WS}")
    lines.append("")

    tasks, _ = load("idea7-data/tasks/tasks.json")
    lines.append("== 工单 ==")
    if not tasks or "tasks" not in tasks:
        lines.append("  (无 tasks.json)")
    else:
        for t in tasks["tasks"]:
            tid = t.get("id")
            state = t.get("state")
            title = t.get("title")
            acc = (t.get("analysis") or {}).get("acceptance") or []
            missing = []
            for a in acc:
                if not isinstance(a, str):
                    continue
                if exists(a):
                    continue
                token = a.split()[0]
                if "/" in token and not exists(token):
                    missing.append(token)
            flag = ""
            if state in ("done", "pending_review") and missing:
                flag = f"  **假闭环** 验收缺失: {missing}"
            lines.append(f"  {tid}  {state}  {title}{flag}")

    cards, _ = load("idea7-data/pitch/cards.json")
    lines.append("")
    lines.append("== 路演卡 ==")
    if not cards:
        lines.append("  (无 cards.json)")
    else:
        focus = cards.get("currentFocus")
        by_id = {c.get("id"): c for c in cards.get("cards") or []}
        c = by_id.get(focus) or {}
        lines.append(f"  焦点: {focus}  state={c.get('state')}")
        discussing = [x.get("id") for x in cards.get("cards") or [] if x.get("state") == "discussing"]
        done = [x.get("id") for x in cards.get("cards") or [] if x.get("state") == "done"]
        lines.append(f"  discussing={discussing or '无'}  done={done or '无'}")

    lines.append("")
    lines.append("== 访谈请求 ==")
    reqs = dir_entries("idea7-data/interview/requests") or []
    if not reqs:
        lines.append("  (无请求)")
    for name in reqs:
        if not name.endswith(".json"):
            continue
        data, _ = load(f"idea7-data/interview/requests/{name}")
        if not data:
            continue
        rid = data.get("id")
        st = data.get("state")
        out = data.get("outputDir") or ""
        live = exists(out) if out else False
        note = ""
        if st == "done" and not live:
            note = f"  **假闭环** outputDir 不在活目录: {out}"
        lines.append(f"  {rid}  {st}  output={out}{note}")

    runs = dir_entries("idea7-data/runs")
    lines.append("")
    lines.append("== 活的 runs/ ==")
    if runs is None:
        lines.append("  目录不存在")
    elif not runs:
        lines.append("  空。旧访谈在 idea7-data/archive/interviews-legacy-2026-08-24/ （不当依据）")
    else:
        for r in runs:
            lines.append(f"  {r}")

    pipe, _ = load("idea7-data/db/schema/pipeline-summary.json")
    lines.append("")
    lines.append("== 书管线（上次报告） ==")
    if not pipe:
        lines.append("  无 pipeline-summary.json —— 跑 python3 idea7-data/db/schema/run-book-pipeline.py")
    else:
        lines.append(
            f"  interviewConsistent={pipe.get('interviewConsistent')}  "
            f"validateConsistent={pipe.get('validateConsistent')}"
        )
        for v in pipe.get("violations") or []:
            lines.append(f"  violation {v.get('id')}: {v.get('issues')}")
        rendered = pipe.get("rendered")
        if rendered:
            lines.append(f"  预览: {rendered}")

    lines.append("")
    lines.append("== 插件源码（有文件 ≠ 在本 session 运行） ==")
    plugins = [
        ("pitch-comm", "idea7 书客松/plugins/pitch-comm.cordis.js"),
        ("task-loop", "idea7 书客松/plugins/task-loop.cordis.js"),
        ("ivq", "idea7 书客松/plugins/ivq.cordis.js"),
        ("dsc-1", "idea7 书客松/plugins/dsc-1.cordis.js"),
        ("bkl-7", "idea7 书客松/plugins/bkl-7.cordis.js"),
    ]
    for name, rel in plugins:
        lines.append(f"  {name}: {'有源码' if exists(rel) else '无源码（只有 BEHAVIOR 或根本没有）'}  {rel}")
    lines.append("  Cursor 不跑这些 JS。机械层用 python 脚本，见 idea7-work-loop skill。")

    lines.append("")
    lines.append("== 下一步（本脚本写死的当前推进，与 skill §4 一致） ==")
    lines.append("  1. 不要 cordis_define。")
    lines.append("  2. 不要从归档 runs 回填信 1。")
    lines.append("  3. 业务下一件：新访谈（新 request + 新 runs/<id>/），原话带 provenance。")

    text = "\n".join(lines)
    print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
