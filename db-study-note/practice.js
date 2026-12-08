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

function startQuiz(questions) {
  byId("quiz-controls").innerHTML = `
<div class="quiz-card"><div class="quiz-top"><span id="q-position"></span><span id="q-level"></span></div>
            <h3 id="q-title" tabindex="-1"></h3><div id="q-context"></div>
            <form id="q-form"><fieldset><legend class="sr-only">解答を一つ選ぶ</legend><div id="q-options"></div></fieldset><button type="submit" class="primary" id="grade">解答して解説を読む</button></form>
            <div id="feedback" tabindex="-1" hidden></div>
            <div class="q-nav"><button type="button" id="prev" class="secondary" hidden>前の問題</button><button type="button" id="next" class="primary" hidden>次の問題</button></div>
          </div>
          <div id="summary" class="summary" tabindex="-1" hidden><h3>4問の結果</h3><p id="score"></p><div class="actions"><a href="#review" class="primary">復習と振り返りへ</a><button type="button" id="retry" class="secondary">もう一度解く</button></div></div>
  `;
  byId("review-controls").innerHTML = `
<p>もう一度追いたい行があれば、この単元に印を付けてください。「要復習の目次」でこの単元を開き直せます。</p>
          <div class="review-box"><label class="check"><input type="checkbox" data-review-box>要復習にする</label><a href="index.html?view=review">要復習の目次を開く</a></div>
          <p id="save-message" class="muted" role="status">記録はこのブラウザーに保存されます。</p>
          <details class="source-detail"><summary>次の単元のために感想を残す</summary>
            <p>難しかった問番号や、理解の助けになった行を一つ教えてください。記入した感想はコピーして、教材を紹介してくれた方に渡せます。</p>
            <label for="note">この単元の感想</label><textarea id="note" rows="3" placeholder="例：問番号と、判断の決め手になった行"></textarea>
            <button type="button" class="secondary" id="copy-note">感想をコピー</button><span role="status" class="muted" id="copy-status"></span>
          </details>
  `;
  showReviewState();
  const letters = ["ア", "イ", "ウ", "エ"];
  let current = 0;
  const answers = Array(questions.length).fill(null);
  function renderQuestion(focus = false) {
    const q = questions[current];
    const answer = answers[current];
    const graded = answer !== null;
    byId("q-position").textContent = "問 " + (current + 1) + " / " + questions.length;
    byId("q-level").textContent = q.level;
    byId("q-title").textContent = q.title;
    byId("q-context").replaceChildren();
    const intro = document.createElement("p");
    intro.textContent = q.context;
    byId("q-context").append(intro);
    if (q.table) byId("q-context").append(questionTable(q.table));
    if (q.sql || q.note) {
      const extra = document.createElement(q.sql ? "pre" : "p");
      extra.textContent = q.sql || q.note;
      byId("q-context").append(extra);
    }
    const options = byId("q-options");
    options.replaceChildren();
    q.options.forEach((value, i) => {
      const label = document.createElement("label");
      label.className = "option";
      const input = document.createElement("input");
      input.type = "radio"; input.name = "choice"; input.value = String(i);
      input.required = true; input.checked = answer === i; input.disabled = graded;
      const letter = document.createElement("b");
      letter.textContent = letters[i];
      const text = document.createElement("span");
      text.textContent = value;
      label.append(input, letter, text);
      options.append(label);
    });
    byId("grade").hidden = graded;
    const feedback = byId("feedback");
    feedback.hidden = !graded;
    if (graded) {
      feedback.replaceChildren();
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
    }
    byId("prev").hidden = current === 0;
    byId("next").hidden = !graded;
    byId("next").textContent = current === questions.length - 1 ? "結果を見る" : "次の問題";
    if (focus) byId("q-title").focus();
  }
  byId("q-form").addEventListener("submit", e => {
    e.preventDefault();
    const choice = new FormData(e.currentTarget).get("choice");
    if (choice === null || answers[current] !== null) return;
    answers[current] = Number(choice);
    renderQuestion();
    byId("feedback").focus();
  });
  byId("prev").addEventListener("click", () => { current--; byId("summary").hidden = true; renderQuestion(true); });
  byId("next").addEventListener("click", () => {
    if (current < questions.length - 1) { current++; renderQuestion(true); return; }
    const score = answers.filter((a, i) => a === questions[i].correct).length;
    byId("score").textContent = questions.length + "問中 " + score + " 問正解";
    byId("summary").hidden = false;
    byId("summary").focus();
  });
  byId("retry").addEventListener("click", () => {
    answers.fill(null); current = 0; byId("summary").hidden = true; renderQuestion(true);
  });
  byId("copy-note").addEventListener("click", async () => {
    const note = byId("note");
    if (!note.value.trim()) { byId("copy-status").textContent = "感想を入力してください。"; note.focus(); return; }
    try {
      await navigator.clipboard.writeText(document.querySelector("h1").textContent + "の感想\n" + note.value.trim());
      byId("copy-status").textContent = "コピーしました。";
    } catch {
      note.focus(); note.select(); byId("copy-status").textContent = "選択した文章をコピーしてください。";
    }
  });
  renderQuestion();
}
