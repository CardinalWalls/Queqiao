#!/usr/bin/env python3
"""
E3.1 聊天记录统计脚本（可复现）

数据源：CipherTalk 导出的微信聊天记录 JSON
默认路径：~/Downloads/黎小呱(●´ε｀●)♡/黎小呱(●´ε｀●)♡.json
（原始 JSON 在工作区外，本脚本只读它，不复制媒体文件）

统计口径（写入 chat-stats.md 时必须与这里一致）：
- 天数 = 有消息的日期数（按本地时区把 timestamp 归到 YYYY-MM-DD）
- 晚安次数 = type==0（文本）且 content 含 "晚安" 的消息数
- 说晚安的日期数 = 上述消息覆盖的日期数
- 按发送者分解：总消息数 / 晚安数

用法：
    python3 chat-stats.py [json路径] [--json]
"""
import json
import sys
import os
import datetime
import collections

DEFAULT = os.path.expanduser("~/Downloads/黎小呱(●´ε｀●)♡/黎小呱(●´ε｀●)♡.json")


def load(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else DEFAULT
    as_json = "--json" in sys.argv[1:]
    data = load(path)
    msgs = data["messages"]

    def day_of(m):
        return datetime.datetime.fromtimestamp(m["timestamp"]).strftime("%Y-%m-%d")

    total = len(msgs)
    days = collections.Counter(day_of(m) for m in msgs)
    senders = collections.Counter(m.get("accountName") for m in msgs)

    wanan = [m for m in msgs if m.get("type") == 0 and m.get("content") and "晚安" in m["content"]]
    wanan_days = collections.Counter(day_of(m) for m in wanan)
    wanan_senders = collections.Counter(m.get("accountName") for m in wanan)

    result = {
        "meta": {"name": data.get("meta", {}).get("name"), "platform": data.get("meta", {}).get("platform")},
        "chatlab": data.get("chatlab", {}),
        "total_messages": total,
        "days_with_messages": len(days),
        "date_range": {"first": min(days), "last": max(days)},
        "messages_by_sender": dict(senders),
        "wanan_definition": 'type==0(文本) 且 content 含 "晚安"',
        "wanan_count": len(wanan),
        "wanan_days": len(wanan_days),
        "wanan_by_sender": dict(wanan_senders),
        "wanan_samples": [
            {
                "date": day_of(m),
                "sender": m.get("accountName"),
                "content": m["content"][:40],
            }
            for m in wanan[-5:]
        ],
    }

    if as_json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"联系人: {result['meta']['name']} ({result['meta']['platform']})")
        print(f"导出工具: CipherTalk chatlab v{result['chatlab'].get('version')}, 导出时间戳 {result['chatlab'].get('exportedAt')}")
        print(f"总消息数: {total}")
        print(f"覆盖天数(有消息的日期数): {len(days)}")
        print(f"日期范围: {min(days)} ~ {max(days)}")
        print(f"按发送者: {dict(senders)}")
        print(f"晚安次数({result['wanan_definition']}): {len(wanan)}")
        print(f"说晚安的日期数: {len(wanan_days)}")
        print(f"晚安按发送者: {dict(wanan_senders)}")
        print("最近 5 条晚安样例:")
        for s in result["wanan_samples"]:
            print(f"  {s['date']} {s['sender']} {s['content']!r}")


if __name__ == "__main__":
    main()
