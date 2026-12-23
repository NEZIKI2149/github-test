"use strict";

const byId = id => document.getElementById(id);
const state = new PracticeState(algorithmCards, libraryCards, undefined, { deferVisit: true });
const ui = window.studyUI;
const cardElement = byId("card");
const cardStack = cardElement.closest(".stack");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const modeNames = { algorithm: "アルゴリズム", library: "ライブラリ", mixed: "混合" };
const kindNames = { all: "シャッフル", ordered: "チートシート順", five: "5問練習", review: "迷った問題", unseen: "未学習優先", related: "別の場面で再挑戦" };
const stageNames = { method: "手法・ライブラリ名", reason: "使える理由", implementation: "C++での実装" };
const twoDigits = n => String(n).padStart(2, "0");
let swipe = null;
let linkedCard = null;
let linkedOpened = false;

function taskSource(card) {
  const source = card.source || card.task;
  const [prefix, suffix] = source.split("_");
  const contest = card.contest || prefix;
  return {
    label: (card.label || contest.toUpperCase() + " " + (card.letter || suffix.toUpperCase())) + (card.title ? " · " + card.title : ""),
    href: "https://atcoder.jp/contests/" + contest + "/tasks/" + source + "?lang=ja"
  };
}

function cardLink(card) {
  const url = new URL(location.href);
  url.hash = new URLSearchParams({ card: card.task, mode: state.mode }).toString();
  return url.href;
}

function readCardLink() {
  const params = new URLSearchParams(location.hash.slice(1));
  const isPracticeAddress = history.state?.practiceRoute === location.hash;
  linkedCard = isPracticeAddress ? null : [...algorithmCards, ...libraryCards].find(c => c.task === params.get("card")) || null;
  linkedOpened = false;
  if (linkedCard) state.noteSeen([linkedCard.task]);
  else state.visit();
}

function syncAddress() {
  if (linkedCard) return;
  const url = new URL(location.href);
  url.hash = "";
  const address = state.deck.finished ? url.href : cardLink(state.card);
  const hash = new URL(address).hash;
  if (location.href !== address || history.state?.practiceRoute !== hash) {
    try { history.replaceState({ ...history.state, practiceRoute: hash }, "", address); } catch { /* Explicit links still work if the browser limits history updates. */ }
  }
}

function markedInMode() {
  const cards = state.pool();
  return cards.filter(c => state.isMarked(c.task)).length;
}

function updateMark() {
  const marked = state.isMarked((linkedCard || state.card).task);
  byId("mark").setAttribute("aria-pressed", String(marked));
  byId("mark").textContent = marked ? "✓ 迷った" : "迷った";
  byId("mark").setAttribute("aria-label", marked ? "この問題の迷った印を外す" : "この問題に迷った印を付ける");
  const count = markedInMode();
  byId("quick-review").hidden = count === 0;
  byId("quick-review").textContent = "復習 " + count + "問";
  if (byId("menu-dialog").open) updateScope();
}

function showFinish() {
  const { cards, visited } = state.deck;
  const viewed = cards.filter(card => visited.has(card.task));
  const marked = viewed.filter(card => state.isMarked(card.task));
  byId("finish-title").textContent = "今回表示したカードは " + viewed.length + "／" + cards.length + " 問です";
  byId("finish-description").textContent = marked.length
    ? "「迷った」印を付けた問題から、実際に解く過去問を選べます。"
    : "今回のカードから、実際に解く過去問を選べます。";
  byId("finish-links").replaceChildren(...(marked.length ? marked : viewed).map(card => {
    const item = document.createElement("li");
    const source = taskSource(card);
    const link = document.createElement("a");
    link.href = source.href;
    link.textContent = source.label;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    return item;
  }));
}

function renderAnswer(card, opened, view) {
  byId("answer").hidden = !opened;
  byId("reveal").hidden = opened;
  byId("reveal").setAttribute("aria-expanded", String(opened));
  byId("method").textContent = opened ? view.method : "";
  byId("reason").textContent = opened ? view.reason : "";
  byId("reference").replaceChildren(...(opened ? [ui.referenceLink(card)] : []));
  ui.showImplementation(opened ? card : null, linkedCard ? "method" : state.stage);
  byId("source").removeAttribute("href");
  byId("source-label").textContent = "";
  if (opened) {
    const source = taskSource(card);
    byId("source").href = source.href;
    byId("source-label").textContent = "過去問　" + source.label;
  }
  ui.decorateClue(card, opened);
  ui.renderExtras(card, opened, linkedCard ? "method" : state.stage);
}

function displayCard(message = "") {
  clearSwipe();
  const { cards, index, opened, kind } = state.deck;
  const finished = !linkedCard && state.deck.finished;
  const card = linkedCard || state.card, view = ui.stageView(card, linkedCard ? "method" : state.stage);
  document.body.classList.toggle("single-card", !!linkedCard);
  byId("resume-round").hidden = !linkedCard;
  byId("prev").hidden = byId("next").hidden = !!linkedCard;
  byId("new-five").hidden = kind !== "five";
  byId("shuffle-label").textContent = kind === "five" ? "順番を混ぜる" : "シャッフル";
  cardElement.classList.toggle("first-card", !linkedCard && index === 0);
  cardStack.hidden = finished;
  byId("finish").hidden = !finished;
  byId("mark").hidden = finished;
  byId("reveal").disabled = finished;
  byId("position").textContent = twoDigits(index + 1);
  byId("total").textContent = twoDigits(cards.length);
  byId("jump-open").setAttribute("aria-label", "問題一覧を開く、" + cards.length + "問中" + (index + 1) + "問目");
  byId("track").style.setProperty("--progress", (index + 1) / cards.length * 100 + "%");
  const {levels, subject} = state.filters[state.mode];
  const poolSize = state.pool().length;
  byId("scope-open").textContent = [levels.join("・"),subject].filter(Boolean).join(" / ") || "登場目安・分野";
  byId("quick-five").textContent = Math.min(5,poolSize) + "問練習";
  byId("new-five").textContent = "別の" + Math.min(5,poolSize) + "問";
  byId("round-label").hidden = !linkedCard && kind === "all" && state.stage === "method";
  byId("round-label").textContent = linkedCard ? "リンクで開いたカード" : (kind === "five" ? cards.length + "問練習" : kindNames[kind]) + "　·　" + stageNames[state.stage];
  byId("prev").disabled = index === 0 && !finished;
  const short = ["five", "related", "review"].includes(kind);
  byId("next").textContent = finished ? (kind === "five" ? byId("new-five").textContent : kind === "review" && !markedInMode() ? "通常の練習へ" : "もう一度") : index + 1 < cards.length ? "次の問題" : short ? "練習を終える" : "もう一周";
  for (const button of document.querySelectorAll("[data-mode]")) button.setAttribute("aria-pressed", String(button.dataset.mode === state.mode));
  for (const radio of document.querySelectorAll("[name=stage]")) radio.checked = radio.value === state.stage;
  updateMark();
  if (finished) {
    showFinish();
    byId("status").textContent = byId("finish-title").textContent;
  } else {
    byId("prompt").textContent = view.prompt;
    byId("scene").textContent = view.scene;
    byId("question").textContent = view.goal;
    const isOpen = linkedCard ? linkedOpened : opened.has(card.task);
    renderAnswer(card, isOpen, view);
    const position = linkedCard ? "リンクで開いたカード。" : cards.length + "問中" + (index + 1) + "問目。";
    byId("status").textContent = [message, position, view.scene, view.goal, isOpen ? view.method + "。" + view.reason : view.prompt].join(" ");
  }
  syncAddress();
}

function revealAnswer() {
  if (linkedCard ? linkedOpened : state.deck.finished || state.deck.opened.has(state.card.task)) return;
  if (linkedCard) linkedOpened = true;
  else state.reveal();
  const card = linkedCard || state.card;
  renderAnswer(card, true, ui.stageView(card, linkedCard ? "method" : state.stage));
  byId("answer").focus({ preventScroll: true });
  const line = byId("answer").querySelector(".answer-line").getBoundingClientRect();
  const nav = document.querySelector(".navigation");
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop || 0;
  const bottom = Math.min(top + (viewport?.height || innerHeight),
    getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : Infinity) - 8;
  if (line.top < top || line.height > bottom - top - 8) window.scrollBy(0, line.top - top - 8);
  else if (line.bottom > bottom) window.scrollBy(0, line.bottom - bottom);
}

function keepQuestionInView() {
  const panel = state.deck.finished ? byId("finish") : cardElement;
  if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: "start" });
}

function moveCard(step) {
  if (!state.move(step)) return false;
  displayCard();
  keepQuestionInView();
  if (state.deck.finished) byId("finish-title").focus({ preventScroll: true });
  return true;
}

function clearSwipe() {
  swipe = null;
  cardElement.classList.remove("dragging");
  cardElement.style.removeProperty("--drag-x");
}

// Watch all touch starts so a second finger anywhere cancels a card gesture.
function syncZoom() {
  const zoomed = (window.visualViewport?.scale || 1) > 1.01;
  document.body.classList.toggle("page-zoomed", zoomed);
  if (zoomed) clearSwipe();
}
window.visualViewport?.addEventListener("resize", syncZoom);
syncZoom();
document.addEventListener("touchstart", event => {
  clearSwipe();
  if (linkedCard || document.body.classList.contains("page-zoomed") || event.touches.length !== 1 || !cardStack.contains(event.target)) return;
  const touch = event.touches[0];
  swipe = { id: touch.identifier, x: touch.clientX, y: touch.clientY, axis: null };
}, { passive: true });

cardStack.addEventListener("touchmove", event => {
  if (!swipe) return;
  const touch = event.touches[0];
  const dx = touch.clientX - swipe.x;
  const dy = touch.clientY - swipe.y;
  if (!swipe.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 10) {
    swipe.axis = Math.abs(dx) > Math.abs(dy) * 1.3 ? "horizontal" : "vertical";
  }
  if (swipe.axis === "horizontal") {
    if (event.cancelable) event.preventDefault();
    if (!reduceMotion.matches) {
      cardElement.classList.add("dragging");
      const rightLimit = state.deck.index === 0 ? 0 : 28;
      cardElement.style.setProperty("--drag-x", Math.max(-28, Math.min(rightLimit, dx * .24)) + "px");
    }
  }
}, { passive: false });

cardStack.addEventListener("touchcancel", clearSwipe, { passive: true });
cardStack.addEventListener("touchend", event => {
  if (!swipe) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - swipe.x;
  const dy = touch.clientY - swipe.y;
  const horizontal = Math.abs(dx);
  const navigate = touch.identifier === swipe.id && !event.touches.length &&
    swipe.axis !== "vertical" && horizontal >= 48 && horizontal > Math.abs(dy) * 1.3;
  // A drag ending over the answer button or source link must not become a tap.
  if ((swipe.axis || Math.max(Math.abs(dx), Math.abs(dy)) >= 10) && event.cancelable) event.preventDefault();
  clearSwipe();
  if (!navigate) return;
  const step = dx < 0 ? 1 : -1;
  if (moveCard(step) && !state.deck.finished && !reduceMotion.matches) {
    cardElement.animate([{ transform: `translateX(${step * 9}px)`, opacity: .82 }, { transform: "none", opacity: 1 }],
      { duration: 150, easing: "ease-out" });
  }
}, { passive: false });

function startRound(kind, mode = state.mode) {
  if (!state.start(kind, mode, kind === "all")) return;
  if (byId("menu-dialog").open) byId("menu-dialog").close();
  displayCard(kindNames[kind] + "を開始しました。");
}

function openIndex() {
  const list = byId("jump-list");
  list.replaceChildren(...state.deck.cards.map((card, index) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = cardLink(card);
    link.textContent = card.goal;
    if (index === state.deck.index) link.setAttribute("aria-current", "step");
    if (state.isMarked(card.task)) {
      const mark = document.createElement("span");
      mark.textContent = "迷った";
      link.append(mark);
    }
    link.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      state.jump(index);
      byId("jump-dialog").close();
      displayCard();
      keepQuestionInView();
    });
    item.append(link);
    return item;
  }));
  byId("copy-status").textContent = "";
  byId("link-fallback").hidden = true;
  byId("jump-dialog").showModal();
  byId("jump-dialog").style.scrollPaddingTop = byId("jump-dialog").querySelector(".index-head").offsetHeight + "px";
  list.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
}

byId("reveal").addEventListener("click", revealAnswer);
cardElement.addEventListener("click", event => {
  if (event.target.closest("button, a, summary, details, input, select") || window.getSelection()?.toString()) return;
  revealAnswer();
});
byId("next").addEventListener("click", () => {
  if (!state.deck.finished) { moveCard(1); return; }
  const kind = state.deck.kind;
  if (kind === "review" && !markedInMode()) resumeNormal();
  else startRound(kind);
});
byId("prev").addEventListener("click", () => {
  moveCard(-1);
  if (byId("prev").disabled) byId("next").focus({ preventScroll: true });
});
byId("shuffle").addEventListener("click", () => {
  if (!state.shuffle()) { resumeNormal(); return; }
  displayCard("シャッフルしました。");
});
byId("mark").addEventListener("click", () => {
  const marked = state.toggleMark((linkedCard || state.card).task);
  updateMark();
  byId("status").textContent = marked ? "迷った印を付けました。" : "迷った印を外しました。";
});
for (const button of document.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => {
    if (state.mode === button.dataset.mode) return;
    state.switchMode(button.dataset.mode);
    displayCard(modeNames[state.mode] + "モード。");
  });
}
byId("quick-five").addEventListener("click", () => startRound("five"));
byId("new-five").addEventListener("click", () => startRound("five"));
byId("resume-round").addEventListener("click", () => {
  linkedCard = null;
  linkedOpened = false;
  state.resumeCurrent();
  displayCard("元の練習に戻りました。");
  keepQuestionInView();
});
byId("quick-review").addEventListener("click", () => startRound("review"));
function resumeNormal() {
  state.resumeNormal();
  displayCard("通常の練習に戻りました。");
}
byId("finish-all").addEventListener("click", resumeNormal);
let draft;
function updateScope() {
  const cards = state.pool(state.mode,draft);
  const marked = cards.filter(c=>state.isMarked(c.task)).length;
  const unseen = cards.filter(c=>!state.seen(c.task)).length;
  byId("scope-count").textContent = modeNames[state.mode] + "　" + cards.length + "問" +
    (cards.length ? "（未学習 " + unseen + "問）" : "　範囲を広げてください");
  for (const button of document.querySelectorAll("[data-level]")) {
    const level = button.dataset.level;
    button.setAttribute("aria-pressed", String(level ? draft.levels.includes(level) : !draft.levels.length));
  }
  for (const button of document.querySelectorAll("[data-kind]")) {
    const kind = button.dataset.kind;
    button.disabled = !cards.length || (kind === "review" && !marked) ||
      (kind === "related" && !state.relatedFamilies(cards).length);
    if (kind === "all") button.textContent = draft.subject ? "シャッフル" : "全分野シャッフル";
    if (kind === "review") button.textContent = "迷った問題 " + marked + "問";
    if (kind === "five") button.textContent = Math.min(5,cards.length || 5) + "問練習";
  }
}
for (const level of ["","B","C","D","E","F"]) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.level = level;
  button.textContent = level || "すべて";
  button.addEventListener("click", () => {
    draft.levels = level ? (draft.levels.includes(level) ? draft.levels.filter(l=>l!==level) : [...draft.levels,level].sort()) : [];
    if (draft.levels.length === 5) draft.levels = [];
    updateScope();
  });
  byId("levels").append(button);
}
function openMenu() {
  draft = {...state.filters[state.mode]};
  const subjects = ["", ...new Set(state.catalog[state.mode].map(c=>c.subject))];
  byId("subject").replaceChildren(...subjects.map(name=>{
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name || "すべての分野";
    return option;
  }));
  byId("subject").value = draft.subject;
  byId("include-extra").checked = draft.extra;
  byId("extra-line").hidden = state.mode === "library";
  byId("level-note").textContent = state.mode === "algorithm" ? "複数選択可。チートシートの分類ごとの目安です。" :
    "複数選択可。ライブラリは操作ごとに手札帳で付けた目安です。";
  updateScope();
  byId("menu-dialog").showModal();
  byId("menu-dialog").scrollTop = 0;
}
byId("subject").addEventListener("change", e => { draft.subject = e.target.value; updateScope(); });
byId("include-extra").addEventListener("change", e => { draft.extra = e.target.checked; updateScope(); });
byId("menu-open").addEventListener("click", openMenu);
byId("scope-open").addEventListener("click", openMenu);
byId("compare-open").addEventListener("click", () => ui.openComparisons(state, updateMark));
byId("jump-open").addEventListener("click", openIndex);
for (const button of document.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => button.closest("dialog").close());
}
for (const button of document.querySelectorAll("[data-kind]")) {
  button.addEventListener("click", () => {
    if (state.applyFilters(draft)) startRound(button.dataset.kind);
  });
}
for (const radio of document.querySelectorAll("[name=stage]")) {
  radio.addEventListener("change", () => {
    state.setStage(radio.value);
    displayCard(stageNames[state.stage] + "を答える練習です。");
  });
}
byId("copy-link").addEventListener("click", async () => {
  const link = cardLink(state.card);
  try {
    await navigator.clipboard.writeText(link);
    byId("copy-status").textContent = "コピーしました";
  } catch {
    const input = byId("link-fallback");
    input.hidden = false;
    input.value = link;
    input.focus();
    input.select();
    byId("copy-status").textContent = "選択したリンクをコピーできます";
  }
});
window.addEventListener("hashchange", () => { readCardLink(); displayCard(); });
function refreshFromOtherTabs() {
  const before = state.deck;
  const wasOpen = before.opened.has(state.card.task);
  if (!state.refresh()) return;
  const after = state.deck;
  if (!linkedCard && (before.cards !== after.cards || wasOpen !== after.opened.has(state.card.task) || after.finished)) {
    displayCard();
  } else {
    updateMark();
  }
}
window.addEventListener("storage", refreshFromOtherTabs);
window.addEventListener("pageshow", e => { if (e.persisted) refreshFromOtherTabs(); });
readCardLink();
displayCard();
