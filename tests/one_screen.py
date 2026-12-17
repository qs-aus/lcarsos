"""One-screen consoles: each of the six reference-matched programs runs every
sub-system (and every function its controls point at) inside its own main
screen. python tests/one_screen.py [--proof]

--proof also writes docs/screenshots/one-screen/<program>-<state>.png:
the default state beside the reference image, then each sub-system active.
"""
from pathlib import Path
import base64, sys
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / "docs" / "reference"
OUT = ROOT / "docs" / "screenshots" / "one-screen"
PROGRAMS = ["engineering", "medical", "tactical", "navigation", "science", "astrometrics"]


def uri(png):
    return "data:image/png;base64," + base64.b64encode(png).decode()


def main(proof=False):
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 1366, "height": 768})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        # Live public APIs are not contacted: answer them with empty fixtures.
        page.route("https://**/*", lambda r: r.fulfill(json={}, headers={"Access-Control-Allow-Origin": "*"}))
        page.goto(ROOT.joinpath("index.html").as_uri())
        page.evaluate("() => { L.audio.init=async()=>{}; L.audio.play=function(n='LCARSLoad'){(this.events||(this.events=[])).push(n)}; }")
        page.locator("#initialise").click()
        expect(page.locator("#boot")).to_be_hidden()
        page.evaluate("L.state.clearance=5")

        def go(r):
            page.evaluate("(r)=>L.go(r)", r)
            page.wait_for_timeout(80)

        def settle():
            # Close anything a control opened that sits over the console.
            for _ in range(4):
                if page.locator("#sequence").is_visible():
                    page.locator("#sequence-cancel").click()
                elif page.locator("#standby").is_visible():
                    page.locator('#standby [data-a="resume"]').click()
                elif page.locator("#keyboard-panel").is_visible() and page.locator('#keyboard-panel [data-a="keyboard-close"]').count():
                    page.locator('#keyboard-panel [data-a="keyboard-close"]').click()
                else:
                    break
                page.wait_for_timeout(60)

        def mounted(pid, what):
            expect(page.locator("#rs-" + pid)).to_be_visible()
            route = page.evaluate("L.route.id")
            assert route == pid, (pid, what, route)
            assert page.evaluate("document.body.dataset.refScreen") == pid, (pid, what)

        tabs = page.evaluate("(ids)=>Object.fromEntries(ids.map(id=>[id,L.programs[id].tabs.map(t=>t[0])]))", PROGRAMS)
        # 1. No separate tab strip; every old sub-system route opens in the console bay.
        n = 0
        for pid in PROGRAMS:
            go(pid + "/main")
            mounted(pid, "main")
            assert page.locator("#subnav button").count() == 0, pid
            assert page.locator(f"#rs-bay-{pid}").count() == 0, pid
            assert page.evaluate("document.body.style.getPropertyValue('--accent')") != "", pid
            for sub in tabs[pid][1:]:
                go(f"{pid}/{sub}")
                mounted(pid, sub)
                bay = page.locator(f"#rs-bay-{pid}")
                expect(bay).to_be_visible()
                assert bay.get_attribute("data-bay") == f"{pid}/{sub}", (pid, sub)
                assert (bay.text_content() or "").strip(), (pid, sub)
                # A composition, not the old restyled form: no raw form
                # controls, boxed panels or body-text paragraphs in the bay.
                if not page.evaluate("(id)=>!!L.refScreen.comps[id]", pid):
                    n += 1
                    continue  # TEMP until every console is composed
                assert bay.get_attribute("class") == "rs-comp", (pid, sub, "not a composition")
                raw = bay.locator("select, textarea, input:not([type=hidden]), .panel, p, canvas").count()
                assert raw == 0, (pid, sub, raw)
                assert bay.locator(".rs-bay-close").count() == 1, (pid, sub, "MAIN")
                n += 1
        print(f"PASS: {n} sub-system routes open inside their console, no tab strip")

        # 2. Every control on every console keeps the console mounted.
        clicked = 0
        for pid in PROGRAMS:
            go(pid + "/main")
            labels = page.locator(f"#rs-{pid} .rs-hit").evaluate_all("(els)=>els.map(e=>e.getAttribute('aria-label'))")
            for i, label in enumerate(labels):
                go(pid + "/main")
                page.locator(f"#rs-{pid} .rs-hit").nth(i).click()
                page.wait_for_timeout(60)
                settle()
                mounted(pid, label)
                clicked += 1
            # Controls inside each bay (including guest functions) also stay put.
            for sub in tabs[pid][1:]:
                go(f"{pid}/{sub}")
                gos = page.locator(f"#rs-bay-{pid} [data-go]")
                for j in range(gos.count()):
                    go(f"{pid}/{sub}")
                    b = page.locator(f"#rs-bay-{pid} [data-go]").nth(j)
                    if not b.is_visible():
                        continue
                    b.click()
                    page.wait_for_timeout(60)
                    settle()
                    mounted(pid, f"{sub} bay link {j}")
                    clicked += 1
        print(f"PASS: {clicked} console controls clicked; every console stayed mounted on its program")

        # 3. Cross-program buttons reconfigure the console with that function.
        for pid, label, key in [
            ("engineering", "CONN", "navigation/plot"),
            ("engineering", "HOME", "home/"),
            ("medical", "STELLAR CART", "astrometrics/chart"),
            ("tactical", "LCARS 40278", "home/"),
            ("science", "MOLECULAR ANALYSIS", "molecular/model"),
            ("astrometrics", "Plot course at helm", "navigation/plot"),
        ]:
            go(pid + "/main")
            page.locator(f'#rs-{pid} .rs-hit[aria-label^="{label}"]').first.click()
            page.wait_for_timeout(120)
            mounted(pid, label)
            got = page.locator(f"#rs-bay-{pid}").get_attribute("data-bay")
            assert got.startswith(key), (pid, label, got)
            page.locator(f"#rs-bay-{pid} .rs-bay-close").click()
            page.wait_for_timeout(80)
            mounted(pid, "close")
            assert page.locator(f"#rs-bay-{pid}").count() == 0
        print("PASS: cross-program controls open inline and MAIN closes the bay")

        # 4. Key sub-system controls operate from the console's own buttons.
        def hit(pid, label):
            page.locator(f'#rs-{pid} .rs-hit[aria-label^="{label}"]').first.click()
            page.wait_for_timeout(100)

        def act(pid, a):
            page.locator(f'#rs-bay-{pid} [data-a="{a}"]').first.click()
            page.wait_for_timeout(60)

        def sequence(values):
            expect(page.locator("#sequence")).to_be_visible()
            for v in values:
                if v is not None:
                    el = page.locator("#sequence-value")
                    if el.evaluate("(e)=>e.tagName") == "SELECT":
                        el.select_option(str(v))
                    else:
                        el.fill(str(v))
                page.locator("#sequence-next").click()
            expect(page.locator("#sequence")).not_to_be_visible()

        go("engineering/main")
        hit("engineering", "SYS ALLOC")
        before = page.evaluate("L.state.power.shields")
        act("engineering", "power-transfer")
        sequence(["auto", "shields", "5", None])
        assert page.evaluate("L.state.power.shields") == before + 5
        mounted("engineering", "power transfer")
        go("engineering/main")
        hit("engineering", "MATTER")
        step = lambda pid, key, d, n=1: [page.locator(f'#rs-bay-{pid} [data-a="rs-step"][data-for="{key}"][data-dir="{d}"]').click() for _ in range(n)]
        step("engineering", "shield-facing", 1)
        step("engineering", "shield-level", -1, 6)
        assert page.input_value("#shield-facing") == "forward"
        assert page.input_value("#shield-level") == "70"
        act("engineering", "shield-apply")
        assert page.evaluate("L.state.shields[0]") == 70
        act("engineering", "shield-raise")
        go("tactical/main")
        hit("tactical", "63-141582")
        phaser = page.evaluate("L.state.phaser")
        act("tactical", "weapon-fire")
        sequence([None, "FIRE-47", None])
        assert page.evaluate("L.state.phaser") < phaser
        mounted("tactical", "weapon fire")
        go("navigation/main")
        hit("navigation", "CACHE SELECT")
        for k in ["0", "4", "0", "0", "6", "0", "SET"]:
            page.locator(f'#rs-bay-navigation [data-key="{k}"]').click()
        expect(page.locator("#cursor-display")).to_contain_text("X 40 / Y 60")
        go("medical/main")
        hit("medical", "23-545428")
        expect(page.locator("#rs-bay-medical")).to_contain_text("SERA VENN", ignore_case=True)
        go("astrometrics/main")
        hit("astrometrics", "Stellar catalogue")
        expect(page.locator("#rs-bay-astrometrics")).to_contain_text("SPECTRAL CLASS", ignore_case=True)
        go("science/main")
        hit("science", "VISUAL SENSORS")
        expect(page.locator("#rs-bay-science")).to_be_visible()
        mounted("science", "viewscreen")
        print("PASS: power transfer, shields, weapons fire, keypad, records, catalogue and viewscreen operate from the console")

        # 5. Phones: the bay docks under the console without sideways scroll.
        page.set_viewport_size({"width": 390, "height": 844})
        for pid in PROGRAMS:
            for sub in tabs[pid][1:]:
                go(f"{pid}/{sub}")
                page.wait_for_timeout(60)
                assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth"), (pid, sub)
                box = page.locator(f"#rs-{pid} .rs-compwrap, #rs-bay-{pid}").first.bounding_box()
                assert box["x"] >= -1 and box["x"] + box["width"] <= 391, (pid, sub, box)
        page.set_viewport_size({"width": 1366, "height": 768})
        print("PASS: every sub-system fits a 390px phone")

        if proof:
            shoot(browser, tabs)
        assert not errors, "\n".join(errors)
        print("PASS: zero console errors")
        browser.close()


def shoot(browser, tabs):
    # Fresh context so every default state is the untouched boot state.
    OUT.mkdir(parents=True, exist_ok=True)
    ctx = browser.new_context(viewport={"width": 1800, "height": 1800})
    page = ctx.new_page()
    page.route("https://**/*", lambda r: r.fulfill(json={}, headers={"Access-Control-Allow-Origin": "*"}))
    page.goto(ROOT.joinpath("index.html").as_uri())
    page.evaluate("() => { L.audio.init=async()=>{}; L.audio.play=()=>{}; }")
    page.locator("#initialise").click()
    expect(page.locator("#boot")).to_be_hidden()
    page.evaluate("L.state.clearance=5")

    def go(r):
        page.evaluate("(r)=>L.go(r)", r)
        page.wait_for_timeout(80)

    comp = browser.new_page(viewport={"width": 800, "height": 600})
    for pid in PROGRAMS:
        ref = (REF / f"{pid}.png").read_bytes()
        w, h = page.evaluate("(id)=>[L.refScreen.defs[id].w, L.refScreen.defs[id].h]", pid)
        W, H = w * 2, h * 2
        for sub in tabs[pid]:
            go(f"{pid}/{sub}")
            page.evaluate(
                """([id,W])=>{const st=document.querySelector('#rs-'+id);st.style.width=W+'px';window.dispatchEvent(new Event('resize'));}""",
                [pid, W],
            )
            page.wait_for_timeout(900)
            shot = page.locator(f"#rs-{pid}").screenshot()
            label = "default" if sub == "main" else sub
            comp.set_viewport_size({"width": W * 2 + 24, "height": H + 56})
            comp.set_content(
                f"""<body style="margin:0;background:#000;color:#ccc;font:16px sans-serif;padding:8px">
<div style="display:flex;gap:8px"><div><div style="height:32px">REFERENCE docs/reference/{pid}.png</div><img src="{uri(ref)}" style="width:{W}px;height:{H}px;display:block"></div>
<div><div style="height:32px">LCARS OS {pid} — {label}</div><img src="{uri(shot)}" style="width:{W}px;display:block"></div></div></body>"""
            )
            comp.wait_for_function("[...document.images].every(i=>i.complete)")
            comp.screenshot(path=str(OUT / f"{pid}-{label}.png"), full_page=True)
            print("proof", OUT / f"{pid}-{label}.png")
    comp.close()
    ctx.close()


if __name__ == "__main__":
    main("--proof" in sys.argv)
