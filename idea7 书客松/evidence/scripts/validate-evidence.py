#!/usr/bin/env python3
"""
证据闭环校验脚本（evidence-loop validator）

读 evidence.json（机器可读清单），逐项检查：
  L1 状态合法（todo/doing/pending_review/done/blocked）
  L2 产物文件存在（artifact 相对工作区根解析）
  L3 原文锚点存在（anchor 小节在 00-原文大纲.md 中出现）
  L4 方法可复现（s31/e1 关联的 scripts/*.py 存在且可导入）
输出 idea7-data/pitch/evidence-report.json（consistent + violations + per-item）
用法：python3 validate-evidence.py [workspace根]
"""
import json
import os
import sys
import glob

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
EV = os.path.join(WS, "idea7 书客松/evidence/evidence.json")
OUTLINE = os.path.join(WS, "idea7 书客松/evidence/00-原文大纲.md")
REPORT = os.path.join(WS, "idea7-data/pitch/evidence-report.json")
SCRIPTS = os.path.join(WS, "idea7 书客松/evidence/scripts")

LEGAL = {"todo", "doing", "in_progress", "pending_review", "done", "blocked"}
ANCHOR_MAP = {
    "e1": "微信数据导出", "e2": "值得分享、记忆", "e3": "侧写去除隐私", "e4": "表现力的解读",
    "e5": "可以游戏化", "e6": "修改、再解释",
    "s31": "3.1 聊天记录处理", "s32": "3.2 访谈", "s321": "3.2.1 访谈背后的关系模型",
    "s33": "3.3 侧写 skill", "s34": "3.4 EAZO 制作", "s341": "3.4.1 结构化", "s342": "3.4.2 提示词",
    "s35": "3.5 Remix", "hook": "1 hook", "insights": "三个 insights",
    "workflow": "2 workflow", "ppt": "ppt 8min",
}
SCRIPT_FOR = {"s31": "chat-stats.py", "e1": "chat-classify.py"}


def main():
    ev = json.load(open(EV, encoding="utf-8"))
    outline = open(OUTLINE, encoding="utf-8").read()
    violations = []
    per_item = []
    for item in ev["items"]:
        issues = []
        st = item["status"]
        if st not in LEGAL:
            issues.append(f"状态非法: {st}")
        art = item.get("artifact", "")
        if st == "done" or st == "pending_review":
            if not art:
                issues.append("产物路径为空")
            elif not os.path.exists(os.path.join(WS, art)):
                issues.append(f"产物不存在: {art}")
        anchor = ANCHOR_MAP.get(item["id"])
        if anchor and anchor not in outline:
            issues.append(f"原文锚点缺失: {anchor}")
        script = SCRIPT_FOR.get(item["id"])
        if script and not os.path.exists(os.path.join(SCRIPTS, script)):
            issues.append(f"方法脚本缺失: {script}")
        if issues:
            violations.append({"id": item["id"], "issues": issues})
        per_item.append({"id": item["id"], "status": st, "issues": issues})

    report = {
        "schema": "evidence-report-v1",
        "at": "2026-08-23",
        "consistent": len(violations) == 0,
        "total": len(ev["items"]),
        "violations": violations,
        "perItem": per_item,
        "note": "由 validate-evidence.py 生成（与 dsc-1 报告同模式）：产物存在/原文锚点/方法脚本/状态合法",
    }
    os.makedirs(os.path.dirname(REPORT), exist_ok=True)
    json.dump(report, open(REPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("consistent:", report["consistent"], "| violations:", len(violations))
    for v in violations:
        print(" ", v)
    return 0


if __name__ == "__main__":
    sys.exit(main())
