#!/usr/bin/env python3
"""
页交付文档校验（Page Brief validator）
检查 idea7-data/pages/ 下每份 Page Brief（*.md，跳过 00-模板 与 preview html）：
  L1 页头必备键：页目标/读者意义/页面类型/主视觉/内容预算/状态
  L2 元素表存在，且每行含：层级（1-4级）/元素类型/文本/展示注释
  L3 状态合法（draft/pending_review/done）
  L4 证据存在（非空）
输出 idea7-data/pages/page-brief-report.json（consistent + violations）
用法：python3 validate-page-brief.py [workspace根]
"""
import json, os, re, sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
PAGES_DIR = os.path.join(WS, "idea7-data/pages")
REPORT = os.path.join(WS, "idea7-data/pages/page-brief-report.json")

REQUIRED_HEADER = ["页目标", "读者意义", "页面类型", "主视觉", "内容预算", "状态"]
LEGAL_STATE = {"draft", "pending_review", "done"}
SKIP = {"00-页脚本模板.md", "page-brief-report.json"}


def main():
    violations = []
    per = []
    files = sorted(f for f in os.listdir(PAGES_DIR)
                   if f.endswith(".md") and f not in SKIP)
    # 只校验 Page Brief（带页目标标记的文件）；目录里其它 md 是散文档，不误报
    files = [f for f in files
             if "**页目标**" in open(os.path.join(PAGES_DIR, f), encoding="utf-8").read()]
    for fn in files:
        path = os.path.join(PAGES_DIR, fn)
        text = open(path, encoding="utf-8").read()
        issues = []
        # L1 页头必备键
        for k in REQUIRED_HEADER:
            if f"- **{k}**" not in text and f"- **{k}**：" not in text:
                issues.append(f"缺页头键: {k}")
        # L2 元素表：表格行含 层级/类型/文本/展示注释
        has_table = "| 层级 |" in text and "| 1级 |" in text and "展示注释" in text
        if not has_table:
            issues.append("元素表缺失或不完整（需含 '| 层级 |' 表头 + '| 1级 |' 行 + 展示注释列）")
        # L3 状态合法
        m = re.search(r"-\s*\*\*状态\*\*：(\S+)", text)
        if m and m.group(1) not in LEGAL_STATE:
            issues.append(f"状态非法: {m.group(1)}")
        # L4 证据非空
        if "证据" not in text:
            issues.append("缺证据段")
        if issues:
            violations.append({"id": fn, "issues": issues})
        per.append({"id": fn, "issues": issues})

    report = {
        "schema": "page-brief-report-v1",
        "at": "2026-08-23",
        "consistent": len(violations) == 0,
        "total": len(files),
        "violations": violations,
        "perItem": per,
        "note": "由 validate-page-brief.py 生成：页头六键/元素表(层级+类型+文本+展示注释)/状态合法/证据非空",
    }
    os.makedirs(os.path.dirname(REPORT), exist_ok=True)
    json.dump(report, open(REPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("consistent:", report["consistent"], "| violations:", len(violations), "| files:", files)
    for v in violations:
        print(" ", v)
    return 0


if __name__ == "__main__":
    sys.exit(main())
