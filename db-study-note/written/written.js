"use strict";

const Written = (() => {
  const registry = new Map();
  const part = Number(document.body.dataset.subject);
  const section = "B" + part;
  const subject = "科目B-" + part;
  const query = new URLSearchParams(location.search);
  const memory = new Map();
  const unsaved = new Set();
  const draftWriter = crypto.randomUUID();
  let syncOpenDraft;
  window.addEventListener("storage", event => syncOpenDraft?.(event));
  // Browsers may restore a textarea from history after the pageshow event.
  window.addEventListener("pageshow", () => setTimeout(()=>syncOpenDraft?.(undefined,true),0));
  window.addEventListener("focus", () => syncOpenDraft?.());
  document.addEventListener("visibilitychange", () => {if (!document.hidden) syncOpenDraft?.();});
  const app = () => document.getElementById("app");
  const el = (tag, text, cls) => makeNode(tag, text, cls);
  function link(text, href, cls) {
    const a = el("a", text, cls);
    a.href = href;
    return a;
  }
  function button(text, action, cls = "secondary") {
    const b = el("button", text, cls);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }
  function failStorage() {
    const p = document.getElementById("save-notice");
    p.textContent = "このブラウザでは学習記録を保存できません。ページを移る前に答案を控えてください。";
    p.hidden = false;
  }
  function get(key) {
    let raw = memory.get(key);
    if (!unsaved.has(key)) {
      try {
        raw = localStorage.getItem("db-written:" + key);
        memory.set(key, raw);
      }
      catch { failStorage(); }
    }
    if (raw) {
      try { const data = JSON.parse(raw); if (data && typeof data === "object" && !Array.isArray(data)) return data; } catch {}
    }
    return {};
  }
  function store(key, raw) {
    memory.set(key, raw);
    try {
      if (raw === null) localStorage.removeItem("db-written:" + key);
      else localStorage.setItem("db-written:" + key, raw);
      unsaved.delete(key);
    } catch { unsaved.add(key); failStorage(); }
  }
  const unsavedRecords = () => [...unsaved].map(key => ["db-written:" + key, memory.get(key)]);
  const put = (key, data) => store(key, JSON.stringify(data));
  const remove = key => store(key, null);
  function patch(key, delta) { put(key, {...get(key), ...delta}); }
  const unitKey = id => id + ":unit";
  const qKey = (id, n) => id + ":q" + (n + 1);
  function path(changes, fragment = "") {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(changes)) if (value) params.set(key, value);
    return "b" + part + ".html" + (params.size ? "?" + params.toString() : "") + fragment;
  }
  function home() {
    const field = query.get("unit")?.split("-")[1] || query.get("field");
    return path({view:query.get("view"), search:query.get("search"), filter:query.get("filter"), field});
  }
  function backLink(label, cls) {
    const a = link(label, home(), cls);
    function setTarget() {
      const id = query.get("unit") || query.get("case");
      const question = query.get("view") === "review" ? /^#q-(\d+)$/.exec(location.hash)?.[1] : "";
      a.href = home() + "#" + (id ? "entry-" + id + (question ? "-q" + question : "") : "entry-exam");
    }
    setTarget();
    a.addEventListener("click", setTarget);
    return a;
  }
  function lessonUrl(id, n) {
    const params = new URLSearchParams(home().split("?")[1] || "");
    params.set("unit", id);
    return "b"+part+".html?"+params + (n === undefined ? "" : "#q-" + (n+1));
  }
  function heading(label, title, lead) {
    const box = el("div", undefined, "written-heading");
    box.append(el("p", label, "kicker"));
    const h = el("h1", title);
    h.id = "page-title";
    box.append(h);
    if (lead) box.append(el("p", lead, "intro"));
    document.title = title + "｜" + subject + " 学習ノート";
    return box;
  }
  function check(text, value, update) {
    const label = el("label");
    const input = el("input");
    input.type = "checkbox";
    input.checked = Boolean(value);
    input.addEventListener("change", () => update(input.checked));
    label.append(input, document.createTextNode(text));
    return label;
  }
  function materials(c) {
    const box = el("section", undefined, "case-docs");
    box.id = "materials";
    box.setAttribute("aria-label", "事例資料");
    const title = el("h2", "事例資料");
    title.tabIndex = -1;
    box.append(title);
    for (const m of c.materials) {
      const item = el("article");
      item.append(el("h3", m.title));
      if (m.text) item.append(el("p", m.text, "material-text"));
      if (m.headers) {
        const scroll = el("div", undefined, "table-scroll");
        scroll.tabIndex = 0;
        scroll.setAttribute("role", "region");
        scroll.setAttribute("aria-label", m.title + "の表");
        const t = el("table"), row = el("tr"), th = el("thead"), tb = el("tbody");
        for (const title of m.headers) { const cell = el("th", title); cell.scope = "col"; row.append(cell); }
        th.append(row);
        for (const values of m.rows) {
          const r = el("tr");
          for (const v of values) r.append(el("td", String(v)));
          tb.append(r);
        }
        t.append(th, tb); scroll.append(t); item.append(scroll);
      }
      if (m.code) {const pre = el("pre"); pre.append(el("code", m.code)); item.append(pre);}
      box.append(item);
    }
    box.append(jumpLink("設問へ戻る", "answer"));
    return box;
  }
  function jumpTo(id) {
    const panel = document.getElementById(id);
    if (!panel) return;
    panel.querySelector("h2")?.focus({preventScroll:true});
    panel.scrollIntoView({block:"start"});
  }
  function jumpLink(text, id) {
    const jump = link(text, "#" + id, "mobile-jump");
    jump.onclick = event => {event.preventDefault(); jumpTo(id);};
    return jump;
  }
  function sources(c) {
    const paths = {4:"gmcbt80000008smf-att/2022r04a",5:"ps6vr70000010d6y-att/2023r05a",6:"m42obm000000afqx-att/2024r06a",7:"nl10bi0000009lh8-att/2025r07a"};
    const firstPages = {4:[[6,13,20],[7,22]],5:[[7,13,20],[7,20]],6:[[7,14,20],[6,20]],7:[[6,12,18],[7,20]]};
    const answerPages = {5:[[1,3,4],[1,3]],6:[[1,2,3],[1,3]],7:[[1,3,4],[1,2]]};
    const panel = el("details", undefined, "official");
    panel.append(el("summary", "参考にした公式過去問"));
    for (const s of c.sources) {
      const base = "https://www.ipa.go.jp/shiken/mondai-kaiotu/" + paths[s.year] + "_db_pm"+s.part+"_";
      const group = el("div");
      group.append(el("strong","令和"+s.year+"年度 秋期 午後"+(s.part===1?"Ⅰ":"Ⅱ")+" 問"+s.question),el("p",s.note));
      const links = el("div", undefined, "official-links");
      const page=firstPages[s.year][s.part-1][s.question-1];
      const answerPage=answerPages[s.year]?.[s.part-1][s.question-1];
      links.append(link("問題冊子（問"+s.question+"）",base+"qs.pdf#page="+page),link("解答例",base+"ans.pdf"+(answerPage?"#page="+answerPage:"")),link("採点講評",base+"cmnt.pdf"));
      group.append(links); panel.append(group);
    }
    return panel;
  }
  function answers(c, options) {
    const panel = el("section", undefined, "answer-block");
    panel.id = "answer";
    let n = Number.isInteger(options.start) && c.questions[options.start] ? options.start : 0;
    function draw(focus = false) {
      const q = c.questions[n], data = options.read(n) || {};
      const {condition, note, criteria} = WrittenRubrics.review(c, n);
      const result = options.mode === "result", practice = options.mode === "lesson";
      syncOpenDraft = null;
      panel.replaceChildren();
      const title = el("h2","問"+(n+1)+"　"+q.title);
      title.tabIndex = -1;
      const pager = el("nav", undefined, "question-pager");
      pager.setAttribute("aria-label","設問を選ぶ");
      function go(i) {
        n=i;
        if (practice) history.replaceState(null,"",lessonUrl(c.id,n));
        options.onQuestion?.(n);
        draw(true);
      }
      for (const [i] of c.questions.entries()) {
        const b = button(String(i+1),()=>go(i));
        const state = options.read(i) || {};
        setQuestionStatus(b, i, state.answer);
        if (i === n) b.setAttribute("aria-current","step");
        pager.append(b);
      }
      panel.append(title, pager, el("p",q.prompt,"prompt"));
      if (condition) panel.append(el("p", condition, "prompt"));
      panel.append(jumpLink("事例資料へ","materials"));
      function setQuestionStatus(b, i, value) {
        const filled = Boolean(value?.trim());
        b.toggleAttribute("data-filled",filled);
        b.setAttribute("aria-label","問"+(i+1)+" "+c.questions[i].title+" "+(filled?"記入済み":"未記入"));
      }
      let shown = result || practice && Boolean(data.shown);
      const feedback = el("section",undefined,"self-check");
      const copies = el("details",undefined,"worked");
      let previousCopies;
      function showCopies(record) {
        const texts = [...new Set(Object.values(record?.otherDrafts || {}))]
          .filter(value => typeof value === "string" && value && value !== record?.answer);
        const signature = JSON.stringify(texts);
        if (signature === previousCopies) return;
        previousCopies = signature;
        copies.hidden = !texts.length;
        copies.replaceChildren(el("summary","別のタブで書いた答案の控え（"+texts.length+"件）"));
        if (!texts.length) return;
        copies.append(el("p",result ? "同じ問を同時に編集したときの控えです。上の「提出した答案」が採点対象です。" :
          "同じ問を別のタブでも編集したため、元の文章を保存しました。使いたい部分を答案欄にコピーできます。"));
        texts.forEach((text, i) => {
          const copy = el("textarea",undefined,"note-input");
          copy.readOnly = true;
          copy.setAttribute("aria-label","答案の控え"+(i+1));
          copy.value = text;
          copies.append(copy);
        });
      }
      showCopies(data);
      let answerField, ai;
      function fillFeedback() {
        const record = options.read(n) || {};
        const restored = WrittenRubrics.checks(c, n, record);
        feedback.replaceChildren(el("h3","解答例"),el("p",q.model,"model"),el("h3","資料から判断する根拠"),el("p",q.why,"evidence"));
        if (note) feedback.append(el("p",note,"review-note"));
        feedback.append(el("h3","自分の答案と照合する"));
        if (Array.isArray(record.checks) && record.checks.filter(Boolean).length > restored.filter(Boolean).length)
          feedback.append(el("p","照合観点が更新されました。変更された項目は、保存した答案でもう一度確認してください。","muted"));
        const summary = el("p",undefined,"muted");
        summary.setAttribute("role","status");
        function tally() { summary.textContent = WrittenRubrics.checks(c,n,options.read(n)||{}).filter(Boolean).length+" / "+criteria.length+" 観点を満たした"; }
        for (const [i,text] of criteria.entries()) feedback.append(check(text,restored[i],v=>{
          const checks = WrittenRubrics.checks(c,n,options.read(n)||{});
          checks[i]=v; options.patch(n,{checks,checkLabels:criteria}); tally();
        }));
        tally(); feedback.append(summary);
      }
      const markKey = qKey(c.id,n);
      const reviewMark = check("この問を要復習にする",get(markKey).mark,v=>patch(markKey,{mark:v}));
      function refreshStatus(event) {
        if (!panel.isConnected) return;
        if (!event?.key || event.key === "db-written:" + markKey)
          reviewMark.querySelector("input").checked = Boolean(get(markKey).mark);
        if (event?.key && !event.key.startsWith("db-written:"+c.id+":q") &&
            event.key !== "db-written:"+options.examKey) return;
        for (const [i,b] of [...pager.children].entries()) {
          if (i !== n) setQuestionStatus(b,i,options.read(i)?.answer);
        }
      }
      if (result) {
        panel.append(el("h3","提出した答案"),el("p",data.answer?.trim() ? data.answer : "未記入","learner-answer"));
        panel.append(copies);
      } else {
        const label = el("label", q.limit ? "あなたの答案（"+q.limit+"字以内）" : "あなたの答案");
        const input = el("textarea",undefined,"draft");
        answerField = input;
        input.id="written-answer"; label.htmlFor=input.id;
        input.value=data.answer || "";
        let displayed = input.value, composing = false;
        const checkState = record => JSON.stringify([record.shown,record.checks,record.checkLabels]);
        let lastCheck = checkState(data);
        const storageKey = "db-written:"+(options.examKey || qKey(c.id,n));
        const count = el("p",undefined,"char-count");
        count.id="char-count"; input.setAttribute("aria-describedby","char-count");
        const reveal = practice ? button("解答例と照合する",()=>{
          options.patch(n,{shown:true}); shown=true; feedback.hidden=false; fillFeedback(); reveal.hidden=true;
          const title=feedback.querySelector("h3");
          title.tabIndex=-1;
          title.focus();
        },"primary") : null;
        function updateCount() {
          const size=[...input.value].length;
          const over = Boolean(q.limit && size > q.limit);
          count.textContent=size+"字"+(q.limit?" / "+q.limit+"字":"")+(over?"　字数を超えています":"");
          count.classList.toggle("over-limit",over);
          if (reveal) reveal.disabled=!input.value.trim() || over;
        }
        function refreshDraft(record) {
          showCopies(record);
          lastCheck = checkState(record);
          if (practice) {
            shown = Boolean(record?.shown);
            feedback.hidden = !shown;
            reveal.hidden = shown;
            if (shown) fillFeedback();
          }
          updateCount();
          ai?.refresh();
          setQuestionStatus(pager.children[n],n,input.value);
        }
        input.addEventListener("input",()=>{
          if (!input.isConnected) return;
          const latest = options.read(n) || {};
          const update = {answer:input.value};
          update.draftWriter = draftWriter;
          if (latest.answer && latest.answer !== displayed && latest.answer !== input.value) {
            update.otherDrafts = {...latest.otherDrafts,[latest.draftWriter || "earlier"]:latest.answer};
          }
          if (practice) {update.shown=false; update.checks=[]; update.checkLabels=[];}
          options.patch(n,update);
          displayed = input.value;
          refreshDraft({...latest,...update});
        });
        syncOpenDraft = (event, afterHistoryRestore = false) => {
          refreshStatus(event);
          if (!input.isConnected || composing || (!afterHistoryRestore && input.value !== displayed)) return;
          if (event?.key != null && event.key !== storageKey) return;
          const latest = options.read(n) || {};
          showCopies(latest);
          const value = latest.answer || "";
          if (value === displayed && input.value === value) {
            if (practice && lastCheck !== checkState(latest)) refreshDraft(latest);
            return;
          }
          // Leave a focused author's caret alone. Their next edit retains both branches.
          if (event && document.hasFocus() && document.activeElement === input) return;
          const from = input.selectionStart, to = input.selectionEnd;
          const atEnd = from === displayed.length && to === from;
          input.value = displayed = value;
          input.setSelectionRange(atEnd ? value.length : from, atEnd ? value.length : to);
          refreshDraft(latest);
        };
        input.addEventListener("compositionstart",()=>{composing=true;});
        input.addEventListener("compositionend",()=>{composing=false;});
        input.addEventListener("blur",()=>syncOpenDraft?.());
        updateCount(); panel.append(label,input,count,copies);
        if (reveal) {reveal.hidden=shown; panel.append(reveal);}
      }
      if (result || practice) {
        if (typeof WrittenAI !== "undefined") {
          const index = n;
          ai = WrittenAI.create({
            c,index,mode:options.mode,
            answer:()=>answerField ? answerField.value : (data.answer || ""),
            storedAnswer:()=>options.read(index)?.answer || ""
          });
          panel.append(ai.root);
        } else panel.append(el("p","AI採点を読み込めませんでした。再読み込みすると、もう一度試せます。","muted"));
        if (shown) fillFeedback();
        feedback.hidden=!shown;
        panel.append(feedback);
      }
      if (practice || result) {
        const marks=el("div",undefined,"case-controls");
        marks.append(reviewMark);
        if (result) syncOpenDraft = refreshStatus;
        panel.append(marks);
      }
      if (n+1 < c.questions.length) panel.append(button("次の設問へ",()=>go(n+1)));
      if (focus) {title.focus({preventScroll:true}); panel.scrollIntoView({block:"start"});}
    }
    draw();
    return panel;
  }
  const lessons = () => [...registry.values()].filter(c=>c.id.startsWith(section+"-")).sort((a,b)=>a.id.localeCompare(b.id,"en",{numeric:true}));
  function renderLesson(c) {
    const node=app();
    const all=lessons(), index=all.indexOf(c);
    const key=unitKey(c.id), state=get(key);
    const saved=get(section+":last");
    const hash=location.hash.match(/^#q-(\d+)$/);
    let n=hash?Number(hash[1])-1:(saved.id===c.id?saved.n:0);
    if (!Number.isInteger(n)||!c.questions[n]) n=0;
    const remember=i=>put(section+":last",{id:c.id,n:i});
    remember(n);
    node.append(backLink("目次へ戻る","route-back"),heading(subject+"　"+c.field,c.id+"　"+c.title,c.lead));
    const reading=el("section",undefined,"reading-block");
    reading.append(el("h2","考え方"));
    for (const p of c.reading) reading.append(el("p",p));
    const worked=el("details",undefined,"worked");
    worked.append(el("summary","例題の考え方を見る"));
    const steps=el("ol");
    for(const s of c.example.steps) steps.append(el("li",s));
    worked.append(steps);
    reading.append(el("h3","例題"),el("p",c.example.prompt),worked);
    const jump=jumpLink("設問を先に読む","answer");
    node.append(reading,el("h2","記述演習"),el("p","教材独自の事例です。資料を読んで答案を記入し、「解答例と照合する」で根拠と照らし合わせてください。"),jump);
    const grid=el("div",undefined,"case-grid");
    grid.append(materials(c),answers(c,{mode:"lesson",start:n,read:i=>get(qKey(c.id,i)),patch:(i,d)=>patch(qKey(c.id,i),d),onQuestion:remember}));
    node.append(grid);
    const ctl=el("div",undefined,"case-controls");
    ctl.append(check("学習済みにする",state.studied,v=>patch(key,{studied:v})),check("この単元を要復習にする",state.mark,v=>patch(key,{mark:v})));
    const memo=el("details",undefined,"memo"), txt=el("textarea",undefined,"note-input");
    txt.value=state.memo||""; txt.setAttribute("aria-label","自分用メモ");
    txt.oninput=()=>patch(key,{memo:txt.value});
    memo.append(el("summary","自分用メモ"),txt);
    function syncUnit() {
      const latest = get(key);
      const [studied,mark] = ctl.querySelectorAll("input");
      studied.checked = Boolean(latest.studied);
      mark.checked = Boolean(latest.mark);
      if (document.activeElement !== txt) txt.value = latest.memo || "";
    }
    window.addEventListener("storage", event => {
      if (!event.key || event.key === "db-written:" + key) syncUnit();
    });
    window.addEventListener("pageshow", event => { if (event.persisted) syncUnit(); });
    const nav=el("nav",undefined,"course-actions"); nav.setAttribute("aria-label","単元を移動");
    if(index>0) nav.append(link("前へ　"+all[index-1].id,lessonUrl(all[index-1].id)));
    nav.append(backLink("学習目次へ"));
    if(index+1<all.length) nav.append(link("次へ　"+all[index+1].id+" "+all[index+1].title,lessonUrl(all[index+1].id)));
    node.append(ctl,memo,sources(c),nav);
    if(hash) requestAnimationFrame(()=>jumpTo("answer"));
  }
  const normalize = v=>v.normalize("NFKC").toLowerCase().replace(/[‐‑‒–—―−ー](?=\d)/g,"-").replace(/\bb-([12])-/g,"b$1-");
  function searchIndex(c) {
    return normalize([c.id,c.title,c.field,c.lead,...(c.reading||[]),
      ...c.questions.map(q=>q.title+" "+q.prompt),
      ...c.materials.flatMap(m=>[m.title,m.text,m.code,...(m.headers||[]),...(m.rows||[]).flat()]),
      ...c.sources.flatMap(s=>["R"+s.year,"令和"+s.year+"年度","午後"+(s.part===1?"Ⅰ":"Ⅱ"),"問"+s.question,s.note])
    ].join(" ")).replace(/\s/g,"");
  }
  function catalog() {
    // Reuse the header links only on the index. The tools stay with the brand.
    const subjects = document.querySelector("header .subjects");
    const tools = subjects.querySelector(".tool-trigger");
    if (tools) subjects.after(tools);
    subjects.className = "subject-switch";
    for (const a of subjects.querySelectorAll("a")) {
      a.setAttribute("aria-label", a.textContent);
      a.textContent = a.textContent.replace(/^科目/, "");
      if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "page");
    }
    document.querySelector("header").before(subjects);
    const restoreSubjectSwitch = setupSubjectSwitch(subjects);
    const node=app(), all=lessons(), review=query.get("view")==="review";
    const examCount=[...registry.values()].filter(c=>c.id.startsWith("EX"+part+"-")).length;
    node.append(heading(subject+"　記述式",review?"要復習":"分野別の学習目次",review?"単元のメモと、印を付けた設問から再開できます。":"事例を読み、根拠となる行や業務規則を示しながら答案を書く練習です。"));
    const grid=el("div",undefined,"written-columns"), main=el("section"), side=el("aside",undefined,"written-aside");
    grid.append(main,side); node.append(grid);
    const nav=el("div",undefined,"course-actions");
    const examEntry=el("div");
    let deadlineTimer;
    function updateActions() {
      clearTimeout(deadlineTimer);
      nav.replaceChildren(link(review?"すべての単元を見る":"要復習を見る",path({view:review?"":"review"})));
      const last=get(section+":last"), next=all.find(c=>!get(unitKey(c.id)).studied);
      if (!review) {
        if (last.id && all.some(c=>c.id===last.id) && !get(unitKey(last.id)).studied) {
          nav.append(link("続きから　"+last.id+" 問"+(last.n+1)+"　"+registry.get(last.id).title,lessonUrl(last.id,last.n),"accent-link"));
        } else if(next) nav.append(link("次に学ぶ　"+next.id+" "+next.title,lessonUrl(next.id),"accent-link"));
      }
      const attempt=get(section+":exam");
      const inProgress=["choosing","running"].includes(attempt.status) && attempt.deadline>Date.now();
      const examLabel=inProgress?"本番形式演習を再開する":attempt.status?"本番形式演習の結果を見る":"本番形式演習を開く";
      examEntry.replaceChildren();
      if(examCount===(part===1?3:2)) {
        const entry = link(examLabel,path({mode:"exam"}),"accent-link");
        entry.id = "entry-exam";
        (inProgress && !review?nav:examEntry).append(entry);
        if (inProgress) deadlineTimer = setTimeout(refresh, attempt.deadline - Date.now());
      } else examEntry.append(el("p","作成予定"));
    }
    main.append(nav);
    const search=el("input"); search.type="search"; search.value=query.get("search")||""; search.placeholder="単元番号・用語・公式問題を検索"; search.setAttribute("aria-label",search.placeholder);
    const bar=el("label",undefined,"query"); bar.append(search); main.append(bar);
    const select=el("select");
    for(const [v,t] of [["","すべて"],["new","未学習"],["studied","学習済み"]]) {const opt=el("option",t); opt.value=v; select.append(opt);}
    select.value=query.get("filter")||"";
    const label=el("label","表示する単元　"); label.append(select);
    if(!review) main.append(label);
    const status=el("p",undefined,"muted"); status.setAttribute("role","status");
    const list=el("div",undefined,"written-contents"); main.append(status,list);
    const mock = [...registry.values()].filter(c=>c.id.startsWith("EX"+part+"-"));
    const index=new Map([...all,...mock].map(c=>[c.id,searchIndex(c)]));
    const expanded=new Map();
    function render() {
      list.replaceChildren();
      const term=normalize(search.value).trim();
      const reference=/(?:令和|r)\s*(\d+)\s*(?:年度?)?\s*(?:秋期\s*)?(?:午後\s*(ii|i|[12])\s*)?問\s*(\d+)/.exec(term);
      const words=(reference?term.replace(reference[0],""):term).split(/\s+/).filter(Boolean);
      const rows=(review?[...all,...mock]:all).filter(c=>{
        const s=get(unitKey(c.id));
        if(review && !s.mark && !c.questions.some((_,i)=>get(qKey(c.id,i)).mark)) return false;
        if(!review && ((select.value==="new" && s.studied)||(select.value==="studied" && !s.studied))) return false;
        if(reference && !c.sources.some(s=>s.year===Number(reference[1]) && s.question===Number(reference[3]) &&
          (!reference[2] || s.part===(["i","1"].includes(reference[2])?1:2)))) return false;
        const searchable=index.get(c.id)+(review && s.memo?" "+normalize(s.memo).replace(/\s/g,""):"");
        return words.every(word=>searchable.includes(word));
      });
      status.textContent=rows.length+"件"+(!review?"　学習済み "+all.filter(c=>get(unitKey(c.id)).studied).length+" / "+all.length+"単元":"");
      const groups=new Map();
      for(const c of rows) {
        const field=c.id.startsWith("EX")?"本番形式演習":c.field;
        if(!groups.has(field)) {
          const group=el("details",undefined,"chapter"), summary=el("summary");
          const f=c.id.split("-")[1];
          summary.append(el("span",c.id.startsWith("EX")?field:"第"+f+"分野　"+field,"chapter-title"));
          group.open=review || Boolean(term) || (expanded.get(field) ?? (query.has("field") ? query.get("field")===f : groups.size===0));
          group.ontoggle=()=>{if(group.isConnected && !term && !review) expanded.set(field,group.open);};
          group.append(summary); list.append(group); groups.set(field,group);
        }
        const group=groups.get(field), record=get(unitKey(c.id));
        const isExam=c.id.startsWith("EX");
        const examReviewUrl=fragment=>path({mode:"exam",case:c.id,view:"review",search:search.value},fragment);
        const u=link("", isExam?examReviewUrl():lessonUrl(c.id),"unit");
        u.id = "entry-" + c.id;
        u.append(el("span",c.id,"unit-no"),el("span",c.title)); group.append(u);
        if(review && record.memo) group.append(el("p",record.memo.split(/\r?\n/)[0],"muted"));
        if(review) c.questions.forEach((q,i)=>{
          if (!get(qKey(c.id,i)).mark) return;
          const jump = link("問"+(i+1)+"　"+q.title,isExam?examReviewUrl("#q-"+(i+1)):lessonUrl(c.id,i),"review-jump");
          jump.id = u.id + "-q" + (i+1);
          group.append(jump);
        });
      }
      if(!rows.length) {
        list.append(el("p",review?"該当する復習登録はありません。":"一致する単元がありません。"));
        if(term) list.append(button("検索をクリア",()=>{search.value="";change();search.focus();}));
        else if(review) list.append(link("公開中の単元を見る",path({})));
      }
    }
    function change() {
      for(const [k,v] of [["search",search.value],["filter",select.value]]) {if(v)query.set(k,v);else query.delete(k);}
      history.replaceState(null,"",home()); render();
    }
    search.oninput=change; select.onchange=change;
    const format=part===1?"90分で3題から2題を選択":"120分で2題から1題を選択";
    side.append(el("h2","本番形式演習"),el("p",format+"。選問から提出まで通して練習します。"));
    side.append(examEntry);
    side.append(el("h2","出題の範囲"),el("p","分野と単元は、旧午後問題で必要な判断をもとに教材独自に整理しています。"),link("IPA データベーススペシャリスト試験","https://www.ipa.go.jp/shiken/kubun/db.html"));
    function refresh() {
      const active=document.activeElement;
      const href=active?.tagName==="A" && node.contains(active) ? active.href : "";
      updateActions(); render();
      if(href && !active.isConnected) [...node.querySelectorAll("a")].find(a=>a.href===href)?.focus({preventScroll:true});
    }
    refresh();
    node.addEventListener("click", event => {
      const target = event.target.closest("a[id]");
      if (target?.id.startsWith("entry-")) history.replaceState({returnTo:target.id}, "");
    });
    window.addEventListener("pageshow", event => {
      if (event.persisted) refresh();
      if (restoreSubjectSwitch()) return;
      const id = history.state?.returnTo || location.hash.slice(1);
      if (!id.startsWith("entry-")) return;
      const target = document.getElementById(id) || document.getElementById(id.replace(/-q\d+$/,"")) || search;
      const group = target.closest(".chapter");
      if (group) group.open = true;
      requestAnimationFrame(() => {
        target.focus({preventScroll:true});
        const rect = target.getBoundingClientRect();
        if (rect.top < subjects.offsetHeight + 6 || rect.bottom > innerHeight) target.scrollIntoView({block:"center"});
      });
    });
    window.addEventListener("storage",event=>{
      if(event.key===null) {refresh();return;}
      if(!event.key.startsWith("db-written:"+section) && !event.key.startsWith("db-written:EX"+part+"-")) return;
      const kind=event.key.split(":")[2];
      if(kind==="unit" || kind==="last") {refresh();return;}
      if(kind!=="exam" && !/^q\d+$/.test(kind)) return;
      try {
        const before=JSON.parse(event.oldValue)||{}, after=JSON.parse(event.newValue)||{};
        if(kind==="exam" ? before.status!==after.status : before.mark!==after.mark) refresh();
      } catch {refresh();}
    });
  }
  function init() {
    const chosen=query.get("unit");
    if(query.get("mode")==="exam" && typeof renderWrittenExam==="function") renderWrittenExam();
    else if(chosen && chosen.startsWith(section+"-") && registry.has(chosen)) renderLesson(registry.get(chosen));
    else catalog();
  }
  document.addEventListener("DOMContentLoaded",init);
  return {cases:registry,part,app,el,link,button,get,put,remove,unsavedRecords,heading,home,backLink,materials,answers,sources,jumpTo,jumpLink};
})();
function registerWritten(c) {
  const source = document.currentScript?.src;
  c.gradingVersion = source ? new URL(source,document.baseURI).searchParams.get("v") : null;
  Written.cases.set(c.id,c);
}
