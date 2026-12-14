"""JomKod: inline data + words + BM + app into dist2/index.html and copy Kiki's clips to dist2/assets.
--pyodide URL swaps the CDN, --test adds a hook the UI test reads, --out DIR picks the folder."""
import sys, shutil, pathlib
root = pathlib.Path(__file__).parent
arg = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
out = pathlib.Path(arg("--out") or root / "dist2")
html = (root / "src2" / "shell.html").read_text()
data = "\n".join((root / f).read_text() for f in ["src/data1.js", "src/data2.js", "src/data3.js", "src/data4.js", "src/data5.js", "src/extra.js", "src/routeqs.js", "src2/words.js", "src2/bm1.js", "src2/bm2.js", "src2/bm3.js"])
app = (root / "src2" / "app.js").read_text()
if arg("--pyodide"):
    app = app.replace("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/", arg("--pyodide"))
if "--test" in sys.argv:
    app = app.replace("booted = true;\n}", "booted = true;\nwindow.__jk = {ses: () => SES, lessonSteps, MODULES, S, orderOK, indep, lineInfo, sfx, SFX, audio: () => ({AC, master})};\n}")
    app = app.replace("const GATE = true;", "const GATE = false;")
    app = app.replace("const SEQ = true;", "const SEQ = false;")  # the UI test opens lessons out of order
    assert "__jk" in app
if "--localfonts" in sys.argv:  # test builds: same fonts, served from node_modules so the layout matches what Google serves
    import re as _re
    nm = pathlib.Path("/tmp/fonts/node_modules")
    (out / "fonts").mkdir(parents=True, exist_ok=True)
    for src, dst in [("@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2", "bric.woff2"), ("@fontsource/pixelify-sans/files/pixelify-sans-latin-500-normal.woff2", "px5.woff2"), ("@fontsource/pixelify-sans/files/pixelify-sans-latin-700-normal.woff2", "px7.woff2")]:
        shutil.copy(nm / src, out / "fonts" / dst)
    css = '<style>@font-face{font-family:"Bricolage Grotesque";src:url(fonts/bric.woff2);font-weight:200 800}@font-face{font-family:"Pixelify Sans";src:url(fonts/px5.woff2);font-weight:500}@font-face{font-family:"Pixelify Sans";src:url(fonts/px7.woff2);font-weight:700}</style>'
    html = _re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>', css, html)
assert "</script" not in data + app, "a closing script tag would end the inline script early"
html = html.replace("/*DATA*/", data).replace("/*APP*/", app)
(out / "assets").mkdir(parents=True, exist_ok=True)
(out / "index.html").write_text(html)
shutil.copy(root / "src2" / "kerjaya.html", out / "kerjaya.html")
for f in (root / "kiki" / "clips").iterdir():
    shutil.copy(f, out / "assets" / f.name)
(out / "manifest.webmanifest").write_text('{"name":"JomKod","short_name":"JomKod","start_url":"./","display":"browser","background_color":"#fff8e8","theme_color":"#26358f","icons":[{"src":"assets/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"assets/icon-512.png","sizes":"512x512","type":"image/png"}]}')
print(out / "index.html", f"{len(html.encode())/1024:.0f} KB")
