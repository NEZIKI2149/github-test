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
if (Number.isInteger(activeChapter) && activeChapter >= 1 && activeChapter <= chapters.length) openChapters.add(chapters[activeChapter - 1].openKey);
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
function norm(text) { return String(text).normalize("NFKC").toLowerCase().replace(/[‐‑–－−]/g, "-").trim(); }
function interpretQuery(input) {
  let query = norm(input);
  let year = null, q = null, unitNumber = null, lessonQ = null;
  const unit = query.match(/(?:^|\s)(\d{1,2})\s*-\s*(\d{1,2})(?=\s|問|$)/);
  if (unit) {
    unitNumber = Number(unit[1]) + "-" + Number(unit[2]);
    query = query.replace(unit[0], " ");
  }
  const yearPattern = /(?:令和\s*0*(\d{1,2})|(?:^|\s)r\s*0*(\d{1,2})|\b(20[2-9]\d))(?:年度?|年)?\s*(?:秋期?)?/;
  const match = query.match(yearPattern);
  if (match) {
    year = match[1] || match[2] ? Number(match[1] || match[2]) : Number(match[3]) - 2018;
    query = query.replace(match[0], " ");
  }
  const num = query.match(/(?:第\s*)?(?:問|q)\s*0*(\d+)(?:番)?/);
  if (num) {
    if (year === null && (unitNumber || studyFilter.value === "review")) lessonQ = Number(num[1]);
    else q = Number(num[1]);
    query = query.replace(num[0], " ");
  }
  query = query.replace(/午前(?:ii|2)|データベーススペシャリスト試験/g, " ");
  return {year, q, unitNumber, lessonQ, words: query.split(/\s+/).filter(Boolean)};
}
function studyFilterMatches(slug) {
  if (tocView === "notes") return slug && Boolean(readUnitValue(slug, "memo").trim());
  if (studyFilter.value === "all") return true;
  if (!slug) return false;
  const studied = studiedUnits.has(slug), review = hasReview(slug);
  return {published: true, new: !studied, review, again: !studied || review, studied}[studyFilter.value];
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
  return trackTocLink(makeLink(label, url.href), slug, id);
}
function trackTocLink(link, slug, id) {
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
  if (notes) {
    wrapper.append(makeNode("p", readUnitValue(slug, "memo"), "memo-preview"));
  } else if (studyFilter.value === "review") {
    const memo = firstMemoLine(slug);
    if (memo) wrapper.append(makeNode("p", "メモ　" + memo, "memo-preview memo-first-line"));
    const links = makeNode("div", undefined, "question-hits review-questions");
    for (const n of markedQuestions.get(slug) || []) {
      if (query.lessonQ !== null && query.lessonQ !== n) continue;
      const label = number + " 問" + n + "　" + questions[n - 1][0];
      links.append(tocLink(label, slug, "question=" + n, "quiz", "q-" + number + "-" + n));
    }
    if (links.childElementCount) wrapper.append(links);
  } else if (query.words.length || query.lessonQ !== null) {
    const hits = makeNode("div", undefined, "question-hits");
    questions.forEach(([topic, words], i) => {
      const area = norm([topic, words, unit.text?.questions[i] || ""].join(" "));
      if ((query.lessonQ === null || query.lessonQ === i + 1) &&
          (query.lessonQ === i + 1 || query.words.some(word => area.includes(word))) &&
          query.words.every(word => (area + " " + norm(number + " " + title + " " + unit.terms)).includes(word))) {
        hits.append(tocLink("問" + (i+1) + "　" + topic, slug, "question=" + (i+1), "quiz", "q-" + number + "-" + (i+1)));
      }
    });
    if (hits.childElementCount) wrapper.append(hits);
  }
  return wrapper;
}
function firstMemoLine(slug) {
  return readUnitValue(slug, "memo").trim().split(/\r\n?|\n/, 1)[0];
}
function findMatches(chapter, query) {
  return chapter.units.flatMap(unit => {
    if (!studyFilterMatches(unit.slug)) return [];
    if (query.unitNumber && unit.number !== query.unitNumber) return [];
    if (query.lessonQ !== null && (!unit.questions[query.lessonQ - 1] ||
        (studyFilter.value === "review" && !markedQuestions.get(unit.slug)?.has(query.lessonQ)))) return [];
    const refs = unit.refs.filter(([year, num]) => (query.year === null || year === query.year) && (query.q === null || num === query.q));
    if ((query.year !== null || query.q !== null) && !refs.length) return [];
    const data = [chapter.field, chapter.name, unit.number, unit.title, unit.terms, ...unit.questions.flat(),
      unit.text?.reading, ...(unit.text?.questions || []), ...refs.map(ref=>ref[3])];
    if (tocView === "notes") data.push(readUnitValue(unit.slug, "memo"));
    else if (studyFilter.value === "review") data.push(firstMemoLine(unit.slug));
    if (!query.words.every(word => norm(data.join(" ")).includes(word))) return [];
    return [{unit, refs}];
  });
}
function renderContents() {
  const query = interpretQuery(tocSearch.value);
  const searching = Boolean(tocSearch.value.trim());
  const filtered = tocView !== "all" || studyFilter.value !== "all";
  const sections = new Map();
  let published = 0, planned = 0;
  tocList.replaceChildren();
  catalog.forEach(chapter => {
    const found = findMatches(chapter, query);
    if (!found.length) return;
    const readable = found.filter(({unit}) => unit.slug).length;
    published += readable;
    planned += found.length - readable;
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
    const available = chapter.units.filter(unit => unit.slug).length;
    summary.append(makeNode("span", String(chapter.number).padStart(2,"0"), "chapter-no"), makeNode("span", chapter.name, "chapter-title"));
    if (available < chapter.units.length) {
      const publication = available ? available + "/" + chapter.units.length + "公開" : "作成予定";
      summary.append(makeNode("small", publication, "chapter-publication"));
    }
    summary.append(makeNode("span", undefined, "chevron"));
    const body = makeNode("div", undefined, "chapter-body");
    body.append(makeNode("p", chapter.goal));
    found.forEach(({unit}) => body.append(makeRow(unit, query)));
    const chapterChecks = {
      1: ["第1章の仕上げ（1問）　社員と所属", "relational-graph-models", "", "chapter-check", "chapter-1-check"],
      2: ["第2章の仕上げ（1問）　受注明細の分解", "chapter-2-check", "", "", "chapter-2-check"],
      3: ["第3章の仕上げ（1題）　拠点別の完了月報", "chapter-3-report", "", "", "chapter-3-check"]
    };
    if (chapterChecks[chapter.number] && tocView === "all" && !searching && ["all", "published"].includes(studyFilter.value)) {
      const practice = tocLink(...chapterChecks[chapter.number]);
      practice.className = "chapter-exercise";
      body.append(practice);
    }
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
  const count = published + planned;
  const review = studyFilter.value === "review" && tocView !== "notes";
  const noMarks = review && !markedUnits.size && !markedQuestions.size;
  empty.hidden = Boolean(count);
  empty.textContent = noMarks ? "要復習の登録はまだありません。単元の最後で「要復習にする」、または解説の「この問を復習」にチェックすると、ここから開けます。" :
    searching ? "一致する単元がありません。キーワードや学習状態を変えて検索できます。" :
    tocView === "notes" ? "各単元の「学習メモ」に書いた内容がここに並びます。" : "この学習状態の単元はありません。";
  if (noMarks) empty.append(makeLink("公開中の単元を見る", "index.html?filter=published"));
  matches.hidden = !filtered && !searching;
  matches.textContent = searching ? "公開中" + published + "件・作成予定" + planned + "件" :
    review ? "登録済み　単元" + markedUnits.size + "件・問題" + questionMarkCount() + "件" : count + "単元";
  document.getElementById("study-progress").textContent = "学習済み " + studiedUnits.size + " / 公開" + lessonSlugs.size + "単元";
  document.getElementById("start-unit").hidden = filtered || searching || !document.getElementById("start-lesson");
  const resumes = document.getElementById("resume-exercises");
  resumes.hidden = filtered || searching || !resumes.childElementCount;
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
const restoreSubjectSwitch = setupSubjectSwitch(document.querySelector(".subject-switch"));
function restoreToc() {
  if (restoreSubjectSwitch()) return;
  let record = history.state?.tocReturn;
  if (new URLSearchParams(location.search).has("return")) {
    try { record = JSON.parse(sessionStorage.getItem("db-a2-study:toc-return")); } catch {}
  }
  if (record) {
    const fallback = {
      "resume-relational-graph-models": "chapter-1-check",
      "resume-chapter-2-check": "chapter-2-check",
      "resume-chapter-3-practice": "chapter-practice-link",
      "resume-chapter-3-report": "chapter-3-check",
      "resume-mock-exam": "mock-link"
    };
    // A completed exercise or a cleared review mark can remove the very link we came from.
    const unit = /^q-(\d+-\d+)-\d+$/.exec(record.id)?.[1];
    const dest = document.getElementById(record.id) || document.getElementById(fallback[record.id] || "u-" + unit)
      || (record.id === "start-lesson" && [...document.querySelectorAll("a.unit")].find(link => link.pathname.endsWith("/" + record.target + ".html")));
    if (dest) {
      const chapter = dest.closest(".chapter");
      if (chapter) chapter.open = true;
      requestAnimationFrame(() => { dest.focus({preventScroll:true}); window.scrollTo(0, record.y || 0);
        const box = dest.getBoundingClientRect();
        if (box.top < document.querySelector(".subject-switch").offsetHeight + 6 || box.bottom > innerHeight) dest.scrollIntoView({block:"center"}); });
      return;
    }
    const empty = document.getElementById("empty");
    if (!empty.hidden) {
      empty.tabIndex = -1;
      empty.focus();
    } else tocSearch.focus();
    return;
  }
  if (activeChapter && location.hash === "#chapter-" + activeChapter)
    requestAnimationFrame(()=>document.getElementById("chapter-" + activeChapter)?.scrollIntoView());
}

document.getElementById(tocView === "review" ? "review-link" : tocView === "notes" ? "notes-link" : "home-link").setAttribute("aria-current","page");
const totalUnits = catalog.reduce((n, chapter) => n + chapter.units.length, 0);
document.getElementById("outline-note").textContent = lessonSlugs.size === totalUnits
  ? "全" + catalog.length + "章・" + totalUnits + "単元を公開中"
  : "全" + totalUnits + "単元予定・現在" + lessonSlugs.size + "単元公開";
function updateStartLink() {
  if (tocView !== "all" || !publishedLessons.length) return;
  let lesson = publishedLessons.find(entry => !studiedUnits.has(entry.slug)), question = 0, lastTime = -1;
  for (const entry of publishedLessons) {
    const raw = readUnitValue(entry.slug, "quiz");
    if (!raw) continue;
    let state;
    try { state = JSON.parse(raw); } catch { continue; }
    const meta = lessonSearchText[entry.slug];
    if (!meta?.optionCounts || !validLessonAttempt(state, meta.optionCounts) ||
        !compatibleQuizSignature(entry.slug, state, meta.signature) ||
        state.view !== "question" || !hasLessonActivity(state)) continue;
    // Older attempts have no timestamps. Keep the first in curriculum order when tied.
    const time = Number.isSafeInteger(state.lastActivity) && state.lastActivity > 0 ? state.lastActivity : 0;
    if (time <= lastTime) continue;
    lesson = entry;
    question = state.queue[state.at] + 1;
    lastTime = time;
  }
  const container = document.getElementById("start-unit");
  const existing = document.getElementById("start-lesson");
  container.hidden = !lesson || Boolean(tocSearch.value.trim()) || studyFilter.value !== "all";
  if (!lesson) {
    existing?.remove();
    return;
  }
  const title = lesson.number + " " + lesson.name;
  const label = question ? title + "　問" + question + "の続きから" : studiedUnits.size ? "次に学ぶ　" + title : title + "から始める";
  if (existing?.textContent === label) return;
  const start = tocLink(label, lesson.slug, question ? "question=" + question : "", question ? "quiz" : "", "start-lesson");
  const focused = document.activeElement === existing;
  container.replaceChildren(start);
  if (focused) start.focus({preventScroll:true});
}
// Keep interrupted chapter work and the running timer visible above the chapters on small screens.
let examDeadlineTimer;
function updateExercises() {
  if (tocView !== "all") return;
  clearTimeout(examDeadlineTimer);
  const box = document.getElementById("resume-exercises");
  const read = (slug, kind) => {
    try { return JSON.parse(readUnitValue(slug, kind)); } catch { return null; }
  };
  const links = [];
  const first = read("relational-graph-models", "chapter-check");
  if (validLessonAttempt(first, [4]) && first.answers[0] === null && hasLessonActivity(first))
    links.push(["第1章の仕上げを再開", "relational-graph-models", "chapter-check"]);
  for (const [id, slug, name, count] of [
    ["mock", "mock-exam", "本番形式演習", 25],
    ["chapter-2-check", "chapter-2-check", "第2章の仕上げ", 1],
    ["chapter-3", "chapter-3-practice", "第3章の横断演習", 6]
  ]) {
    const data = read("assessment", id + ":v1");
    if (!data || data.finish !== "" || data.answers?.length !== count ||
        !Number.isInteger(data.index) || data.index < 0 || data.index >= count) continue;
    const remaining = data.deadline - Date.now();
    if (id === "mock" && remaining > 0 && remaining <= 40 * 60000)
      examDeadlineTimer = setTimeout(updateExercises, remaining);
    const label = id === "mock" && remaining <= 0 ? "時間終了・結果を確認" :
      "問" + (data.index + 1) + "から再開" + (id === "mock" ? "（計時中）" : "");
    links.push([name + "　" + label, slug, ""]);
  }
  const month = read("assessment", monthlyReportKind);
  if (validMonthlyReport(month) && month.step < 3 && month.predictions.flat().some(Boolean))
    links.push(["第3章の月報を再開（" + (month.step === 1 ? "予想表" : "SQL") + "）", "chapter-3-report", ""]);
  if (box.textContent !== links.map(([label]) => label).join("")) {
    const focused = box.contains(document.activeElement) ? document.activeElement.id : "";
    box.replaceChildren(...links.map(([label, slug, hash]) => tocLink(label, slug, "", hash, "resume-" + slug)));
    if (focused) document.getElementById(focused)?.focus({preventScroll:true});
  }
  box.hidden = !links.length || Boolean(tocSearch.value.trim()) || studyFilter.value !== "all";
}
for (const [id, slug] of [["mock-link", "mock-exam"], ["chapter-practice-link", "chapter-3-practice"]]) {
  const link = document.getElementById(id);
  link.href = slug + ".html?from=toc";
  trackTocLink(link, slug, id);
}
updateStartLink();
updateExercises();
if (tocView !== "all") {
  const title = tocView === "notes" ? "学習メモ一覧" : "要復習";
  document.title = title + "｜データベーススペシャリスト 科目A-2 学習ノート";
  document.getElementById("page-title").textContent = title;
  document.getElementById("chapters-title").textContent = tocView === "notes" ? "メモを書いた単元" : "復習する単元・問題";
  document.getElementById("outline-note").textContent = "このブラウザーの記録";
  document.getElementById("filter-label").hidden = true;
  document.getElementById("chapter-practice-link").hidden = true;
  document.querySelector(".toc-aside").hidden = true;
  document.querySelector(".home-columns").classList.add("single");
  if (tocView === "notes") document.getElementById("notes-link").hidden = true;
}
tocSearch.addEventListener("input", updateSearch);
studyFilter.addEventListener("change", updateSearch);
document.addEventListener("review-updated", () => { updateStartLink(); renderContents(); });
window.addEventListener("storage", event => {
  if (!event.key || event.key.startsWith("db-a2-study:assessment:") || event.key.endsWith(":chapter-check")) updateExercises();
  if (event.key?.endsWith(":memo")) renderContents();
  if (!event.key || event.key.endsWith(":quiz")) updateStartLink();
});
window.addEventListener("pageshow", () => { updateStartLink(); updateExercises(); restoreToc(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) updateExercises(); });
renderContents();
buildPastIndex();

