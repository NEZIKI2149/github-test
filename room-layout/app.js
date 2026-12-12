import {createPlan} from './plan.js';
import {createEditor} from './editor.js';
import {measure, warnings} from './geometry.js';
import {serialize, parseFile, readLocal, writeLocal} from './storage.js';
import {icon, fillIcons} from './icons.js';

const $ = id => document.getElementById(id);
const labels = {top:'上',right:'右',bottom:'下',left:'左'};
const decisions = {pending:'保留',keep:'持参',replace:'買い替え候補'};
const groups = {item:'items',door:'doors',pillar:'pillars'};
const cm = value => Number(value.toFixed(2)).toLocaleString('ja-JP');
const dimensions = object => cm(object.width) + ' × ' + cm(object.depth) + ' cm';
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const glyph = (name, className='') => '<i data-icon="' + name + '" class="' + className + '">' + icon(name) + '</i>';

function blankPlan() {
  return {room:{name:'私の部屋',width:360,depth:300},items:[],pillars:[],doors:[]};
}
function samplePlan() {
  const room = {name:'サンプルの洋室',width:450,depth:340};
  const entries = [
    ['bed','シングルベッド',100,195,15,16],['desk','デスク',120,65,310,15],
    ['sofa','2人掛けソファ',155,76,275,244],['table','ローテーブル',88,46,309,167],
    ['shelf','本棚',85,32,18,292]
  ];
  const items = entries.map(([kind,name,width,depth,x,y]) => ({
    id:'sample-' + kind,kind,name,width,depth,x,y,rotation:0,placed:true,decision:'pending'
  }));
  return {room,items,pillars:[],doors:[{id:'entry',name:'入口ドア',wall:'bottom',offset:118,width:80,hinge:'start',swing:'in'}]};
}

let plan = readLocal() ?? samplePlan();
let tab = 'items', selected = null, mode = 'select', zoom = 1, measureEdges = [];
let creating = false, dragStart = null, noticeTimer;
const undoStack = [], redoStack = [];
const entity = id => [...plan.items,...plan.pillars,...plan.doors].find(obj => obj.id === id);
const typeOf = id => Object.keys(groups).find(type => plan[groups[type]].some(obj => obj.id === id));
function say(message) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  $('notice').hidden = false;
  noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 4800);
}
function persist() {
  const status = $('save-status');
  try {
    writeLocal(plan);
    status.classList.remove('error');
    status.lastElementChild.textContent = 'この端末に保存済み';
  } catch (error) {
    status.classList.add('error');
    status.lastElementChild.textContent = '自動保存できません';
    say(error.message);
  }
}
function remember(before) {
  if (undoStack.length >= 50) undoStack.shift();
  undoStack.push(before);
  redoStack.length = 0;
}
function commit(change) {
  const before = structuredClone(plan);
  change();
  remember(before);
  persist();
  render();
}
function historyStep(from,to) {
  if (!from.length) return;
  to.push(plan);
  plan = from.pop();
  if (!entity(selected)) selected = null;
  measureEdges = measureEdges.filter(edge => edge && (edge.id === 'room' || entity(edge.id)));
  persist();
  render();
}

const canvas = createPlan($('plan'), {
  select(id) {
    selected = id;
    if (id) tab = typeOf(id) === 'item' ? 'items' : 'room';
    render();
  },
  move(id,x,y,final) {
    const object = entity(id);
    if (!object) return;
    if (!dragStart) dragStart = structuredClone(plan);
    object.x = Math.min(20000,Math.max(-20000,Math.round(x*10)/10));
    object.y = Math.min(20000,Math.max(-20000,Math.round(y*10)/10));
    if (final) {
      const prior = [...dragStart.items,...dragStart.pillars].find(entry => entry.id === id);
      if (prior && (prior.x !== object.x || prior.y !== object.y)) {
        remember(dragStart);
        persist();
      }
      dragStart = null;
      render();
    } else draw();
  },
  edge(edge) {
    if (measureEdges[0] && measureEdges[1]) measureEdges = [];
    measureEdges[measureEdges[0] ? 1 : 0] = edge;
    render();
  }
});
const editor = createEditor($('editor'), {
  save(type,object,id) {
    commit(() => {
      if (type === 'room') {
        if (creating) {
          plan = blankPlan();
          selected = null; measureEdges = []; mode = 'select'; zoom = 1; tab = 'room';
        }
        plan.room = object;
      } else {
        const list = plan[groups[type]];
        if (id) list[list.findIndex(entry => entry.id === id)] = object;
        else list.push(object);
        selected = object.id;
        tab = type === 'item' ? 'items' : 'room';
      }
    });
    creating = false;
  },
  remove(type,id) {
    commit(() => {
      plan[groups[type]] = plan[groups[type]].filter(obj => obj.id !== id);
      selected = null;
      measureEdges = measureEdges.filter(edge => edge && edge.id !== id);
    });
  }
});
function edit(type,id = null) {
  creating = false;
  if (type !== 'room' && !id && plan.items.length + plan.pillars.length + plan.doors.length >= 500) {
    say('家具・柱・ドアは合計500個まで登録できます。');
    return;
  }
  editor.open(type,plan,id);
}

function row(object,type) {
  const kind = type === 'item' ? object.kind : type, chosen = selected === object.id;
  const details = type === 'door' ? labels[object.wall]+'の壁 · 開口 '+cm(object.width)+' cm' : dimensions(object);
  const tags = [];
  if (type === 'item' && !object.placed) tags.push('未配置');
  if (type === 'item' && (chosen || object.decision !== 'pending')) tags.push(decisions[object.decision]);
  let html = '<div class="item-wrap' + (chosen?' chosen':'') + '"><button class="list-row" data-action="pick" data-id="' + object.id + '" aria-expanded="' + chosen + '"><span class="thumb '+kind+'">' + icon(kind) + '</span><span class="row-copy"><strong>' + escape(object.name) + '</strong><span class="details">' + details + (tags.length?'<span class="substatus">'+tags.join(' · ')+'</span>':'') + '</span></span>' + glyph(chosen?'down':'right','arrow') + '</button>';
  if (chosen) {
    html += '<div class="item-tools"><div class="actions-line">' + shortButton('edit',object.id,'pencil','編集');
    if (type === 'item') {
      if (object.placed) html += shortButton('rotate',object.id,'rotate','90°回転');
      html += shortButton('toggle-placement',object.id,object.placed?'unplace':'place',object.placed?'配置から外す':'配置する');
    }
    html += '</div></div>';
  }
  return html + '</div>';
}
function shortButton(action,id,iconName,label) {
  return '<button class="short-button" data-action="'+action+'" data-id="'+id+'">'+glyph(iconName)+label+'</button>';
}
function renderSide() {
  const side = $('side-content'), active = document.activeElement;
  const previous = side.contains(active) ? [active.dataset.action,active.dataset.id] : null;
  if (tab === 'items') {
    side.innerHTML = '<div class="side-heading"><h2>家具リスト</h2><span class="count">' + plan.items.length + '件</span></div><div class="item-list">' +
      (plan.items.length?plan.items.map(item => row(item,'item')).join(''):'<p class="empty">手持ちの家具の幅と奥行きを登録しましょう。</p>') +
      '</div><button class="add-line" data-action="add">'+glyph('plus')+'家具を追加</button>';
  } else {
    let content = '<div class="side-heading"><h2>部屋の設定</h2></div><button class="list-row" data-action="room"><span class="thumb room">'+icon('room')+'</span><span class="row-copy"><strong>'+escape(plan.room.name)+'</strong><span class="details">'+dimensions(plan.room)+'</span></span>'+glyph('pencil','arrow')+'</button>';
    for (const [type,title,action] of [['door','ドア','add-door'],['pillar','柱・出っ張り','add-pillar']]) {
      const objects = plan[groups[type]];
      content += '<div class="section-top"><h3>'+title+'（'+objects.length+'）</h3>'+shortButton(action,'','plus','追加')+'</div><div class="item-list">'+objects.map(obj => row(obj,type)).join('')+'</div>';
    }
    side.innerHTML = content;
  }
  if (previous) Array.from(side.querySelectorAll('button')).find(b => b.dataset.action === previous[0] && b.dataset.id === previous[1])?.focus({preventScroll:true});
}
function draw() {
  const issues = warnings(plan), measurement = measure(plan,...measureEdges);
  canvas.render(plan,{selected,mode,zoom,measureEdges:measureEdges.filter(Boolean),measurement,warnings:issues});
  $('check-icon').classList.toggle('warn',issues.length>0);
  const report = issues.length
    ? '<ul>'+issues.map(w => '<li>'+escape(w.message)+'</li>').join('')+'</ul>'
    : plan.items.some(item => item.placed) ? '家具の重なり・はみ出し・ドアとの干渉はありません。' : '家具を配置すると、重なりやはみ出しを確認できます。';
  if ($('checks').innerHTML !== report) $('checks').innerHTML = report;
  return measurement;
}
function renderMeasures(result) {
  const panel = $('measurement-panel');
  panel.hidden = mode !== 'measure';
  if (panel.hidden) return;
  const objects = [{id:'room',name:'部屋'},...plan.items.filter(i=>i.placed),...plan.pillars];
  const feedback = result ? cm(result.distance)+' cm' : measureEdges[0] && measureEdges[1] ? '向かい合い、幅の重なる辺を選んでください' : '辺を2つ選択';
  const selectBox = index => {
    const edge = measureEdges[index];
    let options = '<option value="">辺を選択</option>';
    for (const object of objects) {
      options += '<optgroup label="' + escape(object.name) + '">';
      for (const side of Object.keys(labels)) {
        options += '<option value="' + object.id + ':' + side + '"' + (edge?.id===object.id && edge.side===side?' selected':'') + '>' + escape(object.name)+'・'+labels[side] + (object.id==='room'?'の壁':'辺')+'</option>';
      }
      options += '</optgroup>';
    }
    return '<label>'+ (index+1) +'辺目<select id="edge-'+index+'">'+options+'</select></label>';
  };
  panel.innerHTML = '<div class="measure-title"><strong>辺と辺の距離</strong><output aria-live="polite">' + feedback + '</output></div><div class="measure-fields">' + selectBox(0)+selectBox(1)+'</div>';
}
function render() {
  const {room} = plan;
  $('room-title').textContent = room.name;
  const showingSample = room.name === 'サンプルの洋室' && plan.items.some(item => item.id.startsWith('sample-'));
  $('main-action').dataset.action = showingSample ? 'new' : 'add';
  $('main-action').lastElementChild.textContent = showingSample ? '新しい部屋を作る' : '家具を追加';
  $('room-size').textContent = dimensions(room);
  $('room-area').textContent = cm(room.width*room.depth/10000)+' m²';
  $('tab-items').setAttribute('aria-pressed',tab==='items');
  $('tab-room').setAttribute('aria-pressed',tab==='room');
  $('mode-select').setAttribute('aria-pressed',mode==='select');
  $('mode-measure').setAttribute('aria-pressed',mode==='measure');
  $('undo').disabled = !undoStack.length; $('redo').disabled = !redoStack.length;
  $('zoom-in').disabled = zoom>=3; $('zoom-out').disabled = zoom<=1;
  $('zoom-fit').textContent = Math.round(zoom*100)+'%';
  $('canvas-hint').textContent = mode==='select' ? '家具をドラッグして移動できます。' : '測りたい辺を図面か下の一覧で2つ選んでください。';
  renderSide();
  renderMeasures(draw());
}
function toggleMenu(open) {
  $('file-menu').hidden = !open;
  $('file-toggle').setAttribute('aria-expanded',open);
}
function zoomBy(delta) { zoom = Math.min(3,Math.max(1,zoom+delta)); render(); }
function changeMode(next) {
  mode = next;
  render();
}
fillIcons();
$('file-toggle').onclick = () => toggleMenu($('file-menu').hidden);
$('tab-items').onclick = () => {tab='items'; render();};
$('tab-room').onclick = () => {tab='room'; render();};
$('mode-select').onclick = () => changeMode('select');
$('mode-measure').onclick = () => changeMode('measure');
$('undo').onclick = () => historyStep(undoStack,redoStack);
$('redo').onclick = () => historyStep(redoStack,undoStack);
$('zoom-in').onclick = () => zoomBy(.25);
$('zoom-out').onclick = () => zoomBy(-.25);
$('zoom-fit').onclick = () => {zoom=1; render();};
$('measurement-panel').onchange = ({target}) => {
  const index = target.id === 'edge-0' ? 0 : 1;
  const [id,side] = target.value.split(':');
  measureEdges[index] = id ? {id,side} : null;
  render();
  $('edge-'+index)?.focus({preventScroll:true});
};
function download() {
  try {
    const url = URL.createObjectURL(new Blob([serialize(plan)],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = plan.room.name.replace(/[\\/:*?"<>|]/g,'_') + '-間取り.json';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url),30000);
    say('配置ファイルを書き出しました。');
  } catch (error) {say(error.message);}
}
$('file-input').onchange = async ({target}) => {
  const file = target.files[0];
  target.value = '';
  if (!file) return;
  try {
    if (file.size > 2*1024*1024) throw new Error('2MB以下の配置ファイルを選んでください。');
    const imported = parseFile(await file.text());
    commit(() => {plan = imported; selected=null; tab='items'; measureEdges=[]; mode='select'; zoom=1;});
    say('配置ファイルを読み込みました。');
  } catch (error) { say(error.message); }
};
document.addEventListener('click',event => {
  if (!event.target.closest('.menu-wrap')) toggleMenu(false);
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const {action,id} = button.dataset;
  toggleMenu(false);
  if (action==='help') $('help-dialog').showModal();
  if (action==='close-help') $('help-dialog').close();
  if (action==='new') {creating=true; editor.open('new-room',blankPlan());}
  if (action==='import') $('file-input').click();
  if (action==='download') download();
  if (action==='room') edit('room');
  if (action==='add') edit('item');
  if (action==='add-door') edit('door');
  if (action==='add-pillar') edit('pillar');
  if (action==='pick') {selected=selected===id?null:id; render();}
  if (action==='edit') edit(typeOf(id),id);
  if (action==='rotate') commit(() => {const obj=entity(id); obj.rotation=(obj.rotation+90)%360;});
  if (action==='toggle-placement') commit(() => {
    const obj=entity(id); obj.placed=!obj.placed;
    if (!obj.placed) measureEdges = measureEdges.filter(edge => edge?.id !== id);
  });
});
document.addEventListener('keydown',event => {
  if (document.querySelector('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
  if (event.key==='Escape' && !$('file-menu').hidden) {toggleMenu(false); $('file-toggle').focus();}
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='z') {
    event.preventDefault();
    if (event.shiftKey) historyStep(redoStack,undoStack);
    else historyStep(undoStack,redoStack);
  }
});
render();
