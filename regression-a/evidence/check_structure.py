#!/usr/bin/env python3
"""结构回归校验：h1 / 重复 id / JSON-LD / canonical / hreflang / og / sitemap / llms.txt"""
import json, re, sys, os
from html.parser import HTMLParser

ROOT = "/workspace/sip-website-acb6jufp/dist"
BASE = "http://127.0.0.1:4173"
ROUTES = ["/", "/features/", "/download/", "/faq/", "/en/", "/en/features/", "/en/download/", "/en/faq/"]


class Doc(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = 0
        self.ids = []
        self.metas = []
        self.links = []
        self.jsonld = []
        self._in_jsonld = False
        self._buf = []
        self.titles = []
        self._in_title = False
        self.img_no_alt = 0
        self.details = 0
        self.lang = None
        self.has_main = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "h1":
            self.h1 += 1
        if tag == "main":
            self.has_main = True
        if tag == "meta":
            self.metas.append(a)
        if tag == "link":
            self.links.append(a)
        if tag == "script" and a.get("type") == "application/ld+json":
            self._in_jsonld = True
            self._buf = []
        if tag == "title":
            self._in_title = True
        if tag == "img" and "alt" not in a:
            self.img_no_alt += 1
        if tag == "details":
            self.details += 1

    def handle_endtag(self, tag):
        if tag == "script" and self._in_jsonld:
            self._in_jsonld = False
            self.jsonld.append("".join(self._buf))
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_jsonld:
            self._buf.append(data)
        if self._in_title:
            self.titles.append(data)


def path_for(route):
    if route == "/":
        return os.path.join(ROOT, "index.html")
    return os.path.join(ROOT, route.strip("/"), "index.html")


fail, warn, ok = [], [], []
report = []
for route in ROUTES:
    p = path_for(route)
    if not os.path.exists(p):
        fail.append(f"{route} 缺少构建产物 {p}")
        continue
    html = open(p, encoding="utf-8").read()
    d = Doc()
    d.feed(html)
    exp_canonical = "https://sip.qiaomu.ai" + route
    canonical = [l.get("href") for l in d.links if l.get("rel") == "canonical"]
    hreflangs = {l.get("hreflang"): l.get("href") for l in d.links if l.get("hreflang")}
    og = {m.get("property"): m.get("content") for m in d.metas if (m.get("property") or "").startswith("og:")}
    tw = {m.get("name"): m.get("content") for m in d.metas if (m.get("name") or "").startswith("twitter:")}
    jsonld_ok = []
    for i, raw in enumerate(d.jsonld):
        try:
            json.loads(raw)
            jsonld_ok.append(True)
        except Exception as e:
            jsonld_ok.append(False)
            fail.append(f"{route} JSON-LD #{i+1} 解析失败: {e}")

    # 断言
    if d.h1 != 1:
        fail.append(f"{route} h1 数量={d.h1}（应为 1）")
    dups = sorted({i for i in d.ids if d.ids.count(i) > 1})
    if dups:
        fail.append(f"{route} 重复 id: {dups}")
    if len(canonical) != 1 or canonical[0] != exp_canonical:
        fail.append(f"{route} canonical 异常: {canonical}（期望 {exp_canonical}）")
    if not d.jsonld:
        fail.append(f"{route} 无 JSON-LD")
    for key in ["og:title", "og:description", "og:image", "og:url", "og:type", "og:site_name"]:
        if not og.get(key):
            fail.append(f"{route} 缺少 {key}")
    if og.get("og:url") != exp_canonical:
        fail.append(f"{route} og:url={og.get('og:url')} 与 canonical 不一致")
    if not (og.get("og:image") or "").startswith("https://"):
        fail.append(f"{route} og:image 非绝对地址: {og.get('og:image')}")
    if hreflangs.get("zh-CN") != "https://sip.qiaomu.ai/" + ("" if route in ("/", "/en/") else route.strip("/") + "/") and False:
        pass
    # hreflang 成对：每条路由都应同时声明 zh-CN / en / x-default
    need = {"zh-Hans", "en", "x-default"}
    missing = need - set(hreflangs)
    if missing:
        fail.append(f"{route} hreflang 缺失 {sorted(missing)}（现有 {sorted(hreflangs)}）")
    if d.lang not in ("zh-CN", "en"):
        fail.append(f"{route} html lang={d.lang}")
    if not d.has_main:
        warn.append(f"{route} 无 <main> 语义容器")
    if d.img_no_alt:
        warn.append(f"{route} {d.img_no_alt} 个 <img> 缺 alt")

    report.append({
        "route": route, "h1": d.h1, "ids": len(d.ids),
        "jsonld": len(d.jsonld), "jsonld_parsed": all(jsonld_ok) if jsonld_ok else False,
        "canonical": canonical[0] if canonical else None,
        "hreflang": hreflangs, "lang": d.lang,
        "og_keys": sorted(og), "twitter_keys": sorted(tw),
        "details": d.details, "bytes": len(html.encode()),
    })

# hreflang 互指成对校验：同一语言组内 zh 与 en 的 hreflang 目标必须互指
pairs = {"/": "/en/", "/features/": "/en/features/", "/download/": "/en/download/", "/faq/": "/en/faq/"}
for zh, en in pairs.items():
    dz, de = path_for(zh), path_for(en)
    if not (os.path.exists(dz) and os.path.exists(de)):
        continue
    hz = {l.get("hreflang"): l.get("href") for l in Doc().links} if False else None
    def hl(p):
        dd = Doc(); dd.feed(open(p, encoding="utf-8").read())
        return {l.get("hreflang"): l.get("href") for l in dd.links if l.get("hreflang")}
    a, b = hl(dz), hl(de)
    if a != b:
        fail.append(f"hreflang 未成对: {zh}={a} vs {en}={b}")
    if a.get("zh-Hans") != "https://sip.qiaomu.ai" + zh:
        fail.append(f"hreflang zh-Hans 指向错误 {zh}: {a.get('zh-Hans')}")
    if a.get("en") != "https://sip.qiaomu.ai" + en:
        fail.append(f"hreflang en 指向错误 {zh}: {a.get('en')}")

# sitemap
sm = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read()
locs = re.findall(r"<loc>(.*?)</loc>", sm)
want = {"https://sip.qiaomu.ai" + r for r in ROUTES}
if set(locs) != want:
    fail.append(f"sitemap 路由不一致：缺 {sorted(want - set(locs))} 多 {sorted(set(locs) - want)}")
if sm.count("<url>") != 8:
    fail.append(f"sitemap <url> 数={sm.count('<url>')}（应为 8）")

# llms.txt
llms = open(os.path.join(ROOT, "llms.txt"), encoding="utf-8").read()
for r in ROUTES:
    if "https://sip.qiaomu.ai" + r not in llms:
        fail.append(f"llms.txt 缺少路由 {r}")

# 内部链接可达性
missing_links = set()
for route in ROUTES:
    html = open(path_for(route), encoding="utf-8").read()
    for href in re.findall(r'href="(/[^"#?]*)"', html):
        if href.startswith("//"):
            continue
        target = os.path.join(ROOT, href.lstrip("/"))
        if href.endswith("/"):
            target = os.path.join(target, "index.html")
        if not os.path.exists(target):
            missing_links.add((route, href))
if missing_links:
    fail.append(f"站内链接指向不存在的文件: {sorted(missing_links)}")

print(json.dumps(report, ensure_ascii=False, indent=2))
print("\n=== FAIL ===")
for f in fail:
    print(" ✗", f)
print("=== WARN ===")
for w in warn:
    print(" ! ", w)
print(f"\nFAIL={len(fail)} WARN={len(warn)}")
sys.exit(1 if fail else 0)
