#!/usr/bin/env python3
"""
全书页面清单渲染器：从 book-spec.json（规格 Schema）+ pages-content.json（内容）渲染 book-pages-overview.html。
规则：规格 = 字段含义（灰小字）；内容 = 字段值；空值 = 缺口（红字）；有值必有 source（灰小字）。
HTML 只从这里渲染，不手改。
"""
import json, html, os, sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
SPEC = os.path.join(WS, "idea7-data/db/schema/book-spec.json")
CONTENT = os.path.join(WS, "idea7-data/pages-content.json")
OUT = os.path.join(WS, "idea7-data/pages/book-pages-overview.html")

spec = json.load(open(SPEC, encoding="utf-8"))
content = json.load(open(CONTENT, encoding="utf-8"))

CSS = """
  :root { --ink:#1a1a1a; --mut:#9a9a9a; --line:#e8e4de; --bg:#faf8f5; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family: ui-serif, Georgia, "Songti SC", "Noto Serif SC", serif; background:var(--bg); color:var(--ink); line-height:1.8; }
  main { max-width:820px; margin:0 auto; padding:40px 40px 80px; }
  h1 { font-size:24px; margin-bottom:4px; }
  .tag { font-size:12px; color:var(--mut); margin-bottom:26px; }
  section { border-top:1px solid var(--line); padding:18px 0 4px; }
  h2 { font-size:19px; margin-bottom:2px; }
  .purpose { font-size:13px; color:var(--mut); margin-bottom:10px; }
  .field { border-left:2px solid var(--line); padding:4px 0 4px 12px; margin:8px 0; }
  .fname { font-size:12px; color:var(--mut); letter-spacing:.06em; }
  .fval { font-size:16px; margin-top:2px; }
  .fnote { color:var(--mut); font-size:12px; }
  .gap { color:#b05a5a; font-size:13px; }
  .obj { font-size:13px; }
  li { font-size:14px; margin-bottom:3px; }
  ul { padding-left:1.1em; margin-top:2px; }
"""


def esc(s):
    return html.escape(str(s), quote=False)


def render_value(v):
    if v is None:
        return None
    if isinstance(v, dict):
        inner = " ｜ ".join(f"{k}: {esc(x)}" for k, x in v.items())
        return f'<span class="obj">{inner}</span>'
    if isinstance(v, list):
        items = "".join(f"<li>{esc(x) if isinstance(x, str) else render_value(x)}</li>" for x in v)
        return f"<ul>{items}</ul>"
    return esc(v)


def render_field(page_id, fname, fdef, field):
    v = field.get("value")
    meaning = fdef.get("meaning", "")
    has_value = v not in (None, [], "")
    val_html = render_value(v)
    src = field.get("source")
    note = field.get("note")
    parts = [f'<div class="field">']
    parts.append(f'<div class="fname">{esc(fname)} <span class="fnote">— {esc(meaning)}</span></div>')
    if has_value:
        parts.append(f'<div class="fval">{val_html}</div>')
        if src:
            parts.append(f'<div class="fnote">source: {esc(src)[:120]}</div>')
    else:
        parts.append(f'<div class="gap">〔缺口〕{esc(note or "待输入")}</div>')
    if note and has_value:
        parts.append(f'<div class="fnote">注：{esc(note)}</div>')
    parts.append("</div>")
    return "".join(parts)


def main():
    sections = []
    seq = spec["book"]["sequence"]
    seq_labels = {"cover": "封面", "flyleaf": "扉页（=我们 · 仪表盘）", "tonight": "今晚（状态对齐）", "timeline": "时间轴", "topics": "话题", "units": "单元页（一晚一页）", "help": "Help（书最后一页）"}
    for i, pid in enumerate(seq, 1):
        page_spec = spec["pages"].get(pid, {})
        page_content = content.get(pid, {})
        fields = "".join(render_field(pid, fname, fdef, page_content.get(fname, {}))
                         for fname, fdef in page_spec.get("fields", {}).items())
        sections.append(f'<section><h2>{i} · {esc(seq_labels.get(pid, pid))}</h2>'
                        f'<div class="purpose">{esc(page_spec.get("purpose", ""))}</div>{fields}</section>')
    body = f"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>《一千零一个晚安》· 全书页面清单（Schema 渲染）</title><style>{CSS}</style></head><body><main>
<h1>全书页面清单（规格 Schema → 内容 → 预览）</h1>
<p class="tag">由 validate-book-spec 的同一数据渲染：字段 = 语义化含义（灰小字）｜红字 = 缺口（待输入）｜source 必带。HTML 不手改，只从这里渲染。</p>
{''.join(sections)}
</main></body></html>"""
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(body)
    print("rendered:", OUT)


if __name__ == "__main__":
    main()
