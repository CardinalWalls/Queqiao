#!/usr/bin/env python3
"""
chat-stats-complete.py

对 CipherTalk 导出的微信聊天记录 JSON 做**最完整**的统计，
用于路演 PPT 的「数据序章」页（P4）的数字底座。

数据源（默认；可命令行覆盖）：
    ~/Downloads/黎小呱(●´ε｀●)♡/黎小呱(●´ε｀●)♡.json
（原始 JSON 在工作区外，本脚本只读它，不复制媒体文件）

════════════════════════════════════════════════════════════
字段 / type 映射（CipherTalk chatlab v0.0.2 实测）
════════════════════════════════════════════════════════════
  type=0   text       纯文本消息
  type=1   image      [图片] images/...
  type=2   voice      [语音消息] voices/...
  type=3   video      [视频] videos/...
  type=4   file       [文件] files/...
  type=5   emoji      [动画表情] emojis/...   （= 微信「动态表情」）
  type=7   link/news  长文本预览/外链卡片   （带 title 的卡片）
  type=8   location   [位置] xxx
  type=23  call       [通话] 通话时长 mm:ss
  type=24  miniapp    [小程序] xxx
  type=25  reaction   「[拥抱]」等表情回复 或 纯文本短句（如引用型）
  type=80  recall     「xxx 撤回了一条消息」
  type=99  transfer   [转账] ￥xx.xx

════════════════════════════════════════════════════════════
统计口径（与 chat-stats-complete.md 一一对应，可复现）
════════════════════════════════════════════════════════════
  • 日期：timestamp 为 UTC 秒；所有「YYYY-MM-DD」按 UTC 划分
          （两人分别在 UTC+8 / UTC+2，按 UTC 划分日界最稳定；
           跨日那条本地边界差异 ≤ 6h，落到 149 天总量上是无显著影响的）
  • 总天数 = 有消息的日期数（去重）
  • 晚安 = type==0 且 content 含「晚安」字样的文本消息
          （不含纯表情/语音/图片型晚安；如要扩口径，加规则即可）
  • 类别：仅对 type==0 的文本消息做关键词命中；
          一条消息可同时命中多个类别（保留多次计数）

════════════════════════════════════════════════════════════
用法
    python3 chat-stats-complete.py [json路径] [--json]

输出
    默认打印人读摘要；--json 打印一份结构化结果便于校对
"""
import json
import sys
import os
import collections
import datetime
import re

DEFAULT = os.path.expanduser(
    "~/Downloads/黎小呱(●´ε｀●)♡/黎小呱(●´ε｀●)♡.json"
)


# ─────────────────────────────────────────────────────────────
# type 映射（CipherTalk v0.0.2 实测；上面注释与之一一对应）
# ─────────────────────────────────────────────────────────────
TYPE_LABELS = {
    0:   ("text",      "纯文本"),
    1:   ("image",     "图片"),
    2:   ("voice",     "语音"),
    3:   ("video",     "视频"),
    4:   ("file",      "文件"),
    5:   ("emoji",     "动态表情"),
    7:   ("link",      "链接/卡片"),
    8:   ("location",  "位置"),
    23:  ("call",      "通话"),
    24:  ("miniapp",   "小程序"),
    25:  ("reaction",  "表情回复/引用"),
    80:  ("recall",    "撤回"),
    99:  ("transfer",  "转账"),
}


# ─────────────────────────────────────────────────────────────
# 类别词表（仅文本 type==0）
# 每条关键词是普通子串；写得不互斥以保留「一条消息多层语义」
# ─────────────────────────────────────────────────────────────
CATEGORIES = [
    ("分享吃了什么", [
        "吃", "饭", "菜", "早餐", "午餐", "晚餐", "早饭", "午饭", "晚饭",
        "好吃", "食堂", "外卖", "喝", "咖啡", "奶茶", "茶", "酒",
        "饿", "饱", "味道", "煮", "做菜", "下厨", "烤", "炖", "汤",
        "面", "饭堂", "汉堡", "披萨", "意面", "牛排",
    ]),
    ("思念", [
        "想你", "想你啦", "想你呀", "念你", "念想", "想我", "想你哦",
        "想你哦", "想你～", "想念", "牵挂", "惦记", "想见", "梦里",
        "想你🥺", "好想你", "很想你", "太想你",
    ]),
    ("关心", [
        "吃药", "注意", "休息", "辛苦", "累", "早点", "早点睡", "别累",
        "注意身体", "记得", "别忘了", "小心", "天冷", "降温", "多穿",
        "胃", "别着凉", "按时", "注意安全", "照顾", "抱抱", "心疼",
    ]),
    ("日常分享", [
        "今天", "今天做了", "出门", "回家", "回去", "到了", "走了",
        "刚到", "在路上", "上班", "下班", "工作", "开会", "课上",
        "路上", "散步", "跑步", "运动", "健身", "洗澡", "睡觉",
        "起床", "出门了", "回来了",
    ]),
]


# ─────────────────────────────────────────────────────────────
def load(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def day_of(m):
    """UTC 日界（见 docstring 口径说明）"""
    return datetime.datetime.fromtimestamp(
        m["timestamp"], tz=datetime.timezone.utc
    ).strftime("%Y-%m-%d")


def day_local_cn(m):
    """+8h 后看是否还落在同日，用于交叉验证（不输出，调试用）"""
    return datetime.datetime.fromtimestamp(
        m["timestamp"] + 8 * 3600, tz=datetime.timezone.utc
    ).strftime("%Y-%m-%d")


# ─────────────────────────────────────────────────────────────
def main():
    args = sys.argv[1:]
    path = next((a for a in args if not a.startswith("--")), DEFAULT)
    as_json = "--json" in args

    data = load(path)
    msgs = data["messages"]
    total = len(msgs)

    # ── 1. 总量 / 日期 / 发送者
    days = collections.Counter(day_of(m) for m in msgs)
    senders = collections.Counter(m.get("accountName") for m in msgs)

    # ── 2. 消息类型分布
    type_counter = collections.Counter(m.get("type") for m in msgs)
    type_by_sender = collections.defaultdict(collections.Counter)
    for m in msgs:
        type_by_sender[m.get("accountName")][m.get("type")] += 1

    # ── 3. 晚安
    wanan = [
        m for m in msgs
        if m.get("type") == 0 and m.get("content") and "晚安" in m["content"]
    ]
    wanan_days = collections.Counter(day_of(m) for m in wanan)
    wanan_senders = collections.Counter(m.get("accountName") for m in wanan)
    # 每天晚安次数分布
    wanan_per_day_dist = collections.Counter(wanan_days.values())

    # ── 4. 类别统计（仅 type==0）
    text_msgs = [m for m in msgs if m.get("type") == 0 and m.get("content")]
    cat_stats = []
    for cat_name, keywords in CATEGORIES:
        kws = list(dict.fromkeys(keywords))  # 去重保序
        pattern = re.compile("|".join(re.escape(k) for k in kws))
        hit_msgs = [m for m in text_msgs if pattern.search(m["content"])]
        hit_days = collections.Counter(day_of(m) for m in hit_msgs)
        # 命中关键词 top10
        kw_counter = collections.Counter()
        for m in hit_msgs:
            for k in kws:
                if k in m["content"]:
                    kw_counter[k] += 1
        cat_stats.append({
            "name": cat_name,
            "keywords": kws,
            "hits": len(hit_msgs),
            "days": len(hit_days),
            "top_keywords": kw_counter.most_common(10),
        })

    # ── 输出结构化结果
    result = {
        "meta": {
            "name": data.get("meta", {}).get("name"),
            "platform": data.get("meta", {}).get("platform"),
            "ownerId": data.get("meta", {}).get("ownerId"),
        },
        "chatlab": data.get("chatlab", {}),
        "members": [
            {"accountName": m.get("accountName"), "platformId": m.get("platformId")}
            for m in data.get("members", [])
        ],
        "1_total": {
            "messages_total": total,
            "days_total": len(days),
            "date_range": {"first": min(days), "last": max(days)},
            "by_sender": dict(senders),
        },
        "2_type_distribution": {
            "by_type": {
                int(t): {
                    "count": type_counter[t],
                    "label_en": TYPE_LABELS.get(int(t), ("?", "?"))[0],
                    "label_zh": TYPE_LABELS.get(int(t), ("?", "?"))[1],
                }
                for t in sorted(type_counter.keys(), key=lambda x: -type_counter[x])
            },
            "by_type_pct": {
                int(t): round(type_counter[t] * 100 / total, 2)
                for t in type_counter
            },
            "by_sender_and_type": {
                s: {int(t): c for t, c in type_by_sender[s].items()}
                for s in type_by_sender
            },
        },
        "3_goodnight": {
            "definition": 'type==0(纯文本) 且 content 含「晚安」',
            "total": len(wanan),
            "days_total": len(wanan_days),
            "by_sender": dict(wanan_senders),
            "per_day_dist": {
                "1次":  wanan_per_day_dist.get(1, 0),
                "2次":  wanan_per_day_dist.get(2, 0),
                "3次":  wanan_per_day_dist.get(3, 0),
                "≥4次": sum(v for k, v in wanan_per_day_dist.items() if k >= 4),
            },
            "max_per_day": max(wanan_per_day_dist) if wanan_per_day_dist else 0,
            "coverage_rate_days": round(len(wanan_days) * 100 / max(len(days), 1), 2),
        },
        "4_categories": cat_stats,
    }

    if as_json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return

    # ── 人读摘要
    r = result
    print(f"联系人: {r['meta']['name']} ({r['meta']['platform']})  ownerId={r['meta']['ownerId']}")
    print(f"导出工具: CipherTalk chatlab v{r['chatlab'].get('version')}")
    print()
    print(f"[1] 总量")
    print(f"    总消息数  : {r['1_total']['messages_total']}")
    print(f"    有消息的天 : {r['1_total']['days_total']}")
    print(f"    日期范围  : {r['1_total']['date_range']['first']} ~ {r['1_total']['date_range']['last']}  (UTC)")
    print(f"    按发送者  : {r['1_total']['by_sender']}")
    print()
    print(f"[2] 消息类型分布")
    for t, c in sorted(type_counter.items(), key=lambda x: -x[1]):
        en, zh = TYPE_LABELS.get(int(t), ("?", "?"))
        pct = round(c * 100 / total, 2)
        print(f"    type={int(t):>3}  {zh:<10} ({en:<10})  {c:>5}  {pct:>5.2f}%")
    print()
    print(f"[3] 晚安 ({r['3_goodnight']['definition']})")
    print(f"    文本含「晚安」的条数 : {r['3_goodnight']['total']}")
    print(f"    说晚安的天数        : {r['3_goodnight']['days_total']}  ({r['3_goodnight']['coverage_rate_days']}% 天数)")
    print(f"    按发送者            : {r['3_goodnight']['by_sender']}")
    print(f"    每天晚安次数分布    : {r['3_goodnight']['per_day_dist']}  (最多 {r['3_goodnight']['max_per_day']} 次/天)")
    print()
    print(f"[4] 类别统计 (仅文本 {len(text_msgs)} 条)")
    for cat in r["4_categories"]:
        print(f"    {cat['name']:<8}  条数 {cat['hits']:>4}  天数 {cat['days']:>3}")
        top = ", ".join(f"{k}({v})" for k, v in cat["top_keywords"][:5])
        print(f"      关键词 top5: {top}")


if __name__ == "__main__":
    main()