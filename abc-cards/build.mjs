import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const dir = process.env.REFERENCE_DIR || '../competitive-programming-reference';
const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const json = path => JSON.parse(read(path));
const {groups} = json(dir+'/reference-data.json');
const template = read(dir+'/page-template.html');
const levels = JSON.parse(template.match(/const algorithmLevels\s*=\s*(\{[^;]+\})/)[1]);
const {algorithms,libraries,candidates} = json('src/bindings.json');
const subjects = json('src/subjects.json');
const methods = json('src/methods.json');
const [originals,lib] = runInNewContext(read('originals.js')+';[originalAlgorithms,originalLibraries]');
const writing = process.argv.includes('--write');
let errors = 0;
function check(ok,...message) {
  if (!ok) { errors++; console.error(...message); }
}
const rows = new Map(), targets = new Map(), patterns = new Map(), titles = new Map();
const byGroup = new Map();
for(const [name,keys] of Object.entries(subjects)){
  for(const key of keys.split(' ')){
    check(!byGroup.has(key),'分野が重複',key);
    byGroup.set(key,name);
  }
}
for(const file of ['first','second','third']){
  for(const line of read('src/'+file+'.tsv').trim().split('\n')){
    const [key,path,question,reason,extra] = line.split('\t');
    check(!rows.has(key) && /^[a-z0-9-]+\/[a-z0-9_]+$/.test(path) && question && reason && !extra,'設問の重複・形式不正',key);
    rows.set(key,{path,question,reason});
  }
}
const totals = {};
for (const g of groups) {
  if(g.page!=='algo'){
    for(const i of g.items) targets.set(g.page+'/'+i.id,i);
    continue;
  }
  const subject = byGroup.get(g.key), level = g.level || levels[g.key];
  check(subject,'新しい分類・分野未設定',g.key,g.title);
  check(/^[B-F]$/.test(level),'登場目安が不明',g.key,level);
  const items = [g.items[0],...g.items[0].extras||[]];
  const count = totals[level] ||= {groups:0,patterns:0};
  count.groups++; count.patterns += items.length;
  for(const item of items) {
    const key = item===items[0]?g.key:item.id;
    check(!patterns.has(key),'パターンID重複',key);
    check(rows.has(key),'一問一答なし',key,item.title);
    patterns.set(key,{topic:g.key,subject,level,ref:'algo/'+key,pattern:item.title,method:g.title});
    targets.set('algo/'+key,item);
    for(const p of item.problems||[]) titles.set(p.url.split('/tasks/')[1],p.title);
  }
}
for(const key of Object.keys(methods)) check(patterns.has(key),'対応先のない手法名',key);
for(const key of rows.keys()) check(patterns.has(key),'チートシートから削除されたパターン',key);
for(const key of byGroup.keys()) check(groups.some(g=>g.page==='algo' && g.key===key),'削除された分類',key);
const algorithmCards=[], libraryCards=[], examples={};
const reserved = new Set([...originals,...lib].map(c=>c.task));
const labels = {
  tessoku_book_h:'鉄則本 A08', tessoku_book_cl:'鉄則本 B13', dp_d:'EDPC D',dp_e:'EDPC E',
  math_and_algorithm_ab:'数学本 029', joi2016yo_e:'JOI 2016 予選 E'
};
function label(contest,task){
  if(labels[task])return labels[task];
  const suffix = task.split('_').at(-1);
  if(contest==='typical90')return '典型90 '+String([...suffix].reduce((n,c)=>n*26+c.charCodeAt(0)-96,0)).padStart(3,'0');
  if(contest==='practice2')return 'ACL Practice '+suffix.toUpperCase();
  let letter = suffix.toUpperCase();
  if(/^abc/.test(contest) && /^arc/.test(task)) letter = String.fromCharCode(letter.charCodeAt(0)+2);
  if(/^[1-8]$/.test(suffix))letter = String.fromCharCode(64+Number(suffix));
  return contest.toUpperCase()+' '+letter;
}
function splitQuestion(text){
  const end = text.lastIndexOf('。',text.length-2)+1;
  const i = text.length-end<13 || /たい。|か。|？/.test(text.slice(0,end)) ? 0 : end;
  return {scene:text.slice(0,i),goal:text.slice(i)};
}
const used = new Set();
for(const [key,meta] of patterns){
  const row = rows.get(key);
  if(!row)continue;
  const [contest,source] = row.path.split('/');
  const old = originals.find(c=>c.task===source && algorithms[c.task]===key);
  // Separate the practice key from the URL of the problem: two cards can share a task.
  const task = old?.task || source+'-'+createHash('sha256').update(key).digest('hex').slice(0,8);
  if(old)used.add(task);
  const c = {...meta,...splitQuestion(row.question),reason:row.reason,...old,
    task,topic:meta.topic,source,contest,label:old?.letter ? contest.toUpperCase()+' '+old.letter : label(contest,source)};
  if(!old && titles.has(source))c.title=titles.get(source);
  if(key==='abc-p86'){c.method='bitset を使う部分和DP'; c.reason=row.reason;}
  if(methods[key])c.method=methods[key];
  algorithmCards.push(c);
  examples[meta.ref]=targets.get(meta.ref).full;
}
for(const c of originals){
  if(used.has(c.task))continue;
  const key=algorithms[c.task], candidate=candidates[c.task];
  const meta=patterns.get(key);
  check(meta||candidate,'既存問題の対応先なし',c.task,key);
  algorithmCards.push({...c,...(meta||{topic:'greedy',subject:'探索・貪欲',level:'D',ref:candidate?.[0]}),
    method:c.method,extra:true});
}
for(const c of lib){
  const [ref,subject,level]=libraries[c.task]||[];
  const item=targets.get(ref);
  libraryCards.push({...c,ref,subject,level,pattern:item?.desc || item?.title});
}
const all=[...algorithmCards,...libraryCards];
for(const c of all){
  if(c.task==='abc234_d'){
    c.ref='std/priority-queue-2';
    c.pattern=targets.get(c.ref)?.desc;
  }
  check(targets.has(c.ref),'リンク切れ',c.task,c.ref);
  check(c.goal&&c.reason&&c.method&&subjects[c.subject]&&/^[B-F]$/.test(c.level),'問題の不足',c.task);
  if(candidates[c.task]){
    c.ref=candidates[c.task][0];
    c.snippet=candidates[c.task][1];
    c.related=true;
    c.pattern=targets.get(c.ref)?.desc;
  }
  check(targets.has(c.ref),'関連リンク切れ',c.task,c.ref);
  if(!examples[c.ref])examples[c.ref]=targets.get(c.ref)?.full;
  check(examples[c.ref],'実装例なし',c.task);
}
libraryCards.sort((a,b)=>[...targets.keys()].indexOf(a.ref)-[...targets.keys()].indexOf(b.ref));
const order = [...patterns.keys()];
const rank = c => order.indexOf(algorithms[c.task] || c.ref.split('/')[1]);
algorithmCards.sort((a,b)=>(rank(a)<0?Infinity:rank(a))-(rank(b)<0?Infinity:rank(b))||Number(!!a.extra)-Number(!!b.extra));
check(new Set(all.map(c=>c.task)).size===all.length,'カードID重複');
for(const id of reserved)check(all.some(c=>c.task===id),'既存カードなし',id);
for(const [name] of Object.entries(subjects)){
  const n=algorithmCards.filter(c=>!c.extra && c.subject===name).length;
  if(n<Number(process.env.MIN_CARDS||12))console.warn('練習問題の少ない分野',name,n+'問');
}
console.table(totals);
console.log(patterns.size+'パターン、アルゴリズム'+algorithmCards.length+'問、ライブラリ'+libraryCards.length+'問');
const files = {
  'cards.js':'// Generated by build.mjs\nconst algorithmCards = '+JSON.stringify(algorithmCards,null,1)+';\nconst libraryCards = '+JSON.stringify(libraryCards,null,1)+';\n',
  'examples.js':'// Generated from ネジキチートシート and src/bindings.json\nconst examples = '+JSON.stringify(examples,null,1)+';\n'
};
if(!writing && existsSync('cards.js')){
  const published=runInNewContext(read('cards.js')+';[...algorithmCards,...libraryCards]');
  for(const c of published){
    check(targets.has(c.ref),'公開カードのリンク切れ',c.task,c.ref);
    const current=all.find(x=>x.task===c.task);
    if(current)check(c.level===current.level,'登場目安の不一致',c.task,c.level,current.level);
  }
}
check(existsSync(dir+'/index.html'),'チートシートの公開HTMLがありません');
if(existsSync(dir+'/index.html')){
  const html=read(dir+'/index.html');
  const data=html.match(/<script id="reference-data" type="application\/json">([\s\S]*?)<\/script>/);
  const normalized = data => JSON.stringify(data,(key,value)=>key.endsWith('Html')?undefined:value);
  check(data && normalized(JSON.parse(data[1]).groups)===normalized(groups),'公開HTMLと参照データが一致しません');
  check(html.includes(template.match(/const algorithmLevels\s*=\s*\{[^;]+\};/)[0]),'登場目安が公開HTMLと不一致');
  check(html.includes('function jumpFromHash(') && html.includes('function algorithmKey('),'チートシートのリンク処理が変更されました');
}
if(!errors)for(const [name,body] of Object.entries(files)){
  if(writing)writeFileSync(name,body);
  else check(existsSync(name)&&read(name)===body,name+' が古いか不一致です。対応表を確認して node build.mjs --write で更新してください。');
}
if(errors)process.exitCode=1;
