// Validate the authored cases and generate the two independently linkable course entry pages.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");
const {gradingCase} = require("./build-grading-catalog.cjs");
// Before checks carried their criterion text, they referred to this published rubric by position.
const legacy = require("./written-legacy-rubrics.json").cases;
const folder = path.resolve(__dirname, "../written");
const read = name => fs.readFileSync(path.join(folder,name),"utf8").replace(/\r\n/g,"\n");
const versioned = file => file + "?v=" + crypto.createHash("sha256").update(read(file)).digest("hex").slice(0,10);
const files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(folder).filter(file=>/^(?:b[12]|exam)-[\w-]+\.js$/.test(file)).sort();
const cases = new Map();
const handReview = vm.runInNewContext(read("self-review.js") + "\nWrittenReview");
function insist(ok, label) { if (!ok) throw new Error(label); }
function reviewMetadata(c) {
  const {caseText, questions} = gradingCase(c);
  const prior = legacy[c.id];
  return {
    legacyVersion: prior?.version,
    questions: questions.map((q,i) => {
      const old = prior?.questions[i];
      const input = crypto.createHash("sha256").update(JSON.stringify([caseText,q])).digest("hex");
      return {input, sameLegacyInput:old?.input === input,
        legacyPositions:q.criteria.map(label=>old ? old.criteria.indexOf(label) : -1)};
    })
  };
}
for (const file of files) {
  insist(/^(?:b[12]|exam)-[\w-]+\.js$/.test(file), file);
  vm.runInNewContext(read(file), {registerWritten(c) {
    for (const [i, q] of c.questions.entries()) {
      const change = handReview[c.id + ":" + (i + 1)];
      if (change?.criteria) insist(change.criteria.length === q.criteria.length &&
        change.criteria.every(s => s === null || typeof s === "string" && s.trim()), "Invalid self-check " + c.id);
    }
    const id = c.id, lesson = /^B[12]-[1-9]\d*-[1-9]\d*$/.test(id);
    insist((lesson || /^EX[12]-[1-3]$/.test(id)) && !cases.has(id), "Invalid/duplicate " + id);
    insist(c.title && c.field && c.lead && c.materials?.length && c.questions?.length >= 3 && c.sources?.length, "Missing case content "+id);
    if (lesson) insist(c.reading?.length && c.example?.prompt && c.example.steps?.length, "Missing reading or worked example "+id);
    for (const m of c.materials) {
      insist(m.title && (m.text || m.code || m.rows?.length), "Empty material "+id);
      if (m.rows) insist(m.headers?.length && m.rows.every(r=>r.length===m.headers.length), "Invalid table "+id+" "+m.title);
    }
    for (const [i,q] of c.questions.entries()) {
      insist(q.title && q.prompt && q.model && q.why && q.criteria?.length && q.criteria.every(x=>typeof x==="string"&&x.trim()), "Missing question data "+id+" "+(i+1));
      if (q.limit) insist(Number.isInteger(q.limit) && [...q.model].length<=q.limit, "Answer exceeds limit: "+id+" "+(i+1)+" "+[...q.model].length+"/"+q.limit);
    }
    for (const s of c.sources) insist([4,5,6,7].includes(s.year) && [1,2].includes(s.part) && Number.isInteger(s.question) && s.question>=1 && s.question<=(s.part===1?3:2) && s.note, "Invalid reference "+id);
    cases.set(id,{file,part:Number(id.match(/\d/)[0]), review:reviewMetadata(c)});
  }},{filename:file});
}
// Explicit filenames build a reviewed cohort. An ordinary full build must contain the whole syllabus.
if (process.argv.length === 2) {
  const planned = {1:[3,3,2,3,2], 2:[3,3,3]};
  const expected = new Set();
  for (const [part, fields] of Object.entries(planned)) {
    fields.forEach((size, f) => {
      for (let unit = 1; unit <= size; unit++) expected.add("B"+part+"-"+(f+1)+"-"+unit);
    });
    for (let exam = 1; exam <= (part==="1"?3:2); exam++) expected.add("EX"+part+"-"+exam);
  }
  for (const id of expected) insist(cases.has(id), "Missing published case: "+id);
  for (const id of cases.keys()) insist(expected.has(id), "Unexpected case: "+id);
}
for(const part of [1,2]){
  const included = [...cases].filter(([,c])=>c.part===part);
  const scripts = [...new Set(included.map(([,c])=>c.file))];
  const subject="科目B-"+part;
  const script=file=>'<script defer src="'+versioned(file)+'"></script>';
  const reviews=Object.fromEntries(included.map(([id,c])=>[id,c.review]));
  const html='<!doctype html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#143f46">\n'+
    '<title>'+subject+' 学習目次｜データベーススペシャリスト</title>\n'+
    '<link rel="stylesheet" href="'+versioned("../style.css")+'"><link rel="stylesheet" href="'+versioned("../tools.css")+'"><link rel="stylesheet" href="'+versioned("written.css")+'"><link rel="stylesheet" href="'+versioned("../subject-nav.css")+'">\n'+
    '<script id="review-metadata" type="application/json">'+JSON.stringify(reviews)+'</script>\n'+
    '<script src="'+versioned("../tools.js")+'"></script>\n'+["../study-catalog.js","../common.js","self-review.js","rubrics.js","ai-grading.js","../subject-nav.js","written.js",...(included.some(([id])=>id.startsWith("EX"))?["timed.js"]:[]),...scripts].map(script).join("\n")+
    '\n</head><body data-subject="'+part+'"><a class="skip" href="#main">本文へ</a><header class="top"><div class="bar sheet">'+
    '<a class="brand" href="../index.html"><span class="db-mark" aria-hidden="true"><i></i></span><span>データベーススペシャリスト<small>記述式 学習ノート</small></span></a>'+
    '<nav class="subjects" aria-label="科目を選ぶ"><a href="../index.html">科目A-2</a><a href="b1.html"'+(part===1?' aria-current="true"':'')+'>科目B-1</a><a href="b2.html"'+(part===2?' aria-current="true"':'')+'>科目B-2</a></nav></div></header>'+
    '<main class="wrap sheet" id="main"><noscript>答案の入力・保存と目次の表示にはJavaScriptを有効にしてください。</noscript><p id="save-notice" class="observation" role="status" hidden></p><div id="app"></div></main>'+
    '<footer class="wrap sheet written-footer">データベーススペシャリスト試験　'+subject+'</footer></body></html>\n';
  fs.writeFileSync(path.join(folder,"b"+part+".html"),html);
  console.log(subject, included.length, "cases in",scripts.length,"files");
}
