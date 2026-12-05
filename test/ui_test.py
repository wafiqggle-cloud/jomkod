"""Drive the built page in headless Chromium: every view, key interactions, overflow at phone width, Python runner."""
import sys
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8765/index.html"
OUT = "/tmp/shots"
problems = []


def check_overflow(page, label):
    w = page.evaluate("[document.documentElement.scrollWidth, innerWidth]")
    if w[0] > w[1] + 1:
        wide = page.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.tw,pre,.work,.qc,.con,.code')).slice(0, 5).map(e => e.tagName + '.' + e.className)""")
        problems.append(f"{label}: page scrolls sideways ({w[0]} > {w[1]}) {wide}")


def run(viewport, tag):
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport=viewport, device_scale_factor=1)
        page = ctx.new_page()
        page.on("pageerror", lambda e: problems.append(f"[{tag}] JS error: {e}"))
        page.on("console", lambda m: m.type == "error" and "fonts.g" not in m.text and "Failed to load resource" not in m.text and problems.append(f"[{tag}] console: {m.text}"))
        page.goto(URL + "#home")
        page.wait_for_timeout(400)
        page.screenshot(path=f"{OUT}/{tag}-home.png", full_page=False)
        check_overflow(page, f"{tag} home")
        # route chip + language switch
        page.click("#routes [data-route=mat]")
        page.wait_for_timeout(150)
        if "Java" not in page.inner_text("#rnote"):
            problems.append(f"[{tag}] route note missing language button")
        page.click("#rnote [data-uselang]")
        if page.get_attribute(".top .seg [data-lang=java]", "aria-pressed") != "true":
            problems.append(f"[{tag}] language did not switch to Java")
        page.screenshot(path=f"{OUT}/{tag}-home-route.png", full_page=True)
        for h in ["learn", "lesson-1-3", "lesson-2-2", "lesson-2-3", "lesson-3-3", "lesson-9-1", "lesson-9-2", "lesson-10-2", "quiz-3", "practice", "tools", "syllabus", "module-7", "prob-p9", "tool-terms"]:
            page.goto(URL + "#" + h)
            page.wait_for_timeout(250)
            check_overflow(page, f"{tag} #{h}")
            if h in ("lesson-2-3", "lesson-9-1", "lesson-1-3", "learn", "practice", "syllabus", "tools", "quiz-3"):
                page.screenshot(path=f"{OUT}/{tag}-{h}.png", full_page=True)
        # quiz: answer all five, check score saved
        page.goto(URL + "#quiz-4")
        page.wait_for_timeout(200)
        for card in page.query_selector_all("#v-quiz .qcard"):
            card.query_selector(".opt").click()
        txt = page.inner_text("#qscore")
        if "/5" not in txt:
            problems.append(f"[{tag}] quiz score not shown: {txt!r}")
        # lesson: mark done moves on
        page.goto(URL + "#lesson-1-1")
        page.click("[data-done]")
        page.wait_for_timeout(200)
        if not page.url.endswith("#lesson-1-2"):
            problems.append(f"[{tag}] mark done did not go to next lesson: {page.url}")
        # tools: converter, gates, truth table
        page.goto(URL + "#tool-convert")
        page.fill("#cv-tools", "2F")
        page.click("#tool-convert [data-b='16']")
        page.fill("#cv-tools", "2F")
        res = page.inner_text("#tool-convert .res")
        if "47" not in res:
            problems.append(f"[{tag}] converter 2F16 != 47: {res!r}")
        page.click("#tool-gates [data-g=XOR]")
        page.click("#tool-gates [data-in=b]")
        if page.inner_text("#tool-gates .gout") != "X = 0":
            problems.append(f"[{tag}] XOR 1,1 should be 0: {page.inner_text('#tool-gates .gout')}")
        page.fill("#tt-tools", "(A + B)' ")
        mint = page.inner_text("#tool-truth .mint")
        if "Σm(0)" not in mint:
            problems.append(f"[{tag}] NOR minterms wrong: {mint}")
        page.fill("#tt-tools", "A + (B")
        if "missing" not in page.inner_text("#tool-truth .err"):
            problems.append(f"[{tag}] truth table error message missing")
        page.fill("#term-q", "gelung")
        if "loop" not in page.inner_text("#terms").lower():
            problems.append(f"[{tag}] glossary search failed")
        page.screenshot(path=f"{OUT}/{tag}-tools-after.png", full_page=True)
        # dark theme
        page.goto(URL + "#home")
        page.evaluate("document.documentElement.dataset.theme = 'dark'")
        page.wait_for_timeout(200)
        page.screenshot(path=f"{OUT}/{tag}-home-dark.png", full_page=False)
        page.goto(URL + "#lesson-3-3")
        page.wait_for_timeout(200)
        page.screenshot(path=f"{OUT}/{tag}-lesson-dark.png", full_page=False)
        b.close()


def python_runner():
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": 1100, "height": 900})
        page.on("pageerror", lambda e: problems.append(f"[py] JS error: {e}"))
        page.goto(URL + "#tool-python")
        page.click("#py-run")
        try:
            page.wait_for_function("document.querySelector('#py-out').innerText.includes('PASS')", timeout=90000)
        except Exception:
            problems.append("[py] runner gave: " + page.inner_text("#py-out"))
        print("RUNNER OUTPUT:\n" + page.inner_text("#py-out"))
        # lesson block run with sample input (uses input())
        page.goto(URL + "#lesson-4-3")
        page.wait_for_timeout(300)
        page.click("#v-lesson .cb [data-l=py]")
        page.click("#v-lesson .cb [data-act=run]")
        page.wait_for_function("[...document.querySelectorAll('.live')].some(e => e.innerText.includes('Total'))", timeout=60000)
        print("BLOCK RUN:\n" + [e for e in page.query_selector_all(".live") if not e.is_hidden()][0].inner_text())
        # error message and infinite-loop stop
        page.goto(URL + "#tool-python")
        page.fill("#py-code", "x = 1\nprint(y)")
        page.fill("#py-in", "")
        page.click("#py-run")
        page.wait_for_function("document.querySelector('#py-out').innerText.includes('Error')", timeout=30000)
        print("ERROR RUN:\n" + page.inner_text("#py-out"))
        page.fill("#py-code", "while True:\n    pass")
        page.click("#py-run")
        page.wait_for_function("document.querySelector('#py-out').innerText.includes('Stopped')", timeout=30000)
        page.fill("#py-code", "print('back again')")
        page.click("#py-run")
        page.wait_for_function("document.querySelector('#py-out').innerText.includes('back again')", timeout=90000)
        print("AFTER STOP:\n" + page.inner_text("#py-out"))
        b.close()


run({"width": 390, "height": 844}, "phone")
run({"width": 1280, "height": 860}, "desk")
run({"width": 720, "height": 900}, "pane")
if "--py" in sys.argv:
    try:
        python_runner()
    except Exception as e:
        problems.append(f"[py] {e}")
print("\n".join(problems) if problems else "NO PROBLEMS")
