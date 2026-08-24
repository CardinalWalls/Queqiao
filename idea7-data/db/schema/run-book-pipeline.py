#!/usr/bin/env python3
"""
书管线自动跑（run-book-pipeline）：数据 → 校验 → 渲染 → 报告。
每次数据变化后跑它：python3 run-book-pipeline.py
输出：idea7-data/db/schema/book-spec-report.json（校验）+ idea7-data/pages/book-pages-overview.html（渲染）+ 控制台摘要（只报 violations/diff）
"""
import json, os, subprocess, sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
SCHEMA_DIR = os.path.join(WS, "idea7-data/db/schema")
SUMMARY = os.path.join(WS, "idea7-data/db/schema/pipeline-summary.json")


def run(script):
    r = subprocess.run([sys.executable, os.path.join(SCHEMA_DIR, script)],
                       cwd=WS, capture_output=True, text=True)
    print(r.stdout.strip())
    if r.returncode != 0:
        print(r.stderr)
    return r.returncode


def main():
    print("== 1/2 校验 ==")
    rc1 = run("validate-book-spec.py")
    report = json.load(open(os.path.join(SCHEMA_DIR, "book-spec-report.json"), encoding="utf-8"))
    print("== 2/2 渲染 ==")
    rc2 = run("render-book-overview.py")
    summary = {
        "schema": "pipeline-summary-v1",
        "at": "2026-08-24",
        "validateConsistent": report["consistent"],
        "violations": report["violations"],
        "rendered": os.path.join(WS, "idea7-data/pages/book-pages-overview.html"),
        "note": "每次数据变化后跑 run-book-pipeline.py；报告只报 violations/diff。consistent=False = 有缺口（如实报，不假装完成）。",
    }
    json.dump(summary, open(SUMMARY, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("summary:", SUMMARY)
    return 0 if (rc1 == 0 and rc2 == 0) else 1


if __name__ == "__main__":
    sys.exit(main())
