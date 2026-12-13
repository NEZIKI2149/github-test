"use strict";

const WrittenRubrics = (() => {
  const metadata = JSON.parse(document.getElementById("review-metadata").textContent);

  function review(c, index) {
    const extra = WrittenReview[c.id + ":" + (index + 1)] || {};
    const criteria = c.questions[index].criteria.map((s,i) => extra.criteria?.[i] ?? s);
    return {...extra, criteria};
  }

  function checks(c, index, record) {
    const {criteria} = review(c, index);
    const old = Array.isArray(record.checks) ? record.checks : [];
    const labels = record.checkLabels;
    const positions = Array.isArray(labels) ? criteria.map(s => labels.indexOf(s)) :
      metadata[c.id].questions[index].legacyPositions.map((pos,i) =>
        criteria[i] === c.questions[index].criteria[i] ? pos : -1);
    return positions.map(i => i >= 0 && old[i] === true);
  }

  function input(c, index) {
    return metadata[c.id].questions[index].input;
  }

  function currentFeedback(c, index, saved) {
    if (saved.prompt !== c.questions[index].prompt) return false;
    if (saved.inputHash) return saved.inputHash === input(c, index);
    if (saved.version === c.gradingVersion) return true;
    const prior = metadata[c.id];
    return saved.version === prior.legacyVersion && prior.questions[index].sameLegacyInput;
  }

  return {review, checks, input, currentFeedback};
})();
