"""Render each reference-matched main console next to its reference image.

python tests/reference_match.py [id ...]
Writes docs/screenshots/reference-match/<id>.png (reference left, LCARS OS
right, both at 2x the reference size) and prints a mean pixel difference
(0 = identical, lower is closer) computed at the reference's own size.
The reference images live in docs/reference/<id>.png and are never loaded
by the application itself.
"""
from pathlib import Path
import base64, sys
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / "docs" / "reference"
OUT = ROOT / "docs" / "screenshots" / "reference-match"
SCREENS = ["engineering", "medical", "tactical", "navigation", "science", "astrometrics"]
SCALE = 2


def uri(png):
    return "data:image/png;base64," + base64.b64encode(png).decode()


def main(ids):
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 1800, "height": 1400})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(ROOT.joinpath("index.html").as_uri())
        page.evaluate("() => { L.audio.init=async()=>{}; L.audio.play=()=>{}; }")
        page.locator("#initialise").click()
        expect(page.locator("#boot")).to_be_hidden()
        comp = browser.new_page(viewport={"width": 800, "height": 600})
        for sid in ids:
            page.evaluate("(r)=>L.go(r)", sid + "/main")
            page.wait_for_timeout(400)
            w, h = page.evaluate("(id)=>[L.refScreen.defs[id].w, L.refScreen.defs[id].h]", sid)
            page.evaluate(
                """([id,s])=>{const st=document.querySelector('#rs-'+id);st.style.width=(L.refScreen.defs[id].w*s)+'px';window.dispatchEvent(new Event('resize'));}""",
                [sid, SCALE],
            )
            page.wait_for_timeout(900)
            shot = page.locator(f"#rs-{sid} .rs-canvas").screenshot()
            ref = (REF / f"{sid}.png").read_bytes()
            W, H = w * SCALE, h * SCALE
            comp.set_viewport_size({"width": W * 2 + 24, "height": H + 16})
            comp.set_content(
                f"""<body style="margin:0;background:#000;display:flex;gap:8px;padding:8px">
<img id=a src="{uri(ref)}" style="width:{W}px;height:{H}px;display:block">
<img id=b src="{uri(shot)}" style="width:{W}px;height:{H}px;display:block"></body>"""
            )
            comp.wait_for_function("[...document.images].every(i=>i.complete)")
            comp.screenshot(path=str(OUT / f"{sid}.png"), full_page=True)
            score = comp.evaluate(
                f"""()=>{{const c=document.createElement('canvas');c.width={w};c.height={h};const x=c.getContext('2d');
                const g=(img)=>{{x.clearRect(0,0,{w},{h});x.drawImage(img,0,0,{w},{h});return x.getImageData(0,0,{w},{h}).data}};
                const A=g(document.getElementById('a')),B=g(document.getElementById('b'));let s=0;
                for(let i=0;i<A.length;i+=4)s+=Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2]);
                return (s/({w}*{h}*3)).toFixed(2)}}"""
            )
            print(f"{sid}: mean diff {score} -> {OUT / (sid + '.png')}")
        assert not errors, "\n".join(errors)
        browser.close()


if __name__ == "__main__":
    main(sys.argv[1:] or SCREENS)
