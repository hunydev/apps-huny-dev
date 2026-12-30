"""Discover new public project candidates without exporting DNS records."""
import hashlib
import ipaddress
import json
import os
import re
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit
from urllib.error import URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
LABEL = r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"
HOST = re.compile(rf"(?=.{{1,253}}$)(?:{LABEL}\.)+huny\.dev")
OMIT = {"apps.huny.dev", "www.huny.dev", "seminar.huny.dev"}
ZONE = "1a894b79880a3d97e77898f66ebe24cf"


def get(url, headers=None):
    request = Request(url, headers={"User-Agent": "HunyDev-App-Catalog", **(headers or {})})
    with urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8")


def fingerprint(host):
    return hashlib.sha256(host.encode("ascii")).hexdigest()


def public_record(row):
    if row.get("type") not in ("A", "AAAA", "CNAME", "WORKER"):
        return False
    if row["type"] in ("A", "AAAA") and not row.get("proxied"):
        return ipaddress.ip_address(row["content"]).is_global
    return True


def cloudflare():
    token = os.environ["CF_DNS_READ_TOKEN"]
    hosts = set()
    page = 1
    while True:
        url = f"https://api.cloudflare.com/client/v4/zones/{ZONE}/dns_records?per_page=100&page={page}"
        data = json.loads(get(url, {"Authorization": "Bearer " + token}))
        if not data.get("success"):
            raise RuntimeError("Cloudflare DNS inventory failed")
        hosts.update(r["name"] for r in data["result"] if public_record(r))
        if page >= data["result_info"]["total_pages"]:
            return hosts
        page += 1


def directory_hosts():
    directory = json.loads(get("https://sites.huny.dev/api/records"))["records"]
    return {r["name"] for r in directory if r["zone_name"] == "huny.dev" and public_record(r)}


def gallery_hosts():
    gallery = get("https://hunydev.github.io/")
    match = re.search(r"const works\s*=\s*(\[.*?\]);\s*const copy", gallery, re.S)
    return {card["host"] for card in json.loads(match[1])} if match else set()


def repo_hosts():
    hosts = set()
    page = 1
    github_token = os.environ.get("GH_READ_TOKEN")
    headers = {"Authorization": "Bearer "+github_token} if github_token else {}
    while True:
        repos = json.loads(get(f"https://api.github.com/users/hunydev/repos?type=owner&per_page=100&page={page}", headers))
        for repo in repos:
            if not repo["fork"] and repo.get("homepage"):
                hosts.add(urlsplit(repo["homepage"]).hostname or "")
        if len(repos) < 100:
            break
        page += 1
    return hosts


def inventory():
    sources = [("directory",directory_hosts),("gallery",gallery_hosts),("github",repo_hosts)]
    if os.environ.get("CF_DNS_READ_TOKEN"):
        sources.insert(0,("cloudflare",cloudflare))
    hosts, used = set(), []
    for name, read in sources:
        try:
            found = {h for h in read() if HOST.fullmatch(h)}
            if not found:
                raise ValueError("No hosts")
        except (OSError, URLError, RuntimeError, ValueError, KeyError, TypeError) as exc:
            print(f"::warning::{name} unavailable ({getattr(exc,'code',type(exc).__name__)}). Continuing with other sources.")
            continue
        hosts.update(found)
        used.append(name)
        if name == "cloudflare":
            break
    if not hosts:
        raise RuntimeError("No project inventory available")
    source = "cloudflare" if "cloudflare" in used else "public" if "directory" in used else "fallback"
    message = f"Inventory: {', '.join(used)} · {len(hosts)} hosts"
    if source == "fallback":
        message += " · DNS unavailable. Set CF_DNS_READ_TOKEN for zone inventory."
    print(message)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a",encoding="utf-8") as summary:
            print(message,file=summary)
    return hosts, source


def candidates():
    catalog = json.loads((ROOT / "apps.json").read_text("utf-8"))["apps"]
    listed = {urlsplit(a["url"]).hostname for a in catalog}
    state = json.loads((ROOT / "reviewed.json").read_text("utf-8"))
    excluded = set(state["previouslyReviewed"])
    retry = state["retryAfter"]
    today = date.today().isoformat()
    discovered, source = inventory()
    hosts = [h for h in discovered if h not in listed | OMIT
             and fingerprint(h) not in excluded and retry.get(fingerprint(h), "") <= today]
    batch = sorted(hosts, key=lambda h: (retry.get(fingerprint(h), ""), h))[:4]
    previous = state.get("inventory", {})
    audit = None
    if previous.get("date","")[:7] != today[:7] or previous.get("source") != source:
        audit = {"date":today,"source":source,"hostCount":len(discovered)}
    return batch, audit


if __name__ == "__main__":
    result, audit = candidates()
    tmp = Path(os.environ["RUNNER_TEMP"])
    target = tmp / "catalog-candidates.json"
    target.write_text(json.dumps(result), encoding="utf-8")
    if audit:
        out = tmp / "catalog-review"
        out.mkdir(exist_ok=True)
        (out/"inventory.json").write_text(json.dumps(audit),encoding="utf-8")
        if not result:
            (out/"reviews.json").write_text("[]",encoding="utf-8")
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        print(f"count={len(result)}", file=output)
        print("publish="+("yes" if result or audit else "no"), file=output)
    print(f"{len(result)} new or due for review.")
