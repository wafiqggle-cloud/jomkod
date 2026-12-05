"""JomKod: inline data + words + BM + app into dist2/index.html and copy Kiki's clips to dist2/assets.
--pyodide URL swaps the CDN, --test adds a hook the UI test reads, --out DIR picks the folder."""
import sys, shutil, pathlib
root = pathlib.Path(__file__).parent
arg = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
out = pathlib.Path(arg("--out") or root / "dist2")
html = (root / "src2" / "shell.html").read_text()
data = "\n".join((root / f).read_text() for f in ["src/data1.js", "src/data2.js", "src/data3.js", "src/data4.js", "src2/words.js", "src2/bm1.js", "src2/bm2.js"])
app = (root / "src2" / "app.js").read_text()
if arg("--pyodide"):
    app = app.replace("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/", arg("--pyodide"))
if "--test" in sys.argv:
    app = app.replace("booted = true;\n}", "booted = true;\nwindow.__jk = {ses: () => SES, S, orderOK, indep, lineInfo, sfx, SFX, audio: () => ({AC, master})};\n}")
    assert "__jk" in app
assert "</script" not in data + app, "a closing script tag would end the inline script early"
html = html.replace("/*DATA*/", data).replace("/*APP*/", app)
(out / "assets").mkdir(parents=True, exist_ok=True)
(out / "index.html").write_text(html)
for f in (root / "kiki" / "clips").iterdir():
    shutil.copy(f, out / "assets" / f.name)
print(out / "index.html", f"{len(html.encode())/1024:.0f} KB")
