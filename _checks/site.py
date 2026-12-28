"""Run after jekyll build. No network or third-party packages required."""
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree
import base64
import hashlib
import json
import sys

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
BASE = "https://maheralghazawi.com"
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
        self.title = ""
        self.in_title = False
        self.meta = {}
        self.switch = None
        self.outbound = set()

    def handle_starttag(self, tag, attrs):
        info = dict(attrs)
        if "id" in info:
            assert info["id"] not in self.ids, (self.path, info["id"])
            self.ids.add(info["id"])
        if tag == "html":
            self.language = info["lang"]
            assert info["dir"] == ("rtl" if self.language == "ar" else "ltr")
        if tag == "title":
            self.in_title = True
        if tag == "meta" and info.get("content"):
            self.meta[info.get("name") or info.get("property")] = info["content"]
        if tag == "a" and "href" in info:
            self.outbound.add(urljoin(self.path, info["href"]))
            if info.get("id") == "language-link":
                self.switch = urljoin(self.path, info["href"])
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
        if tag == "title":
            self.in_title = False
        if tag == "script":
            self.script = None

    def handle_data(self, data):
        if self.in_title:
            self.title += data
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

# Ensure that metadata, the language switch, the sitemap and the visible links agree.
names = {"en": "Maher Alghazawi", "ar": "ماهر الغزاوي"}
author_id = BASE + "/#person"
assert len({p.title for p in pages.values()}) == len(pages)
assert len({p.meta["description"] for p in pages.values()}) == len(pages)
for entry in ElementTree.parse(ROOT / "sitemap.xml").findall("{*}url"):
    url = entry.find("{*}loc").text
    page = pages[urlsplit(url).path]
    lang = page.language
    other = "ar" if lang == "en" else "en"
    assert page.switch == page.alternates[other], url
    assert pages[urlsplit(page.switch).path].switch == url, url
    assert {x.get("hreflang"): x.get("href") for x in entry.findall("{*}link")} == page.alternates, url
    assert names[lang] == page.meta["author"] and names[lang] in page.title, url
    assert page.meta["og:url"] == url and page.meta["og:title"] == page.title, url
    assert page.meta["og:description"] == page.meta["description"] != "", url
    assert "noindex" not in page.meta.get("robots", "").lower(), url
    content = next(x for x in page.schema if x.get("url") == url and x["@type"] != "WebSite")
    modified = datetime.fromisoformat(content["dateModified"])
    assert modified.date().isoformat() == entry.find("{*}lastmod").text, url
    assert content["inLanguage"] == lang and content["description"] == page.meta["description"], url
    if content["@type"] == "ProfilePage":
        # Google's profile rich result requires a DateTime when dateModified is supplied.
        assert "T" in content["dateModified"] and modified.tzinfo is not None, url
        person = content["mainEntity"]
        assert len(set(person["sameAs"])) >= 3, url
        offers = [offer["itemOffered"] for offer in person["makesOffer"]]
        assert len({service["@id"] for service in offers}) == len(offers) == 3, url
        for service in offers:
            assert service["@type"] == "Service" and service["name"], url
            assert service["provider"]["@id"] == author_id, url
            assert service["@id"].startswith(url + "#service-"), url
            assert urlsplit(service["@id"]).fragment in page.ids, url
            case = service["subjectOf"]
            assert case["url"] in page.outbound and case["url"].startswith(url + "projects/"), url
            assert any(item.get("@id") == case["@id"] and item["@type"] == "CreativeWork"
                       for item in pages[urlsplit(case["url"]).path].schema), url
    else:
        assert content["author"]["@id"] == author_id, url
        person = next((x for x in page.schema if x["@type"] == "Person"), content["author"])
    assert person["@type"] == "Person" and person["@id"] == author_id, url
    assert person["name"] == names[lang] and person["alternateName"] == names[other], url
    if content["@type"] == "Blog":
        posts = {item["url"] for item in content["blogPost"]}
        assert posts == {u for u in sitemap if u.startswith(url) and u != url}, url
        assert posts and posts <= page.outbound, url
    if content["@type"] == "BlogPosting":
        assert content["headline"] and content["datePublished"] <= content["dateModified"], url
        assert page.meta["og:type"] == "article" and content["image"] == page.social, url
        assert page.ids == pages[urlsplit(page.switch).path].ids, url
        case = content["about"]["@id"].split("#")[0]
        assert case in page.outbound and url in pages[urlsplit(case).path].outbound, url

# Both résumés must be reachable without JavaScript, and the home and
# author pages must link directly to the two learning projects.
resume_paths = {BASE + "/maher-alghazawi-cv.pdf", BASE + "/maher-alghazawi-cv-ar.pdf"}
for page in pages.values():
    assert resume_paths <= page.outbound, page.path
for prefix in ("", "/ar"):
    for path in (prefix + "/", prefix + "/about/"):
        for slug in ("arabic-subtitles", "telegram-study-platform"):
            assert BASE + prefix + "/projects/" + slug + "/" in pages[path].outbound, path
for resume in resume_paths:
    assert (ROOT / urlsplit(resume).path[1:]).read_bytes().startswith(b"%PDF-"), resume


# Every published page must be reachable through real links from the home page.
reached, todo = set(), {BASE + "/"}
while todo:
    url = todo.pop()
    reached.add(url)
    todo.update((pages[urlsplit(url).path].outbound & set(sitemap)) - reached)
assert reached == set(sitemap), set(sitemap) - reached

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
