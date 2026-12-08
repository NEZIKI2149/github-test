"use strict";

const byId = id => document.getElementById(id);
const offices = [{id: "A", name: "青葉"}, {id: "B", name: "港"}, {id: "C", name: "丘"}];
const tickets = [
  {id: "T1", office: "A", state: "完了", minutes: 10},
  {id: "T2", office: "A", state: "完了", minutes: 30},
  {id: "T3", office: "B", state: "対応中", minutes: null}
];
function fillTable(id, rows) {
  const tbody = byId(id);
  tbody.replaceChildren();
  for (const values of rows) {
    const row = tbody.insertRow();
    values.forEach(value => {
      const cell = row.insertCell();
      cell.textContent = value ?? "NULL";
      if (value === null) cell.className = "null";
    });
  }
}
fillTable("offices", offices.map(o => [o.id, o.name]));
fillTable("tickets", tickets.map(t => [t.id, t.office, t.state, t.minutes]));

function updateLab() {
  const place = document.querySelector("input[name=place]:checked").value;
  const having = byId("having").checked;
  const joined = [];
  const groups = [];
  for (const office of offices) {
    const matches = tickets.filter(t => t.office === office.id && (place !== "on" || t.state === "完了"));
    const outerRows = matches.length ? matches : [null];
    const rows = outerRows.filter(t => place !== "where" || t?.state === "完了");
    for (const t of rows) joined.push([office.name, t?.id ?? null, t?.state ?? null, t?.minutes ?? null]);
    if (!rows.length) continue;
    const count = rows.filter(t => t !== null).length;
    if (having && count < 1) continue;
    const values = rows.map(t => t?.minutes).filter(v => v != null);
    const average = values.length ? (values.reduce((sum, v) => sum + v, 0) / values.length) + " 分" : null;
    groups.push([office.name, rows.length, count, average]);
  }
  fillTable("joined", joined);
  fillTable("groups", groups);
  const notes = {
    on: "港のT3は対応中なので結び付きません。港と丘には受付IDがNULLの行が1行ずつでき、どちらも受付件数は0です。",
    where: "港のT3は対応中、丘の状態はNULLです。どちらの行も「状態＝完了」を満たさず、集計する前に消えます。",
    none: "港はT3と結び付き、受付件数は1です。T3の分数は未計測なので、港の平均時間はNULLです。丘の受付件数は0です。"
  };
  const havingNotes = {on: "HAVINGで港と丘が外れ、青葉が残ります。", where: "残った青葉は受付2件なので、HAVINGを加えても結果は同じです。", none: "HAVINGでは0件の丘だけが外れ、港は残ります。"};
  byId("observation").textContent = notes[place] + (having ? " " + havingNotes[place] : "");
  const query = [
    "SELECT b.拠点名, COUNT(*) AS 行数,",
    "       COUNT(t.受付ID) AS 受付件数,",
    "       AVG(t.分数) AS 平均時間",
    "FROM 拠点台帳 AS b",
    "LEFT JOIN 受付記録 AS t",
    "  ON b.拠点ID = t.拠点ID"
  ];
  if (place === "on") query.push(" AND t.状態 = '完了'");
  if (place === "where") query.push("WHERE t.状態 = '完了'");
  query.push("GROUP BY b.拠点ID, b.拠点名");
  if (having) query.push("HAVING COUNT(t.受付ID) >= 1");
  query.push("ORDER BY b.拠点ID;");
  byId("sql").textContent = query.join("\n");
}
document.querySelector(".lab-controls").addEventListener("change", updateLab);
updateLab();

const questions = [
  {
    level: "基礎", title: "受付のない丘は何件になる？",
    context: "丘に受付記録はありません。拠点台帳を左に置き、ONで完了した受付だけを結合します。丘の COUNT(*)、COUNT(t.受付ID)、AVG(t.分数) の組合せを選んでください。",
    options: ["0行・0件・NULL", "1行・1件・0分", "1行・0件・NULL", "1行・0件・0分"], correct: 2,
    why: "丘を残すために作られた行は1行です。その行の受付IDと分数はともにNULLなので、受付件数は0、平均はNULLです。",
    hints: ["結合相手がなくても、左側の丘を表す行が1行できます。", "補われた行には受付IDも実測値もありません。", "", "平均の分母に入る値が0個なら、平均はNULLです。"]
  },
  {
    level: "条件変更", title: "完了条件をWHEREへ移すと、どの拠点が残る？",
    context: "青葉には完了2件、港には対応中1件、丘には受付が0件です。拠点IDだけで左外部結合し、その後 WHERE t.状態 = '完了' で絞ります。集計結果に載る拠点を選んでください。",
    options: ["青葉だけ", "青葉と港", "青葉と丘", "青葉・港・丘"], correct: 0,
    why: "港ではT3の「対応中」が条件を満たしません。丘では補われた行の状態がNULLなので比較結果は不明です。WHEREを通るのは条件が真になる青葉のT1とT2だけです。",
    hints: ["", "受付IDがあっても、港の状態は「対応中」です。", "丘の行は結合直後には存在しますが、WHEREの判定を通りません。", "左外部結合で残した行にも、その後のWHEREがかかります。"]
  },
  {
    level: "応用", title: "0分と未計測が混ざったら、どの拠点が残る？",
    context: "青葉は完了10分・30分。港には対応中のT3に加え、完了のT4（0分）とT5（未計測）が入りました。丘は受付0件です。ONで完了だけを結合し、受付件数は COUNT(t.受付ID)、平均時間は AVG(t.分数) で求めます。下の条件を満たす結果を「拠点：受付件数・平均時間」の順で選んでください。",
    sql: "GROUP BY b.拠点ID, b.拠点名\nHAVING COUNT(t.分数) >= 1",
    options: ["青葉：2件・20分 だけ", "青葉：2件・20分、港：1件・0分", "青葉：2件・20分、港：2件・0分、丘：0件・NULL", "青葉：2件・20分、港：2件・0分"], correct: 3,
    why: "港ではT4とT5に受付IDがあり、受付件数は2です。分数があるのはT4だけです。0は有効な値なのでCOUNT(t.分数)は1、平均は0÷1＝0分です。丘は有効な分数が0個でHAVINGを通りません。",
    hints: ["T4は実測0分です。値があるので港はHAVINGを満たします。", "T5は未計測でも受付IDを持つため、受付件数に入ります。", "丘のグループはできますが、COUNT(t.分数)が0なのでHAVINGで外れます。", ""]
  },
  {
    level: "要件からSQLを選ぶ", title: "未計測を平均から外し、実測なしの拠点に0を表示するには？",
    context: "別の月の月報です。青葉には完了が3件（8分・16分・未計測）、港には対応中の受付だけがあり、丘には受付がありません。全拠点を載せ、完了した実測値だけを平均し、実測が1件もない拠点は0分と表示します。拠点台帳を左に置くLEFT JOINで、完了条件の位置と平均の式を選んでください。",
    note: "COALESCE(x, 0) は、xがNULLのときに0を返す関数です。",
    options: ["ONで完了を指定し、AVG(COALESCE(t.分数, 0))", "ONで完了を指定し、COALESCE(AVG(t.分数), 0)", "WHEREで完了を指定し、COALESCE(AVG(t.分数), 0)", "ONで完了を指定し、SUM(COALESCE(t.分数, 0)) / COUNT(*)"], correct: 1,
    why: "青葉は8分と16分の2件で割るので12分です。ONに完了条件を置くと港と丘の行が残ります。両拠点のAVGはNULLなので、平均を出したあとで0に置き換えます。",
    hints: ["先に0へ置き換えると、青葉で未計測を3件目の実測と数え、24÷3＝8分になります。", "", "港と丘の行がWHEREで消えるため、0を表示するためのグループ自体がありません。", "青葉のCOUNT(*)は未計測を含む3行です。24÷3＝8分になり、実測値だけの平均と異なります。"]
  }
];
const letters = ["ア", "イ", "ウ", "エ"];
let current = 0;
const answers = Array(questions.length).fill(null);
function renderQuestion(focus = false) {
  const q = questions[current];
  const answer = answers[current];
  const graded = answer !== null;
  byId("q-position").textContent = "問 " + (current + 1) + " / " + questions.length;
  byId("q-level").textContent = q.level;
  byId("q-title").textContent = q.title;
  byId("q-context").replaceChildren();
  const intro = document.createElement("p");
  intro.textContent = q.context;
  byId("q-context").append(intro);
  if (q.sql || q.note) {
    const extra = document.createElement(q.sql ? "pre" : "p");
    extra.textContent = q.sql || q.note;
    byId("q-context").append(extra);
  }
  const options = byId("q-options");
  options.replaceChildren();
  q.options.forEach((value, i) => {
    const label = document.createElement("label");
    label.className = "option";
    const input = document.createElement("input");
    input.type = "radio"; input.name = "choice"; input.value = String(i);
    input.required = true; input.checked = answer === i; input.disabled = graded;
    const letter = document.createElement("b");
    letter.textContent = letters[i];
    const text = document.createElement("span");
    text.textContent = value;
    label.append(input, letter, text);
    options.append(label);
  });
  byId("grade").hidden = graded;
  const feedback = byId("feedback");
  feedback.hidden = !graded;
  if (graded) {
    feedback.replaceChildren();
    const result = document.createElement("strong");
    result.textContent = (answer === q.correct ? "正解" : "不正解") + "　答えは「" + letters[q.correct] + "」";
    feedback.append(result);
    if (answer !== q.correct) {
      const hint = document.createElement("p");
      hint.textContent = "選んだ「" + letters[answer] + "」について　" + q.hints[answer];
      feedback.append(hint);
    }
    const why = document.createElement("p");
    why.textContent = q.why;
    feedback.append(why);
  }
  byId("prev").hidden = current === 0;
  byId("next").hidden = !graded;
  byId("next").textContent = current === questions.length - 1 ? "結果を見る" : "次の問題";
  if (focus) byId("q-title").focus();
}
byId("q-form").addEventListener("submit", e => {
  e.preventDefault();
  const choice = new FormData(e.currentTarget).get("choice");
  if (choice === null || answers[current] !== null) return;
  answers[current] = Number(choice);
  renderQuestion();
  byId("feedback").focus();
});
byId("prev").addEventListener("click", () => { current--; byId("summary").hidden = true; renderQuestion(true); });
byId("next").addEventListener("click", () => {
  if (current < questions.length - 1) { current++; renderQuestion(true); return; }
  const score = answers.filter((a, i) => a === questions[i].correct).length;
  byId("score").textContent = "4問中 " + score + " 問正解";
  byId("summary").hidden = false;
  byId("summary").focus();
});
byId("retry").addEventListener("click", () => {
  answers.fill(null); current = 0; byId("summary").hidden = true; renderQuestion(true);
});
byId("copy-note").addEventListener("click", async () => {
  const note = byId("note");
  if (!note.value.trim()) { byId("copy-status").textContent = "感想を入力してください。"; note.focus(); return; }
  try {
    await navigator.clipboard.writeText("左外部結合と集計の感想\n" + note.value.trim());
    byId("copy-status").textContent = "コピーしました。";
  } catch {
    note.focus(); note.select(); byId("copy-status").textContent = "選択した文章をコピーしてください。";
  }
});
renderQuestion();
