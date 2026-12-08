"use strict";

const deliveries = [
  {id: "A", minutes: 7, urgent: true},
  {id: "B", minutes: 0, urgent: true},
  {id: "C", minutes: null, urgent: true},
  {id: "D", minutes: null, urgent: false},
  {id: "E", minutes: 4, urgent: false}
];
const predicates = {
  and: "遅延分 > 0 AND 至急 = 'はい'",
  or: "遅延分 > 0 OR 至急 = 'はい'",
  not: "NOT (遅延分 > 0)",
  null: "遅延分 IS NULL"
};
const truthLabel = value => value === null ? "不明" : (value ? "真" : "偽");
const tripRows = deliveries.map(d => [d.id, d.minutes, d.urgent ? "はい" : "いいえ"]);
fillTable("flights", tripRows);

function evaluatePredicate(condition, p, q) {
  switch (condition) {
    case "and": return q ? p : false;
    case "or": return q ? true : p;
    case "not": return p === null ? null : !p;
    case "null": return p === null; // P is unknown exactly when the delay is unmeasured.
  }
}
function updateTruthLab() {
  const condition = document.querySelector("input[name=predicate]:checked").value;
  const measured = byId("measure-c").checked;
  const kept = [];
  const rows = deliveries.map(d => {
    const minutes = d.id === "C" && measured ? 0 : d.minutes;
    const p = minutes === null ? null : minutes > 0;
    const result = evaluatePredicate(condition, p, d.urgent);
    if (result === true) kept.push(d.id);
    return [d.id, minutes, truthLabel(p), truthLabel(d.urgent), truthLabel(result)];
  });
  fillTable("judgments", rows);
  byId("decision-heading").textContent = {and: "P AND Q", or: "P OR Q", not: "NOT P", null: "IS NULL"}[condition];
  const reasons = {
    and: measured ? "Cは実測0分でPが偽。DもQが偽なので、どちらも通りません。" : "Cは不明 AND 真で不明、Dは不明 AND 偽で偽です。どちらも通りません。",
    or: "Cは至急なのでQが真。遅延分を測ったかどうかにかかわらず通ります。Dは不明 OR 偽で不明です。",
    not: measured ? "CもBと同じ実測0分になり、NOT Pが真になります。Dは否定しても不明です。" : "Bは実測0分なのでNOT Pが真です。CとDは否定しても不明です。",
    null: measured ? "0分という値が入ったCは外れ、未計測のDだけが残ります。" : "CとDはいずれも未計測なのでIS NULLが真になります。"
  };
  byId("result").textContent = "WHEREを通るのは " + kept.join("・") + "。" + reasons[condition];
  byId("sql").textContent = "SELECT 便 FROM 配送\nWHERE " + predicates[condition] + ";";
}
document.querySelector(".lab-controls").addEventListener("change", updateTruthLab);
byId("reset-lab").addEventListener("click", () => {
  document.querySelector('input[value="and"]').checked = true;
  byId("measure-c").checked = false;
  byId("truth-details").open = false;
  updateTruthLab();
});
updateTruthLab();

const tripTable = {caption: "この問で使う配送記録", headers: ["便", "遅延分", "至急"], rows: tripRows};
const tripContext = "この問ではC・Dの遅延分はどちらも未計測です。";
const reviewLinks = {
  rules: {href: "#truth-rules", label: "不明と真・偽を組み合わせた結果を確かめる"},
  unknown: {href: "#reading", label: "未計測のNULLと実測0分を区別する"},
  predicate: {href: "#lab", label: "C・Dの判定をNOT・IS NULL・ANDで比べる"}
};

startQuiz([
  {
    purpose: "本文の確認",
    level: "基礎", title: "CとDの「遅延あり かつ 至急」は？", context: tripContext, table: tripTable,
    note: "Pを「遅延分 > 0」、Qを「至急 = 'はい'」として、P AND Q の値をC、Dの順に選びます。",
    options: ["不明、不明", "偽、偽", "真、偽", "不明、偽"], correct: 3,
    why: "Cは不明 AND 真なので不明。Dは不明 AND 偽で、遅延分がいくつでも両条件はそろわず偽になります。",
    revisit: [reviewLinks.rules, reviewLinks.unknown, reviewLinks.rules, null],
    hints: ["Dは至急が「いいえ」なので、AND全体は偽に決まります。", "Cの遅延分は未計測です。0分とみなして偽にはできません。", "Cが至急でも、遅延ありを確かめられないので真には決まりません。", ""]
  },
  {
    purpose: "本文の確認",
    level: "否定と抽出", title: "計測済みで遅延が正ではない便は？", context: tripContext, table: tripTable,
    sql: "SELECT 便 FROM 配送 WHERE NOT (遅延分 > 0);",
    options: ["B・C・D", "A・E", "C・D", "B"], correct: 3,
    why: "Bは実測0分なので「遅延分 > 0」が偽、否定した結果は真。CとDは否定しても不明です。",
    revisit: [reviewLinks.predicate, reviewLinks.predicate, reviewLinks.unknown, null],
    hints: ["元のWHEREを通らなかった行をすべて選ぶと、不明だったCとDまで含まれます。", "A・Eは「遅延分 > 0」自体が真なので、否定すると偽です。", "CとDは未計測です。値を否定しても、計測済みのBと同じ真にはなりません。", ""]
  },
  {
    purpose: "初見の条件",
    level: "要件から条件を選ぶ", title: "遅延が正の便と、未計測かつ至急の便を選ぶには？", context: tripContext, table: tripTable,
    note: "Pは遅延分 > 0、Qは至急 = 'はい'、Nは遅延分 IS NULLです。",
    options: ["P OR (N AND Q)", "(P OR N) AND Q", "P OR N", "P OR (遅延分 = NULL AND Q)"], correct: 0,
    why: "遅延が正のA・Eは至急の指定に関係なく残します。未計測のC・Dからは至急のCだけを加えます。",
    revisit: [null, reviewLinks.rules, reviewLinks.predicate, reviewLinks.unknown],
    hints: ["", "この条件は全件にQを要求し、遅延が正でも至急でないEを落とします。", "未計測で至急でないDも含みます。", "Cでも「遅延分 = NULL」は不明です。NULLを調べるにはIS NULLを使います。"]
  },
  {
    purpose: "初見の条件",
    level: "初見の条件", title: "除外リストにNULLがあると、誰がWHEREを通る？",
    context: "担当番号は甲＝7、乙＝9、丙＝NULL。除外リストは (7, NULL) です。",
    sql: "WHERE 担当番号 NOT IN (7, NULL)",
    hintSql: "(担当番号 <> 7) AND (担当番号 <> NULL)",
    options: ["乙", "乙・丙", "該当なし", "甲"], correct: 2,
    why: "甲は偽 AND 不明で偽。乙は真 AND 不明、丙は不明 AND 不明で、どちらも不明です。真になる人はいません。",
    solutionTable: {
      caption: "NOT INを二つの比較に分ける", headers: ["担当", "番号 <> 7", "番号 <> NULL", "ANDの結果"],
      rows: [
        ["甲（7）", "偽", "不明", "偽"],
        ["乙（9）", "真", "不明", "不明"],
        ["丙（NULL）", "不明", "不明", "不明"]
      ]
    },
    revisit: [reviewLinks.rules, reviewLinks.rules, null, reviewLinks.predicate],
    hints: ["乙の「9 <> NULL」は不明です。リストのNULLも比較に加わります。", "乙・丙とも、リストのどの値とも異なると確定できません。", "", "甲は除外番号7に一致し、「7 <> 7」が偽になります。"]
  }
]);
