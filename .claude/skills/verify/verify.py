#!/usr/bin/env python3
"""Open STEWRD in a real browser and use it the way a custodian would.

    python3 .claude/skills/verify/verify.py            everything
    python3 .claude/skills/verify/verify.py pages      every page, phone and laptop
    python3 .claude/skills/verify/verify.py tools      the logbook, a photo check, the report form
    ... --shots DIR                                    also save a screenshot of each page

Needs Python's playwright and a Chrome or Chromium. The AI service is always faked:
no key is used and no photo leaves the machine. Exits 1 if anything fails.
"""
import base64, functools, http.server, json, os, pathlib, shutil, struct, sys, threading, urllib.parse
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[3]
PAGES = ["", "tools.html", "research.html", "roadmap.html", "404.html", "agent-1/", "agent-2/", "demo/"]
SIZES = {"phone": (390, 844), "laptop": (1366, 850)}
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
FONTS = ("fonts.googleapis.com", "fonts.gstatic.com")
fails = []

def check(ok, what, detail=""):
    print(("ok    " if ok else "FAIL  ") + what + (f": {detail}" if detail and not ok else ""))
    if not ok: fails.append(what)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):  # the live site sits under /stewrd/, and 404.html relies on that
        return super().translate_path(path[7:] if path.startswith("/stewrd/") else "/outside-the-site")
    def log_message(self, *a): pass

def serve():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_port}/stewrd/"

def phone_photo(pg):
    """A large sideways photo with a GPS position and phone name in it, as a phone would save it."""
    jpg = base64.b64decode(pg.evaluate("""() => { const c = document.createElement('canvas'); c.width = 4000; c.height = 3000;
        c.getContext('2d').fillRect(0, 0, 4000, 3000); return c.toDataURL('image/jpeg').split(',')[1]; }"""))
    e = lambda tag, kind, n, val: struct.pack("<HHI4s", tag, kind, n, val)
    gps_at = 8 + 2 + 3 * 12 + 4; deg_at = gps_at + 2 + 2 * 12 + 4
    tiff = (struct.pack("<2sHIH", b"II", 42, 8, 3) + e(0x0110, 2, 4, b"Pho\0") + e(0x0112, 3, 1, struct.pack("<HH", 6, 0))
            + e(0x8825, 4, 1, struct.pack("<I", gps_at)) + bytes(4)
            + struct.pack("<H", 2) + e(1, 2, 2, b"S\0\0\0") + e(2, 5, 3, struct.pack("<I", deg_at)) + bytes(4) + struct.pack("<6I", 37, 1, 46, 1, 0, 1))
    app1 = b"Exif\0\0" + tiff
    return jpg[:2] + b"\xff\xe1" + struct.pack(">H", len(app1) + 2) + app1 + jpg[2:]

def watch(ctx, base, ai=None, sent=None):
    """Block the outside world. Record anything a page tries to reach, and answer the AI call with `ai`:
    the answer's text, a whole reply (dict), a refused connection (None in a list), or held back for later (an empty list)."""
    seen = []
    def route(r):
        url = r.request.url
        if url.startswith(base) or url.startswith(("data:", "blob:")): return r.continue_()
        host = urllib.parse.urlparse(url).hostname
        if host in FONTS: return r.fulfill(status=200, content_type="text/css", body="")
        seen.append(host)
        if ai is not None and host in ("api.anthropic.com", "api.openai.com"):
            if sent is not None and r.request.method == "POST": sent.append(json.loads(r.request.post_data))
            if ai == [None]: return r.abort()
            if isinstance(ai, list): return ai.append(r)
            return reply(r, ai)
        return r.abort()
    ctx.route("**/*", route)
    return seen

def reply(r, ai):
    """Answer as Claude does: its thinking first, then the text."""
    body = ai if isinstance(ai, dict) else {"content": [{"type": "thinking", "thinking": "", "signature": "x"}, {"type": "text", "text": ai}], "stop_reason": "end_turn"}
    r.fulfill(status=body.get("status", 200), content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps(body))

def pages(b, base, shots):
    for size, (w, h) in SIZES.items():
        for p in PAGES:
            ctx = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
            seen, errs = watch(ctx, base), []
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("response", lambda r: errs.append(f"{r.status} {r.url}") if r.status >= 400 else None)
            pg.goto(base + p, wait_until="load"); pg.wait_for_timeout(600)
            name = f"{size} {p or 'index.html'}"
            check(not errs, f"{name}: no script errors or missing files", "; ".join(errs[:3]))
            over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
            check(over <= 1, f"{name}: no sideways scroll", f"{over}px too wide")
            check(not seen, f"{name}: contacts nobody but Google Fonts", ", ".join(sorted(set(seen))))
            noalt = pg.evaluate("[...document.images].filter(i => !i.hasAttribute('alt')).map(i => i.src)")
            check(not noalt, f"{name}: every image has alt text", ", ".join(noalt[:3]))
            if size == "phone":
                for bad in broken_links(pg, base): check(False, f"{name}: link works", bad)
            if shots:
                pg.screenshot(path=str(shots / f"{size}-{(p or 'index').strip('/').replace('.html', '')}.png"))
            ctx.close()

def broken_links(pg, base):
    here = pg.url.split("#")[0]
    for href in sorted(set(pg.evaluate("[...document.querySelectorAll('a[href]')].map(a => a.href)"))):
        for prefix in (base, "https://mightytonylun.github.io/stewrd/"):
            if not href.startswith(prefix): continue
            path, _, frag = href[len(prefix):].partition("#")
            f = ROOT / urllib.parse.unquote(path.split("?")[0])
            if f.is_dir(): f = f / "index.html"
            if not f.exists(): yield href
            elif frag and f.suffix == ".html" and base + path != here and f'id="{frag}"' not in f.read_text("utf8") \
                    and not path.startswith(("agent-", "demo")): yield href

def logbook(pg): return pg.evaluate("(JSON.parse(localStorage.getItem('stewrd_logbook_v1')) || {entries: []}).entries")

def log(pg, part, cond, note=""):
    pg.locator("[data-open=log]:visible").first.click()
    pg.fill("#mPart", part); pg.locator(f"#logForm label:has(i.{cond})").click(); pg.fill("#mNote", note)
    pg.click("#logForm button[type=submit]")

CHECKS = "leaning loose rust collapsed crack wet decay plants surface wear".split()
def saw(summary="Test", seen=(), clear="yes", **over):
    """The AI's answers to the checks: everything "no" unless said otherwise."""
    return json.dumps({"checks": {"clear": clear, **{c: over.get(c, "no") for c in CHECKS}}, "seen": list(seen), "summary": summary})
GRADES = {"Good": {}, "Fair": {"wear": "yes"}, "Poor": {"crack": "yes"}, "Critical": {"loose": "yes"}}

def photo_check(b, base, answer, sent=None, real=False, pic=None, ai="anthropic", say=None, before=None):
    """One photo check with a faked AI answer. Returns the page, the hosts it contacted and its context."""
    ctx = b.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    seen, pg = watch(ctx, base, ai=answer, sent=sent), ctx.new_page()
    pg.on("pageerror", lambda e: check(False, "photo check: no script errors", str(e)))
    pg.goto(base + "agent-1/")
    pg.evaluate("ai => { localStorage.setItem('stewrd_provider', ai); localStorage.setItem('stewrd_api_key_' + ai, 'not-a-real-key'); }", ai)
    if before: pg.evaluate("e => localStorage.setItem('stewrd_logbook_v1', JSON.stringify({entries: e}))", before)
    pg.reload()
    pg.locator("[data-go=check]:visible").first.click()
    pic = pic or {"name": "ceiling.jpg", "mimeType": "image/jpeg", "buffer": phone_photo(pg)} if real or pic else {"name": "ceiling.png", "mimeType": "image/png", "buffer": PNG}
    pg.set_input_files("#fileIn", pic)
    pg.fill("#part", "Kitchen ceiling"); pg.click("#mainBtn")
    pg.click("#mainBtn"); check(not seen and pg.locator("#errQ").is_visible(), "photo check: nothing is sent until the four questions are answered")
    for q in ("worse", "fall", "damp", "moved"): pg.click(f"label[for=ask-{q}-{(say or {}).get(q, 'no')}]")
    pg.click("#mainBtn")
    if answer != []: pg.wait_for_selector("#result:not([hidden]), #err3:not([hidden]), #skipSecond:not([hidden])", timeout=8000)
    return pg, seen, ctx

def tools(b, base):
    # Log something by hand: no photo, no key, still there next time
    ctx = b.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    seen, pg = watch(ctx, base), ctx.new_page()
    hits = []; pg.on("dialog", lambda d: (hits.append(d.message), d.dismiss()))
    pg.goto(base + "agent-1/")
    log(pg, "Front steps", "Fair", "Loose tread"); log(pg, "Front steps", "Poor", "Tread has split")
    pg.reload()
    check([e["condition"] for e in logbook(pg)] in (["Fair", "Poor"], ["Poor", "Fair"]), "logbook: two entries kept after a reload")
    check(pg.locator("#changedSec").is_visible(), "logbook: Fair to Poor shows under Changed since last time")
    log(pg, '<img src=x onerror=alert(1)>', "Good", '<script>alert(2)</script>'); pg.reload(); pg.wait_for_timeout(300)
    check(not hits and pg.locator("img[src=x]").count() == 0, "logbook: typed text is never run as code")
    with pg.expect_download() as d: pg.click("#jsonBtn")
    check(len(json.loads(pathlib.Path(d.value.path()).read_text("utf8"))["entries"]) == 3, "logbook: full copy (JSON) holds every entry")
    check(not seen, "logbook: logging by hand sends nothing anywhere", ", ".join(seen))
    ctx.close()

    # Check a photo, with a good answer
    good = saw("Plaster is coming away", ["Loose plaster"], loose="yes")
    sent = []; pg, seen, ctx = photo_check(b, base, good, sent, real=True)
    img = sent[0]["messages"][0]["content"][0]["source"]; raw = base64.b64decode(img["data"])
    size = pg.evaluate("async s => { const i = new Image(); i.src = s; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }", "data:image/jpeg;base64," + img["data"])
    check(b"Exif" not in raw and img["media_type"] == "image/jpeg", "photo check: location and phone details are removed before sending")
    check(size == [1932, 2576], "photo check: the photo is sent the right way up, no larger than 2576px", str(size))
    check("cant_tell" in sent[0]["system"], "photo check: the AI is allowed to say it can't tell")
    check(not any(g in sent[0]["system"] for g in GRADES), "photo check: the AI is never asked for a grade")
    check(pg.inner_text("#s3-h").startswith("Critical, because "), "photo check: the result gives its reason", pg.inner_text("#s3-h"))
    check("Critical" in pg.inner_text("#resGrade") and "specialist" in pg.inner_text("#who"), "photo check: a Critical result says a specialist should act")
    check(set(seen) == {"api.anthropic.com"}, "photo check: the photo goes only to the chosen AI service", ", ".join(seen))
    pg.click("#mainBtn")
    check(len(logbook(pg)) == 1, "photo check: saves to the logbook"); ctx.close()

    # The one-photo caution goes with Good and Fair only, on screen and in the copied text
    for grade in ("Good", "Fair", "Poor", "Critical"):
        pg, seen, ctx = photo_check(b, base, saw(**GRADES[grade]))
        on = (pg.locator("#onePhoto").is_visible(), "from one photo" in pg.input_value("#reportText"))
        want = grade in ("Good", "Fair")
        check(on == (want, want), f"photo check: the one-photo caution is {'shown' if want else 'left out'} for {grade}", str(on)); ctx.close()

    # A photo that can't be judged asks for one more, once, and must not turn into a grade
    sent = []; pg, seen, ctx = photo_check(b, base, saw(clear="no"), sent, say={"fall": "unsure"})
    check(pg.inner_text("#s1-h") == "One more photo would help" and not pg.locator("#result").is_visible(), "photo check: an unclear photo asks for one more")
    pg.set_input_files("#fileIn", {"name": "b.png", "mimeType": "image/png", "buffer": PNG}); pg.wait_for_selector("#err3:not([hidden])")
    check(len(sent) == 2 and "Ask a professional" in pg.inner_text("#err3") and "Keep clear" in pg.inner_text("#err3"), "photo check: after two, it says it can't tell and to ask someone", pg.inner_text("#err3"))
    shown = pg.inner_text("#resGrade") if pg.locator("#result").is_visible() else ""
    check(not any(g in shown for g in ("Good", "Fair", "Poor", "Critical")), "photo check: an ungraded answer is not given a grade", f"shown as {shown.strip()}")
    check(len(logbook(pg)) == 0 and pg.inner_text("#mainBtn") == "Try another photo", "photo check: an ungraded photo offers another photo")
    pg.click("#handLog"); check(pg.input_value("#mPart") == "Kitchen ceiling", "photo check: an ungraded photo can be logged by hand, part name kept")
    ctx.close()

    # Carrying on with one photo, and Back from the second, both work
    pg, seen, ctx = photo_check(b, base, saw(wet="cant_tell"))
    pg.click("#skipSecond")
    check("Fair" in pg.inner_text("#resGrade") and "damp" in pg.inner_text("#unchecked") and len(seen) >= 1, "photo check: carrying on with one photo says what it couldn't check"); ctx.close()
    pg, seen, ctx = photo_check(b, base, saw(wet="cant_tell"))
    pg.click("#backBtn"); check(pg.locator("#step3").is_visible() and not pg.locator("#skipSecond").is_visible() and pg.get_attribute("#backBtn", "aria-label") == "Back", "photo check: Back from the second photo returns to the questions"); ctx.close()
    pg, seen, ctx = photo_check(b, base, saw(wet="cant_tell"))
    pg.go_back(); pg.wait_for_timeout(200)
    check(pg.locator("#step3").is_visible(), "photo check: the phone's own Back does the same"); ctx.close()
    # Losing signal at the second photo must not lose what the first one showed
    held = []; pg, seen, ctx = photo_check(b, base, held)
    while not held: pg.wait_for_timeout(50)
    reply(held[0], saw(wet="cant_tell", wear="yes")); pg.wait_for_selector("#skipSecond:not([hidden])")
    ctx.set_offline(True); pg.set_input_files("#fileIn", {"name": "b.png", "mimeType": "image/png", "buffer": PNG})
    check("offline" in pg.inner_text("#err3"), "photo check: no signal at the second photo is explained")
    ctx.set_offline(False); pg.click("#mainBtn")
    while len(held) < 2: pg.wait_for_timeout(50)
    reply(held[1], saw()); pg.wait_for_selector("#result:not([hidden])")
    check("Fair" in pg.inner_text("#resGrade") and "two photos" in pg.inner_text("#onePhoto"), "photo check: the first photo still counts once the signal is back"); ctx.close()
    held = []; pg, seen, ctx = photo_check(b, base, held)
    while not held: pg.wait_for_timeout(50)
    reply(held[0], saw(wet="cant_tell", wear="yes")); pg.wait_for_selector("#skipSecond:not([hidden])")
    pg.set_input_files("#fileIn", {"name": "b.png", "mimeType": "image/png", "buffer": PNG})
    while len(held) < 2: pg.wait_for_timeout(50)
    reply(held[1], saw(wet="yes")); pg.wait_for_selector("#result:not([hidden])")
    check("Poor" in pg.inner_text("#resGrade"), "photo check: the second photo is added to the first"); ctx.close()

    # What the person says counts, whatever the photo shows
    for say, want in (({"fall": "yes"}, "Critical"), ({"damp": "yes"}, "Poor"), ({"moved": "yes"}, "Poor"), ({"worse": "yes"}, "Fair")):
        pg, seen, ctx = photo_check(b, base, saw(), say=say)
        check(want in pg.inner_text("#resGrade") and pg.locator("#closer").is_visible() == ("worse" in say), f"photo check: a clean photo with {say} is {want}"); ctx.close()
    pg, seen, ctx = photo_check(b, base, saw(), say={"fall": "unsure"})
    check(pg.locator("#keepClear").is_visible() and "No one yet" not in pg.inner_text("#result"), "photo check: not sure if it could fall says to keep clear, and who should look")
    pg.evaluate("""() => { const d = new DataTransfer(); d.items.add(new File(['x'], 'x.png', {type: 'image/png'})); document.getElementById('dropZone').dispatchEvent(new DragEvent('drop', {dataTransfer: d, bubbles: true})); }""")
    check(pg.locator("#result").is_visible(), "photo check: a photo dropped on a result doesn't throw it away")
    pg.click("#mainBtn"); check("Keep clear" in logbook(pg)[0]["action"], "photo check: the keep clear warning is saved with the record"); ctx.close()

    # Answers about one part must not grade another
    pg, seen, ctx = photo_check(b, base, [None], say={"fall": "yes"})
    pg.click("#backBtn"); kept = pg.locator("#asks input:checked").count()
    pg.click("#backBtn"); pg.fill("#part", "Front door"); pg.click("#mainBtn")
    check(kept == 4 and pg.locator("#asks input:checked").count() == 0, "photo check: a new part name starts with fresh questions"); ctx.close()

    # A grade from the old method is not called a change; one logged by hand still is
    for source, says in (("photo check", "Can’t compare"), ("manual", "Got worse")):
        pg, seen, ctx = photo_check(b, base, saw(crack="yes"), before=[{"id": "a", "part": "Kitchen ceiling", "condition": "Good", "date": "2026-11-01T00:00:00.000Z", "source": source}])
        got = pg.inner_text("#changeNow"); pg.click("#mainBtn")
        check(got == says and pg.locator("#changedSec").is_visible() == (source == "manual") and logbook(pg)[1]["method"]
              and ("compared" in pg.inner_text("#summary")) == (source == "photo check"), f"photo check: an earlier {source} shows {says}", got); ctx.close()

    # Answers that come back in an untidy shape are still read
    messy = 'Here is my answer: {"checks": {"clear": "Yes", "leaning": "NO", "loose": false, "rust": "no", "collapsed": "no", "crack": "no", "wet": "no", "decay": "no", "plants": "no", "surface": "no", "wear": true}, "seen": ["Peeling paint"]} Hope that helps.'
    pg, seen, ctx = photo_check(b, base, messy)
    check("Fair" in pg.inner_text("#resGrade") and "Peeling paint" in pg.text_content("#issues"), "photo check: an untidy answer is still read"); ctx.close()

    # ChatGPT takes the same photo in its own request format
    sent = []; pg, seen, ctx = photo_check(b, base, {"choices": [{"message": {"content": good}, "finish_reason": "stop"}]}, sent, ai="openai")
    ask = sent[0]
    check("Critical" in pg.inner_text("#resGrade") and set(seen) == {"api.openai.com"}, "photo check: works with ChatGPT")
    check(ask["messages"][0]["role"] == "developer" and "max_completion_tokens" in ask and "max_tokens" not in ask
          and ask["messages"][1]["content"][0]["image_url"]["url"].startswith("data:image/jpeg"), "photo check: ChatGPT is asked in the form its current models accept"); ctx.close()

    # When something goes wrong, say what, and offer the right next step
    for what, answer, pic, says, button in (
        ("an answer cut short", {"content": [{"type": "thinking", "thinking": ""}], "stop_reason": "max_tokens"}, None, "stopped before it finished", "Try again"),
        ("a declined photo", {"content": [], "stop_reason": "refusal"}, None, "would not look at this photo", "Try another photo"),
        ("a refused key", {"status": 401, "error": {"message": "invalid x-api-key"}}, None, "check your AI key", "Try again"),
        ("a lost connection", [None], None, "Check your signal", "Try again"),
        ("a photo that won't open", good, {"name": "x.jpg", "mimeType": "image/jpeg", "buffer": b"not a photo"}, "was not sent", "Try another photo")):
        pg, seen, ctx = photo_check(b, base, answer, pic=pic)
        got = (pg.inner_text("#err3"), pg.inner_text("#mainBtn"))
        check(says in got[0] and got[1] == button and not pg.locator("#result").is_visible(), f"photo check: {what} is explained, with a way on", str(got))
        if button == "Try again" and answer != [None]: pg.click("#mainBtn"); pg.wait_for_selector("#err3:not([hidden])")
        ctx.close()

    # Going back while the AI is still looking must not put its answer on the next check
    held = []; pg, seen, ctx = photo_check(b, base, held)
    while not held: pg.wait_for_timeout(50)
    pg.click("#backBtn"); pg.click("#backBtn"); pg.fill("#part", "Front door"); pg.click("#mainBtn"); reply(held[0], good); pg.wait_for_timeout(400)
    check(pg.locator("#step3").is_visible() and pg.inner_text("#mainBtn") == "Check this photo", "photo check: a late answer is dropped after Back")
    for q in ("worse", "fall", "damp", "moved"): pg.click(f"label[for=ask-{q}-no]")
    pg.click("#mainBtn")
    while len(held) < 2: pg.wait_for_timeout(50)
    reply(held[1], saw("Sound")); pg.wait_for_selector("#result:not([hidden])"); pg.click("#mainBtn")
    check([(e["part"], e["condition"]) for e in logbook(pg)] == [("Front door", "Good")], "photo check: the next check saves its own part and grade"); ctx.close()

    # The spreadsheet uses the person's own date, opens cleanly, and any part name works
    ctx = b.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", timezone_id="Australia/Melbourne")
    watch(ctx, base); pg = ctx.new_page(); pg.goto(base + "agent-1/")
    pg.evaluate("""localStorage.setItem('stewrd_logbook_v1', JSON.stringify({entries: [{id: 'a', part: 'constructor', condition: 'Fair', date: '2026-12-23T22:00:00.000Z', note: '- café tile loose', source: 'manual'}]}))""")
    pg.reload()
    with pg.expect_download() as d: pg.click("#csvBtn")
    csv = pathlib.Path(d.value.path()).read_bytes().decode("utf8")
    check('"2026-12-24"' in csv, "logbook: the spreadsheet shows the local date", csv)
    check(csv.startswith("\ufeff") and "\"'- café" in csv, "logbook: the spreadsheet opens cleanly in Excel", csv); ctx.close()

    # The report form opens, and opens again with no signal
    ctx = b.new_context(viewport={"width": 820, "height": 1180}, reduced_motion="reduce")
    pg = ctx.new_page(); pg.goto(base + "agent-2/")
    pg.locator("[data-act=sample]:visible").first.click()
    try: pg.wait_for_selector("#view-report:not([hidden])", timeout=5000); ok = True
    except Exception: ok = False
    check(ok, "report form: the sample opens")
    pg.goto(base + "agent-2/")
    pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); pg.wait_for_timeout(800)
    pg.reload(); ctx.set_offline(True)
    try: pg.reload(timeout=8000); ok = pg.locator("[data-act=new]:visible").count() > 0
    except Exception: ok = False
    check(ok, "report form: opens with no signal"); ctx.close()

def main():
    args = sys.argv[1:]; shots = None
    if "--shots" in args:
        i = args.index("--shots"); shots = pathlib.Path(args[i + 1]); shots.mkdir(parents=True, exist_ok=True); del args[i:i + 2]
    want = args or ["pages", "tools"]
    exe = os.environ.get("CHROME") or next((p for p in map(shutil.which, ("google-chrome", "chromium", "chromium-browser")) if p), None)
    base = serve()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        if "pages" in want: pages(b, base, shots)
        if "tools" in want: tools(b, base)
        b.close()
    print(f"\n{len(fails)} failed" if fails else "\nall passed")
    sys.exit(bool(fails))

if __name__ == "__main__": main()
