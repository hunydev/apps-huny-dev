"""Apply bounded catalog data from the read-only browser/model job."""
import json
import os
import re
import shutil
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image
from discover import ROOT, HOST, OMIT, fingerprint


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n",encoding="utf-8")


def checked_text(value, limit):
    if (not isinstance(value,str) or not 1 <= len(value.strip()) <= limit
            or re.search(r"[\x00-\x1f<>]|https?://",value,re.I)):
        raise ValueError("Invalid project copy")
    return value.strip()


def apply():
    inbox = Path(os.environ["RUNNER_TEMP"]) / "catalog-review"
    results = json.loads((inbox/"reviews.json").read_text("utf-8"))
    if not isinstance(results,list) or len(results)>4:
        raise ValueError("Invalid review batch")
    catalog = json.loads((ROOT/"apps.json").read_text("utf-8"))
    state = json.loads((ROOT/"reviewed.json").read_text("utf-8"))
    if (inbox/"inventory.json").is_file():
        audit = json.loads((inbox/"inventory.json").read_text("utf-8"))
        if (set(audit) != {"date","source","hostCount"} or audit["source"] not in ("public","cloudflare","fallback")
                or type(audit["hostCount"]) is not int or not 0<audit["hostCount"]<100000
                or abs((date.fromisoformat(audit["date"])-date.today()).days)>1):
            raise ValueError("Invalid inventory checkpoint")
        state["inventory"] = audit
    hosts = {urlsplit(a["url"]).hostname for a in catalog["apps"]}
    accepted = []
    for row in results:
        if "retryDays" in row:
            key = row["id"]
            if not re.fullmatch("[0-9a-f]{64}",key) or row["retryDays"] not in (2,30):
                raise ValueError("Invalid retry entry")
            state["retryAfter"][key]=(date.today()+timedelta(days=row["retryDays"])).isoformat()
            continue
        host = row["host"]
        if not HOST.fullmatch(host) or host in OMIT:
            raise ValueError("Invalid host")
        if host in hosts or fingerprint(host) in state["previouslyReviewed"]:
            continue
        title = checked_text(row["title"],64)
        localized = {lang:{"title":title,"description":checked_text(row[lang+"Description"],360),
                           "category":checked_text(row[lang+"Category"],36)} for lang in ("ko","en")}
        src = inbox/(host+".webp")
        if src.is_symlink() or src.stat().st_size > 3_000_000:
            raise ValueError("Invalid capture size")
        with Image.open(src) as image:
            if image.format!="WEBP" or image.size!=(1440,900):
                raise ValueError("Invalid capture")
            image.load()
        target = f"assets/projects/{host}.webp"
        shutil.copyfile(src,ROOT/"site"/target)
        accepted.append({"url":"https://"+host+"/",**localized["ko"],"thumbnail":"/"+target,
                         "en":localized["en"],"tint":"#c6d4cc","zoom":1,"origin":"50% 50%"})
        hosts.add(host)
        state["retryAfter"].pop(fingerprint(host),None)
    catalog["apps"][1:1]=accepted
    if accepted:
        write(ROOT/"apps.json",catalog)
    write(ROOT/"reviewed.json",state)
    with open(os.environ["GITHUB_STEP_SUMMARY"],"a",encoding="utf-8") as summary:
        print(f"Reviewed {len(results)} · Added {len(accepted)} · Catalog {len(catalog['apps'])}",file=summary)
        for app in accepted:
            print("- "+app["url"],file=summary)


if __name__=="__main__":
    apply()
