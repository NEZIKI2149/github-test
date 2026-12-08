"use strict";

const examPapers = {
  4: "gmcbt80000008smf-att/2022r04a_db_am2_qs.pdf",
  5: "ps6vr70000010d6y-att/2023r05a_db_am2_qs.pdf",
  6: "m42obm000000afqx-att/2024r06a_db_am2_qs.pdf",
  7: "nl10bi0000009lh8-att/2025r07a_db_am2_qs.pdf"
};
// openKey preserves the chapter identifiers already saved in readers' browsers.
// An optional unit reference contains the exam year (Reiwa), question, PDF page and learning objective.
const chapters = [
  {
    openKey: 0, field: "データベース", name: "データモデルと業務ルール",
    goal: "業務で許される件数や組合せを読み取り、表のキーと制約に表す。",
    units: [
      ["実体・関連・多重度", "ER図 UML カーディナリティ 概念データモデル", [6, 6, 6, "兼務の可否を図の多重度から読む"]],
      ["業務ルールから選ぶ候補キーと主キー", "一意に識別 複合キー 代理キー サロゲートキー", [7, 4, 4, "複数の言語を使える従業員を表すキーを選ぶ"]],
      ["表の制約と検査時点", "整合性制約 参照整合性 外部キー 削除規則 一意制約 遅延制約 即時検査 UNIQUE ON DELETE CASCADE DEFERRABLE DEFERRED COMMIT コミット", [7, 8, 7, "値を入れ替える途中で一意制約を検査するとどうなるか"]],
      ["関係モデルとグラフモデル", "NoSQL プロパティグラフ ノード リレーションシップ"]
    ]
  },
  {
    openKey: 1, field: "データベース", name: "関数従属と正規化",
    goal: "属性どうしの依存関係からキーを導き、表を分けたあとも元の関係を復元できるか調べる。",
    units: [
      ["関数従属から候補キーを導く", "属性閉包 閉包 極小性 推論 冗長な従属", [4, 3, 4, "与えられた属性から決まる属性をたどる"]],
      ["第1〜第3正規形と更新時異状", "部分関数従属 部分従属 推移的関数従属 推移従属 更新異常 1NF 2NF 3NF"],
      ["無損失分解と関数従属性の保存", "情報無損失分解 自然結合 BCNF ボイス・コッド 多値従属 第4正規形", [5, 6, 5, "分解後も元の関係と関数従属性を保てるか判断する"]]
    ]
  },
  {
    openKey: 2, field: "データベース", name: "関係演算とSQL",
    goal: "どの行を比べ、残し、まとめるかを小さな表で追い、問い合わせの結果を求める。",
    units: [
      ["集合演算と重複行", "和集合 差集合 積集合 共通集合 和両立 UNION ALL EXCEPT INTERSECT DISTINCT", [4, 9, 9, "重複行の有無から二つの問合せの結果を比べる"]],
      ["すべての条件を満たす関係除算", "商演算 関係代数 射影 直積 差演算", [5, 11, 9, "指定された値をすべて持つ組を表から選ぶ"]],
      ["NULLと3値論理", "三値論理 真 偽 不定 不明 UNKNOWN AND OR NOT IS NULL WHERE", [7, 7, 6, "不定を含む論理積の結果を求める"]],
      ["左外部結合と集計", "外部結合 LEFT JOIN OUTER ON WHERE GROUP BY HAVING COUNT AVG NULL 平均", [6, 7, 7, "結合後の平均に含める行を選ぶ"]],
      ["相関副問合せとEXISTS", "相関副問い合わせ サブクエリ 相関サブクエリ NOT EXISTS 存在判定", [4, 8, 8, "外側の行ごとに条件を満たす行が存在するか調べる"]],
      ["グループ内の順位付け", "ウィンドウ関数 窓関数 RANK DENSE_RANK ROW_NUMBER OVER PARTITION BY ORDER BY ランキング", [5, 9, 7, "クラスごとに得点順の順位を付ける"]]
    ]
  },
  {
    openKey: 3, field: "データベース", name: "トランザクションと回復",
    goal: "読み書きとコミットの順をたどり、他の処理に見える値と障害時に回復する値を判断する。",
    units: [
      ["読み取りの異常と分離レベル", "隔離性水準 ダーティリード 反復不能読取り ファントムリード READ COMMITTED REPEATABLE READ SERIALIZABLE MVCC", [7, 15, 12, "読み直した値が変わる現象を防ぐ分離レベルを選ぶ"]],
      ["実行順序と直列化可能性", "スケジュール 並行実行 直列実行 競合 先行グラフ", [7, 16, 12, "順番に実行した場合と同じ結果になる性質を判断する"]],
      ["ロックの競合とデッドロック", "待ちグラフ 排他制御 共有ロック 占有ロック 専有ロック 2相ロック", [6, 13, 11, "待ちグラフから永久待ちのトランザクションを特定する"]],
      ["ログ・チェックポイントと障害回復", "ACID 原子性 耐久性 REDO UNDO バックアップ ロールフォワード ロールバック 復旧", [7, 12, 10, "障害発生時点の状態から復旧操作を選ぶ"]]
    ]
  },
  {
    openKey: 4, field: "データベース", name: "物理設計と性能",
    goal: "検索や更新でどのページを読み書きするかを追い、容量とアクセス方法を決める。",
    units: [
      ["B+木索引の探索と更新", "B木 B+木 Bツリー B-tree インデックス リーフ ノード分割", [6, 3, 4, "挿入で葉が分割された後の索引の形を選ぶ"]],
      ["索引の選択と実行計画", "インデックス クラスタ化 転置索引 全表走査 選択率 結合方式", [7, 13, 11, "クラスタ化インデックスの特徴を見分ける"]],
      ["ページ数と必要容量の見積り", "容量見積り 容量見積もり 行長 レコード長 ページサイズ ブロック I/O"],
      ["表の分割と検索範囲", "パーティション パーティショニング プルーニング 水平分割 垂直分割 範囲分割"]
    ]
  },
  {
    openKey: 8, field: "データベース", name: "データベース応用",
    goal: "データをどこに置くか、分析用にどう蓄えるか、どこから来た値かを判断する。",
    units: [
      ["分散配置と複製", "分散データベース 分散DB シャーディング レプリケーション CAP定理 BASE 結果整合性 分断耐性", [5, 2, 3, "データを規則に従って別々のノードに割り当てる方式を選ぶ"]],
      ["分散更新と2相コミット", "分散トランザクション 二相コミット 2PC コーディネータ 参加者"],
      ["分析データの格納先", "データレイク データウェアハウス DWH データマート 生データ", [4, 18, 12, "利用時に加工するデータの保管先を選ぶ"]],
      ["分析用の表設計", "スタースキーマ ファクトテーブル ディメンションテーブル 事実表 次元表 データウェアハウス DWH OLAP", [6, 17, 13, "取引の実績を記録する表を選ぶ"]],
      ["データの出所と加工履歴", "データリネージ リネージュ メタデータ ETL データの来歴", [6, 18, 13, "値の発生源と変換の過程を追うメタデータを識別する"]],
      ["複合イベント処理", "CEP ストリーム処理 時系列 イベント列", [6, 16, 13, "連続して届くデータが条件を満たしたときの処理を識別する"]]
    ]
  },
  {
    openKey: 5, field: "セキュリティ", name: "セキュリティ",
    goal: "守る情報と脅威を特定し、平時の対策と事故発生後の行動を選ぶ。",
    units: [
      ["認証・権限と監査ログ", "パスワード 多要素認証 認可 アクセス制御 最小権限 ロール GRANT REVOKE"],
      ["暗号・署名と鍵管理", "公開鍵 秘密鍵 共通鍵 デジタル署名 ディジタル署名 前方秘匿性", [7, 20, 13, "署名検証に使う鍵と用途を選ぶ"]],
      ["SQLへの入力とパラメータ化", "入力の安全性 SQLインジェクション プレースホルダ バインド変数"],
      ["機密データの保護と持ち出し対策", "データ保護 マスキング DLP 情報漏えい", [4, 20, 13, "機密データの持ち出しを抑止する仕組みを識別する"]],
      ["脅威の特徴と対策", "攻撃の識別 DDoS DRDoS 反射 サイドチャネル", [5, 19, 13, "通信の特徴からサービスを妨害する攻撃を識別する"]],
      ["インシデントの検知・初動・対応", "インシデント対応 インシデントハンドリング トリアージ 連絡受付 封じ込め 復旧", [5, 20, 13, "検知・連絡受付から対応までの順序を選ぶ"]]
    ]
  },
  {
    openKey: 6, field: "コンピュータ構成要素・システム構成要素", name: "コンピュータとシステム構成",
    goal: "装置の性能や障害時の構成から、応答時間とサービスを継続する方法を求める。",
    units: [
      ["キャッシュと平均アクセス時間", "主記憶 ヒット率 ミス率 性能", [7, 22, 14, "ミス率から平均アクセス時間を求める"]],
      ["ストレージと冗長化", "RAID ミラーリング ストライピング パリティ ディスク"],
      ["システム構成と稼働率", "可用性 直列構成 並列構成 クラスタ MTBF MTTR"],
      ["負荷分散とセッションの引継ぎ", "セッション共有 セッション引継ぎ 引き継ぎ フェイルオーバ ロードバランサ", [6, 23, 15, "別のサーバーでも同じセッションを扱える構成を選ぶ"]]
    ]
  },
  {
    openKey: 7, field: "システム開発技術・ソフトウェア開発管理技術", name: "システム開発と開発管理",
    goal: "要求の表し方、変更の進め方、リリース前にどの環境で何を検証するかを選ぶ。",
    units: [
      ["要件・設計とオブジェクト指向", "データ中心アプローチ 抽象クラス 継承 UML モデル化"],
      ["テスト設計と品質評価", "単体テスト 結合テスト 境界値 品質指標 保守性"],
      ["開発手法と構成管理", "アジャイル XP テスト駆動開発 継続的インテグレーション バージョン管理", [7, 25, 16, "XPに沿った開発の進め方を選ぶ"]],
      ["ステージング環境とリリース前の検証", "開発環境 テスト環境 本番相当 本番環境 リリース判定 最終テスト デプロイ", [5, 25, 15, "リリース前の最終確認に使う環境を選ぶ"]]
    ]
  }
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
  document.getElementById("chapters-title").textContent = "復習する単元";
  document.getElementById("outline-note").textContent = "このブラウザーの記録";
} else {
  const unitCount = chapters.reduce((sum, chapter) => sum + chapter.units.length, 0);
  document.getElementById("outline-note").textContent = "全" + chapters.length + "章・" + unitCount + "単元";
}
document.getElementById(reviewOnly ? "review-link" : "home-link").setAttribute("aria-current", "page");
function rememberChapter(key, isOpen) {
  if (isOpen) opened.add(key); else opened.delete(key);
  try { sessionStorage.setItem(treeKey, JSON.stringify([...opened])); } catch {}
}
function renderContents() {
  const words = normalise(search.value).split(/\s+/).filter(Boolean);
  let count = 0;
  list.replaceChildren();
  const sections = new Map();
  chapters.forEach(({openKey, field, name, goal, units}, index) => {
    const found = units
      .map(([title, terms, example], unitIndex) => ({
        number: `${index + 1}-${unitIndex + 1}`, title, terms, example, slug: lessonSlugs.get(title)
      }))
      .filter(({number, title, terms, slug}) =>
        (!reviewOnly || markedUnits.has(slug)) &&
        words.every(word => normalise([number, field, name, title, terms].join(" ")).includes(word)));
    if (!found.length) return;
    count += found.length;
    const group = document.createElement("details");
    group.className = "chapter";
    group.open = reviewOnly || words.length > 0 || opened.has(openKey);
    const summary = document.createElement("summary");
    summary.innerHTML = '<span class="chapter-no">' + String(index + 1).padStart(2, "0") + '</span><span class="chapter-title">' + name + '</span><span class="chevron" aria-hidden="true"></span>';
    group.append(summary);
    const body = document.createElement("div");
    body.className = "chapter-body";
    const goalText = document.createElement("p");
    goalText.textContent = goal;
    body.append(goalText);
    found.forEach(({number, title, slug}) => {
      const row = document.createElement(slug ? "a" : "div");
      row.className = "unit";
      if (slug) {
        row.href = slug + ".html";
        row.addEventListener("click", () => rememberChapter(openKey, true));
      }
      const unitNumber = document.createElement("span");
      unitNumber.className = "unit-no";
      unitNumber.textContent = number;
      const label = document.createElement("span");
      label.textContent = title;
      row.append(unitNumber, label);
      if (!slug || markedUnits.has(slug)) {
        const state = document.createElement("small");
        state.textContent = slug ? "要復習" : "作成予定";
        row.append(state);
      }
      body.append(row);
    });
    if (!reviewOnly) {
      const examples = found.map(unit => unit.example).filter(Boolean);
      let sources = body;
      if (examples.length > 1) {
        sources = document.createElement("details");
        sources.className = "source-detail";
        const caption = document.createElement("summary");
        caption.textContent = "関連する公式問題（" + examples.length + "問）";
        sources.append(caption);
        body.append(sources);
      }
      for (const [year, question, page, skill] of examples) {
        const ref = document.createElement("a");
        ref.className = "chapter-source";
        ref.href = "https://www.ipa.go.jp/shiken/mondai-kaiotu/" + examPapers[year] + "#page=" + page;
        ref.textContent = "公式問題　令和" + year + "年秋 午前Ⅱ 問" + question + "｜" + skill;
        sources.append(ref);
      }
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
      rememberChapter(openKey, group.open);
    });
  });
  const empty = document.getElementById("empty");
  empty.hidden = count !== 0;
  empty.textContent = reviewOnly && markedUnits.size === 0 ? "要復習の単元はまだありません。単元の最後で「要復習にする」にチェックすると、ここに表示されます。" : "該当する単元がありません。別のキーワードで検索してください。";
  const matches = document.getElementById("matches");
  matches.hidden = !words.length;
  matches.textContent = words.length ? count + "単元が一致" : "";
}
search.addEventListener("input", renderContents);
document.addEventListener("review-updated", renderContents);
renderContents();
