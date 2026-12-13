// Question IDs are permanent. The original IDs are the published v1 keys, so old records need no rewrite.
class WrittenPracticeHistory {
  static draftKeys = null;
  static randomId() { return Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-"); }
  static isRecord(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
  static isAnswer(answer) {
    return this.isRecord(answer) && typeof answer.note === "string" && Array.isArray(answer.optionOrder) && answer.optionOrder.length > 0 &&
      new Set(answer.optionOrder).size === answer.optionOrder.length && answer.optionOrder.every((v, _, a) => Number.isInteger(v) && v >= 0 && v < a.length) &&
      Array.isArray(answer.checks) && answer.checks.every(x => typeof x === "boolean") &&
      typeof answer.graded === "boolean" && typeof answer.revealed === "boolean" &&
      (answer.selected === null ? !answer.graded : answer.optionOrder.includes(answer.selected));
  }

  static validBook(data) {
    if (!this.isRecord(data) || (data.cursor !== undefined && typeof data.cursor !== "string") ||
        (data.activeKind !== undefined && !["missing", "incorrect"].includes(data.activeKind)) ||
        (data.items !== undefined && !this.isRecord(data.items)) ||
        (data.rounds !== undefined && !this.isRecord(data.rounds))) return false;
    if (!Object.values(data.rounds ?? {}).every(r => this.isRecord(r) && typeof r.id === "string" && Array.isArray(r.keys) &&
        r.keys.every(k => typeof k === "string"))) return false;
    return Object.values(data.items ?? {}).every(row => this.isRecord(row) &&
      (row.normal === undefined || this.isAnswer(row.normal)) &&
      (row.assessment === undefined || (this.isRecord(row.assessment) && typeof row.assessment.note === "string" &&
        Array.isArray(row.assessment.checks) && row.assessment.checks.every(v => typeof v === "boolean"))) &&
      (row.retries === undefined || (this.isRecord(row.retries) && Object.values(row.retries).every(r =>
        this.isRecord(r) && typeof r.id === "string" && this.isAnswer(r.answer)))) &&
      (row.history === undefined || (Array.isArray(row.history) && row.history.every(r => this.isRecord(r) && this.isAnswer(r.answer)))));
  }

  static noteStorageEvent(key) {
    if (key === null) this.draftKeys = null;
    else if (key.includes(".draft.")) this.draftKeys?.add(key);
  }
  static record(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }

  constructor(lesson, questions) {
    this.key = "ap-study-note.written.v1." + lesson;
    this.questions = questions;
    this.ids = new Map(questions.map(question => [question, question.id]));
    this.writer = WrittenPracticeHistory.randomId();
    this.data = {};
    this.refresh();
  }

  refresh() {
    if (this.readOnly) return;
    try {
      const raw = localStorage.getItem(this.key);
      let data;
      try {
        data = raw === null ? {} : JSON.parse(raw);
        if (!WrittenPracticeHistory.validBook(data)) throw new Error();
      } catch {
        this.readOnly = this.unavailable = true;
        return;
      }
      if (!this.unsaved) this.data = data;
      this.unavailable = false;
    } catch {
      this.unavailable = true;
    }
  }

  change(edit) {
    this.refresh();
    edit(this.data);
    if (this.readOnly || this.unavailable) {
      this.unsaved = true;
      return;
    }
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
    if ((saved?.revision ?? 1) !== (question.revision ?? 1)) return null;
    return Array.isArray(saved?.checks) && saved.checks.length === question.selfCheck?.length ? saved : null;
  }

  targets(kind) {
    return this.questions.filter(question => kind === "incorrect" ? this.item(question)?.incorrect === true &&
      (this.item(question)?.choiceRevision ?? 1) === (question.revision ?? 1) :
      this.assessment(question)?.checks.some(checked => checked !== true));
  }

  attemptId(round) {
    return round ? round.kind + "." + round.id : "normal." + (this.data.normalId ?? "first");
  }

  isCurrentAttempt(response, round) {
    return response.attempt === this.attemptId(round) && (!round || this.data.rounds?.[round.kind]?.id === round.id);
  }

  loadAnswer(question, round) {
    const item = this.item(question);
    const retry = round && item?.retries?.[round.kind];
    const answer = round ? (retry?.id === round.id && retry.answer) : item?.normal;
    if (!answer) return;
    if ((answer.revision ?? 1) !== (question.revision ?? 1)) return;
    const order = answer.optionOrder;
    if (!Array.isArray(order) || order.length !== question.options.length || new Set(order).size !== order.length ||
        !order.every(i => Number.isInteger(i) && i >= 0 && i < order.length)) return;
    const selected = order.includes(answer.selected) ? answer.selected : null;
    const graded = answer.graded === true && selected !== null;
    return { optionOrder: order.slice(), selected, graded, revealed: graded || answer.revealed === true,
      note: typeof answer.note === "string" ? answer.note : "", checks: (question.selfCheck ?? []).map((_, i) => answer.checks?.[i] === true),
      assessed: graded && answer.assessed === true, edit: answer.edit, attempt: this.attemptId(round) };
  }

  // A separate key per writer prevents simultaneous localStorage read/modify/write operations
  // from destroying either text. Sequential edits record the exact version they continue.
  saveDraft(question, response, round) {
    const old = response.edit;
    const edit = old?.writer === this.writer ? { ...old, sequence: old.sequence + 1 } :
      { writer: this.writer, id: WrittenPracticeHistory.randomId(), sequence: 1, parent: old ? old.id + "/" + old.sequence : null };
    const key = this.key + ".draft." + question.id + "." + edit.id;
    const { note, graded, selected, checks, assessed, attempt } = response;
    const draft = { note, graded, selected, checks, assessed, attempt, kind: round?.kind ?? "normal", revision: question.revision, edit };
    localStorage.setItem(key, JSON.stringify(draft));
    WrittenPracticeHistory.draftKeys?.add(key);
    response.edit = edit;
  }

  savedAnswers(question, round, current) {
    const row = this.item(question) ?? {};
    const records = [];
    const sameWork = (a, b) => a.note === b.note && a.graded === b.graded && a.selected === b.selected &&
      a.assessed === b.assessed && (!a.assessed || JSON.stringify(a.checks) === JSON.stringify(b.checks));
    const add = (label, answer) => {
      if (answer && (answer.note || answer.graded) && !records.some(r => r.label === label && sameWork(r.answer, answer)))
        records.push({ label, answer });
    };
    const labelFor = kind => ({ normal: "通常演習", missing: "記述の解き直し", incorrect: "選択肢の解き直し" })[kind];
    if (round || (row.normal?.revision ?? 1) !== question.revision) add("通常演習", row.normal);
    for (const [kind, retry] of Object.entries(row.retries ?? {})) {
      if (retry.id !== round?.id || (retry.answer.revision ?? 1) !== question.revision) add(labelFor(kind), retry.answer);
    }
    for (const past of row.history ?? []) add("以前の" + labelFor(past.kind), past.answer);
    try {
      const prefix = this.key + ".draft." + question.id + ".";
      WrittenPracticeHistory.draftKeys ??= new Set(Object.keys(localStorage).filter(key => key.includes(".draft.") && key.startsWith("ap-study-note.written.v1.")));
      const drafts = [];
      for (const key of WrittenPracticeHistory.draftKeys) {
        if (!key.startsWith(prefix)) continue;
        const raw = localStorage.getItem(key);
        if (raw === null) continue;
        try {
          const draft = JSON.parse(raw);
          if (typeof draft.note !== "string" || !draft.edit?.id || !Number.isInteger(draft.edit.sequence) ||
              (draft.assessed && (!Array.isArray(draft.checks) || !draft.checks.every(v => typeof v === "boolean")))) throw new Error();
          drafts.push(draft);
        } catch {
          // Keep other drafts readable without overwriting the damaged record.
          this.readOnly = this.unavailable = true;
        }
      }
      const continued = new Set(drafts.map(d => d.edit.parent));
      const known = new Set([current, row.normal, ...Object.values(row.retries ?? {}).map(r => r.answer),
        ...(row.history ?? []).map(r => r.answer)].filter(Boolean).map(a => a.edit?.id + "/" + a.edit?.sequence));
      // While a textarea is being edited, the last canonical save from the other tab is also an alternative.
      const retry = round && row.retries?.[round.kind];
      const canonical = round ? (retry?.id === round.id ? retry.answer : null) : row.normal;
      if (canonical?.edit && (canonical.revision ?? 1) === question.revision &&
          !sameWork(canonical, current) && canonical.edit.id !== current.edit?.id)
        add("別タブの答案", canonical);
      for (const draft of drafts) {
        const stamp = draft.edit.id + "/" + draft.edit.sequence;
        if (known.has(stamp) || continued.has(stamp) || (draft.attempt === current.attempt && sameWork(draft, current))) continue;
        add(draft.attempt === current.attempt ? "別タブの答案" : "以前の" + labelFor(draft.kind), draft);
      }
    } catch {
      this.readOnly = this.unavailable = true;
    }
    return records;
  }

  archive(row, kind, answer) {
    if (!answer || (!answer.note && !answer.graded)) return;
    row.history ??= [];
    row.history.push({ kind, answer });
  }

  saveAnswer(question, response, round, action) {
    const { optionOrder, selected, graded, revealed, note, checks, assessed } = response;
    this.change(data => {
      if (!this.readOnly && !this.unavailable) {
        try { this.saveDraft(question, response, round); } catch { this.unavailable = true; }
      }
      if (!this.isCurrentAttempt(response, round)) return;
      const answer = { optionOrder, selected, graded, revealed, note, checks, assessed, revision: question.revision, edit: response.edit };
      data.items = WrittenPracticeHistory.record(data.items);
      const key = this.ids.get(question);
      const row = data.items[key] = WrittenPracticeHistory.record(data.items[key]);
      if (round) {
        row.retries = WrittenPracticeHistory.record(row.retries);
        const old = row.retries[round.kind];
        if (old && (old.id !== round.id || (old.answer.revision ?? 1) !== question.revision)) this.archive(row, round.kind, old.answer);
        row.retries[round.kind] = { id: round.id, answer };
      } else {
        if (row.normal && (row.normal.revision ?? 1) !== question.revision) this.archive(row, "normal", row.normal);
        row.normal = answer;
      }
      if (action === "grade") {
        row.incorrect = selected !== question.answer;
        row.choiceRevision = question.revision;
      }
      if (action === "check") {
        row.assessment = { note, checks: checks.slice(), revision: question.revision };
      }
    });
  }

  currentRound(kind = this.data.activeKind) {
    if (!["missing", "incorrect"].includes(kind)) return null;
    const round = this.data.rounds?.[kind];
    if (!round || typeof round.id !== "string" || !Array.isArray(round.keys)) return null;
    const questions = this.questions.filter(question => {
      const key = this.ids.get(question);
      if (!round.keys.includes(key)) return false;
      // Older rounds recorded the revision on the assessment or choice only.
      const item = this.item(question);
      const previous = kind === "missing" ? item?.assessment?.revision : item?.choiceRevision;
      return (round.revisions?.[key] ?? previous ?? 1) === question.revision;
    });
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
      const revisions = Object.fromEntries(targets.map(q => [this.ids.get(q), q.revision]));
      data.rounds[kind] = { id, keys: targets.map(q => this.ids.get(q)), revisions, cursor: this.ids.get(first) };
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
      data.normalId = WrittenPracticeHistory.randomId();
      for (const item of Object.values(data.items ?? {})) {
        this.archive(item, "normal", item.normal);
        delete item.normal;
      }
    });
  }
}
