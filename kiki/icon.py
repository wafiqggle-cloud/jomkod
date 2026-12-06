"""Home-screen icon: Kiki on the brand navy, written as icon.svg plus PNGs (180 apple-touch, 192/512 manifest)."""
import pathlib, re
src = (pathlib.Path(__file__).parent / "gen.py").read_text()
ns = {"__file__": str(pathlib.Path(__file__).parent / "gen.py")}
exec(src[:src.index("\ndef kiki(")], ns)  # sprite tables and helpers only; main() writes the video project
grid, BODY, EYES, MOUTHS, CHEEKS, LARM, RARM = (ns[k] for k in ["grid", "BODY", "EYES", "MOUTHS", "CHEEKS", "LARM", "RARM"])
# 24x21 sprite in a 40x40 field: sprite fills ~60%, inside iOS's corner mask and Android's round crop
svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" shape-rendering="crispEdges">'
       '<rect width="40" height="40" fill="#26358f"/><rect y="31" width="40" height="9" fill="#1a2565"/>'
       '<g transform="translate(8 10)">' + LARM + RARM + grid(BODY) + CHEEKS + EYES["open"] + MOUTHS["smile"] + '</g></svg>')
out = pathlib.Path(__file__).parent.parent / "src2" / "icon.svg"
out.write_text(svg)
print(out)
