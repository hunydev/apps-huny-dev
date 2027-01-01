"""Revisit published URLs in a read-only job. Never rewrite project copy."""
import hashlib
import json
import os
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image, ImageChops, ImageStat
from discover import HOST, OMIT, ROOT, fingerprint

EXTERNAL = {"huny.dev", "riano.app", "hwanse.dev", "youself.app"}
GATE = re.compile(
    r"just a moment|attention required|verify (?:you are|you're) human|"
    r"access denied|bad gateway|not found|site (?:unavailable|suspended)|"
    r"application error|internal server error|under maintenance|forbidden|"
    r"사이트에 연결할 수 없|페이지를 찾을 수 없|접근이 차단|서비스 점검|"
    r"^(?:error\s*)?(?:403|404|50[0234])\b", re.I)


def projects():
    catalog = json.loads((ROOT/"apps.json").read_text("utf8"))
    for app in catalog["apps"]:
        url = urlsplit(app["url"])
        host = url.hostname
        if (url.scheme != "https" or url.netloc != host or not host or host in OMIT
                or not (HOST.fullmatch(host) or host in EXTERNAL)
                or app["thumbnail"] != f"/assets/projects/{host}.webp"):
            raise ValueError("Unexpected capture target")
        yield host, app, ROOT/"site"/app["thumbnail"][1:]


def weekday(host):
    # Keep the day stable as other apps are added or rearranged.
    return int(fingerprint(host), 16) % 7


def difference(a, b):
    # Average down to 10px blocks before comparing colors, ignoring font
    # antialiasing, image encoding and small changes like a clock or counter.
    small = [im.resize((144, 90), Image.Resampling.BOX) for im in (a, b)]
    r, g, b = ImageChops.difference(*small).split()
    hist = ImageChops.lighter(r, ImageChops.lighter(g, b)).histogram()
    return sum(hist[32:]) / sum(hist)


def usable(app, evidence, image):
    title = evidence["title"].strip()
    text = evidence["text"].strip()
    clock = (app["url"] == "https://clock.huny.dev/" and title.endswith(app["title"])
             and re.fullmatch(r"현재 시각 (?:[01]?\d|2[0-3])시 [0-5]?\d분",text))
    if (not title or (len(text) < 45 and not clock) or GATE.search(title) or GATE.search(text[:180])
            or re.match(r"^(로그인|sign in|log in|login|loading|로딩 중)(\s*[-|·…]|$)",title,re.I)
            or max(ImageStat.Stat(image.resize((144,90))).stddev) < 12):
        return False
    # A new design still needs evidence that it's the listed project.
    page = (title+" "+text).casefold()
    name = urlsplit(app["url"]).hostname.split(".")[0]
    labels = [app["title"], app["en"]["title"], name]
    return any(len(label)>=3 and label.casefold() in page for label in labels) or (
        len(name)==2 and re.search(r"\b"+re.escape(name)+r"\b",title,re.I) is not None)


def inspect(pw, app, old, capture):
    url = app["url"]
    host = urlsplit(url).hostname
    shots = []
    for _ in range(2):
        result = capture(pw, host, listed_url=url)
        if not result or not usable(app, *result):
            return "unavailable or unverified", None
        shot = result[1]
        if difference(old, shot) < .12:
            return "unchanged", None
        shots.append(shot)
    if difference(*shots) > .025:
        return "unstable", None
    return "changed", shots[-1]


def run():
    from playwright.sync_api import sync_playwright
    from review import capture
    today = datetime.now(timezone(timedelta(hours=9))).weekday()
    selection = os.environ.get("REFRESH_TARGET") or "today"
    batch = [(host, app, path) for host, app, path in projects()
             if app.get("capture") != "manual"
             and (selection in ("all",host) or (selection=="today" and weekday(host)==today))]
    if not batch and selection not in ("all","today"):
        raise ValueError("Choose today, all, or an existing catalog hostname")
    out = Path(os.environ["RUNNER_TEMP"])/"catalog-refresh"
    out.mkdir(exist_ok=True)
    changes = {}
    report = []
    with sync_playwright() as pw:
        for host, app, path in batch:
            with Image.open(path) as old:
                reason, shot = inspect(pw,app,old.convert("RGB"),capture)
            if shot is not None:
                shot.save(out/(host+".webp"),"WEBP",quality=90,method=6)
                changes[host] = {"url":app["url"],"before":hashlib.sha256(path.read_bytes()).hexdigest()}
            report.append(f"- {host} · {reason}")
            print(report[-1],flush=True)
    with open(os.environ["GITHUB_STEP_SUMMARY"],"a",encoding="utf8") as summary:
        print(f"### Captures · checked {len(batch)}, changed {len(changes)}",*report,sep="\n",file=summary)
    if batch and all("unavailable" in row for row in report):
        raise RuntimeError("No verified capture. Check browser and network availability.")
    (out/"manifest.json").write_text(json.dumps(changes),"utf8")
    with open(os.environ["GITHUB_OUTPUT"],"a") as output:
        print("publish="+("yes" if changes else "no"),file=output)


def apply():
    # Only the publisher has write permission. Recheck host, URL, previous
    # bytes, dimensions and format against the latest main checkout.
    inbox = Path(os.environ["RUNNER_TEMP"])/"catalog-refresh"
    changes = json.loads((inbox/"manifest.json").read_text("utf8"))
    current = {host:(app,path) for host,app,path in projects()}
    if not isinstance(changes,dict) or not changes.keys() <= current.keys():
        raise ValueError("Invalid capture manifest")
    for host, claim in changes.items():
        app, path = current[host]
        if claim != {"url":app["url"],"before":hashlib.sha256(path.read_bytes()).hexdigest()}:
            print("Skipping a newer manual update:",host)
            continue
        src = inbox/(host+".webp")
        if src.is_symlink() or src.stat().st_size > 3_000_000:
            raise ValueError("Invalid capture size")
        with Image.open(src) as shot, Image.open(path) as old:
            if (shot.format!="WEBP" or shot.size!=(1440,900) or shot.mode!="RGB"
                    or shot.is_animated or difference(old.convert("RGB"),shot)<.11):
                raise ValueError("Invalid replacement")
            shot.load()
        path.write_bytes(src.read_bytes())
        print("Updated:",host)


if __name__=="__main__":
    import sys
    apply() if sys.argv[1:]==["--apply"] else run()
