"use strict";

const candidates = [
  {team: "甲", id: 11, score: 92}, {team: "甲", id: 12, score: 85},
  {team: "甲", id: 13, score: 85}, {team: "甲", id: 14, score: 70},
  {team: "乙", id: 21, score: 95}, {team: "乙", id: 22, score: 95},
  {team: "乙", id: 23, score: 80}
];
const scoreTable = {
  caption: "この問の審査記録", headers: ["班", "受験番号", "得点"],
  rows: candidates.map(person => [person.team, person.id, person.score])
};

function rankingSql(byTeam, method, topTwo) {
  const partition = byTeam ? "PARTITION BY 班 " : "";
  const tieBreaker = method === "ROW_NUMBER" ? ", 受験番号" : "";
  const select = `SELECT 班, 受験番号, 得点,
       ${method}() OVER (${partition}ORDER BY 得点 DESC${tieBreaker}) AS 順位
FROM 審査`;
  // Keep 甲 before 乙 regardless of the database collation.
  const displayOrder = (byTeam ? "CASE 班 WHEN '甲' THEN 1 ELSE 2 END, " : "") + "得点 DESC, 受験番号";
  const query = topTwo ? "WITH 順位表 AS (\n" + select.replace(/^/gm, "  ") + "\n)\nSELECT 班, 受験番号, 得点, 順位 FROM 順位表\nWHERE 順位 <= 2" : select;
  return query + "\nORDER BY " + displayOrder + ";";
}

const rankingControls = byId("ranking-controls");
function renderRanking() {
  const byTeam = rankingControls.elements.scope.value === "team";
  const method = rankingControls.elements.method.value;
  const topTwo = byId("top-two").checked;
  const rankByScore = (a, b) => b.score - a.score || a.id - b.id;
  const ordered = [...candidates].sort((a, b) => {
    if (byTeam && a.team !== b.team) return a.team === "甲" ? -1 : 1;
    return rankByScore(a, b);
  });
  const result = [];
  const rows = ordered.map(person => {
    const peers = byTeam ? ordered.filter(other => other.team === person.team) : ordered;
    const higher = peers.filter(other => other.score > person.score);
    let rank = higher.length + 1;
    if (method === "DENSE_RANK") rank = new Set(higher.map(other => other.score)).size + 1;
    if (method === "ROW_NUMBER") rank = peers.indexOf(person) + 1;
    const keep = !topTwo || rank <= 2;
    if (keep) result.push(person.id);
    if (person.id === 23) {
      const reason = {
        RANK: "上にいる" + higher.length + "人を数えます。",
        DENSE_RANK: "上の得点は" + [...new Set(higher.map(other => other.score))].join("・") + "点です。同じ得点は一度だけ数えます。",
        ROW_NUMBER: "得点の高い順に並べ、同点には受験番号順に一つずつ番号を振ります。"
      };
      byId("comparison").textContent = "乙の23番は" + (byTeam ? "乙班の中" : "全体") + "で" + rank + "位です。" + reason[method];
    }
    return [person.team, person.id, person.score, rank, keep ? "残す" : "除く"];
  });
  fillTable("ranked", rows);
  byId("result").textContent = "結果に残る受験番号は " + result.join("・") + "（" + result.length + "人）です。";
  byId("sql").textContent = rankingSql(byTeam, method, topTwo);
}
fillTable("scores", scoreTable.rows);
byId("initial-sql").textContent = rankingSql(true, "RANK", false);
rankingControls.addEventListener("change", renderRanking);
byId("reset-lab").addEventListener("click", () => {
  rankingControls.reset();
  byId("trace").open = false;
  renderRanking();
});
renderRanking();

const reviewLinks = {
  peers: {href: "#rank-rules", label: "班の範囲、同点の順位、連番の付け方を比べる"},
  comparison: {href: "#lab", label: "同じ得点表で比較範囲と順位関数を切り替える"},
  filter: {href: "#rank-filter", label: "順位付けの前と後で絞り込む対象を確認する"}
};

startQuiz([
  {
    purpose: "本文の確認",
    level: "基礎", title: "甲班の4人にRANKを付けると？",
    context: "班別に得点の高い順で順位を付けます。甲の11・12・13・14番の順位を、この順に選んでください。",
    table: scoreTable, sql: "RANK() OVER (PARTITION BY 班 ORDER BY 得点 DESC)",
    options: ["1・2・2・4", "1・2・3・4", "1・2・2・3", "3・4・4・7"], correct: 0,
    why: "12・13番より高得点なのは11番だけなので、どちらも2位です。14番より上には11・12・13番の3人がいるので4位です。",
    revisit: [null, reviewLinks.peers, reviewLinks.peers, reviewLinks.comparison],
    hints: ["", "12・13番は85点で並びます。得点だけで比較するRANKでは同順位です。", "14番より上の得点は2種類ですが、RANKは高得点の3人を数えます。", "これは乙も含めた全体順位です。この問では班ごとに比較します。"]
  },
  {
    purpose: "本文の確認",
    level: "比較範囲の変更", title: "班の区切りを外すと、11番と23番は何位？",
    context: "PARTITION BY 班 を取り除きました。全7人の中での11番、23番のRANKをこの順に選んでください。",
    table: scoreTable, sql: "RANK() OVER (ORDER BY 得点 DESC)",
    options: ["3、6", "1、3", "2、4", "5、2"], correct: 0,
    why: "92点の11番より上には95点の21・22番がいます。80点の23番より上には、さらに11・12・13番も加わるので、順位は3と6です。",
    revisit: [null, reviewLinks.comparison, reviewLinks.peers, reviewLinks.comparison],
    hints: ["", "1と3は班別に比較した順位です。", "高い得点の種類を数えるのはDENSE_RANKです。", "5と2は低い得点を先にした場合です。DESCでは高い得点が先になります。"]
  },
  {
    purpose: "本文の確認",
    level: "要件から方式を選ぶ", title: "各班から必ず2人ずつ選ぶには？",
    context: "各班から得点の高い順にちょうど2人を選びます。同点なら受験番号の小さい人を先にします。どの方式で番号を付け、2以下を選ぶとよいでしょうか。",
    table: scoreTable,
    options: ["班別RANK（得点降順）", "全体ROW_NUMBER（得点降順、番号昇順）", "班別DENSE_RANK（得点降順）", "班別ROW_NUMBER（得点降順、番号昇順）"], correct: 3,
    why: "班ごとに1から連番を振ると、甲は11・12番、乙は21・22番になります。甲の同点者のうち番号が小さい12番が2枠目に入ります。",
    revisit: [reviewLinks.peers, reviewLinks.comparison, reviewLinks.peers, null],
    hints: ["甲の12・13番が同率2位になり、甲から3人残ります。", "全体の先頭2人は乙の21・22番です。甲から選べません。", "甲は11・12・13番、乙は21・22・23番が残り、両班とも3人です。", ""]
  },
  {
    purpose: "初見の条件",
    level: "初見の条件", title: "確定者の中で、自分より上が1人以下の全員を表彰するには？",
    context: "別の回の審査です。比較対象は同じ班の確定者です。自分より高得点の人が1人以下なら、同点者を全員表彰します。",
    table: {
      caption: "別の回の審査記録", headers: ["班", "受験番号", "得点", "状態"],
      rows: [["甲",31,100,"仮"], ["甲",32,90,"確定"], ["甲",33,80,"確定"], ["甲",34,80,"確定"], ["甲",35,70,"確定"],
             ["乙",41,95,"確定"], ["乙",42,95,"確定"], ["乙",43,75,"確定"]]
    },
    options: ["全員に班別RANKを付け、確定かつ2位以内を採る", "確定者に絞り、班別RANKの2位以内を採る", "確定者に絞り、班別DENSE_RANKの2位以内を採る", "確定者に絞り、班ごとに得点降順・番号昇順の先頭2人を採る"], correct: 1,
    why: "甲では仮の31番を先に外すと32番が1位、33・34番はともに2位です。乙では41・42番が同率1位。43番の上には2人いるので3位となり、表彰されません。",
    solutionTable: {
      caption: "仮の31番を外してから、確定者の中で比べる", headers: ["班", "確定者", "上にいる人数", "RANK", "表彰"],
      rows: [
        ["甲", "32", 0, 1, "対象"],
        ["甲", "33・34", 1, 2, "対象"],
        ["甲", "35", 3, 4, "対象外"],
        ["乙", "41・42", 0, 1, "対象"],
        ["乙", "43", 2, 3, "対象外"]
      ]
    },
    revisit: [reviewLinks.filter, null, reviewLinks.peers, reviewLinks.peers],
    hints: ["先に仮の31番を含めて順位を付けると、33・34番は3位になり、表彰から漏れます。", "", "乙の43番より上の得点は95点の1種類でも、人数は2人です。DENSE_RANKでは43番まで残ります。", "甲の33・34番はともに条件を満たします。先頭2人で切ると34番が漏れます。"]
  }
]);
