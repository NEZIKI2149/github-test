"use strict";

function renderWrittenExam() {
  const W = Written;
  const minutes = W.part === 1 ? 90 : 120;
  const required = W.part === 1 ? 2 : 1;
  const subject = "科目B-" + W.part;
  const key = "B" + W.part + ":exam";
  const historyKey = id => key + ":result:" + id;
  const papers = [...W.cases.values()].filter(c => c.id.startsWith("EX" + W.part + "-"));
  const params = new URLSearchParams(location.search);
  const requested = papers.find(c => c.id === params.get("case"));
  const deepQuestion = Number((/^#q-([1-9]\d*)$/.exec(location.hash) || [])[1]) - 1;
  const app = W.app();
  let showingHistory = requested?.id || "";
  let confirming = false;
  let timer;
  let displayedAttempt;
  let displayedStatus;
  let displayedSelection;

  function live(s) { return s.status === "running" || s.status === "choosing"; }
  function selected(s) {
    return papers.filter(c => s.selected?.includes(c.id));
  }
  function paperName(c) { return "大問" + c.id.split("-")[1] + "　" + c.title; }
  function count(c, answers) {
    return c.questions.filter((q, i) => answers?.[i]?.answer?.trim()).length;
  }
  function archive(s) {
    for (const c of selected(s)) W.put(historyKey(c.id), {
      startedAt:s.startedAt, submittedAt:s.submittedAt, reason:s.reason, answers:s.answers?.[c.id] || {}
    });
  }
  function submit(s, reason) {
    s.status = "submitted";
    s.reason = reason;
    s.submittedAt = reason === "timeout" ? s.deadline : Date.now();
    const chosen = selected(s);
    if (!chosen.some(c => c.id === s.active)) s.active = chosen[0]?.id || "";
    // Excluded papers can be reselected before submission; their drafts are not submitted.
    s.answers = Object.fromEntries(chosen.map(c => [c.id, s.answers?.[c.id] || {}]));
    W.put(key, s);
    archive(s);
    confirming = false;
  }
  function current() {
    const s = W.get(key);
    if (live(s) && Date.now() >= s.deadline) submit(s, "timeout");
    return s;
  }
  function changeLive(change, redraw = true) {
    const s = current();
    if (live(s) && s.startedAt === displayedAttempt) {
      change(s);
      W.put(key, s);
      if (redraw) draw();
    } else draw();
  }
  function start() {
    const s = current();
    if (!live(s)) {
      if (s.status === "submitted") archive(s);
      const now = Date.now();
      W.put(key, {status:"choosing", startedAt:now, deadline:now + minutes * 60000,
        selected:[], answers:{}, positions:{}, active:""});
    }
    showingHistory = "";
    confirming = false;
    clearReviewUrl();
    draw();
  }
  function clearReviewUrl() {
    const url = new URL(location.href);
    url.searchParams.delete("case");
    url.hash = "";
    history.replaceState(null, "", url);
  }
  function sessionBar(s) {
    const bar = W.el("div", undefined, "session-bar");
    timer = W.el("span", undefined, "exam-timer");
    timer.setAttribute("role", "timer");
    timer.setAttribute("aria-live", "off");
    bar.append(timer, W.el("span", "選択 " + selected(s).length + " / " + required + "題"));
    return bar;
  }
  function displayTime(s) {
    if (!timer) return;
    const remaining = Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000));
    const digits = String(remaining % 60).padStart(2, "0");
    timer.textContent = "残り " + Math.floor(remaining / 60) + "分" + digits + "秒";
  }
  function shell(title, lead) {
    app.replaceChildren(W.link("目次へ戻る", W.home(), "route-back"),
      W.heading(subject + "　教材独自の記述問題", title, lead));
  }
  function resultLinks() {
    const saved = papers.filter(c => W.get(historyKey(c.id)).submittedAt);
    if (!saved.length) return;
    const box = W.el("details", undefined, "official");
    box.append(W.el("summary", "過去に提出した大問を復習する"));
    for (const c of saved) {
      const url = new URL(location.href);
      url.searchParams.set("case", c.id);
      url.hash = "q-1";
      const p = W.el("p");
      p.append(W.link(paperName(c), url.href));
      box.append(p);
    }
    app.append(box);
  }
  function chooser(s) {
    const bar = sessionBar(s);
    const box = W.el("section", undefined, "exam-selection picker-list");
    const inputs = new Map();
    box.append(W.el("h2", "解答する大問を選ぶ"),
      W.el("p", "資料・設問を見比べ、" + required + "題を選んでください。提出前は選び直せます。"));
    for (const c of papers) {
      const item = W.el("article");
      const label = W.el("label");
      const input = W.el("input");
      input.type = required === 1 ? "radio" : "checkbox";
      input.name = "paper";
      inputs.set(c.id, input);
      input.onchange = () => {
        changeLive(latest => {
          if (latest.status !== "choosing") return;
          const ids = new Set(latest.selected || []);
          if (required === 1) ids.clear();
          if (input.checked && ids.size < required) ids.add(c.id);
          else if (!input.checked) ids.delete(c.id);
          latest.selected = papers.filter(p => ids.has(p.id)).map(p => p.id);
        }, false);
        const latest = current();
        if (latest.status === "choosing" && latest.startedAt === s.startedAt) reflect(latest);
        else draw();
      };
      label.append(input, W.el("strong", paperName(c)));
      item.append(label, W.el("p", c.field + "　" + c.lead));
      const preview = W.el("details", undefined, "worked");
      preview.append(W.el("summary", "資料と設問を確認する"));
      const docs = W.materials(c);
      docs.removeAttribute("id");
      docs.className = "";
      docs.querySelector(".mobile-jump")?.remove();
      preview.append(docs);
      for (const q of c.questions) preview.append(W.el("h3", q.title), W.el("p", q.prompt));
      item.append(preview); box.append(item);
    }
    const go = W.button("選んだ大問に解答する", () => changeLive(latest => {
      const chosen = selected(latest);
      if (chosen.length !== required) return;
      latest.status = "running";
      if (!chosen.some(c => c.id === latest.active)) latest.active = chosen[0].id;
    }), "primary");
    function reflect(latest) {
      const ids = new Set(latest.selected || []);
      for (const [id, input] of inputs) {
        input.checked = ids.has(id);
        input.disabled = required > 1 && !input.checked && ids.size >= required;
      }
      displayedSelection = (latest.selected || []).join(",");
      bar.lastElementChild.textContent = "選択 " + ids.size + " / " + required + "題";
      go.disabled = ids.size !== required;
    }
    reflect(s);
    box.append(go);
    app.append(bar, box);
  }
  function paperPanel(c, answers) {
    const grid = W.el("div", undefined, "case-grid");
    grid.append(W.materials(c), W.answers(c, answers));
    app.append(grid);
  }
  function finalCheck(s, chosen) {
    const box = W.el("section", undefined, "exam-selection");
    box.append(W.el("h2", "提出する答案を確認"));
    let overLimit = false;
    for (const c of chosen) {
      const answers = s.answers?.[c.id] || {};
      const total = c.questions.length;
      box.append(W.el("p", paperName(c) + "　記入済み " + count(c, answers) + " / " + total + "問"));
      c.questions.forEach((q, i) => {
        const chars = [...(answers[i]?.answer || "")].length;
        if (!q.limit || chars <= q.limit) return;
        overLimit = true;
        box.append(W.button(q.title + "　" + (chars - q.limit) + "字超過・修正する", () => changeLive(latest => {
          latest.active = c.id;
          latest.positions = {...latest.positions, [c.id]:i};
          confirming = false;
          requestAnimationFrame(() => document.getElementById("written-answer")?.focus());
        })));
      });
    }
    box.append(W.el("p", overLimit ? "字数制限のある答案を修正すると提出できます。時間切れの場合は入力中の内容で自動提出します。" :
      "未記入の欄もこの状態で提出します。提出後は解答例と照合できます。"));
    const actions = W.el("div", undefined, "exam-actions");
    const finish = W.button("答案を提出する", () => {
      const latest = current(), papersToSubmit = selected(latest);
      const excess = papersToSubmit.some(c => c.questions.some((q,i) =>
        q.limit && [...(latest.answers?.[c.id]?.[i]?.answer || "")].length > q.limit));
      if (!excess && latest.startedAt === s.startedAt && latest.status === "running" && papersToSubmit.length === required) {
        submit(latest, "manual");
        confirming = false;
      }
      draw();
    }, "primary");
    finish.disabled = overLimit;
    actions.append(W.button("解答に戻る", () => {confirming = false; draw();}), finish);
    box.append(actions); app.append(box);
  }
  function running(s) {
    const chosen = selected(s);
    if (chosen.length !== required) {
      s.status = "choosing"; W.put(key,s); draw(); return;
    }
    const bar = sessionBar(s);
    app.append(bar);
    if (confirming) {finalCheck(s, chosen); return;}
    bar.append(W.button("大問を選び直す", () => changeLive(latest => { latest.status = "choosing"; })),
      W.button("提出内容を確認する", () => { confirming = true; draw(); }, "primary"));
    const nav = W.el("nav", undefined, "question-pager");
    nav.setAttribute("aria-label", "選択した大問");
    const active = chosen.find(c => c.id === s.active) || chosen[0];
    for (const c of chosen) {
      const b = W.button(paperName(c), () => changeLive(latest => {latest.active = c.id;}));
      if (active.id === c.id) b.setAttribute("aria-current", "step");
      nav.append(b);
    }
    app.append(nav, W.el("h2", paperName(active)));
    paperPanel(active, {mode:"exam", start:s.positions?.[active.id] || 0,
      read:i => W.get(key).answers?.[active.id]?.[i],
      onQuestion:i => changeLive(latest => {
        latest.positions = {...latest.positions, [active.id]:i};
      }, false),
      patch:(i, delta) => changeLive(latest => {
        if (latest.status !== "running" || !latest.selected.includes(active.id)) return;
        latest.answers ||= {};
        const answers = latest.answers[active.id] ||= {};
        answers[i] = {...answers[i], ...delta};
      }, false)
    });
  }
  function resultPaper(c, getRecord, setChecks, first, onQuestion) {
    app.append(W.el("h2", paperName(c)));
    const n = c.questions[first] ? first : 0;
    paperPanel(c, {mode:"result", start:n, read:i => getRecord()?.[i],
      patch:(i,d) => {if (Array.isArray(d.checks)) setChecks(i, d.checks);}, onQuestion});
    app.append(W.sources(c));
  }
  function saveChecks(s, c, i, checks) {
    const active = W.get(key);
    if (active.status === "submitted" && active.startedAt === s.startedAt) {
      active.answers ||= {};
      const rows = active.answers[c.id] ||= {};
      rows[i] = {...rows[i], checks};
      W.put(key, active);
    }
    const old = W.get(historyKey(c.id));
    if (old.startedAt === s.startedAt) {
      old.answers ||= {};
      old.answers[i] = {...old.answers[i], checks};
      W.put(historyKey(c.id), old);
    }
  }
  function historical(c, record, s) {
    shell("提出した大問の復習", "直近に提出したこの大問の答案と、各設問の解答例を照合できます。");
    if (live(s)) app.append(sessionBar(s));
    app.append(W.button(live(s) ? "進行中の演習に戻る" : "本番形式演習に戻る", () => {
      showingHistory = ""; clearReviewUrl(); draw();
    }));
    resultPaper(c, () => W.get(historyKey(c.id)).answers,
      (i, checks) => saveChecks(record, c, i, checks), deepQuestion, i => {
        history.replaceState(null, "", "#q-" + (i+1));
      });
    if (Number.isInteger(deepQuestion) && c.questions[deepQuestion])
      requestAnimationFrame(() => document.getElementById("answer")?.scrollIntoView());
  }
  function submitted(s) {
    const chosen = selected(s);
    const answered = chosen.reduce((sum,c) => sum + count(c, s.answers?.[c.id]), 0);
    const total = chosen.reduce((sum,c) => sum + c.questions.length, 0);
    const reason = s.reason === "timeout" ? "制限時間が終了し、自動提出しました。" : "答案を提出しました。";
    shell("本番形式演習の結果", reason + " 選択 " + chosen.length + " / " + required + "題、記入済み " +
      answered + " / " + total + "問。");
    app.append(W.button("もう一度挑戦する", start));
    if (!chosen.length) { app.append(W.el("p", "大問を選ぶ前に時間が終了しました。")); resultLinks(); return; }
    const active = chosen.find(c => c.id === s.active) || chosen[0];
    const nav = W.el("nav", undefined, "question-pager");
    nav.setAttribute("aria-label", "提出した大問");
    for (const c of chosen) {
      const b = W.button(paperName(c), () => {
        const latest = W.get(key);
        if (latest.startedAt === s.startedAt && latest.status === "submitted") {
          latest.active = c.id; W.put(key,latest);
        }
        draw();
      });
      if (c.id === active.id) b.setAttribute("aria-current", "step");
      nav.append(b);
    }
    app.append(nav);
    resultPaper(active, () => W.get(key).answers?.[active.id],
      (i, checks) => saveChecks(s, active, i, checks), s.reviewPositions?.[active.id] || 0,
      i => {
        const latest = W.get(key);
        if (latest.status === "submitted" && latest.startedAt === s.startedAt) {
          latest.reviewPositions = {...latest.reviewPositions, [active.id]:i}; W.put(key,latest);
        }
      });
    resultLinks();
  }
  function draw() {
    const s = current();
    displayedAttempt = s.startedAt; displayedStatus = s.status;
    displayedSelection = (s.selected || []).join(",");
    timer = null; app.classList.add("exam-body");
    const old = showingHistory && W.get(historyKey(showingHistory));
    if (old?.submittedAt) historical(W.cases.get(showingHistory), old, s);
    else if (s.status === "submitted") submitted(s);
    else {
      shell("本番形式演習", papers.length + "題から" + required + "題を選ぶ記述式の演習です。制限時間は" + minutes + "分です。");
      if (s.status === "choosing") chooser(s);
      else if (s.status === "running") running(s);
      else {
        const box = W.el("section", undefined, "exam-selection");
        box.append(W.el("h2", "演習を始める"),
          W.el("p", "開始すると問題を閲覧でき、選ぶ時間から計時します。答案はこのブラウザに保存され、ページを離れても時計は進みます。時間になった時点の選択と答案を提出します。"),
          W.button("計時を開始して大問を選ぶ", start, "primary"));
        app.append(box); resultLinks();
      }
    }
    displayTime(s);
  }
  function tick() {
    const s = current();
    if (s.status !== displayedStatus || s.startedAt !== displayedAttempt ||
        (s.selected || []).join(",") !== displayedSelection) draw();
    else displayTime(s);
  }
  draw();
  window.setInterval(tick, 1000);
  window.addEventListener("pageshow", tick);
  document.addEventListener("visibilitychange", () => {if (!document.hidden) tick();});
  window.addEventListener("storage", e => {if (e.key === "db-written:" + key || e.key === null) tick();});
}
