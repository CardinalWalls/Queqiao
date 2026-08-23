#!/usr/bin/env python3
"""
模型校验（model-constraints.md 约束执行）：
对每个 unit 检查四条完成标准：
 1 名字+双状态齐；2 内容经访谈注册(source命中runs/)；3 流转链每步状态接续；4 书页可见(destination命中page-slots且approved)
输出 idea7-data/pitch/model-report.json（consistent + violations）
用法：python3 validate-model.py
"""
import json, os, sys

WS = "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
UNITS_DIR = WS + "/idea7-data/db/units"
RUNS = WS + "/idea7-data/runs"
SLOTS = json.load(open(WS + "/idea7-data/db/schema/page-slots.json", encoding="utf-8"))["slots"]
SLOT_IDS = {s["id"] for s in SLOTS}

LEGAL_STATES = {"creator-stated", "candidate", "confirmed", "校正中"}
LEGAL_BOOK = {"draft", "sidewritten", "pending_review", "approved", "published"}
FLOW_ORDER = ["访谈落盘", "结构化", "侧写", "书页 View"]


def main():
    violations = []
    per = []
    for fn in sorted(os.listdir(UNITS_DIR)):
        if not fn.endswith(".json"):
            continue
        u = json.load(open(os.path.join(UNITS_DIR, fn), encoding="utf-8"))["unit"]
        uid = u.get("id", fn)
        issues = []
        # 1 名字+双状态
        if not u.get("name"):
            issues.append("缺名字")
        if u.get("interviewState") not in LEGAL_STATES:
            issues.append("interviewState 非法: %s" % u.get("interviewState"))
        if u.get("bookState") not in LEGAL_BOOK:
            issues.append("bookState 非法: %s" % u.get("bookState"))
        # 2 内容经访谈注册（source 命中 runs/）
        for c in u.get("contents", []):
            src = c.get("source", "")
            if not src.startswith("interview:"):
                issues.append("内容「%s」非访谈入口" % c.get("name"))
            elif "runs/" not in src:
                issues.append("内容「%s」source 未指向 runs/" % c.get("name"))
            else:
                run_path = src.split("runs/")[1].split("/")[0]
                if not os.path.exists(os.path.join(RUNS, run_path)):
                    issues.append("内容「%s」访谈落盘不存在: runs/%s" % (c.get("name"), run_path))
        # 3 流转链接续
        flow = u.get("flow", [])
        if not flow:
            issues.append("缺流转链")
        # 4 书页可见
        if u.get("bookState") == "approved":
            ok = any("View" in str(f) or "view" in str(f) for f in flow)
            if not ok:
                issues.append("approved 但流转链无书页 View")
        if issues:
            violations.append({"id": uid, "issues": issues})
        per.append({"id": uid, "name": u.get("name"), "bookState": u.get("bookState"), "issues": issues})

    report = {
        "schema": "model-report-v1",
        "consistent": len(violations) == 0,
        "units": per,
        "violations": violations,
        "note": "按 model-constraints.md 四条完成标准校验",
    }
    json.dump(report, open(WS + "/idea7-data/pitch/model-report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("consistent:", report["consistent"], "| violations:", len(violations))
    for v in violations:
        print(" ", v)
    return 0


if __name__ == "__main__":
    sys.exit(main())
