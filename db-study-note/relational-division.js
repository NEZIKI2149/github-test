"use strict";

const roster = [
  {name: "葵", completed: ["受付", "照合", "記録"]},
  {name: "凛", completed: ["受付", "記録"]},
  {name: "悠", completed: ["照合"]},
  {name: "蘭", completed: []}
];
const requirements = {both: ["受付", "照合"], reception: ["受付"], records: ["受付", "記録"], empty: []};
const steps = ["needed", "missing", "passed"];
const prompts = ["必要な組を見る", "不足する組を見る", "推薦者を見る"];
let shown = 0;
const courseRows = roster.map(person => [person.name, person.completed.join("・") || "なし"]);
fillTable("courses", courseRows);

function updateDivision() {
  const required = requirements[document.querySelector("input[name=required]:checked").value];
  const missing = roster.map(person => required.filter(course => !person.completed.includes(course)));
  const passed = roster.filter((_, i) => missing[i].length === 0);
  fillTable("needed", roster.flatMap(person => required.map(course => [person.name, course])));
  fillTable("missing", roster.flatMap((person, i) => missing[i].map(course => [person.name, course])));
  byId("needed-count").textContent = "必要な組は" + roster.length + "人 × " + required.length + "研修 ＝ " + (roster.length * required.length) + "組です。";
  byId("missing-count").textContent = "不足は合計" + missing.flat().length + "組です。この表に名前がない人は、必要な研修をすべて満たします。";
  byId("result").textContent = "推薦者は" + passed.map(person => person.name).join("・") + "の" + passed.length + "人です。" +
    (required.length ? "" : "必須が空なら不足する組は0組。名簿から選ぶので蘭も含みます。");
  steps.forEach((id, i) => { byId(id + "-step").hidden = i >= shown; });
  const button = byId("reveal-step");
  button.hidden = shown === steps.length;
  if (!button.hidden) button.textContent = prompts[shown];
}
document.querySelector(".lab-controls").addEventListener("change", () => {
  shown = 0;
  updateDivision();
});
byId("reveal-step").addEventListener("click", () => {
  const next = steps[shown++];
  updateDivision();
  byId(next + "-title").focus();
});
updateDivision();

const rosterTable = {caption: "候補の名簿と修了記録", headers: ["候補", "修了した研修"], rows: courseRows};
startQuiz([
  {
    level: "基礎", title: "受付・照合が両方必須。推薦できる人は？", context: "名簿の4人から、必要な二つの研修を修了した人を選びます。", table: rosterTable,
    options: ["葵・凛・悠", "凛", "葵", "該当なし"], correct: 2,
    why: "葵には「葵・受付」「葵・照合」の両方があります。記録も修了していますが、必須に不足はありません。",
    hints: ["凛には照合、悠には受付が足りません。一つでも合うだけでは推薦できません。", "凛の修了数は2ですが、そのうち一つは指定外の記録です。", "", "必須以外の研修も受けた葵を除く必要はありません。"]
  },
  {
    level: "条件変更", title: "必須が「照合」一つに変わったら？", context: "修了記録は同じです。変更後の条件で推薦できる人を選びます。", table: rosterTable,
    options: ["悠", "葵・凛", "葵だけ", "葵・悠"], correct: 3,
    why: "葵と悠に照合の行があります。受付がなくても、照合を終えた悠は推薦できます。",
    hints: ["葵には照合の行があります。ほかの研修を持っていても推薦できます。", "これは受付を持つ人です。凛には照合がありません。", "変更後は悠にも不足がありません。", ""]
  },
  {
    level: "式で判断", title: "不足表から合格者を返す式は？",
    context: "名簿Cは葵・凛・悠・蘭。不足表Mには（凛, 照合）（悠, 受付）（蘭, 受付）（蘭, 照合）の4組があります。修了履歴がない人は蘭だけです。",
    options: ["Mから人だけを射影", "Cから、Mに現れる人の集合を引く", "修了表から人だけを射影", "Cから、修了表に現れる人の集合を引く"], correct: 1,
    why: "Mから人の列だけを取り出すと凛・悠・蘭です。名簿Cからこの3人を引くと、不足のない葵が残ります。",
    hints: ["Mに現れるのは不足がある人です。合格者を求めるには名簿からその人を除きます。", "", "この式は研修を一つでも修了した人を返すため、凛・悠も含みます。", "この式が返すのは一度も修了していない蘭です。"]
  },
  {
    level: "初見の履歴", title: "再受講が含まれる履歴で、必要な認定を満たすのは？",
    context: "別の作業班で必要な認定はXとY。履歴に再受講も残ります。甲＝X・X、乙＝X・Y・Z、丙＝Y・Z、丁＝履歴なしです。",
    options: ["乙", "甲・乙", "乙・丙", "甲・丙"], correct: 0,
    why: "乙にはXとYの両方があります。甲にはYが、丙にはXがありません。履歴の重複や指定外のZは不足を埋めません。",
    hints: ["", "甲のXを2回数えてもYの認定は得られません。", "丙のZは必要なXの代わりになりません。", "件数がちょうど2行でも中身がそろうとは限りません。3行ある乙は両方を満たします。"]
  }
]);
