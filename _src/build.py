#!/usr/bin/env python3
"""Merge _src/* into a single self-contained index.html (images inlined)."""
import base64, pathlib, mimetypes, sys

src = pathlib.Path(__file__).resolve().parent
out = src.parent / "index.html"
assets = src.parent / "assets"
fallback = src.parent.parent / "delorsim-v3" / "assets" / "img"

def data_url(name):
    p = assets / name
    if not p.exists(): p = fallback / name
    if not p.exists():
        sys.exit("missing asset: %s" % p)
    mime = mimetypes.guess_type(str(p))[0] or "image/png"
    return "data:%s;base64,%s" % (mime, base64.b64encode(p.read_bytes()).decode("ascii"))

def read(name):
    return (src / name).read_text(encoding="utf-8")

css = read("style.css")
three = read("vendor/three.min.js")
assert "</script" not in three.lower(), "script terminator inside three"
js = "\n".join([read("data.js"), read("kpi.js"), read("themes.js"), read("views1.js"), read("views2.js"), read("views3.js"), read("home3d.js"), read("main.js")])
assert "</script" not in js.lower(), "script terminator inside JS"

js = js.replace("__IMG_LOGO__", data_url("brand-mark.png"))
js = js.replace("__IMG_LOGO_MARK__", data_url("brand-mark-white.png"))
js = js.replace("__IMG_XMAS__", data_url("cake-xmas.webp"))
js = js.replace("__IMG_STRAWBERRY__", data_url("cake-strawberry.webp"))
js = js.replace("__IMG_XMAS2__", data_url("cake-xmas-2.webp"))
assert "__IMG_" not in js, "unreplaced image placeholder"

html = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>德罗心「引爆台」· AI 市场增长工作台 V2</title>
<meta name="description" content="德罗心引爆台 V2 交互原型：6 个工作区、13 个主要页面；演示数据，非真实经营。">
<style>
%s
</style>
</head>
<body>
<div class="app" id="app">
  <aside class="side" id="sidebar"></aside>
  <div class="col">
    <header class="top" id="topbar"></header>
    <main class="main" id="main"><div class="view" id="view"></div></main>
  </div>
</div>
<div id="layer"></div>
<div id="toasts" aria-live="polite"></div>
<script>
/* three.js r149 (MIT) inlined for offline single-file use */
%s
</script>
<script>
%s
</script>
</body>
</html>
""" % (css, three, js)

out.write_text(html, encoding="utf-8")
print("wrote", out, len(html), "chars")
