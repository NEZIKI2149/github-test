# 競プロ手札帳

[GitHub Pages で練習する](https://neziki2149.github.io/github-test/abc-cards/) ／ [ネジキチートシート](https://neziki2149.github.io/github-test/competitive-programming-reference/)

場面を読んで手法を思い出し、カードをタップして理由・実装・AtCoder の問題を確認できます。スマホでは左スワイプで次へ、右スワイプで戻ります。練習メニューの「何を答える？」で理由または C++ の実装に切り替えられます。

| 登場目安 | 分類 | 基本問題 |
| --- | ---: | ---: |
| B | 4 | 7 |
| C | 25 | 88 |
| D | 37 | 100 |
| E | 16 | 39 |
| F | 4 | 7 |
| 合計 | 86 | 241 |

基本問題は 1 パターン 1 問です。練習メニューで「同じ型の別問題・追加候補も含める」を選ぶと既存の応用 12 問が加わります。ライブラリ 32 問と合わせて 285 問です。アルゴリズムの登場目安は分類に従い、ライブラリと追加候補には手札帳内の目安を使います。過去問の出題記号と一致しないことがあります。原題の一部を取り出した設問や、同じ原題をアルゴリズムとライブラリで別々に扱う設問があります。チートシートのコードはパターンの実装例です。

分野と登場目安は練習開始時にモード別に保存します。「使い分け」は全分野から 8 組を比較する独立した練習です。進捗や迷った印はこのブラウザーの同一オリジン内で保存されます。以前の Sites から GitHub Pages にブラウザーの保存内容は自動移行されません。

## チートシートの追加候補

次の 4 問には手札帳に直接 C++ 例を載せ、参考となる既存項目にもリンクしています。

| 過去問 | 追加したい実装 | 現在の関連項目 |
| --- | --- | --- |
| [ABC301 D](https://atcoder.jp/contests/abc301/tasks/abc301_d) | 上位ビットから決める貪欲法 | 2 進表現 |
| [ABC102 B](https://atcoder.jp/contests/abc102/tasks/abc102_b) | std::minmax_element | 最小値 |
| [ABC392 B](https://atcoder.jp/contests/abc392/tasks/abc392_b) | std::set_difference | 集合内の存在判定 |
| [ABC171 B](https://atcoder.jp/contests/abc171/tasks/abc171_b) | std::partial_sort | 昇順ソート |

## 更新と検査

Node.js 22 でこのディレクトリから実行します。標準の参照先は同じリポジトリの ../competitive-programming-reference です。別の場所は REFERENCE_DIR に指定します。

```sh
node build.mjs
node tests/state.cjs
node tests/browser.mjs
```

最後のテストには Google Chrome が必要です。CHROME で実行ファイルを指定できます。照合ではチートシートの JSON、登場目安、公開 HTML を読み、リンク先の ID、未出題パターン、新規分類、削除された対応先、生成物の差分を検出します。基本問題が 12 問未満の分野は警告します。閾値は MIN_CARDS で変更できます。外部サイトの稼働状況は検査対象外です。

1. src/first.tsv、second.tsv、third.tsv は目次の順に 4 列で管理します。列はパターン ID、AtCoder の大会 ID/課題 ID、場面、理由です。代表例には分類キー、追加例には extras の ID を使います。
2. 分野を src/subjects.json、個別の手法名を src/methods.json、旧版の対応表と追加候補を src/bindings.json で管理します。旧 64 問の本文は originals.js、追加練習と比較は lessons.js にあります。
3. node build.mjs --write で cards.js と examples.js を再生成し、上の検査を実行します。収録数が変わったら tests/state.cjs とこの表も照合します。
