"use strict";

const {employees, departments, memberships, extraMembership} = staffExample;
fillTable("staff-list", employees);
fillTable("department-list", departments);
fillTable("reading-memberships", memberships);

const keyControls = byId("key-controls");
const columnNames = ["行", "社員番号", "部署番号", "担当"];

function groupByColumns(rows, columns) {
  const groups = new Map();
  for (const row of rows) {
    const key = JSON.stringify(columns.map(i => row[i]));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row[0]);
  }
  return [...groups.values()];
}

function showKeyDecision() {
  const trace = byId("trace");
  trace.open = false;
  const includeD = byId("add-membership").checked;
  byId("extra-shift-control").hidden = !includeD;
  const rows = includeD ? [...memberships, [...extraMembership.slice(0, 3), keyControls.elements.shift.value]] : memberships;
  const columns = [...keyControls.querySelectorAll('input[name="column"]:checked')].map(input => Number(input.value));
  fillTable("key-memberships", rows);
  byId("choose-column").hidden = columns.length > 0;
  trace.hidden = columns.length === 0;
  if (!columns.length) return;

  const groups = groupByColumns(rows, columns);
  const duplicates = groups.filter(group => group.length > 1);
  const matchesC = groups.find(group => group.includes("C")).filter(mark => mark !== "C");
  const rowsSummary = matchesC.length ? "Cに加えて " + matchesC.join("・") + " も選ばれます。" : "選んだ列の値でCを指定すると、Cだけが選ばれます。";
  byId("matching-rows").textContent = rowsSummary + (duplicates.length
    ? " 同じ値になった行の組は " + duplicates.map(group => group.join("・")).join("、") + " です。"
    : " どの行を指定しても、この表では重複しません。");

  const guaranteed = columns.includes(1) && columns.includes(2);
  if (guaranteed) {
    byId("key-result").textContent = columns.length === 2
      ? "社員番号＋部署番号は候補キーです。同じ社員・部署の組を1回に限る規則が一意性を保証します。"
      : "3列の組は一意なのでスーパーキーです。担当を外しても一意なので、候補キーは社員番号＋部署番号です。";
  } else {
    const reason = {
      "1": "兼務できるため、同じ社員番号で2行を持てます。",
      "2": "1部署に複数人が所属できるため、同じ部署番号で2行を持てます。",
      "3": "別の所属にも同じ担当を割り当てられます。例えばDを朝番で登録すると、AとDが重なります。",
      "1,3": "Dを夕番にすると、BとDは同じE02・夕番です。別部署への兼務なので両方登録できます。",
      "2,3": "Dを夜番にすると、CとDは同じD20・夜番です。同じ部署に別人を登録できます。"
    };
    byId("key-result").textContent = "この列の組には一意性の保証がありません。" + reason[columns.join(",")];
  }

  const removals = columns.map(column => {
    const remaining = columns.filter(other => other !== column);
    const repeated = groupByColumns(rows, remaining).filter(group => group.length > 1);
    if (repeated.length) return columnNames[column] + "を外すと" + repeated.map(group => group.join("・")).join("、") + "が重なります。";
    if (remaining.includes(1) && remaining.includes(2)) return columnNames[column] + "を外しても規則で一意です。";
    return columnNames[column] + "を外すと、この表では重複しませんが規則上は重複できます。";
  });
  byId("key-removal").hidden = columns.length < 2;
  byId("key-removal").textContent = columns.length >= 2 ? removals.join(" ") : "";
}
keyControls.addEventListener("change", showKeyDecision);
showKeyDecision();

const keyReview = {href: "#lab", label: "社員番号と部署番号を一列ずつ外し、同じ値になる行を確かめる"};
const idReview = {href: "#surrogate-keys", label: "所属IDを変えても残る、社員・部署の組の重複を見直す"};

startQuiz([
  {
    purpose: "本文の確認",
    level: "基礎",
    title: "現在の所属1件を一意に特定できる候補キーは？",
    context: "兼務と、同じ部署への複数人の所属を認めます。同じ社員・部署の組は1回だけで、担当は重複を認めます。A〜Cは行の目印です。この所属表の候補キーを選んでください。",
    table: {caption: "現在の所属表", headers: columnNames, rows: memberships},
    options: ["社員番号", "社員番号＋部署番号", "部署番号", "社員番号＋部署番号＋担当"],
    correct: 1,
    why: "社員番号と部署番号の組は、同じ組を1回に限る規則で一意です。社員番号を外すとAとB、部署番号を外すとAとCを見分けられないので、両方が必要です。",
    hints: [
      "AとCはともにE01です。社員番号では社員を特定できますが、所属を1件に区別できません。",
      "",
      "AとBはともにD10です。この部署には別の社員が所属できます。",
      "3列あれば一意ですが、担当を外しても規則で一意です。候補キーでは一列でも外せるかを調べます。"
    ],
    revisit: keyReview
  },
  {
    purpose: "本文の確認",
    level: "代理キーと制約",
    title: "別のIDで同じ所属を登録されないようにするには？",
    context: "新設した所属IDが主キーです。K01としてE01・D10が登録済みです。兼務や同じ部署への複数人の所属を許しながら、新しいIDのK04で同じE01・D10が登録されるのも防ぐには、どの列に一意制約を追加しますか。各列は必須です。",
    options: ["社員番号", "部署番号", "所属ID＋社員番号＋部署番号", "社員番号＋部署番号"],
    correct: 3,
    why: "K01とK04を社員番号・部署番号で比較すると、どちらもE01・D10です。この組を一意にすればK04を拒めます。異なる組のE01・D20やE02・D10は登録できます。",
    hints: [
      "E01・D20を登録すると社員番号のE01が重なり、正当な兼務まで拒んでしまいます。",
      "E02・D10を登録すると部署番号のD10が重なり、同じ部署への別人の所属まで拒んでしまいます。",
      "K01とK04はIDが異なります。3列全部を比べると異なる組なので、同じ所属を再登録できてしまいます。",
      ""
    ],
    revisit: idReview
  },
  {
    purpose: "初見の条件",
    level: "業務ルールから列を選ぶ",
    title: "日ごとに番号を振り直す測定履歴の候補キーは？",
    context: "同じ計器は1日に複数回測定できます。回番号は計器ごと・日ごとに1から振り直します。同じ回を二重登録せず、同じ測定値は何度でも出ます。候補キーを選んでください。行番号は資料の目印です。",
    table: {
      caption: "測定履歴",
      headers: ["行", "計器番号", "測定日", "回番号", "測定値"],
      rows: [[1, "M1", "4月1日", 1, 8], [2, "M1", "4月1日", 2, 8], [3, "M1", "4月2日", 1, 9], [4, "M2", "4月1日", 1, 7]]
    },
    options: ["計器番号＋測定日＋回番号", "計器番号＋回番号", "計器番号＋測定日＋測定値", "測定日＋回番号"],
    correct: 0,
    why: "同じ計器の同じ日の同じ回は規則により1行です。回番号を外すと1・2行目、測定日を外すと1・3行目、計器番号を外すと1・4行目を区別できません。3列とも必要です。",
    hints: [
      "",
      "M1は4月1日も4月2日も1回目があります。1・3行目を区別するには測定日が必要です。",
      "1・2行目は同じ日のM1の記録で、測定値はどちらも8です。別の測定回を区別するには回番号が必要です。",
      "1・4行目はどちらも4月1日の1回目です。計器番号が異なります。"
    ],
    revisit: keyReview
  },
  {
    purpose: "初見の条件",
    level: "要件から表を選ぶ",
    title: "作業台の許可が0件の工具も複数件の工具も記録するには？",
    context: "修理工房では工具を1本ずつ番号で登録します。使用を許可した作業台が0台の工具も複数台の工具もあり、1台の作業台に複数の工具を許可できます。同じ工具・台の組の許可は1件です。作業台の台帳は既にあります。条件を満たす工具台帳と許可表の組を選んでください。",
    options: [
      "工具台帳は工具番号が主キーで、必須の作業台番号を1列持つ。許可表は作らない。",
      "工具台帳は工具番号が主キー。許可表は工具番号が主キーで、作業台番号を持つ。",
      "工具台帳は工具番号が主キー。許可表は（工具番号, 作業台番号）が主キー。",
      "工具台帳は工具番号が主キー。許可表は作業台番号が主キーで、工具番号を持つ。"
    ],
    correct: 2,
    why: "工具台帳にはG1・G2・G3を1行ずつ置きます。許可表には（G2, X）、（G2, Y）、（G3, X）を置き、許可のないG1は0行です。工具番号と作業台番号を組にするとG2が2行、台Xも2行あって構いません。",
    hints: [
      "例えば許可がまだ0件の工具G1は、必須の作業台番号を埋められません。2台で使う工具も、1列の作業台番号では記録しきれません。",
      "例えば同じ工具G2を台Xと台Yで使うとき、許可表にはG2の行が2行必要です。工具番号だけを主キーにすると2行目を登録できません。",
      "",
      "例えば同じ台Xに工具G2とG3を許可すると、許可表に台Xが2回現れます。作業台番号だけを主キーにすると2行目を登録できません。"
    ],
    revisit: {href: "#reading", label: "未配属と兼務を社員名簿・所属表にどう記録したか見直す"},
    solutionTable: {
      caption: "許可表に登録する全3行（工具台帳にはG1・G2・G3）",
      headers: ["工具番号", "作業台番号"],
      rows: [["G2", "X"], ["G2", "Y"], ["G3", "X"]]
    }
  }
]);
