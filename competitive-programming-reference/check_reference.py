"""生成物の整合性とHTML内JavaScriptの構文を確認。Python3とNode.jsが必要。"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
data = json.loads((ROOT / "reference-data.json").read_text(encoding="utf-8"))
page = (ROOT / "index.html").read_text(encoding="utf-8")
from security_policy import with_security_policy
from license_bundle import with_bundled_licenses
assert page == with_security_policy(with_bundled_licenses(page))
editor = (ROOT / "mobile-editor.html").read_text(encoding="utf-8")
from build_reference import editor_pages, visible_notes, usage_html, TYPE_BOUNDS
offline_editor = ROOT / "mobile-editor-offline.html"
assert (editor, offline_editor.read_text(encoding="utf-8")) == editor_pages(editor)
embedded = re.search(r'<script id="reference-data" type="application/json">(.*?)</script>', page, re.S).group(1)
# Expand the shared palette and check every character and color against the standalone data.
palette = dict(re.findall(r"\.cpp-highlight \.(tok\d+)\{color:(#[0-9A-Fa-f]{6})\}", page))
assert palette and "/*__TOKEN_COLORS__*/" not in page
expanded = re.sub(r"<span class=(tok\d+)>", lambda m: '<span style=\\"color:' + palette[m[1]] + '\\">', embedded)
assert json.loads(expanded) == data
assert usage_html() in page and '__CODE_USAGE__' not in page
public_history = (ROOT / "docs/site-notes.md").read_text(encoding="utf-8")
for note in data["notes"]:
    assert note["published"] is True and "### "+note["title"]+"\n" in public_history
memo = {"id": "memo", "at": "2026-01-01 00:00", "published": True}
hidden = dict(memo, id="draft", published=False)
assert visible_notes({"updates": [], "memos": [memo]}, {"memos": [memo, hidden]}) == [dict(memo, kind="memos")]
assert "C++23 (GCC 15.2.0)" in page and "C++17" not in page
keys = [g["key"] for g in data["groups"]] + [s["key"] for s in data["limits"]]
assert len(keys) == len(set(keys))
assert not (set(keys) & {"search", "main", "source", "sidebar", "theme", "clear", "toast", "reference-data"})
items = [i for g in data["groups"] for base in g["items"]
         for i in (base, *base.get("extras", []))]
by_id = {i["id"]: i for i in items}
for key in ("reverse-2", "reverse-4", "reverse-7", "fill-2", "aggregate-8"):
    assert by_id[key]["cost"] == "O(K)", key
assert by_id["sort-3"]["cost"] == "O(K log K)"
from html.parser import HTMLParser

class CodeText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.text = []

    def handle_data(self, value):
        self.text.append(value)

    def handle_starttag(self, tag, attrs):
        assert tag == "span" and all(key == "style" for key, _ in attrs)

highlighting = json.loads((ROOT / "syntax-highlighting.json").read_text(encoding="utf-8"))
for item in items:
    for field in ("code", "full", "wide"):
        if field not in item:
            continue
        parser = CodeText()
        parser.feed(item[field+"Html"])
        assert "".join(parser.text) == item[field], (item["id"], field)
        cached = highlighting["items"][item["id"]][field]
        assert cached["sha256"] == hashlib.sha256(item[field].encode("utf-8")).hexdigest()
        assert item[field+"Html"] == cached["html"]
algorithms = [g for g in data["groups"] if g["page"] == "algo"]
from abc_patterns import SECTIONS
assert len(algorithms) == 29 + len(SECTIONS)
assert {g["key"] for g in data["groups"] if g["page"] == "acl"} == {"dsu", "fenwick", "segtree", "acl-extra", "modint"}
topics = json.loads((ROOT / "abc_topics.json").read_text(encoding="utf-8"))
assert {"abc-"+key for key in topics} == {i["id"] for i in items if i.get("problems")}
assert all(not g.get("level") or g["level"] in "BCDEF" for g in algorithms)
markdown = (ROOT / "docs/algorithms.md").read_text(encoding="utf-8")
assert set(TYPE_BOUNDS) == {i["id"] for i in items if "wide" in i}

# アルゴリズムの全体コードだけを検査する。文法・ライブラリの単独例は対象外。
def check_algorithm_style(case_id, source):
    # コメント、文字列、文字リテラルを除く。整数の桁区切りの ' は残す。
    code = re.sub(r"""//[^\n]*|/\*.*?\*/|"(?:\\.|[^"\\])*"|(?<!\d)'(?:\\.|[^'\\])'""",
                  " ", source, flags=re.S)
    rules = {
        "型・メンバーの明記": r"\b(?:auto|ll|tuple|make_tuple|emplace_back)\b",
        "添字またはイテレータ付きの for": r"\bfor\s*\([^;]*?(?<!:):(?!:)",
        "回数を減らさないループ": r"\bwhile\s*\(\s*\w+\s*--",
        "名前付き関数": r"\[[^]\n]*\]\s*\(",
        "if による分岐": r"\?",
        "vector の型引数": r"\bvector\s+\w+\s*\(",
        "vector の検索結果は添字に変換": r"\bvector<[^;\n]+>::(?:const_)?iterator\b",
    }
    for label, pattern in rules.items():
        match = re.search(pattern, code)
        assert match is None, (case_id, label, match.group())


for g in algorithms:
    base = g["items"][0]
    assert base["cue"]
    cases = [base, *base.get("extras", [])]
    assert len({case["title"] for case in cases}) == len(cases)
    for case in cases:
        check_algorithm_style(case["id"], case["full"])
        if "wide" in case:
            check_algorithm_style(case["id"] + "/wide", case["wide"])
        assert case["example"] and case["input"] and case["expected"] is not None
        assert case["example"] in markdown and case["full"].rstrip() in markdown
        if case.get("problems"):
            assert case["input"].rstrip() in markdown and case["expected"].rstrip() in markdown
            for problem in case["problems"]:
                assert problem["label"].replace(" ", "") in case["keywords"]
                assert problem["url"] in markdown and problem["editorial"] in markdown
                assert re.fullmatch(r"https://atcoder\.jp/contests/abc\d{3}/tasks/[\w]+", problem["url"])
        if "wide" in case:
            assert case["wide"].rstrip() in markdown and "__int128" in case["wide"]
            assert case["bound"] in case["full"] and "long long" in case["full"]
            assert "__int128" not in case["full"] and "decimal(" not in case["full"]
        assert case["id"] not in keys
assert {"prefix-sum-window", "prefix-sum-count", "prefix-sum-target", "factorial-array"} <= by_id.keys()
assert all(len(g["items"]) == 1 and g.get("reading") for g in algorithms)
assert len({g["title"] for g in algorithms}) == len(algorithms)
import unicodedata
def gojuon(reading):
    plain = "".join(c for c in unicodedata.normalize("NFD", reading) if not unicodedata.combining(c))
    return plain.translate(str.maketrans("ぁぃぅぇぉっゃゅょゎ", "あいうえおつやゆよわ")), reading
assert [g["reading"] for g in algorithms] == sorted([g["reading"] for g in algorithms], key=gojuon)
assert {"いもす法", "ワーシャルフロイド法", "Union-Find（DSU）", "遅延セグメント木"} <= {g["title"] for g in algorithms}
assert len({i["id"] for i in items}) == len(items)
assert all("#include" in i["full"] and "int main()" in i["full"] and "// Reference:" in i["full"] for i in items)
assert all("万" not in s["content"] and "億" not in s["content"] for s in data["limits"])
assert any("reverse(A.begin()+l, A.begin()+r);" == i.get("code") for i in items)
scripts = re.findall(r'<script>(.*?)</script>', page, re.S)
assert len(scripts) == 1
with tempfile.TemporaryDirectory() as tmp:
    script = pathlib.Path(tmp) / "page.js"
    script.write_text("\n".join(scripts), encoding="utf-8")
    subprocess.run(["node", "--check", str(script)], check=True)
tracked = [ROOT / "index.html", ROOT / "mobile-editor.html", offline_editor, ROOT / "reference-data.json"] + sorted((ROOT / "docs").glob("*.md"))
before = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in tracked}
subprocess.run([sys.executable, str(ROOT / "build_reference.py")], check=True)
assert all(hashlib.sha256(p.read_bytes()).hexdigest() == h for p, h in before.items())
print(f"PASS: {len(items)} complete examples; unique IDs; embedded data; reproducible HTML/Markdown; JavaScript syntax")
