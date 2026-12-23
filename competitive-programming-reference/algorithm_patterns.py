"""既存の項目に問題の見分け方と実例を付け、別の解法を同じ目次にまとめる。"""

# 既存のキー・コード・入出力は build_reference.py で定義したものを使う。
# 各例の数値は、対応するプログラムの input / expected とそろえる。
BASE = {
    "prefix-sum": (
        "指定区間の和をクエリごとに返す",
        "左右の端が毎回指定される。S[i] を先頭 i 個の和とすると、区間 [l, r) の和は S[r] − S[l]。前処理 O(N)、1問 O(1)。",
        "[3, 1, 4, 2] の [1, 3), [0, 4), [2, 2) → 順に 5, 10, 0",
        "区間和 区間クエリ 範囲和 半開区間 prefix sum"),
    "prefix-sum-2d": (
        "指定された長方形の和を返す",
        "クエリごとに左上と右下が変わる。指定した行の範囲で、右端までの和から左端の手前までの和を引く。",
        "上段 [1, 2]、下段 [3, 4] で行 [0, 2)、列 [1, 2) → 2 + 4 = 6",
        "矩形和 矩形クエリ 区間和 2次元累積和"),
    "imos": (
        "区間に加算して最後に全要素を求める",
        "加算の途中で値を聞かれない。区間 [l, r) の両端に +x と −x を記録し、最後に左から足して戻す。",
        "長さ5のゼロ配列に [1, 4) だけ +3 → [0, 3, 3, 3, 0]",
        "区間加算 差分配列 範囲更新 一次元いもす"),
    "two-pointers": (
        "和がK以下の区間を数える",
        "長さは自由で、求めるのは個数。左端を固定し、右端を限界まで伸ばすと、条件を満たす長さは 1 から r−l まで。",
        "[2, 1, 3]、K=3 → 1要素の3区間と [2, 1] の計4区間",
        "尺取り法 区間和 個数 連続部分列 可変長 スライディングウィンドウ"),
    "answer-binary-search": (
        "条件を満たす最小値を探す",
        "値を大きくすると、ある境界から先はすべて条件を満たす。ここでは x² ≥ K となる最小の非負整数を探す。",
        "K=20 → 4² < 20 ≤ 5² なので最小値は5",
        "最小値 下限 単調 判定問題 めぐる式"),
    "bit-enumeration": (
        "個数を決めずに和がKになる選び方を数える",
        "選ぶ個数に制限がない。各ビットを選ぶかどうかに対応させ、添字の集合ごとに合計する。",
        "[2, 3, 5]、K=5 → {2, 3} と {5} の2通り",
        "ビット全探索 部分集合 部分和"),
    "permutation-enumeration": (
        "異なる並びをすべて列挙する",
        "使う値は決まっていて、順番だけを変える。昇順から next_permutation で次の並びに進む。",
        "[2, 1] → [1, 2]、[2, 1] の順に出力",
        "並べ替え 辞書順 next_permutation"),
    "equal-pair-count": (
        "配列全体の同じ値のペアを数える",
        "値を1つ読むたびに、同じ値が前に出た回数だけペアが増える。計 c 回なら 0+1+…+(c−1) = c(c−1)/2 組。",
        "[2, 2, 2, 3, 3] → 2のペアが3組、3のペアが1組で計4組",
        "組合せ 頻度 出現回数"),
    "coordinate-compression": (
        "各値を0始まりの順位にする",
        "値の範囲が広くても、大小と一致だけが必要なら、重複を除いた昇順の配列で位置を調べる。",
        "[100, 5, 100, 20] → [2, 0, 2, 1]。同じ値は同じ順位",
        "順位付け 離散化"),
    "bfs": (
        "1つの始点から全頂点までの距離を求める",
        "出発地点が1つで、無向辺を何本通るかが問われる。頂点1から近い順に調べ、未到達は −1 とする。",
        "4頂点で道が 1–2–3 だけ → 距離は [0, 1, 2, −1]",
        "単一始点 重みなし 無向グラフ 最短距離"),
    "grid-bfs": (
        "スタートからゴールまでの最短手数を求める",
        "出発点と目的地が1つずつ。壁を避けて上下左右に1マスずつ進み、到達できなければ −1 を返す。",
        "上段が「.#.」、下段が「...」の盤面で (0, 0) から (1, 2) → 下・右・右の3手",
        "迷路 マス目 最短距離 グリッド探索"),
    "dijkstra": (
        "各頂点までの最小コストを求める",
        "辺によって費用が違い、必要なのは合計の最小値。一方通行の辺を使い、頂点1から各頂点への費用を求める。",
        "1→2 が8、1→3 が2、3→2 が1、頂点4は孤立 → [0, 3, 2, −1]",
        "重み付き 有向グラフ 最短距離"),
    "topological-sort": (
        "前後関係を満たす順序を1つ求める",
        "正しい順序ならどれでもよい。未処理の前提がない頂点をキューから取り出す。",
        "1の後に2、2の後に3 → 1, 2, 3",
        "DAG 依存関係 順序 閉路検出"),
    "doubling": (
        "K回移動した後の位置を求める",
        "各頂点の次の行き先は一定で、最後の位置だけが必要。K を2の累乗に分けて移動する。",
        "1→2→3→4→2 と進むとき、1から0回なら1、3回なら4、4から10回なら2",
        "遷移 行き先 K回 ワープ"),
    "dfs": (
        "始点から到達できる頂点を列挙する",
        "距離は不要で、道が続く限り先へ進みたい。スタックを使い、訪問した頂点を順に出力する。",
        "道が 1–2–3、頂点4は孤立。2からこの入力順で探索 → 2, 1, 3",
        "スタック 到達可能 探索順"),
    "connected-components": (
        "無向グラフをグループ分けする",
        "道を双方向に通れる。未訪問の頂点から探索するたびに新しいグループ番号を付ける。",
        "3頂点で道が 2–3 のみ → 2グループ、所属は [1, 2, 2]",
        "グループ数 島 連結判定"),
    "scc": (
        "有向グラフを相互に行き来できる組に分ける",
        "道が一方通行。片方から届くだけでは同じ組にせず、戻れる頂点同士をまとめる。",
        "1↔2 → 3↔4 → 5 では {1, 2}, {3, 4}, {5} の3組",
        "有向グラフ 双方向 到達可能"),
    "bipartite": (
        "隣り合う頂点を別の色にできるか調べる",
        "2色に分ける制約がある。辺の両端を反対色に塗り、すでに同色なら矛盾する。",
        "三角形 1–2–3–1 → 1の隣の2と3が同色になり、辺 2–3 で矛盾するため No",
        "二色 2色 奇閉路 塗り分け"),
    "floyd-warshall": (
        "すべての頂点間の最短距離を求める",
        "出発点も目的地も変わり、全組の答えが必要。頂点数が小さければ、経由を許す頂点を順に増やす。",
        "有向辺 1→2 の費用が4だけなら、1→2 は4、2→1 は到達できず −1",
        "全点対最短経路 全点対最短距離 Floyd Warshall"),
    "stair-dp": (
        "すべての段を使えるときの上り方を数える",
        "1段または2段ずつ進める。ゴールから逆にたどり、1段先と2段先の通り数だけを覚えて足す。",
        "5段 → 1段目からの5通りと2段目からの3通りで計8通り",
        "階段DP 場合の数 漸化式"),
    "knapsack": (
        "各品物を1個まで選ぶ",
        "重さの上限 W が小さく、各品物は1個だけ。重さを大きい順に更新して再利用を防ぐ。",
        "上限5、(重さ, 価値) が (2, 3), (3, 4), (4, 5) → 最初の2個で最大価値7",
        "01ナップサック 0/1 重さDP 重複不可 knapsack"),
    "lis-quadratic": (
        "各位置を末尾にした増加列の長さを調べる",
        "N が小さく、各位置で終わる長さも使いたい。手前にある小さい値をすべて試し、最後に最大長を出力する。",
        "[3, 1, 2, 5] → 各位置では [1, 1, 2, 3]、最大長は3",
        "LIS 狭義 増加列 DP"),
    "lis-binary-search": (
        "同じ値を許さずに最大長を求める",
        "前の値より大きいものだけ選べる。lower_bound で今の値以上の最初の位置を更新する。",
        "[3, 1, 2, 5] → [1, 2, 5] で長さ3",
        "LIS 狭義 増加列 lower_bound"),
    "sieve": (
        "N以下の素数をすべて列挙する",
        "上限が共通で、小さい数をまとめて判定したい。素数 p ごとに p² から p の倍数を消す。",
        "N=10 → 2, 3, 5, 7",
        "素数列挙 ふるい sieve"),
    "primality-trial": (
        "1つの整数が素数か判定する",
        "少数の値を判定するなら、2以上で √N 以下の約数があるかを調べる。2未満は素数ではない。",
        "97 は2から9のどれでも割り切れない → Yes",
        "素数判定 試し割り prime"),
    "prime-factorization": (
        "素因数と指数を列挙する",
        "どの素数が何回掛かっているかを求めたい。小さい素数から割り切れる限り割る。",
        "360 = 2³ × 3² × 5 → (2, 3), (3, 2), (5, 1)",
        "指数 素因数分解"),
    "divisors": (
        "正の約数を小さい順に列挙する",
        "個数に加えて各約数の値も必要。割り切れた x と N/x を組で拾い、平方数では重複を除く。",
        "12 → 1, 2, 3, 4, 6, 12",
        "約数 一覧 平方数"),
    "factorial": (
        "Nの階乗だけを求める",
        "必要なのが N! の値1つなら、1から N までを掛け合わせる。0! は1。",
        "5! = 1 × 2 × 3 × 4 × 5 → 120",
        "階乗 階乗計算 factorial"),
    "run-length": (
        "連続する文字と長さを列挙する",
        "同じ文字が隣り合う部分をひとまとまりにする。離れた同じ文字は別のまとまりとして数える。",
        "aaabbc → (a, 3), (b, 2), (c, 1)",
        "連続文字 ランレングス圧縮 RLE"),
}


def add_patterns(groups, program, public, wide_decimal):
    items = {g["key"]: g["items"][0] for g in groups if g["page"] == "algo"}
    assert items.keys() == BASE.keys()
    for key, item in items.items():
        item["title"], item["cue"], item["example"], item["keywords"] = BASE[key]

    def variant(parent, key, title, desc, example, time, memory, keywords, input_text,
                expected, body, *, note="", before="", includes=""):
        full = "// Reference: " + public + "\n" + program(body, before, includes)
        items[parent].setdefault("extras", []).append(dict(
            id=key, title=title, desc=desc, example=example, time=time, memory=memory,
            keywords=keywords, input=input_text, expected=expected, note=note, full=full))

    variant("prefix-sum", "prefix-sum-window", "固定長Kの窓を全位置で調べる",
            "長さ K は固定で、開始位置を選べる。S[i] を先頭 i 個の和とし、左端 l を 0 から N−K まで動かして S[l+K] − S[l] を求める。",
            "[3, 1, 4, 2]、K=2 → 3+1, 1+4, 4+2 の順に 4, 5, 6。最大は6",
            "O(N)", "O(N)", "固定長K 長さK 連続するK個 連続K日 区間和 全区間 窓 スライド スライディングウィンドウ sliding window 最大和",
            "4 2\n3 1 4 2\n", "4\n5\n6\n", r"""
    int N = 0, K = 0;
    cin >> N >> K;
    vector<__int128> S(N + 1, 0);
    for (int i = 0; i < N; i++) {
        long long x = 0;
        cin >> x;
        S.at(i + 1) = S.at(i) + x;
    }
    for (int l = 0; l <= N - K; l++) {
        __int128 sum = S.at(l + K) - S.at(l);
        cout << decimal(sum) << '\n';
    }
    """, before=wide_decimal, note="⚠︎ 1 ≤ K ≤ N。最大値だけなら、最初の窓の和で初期化すると全要素が負でも正しく求まる。")

    variant("prefix-sum", "prefix-sum-count", "条件に合う区間内の要素数を返す",
            "条件に合う要素だけを数えたい。条件を満たせば1、ほかは0に置き換えて区間和を取る。",
            "[3, 1, 4, 2] の偶数なら [0, 0, 1, 1]。区間 [1, 3), [0, 4) → 1個, 2個",
            "O(N+Q)", "O(N)", "区間クエリ 出現回数 区間内の個数 範囲内 偶数 0/1 カウント",
            "4 2\n3 1 4 2\n1 3\n0 4\n", "1\n2\n", r"""
    int N = 0, Q = 0;
    cin >> N >> Q;
    vector<int> S(N + 1, 0);
    for (int i = 0; i < N; i++) {
        long long x = 0;
        cin >> x;
        S.at(i + 1) = S.at(i) + (x % 2 == 0); // ここを数えたい条件に替える
    }
    for (int i = 0; i < Q; i++) {
        int l = 0, r = 0;
        cin >> l >> r; // 0始まりの [l, r)
        cout << S.at(r) - S.at(l) << '\n';
    }
    """, note="⚠︎ 配列も数える条件も途中で変わらないときに使う。")

    variant("prefix-sum", "prefix-sum-target", "和がちょうどKの区間を数える",
            "両端も長さも自由。先頭 i 個の和を S[i] とし、右端 r ごとに S[l] = S[r] − K を満たす l < r の個数を足す。負の値も使える。",
            "[1, −1, 1]、K=1 → [0, 1), [2, 3), [0, 3) の3区間",
            "O(N log N)", "O(N)", "和がK 区間和 部分配列 連続部分列 負数 負の数 個数 map 長さ不定",
            "3 1\n1 -1 1\n", "3\n", r"""
    int N = 0;
    long long K = 0;
    cin >> N >> K;
    map<__int128, long long> freq;
    freq[0] = 1; // 先頭から始まる区間のために S[0] を登録
    __int128 sum = 0;
    long long ans = 0;
    for (int r = 1; r <= N; r++) {
        long long x = 0;
        cin >> x;
        sum += x;
        map<__int128, long long>::iterator it = freq.find(sum - K);
        if (it != freq.end()) {
            ans += it->second;
        }
        freq[sum]++; // K=0 で空区間を数えないよう、調べた後に登録
    }
    cout << ans << '\n';
    """)

    variant("prefix-sum-2d", "prefix-sum-2d-window", "同じ大きさの長方形で和を最大化する",
            "高さ A と幅 B が固定で位置だけが自由。左上を1マスずつずらし、各長方形の和を定数時間で比べる。",
            "上段 [1, 2, 3]、下段 [4, 5, 6] で 2×2 → 左が12、右が16なので最大16",
            "O(HW)", "O(HW)", "矩形 最大和 固定サイズ 固定長 2次元累積和 部分行列",
            "2 3 2 2\n1 2 3\n4 5 6\n", "16\n", r"""
    int H = 0, W = 0, A = 0, B = 0;
    cin >> H >> W >> A >> B;
    vector<vector<__int128>> S(H + 1, vector<__int128>(W + 1, 0));
    for (int h = 1; h <= H; h++) {
        __int128 row = 0;
        for (int w = 1; w <= W; w++) {
            long long x = 0;
            cin >> x;
            row += x;
            S.at(h).at(w) = S.at(h - 1).at(w) + row;
        }
    }
    __int128 best = S.at(A).at(B);
    for (int h = A; h <= H; h++) {
        for (int w = B; w <= W; w++) {
            __int128 sum =
                (S.at(h).at(w) - S.at(h - A).at(w)) - (S.at(h).at(w - B) - S.at(h - A).at(w - B));
            best = max(best, sum);
        }
    }
    cout << decimal(best) << '\n';
    """, before=wide_decimal, note="⚠︎ 1 ≤ A ≤ H、1 ≤ B ≤ W。")

    variant("imos", "imos-2d", "長方形に加算して最後に盤面を求める",
            "まとめて加算する範囲が縦と横に広がる。四隅に符号を変えて記録し、横、縦の順に累積和を取る。",
            "2×3の盤面で左2列に +1、上段の右2マスに +2 → 上段 [1, 3, 2]、下段 [1, 1, 0]",
            "O(HW+Q)", "O(HW)", "二次元いもす法 2次元いもす 矩形加算 長方形 範囲更新 重なり",
            "2 3 2\n0 0 2 2 1\n0 1 1 3 2\n", "1 3 2\n1 1 0\n", r"""
    int H = 0, W = 0, Q = 0;
    cin >> H >> W >> Q;
    vector<vector<__int128>> D(H + 1, vector<__int128>(W + 1, 0));
    for (int i = 0; i < Q; i++) {
        int h1 = 0, w1 = 0, h2 = 0, w2 = 0;
        long long x = 0;
        cin >> h1 >> w1 >> h2 >> w2 >> x; // 行 [h1,h2)、列 [w1,w2)
        D.at(h1).at(w1) += x;
        D.at(h1).at(w2) -= x;
        D.at(h2).at(w1) -= x;
        D.at(h2).at(w2) += x;
    }
    for (int h = 0; h < H; h++) {
        for (int w = 1; w < W; w++) {
            D.at(h).at(w) += D.at(h).at(w - 1);
        }
    }
    for (int h = 0; h < H; h++) {
        for (int w = 0; w < W; w++) {
            if (h > 0) {
                D.at(h).at(w) += D.at(h - 1).at(w);
            }
            cout << decimal(D.at(h).at(w));
            if (w + 1 == W) {
                cout << '\n';
            } else {
                cout << ' ';
            }
        }
    }
    """, before=wide_decimal)

    variant("two-pointers", "two-pointers-longest", "和がK以下の最長区間を求める",
            "予算内でできるだけ長く取りたい。右端を伸ばし、上限を超えたら左端を進め、残った長さの最大値を取る。",
            "[2, 1, 3]、K=3 → [2, 1] が最長で長さ2",
            "O(N)", "O(N)", "尺取り法 最長 最大長 区間和 可変長 スライディングウィンドウ",
            "3 3\n2 1 3\n", "2\n", r"""
    int N = 0;
    long long K = 0;
    cin >> N >> K;
    vector<long long> A(N, 0);
    int l = 0, ans = 0;
    __int128 sum = 0; // 左端を縮める前の和が long long を超える場合に備える
    for (int r = 0; r < N; r++) {
        cin >> A.at(r);
        sum += A.at(r);
        while (sum > K) {
            sum -= A.at(l);
            l++;
        }
        ans = max(ans, r + 1 - l);
    }
    cout << ans << '\n';
    """, note="⚠︎ 各要素と K は0以上。条件を満たす空でない区間がなければ0。")

    variant("two-pointers", "two-pointers-shortest", "和がK以上の最短区間を求める",
            "目標に届く最短の長さが欲しい。和が K 以上の間は長さを記録してから左端を進め、どこまで縮むか試す。",
            "[2, 1, 3]、K=4 → [1, 3] が最短で長さ2",
            "O(N)", "O(N)", "尺取り法 最短 最小長 区間和 可変長 スライディングウィンドウ",
            "3 4\n2 1 3\n", "2\n", r"""
    int N = 0;
    long long K = 0;
    cin >> N >> K;
    vector<long long> A(N, 0);
    int l = 0, ans = N + 1;
    __int128 sum = 0; // 左端を縮める前の和が long long を超える場合に備える
    for (int r = 0; r < N; r++) {
        cin >> A.at(r);
        sum += A.at(r);
        while (sum >= K) {
            ans = min(ans, r + 1 - l);
            sum -= A.at(l);
            l++;
        }
    }
    if (ans == N + 1) {
        ans = -1;
    }
    cout << ans << '\n';
    """, note="⚠︎ 各要素は0以上、K は正。目標に届かなければ −1。")

    variant("bit-enumeration", "bit-enumeration-size", "ちょうどR個を選んで和をKにする",
            "個数にも制限がある。立っているビットの数が R の集合だけを調べて、合計が K になる選び方を数える。",
            "[2, 3, 5]、R=2、K=5 → {5} は1個なので除き、{2, 3} の1通り",
            "O(N × 2ᴺ)", "O(N)", "個数指定 部分集合 組合せ popcount R個選ぶ",
            "3 2 5\n2 3 5\n", "1\n", r"""
    int N = 0, R = 0;
    long long K = 0;
    cin >> N >> R >> K;
    vector<long long> A(N, 0);
    for (int i = 0; i < N; i++) {
        cin >> A.at(i);
    }
    long long ans = 0;
    for (unsigned long long bit = 0; bit < (1ULL << N); bit++) {
        // 立っているビットの個数が選んだ要素数。
        if (popcount(bit) != R) {
            continue;
        }
        __int128 sum = 0; // 選んだ値の合計だけは long long を超える場合がある
        for (int i = 0; i < N; i++) {
            if (((bit >> i) & 1ULL) != 0) {
                sum += A.at(i);
            }
        }
        if (sum == K) {
            ans++;
        }
    }
    cout << ans << '\n';
    """, note="⚠︎ N は20前後までが目安。同じ値でも添字が違えば別の選び方。")

    variant("permutation-enumeration", "permutation-tour", "出発点を固定して最小の巡回費用を求める",
            "全地点に1回ずつ寄って最初の地点に戻る。地点0を固定し、残りの訪問順だけを変えて費用を比べる。",
            "0→1→2→0 が 2+3+1、0→2→1→0 が 4+5+2 → 最小は6",
            "O(N × (N−1)!)", "O(N²)", "巡回セールスマン TSP 全都市 順列 最短経路",
            "3\n0 2 4\n2 0 3\n1 5 0\n", "6\n", r"""
    int N = 0;
    cin >> N;
    vector<vector<long long>> C(N, vector<long long>(N, 0));
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            cin >> C.at(i).at(j);
        }
    }
    vector<int> order(N, 0);
    iota(order.begin(), order.end(), 0);
    __int128 best = 0;
    bool found = false;
    do {
        __int128 cost = C.at(order.back()).at(0); // 帰りの費用
        for (int i = 1; i < N; i++) {
            cost += C.at(order.at(i - 1)).at(order.at(i));
        }
        if (!found || cost < best) {
            found = true;
            best = cost;
        }
    } while (next_permutation(order.begin() + 1, order.end()));
    cout << decimal(best) << '\n';
    """, before=wide_decimal, note="⚠︎ N ≥ 2。全地点間の費用が与えられ、順列をすべて試せる小さな N 向け。")

    variant("equal-pair-count", "equal-pair-remove", "1個ずつ除いた後のペア数を返す",
            "各添字について、その1個だけを除く独立した質問。値が c 個あるなら、取り除いた1個が組んでいた c−1 組だけ減る。",
            "[2, 2, 2, 3, 3] は計4組。2を1個除くと2組、3を1個除くと3組",
            "O(N log N)", "O(N)", "ペア数 取り除く 削除 頻度 差し引く",
            "5\n2 2 2 3 3\n", "2\n2\n2\n3\n3\n", r"""
    int N = 0;
    cin >> N;
    vector<long long> A(N, 0);
    map<long long, long long> freq;
    long long pairs = 0;
    for (int i = 0; i < N; i++) {
        cin >> A.at(i);
        long long x = A.at(i);
        if (freq.contains(x)) {
            pairs += freq.at(x);
        }
        freq[x]++;
    }
    for (int i = 0; i < N; i++) {
        long long x = A.at(i);
        cout << pairs - (freq.at(x) - 1) << '\n';
    }
    """)

    variant("sieve", "sieve-range", "指定区間の素数の個数を返す",
            "同じ上限のもとで範囲を何度も聞かれる。素数の表を作り、素数なら1として累積和を取る。",
            "N=10 で [0, 5), [5, 11) → {2, 3} と {5, 7} で各2個",
            "O(N log log N + Q)", "O(N)", "素数の個数 区間クエリ 範囲 素数表",
            "10 2\n0 5\n5 11\n", "2\n2\n", r"""
    int N = 0, Q = 0;
    cin >> N >> Q;
    vector<bool> prime(N + 1, true);
    prime.at(0) = false;
    if (N >= 1) {
        prime.at(1) = false;
    }
    for (long long x = 2; x * x <= N; x++) {
        if (prime.at(x)) {
            for (long long y = x * x; y <= N; y += x) {
                prime.at(y) = false;
            }
        }
    }
    vector<int> S(N + 2, 0);
    for (int x = 0; x <= N; x++) {
        S.at(x + 1) = S.at(x) + prime.at(x);
    }
    for (int i = 0; i < Q; i++) {
        int l = 0, r = 0;
        cin >> l >> r;
        cout << S.at(r) - S.at(l) << '\n';
    }
    """, note="⚠︎ 0 ≤ l ≤ r ≤ N+1。右端 r 自体は含めない。")

    variant("prime-factorization", "prime-factorization-count", "約数の個数だけを求める",
            "約数そのものを並べる必要はない。素因数の指数が e なら、約数に含める個数は0から e までの e+1 通り。",
            "360 = 2³ × 3² × 5 → 約数は (3+1) × (2+1) × (1+1) = 24個",
            "O(√N)", "O(1)", "約数の個数 約数の数 指数 数え上げ",
            "360\n", "24\n", r"""
    long long N = 0;
    cin >> N;
    long long ans = 1;
    for (long long x = 2; x <= N / x; x++) {
        int e = 0;
        while (N % x == 0) {
            N /= x;
            e++;
        }
        ans *= e + 1;
    }
    if (N > 1) {
        ans *= 2; // 残った素因数の指数は1
    }
    cout << ans << '\n';
    """, note="⚠︎ N は正の整数。N=1 の約数は1だけ。")

    variant("run-length", "run-length-substrings", "同じ文字だけの連続部分を数える",
            "まとまりの中の短い部分もすべて数える。長さ L のまとまりからは L(L+1)/2 個の空でない部分文字列が取れる。",
            "aaabbc → aaa から6個、bb から3個、c から1個で計10個",
            "O(N)", "O(N)", "連続部分文字列 個数 同じ文字 連続区間",
            "aaabbc\n", "10\n", r"""
    string S = "";
    cin >> S;
    int N = S.size();
    long long ans = 0;
    for (int l = 0; l < N;) {
        int r = l + 1;
        while (r < N && S.at(r) == S.at(l)) {
            r++;
        }
        long long len = r - l;
        ans += len * (len + 1) / 2;
        l = r;
    }
    cout << ans << '\n';
    """)

    variant("doubling", "doubling-sum", "K回移動する間の得点を合計する",
            "移動先に加えて途中の合計も必要。2の累乗回の移動先と、その間の得点を対にして保存する。",
            "1→2→3→1、出発時の得点が順に [4, 2, 7]。1から4回 → 4+2+7+4 = 17点、2から0回 → 0点",
            "O(61 × (N+Q))", "O(61N)", "関数合成 K回移動 経路和 報酬 合計",
            "3 2\n2 3 1\n4 2 7\n1 4\n2 0\n", "17\n0\n", r"""
    int N = 0, Q = 0;
    cin >> N >> Q;
    const int LOG = 61;
    vector<vector<int>> jump(LOG, vector<int>(N, 0));
    vector<vector<__int128>> gain(LOG, vector<__int128>(N, 0));
    for (int v = 0; v < N; v++) {
        cin >> jump.at(0).at(v);
        jump.at(0).at(v)--;
    }
    for (int v = 0; v < N; v++) {
        long long x = 0;
        cin >> x;
        gain.at(0).at(v) = x; // 移動の直前にいる頂点の得点
    }
    for (int b = 1; b < LOG; b++) {
        for (int v = 0; v < N; v++) {
            int mid = jump.at(b - 1).at(v);
            jump.at(b).at(v) = jump.at(b - 1).at(mid);
            gain.at(b).at(v) = gain.at(b - 1).at(v) + gain.at(b - 1).at(mid);
        }
    }
    for (int q = 0; q < Q; q++) {
        int v = 0;
        long long K = 0;
        cin >> v >> K;
        v--;
        __int128 sum = 0;
        for (int b = 0; b < LOG; b++) {
            if ((K >> b) & 1LL) {
                sum += gain.at(b).at(v);
                v = jump.at(b).at(v);
            }
        }
        cout << decimal(sum) << '\n';
    }
    """, before=wide_decimal, note="⚠︎ 頂点は1始まりで、各頂点の移動先は1つ。0 ≤ K ≤ 10¹⁸。最後の到着点の得点は含めない。10¹⁸回分の得点を扱うので、合計には __int128 を使う。")

    variant("bfs", "bfs-multi", "各頂点から最寄りの始点までの距離を求める",
            "どの拠点からでも出発できるなら、全拠点を距離0で先にキューへ入れる。",
            "道が 1–2–3–4–5、拠点が 1 と 5 → 各頂点までの距離は 0, 1, 2, 1, 0",
            "O(N+M)", "O(N+M)", "多始点BFS 複数始点BFS 多点スタート 最寄り 同時に広がる",
            "5 4 2\n1 5\n1 2\n2 3\n3 4\n4 5\n", "0\n1\n2\n1\n0\n", r"""
    // N M K、K個の始点（K ≤ N）、M本の無向辺。頂点は1始まり
    int N = 0, M = 0, K = 0;
    cin >> N >> M >> K;
    vector<int> dist(N, -1);
    queue<int> Q;
    for (int i = 0; i < K; i++) {
        int s = 0;
        cin >> s;
        s--;
        if (dist.at(s) == -1) {
            dist.at(s) = 0;
            Q.push(s);
        }
    }
    vector<vector<int>> G(N, vector<int>());
    for (int i = 0; i < M; i++) {
        int a = 0, b = 0;
        cin >> a >> b;
        a--;
        b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    while (!Q.empty()) {
        int v = Q.front();
        Q.pop();
        for (int i = 0; i < (int)G.at(v).size(); i++) {
            int to = G.at(v).at(i);
            if (dist.at(to) != -1) {
                continue;
            }
            dist.at(to) = dist.at(v) + 1;
            Q.push(to);
        }
    }
    for (int i = 0; i < N; i++) {
        int d = dist.at(i);
        cout << d << '\n'; // どの始点からも届かなければ-1
    }
    """, note="⚠︎ どの辺も1回の移動として数えられるとき限定")

    variant("bfs", "bfs-path", "頂点1からNへの最短経路を復元する",
            "最少の移動回数で通る頂点を答えるなら、最初に到達したときの直前の頂点を記録する。",
            "道が 1–2, 2–3, 3–4, 1–3 → 最短経路は 1 → 3 → 4",
            "O(N+M)", "O(N+M)", "経路復元 最短経路 道順 通る頂点 親配列",
            "4 4\n1 2\n2 3\n3 4\n1 3\n", "1 3 4\n", r"""
    // N M、M本の無向辺。頂点は1始まり、N ≥ 1
    int N = 0, M = 0;
    cin >> N >> M;
    vector<vector<int>> G(N, vector<int>());
    for (int i = 0; i < M; i++) {
        int a = 0, b = 0;
        cin >> a >> b;
        a--;
        b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    vector<int> parent(N, -1);
    queue<int> Q;
    parent.at(0) = 0; // 始点も訪問済みにする
    Q.push(0);
    while (!Q.empty()) {
        int v = Q.front();
        Q.pop();
        for (int i = 0; i < (int)G.at(v).size(); i++) {
            int to = G.at(v).at(i);
            if (parent.at(to) != -1) {
                continue;
            }
            parent.at(to) = v;
            Q.push(to);
        }
    }
    if (parent.at(N - 1) == -1) {
        cout << -1 << '\n';
        return 0;
    }
    vector<int> path;
    for (int v = N - 1; v != 0; v = parent.at(v)) {
        path.push_back(v + 1);
    }
    path.push_back(1);
    reverse(path.begin(), path.end());
    for (int i = 0; i < (int)path.size(); i++) {
        if (i > 0) {
            cout << " ";
        }
        cout << path.at(i);
    }
    cout << '\n';
    """, note="⚠︎ 各辺は1回の移動。最短経路が複数あれば1つを出力し、届かなければ−1。")

    variant("grid-bfs", "grid-bfs-multi", "各マスから最寄りのSまでの距離を求める",
            "複数のSから上下左右に同時に広がるなら、全てのSを距離0でキューへ入れる。",
            "上段 S.#、下段 ..S → 距離は上段 0 1 −1、下段 1 1 0",
            "O(HW)", "O(HW)", "多始点BFS 複数始点BFS 最寄り 同時に広がる 盤面 マス",
            "2 3\nS.#\n..S\n", "0 1 -1\n1 1 0\n", r"""
    // H W、H行の盤面。Sは始点、.は空きマス、#は壁
    int H = 0, W = 0;
    cin >> H >> W;
    vector<string> S(H, "");
    vector<vector<int>> dist(H, vector<int>(W, -1));
    queue<pair<int, int>> Q;
    for (int h = 0; h < H; h++) {
        cin >> S.at(h);
        for (int w = 0; w < W; w++) {
            if (S.at(h).at(w) == 'S') {
                dist.at(h).at(w) = 0;
                Q.push({h, w});
            }
        }
    }
    vector<int> dh = {1, 0, -1, 0}, dw = {0, 1, 0, -1};
    while (!Q.empty()) {
        int h = Q.front().first;
        int w = Q.front().second;
        Q.pop();
        for (int k = 0; k < 4; k++) {
            int nh = h + dh.at(k), nw = w + dw.at(k);
            if (nh < 0 || nh >= H || nw < 0 || nw >= W) {
                continue;
            }
            if (S.at(nh).at(nw) == '#' || dist.at(nh).at(nw) != -1) {
                continue;
            }
            dist.at(nh).at(nw) = dist.at(h).at(w) + 1;
            Q.push({nh, nw});
        }
    }
    for (int h = 0; h < H; h++) {
        for (int w = 0; w < W; w++) {
            if (w > 0) {
                cout << " ";
            }
            cout << dist.at(h).at(w); // 壁と到達できないマスは-1
        }
        cout << '\n';
    }
    """)

    variant("dijkstra", "dijkstra-path", "頂点1からNへの最小コストの経路を復元する",
            "一方通行の道で最も安い経路を答えるなら、コストが小さくなったときだけ直前の頂点を更新する。",
            "1→3 は7、1→2 は2、2→3 は1 → 経路は 1 → 2 → 3（合計3）",
            "O((N+M) log(N+M))", "O(N+M)", "経路復元 最短経路 道順 重み付き 有向グラフ 最小費用",
            "3 3\n1 3 7\n1 2 2\n2 3 1\n", "1 2 3\n", r"""
    // N M、M本の有向辺 a b cost。頂点は1始まり、N ≥ 1
    int N = 0, M = 0;
    cin >> N >> M;
    vector<vector<pair<int, long long>>> G(N, vector<pair<int, long long>>());
    for (int i = 0; i < M; i++) {
        int a = 0, b = 0;
        long long cost = 0;
        cin >> a >> b >> cost;
        G.at(a - 1).push_back({b - 1, cost});
    }
    vector<__int128> dist(N, -1);
    vector<int> parent(N, -1);
    using State = pair<__int128, int>;
    priority_queue<State, vector<State>, greater<State>> Q;
    dist.at(0) = 0;
    Q.push({0, 0});
    while (!Q.empty()) {
        __int128 d = Q.top().first;
        int v = Q.top().second; // pop の前に両方取り出す
        Q.pop();
        if (d != dist.at(v)) {
            continue;
        }
        for (int i = 0; i < (int)G.at(v).size(); i++) {
            int to = G.at(v).at(i).first;
            long long cost = G.at(v).at(i).second;
            __int128 candidate = d + cost;
            if (dist.at(to) == -1 || candidate < dist.at(to)) {
                dist.at(to) = candidate;
                parent.at(to) = v;
                Q.push({dist.at(to), to});
            }
        }
    }
    if (dist.at(N - 1) == -1) {
        cout << -1 << '\n';
        return 0;
    }
    vector<int> path;
    for (int v = N - 1; v != -1; v = parent.at(v)) {
        path.push_back(v + 1);
    }
    reverse(path.begin(), path.end());
    for (int i = 0; i < (int)path.size(); i++) {
        if (i > 0) {
            cout << " ";
        }
        cout << path.at(i);
    }
    cout << '\n';
    """, note="⚠︎ 各辺のコストは0以上。最小コストの経路が複数あれば1つを出力し、届かなければ−1。")

    variant("topological-sort", "topological-sort-lex", "辞書順で最小の順番を求める",
            "条件を守る順番のうち辞書順最小を求めるなら、入次数0の候補から毎回最小の頂点を選ぶ。",
            "頂点1〜4で 2 は 1 より先、3 は 4 より先 → 2, 1, 3, 4",
            "O(M+N log N)", "O(N+M)", "辞書順最小 優先度付きキュー priority_queue 依存関係 DAG",
            "4 2\n2 1\n3 4\n", "2\n1\n3\n4\n", r"""
    // N M、M本の有向辺 a b（aをbより先に処理）。頂点は1始まり
    int N = 0, M = 0;
    cin >> N >> M;
    vector<vector<int>> G(N, vector<int>());
    vector<int> indeg(N, 0);
    for (int i = 0; i < M; i++) {
        int a = 0, b = 0;
        cin >> a >> b;
        a--;
        b--;
        G.at(a).push_back(b);
        indeg.at(b)++;
    }
    priority_queue<int, vector<int>, greater<int>> Q;
    for (int v = 0; v < N; v++) {
        if (indeg.at(v) == 0) {
            Q.push(v);
        }
    }
    vector<int> order;
    while (!Q.empty()) {
        int v = Q.top();
        Q.pop();
        order.push_back(v);
        for (int i = 0; i < (int)G.at(v).size(); i++) {
            int to = G.at(v).at(i);
            indeg.at(to)--;
            if (indeg.at(to) == 0) {
                Q.push(to);
            }
        }
    }
    if ((int)order.size() != N) {
        cout << -1 << '\n'; // 閉路があって並べられない
    } else {
        for (int i = 0; i < N; i++) {
            int v = order.at(i);
            cout << v + 1 << '\n';
        }
    }
    """)

    variant("knapsack", "knapsack-unbounded", "同じ品物を何個でも選ぶ",
            "同じ品物を繰り返し使えるなら、重さを小さい順に更新して、今の品物を使った結果も次に使う。",
            "上限6、品物は（重さ2・価値3）と（重さ5・価値7） → 重さ2を3個選んで最大価値9",
            "O(N(W+1))", "O(W+1)", "個数制限なし 無制限 重複可 ナップサック unbounded knapsack",
            "2 6\n2 3\n5 7\n", "9\n", r"""
    int N = 0, W = 0;
    cin >> N >> W;
    vector<__int128> dp(W + 1, 0);
    for (int i = 0; i < N; i++) {
        int weight = 0;
        long long value = 0;
        cin >> weight >> value;
        for (int w = weight; w <= W; w++) {
            dp.at(w) = max(dp.at(w), dp.at(w - weight) + value);
        }
    }
    cout << decimal(dp.at(W)) << '\n';
    """, before=wide_decimal, note="⚠︎ 重さは正の整数限定。重さ0で価値が正の品物があると、価値に上限がない。")

    variant("knapsack", "knapsack-value", "価値ごとに最小の重さを求める",
            "上限Wが大きく、価値の総和Vが小さいなら、価値を添字にする。各品物は1個まで選べる。",
            "上限10⁹、重さが [4×10⁸, 6×10⁸, 7×10⁸]、価値が [3, 4, 6] → 最初の2個で最大価値7",
            "O(N(V+1))", "O(V+1)", "価値DP 価値を添字 ナップサック 大きいW 01 knapsack value",
            "3 1000000000\n400000000 3\n600000000 4\n700000000 6\n", "7\n", r"""
    int N = 0;
    long long W = 0;
    cin >> N >> W;
    vector<long long> dp(1, 0); // 価値vを達成する最小の重さ。上限内で作れないときは -1
    int V = 0;
    for (int i = 0; i < N; i++) {
        long long weight = 0;
        int value = 0;
        cin >> weight >> value;
        V += value;
        dp.resize(V + 1, -1);
        for (int v = V; v >= value; v--) {
            long long prev = dp.at(v - value);
            if (prev == -1 || weight > W - prev) {
                continue; // 足す前に上限を確認
            }
            if (dp.at(v) == -1 || prev + weight < dp.at(v)) {
                dp.at(v) = prev + weight;
            }
        }
    }
    for (int v = V; v >= 0; v--) {
        if (dp.at(v) != -1) {
            cout << v << '\n';
            break;
        }
    }
    """, note="⚠︎ 重さと価値は0以上の整数。価値の総和Vに応じた配列を確保できるときに使う。")

    variant("stair-dp", "stair-dp-broken", "壊れた段を避けて上る方法を数える",
            "踏めない段が指定されたら、その段から先へ進む方法を0通りとし、1段・2段ずつ上る方法を数える。",
            "5段のうち2段目が壊れている → 0→1→3→5 と 0→1→3→4→5 の2通り",
            "O(N+M)", "O(N)", "階段DP 踏めない 壊れた段 足場 通行禁止",
            "5 1\n2\n", "2\n", r"""
    using mint = atcoder::modint998244353;
    int N = 0, M = 0;
    cin >> N >> M;
    vector<bool> broken(N + 1, false);
    for (int i = 0; i < M; i++) {
        int a = 0;
        cin >> a;
        broken.at(a) = true;
    }
    mint one = 0;
    if (!broken.at(N)) {
        one = 1;
    } // ゴールに立てるときだけ1通り
    mint two = 0;
    for (int i = N - 1; i >= 0; i--) {
        mint ways = 0;
        if (!broken.at(i)) {
            ways = one + two;
        }
        two = one;
        one = ways;
    }
    cout << one.val() << '\n';
    """, includes="#include <atcoder/modint>\n",
            note="⚠︎ 0段目から出発。壊れたM段は1〜N段目から指定する。余りは998244353で計算し、AtCoder Libraryを使う。")

    variant("lis-binary-search", "lis-nondecreasing", "同じ値も許して部分列の最大長を求める",
            "前の値以上なら選べる最長非減少部分列では、upper_bound で今の値より大きい最初の位置を探す。",
            "[3, 1, 2, 2, 5] → [1, 2, 2, 5] で長さ4。同じ値を許さない場合は長さ3",
            "O(N log N)", "O(N)", "広義単調増加 非減少列 同じ値 重複可 LNDS LIS upper_bound",
            "5\n3 1 2 2 5\n", "4\n", r"""
    int N = 0;
    cin >> N;
    vector<int> tail;
    for (int i = 0; i < N; i++) {
        int x = 0;
        cin >> x;
        int pos = upper_bound(tail.begin(), tail.end(), x) - tail.begin();
        if (pos == (int)tail.size()) {
            tail.push_back(x);
        } else {
            tail.at(pos) = x;
        }
    }
    cout << tail.size() << '\n';
    """, note="⚠︎ tailの中身は、実際に選べる並びとは限らない。")

    variant("answer-binary-search", "answer-binary-search-max", "条件を満たす最大の長さを求める",
            "短くしても条件を満たすなら、長さの上限を探す。N本の丸太から同じ長さの棒をK本以上作れる範囲で、長さを最大化する。",
            "丸太が [8, 5, 4] で4本必要 → 長さ4なら4本、長さ5では2本なので最大4",
            "O(N log(L+2))", "O(N)", "最大値 最長 判定問題 丸太 切り分け 何本 めぐる式",
            "3 4\n8 5 4\n", "4\n", r"""
    int N = 0;
    long long K = 0;
    cin >> N >> K;
    vector<long long> A(N, 0);
    for (int i = 0; i < N; i++) {
        cin >> A.at(i);
    }
    long long ok = 0; // 正の長さで作れないときの答え
    long long ng = *max_element(A.begin(), A.end()) + 1;
    while (ng - ok > 1) {
        long long mid = ok + (ng - ok) / 2;
        long long remaining = K;
        for (int i = 0; i < N; i++) {
            long long a = A.at(i);
            remaining -= a / mid;
            if (remaining <= 0) {
                break; // 必要な本数に達した
            }
        }
        if (remaining <= 0) {
            ok = mid;
        } else {
            ng = mid;
        }
    }
    cout << ok << '\n';
    """, note="⚠︎ NとKは1以上。長さは正の整数で、丸太の最大長Lは10¹⁸以下。K本作れない場合は0を返す。")

    variant("factorial", "factorial-array", "階乗の配列を作る",
            "複数の階乗を何度も使う。A[i] が i! になるように用意して、1! から N! までを取り出す。",
            "N=5 → 1, 2, 6, 24, 120",
            "O(N)", "O(N)", "階乗表 前計算 配列", "5\n", "1\n2\n6\n24\n120\n", r"""
    int N = 0;
    cin >> N;
    vector<int> A(N + 1, 0);
    A.at(0) = 1; // 0! = 1
    for (int i = 1; i <= N; i++) {
        A.at(i) = A.at(i - 1) * i;
        cout << A.at(i) << '\n';
    }
    """, note="⚠︎ この実装はNが1以上12以下のとき限定")
