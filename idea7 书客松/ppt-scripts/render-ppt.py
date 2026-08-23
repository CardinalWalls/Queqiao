#!/usr/bin/env python3
"""
PPT 渲染器（render-ppt.py）· v2

从 idea7-data/ppt/ppt-pages.json（唯一文档源，10 页六问字段 + detail 精细版式）
渲染 idea7 书客松/ppt-build/1001-goodnights-8min.html。

版式（遵循 PPT-DESIGN-SYSTEM.md）：
- P1 封面：鹊桥原图 + 标题《一千零一个晚安》+ 副标题 + 演讲人/日期
- P2 聊天数据：25 小时五列表格 + FRICTION/ROOT/INSIGHT 三列（左）+ 双词云（右）
- P3 Workflow：Entry to Entry 闭环图（每站标真实产物）
- P4–P10 通用页：标题 + 核心判断 + 内容 + 证据

纪律：改内容 = 改 ppt-pages.json → 重渲染 → validate-ppt.py QA。

用法：python3 render-ppt.py [workspace根]
"""
import json
import os
import sys

WS = sys.argv[1] if len(sys.argv) > 1 else "/Users/yetian/Desktop/demo and hackthon/异国恋 鹊桥 personal agent"
PAGES = os.path.join(WS, "idea7-data/ppt/ppt-pages.json")
OUT = os.path.join(WS, "idea7 书客松/ppt-build/1001-goodnights-8min.html")

CSS = """
  :root{
    --bg:#07152B; --panel:#0B1D36; --panel-2:#0F1B2E; --cream:#E4D8C0;
    --gold:#F3B56A; --blue:#5872A6; --teal:#236B7A; --coral:#D15F55;
    --soft:#AEB9C7; --dim:#8796AA; --line:#1B3552; --fog:#C2D1DA;
    --green:#70A99C; --yellow:#E9C85F; --quiet:#6E7F94;
    --sans:"Inter","PingFang SC","Noto Sans SC","Helvetica Neue",sans-serif;
  }
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{height:100%;background:var(--bg);color:var(--cream);font-family:var(--sans)}
  .deck{height:100vh;overflow:hidden;position:relative}
  .slide{position:absolute;inset:0;display:none;flex-direction:column;padding:56px 72px;overflow:hidden}
  .slide.active{display:flex}
  .counter{position:absolute;top:28px;right:72px;font-size:13px;color:var(--dim);font-family:ui-monospace,monospace}
  .arrow{position:absolute;bottom:24px;right:72px;font-size:14px;color:var(--dim);letter-spacing:.08em}
  .hd{display:flex;align-items:center;gap:14px;margin-bottom:24px}
  .hd .logo{width:38px;height:38px;object-fit:contain}
  .hd .brand{font-size:17px;font-weight:700;color:var(--gold);letter-spacing:.14em}
  .hd .eyebrow{font-size:14px;font-weight:700;color:var(--gold);letter-spacing:.16em;margin-left:12px;text-transform:uppercase}
  .hd .data-block{margin-left:auto;text-align:right;border:1px solid var(--line);border-radius:8px;padding:7px 14px;background:var(--panel)}
  .hd .data-block .d1{font-size:11.5px;font-weight:700;color:var(--cream);letter-spacing:.08em}
  .hd .data-block .d2{font-size:10.5px;color:var(--soft);margin-top:2px}
  h2{font-size:29px;font-weight:800;color:var(--cream)}
  .sub{font-size:15px;color:var(--soft);margin-top:8px}
  .core{margin-top:20px;font-size:18px;color:var(--cream);line-height:1.7;max-width:30em}
  .core b{color:var(--gold)}
  .ev{margin-top:auto;padding-top:18px;font-size:11px;color:var(--dim)}
  /* 封面 */
  .cover{background:var(--bg)}
  .cover .inner{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:56px}
  .cover .logo{position:absolute;top:32px;left:64px;width:48px;height:48px}
  .cover .bridge{width:min(42vh,500px);height:min(42vh,500px);border-radius:16px;object-fit:cover;border:1px solid rgba(243,181,106,.35)}
  .cover h1{font-size:54px;font-weight:900;margin-top:26px;color:#fff}
  .cover .sub{color:var(--gold);font-size:21px;margin-top:12px;font-weight:600}
  .cover .core{color:rgba(255,255,255,.88);font-size:18px;margin-top:16px;max-width:30em;line-height:1.7}
  .cover .speaker{margin-top:24px;padding-top:14px;border-top:1px solid rgba(243,181,106,.3);color:rgba(255,255,255,.9);font-size:15px}
  .cover .meta{margin-top:6px;font-size:12px;color:rgba(255,255,255,.55)}
  /* P2 表格 + 三列 + 双词云 */
  .tbl25{width:100%;border-collapse:collapse;font-size:11px;margin-top:12px}
  .tbl25 thead th{background:var(--panel);color:var(--cream);font-weight:700;font-size:11px;padding:7px 9px;text-align:left;border-bottom:2px solid var(--gold)}
  .tbl25 tbody td{padding:6px 9px;border-bottom:1px solid var(--line);color:var(--soft);vertical-align:top;line-height:1.3}
  .tbl25 td:first-child{color:var(--cream);font-weight:600;white-space:nowrap}
  .cap{font-size:10.5px;color:var(--quiet);margin-top:5px}
  .p2-lower{display:grid;grid-template-columns:1.2fr 1fr;gap:30px;margin-top:16px;align-items:start}
  .fris{display:flex;flex-direction:column;gap:12px}
  .fri-col{border-left:1px solid var(--line);padding-left:14px}
  .fri-h{font-size:11px;font-weight:700;color:var(--gold);letter-spacing:.12em}
  .fri-q{font-size:13.5px;font-weight:700;color:var(--cream);line-height:1.4;margin-top:7px}
  .fri-root{font-size:11px;color:var(--soft);line-height:1.45;margin-top:7px}
  .fri-insight{font-size:14.5px;font-weight:800;color:var(--gold);line-height:1.4;margin-top:9px}
  .wc-side{display:flex;flex-direction:column}
  .wc-label{font-size:11px;font-weight:700;color:var(--dim);letter-spacing:.06em;margin-bottom:7px}
  .wc-pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}
  .wc-box{background:var(--fog);border:1px solid var(--line);border-radius:9px;padding:7px 9px;text-align:center}
  .wc-box img{width:100%;height:auto;object-fit:contain;display:block}
  .wc-cap{font-size:10px;color:#1F2A38;font-weight:700;letter-spacing:.07em;margin-top:5px}
  /* P3 闭环 · S14 Loop Diagram（guizang-ppt-skill 瑞士风）
     左 4 步编号台阶 + 右 SVG 同心圆环 + 中央 LOOP */
  .loop-wrap{display:grid;grid-template-columns:1fr 1.35fr;gap:48px;margin-top:28px;align-items:center}
  .loop-steps{display:flex;flex-direction:column;gap:14px}
  .loop-step{display:grid;grid-template-columns:44px 1fr;gap:14px;align-items:start;padding:14px 16px;background:var(--panel);border-left:3px solid var(--gold)}
  .loop-step .num{font-size:22px;font-weight:200;color:var(--gold);letter-spacing:.04em;line-height:1}
  .loop-step .d{font-size:14.5px;font-weight:700;color:var(--cream);line-height:1.35}
  .loop-step .p{font-size:10.5px;color:var(--soft);margin-top:6px;font-family:ui-monospace,monospace;letter-spacing:.02em}
  .loop-svg{width:100%;max-width:460px;justify-self:center}
  .loop-core{margin-top:26px;font-size:19px;color:var(--cream);line-height:1.7;text-align:center}
  .loop-core b{color:var(--gold)}
"""


def esc(s):
    if s is None:
        return ""
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def render_cover(p):
    d = p.get("detail", {})
    return f"""
  <!-- P1 封面 -->
  <section class="slide cover active">
    <img class="logo" src="media/logo.png" alt="logo">
    <div class="inner">
      <img class="bridge" src="{esc(d.get('img','media/cover-original.png'))}" alt="鹊桥">
      <h1>{esc(d.get('title', p.get('title','')))}</h1>
      <div class="sub">{esc(d.get('subtitle',''))}</div>
      <div class="core">{esc(p.get('content',''))}</div>
      <div class="speaker">{esc(d.get('speaker','主讲 · 项目负责人'))}</div>
      <div class="meta">{esc(d.get('meta',''))}</div>
    </div>
  </section>"""


def render_chat25(p, pid, total):
    d = p.get("detail", {})
    table = d.get("table", [])
    head = table[0] if table else []
    rows = table[1:] if table else []
    trs = "".join(
        "<tr>" + "".join(f"<td>{esc(c)}</td>" for c in r) + "</tr>" for r in rows
    )
    thead = "".join(f"<th>{esc(c)}</th>" for c in head)
    fris = d.get("fris", [])
    fris_html = "".join(
        f'<div class="fri-col"><div class="fri-h">{esc(f.get("h",""))}</div>'
        f'<div class="fri-q">{esc(f.get("q",""))}</div>'
        f'<div class="fri-root">{esc(f.get("root",""))}</div>'
        f'<div class="fri-insight">{esc(f.get("insight",""))}</div></div>'
        for f in fris
    )
    wc = d.get("wordclouds", {})
    wc_html = f"""
      <div class="wc-side">
        <div class="wc-label">{esc(wc.get('label',''))}</div>
        <div class="wc-pair">
          <div class="wc-box"><img src="{esc(wc.get('left',{}).get('img',''))}" alt=""><div class="wc-cap">{esc(wc.get('left',{}).get('cap',''))}</div></div>
          <div class="wc-box"><img src="{esc(wc.get('right',{}).get('img',''))}" alt=""><div class="wc-cap">{esc(wc.get('right',{}).get('cap',''))}</div></div>
        </div>
        <div class="cap">{esc(wc.get('cap',''))}</div>
      </div>"""
    return f"""
  <!-- P2 聊天数据：25 小时表格 + 三列 + 双词云 -->
  <section class="slide {'active' if False else ''}">
    <div class="hd">
      <img class="logo" src="media/logo.png" alt="logo">
      <span class="brand">鹊桥</span>
      <span class="eyebrow">{esc(pid.upper())} · CHAT DATA</span>
      <div class="data-block"><div class="d1">149 DAYS · 179 GOODNIGHTS</div><div class="d2">12,227 TEXTS · REAL EXPORT</div></div>
    </div>
    <h2>{esc(p.get('title',''))}</h2>
    <div class="sub">{esc(p.get('core',''))}</div>
    <table class="tbl25"><thead><tr>{thead}</tr></thead><tbody>{trs}</tbody></table>
    <div class="cap">{esc(d.get('table_cap',''))}</div>
    <div class="p2-lower">
      <div class="fris">{fris_html}</div>
      {wc_html}
    </div>
    <div class="ev">证据：{esc(p.get('evidence',''))}</div>
  </section>"""


def render_workflow(p, pid, total):
    d = p.get("detail", {})
    loop = d.get("loop", [])
    # 左侧 4 步编号台阶（S14：顶对齐编号步骤）
    steps = ""
    for i, n in enumerate(loop, 1):
        steps += (
            f'<div class="loop-step"><div class="num">{i:02d}</div>'
            f'<div><div class="d">{esc(n.get("d",""))}</div>'
            f'<div class="p">{esc(n.get("p",""))}</div></div></div>'
        )
    # 右侧 SVG 同心圆环（S14：4 节点时钟序 + 中心 LOOP）
    svg = f'''
      <svg class="loop-svg" viewBox="0 0 460 460" aria-label="闭环示意图">
        <defs>
          <marker id="arrH" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill="#F3B56A"/>
          </marker>
        </defs>
        <circle cx="230" cy="230" r="185" fill="none" stroke="rgba(243,181,106,.25)" stroke-width="1.2"/>
        <path d="M 230 45 A 185 185 0 0 1 415 230" fill="none" stroke="#F3B56A" stroke-width="1.3" marker-end="url(#arrH)"/>
        <path d="M 415 230 A 185 185 0 0 1 230 415" fill="none" stroke="#F3B56A" stroke-width="1.3" marker-end="url(#arrH)"/>
        <path d="M 230 415 A 185 185 0 0 1 45 230" fill="none" stroke="#F3B56A" stroke-width="1.3" marker-end="url(#arrH)"/>
        <path d="M 45 230 A 185 185 0 0 1 230 45" fill="none" stroke="#F3B56A" stroke-width="1.3" marker-end="url(#arrH)"/>
        <g fill="#0B1D36" stroke="#F3B56A" stroke-width="1.5">
          <rect x="196" y="11" width="68" height="68" rx="4"/>
          <rect x="381" y="196" width="68" height="68" rx="4"/>
          <rect x="196" y="381" width="68" height="68" rx="4"/>
          <rect x="11" y="196" width="68" height="68" rx="4"/>
        </g>
        <g fill="#F3B56A" font-family="Inter, sans-serif" font-size="17" font-weight="700" text-anchor="middle">
          <text x="230" y="52">01</text>
          <text x="415" y="237">02</text>
          <text x="230" y="422">03</text>
          <text x="45" y="237">04</text>
        </g>
        <text x="230" y="210" text-anchor="middle" fill="#E4D8C0" font-family="Inter, sans-serif" font-size="40" font-weight="800" letter-spacing="4">LOOP</text>
        <text x="230" y="250" text-anchor="middle" fill="#8796AA" font-family="Inter, sans-serif" font-size="13">每晚一次 · 一夜一夜</text>
      </svg>'''
    return f"""
  <!-- P3 Workflow · S14 Loop Diagram -->
  <section class="slide">
    <div class="hd">
      <img class="logo" src="media/logo.png" alt="logo">
      <span class="brand">鹊桥</span>
      <span class="eyebrow">WORKFLOW</span>
      <div class="data-block"><div class="d1">ENTRY REGENERATES ENTRY</div><div class="d2">一次解释 \u2192 两个人的资产</div></div>
    </div>
    <h2>{esc(d.get('title', p.get('title','')))}</h2>
    <div class="sub">{esc(d.get('sub',''))}</div>
    <div class="loop-wrap">
      <div class="loop-steps">{steps}</div>
      {svg}
    </div>
    <div class="loop-core">{esc(d.get('core',''))}</div>
    <div class="ev">证据：{esc(p.get('evidence',''))}</div>
  </section>"""


def render_generic(p, pid, total, idx):
    return f"""
  <!-- {esc(pid.upper())} {esc(p.get('title',''))} -->
  <section class="slide">
    <div class="hd">
      <img class="logo" src="media/logo.png" alt="logo">
      <span class="brand">鹊桥</span>
      <span class="eyebrow">{esc(pid.upper())}</span>
      <div class="data-block"><div class="d1">1001 GOODNIGHTS</div><div class="d2">{esc(pid.upper())} / {total:02d}</div></div>
    </div>
    <h2>{esc(p.get('title',''))}</h2>
    <div class="sub">{esc(p.get('core',''))}</div>
    <div class="core">{esc(p.get('content',''))}</div>
    <div class="ev">证据：{esc(p.get('evidence',''))}</div>
  </section>"""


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
            parts.append(render_cover(p))
        elif dtype == "chat25" or pid == "p2":
            parts.append(render_chat25(p, pid, total))
        elif dtype == "workflow" or pid == "p3":
            parts.append(render_workflow(p, pid, total))
        else:
            parts.append(render_generic(p, pid, total, idx))
    slides = "\n".join(parts)
    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>《一千零一个晚安》8 分钟路演</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&family=Noto+Sans+SC:wght@300;400;700;900&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
<div class="deck" id="deck">
{slides}
  <div class="counter" id="counter">1 / {total}</div>
  <div class="arrow">← → 翻页</div>
</div>
<script>
  const slides=[...document.querySelectorAll('.slide')];
  let i=0;
  function go(n){{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>s.classList.toggle('active',k===i));counter.textContent=(i+1)+' / '+slides.length}}
  document.addEventListener('keydown',e=>{{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)}});
  let x0=null;document.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{{passive:true}});
  document.addEventListener('touchend',e=>{{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)go(i+(dx<0?1:-1));x0=null}},{{passive:true}});
  go(0);
</script>
</body>
</html>
"""
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, "w", encoding="utf-8").write(html)
    print(f"渲染完成: {OUT}（{total} 页）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
