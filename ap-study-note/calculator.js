// Shared, input-order calculator for lessons and timed practice.
window.attachAPCalculator = function (calculator, closeCalculator) {
  const calcValue = calculator.querySelector("#calc-value");
  const calcOperation = calculator.querySelector("#calc-operation");
  const calcKeys = calculator.querySelector(".calc-keys");
  let entry = "0";
  let leftOperand = 0;
  let operator = "";
  let replaceEntry = true;
  let repeatOperator = "";
  let repeatOperand = 0;
  let calcError = "";
  function resetCalculation() {
    entry = "0";
    leftOperand = 0;
    operator = repeatOperator = calcError = "";
    replaceEntry = true;
  }
  // Align decimal places before addition/subtraction, so 1.2 − 1.1 displays 0.1.
  function decimalParts(value) {
    const [mantissa, exponent = "0"] = String(value).split("e");
    const [whole, fraction = ""] = mantissa.split(".");
    return { digits: BigInt(whole + fraction), power: Number(exponent) - fraction.length };
  }
  function evaluatePair(left, op, right) {
    if (op === "÷" && right === 0) {
      calcError = "0で割れません";
      return;
    }
    let result;
    switch (op) {
      case "＋":
      case "−": {
        const a = decimalParts(left);
        const b = decimalParts(right);
        const power = Math.min(a.power, b.power);
        const first = a.digits * 10n ** BigInt(a.power - power);
        const second = b.digits * 10n ** BigInt(b.power - power);
        result = Number(String(op === "＋" ? first + second : first - second) + "e" + power);
        break;
      }
      case "×": result = left * right; break;
      case "÷": result = left / right; break;
    }
    if (!Number.isFinite(result)) calcError = "計算範囲外";
    else entry = String(Number(result.toPrecision(15)));
  }
  function pressCalcKey(key) {
    const numeric = /^(?:[0-9]|00|\.)$/.test(key);
    if (key === "AC" || (calcError && numeric)) resetCalculation();
    if (numeric) {
      if (replaceEntry) entry = "0";
      replaceEntry = false;
      repeatOperator = "";
      if (key === ".") {
        if (!entry.includes(".")) entry += ".";
      } else {
        const digits = (entry + key).replace(/^(-?)0+(?=\d)/, "$1");
        if (digits.replace(/[-.]/g, "").length <= 15) entry = digits;
      }
    } else if (!calcError && key === "±") {
      if (operator && replaceEntry) entry = "0";
      entry = entry.startsWith("-") ? entry.slice(1) : "-" + entry;
      replaceEntry = entry.includes("e");
      repeatOperator = "";
    } else if (!calcError && key === "BS") {
      if ((replaceEntry && operator) || entry.includes("e")) entry = "0";
      else entry = entry.slice(0, -1);
      if (entry === "-" || !entry) entry = "0";
      replaceEntry = false;
      repeatOperator = "";
    } else if (!calcError && ["＋", "−", "×", "÷"].includes(key)) {
      if (operator && !replaceEntry) evaluatePair(leftOperand, operator, Number(entry));
      leftOperand = Number(entry);
      operator = key;
      replaceEntry = true;
      repeatOperator = "";
    } else if (!calcError && key === "=") {
      if (operator) {
        repeatOperator = operator;
        repeatOperand = Number(entry);
        evaluatePair(leftOperand, operator, repeatOperand);
      } else if (repeatOperator) {
        evaluatePair(Number(entry), repeatOperator, repeatOperand);
      }
      operator = "";
      replaceEntry = true;
    }
    calcValue.textContent = calcError || entry;
    calcOperation.textContent = operator && !calcError ? leftOperand + " " + operator : "";
  }
  const keyLabels = { "±": "符号切替", AC: "全消去", BS: "1文字削除" };
  for (const key of ["±","AC","BS","÷","7","8","9","×","4","5","6","−","1","2","3","＋","0","00",".","="]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = key;
    if (keyLabels[key]) button.setAttribute("aria-label", key + " " + keyLabels[key]);
    if (key === "=") button.className = "primary";
    button.addEventListener("click", event => {
      pressCalcKey(key);
      if (event.detail) calculator.focus({ preventScroll: true });
    });
    calcKeys.append(button);
  }
  calculator.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      closeCalculator(true);
      return;
    }
    if (event.key === "Enter" && event.target.closest("button")) return;
    const keys = { "+": "＋", "-": "−", "*": "×", "/": "÷", Enter: "=", Backspace: "BS", Delete: "AC" };
    const key = keys[event.key] ?? event.key;
    if (!/^[0-9.=＋−×÷]$/.test(key) && key !== "BS" && key !== "AC") return;
    event.preventDefault();
    pressCalcKey(key);
  });
  return resetCalculation;
};
