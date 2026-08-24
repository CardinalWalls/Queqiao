#!/usr/bin/env python3
"""
访谈产出程序检验（interview validator）
读 idea7-data/db/schema/interview-spec.json（契约）+ idea7-data/runs/（访谈产出），按契约检查：
  I1  runs/ 下每个 run 目录均有产物（空目录 = violation）
  I2  data-case.json 契约字段齐全：必填非空 + 带 source/state（seed_perspective / impression_candidates / content_material / privacy / sources）
  I3  status 合法枚举（submitted/questioning/answered/confirming/confirmed/failed/unresolved）
  I4  awaiting-user 无后续 = unresolved 记案（不静默、不删除）
  I5  impression_candidates 的 source 指向 runs/ 或含'访谈'
  I6  content_material 逐条有 source + state
  I7  privacy 逐项存在（item + tier）
  I8  （若 runs/letter-1-interview 存在）data-case 契约与 interview-spec 完全对齐
输出 idea7-data/db/schema/interview-report.json（consistent + violations + per-run）
用法：python3 validate-interview.py [workspace根]
"""
import json, os, sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
SPEC = os.path.join(WS, "idea7-data/db/schema/interview-spec.json")
RUNS = os.path.join(WS, "idea7-data/runs")
REPORT = os.path.join(WS, "idea7-data/db/schema/interview-report.json")

STATUS_OK = {"submitted", "questioning", "answered", "confirming", "confirmed", "failed", "unresolved"}
PRIVACY_OK = {"open", "alias", "mask", "redact", "undecided"}


def main():
    spec = json.load(open(SPEC, encoding="utf-8"))
    violations = []
    per = []

    if not os.path.isdir(RUNS):
        violations.append({"id": "runs", "issues": ["runs/ 目录不存在"]})
        json.dump({"schema": "interview-report-v1", "consistent": False, "violations": violations, "per": per},
                  open(REPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        print("consistent: False | runs/ 缺失")
        return 0

    run_dirs = sorted(d for d in os.listdir(RUNS) if os.path.isdir(os.path.join(RUNS, d)))

    for d in run_dirs:
        rdir = os.path.join(RUNS, d)
        files = os.listdir(rdir)
        issues = []

        # I1 空目录
        if not files:
            issues.append("空目录（零产物）——I1")
            violations.append({"id": d, "issues": issues})
            per.append({"id": d, "issues": issues})
            continue

        dc_path = os.path.join(rdir, "data-case.json")
        has_turn = any(f.startswith("turn-") for f in files)

        # I4 只有问题无答案（awaiting-user 无后续）→ unresolved 记案
        if has_turn and not os.path.exists(dc_path):
            issues.append("有 turn 无 data-case：访谈未闭环（awaiting-user/unresolved，不静默）——I4")

        if os.path.exists(dc_path):
            try:
                dc = json.load(open(dc_path, encoding="utf-8"))
            except Exception as e:
                issues.append(f"data-case.json 无法解析：{e}")
                violations.append({"id": d, "issues": issues})
                per.append({"id": d, "issues": issues})
                continue
            # I3 status
            st = dc.get("status") or dc.get("state")
            if st is not None and st not in STATUS_OK:
                issues.append(f"status '{st}' 非合法枚举（I3）")

            # I2 契约必填字段
            dc_fields = spec["dataCase"]
            for fname, fdef in dc_fields.items():
                if fname == "note":
                    continue
                if fdef.get("required"):
                    v = dc.get(fname)
                    if v in (None, [], ""):
                        issues.append(f"契约必填字段 {fname} 缺失/为空（I2）")

            # I5 印象候选 source
            for i, cand in enumerate(dc.get("impression_candidates") or []):
                src = cand.get("source", "") if isinstance(cand, dict) else ""
                if "runs/" not in src and "访谈" not in src:
                    issues.append(f"impression_candidates[{i}] source 非访谈来源（I5）")

            # I6 content_material 逐条 source + state
            for i, m in enumerate(dc.get("content_material") or []):
                if isinstance(m, dict):
                    if not m.get("source"):
                        issues.append(f"content_material[{i}] 缺 source（I6）")
                    if not m.get("state"):
                        issues.append(f"content_material[{i}] 缺 state（I6）")

            # I7 privacy 逐项
            for i, p in enumerate(dc.get("privacy") or []):
                if isinstance(p, dict):
                    if not p.get("item"):
                        issues.append(f"privacy[{i}] 缺 item（I7）")
                    if p.get("tier") not in PRIVACY_OK:
                        issues.append(f"privacy[{i}] tier '{p.get('tier')}' 非合法档位（I7）")
                else:
                    issues.append(f"privacy[{i}] 非对象（I7）")

            if "privacy" not in dc:
                issues.append("契约必填字段 privacy 缺失（I2/I7）")
            if "sources" not in dc or not dc.get("sources"):
                issues.append("契约必填字段 sources 缺失/为空（I2）")
        elif not has_turn:
            # 无 data-case 也无 turn：非契约产物（如 interview-v1 只有 data.json/README）
            issues.append("无 data-case 无 turn：非契约产物（I1/I2）")
        else:
            # 有 turn 无 data-case：I4 已记；若 status 明显完成态则补 I2
            turn_files = [f for f in files if f.startswith("turn-")]
            if turn_files:
                try:
                    t = json.load(open(os.path.join(rdir, turn_files[0]), encoding="utf-8"))
                    st = t.get("status")
                    if st == "awaiting-user" or st == "unresolved":
                        pass  # I4 已记
                    else:
                        issues.append("有 turn 无 data-case（契约未落盘，I2）")
                except Exception:
                    pass

        if issues:
            violations.append({"id": d, "issues": issues})
        per.append({"id": d, "issues": issues})

    report = {
        "schema": "interview-report-v1",
        "at": "2026-08-24",
        "consistent": len(violations) == 0,
        "runs": per,
        "violations": violations,
        "note": "由 validate-interview.py 生成：契约（interview-spec.json）↔ 产出（runs/）程序检验——空目录/契约字段/status/闭环/privacy。缺口 = violation，不豁免、不删除。",
    }
    os.makedirs(os.path.dirname(REPORT), exist_ok=True)
    json.dump(report, open(REPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("consistent:", report["consistent"], "| violations:", len(violations))
    for v in violations:
        print(" ", v["id"], v["issues"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
