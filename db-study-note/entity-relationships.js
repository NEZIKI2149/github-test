"use strict";

const {employees, departments, memberships} = staffExample;
fillTable("staff-list", employees);
fillTable("department-list", departments);
fillTable("initial-memberships", memberships.slice(0, 2).map(row => row.slice(0, 3)));

const proposed = memberships.map(([mark, employee, department]) => [
  mark, employee, department, mark === "C" ? "申請中" : "登録済み"
]);
fillTable("proposed-memberships", proposed);

const rules = byId("membership-rules");
function showMembershipDecision() {
  byId("trace").open = false;
  const minimum = rules.elements.unassigned.value === "yes" ? 0 : 1;
  const maximum = rules.elements.concurrent.value === "yes" ? Infinity : 1;
  const violations = [];
  const counts = employees.map(([employee]) => {
    const related = proposed.filter(row => row[1] === employee);
    let decision = "条件内";
    if (related.length < minimum) decision = "下限に届かない";
    if (related.length > maximum) decision = "上限を超える";
    if (decision !== "条件内") violations.push(employee);
    return [employee, related.length, related.map(row => row[0]).join("・") || "なし", decision];
  });
  fillTable("employee-counts", counts);
  byId("membership-result").textContent = (violations.includes("E01")
    ? "AとCでE01の所属は2件になり、兼務の申請Cは上限を超えます。"
    : "AとCでE01の所属は2件になり、兼務の条件を満たします。") +
    (violations.length ? " Cを加えた資料全体では " + violations.join("・") + " が規則に違反します。" : " Cを加えても全員が規則を満たします。");
  byId("department-end").textContent = minimum === maximum ? "1" : minimum + ".." + (maximum === Infinity ? "*" : maximum);
  const range = maximum === Infinity ? minimum + "か所以上" : minimum === 0 ? "0〜1か所" : "ちょうど1か所";
  byId("allowed-counts").textContent = "社員1人 → 部署" + range + "。部署1か所 → 社員0人以上。";
}
rules.addEventListener("change", showMembershipDecision);
showMembershipDecision();

const zoneChoices = [
  {parent: "0..1", zone: "末端区画", installation: "1"},
  {parent: "0..1", zone: "区画", installation: "1"},
  {parent: "1", zone: "区画", installation: "1"},
  {parent: "0..1", zone: "区画", installation: "1..*"}
];

function relationshipDiagram(left, leftEnd, right, rightEnd, name) {
  const ends = makeNode("span", undefined, "model-ends");
  ends.append(makeNode("span", leftEnd), makeNode("span", rightEnd));
  const association = makeNode("span", undefined, "model-association");
  association.append(ends, makeNode("span", name, "model-relation"));
  const diagram = makeNode("span", undefined, "multiplicity");
  diagram.append(makeNode("span", left, "model-entity"), association, makeNode("span", right, "model-entity"));
  return diagram;
}

function zoneDiagram(index) {
  const {parent, zone, installation} = zoneChoices[index];
  const diagram = makeNode("span");
  const hierarchy = makeNode("span", undefined, "model-hierarchy");
  const roles = makeNode("span", undefined, "model-roles");
  roles.append(makeNode("span", "親 " + parent), makeNode("span", "子 0..*"));
  hierarchy.append(roles, makeNode("span", undefined, "model-loop"), makeNode("span", "区画", "model-entity"));
  diagram.append(hierarchy, relationshipDiagram("センサー", "0..*", zone, installation, "設置"));
  diagram.setAttribute("aria-hidden", "true");
  return diagram;
}

const diagramReview = {href: "#read-multiplicity", label: "社員と部署を一つずつ固定し、関係のどちらの端を読むか確かめる"};
const countsReview = {href: "#lab", label: "例題の名簿でE03を探し、所属が0件のときの判定を試す"};

startQuiz([
  {
    purpose: "本文の確認",
    level: "基礎",
    title: "社員と部署の両端に、どの数を書く？",
    context: "社員は配属待ち可、兼務不可です。部署は空でもよく、人数の上限はありません。図の①・②をこの順に選んでください。",
    note: "［社員］ ① ─ 所属 ─ ② ［部署］",
    options: ["0..1、0..*", "0..*、1", "0..*、0..1", "1..*、0..1"],
    correct: 2,
    why: "社員1人から見ると部署は0か所または1か所なので、部署の横の②に0..1を書きます。部署1か所から見ると社員は0人以上なので、社員の横の①に0..*を書きます。",
    hints: [
      "関連の両端を逆に読んでいます。社員を固定したときに読む数字は、相手の部署の横にあります。",
      "部署の横が1だと、E03のような配属前の社員にも必ず部署が必要です。",
      "",
      "社員の横が1..*だと、D30のような空の部署を登録できません。"
    ],
    revisit: diagramReview
  },
  {
    purpose: "本文の確認",
    level: "条件の変更",
    title: "兼務可・未配属不可で、誰が規則に違反する？",
    context: "名簿にはE01・E02・E03の3人がいます。兼務を認め、全員に少なくとも1か所の所属を求めます。違反する社員を選んでください。",
    table: {caption: "現在の所属表", headers: ["行", "社員", "部署"], rows: proposed.map(row => row.slice(0, 3))},
    options: ["E03だけ", "E01だけ", "E01とE03", "該当なし"],
    correct: 0,
    why: "名簿でE03を固定すると、対応する所属行は0件で、最低1件に届きません。E01はA・Cで2件、E02はBで1件あり、どちらも条件内です。",
    hints: [
      "",
      "A・Cの2件は兼務が認められています。名簿にいるE03について、対応する行を数えてください。",
      "E03は規則に違反しますが、E01の2件は兼務できる条件を満たしています。",
      "所属表だけを見てもE03は出てきません。名簿にいる3人全員を照合します。"
    ],
    revisit: countsReview
  },
  {
    purpose: "初見の条件",
    level: "登録直後の判定",
    title: "保守班と装置の図に合う登録は？",
    context: "現在、保守班Tに装置M1が1台あり、他に登録はありません。次の操作を一つだけ行った直後、図の条件を満たすのはどれですか。",
    note: "［保守班］ 0..1 ─ 担当 ─ 1..* ［装置］",
    options: [
      "装置を持たない新しい班Uだけを登録する",
      "班Tを残し、M1を台帳から削除する",
      "班Uを新設し、M1をTとUの両班に登録する",
      "新しい装置M2を、班未定のまま登録する"
    ],
    correct: 3,
    why: "M2から班を見ると0か1でよく、まだ班がないM2も登録できます。班TにはM1が残るので、班側から見た最低1台も満たします。",
    hints: [
      "班Uを固定して装置を数えると0台です。装置の横は1..*なので最低1台が必要です。",
      "Tを残してM1を削除すると、Tは装置が0台になり、最低1台に届きません。",
      "M1を固定して班を数えるとT・Uの2班になります。班の横の0..1は、M1の担当が最大1班であることを示します。",
      ""
    ],
    revisit: diagramReview
  },
  {
    purpose: "初見の条件",
    level: "二つの関連を読む",
    title: "区画の階層と、センサーの設置先を表せる図は？",
    context: "展示区画は木構造で、親のない最上位区画と、子のない末端区画があります。センサーは必ず1区画に設置し、子がある区画にも設置できます。どの区画もセンサーは0台以上です。条件を満たす図を選んでください。",
    options: zoneChoices.map(({parent, zone, installation}) => {
      const place = zone === "末端区画" ? "末端区画" : "任意の階層の区画";
      const count = installation === "1" ? "1か所" : "1か所以上";
      return "区画の親 " + parent + "・子 0..*。センサーの設置先は" + place + count + "。";
    }),
    optionIllustration: zoneDiagram,
    correct: 1,
    why: "例えば最上位の本館に子の標本室があり、センサーSを本館だけに置けます。本館に親はなく、標本室は子を持たなくてよく、Sの設置先は1区画です。循環がないことは木構造という業務の前提です。",
    hints: [
      "末端区画だけが設置先だと、子に標本室を持つ本館にはSを置けません。",
      "",
      "親側が1だと、最上位の本館にも親が必要になってしまいます。",
      "設置先側が1..*だと、Sを本館と標本室の両方に同時に置けます。必要なのは1か所です。"
    ],
    revisit: diagramReview,
    solutionTable: {
      caption: "本館と標本室の例",
      headers: ["区画", "親", "子", "設置したセンサー"],
      rows: [["本館", "なし", "標本室", "S"], ["標本室", "本館", "なし", "なし"]]
    }
  }
]);
