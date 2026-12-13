"use strict";

// Each item is original. The unit numbers are revealed after submission.
const assessmentSet = {
  id: "chapter-3", minutes: 0,
  questions: [
    {
      units: ["3-3", "3-5"],
      reviewSections: {"3-3":["truth-rules","NULLを含むAND・NOTの判定"], "3-5":["outer-reference","NOT EXISTSで一致が0件の行を選ぶ"]},
      prompt: "出荷の候補は A、B、C の3件で、候補のIDにNULLはない。保留表には B と NULL が各1行ある。問合せ①と②が返すIDの組合せはどれか。",
      sql: "① SELECT c.id FROM 候補 c\n   WHERE c.id NOT IN (SELECT h.id FROM 保留 h);\n② SELECT c.id FROM 候補 c\n   WHERE NOT EXISTS (SELECT 1 FROM 保留 h WHERE h.id = c.id);",
      choices: ["① A・C ／ ② A・C", "① 0件 ／ ② A・C", "① A・C ／ ② 0件", "① 0件 ／ ② 0件"], key: 1,
      why: "Aの場合、①の A <> B は真でも A <> NULL は不定なので、全体が真にならない。Cも同じで、Bは一致するので除外される。②ではAやCと等しい保留行は一つもない。NULLとの比較が不定の行も内側のWHEREを通らず、A・Cが残る。"
    },
    {
      units: ["3-4", "3-3"], prompt: "各支店の実測件数を求め、件数が0の支店を残す。測定IDは主キーである。次のSQLの結果と、HAVINGの COUNT(m.値) だけを COUNT(*) に替えた結果はどれか。",
      reviewSections: {"3-4":["count-values","COUNT(*)とCOUNT(列)の数え分け"], "3-3":["measured-zero","実測0と未計測のNULLを区別する"]},
      tables: [
        {caption:"支店", head:["ID"], rows:[["東"],["西"],["南"]]},
        {caption:"測定", head:["測定ID","支店","値"], rows:[["1","東","0"],["2","西","NULL"]]}
      ],
      sql:"SELECT s.ID FROM 支店 s LEFT JOIN 測定 m ON s.ID=m.支店\nGROUP BY s.ID HAVING COUNT(m.値)=0;",
      choices:["変更前は南、変更後は西・南","変更前は東・西・南、変更後は南","変更前は西・南、変更後は0件","変更前は西、変更後は南"], key:2,
      why:"東の0は実測値なので1件。西には値がNULLの測定行、南には外部結合で補ったNULL行があり、どちらも COUNT(m.値) は0になる。COUNT(*) は各支店で結合後の行を1行ずつ数えるため、0になる支店はない。"
    },
    {
      units:["3-1","3-6"], prompt:"二つの会場の得点を統合し、得点の高い順に順位を付ける。表中の1行は1回の記録である。UNION ALL の場合と、そこだけを UNION に替えた場合で、70点の順位はそれぞれ幾つか。",
      reviewSections: {"3-1":["compare-columns","UNIONとUNION ALLで残る重複行"], "3-6":["higher-count","自分より上の行数からRANKを求める"]},
      tables:[{caption:"会場別の得点",head:["会場","記録された得点"],rows:[["A","90"],["A","80"],["B","90"],["B","70"]]}],
      sql:"WITH 得点 AS (SELECT 点 FROM A UNION ALL SELECT 点 FROM B)\nSELECT 点, RANK() OVER (ORDER BY 点 DESC) AS 順位 FROM 得点;",
      choices:["3位 ／ 3位","4位 ／ 4位","3位 ／ 4位","4位 ／ 3位"], key:3,
      why:"UNION ALL の列は90・90・80・70。RANKは自分より上にある行数に1を加えるので70点は4位。UNIONの列は点数だけで、90の2行が同じになるので90・80・70の3行となり、70点は3位。DENSE_RANKと混同するとどちらも3位に見える。"
    },
    {
      units:["3-2","3-5"], prompt:"各人について、必修の全科目を修了した人を選ぶ。受講者は甲・乙・丙。必修と修了の内容は下表のとおり。最初の結果と、必修表の行をすべて取り除いた後の結果はどれか。",
      reviewSections: {"3-2":["empty-requirements","必須が0件のときに残る候補"], "3-5":["no-missing-requirement","二重のNOT EXISTSで不足がないか調べる"]},
      tables:[{caption:"科目の状態",head:["対象","科目"],rows:[["必修","X、Y"],["甲の修了","X、Y、Z"],["乙の修了","X"],["丙の修了","なし"]]}],
      sql:"SELECT p.人 FROM 受講者 p WHERE NOT EXISTS (\n  SELECT 1 FROM 必修 r WHERE NOT EXISTS (\n    SELECT 1 FROM 修了 t WHERE t.人=p.人 AND t.科目=r.科目));",
      choices:["最初は甲 ／ 変更後は甲・乙・丙","最初は甲 ／ 変更後は0件","最初は甲・乙 ／ 変更後は丙","最初は0件 ／ 変更後は甲・乙"], key:0,
      why:"甲には不足科目がなく、追加のZは判定に影響しない。乙にはY、丙にはXとYが不足する。必修表が空なら、不足する必修科目を返す中間のSELECTがどの人でも0行となる。外側のNOT EXISTSは修了歴のない丙でも真になる。"
    },
    {
      units:["3-1","3-4"], prompt:"店舗ごとの購入回数を出したい。購入表は1行1回、店舗表は1行1店である。両日とも営業した北と南を残し、同じ店舗・顧客の再購入も数えるSQLの組合せはどれか。",
      reviewSections: {"3-1":["compare-columns","UNION ALLで同じ値の購入を別々に残す"], "3-4":["count-values","購入がない店舗をCOUNT(列)で0件と数える"]},
      tables:[{caption:"購入記録（店舗・顧客）",head:["初日","翌日"],rows:[["北・A","北・A"],["北・B","記録なし"]]}],
      sql:"WITH 購入 AS (SELECT 店,客 FROM 初日 【①】 SELECT 店,客 FROM 翌日)\nSELECT s.店, 【②】 FROM 店舗 s LEFT JOIN 購入 p ON p.店=s.店\nGROUP BY s.店;  -- 購入表の客は必ず非NULL",
      choices:["① UNION ／ ② COUNT(*)","① UNION ALL ／ ② COUNT(*)","① UNION ／ ② COUNT(p.客)","① UNION ALL ／ ② COUNT(p.客)"], key:3,
      why:"北・Aは別の日の購入なので両方を残す。UNION ALLなら北は3回、UNIONなら同じ北・Aが1行になって2回になる。南は右側に相手がないので補完行が1行ある。COUNT(p.客) は南を0回、COUNT(*) は1回と数える。"
    },
    {
      units:["3-5","3-6"], prompt:"各班で最高点の人を同点も含め全員表示する。点数は非NULL。①の結果と同じ人を選ぶため、②の【式】に入れるものはどれか。班とIDは非NULLで、IDは表全体で一意である。",
      reviewSections: {"3-5":["outer-reference","外側の1行ごとに一致する行の有無を調べる"], "3-6":["rank-rules","班別に順位を付けて同点の1位を残す"]},
      tables:[{caption:"成績",head:["班","IDと点"],rows:[["赤","A 80、B 80、C 70"],["白","D 90、E 60"]]}],
      sql:"① SELECT s.ID FROM 成績 s WHERE NOT EXISTS (\n  SELECT 1 FROM 成績 t WHERE t.班=s.班 AND t.点>s.点);\n② WITH x AS (SELECT ID, 【式】 AS n FROM 成績)\n   SELECT ID FROM x WHERE n=1;",
      choices:["ROW_NUMBER() OVER (PARTITION BY 班 ORDER BY 点 DESC, ID)","RANK() OVER (PARTITION BY 班 ORDER BY 点 DESC)","RANK() OVER (ORDER BY 点 DESC)","RANK() OVER (PARTITION BY 班 ORDER BY 点 DESC, ID)"], key:1,
      why:"①は同じ班の中で自分より高い点が見つからないA・B・Dを残す。点だけで順位付けすれば赤のA・Bは同じ1位で、白はDが1位。ROW_NUMBERやRANKの並べ替えに一意のIDを含める方法ではA・Bの同点が解消される。班の区切りを外すとDしか残らない。"
    }
  ]
};
