// Exercise the published lesson interface with a disposable Chromium profile.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");
const {spawnSync} = require("node:child_process");
const {pathToFileURL} = require("node:url");
const site = path.resolve(__dirname, "..");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "db-case-check-"));
const browser = process.env.BROWSER_PATH || [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/chromium", "/usr/bin/google-chrome"
].find(fs.existsSync);
if (!browser) throw Error("Set BROWSER_PATH to a Chromium browser executable.");
const read = file => fs.readFileSync(path.join(site, file), "utf8");
const files = fs.readdirSync(site).filter(name => /^unit-.*\.js$/.test(name));
const cases = files.map(name => vm.runInNewContext(read(name), {startCaseLesson: value => value}));
const requested = process.argv.slice(2);
const selected = requested.length ? cases.filter(c => requested.includes(c.number)) : cases;
if (!selected.length || requested.length && selected.length !== requested.length) throw Error("Unknown or empty lesson selection.");

async function test(lessons, base, width) {
  const frame = document.querySelector("iframe");
  frame.style.width = width + "px";
  function visit(page) {
    return new Promise(resolve => {
      frame.onload = () => resolve(frame.contentDocument);
      frame.src = new URL(page, base);
    });
  }
  function assert(ok, message) { if (!ok) throw Error(message); }
  const marker = document.getElementById("result");
  try {
    for (const l of lessons) {
      const file = "unit-" + l.number + ".html";
      let d = await visit(file);
      const $ = id => d.getElementById(id);
      assert(d.querySelector("h1").textContent.startsWith(l.number), file);
      assert(d.documentElement.scrollWidth <= frame.clientWidth + 1, file + " page overflow");
      const radios = [...d.querySelectorAll("#case-choices input")];
      assert(radios.length === l.cases.length && radios.length >= 2, "switches " + file);
      for (const [i, radio] of radios.entries()) {
        radio.click();
        assert($("case-output").hidden, file + " answer leaked");
        $("case-reveal").click();
        assert(!$("case-output").hidden && $("case-table").querySelectorAll("tbody tr").length === l.cases[i].rows.length, file + " trace " + i);
        assert($("case-why").textContent === l.cases[i].why, file + " wrong trace");
        $("case-again").click();
      }
      for (const [i, q] of l.questions.entries()) {
        assert($("q-title").textContent === q.title, file + " question " + i);
        const answer = i === 0 ? (q.correct + 1) % 4 : q.correct;
        d.querySelector('#q-options input[value="' + answer + '"]').click();
        if (i === 1) {
          const order = [...d.querySelectorAll("#q-options input")].map(input => input.value).join();
          d = await visit(file + "?resume-test");
          if (!d.getElementById("quiz-resume").hidden) d.getElementById("resume-quiz").click();
          assert($("q-title").textContent === q.title && [...d.querySelectorAll("#q-options input")].map(input => input.value).join() === order &&
            d.querySelector("#q-options input:checked")?.value === String(answer), file + " resumed choice order");
        }
        $("grade").click();
        assert(!$("feedback").hidden && $("feedback").textContent.includes(q.why), file + " feedback");
        if (i === 0) {
          assert($("feedback").textContent.includes(q.hints[answer]), file + " distractor");
          $("feedback").querySelector("[data-review-question]").click();
        }
        $("next").click();
      }
      assert(!$("summary").hidden && $("question-results").children.length === 4, file + " score");
      const target = await visit("index.html?view=review");
      assert([...target.querySelectorAll("a")].some(a => a.href.includes(file) && a.href.includes("question=1")), file + " review link");
    }
    if (lessons.some(l => l.number === "2-3")) {
      const toc = await visit("index.html?chapter=2");
      const link = toc.querySelector("#chapter-2 a[href*='chapter-2-check.html']");
      assert(link, "chapter 2 entry");
      const exam = await visit(link.href);
      exam.getElementById("begin").click();
      exam.querySelectorAll("#choices input")[1].click();
      exam.getElementById("submit-open").click();
      exam.getElementById("finish").click();
      assert(exam.getElementById("score").textContent.includes("1 / 1"), "chapter 2 grade");
      assert(exam.querySelectorAll(".assess-refs a[href*='unit-2-']").length === 3, "chapter 2 review links");
    }
    if (lessons.some(l => l.number === "4-1")) {
      const key = "db-a2-study:unit-4-1:quiz";
      let d = await visit("index.html");
      const el = id => d.getElementById(id);
      const view = () => frame.contentWindow;
      const readState = () => JSON.parse(view().localStorage.getItem(key));
      const local = readState();
      const legacy = {v:1, signature:"12553697", queue:[0,1,2,3], at:2, view:"question",
        answers:[null,null,null,null], pending:{index:2,choice:3}};
      // A backup made just by opening an older lesson must not replace answers on this device.
      async function merge(record) {
        const file = {format:"db-a2-study-record", version:1, records:{[key]:JSON.stringify(record)}};
        const input = el("load-records");
        const transfer = new DataTransfer();
        transfer.items.add(new File([JSON.stringify(file)], "sample.json", {type:"application/json"}));
        input.files = transfer.files;
        await input.onchange({target:input});
        assert(!el("import-preview").hidden, "backup preview");
        d = await new Promise(resolve => {
          frame.onload = () => resolve(frame.contentDocument);
          el("apply-import").click();
        });
        el("close-tools").click();
      }
      await merge({...legacy, pending:null});
      assert(JSON.stringify(readState()) === JSON.stringify(local), "blank merge erased answers");
      await merge(legacy);
      const mixed = readState();
      assert(mixed.picks[2] === 3 && mixed.answers[2] === null && mixed.answers[0] === local.answers[0] &&
        mixed.orders[0].join() === local.orders[0].join(), "mixed quiz orders");
      assert(el("start-lesson").href.includes("unit-4-1.html?question=3"), "previous revision not resumable");
      d = await visit(el("start-lesson").href);
      assert(d.querySelector("#q-options input:checked")?.value === "3", "legacy pick");
      el("grade").click();
      assert(el("next").textContent === "結果を見る", "all answered after direct jump");
      el("next").click();
      d = await visit("unit-4-1.html?question=2#quiz");
      el("back-results").click();
      d = await new Promise(resolve => {
        frame.onload = () => resolve(frame.contentDocument);
        view().location.reload();
      });
      assert(!el("summary").hidden, "reload lost result view");
      d = await visit("index.html?chapter=1.5");
      assert(el("chapter-4"), "invalid chapter broke index");
      d = await visit(el("mock-link").href);
      el("begin").click();
      el("next").click();
      d = await visit(d.querySelector("#exam-run .assess-actions a").href);
      assert(el("resume-mock-exam")?.textContent.includes("問2"), "timed exam not resumable");
      d = await visit(el("resume-mock-exam").href);
      el("submit-open").click();
      const examKey = "db-a2-study:assessment:mock:v1";
      const attempt = JSON.parse(view().localStorage.getItem(examKey));
      view().localStorage.setItem(examKey, JSON.stringify({...attempt,id:"another-attempt",index:0}));
      view().dispatchEvent(new StorageEvent("storage",{key:examKey}));
      assert(el("submit-confirm").hidden, "stale submit confirmation");
    }
    marker.textContent = "PASS";
  } catch (e) { marker.textContent = "FAIL " + String(e); }
}

try {
  for (const width of [390, 1100]) {
    const harness = path.join(dir, "check.html");
    const script = "(" + test + ")(" + JSON.stringify(selected) + "," + JSON.stringify(pathToFileURL(site + path.sep).href) + "," + width + ")";
    fs.writeFileSync(harness, '<!doctype html><meta charset="utf-8"><pre id="result">WAIT</pre><iframe></iframe><script>' + script.replace(/<\/script/gi, "<\\/script") + "</script>");
    const result = spawnSync(browser, ["--headless","--disable-extensions","--disable-gpu","--no-first-run","--allow-file-access-from-files",
      "--virtual-time-budget=90000","--user-data-dir="+path.join(dir,"profile-"+width),"--dump-dom",pathToFileURL(harness).href],
      {encoding:"utf8",timeout:85000,windowsHide:true,maxBuffer:8*1024*1024});
    const status = result.stdout?.match(/<pre id="result">([^<]*)<\/pre>/)?.[1];
    if (status !== "PASS") throw Error(width + "px: " + (status || result.error || result.status));
    console.log(selected.length, "lesson flows passed at", width, "px");
  }
} finally {
  const real = fs.realpathSync(dir);
  if (path.dirname(real) === fs.realpathSync(os.tmpdir()) && path.basename(real).startsWith("db-case-check-")) {
    fs.rmSync(real, {recursive:true,force:true,maxRetries:3,retryDelay:150});
  }
}
