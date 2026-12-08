"use strict";

const offices = [{id: "A", name: "青葉"}, {id: "B", name: "港"}, {id: "C", name: "丘"}];
const tickets = [
  {id: "T1", office: "A", state: "完了", minutes: 10},
  {id: "T2", office: "A", state: "完了", minutes: 30},
  {id: "T3", office: "B", state: "対応中", minutes: null}
];
fillTable("offices", offices.map(o => [o.id, o.name]));
const ticketRows = tickets.map(t => [t.id, t.office, t.state, t.minutes]);
const ticketTable = {
  caption: "この問の受付記録（A＝青葉、B＝港、C＝丘）",
  headers: ["受付ID", "拠点ID", "状態", "分数"], rows: ticketRows
};
fillTable("tickets", ticketRows);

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
    where: "港のT3では「対応中＝完了」は偽です。丘に補われた行は状態がNULLなので、完了との比較は不明です。WHEREが通すのは真の行だけ。港と丘は集計前に消えます。",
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
byId("reset-lab").addEventListener("click", () => {
  byId("join-controls").reset();
  byId("trace").open = false;
  byId("join-sql").open = false;
  updateLab();
});
updateLab();

const reviewLinks = {
  rows: {href: "#join-rows", label: "相手のない丘に補う行をたどる"},
  count: {href: "#count-values", label: "COUNT(*)・COUNT(列)・AVGが使う値を比べる"},
  conditions: {href: "#lab", label: "ON・WHERE・HAVINGの各段階で残る行を比べる"},
  truth: {href: "three-valued-logic.html#truth-rules", label: "3-3でNULLを含む条件がWHEREを通るか確かめる"}
};

const questions = [
  {
    purpose: "本文の確認",
    level: "基礎", title: "受付のない丘は何件になる？",
    context: "台帳の3拠点に、ONで完了した受付だけを結合します。丘の COUNT(*)、COUNT(t.受付ID)、AVG(t.分数) の順に選んでください。",
    table: ticketTable,
    options: ["0行・0件・NULL", "1行・1件・0分", "1行・0件・NULL", "1行・0件・0分"], correct: 2,
    why: "丘を残すために作られた行は1行です。その行の受付IDと分数はともにNULLなので、受付件数は0、平均はNULLです。",
    revisit: [reviewLinks.rows, reviewLinks.count, null, reviewLinks.count],
    hints: ["結合相手がなくても、左側の丘を表す行が1行できます。", "補われた行には受付IDも実測値もありません。", "", "平均の分母に入る値が0個なら、平均はNULLです。"]
  },
  {
    purpose: "本文の確認",
    level: "条件変更", title: "完了条件をWHEREへ移すと、どの拠点が残る？",
    context: "拠点IDだけで左外部結合し、その後 WHERE t.状態 = '完了' で絞ります。月報に載る拠点を選んでください。",
    table: ticketTable,
    options: ["青葉だけ", "青葉と港", "青葉と丘", "青葉・港・丘"], correct: 0,
    why: "港ではT3の「対応中」が条件を満たしません。丘では補われた行の状態がNULLなので比較結果は不明です。WHEREを通るのは条件が真になる青葉のT1とT2だけです。",
    revisit: [null, reviewLinks.conditions, reviewLinks.truth, reviewLinks.conditions],
    hints: ["", "受付IDがあっても、港の状態は「対応中」です。", "丘の行は結合直後には存在しますが、WHEREの判定を通りません。", "左外部結合で残した行にも、その後のWHEREがかかります。"]
  },
  {
    purpose: "初見の条件",
    level: "応用", title: "0分と未計測が混ざったら、どの拠点が残る？",
    context: "港にT4・T5を追加しました。ONで完了だけを結合し、受付件数を COUNT(t.受付ID)、平均を AVG(t.分数) で求めます。下のHAVINGを通る拠点と、その受付件数・平均時間を選んでください。",
    table: {...ticketTable, rows: [...ticketRows, ["T4", "B", "完了", 0], ["T5", "B", "完了", null]]},
    sql: "GROUP BY b.拠点ID, b.拠点名\nHAVING COUNT(t.分数) >= 1",
    options: ["青葉：2件・20分 だけ", "青葉：2件・20分、港：1件・0分", "青葉：2件・20分、港：2件・0分", "青葉：2件・20分、港：2件・0分、丘：0件・NULL"], correct: 2,
    why: "港ではT4とT5に受付IDがあり、受付件数は2です。分数があるのはT4だけです。0は有効な値なのでCOUNT(t.分数)は1、平均は0÷1＝0分です。丘は有効な分数が0個でHAVINGを通りません。",
    solutionTable: {
      caption: "HAVINGを判定する前の拠点別集計", headers: ["拠点", "受付IDの個数", "分数の個数", "AVG(分数)", "HAVING"],
      rows: [
        ["青葉", 2, 2, "20分", "通る"],
        ["港", 2, 1, "0分", "通る"],
        ["丘", 0, 0, "NULL", "除く"]
      ]
    },
    revisit: [reviewLinks.count, reviewLinks.count, null, reviewLinks.conditions],
    hints: ["T4は実測0分です。値があるので港はHAVINGを満たします。", "T5は未計測でも受付IDを持つため、受付件数に入ります。", "", "丘のグループはできますが、COUNT(t.分数)が0なのでHAVINGで外れます。"]
  },
  {
    purpose: "初見の条件",
    level: "要件からSQLを選ぶ", title: "未計測を平均から外し、実測なしの拠点に0を表示するには？",
    context: "別の月の月報です。全拠点を載せ、完了した実測値だけを平均します。実測が1件もない拠点は0分と表示します。拠点台帳を左に置くLEFT JOINで、完了条件の位置と平均の式を選んでください。",
    table: {caption: "別の月の受付状況", headers: ["拠点", "完了した受付の分数", "ほかの受付"], rows: [
      ["青葉", "8、16、NULL", "なし"], ["港", "完了なし", "対応中のみ"], ["丘", "完了なし", "なし"]
    ]},
    note: "COALESCE(x, 0) は、xがNULLのときに0を返す関数です。",
    options: ["ONで完了を指定し、AVG(COALESCE(t.分数, 0))", "ONで完了を指定し、COALESCE(AVG(t.分数), 0)", "WHEREで完了を指定し、COALESCE(AVG(t.分数), 0)", "ONで完了を指定し、SUM(COALESCE(t.分数, 0)) / COUNT(*)"], correct: 1,
    why: "青葉は8分と16分の2件で割るので12分です。ONに完了条件を置くと港と丘の行が残ります。両拠点のAVGはNULLなので、平均を出したあとで0に置き換えます。",
    solutionTable: {
      caption: "完了条件をONに置いたときの平均の内訳", headers: ["拠点", "平均に入る実測値", "AVGの結果", "表示"],
      rows: [
        ["青葉", "8、16", "12分", "12分"],
        ["港", "なし", "NULL", "0分"],
        ["丘", "なし", "NULL", "0分"]
      ]
    },
    revisit: [reviewLinks.count, null, reviewLinks.conditions, reviewLinks.count],
    hints: ["先に0へ置き換えると、青葉で未計測を3件目の実測と数え、24÷3＝8分になります。", "", "港と丘の行がWHEREで消えるため、0を表示するためのグループ自体がありません。", "青葉のCOUNT(*)は未計測を含む3行です。24÷3＝8分になり、実測値だけの平均と異なります。"]
  }
];
startQuiz(questions);
