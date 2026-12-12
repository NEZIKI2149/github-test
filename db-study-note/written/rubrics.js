"use strict";

const WrittenRubrics = (() => {
  const metadata = JSON.parse(document.getElementById("review-metadata").textContent);

  function checks(c, index, record) {
    const criteria = c.questions[index].criteria;
    const old = Array.isArray(record.checks) ? record.checks : [];
    const labels = record.checkLabels;
    const positions = Array.isArray(labels) ? criteria.map(s => labels.indexOf(s)) :
      metadata[c.id].questions[index].legacyPositions;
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

  return {checks, input, currentFeedback};
})();
