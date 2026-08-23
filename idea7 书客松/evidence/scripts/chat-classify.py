#!/usr/bin/env python3
"""
E1 聊天分类脚本（可复现）

从原始导出 JSON 中按（日期, 发送者, 内容片段）精确取回 E1 分类使用的引文，
保证 chat-classify.md 里的每条引文都来自真实数据、可校验。

分类：
- smooth 沟通顺畅
- conflict 争吵原因
- quote 高质量金句

用法：python3 chat-classify.py [json路径]
输出：三类引文清单（含日期/发送者/完整原文），由人工按证据文档审定。
"""
import json, os, sys, datetime

DEFAULT = os.path.expanduser("~/Downloads/黎小呱(●´ε｀●)♡/黎小呱(●´ε｀●)♡.json")

# 每类：[(日期, 发送者关键字, 内容关键字片段), ...]
SELECTIONS = {
    "smooth": [
        ("2026-04-01", "苏叶", "你会回应我，好珍贵"),
        ("2026-04-02", "苏叶", "我想要的是坚定的生活方向"),
        ("2026-04-02", "黎小呱", "我爱你 不会甩你的"),
        ("2026-04-05", "黎小呱", "永远陪着你"),
        ("2026-05-23", "黎小呱", "我被释放了"),
        ("2026-08-12", "苏叶", "可以呀"),
    ],
    "conflict": [
        ("2026-07-17", "黎小呱", "说来说去就是一通烂账"),
        ("2026-07-17", "黎小呱", "难道说我在异国等了一年"),
        ("2026-07-17", "黎小呱", "我不同意现在分手"),
        ("2026-08-12", "黎小呱", "我最近整天流泪"),
        ("2026-08-12", "黎小呱", "你只会说和你没关系"),
        ("2026-03-31", "黎小呱", "我的第一反应就是你不爱我了"),
    ],
    "quote": [
        ("2026-04-01", "苏叶", "你会回应我，好珍贵"),
        ("2026-04-02", "苏叶", "我想要的是坚定的生活方向"),
        ("2026-04-03", "苏叶", "想象唯一的未来，而不是给自己律法条目"),
        ("2026-07-17", "黎小呱", "我以为我的男朋友会宽容我"),
        ("2026-07-17", "黎小呱", "只有愿不愿意"),
    ],
}


def load(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
    data = load(path)
    msgs = data["messages"]

    def day(m):
        return datetime.datetime.fromtimestamp(m["timestamp"]).strftime("%Y-%m-%d")

    idx = {}
    for i, m in enumerate(msgs):
        idx.setdefault(day(m), []).append(m)

    for cat, sel in SELECTIONS.items():
        print(f"===== {cat} =====")
        for date, sender_kw, content_kw in sel:
            found = [
                m for m in idx.get(date, [])
                if m.get("accountName") and sender_kw in m["accountName"]
                and m.get("content") and content_kw in m["content"]
            ]
            if not found:
                print(f"  !! 未找到: {date} {sender_kw} {content_kw!r}")
                continue
            m = found[0]
            print(f"  {date} {datetime.datetime.fromtimestamp(m['timestamp']).strftime('%H:%M')} {m['accountName']}")
            print(f"    {m['content']!r}")


if __name__ == "__main__":
    main()
