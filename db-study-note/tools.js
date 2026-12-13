"use strict";

(() => {
  const prefix = "db-a2-study:";
  const themeKey = prefix + "theme";
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  function themeSetting() {
    try { return localStorage.getItem(themeKey) || "system"; } catch { return "system"; }
  }
  function applyTheme(value = themeSetting()) {
    document.documentElement.dataset.theme = (value === "dark" || (value === "system" && media.matches)) ? "dark" : "light";
  }
  applyTheme();
  media.addEventListener("change", () => applyTheme());
  window.addEventListener("storage", e => { if (!e.key || e.key === themeKey) applyTheme(); });

  function calculate(input) {
    const source = input.normalize("NFKC").replace(/\s+/g,"").replace(/[×]/g,"*").replace(/[÷]/g,"/").replace(/[−]/g,"-");
    if (!source || source.length > 220) throw new Error("計算式を1〜220文字で入力してください。");
    const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+*/-]/g) || [];
    if (tokens.join("") !== source) throw new Error("数値、四則演算、括弧を入力してください。");
    let i = 0;
    function value() {
      const t = tokens[i++];
      if (t === "-") return -value();
      if (t === "+") return value();
      if (t === "(") {
        const n = sum(); if (tokens[i++] !== ")") throw new Error("括弧を閉じてください。"); return n;
      }
      if (t === undefined || !/^[\d.]/.test(t)) throw new Error("演算子の前後と数値を確認してください。");
      return Number(t);
    }
    function product() {
      let n = value();
      while (tokens[i] === "*" || tokens[i] === "/") {
        const op = tokens[i++], b = value();
        if (op === "/" && b === 0) throw new Error("0で割ることはできません。");
        n = op === "*" ? n*b : n/b;
      }
      return n;
    }
    function sum() {
      let n = product();
      while (tokens[i] === "+" || tokens[i] === "-") {
        const op = tokens[i++], b = product(); n = op === "+" ? n+b : n-b;
      }
      return n;
    }
    const result = sum();
    if (i !== tokens.length) throw new Error("演算子と括弧を確認してください。");
    if (!Number.isFinite(result)) throw new Error("計算結果が大きすぎます。");
    return String(Number(result.toPrecision(14)));
  }
  const writtenId = /^(?:B1-(?:[12]-[1-3]|3-[12]|4-[1-3]|5-[12])|B2-[1-3]-[1-3])$/;
  const examSizes = {"EX1-1":8, "EX1-2":8, "EX1-3":8, "EX2-1":14, "EX2-2":16};
  function isPaper(id, subject) {
    return typeof id === "string" && Object.hasOwn(examSizes,id) && id.startsWith("EX" + subject[1] + "-");
  }
  function lessonSize(id) {
    return /^B1-(?:1-[123]|2-3)$/.test(id) ? 3 : 4;
  }
  function writtenKey(key) {
    const [namespace,id,kind,...extra] = key.split(":");
    if (namespace !== "db-written") return false;
    if (/^B[12]$/.test(id)) {
      if (!extra.length) return ["last","exam","previous"].includes(kind);
      return kind === "exam" && extra.length === 2 && extra[0] === "result" && isPaper(extra[1],id);
    }
    if (extra.length) return false;
    const graded = /^ai-q([1-9]\d*)$/.exec(kind);
    if (graded) {
      const number = Number(graded[1]);
      if (writtenId.test(id)) return number <= lessonSize(id);
      return Object.hasOwn(examSizes,id) && number <= examSizes[id];
    }
    if (writtenId.test(id)) return kind === "unit" || /^q[1-9]$/.test(kind) && Number(kind.slice(1)) <= lessonSize(id);
    return Object.hasOwn(examSizes,id) && /^q[1-9]\d?$/.test(kind) && Number(kind.slice(1)) <= examSizes[id];
  }
  const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const writerId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  function writtenAnswer(v) {
    return plain(v) && Object.entries(v).every(([k,x])=>{
      if (k === "answer") return typeof x === "string";
      if (k === "draftWriter") return typeof x === "string" && writerId.test(x);
      if (k === "otherDrafts") return plain(x) && Object.entries(x).every(([writer,answer])=>
        (writer === "earlier" || writerId.test(writer)) && typeof answer === "string");
      if (k === "checks") return Array.isArray(x) && x.every(b=>typeof b === "boolean");
      if (k === "checkLabels") return Array.isArray(x) && Array.isArray(v.checks) && x.length === v.checks.length &&
        x.every(label=>typeof label === "string" && label.trim());
      return ["mark","shown"].includes(k) && typeof x === "boolean";
    });
  }
  function validWritten(key,d) {
    const [,id,kind,,paper] = key.split(":");
    if (kind === "last") return writtenId.test(d.id) && d.id.startsWith(id+"-") && Number.isInteger(d.n) && d.n>=0 && d.n<lessonSize(d.id);
    if (kind === "unit") return Object.entries(d).every(([k,v])=>k==="memo"?typeof v==="string":["studied","mark"].includes(k)&&typeof v==="boolean");
    if (kind.startsWith("ai-q")) {
      const feedback = d.feedback;
      return Object.keys(d).every(k=>["answer","prompt","version","feedback","inputHash"].includes(k)) &&
        (d.inputHash === undefined || (typeof d.inputHash === "string" && /^[0-9a-f]{64}$/.test(d.inputHash))) &&
        typeof d.answer === "string" && d.answer.trim().length > 0 &&
        [...d.answer].length <= 1200 && typeof d.prompt === "string" && d.prompt.trim().length > 0 &&
        typeof d.version === "string" && /^[0-9a-f]{10}$/.test(d.version) && plain(feedback) &&
        Object.keys(feedback).length === 4 && ["正解相当","部分正解","要見直し","判定保留"].includes(feedback.grade) &&
        ["strength","missing","revision"].every(k => typeof feedback[k] === "string" && feedback[k].trim().length > 0 && feedback[k].length <= 700);
    }
    if (/^q/.test(kind)) return writtenAnswer(d);
    const ownCase = x => isPaper(x,id);
    const questionIndex = (c,n) => Number.isInteger(n) && n >= 0 && n < examSizes[c];
    const validAnswers = (c,rows) => plain(rows) && Object.entries(rows).every(([n,r]) =>
      /^(0|[1-9]\d*)$/.test(n) && questionIndex(c,Number(n)) && writtenAnswer(r));
    const positions = map => map === undefined || plain(map) && Object.entries(map).every(([c,n])=>ownCase(c) && questionIndex(c,n));
    const submitted = Number.isSafeInteger(d.submittedAt) && ["manual","timeout"].includes(d.reason);
    if (paper) return Number.isSafeInteger(d.startedAt) && submitted && validAnswers(paper,d.answers);
    const part = Number(id[1]);
    return ["choosing","running","submitted"].includes(d.status) && Number.isSafeInteger(d.startedAt)
      && d.deadline===d.startedAt+(part===1?90:120)*60000
      && (d.status !== "submitted" || submitted)
      && (d.active === undefined || d.active === "" || ownCase(d.active))
      && positions(d.positions) && positions(d.reviewPositions)
      && Array.isArray(d.selected) && d.selected.length<=(part===1?2:1) && d.selected.every(ownCase) && new Set(d.selected).size===d.selected.length
      && (d.status !== "running" || (d.selected.length === (part===1?2:1) && d.selected.includes(d.active)))
      && plain(d.answers) && Object.entries(d.answers).every(([c,questions])=>ownCase(c) && validAnswers(c,questions));
  }
  function ownedKey(key) {
    if (writtenKey(key)) return true;
    if (key === themeKey || key === monthlyReportKey || key === prefix + "assessment:chapter-2-check:v1" || key === prefix + "assessment:chapter-3:v1" || key === prefix + "assessment:mock:v1") return true;
    const parts = key.split(":");
    if (parts.length !== 3 || parts[0] !== "db-a2-study" || !publishedLessons.some(lesson => lesson.slug === parts[1])) return false;
    const question = parts[2].match(/^review-q([1-9]\d*)$/);
    if (question) return Number(question[1]) <= (lessonQuestionIndex[parts[1]]?.length || 0);
    if (parts[2] === "chapter-check") return parts[1] === "relational-graph-models";
    return ["studied", "review", "memo", "feedback", "quiz"].includes(parts[2]);
  }
  function collectRecords() {
    const entries = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && ownedKey(key)) entries[key] = localStorage.getItem(key);
    }
    return entries;
  }
  const option = x => x === null || Number.isInteger(x) && x >= 0 && x < 4;
  function validRecord(key, value) {
    if (typeof value !== "string") return false;
    if (key === themeKey) return ["light","dark","system"].includes(value);
    if (/:(studied|review|review-q\d+)$/.test(key)) return value === "1";
    if (key.endsWith(":memo")) return true;
    const data = JSON.parse(value);
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;
    if (writtenKey(key)) return validWritten(key,data);
    if (key === monthlyReportKey) return validMonthlyReport(data);
    if (key.endsWith(":feedback")) return Object.entries(data).every(([k,v])=>/^[0-4]$/.test(k) && typeof v === "string");
    if (key.endsWith(":chapter-check")) return validLessonAttempt(data, [4]);
    if (key.endsWith(":quiz")) {
      const questions = lessonQuestionIndex[key.split(":")[1]];
      return Boolean(questions) && validLessonAttempt(data, questions.map(() => 4));
    }
    const timed = key === prefix + "assessment:mock:v1";
    return data.version === 1 && typeof data.id === "string" && Number.isSafeInteger(data.started) && data.started > 0
      && data.deadline === (timed ? data.started + 40 * 60000 : 0) && (timed || data.finish !== "timeout")
      && Array.isArray(data.answers) && data.answers.length === (timed ? 25 : key === prefix + "assessment:chapter-2-check:v1" ? 1 : 6) && data.answers.every(option) && Array.isArray(data.flags) && data.flags.length === data.answers.length
      && data.flags.every(x=>typeof x === "boolean") && Number.isInteger(data.index) && data.index>=0 && data.index<data.answers.length
      && ["","manual","timeout"].includes(data.finish);
  }
  function parseRecords(text) {
    const file = JSON.parse(text);
    if (file?.format !== "db-a2-study-record" || file.version !== 1 || !file.records || typeof file.records !== "object" || Array.isArray(file.records))
      throw new Error("データベーススペシャリスト学習ノートの引き継ぎファイルを選んでください。");
    for (const [key,value] of Object.entries(file.records))
      if (!ownedKey(key) || !validRecord(key,value)) throw new Error("対応していない項目、または壊れた記録があります。");
    return file.records;
  }
  // The lesson stores four questions in one key. Merge answers (including pending picks)
  // with their display order, so a visit or a different question never erases local work.
  function mergeLesson(key, previous, incoming) {
    const slug = key.split(":")[1];
    const sizes = key.endsWith(":chapter-check") ? [4] : lessonQuestionIndex[slug].map(() => 4);
    let saved;
    try { saved = JSON.parse(previous); } catch { return incoming; }
    if (!validLessonAttempt(saved, sizes)) return incoming;
    const local = upgradeLessonAttempt(slug, saved, sizes);
    const next = upgradeLessonAttempt(slug, JSON.parse(incoming), sizes);
    const filled = (record, i) => record.answers[i] !== null || record.picks[i] !== null;
    if (!sizes.some((_, i) => filled(local, i))) return incoming;
    if (local.signature !== next.signature || !sizes.some((_, i) => filled(next, i))) return previous;
    for (let i = 0; i < sizes.length; i++) {
      if (filled(next, i) || !filled(local, i)) continue;
      next.answers[i] = local.answers[i];
      next.picks[i] = local.picks[i];
      next.orders[i] = local.orders[i];
    }
    return JSON.stringify(next);
  }
  const pendingRecords = () => typeof Written !== "undefined" ? Written.unsavedRecords() : [];
  function includePending(records, edits) {
    for (const [key,value] of edits) {
      if (value === null) delete records[key]; else records[key] = value;
    }
    return records;
  }
  function applyRecords(incoming, replace) {
    // Merge with the answers on screen, but roll back to the actual storage snapshot on failure.
    const stored = collectRecords(), changes = [];
    const previous = includePending({...stored}, pendingRecords());
    const desired = replace ? incoming : {...previous,...incoming};
    if (!replace) {
      for (const key of Object.keys(incoming)) {
        if (/^db-written:B[12]:exam$/.test(key) && previous[key]) {
          const imported = JSON.parse(incoming[key]);
          let local;
          try { local = JSON.parse(previous[key]); } catch { continue; }
          // A completed backup is history, never a replacement for an unsubmitted attempt.
          if (imported.status === "submitted" && ["running","choosing"].includes(local?.status)) {
            desired[key] = previous[key];
            for (const id of imported.selected) {
              const history = key + ":result:" + id;
              if (!incoming[history]) {
                const {startedAt,submittedAt,reason} = imported;
                desired[history] = JSON.stringify({startedAt,submittedAt,reason,answers:imported.answers[id] || {}});
              }
            }
          }
        } else if (previous[key] && writtenKey(key) && /:(?:unit|q[1-9]\d*)$/.test(key)) {
          let local;
          try { local = JSON.parse(previous[key]); } catch { continue; }
          if (!plain(local) || !validWritten(key,local)) continue;
          const imported = JSON.parse(incoming[key]);
          if (Object.hasOwn(imported,"answer") && imported.answer !== local.answer) {
            delete local.shown;
            delete local.checks;
            delete local.checkLabels;
            delete local.draftWriter;
          }
          // Legacy backups bind checks by their original position, even on a device with newer labels.
          if (Object.hasOwn(imported,"checks") && !Object.hasOwn(imported,"checkLabels")) delete local.checkLabels;
          const combined = {...local,...imported};
          if (local.otherDrafts && imported.otherDrafts)
            combined.otherDrafts = {...local.otherDrafts,...imported.otherDrafts};
          if (local.mark) combined.mark = true;
          if (local.studied) combined.studied = true;
          desired[key] = JSON.stringify(combined);
        } else if (previous[key] && /:(quiz|chapter-check)$/.test(key)) {
          desired[key] = mergeLesson(key, previous[key], incoming[key]);
        } else if (key.endsWith(":feedback") && previous[key]) {
          desired[key] = JSON.stringify({...JSON.parse(previous[key]),...JSON.parse(incoming[key])});
        }
      }
    }
    try {
      for (const key of new Set([...Object.keys(stored),...Object.keys(desired)])) {
        if (stored[key] === desired[key]) continue;
        if (desired[key] === undefined) localStorage.removeItem(key); else localStorage.setItem(key, desired[key]);
        changes.push(key);
      }
    } catch (error) {
      for (const key of changes.reverse()) {
        if (stored[key] === undefined) localStorage.removeItem(key); else localStorage.setItem(key, stored[key]);
      }
      throw error;
    }
  }
  function installTools() {
    const nav = document.querySelector("header nav");
    if (!nav) return;
    const trigger = makeNode("button","学習ツール","tool-trigger");
    trigger.type = "button"; trigger.setAttribute("aria-haspopup","dialog");
    nav.append(trigger);
    const dialog = makeNode("dialog",undefined,"tool-dialog");
    dialog.setAttribute("aria-labelledby","tool-title");
    dialog.innerHTML = '<div class="tool-heading"><h2 id="tool-title">学習ツール</h2><button type="button" class="secondary" id="close-tools">閉じる</button></div>' +
      '<label class="theme-control">画面の配色 <select id="theme-select"><option value="system">端末に合わせる</option><option value="light">明るい</option><option value="dark">暗い</option></select></label>' +
      '<button type="button" class="secondary" id="open-calc">電卓を開く</button>' +
      '<details class="source-detail" id="transfer"><summary>学習記録の引き継ぎ</summary><p>学習状態、単元・問題の復習登録、解答、AIの講評、メモ、感想の下書き、演習の記録と配色を移せます。</p>' +
      '<button type="button" class="secondary" id="save-records">記録を書き出す</button><label class="import-file">記録を読み込む<input type="file" id="load-records" accept=".json,application/json"></label>' +
      '<div id="import-preview" hidden><label>読み込み方法 <select id="import-mode"><option value="merge">現在の記録とまとめる</option><option value="replace">この教材の記録を置き換える</option></select></label><p id="import-description"></p><button type="button" class="primary" id="apply-import">読み込みを確定</button></div>' +
      '<p role="status" id="transfer-status"></p></details>';
    document.body.append(dialog);
    const id = key => document.getElementById(key);
    trigger.onclick = () => { id("theme-select").value = themeSetting(); dialog.showModal(); };
    id("close-tools").onclick = () => dialog.close();
    dialog.addEventListener("click",e=>{ if (e.target === dialog) { const b=dialog.getBoundingClientRect(); if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close(); } });
    id("theme-select").onchange = e => { applyTheme(e.target.value); try { localStorage.setItem(themeKey,e.target.value); } catch {} };
    id("save-records").onclick = () => {
      try {
        const pendingWrites = pendingRecords();
        let records;
        try { records = collectRecords(); }
        catch (error) { if (!pendingWrites.length) throw error; records = {}; }
        includePending(records, pendingWrites);
        const file = {format:"db-a2-study-record",version:1,records};
        const url = URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:"application/json"}));
        const now = new Date();
        const day = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
        const a = makeLink("",url); a.download = "db-study-" + day + ".json";
        document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000);
        id("transfer-status").textContent = pendingWrites.length
          ? "この画面で未保存の答案も含め、読み出せた記録を書き出しました。"
          : "引き継ぎファイルを書き出しました。";
      } catch { id("transfer-status").textContent = "記録を読み出せませんでした。ブラウザーの保存設定を確認してください。"; }
    };
    let pending, readNumber = 0;
    const describe = () => {
      id("import-description").textContent = id("import-mode").value === "replace" ?
        "ファイルにない学習記録は、この端末から削除されます。" :
        "学習済み・要復習の登録を合わせます。同じ単元のメモ、同じ問の答案・感想、同じ科目の進行中の演習、同じ大問の提出記録が両方にある場合は、ファイルの内容を使います。自己採点は対応する答案と一緒に移します。";
      if (id("import-mode").value === "merge" && Object.keys(pending || {}).some(key => /^db-written:B[12]:exam$/.test(key))) {
        id("import-description").textContent += " 科目Bの提出済み記録を読み込む場合、端末で進行中の演習を残します。";
      }
      if (id("import-mode").value === "merge" && Object.keys(pending || {}).some(key => /:(quiz|chapter-check)$/.test(key))) {
        id("import-description").textContent += " 科目A-2の単元の確認問題は問ごとにまとめ、未選択の問と互換性のない版は端末の解答を残します。";
      }
    };
    id("import-mode").onchange = describe;
    id("load-records").onchange = async e => {
      const file = e.target.files[0], ticket = ++readNumber;
      pending = null; id("import-preview").hidden = true; id("transfer-status").textContent = "";
      if (!file) return;
      try {
        if (file.size > 16*1024*1024) throw new Error("16MB以内の引き継ぎファイルを選んでください。");
        const records = parseRecords(await file.text());
        if (ticket !== readNumber) return;
        pending = records; id("import-preview").hidden = false; id("import-mode").value = "merge"; describe();
        id("transfer-status").textContent = Object.keys(records).length + "件の記録を読み込めます。";
      } catch(error) { if (ticket === readNumber) id("transfer-status").textContent = error instanceof SyntaxError ? "ファイルの形式を確認してください。" : error.message; }
    };
    id("apply-import").onclick = () => {
      if (!pending) return;
      try {
        applyRecords(pending,id("import-mode").value === "replace");
        pending = null; id("import-preview").hidden = true;
        try { sessionStorage.setItem(prefix + "import-message","1"); } catch {}
        location.reload();
      } catch { id("transfer-status").textContent = "記録を保存できませんでした。ブラウザーの空き容量と設定を確認してください。"; }
    };
    try {
      if (sessionStorage.getItem(prefix+"import-message")==="1") {
        sessionStorage.removeItem(prefix+"import-message"); id("transfer").open = true;
        id("transfer-status").textContent = "学習記録を読み込みました。"; trigger.click();
      }
    } catch {}
    const calc = makeNode("section",undefined,"calc-panel"); calc.hidden = true; calc.setAttribute("aria-label","電卓");
    calc.innerHTML = '<div class="tool-heading"><h2>電卓</h2><button type="button" class="secondary" id="close-calc">閉じる</button></div><form><label>計算式<input id="expression" placeholder="例：(12 + 8) ÷ 4" autocomplete="off" maxlength="220" enterkeyhint="done"></label><div class="calc-keys"></div><output id="calc-result" aria-live="polite"></output></form>';
    document.body.append(calc);
    const field = id("expression");
    for (const symbol of ["7","8","9","÷","4","5","6","×","1","2","3","−","0",".","=","+","(",")","⌫","AC"]) {
      const key = makeNode("button",symbol); key.type = symbol === "=" ? "submit" : "button";
      if (symbol === "⌫") key.setAttribute("aria-label","1文字消す");
      if (symbol === "AC") key.setAttribute("aria-label","すべて消す");
      if (symbol !== "=") key.onclick = () => {
        const start = field.selectionStart, end = field.selectionEnd;
        if (symbol === "AC") { field.value=""; id("calc-result").textContent=""; }
        else if (symbol === "⌫") field.setRangeText("",start===end?Math.max(0,start-1):start,end,"end");
        else if (field.value.length - (end-start) < 220) field.setRangeText(symbol,start,end,"end");
      };
      calc.querySelector(".calc-keys").append(key);
    }
    calc.querySelector("form").onsubmit = e => {
      e.preventDefault(); try { id("calc-result").textContent = "= " + calculate(field.value); }
      catch (error) { id("calc-result").textContent = error.message; }
    };
    id("open-calc").onclick = () => { dialog.close(); calc.hidden = false; field.focus(); };
    const closeCalc = () => { calc.hidden = true; trigger.focus(); };
    id("close-calc").onclick = closeCalc; calc.addEventListener("keydown", e=>{ if (e.key==="Escape") closeCalc(); });

    const unit = document.body.dataset.unit;
    const tocTarget = document.body.dataset.tocTarget || unit;
    for (const el of document.querySelectorAll("[data-unit-sources]")) el.replaceChildren(...(lessonReferences[unit] || []).map(officialLinks));
    if (tocTarget && new URLSearchParams(location.search).get("from") === "toc") {
      try {
        const stored = JSON.parse(sessionStorage.getItem(prefix+"toc-return"));
        const url = new URL(stored.url,location.href);
        const index = new URL("index.html", location.href);
        if (stored.target === tocTarget && url.origin === index.origin && [index.pathname, new URL("./", index).pathname].includes(url.pathname)) {
          url.searchParams.set("return","1");
          const back = nav.querySelector('a[href="index.html"]');
          if (back) { back.href = url.href; back.textContent = stored.label; }
          for (const link of document.querySelectorAll('.assess-actions a[href="index.html"]')) link.href = url.href;
        }
      } catch {}
    }
  }
  document.addEventListener("DOMContentLoaded", installTools);
})();

