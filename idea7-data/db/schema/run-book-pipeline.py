#!/usr/bin/env python3
"""
书管线自动跑（run-book-pipeline）：访谈 → 书规格 → 渲染 → 报告。
每次数据变化后跑它：python3 run-book-pipeline.py
步骤：0 访谈产出校验（validate-interview.py → interview-report.json）
      1 书规格校验（validate-book-spec.py → book-spec-report.json）
      2 全书页面渲染（render-book-overview.py → book-pages-overview.html）
输出：各 report.json + 预览 HTML + 控制台摘要（只报 violations/diff）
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
    print("== 0/3 访谈校验 ==")
    rc0 = run("validate-interview.py")
    print("== 1/3 书规格校验 ==")
    rc1 = run("validate-book-spec.py")
    report = json.load(open(os.path.join(SCHEMA_DIR, "book-spec-report.json"), encoding="utf-8"))
    print("== 2/3 全书渲染 ==")
    rc2 = run("render-book-overview.py")
    summary = {
        "schema": "pipeline-summary-v1",
        "at": "2026-08-24",
        "interviewConsistent": json.load(open(os.path.join(SCHEMA_DIR, "interview-report.json"), encoding="utf-8"))["consistent"],
        "validateConsistent": report["consistent"],
        "violations": report["violations"],
        "rendered": os.path.join(WS, "idea7-data/pages/book-pages-overview.html"),
        "note": "每次数据变化后跑 run-book-pipeline.py；报告只报 violations/diff。consistent=False = 有缺口（如实报，不假装完成）。",
    }
    json.dump(summary, open(SUMMARY, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("summary:", SUMMARY)
    return 0 if (rc0 == 0 and rc1 == 0 and rc2 == 0) else 1


if __name__ == "__main__":
    sys.exit(main())
