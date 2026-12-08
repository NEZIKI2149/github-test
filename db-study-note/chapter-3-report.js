"use strict";

(() => {
  const offices = [["A", "青葉"], ["B", "港"], ["C", "丘"], ["D", "森"]];
  const reports = [
    ["R01", "A", "完了"], ["R02", "B", "対応中"], ["R03", "C", "完了"],
    ["R04", "D", "完了"], ["R05", "A", "対応中"], ["R06", "C", "完了"],
    ["R07", "A", "完了"], ["R08", "C", "完了"], ["R09", "A", "完了"]
  ];
  const left = "LEFT JOIN 報告 AS r";
  const sameOffice = "    ON b.拠点ID = r.拠点ID";
  const completed = "r.状態 = '完了'";
  const correct = {join: "on", count: "reports", rank: "dense"};
  const fragments = {
    join: {
      after: {label: "LEFT JOIN・結合後のWHEREで完了に絞る", sql: left + "\n" + sameOffice + "\n  WHERE " + completed,
        why: "港に結び付くR02は対応中です。結合後のWHEREがこの行を落とすと、港のグループ自体が消えます。"},
      on: {label: "LEFT JOIN・ONで完了だけを結び付ける", sql: left + "\n" + sameOffice + " AND " + completed,
        why: "港ではR02が完了条件に合いません。左外部結合は港を残し、報告側をNULLにした1行を集計へ渡します。"},
      inner: {label: "INNER JOIN・ONで完了だけを結び付ける", sql: "INNER JOIN 報告 AS r\n" + sameOffice + " AND " + completed,
        why: "内部結合で次に渡るのは相手が見つかった拠点だけです。完了報告のない港が、集計の前に消えます。"},
      all: {label: "LEFT JOIN・拠点IDだけで結び付ける", sql: left + "\n" + sameOffice,
        why: "対応中のR02とR05も集計に渡ります。青葉の4行のうち完了は3行です。ONに状態の条件を加えると、数える対象を選べます。"}
    },
    count: {
      rows: {label: "COUNT(*)", sql: "COUNT(*)",
        why: "完了だけを左外部結合したとき、港には補った行が1行あります。COUNT(*) はその行にも1を足します。"},
      reports: {label: "COUNT(r.報告ID)", sql: "COUNT(r.報告ID)",
        why: "青葉のR01・R07・R09はそれぞれ1件です。完了だけを左外部結合した港の行は報告IDがNULLなので、件数は0になります。"},
      offices: {label: "COUNT(DISTINCT r.拠点ID)", sql: "COUNT(DISTINCT r.拠点ID)",
        why: "青葉の完了報告3件は、どれも拠点IDがAです。異なる拠点IDを数えると、この3行を1件と数えてしまいます。"}
    },
    rank: {
      gaps: {label: "RANK・件数の降順", sql: "RANK() OVER (ORDER BY 完了件数 DESC)",
        why: "正しい件数でRANKを使うと、同率1位の拠点が二つあるので次の森は3位になります。月報で森に付けたいのは2位です。"},
      withId: {label: "DENSE_RANK・件数の降順、拠点ID順", sql: "DENSE_RANK() OVER (ORDER BY 完了件数 DESC, 拠点ID)",
        why: "窓の中に拠点IDも入れると、同じ3件でも青葉Aと丘Cに別々の順位が付きます。IDを使うのは、最後の表示順だけです。"},
      dense: {label: "DENSE_RANK・件数の降順", sql: "DENSE_RANK() OVER (ORDER BY 完了件数 DESC)",
        why: "順位を決めるのは件数だけです。3件の青葉と丘は同じ1位になり、次の件数の森は2位になります。末尾のORDER BYが同率内の表示順を整えます。"}
    }
  };
  const review = {
    join: ["結合と条件", "outer-join.html#join-rows", "3-4　相手がない拠点に残る行"],
    count: ["完了件数", "outer-join.html#count-values", "3-4　COUNT(*)とCOUNT(列)"],
    rank: ["順位", "group-ranking.html#rank-rules", "3-6　同順位と表示順"]
  };
  function sqlFor(choices) {
    const part = field => fragments[field][choices[field]]?.sql ?? "【" + review[field][0] + "】";
    return [
      "WITH 拠点別 AS (",
      "  SELECT b.拠点ID, b.拠点名,",
      "         " + part("count") + " AS 完了件数",
      "  FROM 拠点 AS b",
      "  " + part("join"),
      "  GROUP BY b.拠点ID, b.拠点名",
      ")",
      "SELECT 拠点名, 完了件数,",
      "       " + part("rank") + " AS 順位",
      "FROM 拠点別",
      "ORDER BY 完了件数 DESC, 拠点ID;"
    ].join("\n");
  }
  // Evaluate the fixed menu of SQL fragments on the same source rows shown to the learner.
  function monthFor({join, count, rank}) {
    const rows = [];
    for (const [id, name] of offices) {
      const matches = reports.filter(([, office, status]) => office === id && (join === "all" || status === "完了"));
      if (!matches.length && (join === "inner" || join === "after")) continue;
      const totals = {reports: matches.length, rows: Math.max(1, matches.length), offices: Number(matches.length > 0)};
      rows.push({id, name, count: totals[count]});
    }
    rows.sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
    let dense = 0, first = 0;
    rows.forEach((row, i) => {
      if (i === 0 || rows[i - 1].count !== row.count) { dense++; first = i + 1; }
      row.rank = rank === "gaps" ? first : rank === "withId" ? i + 1 : dense;
    });
    return rows;
  }

  const el = id => document.getElementById(id);
  const predictionForm = el("prediction-form"), queryForm = el("query-form");
  const fields = Object.keys(monthlyReportChoices);
  const stages = ["prediction-step", "query-step", "report-result"];
  const headings = ["prediction-title", "query-title", "report-result-title"];
  const expected = monthFor(correct);
  function fresh() {
    return {version: 1, step: 1, predictions: offices.map(() => ["", ""]), choices: {join: "", count: "", rank: ""}};
  }
  function decode(raw) {
    try {
      const value = JSON.parse(raw);
      if (validMonthlyReport(value)) return value;
    } catch {}
    return fresh();
  }
  const read = () => readUnitValue("assessment", monthlyReportKind);
  let lastSaved = read();
  let state = decode(lastSaved);

  function addRow(body, values) {
    const row = body.insertRow();
    values.forEach(value => { row.insertCell().textContent = value; });
    return row;
  }
  function rowHeader(row, text) {
    const header = makeNode("th", text);
    header.scope = "row";
    row.append(header);
  }
  offices.forEach((office, i) => {
    addRow(el("report-offices"), office);
    const row = el("prediction-rows").insertRow();
    const name = office.join(" ");
    rowHeader(row, name);
    for (const [j, metric] of ["完了件数", "順位"].entries()) {
      const cell = row.insertCell(), input = makeNode("input");
      input.type = "text"; input.inputMode = "numeric"; input.maxLength = 2;
      input.pattern = "[0-9０-９]{1,2}"; input.required = true; input.autocomplete = "off";
      input.name = "p-" + i + "-" + j;
      input.setAttribute("aria-label", name + "の" + metric);
      input.title = "2桁までの整数を入力してください";
      cell.append(input, j === 0 ? "件" : "位");
      input.addEventListener("input", () => { state.predictions[i][j] = input.value; save(); });
    }
  });
  reports.forEach(report => addRow(el("report-records"), report));
  for (const field of fields) {
    const select = queryForm.elements[field];
    select.add(new Option("選んでください", ""));
    for (const id of monthlyReportChoices[field]) select.add(new Option(fragments[field][id].label, id));
    select.addEventListener("change", () => {
      state.choices[field] = select.value;
      if (save()) el("query-preview").textContent = sqlFor(state.choices);
    });
  }
  for (const [slug, year, number] of [["outer-join", 6, 7], ["group-ranking", 5, 9]]) {
    const ref = lessonReferences[slug].find(([y, n]) => y === year && n === number);
    if (ref) el("report-references").append(officialLinks(ref));
  }

  function resultCell(row, value, matches) {
    const cell = row.insertCell();
    if (value) cell.append(makeNode("span", value.count + "件"), "・", makeNode("span", value.rank + "位"));
    else cell.textContent = "行なし";
    if (!matches) {
      cell.className = "different";
      cell.append(makeNode("span", "（相違）", "sr-only"));
    }
  }
  function showResult() {
    const chosenRows = monthFor(state.choices);
    const body = el("compare-rows");
    body.replaceChildren();
    let matched = 0;
    for (const target of expected) {
      const i = offices.findIndex(([id]) => id === target.id);
      const [count, rank] = state.predictions[i].map(s => Number(s.normalize("NFKC")));
      const samePrediction = count === target.count && rank === target.rank;
      if (samePrediction) matched++;
      const chosen = chosenRows.find(r => r.id === target.id);
      const row = body.insertRow();
      rowHeader(row, target.id + " " + target.name);
      resultCell(row, target, true);
      resultCell(row, {count, rank}, samePrediction);
      resultCell(row, chosen, chosen?.count === target.count && chosen?.rank === target.rank);
    }
    const good = fields.filter(field => state.choices[field] === correct[field]).length;
    el("report-score").textContent = "予想表は" + matched + " / 4拠点で件数・順位が一致。SQLは" + good + " / 3か所が要件に合っています。";
    const list = el("query-feedback");
    list.replaceChildren();
    for (const field of fields) {
      const picked = fragments[field][state.choices[field]], [name, href, label] = review[field];
      const item = makeNode("li");
      item.append(makeNode("strong", name + (state.choices[field] === correct[field] ? "　正解" : "　要見直し")),
        makeNode("p", "選んだのは「" + picked.label + "」。" + picked.why), makeLink(label, href));
      list.append(item);
    }
    el("submitted-query").hidden = good === 3;
    el("submitted-sql").textContent = sqlFor(state.choices);
    el("model-sql").textContent = sqlFor(correct);
  }
  function render(focus = false, changeStep = false) {
    stages.forEach((id, i) => { el(id).hidden = state.step !== i + 1; });
    if (changeStep) {
      el("report-data").open = state.step === 1;
      el("submitted-query").open = false;
      el("model-query").open = false;
    }
    if (state.step === 1) {
      state.predictions.forEach((pair, i) => pair.forEach((value, j) => {
        predictionForm.elements["p-" + i + "-" + j].value = value;
      }));
    } else if (state.step === 2) {
      fields.forEach(field => { queryForm.elements[field].value = state.choices[field]; });
      el("query-preview").textContent = sqlFor(state.choices);
    } else showResult();
    if (focus) el(headings[state.step - 1]).focus();
  }
  function sync() {
    const raw = read();
    if (raw === lastSaved) return;
    const before = state.step;
    lastSaved = raw;
    state = decode(raw);
    render(false, before !== state.step);
  }
  function save() {
    if (read() !== lastSaved) { sync(); return false; }
    const raw = JSON.stringify(state);
    const saved = writeUnitValue("assessment", monthlyReportKind, raw);
    if (saved) lastSaved = raw;
    el("report-save").textContent = saved ? "" : "このブラウザーには途中の解答を保存できません。このページを開いたまま続けてください。";
    return true;
  }
  function go(step) {
    state.step = step;
    if (save()) render(true, true);
  }
  predictionForm.addEventListener("submit", event => { event.preventDefault(); go(2); });
  queryForm.addEventListener("submit", event => { event.preventDefault(); go(3); });
  el("back-to-prediction").addEventListener("click", () => go(1));
  el("revise-query").addEventListener("click", () => go(2));
  el("restart-report").addEventListener("click", () => { state = fresh(); go(1); });
  window.addEventListener("storage", event => { if (event.key === monthlyReportKey || event.key === null) sync(); });
  window.addEventListener("pageshow", event => { if (event.persisted) sync(); });
  render(false, true);
})();
