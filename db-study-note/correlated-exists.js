"use strict";

const devices = ["D1", "D2", "D3", "D4"];
const inspectionRows = [
  ["H1", "D1", "電源", "合格"],
  ["H2", "D1", "電源", "再検"],
  ["H3", "D1", "通信", "合格"],
  ["H4", "D2", "電源", "合格"],
  ["H5", "D2", "通信", "再検"],
  ["H6", "D3", "通信", "再検"]
];
const inspectionTable = {
  caption: "この問の点検履歴（台帳はD1〜D4の4台）",
  headers: ["履歴ID", "機器ID", "項目", "判定"],
  rows: inspectionRows
};
function inspectionSql(predicate, networkOnly) {
  const item = networkOnly ? "\n    AND h.項目 = '通信'" : "";
  return `SELECT d.機器ID
FROM 機器 AS d
WHERE ${predicate} (
  SELECT 1 FROM 点検 AS h
  WHERE h.機器ID = d.機器ID
    AND h.判定 = '合格'${item}
)
ORDER BY d.機器ID;`;
}

const existsControls = byId("exists-controls");
function renderExists() {
  const {device, criterion, predicate} = existsControls.elements;
  const networkOnly = criterion.value === "network";
  const decisions = [];
  const result = [];
  for (const id of devices) {
    const history = inspectionRows.filter(row => row[1] === id);
    const matches = history.filter(([, , item, grade]) => grade === "合格" && (!networkOnly || item === "通信"));
    const matchIds = matches.map(row => row[0]).join("・");
    const keep = predicate.value === "EXISTS" ? matches.length > 0 : matches.length === 0;
    decisions.push([id, matchIds || "なし", keep ? "残す" : "除く"]);
    if (keep) result.push(id);
    if (id === device.value) {
      const trace = history.length ? "この機器の履歴は" + history.map(([record, , item, grade]) => record + "（" + item + "・" + grade + "）").join("、") + "。" : "この機器の履歴は0件です。";
      const condition = networkOnly ? "通信の合格" : "合格";
      const passed = matches.length ? condition + "に当たるのは" + matchIds + "（" + matches.length + "件）。" : condition + "に当たる履歴は0件です。";
      byId("device-trace").textContent = "d.機器ID に " + id + " を入れます。" + trace + passed + predicate.value + " は" + (keep ? "真なので、台帳の" + id + "を1行残します。" : "偽なので、台帳の" + id + "を除きます。");
    }
  }
  fillTable("decisions", decisions);
  byId("result").textContent = "結果の機器IDは " + result.join("・") + "（" + result.length + "台）です。";
  byId("sql").textContent = inspectionSql(predicate.value, networkOnly);
}
fillTable("history", inspectionRows);
byId("initial-sql").textContent = inspectionSql("EXISTS", false);
existsControls.addEventListener("change", renderExists);
byId("reset-lab").addEventListener("click", () => {
  existsControls.reset();
  byId("trace").open = false;
  renderExists();
});
renderExists();

const reviewLinks = {
  correlate: {href: "#outer-reference", label: "外側の機器IDが内側のどこに入るかをたどる"},
  history: {href: "#lab", label: "機器別に合格履歴の数と台帳の結果を見比べる"},
  required: {href: "relational-division.html#required-pairs", label: "3-2で必須項目の不足を一つずつ探す"}
};

startQuiz([
  {
    purpose: "本文の確認",
    level: "基礎", title: "合格した履歴がある機器は、何行ずつ返る？",
    context: "台帳は1台1行です。SQLが返す機器IDを行順に選んでください。同じIDが2回あれば、その機器が2行出るという意味です。",
    table: inspectionTable, sql: inspectionSql("EXISTS", false),
    options: ["D1・D1・D2", "D1・D2", "D1だけ", "D1・D2・D3"], correct: 1,
    why: "D1はH1・H3、D2はH4が合格です。どちらも内側に1行以上あるため、外側の台帳から1行ずつ出ます。",
    revisit: [reviewLinks.correlate, null, reviewLinks.history, reviewLinks.history],
    hints: ["D1の内側には2件あります。EXISTSは、その2件を台帳に結合せず、D1を残せるか一度だけ判定します。", "", "D2もH4の1件で十分です。", "D3のH6は再検です。合格の行はありません。"]
  },
  {
    purpose: "初見の条件",
    level: "相関条件の変更", title: "機器IDを照合する条件を外すと、どの機器が残る？",
    context: "通信の合格を探すSQLから h.機器ID = d.機器ID だけを削除しました。次のSQLの結果を選んでください。",
    table: inspectionTable,
    sql: "SELECT d.機器ID FROM 機器 AS d\nWHERE EXISTS (\n  SELECT 1 FROM 点検 AS h\n  WHERE h.項目 = '通信' AND h.判定 = '合格'\n) ORDER BY d.機器ID;",
    options: ["D1", "D1・D2", "D1・D2・D3", "D1・D2・D3・D4"], correct: 3,
    why: "通信に合格したH3は、外側の機器を変えても内側に残ります。履歴がないD4を選んだときもEXISTSは真です。",
    revisit: [reviewLinks.correlate, reviewLinks.history, reviewLinks.correlate, null],
    hints: ["D1だけになるのは、H3を自機の履歴に限定した場合です。", "D1・D2は、自機の合格を項目不問で探した場合です。", "履歴がある台だけを選ぶ条件はありません。D4を判定するときにもH3が見つかります。", ""]
  },
  {
    purpose: "初見の条件",
    level: "履歴を追加", title: "H7を加えたあと、通信の合格が一度もない機器は？",
    context: "D2にH7（通信・合格）を追加しました。過去の履歴もすべて有効です。自機の通信合格が0件の機器を選んでください。",
    table: {...inspectionTable, rows: [...inspectionRows, ["H7", "D2", "通信", "合格"]]},
    sql: inspectionSql("NOT EXISTS", true),
    options: ["D3だけ", "D2・D3・D4", "D3・D4", "D4だけ"], correct: 2,
    why: "D1にはH3、D2にはH7があるため、この2台は除きます。D3は再検のみ、D4は履歴なし。どちらも通信の合格は0件です。",
    revisit: [reviewLinks.correlate, reviewLinks.history, null, reviewLinks.history],
    hints: ["D4は履歴がないので、通信の合格も0件です。", "D2のH5が再検でも、H7の合格が1件あります。", "", "D3には履歴があっても、H6は再検なので残ります。"]
  },
  {
    purpose: "初見の条件",
    level: "すべての必須項目", title: "電源・通信ともに合格した機器を返すには？",
    context: "必須表は電源・通信の2行です。H1〜H6を使い、SQLの①と②を選んでください。②の「機器を照合」は h.機器ID = d.機器ID、「項目を照合」は h.項目 = s.項目 で、両方ならANDでつなぎます。",
    table: inspectionTable,
    sql: "SELECT d.機器ID FROM 機器 AS d\nWHERE NOT EXISTS (\n  SELECT 1 FROM 必須 AS s\n  WHERE ① (\n    SELECT 1 FROM 点検 AS h\n    WHERE h.判定 = '合格' AND ②\n  )\n);",
    options: ["NOT EXISTS、項目だけ照合", "EXISTS、機器と項目を照合", "NOT EXISTS、機器と項目を照合", "NOT EXISTS、機器だけ照合"], correct: 2,
    why: "D2の通信はH5の再検だけなので、合格を探す一番内側のSELECTは0行です。そこで①のNOT EXISTSが真になり、必須表から「通信」が1行返ります。外側のNOT EXISTSは偽となり、D2は除かれます。D1ではH1とH3で両方を満たし、必須表から返る不足項目が0行なので、D1だけが残ります。",
    solutionTable: {
      caption: "機器別・必須項目別に内側の合格履歴を探す", headers: ["機器", "電源の合格", "通信の合格", "不足する必須項目", "外側の判定"],
      rows: [
        ["D1", "H1", "H3", "なし", "残す"],
        ["D2", "H4", "なし", "通信", "除く"],
        ["D3", "なし", "なし", "電源・通信", "除く"],
        ["D4", "なし", "なし", "電源・通信", "除く"]
      ]
    },
    revisit: [reviewLinks.correlate, reviewLinks.required, null, reviewLinks.required],
    hints: ["機器の照合がないとD4でさえ他機のH1とH3を使え、全4台が通ります。", "①をEXISTSにすると、合格した必須項目が一つでもある台を外側で落とし、D3・D4が残ります。", "", "項目を照合しないと、D2の電源合格H4が通信にも使われ、D1とD2が残ります。"]
  }
]);
