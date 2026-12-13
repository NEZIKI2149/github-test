// Real-page backup and restore, using an isolated Chromium profile and one HTTP origin.
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const {spawn} = require("node:child_process");
const site = path.resolve(__dirname, "..");
const browser = process.env.BROWSER_PATH || [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/chromium", "/usr/bin/google-chrome"
].find(fs.existsSync);
if (!browser) throw Error("Set BROWSER_PATH to a Chromium executable");

async function check() {
  const frame = document.querySelector("iframe");
  const result = document.querySelector("#result");
  const store = window.localStorage;
  let doc, stage = "initialization";
  function assert(value, message) { if (!value) throw Error(stage + ": " + message); }
  const read = key => JSON.parse(store.getItem(key));
  const write = (key, value) => store.setItem(key, JSON.stringify(value));
  function untilLoad(action) {
    return new Promise(resolve => {
      frame.onload = () => { doc = frame.contentDocument; resolve(); };
      action();
    });
  }
  const visit = url => untilLoad(() => { frame.src = url; });
  const byId = id => doc.getElementById(id);
  function clickText(title) {
    const target = [...doc.querySelectorAll("button")].find(b => b.textContent === title);
    assert(target && !target.disabled, "missing button " + title);
    target.click();
  }
  function enter(selector, value) {
    const element = doc.querySelector(selector);
    element.value = value;
    element.dispatchEvent(new doc.defaultView.Event("input", {bubbles:true}));
  }
  async function preview(file) {
    const current = doc.defaultView;
    const transfer = new current.DataTransfer();
    transfer.items.add(new current.File([JSON.stringify(file)], "db-study.json", {type:"application/json"}));
    const input = byId("load-records");
    input.files = transfer.files;
    await input.onchange({target:input});
  }
  async function restore(file, mode) {
    await preview(file);
    assert(!byId("import-preview").hidden, byId("transfer-status").textContent);
    byId("import-mode").value = mode;
    await untilLoad(() => byId("apply-import").click());
    assert(byId("transfer-status").textContent.includes("読み込みました"), "reload confirmation");
  }
  const a2 = "db-a2-study:set-operations:";
  const q1 = "db-written:B1-1-1:q1", q2 = "db-written:B1-1-1:q2";
  const unit = "db-written:B2-1-1:unit", history = "db-written:B2:exam:result:EX2-1";
  const aiLesson = "db-written:B1-1-1:ai-q1", aiExam = "db-written:EX2-1:ai-q1";
  const feedback = {grade:"部分正解",strength:"主体を特定した。",missing:"期間の条件を補う。",revision:"境界日を明記する。"};
  function addFeedback(key, answer, caseFile) {
    const src = Array.from(doc.scripts).filter(s=>s.src).map(s => new URL(s.src)).find(url => url.pathname.endsWith("/" + caseFile));
    const record = {answer, prompt:doc.querySelector("#answer .prompt").textContent, version:src.searchParams.get("v"), feedback};
    if (key === aiLesson) record.inputHash=JSON.parse(byId("review-metadata").textContent)["B1-1-1"].questions[0].input;
    write(key, record);
  }
  try {
    stage = "written lesson";
    await visit("/written/b1.html?unit=B1-1-1");
    enter(".draft", "利用予定者と実受取人を記録する");
    addFeedback(aiLesson, doc.querySelector(".draft").value, "b1-model.js");
    clickText("解答例と照合する");
    doc.querySelector(".self-check input").click();
    assert(read(q1).checkLabels.length === read(q1).checks.length, "new rubric labels not persisted");
    doc.querySelector("#answer .case-controls input").click();
    doc.querySelectorAll(".question-pager button")[1].click();
    doc.querySelector("#answer .case-controls input").click();
    await visit("/written/b2.html?unit=B2-1-1");
    enter(".note-input", "開催の主キー\n次回点検");
    store.setItem(a2 + "studied", "1");
    store.setItem(a2 + "review-q1", "1");
    store.setItem(a2 + "memo", "A-2のメモ");
    write(a2 + "feedback", {"0":"A-2の感想"});
    write(a2 + "quiz", {v:1, signature:"legacy", answers:[0,null,null,null], queue:[0,1,2,3], at:1, view:"question"});
    store.setItem("unrelated-study-site", "other site");

    stage = "B-2 submitted archive";
    await visit("/written/b2.html?mode=exam");
    clickText("計時を開始して大問を選ぶ");
    doc.querySelector(".picker-list input").click();
    clickText("選んだ大問に解答する");
    enter(".draft", "提出後にも残す答案");
    clickText("提出内容を確認する");
    clickText("答案を提出する");
    addFeedback(aiExam, doc.querySelector(".learner-answer").textContent, "exam-b2-1.js");
    doc.querySelector(".self-check input").click();
    doc.querySelector("#answer .case-controls input").click();
    const submitted = read("db-written:B2:exam");
    clickText("もう一度挑戦する");
    assert(read(history).answers[0].checks[0] && read(history).answers[0].checkLabels?.length, "graded history was not archived");

    stage = "merge submitted backup while writing a new answer";
    doc.querySelectorAll(".picker-list input")[1].click();
    clickText("選んだ大問に解答する");
    enter(".draft","提出前の答案");
    const activeKey = "db-written:B2:exam", active = read(activeKey);
    await restore({format:"db-a2-study-record", version:1, records:{[activeKey]:JSON.stringify(submitted)}}, "merge");
    assert(read(activeKey).startedAt === active.startedAt && read(activeKey).deadline === active.deadline &&
      doc.querySelector(".draft").value === "提出前の答案", "archived attempt replaced live work");
    assert(read(history).answers[0].answer === "提出後にも残す答案", "lost submitted answer");

    stage = "B-1 active exam";
    await visit("/written/b1.html?mode=exam");
    clickText("計時を開始して大問を選ぶ");
    doc.querySelectorAll(".picker-list input")[0].click();
    doc.querySelectorAll(".picker-list input")[1].click();
    clickText("選んだ大問に解答する");
    enter(".draft", "中断中の答案");

    stage = "mixed-subject export";
    await visit("/index.html");
    const current = doc.defaultView;
    let captured, download;
    const originalCreate = current.URL.createObjectURL.bind(current.URL);
    current.URL.createObjectURL = blob => { captured = blob; return originalCreate(blob); };
    current.HTMLAnchorElement.prototype.click = function () { download = this.download; };
    byId("save-records").click();
    assert(captured && download.endsWith(".json"), "download missing");
    const file = JSON.parse(await captured.text());
    assert(!file.records["unrelated-study-site"], "unrelated data leaked");
    for (const key of [q1,q2,unit,history,aiLesson,aiExam,"db-written:EX2-1:q1","db-written:B1:last",
      "db-written:B1:exam","db-written:B2:exam",a2+"studied",a2+"review-q1",a2+"feedback",a2+"quiz",a2+"memo"]) {
      assert(file.records[key] === store.getItem(key) && file.records[key], "not exported " + key);
    }

    stage = "merge";
    write(q2, {answer:"端末にだけある答案", checks:[true,true], shown:true});
    write(unit, {mark:true, studied:true, memo:"別メモ"});
    write(a2+"feedback", {"0":"前の感想","1":"端末の感想"});
    const localOnly = "db-written:B1-1-3:unit";
    write(localOnly, {studied:true});
    await restore(file, "merge");
    assert(read(q2).answer === "端末にだけある答案" && read(q2).shown && read(q2).checks[0] && read(q2).mark, "mark-only import destroyed answer");
    assert(read(unit).memo === "開催の主キー\n次回点検" && read(unit).mark && read(unit).studied, "unit fields lost");
    assert(read(a2+"feedback")[0] === "A-2の感想" && read(a2+"feedback")[1] === "端末の感想", "A-2 feedback merge");
    assert(read(localOnly).studied, "unrelated course unit lost");
    const changedAnswer = {...file,records:{[q1]:JSON.stringify({answer:"別答案",mark:false})}};
    await restore(changedAnswer, "merge");
    assert(read(q1).answer === "別答案" && !read(q1).shown && !read(q1).checks && read(q1).mark, "checks migrated to a different answer");

    stage = "reject invalid records";
    for (const [key, value] of [
      ["db-written:B2:exam:result:EX1-1", read(history)],
      [history, {...read(history),answers:{14:{answer:"範囲外"}}}],
      [history, {...read(history),answers:{0:{checks:"wrong type"}}}],
      [q1, {checks:[true],checkLabels:[]}],
      [q1, {otherDrafts:{unexpected:"bad key"}}],
      [q1, {draftWriter:"not-a-session-id"}],
      ["db-written:B1-1-1:ai-q4",read(aiLesson)],
      ["db-written:B1-1-1:q4",{answer:"範囲外"}],
      ["db-written:B1:last",{id:"B1-1-1",n:3}],
      ["db-written:B2:exam",{...active,selected:[]}],
      ["db-written:EX2-1:ai-q15",read(aiExam)],
      [aiLesson,{...read(aiLesson),version:"old"}],
      [aiLesson,{...read(aiLesson),inputHash:"unknown"}],
      [aiLesson,{...read(aiLesson),credential:"unexpected field"}],
      [aiLesson,{...read(aiLesson),feedback:{...feedback,grade:"100"}}],
      ["db-written:B2:exam", {...read("db-written:B2:exam"),selected:["EX1-1"]}]
    ]) {
      await preview({...file, records:{[key]:JSON.stringify(value)}});
      assert(byId("import-preview").hidden && read(q1).answer === "別答案", "invalid backup accepted: " + key);
    }

    stage = "atomic import";
    await preview({...file, records:{[q1]:file.records[q1],[unit]:JSON.stringify({memo:"失敗する書き込み"})}});
    const prototype = doc.defaultView.Storage.prototype;
    const originalSet = prototype.setItem;
    prototype.setItem = function (key, v) {
      if (key === unit) throw Error("simulated storage quota");
      return originalSet.call(this,key,v);
    };
    byId("apply-import").click();
    prototype.setItem = originalSet;
    assert(read(q1).answer === "別答案" && byId("transfer-status").textContent.includes("保存できません"), "partial import was not reverted");

    stage = "replace";
    for (const key of Object.keys(file.records)) if (key !== q2) store.removeItem(key);
    await restore(file, "replace");
    for (const [key, value] of Object.entries(file.records)) assert(store.getItem(key) === value, "not replaced " + key);
    assert(store.getItem(localOnly) === null && store.getItem("unrelated-study-site") === "other site", "replace scope");
    await visit("/written/b1.html?mode=exam");
    assert(doc.querySelector(".draft").value === "中断中の答案", "exam resume after transfer");
    await visit("/written/b2.html?view=review");
    const bookmark = doc.querySelector('a.review-jump[href*="EX2-1"]');
    assert(bookmark, "archived question absent from review list");
    await visit(bookmark.href);
    assert(doc.querySelector(".learner-answer").textContent === "提出後にも残す答案" && doc.querySelector(".self-check input").checked, "archived answer/checks");
    assert(doc.querySelector("[data-ai-feedback]").textContent.includes(feedback.strength), "restored exam AI feedback");

    stage = "original practice rubric and labelled backup";
    const legacyKey="db-written:B2-1-2:q3";
    const original={answer:"会社と役割を組にする",shown:true,mark:true,checks:[true,true,true]};
    write(legacyKey,{...original,checkLabels:["違う観点1","違う観点2","違う観点3"]});
    await visit("/index.html");
    await restore({...file,records:{[legacyKey]:JSON.stringify(original)}}, "merge");
    assert(!read(legacyKey).checkLabels,"local labels were assigned to an unlabelled import");
    await visit("/written/b2.html?unit=B2-1-2#q-3");
    const checked=()=>Array.from(doc.querySelectorAll(".self-check input"),e=>e.checked);
    assert(JSON.stringify(checked())==="[true,false,false]" && doc.querySelector(".draft").value===original.answer &&
      read(legacyKey).mark,"changed rubric inherited checks or discarded the draft");
    doc.querySelectorAll(".self-check input")[2].click();
    const labelled=read(legacyKey);
    labelled.checkLabels.reverse();
    labelled.checks.reverse();
    labelled.checks[0]=false;
    write(legacyKey,labelled);
    await untilLoad(()=>frame.contentWindow.location.reload());
    assert(JSON.stringify(checked())==="[true,false,false]","labelled checks followed positions after reordering");

    stage="revised hand checks keep only matching labels";
    const revised = "db-written:B1-3-2:q2";
    write(revised, {answer:"P2=1、P3=2、P4=1",shown:true,checks:[true,true],
      checkLabels:["赤班の平均はP1＝90、P2＝90、P3＝80として順位を付ける。","P1は表示から除き、青班P4は独立した1位とする。"]});
    await visit("/written/b1.html?unit=B1-3-2#q-2");
    assert(JSON.stringify(checked())==="[false,true]" && doc.querySelector(".self-check").textContent.includes("P3＝2位"),
      "new hand check inherited an unrelated check or lost the compatible one");

    stage="legacy submitted rubric";
    const archive=read(history);
    archive.answers[6]={answer:"以前提出した答案",checks:[true,true]};
    write(history,archive);
    await visit("/written/b2.html?mode=exam&case=EX2-1#q-7");
    assert(JSON.stringify(checked())==="[false,true]" && doc.querySelector(".learner-answer").textContent==="以前提出した答案",
      "archived checks were attached to changed criteria");
    doc.querySelector(".self-check input").click();
    assert(read(history).answers[6].checkLabels?.length===2 && read(history).answers[6].checks.every(Boolean),
      "updated archive lost check labels");
    stage="a merged archive has the same start but a different submitted answer";
    const parallel = {...submitted, answers:{"EX2-1":{0:{answer:"他端末の別答案"}}}};
    write(activeKey,parallel);
    await visit("/written/b2.html?mode=exam");
    doc.querySelector(".self-check input").click();
    doc.querySelector(".self-check input").click();
    assert(read(history).answers[0].checks[0], "a check on another answer changed the archive");
    clickText("もう一度挑戦する");
    assert(read(history).answers[0].answer==="提出後にも残す答案", "retry erased the merged archive");

    stage="preserve in-memory answers when merging after a storage failure";
    await visit("/written/b2.html?unit=B2-1-1");
    const storage = doc.defaultView.Storage.prototype, set = storage.setItem;
    storage.setItem = function(key,v) {
      if (key.startsWith("db-written:")) throw Error("simulated quota");
      return set.call(this,key,v);
    };
    enter(".draft","保存できなかった答案");
    storage.setItem = set;
    await restore({...file,records:{[q1]:file.records[q1]}}, "merge");
    assert(doc.querySelector(".draft").value==="保存できなかった答案", "merge discarded an in-memory answer");
    result.textContent = "PASS";
  } catch (e) { result.textContent = "FAIL " + stage + ": " + e.message; }
}

const harness = '<!doctype html><meta charset="utf-8"><pre id="result">WAIT</pre><iframe></iframe><script>(' + check + ')()</script>';
const types = {".html":"text/html", ".js":"text/javascript", ".css":"text/css"};
const server = http.createServer((req, res) => {
  // Import and export are offline features. Keep the live grader out of this test.
  res.setHeader("Content-Security-Policy", "connect-src 'self'");
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (process.env.CHECK_TRACE && (pathname.endsWith(".html") || pathname === "/check")) console.log(req.url);
  if (pathname === "/check") { res.setHeader("Content-Type","text/html; charset=utf-8"); res.end(harness); return; }
  const file = path.resolve(site, "." + pathname);
  if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.setHeader("Content-Type", (types[path.extname(file)] || "application/octet-stream") + "; charset=utf-8");
  fs.createReadStream(file).pipe(res);
});
server.listen(0, "127.0.0.1", () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "db-transfer-"));
  const run = spawn(browser,["--headless", "--disable-gpu", "--disable-extensions", "--no-first-run", "--no-proxy-server",
    "--virtual-time-budget=250000", "--user-data-dir=" + profile, "--dump-dom", "http://127.0.0.1:" + server.address().port + "/check"],
    {windowsHide:true,stdio:["ignore","pipe","ignore"]});
  const timeout = setTimeout(() => run.kill(), 90000);
  let output = "";
  run.stdout.on("data", chunk => { output += chunk; });
  run.on("error", error => { console.error(error.message); process.exitCode = 1; });
  run.on("close", () => {
    clearTimeout(timeout); server.close();
    const status = output.match(/<pre id="result">([^<]*)<\/pre>/)?.[1];
    console.log(status || "Chromium did not finish the backup checks.");
    if (status !== "PASS") process.exitCode = 1;
    const real = fs.realpathSync(profile);
    if (path.dirname(real) === fs.realpathSync(os.tmpdir()) && path.basename(real).startsWith("db-transfer-"))
      fs.rmSync(real, {recursive:true, force:true, maxRetries:5, retryDelay:150});
  });
});
