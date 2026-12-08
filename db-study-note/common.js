"use strict";

const publishedLessons = [
  {number: "3-1", name: "集合演算と重複行", slug: "set-operations"},
  {number: "3-2", name: "すべての条件を満たす関係除算", slug: "relational-division"},
  {number: "3-3", name: "NULLと3値論理", slug: "three-valued-logic"},
  {number: "3-4", name: "左外部結合と集計", slug: "outer-join"},
  {number: "3-5", name: "相関副問合せとEXISTS", slug: "correlated-exists"},
  {number: "3-6", name: "グループ内の順位付け", slug: "group-ranking"}
];
const lessonSlugs = new Map(publishedLessons.map(lesson => [lesson.name, lesson.slug]));
const currentUnit = document.body.dataset.unit;
const markedUnits = new Set();
const studiedUnits = new Set();
const unitKey = (slug, kind) => "db-a2-study:" + slug + ":" + kind;
const reviewKey = slug => unitKey(slug, "review");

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
    }
  } catch { /* Use the current page's state when storage is unavailable. */ }
}
function showReviewState() {
  document.querySelectorAll("[data-count]").forEach(el => { el.textContent = String(markedUnits.size); });
  document.querySelectorAll("[data-review-box]").forEach(el => { el.checked = markedUnits.has(currentUnit); });
  document.querySelectorAll("[data-studied-box]").forEach(el => { el.checked = studiedUnits.has(currentUnit); });
}
function refreshReview() {
  readReview();
  showReviewState();
  document.dispatchEvent(new Event("review-updated"));
}
readReview();
showReviewState();
document.addEventListener("change", event => {
  if (!currentUnit || !event.target.matches("[data-review-box], [data-studied-box]")) return;
  const isReview = event.target.matches("[data-review-box]");
  const kind = isReview ? "review" : "studied";
  const label = isReview ? "要復習" : "学習済み";
  const checked = event.target.checked;
  const saved = writeUnitValue(currentUnit, kind, checked ? "1" : "");
  const status = document.getElementById("save-message");
  if (status) status.textContent = saved
    ? label + (checked ? "にしました。" : "を外しました。")
    : "このブラウザーでは" + label + "を保存できません。";
  refreshReview();
});
window.addEventListener("storage", event => {
  if (event.key === null || /^db-a2-study:[\w-]+:(review|studied)$/.test(event.key)) refreshReview();
});
window.addEventListener("pageshow", refreshReview);
