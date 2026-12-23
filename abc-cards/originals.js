// Each pair of prompt lines gives the situation, then the decision to make.
const originalAlgorithms = [
  {
    topic: "binary", task: "abc365_c", title: "Transportation Expenses",
    scene: "交通費は実費まで支給する。一人あたりの上限額は全員共通。",
    goal: "予算内で、補助額の上限を最大にしたい。",
    method: "答えの二分探索", reason: "一度予算を超えたら、それ以上の上限額でも予算を超える。全額払えるなら上限は無限。"
  },
  {
    topic: "bfs", task: "abc007_3", letter: "C", title: "幅優先探索",
    scene: "壁のある迷路で、上下左右の空きマスへ一歩ずつ進める。",
    goal: "ゴールまでに必要な最少の歩数を知りたい。",
    method: "BFS（幅優先探索）", reason: "どの移動も一歩なので、近いマスから順に広げれば、初めて着いた歩数が最短になる。"
  },
  {
    topic: "dijkstra", task: "abc340_d", title: "Super Takahashi Bros.",
    scene: "各ステージから二つの行き先のどちらかへ進む。所要時間は正で、前のステージに戻る移動もある。",
    goal: "最終ステージを開放するまでの時間を最短にしたい。",
    method: "ダイクストラ法", reason: "移動時間がすべて正なので、未確定の中で到着時刻が最小のステージから順に最短時間を確定できる。"
  },
  {
    topic: "bit_enumeration", task: "abc167_c", title: "Skill Up",
    scene: "参考書は最大12冊。本ごとに値段と、各分野の理解度の伸びが違う。",
    goal: "全分野の目標に届く本の組合せを、最小の金額で選びたい。",
    method: "ビット全探索", reason: "各本を買うかどうかの組合せは最大4096通りなので、条件を満たすものの金額をすべて比べられる。"
  },
  {
    topic: "prefix", task: "abc122_c", title: "GeT AC",
    scene: "固定された文字列から、毎回違う範囲が指定される。",
    goal: "範囲の中に「AC」が何回収まるか、すぐに答えたい。",
    method: "累積和", reason: "「AC」の開始位置を1として累積すれば、左端から右端の一つ手前までの個数を差で出せる。"
  },
  {
    topic: "frequency", task: "abc200_c", title: "Ringo's Favorite Numbers 2",
    scene: "整数の列から、異なる二つの位置を選ぶ。",
    goal: "二つの値の差が200の倍数になる組を、全ペアを試さず数えたい。",
    method: "余りごとの個数を集計", reason: "差が200の倍数になるのは余りが同じときだけなので、各値の相手は手前にある同じ余りの個数だけいる。"
  },
  {
    topic: "dp", task: "abc240_c", title: "Jumping Takahashi",
    scene: "毎回、二つの距離のどちらかを選んで前に跳ぶ。距離の選択肢は回ごとに変わる。",
    goal: "決められた回数を跳び終えて、指定の座標にちょうど着けるか知りたい。",
    method: "到達可能性の動的計画法（DP）", reason: "同じ回に同じ座標にいれば次の選択肢は共通なので、到達できる座標だけを次の回に引き継げる。"
  },
  {
    topic: "union", task: "abc177_d", title: "Friends",
    scene: "友達の友達も全員友達。友達同士は別々の班に入れる。",
    goal: "全員を分けるのに必要な班の数を最小にしたい。",
    method: "Union-Find", reason: "友達の集団を順に結合すると、最大の集団の人数が必要な班の数になる。"
  },
  {
    topic: "sliding_window", task: "abc130_d", title: "Enough Array",
    scene: "正の整数が並ぶ列から、ひと続きの区間を選ぶ。",
    goal: "合計がK以上になる区間の個数を数えたい。",
    method: "尺取り法", reason: "左端を進めても、合計が初めてKに届く右端は戻らず、その右端以降はすべて条件を満たす。"
  },
  {
    topic: "compress", task: "abc213_c", title: "Reorder Cards",
    scene: "広い盤面に少数の印がある。印のない行と列をすべて詰める。",
    goal: "盤面全体を用意せず、各印が何行何列に移るか知りたい。",
    method: "座標圧縮", reason: "印のある行番号だけを小さい順に振り直せば新しい行番号になる。列も同じように扱える。"
  },
  {
    topic: "greedy", task: "abc131_d", title: "Megalomania",
    scene: "一人で仕事を一件ずつ片づける。どの仕事も今すぐ始められ、所要時間と締切が分かっている。",
    goal: "すべての仕事を締切に間に合わせられるか判定したい。",
    method: "締切が早い順に並べる貪欲法", reason: "間に合う順序で締切が逆転した隣の二件を入れ替えても、両方の締切を守れる。"
  },
  {
    topic: "bfs", task: "abc168_d", title: ".. (Double Dots)",
    scene: "洞窟の通路はどれも双方向。隣の部屋へ行くと移動一回と数える。",
    goal: "各部屋に、最少の移動回数で入口へ戻るための道しるべを置きたい。",
    method: "BFS（幅優先探索）", reason: "入口から近い順に探索すると、各部屋を初めて発見した直前の部屋が、入口への道しるべになる。"
  },
  {
    topic: "imos", task: "abc183_d", title: "Water Heater",
    scene: "各家庭がお湯を使う開始時刻・終了時刻と、毎分の使用量が決まっている。",
    goal: "同時に使う量が給湯器の上限を超える時刻があるか調べたい。",
    method: "いもす法（差分の累積和）", reason: "開始時刻に使用量を足し、終了時刻に引いて、時刻順に累積すると各時刻の合計になる。"
  },
  {
    topic: "prefix", task: "arc098_a", contest: "abc098", letter: "C", title: "Attention",
    scene: "一列に並んだ人は、左右どちらかを向いている。",
    goal: "リーダーを一人選び、リーダーを見るために向きを変える人数を最小にしたい。",
    method: "累積和", reason: "向きごとに人数を累積すれば、各候補の左にいる左向きと右にいる右向きの人数をすぐ足せる。"
  },
  {
    topic: "dfs", task: "abc293_c", title: "Make Takahashi Happy",
    scene: "最大10×10の盤面を、左上から右下まで右か下に一歩ずつ進む。",
    goal: "通ったマスに書かれた数がすべて異なる経路を数えたい。",
    method: "深さ優先探索（バックトラック）", reason: "今の経路で使った数を記録し、分岐から戻るときにその数を外せば、別の経路を独立に試せる。"
  },
  {
    topic: "cycle", task: "abc167_d", title: "Teleporter",
    scene: "各町の転送先は一つに決まっている。移動回数は最大10¹⁸回。",
    goal: "指定回数だけ転送された後にいる町を知りたい。",
    method: "周期検出", reason: "同じ町に戻ると以降の道順が繰り返すので、残り回数を周期で割った余りの分だけ進めばよい。"
  },
  {
    topic: "binary", task: "abc174_e", title: "Logs",
    scene: "何本かの丸太を、合計K回まで好きな位置で切れる。",
    goal: "最長の一本をできるだけ短くし、その長さを整数に切り上げたい。",
    method: "答えの二分探索", reason: "ある長さ以下にK回以内でそろえられれば、それより緩い上限でも必ずそろえられる。"
  },
  {
    topic: "heap", task: "abc234_d", title: "Prefix K-th Max",
    scene: "異なる数が一つずつ届く。K個目以降は、数が届くたびに答える。",
    goal: "ここまででK番目に大きい値をすぐ取り出したい。",
    method: "最小ヒープで上位K個を管理", reason: "新しい値を入れてK個を超えたら最小値を捨てると、残った中の最小値がちょうどK番目になる。"
  },
  {
    topic: "tree", task: "abc138_d", title: "Ki",
    scene: "根のある木で、指定した頂点とその子孫すべてに同じ数を足す操作を繰り返す。",
    goal: "全操作が終わった後の、各頂点の値をまとめて求めたい。",
    method: "木上の累積和", reason: "指定頂点にだけ加算を記録し、根から順に親の合計を子へ足せば、祖先からの加算がすべて届く。"
  },
  {
    topic: "interval", task: "abc256_d", title: "Union of Interval",
    scene: "左端を含み右端を含まない区間が、順不同でたくさん与えられる。",
    goal: "覆う範囲を保ったまま、できるだけ少ない区間にまとめたい。",
    method: "ソートして区間を併合", reason: "左端順に見れば、次の左端が今の右端以下なら一つにまとめられ、離れたところで区間が確定する。"
  },
  {
    topic: "dp", task: "abc153_e", title: "Crested Ibis vs Monster",
    scene: "魔法は種類ごとにダメージと消費魔力が決まっていて、同じ魔法を何度使ってもよい。",
    goal: "敵の体力を0以下にするための消費魔力を最小にしたい。",
    method: "個数制限なしのナップサックDP", reason: "同じ残り体力なら消費魔力が最小の経路だけを残し、そこから次の魔法を試せる。"
  },
  {
    topic: "binary", task: "abc146_c", title: "Buy an Integer",
    scene: "整数の値段は、数そのものと桁数にそれぞれ正の単価を掛けた合計。",
    goal: "売られている整数のうち、所持金で買える最大のものを探したい。",
    method: "答えの二分探索", reason: "整数が大きくなると値段も上がるので、買える整数と買えない整数の境目を探せる。"
  },
  {
    topic: "bfs", task: "abc383_c", title: "Humidifier 3",
    scene: "壁のある部屋に加湿器が複数ある。床は上下左右につながっている。",
    goal: "いずれかの加湿器からD歩以内で届く床を、重複なく数えたい。",
    method: "多始点BFS", reason: "全加湿器を距離0で同時に出発させると、各マスに最も近い加湿器からの距離が求まる。"
  },
  {
    topic: "sort", task: "abc308_c", title: "Standings",
    scene: "各人のコイントスの表・裏の回数が分かっている。成功率は表の回数を投げた回数で割った値。",
    goal: "成功率の高い順に、同率なら番号順に、丸め誤差なく並べたい。",
    method: "分数を交差積で比較してソート", reason: "分母は正なので、一方の分子と他方の分母を掛けた二つの整数を比べれば大小と同率が分かる。"
  },
  {
    topic: "dp", task: "abc204_d", title: "Cooking",
    scene: "各料理を二台のオーブンのどちらか一台で焼く。全料理の調理時間は合計で最大10万分。",
    goal: "二台を並行して使い、すべて焼き終わるまでの時間を最短にしたい。",
    method: "部分和DP", reason: "一台目に割り当てられる合計時間を列挙すれば、残りは二台目に決まり、両者の長い方を最小にできる。"
  },
  {
    topic: "union", task: "abc120_d", title: "Decayed Bridges",
    scene: "島を結ぶ橋が、あらかじめ決まった順にすべて落ちる。",
    goal: "橋が一本落ちるたび、行き来できない島の組数を知りたい。",
    method: "逆順に処理するUnion-Find", reason: "逆順なら橋の追加だけで済み、別の集団がつながると両集団の島数の積だけ不通の組が減る。"
  },
  {
    topic: "factorization", task: "abc169_d", title: "Div Game",
    scene: "割る数には素数の1乗、2乗、3乗…を使う。割り切れる数だけを使え、同じ数は一度きり。",
    goal: "割る操作を最大何回続けられるか知りたい。",
    method: "素因数分解＋貪欲法", reason: "素数ごとに使える指数は独立なので、指数を1、2、3と小さい順に消費すると回数を最大にできる。"
  },
  {
    topic: "topological", task: "abc291_e", title: "Find Permutation",
    scene: "全員に異なる順位をつける。どちらが上位か分かっているペアがあり、条件に矛盾はない。",
    goal: "その情報だけで、全員の順位が一通りに決まるか知りたい。",
    method: "トポロジカルソート", reason: "先に並ぶべき人がもう残っていない候補を選ぶ。毎回その候補が一人なら順位は一意になる。"
  },
  {
    topic: "geometry", task: "abc178_e", title: "Dist Max",
    scene: "平面上に最大20万個の点がある。距離は横の差と縦の差の絶対値の和。",
    goal: "全組を比べずに、最も遠い2点の距離を求めたい。",
    method: "マンハッタン距離の座標変換", reason: "x＋y と x−y のそれぞれで最大値と最小値の差を取り、大きい方を選べば最遠距離になる。"
  },
  {
    topic: "combinatorics", task: "abc202_d", title: "aab aba baa",
    scene: "決まった個数のaとbをすべて使って文字列を作り、辞書順に並べる。",
    goal: "文字列を全部作らず、K番目の一つだけを求めたい。",
    method: "組合せ数で数えて先頭から復元", reason: "先頭をaにした場合の通り数を数え、Kがそれを超えたら、その分を引いてbから始まる列を探せる。"
  },
  {
    topic: "union", task: "abc218_e", title: "Destruction",
    scene: "道を消すと報酬を得るが、消すと罰金がかかる道もある。全地点はつながったままにする。",
    goal: "つながりを保つために残す道を選び、報酬を最大にしたい。",
    method: "クラスカル法の応用", reason: "罰金がかかる道は全部残す。残りは報酬の小さい順に、別の集団を結ぶ道だけ残せばよい。"
  },
  {
    topic: "greedy", task: "abc301_d", title: "Bitmask",
    scene: "2進数の一部の桁が「?」で、各桁に0か1を自由に入れられる。",
    goal: "上限N以下の値を作れるなら、その中で最大のものを選びたい。",
    method: "上位ビットから決める貪欲法", reason: "上位の1は下位の桁の合計より大きいので、残りの「?」を0にして上限に収まるなら、その桁を1にする。"
  }
];

const originalLibraries = [
  {
    topic: "heap", task: "abc141_d", title: "Powerful Discount Tickets",
    scene: "割引券を1枚使うと、選んだ商品の値段が半分になる。1円未満は切り捨てる。",
    goal: "現在の最高額を取り出し、値引き後の価格を戻す操作を繰り返したい。",
    method: "std::priority_queue", reason: "最大値が常に先頭にあり、取り出しと値引き後の価格の追加を効率よく繰り返せる。"
  },
  {
    topic: "queue", task: "abc247_d", title: "Cylinder",
    scene: "筒の右から同じ数字の球を一度に最大10億個入れ、左から指定個数を取る。",
    goal: "球を一個ずつ記録せず、古い順に取り出した数字の合計を求めたい。",
    method: "std::queue", reason: "数字と個数を組にして末尾に積み、先頭の組から必要な個数ずつ消費できる。"
  },
  {
    topic: "sort", task: "abc128_b", title: "Guidebook",
    scene: "店ごとに市名・点数・店番号がある。紹介順には二つの決まりがある。",
    goal: "市名は辞書順、同じ市なら高得点順に並べて、店番号を読み出したい。",
    method: "比較関数付きのstd::sort", reason: "市名が異なるときの順序と、同じときの点数の順序を一つの比較関数で指定できる。"
  },
  {
    topic: "binary", task: "abc212_c", title: "Min Difference",
    scene: "二つの数列から一つずつ選び、値の差を最小にしたい。片方の数列を自分で昇順にソートした。",
    goal: "指定した値に最も近い候補を、ソート済みの数列から探したい。",
    method: "std::lower_bound", reason: "指定値以上の先頭位置が分かるので、その位置と一つ前のうち存在する要素だけを比べればよい。"
  },
  {
    topic: "string", task: "abc279_b", title: "LOOKUP",
    scene: "英小文字の列Sがあり、その中から指定された文字列Tを探す。",
    goal: "途中の文字を飛ばさず、ひと続きで一致する場所があるか判定したい。",
    method: "std::string::find", reason: "文字列をそのまま検索でき、一致したら開始位置、見つからなければnposが返る。"
  },
  {
    topic: "array", task: "abc271_b", title: "Maintain Multiple Sequences",
    scene: "長さの違う数列が何本もあり、列番号と列内の位置を何度も指定される。",
    goal: "各列に必要な分だけメモリを使い、指定された要素を直接読みたい。",
    method: "std::vector の入れ子", reason: "各数列を別々のvectorに入れて並べると、列と位置の二つの添字で値を取り出せる。"
  },
  {
    topic: "ordered", task: "abc217_d", title: "Cutting Woods",
    scene: "一本の木材に切れ目を加えるたび、木片の境界が増える。",
    goal: "指定した点を挟む左右の境界を、その場で見つけたい。",
    method: "std::set", reason: "両端と切れ目を順に保てば、メンバ関数lower_boundで右の境界、その一つ前で左の境界が分かる。"
  },
  {
    topic: "reverse", task: "abc233_b", title: "A Reverse",
    scene: "文字列の一部を指定され、その区間の文字だけを逆順にする。",
    goal: "区間の外を保ったまま、元の文字列を書き換えたい。",
    method: "std::reverse", reason: "反転したい先頭と末尾の一つ先を渡せば、その範囲だけが逆順になる。"
  },
  {
    topic: "frequency", task: "abc155_c", title: "Poll",
    scene: "投票用紙には名前が一つずつ書かれており、同じ名前が何度も出てくる。",
    goal: "名前ごとに票を数え、最多得票者を辞書順に全員出したい。",
    method: "std::map", reason: "名前をキーに集計し、最多票数と一致する名前をキー順に拾えば、そのまま辞書順で出せる。"
  },
  {
    topic: "stack", task: "abc240_d", title: "Strange Balls",
    scene: "球を筒に積み、同じ数字kの球がk個続くと、そのまとまりが消える。",
    goal: "球を一つ足すたび、筒に残っている球の総数を知りたい。",
    method: "std::stack", reason: "数字と連続個数を組にして積み、追加で総数を1増やす。一番上の組が消えたら、その個数を引く。"
  },
  {
    topic: "deduplicate", task: "abc085_b", title: "Kagami Mochi",
    scene: "餅を直径順に並べた。鏡餅では上に置く餅を必ず小さくする。",
    goal: "同じ直径を一度だけ数えて、積める段数の最大値を知りたい。",
    method: "std::unique", reason: "隣り合う同じ直径を一つに詰めるので、先頭から返された終端までの長さが種類数になる。"
  },
  {
    topic: "binary", task: "arc084_a", contest: "abc077", letter: "C", title: "Snuke Festival",
    scene: "祭壇の中央の部品を決めた。下段の部品はサイズ順に並べてある。",
    goal: "同じサイズは除き、中央より大きな下段の部品が何個あるか数えたい。",
    method: "std::upper_bound", reason: "指定値を初めて超える位置が分かるので、その位置から末尾までが使える部品になる。"
  },
  {
    topic: "deque", task: "abc158_d", title: "String Formation",
    scene: "文字列全体の反転と、先頭または末尾への一文字追加を何度も行う。",
    goal: "反転のたびに全体を並べ直さず、両端への追加を処理したい。",
    method: "std::deque", reason: "両端への追加が速いので、向きだけを記録し、逆向きの間は追加する端を入れ替えればよい。"
  },
  {
    topic: "permutation", task: "abc183_c", title: "Travel",
    scene: "都市は最大8個。出発地を固定し、残りの都市を一度ずつ巡って戻る。",
    goal: "合計時間を確かめるため、残りの都市の訪問順をすべて試したい。",
    method: "std::next_permutation", reason: "都市番号を昇順から始めれば、次の並びへ進むたびに全順列を一度ずつ調べられる。"
  },
  {
    topic: "ordered", task: "abc253_c", title: "Max - Min Query",
    scene: "同じ整数を何個でも追加できる。削除では指定値を指定個数まで取り除く。",
    goal: "更新の合間に、残っている最大値と最小値の差をすぐ答えたい。",
    method: "std::multiset", reason: "重複を保って昇順に並ぶので、指定値を一個ずつ消せて、両端から最小値と最大値を読める。"
  },
  {
    topic: "lcm", task: "abc148_c", title: "Snack",
    scene: "参加者はA人かB人のどちらか。お菓子は割らずに一人一個以上配る。",
    goal: "どちらの人数でも均等に配り切れる、お菓子の最少個数を求めたい。",
    method: "std::lcm", reason: "必要なのは両方の人数で割り切れる最小の正整数なので、64ビット整数で最小公倍数を求めればよい。"
  },
  {
    topic: "string", task: "abc264_a", title: "\"atcoder\".substr()",
    scene: "文字列「atcoder」と、1から数えた左端L・右端Rが与えられる。",
    goal: "両端を含む部分だけを文字列として取り出したい。",
    method: "std::string::substr", reason: "開始位置にL−1、取り出す文字数にR−L＋1を指定すれば、両端を含む部分文字列になる。"
  },
  {
    topic: "sum", task: "abc163_b", title: "Homework",
    scene: "夏休みの日数と、宿題ごとに必要な日数の一覧がある。",
    goal: "全部の宿題にかかる日数を足し、遊びに使える日が何日残るか知りたい。",
    method: "std::accumulate", reason: "初期値を0にして範囲を渡せば必要日数の総和が求まり、夏休みの日数と比較できる。"
  },
  {
    topic: "union", task: "abc157_d", title: "Friend Suggestions",
    scene: "SNSで、友達を何人かたどって行ける人を友達候補として調べる。",
    goal: "友達関係をまとめ、二人が同じ集団か、集団は何人かを調べたい。",
    method: "atcoder::dsu", reason: "mergeで友達の集団を結合し、sameで所属の一致を、sizeで集団の人数を調べられる。"
  },
  {
    topic: "extrema", task: "abc102_b", title: "Maximum Difference",
    scene: "整数列の異なる二か所から一個ずつ選ぶ。添字の順序は問わない。",
    goal: "すべての組を試さず、二つの値の差の絶対値を最大にしたい。",
    method: "std::minmax_element", reason: "最も離れた値は最小値と最大値なので、一度の走査で両方の位置を求めて差を取れる。"
  },
  {
    topic: "sequence", task: "abc368_a", title: "Cut",
    scene: "上から順に並べたカードの列がある。末尾のK枚をまとめて先頭へ移す。",
    goal: "各まとまりの中の順序を保って、列全体を一度で並べ替えたい。",
    method: "std::rotate", reason: "末尾K枚の先頭を新しい先頭に指定すると、前後のまとまりが順序を保って入れ替わる。"
  },
  {
    topic: "modular", task: "abc275_b", title: "ABC-DEF",
    scene: "整数を三つずつ掛けて、二つの積の差を求める。途中の積は64ビットに収まらないことがある。",
    goal: "998244353で割った余りだけを計算したい。",
    method: "atcoder::modint998244353", reason: "各入力をこの型にしてから演算すれば、掛け算と引き算のたびに余りが求まる。"
  },
  {
    topic: "gcd", task: "abc118_c", title: "Monsters Battle Royale",
    scene: "一体が別の一体を攻撃すると、相手の体力から自分の体力分を引く。",
    goal: "戦い方を選び、最後の一体に残る正の体力を最小にしたい。",
    method: "std::gcd", reason: "体力はすべて元の最大公約数の倍数で、大きい方から小さい方を引き続ければその値を残せる。"
  },
  {
    topic: "collection", task: "abc392_b", title: "Who is Missing?",
    scene: "1からNの番号のうち、いくつかは使用済み。使用済み番号を昇順に並べた。",
    goal: "全番号のリストから、未使用の番号だけを昇順で取り出したい。",
    method: "std::set_difference", reason: "二つの整列済みの範囲を照合し、先の範囲だけに含まれる番号を順に出力できる。"
  },
  {
    topic: "sort", task: "abc171_b", title: "Mix Juice",
    scene: "果物の価格が一覧になっている。異なるK種類を一つずつ買う。",
    goal: "安いK種類だけを先頭に集めて合計したい。残りの並び順は問わない。",
    method: "std::partial_sort", reason: "小さい方からK個だけを先頭に整列できるので、その部分の合計が最小の代金になる。"
  },
  {
    topic: "fenwick", task: "abc190_f", title: "Shift and Inversions",
    scene: "0からN−1を並べた列で、まず左の数が右の数より大きい組を数える。",
    goal: "左から一つ読むたび、既に読んだ数のうち今回の値より大きいものを数えたい。",
    method: "atcoder::fenwick_tree", reason: "値ごとの出現回数を持てば、大きい値の区間和を求める操作と、今回の値を1回足す操作を繰り返せる。"
  },
  {
    topic: "segment", task: "abc185_f", title: "Range Xor Query",
    scene: "整数列の一要素を書き換える操作と、指定区間のXORを求める操作が混ざって届く。",
    goal: "更新のたびに区間全体を計算し直す手間を省きたい。",
    method: "atcoder::segtree", reason: "XORと単位元0を指定すれば、一点の更新も区間のXORの取得も対数時間で処理できる。"
  },
  {
    topic: "bitset", task: "abc258_g", title: "Triangle",
    scene: "頂点数は最大3000。辺の有無を0と1の表で表した無向グラフから三角形を探す。",
    goal: "ある辺の両端に共通する隣の頂点が何個あるか、まとめて数えたい。",
    method: "std::bitset", reason: "隣接行列の各行をビット列にすると、二行のANDで共通の隣だけが残り、countで個数が分かる。"
  },
  {
    topic: "maxflow", task: "arc092_a", contest: "abc091", letter: "C", title: "2D Plane 2N Points",
    scene: "赤い点の右上にある青い点だけが、赤い点とペアを組める。",
    goal: "各点を使えるのは一度まで。できるだけ多くのペアを作りたい。",
    method: "atcoder::mf_graph", reason: "始点→赤→組める青→終点を容量1の辺で結ぶと、流せる量がペアの最大数になる。"
  },
  {
    topic: "scc", task: "abc296_e", title: "Transition Game",
    scene: "各マスからの移動先は一つ。移動回数を聞いてから出発するマスを選べる。",
    goal: "何回の移動を指定されても、ちょうどその回数で着けるマスを数えたい。",
    method: "atcoder::scc_graph", reason: "周回上のマスなら出発点を逆算でき、複数頂点の強連結成分か自己ループとして見つかる。"
  },
  {
    topic: "crt", task: "abc193_e", title: "Oversleeping",
    scene: "列車は目的地に周期的に停まり、乗客も一定の周期で寝起きを繰り返す。",
    goal: "停車中に乗客が起きている時刻はあるか。あれば最初の時刻を知りたい。",
    method: "atcoder::crt（中国剰余定理）", reason: "各周期内で条件を満たす秒を余りとして組にし、両方の余りに合う最小時刻を比べられる。"
  },
  {
    topic: "string-match", task: "abc257_g", title: "Prefix Concatenation",
    scene: "文字列Sの先頭から何文字かを切り出し、その断片をつないで文字列Tを作る。",
    goal: "Tの各位置から、Sの先頭と何文字続けて一致するかをまとめて知りたい。",
    method: "atcoder::z_algorithm", reason: "SとTを両方にない一文字でつなぐと、T側の各位置でSの先頭との一致長が求まる。"
  }
];
