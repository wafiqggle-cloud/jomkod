"""Inline data + app into one self-contained index.html. --pyodide URL swaps the CDN (local tests)."""
import sys, pathlib
src = pathlib.Path(__file__).parent / "src"
out = pathlib.Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else pathlib.Path(__file__).parent / "dist" / "index.html"
html = (src / "shell.html").read_text()
data = "\n".join((src / f).read_text() for f in ["data1.js", "data2.js", "data3.js", "data4.js"])
app = (src / "app.js").read_text()
if "--pyodide" in sys.argv:
    app = app.replace("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/", sys.argv[sys.argv.index("--pyodide") + 1])
assert "</script" not in data + app, "a closing script tag would end the inline script early"
html = html.replace("/*DATA*/", data).replace("/*APP*/", app)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html)
print(out, f"{len(html.encode())/1024:.0f} KB")
