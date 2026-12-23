'use strict';
let activeMockExamId = null;
function createMockExam(mockExam,entrySelector){
 const keyPrefix='neziki-fe-mock-'+mockExam.id+'-v';
 const latestVersion=mockExam.version||1, duration=mockExam.minutes*60*1000, total=mockExam.questions.length, subject=mockExam.subject||'科目B';
 const groupOf=(q,i)=>q.group||(i<16?'アルゴリズム':'セキュリティ');
 let state=null, warning='', version=latestVersion, questions=mockExam.questions;
 let savedAttempt;
 const unsavedAttempts=new Map();
 const validAnswer=(i,a)=>Number.isInteger(i)&&i>=0&&i<questions.length&&Number.isInteger(a)&&a>=0&&a<questions[i].options.length;
 function sanitize(raw){
  if(!raw||raw.id!==mockExam.id||!['running','finished'].includes(raw.status)||!Number.isFinite(raw.startedAt)||!Number.isFinite(raw.deadline)||raw.deadline!==raw.startedAt+duration)return null;
  if(raw.status==='finished'&&(!Number.isFinite(raw.endedAt)||raw.endedAt<raw.startedAt||raw.endedAt>raw.deadline))return null;
  const validIndex=i=>Number.isInteger(i)&&i>=0&&i<questions.length;
  if(!validIndex(raw.index)||!Array.isArray(raw.marked)||!raw.marked.every(validIndex))return null;
  if(!raw.answers||typeof raw.answers!=='object'||Array.isArray(raw.answers))return null;
  for(const [key,answer] of Object.entries(raw.answers)){
   if(String(Number(key))!==key||!validAnswer(Number(key),answer))return null;
  }
  return {...raw,marked:[...new Set(raw.marked)]};
 }
 function persist(){
  try{
   warning=savedAttempt.write(state);
   if(warning){
    unsavedAttempts.set(version,{state,warning,savedAttempt});
    return;
   }
   unsavedAttempts.delete(version);
  }catch{
   warning='模試の記録を保存できません。この画面内では続けられますが、再読込みすると失われる場合があります。';
   unsavedAttempts.set(version,{state,warning,savedAttempt});
  }
 }
 function finish(now=Date.now()){
  if(!state||state.status!=='running')return false;
  state.status='finished';state.endedAt=Math.max(state.startedAt,Math.min(now,state.deadline));persist();return true;
 }
 function expire(now=Date.now()){return !!state&&state.status==='running'&&now>=state.deadline&&finish(now);}
 function start(now=Date.now()){
  if(version!==latestVersion)loadAttempt(latestVersion);
  state={id:mockExam.id,status:'running',startedAt:now,deadline:now+duration,endedAt:null,index:0,answers:{},marked:[]};persist();
 }
 function choose(index,answer,now=Date.now()){
  if(expire(now)||!state||state.status!=='running'||!validAnswer(index,answer))return false;
  state.answers[index]=answer;persist();return true;
 }
 function summary(){
  const answers=state?.answers||{};const correct=questions.filter((q,i)=>answers[i]===q.correct).length;
  return{correct,answered:Object.keys(answers).length,unanswered:total-Object.keys(answers).length,total};
 }
 function timeText(now=Date.now()){
  const seconds=Math.max(0,Math.ceil(((state?.deadline||now)-now)/1000));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 }
 function loadAttempt(nextVersion){
  version=nextVersion;questions=version===latestVersion?mockExam.questions:mockExam.previousQuestions;
  if(unsavedAttempts.has(version)){
   ({state,warning,savedAttempt}=unsavedAttempts.get(version));
   expire();
   return;
  }
  state=null;warning='';
  savedAttempt=createExamRecord(keyPrefix+version);
  try{
   state=savedAttempt.read(sanitize);
  }catch{warning='保存された模試記録を読み込めません。この画面の変更は保存できません。';}
  expire();
 }
 function hasPreviousAttempt(){
  try{return !!mockExam.previousQuestions&&!!localStorage.getItem(keyPrefix+'1');}
  catch{return false;}
 }
 loadAttempt(latestVersion);
 function shell(content){
  const switchVersion=version!==latestVersion?'<p>改訂前の模試です。 <button type="button" data-exam-action="latest">改訂版へ</button></p>':
   hasPreviousAttempt()?'<p><button type="button" data-exam-action="previous">改訂前の模試記録を開く</button></p>':'';
  return `<div id="mock-shell"><div class="eyebrow">ORIGINAL MOCK EXAM / ${subject}</div><h2>${escapeHTML(mockExam.title)}</h2><p class="mock-warning" role="status">${escapeHTML(warning)}</p>${switchVersion}${content}</div>`;
 }
 function open(){
  activeMockExamId=mockExam.id;
  current=null;
  renderTree();
  loadAttempt(version);
  render();
  if(typeof matchMedia==='function'&&matchMedia('(max-width:760px)').matches)setTocOpen(false);
  $('#content').scrollTop=0;
  $('#content').focus({preventScroll:true});
  $('#content').scrollIntoView({block:'start'});
 }
 function questionStatus(index){
  const answer=state.answers[index];
  if(state.status==='finished'){
   if(!Number.isInteger(answer))return '未回答';
   return answer===questions[index].correct?'正解':'不正解';
  }
  if(state.marked.includes(index))return Number.isInteger(answer)?'見直す':'未回答・見直す';
  return Number.isInteger(answer)?'回答済み':'未回答';
 }
 function answerCount(){
  return `回答済み ${summary().answered}/${total}問${warning?' · 未保存':''}`;
 }
 function render(){
  const main=$('#content');
  if(!state&&version!==latestVersion){main.innerHTML=shell('<p>改訂前の記録を表示できません。</p>');return;}
  if(!state){
   main.innerHTML=shell(`<p class="lead">${total}問・${mockExam.minutes}分の独自模試です。${mockExam.id==='a-01'?'技術・管理・経営を横断して練習します。分野の配分はこの模試独自のものです。':'アルゴリズム16問、セキュリティ4問をまとめて練習します。'}</p><div class="callout">開始すると計時します。別の教材を開いている間や、画面を閉じている間も時間は進みます。中断後は目次から同じ模試を選ぶと再開できます。時間切れになると、それまでの回答で採点します。</div><p>回答と「見直す」マークは選択するたびに、このブラウザへ保存します。解説は終了後に表示します。再挑戦すると、この回の模試記録を置き換えます。単元別の学習記録は消しません。</p><details><summary>${subject==='科目A'?'計算・単位の前提':'擬似コードの共通ルール'}</summary><p>${escapeHTML(mockExam.conventions)}</p></details><p class="note">公式問題の転載ではありません。本試験と同じ難易度・出題表現・採点方式を保証せず、正答率から公式の評価点や合否を算出しません。<a href="https://www.ipa.go.jp/shiken/kubun/fe.html" target="_blank" rel="noopener">IPAの試験案内</a></p><button class="primary" data-exam-action="start">${mockExam.minutes}分で開始する</button>`);if(typeof addReadingAids==='function')addReadingAids(main);return;
  }
  const index=state.index,q=questions[index],stats=summary(),ended=state.status==='finished';
  let overview;
  if(ended){
   const groups=[...new Set(questions.map(groupOf))].map(group=>{const indexes=questions.map((q,i)=>groupOf(q,i)===group?i:-1).filter(i=>i>=0);return `${group} ${indexes.filter(i=>state.answers[i]===questions[i].correct).length}/${indexes.length}問`;}).join(' · ');
   const seconds=Math.ceil((state.endedAt-state.startedAt)/1000);
   overview=`<div class="callout"><strong>正解 ${stats.correct} / ${total}問（${Math.round(stats.correct/total*1000)/10}％）</strong><br>未回答 ${stats.unanswered}問 · ${groups}<br>経過 ${Math.floor(seconds/60)}分${seconds%60}秒${state.endedAt===state.deadline?' · 時間切れで終了':''}</div><p class="note">全${total}問を同じ重みで数えた、この模試内の結果です。本試験の評価点・合否判定ではありません。問題番号を選び、解説と関連教材を確認してください。</p>`;
  }else overview=`<div class="mock-status"><span>残り <b id="mock-clock" aria-live="off">${timeText()}</b></span><span id="mock-count" role="status">${answerCount()}</span></div><p class="note">別画面へ移っても計時は続きます。目次で同じ模試を選ぶと戻れます。</p>`;
  const nav=`<nav class="mock-nav" aria-label="模試の問題番号">${questions.map((_,i)=>{
   const label=questionStatus(i);
   return `<button type="button" data-exam-goto="${i}" ${i===index?'aria-current="step"':''} aria-label="問${i+1} ${label}">${i+1}<small>${label}</small></button>`;
  }).join('')}</nav>`;
  const answer=state.answers[index];
  const body=`<div class="mock-question"><div class="eyebrow">${ended?`問${index+1} / ${total} · `:''}${groupOf(q,index)}</div><h3 id="mock-heading" tabindex="-1">${ended?escapeHTML(q.topic):`問${index+1} / ${total}`}</h3><p>${escapeHTML(q.stem)}</p>${q.code?`<pre>${escapeHTML(q.code)}</pre>`:''}<fieldset ${ended?'disabled':''}><legend>答えを一つ選んでください</legend>${q.options.map((option,i)=>`<label class="option"><input type="radio" name="mock-answer" value="${i}" ${answer===i?'checked':''}><span>${escapeHTML(option)}</span></label>`).join('')}</fieldset>${ended?`<div class="feedback ${answer===q.correct?'':'wrong'}"><strong>${Number.isInteger(answer)?answer===q.correct?'正解':'不正解':'未回答'} · 正答：${escapeHTML(q.options[q.correct])}</strong><p>${escapeHTML(q.explanation)}</p></div><p><button type="button" data-start="${q.unit}">関連教材を開く</button> <button type="button" data-exam-action="review">この教材を復習に追加</button></p>`:`<label class="mock-mark"><input type="checkbox" id="mock-mark" ${state.marked.includes(index)?'checked':''}> この問題を後で見直す</label>`}</div>`;
  main.innerHTML=shell(overview+((mockExam.collapseQuestionList || total>20)?`<details><summary>問題一覧を開く（${total}問）</summary>${nav}</details>`:nav)+`<details><summary>${subject==='科目A'?'計算・単位の前提':'擬似コードの共通ルール'}</summary><p>${escapeHTML(mockExam.conventions)}</p></details>`+body+`<div class="toolbar mock-controls"><button type="button" data-exam-goto="${index-1}" ${index===0?'disabled':''}>前の問題</button><button type="button" data-exam-goto="${index+1}" ${index===total-1?'disabled':''}>次の問題</button>${ended?(version===latestVersion?'<button type="button" data-exam-action="restart">もう一度挑戦する</button>':''):'<button type="button" class="primary" data-exam-action="finish">終了して採点する</button>'}</div>`);
  if(typeof addReadingAids==='function')addReadingAids(main,new Set(),ended);
 }
 function renderResults(){
  render();
  const main=$('#content');
  main.scrollTop=0;
  main.focus({preventScroll:true});
 }
 function tick(){
  const ended=expire();
  if(activeMockExamId!==mockExam.id||!document.querySelector('#mock-shell'))return;
  if(ended){renderResults();return;}
  const clock=document.querySelector('#mock-clock');
  if(clock&&state?.status==='running')clock.textContent=timeText();
 }
 const visitExam=()=>visitStudyPage(mockExam.id,open);
 const entryButton=$(entrySelector);
 if(entryButton.dataset)entryButton.dataset.examPage=mockExam.id;
 examPageRenderers.set(mockExam.id,open);
 entryButton.addEventListener('click',visitExam);
 $('#content').addEventListener('click',event=>{
  const jump=event.target.closest('[data-exam-goto]'),button=event.target.closest('[data-exam-action]');
  if(button?.dataset.examAction==='open'){if((button.dataset.examId||'b-01')===mockExam.id)visitExam();return;}
  if(activeMockExamId!==mockExam.id)return;
  if(jump&&!jump.disabled&&state){
   if(expire()){renderResults();return;}
   const index=Number(jump.dataset.examGoto);
   if(Number.isInteger(index)&&index>=0&&index<total){
    state.index=index;persist();render();
    const heading=document.querySelector('#mock-heading');
    heading?.focus({preventScroll:true});
    heading?.scrollIntoView({block:'start'});
   }
  }
  if(!button)return;
  const action=button.dataset.examAction;
  if(action==='latest'||action==='previous'&&hasPreviousAttempt()){
   version=action==='latest'?latestVersion:1;open();return;
  }
  if(action==='start'&&version===latestVersion){if(!state)start();open();}
  if(action==='finish'&&state?.status==='running'){
   if(expire()){renderResults();return;}
   if(confirm(`未回答は${summary().unanswered}問です。終了して採点しますか？`)){finish();renderResults();}
  }
  if(action==='restart'&&version===latestVersion&&state?.status==='finished'&&confirm(`「${mockExam.title}」の改訂版の記録を置き換えて、${mockExam.minutes}分で開始しますか？ 単元別の記録は消しません。`)){start();open();}
  if(action==='review'&&state?.status==='finished'){
   const unit=questions[state.index].unit;
   record(unit).review=true;
   const saved=save(unit);
   renderTree();
   button.textContent=saved?'復習に追加しました':'この画面の復習に追加しました（未保存）';
  }
 });
 $('#content').addEventListener('change',event=>{
  if(activeMockExamId!==mockExam.id||!state||!document.querySelector('#mock-shell'))return;
  if(expire()){renderResults();return;}
  if(state.status!=='running')return;
  if(event.target.name==='mock-answer'){
   if(!choose(state.index,Number(event.target.value))){
    if(state.status==='finished')renderResults();
    return;
   }
  }else if(event.target.id==='mock-mark'){
   state.marked=state.marked.filter(i=>i!==state.index);
   if(event.target.checked)state.marked.push(state.index);
   persist();
  }else return;
  // 問題文・選択肢・展開中の一覧を作り直すと、キーボードのフォーカスや読んでいた位置を失う。
  $('#mock-count').textContent=answerCount();
  const label=questionStatus(state.index);
  const status=$('.mock-nav [aria-current="step"] small');
  status.textContent=label;
  status.parentElement?.setAttribute('aria-label',`問${state.index+1} ${label}`);
  $('#mock-shell .mock-warning').textContent=warning;
 });
 setInterval(tick,1000);
 return{open,start,choose,finish,expire,summary,timeText,sanitize,tick,getState:()=>state};
}
const MockExam=createMockExam(mockExam,'#mock-open');
const MockExamB2=createMockExam(mockExamB2,'#mock-b2-open');
const MockExamA=typeof mockExamA!=='undefined'?createMockExam(mockExamA,'#mock-a-open'):null;

const manualExamTypes = {
 public: {title:'公開問題', total:20},
 completion: {title:'修了試験', total:60}
};

// 古いタブの自動採点や操作で、後から保存された別の回答を上書きしない。
function createExamRecord(key, storage = () => localStorage) {
 let previous;
 return {
  read(parseRecord) {
   // 形式の確認まで済んだ記録だけを、次回の上書き対象にする。
   previous = undefined;
   const text = storage().getItem(key);
   const record = text === null ? null : parseRecord(JSON.parse(text));
   if (text !== null && record === null) throw new Error('Invalid exam record');
   previous = text;
   return record;
  },
  write(record) {
   if (previous === undefined) return '以前の記録を読み込めません。記録を保護するため、この画面の変更は保存できません。';
   const store = storage();
   if (store.getItem(key) !== previous) {
    return '別のタブで記録が更新されたため、この画面の変更は保存できません。再読み込みすると最新の記録を確認できます。';
   }
   const text = JSON.stringify(record);
   store.setItem(key, text);
   previous = text;
   return '';
  }
 };
}

function manualScore(marks) {
 const correct = marks.filter(mark => mark === 'right').length;
 const recorded = marks.filter(mark => mark !== null).length;
 const total = marks.length;
 return {correct, recorded, total, points:Math.round(correct * 1000 / total), percent:(correct * 100 / total).toFixed(1)};
}

function manualYearLabel(year) {
 const reiwa = Number(year) >= 2019;
 const era = reiwa ? '令和' : '平成';
 const eraYear = Number(year) - (reiwa ? 2018 : 1988);
 return `${era}${eraYear === 1 ? '元' : eraYear}年度`;
}

function drawManualScore(ctx, width, height, title, yearLabel, marks, score) {
 ctx.fillStyle = '#fffefa';
 ctx.fillRect(0, 0, width, height);
 ctx.textBaseline = 'top';
 const font = ' "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif';
 ctx.fillStyle = '#22644e';
 ctx.font = 'bold 42px' + font;
 ctx.fillText('科目A 手打ち採点', 48, 42);
 ctx.fillStyle = '#203431';
 ctx.font = 'bold 34px' + font;
 ctx.fillText(`${yearLabel}　${title}（${score.total}問）`, 48, 112);
 ctx.font = 'bold 36px' + font;
 ctx.fillText(`正解 ${score.correct} / ${score.total}問　　${score.points} / 1000点　　正答率 ${score.percent}％`, 48, 188);
 ctx.font = '24px' + font;
 ctx.fillText('各問を同じ重みで計算した1000点換算', 48, 249);
 ctx.font = '28px' + font;
 marks.forEach((mark, index) => {
  const x = 48 + (index % 10) * 106;
  const y = 315 + Math.floor(index / 10) * 55;
  ctx.fillStyle = mark === 'right' ? '#174c35' : '#8e2727';
  ctx.fillText(`${index + 1} ${mark === 'right' ? '○' : '×'}`, x, y);
 });
}

function setupManualScoring() {
 const dialog = $('#manual-dialog');
 const type = $('#manual-type');
 const year = $('#manual-year');
 const markList = $('#manual-marks');
 const grade = $('#manual-grade');
 const result = $('#manual-result');
 const exportButton = $('#manual-export');
 const image = $('#manual-image');
 const imageStatus = $('#manual-export-status');
 const drafts = new Map();
 let marks = [], draft, url = '', revision = 0;

 function clearImage() {
  revision++;
  if (url) URL.revokeObjectURL(url);
  url = '';
  image.replaceChildren();
  imageStatus.textContent = '';
  exportButton.disabled = false;
 }

 function loadSelection() {
  clearImage();
  const previous = draft;
  draft = null;
  $('#manual-storage').textContent = '';
  $('#manual-sheet').hidden = !year.value;
  if (!year.value) {
   result.hidden = true;
   return;
  }
  const {total} = manualExamTypes[type.value];
  const key = `neziki-fe-manual-score-v1:${type.value}:${year.value}`;
  if (!drafts.get(key)?.warning) {
   const savedMarks = createExamRecord(key);
   let saved;
   let warning = '';
   try {
    saved = savedMarks.read(items => Array.isArray(items) && items.length === total &&
     items.every(mark => mark === null || mark === 'right' || mark === 'wrong') ? items : null);
   } catch {
    warning = '保存済みの記録を読み込めません。この画面の変更は保存できません。';
   }
   const selections = saved ?? Array(total).fill(null);
   drafts.set(key, {key, marks: selections, savedMarks, warning});
  }
  draft = drafts.get(key);
  // 同じ年度を開き直した場合も別タブの修正を反映し、古い点数を残さない。
  if (previous?.key !== key || JSON.stringify(marks) !== JSON.stringify(draft.marks))
   result.hidden = true;
  marks = draft.marks;
  $('#manual-storage').textContent = draft.warning;
  markList.innerHTML = marks.map((mark, index) => `<li class="manual-mark"><span>${index + 1}</span>${[
   ['right', '正解', '○'], ['wrong', '不正解', '×']
  ].map(([value, label, symbol]) => `<button type="button" data-question="${index}" data-mark="${value}" aria-label="問${index + 1} ${label}" aria-pressed="${mark === value}">${symbol}</button>`).join('')}</li>`).join('');
  updateCount();
 }

 function updateCount() {
  const {recorded, total} = manualScore(marks);
  $('#manual-count').textContent = `記録済み ${recorded} / ${total}問${draft.warning ? ' · 未保存' : ''}`;
  grade.disabled = recorded !== total;
 }

 $('#manual-open').addEventListener('click', () => {
  if (year.options.length === 1) {
   const latest = Number(new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Tokyo', year:'numeric'}).format(new Date()));
   for (let value = latest; value >= 1989; value--) {
    const option = document.createElement('option');
    option.value = String(value);
    option.textContent = manualYearLabel(value);
    year.append(option);
   }
  }
  loadSelection();
  dialog.showModal();
 });
 $('#manual-close').addEventListener('click', () => dialog.close());
 dialog.addEventListener('close', clearImage);
 type.addEventListener('change', loadSelection);
 year.addEventListener('change', loadSelection);

 markList.addEventListener('click', event => {
  const button = event.target.closest('[data-mark]');
  if (!button) return;
  const index = Number(button.dataset.question);
  const mark = button.dataset.mark;
  marks[index] = marks[index] === mark ? null : mark;
  for (const control of button.parentElement.querySelectorAll('[data-mark]')) {
   control.setAttribute('aria-pressed', String(marks[index] === control.dataset.mark));
  }
  try {
   draft.warning = draft.savedMarks.write(marks);
  } catch {
   draft.warning = 'このブラウザに記録を保存できません。画面を開いている間は採点できます。';
  }
  $('#manual-storage').textContent = draft.warning;
  result.hidden = true;
  clearImage();
  updateCount();
 });

 grade.addEventListener('click', () => {
  const score = manualScore(marks);
  if (grade.disabled) return;
  $('#manual-totals').textContent = `正解 ${score.correct} / ${score.total}問 ／ ${score.points} / 1000点 ／ 正答率 ${score.percent}％`;
  result.hidden = false;
  $('#manual-result-title').focus();
 });

 exportButton.addEventListener('click', async () => {
  if (grade.disabled || result.hidden) return;
  clearImage();
  const request = revision;
  const score = manualScore(marks);
  const snapshot = [...marks];
  const selectedYearLabel = manualYearLabel(year.value);
  const {title} = manualExamTypes[type.value];
  exportButton.disabled = true;
  imageStatus.textContent = '画像を作成しています…';
  try {
   if (document.fonts) await document.fonts.ready;
   if (request !== revision) return;
   const canvas = document.createElement('canvas');
   canvas.width = 1160;
   canvas.height = 330 + Math.ceil(score.total / 10) * 55;
   const ctx = canvas.getContext('2d');
   if (!ctx) throw new Error('Canvas unavailable');
   drawManualScore(ctx, canvas.width, canvas.height, title, selectedYearLabel, snapshot, score);
   const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(value => value ? resolve(value) : reject(new Error('PNG unavailable')), 'image/png');
   });
   if (request !== revision) return;
   url = URL.createObjectURL(blob);
   const preview = document.createElement('img');
   preview.src = url;
   preview.alt = `${selectedYearLabel} 科目A ${title}の採点結果`;
   const download = document.createElement('a');
   download.href = url;
   download.download = `科目A_${selectedYearLabel}_${title}_採点結果.png`;
   download.textContent = 'PNGを保存';
   const open = document.createElement('a');
   open.href = url;
   open.target = '_blank';
   open.rel = 'noopener';
   open.textContent = '画像を開く';
   image.append(download, open, preview);
   imageStatus.textContent = '画像を作成しました。';
  } catch {
   if (request === revision) imageStatus.textContent = '画像を作成できませんでした。もう一度お試しください。';
  } finally {
   if (request === revision) exportButton.disabled = false;
  }
 });
}

setupManualScoring();

function createCompletionAttempt(exam, storage) {
 const choices = 'アイウエ';
 const all = Array.from({length: exam.answers.length}, (_, i) => i);
 const saved = createExamRecord(`neziki-fe-completion-${exam.id}-v1`, storage);
 let attempt = null;
 let pendingAnswer = null;
 let warning = '';

 function valid(record) {
  if (!record || !Array.isArray(record.numbers) || !Array.isArray(record.answers)) return false;
  const {numbers, answers, phase} = record;
  if (!numbers.length || !numbers.every((n, i) => Number.isInteger(n) && n >= 0 &&
      n < all.length && (!i || n > numbers[i - 1]))) return false;
  if (!answers.every(answer => typeof answer === 'string' && answer.length === 1 && choices.includes(answer))) return false;
  if (phase === 'question') return answers.length < numbers.length;
  if (phase === 'feedback') return answers.length > 0 && answers.length <= numbers.length;
  return phase === 'results' && answers.length === numbers.length;
 }

 function resume() {
  if (warning && attempt) return;
  try {
   const record = saved.read(value => valid(value) ? value : null);
   if (JSON.stringify(record) !== JSON.stringify(attempt)) pendingAnswer = null;
   attempt = record;
   warning = '';
  } catch {
   warning = '以前の修了試験の記録を読み込めません。この画面の変更は保存できません。';
  }
 }
 resume();

 function save() {
  try {
   warning = saved.write(attempt);
  } catch {
   warning = '記録を保存できませんでした。画面を再読み込みすると、最後に保存できた位置に戻ります。';
  }
 }

 return {
  all,
  choices,
  resume,
  get attempt() { return attempt; },
  get pendingAnswer() { return pendingAnswer; },
  select(answer) { pendingAnswer = answer; },
  get warning() { return warning; },
  begin(numbers = all) {
   pendingAnswer = null;
   attempt = {numbers: [...numbers], answers: [], phase: 'question'};
   save();
  },
  submit(answer) {
   if (attempt?.phase !== 'question' || ![...choices].includes(answer)) return false;
   attempt.answers.push(answer);
   pendingAnswer = null;
   attempt.phase = 'feedback';
   save();
   return true;
  },
  advance() {
   if (attempt?.phase !== 'feedback') return false;
   attempt.phase = attempt.answers.length === attempt.numbers.length ? 'results' : 'question';
   save();
   return true;
  },
  missed() {
   return attempt.numbers.filter((n, i) => attempt.answers[i] !== exam.answers[n]);
  }
 };
}

function setupCompletionStudy(editions) {
 const main = $('#content');
 let active;
 let reviewIndex = null;

 function currentIndex(run) {
  return run.answers.length - Number(run.phase === 'feedback');
 }

 function source(exam, number, page) {
  const question = Number.isInteger(number) ? ' 問' + number : '';
  const pdf = page ? exam.problemUrl + '#page=' + page : exam.problemUrl;
  return `<p class="completion-source note">出典：IPA ${exam.date} ${exam.title}${question}<br>
   <a href="${pdf}" target="_blank" rel="noopener">公式問題冊子</a> · ${page ? '問題画像は公式冊子から切り出し' : '<a href="' + exam.answerUrl + '" target="_blank" rel="noopener">公式解答（全問）</a>'}</p>`;
 }

 function action(name, label, primary = false) {
  return `<button type="button" data-completion-action="${name}"${primary ? ' class="primary"' : ''}>${label}</button>`;
 }

 function render(target = '#completion-title') {
  const {exam, images, session} = active;
  function shell(body) {
   main.innerHTML = `<section id="completion-shell" aria-labelledby="completion-title">
    <h2 id="completion-title" tabindex="-1"><span class="completion-date">${exam.date}</span>${exam.title}</h2>
    <p class="mock-warning" role="status" tabindex="-1">${escapeHTML(session.warning)}</p>
    ${body}</section>`;
  }
  const run = session.attempt;
  if (!run) {
   shell(`<p class="lead">IPAの問題を1問ずつ解き、回答後にその場で解説を確認できます。</p>
    <p>全${session.all.length}問。回答を確定するたびに、このブラウザへ保存します。</p>
    ${action('begin', '問1から始める', true)}${source(exam)}`);
  } else if (run.phase === 'results' && reviewIndex === null) {
   const missed = session.missed();
   const correct = run.numbers.length - missed.length;
   const rate = (correct / run.numbers.length * 100).toFixed(1);
   const right = run.numbers.filter((n, i) => run.answers[i] === exam.answers[n]);
   const reviewList = numbers => '<ul class="completion-missed">' + numbers.map(n =>
    `<li><button type="button" data-completion-review="${n}">問${n + 1} ${escapeHTML(exam.explanations[n][0])}</button></li>`
   ).join('') + '</ul>';
   shell(`<h3 id="completion-results" tabindex="-1">学習結果</h3>
    <div class="callout"><strong>正解 ${correct} / ${run.numbers.length}問</strong> · 正答率 ${rate}％</div>
    <h4>間違えた問題（${missed.length}問）</h4>
    ${missed.length ? reviewList(missed) : '<p>全問正解です。</p>'}
    ${correct ? `<details><summary>正解した問題の解説（${correct}問）</summary>${reviewList(right)}</details>` : ''}
    <div class="completion-actions">
     ${missed.length ? action('retry-missed', '間違えた問題だけ解き直す', true) : ''}
     ${action('restart', '全60問を解き直す', !missed.length)}
    </div>${source(exam)}`);
  } else {
   const reviewing = reviewIndex !== null;
   const feedback = reviewing || run.phase === 'feedback';
   const i = reviewIndex ?? currentIndex(run);
   const n = run.numbers[i];
   const [topic, ...paragraphs] = exam.explanations[n];
   const [page, width, height, bits] = images[n];
   const picked = run.answers[i];
   const correct = exam.answers[n];
   const isCorrect = picked === correct;
   const step = run.numbers.length === session.all.length
    ? `問${n + 1} / ${session.all.length}`
    : `問${n + 1}（解き直し ${i + 1} / ${run.numbers.length}）`;
   const previous = run.phase !== 'results' && i > 0 ? action('previous', '前の問題へ戻る') : '';
   const quiz = `<form id="completion-answer">
    <fieldset><legend>答えを一つ選ぶ</legend><div class="completion-options">
    ${[...session.choices].map(a => `<label><input type="radio" name="completion-choice" value="${a}" ${session.pendingAnswer === a ? 'checked' : ''}><span>${a}</span></label>`).join('')}
    </div></fieldset>
    <div class="completion-actions">
     ${previous}<button type="submit" class="primary" ${session.pendingAnswer ? '' : 'disabled'}>回答を確定</button>
    </div>
    </form>`;
   const explanation = `<section class="feedback ${isCorrect ? '' : 'wrong'}" aria-labelledby="completion-feedback-title">
    <h4 id="completion-feedback-title" tabindex="-1">${isCorrect ? '正解' : '不正解'} · あなたの回答 ${picked} · 正解 ${correct}</h4>
    <p><strong>当サイト作成の解説　${escapeHTML(topic)}</strong></p>
    ${paragraphs.map(p => '<p>' + escapeHTML(p) + '</p>').join('')}
    <p class="note"><a href="${exam.answerUrl}#page=2" target="_blank" rel="noopener">IPA公式解答</a></p>
    </section>
    <div class="completion-actions">
    ${previous}
    ${run.phase === 'results' ? action('results', '学習結果に戻る', true) :
      action('next', i + 1 === run.numbers.length ? '学習結果を見る' : '次へ', true)}
    </div>`;
   shell(`<div class="completion-question-head">
    <h3 id="completion-question" tabindex="-1">${step}</h3>
    <button type="button" data-completion-action="zoom" aria-controls="completion-image" aria-pressed="false">問題画像を拡大</button>
    </div>
    <div id="completion-image" class="completion-image" role="region" aria-label="公式問題画像">
     <img src="data:image/webp;base64,${bits}" width="${width}" height="${height}" alt="IPA公式 問${n + 1}の問題文と選択肢">
    </div>
    ${feedback ? explanation : quiz}${source(exam, n + 1, page)}`);
  }
  const focus = session.warning ? main.querySelector('.mock-warning') :
   main.querySelector(target) || main.querySelector('#completion-title');
  const details = focus.closest('details');
  if (details) details.open = true;
  focus.focus({preventScroll: true});
  focus.scrollIntoView({block: 'start'});
 }

 function open(edition) {
  active = edition;
  active.session.resume();
  activeMockExamId = null;
  current = null;
  renderTree();
  if (typeof matchMedia === 'function' && matchMedia('(max-width:760px)').matches) setTocOpen(false);
  reviewIndex = null;
  render();
 }

 for (const [entry, exam, images] of editions) {
  const button = $(entry);
  if (!button) continue;
  const session = createCompletionAttempt(exam, () => localStorage);
  const openEdition = () => open({exam, images, session});
  if (button.dataset) button.dataset.examPage = entry;
  examPageRenderers.set(entry, openEdition);
  button.addEventListener('click', () => visitStudyPage(entry, openEdition));
 }

 main.addEventListener('change', event => {
  if (event.target.name === 'completion-choice' && event.target.form?.id === 'completion-answer') {
   active.session.select(event.target.value);
   event.target.form.querySelector('button[type="submit"]').disabled = false;
  }
 });

 main.addEventListener('submit', event => {
  if (event.target.id !== 'completion-answer') return;
  event.preventDefault();
  const answer = event.target.querySelector('input:checked')?.value;
  if (active?.session.submit(answer)) render('#completion-feedback-title');
 });

 main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !active) return;
  const {session} = active;
  const run = session.attempt;
  if (button.hasAttribute('data-completion-review')) {
   const n = Number(button.dataset.completionReview);
   if (run?.phase === 'results' && run.numbers.includes(n)) {
    reviewIndex = run.numbers.indexOf(n);
    render('#completion-question');
   }
   return;
  }
  switch (button.dataset.completionAction) {
   case 'begin':
    if (!session.attempt) {
     session.begin();
     render('#completion-question');
    }
    break;
   case 'previous': {
    if (!run || run.phase === 'results') break;
    const i = reviewIndex ?? currentIndex(run);
    if (i > 0) {
     reviewIndex = i - 1;
     render('#completion-question');
    }
    break;
   }
   case 'next':
    if (reviewIndex !== null && run && run.phase !== 'results') {
     const next = reviewIndex + 1;
     reviewIndex = next < currentIndex(run) ? next : null;
     render('#completion-question');
    } else if (session.advance()) {
     render(session.attempt.phase === 'results' ? '#completion-results' : '#completion-question');
    }
    break;
   case 'results': {
    const number = run.numbers[reviewIndex];
    reviewIndex = null;
    render(`[data-completion-review="${number}"]`);
    break;
   }
   case 'restart':
   case 'retry-missed':
    if (confirm('現在の結果を置き換えて、解き直しますか？')) {
     session.begin(button.dataset.completionAction === 'retry-missed' ? session.missed() : session.all);
     reviewIndex = null;
     render('#completion-question');
    }
    break;
   case 'zoom': {
    const region = $('#completion-image');
    const expanded = region.classList.toggle('is-expanded');
    button.setAttribute('aria-pressed', String(expanded));
    if (expanded) region.tabIndex = 0;
    else region.removeAttribute('tabindex');
    break;
   }
  }
 });
}

if (typeof completionExam20260726 !== 'undefined') {
 setupCompletionStudy([
  ['#completion-open', completionExam20260726, completionExamImages20260726],
  ['#completion-jan-open', completionExam20260125, completionExamImages20260125]
 ]);
}
