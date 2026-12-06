"""Build both languages and the public catalog from apps.json."""
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
DIST = ROOT / "dist"


def build():
    catalog = json.loads((ROOT / "apps.json").read_text("utf-8"))
    localized = {"ko": [], "en": []}
    hosts = set()
    for app in catalog["apps"]:
        url = urlsplit(app["url"])
        host = url.hostname
        if url.scheme != "https" or not host or url.netloc != host or host in hosts:
            raise ValueError(f"Invalid or duplicate project URL: {app['url']}")
        hosts.add(host)
        relative = f"assets/projects/{host}.webp"
        if app["thumbnail"] != "/" + relative or not (SITE / relative).is_file():
            raise ValueError(f"Missing capture for {host}")
        if not re.fullmatch(r"#[a-fA-F0-9]{6}", app["tint"]):
            raise ValueError(f"Invalid frame color for {host}")
        for lang, prefix in [("ko", ""), ("en", "../")]:
            copy = app if lang == "ko" else app["en"]
            fields = {k: copy[k] for k in ("title", "category", "description")}
            if not all(isinstance(s, str) and s.strip() for s in fields.values()):
                raise ValueError(f"Incomplete {lang} project copy for {host}")
            localized[lang].append(dict(host=host, url=app["url"], **fields,
                                        tint=app["tint"], zoom=app["zoom"],
                                        origin=app["origin"], image=prefix + relative))
    if not hosts:
        raise ValueError("Catalog is empty")
    shutil.copytree(SITE, DIST, dirs_exist_ok=True)
    for lang, path in [("ko", "index.html"), ("en", "en/index.html")]:
        template = (SITE / path).read_text("utf-8")
        if template.count("__CATALOG__") != 1:
            raise ValueError(f"Missing catalog placeholder in {path}")
        data = json.dumps(localized[lang], ensure_ascii=False).replace("<", "\\u003c")
        (DIST / path).write_text(template.replace("__CATALOG__", data), encoding="utf-8")
    shutil.copyfile(ROOT / "apps.json", DIST / "apps.json")
    print(f"Built {len(hosts)} projects in Korean and English.")


if __name__ == "__main__":
    build()
