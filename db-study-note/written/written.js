"use strict";

const Written = (() => {
  const registry = new Map();
  const part = Number(document.body.dataset.subject);
  const section = "B" + part;
  const subject = "科目B-" + part;
  const query = new URLSearchParams(location.search);
  const memory = new Map();
  let storageAvailable = true;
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
    storageAvailable = false;
    const p = document.getElementById("save-notice");
    p.textContent = "このブラウザでは学習記録を保存できません。ページを移る前に答案を控えてください。";
    p.hidden = false;
  }
  function get(key) {
    let raw = memory.get(key);
    if (storageAvailable) {
      try { raw = localStorage.getItem("db-written:" + key); }
      catch { failStorage(); }
    }
    if (raw) {
      try { const data = JSON.parse(raw); if (data && typeof data === "object" && !Array.isArray(data)) return data; } catch {}
    }
    return {};
  }
  function put(key, data) {
    const raw = JSON.stringify(data);
    memory.set(key, raw);
    if (storageAvailable) {
      try { localStorage.setItem("db-written:" + key, raw); }
      catch { failStorage(); }
    }
  }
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
    box.append(el("h2", "事例資料"));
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
    const back = link("解答中の設問へ", "#answer", "mobile-jump");
    back.onclick = event => {event.preventDefault(); document.getElementById("answer")?.scrollIntoView(); document.querySelector("#answer h2")?.focus({preventScroll:true});};
    box.append(back);
    return box;
  }
  function sources(c) {
    const paths = {4:"gmcbt80000008smf-att/2022r04a",5:"ps6vr70000010d6y-att/2023r05a",6:"m42obm000000afqx-att/2024r06a",7:"nl10bi0000009lh8-att/2025r07a"};
    const panel = el("details", undefined, "official");
    panel.append(el("summary", "参考にした公式過去問"));
    for (const s of c.sources) {
      const base = "https://www.ipa.go.jp/shiken/mondai-kaiotu/" + paths[s.year] + "_db_pm"+s.part+"_";
      const group = el("div");
      group.append(el("strong","令和"+s.year+"年度 秋期 午後"+(s.part===1?"Ⅰ":"Ⅱ")+" 問"+s.question),el("p",s.note));
      const links = el("div", undefined, "official-links");
      links.append(link("問題冊子",base+"qs.pdf"+(Number.isInteger(s.page)?"#page="+s.page:"")),link("解答例",base+"ans.pdf"),link("採点講評",base+"cmnt.pdf"));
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
      const result = options.mode === "result", practice = options.mode === "lesson";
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
        b.setAttribute("aria-label","問"+(i+1)+(state.answer?.trim()?" 記入済み":" 未記入"));
        if (i === n) b.setAttribute("aria-current","step");
        pager.append(b);
      }
      panel.append(title, pager, el("p",q.prompt,"prompt"));
      const jump=link("事例資料へ","#materials","mobile-jump");
      jump.onclick=e=>{e.preventDefault(); document.getElementById("materials").scrollIntoView();};
      panel.append(jump);
      let shown = result || practice && Boolean(data.shown);
      const feedback = el("section",undefined,"self-check");
      let answerField, ai;
      function fillFeedback() {
        const record = options.read(n) || {};
        feedback.replaceChildren(el("h3","解答例"),el("p",q.model,"model"),el("h3","資料から判断する根拠"),el("p",q.why,"evidence"),el("h3","自分の答案と照合する"));
        const summary = el("p",undefined,"muted");
        summary.setAttribute("role","status");
        function tally() {const checks = options.read(n)?.checks || []; summary.textContent = q.criteria.filter((_,i)=>checks[i]).length+" / "+q.criteria.length+" 観点を満たした";}
        for (const [i,text] of q.criteria.entries()) feedback.append(check(text,record.checks?.[i],v=>{
          const checks = q.criteria.map((_,j)=>Boolean(options.read(n)?.checks?.[j]));
          checks[i]=v; options.patch(n,{checks}); tally();
        }));
        tally(); feedback.append(summary);
      }
      if (result) {
        panel.append(el("h3","提出した答案"),el("p",data.answer?.trim() ? data.answer : "未記入","learner-answer"));
      } else {
        const label = el("label", q.limit ? "あなたの答案（"+q.limit+"字以内）" : "あなたの答案");
        const input = el("textarea",undefined,"draft");
        answerField = input;
        input.id="written-answer"; label.htmlFor=input.id;
        input.value=data.answer || "";
        const count = el("p",undefined,"char-count");
        count.id="char-count"; input.setAttribute("aria-describedby","char-count");
        const reveal = practice ? button("解答例と照合する",()=>{
          options.patch(n,{shown:true}); shown=true; feedback.hidden=false; fillFeedback(); reveal.hidden=true;
        },"primary") : null;
        function updateCount() {
          const size=[...input.value].length;
          const over = Boolean(q.limit && size > q.limit);
          count.textContent=size+"字"+(q.limit?" / "+q.limit+"字":"")+(over?"　字数を超えています":"");
          count.classList.toggle("over-limit",over);
          if (reveal) reveal.disabled=!input.value.trim() || over;
        }
        input.addEventListener("input",()=>{
          const update = {answer:input.value};
          if (practice) {update.shown=false; update.checks=[]; shown=false; feedback.hidden=true; reveal.hidden=false;}
          options.patch(n,update); updateCount();
          ai?.refresh();
          pager.children[n].setAttribute("aria-label","問"+(n+1)+(input.value.trim()?" 記入済み":" 未記入"));
        });
        updateCount(); panel.append(label,input,count);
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
        marks.append(check("この問を要復習にする",get(qKey(c.id,n)).mark,v=>patch(qKey(c.id,n),{mark:v})));
        panel.append(marks);
      }
      if (n+1 < c.questions.length) panel.append(button("次の設問へ",()=>go(n+1)));
      if (focus) {title.focus(); panel.scrollIntoView({block:"start"});}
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
    node.append(link("目次へ戻る",home(),"route-back"),heading(subject+"　"+c.field,c.id+"　"+c.title,c.lead));
    const reading=el("section",undefined,"reading-block");
    reading.append(el("h2","考え方"));
    for (const p of c.reading) reading.append(el("p",p));
    const worked=el("details",undefined,"worked");
    worked.append(el("summary","例題の考え方を見る"));
    const steps=el("ol");
    for(const s of c.example.steps) steps.append(el("li",s));
    worked.append(steps);
    reading.append(el("h3","例題"),el("p",c.example.prompt),worked);
    const jump=link("設問を先に読む","#answer","mobile-jump");
    jump.onclick=e=>{e.preventDefault(); document.querySelector("#answer h2")?.focus();};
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
    const nav=el("nav",undefined,"course-actions"); nav.setAttribute("aria-label","単元を移動");
    if(index>0) nav.append(link("前へ　"+all[index-1].id,lessonUrl(all[index-1].id)));
    nav.append(link("学習目次へ",home()));
    if(index+1<all.length) nav.append(link("次へ　"+all[index+1].id+" "+all[index+1].title,lessonUrl(all[index+1].id)));
    node.append(ctl,memo,sources(c),nav);
    if(hash) requestAnimationFrame(()=>document.getElementById("answer")?.scrollIntoView());
  }
  const normalize = v=>v.normalize("NFKC").toLowerCase().replace(/[‐‑‒–—―−ー](?=\d)/g,"-").replace(/\s/g,"");
  function catalog() {
    const node=app(), all=lessons(), review=query.get("view")==="review";
    const examCount=[...registry.values()].filter(c=>c.id.startsWith("EX"+part+"-")).length;
    node.append(heading(subject+"　記述式",review?"要復習":"分野別の学習目次",review?"単元のメモと、印を付けた設問から再開できます。":"事例を読み、根拠となる行や業務規則を示しながら答案を書く練習です。"));
    const grid=el("div",undefined,"written-columns"), main=el("section"), side=el("aside",undefined,"written-aside");
    grid.append(main,side); node.append(grid);
    const nav=el("div",undefined,"course-actions");
    nav.append(link(review?"すべての単元を見る":"要復習を見る",path({view:review?"":"review"})));
    const last=get(section+":last"), next=all.find(c=>!get(unitKey(c.id)).studied);
    if (last.id && registry.has(last.id) && !get(unitKey(last.id)).studied) nav.append(link("続きから　"+last.id+" "+registry.get(last.id).title,lessonUrl(last.id,last.n),"accent-link"));
    else if(next) nav.append(link("次に学ぶ　"+next.id+" "+next.title,lessonUrl(next.id),"accent-link"));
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
    function render() {
      list.replaceChildren();
      const term=normalize(search.value);
      const rows=(review?[...all,...mock]:all).filter(c=>{
        const s=get(unitKey(c.id));
        if(review && !s.mark && !c.questions.some((_,i)=>get(qKey(c.id,i)).mark)) return false;
        if(!review && ((select.value==="new" && s.studied)||(select.value==="studied" && !s.studied))) return false;
        const refText=c.sources.map(s=>["R"+s.year+"問"+s.question,"令和"+s.year+"年度 問"+s.question,s.note].join(" ")).join(" ");
        return !term || normalize([c.id,c.title,c.field,c.lead,...c.questions.map(q=>q.title+" "+q.prompt),...(c.reading||[]),...c.materials.map(m=>[m.title,m.text,m.code].join(" ")),refText].join(" ")).includes(term);
      });
      status.textContent=rows.length+"件"+(!review?"　学習済み "+all.filter(c=>get(unitKey(c.id)).studied).length+" / "+all.length+"単元":"");
      const groups=new Map();
      for(const c of rows) {
        const field=c.id.startsWith("EX")?"本番形式演習":c.field;
        if(!groups.has(field)) {
          const group=el("details",undefined,"chapter"), summary=el("summary");
          const f=c.id.split("-")[1];
          summary.append(el("span",c.id.startsWith("EX")?field:"第"+f+"分野　"+field,"chapter-title"));
          group.open=review || Boolean(term) || (query.has("field") ? query.get("field")===f : groups.size===0);
          group.append(summary); list.append(group); groups.set(field,group);
        }
        const group=groups.get(field), record=get(unitKey(c.id));
        const isExam=c.id.startsWith("EX"), u=link("", isExam?path({mode:"exam",case:c.id}):lessonUrl(c.id),"unit");
        u.append(el("span",c.id,"unit-no"),el("span",c.title)); group.append(u);
        if(review && record.memo) group.append(el("p",record.memo.split(/\r?\n/)[0],"muted"));
        if(review) c.questions.forEach((q,i)=>{
          if(get(qKey(c.id,i)).mark) group.append(link("問"+(i+1)+"　"+q.title,isExam?path({mode:"exam",case:c.id},"#q-"+(i+1)):lessonUrl(c.id,i),"review-jump"));
        });
      }
      if(!rows.length) {
        list.append(el("p",review?"該当する復習登録はありません。":"一致する単元がありません。"));
        if(review) list.append(link("公開中の単元を見る",path({})));
      }
    }
    function change() {
      for(const [k,v] of [["search",search.value],["filter",select.value]]) {if(v)query.set(k,v);else query.delete(k);}
      history.replaceState(null,"",home()); render();
    }
    search.oninput=change; select.onchange=change; render();
    const format=part===1?"90分で3題から2題を選択":"120分で2題から1題を選択";
    side.append(el("h2","本番形式演習"),el("p",format+"。選問から提出まで通して練習します。"));
    if(examCount===(part===1?3:2)) side.append(link("本番形式演習を開く",path({mode:"exam"}),"accent-link"));
    else side.append(el("p","作成予定"));
    side.append(el("h2","出題の範囲"),el("p","分野と単元は、旧午後問題で必要な判断をもとに教材独自に整理しています。"),link("IPA データベーススペシャリスト試験","https://www.ipa.go.jp/shiken/kubun/db.html"));
  }
  function init() {
    const chosen=query.get("unit");
    if(query.get("mode")==="exam" && typeof renderWrittenExam==="function") renderWrittenExam();
    else if(chosen && chosen.startsWith(section+"-") && registry.has(chosen)) renderLesson(registry.get(chosen));
    else catalog();
  }
  document.addEventListener("DOMContentLoaded",init);
  return {cases:registry,part,app,el,link,button,get,put,heading,home,materials,answers,sources};
})();
function registerWritten(c) {
  const source = document.currentScript?.src;
  c.gradingVersion = source ? new URL(source,document.baseURI).searchParams.get("v") : null;
  Written.cases.set(c.id,c);
}
