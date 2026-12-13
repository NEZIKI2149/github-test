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
  const app = W.app();
  let showingHistory = requested?.id || "";
  let confirming = false;
  let cancelling = false;
  let timer;
  let answeredCount;
  let barObserver;
  let displayedAttempt;
  let displayedStatus;
  let displayedSelection;
  let displayedAnswers;

  function live(s) { return s.status === "running" || s.status === "choosing"; }
  function selected(s) {
    return papers.filter(c => s.selected?.includes(c.id));
  }
  function paperName(c) { return "大問" + c.id.split("-")[1] + "　" + c.title; }
  function count(c, answers) {
    return c.questions.filter((q, i) => answers?.[i]?.answer?.trim()).length;
  }
  function archive(s, missingOnly = false) {
    for (const c of selected(s)) {
      const target = historyKey(c.id);
      if (missingOnly && W.get(target).submittedAt) continue;
      W.put(target, {
        startedAt:s.startedAt, submittedAt:s.submittedAt, reason:s.reason, answers:s.answers?.[c.id] || {}
      });
    }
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
    cancelling = false;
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
      if (s.status === "submitted") archive(s, true);
      const now = Date.now();
      W.put(key, {status:"choosing", startedAt:now, deadline:now + minutes * 60000,
        selected:[], answers:{}, positions:{}, active:""});
    }
    showingHistory = "";
    confirming = false;
    cancelling = false;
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
    if (s.status==="running") {
      answeredCount=W.el("span");
      bar.append(answeredCount);
    }
    barObserver = new ResizeObserver(()=>app.style.setProperty("--session-height",bar.offsetHeight+"px"));
    barObserver.observe(bar);
    return bar;
  }
  function displayTime(s) {
    if (!timer) return;
    const remaining = Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000));
    const digits = String(remaining % 60).padStart(2, "0");
    timer.textContent = "残り " + Math.floor(remaining / 60) + "分" + digits + "秒";
    if(answeredCount) {
      const chosen=selected(s);
      const filled=chosen.reduce((total,c)=>total+count(c,s.answers?.[c.id]),0);
      const total=chosen.reduce((sum,c)=>sum+c.questions.length,0);
      const label="記入 "+filled+" / "+total+"問";
      if(answeredCount.textContent!==label) answeredCount.textContent=label;
    }
  }
  function shell(title, lead) {
    app.replaceChildren(W.backLink("目次へ戻る", "route-back"),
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
      item.append(label, W.el("p", c.field + "・全"+c.questions.length+"設問　" + c.lead));
      const preview = W.el("details", undefined, "worked");
      preview.append(W.el("summary", "資料と設問を確認する"));
      const docs = W.materials(c);
      docs.removeAttribute("id");
      docs.className = "";
      docs.querySelector(".mobile-jump")?.remove();
      preview.append(docs);
      for (const [index,q] of c.questions.entries()) preview.append(W.el("h3", "問"+(index+1)+"　"+q.title), W.el("p", q.prompt+(q.limit?"（"+q.limit+"字以内）":"")));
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
    box.append(go, W.button("今回の演習を取りやめる", () => {cancelling=true;draw();}));
    app.append(bar, box);
  }
  function paperPanel(c, answers) {
    app.append(W.jumpLink(answers.mode==="result"?"答案と解説へ":"設問を先に読む","answer"));
    const grid = W.el("div", undefined, "case-grid");
    grid.append(W.materials(c), W.answers(c, answers));
    app.append(grid);
  }
  function paperHeading(c) {
    const heading=W.el("h2",paperName(c));
    heading.id="paper-title";
    heading.tabIndex=-1;
    return heading;
  }
  function focusPaper() {
    const heading=document.getElementById("paper-title");
    if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:"start"});}
  }
  function finalCheck(s, chosen) {
    const box = W.el("section", undefined, "exam-selection");
    box.append(W.el("h2", "提出する答案を確認"));
    let overLimit = false;
    function edit(c,i) {
      changeLive(latest => {
        latest.active=c.id;
        latest.positions={...latest.positions,[c.id]:i};
        confirming=false;
        requestAnimationFrame(()=>{W.jumpTo("answer"); document.getElementById("written-answer")?.focus({preventScroll:true});});
      });
    }
    for (const c of chosen) {
      const answers = s.answers?.[c.id] || {};
      const total = c.questions.length;
      box.append(W.el("p", paperName(c) + "　記入済み " + count(c, answers) + " / " + total + "問"));
      const blanks=W.el("div",undefined,"exam-actions");
      c.questions.forEach((q, i) => {
        if (!answers[i]?.answer?.trim()) {
          const action=W.button("問"+(i+1),()=>edit(c,i));
          action.setAttribute("aria-label",paperName(c)+" 問"+(i+1)+" "+q.title+"に戻る");
          blanks.append(action);
        }
        const chars = [...(answers[i]?.answer || "")].length;
        if (!q.limit || chars <= q.limit) return;
        overLimit = true;
        box.append(W.button(q.title + "　" + (chars - q.limit) + "字超過・修正する", () => edit(c,i)));
      });
      if(blanks.childElementCount) {
        const missing=W.el("details",undefined,"missing-answers");
        missing.append(W.el("summary","未記入の"+blanks.childElementCount+"問に戻る"),blanks);
        box.append(missing);
      }
    }
    box.append(W.el("p", overLimit ? "字数制限のある答案を修正すると提出できます。時間切れの場合は入力中の内容で自動提出します。" :
      "未記入の欄もこの状態で提出します。提出後は解答例と照合できます。"));
    const actions = W.el("div", undefined, "exam-actions");
    const finish = W.button("答案を提出する", () => {
      const latest = current(), papersToSubmit = selected(latest);
      const excess = papersToSubmit.some(c => c.questions.some((q,i) =>
        q.limit && [...(latest.answers?.[c.id]?.[i]?.answer || "")].length > q.limit));
      // The selection or the answers may have changed in a second tab before its storage event.
      if (!excess && latest.startedAt === s.startedAt && latest.status === "running" &&
          papersToSubmit.length === required && JSON.stringify(latest.selected) === JSON.stringify(s.selected) &&
          JSON.stringify(latest.answers) === JSON.stringify(s.answers)) {
        submit(latest, "manual");
        confirming = false;
      }
      draw();
    }, "primary");
    finish.disabled = overLimit;
    actions.append(W.button("解答に戻る", () => {confirming = false; draw();}), finish);
    box.append(actions,W.button("今回の演習を取りやめる",()=>{cancelling=true;draw();})); app.append(box);
  }
  function cancelCheck(s) {
    const box=W.el("section",undefined,"exam-selection");
    box.append(W.el("h2","今回の演習を取りやめますか？"),
      W.el("p","今回の選択と下書きを消して、計時を終了します。過去に提出した答案は引き続き復習できます。"),
      W.button("演習を続ける",()=>{cancelling=false;draw();},"primary"),
      W.button("下書きを消して終了する",()=>{
        const latest=current();
        if (live(latest) && latest.startedAt===s.startedAt) W.remove(key);
        confirming=false; cancelling=false; draw();
      }));
    app.append(sessionBar(s),box);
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
      const b = W.button(paperName(c), () => {
        changeLive(latest => {latest.active = c.id;});
        focusPaper();
      });
      if (active.id === c.id) b.setAttribute("aria-current", "step");
      nav.append(b);
    }
    app.append(nav, paperHeading(active));
    paperPanel(active, {mode:"exam", examKey:key, start:s.positions?.[active.id] || 0,
      read:i => W.get(key).answers?.[active.id]?.[i],
      onQuestion:i => changeLive(latest => {
        latest.positions = {...latest.positions, [active.id]:i};
      }, false),
      patch:(i, delta) => changeLive(latest => {
        if (latest.startedAt !== s.startedAt || latest.status !== "running" || !latest.selected.includes(active.id)) return;
        latest.answers ||= {};
        const answers = latest.answers[active.id] ||= {};
        answers[i] = {...answers[i], ...delta};
      }, false)
    });
  }
  function resultPaper(c, getRecord, setChecks, first, onQuestion) {
    app.append(paperHeading(c));
    const n = c.questions[first] ? first : 0;
    paperPanel(c, {mode:"result", start:n, read:i => getRecord()?.[i],
      patch:(i,d) => {if (Array.isArray(d.checks)) setChecks(i, d);}, onQuestion});
    app.append(W.sources(c));
  }
  function saveChecks(s, c, i, checks) {
    const active = W.get(key);
    // An attempt copied to a second device can share its start time but contain different answers.
    const expected = (s.status === "submitted" ? s.answers?.[c.id] : s.answers)?.[i]?.answer;
    if (active.status === "submitted" && active.startedAt === s.startedAt &&
        active.selected.includes(c.id) && active.answers?.[c.id]?.[i]?.answer === expected) {
      active.answers ||= {};
      const rows = active.answers[c.id] ||= {};
      rows[i] = {...rows[i], ...checks};
      W.put(key, active);
    }
    const old = W.get(historyKey(c.id));
    if (old.startedAt === s.startedAt && old.answers?.[i]?.answer === expected) {
      old.answers ||= {};
      old.answers[i] = {...old.answers[i], ...checks};
      W.put(historyKey(c.id), old);
    }
    displayedAnswers = screenAnswers(active);
  }
  function historical(c, record, s) {
    const deepQuestion=Number((/^#q-([1-9]\d*)$/.exec(location.hash)||[])[1])-1;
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
      requestAnimationFrame(() => W.jumpTo("answer"));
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
        focusPaper();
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
  function screenAnswers(s) {
    if (showingHistory) return JSON.stringify(W.get(historyKey(showingHistory)));
    if (confirming || s.status === "submitted") return JSON.stringify(s.answers);
    return "";
  }
  function draw() {
    const s = current();
    if (s.startedAt !== displayedAttempt || s.status !== displayedStatus ||
        (s.selected || []).join(",") !== displayedSelection) {
      confirming = false;
      cancelling = false;
    }
    displayedAnswers = screenAnswers(s);
    const previousScreen=app.dataset.screen;
    const screen=showingHistory && W.get(historyKey(showingHistory)).submittedAt?"history":
      live(s) && cancelling?"cancel":s.status==="running" && confirming?"confirm":(s.status||"intro");
    app.dataset.screen=screen;
    displayedAttempt = s.startedAt; displayedStatus = s.status;
    displayedSelection = (s.selected || []).join(",");
    barObserver?.disconnect(); app.style.removeProperty("--session-height");
    timer = null; answeredCount=null; app.classList.add("exam-body");
    const old = showingHistory && W.get(historyKey(showingHistory));
    if (old?.submittedAt) historical(W.cases.get(showingHistory), old, s);
    else if (s.status === "submitted") submitted(s);
    else {
      shell("本番形式演習", papers.length + "題から" + required + "題を選ぶ記述式の演習です。制限時間は" + minutes + "分です。");
      if (live(s) && cancelling) cancelCheck(s);
      else if (s.status === "choosing") chooser(s);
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
    if (previousScreen && previousScreen!==screen) {
      const title=app.querySelector(".exam-selection h2") || app.querySelector("h1");
      if(title){title.tabIndex=-1; title.focus({preventScroll:true}); title.scrollIntoView({block:"start"});}
    }
  }
  function tick() {
    const s = current();
    if (s.status !== displayedStatus || s.startedAt !== displayedAttempt ||
        (s.selected || []).join(",") !== displayedSelection || screenAnswers(s) !== displayedAnswers) draw();
    else displayTime(s);
  }
  draw();
  window.setInterval(tick, 1000);
  window.addEventListener("pageshow", tick);
  document.addEventListener("visibilitychange", () => {if (!document.hidden) tick();});
  window.addEventListener("storage", e => {
    if (!e.key || e.key === "db-written:" + key ||
        (showingHistory && e.key === "db-written:" + historyKey(showingHistory))) tick();
  });
}
