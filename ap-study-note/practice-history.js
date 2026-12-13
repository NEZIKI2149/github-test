// Each lesson owns one small record. Keys follow the question when its position changes.
class WrittenPracticeHistory {
  static record(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }

  constructor(lesson, questions) {
    this.key = "ap-study-note.written.v1." + lesson;
    this.questions = questions;
    this.ids = new Map(questions.map(question => {
      const content = JSON.stringify([question.prompt, question.options, question.answer, question.selfCheck]);
      let hash = 2166136261;
      for (let i = 0; i < content.length; i++) hash = Math.imul(hash ^ content.charCodeAt(i), 16777619);
      return [question, (hash >>> 0).toString(36)];
    }));
    this.data = {};
    this.refresh();
  }

  refresh() {
    try {
      const raw = localStorage.getItem(this.key);
      const data = raw === null ? {} : JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
      if (!this.unsaved) this.data = data;
      this.unavailable = false;
    } catch {
      this.unavailable = true;
    }
  }

  change(edit) {
    this.refresh();
    edit(this.data);
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
      this.unsaved = this.unavailable = false;
    } catch {
      // The current tab can still finish and review the exercise.
      this.unsaved = this.unavailable = true;
    }
  }

  item(question) {
    return this.data.items?.[this.ids.get(question)];
  }

  assessment(question) {
    const saved = this.item(question)?.assessment;
    return Array.isArray(saved?.checks) && saved.checks.length === question.selfCheck?.length ? saved : null;
  }

  targets(kind) {
    return this.questions.filter(question => kind === "incorrect" ? this.item(question)?.incorrect === true :
      this.assessment(question)?.checks.some(checked => checked !== true));
  }

  loadAnswer(question, round) {
    const item = this.item(question);
    const retry = round && item?.retries?.[round.kind];
    const answer = round ? (retry?.id === round.id && retry.answer) : item?.normal;
    if (!answer) return;
    const order = answer.optionOrder;
    if (!Array.isArray(order) || order.length !== question.options.length || new Set(order).size !== order.length ||
        !order.every(i => Number.isInteger(i) && i >= 0 && i < order.length)) return;
    const selected = order.includes(answer.selected) ? answer.selected : null;
    const graded = answer.graded === true && selected !== null;
    return { optionOrder: order.slice(), selected, graded, revealed: graded || answer.revealed === true,
      note: typeof answer.note === "string" ? answer.note : "", checks: (question.selfCheck ?? []).map((_, i) => answer.checks?.[i] === true),
      assessed: graded && answer.assessed === true };
  }

  saveAnswer(question, response, round, action) {
    const { optionOrder, selected, graded, revealed, note, checks, assessed } = response;
    const answer = { optionOrder, selected, graded, revealed, note, checks, assessed };
    this.change(data => {
      if (round && data.rounds?.[round.kind]?.id !== round.id) return;
      data.items = WrittenPracticeHistory.record(data.items);
      const key = this.ids.get(question);
      const row = data.items[key] = WrittenPracticeHistory.record(data.items[key]);
      if (round) {
        row.retries = WrittenPracticeHistory.record(row.retries);
        row.retries[round.kind] = { id: round.id, answer };
      } else row.normal = answer;
      if (action === "grade") {
        row.incorrect = selected !== question.answer;
        if (round) {
          // A choice-only retry can correct the choice without erasing a previous written answer.
          if (!row.normal?.graded || (note.trim() && note !== row.normal.note)) row.normal = { ...answer };
          else Object.assign(row.normal, { optionOrder, selected });
        }
      }
      if (action === "check") {
        row.assessment = { note, checks: checks.slice() };
        if (round) row.normal = answer;
      }
    });
  }

  currentRound(kind = this.data.activeKind) {
    if (!["missing", "incorrect"].includes(kind)) return null;
    const round = this.data.rounds?.[kind];
    if (!round || typeof round.id !== "string" || !Array.isArray(round.keys)) return null;
    const questions = this.questions.filter(question => round.keys.includes(this.ids.get(question)));
    return questions.length ? { id: round.id, kind, questions } : null;
  }

  startRound(kind, resume) {
    this.refresh();
    const targets = this.targets(kind);
    if (!targets.length) return null;
    const saved = resume && this.currentRound(kind);
    const pending = saved && targets.filter(question => {
      const answer = this.loadAnswer(question, saved);
      return !answer?.graded || (kind === "missing" && !answer.assessed);
    });
    const continuing = pending && pending.length > 0;
    const id = continuing ? saved.id : Array.from(crypto.getRandomValues(new Uint32Array(2))).join("-");
    const previous = saved && saved.questions[this.cursor(saved.questions, saved)];
    const first = continuing && (pending.includes(previous) ? previous : pending[0]);
    this.change(data => {
      data.rounds = WrittenPracticeHistory.record(data.rounds);
      data.rounds[kind] = { id, keys: targets.map(q => this.ids.get(q)), cursor: this.ids.get(first) };
      data.activeKind = kind;
    });
    return { id, kind, questions: targets };
  }

  cursor(questions, round) {
    const key = round ? this.data.rounds?.[round.kind]?.cursor : this.data.cursor;
    return Math.max(0, questions.findIndex(question => this.ids.get(question) === key));
  }

  move(question, round) {
    const key = this.ids.get(question);
    this.change(data => {
      if (!round) data.cursor = key;
      else if (data.rounds?.[round.kind]?.id === round.id) data.rounds[round.kind].cursor = key;
    });
  }

  leaveRound() {
    this.change(data => { delete data.activeKind; });
  }

  resetNormal() {
    this.change(data => {
      delete data.cursor;
      delete data.activeKind;
      for (const item of Object.values(data.items || {})) if (item && typeof item === "object") delete item.normal;
    });
  }
}
