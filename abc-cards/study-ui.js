"use strict";

window.studyUI = (() => {
  const libraryIds = new Set(libraryCards.map(card => card.task));
  const byTask = new Map([...algorithmCards, ...libraryCards].map(card => [card.task, card]));
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  function stageView(card, stage) {
    const prompt = libraryIds.has(card.task) ? "C++の何を使う？" : "どの手法を使う？";
    const view = {prompt, scene: card.scene, goal: card.goal, method: card.method, reason: card.reason};
    if (stage === "reason") {
      return {
        prompt: "理由を思い出す",
        scene: card.scene + " " + card.goal,
        goal: "「" + card.method + "」が使えるのはなぜ？",
        method: "理由", reason: card.reason
      };
    }
    if (stage === "implementation") {
      const implementation = followups[card.task]?.implementation;
      if (implementation) {
        return {
          prompt: "C++でどう実装する？",
          scene: card.scene + " " + card.goal,
          goal: implementation.question,
          method: "実装のポイント", reason: implementation.answer
        };
      }
      return {
        prompt: "C++でどう実装する？",
        scene: (card.scene + " " + card.goal).trim(),
        goal: card.method + "の処理をコードにすると？",
        method: card.method, reason: card.reason
      };
    }
    return view;
  }

  function markClue(nodes, clue) {
    const phrases = Array.isArray(clue) ? clue : [clue];
    for (const phrase of phrases.filter(Boolean)) {
      // Split a plain text node so highlighting a second clue preserves the first one.
      const chunk = nodes.flatMap(node => [...node.childNodes]).find(child =>
        child.nodeType === Node.TEXT_NODE && child.data.includes(phrase));
      if (!chunk) continue;
      const text = chunk.data, start = text.indexOf(phrase);
      chunk.replaceWith(text.slice(0, start), element("mark", phrase, "study-clue"), text.slice(start + phrase.length));
    }
  }

  function decorateClue(card, opened) {
    const nodes = [document.getElementById("scene"), document.getElementById("question")];
    for (const node of nodes) {
      if (node.querySelector("mark.study-clue")) node.textContent = node.textContent;
    }
    if (opened) markClue(nodes, cardClues[card.task]);
  }

  function action(label, handler, className) {
    const button = element("button", label, className);
    button.type = "button";
    button.addEventListener("click", handler);
    return button;
  }

  function addFollowup(parent, label, item) {
    if (!item) return;
    const disclosure = element("details", "", "study-item");
    disclosure.append(element("summary", label));
    if (typeof item === "string") {
      disclosure.append(element("p", item));
    } else {
      const answer = element("p", item.answer, "study-extra-answer");
      answer.hidden = true;
      const button = action("答えを見る", () => {
        answer.hidden = !answer.hidden;
        button.textContent = answer.hidden ? "答えを見る" : "答えを隠す";
        button.setAttribute("aria-expanded", String(!answer.hidden));
      }, "study-show");
      button.setAttribute("aria-expanded", "false");
      disclosure.append(element("p", item.question), button, answer);
    }
    parent.append(disclosure);
  }

  function renderExtras(card, opened, stage = "method") {
    const host = document.getElementById("extras");
    host.replaceChildren();
    const data = followups[card.task];
    host.hidden = true;
    if (!opened || !data) return;
    const outer = element("details", "", "study-extras");
    outer.append(element("summary", "この問題をもう少し練習"));
    addFollowup(outer, "条件が変わったら？", data.change);
    if (stage !== "implementation") addFollowup(outer, "C++でどう実装する？", data.implementation);
    addFollowup(outer, "素直な解法を速くする", data.optimize);
    addFollowup(outer, "ほかの解き方", data.alternative);
    if (outer.children.length > 1) {
      host.append(outer);
      host.hidden = false;
    }
  }

  function referenceLink(card) {
    const link = element("a", card.related ? "ネジキチートシートで関連項目を見る" : "ネジキチートシートで実装を見る", "reference-link");
    link.href = "https://neziki2149.github.io/github-test/competitive-programming-reference/#" + card.ref;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.title = card.pattern;
    return link;
  }

  function showImplementation(card, stage) {
    const host = document.getElementById("implementation");
    host.replaceChildren();
    if (!card || (!card.related && stage !== "implementation")) return;
    const details = element("details", "", "code-example");
    const label = card.related ? "この問題の C++ 実装例" : "型の実装例 · " + card.pattern;
    details.append(element("summary", label),element("pre", card.snippet || examples[card.ref]));
    details.open = card.related || !followups[card.task]?.implementation;
    host.append(details);
  }

  function pastProblem(card) {
    const source = taskSource(card);
    const link = element("a", "過去問　" + source.label);
    link.href = source.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  const comparisonKey = "tefudacho.comparison.v1";
  let progress = { id: comparisonSets[0].id, opened: false };
  function loadComparison() {
    try {
      const saved = JSON.parse(localStorage.getItem(comparisonKey));
      if (comparisonSets.some(set => set.id === saved?.id)) {
        progress = { id: saved.id, opened: saved.opened === true };
      }
    } catch { /* A private session can keep the selected pair in memory. */ }
  }
  function saveComparison(id, opened) {
    progress = { id, opened };
    try { localStorage.setItem(comparisonKey, JSON.stringify(progress)); } catch { /* Keep the in-memory selection. */ }
  }

  function openComparisons(state, onChange) {
    const dialog = document.getElementById("compare-dialog");
    if (dialog.open) return;
    loadComparison();
    const opener = document.activeElement;
    const title = element("h2", "使い分け練習");
    title.id = "study-pair-title";
    const close = action("閉じる", () => dialog.close(), "study-close");
    const header = element("header", "", "study-head");
    header.append(title, close);
    const select = element("select");
    select.id = "study-pair-select";
    comparisonSets.forEach((set, index) => {
      const option = element("option", set.title);
      option.value = set.id;
      select.append(option);
    });
    select.value = progress.id;
    const label = element("label", "比べる場面");
    label.htmlFor = select.id;
    const chooser = element("div", "", "study-chooser");
    chooser.append(label, select);
    const exercise = element("div", "", "study-exercise");
    dialog.setAttribute("aria-labelledby", title.id);
    dialog.replaceChildren(header, chooser, exercise);

    function draw() {
      const set = comparisonSets[select.selectedIndex];
      const wasOpen = progress.id === set.id && progress.opened;
      saveComparison(set.id, wasOpen);
      state.noteSeen(set.cards);
      const pair = set.cards.map((id, index) => ({...byTask.get(id), ...set.questions?.[index]}));
      const questions = element("div", "", "study-pair-grid");
      const solutions = element("section", "", "study-solutions");
      const split = element("h3", "分かれ目");
      split.tabIndex = -1;
      const answers = element("div", "", "study-pair-grid");
      const clues = [];
      pair.forEach((card, i) => {
        const letter = String.fromCharCode(65 + i);
        const block = element("section", "", "study-pair-card");
        const question = card.prompt || (libraryIds.has(card.task) ? "C++の何を使う？" : "どの手法を使う？");
        block.append(element("h3", "場面" + letter + "　" + question));
        const scene = element("p", card.scene);
        const goal = element("p", card.goal, "study-goal");
        block.append(scene, goal);
        questions.append(block);
        clues.push({nodes: [scene, goal], clue: card.clue || cardClues[card.task]});
        const solution = element("section", "", "study-pair-card");
        const mark = action("", () => {
          state.toggleMark(card.task);
          reflectMark();
          onChange?.();
        }, "study-mark");
        function reflectMark() {
          const marked = state.isMarked(card.task);
          mark.textContent = marked ? "✓ 迷った" : "迷った";
          mark.setAttribute("aria-pressed", String(marked));
          mark.setAttribute("aria-label", "場面" + letter + "に迷った" + (marked ? "（印を外す）" : "（復習に追加）"));
        }
        reflectMark();
        const actions = element("div", "", "study-pair-actions");
        actions.append(pastProblem(card), mark);
        solution.append(element("h4", letter + "　" + card.method), element("p", card.reason), referenceLink(card), actions);
        answers.append(solution);
      });
      const reveal = action("", () => {
        const open = solutions.hidden;
        saveComparison(set.id, open);
        showAnswers(open);
        if (open) split.focus();
      }, "study-compare-reveal");
      function showAnswers(open) {
        solutions.hidden = !open;
        reveal.textContent = open ? "答えを隠して考え直す" : "両方の答えを比べる";
        reveal.setAttribute("aria-expanded", String(open));
        for (const {nodes, clue} of clues) {
          if (open) markClue(nodes, clue);
          else for (const node of nodes) node.textContent = node.textContent;
        }
      }
      const next = action("次の組へ", () => {
        select.selectedIndex = (select.selectedIndex + 1) % comparisonSets.length;
        draw();
        select.focus();
        dialog.scrollTop = 0;
      }, "study-next");
      solutions.append(split, element("p", set.takeaway, "study-takeaway"), answers, next);
      showAnswers(wasOpen);
      exercise.replaceChildren(questions, reveal, solutions);
    }
    select.addEventListener("change", draw);
    draw();
    dialog.addEventListener("close", () => {
      if (opener?.isConnected) opener.focus({preventScroll: true});
    }, {once: true});
    dialog.showModal();
    select.focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  return {referenceLink, showImplementation, stageView, decorateClue, renderExtras, openComparisons};
})();
