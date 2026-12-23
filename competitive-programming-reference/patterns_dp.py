"""数・組合せと動的計画法の実行例。各プログラムの入出力は教材用に簡略化。"""

SAMPLES = {}


def add(key, time, mem, fmt, inp, out, code):
    if key in SAMPLES:
        raise ValueError(key)
    SAMPLES[key] = (time, mem, fmt, inp, out, code.strip() + "\n")


add("p3", "O(M + Q + log P)", "O(M)",
    "上限 M と質問数 Q、続いて Q 組の n r。1 ≤ n ≤ M ≤ 10⁶、0 ≤ r、n+r−1 ≤ M。重複なしの nCr（r > n なら 0）と重複ありの nHr を順に出す。法 P は 998244353。",
    "10 3\n4 2\n2 3\n1 0\n", "6 10\n0 4\n1 1\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

mint combination(int n, int r, const vector<mint>& fact, const vector<mint>& invfact) {
    if (r < 0 || r > n) {
        return 0;
    }
    return fact.at(n) * invfact.at(r) * invfact.at(n - r);
}

int main() {
    int M = 0, Q = 0;
    cin >> M >> Q;
    vector<mint> fact(M + 1, 1), invfact(M + 1, 0);
    for (int i = 1; i <= M; i++) {
        fact.at(i) = fact.at(i - 1) * i;
    }
    invfact.at(M) = fact.at(M).inv(); // 逆元を 1 回求め、残りは逆順に計算する
    for (int i = M; i > 0; i--) {
        invfact.at(i - 1) = invfact.at(i) * i;
    }

    for (int qi = 0; qi < Q; qi++) {
        int n = 0, r = 0;
        cin >> n >> r;
        // n 種類から重複ありで r 個選ぶときは、仕切りが n−1 個。
        cout << combination(n, r, fact, invfact).val() << ' '
             << combination(n + r - 1, r, fact, invfact).val() << '\n';
    }

    return 0;
}
""")  # p3


add("a69", "O(30N)", "O(30)",
    "N と N 個の整数 A（1 ≤ N ≤ 10⁵、0 ≤ A[i] < 2³⁰）。長さ 2 以上の全連続区間について XOR の総和を出す。",
    "3\n1 2 3\n", "4\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<long long> ones(30, 0);
    long long ans = 0;
    int prefix = 0;
    for (int i = 0; i < n; i++) {
        int a = 0;
        cin >> a;
        prefix ^= a;
        // 各ビットが 1 だった累積 XOR の個数を記録する
        for (int b = 0; b < 30; b++) {
            ones.at(b) += prefix >> b & 1;
        }
        ans -= a; // 最後に足す総和から長さ 1 の寄与を除いておく
    }
    for (int b = 0; b < 30; b++) {
        long long zeros = n + 1 - ones.at(b); // 空の接頭辞も含む
        ans += ones.at(b) * zeros * (1LL << b);
    }
    cout << ans << '\n';

    return 0;
}
""")  # a69


add("a63", "O(2ᴷ K log N)", "O(K)",
    "N K と K 個の正整数 A（A[i] ≤ N ≤ 10⁹、1 ≤ K ≤ 18）。1 以上 N 以下で、A の少なくとも一つの倍数となる整数の個数を出す。",
    "20 3\n2 3 5\n", "14\n", r"""
int main() {
    long long n = 0;
    int k = 0;
    cin >> n >> k;
    vector<long long> a(k, 0);
    for (int i = 0; i < k; i++) {
        cin >> a.at(i);
    }

    long long ans = 0;
    for (int mask = 1; mask < (1 << k); mask++) {
        long long d = 1; // ビットが立った条件の最小公倍数
        for (int i = 0; i < k; i++) {
            if ((mask >> i & 1) != 0) {
                d = lcm(d, a.at(i)); // 更新前の d と a.at(i) はともに 10^9 以下
                if (d > n) {
                    break;
                }
            }
        }
        if (popcount((unsigned)mask) % 2) {
            ans += n / d;
        } else {
            ans -= n / d;
        }
    }
    cout << ans << '\n';

    return 0;
}
""")  # a63


add("a74", "O(N)", "O(N)",
    "N と長さ N の列 A（1 ≤ A[i] ≤ N ≤ 2×10⁵）。各連続区間内の異なる値の個数を全区間について合計する。",
    "4\n1 2 1 3\n", "18\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<int> last(n + 1, -1);
    long long ans = 0;
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        // 初めて x が現れる位置を i にする。左端は last[x]+1～i、右端は i～n-1。
        ans += 1LL * (i - last.at(x)) * (n - i);
        last.at(x) = i;
    }
    cout << ans << '\n';

    return 0;
}
""")  # a74


add("p19", "O(N log Amax)", "O(N)",
    "N と N 個の正整数 A（2 ≤ N ≤ 2×10⁵、A[i] ≤ 10⁹）。ちょうど一つ取り除いた残りの最大公約数の最大値を出す。",
    "4\n12 18 7 30\n", "6\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<int> a(n, 0), left(n + 1, 0), right(n + 1, 0);
    for (int i = 0; i < n; i++) {
        cin >> a.at(i);
    }
    for (int i = 0; i < n; i++) {
        left.at(i + 1) = gcd(left.at(i), a.at(i));
    }
    for (int i = n - 1; i >= 0; i--) {
        right.at(i) = gcd(a.at(i), right.at(i + 1));
    }

    int ans = 0;
    for (int i = 0; i < n; i++) {
        ans = max(ans, gcd(left.at(i), right.at(i + 1)));
    }
    cout << ans << '\n';

    return 0;
}
""")  # p19


add("a64", "O(N + M log log M)", "O(M)",
    "N と正整数 N 個（1 ≤ N ≤ 10⁶、最大値 M ≤ 10⁶）。どの 2 個を取っても互いに素なら Yes、そうでなければ No と出す。",
    "4\n6 35 11 14\n", "No\n", r"""
int main() {
    int n = 0, m = 1;
    cin >> n;
    // 出現した最大値に合わせて配列を伸ばす
    vector<int> freq(2, 0);
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        if (x > m) {
            m = x;
            freq.resize(m + 1, 0);
        }
        freq.at(x)++;
    }
    vector<bool> marked(m + 1, false);
    for (int p = 2; p <= m; p++) {
        if (!marked.at(p)) {
            int cnt = 0;
            for (int j = p; j <= m; j += p) {
                marked.at(j) = true;
                cnt += freq.at(j); // 同じ数の複数回の出現も数える
            }
            if (cnt >= 2) {
                cout << "No\n";
                return 0;
            }
        }
    }
    cout << "Yes\n";

    return 0;
}
""")  # a64


add("p32", "O(M log log M + N log M)", "O(N + M)",
    "N と N 個の非負整数 A（1 ≤ N ≤ 2×10⁵、最大値 M ≤ 2×10⁵）。積が平方数になる添字の組 i < j を数える。",
    "5\n0 2 8 3 12\n", "6\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<int> a(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> a.at(i);
    }
    int m = *max_element(a.begin(), a.end());
    vector<int> prime(m + 1, 0), freq(m + 1, 0);
    for (int p = 2; p <= m; p++) {
        if (!prime.at(p)) {
            for (int j = p; j <= m; j += p) {
                prime.at(j) = p;
            }
        }
    }
    long long ans = 0, zeros = 0;
    for (int i = 0; i < n; i++) {
        int x = a.at(i);
        if (x == 0) {
            zeros++;
            continue;
        }
        int key = 1;
        while (x > 1) {
            int p = prime.at(x), parity = 0;
            while (x % p == 0) {
                x /= p;
                parity ^= 1;
            }
            if (parity) {
                key *= p;
            }
        }
        ans += freq.at(key);
        freq.at(key)++;
    }
    ans += zeros * (n - zeros) + zeros * (zeros - 1) / 2;
    cout << ans << '\n';

    return 0;
}
""")  # p32


add("p14", "O(N)", "O(N)",
    "N と、異なる整数位置 x を昇順に N 個（1 ≤ N ≤ 2×10⁵、|x[i]| ≤ 10⁹）。順序を保って連続する N 個の整数位置に集める移動距離の最小合計を出す。",
    "4\n1 3 7 8\n", "7\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<long long> a(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> a.at(i);
        a.at(i) -= i; // 移動先が t+i なので、|x[i]-i-t| を足す問題になる
    }
    // 元の間隔が 1 以上なので、i を引いても非減少
    long long median = a.at(n / 2), ans = 0;
    for (int i = 0; i < n; i++) {
        ans += abs(a.at(i) - median);
    }
    cout << ans << '\n';

    return 0;
}
""")  # p14


add("p26", "O(N log N)", "O(N)",
    "N と N 個の整数 A（1 ≤ N ≤ 2×10⁵、|A[i]| ≤ 10⁹）。i < j かつ j−i = A[i]+A[j] となる組数を出す。",
    "4\n1 0 1 2\n", "5\n", r"""
int main() {
    int n = 0;
    cin >> n;
    map<long long, int> cnt;
    long long ans = 0;
    for (int j = 0; j < n; j++) {
        long long a = 0;
        cin >> a;
        if (cnt.contains(j - a)) {
            ans += cnt.at(j - a);
        }
        cnt[j + a]++; // 先に足すと a=0 で自分も数えてしまう
    }
    cout << ans << '\n';

    return 0;
}
""")  # p26


add("p87", "O(NM + M min(N,M) ⌈501/64⌉)", "O(M ⌈501/64⌉ + N)",
    "変数数 N と式数 M（各 1～500）、次に各式を長さ N の 01 列と右辺のビットで与える。1 の列の変数の XOR が右辺になる解を一つ、なければ No と出す。",
    "3 3\n110 1\n011 0\n001 1\n", "011\n", r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<bitset<501>> a(m, bitset<501>(0));
    for (int i = 0; i < m; i++) {
        string s = "";
        int b = 0;
        cin >> s >> b;
        for (int j = 0; j < n; j++) {
            a.at(i).set(j, s.at(j) == '1');
        }
        a.at(i).set(n, b);
    }
    vector<int> pivot;
    for (int j = 0; j < n; j++) {
        int r = (int)pivot.size(), k = r;
        while (k < m && !a.at(k).test(j)) {
            k++;
        }
        if (k == m) {
            continue;
        }
        swap(a.at(r), a.at(k));
        // 列 j に 1 がある他の行から、XOR でこの変数を消す
        for (int i = 0; i < m; i++) {
            if (i != r && a.at(i).test(j)) {
                a.at(i) ^= a.at(r);
            }
        }
        pivot.push_back(j);
    }
    for (int i = (int)pivot.size(); i < m; i++) {
        if (a.at(i).test(n)) {
            cout << "No\n"; // 左辺がすべて 0 なのに右辺が 1
            return 0;
        }
    }
    string x(n, '0'); // 自由変数は 0 にする
    for (int i = 0; i < (int)pivot.size(); i++) {
        if (a.at(i).test(n)) {
            x.at(pivot.at(i)) = '1';
        }
    }
    cout << x << '\n';

    return 0;
}
""")  # p87


add("a71", "O(N + M log M)", "O(N + M log M)",
    "N と正整数を N 個（N と最大値 M は 10⁵ 以下）。交互に一つを真に小さい正の約数へ置換する。動けない側が負け。先手勝ちなら First、後手勝ちなら Second と出す。",
    "3\n4 6 3\n", "First\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<int> a(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> a.at(i);
    }
    int m = *max_element(a.begin(), a.end());
    vector<vector<int>> moves(m + 1, vector<int>());
    for (int d = 1; d <= m; d++) {
        for (int x = 2 * d; x <= m; x += d) {
            moves.at(x).push_back(d);
        }
    }
    vector<int> grundy(m + 1, 0);
    for (int x = 1; x <= m; x++) {
        vector<bool> used(moves.at(x).size() + 1, false);
        for (int j = 0; j < (int)moves.at(x).size(); j++) {
            int d = moves.at(x).at(j);
            if (grundy.at(d) < (int)used.size()) {
                used.at(grundy.at(d)) = true;
            }
        }
        while (used.at(grundy.at(x))) {
            grundy.at(x)++; // 最初の未使用値が mex
        }
    }

    int nim = 0;
    for (int i = 0; i < n; i++) {
        nim ^= grundy.at(a.at(i));
    }
    if (nim != 0) {
        cout << "First\n";
    } else {
        cout << "Second\n";
    }

    return 0;
}
""")  # a71


add("p86", "O((N+1) ⌈(S+1)/64⌉)", "O(⌈(S+1)/64⌉) ワード",
    "N T と N 個の正整数（1 ≤ N ≤ 2000、各値 1～100000、0 ≤ T ≤ S = 100000）。各要素を 0 回か 1 回使って合計を T にできれば Yes、できなければ No と出す。",
    "4 11\n2 4 7 8\n", "Yes\n", r"""
int main() {
    int n = 0, t = 0;
    cin >> n >> t;
    bitset<100001> dp(0);
    dp.set(0);
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        dp |= dp << x; // 使わない場合と、和を x だけ増やす場合を合わせる
        // a と b のどちらかを必ず選ぶなら dp = (dp << a) | (dp << b);
    }
    if (dp.test(t)) {
        cout << "Yes\n";
    } else {
        cout << "No\n";
    }

    return 0;
}
""")  # p86


add("p107", "O(min(r, n−r) + 1)", "O(1)",
    "整数 n r（0 ≤ r ≤ n ≤ 10⁹）。nCr を出す。10¹⁸ を超えるときは −1 と出す。",
    "60 30\n", "118264581564861424\n", r"""
int main() {
    long long n = 0, r = 0;
    cin >> n >> r;
    r = min(r, n - r);
    long long ans = 1;
    for (long long i = 1; i <= r; i++) {
        // 今の値は C(n-r+i, i)。割る前の積だけ 128 ビットに広げる
        __int128 x = (__int128)ans * (n - r + i) / i;
        if (x > 1'000'000'000'000'000'000LL) {
            cout << -1 << '\n'; // 値は減らない
            return 0;
        }
        ans = (long long)x;
    }
    cout << ans << '\n';

    return 0;
}
""")  # p107


add("p106", "O(N log N)", "O(N)",
    "頂点数 N と木の辺 N−1 本を u v w で与える（頂点 1～N、N ≤ 2×10⁵、重み 0～10⁶）。異なる 2 頂点の全ペアで、パス上の最大の辺重みを合計する。",
    "4\n1 2 3\n2 3 1\n2 4 5\n", "22\n", r"""
#include <atcoder/all>

struct Edge {
    int u = 0;
    int v = 0;
    int weight = 0;
};

bool lighter(const Edge& a, const Edge& b) {
    return a.weight < b.weight;
}

int main() {
    int n = 0;
    cin >> n;
    vector<Edge> edges(n - 1, Edge{});
    for (int i = 0; i < n - 1; i++) {
        cin >> edges.at(i).u >> edges.at(i).v >> edges.at(i).weight;
        edges.at(i).u--;
        edges.at(i).v--;
    }
    sort(edges.begin(), edges.end(), lighter);
    atcoder::dsu uf(n);
    long long ans = 0;
    for (int i = 0; i < n - 1; i++) {
        int u = edges.at(i).u;
        int v = edges.at(i).v;
        int w = edges.at(i).weight;
        // 今初めてつながる頂点対の最大辺は、ちょうどこの重み
        ans += 1LL * w * uf.size(u) * uf.size(v);
        uf.merge(u, v);
    }
    cout << ans << '\n';

    return 0;
}
""")  # p106


add("a66", "O(log N + log M)", "O(1)",
    "N S K M R（1 ≤ N,K,M ≤ 10⁹、0 ≤ S < N、0 ≤ R < M）。S+Kx が N の倍数で、かつ x を M で割ると R 余る最小の非負整数 x を出す。解なしは −1。",
    "10 4 4 3 2\n", "14\n", r"""
#include <atcoder/all>

int main() {
    long long n = 0, s = 0, k = 0, m = 0, r = 0;
    cin >> n >> s >> k >> m >> r;
    long long g = gcd(n, k);
    if (s % g) {
        cout << -1 << '\n';
        return 0;
    }
    n /= g;
    k /= g;
    s /= g;
    // 法が 1 なら最初の条件は常に成立
    long long a = 0;
    if (n != 1) {
        a = (n - s) * atcoder::inv_mod(k, n) % n;
    }
    // crt は最小の非負解と周期を返す。周期 0 は解なし
    pair<long long, long long> result = atcoder::crt({a, r}, {n, m});
    long long x = result.first;
    long long period = result.second;
    if (period == 0) {
        cout << -1 << '\n';
    } else {
        cout << x << '\n';
    }

    return 0;
}
""")  # a66


add("a67", "O((A+B)²)", "O((A+B)²)",
    "A B K（1 ≤ A+B ≤ 500、A,B ≥ 0、1 ≤ K ≤ 10¹⁸）。a が A 個、b が B 個の文字列で辞書順 K 番目を出す。存在しなければ −1。",
    "2 2 4\n", "baab\n", r"""
int main() {
    int a = 0, b = 0;
    long long k = 0;
    cin >> a >> b >> k;
    int n = a + b;
    vector<vector<long long>> c(n + 1, vector<long long>(n + 1, 0));
    c.at(0).at(0) = 1;
    for (int i = 1; i <= n; i++) {
        c.at(i).at(0) = 1;
        for (int j = 1; j <= i; j++) {
            c.at(i).at(j) = min(k, c.at(i - 1).at(j - 1) + c.at(i - 1).at(j));
        }
    }
    if (c.at(n).at(a) < k) {
        cout << -1 << '\n';
        return 0;
    }
    while (a + b > 0) {
        long long ways = 0;
        if (a > 0) {
            ways = c.at(a + b - 1).at(a - 1);
        }
        if (k <= ways) {
            cout << 'a';
            a--;
        } else {
            cout << 'b';
            b--;
            k -= ways; // a で始まる全候補を飛ばす
        }
    }
    cout << '\n';

    return 0;
}
""")  # a67


add("p82", "O(M log M)", "O(M)",
    "M（1 ≤ M ≤ 10⁶）。1 ≤ x,y ≤ M を満たす順序付きの組について、GCD がちょうど d になる個数を d = 1,…,M の順に出す。",
    "4\n", "11 3 1 1\n", r"""
int main() {
    int m = 0;
    cin >> m;
    vector<long long> ways(m + 1, 0);
    for (int d = m; d >= 1; d--) {
        long long count = m / d;
        ways.at(d) = count * count;
        for (int j = 2 * d; j <= m; j += d) {
            ways.at(d) -= ways.at(j);
        }
    }
    for (int d = 1; d <= m; d++) {
        if (d > 1) {
            cout << ' ';
        }
        cout << ways.at(d);
    }
    cout << '\n';

    return 0;
}
""")  # p82


add("p84", "O(M)", "O(1)",
    "M と数字 d（1 ≤ M ≤ 10⁷、1 ≤ d ≤ 9）。d だけを並べた正整数が初めて M で割り切れる桁数を出す。存在しなければ −1。",
    "13 7\n", "6\n", r"""
int main() {
    int m = 0, d = 0;
    cin >> m >> d;
    int r = 0;
    // 余りは m 種類。m 回で 0 に戻らなければ別の余りが再登場している
    for (int len = 1; len <= m; len++) {
        r = (10 * r + d) % m;
        if (r == 0) {
            cout << len << '\n';
            return 0;
        }
    }
    cout << -1 << '\n';

    return 0;
}
""")  # p84


add("a65", "O(√N)", "O(1)",
    "正整数 N（N ≤ 10¹²）。i = 1,…,N に対する ⌊N/i⌋ の合計を出す。",
    "10\n", "27\n", r"""
int main() {
    long long n = 0;
    cin >> n;
    long long ans = 0;
    for (long long l = 1; l <= n;) {
        long long q = n / l, r = n / q;
        ans += (r - l + 1) * q; // [l, r] では商が変わらない
        l = r + 1;
    }
    cout << ans << '\n';

    return 0;
}
""")  # a65


add("p102", "O(1)", "O(1)",
    "整数 a b（|a| ≤ 10¹⁸、1 ≤ b ≤ 10¹⁸）。a/b を下に丸めた値と上に丸めた値を順に出す。",
    "-17 5\n", "-4 -3\n", r"""
int main() {
    long long a = 0, b = 0;
    cin >> a >> b;
    long long q = a / b, r = a % b;
    long long floor_q = q - (r < 0);
    long long ceil_q = q + (r > 0);
    cout << floor_q << ' ' << ceil_q << '\n';

    return 0;
}
""")  # p102


add("p83", "O(log A + log B)", "O(1)",
    "非負整数 A と小数第 2 位まで必ず書いた非負数 B（A ≤ 10¹⁸、B ≤ 10⁹）。⌊√(A×B)⌋ を出す。積が 10¹⁸ を超えるときは −1。",
    "27 3.00\n", "9\n", r"""
int main() {
    long long a = 0;
    string s = "";
    cin >> a >> s;
    s.erase(s.end() - 3); // 小数点だけを除くと 100 倍の整数
    long long b100 = stoll(s);
    __int128 product = (__int128)a * b100;
    if (product > (__int128)1'000'000'000'000'000'000LL * 100) {
        cout << -1 << '\n';
        return 0;
    }

    long long ok = 0, ng = 1'000'000'001;
    while (ng - ok > 1) {
        long long mid = (ok + ng) / 2;
        if ((__int128)mid * mid * 100 <= product) {
            ok = mid;
        } else {
            ng = mid;
        }
    }
    cout << ok << '\n';

    return 0;
}
""")  # p83


add("p85", "O(N + P)", "O(N + P)",
    "素数 P と長さ N の数字列 S（P ≤ 10⁶、N ≤ 2×10⁵）。数として P で割り切れる空でない連続部分文字列を数える。先頭の 0 も許す。",
    "3 1203\n", "6\n", r"""
int main() {
    int p = 0;
    string s = "";
    cin >> p >> s;
    int n = (int)s.size();
    long long ans = 0;
    if (p == 2 || p == 5) {
        for (int i = 0; i < n; i++) {
            if ((s.at(i) - '0') % p == 0) {
                ans += i + 1;
            }
        }
    } else {
        vector<int> cnt(p, 0);
        cnt.at(0) = 1; // 空の接尾辞
        int rem = 0, power = 1;
        for (int i = n - 1; i >= 0; i--) {
            rem = (rem + (s.at(i) - '0') * power) % p;
            ans += cnt.at(rem);
            cnt.at(rem)++;
            power = power * 10 % p;
        }
    }
    cout << ans << '\n';

    return 0;
}
""")  # p85


add("p81", "O(N log log N)", "O(N)",
    "正整数 N（N ≤ 10⁶）。N! の正の約数の個数を 1000000007 で割った余りを出す。",
    "6\n", "30\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<bool> composite(n + 1, false);
    long long ans = 1;
    for (int p = 2; p <= n; p++) {
        if (!composite.at(p)) {
            for (int j = 2 * p; j <= n; j += p) {
                composite.at(j) = true;
            }
            int e = 0;
            // p の累乗を掛ける代わりに N の方を繰り返し割る
            for (int q = n / p; q; q /= p) {
                e += q;
            }
            ans = ans * (e + 1) % 1'000'000'007;
        }
    }
    cout << ans << '\n';

    return 0;
}
""")  # p81


add("p5", "O(N(S+1))", "O(N(S+1))",
    "カード数 N と目標 S、次に N 枚の表裏の値 H T（1 ≤ N ≤ 100、0 ≤ S ≤ 10000、各値 1～100）。各カードで片面を選んで和を S にする H/T 列を一つ出す。不可能なら No。",
    "3 10\n2 4\n3 6\n5 8\n", "HHH\n", r"""
int main() {
    int n = 0, s = 0;
    cin >> n >> s;
    vector<int> h(n, 0), t(n, 0);
    vector<vector<bool>> dp(n + 1, vector<bool>(s + 1, false));
    dp.at(0).at(0) = true;
    for (int i = 0; i < n; i++) {
        cin >> h.at(i) >> t.at(i);
        for (int x = 0; x <= s; x++) {
            if (dp.at(i).at(x)) {
                if (x + h.at(i) <= s) {
                    dp.at(i + 1).at(x + h.at(i)) = true;
                }
                if (x + t.at(i) <= s) {
                    dp.at(i + 1).at(x + t.at(i)) = true;
                }
            }
        }
    }
    if (!dp.at(n).at(s)) {
        cout << "No\n";
        return 0;
    }
    string ans(n, 'T');
    for (int i = n - 1; i >= 0; i--) {
        if (s >= h.at(i) && dp.at(i).at(s - h.at(i))) {
            ans.at(i) = 'H';
            s -= h.at(i);
        } else {
            s -= t.at(i);
        }
    }
    cout << ans << '\n';

    return 0;
}
""")  # p5


add("a42", "O(N² 2ᴺ)", "O(N 2ᴺ)",
    "都市数 N と N×N の移動費用表 C（2 ≤ N ≤ 18、0 ≤ C[i][j] ≤ 10⁹）。都市 0 から出発し、他の都市を一度ずつ訪れて都市 0 に戻る最小費用を出す。",
    "3\n0 2 8\n4 0 3\n1 7 0\n", "6\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<vector<int>> cost(n, vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            cin >> cost.at(i).at(j);
        }
    }
    const long long INF = 1LL << 60;
    int all = (1 << n) - 1;
    vector<vector<long long>> dp(1 << n, vector<long long>(n, INF));
    dp.at(1).at(0) = 0; // 訪問済みのビットは、出発点の 0 番だけ
    for (int s = 1; s <= all; s++) {
        for (int u = 0; u < n; u++) {
            if (dp.at(s).at(u) < INF) {
                for (int v = 0; v < n; v++) {
                    if (!(s >> v & 1)) {
                        long long& next = dp.at(s | (1 << v)).at(v);
                        next = min(next, dp.at(s).at(u) + cost.at(u).at(v));
                    }
                }
            }
        }
    }
    long long ans = INF;
    for (int u = 1; u < n; u++) {
        ans = min(ans, dp.at(all).at(u) + cost.at(u).at(0));
    }
    cout << ans << '\n';

    return 0;
}
""")  # a42


add("p22", "O(N)", "O(1)",
    "N K に続いて N 組の整数 a b（1 ≤ N ≤ 2×10⁵、各値と K は 0～10⁹）。各組から一つ選び、隣り合う選択値の差の絶対値を常に K 以下にできれば Yes、できなければ No。",
    "3 2\n1 8\n4 6\n7 3\n", "Yes\n", r"""
int main() {
    int n = 0, k = 0;
    cin >> n >> k;
    array<int, 2> prev = {0, 0};
    cin >> prev.at(0) >> prev.at(1);
    array<bool, 2> ok = {true, true};
    for (int i = 1; i < n; i++) {
        array<int, 2> cur = {0, 0};
        cin >> cur.at(0) >> cur.at(1);
        array<bool, 2> next = {false, false};
        for (int u = 0; u < 2; u++) {
            for (int v = 0; v < 2; v++) {
                if (ok.at(u) && abs(prev.at(u) - cur.at(v)) <= k) {
                    next.at(v) = true;
                }
            }
        }
        prev = cur;
        ok = next;
    }
    if (ok.at(0) || ok.at(1)) {
        cout << "Yes\n";
    } else {
        cout << "No\n";
    }

    return 0;
}
""")  # p22


add("p11", "O(HW)", "O(W)",
    "H W と H×W の整数表（各辺 1～2000、−1 は壁、他は 0～10⁶ の得点）。左上から右か下に進み、右下までの経路数を 998244353 で割った余りと最大得点を出す。両端を含め、到達不能なら 0 −1。",
    "3 3\n1 2 3\n4 -1 5\n6 7 8\n", "2 26\n", r"""
int main() {
    int h = 0, w = 0;
    cin >> h >> w;
    vector<int> ways(w + 1, 0);
    vector<long long> best(w + 1, -1);
    ways.at(1) = 1;
    best.at(1) = 0; // 左上の直上に仮の出発点を置く
    for (int i = 0; i < h; i++) {
        for (int j = 1; j <= w; j++) {
            int x = 0;
            cin >> x;
            long long before = max(best.at(j), best.at(j - 1));
            if (x == -1 || before == -1) {
                ways.at(j) = 0;
                best.at(j) = -1;
            } else {
                // 更新前の j は上、更新済みの j−1 は左
                ways.at(j) = (ways.at(j) + ways.at(j - 1)) % 998244353;
                best.at(j) = before + x;
            }
        }
    }
    cout << ways.at(w) << ' ' << best.at(w) << '\n';

    return 0;
}
""")  # p11


add("p34", "O(S log(S+1))", "O(S)",
    "0 ≤ N ≤ 10¹⁸。f(0)=1、f(n)=f(⌊n/2⌋)+f(⌊n/3⌋) で f(N) を求める。S は出現する引数の種類数で、O((1+log(N+1))²) 以下。",
    "10\n", "9\n", r"""
map<long long, long long> memo = {{0, 1}};

long long solve(long long n) {
    if (memo.contains(n)) {
        return memo.at(n);
    }
    long long ans = solve(n / 2) + solve(n / 3);
    memo[n] = ans;
    return ans;
}

int main() {
    long long n = 0;
    cin >> n;
    cout << solve(n) << '\n';

    return 0;
}
""")  # p34


add("a38", "O(NMK)", "O(K)",
    "N M K（1 ≤ N,M ≤ 100、1 ≤ K ≤ 2500）。1～M が出るサイコロを N 回投げ、合計が K 以下になる出目の列の個数を 998244353 で割った余りで出す。",
    "2 3 4\n", "6\n", r"""
int main() {
    int n = 0, m = 0, k = 0;
    cin >> n >> m >> k;
    const int MOD = 998244353;
    vector<int> dp(k + 1, 0);
    dp.at(0) = 1;
    for (int i = 0; i < n; i++) {
        vector<int> next(k + 1, 0); // 今回は必ず 1 回投げる
        for (int s = 0; s <= k; s++) {
            for (int x = 1; x <= m && s + x <= k; x++) {
                next.at(s + x) = (next.at(s + x) + dp.at(s)) % MOD;
            }
        }
        dp.swap(next);
    }
    cout << accumulate(dp.begin(), dp.end(), 0LL) % MOD << '\n';

    return 0;
}
""")  # a38


add("p18", "O(NM)", "O(N + M)",
    "長さ N の文字列 S と長さ M の文字列 T（英小文字、1 ≤ NM ≤ 10⁷）。S から添字を昇順に選び T を作る方法の個数を 1000000007 で割った余りで出す。",
    "ababa aba\n", "4\n", r"""
int main() {
    string s = "", t = "";
    cin >> s >> t;
    int m = (int)t.size();
    vector<int> dp(m + 1, 0);
    dp.at(0) = 1;
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s.at(i);
        for (int j = m - 1; j >= 0; j--) {
            if (t.at(j) == c) {
                dp.at(j + 1) = (dp.at(j + 1) + dp.at(j)) % 1'000'000'007;
            }
        }
    }
    cout << dp.at(m) << '\n';

    return 0;
}
""")  # p18


add("a39", "O(NM)", "O(M)",
    "N M K（1 ≤ N,M ≤ 3000、0 ≤ K ≤ M）。0～M−1 から N 個並べ、隣接値の差の絶対値が常に K 以上となる列数を 998244353 で割った余りで出す。",
    "3 4 2\n", "10\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int n = 0, m = 0, k = 0;
    cin >> n >> m >> k;
    vector<mint> dp(m, 1);
    for (int i = 1; i < n; i++) {
        vector<mint> sum(m + 1, 0);
        for (int x = 0; x < m; x++) {
            sum.at(x + 1) = sum.at(x) + dp.at(x);
        }
        for (int x = 0; x < m; x++) {
            // K=0 では左右を足すと x が二重になるので分ける
            if (k == 0) {
                dp.at(x) = sum.at(m);
            } else {
                dp.at(x) = sum.at(max(0, x - k + 1)) + sum.at(m) - sum.at(min(m, x + k));
            }
        }
    }
    cout << accumulate(dp.begin(), dp.end(), mint(0)).val() << '\n';

    return 0;
}
""")  # a39


add("a43", "O((K+2)HW + (K+1)² 2ᴷ)", "O(HW + (K+1) 2ᴷ)",
    "H W T と盤面（H,W ≤ 300、T ≤ 10⁸）。S から G へ壁 # を避け上下左右に T 歩以内で移動し、通過できる異なる o の最大数を出す。空きは .、o は K ≤ 17 個。到達不可なら −1。",
    "3 5 6\nS.o.G\n.#.#.\no....\n", "1\n", r"""
int main() {
    int h = 0, w = 0, t = 0;
    cin >> h >> w >> t;
    vector<string> board(h, "");
    vector<pair<int, int>> points;
    for (int i = 0; i < h; i++) {
        cin >> board.at(i);
    }
    const string marks = "oSG";
    for (int index = 0; index < (int)marks.size(); index++) {
        char mark = marks.at(index);
        for (int i = 0; i < h; i++) {
            for (int j = 0; j < w; j++) {
                if (board.at(i).at(j) == mark) {
                    points.push_back({i, j});
                }
            }
        }
    }
    int k = (int)points.size() - 2; // S は k、G は k+1
    const int INF = 1'000'000'000;
    vector<vector<int>> dist(k + 2, vector<int>(k + 2, 0));
    for (int from = 0; from < k + 2; from++) {
        vector<vector<int>> d(h, vector<int>(w, INF));
        queue<pair<int, int>> q;
        int si = points.at(from).first;
        int sj = points.at(from).second;
        d.at(si).at(sj) = 0;
        q.push(points.at(from));
        while (!q.empty()) {
            int i = q.front().first;
            int j = q.front().second;
            q.pop();
            const array<int, 5> step = {0, 1, 0, -1, 0};
            for (int r = 0; r < 4; r++) {
                int x = i + step.at(r), y = j + step.at(r + 1);
                if (x < 0 || x >= h || y < 0 || y >= w) {
                    continue;
                }
                if (board.at(x).at(y) == '#' || d.at(x).at(y) != INF) {
                    continue;
                }
                d.at(x).at(y) = d.at(i).at(j) + 1;
                q.push({x, y});
            }
        }
        for (int j = 0; j < k + 2; j++) {
            int x = points.at(j).first;
            int y = points.at(j).second;
            dist.at(from).at(j) = d.at(x).at(y);
        }
    }

    int ans = -1;
    // s の各ビットは、回収済みの地点を表す
    vector<vector<int>> dp(1 << k, vector<int>(k + 1, INF));
    dp.at(0).at(k) = 0;
    for (int s = 0; s < (1 << k); s++) {
        for (int i = 0; i <= k; i++) {
            if (dp.at(s).at(i) <= t) {
                if (dp.at(s).at(i) + dist.at(i).at(k + 1) <= t) {
                    ans = max(ans, popcount((unsigned)s));
                }
                for (int j = 0; j < k; j++) {
                    if (!(s >> j & 1)) {
                        int& next = dp.at(s | (1 << j)).at(j);
                        next = min(next, dp.at(s).at(i) + dist.at(i).at(j));
                    }
                }
            }
        }
    }
    cout << ans << '\n';

    return 0;
}
""")  # a43


add("p55", "O(N log N)", "O(N)",
    "N と各頂点の値、木の N−1 辺 u v（頂点 0～N−1、N ≤ 2×10⁵、|値| ≤ 10⁹）。根 0 から各頂点までの狭義 LIS 長を出す。次に 0 から N−1 へのパスで、いずれかの LIS に入れる頂点をパス順に出す。",
    "5\n1 5 2 7 3\n0 1\n1 2\n1 3\n2 4\n", "1 2 2 3 3\n0 2 4\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<int> a(n, 0), parent(n, -1), len(n, 0), ending(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> a.at(i);
    }
    vector<vector<int>> g(n, vector<int>());
    for (int i = 1; i < n; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
    }

    // 入る時に tails を更新し、帰る時に以前の値を戻す
    const int INF = 2'000'000'000;
    vector<int> tails(n, INF);
    int longest = 0;

    struct Event {
        int v = 0;
        int pos = -1;
        int old = 0;
        int before = 0;
    };

    vector<Event> st = {{0, -1, 0, 0}};
    while (!st.empty()) {
        Event event = st.back();
        int v = event.v;
        int pos = event.pos;
        st.pop_back();
        if (pos != -1) {
            tails.at(pos) = event.old;
            longest = event.before;
            continue;
        }
        int p = lower_bound(tails.begin(), tails.end(), a.at(v)) - tails.begin();
        st.push_back({v, p, tails.at(p), longest});
        tails.at(p) = a.at(v);
        ending.at(v) = p + 1;
        longest = max(longest, p + 1);
        len.at(v) = longest;
        for (int j = 0; j < (int)g.at(v).size(); j++) {
            int u = g.at(v).at(j);
            if (u == parent.at(v)) {
                continue;
            }
            parent.at(u) = v;
            st.push_back({u, -1, 0, 0});
        }
    }
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            cout << ' ';
        }
        cout << len.at(i);
    }
    cout << '\n';

    // 逆順に符号反転して、v を先頭とする最長長を計算する
    vector<int> rev, chosen;
    for (int v = n - 1; v != -1; v = parent.at(v)) {
        int p = lower_bound(rev.begin(), rev.end(), -a.at(v)) - rev.begin();
        if (p == (int)rev.size()) {
            rev.push_back(-a.at(v));
        } else {
            rev.at(p) = -a.at(v);
        }
        if (ending.at(v) + (p + 1) - 1 == len.at(n - 1)) {
            chosen.push_back(v);
        }
    }
    reverse(chosen.begin(), chosen.end());
    for (int i = 0; i < (int)chosen.size(); i++) {
        if (i > 0) {
            cout << ' ';
        }
        cout << chosen.at(i);
    }
    cout << '\n';

    return 0;
}
""")  # p55


add("a44", "O(N 2ᴺ)", "O(2ᴺ + N²)",
    "N と N×N の対称な重み表（N ≤ 20、各重みの絶対値 ≤ 10⁹）。各頂点を高々一度だけ使い、いくつかのペアを選んだ重みの最大合計を出す。",
    "3\n0 3 7\n3 0 4\n7 4 0\n", "7\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<vector<int>> w(n, vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            cin >> w.at(i).at(j);
        }
    }
    int all = (1 << n) - 1;
    vector<long long> dp(1 << n, -(1LL << 60));
    dp.at(0) = 0;
    for (int s = 0; s < all; s++) {
        // 未処理の集合を作り、最下位の 1 の位置を得る
        int i = countr_zero((unsigned)(all ^ s));
        int skip = s | (1 << i);
        dp.at(skip) = max(dp.at(skip), dp.at(s)); // i を使わない
        for (int j = i + 1; j < n; j++) {
            if (!(s >> j & 1)) {
                int next = skip | (1 << j);
                dp.at(next) = max(dp.at(next), dp.at(s) + w.at(i).at(j));
            }
        }
    }
    cout << dp.at(all) << '\n';

    return 0;
}
""")  # a44


add("p51", "O(HW)", "O(HW)",
    "H W と半角の + と - で作った盤面（1 ≤ H,W ≤ 2000）。左上から交互に右か下へ 1 マス動かし、移動先に応じて手番の人に +1 点か −1 点。右下で終了し、最善時の先手得点−後手得点を出す。",
    "2 3\n+-+\n++-\n", "-1\n", r"""
int score(int x, int y, const vector<string>& board, const vector<vector<int>>& dp) {
    int point = -1;
    if (board.at(x).at(y) == '+') {
        point = 1;
    }
    // 次の手番は相手なので、得点差の符号が逆になる
    return point - dp.at(x).at(y);
}

int main() {
    int h = 0, w = 0;
    cin >> h >> w;
    vector<string> board(h, "");
    for (int i = 0; i < h; i++) {
        cin >> board.at(i);
    }
    vector<vector<int>> dp(h, vector<int>(w, 0));
    for (int i = h - 1; i >= 0; i--) {
        for (int j = w - 1; j >= 0; j--) {
            if (i == h - 1 && j == w - 1) {
                continue;
            }
            int best = -1'000'000'000;
            if (i + 1 < h) {
                best = max(best, score(i + 1, j, board, dp));
            }
            if (j + 1 < w) {
                best = max(best, score(i, j + 1, board, dp));
            }
            dp.at(i).at(j) = best;
        }
    }
    cout << dp.at(0).at(0) << '\n';

    return 0;
}
""")  # p51


add("a45", "O(N K 2ᴷ)", "O(K 2ᴷ + N)",
    "文字種数 K と長さ N の文字列 S（1 ≤ K ≤ 10、N ≤ 1000、A から始まる K 種類）。同じ文字が必ず一まとまりになる空でない部分列を添字で区別し、個数を 998244353 で割った余りで出す。",
    "2 ABA\n", "6\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int k = 0;
    string s = "";
    cin >> k >> s;
    vector<vector<mint>> dp(1 << k, vector<mint>(k, 0));
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s.at(i);
        int x = c - 'A'; // x 番目のビットは種類 x の使用済みフラグ
        vector<vector<mint>> next = dp; // この文字を使わない
        next.at(1 << x).at(x) += 1; // ここから部分列を始める
        for (int mask = 1; mask < (1 << k); mask++) {
            for (int last = 0; last < k; last++) {
                if (x == last || !(mask >> x & 1)) {
                    next.at(mask | (1 << x)).at(x) += dp.at(mask).at(last);
                }
            }
        }
        dp.swap(next);
    }
    mint ans = 0;
    for (int mask = 1; mask < (1 << k); mask++) {
        for (int last = 0; last < k; last++) {
            ans += dp.at(mask).at(last);
        }
    }
    cout << ans.val() << '\n';

    return 0;
}
""")  # a45


add("p98", "O(M + N log M)", "O(M)",
    "N K M と N 個の値（1 ≤ N,M ≤ 5×10⁵、0 ≤ K ≤ M、値は 0～M）。隣り合う値の差の絶対値が K 以下になる最長部分列の長さを出す。",
    "6 2 10\n1 4 3 6 5 8\n", "3\n", r"""
#include <atcoder/all>

int op(int a, int b) {
    return max(a, b);
}

int e() {
    return 0;
}

int main() {
    int n = 0, k = 0, m = 0;
    cin >> n >> k >> m;
    atcoder::segtree<int, op, e> seg(m + 1);
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        int l = max(0, x - k), r = min(m, x + k);
        int best = seg.prod(l, r + 1); // x 自身も候補なので更新前に読む
        seg.set(x, best + 1);
    }
    cout << seg.all_prod() << '\n';

    return 0;
}
""")  # p98


add("a40", "O(N)", "O(N)",
    "N と円周順の N 個の費用（2 ≤ N ≤ 2×10⁵、各費用 0～10⁹）。隣り合うどの 2 点も少なくとも片方を選ぶようにしたとき、選んだ点の費用の最小合計を出す。",
    "5\n2 7 3 1 4\n", "6\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<long long> a(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> a.at(i);
    }
    const long long INF = 1LL << 60;
    long long ans = INF;
    for (int first = 0; first < 2; first++) {
        long long skip = 0;
        long long take = INF;
        if (first == 1) {
            skip = INF;
            take = a.at(0);
        }
        for (int i = 1; i < n; i++) {
            long long next_skip = take;
            long long next_take = min(skip, take) + a.at(i);
            skip = next_skip;
            take = next_take;
        }
        // 先頭を選んでいなければ末尾は必須
        ans = min(ans, take);
        if (first == 1) {
            ans = min(ans, skip);
        }
    }
    cout << ans << '\n';

    return 0;
}
""")  # a40


add("a46", "O(N³ + M)", "O(N²)",
    "N M の後に、組んでよい M 組の番号を与える（N ≤ 200）。0～2N−1 の順で並ぶ人から、隣り合う許可ペアを順に消す。全員を消せる操作列数を 998244353 で割った余りで出す。",
    "2 3\n0 1\n2 3\n0 3\n", "2\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<bool>> ok(2 * n, vector<bool>(2 * n, false));
    for (int i = 0; i < m; i++) {
        int a = 0, b = 0;
        cin >> a >> b;
        ok.at(a).at(b) = true;
        ok.at(b).at(a) = true;
    }
    vector<vector<mint>> c(n + 1, vector<mint>(n + 1, 0));
    c.at(0).at(0) = 1;
    for (int i = 1; i <= n; i++) {
        c.at(i).at(0) = 1;
        for (int j = 1; j <= i; j++) {
            c.at(i).at(j) = c.at(i - 1).at(j - 1) + c.at(i - 1).at(j);
        }
    }

    vector<vector<mint>> dp(2 * n + 1, vector<mint>(2 * n + 1, 0));
    for (int i = 0; i <= 2 * n; i++) {
        dp.at(i).at(i) = 1;
    }
    for (int len = 2; len <= 2 * n; len += 2) {
        for (int l = 0; l + len <= 2 * n; l++) {
            int r = l + len;
            for (int j = l + 1; j < r; j += 2) {
                if (ok.at(l).at(j)) {
                    // [l,j] では内側を消してから l,j を消す。右側との交ぜ方は自由
                    int left = (j - l + 1) / 2;
                    dp.at(l).at(r) +=
                        dp.at(l + 1).at(j) * dp.at(j + 1).at(r) * c.at(len / 2).at(left);
                }
            }
        }
    }
    cout << dp.at(0).at(2 * n).val() << '\n';

    return 0;
}
""")  # a46


add("p54", "O(NW)", "O(NW)",
    "品物数 N と容量 W、続いて N 組の重さと価値（1 ≤ N,W ≤ 2000、重さ 1～W、価値 0～10⁹）。各品物を高々一つ使い、i 番目だけ使用禁止のときの最大価値を i の順に出す。",
    "3 5\n2 4\n3 6\n4 9\n", "9 9 10\n", r"""
int main() {
    int n = 0, W = 0;
    cin >> n >> W;
    vector<int> w(n, 0), v(n, 0);
    vector<vector<long long>> left(n + 1, vector<long long>(W + 1, 0));
    for (int i = 0; i < n; i++) {
        cin >> w.at(i) >> v.at(i);
        left.at(i + 1) = left.at(i);
        for (int c = w.at(i); c <= W; c++) {
            left.at(i + 1).at(c) = max(left.at(i).at(c), left.at(i).at(c - w.at(i)) + v.at(i));
        }
    }

    vector<long long> right(W + 1, 0), ans(n, 0);
    for (int i = n - 1; i >= 0; i--) {
        // right にはまだ i を入れない
        for (int c = 0; c <= W; c++) {
            ans.at(i) = max(ans.at(i), left.at(i).at(c) + right.at(W - c));
        }
        for (int c = W; c >= w.at(i); c--) {
            right.at(c) = max(right.at(c), right.at(c - w.at(i)) + v.at(i));
        }
    }
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            cout << ' ';
        }
        cout << ans.at(i);
    }
    cout << '\n';

    return 0;
}
""")  # p54


add("a41", "O(K+1)", "O(1)",
    "H W K と、開始位置・目標位置の行と列（各 1 始まり、2 ≤ H,W ≤ 10⁹、0 ≤ K ≤ 10⁶）。毎回同じ行か列の別マスに動く。ちょうど K 手で着く方法の数を 998244353 で割った余りで出す。",
    "3 4 2\n1 1 2 3\n", "2\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int h = 0, w = 0, k = 0, r = 0, c = 0, x = 0, y = 0;
    cin >> h >> w >> k >> r >> c >> x >> y;
    mint goal = r == x && c == y;
    mint row = r == x && c != y; // 行だけ一致
    mint col = r != x && c == y; // 列だけ一致
    mint other = r != x && c != y;
    for (int i = 0; i < k; i++) {
        mint ng = row + col;
        mint nr = goal * (w - 1) + row * (w - 2) + other;
        mint nc = goal * (h - 1) + col * (h - 2) + other;
        mint no = row * (h - 1) + col * (w - 1) + other * (h + w - 4);
        goal = ng;
        row = nr;
        col = nc;
        other = no;
    }
    cout << goal.val() << '\n';

    return 0;
}
""")  # a41


add("p109", "O(10D(K+1))", "O(D + K)",
    "D 桁の上限 N と K（1 ≤ N < 10¹⁸、0 ≤ K ≤ D）。1～N で、0 以外の桁がちょうど K 個の整数を数える。",
    "100 1\n", "19\n", r"""
int main() {
    string n = "";
    int k = 0;
    cin >> n >> k;
    // dp[個数][すでに上限より小さいか]。先頭の 0 も通常の 0 も増分なし
    vector<array<long long, 2>> dp(k + 1, array<long long, 2>{0, 0});
    dp.at(0).at(0) = 1;
    for (int i = 0; i < (int)n.size(); i++) {
        char c = n.at(i);
        vector<array<long long, 2>> next(k + 1, array<long long, 2>{0, 0});
        for (int j = 0; j <= k; j++) {
            for (int less = 0; less < 2; less++) {
                int hi = c - '0';
                if (less == 1) {
                    hi = 9;
                }
                for (int x = 0; x <= hi; x++) {
                    int count = j + (x != 0);
                    if (count <= k) {
                        next.at(count).at(less || x < hi) += dp.at(j).at(less);
                    }
                }
            }
        }
        dp.swap(next);
    }
    cout << dp.at(k).at(0) + dp.at(k).at(1) - (k == 0) << '\n'; // 0 自体は除外

    return 0;
}
""")  # p109


add("a37", "O(T + N)", "O(T)",
    "最終時刻 T、イベント数 N と N 組の時刻・位置・得点（1 ≤ 時刻 ≤ T ≤ 2×10⁵、位置 0～4、得点 0～10⁹、N ≤ 2×10⁵）。時刻 0 に位置 0 を出発し、毎秒 ±1 移動か待機で得る最大合計を出す。",
    "4 4\n1 4 100\n1 1 5\n3 0 4\n4 1 8\n", "17\n", r"""
int main() {
    int t = 0, n = 0;
    cin >> t >> n;
    vector<array<long long, 5>> reward(t + 1, array<long long, 5>{0, 0, 0, 0, 0});
    for (int i = 0; i < n; i++) {
        int time = 0, x = 0, value = 0;
        cin >> time >> x >> value;
        reward.at(time).at(x) += value;
    }

    array<long long, 5> dp = {0, -1, -1, -1, -1};
    for (int i = 1; i <= t; i++) {
        array<long long, 5> next = dp;
        for (int x = 0; x < 5; x++) {
            if (x > 0) {
                next.at(x) = max(next.at(x), dp.at(x - 1));
            }
            if (x < 4) {
                next.at(x) = max(next.at(x), dp.at(x + 1));
            }
            if (next.at(x) != -1) {
                next.at(x) += reward.at(i).at(x);
            }
        }
        dp = next;
    }
    cout << *max_element(dp.begin(), dp.end()) << '\n';

    return 0;
}
""")  # a37


add("a48", "O(S log(S+1))", "O(S)",
    "N A X Y（0 ≤ N ≤ 10¹⁶、2 ≤ A ≤ 6、1 ≤ X,Y ≤ 10⁹）。費用 X で A、または費用 Y で公平な 6 面サイコロの出目で割り、商を切り捨てる。0 にする最小期待費用を出す。S は訪れる整数の種類数。",
    "3 2 10 1\n", "1.6800000000\n", r"""
map<long long, long double> memo = {{0, 0}};
int a = 0, x = 0, y = 0;

long double solve(long long n) {
    if (memo.contains(n)) {
        return memo.at(n);
    }
    long double fixed_cost = x + solve(n / a);
    // E = Y + (E + Σ solve(n/d)) / 6 を E について解く
    long double dice_cost = 6.0L * y;
    for (int d = 2; d <= 6; d++) {
        dice_cost += solve(n / d);
    }
    long double ans = min(fixed_cost, dice_cost / 5);
    memo[n] = ans;
    return ans;
}

int main() {
    long long n = 0;
    cin >> n >> a >> x >> y;
    cout << fixed << setprecision(10) << solve(n) << '\n';

    return 0;
}
""")  # a48


add("p50", "O(N)", "O(N)",
    "N と N−1 本の木の辺 u v（頂点番号 0～N−1、N ≤ 2×10⁵）。隣り合う頂点を同時に選ばない頂点集合の数を、空集合も含め 1000000007 で割った余りで出す。",
    "4\n0 1\n0 2\n0 3\n", "9\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<vector<int>> g(n, vector<int>());
    for (int i = 1; i < n; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
    }
    vector<int> parent(n, -1), order = {0};
    for (int i = 0; i < n; i++) {
        int v = order.at(i);
        for (int j = 0; j < (int)g.at(v).size(); j++) {
            int u = g.at(v).at(j);
            if (u == parent.at(v)) {
                continue;
            }
            parent.at(u) = v;
            order.push_back(u);
        }
    }

    const long long MOD = 1'000'000'007;
    vector<long long> skip(n, 1), take(n, 1);
    for (int i = n - 1; i > 0; i--) {
        int v = order.at(i), p = parent.at(v);
        skip.at(p) = skip.at(p) * (skip.at(v) + take.at(v)) % MOD;
        take.at(p) = take.at(p) * skip.at(v) % MOD; // 親を選べば子は選べない
    }
    cout << (skip.at(0) + take.at(0)) % MOD << '\n';

    return 0;
}
""")  # p50


add("a47", "O(10D(K+1))", "O(D + K)",
    "D 桁の正整数 N と K（N < 10¹⁸、0 ≤ K ≤ 10⁴）。1～N で各桁の積が K 以下の整数を数える。例えば 90 は途中で積が 9 になっても最後は 0 になる。",
    "25 2\n", "7\n", r"""
int main() {
    string n = "";
    int k = 0;
    cin >> n >> k;
    // 0～k は実際の積、k+1 は超過、k+2 はまだ非ゼロの桁を置いていない
    int start = k + 2;
    vector<array<long long, 2>> dp(k + 3, array<long long, 2>{0, 0});
    dp.at(start).at(0) = 1;
    for (int i = 0; i < (int)n.size(); i++) {
        char c = n.at(i);
        vector<array<long long, 2>> next(k + 3, array<long long, 2>{0, 0});
        for (int p = 0; p <= start; p++) {
            for (int less = 0; less < 2; less++) {
                int hi = c - '0';
                if (less == 1) {
                    hi = 9;
                }
                for (int d = 0; d <= hi; d++) {
                    int q = 0;
                    if (p == start && d == 0) {
                        q = start;
                    } else if (p == start) {
                        q = min(k + 1, d);
                    } else {
                        q = min(k + 1, p * d);
                    }
                    next.at(q).at(less || d < hi) += dp.at(p).at(less);
                }
            }
        }
        dp.swap(next);
    }
    long long ans = 0;
    for (int p = 0; p <= k; p++) {
        ans += dp.at(p).at(0) + dp.at(p).at(1);
    }
    cout << ans << '\n';

    return 0;
}
""")  # a47


add("p56", "O((N+K) 2ᴷ)", "O(N + 2ᴷ)",
    "N K と A、B、? からなる長さ N の文字列（1 ≤ K ≤ 10、K ≤ N ≤ 1000）。? を A か B に替え、長さ K の回文を連続部分文字列に含まない方法の数を 998244353 で割った余りで出す。",
    "4 3 ????\n", "4\n", r"""
int main() {
    int n = 0, k = 0;
    string s = "";
    cin >> n >> k >> s;
    int size = 1 << (k - 1);
    vector<bool> palindrome(1 << k, true);
    for (int mask = 0; mask < (1 << k); mask++) {
        for (int j = 0; j < k / 2; j++) {
            int left = mask >> (k - 1 - j) & 1;
            int right = mask >> j & 1;
            if (left != right) {
                palindrome.at(mask) = false;
            }
        }
    }
    const int MOD = 998244353;
    vector<int> dp(size, 0);
    dp.at(0) = 1;
    for (int i = 0; i < n; i++) {
        vector<int> next(size, 0);
        for (int m = 0; m < size; m++) {
            for (int b = 0; b < 2; b++) {
                if (s.at(i) != '?' && s.at(i) != 'A' + b) {
                    continue;
                }
                int last = 2 * m + b;
                if (i + 1 >= k && palindrome.at(last)) {
                    continue;
                }
                int to = last & (size - 1); // 直近 K−1 文字だけ残す
                next.at(to) = (next.at(to) + dp.at(m)) % MOD;
            }
        }
        dp.swap(next);
    }
    cout << accumulate(dp.begin(), dp.end(), 0LL) % MOD << '\n';

    return 0;
}
""")  # p56


add("p57", "O(N + log P)", "O(N)",
    "N K と玉 N 個の色番号（1～N、1 ≤ K ≤ N ≤ 2×10⁵）。一様に K 個を重複なしで選んだときの色数の期待値を、法 P = 998244353 上の値で出す。分母は逆元で割る。",
    "4 2\n1 1 2 3\n", "831870296\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

mint choose(int m, int k, const vector<mint>& f, const vector<mint>& inv) {
    if (m < k) {
        return 0;
    }
    return f.at(m) * inv.at(k) * inv.at(m - k);
}

int main() {
    int n = 0, k = 0;
    cin >> n >> k;
    vector<int> count(n + 1, 0);
    for (int i = 0; i < n; i++) {
        int color = 0;
        cin >> color;
        count.at(color)++;
    }
    vector<mint> f(n + 1, 1), inv(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        f.at(i) = f.at(i - 1) * i;
    }
    inv.at(n) = f.at(n).inv(); // n! の逆元から小さい階乗の逆元を順に作る
    for (int i = n; i > 0; i--) {
        inv.at(i - 1) = inv.at(i) * i;
    }

    mint total = choose(n, k, f, inv), sum = 0;
    for (int color = 1; color <= n; color++) {
        int c = count.at(color);
        if (c == 0) {
            continue;
        }
        sum += total - choose(n - c, k, f, inv); // この色を少なくとも 1 個含む選び方
    }
    cout << (sum / total).val() << '\n';

    return 0;
}
""")  # p57


add("p49", "O(NM)", "O(NM)",
    "長さ N、M の英小文字列を 2 本与える（各 1～2000）。挿入・削除・置換の最小回数と、同じ部分列を作る添字の組数を順に出す。組数は空列を含め、1000000007 で割った余り。",
    "aba aa\n", "1 6\n", r"""
int main() {
    string a = "", b = "";
    cin >> a >> b;
    int n = (int)a.size(), m = (int)b.size();
    const long long MOD = 1'000'000'007;
    vector<vector<int>> dist(n + 1, vector<int>(m + 1, 0));
    vector<vector<long long>> ways(n + 1, vector<long long>(m + 1, 1)); // 片方が空なら空列だけ
    for (int i = 0; i <= n; i++) {
        dist.at(i).at(0) = i;
    }
    for (int j = 0; j <= m; j++) {
        dist.at(0).at(j) = j;
    }
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            bool same = a.at(i - 1) == b.at(j - 1);
            dist.at(i).at(j) = min({dist.at(i - 1).at(j) + 1, dist.at(i).at(j - 1) + 1,
                                    dist.at(i - 1).at(j - 1) + !same});

            long long x = ways.at(i - 1).at(j) + ways.at(i).at(j - 1) - ways.at(i - 1).at(j - 1);
            if (same) {
                x += ways.at(i - 1).at(j - 1); // 両方の末尾を使う組
            }
            ways.at(i).at(j) = (x + MOD) % MOD;
        }
    }
    cout << dist.at(n).at(m) << ' ' << ways.at(n).at(m) << '\n';

    return 0;
}
""")  # p49


add("a49", "O(M³ log(N+2))", "O(M²)",
    "長さ N と、a と b だけからなる長さ M の禁止語（0 ≤ N ≤ 10¹⁸、1 ≤ M ≤ 50）。禁止語を連続部分文字列として含まない長さ N の a,b 列の個数を 998244353 で割った余りで出す。",
    "5 aa\n", "13\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;
using Matrix = vector<vector<mint>>;

Matrix multiply(const Matrix& a, const Matrix& b) {
    int m = (int)a.size();
    Matrix c(m, vector<mint>(m, 0));
    for (int i = 0; i < m; i++) {
        for (int k = 0; k < m; k++) {
            for (int j = 0; j < m; j++) {
                c.at(i).at(j) += a.at(i).at(k) * b.at(k).at(j);
            }
        }
    }
    return c;
}

int main() {
    long long n = 0;
    string word = "";
    cin >> n >> word;
    int m = (int)word.size();
    Matrix step(m, vector<mint>(m, 0)), result(m, vector<mint>(m, 0));
    for (int i = 0; i < m; i++) {
        result.at(i).at(i) = 1;
        for (int j = 0; j < 2; j++) {
            char c = 'a' + j;
            // 現在の末尾が禁止語の先頭 i 文字に一致。1 文字加えた後を調べる
            string s = word.substr(0, i) + c;
            int next = i + 1;
            while (!s.ends_with(word.substr(0, next))) {
                next--;
            }
            if (next < m) {
                step.at(i).at(next) += 1;
            }
        }
    }
    // 下位ビットから、必要な長さの遷移だけを結果に掛ける
    while (n > 0) {
        if (n & 1) {
            result = multiply(result, step);
        }
        step = multiply(step, step);
        n >>= 1;
    }
    cout << accumulate(result.at(0).begin(), result.at(0).end(), mint(0)).val() << '\n';

    return 0;
}
""")  # a49


add("p104", "O(QK)", "O(K)",
    "Q K と Q 個の操作 + x（追加）または - x（存在するものを一つ削除）。1 ≤ Q,K ≤ 5000、1 ≤ x ≤ 5000。空から始め、毎回合計 K を作る部分集合の個数を 998244353 で割った余りで出す。同じ値も区別する。",
    "5 5\n+ 2\n+ 3\n+ 3\n- 2\n+ 5\n", "0\n1\n2\n0\n1\n", r"""
int main() {
    int q = 0, k = 0;
    cin >> q >> k;
    const int MOD = 998244353;
    vector<int> dp(k + 1, 0);
    dp.at(0) = 1;
    for (int qi = 0; qi < q; qi++) {
        char op = '\0';
        int x = 0;
        cin >> op >> x;
        if (op == '+') {
            for (int s = k; s >= x; s--) {
                dp.at(s) = (dp.at(s) + dp.at(s - x)) % MOD;
            }
        } else {
            // 小さい和から、既に x を取り除いた後の個数を引く
            for (int s = x; s <= k; s++) {
                dp.at(s) = (dp.at(s) - dp.at(s - x) + MOD) % MOD;
            }
        }
        cout << dp.at(k) << '\n';
    }

    return 0;
}
""")  # p104


add("p53", "O(NK (P+1)ᴷ)", "O((P+1)ᴷ + K)",
    "品物数 N、能力数 K、目標 P、選択上限 L と、各品物の K 個の増分（1 ≤ N ≤ 100、1 ≤ K,P ≤ 5、0 ≤ L ≤ N、増分 0～P）。初期値は全て 0。各品物を一度まで、計 L 個以下で全能力を P 以上にする最小個数を出す。不可能なら −1。",
    "4 2 3 2\n2 1\n1 3\n0 1\n3 0\n", "2\n", r"""
int main() {
    int n = 0, k = 0, p = 0, limit = 0;
    cin >> n >> k >> p >> limit;
    int base = p + 1, size = 1;
    for (int j = 0; j < k; j++) {
        size *= base;
    }
    vector<int> dp(size, n + 1);
    dp.at(0) = 0;
    for (int i = 0; i < n; i++) {
        vector<int> a(k, 0);
        for (int j = 0; j < k; j++) {
            cin >> a.at(j);
        }
        vector<int> next = dp;
        for (int s = 0; s < size; s++) {
            if (dp.at(s) < limit) {
                int to = 0, unit = 1;
                for (int j = 0; j < k; j++) {
                    int x = a.at(j);
                    int digit = s / unit % base;
                    to += min(p, digit + x) * unit;
                    unit *= base;
                }
                next.at(to) = min(next.at(to), dp.at(s) + 1);
            }
        }
        dp.swap(next);
    }
    // 全桁が P の状態は size−1
    if (dp.back() <= limit) {
        cout << dp.back() << '\n';
    } else {
        cout << -1 << '\n';
    }

    return 0;
}
""")  # p53


add("p52", "O(N + M)", "O(N + M)",
    "N M と M 本の有向辺 u v（頂点 0～N−1、N,M ≤ 2×10⁵）。二人が交互に 1 辺進め、動けなければ負け。無限に続けば引き分け。開始頂点の番号順に、先手の勝ちを W、負けを L、引き分けを D として連結して出す。",
    "5 4\n0 1\n1 2\n3 4\n4 3\n", "LWLDD\n", r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<int>> rev(n, vector<int>());
    vector<int> remaining(n, 0);
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        rev.at(v).push_back(u);
        remaining.at(u)++;
    }
    string state(n, 'D');
    queue<int> q;
    for (int v = 0; v < n; v++) {
        if (!remaining.at(v)) {
            state.at(v) = 'L';
            q.push(v);
        }
    }
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        for (int i = 0; i < (int)rev.at(v).size(); i++) {
            int u = rev.at(v).at(i);
            if (state.at(u) != 'D') {
                continue;
            }
            if (state.at(v) == 'L') {
                state.at(u) = 'W';
            } else {
                remaining.at(u)--;
                if (remaining.at(u) != 0) {
                    continue;
                }
                state.at(u) = 'L';
            }
            q.push(u);
        }
    }
    cout << state << '\n';

    return 0;
}
""")  # p52


add("p58", "O(3ᴺ + M)", "O(2ᴺ + N)",
    "N M と無向辺 M 本を与える（頂点 0～N−1、1 ≤ N ≤ 16）。同じ組のどの 2 頂点も直接つながるように全頂点を分ける。必要な組の最小数を出す。",
    "5 5\n0 1\n0 2\n1 2\n2 3\n3 4\n", "2\n", r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<int> adj(n, 0);
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        adj.at(u) |= 1 << v;
        adj.at(v) |= 1 << u;
    }

    vector<bool> clique(1 << n, false);
    vector<int> dp(1 << n, n);
    clique.at(0) = true;
    dp.at(0) = 0;
    for (int s = 1; s < (1 << n); s++) {
        // 最下位の 1 を含む組に限定して、同じ分割の重複を防ぐ
        int v = countr_zero((unsigned)s);
        int rest = s ^ (1 << v);
        clique.at(s) = clique.at(rest) && (adj.at(v) & rest) == rest;

        // v を含む最初の組だけ決め、残りを既に計算した最適値に任せる
        for (int t = rest;; t = (t - 1) & rest) {
            int group = t | (1 << v);
            if (clique.at(group)) {
                dp.at(s) = min(dp.at(s), 1 + dp.at(s ^ group));
            }
            if (t == 0) {
                break;
            }
        }
    }
    cout << dp.back() << '\n';

    return 0;
}
""")  # p58
