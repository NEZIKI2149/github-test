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
    byId("memo-status").textContent = writeUnitValue(currentUnit, "memo", memo.value)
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
  window.addEventListener("storage", event => {
    if (!event.key || event.key === unitKey(currentUnit, "feedback")) { drafts = readDrafts(); showDraft(); }
    if (!event.key || event.key === unitKey(currentUnit, "memo")) memo.value = readUnitValue(currentUnit, "memo");
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    drafts = readDrafts();
    memo.value = readUnitValue(currentUnit, "memo");
    showDraft();
  });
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

function loadQuizState(questions, signature) {
  const choiceInRange = (value, i) => Number.isInteger(value) && value >= 0 && value < questions[i].options.length;
  try {
    const s = JSON.parse(readUnitValue(currentUnit, "quiz"));
    if (!s || s.v !== 1 || s.signature !== signature || !Array.isArray(s.answers) || s.answers.length !== questions.length ||
        !s.answers.every((answer, i) => answer === null || choiceInRange(answer, i)) ||
        !Array.isArray(s.queue) || !s.queue.length || new Set(s.queue).size !== s.queue.length ||
        !s.queue.every(index => Number.isInteger(index) && index >= 0 && index < questions.length) ||
        !Number.isInteger(s.at) || s.at < 0 || s.at >= s.queue.length ||
        !["question", "summary"].includes(s.view) || (s.view === "summary" && s.answers.includes(null)) ||
        s.answers.some((answer, i) => answer === null && !s.queue.includes(i))) return null;
    const p = s.pending;
    if (!p || !s.queue.includes(p.index) || s.answers[p.index] !== null || !choiceInRange(p.choice, p.index)) delete s.pending;
    return s;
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
    <div id="summary" class="summary" tabindex="-1" hidden><h3>確認問題の結果</h3><p id="score"></p>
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
    return {v: 1, signature, answers: Array(questions.length).fill(null), queue: [...allIndices], at: 0, view: "question"};
  }
  const restored = loadQuizState(questions, signature);
  let state = restored || freshState();
  let inspecting = null;
  const current = () => inspecting ?? state.queue[state.at];
  const wrongIndices = () => allIndices.filter(i => state.answers[i] !== null && state.answers[i] !== questions[i].correct);
  function save() {
    byId("quiz-resume").hidden = true;
    const status = byId("quiz-storage");
    status.hidden = writeUnitValue(currentUnit, "quiz", JSON.stringify(state));
    if (!status.hidden) status.textContent = "このブラウザーでは確認問題の進み具合を保存できません。";
  }
  function feedbackFor(q, answer, index) {
    const feedback = byId("feedback");
    const result = document.createElement("strong");
    result.textContent = (answer === q.correct ? "正解" : "不正解") + "　答えは「" + letters[q.correct] + "」";
    feedback.append(result);
    if (answer !== q.correct) {
      const hint = document.createElement("p");
      hint.textContent = "選んだ「" + letters[answer] + "」について　" + q.hints[answer];
      feedback.append(hint);
    }
    const why = document.createElement("p");
    why.textContent = q.why;
    feedback.append(why);
    if (q.solutionTable) feedback.append(questionTable(q.solutionTable));
    const revisit = Array.isArray(q.revisit) ? q.revisit[answer] : q.revisit;
    if (answer !== q.correct && revisit) {
      const para = document.createElement("p");
      para.append(practiceLink(revisit.label, revisit.href));
      feedback.append(para);
    }
    const note = document.createElement("button");
    note.type = "button";
    note.className = "secondary";
    note.textContent = "問" + (index + 1) + "の感想を書く";
    note.addEventListener("click", () => openFeedback(index + 1));
    feedback.append(note);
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
    if (q.sql) {
      const sql = document.createElement("pre");
      sql.textContent = q.sql;
      addMaterial(sql, "q-sql", "SQL");
    }
    if (q.note) {
      const note = document.createElement("p");
      note.textContent = q.note;
      context.append(note);
    }
    jumps.hidden = !jumps.childElementCount;
    const options = byId("q-options");
    options.replaceChildren();
    q.options.forEach((value, i) => {
      const label = document.createElement("label");
      label.className = "option";
      const input = document.createElement("input");
      input.type = "radio"; input.name = "choice"; input.value = String(i);
      input.required = true;
      input.checked = graded ? answer === i : state.pending?.index === index && state.pending.choice === i;
      input.disabled = graded;
      const letter = document.createElement("b");
      letter.textContent = letters[i];
      const text = document.createElement("span");
      text.textContent = value;
      label.append(input, letter, text);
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
    byId("next").textContent = state.at < state.queue.length - 1 ? "次の問題" :
      state.answers.includes(null) ? "次の未解答の問題へ" : "結果を見る";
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
    const results = byId("question-results");
    results.replaceChildren();
    allIndices.forEach(i => {
      const item = document.createElement("li");
      item.append((wrong.includes(i) ? "不正解" : "正解") + "　" + questions[i].title + "　", explanationButton(i));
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
        item.append("選択「" + letters[state.answers[i]] + "」 → 正解「" + letters[questions[i].correct] + "」　", explanationButton(i));
        list.append(item);
      });
      mistakes.append(heading, list);
    }
    byId("retry-wrong").hidden = !wrong.length;
    if (focus) byId("summary").focus();
  }
  function restart(onlyWrong) {
    const queue = onlyWrong ? wrongIndices() : [...allIndices];
    if (!queue.length) return;
    queue.forEach(i => { state.answers[i] = null; });
    delete state.pending;
    Object.assign(state, {queue, at: 0, view: "question"});
    inspecting = null;
    save();
    renderQuestion(true);
  }
  byId("q-form").addEventListener("change", event => {
    if (!event.target.matches('input[name="choice"]') || state.answers[current()] !== null) return;
    state.pending = {index: current(), choice: Number(event.target.value)};
    save();
  });
  byId("q-form").addEventListener("submit", event => {
    event.preventDefault();
    const choice = new FormData(event.currentTarget).get("choice");
    if (choice === null || state.answers[current()] !== null || inspecting !== null) return;
    state.answers[current()] = Number(choice);
    delete state.pending;
    save();
    renderQuestion();
    byId("feedback").focus();
  });
  byId("prev").addEventListener("click", () => { state.at--; save(); renderQuestion(true); });
  byId("next").addEventListener("click", () => {
    if (state.at < state.queue.length - 1) state.at++;
    else if (state.answers.includes(null)) state.at = state.queue.findIndex(i => state.answers[i] === null);
    else state.view = "summary";
    save();
    if (state.view === "summary") renderSummary(true);
    else renderQuestion(true);
  });
  byId("back-results").addEventListener("click", () => {
    inspecting = null;
    if (state.view === "summary") renderSummary(true);
    else renderQuestion(true);
  });
  byId("retry").addEventListener("click", () => restart(false));
  byId("retry-wrong").addEventListener("click", () => restart(true));
  byId("restart-quiz").addEventListener("click", () => restart(false));
  byId("resume-quiz").addEventListener("click", () => { byId("quiz-resume").hidden = true; renderQuestion(true); });
  function syncProgress() {
    state = loadQuizState(questions, signature) || freshState();
    inspecting = null;
    if (state.view === "summary") renderSummary();
    else renderQuestion();
  }
  window.addEventListener("storage", event => {
    if (!event.key || event.key === unitKey(currentUnit, "quiz")) syncProgress();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) syncProgress(); });
  const url = new URL(location.href);
  const target = Number(url.searchParams.get("question")) - 1;
  if (allIndices.includes(target) && url.searchParams.has("question")) {
    if (state.view === "summary" || !state.queue.includes(target)) inspecting = target;
    else {
      state.at = state.queue.indexOf(target);
      save();
    }
    url.searchParams.delete("question");
    history.replaceState(null, "", url);
  }
  if (state.view === "summary" && inspecting === null) renderSummary();
  else {
    renderQuestion();
    if (restored && inspecting === null && !allIndices.includes(target)) {
      byId("quiz-resume").hidden = false;
      byId("resume-label").textContent = "問" + (current() + 1) + "の記録があります。";
    }
  }
}
