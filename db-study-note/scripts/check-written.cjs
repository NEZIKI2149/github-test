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
  function input(d,field,text) {field.value=text;field.dispatchEvent(new d.defaultView.Event("input",{bubbles:true}));}
  try {
    const root=await visit("index.html");
    ok(root.querySelectorAll('nav a[href^="written/"]').length===2,"A-2 entry points");
    for(const part of [1,2]) {
      const page="written/b"+part+".html";
      const units=cases.filter(c=>c.id.startsWith("B"+part+"-"));
      let d=await visit(page);
      ok(d.querySelectorAll(".unit").length===units.length,"unit count");
      for(const c of units) {
        trace=c.id;
        d=await visit(page+"?unit="+c.id);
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
      input(d,search,"一致しない語ZZZZ");ok(d.querySelectorAll(".unit").length===0,"empty search");
      const mocks=cases.filter(c=>c.id.startsWith("EX"+part+"-"));
      if(mocks.length) ok(d.querySelector('a[href*="mode=exam"]'),"exam entry");
    }
    result.textContent="PASS";
  } catch(e) {result.textContent="FAIL "+e.message;}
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
    console.log(width+"px: passed "+cases.filter(c=>c.id.startsWith("B")).length+" unit flows");
  }
} finally {
  const real=fs.realpathSync(dir);
  if(path.dirname(real)===fs.realpathSync(os.tmpdir()) && path.basename(real).startsWith("db-written-check-"))fs.rmSync(real,{recursive:true,force:true,maxRetries:4,retryDelay:150});
}
