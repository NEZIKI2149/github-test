"use strict";

function startCaseLesson(lesson) {
  const controls = document.getElementById("case-choices");
  const output = document.getElementById("case-output");
  const heading = document.getElementById("case-result-title");
  const reveal = document.getElementById("case-reveal");
  let selected = 0;
  function reset() {
    output.hidden = true;
    reveal.hidden = false;
  }
  lesson.cases.forEach((scenario, i) => {
    const label = makeNode("label");
    const input = makeNode("input");
    input.type = "radio";
    input.name = "case-condition";
    input.checked = i === 0;
    input.addEventListener("change", () => { selected = i; reset(); });
    label.append(input, makeNode("span", scenario.label));
    controls.append(label);
  });
  reveal.addEventListener("click", () => {
    const scenario = lesson.cases[selected];
    document.getElementById("case-table").replaceChildren(questionTable({
      caption: scenario.label + "の場合", headers: lesson.resultHeaders, rows: scenario.rows
    }));
    document.getElementById("case-why").textContent = scenario.why;
    output.hidden = false;
    reveal.hidden = true;
    heading.focus();
  });
  document.getElementById("case-again").addEventListener("click", () => { reset(); reveal.focus(); });
  startQuiz(lesson.questions);
}
