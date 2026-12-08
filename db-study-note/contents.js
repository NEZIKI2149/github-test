"use strict";

const chapters = [
  ["データベース", "データモデルと業務ルール", "業務で許される組合せを、図とキーで表す。", [
    ["実体・関連・多重度", "ER図 UML カーディナリティ"], ["候補キーと参照整合性", "主キー 複合キー 外部キー 削除規則"], ["関係モデルとグラフモデル", "NoSQL プロパティグラフ"]]],
  ["データベース", "関数従属と正規化", "何が決まると、どの値が一つに決まるかを追う。", [
    ["関数従属と候補キーの導出", "閉包"], ["第1〜第3正規形と更新時異状", "部分従属 推移従属 3NF"], ["無損失分解と従属性の保存", "BCNF ボイス・コッド 多値従属 第4正規形"]]],
  ["データベース", "関係演算とSQL", "結合や集計の途中にできる行から、問い合わせの結果を読む。", [
    ["集合演算と関係除算", "UNION EXCEPT INTERSECT 商 射影"], ["左外部結合と集計", "外部結合 LEFT JOIN OUTER ON WHERE GROUP BY HAVING COUNT AVG NULL 平均"], ["副問合せと順位付け", "相関 EXISTS ウィンドウ関数 RANK PARTITION"]]],
  ["データベース", "トランザクションと回復", "並行実行や障害の前後で、どの値が確定するかを追う。", [
    ["分離レベルと直列化可能性", "ACID MVCC ダーティリード"], ["ロックの競合とデッドロック", "待ちグラフ 排他制御"], ["ログ・チェックポイントと復旧", "REDO UNDO バックアップ ロールフォワード"]]],
  ["データベース", "物理設計・性能と分散", "読取り量や更新頻度から格納方法を選ぶ。", [
    ["索引の選択と実行計画", "B木 B+木 B-tree インデックス 結合方式"], ["容量見積りと分割", "パーティション ページ I/O"], ["分散DBとデータ活用", "レプリケーション 2相コミット DWH OLAP"]]],
  ["セキュリティ", "セキュリティ", "機密性・完全性の要件に合う仕組みを選ぶ。", [
    ["認証・権限と監査ログ", "アクセス制御 ロール GRANT"], ["暗号・署名と鍵管理", "公開鍵 前方秘匿性"], ["入力の安全性とデータ保護", "パラメータ化 マスキング"]]],
  ["コンピュータ構成要素・システム構成要素", "コンピュータとシステム構成", "構成図や数値から、性能と可用性を求める。", [
    ["キャッシュと平均アクセス時間", "主記憶 ヒット率"], ["ストレージと冗長化", "RAID パリティ"], ["システム構成と稼働率", "可用性 クラスタ 性能"]]],
  ["システム開発技術・ソフトウェア開発管理技術", "システム開発と開発管理", "仕様・テスト・変更に合わせて開発手法を選ぶ。", [
    ["要件・設計とオブジェクト指向", "抽象クラス 継承 UML"], ["テスト設計と品質評価", "結合テスト"], ["開発手法と構成管理", "アジャイル XP 継続的インテグレーション"]]]
];
const sample = "左外部結合と集計";
const examPapers = {
  5: "ps6vr70000010d6y-att/2023r05a_db_am2_qs.pdf",
  6: "m42obm000000afqx-att/2024r06a_db_am2_qs.pdf",
  7: "nl10bi0000009lh8-att/2025r07a_db_am2_qs.pdf"
};
// One official example for the decision introduced in each chapter.
const chapterExamples = [
  [6, 6, 6, "兼務の可否を図の多重度から読む"],
  [5, 6, 5, "無損失分解と関数従属性の保存を判断する"],
  [6, 7, 7, "結合後の平均に含める行を選ぶ"],
  [7, 12, 10, "障害時の処理状況から復旧操作を選ぶ"],
  [7, 13, 11, "クラスタ化インデックスの特徴を見分ける"],
  [7, 20, 13, "署名検証に使う鍵と用途を選ぶ"],
  [7, 22, 14, "ミス率から平均アクセス時間を求める"],
  [7, 25, 16, "XPに沿った開発の進め方を選ぶ"]
];
const reviewOnly = new URLSearchParams(location.search).get("view") === "review";
const normalise = value => value.normalize("NFKC").toLowerCase().trim();
const search = document.getElementById("search");
const list = document.getElementById("chapters");
const treeKey = "db-a2-study:open-chapters";
let opened = new Set();
try { opened = new Set(JSON.parse(sessionStorage.getItem(treeKey) || "[]")); } catch {}
if (reviewOnly) {
  document.getElementById("page-title").textContent = "要復習";
  document.title = "要復習｜データベーススペシャリスト 科目A-2 学習ノート";
  document.getElementById("featured").hidden = true;
  document.getElementById("chapters-title").textContent = "復習する単元";
  document.getElementById("outline-note").textContent = "このブラウザーの記録";
}
document.getElementById(reviewOnly ? "review-link" : "home-link").setAttribute("aria-current", "page");
function renderContents() {
  const words = normalise(search.value).split(/\s+/).filter(Boolean);
  let count = 0;
  list.replaceChildren();
  const sections = new Map();
  chapters.forEach(([field, name, goal, units], index) => {
    const found = units.filter(([title, terms]) =>
      (!reviewOnly || (marked && title === sample)) &&
      words.every(word => normalise(field + " " + name + " " + title + " " + terms).includes(word)));
    if (!found.length) return;
    count += found.length;
    const group = document.createElement("details");
    group.className = "chapter";
    group.open = reviewOnly || words.length > 0 || opened.has(index);
    const summary = document.createElement("summary");
    summary.innerHTML = '<span class="chapter-no">' + String(index + 1).padStart(2, "0") + '</span><span class="chapter-title">' + name + '</span><span class="chevron" aria-hidden="true"></span>';
    group.append(summary);
    const body = document.createElement("div");
    body.className = "chapter-body";
    const goalText = document.createElement("p");
    goalText.textContent = goal;
    body.append(goalText);
    found.forEach(([title]) => {
      const active = title === sample;
      const row = document.createElement(active ? "a" : "div");
      row.className = "unit" + (active ? " live-unit" : "");
      if (active) row.href = "outer-join.html";
      const label = document.createElement("span");
      label.textContent = title;
      const state = document.createElement("small");
      state.textContent = active ? (marked ? "要復習" : "学習する") : "作成予定";
      row.append(label, state);
      body.append(row);
    });
    if (!reviewOnly) {
      const [year, question, page, skill] = chapterExamples[index];
      const ref = document.createElement("a");
      ref.className = "chapter-source";
      ref.href = "https://www.ipa.go.jp/shiken/mondai-kaiotu/" + examPapers[year] + "#page=" + page;
      ref.textContent = "公式問題　令和" + year + "年秋 午前Ⅱ 問" + question + "｜" + skill;
      body.append(ref);
    }
    group.append(body);
    if (!sections.has(field)) {
      const section = document.createElement("section");
      section.className = "exam-field";
      const heading = document.createElement("h3");
      heading.textContent = field;
      section.append(heading);
      list.append(section);
      sections.set(field, section);
    }
    sections.get(field).append(group);
    group.addEventListener("toggle", () => {
      if (!group.isConnected || reviewOnly || words.length) return;
      if (group.open) opened.add(index); else opened.delete(index);
      try { sessionStorage.setItem(treeKey, JSON.stringify([...opened])); } catch {}
    });
  });
  const empty = document.getElementById("empty");
  empty.hidden = count !== 0;
  empty.textContent = reviewOnly && !marked ? "要復習の単元はまだありません。単元の最後で「要復習にする」にチェックすると、ここに表示されます。" : "該当する単元がありません。別のキーワードで検索してください。";
  const matches = document.getElementById("matches");
  matches.hidden = !words.length;
  matches.textContent = words.length ? count + "単元が一致" : "";
}
search.addEventListener("input", renderContents);
document.addEventListener("review-updated", renderContents);
renderContents();
