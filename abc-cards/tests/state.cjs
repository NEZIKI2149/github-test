'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({});
for (const file of ['cards.js', 'trainer-state.js', 'lessons.js']) {
  vm.runInContext(readFileSync(join(__dirname, '..', file), 'utf8'), context, {filename: file});
}
// Deterministic shuffle exercises, including when this file is run from another directory.
vm.runInContext('let seed = 1234; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647', context);
const { algorithmCards, libraryCards, PracticeState, comparisonSets, cardClues } =
  vm.runInContext('({algorithmCards, libraryCards, PracticeState, comparisonSets, cardClues})', context);
const originals = Object.keys(cardClues);
const all = [...algorithmCards, ...libraryCards];
const patterns = algorithmCards.filter(c => !c.extra);
const byId = new Map(all.map(c => [c.task,c]));
const ids = cards => Array.from(cards, c => c.task);
const stages = ['method', 'reason', 'implementation'];
const filters = {levels: ['C', 'D'], subject: '', extra: false};

class MemoryStorage extends Map {
  get length() { return this.size; }
  key(i) { return Array.from(this.keys())[i] ?? null; }
  getItem(k) { return this.get(k) ?? null; }
  setItem(k, v) { this.set(k, String(v)); }
  removeItem(k) { this.delete(k); }
}
function create(storage = new MemoryStorage()) {
  return new PracticeState(algorithmCards, libraryCards, storage);
}

test('86分類・241パターン、登場目安は分類で共通', () => {
  assert.equal(patterns.length, 241);
  assert.equal(new Set(patterns.map(c => c.ref)).size, 241);
  assert.equal(new Set(patterns.map(c => c.topic)).size, 86);
  for (const [level, groups, count] of [['B',4,7], ['C',25,88], ['D',37,100], ['E',16,39], ['F',4,7]]) {
    const items = patterns.filter(c => c.level === level);
    assert.equal(items.length, count, level);
    assert.equal(new Set(items.map(c => c.topic)).size, groups, level);
  }
  assert.equal(patterns.filter(c => c.topic === 'prefix-sum' && c.level === 'C').length, 9);
  assert.equal(patterns.filter(c => c.topic === 'answer-binary-search' && c.level === 'D').length, 7);
});

test('既存64問のIDと新規ID、実装へのリンク', () => {
  assert.equal(originals.length,64);
  assert.equal(byId.size,all.length);
  assert.ok(libraryCards.length >= 32);
  for (const task of originals) assert.ok(byId.has(task), task);
  for (const c of all) {
    assert.match(c.ref, /^(algo|std|acl)\/[\w-]+$/, c.task);
    assert.ok(c.goal && c.method && c.reason, c.task);
  }
  const refs = {
    abc365_c:'algo/abc-c13', abc174_e:'algo/abc-p73',
    abc007_3:'algo/grid-bfs', abc383_c:'algo/grid-bfs-multi',
    abc177_d:'algo/union-find', abc120_d:'algo/abc-a16',
    abc212_c:'std/bounds-1', abc141_d:'std/priority-queue-1'
  };
  for (const [task, ref] of Object.entries(refs)) assert.equal(byId.get(task).ref, ref, task);
  assert.ok(comparisonSets.length);
  for (const set of comparisonSets) {
    assert.equal(set.cards.length, 2);
    const targets = set.cards.map(id => byId.get(id)?.ref);
    assert.ok(targets.every(Boolean), set.id);
    assert.notEqual(targets[0], targets[1], set.id);
  }
});

test('全ステージで開封状態を独立して保存し、戻る・再開・シャッフルに反映', () => {
  const storage = new MemoryStorage();
  let state = create(storage);
  assert.ok(state.applyFilters(filters));
  assert.ok(state.start('ordered'));
  const cd = patterns.filter(c => filters.levels.includes(c.level));
  assert.equal(cd.length,188);
  assert.deepEqual(ids(state.deck.cards), ids(cd));
  state.jump(20);
  const task = state.card.task;
  state.toggleMark();
  for (const stage of stages) {
    assert.ok(state.setStage(stage));
    assert.equal(state.deck.opened.size, 0);
    assert.ok(state.reveal());
    state.move(1);
    assert.ok(!state.deck.opened.has(state.card.task));
    state.move(-1);
    assert.ok(state.deck.opened.has(task));
    state = create(storage);
    assert.equal(state.stage,stage);
    assert.equal(state.deck.index,20);
    assert.equal(state.card.task,task);
    assert.ok(state.deck.opened.has(task));
    assert.deepEqual([...state.filters.algorithm.levels], filters.levels);
    assert.ok(state.isMarked(task));
  }
  assert.ok(state.shuffle());
  assert.notEqual(state.card.task,task);
  assert.deepEqual(ids(state.deck.cards).sort(), ids(cd).sort());
  for (const stage of stages) {
    state.setStage(stage);
    assert.equal(state.deck.opened.size, 0);
  }
  assert.ok(state.isMarked(task));
  assert.ok(state.deck.cards.every((c,i,a) => !i || a[i-1].topic !== c.topic));
});

test('絞り込みを維持した5問練習、迷った問題の復習、未学習優先', () => {
  const storage = new MemoryStorage();
  let state = create(storage);
  state.applyFilters(filters);
  state.start('ordered');
  const normal = state.card.task;
  state.reveal();
  assert.equal(state.start('review'), false);
  state.toggleMark(normal);
  state.toggleMark(patterns.find(c => c.level === 'E').task);
  assert.ok(state.start('five'));
  const five = ids(state.deck.cards);
  assert.equal(new Set(five).size, 5);
  assert.ok(state.deck.cards.every(c => filters.levels.includes(c.level)));
  state.reveal();
  state.shuffle();
  assert.equal(state.deck.opened.size,0);
  assert.deepEqual(ids(state.deck.cards).sort(),five.sort());
  for (let i=0; i<5; i++) state.move(1);
  state = create(storage);
  assert.ok(state.deck.finished);
  assert.equal(state.deck.kind,'five');
  assert.ok(state.resumeNormal());
  assert.equal(state.card.task,normal);
  assert.ok(state.deck.opened.has(normal));
  assert.ok(state.start('review'));
  assert.deepEqual(ids(state.deck.cards),[normal]);
  state.shuffle();
  assert.deepEqual(ids(state.deck.cards),[normal]);
  const seen = new Set(state.seenTasks);
  state.start('unseen');
  const ordered = ids(state.deck.cards).map(id => seen.has(id));
  assert.equal(ordered.length,188);
  assert.equal(ordered[0],false);
  assert.equal(ordered.at(-1),true);
  assert.deepEqual(ordered,ordered.slice().sort());
});

test('混合、ライブラリ、分野別の切替と保存', () => {
  const storage = new MemoryStorage();
  const state = create(storage);
  state.applyFilters(filters);
  state.switchMode('library');
  assert.deepEqual(ids(state.deck.cards).sort(), ids(libraryCards).sort());
  state.switchMode('mixed');
  assert.deepEqual(ids(state.deck.cards).sort(),ids([...patterns,...libraryCards]).sort());
  assert.ok(state.applyFilters({...filters, subject:'グラフ'}));
  assert.ok(state.start('five'));
  assert.equal(state.deck.cards.length,5);
  assert.ok(state.deck.cards.every(c => c.subject === 'グラフ' && filters.levels.includes(c.level)));
  const resumed = create(storage);
  assert.equal(resumed.mode,'mixed');
  assert.equal(resumed.filters.mixed.subject,'グラフ');
  assert.deepEqual(ids(resumed.deck.cards),ids(state.deck.cards));
  resumed.switchMode('algorithm');
  assert.equal(resumed.pool().length,188);
  assert.ok(resumed.applyFilters({levels:[],subject:'',extra:true}));
  assert.equal(resumed.pool().length,algorithmCards.length);
});

test('旧版の学習位置と印を引き継ぎ、新しいカードも練習できる', () => {
  const storage = new MemoryStorage();
  const task = 'abc301_d';
  storage.setItem('tefudacho.practice.v1',JSON.stringify({
    version:1, mode:'algorithm', stage:'reason', marked:[task], seen:[task],
    rounds:{algorithm:{kind:'all', cards:['abc007_3',task], current:task, answers:{reason:[task]}}}
  }));
  const state = create(storage);
  assert.equal(state.card.task,task);
  assert.ok(state.deck.opened.has(task));
  assert.ok(state.isMarked(task));
  assert.deepEqual(ids(state.deck.cards).sort(),ids(algorithmCards).sort());
});

test('初期設定のまま再読込しても追加問題は勝手に含まれない', () => {
  const storage = new MemoryStorage();
  const initial = create(storage);
  assert.equal(initial.deck.cards.length,241);
  assert.equal(create(storage).deck.cards.length,241);
});

test('5問未満の候補では重複を出さず、0件の設定は元の練習を壊さない', () => {
  const state = create();
  const subject = patterns.find(c => c.level === 'F').subject;
  const narrow = {subject,levels:['F'],extra:false};
  const expected = patterns.filter(c => c.level === 'F' && c.subject === subject);
  assert.ok(expected.length && expected.length < 5);
  assert.ok(state.applyFilters(narrow));
  state.start('five');
  assert.deepEqual(ids(state.deck.cards).sort(), ids(expected).sort());
  const absent = patterns.find(c => !patterns.some(other => other.subject === c.subject && other.level === 'F'));
  assert.equal(state.applyFilters({...narrow, subject:absent.subject}), false);
  assert.equal(state.deck.kind,'five');
  assert.deepEqual(ids(state.deck.cards).sort(), ids(expected).sort());
});
