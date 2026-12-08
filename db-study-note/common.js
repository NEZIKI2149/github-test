"use strict";

const reviewKey = "db-a2-study:outer-join:review";
let marked = false;
function readReview() {
  try { marked = localStorage.getItem(reviewKey) === "1"; } catch { /* Keep the tab usable without storage. */ }
}
function showReviewState() {
  document.querySelectorAll("[data-count]").forEach(el => { el.textContent = marked ? "1" : "0"; });
  document.querySelectorAll("[data-review-box]").forEach(el => { el.checked = marked; });
}
readReview();
showReviewState();
document.addEventListener("change", e => {
  if (!e.target.matches("[data-review-box]")) return;
  marked = e.target.checked;
  let message = marked ? "要復習に追加しました。" : "要復習を外しました。";
  try {
    if (marked) localStorage.setItem(reviewKey, "1");
    else localStorage.removeItem(reviewKey);
  } catch { message = "このブラウザーでは要復習を保存できません。"; }
  document.querySelector("#save-message").textContent = message;
  showReviewState();
});
function refreshReview() {
  readReview();
  showReviewState();
  document.dispatchEvent(new Event("review-updated"));
}
window.addEventListener("storage", e => { if (e.key === reviewKey || e.key === null) refreshReview(); });
window.addEventListener("pageshow", refreshReview);
