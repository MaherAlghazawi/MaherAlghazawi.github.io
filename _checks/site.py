"""Run after jekyll build. No network or third-party packages required."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree
import base64
import hashlib
import json
import sys

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
BASE = "https://maheralghazawi.github.io"
sitemap = (ROOT / "sitemap.txt").read_text().split()
locations = ElementTree.parse(ROOT / "sitemap.xml").findall(".//{*}loc")
assert sorted(x.text for x in locations) == sorted(sitemap)
assert len(sitemap) == len(set(sitemap))
links = set()
pages = {}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.headings = 0
        self.alternates = {}
        self.policy = ""
        self.script = None
        self.schema = None
        self.language = None
        self.canonical = None
        self.social = None
        self.next = None

    def handle_starttag(self, tag, attrs):
        info = dict(attrs)
        if "id" in info:
            assert info["id"] not in self.ids, (self.path, info["id"])
            self.ids.add(info["id"])
        if tag == "html":
            self.language = info["lang"]
            assert info["dir"] == ("rtl" if self.language == "ar" else "ltr")
        if tag == "h1":
            self.headings += 1
        if tag == "img":
            assert {"alt", "src", "width", "height"} <= info.keys(), (self.path, attrs)
            for source in info.get("srcset", "").split(","):
                if source.strip():
                    links.add(urljoin(self.path, source.strip().split()[0]))
        if info.get("http-equiv") == "Content-Security-Policy":
            self.policy = info["content"]
        if tag == "script" and "src" not in info:
            self.script = info.get("type", "bootstrap")
        if tag == "meta" and info.get("property") == "og:image":
            self.social = info["content"]
            links.add(self.social)
        if tag == "link" and info.get("rel") == "canonical":
            self.canonical = info["href"]
        if tag == "link" and info.get("rel") == "alternate":
            self.alternates[info["hreflang"]] = info["href"]
        if tag == "a" and info.get("rel") == "next":
            self.next = info["href"]
        for key in ("href", "src"):
            if key in info:
                links.add(urljoin(self.path, info[key]))

    def handle_endtag(self, tag):
        if tag == "script":
            self.script = None

    def handle_data(self, data):
        if self.script == "bootstrap":
            digest = base64.b64encode(hashlib.sha256(data.encode()).digest()).decode()
            assert f"'sha256-{digest}'" in self.policy, "Update the script-src hash for the theme bootstrap"
        if self.script == "application/json":
            for dest in json.loads(data).values():
                links.add(urljoin(self.path, dest))
        if self.script == "application/ld+json":
            self.schema = json.loads(data)["@graph"]


for url in sitemap:
    path = urlsplit(url).path
    page = Page(url)
    page.feed((ROOT / path.lstrip("/") / "index.html").read_text())
    pages[path] = page
    assert page.headings == 1 and page.schema and page.social, path
    assert page.canonical == page.alternates[page.language] == url
    assert page.alternates["en"] == page.alternates["x-default"]
    assert page.alternates["ar"] == BASE + "/ar" + page.alternates["en"][len(BASE):]
    if page.schema[0]["@type"] == "CollectionPage":
        items = page.schema[0]["mainEntity"]["itemListElement"]
        for item in items:
            assert item["name"] and item["url"] in sitemap
        assert {item["url"] for item in items} == {u for u in sitemap if u.startswith(url) and u != url}
    if page.schema[0]["@type"] == "CreativeWork":
        assert page.next and page.next != path, path

for url in links:
    if not url.startswith(BASE + "/"):
        continue
    target = urlsplit(url)
    if target.path in pages:
        if target.fragment:
            assert target.fragment in pages[target.path].ids, url
    else:
        assert (ROOT / target.path.lstrip("/")).is_file(), url
print(f"Verified {len(pages)} pages and {len(links)} unique link and resource targets (local files and fragments checked).")
