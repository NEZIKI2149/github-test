// Drive the real written-course pages. All grading traffic is intercepted in the disposable browser.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {spawnSync} = require("node:child_process");

async function verify(base, width) {
  const frame = document.querySelector("iframe");
  frame.style.width = width + "px";
  const result = document.getElementById("result");
  const cases = [];
  let page, stage = "initialization";
  const find = s => page.querySelector(s);
  const grade = () => find("[data-ai-submit]");
  const feedback = () => find("[data-ai-feedback]")?.textContent || "";
  const message = () => find("[data-ai-message]")?.textContent || "";
  const dummyCode = "mock-user-only-passphrase";
  const comment = {grade:"部分正解",strength:"参照先を示せた。",missing:"有効期間の説明が不足。",revision:"どの日付を使うか明記する。"};
  const reply = (data,status=200) => ({status,ok:status>=200 && status<300,json:async()=>data});
  const wait = () => new Promise(resolve=>setTimeout(resolve,0));
  function ok(condition, why) {if (!condition) throw Error(stage + " — " + why);}
  function clickText(text) {
    const control=[...page.querySelectorAll("button")].find(b=>b.textContent===text);
    ok(control && !control.disabled, "button unavailable: "+text); control.click();
  }
  function setAnswer(value) {
    const input=find("#written-answer"); ok(input, "missing editable answer");
    input.value=value; input.dispatchEvent(new frame.contentWindow.Event("input",{bubbles:true}));
  }
  function question(number) {page.querySelectorAll("#answer .question-pager button")[number-1].click();}
  async function visit(url) {
    await new Promise(resolve => {
      frame.onload = resolve;
      frame.src = new URL(url,base).href;
    });
    page=frame.contentDocument;
    frame.contentWindow.fetch = (url, init) => new Promise((resolve,reject) => {
      cases.push({url,init,body:JSON.parse(init.body),resolve,reject});
    });
  }
  function unlock() {
    const count=cases.length;
    grade().click();
    if (cases.length === count) {
      const field=find("[data-ai-auth] input");
      ok(field && !field.closest("[hidden]"),"passphrase entry not visible");
      field.value=dummyCode;
      field.dispatchEvent(new frame.contentWindow.Event("input",{bubbles:true}));
      grade().click();
    }
    ok(cases.length===count+1, "request missing/duplicated");
    return cases.at(-1);
  }
  function storageContains(text) {
    return [frame.contentWindow.localStorage,frame.contentWindow.sessionStorage].some(storage=>
      Object.keys(storage).some(k=>k.includes(text)||storage.getItem(k).includes(text)));
  }
  const lesson = "b1.html?unit=B1-1-1";
  try {
    stage = "practice input and consent";
    await visit(lesson);
    ok(grade()?.disabled,"blank answer should be ineligible");
    ok(find(".ai-grading").textContent.includes("応用情報版と合わせて月50米ドル"),"shared monthly budget not visible");
    setAnswer("   "); ok(grade().disabled,"whitespace-only answer allowed");
    setAnswer("あ".repeat(1200)+"字"); ok(grade().disabled,"AI maximum ignored");
    setAnswer("📝".repeat(1200)); ok(!grade().disabled,"supplementary characters counted twice");
    const original="  利用予定者を記録する。 ";
    setAnswer(original);
    ok(cases.length===0, "typing sent the draft");
    grade().click();
    ok(cases.length===0 && !find("[data-ai-auth]").hidden, "first request before authorization");
    find("[data-ai-auth] input").value=dummyCode;
    find("[data-ai-auth] input").dispatchEvent(new frame.contentWindow.Event("input",{bubbles:true}));
    grade().click(); grade().click();
    ok(cases.length===1,"double submission");
    const pending=cases[0], payload=pending.body;
    ok(pending.url==="https://ap-written-answer-grader.minorchameleon.chatgpt.site/grade" && pending.init.method==="POST","unexpected endpoint");
    ok(new Headers(pending.init.headers).get("X-Grading-Passphrase")===dummyCode && !pending.init.body.includes(dummyCode),"auth placement");
    ok(payload.lesson==="B1-1-1" && payload.index===0 && payload.prompt===find("#answer .prompt").textContent &&
      payload.answer===original && /^[0-9a-f]{10}$/.test(payload.version) && /^[0-9a-f-]{36}$/i.test(payload.requestId),"request metadata");
    ok(!Object.hasOwn(payload,"model") && !Object.hasOwn(payload,"criteria"),"rubric supplied by browser");
    stage="late feedback after editing and navigation";
    setAnswer("別の答案");
    question(2);
    pending.resolve(reply({feedback:comment})); await wait();
    ok(!feedback().includes(comment.strength),"previous question feedback leaked");
    question(1);
    ok(find("#written-answer").value==="別の答案" && !feedback().includes(comment.strength),"changed answer got stale feedback");
    const accepted=unlock(); accepted.resolve(reply({feedback:comment})); await wait();
    ok(feedback().includes(comment.grade) && feedback().includes(comment.strength) &&
      feedback().includes(comment.missing) && feedback().includes(comment.revision),"success not rendered");
    ok(page.documentElement.scrollWidth <= frame.clientWidth+1,"AI result causes horizontal overflow");
    ok(!storageContains(dummyCode),"passphrase persisted to browser storage");
    stage="reload, version, and error handling";
    await visit(lesson);
    ok(feedback().includes(comment.strength) && grade().disabled, "stored feedback not restored for identical answer");
    const count=cases.length; grade().click(); ok(cases.length===count,"cached answer billed again");
    const key="db-written:B1-1-1:ai-q1", cached=JSON.parse(frame.contentWindow.localStorage.getItem(key));
    ok(cached.answer==="別の答案" && cached.prompt===payload.prompt && cached.version===payload.version,"cache binding");
    frame.contentWindow.localStorage.setItem(key,JSON.stringify({...cached,version:"0000000000"}));
    await visit(lesson); ok(!feedback().includes(comment.strength) && !grade().disabled,"feedback from old rubric displayed");
    grade().click();
    ok(cases.length===count && !find("[data-ai-auth]").hidden && !find("[data-ai-auth] input").value,"secret survived navigation");
    find("[data-ai-auth] input").value=dummyCode;
    find("[data-ai-auth] input").dispatchEvent(new frame.contentWindow.Event("input",{bubbles:true}));
    grade().click(); cases.at(-1).resolve(reply({error:"passphrase"},401)); await wait();
    ok(!find("[data-ai-auth]").hidden && message().includes("合言葉"),"invalid passphrase");
    for (const [code, status, wording] of [["limit",429,"翌月1日"],["duplicate",409,"すでに受け付け"],["version",409,"版が一致しません"],["provider",502,"講評を取得できませんでした"]]) {
      const request=unlock(); request.resolve(reply({error:code},status)); await wait();
      ok(message().includes(wording) && !feedback().includes(comment.strength) && !grade().disabled && find("#written-answer").value==="別の答案","HTTP "+status+" "+code);
    }
    const network=unlock(); network.reject(new TypeError("mock connection lost")); await wait();
    ok(message() && !grade().disabled,"network failure not recoverable");
    const malformed=unlock(); malformed.resolve(reply({feedback:{grade:"正解相当"}})); await wait();
    ok(!feedback().includes("正解相当") && !grade().disabled,"invalid server payload accepted");
    stage="question-specific length limit";
    await visit("b2.html?unit=B2-2-2");
    setAnswer("あ".repeat(36)); ok(grade().disabled,"lesson-specific limit ignored");
    setAnswer("あ".repeat(35)); ok(!grade().disabled,"valid length blocked");
    stage="timed exercise";
    await visit("b2.html?mode=exam");
    ok(!grade(),"grading on exam welcome");
    clickText("計時を開始して大問を選ぶ");
    ok(!grade(),"grading exposed during paper selection");
    find(".picker-list input").click(); clickText("選んだ大問に解答する");
    setAnswer("提出した答案");
    ok(!grade(),"live exam accepts grading");
    clickText("提出内容を確認する"); ok(!grade(),"grading before confirmation");
    clickText("答案を提出する");
    ok(grade() && !grade().disabled && !find("#written-answer"),"submitted answer not eligible");
    const exam=unlock();
    ok(exam.body.lesson==="EX2-1" && exam.body.answer==="提出した答案","wrong submitted case/answer");
    exam.resolve(reply({feedback:comment})); await wait(); ok(feedback().includes(comment.strength),"exam feedback");
    question(2); ok(grade()?.disabled || !grade(),"grading empty frozen answer");
    question(1); ok(feedback().includes(comment.strength), "feedback lost after paging");
    await visit("b2.html?mode=exam&case=EX2-1#q-1");
    ok(feedback().includes(comment.strength) && !storageContains(dummyCode),"archive/reload");
    result.textContent="PASS";
  } catch (error) {result.textContent="FAIL "+error.message;}
}

const folder=path.resolve(__dirname,"../written");
const browser=process.env.BROWSER_PATH || ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe","/usr/bin/chromium","/usr/bin/google-chrome"].find(fs.existsSync);
if (!browser) throw Error("Set BROWSER_PATH to a Chromium executable");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"db-written-ai-"));
try {
  for (const width of [390,1100]) {
    const harness=path.join(dir,"check.html");
    const url=pathToFileURL(folder+path.sep).href;
    const script="("+verify+")("+JSON.stringify(url)+","+width+")";
    fs.writeFileSync(harness,'<!doctype html><meta charset="utf-8"><pre id="result">WAIT</pre><iframe title="採点"></iframe><script>'+script.replace(/<\/script/gi,"<\\/script")+"</script>");
    const run=spawnSync(browser,["--headless","--disable-gpu","--disable-extensions","--allow-file-access-from-files","--disable-background-networking",
      "--host-resolver-rules=MAP * ~NOTFOUND","--no-first-run","--virtual-time-budget=35000","--user-data-dir="+path.join(dir,"profile-"+width),
      "--dump-dom",pathToFileURL(harness).href],{encoding:"utf8",windowsHide:true,timeout:90000,maxBuffer:8*1024*1024});
    const status=run.stdout?.match(/<pre id="result">([^<]*)<\/pre>/)?.[1];
    if(status!=="PASS")throw Error(width+"px: "+(status||run.error||run.status));
    console.log(width+"px: written grading flows passed");
  }
} finally {
  const real=fs.realpathSync(dir);
  if(path.dirname(real)===fs.realpathSync(os.tmpdir()) && path.basename(real).startsWith("db-written-ai-"))
    fs.rmSync(real,{recursive:true,force:true,maxRetries:5,retryDelay:150});
}
