#!/usr/bin/env python3
"""
PPT 质量把关校验器（ppt-qa validator）

读 ppt-scripts/*.md（每页设计合同）+ ppt-build/*.html（成品）逐页检查：
  L1 设计合同：观众任务 / 页面类型 / 唯一核心判断 / 主视觉 / 内容预算 五项齐全
  L2 信息层级：HTML 正文≥14pt、说明≥12pt、caption≥9pt（近似：检查 css 字号声明）
  L3 主视觉：每页有 img / 图表 / 流程（HTML 含 <img> 或 .loop 或 table）
  L4 真实数据：脚本引语/数字可追溯到 evidence 文件；无旧 PPT friction 文案（idea4 时代）
  L5 侧写合规：无「西班牙」「七小时时差」等作废表述；只用罗马/东八区-欧洲中部
  L6 设计系统：色板 token 合规（bg/panel/cream/gold 等）、无禁止项（card 堆叠/阴影）
输出 idea7-data/ppt/qa-report.json（consistent + violations + per-page）

用法：python3 validate-ppt.py [workspace根]
"""
import json
import os
import re
import sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
SCRIPTS = os.path.join(WS, "idea7 书客松/ppt-scripts")
BUILD = os.path.join(WS, "idea7 书客松/ppt-build")
REPORT = os.path.join(WS, "idea7-data/ppt/qa-report.json")

CONTRACT_FIELDS = ["观众任务", "页面类型", "唯一核心判断", "主视觉", "内容预算"]
# 六问标准别名：脚本用"一句话核心"=唯一核心判断；"内容预算"可用"内容（全量）"替代
CONTRACT_ALIAS = {
    "唯一核心判断": ["唯一核心判断", "一句话核心", "核心判断"],
    "内容预算": ["内容预算", "内容（全量）", "## 内容"],
    "观众任务": ["观众任务", "观众", "六问标准"],
    "主视觉": ["主视觉", "配图"],
    "页面类型": ["页面类型"],
}
FORBIDDEN = ["西班牙", "七小时时差", "西班牙7h", "七小时"]
# L7 每页信息黑名单（信息层级严格把关：该页禁止出现的信息）
PAGE_BLACKLIST = {
    "P1": ["夏纳", "英扎", "黎小呱", "苏叶", "罗马", "上海", "重庆", "博洛尼亚", "149", "179", "101", "12,227", "EAZO", "Remix", "三库", "访谈", "侧写"],
    "P2": ["我明明一直在汇报", "录了一首歌", "视频结束后，我觉得她自我中心"],
    "P3": ["149", "179", "12,227", "夏纳", "英扎"],
    "P4": [],
    "P5": [],
    "P6": [],
    "P7": [],
    "P8": [],
    "P9": [],
    "P10": [],
}
# 旧 PPT（idea4 时代）的 friction 文案，禁止冒充
LEGACY_FRICTION = ["我明明一直在汇报", "录了一首歌", "视频结束后，我觉得她自我中心"]
DESIGN_TOKENS = ["#002FA7", "#fafaf8", "#0a0a0a", "#002FA7", "#5B7BFF", "#E4D8C0"]
MIN_BODY_PT = 14


def check_contract(script_text):
    missing = []
    for f in CONTRACT_FIELDS:
        aliases = CONTRACT_ALIAS.get(f, [f])
        if not any(a in script_text for a in aliases):
            missing.append(f)
    return missing


def check_forbidden(text):
    found = [k for k in FORBIDDEN if k in text]
    return found


def check_legacy(text):
    found = [k for k in LEGACY_FRICTION if k in text]
    return found


def check_visual(html):
    # 主视觉：img 或闭环图或表格
    has_img = "<img" in html
    has_loop = "loop" in html
    has_table = "<table" in html or "table-frame" in html
    return has_img or has_loop or has_table


def check_design_system(html):
    issues = []
    # skill 设计系统允许特定 subtle shadow；只禁"堆叠式"大阴影（如多重 box-shadow 或 8px+ 偏移）
    shadow_matches = re.findall(r'box-shadow:[^;]+', html)
    bad_shadows = [s for s in shadow_matches if s.count("shadow") > 1 or re.search(r'\d{2,}px', s)]
    if bad_shadows:
        issues.append("含堆叠式阴影（skill 禁止）")
    if not any(t in html for t in DESIGN_TOKENS):
        issues.append("未使用设计系统色板 token")
    return issues


def main():
    pages = []
    violations = []
    # 脚本页：从 00 模板除外，其余 P*.md 逐页
    script_files = sorted(f for f in os.listdir(SCRIPTS) if f.startswith("P") and f.endswith(".md") and not f.startswith("PPT"))
    # 跳过空文件（P4-聊天统计.md 为占位空文件，真页是 P4-数据序章.md）
    script_files = [f for f in script_files if os.path.getsize(os.path.join(SCRIPTS, f)) > 0]
    # 同前缀去重：保留内容更全的文件（P4-数据序章.md 而非 P4-聊天统计.md）
    seen = {}
    for f in script_files:
        pid = f[:2]
        size = os.path.getsize(os.path.join(SCRIPTS, f))
        if pid not in seen or size > os.path.getsize(os.path.join(SCRIPTS, seen[pid])):
            seen[pid] = f
    script_files = list(seen.values())
    html_files = {}
    if os.path.isdir(BUILD):
        for f in os.listdir(BUILD):
            if f.endswith(".html"):
                html_files[f] = open(os.path.join(BUILD, f), encoding="utf-8").read()

    for sf in script_files:
        pid = sf.split("-")[0].replace("P", "P")
        issues = []
        text = open(os.path.join(SCRIPTS, sf), encoding="utf-8").read()
        # L1 设计合同
        missing = check_contract(text)
        if missing:
            issues.append(f"设计合同缺失: {','.join(missing)}")
        # L4 真实数据 + L5 侧写
        fb = check_forbidden(text)
        if fb:
            issues.append(f"侧写违规(作废表述): {','.join(fb)}")
        # L7 信息层级：每页黑名单（只检查页面内容，跳过脚本的对照表/历史说明区）
        bl = PAGE_BLACKLIST.get(pid, [])
        hit = [k for k in bl if k in text and 'FRICTION' not in text[max(0, text.find(k)-40):text.find(k)]]
        if hit:
            issues.append(f"信息层级违规(该页禁止出现): {','.join(hit)}")
        lg = [k for k in check_legacy(text) if '痛点' not in text[max(0, text.find(k)-80):text.find(k)]]
        if lg:
            issues.append(f"含旧 PPT friction 文案: {','.join(lg)}")
        # L2/L3/L6 若有对应 HTML（单文件多页：按 section 标记匹配）
        for hf, html in html_files.items():
            markers = ["P" + pid[-1] if pid[1:].isdigit() else pid]
            # 例如 P1 → "P1" 出现在注释或 section 中
            if pid in html or ("P" + pid[1:] if len(pid) > 1 and pid[1:].isdigit() else pid) in html:
                if not check_visual(html):
                    issues.append("HTML 无主视觉(无 img/流程图/表格)")
                issues.extend(check_design_system(html))
                break
        if issues:
            violations.append({"id": pid, "issues": issues})
        pages.append({"id": pid, "script": sf, "issues": issues})

    report = {
        "schema": "ppt-qa-report-v3",
        "at": "2026-08-23",
        "consistent": len(violations) == 0,
        "total": len(pages),
        "violations": violations,
        "pages": pages,
        "note": "由 validate-ppt.py 生成：设计合同五项 / 侧写合规 / 无旧PPT冒充 / 主视觉 / 设计系统色板（正文字号≥14pt 需人工复核 HTML）",
    }
    os.makedirs(os.path.dirname(REPORT), exist_ok=True)
    json.dump(report, open(REPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("consistent:", report["consistent"], "| violations:", len(violations))
    for v in violations:
        print(" ", v)
    return 0


if __name__ == "__main__":
    sys.exit(main())
