"use strict";

const sites = {A: "港", B: "森", C: "丘", D: "駅"};
const siteLabel = id => sites[id] + id;
const routes = [
  {id: "e1", from: "A", to: "B", minutes: 5},
  {id: "e2", from: "A", to: "C", minutes: 8},
  {id: "e3", from: "B", to: "D", minutes: 4},
  {id: "e4", from: "C", to: "D", minutes: 6},
  {id: "e5", from: "B", to: "C", minutes: 4}
];

const routeTable = {
  caption: "直行便表",
  headers: ["便ID", "出発", "到着", "所要分"],
  rows: routes.map(route => [route.id, route.from, route.to, route.minutes])
};
const siteTable = {caption: "拠点表", headers: ["拠点ID", "拠点名"], rows: Object.entries(sites)};
byId("reading-routes").append(questionTable(siteTable), questionTable(routeTable));

function routeFigure({includeDirectionList = false, excluded = []} = {}) {
  const figure = makeNode("figure", undefined, "route-figure");
  const picture = makeNode("canvas");
  picture.width = 440;
  picture.height = 238;
  picture.setAttribute("aria-hidden", "true");

  // Each edge starts and ends outside the node circles to keep arrowheads visible.
  const centers = {A: [52, 36], B: [388, 36], C: [52, 202], D: [388, 202]};
  const labelOffsets = {e1: [0, -19], e2: [41, 0], e3: [-41, 0], e4: [0, -19], e5: [0, -38]};
  const ctx = picture.getContext("2d");
  const radius = 27;
  if (ctx) {
    ctx.fillStyle = "#f5f9f6";
    ctx.fillRect(0, 0, picture.width, picture.height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 2.25;
    ctx.strokeStyle = ctx.fillStyle = "#245750";
    for (const route of routes) {
      const {from, to} = route;
      ctx.setLineDash(excluded.includes(route) ? [6, 5] : []);
      const [x, y] = centers[from];
      const [nextX, nextY] = centers[to];
      const length = Math.hypot(nextX - x, nextY - y);
      const dx = (nextX - x) / length;
      const dy = (nextY - y) / length;
      const startX = x + dx * radius;
      const startY = y + dy * radius;
      const tipX = nextX - dx * radius;
      const tipY = nextY - dy * radius;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - dx * 13 - dy * 6, tipY - dy * 13 + dx * 6);
      ctx.lineTo(tipX - dx * 13 + dy * 6, tipY - dy * 13 - dx * 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.setLineDash([]);
    ctx.font = "600 21px system-ui, sans-serif";
    for (const {id, from, to, minutes} of routes) {
      const [offsetX, offsetY] = labelOffsets[id];
      const x = (centers[from][0] + centers[to][0]) / 2 + offsetX;
      const y = (centers[from][1] + centers[to][1]) / 2 + offsetY;
      ctx.fillText(id + " " + minutes + "分", x, y);
    }
    ctx.font = "600 22px system-ui, sans-serif";
    for (const [id, [x, y]] of Object.entries(centers)) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#143f46";
      ctx.fillText(siteLabel(id), x, y);
    }
    figure.append(picture);
  }
  const caption = makeNode("figcaption", excluded.length ? "直行便の矢印図（破線は条件外の便）" : "直行便の矢印図");
  if (includeDirectionList) {
    const list = makeNode("ul", undefined, "route-edge-list");
    for (const route of routes) {
      const state = excluded.includes(route) ? "（条件外）" : "";
      list.append(makeNode("li", route.id + "　" + siteLabel(route.from) + " → " + siteLabel(route.to) + "　" + route.minutes + "分" + state));
    }
    caption.append(list);
  }
  figure.append(caption);
  return figure;
}

byId("route-view").addEventListener("change", event => {
  const showDiagram = event.target.value === "diagram";
  byId("route-table").hidden = showDiagram;
  byId("route-diagram").hidden = !showDiagram;
});

const routeControls = byId("route-controls");
function showRoutes() {
  byId("route-flow").open = false;
  byId("route-totals").open = false;
  const twoHops = routeControls.elements.hops.value === "2";
  const limited = routeControls.elements.cap.value === "6";
  const eligible = limited ? routes.filter(route => route.minutes <= 6) : routes;
  const excluded = routes.filter(route => !eligible.includes(route));
  const labRows = routeTable.rows.map((row, index) => excluded.includes(routes[index])
    ? [...row.slice(0, 3), row[3] + "（条件外）"] : row);
  byId("route-table").replaceChildren(questionTable(siteTable), questionTable({...routeTable, rows: labRows}));
  byId("route-diagram").replaceChildren(routeFigure({includeDirectionList: true, excluded}));
  const departing = eligible.filter(route => route.from === "A");
  const paths = twoHops
    ? departing.flatMap(first => eligible.filter(second => second.from === first.to).map(second => [first, second]))
    : departing.map(first => [first]);
  const firstHop = byId("first-hop");
  firstHop.hidden = !twoHops;
  firstHop.textContent = "1区間目は" + departing.map(route => route.id + "で" + siteLabel(route.to)).join("、") +
    "に着きます。各拠点を次の出発地にした経路は次のとおりです。";
  const list = byId("route-steps");
  list.replaceChildren();
  for (const path of paths) {
    const trace = path.map(route => " ─" + route.id + "（" + route.minutes + "分）→ " + siteLabel(route.to));
    list.append(makeNode("li", "港A" + trace.join("")));
  }
  const destinations = [...new Set(paths.map(path => path.at(-1).to))].sort();
  byId("route-excluded").hidden = !limited;
  byId("route-counts").textContent = paths.length + "経路。到達先は" +
    destinations.map(siteLabel).join("・") + "の" + destinations.length + "か所です。";
  const reason = byId("destination-reason");
  reason.hidden = !twoHops;
  reason.textContent = limited
    ? "e2を外すと、丘Cを経由して駅Dへ着く経路が消えます。森Bからは駅Dにも丘Cにも進めるので、到達先は2か所のままです。"
    : "駅Dへの2経路は別々に数えます。到達先を数えるときは駅Dを1か所と数えます。";
}
routeControls.addEventListener("change", showRoutes);
showRoutes();

const edgeReview = {href: "#edge-properties", label: "便の1行と矢印1本を対応させ、所要分を持つ場所を見直す"};
const pathsReview = {href: "#lab", label: "港から矢印をたどり、経路と到達先を数え分ける"};
const contracts = {caption: "配送契約", headers: ["契約番号", "出発", "到着", "種別", "料金（円）"],
  rows: [["c1", "P", "Q", "通常", 500], ["c2", "P", "Q", "冷蔵", 800], ["c3", "Q", "P", "通常", 600]]};

startQuiz([
  {
    purpose: "本文の確認",
    level: "節点と辺の属性",
    title: "拠点名と所要分はどこに持たせる？",
    context: "拠点ごとに一つの節点、便ごとに出発から到着へ向く辺を1本置きます。拠点名と、その便の所要分はどこに持たせますか。",
    table: {caption: "港と丘に関係する直行便", headers: ["出発", "到着", "所要分"], rows: [["港", "森", 5], ["港", "丘", 8], ["森", "丘", 4]]},
    options: ["両方を到着節点", "拠点名は節点、所要分は辺", "拠点名は辺、所要分は到着節点", "両方を出発節点"],
    correct: 1,
    why: "丘という名前は拠点の属性です。所要分は港からなら8分、森からなら4分なので、丘に入る別々の辺に持たせます。",
    hints: [
      "丘に着く2便の所要分は8分と4分です。丘の節点に一つだけ置くと両方を区別できません。",
      "",
      "拠点名は節点で表せます。丘へ入る2便には異なる所要分があるため、到着節点だけでは区別できません。",
      "港から出る便でも、森へは5分、丘へは8分です。どの便かを区別するには各辺に置きます。"
    ],
    revisit: edgeReview
  },
  {
    purpose: "本文の確認",
    level: "経路と到達先",
    title: "港から2区間の経路と到達先は何件？",
    context: "港Aを出発し、出発から到着へ向かう矢印をちょうど2本たどります。所要分の制限はありません。「経路数／異なる到達先の数」を選んでください。",
    table: routeTable,
    materialIllustration: () => routeFigure(),
    options: ["2／2", "3／3", "3／2", "5／3"],
    correct: 2,
    why: "港→森→駅、港→丘→駅、港→森→丘の3経路です。着く拠点は丘と駅の2か所です。駅までの2経路は別々に数えますが、到達先の駅は1か所です。",
    hints: [
      "駅へは森を通る経路と丘を通る経路があります。到達先が同じでも、経路の数は2本です。",
      "3経路のうち2本が駅に着きます。到達先として駅を数えるのは1か所分です。",
      "",
      "1便で着く森と丘も含めると、2区間以内の件数になります。今回はちょうど2区間を数えます。"
    ],
    revisit: pathsReview
  },
  {
    purpose: "初見の条件",
    level: "辺の向きと条件",
    title: "矢印を2本、各辺4分以下で進める先は？",
    context: "荷物を出発から相手へ渡します。Xから正方向にちょうど2回渡し、各辺の所要分は4分以下とします。最終相手の集合を選んでください。",
    table: {caption: "荷物を渡せる向き", headers: ["出発", "相手", "所要分"], rows: [["X", "Y", 3], ["Z", "Y", 2], ["Y", "W", 4], ["Y", "V", 7]]},
    options: ["Wのみ", "W・Z", "W・V", "該当なし"],
    correct: 0,
    why: "X→Yは3分です。次にYから出る2本を調べると、Y→Wは4分、Y→Vは7分なのでWへだけ渡せます。Z→YはYに入る辺です。",
    hints: [
      "",
      "ZとYを結ぶ辺はZ→Yです。2回目の出発をYにすると、Zへは渡せません。",
      "Y→Vは正しい向きですが7分です。各辺4分以下の条件を満たしません。",
      "X→Y→Wの合計は7分ですが、X→Yは3分、Y→Wは4分で、各辺は条件を満たします。"
    ],
    revisit: pathsReview
  },
  {
    purpose: "初見の条件",
    level: "同じ拠点間の複数の辺",
    title: "方向と料金の異なる3契約を記録するには？",
    context: "契約番号は全体で一意です。同じ二節点間に複数の辺を置けます。契約3件の方向・種別・料金を保つため、店舗を各1節点、契約を表で1行・図で1辺として保存します。「表の主キー／図の構成」を選んでください。",
    table: contracts,
    options: [
      "出発・到着の組／契約ごとに有向辺",
      "契約番号／同方向は辺1本にまとめ、料金は一つ",
      "契約番号／契約ごとに無向辺、向きを示す属性なし",
      "契約番号／契約ごとに有向辺を置き、種別と料金を各辺に持つ"
    ],
    correct: 3,
    why: "契約番号ならc1・c2・c3を3行として区別できます。図にはP→Qを2本（c1とc2）、逆向きのQ→Pを1本（c3）置きます。各辺にはその契約の種別と料金を記録します。",
    hints: [
      "c1とc2は同じP→Qです。出発と到着だけを主キーにすると、2行目を登録できません。",
      "c1は通常500円、c2は冷蔵800円です。P→Qに料金を一つだけ持つと、別々に残せません。",
      "無向辺にすると、c3だけがQ→Pであることを復元できません。",
      ""
    ],
    revisit: edgeReview
  }
]);
