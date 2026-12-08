"use strict";

const lessonSlugs = new Map([
  ["集合演算と重複行", "set-operations"],
  ["すべての条件を満たす関係除算", "relational-division"],
  ["NULLと3値論理", "three-valued-logic"],
  ["左外部結合と集計", "outer-join"],
  ["相関副問合せとEXISTS", "correlated-exists"],
  ["グループ内の順位付け", "group-ranking"]
]);
const currentUnit = document.body.dataset.unit;
const markedUnits = new Set();
const reviewKey = slug => "db-a2-study:" + slug + ":review";

function readReview() {
  try {
    for (const slug of lessonSlugs.values()) {
      if (localStorage.getItem(reviewKey(slug)) === "1") markedUnits.add(slug);
      else markedUnits.delete(slug);
    }
  } catch { /* Use the current page's state when storage is unavailable. */ }
}
function showReviewState() {
  document.querySelectorAll("[data-count]").forEach(el => { el.textContent = String(markedUnits.size); });
  document.querySelectorAll("[data-review-box]").forEach(el => { el.checked = markedUnits.has(currentUnit); });
}
function refreshReview() {
  readReview();
  showReviewState();
  document.dispatchEvent(new Event("review-updated"));
}
readReview();
showReviewState();
document.addEventListener("change", event => {
  if (!currentUnit || !event.target.matches("[data-review-box]")) return;
  const checked = event.target.checked;
  let message = checked ? "要復習に追加しました。" : "要復習を外しました。";
  try {
    if (checked) localStorage.setItem(reviewKey(currentUnit), "1");
    else localStorage.removeItem(reviewKey(currentUnit));
    if (checked) markedUnits.add(currentUnit); else markedUnits.delete(currentUnit);
  } catch { message = "このブラウザーでは要復習を保存できません。"; }
  document.getElementById("save-message").textContent = message;
  showReviewState();
});
window.addEventListener("storage", event => {
  if (event.key === null || [...lessonSlugs.values()].some(slug => reviewKey(slug) === event.key)) refreshReview();
});
window.addEventListener("pageshow", refreshReview);
