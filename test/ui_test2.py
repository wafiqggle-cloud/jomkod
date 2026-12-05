"""Drive the JomKod test build (build2.py --test) in headless Chromium.
Checks every generated exercise, walks lessons and quizzes (right, wrong, out of hearts, quit),
both languages, every view at phone and desktop widths, and (with --py) the Python runner."""
import sys, json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8765/index.html"
OUT = "/tmp/shots2"
problems = []


def settle(page):
    """Let one-off animations (screen, session and step slides) finish, so shots and measures see the resting layout."""
    page.evaluate("() => Promise.all(document.getAnimations().filter(a => a.effect && a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})))")


def overflow(page, label):
    settle(page)
    wide = page.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => {
        const r = e.getBoundingClientRect();
        return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('.tw,pre,.work,.qc,.con,.code,.chipc,[hidden],.shake') && getComputedStyle(e).visibility !== 'hidden';
      }).slice(0, 4).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().left) + '..' + Math.round(e.getBoundingClientRect().right))""")
    if wide:
        problems.append(f"{label}: wider than the screen {wide}")


def info(page):
    return page.evaluate("""() => { const s = __jk.ses(); if (!s) return null; const st = s.steps[s.i] || {};
      return {i: s.i, n: s.steps.length, state: s.state, k: st.k, a: st.q ? st.q.a : null, w: st.w || null, nl: st.lines ? st.lines.length : 0, hearts: s.hearts}; }""")


def walk(page, tag, wrong=0, shots=False):
    """Answer every step; the first `wrong` exercises are answered wrong on purpose."""
    seen, made = set(), 0
    for _ in range(120):
        s = info(page)
        if s is None:
            return "closed"
        if s["state"] in ("end", "fail"):
            return s["state"]
        k = s["k"]
        if shots and k not in seen:
            seen.add(k)
            settle(page)
            page.screenshot(path=f"{OUT}/{tag}-step-{k}.png")
            overflow(page, f"{tag} step {k}")
        if k == "learn":
            page.click("#s-btn")
            continue
        bad = made < wrong
        if k == "mcq":
            n = len(page.query_selector_all("#s-body .opt"))
            page.click(f'#s-body .opt[data-o="{(s["a"] + 1) % n if bad else s["a"]}"]')
        elif k == "blank":
            chips = page.query_selector_all("#s-body .wchip")
            pick = [c for c in chips if (c.get_attribute("data-w") != s["w"]) == bad][0]
            pick.click()
        elif k == "order":
            for j in (reversed(range(s["nl"])) if bad else range(s["nl"])):
                page.click(f'#s-body .ord-bank [data-ord="{j}"]')
        if page.is_disabled("#s-btn"):
            problems.append(f"[{tag}] check button still disabled on {k}")
            return "stuck"
        page.click("#s-btn")
        got = page.get_attribute("#s-foot", "class")
        if not bad and "ok" not in got:
            problems.append(f"[{tag}] right answer marked wrong on {k}: {json.dumps(s)}")
        if bad and k != "order" and "bad" not in got:
            problems.append(f"[{tag}] wrong answer marked right on {k}")
        if shots and ("fb-" + got) not in seen:
            seen.add("fb-" + got)
            page.wait_for_timeout(450)
            page.screenshot(path=f"{OUT}/{tag}-fb-{'ok' if 'ok' in got else 'bad'}-{k}.png")
            overflow(page, f"{tag} feedback {k}")
        made += 1
        page.click("#s-btn")
    return "too long"


def fresh(b, viewport, tag):
    ctx = b.new_context(viewport=viewport, device_scale_factor=1)
    page = ctx.new_page()
    page.on("pageerror", lambda e: problems.append(f"[{tag}] JS error: {e}"))
    page.on("console", lambda m: m.type == "error" and "fonts.g" not in m.text and "Failed to load resource" not in m.text and problems.append(f"[{tag}] console: {m.text}"))
    page.goto(URL)
    page.evaluate("localStorage.clear()")
    page.goto(URL + "#learn")
    page.reload()
    page.wait_for_timeout(300)
    return page


def exercises(b):
    """Every lesson in every code language: exercises well formed and their key accepted."""
    page = fresh(b, {"width": 1100, "height": 900}, "gen")
    counts, samples = {}, []
    for lang in ["cpp", "java", "py"]:
        page.evaluate(f"__jk.S.lang = '{lang}'")
        n_lessons = page.evaluate("MODULES.map(m => m.lessons.length)")
        for mi, nl in enumerate(n_lessons, 1):
            for li in range(1, nl + 1):
                page.evaluate(f"location.hash = 'lesson-{mi}-{li}'")
                page.wait_for_timeout(30)
                res = page.evaluate("""() => { const s = __jk.ses(); return s.steps.filter(st => st.k !== 'learn').map(st => {
                    if (st.k === 'mcq') return {k: 'mcq', ok: st.q.a >= 0 && st.q.a < st.q.o.length};
                    if (st.k === 'blank') return {k: 'blank', ok: st.ctx[st.at].slice(st.col, st.col + st.w.length) === st.w && st.opts.includes(st.w) && new Set(st.opts).size === 4, w: st.w, line: st.ctx[st.at]};
                    const n = st.lines.length, id = [...Array(n).keys()];
                    return {k: 'order', ok: n >= 3 && n <= 5 && __jk.orderOK(st, id), loose: __jk.orderOK(st, id.slice().reverse()), lines: st.lines};
                  }); }""")
                key = f"{lang} {mi}.{li}"
                counts[key] = [r["k"] for r in res]
                for r in res:
                    if not r["ok"]:
                        problems.append(f"[gen] {key} bad {r['k']}: {r}")
                    if r.get("loose"):
                        problems.append(f"[gen] {key} order exercise accepts any order: {r['lines']}")
                    if r["k"] != "mcq" and len(samples) < 400:
                        samples.append((key, r))
                page.evaluate("location.hash = 'learn'")
    none = [k for k, v in counts.items() if not v]
    kinds = {}
    for v in counts.values():
        for k in v:
            kinds[k] = kinds.get(k, 0) + 1
    print("exercise kinds over all lessons x 3 languages:", kinds)
    if none:
        print("lessons with no exercise:", none)
    json.dump(samples, open(f"{OUT}/samples.json", "w"), indent=1)
    page.context.close()


def flows(b, viewport, tag):
    page = fresh(b, viewport, tag)
    page.click(".top [data-ui=en]")
    if page.get_attribute("html", "lang") != "en":
        problems.append(f"[{tag}] html lang not en after EN")
    page.screenshot(path=f"{OUT}/{tag}-learn.png")
    overflow(page, f"{tag} learn")
    page.click(".node.cur")
    page.wait_for_timeout(250)
    page.screenshot(path=f"{OUT}/{tag}-popover.png")
    overflow(page, f"{tag} popover")
    page.click(".pop a")
    page.wait_for_timeout(200)
    if page.is_hidden("#session"):
        problems.append(f"[{tag}] session did not open from the popover")
        return
    r = walk(page, tag, wrong=1, shots=True)
    if r != "end":
        problems.append(f"[{tag}] lesson 1.1 ended as {r}")
    page.wait_for_timeout(500)
    page.screenshot(path=f"{OUT}/{tag}-end.png")
    overflow(page, f"{tag} end")
    page.click("#s-btn")
    page.wait_for_timeout(200)
    st = page.evaluate("({done: __jk.S.done, xp: __jk.S.xp, streak: __jk.S.streak, hash: location.hash, open: !document.querySelector('#session').hidden})")
    if not st["done"].get("1-1") or st["xp"] < 10 or st["streak"] != 1 or st["open"] or st["hash"] != "#learn":
        problems.append(f"[{tag}] after lesson: {st}")
    if page.inner_text("#st-xp").strip().split()[0] != str(st["xp"]):
        problems.append(f"[{tag}] XP pill shows {page.inner_text('#st-xp')!r}, state {st['xp']}")
    # quiz: out of hearts, then retry screen, then quit
    page.goto(URL + "#quiz-1")
    page.wait_for_timeout(200)
    r = walk(page, tag, wrong=99)
    if r != "fail":
        problems.append(f"[{tag}] five wrong answers should end in no hearts, got {r}")
    page.screenshot(path=f"{OUT}/{tag}-fail.png")
    overflow(page, f"{tag} fail")
    page.click("#s-alt")
    page.wait_for_timeout(150)
    if not page.is_hidden("#session"):
        problems.append(f"[{tag}] quit after no hearts left the session open")
    # quiz passed with keyboard: number key to choose, Enter to check and continue
    page.goto(URL + "#quiz-2")
    page.wait_for_timeout(200)
    for _ in range(12):
        s = info(page)
        if not s or s["state"] == "end":
            break
        order = page.evaluate("[...document.querySelectorAll('#s-body .opt')].map(b => +b.dataset.o)")
        page.keyboard.press(str(order.index(s["a"]) + 1))
        page.keyboard.press("Enter")
        if "ok" not in page.get_attribute("#s-foot", "class"):
            problems.append(f"[{tag}] keyboard answer not accepted")
        page.keyboard.press("Enter")
    if not (info(page) or {}).get("state") == "end":
        problems.append(f"[{tag}] keyboard quiz did not finish: {info(page)}")
    page.keyboard.press("Enter")
    page.wait_for_timeout(150)
    if not page.evaluate("__jk.S.quiz[2] && __jk.S.quiz[2].p === 100"):
        problems.append(f"[{tag}] quiz 2 score not saved: {page.evaluate('JSON.stringify(__jk.S.quiz)')}")
    # review: what was answered wrong (the failed quiz 1) comes first, and a right answer clears it
    miss = page.evaluate("Object.keys(__jk.S.miss).length")
    if miss < 5:
        problems.append(f"[{tag}] wrong answers not kept for review: {miss}")
    page.goto(URL + "#review")
    page.wait_for_timeout(200)
    first = page.evaluate("(n => __jk.ses().steps.slice(0, n).every(x => __jk.S.miss[x.key]))(%d)" % min(miss, 10))
    if not first:
        problems.append(f"[{tag}] review does not start with the missed questions")
    r = walk(page, tag)
    if r != "end":
        problems.append(f"[{tag}] review ended as {r}")
    page.click("#s-btn")
    page.wait_for_timeout(150)
    left = page.evaluate("Object.keys(__jk.S.miss).length")
    if left != max(0, miss - 10):
        problems.append(f"[{tag}] review should clear what was answered right: {miss} -> {left}")
    # daily quiz: +10 XP bonus once a day, then the tile shows it is done
    xp0 = page.evaluate("__jk.S.xp")
    page.goto(URL + "#daily")
    page.wait_for_timeout(200)
    page.screenshot(path=f"{OUT}/{tag}-daily.png")
    r = walk(page, tag)
    if r != "end":
        problems.append(f"[{tag}] daily quiz ended as {r}")
    page.click("#s-btn")
    page.wait_for_timeout(200)
    st = page.evaluate("({d: __jk.S.daily, xp: __jk.S.xp, hash: location.hash, tick: !!document.querySelector('.dq-t[href=\"#daily\"] .dq-i.ok')})")
    if st["xp"] < xp0 + 10 or not st["d"] or st["hash"] != "#learn" or not st["tick"]:
        problems.append(f"[{tag}] after daily quiz: {st}")
    page.screenshot(path=f"{OUT}/{tag}-learn-daily.png")
    # quit dialog
    page.goto(URL + "#lesson-1-2")
    page.wait_for_timeout(200)
    page.click("#s-btn")
    page.click("#s-x")
    page.wait_for_timeout(250)
    if page.is_hidden("#dlg"):
        problems.append(f"[{tag}] quit dialog did not open")
    page.screenshot(path=f"{OUT}/{tag}-dialog.png")
    page.keyboard.press("Escape")
    if not page.is_hidden("#dlg") or page.is_hidden("#session"):
        problems.append(f"[{tag}] Escape should close only the dialog")
    page.click("#s-x")
    page.click("#dlg-quit")
    page.wait_for_timeout(150)
    if not page.is_hidden("#session"):
        problems.append(f"[{tag}] quit did not close the session")
    page.screenshot(path=f"{OUT}/{tag}-learn-after.png", full_page=True)
    # views in English, then Malay
    for ui in ["en", "bm"]:
        if page.get_attribute(f".top [data-ui={ui}]", "aria-pressed") != "true":  # on 360px phones only the other language shows
            page.click(f".top [data-ui={ui}]")
        for h in ["practice", "tools", "syllabus", "learn"]:
            page.goto(URL + "#" + h)
            page.wait_for_timeout(250)
            overflow(page, f"{tag} {ui} #{h}")
            if ui == "bm" or h != "learn":
                page.screenshot(path=f"{OUT}/{tag}-{ui}-{h}.png", full_page=True)
    if page.get_attribute("html", "lang") != "ms" or "BELAJAR" not in page.inner_text(".side").upper():
        problems.append(f"[{tag}] Malay switch: lang={page.get_attribute('html', 'lang')} nav={page.inner_text('.side')!r}")
    # a route from the syllabus switches the code language and dims other units
    page.goto(URL + "#syllabus")
    page.click("#routes4 [data-route=mat]")
    page.wait_for_timeout(200)
    st = page.evaluate("({route: __jk.S.route, lang: __jk.S.lang, hash: location.hash, dim: document.querySelectorAll('.unit.dim').length})")
    if st != {"route": "mat", "lang": "java", "hash": "#learn", "dim": 2}:
        problems.append(f"[{tag}] matrikulasi route: {st}")
    # tools still work
    page.goto(URL + "#tool-convert")
    page.click("#tool-convert [data-b='16']")
    page.fill("#cv-tools", "2F")
    if "47" not in page.inner_text("#tool-convert .res"):
        problems.append(f"[{tag}] converter 2F16 != 47")
    page.click("#tool-gates [data-g=XOR]")
    page.click("#tool-gates [data-in=b]")
    if page.inner_text("#tool-gates .gout") != "X = 0":
        problems.append(f"[{tag}] XOR 1,1 should be 0")
    page.fill("#tt-tools", "(A + B)'")
    if "0" not in page.inner_text("#tool-truth .mint"):
        problems.append(f"[{tag}] truth table rows missing")
    page.fill("#term-q", "gelung")
    if "loop" not in page.inner_text("#terms").lower():
        problems.append(f"[{tag}] glossary search failed")
    # practice: ticking a problem gives XP once
    page.goto(URL + "#practice")
    xp0 = page.evaluate("__jk.S.xp")
    page.check("[data-solved=p1]")
    page.uncheck("[data-solved=p1]")
    page.check("[data-solved=p1]")
    if page.evaluate("__jk.S.xp") != xp0 + 15:
        problems.append(f"[{tag}] practice XP {xp0} -> {page.evaluate('__jk.S.xp')}")
    # dark theme look
    page.evaluate("document.documentElement.dataset.theme = 'dark'")
    page.goto(URL + "#learn")
    page.wait_for_timeout(200)
    page.screenshot(path=f"{OUT}/{tag}-dark-learn.png")
    page.goto(URL + "#lesson-2-1")
    page.wait_for_timeout(200)
    walk(page, tag + "-dark", shots=True)
    page.context.close()


def code_steps(b, viewport, tag):
    page = fresh(b, viewport, tag)
    for lang, h in [("cpp", "lesson-3-3"), ("py", "lesson-5-1"), ("java", "lesson-4-1"), ("py", "lesson-7-2")]:
        page.evaluate(f"__jk.S.lang = '{lang}'")
        page.goto(URL + "#" + h)
        page.wait_for_timeout(200)
        r = walk(page, f"{tag}-{lang}-{h}", wrong=1, shots=True)
        if r != "end":
            problems.append(f"[{tag}] {h} ended as {r}")
        page.goto(URL + "#learn")
    page.context.close()


def python_runner(b):
    page = fresh(b, {"width": 1100, "height": 900}, "py")
    page.goto(URL + "#tool-python")
    page.click("#py-run")
    page.wait_for_function("document.querySelector('#py-out').innerText.includes('PASS')", timeout=90000)
    print("RUNNER:\n" + page.inner_text("#py-out"))
    page.evaluate("__jk.S.lang = 'py'")
    page.goto(URL + "#lesson-4-3")
    page.wait_for_timeout(200)
    for _ in range(10):
        if page.query_selector("#s-body .cb [data-act=run]") or info(page)["k"] != "learn":
            break
        page.click("#s-btn")
    run = page.query_selector("#s-body .cb [data-act=run]")
    if run:
        run.click()
        page.wait_for_function("[...document.querySelectorAll('#s-body .live')].some(e => !e.hidden && !/\\d s$/.test(e.innerText.trim()) && e.innerText.length > 20)", timeout=60000)
        print("IN-LESSON RUN:\n" + page.inner_text("#s-body .live:not([hidden])"))
    else:
        problems.append("[py] no runnable Python block found in lesson 4.3")
    page.context.close()


with sync_playwright() as p:
    import os
    os.makedirs(OUT, exist_ok=True)
    b = p.chromium.launch()
    if "--gen" in sys.argv or "--all" in sys.argv:
        exercises(b)
    if "--flows" in sys.argv or "--all" in sys.argv:
        flows(b, {"width": 390, "height": 844}, "phone")
        flows(b, {"width": 360, "height": 740}, "small")
        flows(b, {"width": 1280, "height": 860}, "desk")
        flows(b, {"width": 800, "height": 1000}, "tab")
    if "--code" in sys.argv or "--all" in sys.argv:
        code_steps(b, {"width": 390, "height": 844}, "phone")
        code_steps(b, {"width": 1280, "height": 860}, "desk")
    if "--py" in sys.argv:
        try:
            python_runner(b)
        except Exception as e:
            problems.append(f"[py] {e}")
    b.close()
print("\n".join(problems) if problems else "NO PROBLEMS")
