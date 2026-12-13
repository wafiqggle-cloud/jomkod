"""Writes the Kiki HyperFrames project: root + four reaction scenes (hai, betul, salah, raikan).
Kiki is an original pixel-art keycap; the sprite is built from the ASCII maps below."""
import pathlib
import random

PROJ = pathlib.Path(__file__).parent / "proj"
COL = {"O": "#1E2140", "T": "#FFD43B", "H": "#FFF3B0", "S": "#F5A524", "D": "#D98A13",
       "P": "#1E2140", "W": "#FFFFFF", "K": "#FF8FA3", "R": "#FF5D73", "G": "#22C55E",
       "Y": "#FFC83D", "C": "#6CB8FF"}
BODY = [
    "......OOOOOOOOOOOO......",
    ".....OHHHHTTTTTTTTO.....",
    "....OHHTTTTTTTTTTTTO....",
    "...OSHTTTTTTTTTTTTTSO...",
    *["...OSTTTTTTTTTTTTTTSO..."] * 9,
    "...OSSTTTTTTTTTTTTSSO...",
    "...OSSSSSSSSSSSSSSSSO...",
    "...OSSSSSSSSSSSSSSSSO...",
    "...ODSSSSSSSSSSSSSSDO...",
    "...ODDDDDDDDDDDDDDDDO...",
    "....OOOOOOOOOOOOOOOO....",
    ".......OO......OO.......",
    "......OOOO....OOOO......",
]
assert all(len(r) == 24 for r in BODY) and len(BODY) == 21

def px(points):
    """points: list of (x, y, colourKey) -> rects, merging horizontal runs."""
    rows = {}
    for x, y, c in points:
        rows.setdefault((y, c), []).append(x)
    out = []
    for (y, c), xs in sorted(rows.items()):
        xs.sort()
        start = prev = xs[0]
        for x in xs[1:] + [None]:
            if x is not None and x == prev + 1:
                prev = x
                continue
            out.append(f'<rect x="{start}" y="{y}" width="{prev - start + 1}" height="1" fill="{COL[c]}"/>')
            if x is not None:
                start = prev = x
    return "".join(out)

def grid(rows, ox=0, oy=0):
    return px([(ox + x, oy + y, ch) for y, r in enumerate(rows) for x, ch in enumerate(r) if ch != "."])

def eye_pair(cells):
    """cells for the left eye at x 7..9; the right eye is the same shape at x 14..16."""
    return px([(x, y, c) for x, y, c in cells] + [(x + 7, y, c) for x, y, c in cells])

EYES = {
    "open": eye_pair([(7, 6, "W"), (8, 6, "P"), (9, 6, "P"), (7, 7, "P"), (8, 7, "P"), (9, 7, "P"), (7, 8, "P"), (8, 8, "P"), (9, 8, "P")]),
    "blink": eye_pair([(7, 8, "P"), (8, 8, "P"), (9, 8, "P")]),
    "happy": eye_pair([(8, 6, "P"), (7, 7, "P"), (9, 7, "P")]),
    "sad": px([(7, 7, "P"), (8, 7, "P"), (9, 7, "P"), (7, 8, "P"), (8, 8, "P"), (9, 8, "P"), (8, 5, "P"), (9, 4, "P"),
               (14, 7, "P"), (15, 7, "P"), (16, 7, "P"), (14, 8, "P"), (15, 8, "P"), (16, 8, "P"), (15, 5, "P"), (14, 4, "P")]),
}
MOUTHS = {
    "smile": px([(9, 10, "P"), (14, 10, "P")] + [(x, 11, "P") for x in range(10, 14)]),
    "grin": px([(x, 10, "P") for x in range(9, 15)] + [(9, 11, "P"), (14, 11, "P")] + [(x, 11, "R") for x in range(10, 14)] + [(x, 12, "P") for x in range(10, 14)]),
    "frown": px([(x, 10, "P") for x in range(10, 14)] + [(9, 11, "P"), (14, 11, "P")]),
    "o": px([(11, 10, "P"), (12, 10, "P"), (11, 11, "P"), (12, 11, "P")]),
    "flat": px([(x, 11, "P") for x in range(10, 14)]),
}
CHEEKS = px([(6, 9, "K"), (7, 9, "K"), (16, 9, "K"), (17, 9, "K")])
LARM = px([(1, 11, "O"), (2, 11, "O"), (0, 12, "O"), (1, 12, "S"), (2, 12, "S"), (0, 13, "O"), (1, 13, "S"), (2, 13, "S"), (1, 14, "O"), (2, 14, "O")])
RARM = px([(21, 11, "O"), (22, 11, "O"), (21, 12, "S"), (22, 12, "S"), (23, 12, "O"), (21, 13, "S"), (22, 13, "S"), (23, 13, "O"), (21, 14, "O"), (22, 14, "O")])
CHECK = grid(["......G", ".....GG", "G...GG.", "GG.GG..", ".GGG...", "..G...."])
SPARK = grid(["..Y..", "..Y..", "YYWYY", "..Y..", "..Y.."])
DROP = grid([".C.", "CCC", "CWC", ".C."])

def kiki(p):
    eyes = "".join(f'<g id="{p}-eyes-{k}" opacity="{1 if k == "open" else 0}">{v}</g>' for k, v in EYES.items())
    mouths = "".join(f'<g id="{p}-mouth-{k}" opacity="{1 if k == "smile" else 0}">{v}</g>' for k, v in MOUTHS.items())
    return (f'<div id="{p}-shadow" class="shadow"></div><div id="{p}-wrap" class="wrap"><div id="{p}-spin" class="spin">'
            f'<svg viewBox="0 0 24 21" width="288" height="252" shape-rendering="crispEdges" aria-hidden="true">'
            f'<g id="{p}-larm">{LARM}</g><g id="{p}-rarm">{RARM}</g>{grid(BODY)}{CHEEKS}{eyes}{mouths}</svg></div></div>')

CSS = """
#root { position: absolute; inset: 0; background: #EAF3FF; overflow: hidden; }
.wrap { position: absolute; z-index: 2; left: 96px; top: 148px; width: 288px; height: 252px; }
.spin { width: 100%; height: 100%; }
.spin svg { display: block; }
.shadow { position: absolute; left: 120px; top: 391px; width: 240px; height: 22px; border-radius: 50%; background: #CBDDF5; }
.fx { position: absolute; display: block; z-index: 3; }
.fx.back { z-index: 1; }
"""

HELPERS = """
const tl = gsap.timeline({ paused: true });
const P = "#__P__-";
const W = P + "wrap", SP = P + "spin", SH = P + "shadow", LA = P + "larm", RA = P + "rarm";
const EYES = ["open", "blink", "happy", "sad"], MOUTHS = ["smile", "grin", "frown", "o", "flat"];
const face = (t, e, m) => {
  EYES.forEach(k => tl.set(P + "eyes-" + k, { opacity: k === e ? 1 : 0 }, t));
  MOUTHS.forEach(k => tl.set(P + "mouth-" + k, { opacity: k === m ? 1 : 0 }, t));
};
const larm = (t, r, d, ease) => tl.to(LA, { rotation: r, svgOrigin: "3 12.5", duration: d, ease: ease || "power2.out" }, t);
const rarm = (t, r, d, ease) => tl.to(RA, { rotation: r, svgOrigin: "21 12.5", duration: d, ease: ease || "power2.out" }, t);
const go = (t, d, v, ease) => tl.to(W, Object.assign({ duration: d, ease: ease || "power2.out" }, v), t);
const shadow = (t, d, s) => tl.to(SH, { scaleX: s, opacity: 0.4 + 0.6 * s, duration: d, ease: "power2.out" }, t);
const land = (t, amt) => { go(t, 0.06, { scaleY: 1 - amt, scaleX: 1 + amt * 0.7 }, "power1.out"); go(t + 0.06, 0.26, { scaleY: 1, scaleX: 1 }, "back.out(3)"); };
tl.set(W, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, transformOrigin: "50% 100%" }, 0);
tl.set(SP, { rotation: 0, transformOrigin: "50% 55%" }, 0);
tl.set(SH, { scaleX: 1, opacity: 1, transformOrigin: "50% 50%" }, 0);
tl.set(LA, { rotation: 0, svgOrigin: "3 12.5" }, 0);
tl.set(RA, { rotation: 0, svgOrigin: "21 12.5" }, 0);
face(0, "open", "smile");
"""

def sparkles(p, spots):
    return "".join(f'<svg id="{p}-sp{i}" class="fx" style="left:{x}px;top:{y}px" width="50" height="50" viewBox="0 0 5 5" shape-rendering="crispEdges" aria-hidden="true">{SPARK}</svg>' for i, (x, y) in enumerate(spots))

def sparkle_js(starts):
    return "".join(f'tl.fromTo(P + "sp{i}", {{ scale: 0, opacity: 1, rotation: 0 }}, {{ scale: 1, rotation: 45, duration: 0.2, ease: "back.out(3)", transformOrigin: "50% 50%" }}, {t});'
                   f'tl.to(P + "sp{i}", {{ scale: 0, opacity: 0, duration: 0.25, ease: "power2.in" }}, {t + 0.32:.2f});\n' for i, t in enumerate(starts))

SCENES = {}

SCENES["hai"] = (3.0, "", """
go(0.02, 0.18, { scaleY: 0.9, scaleX: 1.07 }, "power2.in");
go(0.20, 0.22, { y: -30, scaleY: 1.07, scaleX: 0.95 });
shadow(0.20, 0.22, 0.8);
face(0.22, "happy", "grin");
go(0.42, 0.16, { y: 0, scaleY: 1, scaleX: 1 }, "power2.in");
shadow(0.42, 0.16, 1);
land(0.58, 0.07);
rarm(0.64, -135, 0.22, "back.out(2)");
larm(0.70, 12, 0.3);
go(0.70, 0.4, { rotation: -3 }, "sine.inOut");
for (let i = 0; i < 4; i++) { rarm(0.88 + i * 0.32, -105, 0.15, "sine.inOut"); rarm(1.04 + i * 0.32, -145, 0.15, "sine.inOut"); }
face(1.70, "open", "smile");
rarm(2.22, 0, 0.3, "power2.inOut");
larm(2.30, 0, 0.3, "power2.inOut");
go(2.20, 0.4, { rotation: 0 }, "sine.inOut");
face(2.62, "blink", "smile");
face(2.72, "open", "smile");
""")

SCENES["betul"] = (2.0, f'<svg id="betul-check" class="fx" style="left:358px;top:22px" width="84" height="72" viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true">{CHECK}</svg>' + sparkles("betul", [(70, 120), (390, 160), (52, 300), (402, 316)]), """
tl.set(P + "check", { scale: 0, opacity: 0, y: 10, transformOrigin: "50% 50%" }, 0);
go(0, 0.12, { scaleY: 0.88, scaleX: 1.08 }, "power2.in");
go(0.12, 0.26, { y: -72, scaleY: 1.08, scaleX: 0.94 });
shadow(0.12, 0.26, 0.7);
face(0.14, "happy", "grin");
larm(0.16, 120, 0.2, "back.out(2)");
rarm(0.19, -120, 0.2, "back.out(2)");
tl.to(P + "check", { scale: 1, opacity: 1, y: 0, duration: 0.3, ease: "back.out(3)" }, 0.3);
""" + sparkle_js([0.36, 0.42, 0.48, 0.54]) + """
go(0.40, 0.18, { y: 0, scaleY: 1, scaleX: 1 }, "power2.in");
shadow(0.40, 0.18, 1);
land(0.58, 0.1);
larm(0.82, 30, 0.25);
rarm(0.86, -30, 0.25);
go(1.10, 0.15, { y: -10 });
go(1.25, 0.15, { y: 0 }, "power2.in");
tl.to(P + "check", { y: -6, duration: 0.5, ease: "sine.inOut" }, 1.0);
tl.to(P + "check", { y: 0, duration: 0.4, ease: "sine.inOut" }, 1.5);
face(1.60, "blink", "grin");
face(1.68, "happy", "grin");
""")

SCENES["salah"] = (2.0, f'<svg id="salah-drop" class="fx" style="left:330px;top:146px" width="36" height="48" viewBox="0 0 3 4" shape-rendering="crispEdges" aria-hidden="true">{DROP}</svg>', """
tl.set(P + "drop", { opacity: 0, y: 0 }, 0);
go(0, 0.08, { x: 6, y: -8, scaleY: 1.04 });
face(0.02, "open", "o");
go(0.10, 0.12, { x: 0, y: 0, scaleY: 1 }, "power2.in");
go(0.22, 0.3, { scaleY: 0.9, scaleX: 1.06 });
face(0.26, "sad", "frown");
larm(0.26, -28, 0.3);
rarm(0.30, 28, 0.3);
tl.to(P + "drop", { opacity: 1, y: 4, duration: 0.15 }, 0.35);
tl.to(P + "drop", { y: 30, opacity: 0, duration: 0.7, ease: "power1.in" }, 0.55);
go(0.50, 0.4, { rotation: -2 }, "sine.inOut");
go(1.20, 0.22, { scaleY: 1.05, scaleX: 0.97, rotation: 0 });
face(1.24, "open", "flat");
larm(1.22, 0, 0.25);
rarm(1.26, 0, 0.25);
go(1.42, 0.2, { scaleY: 1, scaleX: 1 }, "back.out(2)");
go(1.50, 0.12, { rotation: 4 });
go(1.62, 0.18, { rotation: 0 }, "power2.inOut");
face(1.55, "open", "smile");
""")

rng = random.Random(7)
CONF_COL = ["#2B7FFF", "#22C55E", "#FF4B4B", "#FFC83D", "#A55EEA", "#FF8FA3"]
conf, conf_js = [], []
for i in range(26):
    w, h = (12, 12) if i % 3 else (12, 24)
    x0 = rng.randint(16, 452)
    conf.append(f'<div id="raikan-c{i}" class="fx back" data-layout-allow-overflow style="left:0;top:0;width:{w}px;height:{h}px;background:{CONF_COL[i % len(CONF_COL)]}"></div>')
    y0, t0, d = -rng.randint(40, 240), round(0.25 + rng.random() * 0.7, 2), round(1.6 + rng.random() * 0.8, 2)
    dx, r0, dr = rng.randint(-60, 60), rng.randint(0, 90), rng.choice([-1, 1]) * rng.randint(180, 540)
    conf_js.append(f'tl.fromTo(P + "c{i}", {{ x: {x0}, y: {y0}, rotation: {r0} }}, {{ x: {x0 + dx}, y: 520, rotation: {r0 + dr}, duration: {d}, ease: "none" }}, {t0});')

SCENES["raikan"] = (3.0, "".join(conf) + sparkles("raikan", [(64, 110), (380, 120), (40, 290), (408, 300)]), """
go(0, 0.15, { scaleY: 0.84, scaleX: 1.1 }, "power2.in");
face(0.12, "happy", "grin");
go(0.15, 0.3, { y: -92, scaleY: 1.08, scaleX: 0.94 });
tl.to(SP, { rotation: 360, duration: 0.42, ease: "power1.inOut" }, 0.15);
shadow(0.15, 0.3, 0.6);
larm(0.20, 140, 0.2, "back.out(2)");
rarm(0.24, -140, 0.2, "back.out(2)");
go(0.45, 0.2, { y: 0, scaleY: 1, scaleX: 1 }, "power2.in");
shadow(0.45, 0.2, 1);
land(0.65, 0.12);
[[0.95, 34], [1.4, 28], [1.85, 18]].forEach(([t, h]) => { go(t, 0.15, { y: -h }); shadow(t, 0.15, 0.85); go(t + 0.15, 0.15, { y: 0 }, "power2.in"); shadow(t + 0.15, 0.15, 1); land(t + 0.3, 0.06); });
for (let i = 0; i < 6; i++) { const t = 0.8 + i * 0.3; larm(t, i % 2 ? 150 : 115, 0.15, "sine.inOut"); rarm(t + 0.07, i % 2 ? -115 : -150, 0.15, "sine.inOut"); }
larm(2.70, 125, 0.2, "sine.inOut");
rarm(2.74, -125, 0.2, "sine.inOut");
""" + "\n".join(conf_js) + "\n" + sparkle_js([0.6, 1.25, 1.9, 2.3]) + """
face(2.50, "blink", "grin");
face(2.58, "happy", "grin");
""")

# intro: Kiki drops in, then "types" the JomKod wordmark, squashing like a pressed key on each letter
LETTERS = {
    "J": ["XXXXX", "...X.", "...X.", "...X.", "...X.", "X..X.", ".XX.."],
    "o": [".....", ".....", ".XXX.", "X...X", "X...X", "X...X", ".XXX."],
    "m": [".....", ".....", "XX.X.", "X.X.X", "X.X.X", "X.X.X", "X...X"],
    "K": ["X...X", "X..X.", "X.X..", "XX...", "X.X..", "X..X.", "X...X"],
    "d": ["....X", "....X", ".XXXX", "X...X", "X...X", "X...X", ".XXXX"],
}
COL["B"] = "#26358F"
WL, WT = 100, 44  # wordmark left/top; 6 letters at a 48px pitch, 8px cells
word = "".join(
    f'<svg id="intro-l{i}" class="fx" style="left:{WL + i * 48}px;top:{WT}px" width="40" height="56" viewBox="0 0 5 7" shape-rendering="crispEdges" aria-hidden="true">'
    f'{grid([r.replace("X", "B" if i < 3 else "D") for r in LETTERS[ch]])}</svg>' for i, ch in enumerate("JomKod"))
word += f'<div id="intro-caret" class="fx" style="left:{WL}px;top:{WT + 48}px;width:40px;height:8px;background:#1E2140"></div>'

SCENES["intro"] = (3.0, word, """
for (let i = 0; i < 6; i++) tl.set(P + "l" + i, { scale: 0, opacity: 0, transformOrigin: "50% 100%" }, 0);
tl.set(P + "caret", { x: 0, opacity: 1 }, 0);
tl.set(W, { y: -420 }, 0);
tl.set(SH, { scaleX: 0.2, opacity: 0.3 }, 0);
face(0, "open", "o");
larm(0, 40, 0.01);
rarm(0, -40, 0.01);
go(0.05, 0.4, { y: 0 }, "power2.in");
shadow(0.05, 0.4, 1);
larm(0.40, 0, 0.2);
rarm(0.40, 0, 0.2);
land(0.45, 0.14);
face(0.52, "happy", "grin");
for (let i = 0; i < 6; i++) {
  const t = 0.8 + i * 0.12;
  go(t, 0.05, { scaleY: 0.93, scaleX: 1.04 }, "power1.out");
  go(t + 0.05, 0.1, { scaleY: 1, scaleX: 1 }, "back.out(2)");
  tl.fromTo(P + "l" + i, { scale: 0, opacity: 1, y: 6 }, { scale: 1, y: 0, duration: 0.14, ease: "back.out(3)" }, t);
  tl.set(P + "caret", { x: (i + 1) * 48 }, t);
}
for (let i = 0; i < 6; i++) tl.set(P + "caret", { opacity: i % 2 ? 1 : 0 }, 1.6 + i * 0.25);
rarm(1.55, -135, 0.22, "back.out(2)");
for (let i = 0; i < 2; i++) { rarm(1.78 + i * 0.3, -105, 0.15, "sine.inOut"); rarm(1.93 + i * 0.3, -145, 0.15, "sine.inOut"); }
rarm(2.40, 0, 0.3, "power2.inOut");
face(2.45, "open", "smile");
face(2.70, "blink", "smile");
face(2.80, "open", "smile");
""")

def scene(name, dur, extra, js):
    return f"""<template>
<style>{CSS}</style>
<div id="root" data-composition-id="{name}" data-width="480" data-height="480">
{kiki(name)}
{extra}
</div>
<script>
{HELPERS.replace("__P__", name)}{js}
window.__timelines["{name}"] = tl;
</script>
</template>
"""

def main():
    (PROJ / "compositions").mkdir(parents=True, exist_ok=True)
    t, hosts = 0.0, []
    for name, (dur, extra, js) in SCENES.items():
        (PROJ / "compositions" / f"{name}.html").write_text(scene(name, dur, extra, js))
        hosts.append(f'<div id="{name}" data-composition-id="{name}" data-composition-src="compositions/{name}.html" data-start="{t:g}" data-duration="{dur:g}" data-track-index="1" data-track-kind="graphics" data-width="480" data-height="480"></div>')
        t += dur
    (PROJ / "index.html").write_text(f"""<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=480, height=480" />
<script src="assets/gsap.min.js"></script>
<style>
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
html, body {{ width: 480px; height: 480px; overflow: hidden; background: #EAF3FF; }}
#root {{ width: 100%; height: 100%; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{t:g}" data-width="480" data-height="480">
{chr(10).join(hosts)}
</div>
<script>
window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
</body>
</html>
""")
    print("scenes:", ", ".join(SCENES), "| total", t, "s")

main()
