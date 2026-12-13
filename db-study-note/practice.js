"use strict";

const byId = id => document.getElementById(id);
function fillTable(id, rows) {
  fillTableRows(byId(id), rows);
}
function fillTableRows(tbody, rows) {
  tbody.replaceChildren();
  for (const values of rows) {
    const row = tbody.insertRow();
    values.forEach(value => {
      const cell = row.insertCell();
      cell.textContent = value ?? "NULL";
      if (value === null) cell.className = "null";
    });
  }
}

function questionTable({caption, headers, rows}) {
  const table = document.createElement("table");
  const label = document.createElement("caption");
  label.textContent = caption;
  const head = document.createElement("thead");
  const header = head.insertRow();
  for (const title of headers) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = title;
    header.append(cell);
  }
  const body = document.createElement("tbody");
  fillTableRows(body, rows);
  table.append(label, head, body);
  return table;
}

function practiceLink(label, href) {
  const link = document.createElement("a");
  link.textContent = label;
  link.href = href;
  return link;
}

function unitNavigation() {
  const lesson = publishedLessons.find(entry => entry.slug === currentUnit);
  if (!lesson) return;
  const chapter = lesson.number.split("-")[0];
  const entries = publishedLessons.filter(entry => entry.number.startsWith(chapter + "-"));
  const index = entries.indexOf(lesson);
  const nav = document.createElement("nav");
  nav.className = "unit-navigation";
  nav.setAttribute("aria-label", "前後の単元");
  const chapterLink = practiceLink("第" + chapter + "章の目次へ", "index.html?chapter=" + chapter + "#chapter-" + chapter);
  if (index > 0) {
    const prev = entries[index - 1];
    nav.append(practiceLink("前の単元　" + prev.number + " " + prev.name, prev.slug + ".html"));
  }
  nav.append(chapterLink);
  if (index < entries.length - 1) {
    const next = entries[index + 1];
    nav.append(practiceLink("次の単元　" + next.number + " " + next.name, next.slug + ".html"));
  }
  document.querySelector(".lesson").append(nav);
}

function startReflection(questions) {
  byId("review-controls").innerHTML = `
    <div class="review-box"><label class="check"><input type="checkbox" data-studied-box>学習済みにする</label>
      <label class="check"><input type="checkbox" data-review-box>要復習にする</label>
      <a href="index.html?view=review">要復習の目次を開く</a></div>
    <p id="save-message" class="muted" role="status">学習済みと要復習は、それぞれこのブラウザーに記録できます。</p>
    <details class="source-detail" id="study-memo"><summary>自分用の単元メモ</summary>
      <label for="unit-memo">次に読み返したいこと</label><textarea id="unit-memo" rows="3"></textarea>
      <p class="muted" role="status" id="memo-status"></p><a href="index.html?view=notes">メモ一覧を開く</a>
    </details>
    <details class="source-detail" id="unit-feedback"><summary>教材の感想を残す</summary>
      <p>感想はこの端末に下書き保存されます。伝えるときはコピーして、教材を紹介してくれた方に渡してください。</p>
      <label for="feedback-topic">感想の対象</label><select id="feedback-topic"></select>
      <label for="note">感想</label><textarea id="note" rows="3"></textarea>
      <button type="button" class="secondary" id="copy-note">感想をコピー</button>
      <span role="status" class="muted" id="copy-status"></span>
      <div id="manual-copy" hidden><label for="copy-text">手動コピー用の文章</label><textarea id="copy-text" rows="4" readonly></textarea></div>
    </details>`;
  showReviewState();
  const topic = byId("feedback-topic");
  const topicNames = ["単元全体", ...questions.map((q, i) => "問" + (i + 1) + "　" + q.title)];
  topicNames.forEach((name, i) => topic.add(new Option(name, String(i))));
  const readDrafts = () => {
    try {
      const data = JSON.parse(readUnitValue(currentUnit, "feedback"));
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch { return {}; }
  };
  let drafts = readDrafts();
  let draftsSaved = true;
  let memoSaved = true;
  function showDraft() {
    byId("note").value = typeof drafts[topic.value] === "string" ? drafts[topic.value] : "";
    byId("manual-copy").hidden = true;
    byId("copy-status").textContent = "";
  }
  const memo = byId("unit-memo");
  memo.value = readUnitValue(currentUnit, "memo");
  if (location.hash === "#study-memo") byId("study-memo").open = true;
  window.addEventListener("hashchange", () => {
    if (location.hash === "#study-memo") byId("study-memo").open = true;
  });
  memo.addEventListener("input", () => {
    memoSaved = writeUnitValue(currentUnit, "memo", memo.value);
    byId("memo-status").textContent = memoSaved
      ? "この端末に保存しました。" : "このブラウザーに保存できません。";
  });
  topic.addEventListener("change", showDraft);
  byId("note").addEventListener("input", () => {
    if (draftsSaved) drafts = readDrafts();
    if (byId("note").value) drafts[topic.value] = byId("note").value;
    else delete drafts[topic.value];
    draftsSaved = writeUnitValue(currentUnit, "feedback", Object.keys(drafts).length ? JSON.stringify(drafts) : "");
    byId("copy-status").textContent = draftsSaved ? "下書きを保存しました。" : "このブラウザーに下書きを保存できません。";
    byId("manual-copy").hidden = true;
  });
  byId("copy-note").addEventListener("click", async () => {
    const note = byId("note");
    const status = byId("copy-status");
    if (!note.value.trim()) { status.textContent = "感想を入力してください。"; note.focus(); return; }
    const message = document.querySelector("h1").textContent + "／" + topicNames[Number(topic.value)] + "の感想\n" + note.value.trim();
    try {
      await navigator.clipboard.writeText(message);
      status.textContent = "コピーしました。";
      byId("manual-copy").hidden = true;
    } catch {
      byId("manual-copy").hidden = false;
      const output = byId("copy-text");
      output.value = message;
      output.focus();
      output.select();
      status.textContent = "選択した文章をコピーしてください。";
    }
  });
  function refreshNotes(key) {
    if ((!key || key === unitKey(currentUnit, "feedback")) && draftsSaved) {
      drafts = readDrafts();
      showDraft();
    }
    if ((!key || key === unitKey(currentUnit, "memo")) && memoSaved) {
      const value = readUnitValue(currentUnit, "memo");
      if (value !== memo.value) {
        memo.value = value;
        byId("memo-status").textContent = "別の画面で更新されたメモを表示しています。";
      }
    }
  }
  window.addEventListener("storage", event => refreshNotes(event.key));
  window.addEventListener("pageshow", event => { if (event.persisted) refreshNotes(); });
  showDraft();
  return number => {
    topic.value = String(number);
    showDraft();
    byId("unit-feedback").open = true;
    byId("note").focus();
  };
}

function questionSignature(questions) {
  const content = JSON.stringify(questions.map(q => [q.title, q.context, q.table, q.sql, q.note, q.options, q.correct]));
  let hash = 2166136261;
  for (let i = 0; i < content.length; i++) hash = Math.imul(hash ^ content.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16);
}

function sourceOrder(question) {
  return question.options.map((_, i) => i);
}
function shuffleOptions(question, previous) {
  const order = sourceOrder(question);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (previous && order.length > 1) {
    const pos = order.indexOf(question.correct);
    if (previous[pos] === question.correct) {
      const other = (pos + 1 + Math.floor(Math.random() * (order.length - 1))) % order.length;
      [order[pos], order[other]] = [order[other], order[pos]];
    }
  }
  return order;
}
function loadQuizState(questions, signature, raw) {
  try {
    const s = JSON.parse(raw);
    if (!validLessonAttempt(s, questions.map(q => q.options.length))) return null;
    if (!compatibleQuizSignature(currentUnit, s, signature)) return null;
    return upgradeLessonAttempt(currentUnit, s, questions.map(q => q.options.length));
  } catch { return null; }
}

function startQuiz(questions) {
  byId("quiz-controls").innerHTML = `
    <p id="quiz-resume" class="quiz-resume" hidden><span id="resume-label"></span>
      <button type="button" class="secondary" id="resume-quiz">続きから解く</button>
      <button type="button" class="secondary" id="restart-quiz">最初から解く</button></p>
    <p class="muted" id="quiz-storage" role="status" hidden></p>
    <div id="quiz-card" class="quiz-card"><div class="quiz-top"><span id="q-position"></span><span id="q-level"></span></div>
      <h3 id="q-title" tabindex="-1"></h3><div id="q-context"></div>
      <form id="q-form"><fieldset><legend class="sr-only">解答を一つ選ぶ</legend>
        <nav id="q-jumps" class="question-jumps" aria-label="問題の資料に戻る"></nav>
        <div id="q-options" tabindex="-1"></div></fieldset>
        <button type="submit" class="primary" id="grade">解答して解説を読む</button></form>
      <div id="feedback" tabindex="-1" hidden></div>
      <div class="q-nav"><button type="button" id="prev" class="secondary" hidden>前の問題</button>
        <button type="button" id="next" class="primary" hidden>次の問題</button>
        <button type="button" id="back-results" class="secondary" hidden>結果一覧へ戻る</button></div>
    </div>
    <div id="summary" class="summary" tabindex="-1" hidden><h3>確認問題の結果</h3><p id="score"></p><p id="score-by-purpose" class="muted"></p>
      <ol id="question-results" class="result-list"></ol><div id="mistakes"></div>
      <div class="actions"><button type="button" id="retry-wrong" class="primary">間違えた問題だけ解き直す</button>
        <button type="button" id="retry" class="secondary">全問を最初から解く</button>
        <a href="#review">復習と振り返りへ</a></div></div>`;
  const openFeedback = startReflection(questions);
  unitNavigation();
  const predictionRetry = document.querySelector("details #retry-prediction");
  if (predictionRetry) predictionRetry.addEventListener("click", () => {
    const panel = predictionRetry.closest("details");
    panel.open = false;
    panel.querySelector("summary").focus();
  });
  const letters = ["ア", "イ", "ウ", "エ"];
  const allIndices = questions.map((_, i) => i);
  const signature = questionSignature(questions);
  function freshState() {
    return {v: 2, signature, answers: questions.map(() => null), picks: questions.map(() => null),
      orders: questions.map(q => shuffleOptions(q)), queue: [...allIndices], at: 0, view: "question"};
  }
  let savedValue = readUnitValue(currentUnit, "quiz");
  const restored = loadQuizState(questions, signature, savedValue);
  let state = restored || freshState();
  let incompatible = Boolean(savedValue && !restored);
  let inspecting = null;
  const current = () => inspecting ?? state.queue[state.at];
  const wrongIndices = () => allIndices.filter(i => state.answers[i] !== null && state.answers[i] !== questions[i].correct);
  const answerLetter = (index, original) => letters[state.orders[index].indexOf(original)];
  function clearQuestionTarget() {
    const url = new URL(location.href);
    if (!url.searchParams.has("question")) return;
    url.searchParams.delete("question");
    history.replaceState(history.state, "", url);
  }
  function save(active = false) {
    if (readUnitValue(currentUnit, "quiz") !== savedValue) { syncProgress(); return false; }
    if (incompatible &&
        !window.confirm("以前の解答はこの版で復元できません。この単元の確認問題の記録を新しい解答に置き換えますか？")) {
      state.answers.fill(null);
      state.picks.fill(null);
      renderQuestion();
      return false;
    }
    if (active) state.lastActivity = Date.now();
    byId("quiz-resume").hidden = true;
    const status = byId("quiz-storage");
    const value = JSON.stringify(state);
    status.hidden = writeUnitValue(currentUnit, "quiz", value);
    if (status.hidden) {
      savedValue = value;
      incompatible = false;
      if (active) clearQuestionTarget();
    }
    if (!status.hidden) status.textContent = "このブラウザーでは確認問題の進み具合を保存できません。";
    return true;
  }
  function feedbackFor(q, answer, index) {
    const feedback = byId("feedback");
    const result = document.createElement("strong");
    result.textContent = (answer === q.correct ? "正解" : "不正解") + "　答えは「" + answerLetter(index, q.correct) + "」";
    feedback.append(result);
    if (answer !== q.correct) {
      const hint = document.createElement("p");
      hint.textContent = "選んだ「" + answerLetter(index, answer) + "」について　" + q.hints[answer];
      feedback.append(hint);
    }
    const why = document.createElement("p");
    why.textContent = q.why;
    feedback.append(why);
    if (q.optionIllustration) feedback.append(q.optionIllustration(q.correct));
    if (q.solutionTable) feedback.append(questionTable(q.solutionTable));
    for (const [label, result] of q.solutionSteps ?? []) {
      const step = makeNode("details", undefined, "sql-detail");
      step.append(makeNode("summary", label), makeNode("p", result));
      feedback.append(step);
    }
    const revisit = Array.isArray(q.revisit) ? q.revisit[answer] : q.revisit;
    if (answer !== q.correct && revisit) {
      const para = document.createElement("p");
      para.append(practiceLink(revisit.label, revisit.href));
      feedback.append(para);
    }
    const reviewActions = document.createElement("div");
    reviewActions.className = "question-review-actions";
    const markLabel = document.createElement("label");
    markLabel.className = "check";
    const mark = document.createElement("input");
    mark.type = "checkbox";
    mark.dataset.reviewQuestion = String(index + 1);
    mark.checked = Boolean(markedQuestions.get(currentUnit)?.has(index + 1));
    markLabel.append(mark, "この問を復習");
    reviewActions.append(markLabel, practiceLink("要復習一覧へ", "index.html?view=review"));
    const status = document.createElement("span");
    status.id = "question-review-status";
    status.className = "muted";
    status.setAttribute("role", "status");
    reviewActions.append(status);
    feedback.append(reviewActions);
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "secondary";
    retry.textContent = "この問を解き直す";
    retry.addEventListener("click", () => restart([index], true));
    const note = document.createElement("button");
    note.type = "button";
    note.className = "secondary";
    note.textContent = "問" + (index + 1) + "の感想を書く";
    note.addEventListener("click", () => openFeedback(index + 1));
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(retry, note);
    feedback.append(actions);
  }
  function renderQuestion(focus = false) {
    const index = current();
    const q = questions[index];
    const answer = state.answers[index];
    const graded = answer !== null;
    byId("quiz-card").hidden = false;
    byId("summary").hidden = true;
    byId("q-position").textContent = "問 " + (index + 1) + " / " + questions.length +
      (inspecting === null && state.queue.length < questions.length ? "　解き直し " + (state.at + 1) + "/" + state.queue.length : "");
    byId("q-level").textContent = q.level;
    byId("q-title").textContent = q.title;
    const context = byId("q-context");
    context.replaceChildren();
    const intro = document.createElement("p");
    intro.textContent = q.context;
    context.append(intro);
    const jumps = byId("q-jumps");
    jumps.replaceChildren();
    function addMaterial(element, id, label) {
      element.id = id;
      element.tabIndex = -1;
      const shortcuts = document.createElement("div");
      shortcuts.className = "question-jumps";
      shortcuts.append(practiceLink("選択肢へ", "#q-options"));
      context.append(element, shortcuts);
      jumps.append(practiceLink(label + "へ戻る", "#" + id));
    }
    if (q.table) addMaterial(questionTable(q.table), "q-material", "資料表");
    if (q.materialIllustration) addMaterial(q.materialIllustration(), "q-diagram", "資料図");
    if (q.sql) {
      const sql = document.createElement("pre");
      sql.textContent = q.sql;
      addMaterial(sql, "q-sql", "SQL");
    }
    if (q.hintSql) {
      const hint = document.createElement("details");
      hint.className = "sql-detail";
      const summary = document.createElement("summary");
      summary.textContent = "ヒントを見る";
      const formula = document.createElement("pre");
      formula.textContent = q.hintSql;
      hint.append(summary, "NOT IN の条件を比較式に展開すると、次のように書けます。", formula);
      context.append(hint);
    }
    if (q.note) {
      const note = document.createElement("p");
      note.textContent = q.note;
      context.append(note);
    }
    jumps.hidden = !jumps.childElementCount;
    const options = byId("q-options");
    options.replaceChildren();
    state.orders[index].forEach((original, position) => {
      const label = document.createElement("label");
      label.className = "option";
      const input = document.createElement("input");
      input.type = "radio"; input.name = "choice"; input.value = String(original);
      input.required = true;
      input.checked = (graded ? answer : state.picks[index]) === original;
      input.disabled = graded;
      const letter = document.createElement("b");
      letter.textContent = letters[position];
      const description = document.createElement("span");
      description.textContent = q.options[original];
      let content = description;
      if (q.optionIllustration) {
        content = document.createElement("span");
        content.className = "model-option";
        content.append(description, q.optionIllustration(original));
      }
      label.append(input, letter, content);
      options.append(label);
    });
    byId("grade").hidden = graded;
    byId("feedback").hidden = !graded;
    byId("feedback").replaceChildren();
    if (graded) feedbackFor(q, answer, index);
    byId("back-results").hidden = inspecting === null;
    byId("back-results").textContent = state.view === "summary" ? "結果一覧へ戻る" : "解き直しの続きへ戻る";
    byId("prev").hidden = inspecting !== null || state.at === 0;
    byId("next").hidden = inspecting !== null || !graded;
    byId("next").textContent = !state.answers.includes(null) ? "結果を見る" :
      state.at < state.queue.length - 1 ? "次の問題" : "次の未解答の問題へ";
    if (focus) byId("q-title").focus();
  }
  function explanationButton(i) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary";
    button.textContent = "問" + (i + 1) + "の解説";
    button.addEventListener("click", () => { inspecting = i; renderQuestion(); byId("feedback").focus(); });
    return button;
  }
  function renderSummary(focus = false) {
    inspecting = null;
    byId("quiz-resume").hidden = true;
    byId("quiz-card").hidden = true;
    byId("summary").hidden = false;
    const wrong = wrongIndices();
    byId("score").textContent = questions.length + "問中 " + (questions.length - wrong.length) + " 問正解";
    const subtotals = [];
    for (const purpose of ["本文の確認", "初見の条件"]) {
      const indices = allIndices.filter(i => questions[i].purpose === purpose);
      if (indices.length) subtotals.push(purpose + " " + indices.filter(i => state.answers[i] === questions[i].correct).length + "/" + indices.length + "問");
    }
    byId("score-by-purpose").textContent = subtotals.join("　");
    const results = byId("question-results");
    results.replaceChildren();
    allIndices.forEach(i => {
      const item = document.createElement("li");
      const purpose = document.createElement("small");
      purpose.className = "question-purpose";
      purpose.textContent = questions[i].purpose;
      item.append((wrong.includes(i) ? "不正解" : "正解") + "　", purpose, "　" + questions[i].title + "　", explanationButton(i));
      results.append(item);
    });
    const mistakes = byId("mistakes");
    mistakes.replaceChildren();
    if (wrong.length) {
      const heading = document.createElement("h4");
      heading.textContent = "間違えた問題（" + wrong.length + "問）";
      const list = document.createElement("ul");
      list.className = "result-list";
      wrong.forEach(i => {
        const item = document.createElement("li");
        item.append("選択「" + answerLetter(i, state.answers[i]) + "」 → 正解「" + answerLetter(i, questions[i].correct) + "」　", explanationButton(i));
        list.append(item);
      });
      mistakes.append(heading, list);
    }
    byId("retry-wrong").hidden = !wrong.length;
    if (focus) byId("summary").focus();
  }
  function restart(indices, keepUnfinished = false) {
    if (!indices.length) return;
    // A single-question retry keeps any other unfinished questions and their selections.
    const queue = keepUnfinished && state.answers.includes(null)
      ? [...new Set([...state.queue, ...indices])] : [...indices];
    for (const i of indices) {
      state.orders[i] = shuffleOptions(questions[i], state.orders[i]);
      state.answers[i] = null;
      state.picks[i] = null;
    }
    Object.assign(state, {queue, at: queue.indexOf(indices[0]), view: "question"});
    inspecting = null;
    if (!save(true)) return;
    renderQuestion(true);
  }
  byId("q-form").addEventListener("change", event => {
    if (!event.target.matches('input[name="choice"]') || state.answers[current()] !== null) return;
    state.picks[current()] = Number(event.target.value);
    save(true);
  });
  byId("q-form").addEventListener("submit", event => {
    event.preventDefault();
    const choice = new FormData(event.currentTarget).get("choice");
    if (choice === null || state.answers[current()] !== null || inspecting !== null) return;
    state.answers[current()] = Number(choice);
    state.picks[current()] = null;
    if (!save(true)) return;
    renderQuestion();
    byId("feedback").focus();
  });
  byId("prev").addEventListener("click", () => {
    state.at--;
    if (hasLessonActivity(state)) {
      if (!save(true)) return;
    } else {
      const url = new URL(location.href);
      url.searchParams.set("question", String(current() + 1));
      history.replaceState(history.state, "", url);
    }
    renderQuestion(true);
  });
  byId("next").addEventListener("click", () => {
    if (!state.answers.includes(null)) state.view = "summary";
    else if (state.at < state.queue.length - 1) state.at++;
    else state.at = state.queue.findIndex(i => state.answers[i] === null);
    if (!save(true)) return;
    if (state.view === "summary") renderSummary(true);
    else renderQuestion(true);
  });
  byId("back-results").addEventListener("click", () => {
    clearQuestionTarget();
    inspecting = null;
    if (state.view === "summary") renderSummary(true);
    else renderQuestion(true);
  });
  byId("retry").addEventListener("click", () => restart(allIndices));
  byId("retry-wrong").addEventListener("click", () => restart(wrongIndices()));
  byId("restart-quiz").addEventListener("click", () => restart(allIndices));
  byId("resume-quiz").addEventListener("click", () => { byId("quiz-resume").hidden = true; renderQuestion(true); });
  function syncProgress() {
    const raw = readUnitValue(currentUnit, "quiz");
    if (raw === savedValue) return;
    savedValue = raw;
    const loaded = loadQuizState(questions, signature, raw);
    state = loaded || freshState();
    incompatible = Boolean(raw && !loaded);
    showIncompatible();
    byId("quiz-resume").hidden = true;
    inspecting = null;
    if (state.view === "summary") renderSummary();
    else renderQuestion();
  }
  window.addEventListener("storage", event => {
    if (!event.key || event.key === unitKey(currentUnit, "quiz")) syncProgress();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) syncProgress(); });
  // Merely visiting a lesson must not create an empty backup or overwrite unfamiliar data.
  function showIncompatible() {
    const status = byId("quiz-storage");
    status.hidden = !incompatible;
    if (incompatible) status.textContent = "以前の解答は復元できません。学習ツールで記録を書き出せます。新しい解答を保存する前に置き換えを確認します。";
  }
  showIncompatible();
  const url = new URL(location.href);
  const target = Number(url.searchParams.get("question")) - 1;
  if (allIndices.includes(target) && url.searchParams.has("question")) {
    if (state.view === "summary" || !state.queue.includes(target)) inspecting = target;
    // Looking up a question must not move the saved place until the learner acts.
    else state.at = state.queue.indexOf(target);
  }
  if (state.view === "summary" && inspecting === null) renderSummary();
  else {
    renderQuestion();
    if (restored && hasLessonActivity(state) && inspecting === null && !allIndices.includes(target)) {
      byId("quiz-resume").hidden = false;
      byId("resume-label").textContent = "問" + (current() + 1) + "の記録があります。";
    }
  }
}
