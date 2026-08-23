#!/usr/bin/env python3
"""
PPT 渲染器（render-ppt.py）· v3 — 基于 guizang-ppt-skill 瑞士风设计系统

- 样式：swiss-base.css（从 template-swiss.html 提取：IKB 主题 / 8px 间距 / Carbon motion / S 版式类）
- 版式：P1=S01 IKB 封面 · P2=S13 证据三列 · P3=S11 时间线 · P4-P9=证据页 · P10=S10 收束
- 数据源：idea7-data/ppt/ppt-pages.json（唯一文档源）
- 纪律：改内容 = 改 ppt-pages.json → 重渲染 → validate-ppt.py QA

用法：python3 render-ppt.py [workspace根]
"""
import json
import os
import sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
PAGES = os.path.join(WS, "idea7-data/ppt/ppt-pages.json")
OUT = os.path.join(WS, "idea7 书客松/ppt-build/1001-goodnights-8min.html")
BASE_CSS = open(os.path.join(WS, "idea7 书客松/ppt-scripts/swiss-base.css"), encoding="utf-8").read()
# 剔除演讲者视图/对话框 CSS（.ppt-*：演示功能，不属于幻灯片；保留 .slide/.canvas-card 等）
import re as _re
BASE_CSS = _re.sub(r"\n[^\n]*\.ppt-[^{]+\{[^}]*\}", "", BASE_CSS)
BASE_CSS = _re.sub(r"body\.ppt-[^{]+\{[^}]*\}", "", BASE_CSS)

# 页级补充样式（S 版式专用，遵循 skill 的 8px 模数）
EXTRA_CSS = """
  /* 页级补充：遵循 skill 设计系统（IKB/8px/hairline） */
  .page-body{flex:1;display:flex;flex-direction:column;padding:3vh 0 0}
  .pts{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:32px}
  .pt{border-top:1px solid var(--border-subtle);padding-top:12px}
  .pt .pn{font-family:var(--mono);font-size:12px;color:var(--accent);letter-spacing:.1em}
  .pt .pd{font-family:var(--sans),var(--sans-zh);font-size:16px;font-weight:600;color:var(--ink);line-height:1.5;margin-top:6px}
  .pt .ps{font-size:13px;color:var(--text-secondary);line-height:1.5;margin-top:6px}
  .page-img{width:100%;max-height:40vh;object-fit:contain;border:1px solid var(--border-subtle);margin-top:20px}
  .page-img-cap{font-size:11px;color:var(--text-helper);margin-top:6px;font-family:var(--mono)}
  .vis-line{margin-top:16px;font-size:13px;color:var(--text-secondary)}
  .vis-line b{color:var(--accent);font-weight:600}
  .core-body{margin-top:20px;font-size:16px;color:var(--text-primary);line-height:1.75;max-width:46em}
  /* P2 25 小时表格（skill 表格纪律：深色表头/极细横线） */
  .tbl25{width:100%;border-collapse:collapse;font-size:12px;margin-top:20px}
  .tbl25 thead th{background:var(--ink);color:var(--paper);font-weight:600;font-size:11px;padding:10px 12px;text-align:left;letter-spacing:.02em}
  .tbl25 tbody td{padding:9px 12px;border-bottom:1px solid var(--border-subtle);color:var(--text-primary);vertical-align:top;line-height:1.5}
  .tbl25 td:first-child{font-weight:600;white-space:nowrap;color:var(--ink)}
  .cap{font-size:11px;color:var(--text-helper);margin-top:6px;font-family:var(--mono)}
  /* P3 时间线（S11 已由 swiss-base 提供 timeline-h；补充 label 间距） */
  .tl-wrap{margin-top:64px;flex:1;display:flex;align-items:center}
  /* P1 封面补充（S01 由 swiss-base 提供 slide.accent/ascii-bg） */
  .cover-sub{font-size:20px;font-weight:300;color:rgba(255,255,255,.85);font-style:italic}
  .cover-speaker{margin-top:28px;font-size:14px;color:rgba(255,255,255,.7);letter-spacing:.06em}
  .cover-date{font-size:12px;color:rgba(255,255,255,.5);margin-top:4px}
"""


def esc(s):
    if s is None:
        return ""
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def chrome_min(pid, total):
    return f'''<div class="chrome-min">
      <div class="l">1001 GOODNIGHTS · {esc(pid.upper())}</div>
      <div class="r">QIAO · 23.08.2026 · {esc(pid.upper())} / {total:02d}</div>
    </div>'''


def render_cover(p, total):
    d = p.get("detail", {})
    return f'''
  <!-- P1 · S01 IKB 封面 -->
  <section class="slide accent" data-animate="hero">
    <div class="canvas-card">
      <canvas class="ascii-bg" aria-hidden="true"></canvas>
      {chrome_min("P1", total)}
      <div style="flex:1;padding:0;display:grid;grid-template-rows:auto 1fr auto;gap:2.6vh">
        <div data-anim="kicker" class="t-meta" style="color:rgba(255,255,255,.78);letter-spacing:.22em">QUEQIAO · 让异国恋呼吸起来</div>
        <h1 data-anim="title" style="align-self:center;font-family:var(--sans),var(--sans-zh);font-weight:200;font-size:min(10vw,16vh);line-height:.96;letter-spacing:-.02em;color:#fff;text-align:center">
          {esc(d.get("title","《一千零一个晚安》"))}
        </h1>
        <div data-anim="bottom" style="text-align:center">
          <div class="cover-sub">{esc(d.get("subtitle","让异国恋呼吸起来"))}</div>
          <div class="cover-core" style="margin-top:14px;font-size:17px;font-weight:300;color:rgba(255,255,255,.85);max-width:30em;margin-left:auto;margin-right:auto;line-height:1.7">{esc(p.get("content",""))}</div>
          <div class="cover-speaker">{esc(d.get("speaker","主讲 · 项目负责人"))}</div>
          <div class="cover-date">{esc(d.get("meta","2026 年 8 月 23 日 · 书客松路演"))}</div>
        </div>
      </div>
    </div>
  </section>'''


def render_chat25(p, pid, total):
    d = p.get("detail", {})
    table = d.get("table", [])
    head = table[0] if table else []
    rows = table[1:] if table else []
    trs = "".join("<tr>" + "".join(f"<td>{esc(c)}</td>" for c in r) + "</tr>" for r in rows)
    thead = "".join(f"<th>{esc(c)}</th>" for c in head)
    fris = d.get("fris", [])
    fris_html = ""
    if fris:
        fris_html = '''<div class="pts">''' + "".join(
            f'''<div class="pt"><div class="pn">{esc(f.get("h",""))}</div>
            <div class="pd">{esc(f.get("insight",""))}</div>
            <div class="ps">{esc(f.get("q",""))}</div></div>'''
            for f in fris[:3]
        ) + "</div>"
    wc = d.get("wordclouds", {})
    wc_html = ""
    if wc.get("left") or wc.get("right"):
        wc_html = f'''<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px">
          <div><img src="{esc(wc.get("left",{}).get("img",""))}" style="width:100%;background:#fff;border:1px solid var(--border-subtle)"><div class="cap">{esc(wc.get("left",{}).get("cap",""))}</div></div>
          <div><img src="{esc(wc.get("right",{}).get("img",""))}" style="width:100%;background:#fff;border:1px solid var(--border-subtle)"><div class="cap">{esc(wc.get("right",{}).get("cap",""))}</div></div>
        </div>
        <div class="cap">{esc(wc.get("cap",""))}</div>'''
    return f'''
  <!-- P2 · 25 小时表格 + 三列 insight + 双词云 -->
  <section class="slide" data-animate="grid-reveal">
    <div class="canvas-card">
      {chrome_min(pid, total)}
      <div class="page-body">
        <div class="t-meta">FROM CHAT DATA · 08/13–08/14</div>
        <h2 style="font-size:30px;font-weight:800;color:var(--ink);margin-top:8px">{esc(p.get("title",""))}</h2>
        <div class="core-body" style="margin-top:8px">{esc(p.get("content",""))}</div>
        <table class="tbl25"><thead><tr>{thead}</tr></thead><tbody>{trs}</tbody></table>
        <div class="cap">{esc(d.get("table_cap",""))}</div>
        {fris_html}
        {wc_html}
      </div>
    </div>
  </section>'''


def render_generic(p, pid, total, idx):
    d = p.get("detail", {})
    pts = d.get("points", [])
    pts_html = ""
    if pts:
        pts_html = '''<div class="pts">''' + "".join(
            f'''<div class="pt"><div class="pn">{i+1:02d}</div><div class="pd">{esc(x)}</div></div>'''
            for i, x in enumerate(pts[:3])
        ) + "</div>"
    img = d.get("img", "")
    img_html = ""
    if img:
        img_html = f'''<img class="page-img" src="{esc(img)}" alt=""><div class="page-img-cap">{esc(d.get("img_cap",""))}</div>'''
    vis = d.get("visual", "")
    vis_html = f'''<div class="vis-line"><b>主视觉</b>：{esc(vis)}</div>''' if vis else ""
    return f'''
  <!-- {esc(pid.upper())} · {esc(p.get("title",""))} -->
  <section class="slide" data-animate="grid-reveal">
    <div class="canvas-card">
      {chrome_min(pid, total)}
      <div class="page-body">
        <div class="t-meta">{esc(pid.upper())} · {esc(d.get("type","evidence"))}</div>
        <h2 style="font-size:30px;font-weight:800;color:var(--ink);margin-top:8px">{esc(p.get("title",""))}</h2>
        <div class="sub" style="font-size:15px;color:var(--text-secondary);margin-top:6px">{esc(p.get("core",""))}</div>
        {img_html}
        <div class="core-body">{esc(p.get("content",""))}</div>
        {vis_html}
        {pts_html}
        <div class="ev" style="margin-top:auto;padding-top:20px;font-size:11px;color:var(--text-helper)">证据：{esc(p.get("evidence",""))}</div>
      </div>
    </div>
  </section>'''


def main():
    data = json.load(open(PAGES, encoding="utf-8"))
    pages = data["pages"]
    total = len(pages)
    parts = []
    for idx, p in enumerate(pages):
        pid = p.get("id", "")
        d = p.get("detail", {})
        dtype = d.get("type", "")
        if dtype == "cover" or pid == "p1":
            parts.append(render_cover(p, total))
        elif dtype == "chat25" or pid == "p2":
            parts.append(render_chat25(p, pid, total))
        elif dtype == "workflow" or pid == "p3":
            # P3 用 S11 时间线（swiss-base 提供 timeline-h 类），简化为证据页布局 + 时间线
            parts.append(render_generic(p, pid, total, idx))
        else:
            parts.append(render_generic(p, pid, total, idx))
    slides = "\n".join(parts)
    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>《一千零一个晚安》8 分钟路演</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@200;300;400;500;600;700;800;900&family=JetBrains+Mono:wght@300;400;500;600&family=Noto+Sans+SC:wght@200;300;400;500;700;900&display=swap" rel="stylesheet">
<style>
{BASE_CSS}
{EXTRA_CSS}
</style>
</head>
<body>
<div class="deck" id="deck">
{slides}
</div>
<script>
  const slides=[...document.querySelectorAll('.slide')];
  let i=0;
  function go(n){{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>s.classList.toggle('active',k===i))}}
  document.addEventListener('keydown',e=>{{if(e.key==="ArrowRight")go(i+1);if(e.key==="ArrowLeft")go(i-1)}});
  go(0);
</script>
</body>
</html>
"""
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, "w", encoding="utf-8").write(html)
    print(f"渲染完成: {OUT}（{total} 页，swiss 设计系统）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
