"use strict";

(() => {
  const {id, minutes, questions} = assessmentSet;
  const count = questions.length;
  const storeKey = "db-a2-study:assessment:" + id + ":v1";
  const letters = ["ア", "イ", "ウ", "エ"];
  const el = name => document.getElementById(name);
  let attempt = null;
  let memoryOnly = false;
  let confirmOpen = false;

  function valid(record) {
    return record && record.version === 1 && typeof record.id === "string" &&
      Number.isSafeInteger(record.started) && record.started > 0 &&
      record.deadline === (minutes ? record.started + minutes * 60000 : 0) &&
      Number.isInteger(record.index) && record.index >= 0 && record.index < count &&
      ["", "manual", "timeout"].includes(record.finish) &&
      Array.isArray(record.answers) && record.answers.length === count &&
      record.answers.every(v => v === null || Number.isInteger(v) && v >= 0 && v < letters.length) &&
      Array.isArray(record.flags) && record.flags.length === count &&
      record.flags.every(v => typeof v === "boolean");
  }
  function read() {
    if (memoryOnly) return attempt;
    let raw;
    try { raw = localStorage.getItem(storeKey); }
    catch { memoryOnly = true; el("storage-notice").hidden = false; return attempt; }
    if (!raw) return null;
    try {
      const value = JSON.parse(raw);
      return valid(value) ? value : null;
    } catch { return null; }
  }
  function save() {
    if (memoryOnly) return;
    try { localStorage.setItem(storeKey, JSON.stringify(attempt)); }
    catch { memoryOnly = true; el("storage-notice").hidden = false; }
  }
  function expire() {
    if (!attempt || attempt.finish || !attempt.deadline || Date.now() < attempt.deadline) return false;
    attempt.finish = "timeout";
    confirmOpen = false;
    save();
    return true;
  }
  function sync(force = false) {
    const before = attempt;
    attempt = read();
    if (before?.id !== attempt?.id || attempt?.finish) confirmOpen = false;
    const expired = expire();
    if (force || expired || JSON.stringify(before) !== JSON.stringify(attempt)) render(expired);
  }
  function change(edit, redraw = false) {
    const shown = attempt;
    attempt = read();
    if (expire() || !attempt || attempt.finish || attempt.id !== shown?.id) {
      confirmOpen = false;
      render(true);
      return;
    }
    edit(attempt);
    save();
    if (redraw || attempt.finish) render(true);
    else showStatus();
  }
  function begin() {
    const saved = read();
    if (saved && !saved.finish) { attempt = saved; sync(true); return; }
    const started = Date.now();
    attempt = {version: 1, id: started + "-" + Math.random().toString(36).slice(2),
      started, deadline: minutes ? started + minutes * 60000 : 0, index: 0,
      answers: Array(count).fill(null), flags: Array(count).fill(false), finish: ""};
    confirmOpen = false;
    el("index-box").open = false;
    save();
    render(true);
  }
  function table(caption, head, rows) {
    const tbl = makeNode("table");
    tbl.append(makeNode("caption", caption));
    const tr = tbl.createTHead().insertRow();
    for (const column of head) {
      const th = makeNode("th", column);
      th.scope = "col";
      tr.append(th);
    }
    const body = tbl.createTBody();
    for (const row of rows) {
      const line = body.insertRow();
      row.forEach(value => line.append(makeNode("td", value)));
    }
    return tbl;
  }
  function materials(question) {
    const fragment = document.createDocumentFragment();
    for (const data of question.tables || []) fragment.append(table(data.caption, data.head, data.rows));
    if (question.sql) {
      const pre = makeNode("pre");
      pre.append(makeNode("code", question.sql));
      fragment.append(pre);
    }
    return fragment;
  }
  function unitInfo(number) {
    const [chapterNo, unitNo] = number.split("-").map(Number);
    const chapter = chapters[chapterNo - 1];
    const [title, , reference] = chapter.units[unitNo - 1];
    let field = chapter.field;
    if (chapterNo === 8) field = unitNo === 1 ? "コンピュータ構成要素" : "システム構成要素";
    if (chapterNo === 9) field = unitNo < 3 ? "システム開発技術" : "ソフトウェア開発管理技術";
    const slug = lessonSlugs.get(title);
    return {number, title, field, slug, references: lessonReferences[slug] || (reference ? [reference] : [])};
  }
  function showClock() {
    const clock = el("clock");
    clock.hidden = !minutes;
    if (!minutes || !attempt || attempt.finish) return;
    const seconds = Math.max(0, Math.ceil((attempt.deadline - Date.now()) / 1000));
    clock.textContent = "残り " + Math.floor(seconds / 60) + "分" + String(seconds % 60).padStart(2, "0") + "秒";
    clock.toggleAttribute("data-low", seconds <= 300);
  }
  function showStatus() {
    const answered = attempt.answers.filter(v => v !== null).length;
    el("answered").textContent = "解答済み " + answered + " / " + count + "問";
    el("unanswered").textContent = "未解答 " + (count - answered) + "問、見直し印 " + attempt.flags.filter(Boolean).length + "問です。未解答は不正解として採点します。";
    const nav = el("question-index");
    nav.replaceChildren();
    for (let i = 0; i < count; i++) {
      const done = attempt.answers[i] !== null;
      const flag = attempt.flags[i];
      const button = makeNode("button", (i + 1) + (done ? " ●" : "") + (flag ? " ☆" : ""));
      button.type = "button";
      button.setAttribute("aria-label", "問" + (i + 1) + "、" + (done ? "解答済み" : "未解答") + (flag ? "、見直し" : ""));
      if (attempt.index === i) button.setAttribute("aria-current", "step");
      button.addEventListener("click", () => move(i));
      nav.append(button);
    }
    showClock();
  }
  function move(index) {
    change(current => {
      current.index = index;
      confirmOpen = false;
      el("index-box").open = false;
    }, true);
  }
  function showQuestion(focus) {
    const index = attempt.index;
    const q = questions[index];
    showStatus();
    el("question-number").textContent = "問" + (index + 1) + " / " + count;
    el("prompt").textContent = q.prompt;
    el("materials").replaceChildren(materials(q));
    const choices = el("choices");
    choices.replaceChildren(makeNode("legend", "答えを一つ選んでください"));
    q.choices.forEach((value, i) => {
      const label = makeNode("label", undefined, "assess-choice");
      const radio = makeNode("input");
      radio.type = "radio"; radio.name = "assessment-choice"; radio.value = String(i);
      radio.checked = attempt.answers[index] === i;
      radio.addEventListener("change", () => {
        if (radio.checked) change(current => { current.index = index; current.answers[index] = i; });
      });
      label.append(radio, makeNode("span", letters[i] + "　" + value));
      choices.append(label);
    });
    el("flag").checked = attempt.flags[index];
    el("previous").disabled = index === 0;
    el("next").textContent = index === count - 1 ? "提出を確認" : "次の問題";
    el("submit-confirm").hidden = !confirmOpen;
    if (focus) el(confirmOpen ? "confirm-title" : "question-number").focus();
  }
  function openSubmit() {
    sync();
    if (!attempt || attempt.finish) return;
    confirmOpen = true;
    el("submit-confirm").hidden = false;
    el("confirm-title").focus();
  }
  function addReviewLinks(details, q) {
    const refs = makeNode("div", undefined, "assess-refs");
    refs.append(makeNode("strong", "復習先"));
    const links = makeNode("div");
    const official = new Map();
    for (const number of q.units) {
      const u = unitInfo(number);
      const section = q.reviewSections?.[number];
      const label = number + " " + (section?.[1] || u.title);
      const target = u.slug ? u.slug + ".html" + (section ? "#" + section[0] : "") : "index.html?q=" + encodeURIComponent(number);
      links.append(makeLink(u.slug ? label : label + "（目次で確認）", target));
      for (const ref of u.references) official.set(ref[0] + "-" + ref[1], ref);
    }
    refs.append(links);
    if (official.size) {
      const more = makeNode("details");
      more.append(makeNode("summary", "同じ単元を扱う公式問題"));
      for (const ref of official.values()) more.append(officialLinks(ref));
      refs.append(more);
    }
    details.append(refs);
  }
  function resultRow(q, i) {
    const answer = attempt.answers[i];
    const status = answer === null ? "未解答" : answer === q.key ? "正解" : "誤答";
    const details = makeNode("details", undefined, "assess-review");
    details.id = "result-" + (i + 1);
    details.append(makeNode("summary", "問" + (i + 1) + "　" + status + (attempt.flags[i] ? "　☆ 見直し" : "") + "　" + unitInfo(q.units[0]).title));
    details.append(makeNode("p", q.prompt), materials(q));
    const list = makeNode("ul");
    q.choices.forEach((choice, n) => {
      const tags = [];
      if (n === answer) tags.push("あなたの解答");
      if (n === q.key) tags.push("正解");
      const option = makeNode("li", letters[n] + "　" + choice);
      if (tags.length) option.append(makeNode("strong", "（" + tags.join("・") + "）"));
      list.append(option);
    });
    details.append(list, makeNode("p", q.why));
    addReviewLinks(details, q);
    return details;
  }
  function breakdown() {
    const onlyMissed = el("wrong-only").checked;
    const list = el("breakdown");
    const saved = history.state?.assessmentReview;
    const opened = saved?.attempt === attempt.id ? saved.opened : [];
    list.replaceChildren();
    questions.forEach((q, i) => {
      if (onlyMissed && attempt.answers[i] === q.key) return;
      const row = resultRow(q, i);
      row.open = opened.includes(row.id);
      list.append(row);
    });
    el("result-empty").hidden = list.childElementCount !== 0;
  }
  function showResult(focus) {
    const score = questions.filter((q, i) => attempt.answers[i] === q.key).length;
    el("score").textContent = score + " / " + count + "問正解（" + Math.round(score / count * 100) + "%）";
    el("result-note").textContent = (attempt.finish === "timeout" ? "制限時間が終了し、保存された解答を採点しました。" : "解答を採点しました。") +
      "未解答は" + attempt.answers.filter(v => v === null).length + "問です。";
    const box = el("field-scores");
    box.replaceChildren();
    if (minutes) {
      const fields = new Map();
      questions.forEach((q, i) => {
        const field = unitInfo(q.units[0]).field;
        const row = fields.get(field) || [0,0];
        row[1]++;
        if (attempt.answers[i] === q.key) row[0]++;
        fields.set(field, row);
      });
      const rows = [...fields].map(([field, [correct, total]]) => [field, correct + " / " + total + "問"]);
      const scores = table("分野別の結果", ["出題分野", "正解数"], rows);
      scores.className = "assess-field-table";
      box.append(scores);
    }
    const saved = history.state?.assessmentReview;
    el("wrong-only").checked = saved?.attempt === attempt.id && saved.onlyMissed;
    breakdown();
    if (focus) el("score-title").focus();
  }
  function render(focus = false) {
    el("exam-start").hidden = Boolean(attempt);
    el("exam-run").hidden = !attempt || Boolean(attempt.finish);
    el("exam-result").hidden = !attempt?.finish;
    if (!attempt) { confirmOpen = false; return; }
    if (attempt.finish) showResult(focus);
    else showQuestion(focus);
  }

  el("begin").addEventListener("click", begin);
  el("previous").addEventListener("click", () => move(Math.max(0, attempt.index - 1)));
  el("next").addEventListener("click", () => {
    if (attempt.index + 1 < count) move(attempt.index + 1);
    else openSubmit();
  });
  el("flag").addEventListener("change", event => {
    const index = attempt.index, checked = event.target.checked;
    change(current => { current.index = index; current.flags[index] = checked; });
  });
  el("submit-open").addEventListener("click", openSubmit);
  el("cancel-submit").addEventListener("click", () => { confirmOpen = false; el("submit-confirm").hidden = true; el("submit-open").focus(); });
  el("finish").addEventListener("click", () => change(current => { current.finish = "manual"; confirmOpen = false; }, true));
  // A review link leaves this document. Keep the result filter and opened explanations
  // in this history entry only, without leaking them into the next attempt.
  function rememberReview(link) {
    if (!attempt?.finish) return;
    const opened = [...el("breakdown").querySelectorAll(".assess-review[open]")].map(row => row.id);
    const links = el("breakdown").querySelectorAll(".assess-refs > div a");
    const assessmentReview = {attempt: attempt.id, onlyMissed: el("wrong-only").checked, opened,
      returnLink: [...links].indexOf(link)};
    history.replaceState({...history.state, assessmentReview}, "");
  }
  el("breakdown").addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link) rememberReview(link);
  });
  el("wrong-only").addEventListener("change", () => { rememberReview(); breakdown(); });
  el("retry").addEventListener("click", () => {
    el("exam-result").hidden = true;
    el("exam-start").hidden = false;
    el("begin").textContent = "前回の記録を更新して始める";
    el("wrong-only").checked = false;
    el("begin").focus();
  });
  window.addEventListener("storage", event => {
    if (event.key === storeKey || event.key === null) sync(true);
  });
  window.addEventListener("pageshow", () => {
    sync();
    const saved = history.state?.assessmentReview;
    if (attempt?.finish && saved?.attempt === attempt.id && saved.returnLink >= 0) {
      const target = el("breakdown").querySelectorAll(".assess-refs > div a")[saved.returnLink];
      if (target) requestAnimationFrame(() => target.focus({preventScroll:true}));
    }
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  document.addEventListener("assessment-restored", () => sync(true));
  if (minutes) window.setInterval(() => {
    if (!attempt || attempt.finish) return;
    if (Date.now() >= attempt.deadline) sync(true);
    else showClock();
  }, 1000);
  sync(true);
})();
