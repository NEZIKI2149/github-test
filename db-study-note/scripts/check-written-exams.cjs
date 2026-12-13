// Run against both generated exam entry pages in fresh Chromium profiles.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { spawnSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");

const folder = path.resolve(__dirname, "../written");
const browser = process.env.BROWSER_PATH || [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/microsoft-edge",
  "/usr/bin/chromium",
  "/usr/bin/google-chrome"
].find(file => fs.existsSync(file));
if (!browser) throw Error("Set BROWSER_PATH to an Edge or Chromium executable");

function loadCases(part) {
  const html = fs.readFileSync(path.join(folder, "b" + part + ".html"), "utf8");
  const cases = [];
  for (const match of html.matchAll(/src="(exam-b[12]-[\w-]+\.js)(?:\?[^"]*)?"/g)) {
    const file = match[1];
    vm.runInNewContext(fs.readFileSync(path.join(folder, file), "utf8"), {
      registerWritten(data) { cases.push(data); }
    }, {filename: file});
  }
  const expected = part === 1 ? 3 : 2;
  if (cases.length !== expected || new Set(cases.map(c => c.id)).size !== expected) {
    throw Error("Regenerate b" + part + ".html with all " + expected + " exam cases first");
  }
  return cases;
}

async function check(base, width, exams) {
  const frame = document.querySelector("iframe");
  const result = document.getElementById("result");
  frame.style.width = width + "px";
  frame.style.height = "800px";
  let doc;
  let position = "";
  function assert(condition, message) {
    if (!condition) throw Error(position + " — " + message);
  }
  async function visit(url) {
    await new Promise(resolve => {
      frame.onload = resolve;
      frame.src = new URL(url, base).href;
    });
    doc = frame.contentDocument;
  }
  async function reload() {
    await new Promise(resolve => {
      frame.onload = resolve;
      frame.contentWindow.location.reload();
    });
    doc = frame.contentDocument;
  }
  const select = selector => doc.querySelector(selector);
  const elements = selector => Array.from(doc.querySelectorAll(selector));
  function write(answer) {
    const edit = select("#answer textarea");
    assert(edit && !edit.disabled && !edit.readOnly, "editable draft");
    edit.value = answer;
    edit.dispatchEvent(new frame.contentWindow.Event("input", {bubbles: true}));
  }
  function assertLayout() {
    assert(doc.documentElement.clientWidth <= width && doc.documentElement.scrollWidth <= frame.clientWidth + 1,
      "page overflows viewport (" + doc.documentElement.scrollWidth + " / " + frame.clientWidth + ")");
  }
  function noSolutions(cases) {
    assert(!select(".model, .evidence, .self-check input, .learner-answer"), "solution or grading controls exposed");
    const visible = select("#app").innerText;
    assert(!cases.some(c => c.questions.some(q => visible.includes(q.model))), "model answer visible");
  }
  function assertMaterials(c) {
    const articles = elements(".case-docs article h3").map(title => title.textContent);
    assert(c.materials.every(m => articles.includes(m.title)) && articles.length === c.materials.length,
      "materials do not match " + c.id);
  }
  function question(c, n) {
    const tabs = elements("#answer .question-pager button");
    assert(tabs.length === c.questions.length, "incorrect question count for " + c.id);
    tabs[n].click();
    assert(select("#answer h2").textContent.includes(c.questions[n].title), "wrong question");
  }
  function button(label) {
    const node = elements("button").find(b => b.textContent === label);
    assert(node, "missing button: " + label);
    return node;
  }
  function paper(c, state) {
    const node = elements('nav[aria-label="' + state + 'した大問"] button').find(b => b.textContent.includes(c.title));
    assert(node, "missing case: " + c.id);
    node.click();
  }
  function choices() {
    return elements(".picker-list > article > label > input");
  }
  function choose(indices) {
    for (const i of indices) {
      const input = choices()[i];
      assert(input && !input.disabled, "case cannot be chosen");
      input.click();
    }
  }
  function assertResult(c, n, expected) {
    question(c, n);
    const q = c.questions[n];
    assert(!select("#written-answer"), "submitted answers remain editable");
    assert(select(".learner-answer").textContent === expected, "submitted text changed");
    assert(select(".model").textContent === q.model && select(".evidence").textContent === q.why,
      "explanation belongs to a different question");
    const criteria = elements(".self-check label").map(l => l.textContent);
    assert(q.criteria.length === criteria.length && q.criteria.every((item, i) => criteria[i] === item), "self-check criteria");
  }
  async function course(part, cases) {
    const page = "b" + part + ".html";
    const duration = part === 1 ? 90 : 120;
    const required = part === 1 ? 2 : 1;
    const key = "db-written:B" + part + ":exam";
    const state = () => JSON.parse(frame.contentWindow.localStorage.getItem(key));
    const chosen = part === 1 ? [0, 2] : [1];
    const first = cases[chosen[0]];
    const note = (c, n) => c.id + "の答案" + n;
    position = "B-" + part + " entry";
    await visit(page);
    const entry = select('a[href*="mode=exam"]');
    assert(entry, "catalog has no exam entry");
    await visit(entry.href);
    const examPage = doc.location.href;
    assert(select(".intro").textContent.includes(duration + "分"), "time budget not explained");
    assert(!select(".exam-timer, .picker-list, #answer"), "preview appeared before starting the clock");
    button("計時を開始して大問を選ぶ").click();
    position = "B-" + part + " selection";
    assert(state().deadline - state().startedAt === duration * 60000 && select('[role="timer"]'), "incorrect deadline");
    const originalDeadline = state().deadline;
    assert(choices().length === cases.length && button("選んだ大問に解答する").disabled, "selection not enforced");
    for (const [i, c] of cases.entries()) {
      const preview = elements(".picker-list > article > details")[i];
      assert(!preview.open, "preview opened by default");
      preview.querySelector("summary").click();
      assert(preview.open && c.materials.every(m => preview.innerText.includes(m.title)) &&
        c.questions.every(q => preview.innerText.includes(q.prompt)), "case preview incomplete");
      noSolutions(cases);
      assertLayout();
      preview.querySelector("summary").click();
    }
    if (part === 1) {
      choose([chosen[0]]);
      assert(button("選んだ大問に解答する").disabled, "only one B-1 paper allowed to start");
      choose([chosen[1]]);
      assert(choices()[1].disabled, "third B-1 paper can be added");
    } else {
      choose([0, chosen[0]]);
      assert(choices().filter(input => input.checked).length === 1, "B-2 allowed two selected cases");
    }
    await reload();
    assert(state().deadline === originalDeadline && !button("選んだ大問に解答する").disabled,
      "reloading selection reset choices or time");
    button("選んだ大問に解答する").click();
    for (const i of chosen) {
      const c = cases[i];
      position = c.id + " running";
      paper(c, "選択");
      assertMaterials(c);
      noSolutions(cases);
      assertLayout();
      for (const n of [0, 1]) {
        question(c, n);
        write(note(c, n));
      }
      question(c, 0);
      assert(select(".draft").value === note(c, 0), "switching questions lost the draft");
      question(c, 1);
    }
    await reload();
    const last = cases[chosen.at(-1)];
    assertMaterials(last);
    assert(state().deadline === originalDeadline && select("#answer h2").textContent.includes(last.questions[1].title) &&
      select(".draft").value === note(last, 1), "reloading did not restore the case, question, draft and deadline");
    paper(first, "選択");
    assert(select(".draft").value === note(first, 1), "switching cases lost answer position or draft");
    button("大問を選び直す").click();
    const i = chosen[0];
    if (required === 2) choices()[i].click();
    const replacement = chosen.includes(0) ? 1 : 0;
    choose([replacement]);
    button("選んだ大問に解答する").click();
    paper(cases[replacement], "選択");
    write("取り消した大問の答案");
    button("大問を選び直す").click();
    if (required === 2) choices()[replacement].click();
    choose([i]);
    button("選んだ大問に解答する").click();
    paper(first, "選択");
    question(first, 1);
    assert(select(".draft").value === note(first, 1), "reselecting a case lost its draft");
    noSolutions(cases);
    position = "B-" + part + " manual submit";
    const limited = chosen.map(i => cases[i]).find(c => c.questions.some(q => q.limit));
    if (limited) {
      const n = limited.questions.findIndex(q => q.limit);
      const q = limited.questions[n];
      paper(limited, "選択");
      question(limited, n);
      const before = select(".draft").value;
      write("字".repeat(q.limit) + "📝");
      button("提出内容を確認する").click();
      assert(button("答案を提出する").disabled, "manual submission accepted an over-limit answer");
      button(q.title + "　1字超過・修正する").click();
      assert(select("#answer h2").textContent.includes(q.title), "correction link opened another question");
      write(before);
      paper(first, "選択");
    }
    button("提出内容を確認する").click();
    assert(select(".exam-selection").textContent.includes("未記入"), "blank-answer warning missing");
    const changed = state(), original = state();
    changed.answers[first.id][1].answer="";
    frame.contentWindow.localStorage.setItem(key,JSON.stringify(changed));
    button("答案を提出する").click();
    assert(state().status==="running" && select(".exam-selection").textContent.includes("未記入"),
      "a different tab changed an answer after the final check");
    frame.contentWindow.localStorage.setItem(key,JSON.stringify(original));
    frame.contentWindow.dispatchEvent(new frame.contentWindow.StorageEvent("storage",{key}));
    const blanks=select(".missing-answers");
    assert(blanks && blanks.querySelector("button"),"no return link for missing answers");
    blanks.querySelector("summary").click();
    const target=blanks.querySelector("button");
    const missingNumber=Number(target.textContent.slice(1));
    target.click();
    assert(select("#answer h2").textContent.startsWith("問"+missingNumber+"　") && !select(".draft").value,"blank link opened a different answer");
    paper(first,"選択"); question(first,1);
    button("提出内容を確認する").click();
    noSolutions(cases);
    button("解答に戻る").click();
    question(first, 1);
    assert(select(".draft").value === note(first, 1), "returning from confirmation lost answers");
    button("提出内容を確認する").click();
    button("答案を提出する").click();
    assert(state().status === "submitted" && state().reason === "manual", "not submitted manually");
    assert(!Object.hasOwn(state().answers, cases[replacement].id), "unselected draft submitted");
    assertLayout();
    for (const selected of chosen) {
      const c = cases[selected];
      paper(c, "提出");
      assertMaterials(c);
      assertResult(c, 1, note(c, 1));
      assertResult(c, 2, "未記入");
    }
    paper(first, "提出");
    assertResult(first, 1, note(first, 1));
    select(".self-check input").click();
    select("#answer .case-controls input").click();
    await reload();
    assert(select(".self-check input").checked && select("#answer .case-controls input").checked &&
      select(".learner-answer").textContent === note(first, 1), "result position, marks or self-check not restored");
    await visit(page + "?view=review");
    const jump = elements(".review-jump").find(a => a.href.includes(first.id) && a.hash === "#q-2");
    assert(jump, "marked exam question missing from review index");
    await visit(jump.href);
    assert(select("#answer h2").textContent.includes(first.questions[1].title) &&
      select(".learner-answer").textContent === note(first, 1) && select(".self-check input").checked,
      "review link did not return to the submitted question");
    position = "B-" + part + " retry/timeout";
    await visit(examPage);
    button("もう一度挑戦する").click();
    assert(choices().every(input => !input.checked) && !Object.keys(state().answers).length, "retry retains choices or drafts");
    const again = required === 2 ? [replacement, chosen[1]] : [replacement];
    choose(again);
    button("選んだ大問に解答する").click();
    const expiring = cases[replacement];
    paper(expiring, "選択");
    question(expiring, 0);
    assert(!select(".draft").value, "second attempt inherited unsubmitted draft");
    write("期限前の答案");
    const live = state();
    live.deadline = Date.now() - 1;
    frame.contentWindow.localStorage.setItem(key, JSON.stringify(live));
    await reload();
    assert(state().status === "submitted" && state().reason === "timeout" && select(".intro").textContent.includes("自動提出"),
      "reopening past the deadline did not submit");
    assertResult(expiring, 0, "期限前の答案");
    await visit(page + "?mode=exam&case=" + first.id + "#q-2");
    assert(select(".learner-answer").textContent === note(first, 1) && select(".self-check input").checked,
      "retry overwrote another case's archived answer");
    assertLayout();
    // Exercise the live timer separately from the deadline check on navigation.
    await visit(examPage);
    button("もう一度挑戦する").click();
    const empty = state();
    empty.deadline = Date.now() - 1;
    frame.contentWindow.localStorage.setItem(key, JSON.stringify(empty));
    await new Promise(resolve => setTimeout(resolve, 1300));
    assert(state().reason === "timeout" && select(".intro").textContent.includes("自動提出") &&
      select("#app").textContent.includes("大問を選ぶ前") && !select("#answer"),
      "live timer failed to close an unselected attempt");
    button("もう一度挑戦する").click();
    button("今回の演習を取りやめる").click();
    button("演習を続ける").click();
    assert(state().status==="choosing","cancel confirmation erased live attempt");
    button("今回の演習を取りやめる").click();
    button("下書きを消して終了する").click();
    assert(!state() && !select(".exam-timer"),"confirmed cancellation left timer or attempt");
    await visit(page+"?view=review");
    const savedJump=elements(".review-jump").find(a=>a.href.includes(first.id));
    assert(savedJump,"cancel erased previously submitted work");
    await visit(savedJump.href);
    assert(select(".route-back").href.includes("view=review") && select(".learner-answer").textContent===note(first,1),"review return path or saved answer lost");
  }
  try {
    for (const [i, cases] of exams.entries()) await course(i + 1, cases);
    result.textContent = "PASS";
  } catch (err) {
    result.textContent = "FAIL " + err.message;
  }
}

const exams = [loadCases(1), loadCases(2)];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "db-written-exams-"));
try {
  for (const width of [390, 1100]) {
    const script = "(" + check + ")(" + JSON.stringify(pathToFileURL(folder + path.sep).href) +
      "," + width + "," + JSON.stringify(exams) + ")";
    const harness = path.join(dir, "check.html");
    fs.writeFileSync(harness, '<!doctype html><meta charset="utf-8"><pre id="result">WAIT</pre><iframe title="演習"></iframe><script>' +
      script.replace(/<\/script/gi, "<\\/script") + "</script>");
    const run = spawnSync(browser, [
      "--headless", "--disable-extensions", "--disable-gpu", "--allow-file-access-from-files",
      "--no-first-run", "--no-default-browser-check", "--virtual-time-budget=30000",
      "--user-data-dir=" + path.join(dir, "profile-" + width), "--dump-dom", pathToFileURL(harness).href
    ], {encoding: "utf8", windowsHide: true, timeout: 90000, maxBuffer: 8 * 1024 * 1024});
    const message = run.stdout?.match(/<pre id="result">([^<]*)<\/pre>/)?.[1];
    if (message !== "PASS") throw Error(width + "px: " + (message || run.error || "browser status " + run.status));
    console.log(width + "px: B-1 and B-2 timed exam flows passed");
  }
} finally {
  const real = fs.realpathSync(dir);
  if (path.dirname(real) === fs.realpathSync(os.tmpdir()) && path.basename(real).startsWith("db-written-exams-")) {
    fs.rmSync(real, {recursive: true, force: true, maxRetries: 4, retryDelay: 150});
  }
}

