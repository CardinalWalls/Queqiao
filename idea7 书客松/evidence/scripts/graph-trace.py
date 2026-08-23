#!/usr/bin/env python3
"""
图查询：派生链追踪（JSON 图可维护性证据）

从任一节点出发，沿 derives-from 边双向追踪：
  sidewrite → interpretation → material（回溯） 或 material → ... → sidewrite（前推）

用法：python3 graph-trace.py [startId]
不带参数：列出所有 sidewrite 节点并回溯它们的完整派生链。
"""
import json, os, sys

WS = "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
G = os.path.join(WS, "idea7-data/db/graph/nodes.json")


def main():
    d = json.load(open(G, encoding="utf-8"))
    nodes = {n["id"]: n for n in d["nodes"]}
    edges = d["edges"]

    def trace_back(sid, depth=0):
        label = nodes.get(sid, {}).get("label", sid)
        kind = nodes.get(sid, {}).get("kind", "?")
        print("  " * depth + f"[{kind}] {sid} — {label[:50]}")
        for e in edges:
            if e["from"] == sid and e["relation"] == "derives-from":
                trace_back(e["to"], depth + 1)

    arg = sys.argv[1] if len(sys.argv) > 1 else ""
    starts = [arg] if arg else [n["id"] for n in d["nodes"] if n.get("kind") == "sidewrite"]
    if not starts:
        print("（无 sidewrite 节点）")
        return
    for sid in starts:
        print(f"=== 从「{nodes.get(sid,{}).get('label','')[:30]}」回溯 ===")
        trace_back(sid)
        print()


if __name__ == "__main__":
    main()
