"use strict";

const examPapers = {
  4: "gmcbt80000008smf-att/2022r04a_db_am2_qs.pdf",
  5: "ps6vr70000010d6y-att/2023r05a_db_am2_qs.pdf",
  6: "m42obm000000afqx-att/2024r06a_db_am2_qs.pdf",
  7: "nl10bi0000009lh8-att/2025r07a_db_am2_qs.pdf"
};
const lessonReferences = {
  "entity-relationships": [[6,6,6,"階層のどの組織に所属できるかと、兼務の可否を図から読む"]],
  "candidate-keys": [[7,4,4,"使える言語が0個または複数ある従業員を記録する表と主キーを選ぶ"]],
  "constraint-timing": [[7,8,7,"値を入れ替えるときに、一意制約の検査を通過できる条件を選ぶ"]],
  "relational-graph-models": [[7,1,3,"プロパティグラフの節点と辺がどのように属性を持つかを選ぶ"]],
  "set-operations": [[4,9,9,"表Rの全行と、Rを自身にUNIONした結果が一致する条件を選ぶ"],[7,9,8,"二つの名簿に含まれる行がすべて一致するかを調べるSQLの集合演算子を選ぶ"]],
  "relational-division": [[5,11,9,"二つの関係RとSから、商演算 R ÷ S の結果を選ぶ"]],
  "three-valued-logic": [[7,7,6,"不定と真、または不定と偽をANDで組み合わせた結果を求める"]],
  "outer-join": [[6,7,7,"商品と売上実績を外部結合して売上の平均を求める"],[6,9,9,"商品表と納品表を商品番号で等結合し、結果に現れる行を選ぶ"]],
  "correlated-exists": [[4,8,8,"社員表を相関させ、NOT EXISTSで直属の部下がいない社員を選ぶ"]],
  "group-ranking": [[5,9,7,"各クラスの得点順に個人の順位を付ける関数を選ぶ"]]
};

// Each entry names the question and the expressions or concrete examples a reader can look up.
const lessonQuestionIndex = {
  "entity-relationships": [
    ["社員と部署の両端に、どの数を書く？", "多重度 UML 関連端 兼務 未配属 部署 社員"],
    ["兼務可・未配属不可で、誰が規則に違反する？", "最小件数 下限 所属 E03 配属待ち"],
    ["保守班と装置の図に合う登録は？", "多重度 0..1 1..* 追加 削除 保守班 装置"],
    ["区画の階層と、センサーの設置先を表せる図は？", "自己関連 階層 木構造 親子 末端区画 センサー"]
  ],
  "candidate-keys": [
    ["現在の所属1件を一意に特定できる候補キーは？", "候補キー スーパーキー 極小性 複合キー 兼務"],
    ["別のIDで同じ所属を登録されないようにするには？", "代理キー サロゲートキー 所属ID 一意制約 UNIQUE"],
    ["日ごとに番号を振り直す測定履歴の候補キーは？", "計器 測定日 回番号 測定値 複合キー"],
    ["作業台の許可が0件の工具も複数件の工具も記録するには？", "工具 作業台 許可表 中間表 多対多 主キー"]
  ],
  "constraint-timing": [
    ["最初に拒否されるのはどの操作？", "即時検査 一意制約 更新 棚番号 文末 UNIQUE"],
    ["2文目を省いてCOMMITすると？", "遅延制約 DEFERRED コミット 確定 ロールバック 重複"],
    ["一意性を守ったまま検査順を交換できるのは？", "空き番号 一時退避 検査機 順番号 入れ替え"],
    ["修理票T1を消すと、どの明細が残る？", "外部キー 参照整合性 削除規則 CASCADE NO ACTION SET NULL 親 子"]
  ],
  "relational-graph-models": [
    ["拠点名と所要分はどこに持たせる？", "ノード リレーションシップ 属性 プロパティ 節点 辺"],
    ["港から2区間の経路と到達先は何件？", "経路数 到達先 重複除去 矢印 自己結合"],
    ["矢印を2本、各辺4分以下で進める先は？", "方向 有向辺 各辺 区間 合計所要分"],
    ["方向と料金の異なる3契約を記録するには？", "多重辺 並行辺 配送契約 料金 主キー 関係モデル グラフ"]
  ],
  "set-operations": [
    ["拠点列を合わせると、それぞれ何行？", "UNION UNION ALL 午前 午後 拠点 重複排除 行数 ログ DISTINCT"],
    ["午前のログだけにある組は？", "EXCEPT 差集合 午前 午後 経路 メール 2列"],
    ["午後に「港・メール」を1行追加したら？", "INTERSECT 共通集合 積集合 港 メール 経路"],
    ["2倉庫の商品コードを各1行にするには？", "DISTINCT UNION ALL 和集合 重複排除 商品コード 倉庫"]
  ],
  "relational-division": [
    ["受付・照合が両方必須。推薦できる人は？", "関係除算 商演算 受付 照合 修了 名簿 研修"],
    ["必須が「照合」一つに変わったら？", "受付 照合 必須 修了 推薦 研修"],
    ["不足表から合格者を返す式は？", "差集合 射影 直積 差演算 不足表 候補"],
    ["再受講が含まれる履歴で、必要な認定を満たすのは？", "重複 再受講 認定 必須 不足"]
  ],
  "three-valued-logic": [
    ["CとDの「遅延あり かつ 至急」は？", "AND UNKNOWN NULL 不定 不明 未計測 遅延 至急 真理値 論理積"],
    ["計測済みで遅延が正ではない便は？", "NOT WHERE 否定 0分 未計測 遅延 UNKNOWN 不明"],
    ["遅延が正の便と、未計測かつ至急の便を選ぶには？", "IS NULL OR AND 論理和 論理積 括弧 条件式 遅延 至急 未計測"],
    ["除外リストにNULLがあると、誰がWHEREを通る？", "NOT IN 除外リスト NULL 不明 担当番号 三値論理"]
  ],
  "outer-join": [
    ["受付のない丘は何件になる？", "COUNT(*) COUNT(受付ID) COUNT(列) 左結合 受付 0件 NULL補完"],
    ["完了条件をWHEREへ移すと、どの拠点が残る？", "ON WHERE LEFT JOIN 左結合 完了 受付 抽出"],
    ["0分と未計測が混ざったら、どの拠点が残る？", "HAVING COUNT AVG GROUP BY グループ化 集約 平均 0分 NULL 分母 T4 T5 未計測 受付"],
    ["未計測を平均から外し、実測なしの拠点に0を表示するには？", "COALESCE AVG NULL 0埋め 平均 未計測 受付"]
  ],
  "correlated-exists": [
    ["合格した履歴がある機器は、何行ずつ返る？", "EXISTS 重複 機器 合格 履歴"],
    ["機器IDを照合する条件を外すと、どの機器が残る？", "相関条件 非相関 無相関 副問合せ EXISTS 機器ID H3 履歴"],
    ["H7を加えたあと、通信の合格が一度もない機器は？", "NOT EXISTS 通信 H7 反結合 履歴"],
    ["電源・通信ともに合格した機器を返すには？", "二重のNOT EXISTS 二重否定 関係除算 不足表 電源 通信 必須"]
  ],
  "group-ranking": [
    ["甲班の4人にRANKを付けると？", "RANK DENSE_RANK 同点 同順位 飛び番 甲班"],
    ["班の区切りを外すと、11番と23番は何位？", "RANK PARTITION BY ORDER BY DESC パーティション 班 比較範囲 全体順位 11番 23番"],
    ["各班から必ず2人ずつ選ぶには？", "ROW_NUMBER ORDER BY 一意 同点 上位2人"],
    ["確定者の中で、自分より上が1人以下の全員を表彰するには？", "RANK WHERE 順位 抽出順 同点 確定者 仮 表彰 上位"]
  ]
};

// Generated case lessons begin
lessonQuestionIndex["unit-2-1"] = [["矢印をどちらにたどるか","基本 属性閉包 閉包 極小性 推論 冗長な従属"],["外しても決まる列","理解 属性閉包 閉包 極小性 推論 冗長な従属"],["部署内で再利用する作業番号","応用 属性閉包 閉包 極小性 推論 冗長な従属"],["候補キーが二つある受付","総合 属性閉包 閉包 極小性 推論 冗長な従属"]];
lessonReferences["unit-2-1"] = [[4,3,4,"与えられた属性から決まる属性をたどる"]];
lessonQuestionIndex["unit-2-2"] = [["商品名が繰り返される原因","基本 部分関数従属 部分従属 推移的関数従属 推移従属 更新異常 1NF 2NF 3NF"],["削除で失われた事実","理解 部分関数従属 部分従属 推移的関数従属 推移従属 更新異常 1NF 2NF 3NF"],["単一キーでも残る従属","応用 部分関数従属 部分従属 推移的関数従属 推移従属 更新異常 1NF 2NF 3NF"],["複数候補キーと第3正規形","総合 部分関数従属 部分従属 推移的関数従属 推移従属 更新異常 1NF 2NF 3NF"]];
lessonReferences["unit-2-2"] = [];
lessonQuestionIndex["unit-2-3"] = [["再結合で追加される指示","基本 情報無損失分解 自然結合 BCNF ボイス・コッド 多値従属 第4正規形"],["共通列で無損失を保証する","理解 情報無損失分解 自然結合 BCNF ボイス・コッド 多値従属 第4正規形"],["別々の検査を通過する反例","応用 情報無損失分解 自然結合 BCNF ボイス・コッド 多値従属 第4正規形"],["分解後の二つの規則をつなぐ","総合 情報無損失分解 自然結合 BCNF ボイス・コッド 多値従属 第4正規形"]];
lessonReferences["unit-2-3"] = [[5,6,5,"分解後も元の関係と関数従属性を保てるか判断する"]];
lessonQuestionIndex["unit-4-1"] = [["取消し前の在庫","基本 隔離性水準 ダーティリード 反復不能読取り ファントムリード READ COMMITTED REPEATABLE READ SERIALIZABLE MVCC"],["同じ行を再び読む","理解 隔離性水準 ダーティリード 反復不能読取り ファントムリード READ COMMITTED REPEATABLE READ SERIALIZABLE MVCC"],["受理済み案件が1件増える","応用 隔離性水準 ダーティリード 反復不能読取り ファントムリード READ COMMITTED REPEATABLE READ SERIALIZABLE MVCC"],["同じ確定版を読む仕組み","総合 隔離性水準 ダーティリード 反復不能読取り ファントムリード READ COMMITTED REPEATABLE READ SERIALIZABLE MVCC"]];
lessonReferences["unit-4-1"] = [[7,15,12,"読み直した値が変わる現象を防ぐ分離レベルを選ぶ"]];
lessonQuestionIndex["unit-4-2"] = [["競合する二操作","基本 スケジュール 並行実行 直列実行 競合 先行グラフ"],["一方向だけの履歴","理解 スケジュール 並行実行 直列実行 競合 先行グラフ"],["三つの取引の先行関係","応用 スケジュール 並行実行 直列実行 競合 先行グラフ"],["最終値だけで判定できるか","総合 スケジュール 並行実行 直列実行 競合 先行グラフ"]];
lessonReferences["unit-4-2"] = [[7,16,12,"順番に実行した場合と同じ結果になる性質を判断する"]];
lessonQuestionIndex["unit-4-3"] = [["共有ロックの両立","基本 待ちグラフ 排他制御 共有ロック 占有ロック 専有ロック 2相ロック"],["待ちと保持の向き","理解 待ちグラフ 排他制御 共有ロック 占有ロック 専有ロック 2相ロック"],["輪の外で待っている取引","応用 待ちグラフ 排他制御 共有ロック 占有ロック 専有ロック 2相ロック"],["二相ロックで取得順が違うとき","総合 待ちグラフ 排他制御 共有ロック 占有ロック 専有ロック 2相ロック"]];
lessonReferences["unit-4-3"] = [[6,13,11,"待ちグラフから永久待ちのトランザクションを特定する"]];
lessonQuestionIndex["unit-4-4"] = [["確定済み入金を復元","基本 ACID 原子性 耐久性 REDO UNDO バックアップ ロールフォワード ロールバック 復旧"],["未確定ページを書き出した場合","理解 ACID 原子性 耐久性 REDO UNDO バックアップ ロールフォワード ロールバック 復旧"],["チェックポイントをまたぐ取引","応用 ACID 原子性 耐久性 REDO UNDO バックアップ ロールフォワード ロールバック 復旧"],["媒体故障と確定ログ","総合 ACID 原子性 耐久性 REDO UNDO バックアップ ロールフォワード ロールバック 復旧"]];
lessonReferences["unit-4-4"] = [[7,12,10,"障害発生時点の状態から復旧操作を選ぶ"]];
lessonQuestionIndex["unit-5-1"] = [["境界と等しい番号","基本 B木 B+木 Bツリー B-tree インデックス リーフ ノード分割"],["4個にあふれた葉","理解 B木 B+木 Bツリー B-tree インデックス リーフ ノード分割"],["範囲にまたがる伝票","応用 B木 B+木 Bツリー B-tree インデックス リーフ ノード分割"],["親の定員も超える挿入","総合 B木 B+木 Bツリー B-tree インデックス リーフ ノード分割"]];
lessonReferences["unit-5-1"] = [[6,3,4,"挿入で葉が分割された後の索引の形を選ぶ"]];
lessonQuestionIndex["unit-5-2"] = [["索引を経由する費用","基本 インデックス クラスタ化 転置索引 全表走査 選択率 結合方式"],["物理配置と検索","理解 インデックス クラスタ化 転置索引 全表走査 選択率 結合方式"],["見積りと実測が大きく違う","応用 インデックス クラスタ化 転置索引 全表走査 選択率 結合方式"],["索引だけで完結する場合","総合 インデックス クラスタ化 転置索引 全表走査 選択率 結合方式"]];
lessonReferences["unit-5-2"] = [[7,13,11,"クラスタ化インデックスの特徴を見分ける"]];
lessonQuestionIndex["unit-5-3"] = [["管理領域の差引き","基本 容量見積り 容量見積もり 行長 レコード長 ページサイズ ブロック I/O"],["最後の半端なページ","理解 容量見積り 容量見積もり 行長 レコード長 ページサイズ ブロック I/O"],["行ごとに掛かる管理費","応用 容量見積り 容量見積もり 行長 レコード長 ページサイズ ブロック I/O"],["増加を見込んだ容量","総合 容量見積り 容量見積もり 行長 レコード長 ページサイズ ブロック I/O"]];
lessonReferences["unit-5-3"] = [];
lessonQuestionIndex["unit-5-4"] = [["境界日に入る区画","基本 パーティション パーティショニング プルーニング 水平分割 垂直分割 範囲分割"],["顧客だけを指定","理解 パーティション パーティショニング プルーニング 水平分割 垂直分割 範囲分割"],["ハッシュ分割の範囲条件","応用 パーティション パーティショニング プルーニング 水平分割 垂直分割 範囲分割"],["行と列のどちらを分けるか","総合 パーティション パーティショニング プルーニング 水平分割 垂直分割 範囲分割"]];
lessonReferences["unit-5-4"] = [];
// Generated case lessons end
function makeNode(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function makeLink(text, href) {
  const a = makeNode("a", text);
  a.href = href;
  return a;
}
function officialLinks([year, question, page, objective]) {
  const line = makeNode("div", undefined, "official-row");
  const url = "https://www.ipa.go.jp/shiken/mondai-kaiotu/" + examPapers[year];
  line.append(makeNode("span", "令和" + year + "年度秋期 午前Ⅱ 問" + question + "　" + objective));
  const links = makeNode("span", undefined, "official-links");
  links.append(makeLink("問題PDF", url + "#page=" + page), makeLink("解答PDF", url.replace("_qs.pdf", "_ans.pdf")));
  links.setAttribute("aria-label", "令和" + year + "年 問" + question);
  line.append(links);
  return line;
}

