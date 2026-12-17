(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const papers = window.APPapers;
  const size = 80, limit = 150 * 60 * 1000;
  const indices = Array.from({length: size}, (_, i) => i);
  const prefix = "ap-study-note.past-exams.v1.";
  const compact = matchMedia("(max-width: 960px)");
  const title = document.title;
  const temporary = new Map(), explanations = new Map();
  const choices = [...$("choices").children];
  const filters = [...document.querySelectorAll("[data-scope]")];
  const topics = window.APExamTopics;
  const groups = new Map(), expanded = new Set();
  let group, breakdownPath, byChapter = false;
  let attempt, index = 0, scope = "all", zoom = 100, confirmAction;
  let desktopMap = true, nextDeadline = Infinity;
  const element = (tag, text, cls = "") => {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = cls;
    return node;
  };
  function warn(message) {
    $("warning").textContent = message;
    $("warning").hidden = false;
  }
  if (!papers) {
    warn("試験データを読み込めませんでした。ページを再読み込みしてください。");
    return;
  }
  const formatDate = time => new Date(time).toLocaleString("ja-JP", {
    year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit"
  });
  function duration(ms, round = Math.floor) {
    const t = round(Math.max(0, ms) / 1000);
    return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
      .map(n => String(n).padStart(2, "0")).join(":");
  }
  const pathOf = a => a.paper + "/" + a.id;
  const active = () => attempt && !attempt.ended;
  const deadline = a => a.started + limit;
  const firstTime = a => a.first ? duration(a.first - a.started) : "未達";
  const timeUsed = a => duration(a.ended - a.started);
  const answered = a => a.answers.filter(Boolean).length;
  const marked = a => a.flags.filter(Boolean).length;
  const correct = (a, i) => papers[a.paper].answers[i] === a.answers[i];
  const score = a => indices.filter(i => correct(a, i)).length;
  const selection = (a, i) => a.answers[i] || "未解答";
  const countText = a => "解答済み " + answered(a) + "/80　未解答 " + (size - answered(a)) + "　⚑ 見直し " + marked(a);
  const sourceName = a => "出典　IPA " + papers[a.paper].label + " 応用情報技術者試験 午前";
  function valid(a, path) {
    const time = t => t === null || (Number.isSafeInteger(t) && t >= a.started && t <= deadline(a));
    return a && Object.hasOwn(papers, a.paper) && typeof a.id === "string" && pathOf(a) === path &&
      Number.isSafeInteger(a.started) && a.started > 0 && time(a.ended) && time(a.first) &&
      !(a.ended && a.first > a.ended) && indices.includes(a.cursor) && typeof a.memo === "string" &&
      Array.isArray(a.answers) && a.answers.length === size && a.answers.every(v => ["", "ア", "イ", "ウ", "エ"].includes(v)) &&
      Array.isArray(a.flags) && a.flags.length === size && a.flags.every(v => typeof v === "boolean");
  }
  // An unreadable record is never overwritten. Unsaved attempts are kept for this page only.
  function read(path) {
    if (temporary.has(path)) return temporary.get(path);
    try {
      const raw = localStorage.getItem(prefix + path);
      if (raw === null) return null;
      const a = JSON.parse(raw);
      if (valid(a, path)) return a;
    } catch {}
    warn("読み出せない受験記録があります。この記録の自動保存を停止しました。");
    return null;
  }
  function save(a) {
    const path = pathOf(a);
    if (!temporary.has(path)) {
      try {
        localStorage.setItem(prefix + path, JSON.stringify(a));
        return;
      } catch {}
    }
    temporary.set(path, a);
    warn("受験記録を保存できません。このページを閉じたり再読み込みしたりすると、今回の解答が失われます。");
  }
  function expire(a, now = Date.now()) {
    if (!a.ended && now >= deadline(a)) {
      a.ended = deadline(a);
      save(a);
    }
    return a;
  }
  function record(label, detail, action, date) {
    const row = element("div", "", "record");
    const name = element("strong", label);
    if (date) name.append(element("small", formatDate(date)));
    row.append(name, element("span", detail, "subtle"), action);
    return row;
  }
  function library() {
    const paths = new Set(temporary.keys());
    try {
      for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) paths.add(key.slice(prefix.length));
    } catch { warn("このブラウザでは受験履歴を保存できません。"); }
    const records = [...paths].map(read).filter(Boolean).map(a => expire(a)).sort((a,b) => b.started - a.started);
    nextDeadline = Math.min(...records.filter(a => !a.ended).map(deadline));
    for (const id of ["resume-list", "papers", "past-results"]) $(id).replaceChildren();
    for (const a of records) {
      const link = element("a", a.ended ? "結果と解説" : "再開する");
      link.href = "#" + pathOf(a);
      const text = a.ended ? score(a) + "問正解 / 80問　" + timeUsed(a) : countText(a) + "　問" + (a.cursor + 1) + "から";
      $(a.ended ? "past-results" : "resume-list").append(record(papers[a.paper].label, text, link, a.started));
    }
    $("attempts").hidden = !$("resume-list").childElementCount;
    $("history").hidden = !$("past-results").childElementCount;
    for (const [paper, data] of Object.entries(papers)) {
      const last = records.find(a => a.paper === paper);
      const button = element("button", !last ? "受験する" : last.ended ? "もう一度解く" : "再開する");
      const detail = !last ? "未受験" : last.ended ? "前回 " + score(last) + "問正解 / 80問　" + timeUsed(last) : "受験中　" + answered(last) + " / 80問";
      button.setAttribute("aria-label", data.label + " " + button.textContent);
      button.onclick = () => {
        if (last && !last.ended) location.hash = pathOf(last);
        else ask(data.label + "　科目A", [
          "全80問・150分。開始後は、ページを離れている間も時間が進みます。",
          "未解答のまま次へ進めます。見直したい問題には旗を付けてください。",
          "全問を解き終えても、試験を終了するか時間切れになるまで正解と解説は表示しません。"
        ], "試験開始", () => start(paper));
      };
      $("papers").append(record(data.label, detail, button));
    }
  }
  function ask(heading, lines, label, fn) {
    $("confirm-title").textContent = heading;
    $("confirm-body").replaceChildren(...lines.map(line => element("p", line)));
    $("proceed").textContent = label;
    confirmAction = fn;
    $("confirm").showModal();
  }
  $("cancel").onclick = () => $("confirm").close();
  $("proceed").onclick = () => { $("confirm").close(); confirmAction(); };
  function start(paper) {
    const a = {
      paper, id: crypto.randomUUID(), started: Date.now(), ended: null, first: null,
      cursor: 0, answers: Array(size).fill(""), flags: Array(size).fill(false), memo: ""
    };
    save(a);
    location.hash = pathOf(a);
  }
  // The deadline also applies while a dialog is open, the tab is asleep or an answer is being clicked.
  function change(fn) {
    if (!active()) return false;
    const now = Date.now();
    const latest = read(pathOf(attempt));
    if (!latest) {
      temporary.set(pathOf(attempt), attempt);
      warn("保存済みの記録を確認できません。自動保存を止め、このページ内だけで解答を保持します。");
    }
    const a = latest || attempt;
    if (!a.ended && now < deadline(a)) {
      fn(a, Math.max(a.started, now, a.first || 0));
      if (!a.first && a.answers.every(Boolean)) a.first = Math.max(a.started, now);
      save(a);
    }
    attempt = expire(a, now);
    if (a.ended) {
      route();
      return false;
    }
    return true;
  }
  function tick() {
    if (!attempt && !$("library").hidden && Date.now() >= nextDeadline) library();
    if (!active()) return;
    const now = Date.now();
    if (now >= deadline(attempt)) { change(() => {}); return; }
    const left = Math.min(limit, deadline(attempt) - now);
    $("remaining").textContent = duration(left, Math.ceil);
    $("elapsed").textContent = duration(limit - left);
    $("clock").classList.toggle("urgent", left <= 5 * 60 * 1000);
  }
  $("end").onclick = () => {
    if (!change(() => {})) return;
    const lines = [countText(attempt)];
    if (attempt.first) lines.push("全問の初回解答まで " + firstTime(attempt));
    if (answered(attempt) < size) lines.push("未解答の " + (size - answered(attempt)) + " 問は得点になりません。");
    lines.push("終了後は解答を変更できません。");
    ask("試験を終了しますか？", lines, "終了して採点", () => change((a, now) => { a.ended = now; }));
  };
  function answer(value) {
    if (change(a => { a.answers[index] = a.answers[index] === value ? "" : value; })) updateStatus();
  }
  choices.forEach(button => { button.onclick = () => answer(button.textContent); });
  $("flag").onclick = () => {
    if (change(a => { a.flags[index] = !a.flags[index]; })) updateStatus();
  };
  function setMap(show) {
    if (!compact.matches) desktopMap = show;
    $("navigator").hidden = !show;
    $("show-map").setAttribute("aria-expanded", show);
    const modal = compact.matches && show;
    for (const e of [document.querySelector(".exam-head"), $("question-area"), $("status-bar")]) e.inert = modal;
    if (modal) {
      closeTools();
      $("navigator").setAttribute("role", "dialog");
      $("navigator").setAttribute("aria-modal", "true");
      $("collapse").focus({preventScroll:true});
    } else {
      $("navigator").removeAttribute("role");
      $("navigator").removeAttribute("aria-modal");
    }
    revealCurrent();
  }
  function revealCurrent() {
    if (!$("navigator").hidden) $("numbers").querySelector("[aria-current]")?.scrollIntoView({block:"nearest"});
  }
  $("show-map").onclick = () => setMap(true);
  $("collapse").onclick = () => { setMap(false); $("show-map").focus(); };
  compact.onchange = () => setMap(!compact.matches && desktopMap);
  function overviewButton(i, result) {
    const a = attempt, selected = a.answers[i];
    const button = element("button", i + 1);
    let label = "問" + (i + 1) + " " + selection(a, i);
    if (result) {
      const status = !selected ? "未解答" : correct(a,i) ? "正解" : "不正解";
      button.className = !selected ? "" : correct(a,i) ? "right" : "wrong";
      button.append(element("span", !selected ? "―" : (correct(a,i) ? "○ " : "× ") + selected));
      if (selected) label += " " + status;
    } else if (selected) {
      button.className = "answered";
      button.append(element("span", selected, "selected"));
    }
    if (a.flags[i]) {
      button.append(element("span", "⚑", "mark"));
      label += " 見直し";
    }
    if (!result && i === index) button.setAttribute("aria-current", "step");
    button.setAttribute("aria-label", label);
    button.title = label;
    button.onclick = () => result ? openReview(i) : navigate(i);
    return button;
  }
  function updateStatus() {
    const a = attempt;
    choices.forEach(btn => btn.setAttribute("aria-pressed", a.answers[index] === btn.textContent));
    $("flag").setAttribute("aria-pressed", a.flags[index]);
    const order = group ? steps() : indices;
    $("numbers").replaceChildren(...order.map(i => overviewButton(i, false)));
    $("meter").hidden = $("milestone").hidden = $("next-blank").parentElement.hidden = !!group;
    if (group) {
      $("counts").textContent = group.name + "　" + scopeName[scope] + " " + order.length + "問";
      $("compact-counts").textContent = scopeName[scope] + "の復習　" + (order.indexOf(index)+1) + " / " + order.length;
      return;
    }
    $("counts").textContent = countText(a);
    $("compact-counts").textContent = answered(a) + "/80　未解答 " + (size - answered(a)) + "　⚑ " + marked(a);
    if (a.first) $("compact-counts").append(element("small", "初回完答 " + firstTime(a)));
    $("meter").firstElementChild.style.width = answered(a) / size * 100 + "%";
    $("milestone").textContent = a.first ? "初回完答 " + firstTime(a) : "";
    $("next-blank").disabled = a.answers.every(Boolean);
    $("next-marked").disabled = !a.flags.some(Boolean);
  }
  function findNext(matches) {
    for (let n=1; n<=size; n++) {
      const i = (index + n) % size;
      if (matches(i)) { navigate(i); return; }
    }
  }
  $("next-blank").onclick = () => findNext(i => !attempt.answers[i]);
  $("next-marked").onclick = () => findNext(i => attempt.flags[i]);

  function filtered(which, source = group?.ids || indices) {
    return source.filter(i => {
      if (which === "wrong") return attempt.answers[i] && !correct(attempt,i);
      if (which === "blank") return !attempt.answers[i];
      if (which === "flag") return attempt.flags[i];
      return true;
    });
  }
  function steps() { return active() ? indices : filtered(scope); }
  function navigate(i) {
    if (!indices.includes(i)) return;
    if (active()) {
      if (!change(a => { a.cursor = i; })) return;
    } else {
      if (group && !group.ids.includes(i)) return;
      if (!filtered(scope).includes(i)) scope = "all";
      history.replaceState(null, "", "#" + resultPath() + "/" + (i+1));
    }
    index = i;
    if (compact.matches) setMap(false);
    showQuestion();
  }
  function move(direction) {
    const order = steps();
    const target = order[order.indexOf(index) + direction];
    if (target !== undefined) navigate(target);
    else if (direction > 0) (active() ? $("end") : $("to-score")).click();
  }
  $("previous").onclick = () => move(-1);
  $("next").onclick = () => move(1);
  function resizePaper(percent) {
    zoom = Math.max(50, Math.min(300, percent));
    $("image-frame").style.width = "calc(min(100%, 55rem) * " + zoom / 100 + ")";
    $("image-frame").classList.toggle("enlarged", zoom > 100);
    $("image-frame").setAttribute("aria-label", zoom > 100 ? "問題を標準サイズに戻す" : "問題を拡大");
    $("image-frame").title = zoom > 100 ? "標準サイズに戻す" : "押した位置を拡大";
    $("scale").textContent = zoom + "%";
    $("smaller").disabled = zoom <= 50;
    $("larger").disabled = zoom >= 300;
  }
  $("smaller").onclick = () => resizePaper(zoom - 25);
  $("larger").onclick = () => resizePaper(zoom + 25);
  $("scale").onclick = () => resizePaper(100);
  $("image-frame").onclick = event => {
    const panel = $("paper"), frame = $("image-frame");
    const before = frame.getBoundingClientRect();
    const x = event.detail ? (event.clientX - before.left) / before.width : 0;
    const y = event.detail ? (event.clientY - before.top) / before.height : 0;
    resizePaper(zoom > 100 ? 100 : compact.matches ? 200 : 150);
    const after = frame.getBoundingClientRect();
    panel.scrollLeft += after.left - before.left + x * (after.width - before.width);
    panel.scrollTop += after.top - before.top + y * (after.height - before.height);
  };
  $("contrast").onclick = () => $("contrast").setAttribute("aria-pressed", $("image-frame").classList.toggle("reverse"));
  const imagePath = (paper, i) => "images/" + paper + "/" + (i + 1) + ".webp";
  function loadImage() {
    const image = new Image();
    $("image-error").hidden = true;
    image.alt = sourceName(attempt) + " 問" + (index + 1) + "の問題文と選択肢。原本は下の問題冊子から開けます。";
    image.onerror = () => {
      if (image.isConnected) { image.hidden = true; $("image-error").hidden = false; }
    };
    image.src = imagePath(attempt.paper, index);
    $("image-frame").replaceChildren(image);
    const order = steps(), next = order[order.indexOf(index) + 1];
    if (next !== undefined) {
      const preload = new Image();
      preload.fetchPriority = "low";
      preload.src = imagePath(attempt.paper, next);
    }
  }
  $("reload-image").onclick = loadImage;
  async function showExplanation(a, i) {
    $("reason").textContent = "解説を読み込んでいます…";
    if (!explanations.has(a.paper)) {
      const request = fetch("explanations/" + a.paper + ".json").then(response => {
        if (!response.ok) throw Error();
        return response.json();
      });
      explanations.set(a.paper, request);
    }
    const current = () => a === attempt && index === i && a.ended;
    try {
      const reasons = await explanations.get(a.paper);
      if (!reasons[i]) throw Error();
      if (current()) $("reason").textContent = reasons[i];
    } catch {
      explanations.delete(a.paper);
      if (!current()) return;
      const retry = element("button", "解説を再読み込み");
      retry.onclick = () => showExplanation(a, i);
      $("reason").replaceChildren("解説を読み込めませんでした。", retry);
    }
  }
  function showQuestion() {
    const a = attempt, paper = papers[a.paper], review = Boolean(a.ended);
    const order = steps(), last = order.at(-1) === index;
    $("exam-name").textContent = paper.label + (review ? "　復習" : "");
    $("q-title").textContent = "問" + (index + 1) + " / 80";
    $("previous").disabled = order[0] === index;
    $("next").textContent = last ? (review ? "結果一覧" : "終了確認") : "次の問";
    for (const id of ["flag","end","clock","choices","answer-tip"]) $(id).hidden = review;
    for (const id of ["feedback","to-score","answer-pdf","review-value"]) $(id).hidden = !review;
    $("notes").readOnly = review;
    $("notes").value = a.memo;
    $("note-toggle").hidden = review && !a.memo;
    $("source").textContent = sourceName(a) + " 問" + (index+1) + "（切り出し・画像化）";
    $("original").href = paper.questionUrl + "#page=" + paper.pages[index];
    $("status-title").textContent = review ? "提出時の解答" : "解答状況";
    $("image-frame").replaceChildren();
    if (review) {
      const value = selection(a, index), key = paper.answers[index];
      const status = !a.answers[index] ? "未解答" : correct(a,index) ? "正解" : "不正解";
      const label = "あなたの解答 " + value + "　正解 " + key;
      $("answer-judgement").textContent = status + "　｜　" + label;
      $("answer-judgement").className = correct(a,index) ? "right" : "wrong";
      $("review-value").textContent = (a.flags[index] ? "⚑ " : "") + "解答 " + value + "　正解 " + key;
      $("review-note").textContent = !group && scope === "all" ? "" :
        (group ? group.name + "　" : "") + scopeName[scope] + "の復習　" + (order.indexOf(index)+1) + " / " + order.length;
      const unit = groups.get("u" + topics?.questions?.[a.paper]?.[index]);
      $("review-lesson").hidden = !unit;
      if (unit) lessonLink($("review-lesson"), unit, "教材で復習　");
      $("answer-pdf").href = paper.answerUrl;
      showExplanation(a, index);
    } else {
      $("answer-pdf").removeAttribute("href");
      $("review-lesson").hidden = true;
      $("review-lesson").removeAttribute("href");
      $("review-lesson").replaceChildren();
      for (const id of ["answer-judgement","reason","review-value","review-note"]) $(id).replaceChildren();
    }
    loadImage();
    updateStatus();
    $("paper").scrollTo(0,0);
    $("q-title").focus({preventScroll:true});
    revealCurrent();
    tick();
  }
  const scopeName = {all:"すべて", wrong:"不正解", blank:"未解答", flag:"見直し"};
  // Keep the original /scope/question links valid. An optional ~key narrows the scope.
  const resultPath = () => pathOf(attempt) + "/" + scope + (group ? "~" + group.key : "");
  function prepareGroups(path, key) {
    groups.clear();
    group = null;
    if (breakdownPath !== path) {
      breakdownPath = path;
      byChapter = false;
      expanded.clear();
    }
    if (!attempt?.ended) return;
    function add(key, name, i, chapter) {
      if (!groups.has(key)) groups.set(key, {key, name, ids: [], chapter});
      groups.get(key).ids.push(i);
    }
    // IPAの解答例のT/M/S区分。教材の章番号から試験分野を推定しない。
    const fields = ["テクノロジ系", "マネジメント系", "ストラテジ系"];
    const codes = topics?.questions?.[attempt.paper];
    const mapped = codes?.length === size && codes.every(code =>
      topics.units?.[code]?.[0] && topics.chapters?.[code.split("-")[0]]);
    $("by-chapter").disabled = !mapped;
    for (const i of indices) {
      const field = i < 50 ? 0 : i < 60 ? 1 : 2;
      add("f" + field, fields[field], i);
      if (!mapped) continue;
      const code = codes[i], chapter = code.split("-")[0];
      add("c" + chapter, "A-" + chapter + "　" + topics.chapters[chapter], i, chapter);
      add("u" + code, "A-" + code + "　" + topics.units[code][1], i, chapter);
    }
    group = groups.get(key);
    if (group) {
      byChapter = !!group.chapter;
      if (group.key.startsWith("u")) expanded.add(group.chapter);
    }
    if (!mapped) byChapter = false;
  }
  function lessonLink(link, unit, prefix = "") {
    link.textContent = prefix + unit.name + " ↗";
    link.href = "../#" + topics.units[unit.key.slice(1)][0];
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", unit.name + "の教材を新しいタブで開く");
  }
  function groupRow(item, label) {
    const row = element("div", "", "group-row");
    row.dataset.group = item.key;
    const total = item.ids.length, right = item.ids.filter(i => correct(attempt,i)).length;
    const rate = element("button", "", "group-rate");
    const percent = Math.round(1000 * right / total) / 10 + "%";
    rate.setAttribute("aria-label", item.name + "　" + total + "問中" + right + "問正解　正答率" + percent + "　問題一覧を表示");
    rate.append(element("span", right + " / " + total + "問正解"), element("strong", percent));
    const bar = element("span", "", "rate-track");
    bar.setAttribute("aria-hidden", "true");
    const fill = element("span", "");
    fill.style.width = 100 * right / total + "%";
    bar.append(fill);
    rate.append(bar);
    rate.onclick = () => selectGroup(item, "all");
    row.append(label, rate);
    const actions = element("div", "", "group-actions");
    for (const which of ["wrong","blank"]) {
      const count = filtered(which, item.ids).length;
      const text = scopeName[which] + " " + count;
      const action = element(count ? "button" : "span", text, which);
      if (count) {
        action.setAttribute("aria-label", item.name + "　" + text + "問を復習");
        action.onclick = () => selectGroup(item, which);
      }
      actions.append(action);
    }
    row.append(actions);
    return row;
  }
  function showBreakdown(chapters) {
    byChapter = chapters;
    $("breakdown").hidden = false;
    $("by-field").setAttribute("aria-pressed", !chapters);
    $("by-chapter").setAttribute("aria-pressed", chapters);
    $("breakdown-info").textContent = chapters
      ? "各問を最も関連の深い1単元に分類しました（本サイト独自）。章名を押すと単元別の成績と教材へのリンクが開きます。"
      : $("by-chapter").disabled ? "教材の分類を読み込めませんでした。ページを再読み込みしてください。"
      : "IPAの解答例にある3分野で集計しています。";
    const list = $("breakdown-rows");
    list.replaceChildren();
    if (!chapters) {
      for (const item of groups.values()) {
        if (!item.chapter) list.append(groupRow(item, element("strong", item.name)));
      }
      return;
    }
    // Iterate in textbook order, leaving out units with no questions in this paper.
    for (const chapter of Object.keys(topics.chapters)) {
      const item = groups.get("c" + chapter);
      if (!item) continue;
      const toggle = element("button", item.name, "chapter-toggle");
      const units = element("div", "", "unit-rows");
      units.id = "units-" + chapter;
      toggle.setAttribute("aria-controls", units.id);
      function setOpen(open) {
        if (open) expanded.add(chapter);
        else expanded.delete(chapter);
        toggle.setAttribute("aria-expanded", open);
        units.hidden = !open;
        if (!open || units.childElementCount) return;
        for (const code of Object.keys(topics.units)) {
          const unit = groups.get("u" + code);
          if (unit?.chapter !== chapter) continue;
          const link = element("a", "");
          lessonLink(link, unit);
          units.append(groupRow(unit, link));
        }
      }
      setOpen(expanded.has(chapter));
      toggle.onclick = () => setOpen(units.hidden);
      list.append(groupRow(item, toggle), units);
    }
  }
  $("by-field").onclick = () => showBreakdown(false);
  $("by-chapter").onclick = () => showBreakdown(true);
  function focusSolutions() {
    $("solutions").focus({preventScroll:true});
    $("solutions").scrollIntoView({block:"start"});
  }
  function selectGroup(item, which) {
    group = item;
    setScope(which);
    history.replaceState(null, "", "#" + resultPath());
    if (which === "all") focusSolutions();
    else openReview(filtered(which)[0]);
  }
  $("clear-group").onclick = () => selectGroup(null, "all");
  $("back-to-group").onclick = () => {
    if (group.key.startsWith("u")) expanded.add(group.chapter);
    showBreakdown(!!group.chapter);
    const row = $("breakdown-rows").querySelector('[data-group="' + group.key + '"]');
    row.scrollIntoView({block:"center"});
    row.querySelector(".group-rate").focus({preventScroll:true});
  };
  function setScope(which) {
    scope = filtered(which).length ? which : "all";
    $("group-filter").hidden = !group;
    $("group-label").textContent = group?.name || "";
    for (const button of filters) {
      const name = button.dataset.scope, count = filtered(name).length;
      button.textContent = scopeName[name] + " " + count;
      button.disabled = !count;
      button.setAttribute("aria-pressed", scope === name);
    }
    $("result-numbers").replaceChildren(...filtered(scope).map(i => overviewButton(i, true)));
  }
  filters.forEach(button => {
    button.onclick = () => {
      setScope(button.dataset.scope);
      history.replaceState(null, "", "#" + resultPath());
    };
  });
  function openReview(i) {
    location.hash = resultPath() + "/" + (i+1);
  }
  $("to-score").onclick = () => {
    history.replaceState(null, "", "#" + resultPath());
    route();
  };
  function showResults() {
    const a = attempt, paper = papers[a.paper], points = score(a);
    $("result-title").textContent = paper.label + "　科目Aの結果";
    $("result-date").textContent = formatDate(a.started) + " 開始　" + (a.ended === deadline(a) ? "時間切れで自動提出" : "提出済み");
    $("score").textContent = points + " / 80問正解";
    $("score-detail").textContent = "不正解 " + (answered(a) - points) + "問　未解答 " + (size - answered(a)) + "問　正答率 " + points * 100 / size + "%";
    $("first-pass").textContent = firstTime(a);
    $("total-time").textContent = timeUsed(a);
    const displayedSeconds = t => Math.floor((t - a.started) / 1000);
    $("review-time").textContent = a.first ? duration((displayedSeconds(a.ended) - displayedSeconds(a.first)) * 1000) : "―";
    $("result-source").textContent = sourceName(a) + " 問1〜80・解答例。解説は本サイト独自のものです。";
    $("result-paper").href = paper.questionUrl;
    $("result-key").href = paper.answerUrl;
    $("result-memo").hidden = !a.memo;
    $("result-memo").open = false;
    $("result-memo").querySelector("p").textContent = a.memo;
    showBreakdown(byChapter);
    setScope(scope);
    if (group) focusSolutions();
    else $("result-title").focus({preventScroll:true});
  }
  // A single tool floats. With both open, reserve space beside or below the question.
  let lastTool = "calculator";
  function layoutTools() {
    const panels = [$("calculator"), $("scratch")].filter(panel => !panel.hidden);
    const paired = panels.length === 2;
    const wasPaired = $("workspace").classList.contains("paired");
    $("workspace").classList.toggle("paired", paired);
    $("append-value").hidden = !paired || $("notes").readOnly;
    $("note-status").textContent = "";
    if (panels.length === 1) position(panels[0]);
    if (paired !== wasPaired) revealCurrent();
  }
  function closeTool(id, focus = false) {
    if ($(id).hidden) return;
    const toggle = $(id === "calculator" ? "calc-toggle" : "note-toggle");
    $(id).hidden = true;
    toggle.setAttribute("aria-expanded","false");
    layoutTools();
    const remaining = $(id === "calculator" ? "scratch" : "calculator");
    if (!remaining.hidden) remaining.focus({preventScroll:true});
    else if (focus) toggle.focus();
  }
  function closeTools() { closeTool("calculator"); closeTool("scratch"); }
  const resetCalc = window.attachAPCalculator?.($("calculator"), () => closeTool("calculator", true));
  if (!resetCalc) $("calc-toggle").hidden = true;
  function position(panel, x, y) {
    const box = panel.getBoundingClientRect();
    panel.style.left = Math.max(0, Math.min(x ?? box.left, innerWidth - box.width)) + "px";
    panel.style.top = Math.max(0, Math.min(y ?? box.top, innerHeight - box.height)) + "px";
    panel.style.right = "auto";
  }
  for (const [id, key] of [["calculator","calc"],["scratch","note"]]) {
    const toggle = $(key+"-toggle"), panel = $(id), handle = panel.querySelector(".float-head");
    $(key+"-close").onclick = () => closeTool(id, true);
    toggle.onclick = event => {
      if (!panel.hidden) return closeTool(id);
      panel.hidden = false;
      toggle.setAttribute("aria-expanded","true");
      layoutTools();
      // On touch, leave both panels visible until the learner taps the text area.
      const edit = id === "scratch" && (event.pointerType !== "touch" || $("calculator").hidden);
      (edit ? $("notes") : panel).focus({preventScroll:true});
    };
    panel.addEventListener("focusin", () => { lastTool = id; });
    handle.onpointerdown = e => {
      if ($("workspace").classList.contains("paired") || e.target.closest("button") || e.button) return;
      handle.setPointerCapture(e.pointerId);
      const box = panel.getBoundingClientRect();
      const dx = e.clientX - box.left, dy = e.clientY - box.top;
      handle.onpointermove = ev => position(panel, ev.clientX-dx, ev.clientY-dy);
      handle.onlostpointercapture = () => { handle.onpointermove = null; };
    };
    window.addEventListener("resize", () => {
      if (!panel.hidden && !$("workspace").classList.contains("paired")) position(panel);
    });
  }
  $("notes").oninput = () => {
    $("note-status").textContent = "";
    const memo = $("notes").value;
    change(a => { a.memo = memo; });
  };
  $("append-value").onclick = () => {
    const notes = $("notes"), value = $("calc-value").textContent;
    if (!active() || notes.readOnly || $("append-value").hidden) return;
    if (!value || !Number.isFinite(Number(value))) {
      $("note-status").textContent = "計算エラーのため、追記できません。";
      return;
    }
    const separator = notes.value && !notes.value.endsWith("\n") ? "\n" : "";
    const memo = notes.value + separator + value;
    if (memo.length > notes.maxLength) {
      $("note-status").textContent = "メモの上限（1万字）を超えるため、追記できません。";
      return;
    }
    if (!change(a => { a.memo = memo; })) return;
    notes.value = memo;
    notes.scrollTop = notes.scrollHeight;
    $("note-status").textContent = "";
    $("calculator").focus({preventScroll:true});
  };
  document.addEventListener("keydown", e => {
    if ($("workspace").hidden || $("confirm").open || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {
      if (!$(lastTool).hidden) closeTool(lastTool, true);
      else if (!$("scratch").hidden) closeTool("scratch", true);
      else if (!$("calculator").hidden) closeTool("calculator", true);
      else if (compact.matches && !$("navigator").hidden) $("collapse").click();
      return;
    }
    if (!e.target.closest || e.target.closest(".floating") || (compact.matches && !$("navigator").hidden)) return;
    if (e.target.closest("#paper") && $("paper").scrollWidth > $("paper").clientWidth) return;
    if (!e.repeat && active() && /^[1-4]$/.test(e.key)) choices[Number(e.key)-1].click();
    if (e.key === "ArrowLeft" && !$("previous").disabled) move(-1);
    if (e.key === "ArrowRight" && steps().at(-1) !== index) move(1);
  });
  // A lock covers the whole attempt, so a stale tab cannot undo submission or replace a newer memo.
  let editor, lockUnavailable = false;
  function releaseEditor() {
    editor?.controller.abort();
    editor = null;
  }
  function waitForEditor(path) {
    if (editor?.path === path) return;
    releaseEditor();
    const controller = new AbortController();
    const signal = controller.signal;
    editor = { path, controller, ready: false };
    navigator.locks.request(prefix + path, {signal}, () => {
      if (signal.aborted) return;
      const released = new Promise(resolve => signal.addEventListener("abort", resolve, {once:true}));
      editor.ready = true;
      route();
      return released;
    }).catch(() => {
      if (signal.aborted) return;
      lockUnavailable = true;
      warn("別タブの編集を確認できません。同じ受験回は1つのタブだけで開いてください。");
      route();
    });
  }
  function route() {
    if ($("confirm").open) $("confirm").close();
    closeTools();
    const [paper, id, filter, question] = location.hash.slice(1).split("/");
    const path = paper + "/" + id;
    const saved = id && Object.hasOwn(papers,paper) && read(path);
    const editable = saved && !saved.ended && Date.now() < deadline(saved);
    if (!editable || path !== editor?.path) releaseEditor();
    if (editable && navigator.locks && !lockUnavailable && !editor?.ready) {
      attempt = null;
      $("library").hidden = $("workspace").hidden = $("results").hidden = true;
      $("waiting").hidden = false;
      waitForEditor(path);
      return;
    }
    $("waiting").hidden = true;
    if (attempt && path !== pathOf(attempt)) {
      resetCalc?.();
      $("calc-value").textContent = "0";
      $("calc-operation").textContent = "";
    }
    attempt = saved ? expire(saved) : null;
    const [status, key] = (filter || "").split("~");
    prepareGroups(path, key);
    const review = attempt?.ended && indices.includes(Number(question)-1);
    $("library").hidden = !!attempt;
    $("workspace").hidden = !attempt || (!!attempt.ended && !review);
    $("results").hidden = !attempt?.ended || !!review;
    document.title = attempt ? papers[paper].label + "｜" + title : title;
    window.scrollTo(0,0);
    if (!attempt) {
      if (id) warn("このブラウザで受験記録を開けません。受験履歴を確認してください。");
      library();
      return;
    }
    scope = attempt.ended && Object.hasOwn(scopeName,status) ? status : "all";
    if (attempt.ended && !review) return showResults();
    index = review ? Number(question) - 1 : attempt.cursor;
    if (review && group && !group.ids.includes(index)) group = null;
    if (review && !filtered(scope).includes(index)) scope = "all";
    setMap(!compact.matches && desktopMap);
    showQuestion();
  }
  function sync() {
    if (!attempt) return library();
    if (!active()) return;
    const next = read(pathOf(attempt));
    if (!next) return;
    if (expire(next).ended) return route();
    attempt = next;
    if (document.activeElement !== $("notes")) $("notes").value = attempt.memo;
    updateStatus();
    tick();
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("storage", e => {
    if (e.key === null || (attempt ? e.key === prefix + pathOf(attempt) : e.key.startsWith(prefix))) sync();
  });
  window.addEventListener("pagehide", releaseEditor);
  window.addEventListener("pageshow", e => { if (e.persisted) route(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  setInterval(tick, 500);
  route();
})();
