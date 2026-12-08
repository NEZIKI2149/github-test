"use strict";

const params = new URLSearchParams(location.search);
const tocView = ["review", "notes"].includes(params.get("view")) ? params.get("view") : "all";
const tocSearch = document.getElementById("search");
const studyFilter = document.getElementById("study-filter");
const tocList = document.getElementById("chapters");
const openKeyName = "db-a2-study:open-chapters";
let openChapters = new Set();
try { openChapters = new Set(JSON.parse(sessionStorage.getItem(openKeyName) || "[]")); } catch {}
const activeChapter = Number(params.get("chapter"));
if (activeChapter >= 1 && activeChapter <= chapters.length) openChapters.add(chapters[activeChapter - 1].openKey);
tocSearch.value = params.get("q") || "";
studyFilter.value = tocView === "review" ? "review" : params.get("filter") || "all";
if (!studyFilter.value) studyFilter.value = "all";

const catalog = chapters.map((chapter, i) => ({
  ...chapter, number: i + 1,
  units: chapter.units.map(([title, terms, example], j) => {
    const slug = lessonSlugs.get(title);
    const aliases = {
      "outer-join": "左外部結合 レフトジョイン 左結合 COUNT(*) COUNT(列) 集約関数",
      "group-ranking": "ウインドウ関数 ウィンドウ関数 ウインドー関数 順位関数 連番",
      "three-valued-logic": "3値論理 三値論理 NULL値 ヌル値 真理値表",
      "correlated-exists": "相関副問合せ 相関副問い合わせ 入れ子 存在検査",
      "set-operations": "集合和 和演算 重複排除 集合差 積演算",
      "relational-division": "除法 除算 全称条件 商演算 全て すべて"
    };
    return {title, terms: terms + " " + (aliases[slug] || ""), slug, number: (i+1) + "-" + (j+1),
      refs: lessonReferences[slug] || (example ? [example] : []), questions: lessonQuestionIndex[slug] || [],
      text: lessonSearchText[slug]};
  })
}));
function norm(text) { return String(text).normalize("NFKC").toLowerCase().replace(/[‐‑–－]/g, "-").trim(); }
function interpretQuery(input) {
  let query = norm(input);
  let year = null, q = null;
  const yearPattern = /(?:令和\s*0*(\d{1,2})|(?:^|\s)r\s*0*(\d{1,2})|\b(20[2-9]\d))(?:年度?|年)?\s*(?:秋期?)?/;
  const match = query.match(yearPattern);
  if (match) {
    year = match[1] || match[2] ? Number(match[1] || match[2]) : Number(match[3]) - 2018;
    query = query.replace(match[0], " ");
  }
  const num = query.match(/(?:第\s*)?(?:問|q)\s*0*(\d+)(?:番)?/);
  if (num) { q = Number(num[1]); query = query.replace(num[0], " "); }
  query = query.replace(/午前(?:ii|2)|データベーススペシャリスト試験/g, " ");
  return {year, q, words: query.split(/\s+/).filter(Boolean)};
}
function studyFilterMatches(slug) {
  if (tocView === "notes") return slug && Boolean(readUnitValue(slug, "memo").trim());
  if (studyFilter.value === "all") return true;
  if (!slug) return false;
  const studied = studiedUnits.has(slug), review = markedUnits.has(slug);
  return {new: !studied, review, again: !studied || review, studied}[studyFilter.value];
}
function rememberOpen(key, open) {
  if (open) openChapters.add(key); else openChapters.delete(key);
  try { sessionStorage.setItem(openKeyName, JSON.stringify([...openChapters])); } catch {}
}
function tocLink(label, slug, query, hash, id) {
  const url = new URL(slug + ".html", location.href);
  url.search = query;
  url.searchParams.set("from", "toc");
  url.hash = hash;
  const link = makeLink(label, url.href);
  link.id = id;
  link.addEventListener("click", () => {
    const returnUrl = new URL(location.href);
    returnUrl.searchParams.delete("return");
    const record = {url: returnUrl.pathname + returnUrl.search + returnUrl.hash, target: slug, id, y: window.scrollY,
      label: tocView === "notes" ? "学習メモ一覧に戻る" : tocSearch.value.trim() ? "検索結果に戻る" : tocView === "review" || studyFilter.value === "review" ? "要復習に戻る" : "学習目次に戻る"};
    try { sessionStorage.setItem("db-a2-study:toc-return", JSON.stringify(record)); } catch {}
    history.replaceState({...history.state, tocReturn:record}, "");
  });
  return link;
}
function makeRow(unit, query) {
  const {number, title, slug, questions} = unit;
  const notes = tocView === "notes";
  const row = slug ? tocLink("", slug, "", notes ? "study-memo" : "", "u-" + number) : makeNode("div");
  row.className = "unit";
  row.append(makeNode("span", number, "unit-no"), makeNode("span", title));
  if (!slug || markedUnits.has(slug)) row.append(makeNode("small", slug ? "要復習" : "作成予定"));
  const wrapper = makeNode("div");
  wrapper.append(row);
  if (notes) wrapper.append(makeNode("p", readUnitValue(slug, "memo"), "memo-preview"));
  if (query.words.length && !notes) {
    const hits = makeNode("div", undefined, "question-hits");
    questions.forEach(([topic, words], i) => {
      const area = norm([topic, words, unit.text?.questions[i] || ""].join(" "));
      if (query.words.some(word => area.includes(word)) &&
          query.words.every(word => (area + " " + norm(number + " " + title + " " + unit.terms)).includes(word))) {
        hits.append(tocLink("問" + (i+1) + "　" + topic, slug, "question=" + (i+1), "quiz", "q-" + number + "-" + (i+1)));
      }
    });
    if (hits.childElementCount) wrapper.append(hits);
  }
  return wrapper;
}
function findMatches(chapter, query) {
  return chapter.units.flatMap(unit => {
    if (!studyFilterMatches(unit.slug)) return [];
    const refs = unit.refs.filter(([year, num]) => (query.year === null || year === query.year) && (query.q === null || num === query.q));
    if ((query.year !== null || query.q !== null) && !refs.length) return [];
    const data = [chapter.field, chapter.name, unit.number, unit.title, unit.terms, ...unit.questions.flat(),
      unit.text?.reading, ...(unit.text?.questions || []), ...refs.map(ref=>ref[3])];
    if (tocView === "notes") data.push(readUnitValue(unit.slug, "memo"));
    if (!query.words.every(word => norm(data.join(" ")).includes(word))) return [];
    return [{unit, refs}];
  });
}
function renderContents() {
  const query = interpretQuery(tocSearch.value);
  const searching = Boolean(tocSearch.value.trim());
  const filtered = tocView !== "all" || studyFilter.value !== "all";
  const sections = new Map();
  let count = 0;
  tocList.replaceChildren();
  catalog.forEach(chapter => {
    const found = findMatches(chapter, query);
    if (!found.length) return;
    count += found.length;
    let section = sections.get(chapter.field);
    if (!section) {
      section = makeNode("section", undefined, "exam-field");
      section.append(makeNode("h3", chapter.field));
      sections.set(chapter.field, section);
      tocList.append(section);
    }
    const group = makeNode("details", undefined, "chapter");
    group.id = "chapter-" + chapter.number;
    group.open = filtered || searching || openChapters.has(chapter.openKey);
    const summary = makeNode("summary");
    summary.append(makeNode("span", String(chapter.number).padStart(2,"0"), "chapter-no"), makeNode("span", chapter.name, "chapter-title"), makeNode("span", undefined, "chevron"));
    const body = makeNode("div", undefined, "chapter-body");
    body.append(makeNode("p", chapter.goal));
    found.forEach(({unit}) => body.append(makeRow(unit, query)));
    const refs = found.flatMap(hit => hit.refs);
    if (refs.length && tocView === "all") {
      const detail = makeNode("details", undefined, "source-detail");
      detail.open = query.year !== null || query.q !== null;
      detail.append(makeNode("summary", "関連する公式問題（" + refs.length + "問）"), ...refs.map(officialLinks));
      body.append(detail);
    }
    group.append(summary, body); section.append(group);
    group.addEventListener("toggle", () => { if (group.isConnected && !searching && !filtered) rememberOpen(chapter.openKey, group.open); });
  });
  const empty = document.getElementById("empty"), matches = document.getElementById("matches");
  empty.hidden = Boolean(count);
  empty.textContent = searching ? "一致する単元がありません。キーワードや学習状態を変えて検索できます。" : tocView === "notes" ? "各単元の「学習メモ」に書いた内容がここに並びます。" : studyFilter.value === "review" ? "要復習の単元はありません。単元の最後で「要復習にする」にチェックすると、ここから探せます。" : "この学習状態の単元はありません。";
  matches.hidden = !filtered && !searching;
  matches.textContent = count + "単元" + (searching ? "が一致" : "");
  document.getElementById("study-progress").textContent = "学習済み " + studiedUnits.size + " / " + lessonSlugs.size + " 単元";
}
function updateSearch() {
  const url = new URL(location.href);
  url.searchParams.delete("return"); url.searchParams.delete("chapter"); url.hash = "";
  if (tocSearch.value) url.searchParams.set("q", tocSearch.value); else url.searchParams.delete("q");
  if (tocView === "all" && studyFilter.value !== "all") url.searchParams.set("filter", studyFilter.value); else url.searchParams.delete("filter");
  history.replaceState(null, "", url); renderContents();
}
function buildPastIndex() {
  const target = document.getElementById("past-years");
  for (const year of Object.keys(examPapers).map(Number).reverse()) {
    const detail = makeNode("details", undefined, "source-detail");
    detail.append(makeNode("summary", "令和" + year + "年度秋期（" + (2018+year) + "年）"));
    const entries = catalog.flatMap(chapter=>chapter.units.flatMap(unit=>unit.refs.filter(ref=>ref[0]===year).map(ref=>({unit, ref}))));
    entries.sort((a,b)=>a.ref[1] - b.ref[1]).forEach(({unit,ref})=>{
      const url = new URL("index.html", location.href);
      url.searchParams.set("q", "R" + year + " 問" + ref[1]);
      detail.append(makeLink("問" + ref[1] + "　" + unit.number + " " + unit.title, url));
    });
    target.append(detail);
  }
}
function restoreToc() {
  let record = history.state?.tocReturn;
  if (new URLSearchParams(location.search).has("return")) {
    try { record = JSON.parse(sessionStorage.getItem("db-a2-study:toc-return")); } catch {}
  }
  if (record) {
    const dest = document.getElementById(record.id);
    if (dest) {
      const chapter = dest.closest(".chapter");
      chapter.open = true;
      requestAnimationFrame(() => { dest.focus({preventScroll:true}); window.scrollTo(0, record.y || 0);
        const box = dest.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) dest.scrollIntoView({block:"center"}); });
      return;
    }
  }
  if (activeChapter && location.hash === "#chapter-" + activeChapter)
    requestAnimationFrame(()=>document.getElementById("chapter-" + activeChapter)?.scrollIntoView());
}

document.getElementById(tocView === "review" ? "review-link" : tocView === "notes" ? "notes-link" : "home-link").setAttribute("aria-current","page");
document.getElementById("outline-note").textContent = "全" + chapters.length + "章・" + catalog.reduce((n,c)=>n+c.units.length,0) + "単元";
if (tocView !== "all") {
  const title = tocView === "notes" ? "学習メモ一覧" : "要復習";
  document.title = title + "｜データベーススペシャリスト 科目A-2 学習ノート";
  document.getElementById("page-title").textContent = title;
  document.getElementById("chapters-title").textContent = tocView === "notes" ? "メモを書いた単元" : "復習する単元";
  document.getElementById("outline-note").textContent = "このブラウザーの記録";
  document.getElementById("filter-label").hidden = true;
  document.querySelector(".toc-aside").hidden = true;
  document.querySelector(".home-columns").classList.add("single");
  if (tocView === "notes") document.getElementById("notes-link").hidden = true;
}
tocSearch.addEventListener("input", updateSearch);
studyFilter.addEventListener("change", updateSearch);
document.addEventListener("review-updated", renderContents);
window.addEventListener("storage", event=>{ if (event.key?.endsWith(":memo")) renderContents(); });
window.addEventListener("pageshow", restoreToc);
renderContents();
buildPastIndex();

