"use strict";

const practiceSaveKey = "tefudacho.practice.v1";
const practiceModes = ["algorithm", "library", "mixed"];
const practiceStages = ["method", "reason", "implementation"];
const practiceKinds = ["all", "ordered", "five", "unseen", "review", "related"];
const shortPracticeKinds = new Set(["five", "review", "related"]);

function makeRound(cards, kind = "all", id = newRoundId()) {
  return {
    id, cards, kind, index: 0, finished: false, visited: new Set(),
    answers: Object.fromEntries(practiceStages.map(stage => [stage, new Set()]))
  };
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function preferItems(items, predicate) {
  const preferred = items.filter(predicate);
  return preferred.length ? preferred : items;
}

// Broad subjects keep a five-card exercise from becoming five variations on graphs or sums.
function practiceSubject(card) { return card.subject; }

function selectCards(cards, filters) {
  return cards.filter(c => (filters.extra || !c.extra)
    && (!filters.levels.length || filters.levels.includes(c.level))
    && (!filters.subject || filters.subject === c.subject));
}

// The end cards use the same idea in different settings. The intervening topics vary.
const transferFamilies = [
  ["abc365_c", "abc146_c", "abc174_e"], ["abc007_3", "abc168_d", "abc383_c"],
  ["abc240_c", "abc204_d"], ["abc177_d", "abc120_d"], ["abc212_c", "arc084_a"],
  ["abc217_d", "abc253_c"], ["abc128_b", "abc171_b"]
];


const practiceKey = "tefudacho.practice.v2.";
function newRoundId() {
  return globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
}
function slotOf(kind) { return shortPracticeKinds.has(kind) ? "short" : "normal"; }
class PracticeState {
  constructor(algorithmCards, libraryCards, storage, entry = {}) {
    try { this.storage = storage === undefined ? globalThis.localStorage : storage; }
    catch { this.storage = null; }
    this.catalog = { algorithm: algorithmCards, library: libraryCards, mixed: [...algorithmCards, ...libraryCards] };
    this.byTask = new Map(this.catalog.mixed.map(card => [card.task, card]));
    this.libraryIds = new Set(libraryCards.map(card => card.task));
    const old = this.read(practiceSaveKey, true);
    const legacy = old?.version === 1 ? old : {};
    const mode = this.read("mode") ?? legacy.mode;
    const stage = this.read("stage") ?? legacy.stage;
    this.mode = practiceModes.includes(mode) ? mode : "algorithm";
    this.stage = practiceStages.includes(stage) ? stage : "method";
    this.markedTasks = this.knownTasks(legacy.marked);
    this.seenTasks = this.knownTasks(legacy.seen);
    this.refreshFlags();
    this.filters = {};
    this.rounds = {};
    this.normalRounds = {};
    for (const name of practiceModes) {
      this.filters[name] = this.savedFilters(name);
      if (!this.read("filters." + name)) this.write("filters." + name, this.filters[name]);
      const saved = legacy.rounds?.[name];
      const short = shortPracticeKinds.has(saved?.kind);
      const normal = this.loadSlot(name, "normal", short ? null : saved);
      this.normalRounds[name] = normal;
      const active = this.read("active." + name) ?? (short ? "short" : "normal");
      this.rounds[name] = active === "short" ? this.loadSlot(name, "short", short ? saved : null) || normal : normal;
    }
    if (!entry.deferVisit) this.visit();
  }

  savedFilters(mode) {
    const saved = this.read("filters." + mode);
    const blank = { levels: [], subject: "", extra: false };
    if (!saved || !Array.isArray(saved.levels)) {
      // Keep all old cards available when upgrading a pre-filter round.
      blank.extra = !!this.read("round." + mode + ".normal") || !!this.read(practiceSaveKey,true);
      return blank;
    }
    const filters = { levels: saved.levels.filter(l => /^[B-F]$/.test(l)), subject: saved.subject || "", extra: !!saved.extra };
    return selectCards(this.catalog[mode],filters).length ? filters : blank;
  }

  pool(mode = this.mode, filters = this.filters[mode]) {
    return selectCards(this.catalog[mode], filters);
  }

  applyFilters(filters) {
    const mode = this.mode, cards = this.pool(mode, filters);
    if (!cards.length) return false;
    if (JSON.stringify(this.filters[mode]) === JSON.stringify(filters)) return true;
    this.filters[mode] = filters;
    this.write("filters." + mode, filters);
    // Do not mark the first normal card as seen when starting a short set.
    const normal = makeRound(cards, "ordered");
    const previous = this.normalRounds[mode];
    this.normalRounds[mode] = this.rounds[mode] = normal;
    this.writeSpec(mode, normal);
    this.write("active." + mode, "normal");
    this.cleanRetired(previous?.id);
    return true;
  }

  relatedFamilies(pool) {
    const families = transferFamilies.map(ids => pool.filter(card => ids.includes(card.task)));
    const topics = new Map();
    for (const card of pool) {
      if (!topics.has(card.topic)) topics.set(card.topic, []);
      topics.get(card.topic).push(card);
    }
    return [...families,...topics.values()].filter(group => group.length >= 2);
  }

  get deck() {
    const { cards, index, kind, finished, answers, visited } = this.rounds[this.mode];
    return { cards, index, kind, finished, visited, opened: answers[this.stage] };
  }
  get card() { const { cards, index } = this.rounds[this.mode]; return cards[index]; }
  isMarked(task) { return this.markedTasks.has(task); }
  seen(task) { return this.seenTasks.has(task); }

  read(key, legacy = false) {
    try { return JSON.parse(this.storage?.getItem(legacy ? key : practiceKey + key) ?? "null"); }
    catch { return null; }
  }

  write(key, value) {
    try { this.storage?.setItem(practiceKey + key, JSON.stringify(value)); }
    catch { this.storage = null; }
  }

  knownTasks(ids) {
    return new Set(Array.isArray(ids) ? ids.filter(id => this.byTask.has(id)) : []);
  }

  refreshFlags() {
    if (!this.storage) return false;
    let changed = false;
    for (const id of this.byTask.keys()) {
      const mark = this.read("mark." + id);
      if (typeof mark === "boolean" && mark !== this.isMarked(id)) {
        if (mark) this.markedTasks.add(id); else this.markedTasks.delete(id);
        changed = true;
      }
      if (!this.seen(id) && this.read("seen." + id) === true) this.seenTasks.add(id);
    }
    return changed;
  }

  // Specifications change only when a new round starts. Per-card keys are independent,
  // so simultaneous reveals on different cards (or stages) never replace each other.
  loadSlot(mode, slot, fallback) {
    const key = "round." + mode + "." + slot;
    const existing = this.read(key);
    const spec = existing || fallback;
    const pool = this.pool(mode);
    const allowed = new Set(pool.map(c => c.task));
    const ids = [...this.knownTasks(spec?.cards)].filter(id => allowed.has(id));
    let round;
    if (ids.length && practiceKinds.includes(spec?.kind) && slotOf(spec.kind) === slot) {
      const cards = ids.map(id => this.byTask.get(id));
      if (slot === "normal") {
        const present = new Set(ids);
        cards.push(...pool.filter(c => !present.has(c.task)));
      }
      round = makeRound(cards, spec.kind, typeof spec.id === "string" && spec.id ? spec.id : newRoundId());
      const cursor = this.read("data." + round.id + ".cursor") || spec;
      round.index = Math.max(0, ids.indexOf(cursor.current));
      round.finished = slot === "short" && cursor.finished === true && round.index === cards.length - 1;
      for (const stage of practiceStages) {
        round.answers[stage] = new Set([...this.knownTasks(spec.answers?.[stage])].filter(id => allowed.has(id) && ids.includes(id)));
      }
      round.visited = new Set([...this.knownTasks(spec.visited)].filter(id => ids.includes(id)));
      if (!existing) {
        // v1 did not record per-round visits. Only the cursor and revealed answers are certain.
        if (this.seen(cards[round.index].task)) round.visited.add(cards[round.index].task);
        for (const answers of Object.values(round.answers)) for (const id of answers) round.visited.add(id);
      }
      this.mergeProgress(round);
    } else {
      if (slot === "short") return null;
      round = makeRound(mode === "mixed" ? this.shuffled(pool) : pool.slice());
    }
    if (!existing || existing.id !== round.id) this.writeSpec(mode, round);
    return round;
  }

  writeSpec(mode, round) {
    this.write("round." + mode + "." + slotOf(round.kind), {
      id: round.id, kind: round.kind, cards: round.cards.map(c => c.task),
      current: round.cards[round.index]?.task, finished: round.finished, visited: [...round.visited],
      answers: Object.fromEntries(practiceStages.map(s => [s, [...round.answers[s]]]))
    });
  }

  mergeProgress(round) {
    if (!this.storage) return false;
    let changed = false;
    const prefix = "data." + round.id + ".";
    for (const c of round.cards) {
      if (!round.visited.has(c.task) && this.read(prefix + "visit." + c.task)) {
        round.visited.add(c.task); changed = true;
      }
      for (const s of practiceStages) {
        if (!round.answers[s].has(c.task) && this.read(prefix + s + "." + c.task)) {
          round.answers[s].add(c.task); changed = true;
        }
      }
    }
    return changed;
  }

  currentRoundIsActive() {
    if (!this.storage) return true;
    const round = this.rounds[this.mode], slot = slotOf(round.kind);
    const stored = this.read("active." + this.mode);
    const active = stored === "short" || stored === "normal" ? stored : slot;
    return slot === active && this.read("round." + this.mode + "." + slot)?.id === round.id;
  }

  refresh() {
    if (!this.storage) return false;
    const changed = this.refreshFlags();
    if (!this.currentRoundIsActive()) {
      this.restoreActive(this.mode);
      return true;
    }
    return this.mergeProgress(this.rounds[this.mode]) || changed;
  }

  restoreActive(mode) {
    if (!this.storage) return;
    this.filters[mode] = this.savedFilters(mode);
    const stored = this.read("active." + mode);
    const slot = stored === "short" || stored === "normal" ? stored : slotOf(this.rounds[mode].kind);
    const round = this.loadSlot(mode, slot) || this.loadSlot(mode, "normal");
    this.rounds[mode] = round;
    if (slotOf(round.kind) === "normal") this.normalRounds[mode] = round;
  }

  cleanRetired(id) {
    if (!this.storage || !id) return;
    const prefix = practiceKey + "data." + id + ".";
    try {
      for (let i = this.storage.length - 1; i >= 0; i--) {
        const key = this.storage.key(i);
        if (key?.startsWith(prefix)) this.storage.removeItem(key);
      }
    } catch { /* Retired keys are never consulted for a new generation. */ }
  }

  activateNew(mode, round) {
    const slot = slotOf(round.kind);
    const previous = this.read("round." + mode + "." + slot);
    this.mode = mode;
    this.rounds[mode] = round;
    if (slot === "normal") this.normalRounds[mode] = round;
    this.writeSpec(mode, round);
    this.write("active." + mode, slot);
    this.write("mode", mode);
    this.cleanRetired(previous?.id);
    this.visit();
    return true;
  }

  noteSeen(tasks) {
    for (const task of tasks) {
      if (!this.byTask.has(task) || this.seen(task)) continue;
      this.seenTasks.add(task);
      this.write("seen." + task, true);
    }
  }

  savePosition() {
    const round = this.rounds[this.mode];
    this.write("data." + round.id + ".cursor", {current: this.card.task, finished: round.finished});
  }

  visit() {
    const round = this.rounds[this.mode];
    if (!round.finished) {
      this.noteSeen([this.card.task]);
      round.visited.add(this.card.task);
    }
    if (!this.currentRoundIsActive()) return;
    if (!round.finished) this.write("data." + round.id + ".visit." + this.card.task, true);
    this.savePosition();
  }

  toggleMark(task = this.card?.task) {
    if (!this.byTask.has(task)) return false;
    const marked = this.read("mark." + task);
    const add = !(typeof marked === "boolean" ? marked : this.isMarked(task));
    if (add) this.markedTasks.add(task); else this.markedTasks.delete(task);
    this.write("mark." + task, add);
    return add;
  }

  switchMode(mode) {
    if (!practiceModes.includes(mode)) return false;
    if (this.mode !== mode) this.restoreActive(mode);
    this.mode = mode;
    this.write("mode", mode);
    this.visit();
    return true;
  }

  resumeCurrent() {
    // Standalone card viewing does not own the training cursor. Another tab
    // may have advanced it, switched modes, or completed a round meanwhile.
    if (this.storage) {
      const mode = this.read("mode"), stage = this.read("stage");
      if (practiceModes.includes(mode)) this.mode = mode;
      if (practiceStages.includes(stage)) this.stage = stage;
      this.refreshFlags();
      this.restoreActive(this.mode);
    }
    this.visit();
    return true;
  }

  resumeNormal() {
    const normal = this.storage ? this.loadSlot(this.mode, "normal") : this.normalRounds[this.mode];
    this.normalRounds[this.mode] = this.rounds[this.mode] = normal;
    this.write("active." + this.mode, "normal");
    this.write("mode", this.mode);
    this.visit();
    return true;
  }

  setStage(stage) {
    if (!practiceStages.includes(stage)) return false;
    this.stage = stage;
    this.write("stage", stage);
    return true;
  }

  reveal() {
    if (this.deck.finished || !this.card) return false;
    const round = this.rounds[this.mode];
    round.answers[this.stage].add(this.card.task);
    if (this.currentRoundIsActive()) this.write("data." + round.id + "." + this.stage + "." + this.card.task, true);
    return true;
  }

  shuffled(cards, current, unseenFirst = false) {
    const pool = cards.slice(), order = [], counts = new Map();
    for (const card of cards) counts.set(card.topic, (counts.get(card.topic) || 0) + 1);
    while (pool.length) {
      const last = order.at(-1);
      const majority = [...counts].find(([, count]) => count > pool.length / 2);
      let choices = unseenFirst ? preferItems(pool, card => !this.seen(card.task)) : pool;
      choices = preferItems(choices, card => card.topic !== last?.topic);
      if (majority) choices = preferItems(choices, card => card.topic === majority[0]);
      if (!last) choices = preferItems(choices, card => card !== current);
      else choices = preferItems(choices, card => this.libraryIds.has(card.task) !== this.libraryIds.has(last.task));
      if (last) choices = preferItems(choices, c => (c.source || c.task) !== (last.source || last.task));
      const card = randomItem(choices);
      order.push(card);
      pool.splice(pool.indexOf(card), 1);
      counts.set(card.topic, counts.get(card.topic) - 1);
    }
    return order;
  }

  fiveCards(cards, limit, current) {
    const pool = this.shuffled(cards, current, true), selected = [], counts = new Map(), topics = new Set();
    while (pool.length && selected.length < limit) {
      const minCount = Math.min(...pool.map(card => counts.get(practiceSubject(card)) || 0));
      let choices = pool.filter(card => (counts.get(practiceSubject(card)) || 0) === minCount);
      choices = preferItems(choices, card => !topics.has(card.topic));
      if (selected.length) choices = preferItems(choices, card => this.libraryIds.has(card.task) !== this.libraryIds.has(selected.at(-1).task));
      if (!selected.length) choices = preferItems(choices, card => card !== current);
      const card = choices[0], subject = practiceSubject(card);
      counts.set(subject, minCount + 1);
      topics.add(card.topic);
      selected.push(card);
      pool.splice(pool.indexOf(card), 1);
    }
    return selected;
  }

  relatedCards(pool) {
    const families = this.relatedFamilies(pool);
    if (!families.length) return [];
    const family = randomItem(preferItems(families, group => group.some(card => !this.seen(card.task))));
    const first = randomItem(preferItems(family, card => card !== this.card));
    const last = randomItem(family.filter(card => card !== first));
    const fillers = this.fiveCards(pool.filter(card => card.topic !== first.topic && card.topic !== last.topic), 3);
    return [first, ...fillers, last];
  }

  start(kind, mode = this.mode, randomize = false) {
    if (!practiceKinds.includes(kind) || !practiceModes.includes(mode)) return false;
    const pool = this.pool(mode);
    let cards;
    switch (kind) {
      case "ordered": cards = pool; break;
      case "five": cards = this.fiveCards(pool, 5, this.card); break;
      case "related": cards = this.relatedCards(pool); break;
      case "review": cards = this.shuffled(pool.filter(card => this.isMarked(card.task)), this.card); break;
      case "unseen": cards = this.shuffled(pool, this.card, true); break;
      default: cards = randomize || mode === "mixed" ? this.shuffled(pool, this.card) : pool.slice();
    }
    if (!cards.length) return false;
    return this.activateNew(mode, makeRound(cards, kind));
  }

  shuffle() {
    if (!this.currentRoundIsActive()) this.restoreActive(this.mode);
    const {cards,kind} = this.deck;
    if (kind === "five") return this.activateNew(this.mode, makeRound(this.shuffled(cards, this.card), kind));
    return this.start(kind === "ordered" ? "all" : kind, this.mode, true);
  }

  jump(index) {
    const round = this.rounds[this.mode];
    if (!Number.isInteger(index) || index < 0 || index >= round.cards.length) return false;
    round.index = index;
    round.finished = false;
    this.visit();
    return true;
  }

  move(step) {
    if (step !== 1 && step !== -1) return false;
    const round = this.rounds[this.mode];
    if (round.finished) return step === -1 && this.jump(round.index);
    if (round.index + step < round.cards.length) return this.jump(round.index + step);
    if (!this.currentRoundIsActive()) {
      this.restoreActive(this.mode);
      this.visit();
      return true;
    }
    if (shortPracticeKinds.has(round.kind)) {
      round.finished = true;
      this.savePosition();
    } else if (round.kind === "unseen") {
      return this.start("unseen");
    } else {
      return this.activateNew(this.mode, makeRound(round.cards,round.kind));
    }
    return true;
  }
}
