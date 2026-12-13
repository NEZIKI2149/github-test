// Exercise course navigation and written drafts in disposable Chromium profiles.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const {spawnSync} = require("node:child_process");
const {pathToFileURL} = require("node:url");
const site = path.resolve(__dirname,"..");
const browser = process.env.BROWSER_PATH || ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe","/usr/bin/chromium","/usr/bin/google-chrome"].find(fs.existsSync);
if (!browser) throw Error("Set BROWSER_PATH to a Chromium executable");
const cases = [];
for (const part of [1,2]) {
  const html = fs.readFileSync(path.join(site,"written/b"+part+".html"),"utf8");
  for (const match of html.matchAll(/src="((?:b[12]|exam)-[\w-]+\.js)\?/g))
    vm.runInNewContext(fs.readFileSync(path.join(site,"written",match[1]),"utf8"),{registerWritten:c=>cases.push(c)});
}
async function check(base,width,cases) {
  const frame=document.querySelector("iframe"), result=document.getElementById("result");
  frame.style.width=width+"px"; frame.style.height="740px";
  let trace="";
  function ok(v,why) {if(!v) throw Error(trace+" "+why);}
  async function visit(s) {
    return new Promise(resolve=>{frame.onload=()=>resolve(frame.contentDocument); frame.src=new URL(s,base);});
  }
  function checkSubjectNav(d, current) {
    const links = [...d.querySelectorAll(".subject-switch a")];
    ok(d.querySelectorAll('nav[aria-label="科目を選ぶ"]').length === 1, "duplicate or missing subjects");
    ok(links.map(a=>a.textContent).join("/") === "A-2/B-1/B-2", "subject order");
    ok(links.filter(a=>a.getAttribute("aria-current")==="page").map(a=>a.textContent).join() === current, "current subject");
    d.defaultView.scrollTo(0, 240);
    ok(links.every(a=>a.getBoundingClientRect().top===0 && a.getBoundingClientRect().height>=44), "subject switch scrolled away");
    d.defaultView.scrollTo(0, 0);
  }
  function input(d,field,text) {field.value=text;field.dispatchEvent(new d.defaultView.Event("input",{bubbles:true}));}
  async function checkSharedDraft(url, key) {
    result.textContent="WAIT "+trace+" load";
    const d=await visit(url), first=d.querySelector(".draft");
    input(d,first,"初稿");
    const peer=document.createElement("iframe");
    const loaded=new Promise(resolve=>{peer.onload=resolve;});
    peer.src=new URL(url,base);
    document.body.append(peer);
    await loaded;
    const win=peer.contentWindow, other=peer.contentDocument, second=other.querySelector(".draft");
    function fromFirst(text) {
      result.textContent="WAIT "+trace+" "+text;
      return new Promise(resolve=>{
        function changed(e) {
          if(e.key===key) {win.removeEventListener("storage",changed);resolve();}
        }
        win.addEventListener("storage",changed);
        input(d,first,text);
      });
    }
    try {
      await fromFirst("受信した更新");
      ok(second.value==="受信した更新","idle page ignored another tab");
      second.setSelectionRange(2,2);
      second.dispatchEvent(new win.CompositionEvent("compositionstart"));
      await fromFirst("別タブで完成した根拠");
      ok(second.value==="受信した更新" && second.selectionStart===2,"composition or cursor changed");
      input(other,second,"変換中に書いた別解");
      second.dispatchEvent(new win.CompositionEvent("compositionend"));
      const reloaded=await new Promise(resolve=>{
        frame.onload=()=>resolve(frame.contentDocument);
        frame.contentWindow.location.reload();
      });
      ok(reloaded.querySelector(".draft").value==="変換中に書いた別解","active answer lost");
      ok(reloaded.querySelector(".answer-block textarea[readonly]")?.value==="別タブで完成した根拠","concurrent draft lost");
      const restoredWindow=frame.contentWindow;
      restoredWindow.dispatchEvent(new restoredWindow.PageTransitionEvent("pageshow",{persisted:true}));
      reloaded.querySelector(".draft").value="履歴に残った古い値";
      await new Promise(resolve=>setTimeout(resolve,10));
      ok(reloaded.querySelector(".draft").value==="変換中に書いた別解","browser history restored an obsolete draft");
      return reloaded;
    } finally {peer.remove();}
  }
  try {
    const root=await visit("index.html");
    checkSubjectNav(root, "A-2");
    ok(root.querySelectorAll('nav a[href^="written/"]').length===2,"A-2 entry points");
    for(const part of [1,2]) {
      const page="written/b"+part+".html";
      const units=cases.filter(c=>c.id.startsWith("B"+part+"-"));
      let d=await visit(page);
      checkSubjectNav(d, "B-"+part);
      ok(d.querySelectorAll(".unit").length===units.length,"unit count");
      for(const c of units) {
        trace=c.id;
        d=await visit(page+"?unit="+c.id);
        ok(!d.querySelector(".subject-switch") && d.querySelector("header .subjects"), "lesson subject navigation");
        ok(d.getElementById("page-title").textContent.includes(c.title),"heading");
        ok(d.documentElement.scrollWidth<=frame.clientWidth+1,"horizontal overflow");
        ok(d.querySelectorAll(".case-docs article").length===c.materials.length,"materials");
        ok(!d.querySelector(".worked").open,"worked-example leak"); d.querySelector(".worked summary").click();
        for(const [n,q] of c.questions.entries()) {
          d.querySelectorAll(".question-pager button")[n].click();
          ok(d.querySelector("#answer h2").textContent.includes(q.title),"wrong question "+n);
          const edit=d.querySelector(".draft"), show=d.querySelector("#answer .primary");
          ok(show.disabled && d.querySelector(".self-check").hidden,"early solution");
          if (q.limit) {input(d,edit,"あ".repeat(q.limit+1));ok(show.disabled && d.querySelector(".over-limit"),"limit");}
          input(d,edit,q.model);ok(!show.disabled,"valid draft");
          show.click();
          ok(d.querySelector(".model").textContent===q.model && d.querySelector(".evidence").textContent===q.why,"solution/citation");
          const checks=d.querySelectorAll(".self-check input");
          ok(checks.length===q.criteria.length,"criteria"); checks[0].click();
          if(n===1) {
            d.querySelector("#answer .case-controls input").click();
            d=await visit(page+"?unit="+c.id+"&recheck=1#q-2");
            ok(d.querySelector(".draft").value===q.model && !d.querySelector(".self-check").hidden && d.querySelector(".self-check input").checked,"resume answers/checks");
          }
        }
        const memo=d.querySelector(".note-input");input(d,memo,"次回の根拠\n二行目");
        const controls=[...d.querySelectorAll(".case-controls")].at(-1).querySelectorAll("input"); controls[0].click();
        d=await visit(page+"?view=review");
        const back=[...d.querySelectorAll(".review-jump")].find(a=>a.href.includes(c.id)&&a.hash==="#q-2");
        ok(back && d.body.textContent.includes("次回の根拠"),"review/bookmark");
        d=await visit(back.href);ok(d.querySelector("#answer h2").textContent.includes(c.questions[1].title),"direct question");
      }
      d=await visit(page);const search=d.querySelector('input[type="search"]');
      input(d,search,units[0].id.replaceAll("-","−"));ok(d.querySelectorAll(".unit").length===1,"minus search");
      const ref=units[0].sources[0];
      input(d,search,"Ｒ"+ref.year+" 午後"+(ref.part===1?"Ⅰ":"Ⅱ")+" 問"+ref.question);
      const expected=units.filter(c=>c.sources.some(s=>s.year===ref.year && s.part===ref.part && s.question===ref.question));
      ok(d.querySelectorAll(".unit").length===expected.length,"year, paper and question must match one source");
      input(d,search,"一致しない語ZZZZ");ok(d.querySelectorAll(".unit").length===0,"empty search");
      d.querySelector(".written-contents button").click();
      ok(!search.value && d.querySelectorAll(".unit").length===units.length,"cannot clear empty search");
      const mocks=cases.filter(c=>c.id.startsWith("EX"+part+"-"));
      if(mocks.length) ok(d.querySelector('a[href*="mode=exam"]'),"exam entry");
      d=await visit(page+"?view=review&search="+encodeURIComponent("次回 根拠"));
      checkSubjectNav(d, "B-"+part);
      ok(d.querySelectorAll(".unit").length===units.length,"review notes not searchable");
      d=await visit(page+"?unit="+units[0].id+"#q-2");
      const q=units[0].questions[1], win=frame.contentWindow;
      const savedSet=win.Storage.prototype.setItem;
      win.Storage.prototype.setItem=()=>{throw new win.DOMException("full","QuotaExceededError");};
      input(d,d.querySelector(".draft"),"一時保存の答案");
      d.querySelectorAll(".question-pager button")[0].click();
      ok(d.querySelector(".draft").value===units[0].questions[0].model,"quota failure hid earlier saved answer");
      d.querySelectorAll(".question-pager button")[1].click();
      ok(d.querySelector(".draft").value==="一時保存の答案" && !d.querySelector("#save-notice").hidden,"quota failure lost current draft");
      win.Storage.prototype.setItem=savedSet;
      input(d,d.querySelector(".draft"),q.model);
    }
    trace="Shared lesson draft";
    await checkSharedDraft("written/b1.html?unit=B1-1-1#q-1","db-written:B1-1-1:q1");
    trace="Shared timed draft";
    const examUrl="written/b2.html?mode=exam", timerKey="db-written:B2:exam";
    const setup=await visit(examUrl);
    ok(!setup.querySelector(".subject-switch") && setup.querySelector("header .subjects"), "exam subject navigation");
    const now=Date.now();
    setup.defaultView.localStorage.setItem(timerKey,JSON.stringify({status:"running",startedAt:now,deadline:now+7200000,
      selected:["EX2-1"],active:"EX2-1",positions:{},answers:{}}));
    const exam=await checkSharedDraft(examUrl,timerKey);
    for(const label of ["提出内容を確認する","答案を提出する"])
      [...exam.querySelectorAll("button")].find(b=>b.textContent===label).click();
    ok(exam.querySelector(".learner-answer")?.textContent==="変換中に書いた別解","wrong official answer");
    ok(!exam.querySelector(".draft") && exam.querySelector(".answer-block textarea[readonly]")?.value==="別タブで完成した根拠","submitted alternate is editable or missing");
    result.textContent="PASS";
  } catch(e) {result.textContent="FAIL "+trace+" "+e.message+" "+(e.stack||"").split("\n")[1];}
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"db-written-check-"));
try {
  for (const width of [390,1100]) {
    const harness=path.join(dir,"check.html");
    const script="("+check+")("+JSON.stringify(pathToFileURL(site+path.sep).href)+","+width+","+JSON.stringify(cases)+")";
    fs.writeFileSync(harness,'<!doctype html><meta charset="utf-8"><pre id="result">WAIT</pre><iframe></iframe><script>'+script.replace(/<\/script/gi,"<\\/script")+"</script>");
    const run=spawnSync(browser,["--headless","--disable-extensions","--disable-gpu","--no-first-run","--allow-file-access-from-files","--virtual-time-budget=250000","--user-data-dir="+path.join(dir,"profile"+width),"--dump-dom",pathToFileURL(harness).href],{encoding:"utf8",timeout:120000,windowsHide:true,maxBuffer:12*1024*1024});
    const outcome=run.stdout?.match(/<pre id="result">([^<]*)<\/pre>/)?.[1];
    if(outcome!=="PASS")throw Error(width+"px "+(outcome||run.error||run.status));
    console.log(width+"px: passed "+cases.filter(c=>c.id.startsWith("B")).length+" unit flows and shared lesson/exam drafts");
  }
} finally {
  const real=fs.realpathSync(dir);
  if(path.dirname(real)===fs.realpathSync(os.tmpdir()) && path.basename(real).startsWith("db-written-check-"))fs.rmSync(real,{recursive:true,force:true,maxRetries:4,retryDelay:150});
}
