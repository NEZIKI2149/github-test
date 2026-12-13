"use strict";

const publishedLessons = [
  {number: "1-1", name: "実体・関連・多重度", slug: "entity-relationships"},
  {number: "1-2", name: "業務ルールから選ぶ候補キーと主キー", slug: "candidate-keys"},
  {number: "1-3", name: "表の制約と検査時点", slug: "constraint-timing"},
  {number: "1-4", name: "関係モデルとグラフモデル", slug: "relational-graph-models"},
  {number: "3-1", name: "集合演算と重複行", slug: "set-operations"},
  {number: "3-2", name: "すべての条件を満たす関係除算", slug: "relational-division"},
  {number: "3-3", name: "NULLと3値論理", slug: "three-valued-logic"},
  {number: "3-4", name: "左外部結合と集計", slug: "outer-join"},
  {number: "3-5", name: "相関副問合せとEXISTS", slug: "correlated-exists"},
  {number: "3-6", name: "グループ内の順位付け", slug: "group-ranking"}
];
// Generated case lessons begin
publishedLessons.push(
  {"number":"2-1","name":"関数従属から候補キーを導く","slug":"unit-2-1"},
  {"number":"2-2","name":"第1〜第3正規形と更新時異状","slug":"unit-2-2"},
  {"number":"2-3","name":"無損失分解と関数従属性の保存","slug":"unit-2-3"},
  {"number":"4-1","name":"読み取りの異常と分離レベル","slug":"unit-4-1"},
  {"number":"4-2","name":"実行順序と直列化可能性","slug":"unit-4-2"},
  {"number":"4-3","name":"ロックの競合とデッドロック","slug":"unit-4-3"},
  {"number":"4-4","name":"ログ・チェックポイントと障害回復","slug":"unit-4-4"},
  {"number":"5-1","name":"B+木索引の探索と更新","slug":"unit-5-1"},
  {"number":"5-2","name":"索引の選択と実行計画","slug":"unit-5-2"},
  {"number":"5-3","name":"ページ数と必要容量の見積り","slug":"unit-5-3"},
  {"number":"5-4","name":"表の分割と検索範囲","slug":"unit-5-4"},
  {"number":"6-1","name":"分散配置と複製","slug":"unit-6-1"},
  {"number":"6-2","name":"分散更新と2相コミット","slug":"unit-6-2"},
  {"number":"6-3","name":"分析データの格納先","slug":"unit-6-3"},
  {"number":"6-4","name":"分析用の表設計","slug":"unit-6-4"},
  {"number":"6-5","name":"データの出所と加工履歴","slug":"unit-6-5"},
  {"number":"6-6","name":"複合イベント処理","slug":"unit-6-6"},
  {"number":"7-1","name":"認証・権限と監査ログ","slug":"unit-7-1"},
  {"number":"7-2","name":"暗号・署名と鍵管理","slug":"unit-7-2"},
  {"number":"7-3","name":"SQLへの入力とパラメータ化","slug":"unit-7-3"},
  {"number":"7-4","name":"機密データの保護と持ち出し対策","slug":"unit-7-4"},
  {"number":"7-5","name":"脅威の特徴と対策","slug":"unit-7-5"},
  {"number":"7-6","name":"インシデントの検知・初動・対応","slug":"unit-7-6"},
  {"number":"8-1","name":"キャッシュと平均アクセス時間","slug":"unit-8-1"},
  {"number":"8-2","name":"ストレージと冗長化","slug":"unit-8-2"},
  {"number":"8-3","name":"システム構成と稼働率","slug":"unit-8-3"},
  {"number":"8-4","name":"負荷分散とセッションの引継ぎ","slug":"unit-8-4"},
  {"number":"9-1","name":"要件・設計とオブジェクト指向","slug":"unit-9-1"},
  {"number":"9-2","name":"テスト設計と品質評価","slug":"unit-9-2"},
  {"number":"9-3","name":"開発手法と構成管理","slug":"unit-9-3"},
  {"number":"9-4","name":"ステージング環境とリリース前の検証","slug":"unit-9-4"}
);
publishedLessons.sort((a, b) => a.number.localeCompare(b.number, 'en', {numeric:true}));
// Generated case lessons end
const lessonSlugs = new Map(publishedLessons.map(lesson => [lesson.name, lesson.slug]));
const currentUnit = document.body.dataset.unit;
const markedUnits = new Set();
const markedQuestions = new Map();
const studiedUnits = new Set();
const unitKey = (slug, kind) => "db-a2-study:" + slug + ":" + kind;
const monthlyReportKind = "chapter-3-report:v1";
const monthlyReportKey = unitKey("assessment", monthlyReportKind);
const monthlyReportChoices = {
  join: ["after", "on", "inner", "all"],
  count: ["rows", "reports", "offices"],
  rank: ["gaps", "withId", "dense"]
};

function validMonthlyReport(s) {
  if (s?.version !== 1 || ![1, 2, 3].includes(s.step) || !Array.isArray(s.predictions) ||
      s.predictions.length !== 4 || !s.choices) return false;
  const validCell = value => typeof value === "string" &&
    (s.step === 1 ? value.length <= 2 : /^[0-9０-９]{1,2}$/.test(value));
  return s.predictions.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(validCell)) &&
    Object.entries(monthlyReportChoices).every(([field, ids]) =>
      ids.includes(s.choices[field]) || (s.step < 3 && s.choices[field] === ""));
}
const reviewKey = slug => unitKey(slug, "review");
const questionMark = number => "review-q" + number;

function hasReview(slug) {
  return markedUnits.has(slug) || Boolean(markedQuestions.get(slug)?.size);
}
function questionMarkCount() {
  let total = 0;
  for (const questions of markedQuestions.values()) total += questions.size;
  return total;
}

function readUnitValue(slug, kind) {
  try { return localStorage.getItem(unitKey(slug, kind)) ?? ""; }
  catch { return ""; }
}
function writeUnitValue(slug, kind, value) {
  try {
    const key = unitKey(slug, kind);
    if (value === "") localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch { return false; }
}

function readReview() {
  try {
    for (const slug of lessonSlugs.values()) {
      if (localStorage.getItem(reviewKey(slug)) === "1") markedUnits.add(slug);
      else markedUnits.delete(slug);
      if (localStorage.getItem(unitKey(slug, "studied")) === "1") studiedUnits.add(slug);
      else studiedUnits.delete(slug);
      const questions = new Set();
      for (let n = 1; n <= (lessonQuestionIndex[slug]?.length || 0); n++) {
        if (localStorage.getItem(unitKey(slug, questionMark(n))) === "1") questions.add(n);
      }
      if (questions.size) markedQuestions.set(slug, questions);
      else markedQuestions.delete(slug);
    }
  } catch { /* Use the current page's state when storage is unavailable. */ }
}
function showReviewState() {
  const count = questionMarkCount();
  document.querySelectorAll("[data-count]").forEach(el => {
    el.textContent = String(markedUnits.size + count);
    el.closest("a")?.setAttribute("aria-label", "要復習（単元" + markedUnits.size + "件・問題" + count + "件）");
  });
  document.querySelectorAll("[data-review-box]").forEach(el => { el.checked = markedUnits.has(currentUnit); });
  document.querySelectorAll("[data-studied-box]").forEach(el => { el.checked = studiedUnits.has(currentUnit); });
  document.querySelectorAll("[data-review-question]").forEach(el => {
    el.checked = Boolean(markedQuestions.get(currentUnit)?.has(Number(el.dataset.reviewQuestion)));
  });
}
function refreshReview() {
  readReview();
  showReviewState();
  document.dispatchEvent(new Event("review-updated"));
}
readReview();
showReviewState();
document.addEventListener("change", event => {
  if (!currentUnit || !event.target.matches("[data-review-box], [data-studied-box], [data-review-question]")) return;
  const isReview = event.target.matches("[data-review-box]");
  const number = Number(event.target.dataset.reviewQuestion);
  const kind = number ? questionMark(number) : isReview ? "review" : "studied";
  const label = number ? "問" + number + "を要復習" : isReview ? "要復習" : "学習済み";
  const checked = event.target.checked;
  const saved = writeUnitValue(currentUnit, kind, checked ? "1" : "");
  const status = document.getElementById(number ? "question-review-status" : "save-message");
  if (status) status.textContent = saved ? (checked ? label + "にしました。" : (number ? "問" + number + "の復習登録" : label) + "を外しました。")
    : "このブラウザーには記録を保存できません。";
  refreshReview();
});
window.addEventListener("storage", event => {
  if (event.key === null || /^db-a2-study:[\w-]+:(review|studied|review-q\d+)$/.test(event.key)) refreshReview();
});
window.addEventListener("pageshow", refreshReview);

// Answers and unsubmitted selections are original option indices, independent of display order.
// Only wording and notation changed here. Question numbers, choices and keys keep their indices.
const lessonRevisions = {
  "unit-2-1": ["462af211", "a86f37b1"],
  "unit-4-1": ["12553697", "c4d1ec3"],
  "unit-6-1": ["b7e31102", "77438b09"],
  "unit-7-1": ["286ae4f0", "78cd231c"],
  "unit-7-3": ["50030542", "8229bfb0"],
  "unit-7-5": ["3b99ecad", "8dd9b944"],
  "unit-9-1": ["b2e49036", "9ac4702b"],
  "unit-9-2": ["dda47618", "d4f49961"]
};
function currentSignature(slug, state) {
  if (slug === "three-valued-logic" && state.v === 1 && state.signature === "3b2ae2ff") return "bf734c5c";
  const revision = lessonRevisions[slug];
  return revision && state.signature === revision[0] ? revision[1] : state.signature;
}
function compatibleQuizSignature(slug, state, signature) {
  return currentSignature(slug, state) === signature;
}
function upgradeLessonAttempt(slug, state, sizes) {
  state.signature = currentSignature(slug, state);
  if (state.v === 1) {
    state.orders = sizes.map(size => Array.from({length: size}, (_, i) => i));
    state.picks = sizes.map(() => null);
    if (state.pending) state.picks[state.pending.index] = state.pending.choice;
    delete state.pending;
    state.v = 2;
  }
  return state;
}
function hasLessonActivity(state) {
  return (Number.isSafeInteger(state.lastActivity) && state.lastActivity > 0) ||
    state.answers.some(a => a !== null) || (state.v === 1 ? Boolean(state.pending) : state.picks.some(p => p !== null));
}
function validLessonAttempt(s, sizes) {
  const count = sizes.length;
  const validIndex = (i, length) => Number.isInteger(i) && i >= 0 && i < length;
  if (!s || ![1, 2].includes(s.v) || typeof s.signature !== "string" ||
      !Array.isArray(s.answers) || s.answers.length !== count ||
      !s.answers.every((a,i) => a === null || validIndex(a, sizes[i])) ||
      !Array.isArray(s.queue) || !s.queue.length || new Set(s.queue).size !== s.queue.length ||
      !s.queue.every(i => validIndex(i, count)) || !validIndex(s.at, s.queue.length) ||
      !["summary", "question"].includes(s.view) || (s.view === "summary" && s.answers.includes(null)) ||
      s.answers.some((a,i) => a === null && !s.queue.includes(i))) return false;
  if (s.v === 1) {
    const p = s.pending;
    return !p || (validIndex(p.index, count) && s.queue.includes(p.index) && s.answers[p.index] === null && validIndex(p.choice, sizes[p.index]));
  }
  return Array.isArray(s.orders) && s.orders.length === count && s.orders.every((order,i) =>
    Array.isArray(order) && order.length === sizes[i] && new Set(order).size === sizes[i] && order.every(n => validIndex(n, sizes[i]))) &&
    Array.isArray(s.picks) && s.picks.length === count && s.picks.every((p,i) =>
      p === null || (s.answers[i] === null && validIndex(p, sizes[i])));
}
