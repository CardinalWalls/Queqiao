#!/usr/bin/env python3
"""
PPT 渲染器（render-ppt.py）

从 idea7-data/ppt/ppt-pages.json（唯一文档源，10 页六问字段）渲染
idea7 书客松/ppt-build/1001-goodnights-8min.html（完整 HTML PPT）。

纪律：
- HTML 只从 ppt-pages.json 渲染，不手改 HTML；改内容 = 改文档 → 重渲染。
- 渲染后必须跑 validate-ppt.py 把关（设计系统/侧写合规/主视觉）。
- 版式遵循 PPT-DESIGN-SYSTEM.md（深色学术底 + 金色强调 + 五列表格 + 双词云）。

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
  .slide{position:absolute;inset:0;display:none;flex-direction:column;padding:64px 80px;overflow:hidden}
  .slide.active{display:flex}
  .counter{position:absolute;top:30px;right:80px;font-size:13px;color:var(--dim);font-family:ui-monospace,monospace}
  .arrow{position:absolute;bottom:26px;right:80px;font-size:14px;color:var(--dim);letter-spacing:.08em}
  .hd{display:flex;align-items:center;gap:16px;margin-bottom:28px}
  .hd .logo{width:40px;height:40px;object-fit:contain}
  .hd .brand{font-size:18px;font-weight:700;color:var(--gold);letter-spacing:.14em}
  .hd .eyebrow{font-size:15px;font-weight:700;color:var(--gold);letter-spacing:.18em;margin-left:14px;text-transform:uppercase}
  .hd .data-block{margin-left:auto;text-align:right;border:1px solid var(--line);border-radius:8px;padding:8px 16px;background:var(--panel)}
  .hd .data-block .d1{font-size:12px;font-weight:700;color:var(--cream);letter-spacing:.08em}
  .hd .data-block .d2{font-size:11px;color:var(--soft);margin-top:2px}
  h2{font-size:30px;font-weight:800;color:var(--cream)}
  .sub{font-size:15px;color:var(--soft);margin-top:8px}
  .core{margin-top:22px;font-size:19px;color:var(--cream);line-height:1.7;max-width:30em}
  .core b{color:var(--gold)}
  .ev{margin-top:auto;padding-top:20px;font-size:11px;color:var(--dim)}
  .cover{background:var(--bg)}
  .cover .inner{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:64px}
  .cover .bridge{width:min(44vh,520px);height:min(44vh,520px);border-radius:16px;object-fit:cover;border:1px solid rgba(243,181,106,.35)}
  .cover h1{font-size:56px;font-weight:900;margin-top:28px;color:#fff}
  .cover .sub{color:var(--gold);font-size:21px;margin-top:12px;font-weight:600}
  .cover .speaker{margin-top:26px;padding-top:14px;border-top:1px solid rgba(243,181,106,.3);color:rgba(255,255,255,.9);font-size:15px}
  .cover .meta{margin-top:6px;font-size:12px;color:rgba(255,255,255,.55)}
  .tbl25{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:14px}
  .tbl25 thead th{background:var(--panel);color:var(--cream);font-weight:700;font-size:11.5px;padding:8px 10px;text-align:left;border-bottom:2px solid var(--gold)}
  .tbl25 tbody td{padding:7px 10px;border-bottom:1px solid var(--line);color:var(--soft);vertical-align:top;line-height:1.35}
  .p2-lower{display:grid;grid-template-columns:1.25fr 1fr;gap:34px;margin-top:18px;align-items:start}
  .fris{display:flex;flex-direction:column;gap:14px}
  .fri-col{border-left:1px solid var(--line);padding-left:16px}
  .fri-h{font-size:11.5px;font-weight:700;color:var(--gold);letter-spacing:.12em}
  .fri-q{font-size:14px;font-weight:700;color:var(--cream);line-height:1.4;margin-top:8px}
  .fri-root{font-size:11.5px;color:var(--soft);line-height:1.45;margin-top:8px}
  .fri-insight{font-size:15px;font-weight:800;color:var(--gold);line-height:1.4;margin-top:10px}
  .wc-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center;margin-top:10px}
  .wc-box{background:var(--fog);border:1px solid var(--line);border-radius:10px;padding:8px 10px;text-align:center}
  .wc-box img{width:100%;height:auto;object-fit:contain;display:block}
  .wc-cap{font-size:10.5px;color:#1F2A38;font-weight:700;letter-spacing:.08em;margin-top:6px}
  .loop{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:26px;flex-wrap:wrap}
  .loop .node{border:1.5px solid var(--gold);background:var(--panel);border-radius:12px;padding:16px 20px;text-align:center;min-width:130px}
  .loop .node .n{font-size:12px;color:var(--gold);font-weight:700;letter-spacing:.08em}
  .loop .node .d{font-size:14px;font-weight:700;color:var(--cream);margin-top:6px}
  .loop .node .p{font-size:10px;color:var(--soft);margin-top:8px;font-family:ui-monospace,monospace}
  .loop .sep{color:var(--gold);font-weight:900;font-size:20px}
  .loop .back{flex-basis:100%;text-align:center;color:var(--gold);font-size:13px;margin-top:8px;letter-spacing:.12em}
  .cap{font-size:10.5px;color:var(--quiet);margin-top:6px}
"""


def page_to_slide(p, idx, total):
    """渲染一页；p1 为封面特例。"""
    pid = p["id"]
    title = p.get("title", "")
    core = p.get("core", "")
    content = p.get("content", "")
    evidence = p.get("evidence", "")
    if pid == "p1":
        return f"""
  <!-- P1 封面 -->
  <section class="slide cover {'active' if idx == 0 else ''}">
    <img class="logo" src="media/logo.png" alt="logo" style="position:absolute;top:34px;left:64px;width:50px;height:50px">
    <div class="inner">
      <img class="bridge" src="media/cover-original.png" alt="鹊桥">
      <h1>《一千零一个晚安》</h1>
      <div class="sub">让时差变成一种呼吸</div>
      <div class="core">{content}</div>
      <div class="speaker">主讲 · 项目负责人</div>
      <div class="meta">2026 年 8 月 23 日 · 书客松路演</div>
    </div>
  </section>"""
    # 通用页
    ev_line = f"证据：{evidence}" if evidence else ""
    return f"""
  <!-- {pid.upper()} {title} -->
  <section class="slide {'active' if idx == 0 else ''}">
    <div class="hd">
      <img class="logo" src="media/logo.png" alt="logo">
      <span class="brand">鹊桥</span>
      <span class="eyebrow">{pid.upper()}</span>
      <div class="data-block"><div class="d1">1001 GOODNIGHTS</div><div class="d2">{pid.upper()} / {total:02d}</div></div>
    </div>
    <h2>{title}</h2>
    <div class="sub">{core}</div>
    <div class="core">{content}</div>
    <div class="ev">{ev_line}</div>
  </section>"""


def main():
    data = json.load(open(PAGES, encoding="utf-8"))
    pages = data["pages"]
    total = len(pages)
    slides = "\n".join(page_to_slide(p, i, total) for i, p in enumerate(pages))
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
