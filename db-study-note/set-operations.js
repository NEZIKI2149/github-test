"use strict";

const morning = [["青葉", "メール"], ["青葉", "メール"], ["港", "メール"]];
const afternoon = [["青葉", "メール"], ["港", "アプリ"], ["丘", "アプリ"]];
const morningRows = morning.map((row, i) => ["午前" + (i + 1), ...row]);
const afternoonRows = afternoon.map((row, i) => ["午後" + (i + 1), ...row]);
fillTable("morning", morningRows);
fillTable("afternoon", afternoonRows);

function countRows(rows, bothColumns) {
  const counts = new Map();
  for (const [office, channel] of rows) {
    const label = bothColumns ? office + "・" + channel : office;
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return counts;
}
function copiesInResult(operation, left, right) {
  switch (operation) {
    case "UNION ALL": return left + right;
    case "UNION": return 1; // Each value in the tally occurs on at least one side.
    case "INTERSECT": return Number(left > 0 && right > 0);
    case "EXCEPT": return Number(left > 0 && right === 0);
  }
}
function updateSetLab() {
  const both = document.querySelector("input[name=columns]:checked").value === "both";
  const op = document.querySelector("input[name=operation]:checked").value;
  const left = countRows(morning, both);
  const right = countRows(afternoon, both);
  const tally = [];
  const result = [];
  for (const value of new Set([...left.keys(), ...right.keys()])) {
    const a = left.get(value) || 0;
    const b = right.get(value) || 0;
    const copies = copiesInResult(op, a, b);
    tally.push([value, a, b, copies]);
    for (let i = 0; i < copies; i++) result.push(value);
  }
  fillTable("tally", tally);
  byId("result").textContent = result.length ? "結果は" + result.length + "行。 " + result.join(" ／ ") : "結果は0行。午前だけにある値はありません。";
  const columns = both ? "拠点, 経路" : "拠点";
  byId("sql").textContent = "SELECT " + columns + " FROM 午前ログ\n" + op + "\nSELECT " + columns + " FROM 午後ログ;";
}
document.querySelector(".lab-controls").addEventListener("change", updateSetLab);
updateSetLab();

const logTable = {caption: "比較する送信ログ", headers: ["行", "拠点", "経路"], rows: [...morningRows, ...afternoonRows]};
const logContext = "「行」列の午前1〜3と午後1〜3が、それぞれ別のログです。行番号は元の記録を探す目印で、比較には使いません。";
const reviewLinks = {
  columns: {href: "#compare-columns", label: "拠点だけを選ぶ場合と経路も選ぶ場合を比べる"},
  operation: {href: "#lab", label: "同じログでUNION・INTERSECT・EXCEPTを切り替える"},
  distinct: {href: "#distinct", label: "午前・午後のログで、重複を除く範囲を比べる"}
};

startQuiz([
  {
    purpose: "本文の確認",
    level: "基礎", title: "拠点列を合わせると、それぞれ何行？", context: logContext, table: logTable,
    note: "UNION ALL、UNIONの順に行数を選んでください。",
    options: ["4、3", "6、3", "6、2", "3、6"], correct: 1,
    why: "送信は午前3回＋午後3回で6行。拠点だけで重複を除くと、青葉・港・丘の3行です。",
    revisit: [reviewLinks.columns, null, reviewLinks.operation, reviewLinks.operation],
    hints: ["4は拠点と経路の組の種類数です。UNION ALLでは午前の青葉2行も両方数えます。", "", "2は両方のログに共通する拠点数です。UNIONでは丘も残ります。", "全行を返す方がUNION ALL、重複を除く方がUNIONです。"]
  },
  {
    purpose: "本文の確認",
    level: "列の選び方", title: "午前のログだけにある組は？", context: logContext, table: logTable,
    sql: "SELECT 拠点, 経路 FROM 午前ログ\nEXCEPT\nSELECT 拠点, 経路 FROM 午後ログ;",
    options: ["港・アプリと丘・アプリ", "港・メール", "青葉・メール", "0行"], correct: 1,
    why: "午前3の「港・メール」と一致する組は午後にありません。青葉・メールは両方にあります。",
    revisit: [reviewLinks.operation, null, reviewLinks.operation, reviewLinks.columns],
    hints: ["その2組は午後だけの組です。EXCEPTは左から右を引きます。", "", "青葉・メールは午後1にもあるため、差から消えます。", "拠点名が同じ港でも、午前と午後で経路が違います。"]
  },
  {
    purpose: "初見の条件",
    level: "条件変更", title: "午後に「港・メール」を1行追加したら？", context: "午後4を追加した後のログです。拠点と経路の2列でINTERSECTを取ると、どの組が残りますか。",
    table: {...logTable, caption: "午後4を追加した送信ログ", rows: [...logTable.rows, ["午後4", "港", "メール"]]},
    options: ["青葉・メールだけ", "青葉・メールが2行、港・メールが1行", "青葉と港の2行（拠点列だけ）", "青葉・メールと港・メールが各1行"], correct: 3,
    why: "追加した行は午前3と一致します。青葉・メールも共通です。INTERSECTは共通する組を各1行返します。",
    solutionTable: {
      caption: "追加後の共通部分", headers: ["拠点・経路", "午前の件数", "午後の件数", "INTERSECTの行数"],
      rows: [
        ["青葉・メール", 2, 1, 1],
        ["港・メール", 1, 1, 1],
        ["港・アプリ", 0, 1, 0],
        ["丘・アプリ", 0, 1, 0]
      ]
    },
    revisit: [reviewLinks.columns, reviewLinks.operation, reviewLinks.columns, null],
    hints: ["追加した港・メールは午前3にもあります。", "午前1・2が同じ組でも、INTERSECTの結果で青葉・メールは1行です。", "今回は拠点と経路の両方を選んでいるので、結果にも経路が入ります。", ""]
  },
  {
    purpose: "初見の条件",
    level: "要件から選ぶ", title: "2倉庫の商品コードを各1行にするには？",
    context: "各倉庫内にも倉庫間にも重複があり得ます。どちらかの倉庫で扱う全コードを、どんな入力でも各1行にする手順を選んでください。",
    options: ["各倉庫内でDISTINCTをかけ、UNION ALL", "両倉庫のINTERSECT", "UNION ALLの結果全体にDISTINCT", "UNION ALLの結果をコード順に整列"], correct: 2,
    why: "左がP・P・Q、右がP・Rなら、すべて連ねてから重複を除くとP・Q・Rになります。",
    revisit: [reviewLinks.distinct, reviewLinks.operation, null, reviewLinks.distinct],
    hints: ["各倉庫で重複を消しても、倉庫間のPが2行残ります。", "共通するPだけが残り、片方で扱うQとRを失います。", "", "整列しても同じコードを消さないので、Pは3行残ります。"]
  }
]);
