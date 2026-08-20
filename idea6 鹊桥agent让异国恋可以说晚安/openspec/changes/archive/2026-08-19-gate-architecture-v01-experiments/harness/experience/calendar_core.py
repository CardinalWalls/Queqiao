"""我是日历能力的唯一实现。E3 要证明三个规格共用我、而不是复制我。不要在这里写页面，也不要把私人原文写进返回值。"""

from __future__ import annotations


def propose_slots(inputs: dict) -> list[dict]:
    tz_a = inputs.get("timezone_a", "Asia/Shanghai")
    tz_b = inputs.get("timezone_b", "Europe/Rome")
    avoid_late = bool(inputs.get("avoid_late_call", False))
    sleep_window = inputs.get("sleep_window")

    if avoid_late:
        shanghai, rome = "20:00", "14:00"
        reason = "prefer_earlier_window"
    elif inputs.get("current_capacity") == "low":
        shanghai, rome = "19:00", "13:00"
        reason = "live_capacity_low"
    elif sleep_window:
        shanghai, rome = "22:00", "16:00"
        reason = "respect_sleep_window"
    else:
        shanghai, rome = "23:30", "17:30"
        reason = "max_overlap"

    return [
        {
            "id": "slot_1",
            "shanghai": shanghai,
            "rome": rome,
            "timezone_a": tz_a,
            "timezone_b": tz_b,
            "reason": reason,
        }
    ]
