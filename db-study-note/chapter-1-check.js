"use strict";

(() => {
  const form = byId("assignment-check");
  const choices = byId("assignment-choices");
  const labels = [...choices.children];
  const question = {title: byId("chapter-check-title").textContent, options: labels.map(label => label.textContent), correct: 0};
  const hints = [
    "②は同じ組の重複、④は参照先の欠落です。③を止めるには、社員の側から所属件数を調べます。",
    "③で消えるのは所属行です。社員E01は残りますが、削除した所属行からの参照も消えるので、外部キー違反にはなりません。",
    "①で既存の行と同じなのは社員番号だけです。（E01, D10）と（E01, D20）は主キーの値が異なります。",
    "④では、追加する所属行から社員E99を参照します。社員表にE99がいないので、外部キーだけで拒否されます。"
  ];
  const signature = questionSignature([question]);
  const kind = "chapter-check";
  const fresh = previous => ({v: 2, signature, answers: [null], picks: [null],
    orders: [shuffleOptions(question, previous)], queue: [0], at: 0, view: "question"});
  let savedValue = readUnitValue(currentUnit, kind);
  let state = loadQuizState([question], signature, savedValue) || fresh();

  function save() {
    if (readUnitValue(currentUnit, kind) !== savedValue) { restore(); return false; }
    const value = JSON.stringify(state);
    const written = writeUnitValue(currentUnit, kind, value);
    if (written) savedValue = value;
    byId("assignment-save").textContent = written ? "" : "このブラウザーには仕上げ問題の記録を保存できません。";
    return true;
  }
  function render() {
    const answer = state.answers[0];
    const graded = answer !== null;
    for (const [position, i] of state.orders[0].entries()) {
      const label = labels[i];
      choices.append(label);
      label.querySelector("b").textContent = "アイウエ"[position];
      label.querySelector("input").checked = (answer ?? state.picks[0]) === i;
    }
    form.querySelector("fieldset").disabled = graded;
    form.querySelector("button").hidden = graded;
    byId("assignment-result").hidden = !graded;
    if (graded) {
      byId("assignment-verdict").textContent = (answer === question.correct ? "正解です。" : "不正解です。") + "キーが拒むのは②・④、追加の検査が必要なのは③です。";
      byId("assignment-hint").textContent = hints[answer];
    }
  }
  form.addEventListener("change", event => {
    if (!event.target.matches('input[name="assignment"]') || state.answers[0] !== null) return;
    state.picks[0] = Number(event.target.value);
    save();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const pick = new FormData(form).get("assignment");
    if (pick === null || state.answers[0] !== null) return;
    state.answers[0] = Number(pick);
    state.picks[0] = null;
    state.view = "summary";
    if (!save()) return;
    render();
    byId("assignment-verdict").focus();
  });
  byId("assignment-retry").addEventListener("click", () => {
    state = fresh(state.orders[0]);
    if (!save()) return;
    render();
    choices.querySelector("input").focus();
  });
  function restore() {
    const raw = readUnitValue(currentUnit, kind);
    if (raw === savedValue) return;
    savedValue = raw;
    state = loadQuizState([question], signature, raw) || fresh();
    render();
  }
  window.addEventListener("storage", event => {
    if (event.key === unitKey(currentUnit, kind) || event.key === null) restore();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) restore(); });
  render();
})();
