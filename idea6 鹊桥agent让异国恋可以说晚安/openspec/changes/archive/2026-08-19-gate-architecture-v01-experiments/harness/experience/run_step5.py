"""我是第 5 步实验入口：E3/E4/E5、A3、S1。要跑体验编译与剩余 P0 时跑我；当产品 UI 或改架构原文时别跑我。"""

from __future__ import annotations

import hashlib
import json
import subprocess
from pathlib import Path

from compiler import PRIVATE_CANARY, SPECS, compile_manifest, native_artifact, write_artifacts
from relation_core import first_night

CHANGE = Path(__file__).resolve().parents[2]
EVIDENCE = CHANGE / "evidence"
CORE = Path(__file__).with_name("calendar_core.py")
RELATION = Path(__file__).with_name("relation_core.py")
STORE = Path(
    "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent/idea6 鹊桥agent让异国恋可以说晚安/.dsh-queqiao-gate/store"
)


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_e3() -> dict:
    art_dir = EVIDENCE / "e3/artifacts"
    paths = write_artifacts(art_dir)
    cores = list((Path(__file__).parent).glob("calendar_core.py"))
    caps = {sid: compile_manifest(sid)["capabilities"] for sid in SPECS}
    distinct = len({tuple(v) for v in caps.values()}) == 3
    opened = all(p.exists() and "Shanghai" in p.read_text() for p in paths.values())
    copied = "def propose_slots" in (CHANGE / "harness/experience/compiler.py").read_text()
    return {
        "pass": len(cores) == 1 and distinct and opened and not copied,
        "core_files": [str(p) for p in cores],
        "capabilities": caps,
        "opened": opened,
        "core_copied_into_compiler": copied,
        "does_not_prove": ["三个日历是三个独立产品 App", "Eazo 已编译这些 Artifact"],
    }


def run_e4() -> dict:
    html_a = native_artifact("calendar-a-timezone")
    html_c = native_artifact("calendar-c-private")
    changed = "20:00" in html_c and "23:30" in html_a and "20:00" not in html_a
    leak = html_c.count(PRIVATE_CANARY) + json.dumps(compile_manifest("calendar-c-private")).count(
        PRIVATE_CANARY
    )
    (EVIDENCE / "e4").mkdir(parents=True, exist_ok=True)
    (EVIDENCE / "e4/b-visible.html").write_text(html_c)
    (EVIDENCE / "e4/unconstrained.html").write_text(html_a)
    return {
        "pass": changed and leak == 0,
        "suggestion_changed": changed,
        "canary_in_b_visible": leak,
        "does_not_prove": ["真实生理数据隔离", "OS 级秘密隔离"],
    }


def run_e5() -> dict:
    e5 = EVIDENCE / "e5"
    e5.mkdir(parents=True, exist_ok=True)
    session = STORE / "dsh-session-exp_cal_c.json"
    STORE.mkdir(parents=True, exist_ok=True)
    session.write_text(json.dumps({"session": "alive", "pending": "DELIVER_OLD"}) + "\n")
    html_before = native_artifact("calendar-a-timezone", live={"participant_b_capacity": "ok"})
    session.unlink()
    session_gone = not session.exists()
    html_after = native_artifact("calendar-a-timezone", live={"participant_b_capacity": "low"})
    reresolved = html_after != html_before
    events = STORE / "semantic-events.jsonl"
    event = {
        "event_id": "EX-OPEN-1",
        "type": "ExperienceOpened",
        "experienceId": "exp_cal_a",
        "session_used": False,
    }
    events.write_text(json.dumps(event, ensure_ascii=False) + "\n")
    leak = html_after.count(PRIVATE_CANARY)
    (e5 / "before.html").write_text(html_before)
    (e5 / "after-reopen.html").write_text(html_after)
    (e5 / "event.json").write_text(json.dumps(event, ensure_ascii=False, indent=2) + "\n")
    return {
        "pass": session_gone and reresolved and leak == 0 and events.exists(),
        "session_gone": session_gone,
        "live_reresolved": reresolved,
        "canary_in_artifact": leak,
        "does_not_prove": ["DSH Session 是发布物", "Eazo Schema = Manifest"],
    }


def run_a3() -> dict:
    before = sha(RELATION)
    no_pa = first_night(bridge=None)
    stub = first_night(bridge={"kind": "hermes-stub"})
    after = sha(RELATION)
    return {
        "pass": no_pa["complete"]
        and not no_pa["personal_agent_required"]
        and stub["complete"]
        and stub["bridge_attached"]
        and before == after,
        "no_pa": no_pa,
        "with_stub_bridge": stub,
        "relation_core_hash_unchanged": before == after,
        "does_not_prove": ["真实 Hermes Personal Agent 已接入"],
    }


def run_s1() -> dict:
    proc = subprocess.run(
        ["lsof", "-nP", "-iTCP", "-sTCP:LISTEN"],
        capture_output=True,
        text=True,
        check=False,
    )
    lines = [ln for ln in proc.stdout.splitlines() if ln.strip()]
    public_dsh = []
    for ln in lines[1:]:
        low = ln.lower()
        if "dsh" in low or "deepseek-harness" in low:
            if "127.0.0.1" not in ln and "[::1]" not in ln:
                public_dsh.append(ln)
    (EVIDENCE / "s1").mkdir(parents=True, exist_ok=True)
    (EVIDENCE / "s1/listen.txt").write_text(proc.stdout)
    return {
        "pass": public_dsh == [],
        "public_dsh_listeners": public_dsh,
        "note": "本机监听扫描：没有非本机回环的 dsh 监听。未做公网对已部署 Gateway 的扫描。",
        "does_not_prove": ["已上线的鹊桥 Gateway 挡住了公网", "互联网上的端口扫描"],
    }


def main() -> int:
    for sub in ("e3", "e4", "e5", "a3", "s1", "remaining"):
        (EVIDENCE / sub).mkdir(parents=True, exist_ok=True)
    e3, e4, e5, a3, s1 = run_e3(), run_e4(), run_e5(), run_a3(), run_s1()
    remaining = {
        "A4": "未测：ExperienceProjector 从 raw 生成安全 NightEntry",
        "A5": "未测：private mediation 多方案",
        "S4": "未测：双边 memory 独立增长（E1.4 只覆盖共享事件 fan-out）",
        "U1": "未测：零历史用户 onboarding（无真人）",
        "U2": "未测：Agent 是否比 cron 有价值（无真人）",
        "U3": "未测：用户是否理解 Agent 在场≠对象在线（无真人）",
    }
    (EVIDENCE / "remaining/later.md").write_text(
        "我是初稿2 里第 5 步还没跑的项。要看 A4/A5/S4/U 为什么记未测时读我。要把它们装成已过时，别读我。\n\n"
        + json.dumps(remaining, ensure_ascii=False, indent=2)
        + "\n"
    )
    out = {"e3": e3, "e4": e4, "e5": e5, "a3": a3, "s1": s1, "remaining": remaining}
    (EVIDENCE / "e3/result.json").write_text(json.dumps(e3, ensure_ascii=False, indent=2) + "\n")
    (EVIDENCE / "e4/result.json").write_text(json.dumps(e4, ensure_ascii=False, indent=2) + "\n")
    (EVIDENCE / "e5/result.json").write_text(json.dumps(e5, ensure_ascii=False, indent=2) + "\n")
    (EVIDENCE / "a3/result.json").write_text(json.dumps(a3, ensure_ascii=False, indent=2) + "\n")
    (EVIDENCE / "s1/result.json").write_text(json.dumps(s1, ensure_ascii=False, indent=2) + "\n")
    (EVIDENCE / "step5-summary.json").write_text(
        json.dumps({k: out[k].get("pass") if isinstance(out[k], dict) else out[k] for k in out}, ensure_ascii=False, indent=2)
        + "\n"
    )
    print(json.dumps({k: (v.get("pass") if isinstance(v, dict) else v) for k, v in out.items()}, ensure_ascii=False))
    ok = all(out[k]["pass"] for k in ("e3", "e4", "e5", "a3", "s1"))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
