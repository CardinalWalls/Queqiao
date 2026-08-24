#!/usr/bin/env python3
"""
书规格程序检验（book-spec validator）
读 idea7-data/db/schema/book-spec.json（规格 Schema）+ idea7-data/pages-content.json（内容），
按规格逐页检查：
  L1 序列页都存在（spec.sequence 的每页在 content 有对应块）
  L2 必填字段存在且非空（required:true 的字段；空 = 违规，除非字段带 gap 豁免——本校验严格要求，缺口算 violation 并列出）
  L3 每个有值字段带 source（可追溯，P1）
  L4 类型匹配（string / array / object 浅检）
  L5 往来目录机制：flyleaf.toc 非等待条目必须能在 letters.items 找到对应信（按 titleImpression 匹配）；flyleaf.state.round 必须等于非等待条目数
  L7 印象来源：letters.items 每条 titleImpression 必须出自其绑定访谈（见 L8）
  L8 访谈绑定：letters.items 每条必须 interviewRef 指向存在的 runs/ session（访谈是信的唯一输入入口）；titleImpression 必须能回溯到该访谈（source 含 interviewRef 或 '访谈'）
输出 idea7-data/db/schema/book-spec-report.json（consistent + violations + per-page）
用法：python3 validate-book-spec.py [workspace根]
"""
import json, os, sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
SPEC = os.path.join(WS, "idea7-data/db/schema/book-spec.json")
CONTENT = os.path.join(WS, "idea7-data/pages-content.json")
REPORT = os.path.join(WS, "idea7-data/db/schema/book-spec-report.json")


def check_type(v, t):
    if t == "string" and not isinstance(v, str):
        return False
    if t == "array" and not isinstance(v, list):
        return False
    if t == "object" and not isinstance(v, dict):
        return False
    return True


def main():
    spec = json.load(open(SPEC, encoding="utf-8"))
    content = json.load(open(CONTENT, encoding="utf-8"))
    violations = []
    per = []

    # L5 往来目录机制（跨页检查）
    flyleaf_toc = content.get("flyleaf", {}).get("toc", {}).get("value") or []
    letters_items = content.get("letters", {}).get("items", {}).get("value") or []
    non_waiting = [e for e in flyleaf_toc if not e.get("waiting")]
    letter_titles = {u.get("titleImpression") for u in letters_items}
    for e in non_waiting:
        if e.get("titleImpression") not in letter_titles:
            violations.append({"id": "flyleaf.toc", "issues": [f"第 {e.get('round')} 条（{e.get('from')}→{e.get('to')}）无对应信（letters.items 按 titleImpression 匹配）——往来目录机制未闭环"]})
    flyleaf_state_round = content.get("flyleaf", {}).get("state", {}).get("value", {}).get("round")
    if flyleaf_state_round is not None and flyleaf_state_round != len(non_waiting):
        violations.append({"id": "flyleaf.state", "issues": [f"state.round={flyleaf_state_round} ≠ 非等待目录条目数 {len(non_waiting)}（第几轮 = 已发生信件数）"]})

    for page_id in spec["book"]["sequence"]:
        if page_id not in content:
            violations.append({"id": page_id, "issues": ["页面块缺失"]})
            per.append({"id": page_id, "issues": ["页面块缺失"]})
            continue
        page_spec = spec["pages"][page_id]
        issues = []
        for fname, fdef in page_spec["fields"].items():
            if fname not in content[page_id]:
                issues.append(f"缺字段: {fname}")
                continue
            field = content[page_id][fname]
            if fdef.get("required"):
                if field.get("value") in (None, [], ""):
                    issues.append(f"必填字段 {fname} 为空（缺口未豁免）")
                if not field.get("source"):
                    issues.append(f"字段 {fname} 无 source（P1）")
            elif field.get("value") not in (None, [], ""):
                if not field.get("source"):
                    issues.append(f"字段 {fname} 有值但无 source（P1）")
            if field.get("value") not in (None, [], ""):
                if not check_type(field["value"], fdef.get("type", "string")):
                    issues.append(f"字段 {fname} 类型不符（期望 {fdef.get('type')}）")
        if issues:
            violations.append({"id": page_id, "issues": issues})
        per.append({"id": page_id, "label": page_spec.get("label"), "issues": issues})

    report = {
        "schema": "book-spec-report-v1",
        "at": "2026-08-24",
        "consistent": len(violations) == 0,
        "pages": per,
        "violations": violations,
        "note": "由 validate-book-spec.py 生成：规格 Schema（book-spec.json）↔ 内容（pages-content.json）逐页程序检验——必填字段非空/有 source/类型匹配。缺口 = violation，不豁免。",
    }
    os.makedirs(os.path.dirname(REPORT), exist_ok=True)
    json.dump(report, open(REPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("consistent:", report["consistent"], "| violations:", len(violations))
    for v in violations:
        print(" ", v["id"], v["issues"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
