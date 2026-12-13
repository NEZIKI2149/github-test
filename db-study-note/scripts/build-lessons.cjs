// Generate the public pages and navigation entries for the lessons built with case-lesson.js.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {createHash} = require("node:crypto");
const site = path.resolve(__dirname, "..");
const read = name => fs.readFileSync(path.join(site, name), "utf8");
const write = (name, content) => fs.writeFileSync(path.join(site, name), content);
const chapters = vm.runInNewContext(read("contents.js") + "\nchapters");
const escape = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const additions = [];
for (const file of fs.readdirSync(site).filter(f => /^unit-.*\.js$/.test(f))) {
  const source = read(file);
  const version = createHash("sha256").update(source.replaceAll("\r\n", "\n")).digest("hex").slice(0, 10);
  const lesson = vm.runInNewContext(source, {startCaseLesson: value => value});
  const [chapter, unit] = lesson.number.split("-").map(Number);
  const [title, , ref] = chapters[chapter - 1].units[unit - 1];
  const slug = file.slice(0, -3);
  const row = cells => "<tr>" + cells.map(s => "<td>" + escape(s) + "</td>").join("") + "</tr>";
  const table = "<table><caption>" + escape(lesson.source.caption) + "</caption><thead><tr>" +
    lesson.source.headers.map(h => '<th scope="col">' + escape(h) + "</th>").join("") + "</tr></thead><tbody>" +
    lesson.source.rows.map(row).join("\n") + "</tbody></table>";
  const base = read("group-ranking.html");
  let html = base.slice(0, base.indexOf('    <div class="page-heading">'))
    .replace(/<title>.*?<\/title>/, "<title>" + escape(lesson.number + " " + title) + "｜データベーススペシャリスト 科目A-2 学習ノート</title>")
    .replace(/<script defer src="group-ranking\.js[^"]*"><\/script>/, '<script defer src="case-lesson.js"></script>\n  <script defer src="' + file + '?v=' + version + '"></script>')
    .replace('data-unit="group-ranking"', 'data-unit="' + slug + '"');
  html += `    <div class="page-heading"><div class="kicker"><span class="rule"></span>第${chapter}章　${escape(chapters[chapter-1].name)}</div><h1>${lesson.number} ${escape(title)}</h1><p class="intro">${escape(lesson.intro)}</p></div>
    <div class="lesson-layout"><aside class="lesson-nav"><nav aria-label="単元の中の目次"><strong>この単元</strong><a href="#reading">本文と資料</a><a href="#lab">条件を変える例題</a><a href="#quiz">確認問題（4問）</a><a href="#review">復習と振り返り</a></nav></aside>
    <article class="lesson"><section id="reading"><h2>${escape(lesson.readingTitle)}</h2>
    <p>${escape(lesson.reading[0])}</p>${table}
    ${lesson.reading.slice(1).map(p => "<p>" + escape(p) + "</p>").join("\n")}
    ${lesson.extension ? '<details class="source-detail"><summary>' + escape(lesson.extension.title) + '</summary>' + lesson.extension.paragraphs.map(p => '<p>' + escape(p) + '</p>').join('\n') + '</details>' : ''}
    </section><section id="lab"><p class="section-type">操作例題</p><h2>${escape(lesson.labTitle)}</h2>
    <p>${escape(lesson.prompt)}</p><div class="lab-box"><fieldset class="lab-controls"><legend>試す条件</legend><div class="segments" id="case-choices"></div></fieldset>
    <div class="lab-output"><button id="case-reveal" class="secondary" type="button">予想した結果を確かめる</button><div id="case-output" hidden><h3 tabindex="-1" id="case-result-title">途中の判断と結果</h3><div id="case-table"></div><p class="observation" id="case-why"></p><button class="secondary" type="button" id="case-again">もう一度予想する</button></div></div></div></section>
    <section id="quiz"><p class="section-type">独自問題 · 四肢択一</p><h2>確認問題（4問）</h2><p>各問の条件を読み、ア〜エから一つ選んで「解答して解説を読む」を押してください。問3・4では資料や条件が変わります。</p><div id="quiz-controls"></div></section>
    <section id="review"><h2>復習と振り返り</h2><div id="review-controls"></div></section>`;
  if (ref || lesson.refs?.length) html += '<section class="references"><h2>関連する公式問題</h2><p>この単元の例題と確認問題は独自作成です。</p><div data-unit-sources></div></section>';
  if (unit === chapters[chapter-1].units.length && fs.existsSync(path.join(site, "chapter-"+chapter+"-check.html"))) html += '<p><a href="chapter-'+chapter+'-check.html">第'+chapter+'章の仕上げ問題へ</a></p>';
  write(slug + ".html", html + '</article></div></main><footer class="site-foot">データベーススペシャリスト試験　科目A-2 学習ノート</footer></body></html>\n');
  additions.push({number: lesson.number, name: title, slug, refs: lesson.refs || (ref ? [ref] : []),
    index: lesson.questions.map(q => [q.title, q.context])});
}
function insertBlock(file, anchor, lines) {
  let source = read(file).replace(/\/\/ Generated case lessons begin[\s\S]*?\/\/ Generated case lessons end\r?\n/g, "");
  if (!source.includes(anchor)) throw Error("Missing navigation anchor in "+file);
  write(file, source.replace(anchor, "// Generated case lessons begin\n" + lines + "\n// Generated case lessons end\n" + anchor));
}
insertBlock("common.js", "const lessonSlugs =", "publishedLessons.push(\n" + additions.map(({number,name,slug})=>"  "+JSON.stringify({number,name,slug})).join(",\n") +
  "\n);\npublishedLessons.sort((a, b) => a.number.localeCompare(b.number, 'en', {numeric:true}));");
insertBlock("study-catalog.js", "function makeNode(", additions.map(a => "lessonQuestionIndex[" + JSON.stringify(a.slug) + "] = " + JSON.stringify(a.index) + ";\nlessonReferences[" + JSON.stringify(a.slug) + "] = " + JSON.stringify(a.refs) + ";").join("\n"));
console.log("Built", additions.length, "case lessons.");
