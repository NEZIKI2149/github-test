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

int main() {
    int M, Q;
    cin >> M >> Q;
    vector<mint> fact(M + 1, 1), invfact(M + 1);
    for (int i = 1; i <= M; ++i) fact[i] = fact[i - 1] * i;
    invfact[M] = fact[M].inv();
    for (int i = M; i > 0; --i) invfact[i - 1] = invfact[i] * i;

    auto C = [&](int n, int r) -> mint {
        if (r < 0 || r > n) return 0;
        return fact[n] * invfact[r] * invfact[n - r];
    };
    while (Q--) {
        int n, r;
        cin >> n >> r;
        // n 種類から重複ありで r 個選ぶときは、仕切りが n−1 個。
        cout << C(n, r).val() << ' ' << C(n + r - 1, r).val() << '\n';
    }
}
""")  # p3


add("a69", "O(30N)", "O(30)",
    "N と N 個の整数 A（1 ≤ N ≤ 10⁵、0 ≤ A[i] < 2³⁰）。長さ 2 以上の全連続区間について XOR の総和を出す。",
    "3\n1 2 3\n", "4\n", r"""
int main() {
    int n;
    cin >> n;
    ll ones[30] = {}, ans = 0;
    int prefix = 0;
    for (int i = 0; i < n; ++i) {
        int a;
        cin >> a;
        prefix ^= a;
        for (int b = 0; b < 30; ++b) ones[b] += prefix >> b & 1;
        ans -= a;  // 最後に足す総和から長さ 1 の寄与を除いておく
    }
    for (int b = 0; b < 30; ++b) {
        ll zeros = n + 1 - ones[b];  // 空の接頭辞も含む
        ans += ones[b] * zeros * (1LL << b);
    }
    cout << ans << '\n';
}
""")  # a69


add("a63", "O(2ᴷ K log N)", "O(K)",
    "N K と K 個の正整数 A（A[i] ≤ N ≤ 10⁹、1 ≤ K ≤ 18）。1 以上 N 以下で、A の少なくとも一つの倍数となる整数の個数を出す。",
    "20 3\n2 3 5\n", "14\n", r"""
int main() {
    ll n;
    int k;
    cin >> n >> k;
    vector<ll> a(k);
    for (ll &x : a) cin >> x;

    ll ans = 0;
    for (int mask = 1; mask < (1 << k); ++mask) {
        ll d = 1;
        for (int i = 0; i < k; ++i) if (mask >> i & 1) {
            d = lcm(d, a[i]);  // 更新前の d と a[i] はともに 10^9 以下
            if (d > n) break;
        }
        if (popcount((unsigned)mask) % 2) ans += n / d;
        else ans -= n / d;
    }
    cout << ans << '\n';
}
""")  # a63


add("a74", "O(N)", "O(N)",
    "N と長さ N の列 A（1 ≤ A[i] ≤ N ≤ 2×10⁵）。各連続区間内の異なる値の個数を全区間について合計する。",
    "4\n1 2 1 3\n", "18\n", r"""
int main() {
    int n;
    cin >> n;
    vector<int> last(n + 1, -1);
    ll ans = 0;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        // 初めて x が現れる位置を i にする。左端は last[x]+1～i、右端は i～n-1。
        ans += 1LL * (i - last[x]) * (n - i);
        last[x] = i;
    }
    cout << ans << '\n';
}
""")  # a74


add("p19", "O(N log Amax)", "O(N)",
    "N と N 個の正整数 A（2 ≤ N ≤ 2×10⁵、A[i] ≤ 10⁹）。ちょうど一つ取り除いた残りの最大公約数の最大値を出す。",
    "4\n12 18 7 30\n", "6\n", r"""
int main() {
    int n;
    cin >> n;
    vector<int> a(n), left(n + 1), right(n + 1);
    for (int &x : a) cin >> x;
    for (int i = 0; i < n; ++i) left[i + 1] = gcd(left[i], a[i]);
    for (int i = n - 1; i >= 0; --i) right[i] = gcd(a[i], right[i + 1]);

    int ans = 0;
    for (int i = 0; i < n; ++i) {
        ans = max(ans, gcd(left[i], right[i + 1]));
    }
    cout << ans << '\n';
}
""")  # p19


add("a64", "O(N + M log log M)", "O(M)",
    "N と正整数 N 個（1 ≤ N ≤ 10⁶、最大値 M ≤ 10⁶）。どの 2 個を取っても互いに素なら Yes、そうでなければ No と出す。",
    "4\n6 35 11 14\n", "No\n", r"""
int main() {
    int n, m = 1;
    cin >> n;
    // 出現した最大値に合わせて配列を伸ばす
    vector<int> freq(2);
    while (n--) {
        int x;
        cin >> x;
        if (x > m) {
            m = x;
            freq.resize(m + 1);
        }
        ++freq[x];
    }
    vector<bool> marked(m + 1);
    for (int p = 2; p <= m; ++p) if (!marked[p]) {
        int cnt = 0;
        for (int j = p; j <= m; j += p) {
            marked[j] = true;
            cnt += freq[j];  // 同じ数の複数回の出現も数える
        }
        if (cnt >= 2) {
            cout << "No\n";
            return 0;
        }
    }
    cout << "Yes\n";
}
""")  # a64


add("p32", "O(M log log M + N log M)", "O(N + M)",
    "N と N 個の非負整数 A（1 ≤ N ≤ 2×10⁵、最大値 M ≤ 2×10⁵）。積が平方数になる添字の組 i < j を数える。",
    "5\n0 2 8 3 12\n", "6\n", r"""
int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    int m = *max_element(a.begin(), a.end());
    vector<int> prime(m + 1), freq(m + 1);
    for (int p = 2; p <= m; ++p) if (!prime[p]) {
        for (int j = p; j <= m; j += p) prime[j] = p;
    }
    ll ans = 0, zeros = 0;
    for (int x : a) {
        if (x == 0) {
            ++zeros;
            continue;
        }
        int key = 1;
        while (x > 1) {
            int p = prime[x], parity = 0;
            while (x % p == 0) {
                x /= p;
                parity ^= 1;
            }
            if (parity) key *= p;
        }
        ans += freq[key]++;
    }
    ans += zeros * (n - zeros) + zeros * (zeros - 1) / 2;
    cout << ans << '\n';
}
""")  # p32


add("p14", "O(N)", "O(N)",
    "N と、異なる整数位置 x を昇順に N 個（1 ≤ N ≤ 2×10⁵、|x[i]| ≤ 10⁹）。順序を保って連続する N 個の整数位置に集める移動距離の最小合計を出す。",
    "4\n1 3 7 8\n", "7\n", r"""
int main() {
    int n;
    cin >> n;
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        a[i] -= i;  // 移動先が t+i なので、|x[i]-i-t| を足す問題になる
    }
    // 元の間隔が 1 以上なので、i を引いても非減少
    ll median = a[n / 2], ans = 0;
    for (ll x : a) ans += abs(x - median);
    cout << ans << '\n';
}
""")  # p14


add("p26", "O(N log N)", "O(N)",
    "N と N 個の整数 A（1 ≤ N ≤ 2×10⁵、|A[i]| ≤ 10⁹）。i < j かつ j−i = A[i]+A[j] となる組数を出す。",
    "4\n1 0 1 2\n", "5\n", r"""
int main() {
    int n;
    cin >> n;
    map<ll, int> cnt;
    ll ans = 0;
    for (int j = 0; j < n; ++j) {
        ll a;
        cin >> a;
        ans += cnt[j - a];
        ++cnt[j + a];  // 先に足すと a=0 で自分も数えてしまう
    }
    cout << ans << '\n';
}
""")  # p26


add("p87", "O(NM + M min(N,M) ⌈501/64⌉)", "O(M ⌈501/64⌉ + N)",
    "変数数 N と式数 M（各 1～500）、次に各式を長さ N の 01 列と右辺のビットで与える。1 の列の変数の XOR が右辺になる解を一つ、なければ No と出す。",
    "3 3\n110 1\n011 0\n001 1\n", "011\n", r"""
int main() {
    int n, m;
    cin >> n >> m;
    vector<bitset<501>> a(m);
    for (auto &row : a) {
        string s;
        int b;
        cin >> s >> b;
        for (int j = 0; j < n; ++j) row[j] = s[j] == '1';
        row[n] = b;
    }
    vector<int> pivot;
    for (int j = 0; j < n; ++j) {
        int r = pivot.size(), k = r;
        while (k < m && !a[k][j]) ++k;
        if (k == m) continue;
        swap(a[r], a[k]);
        for (int i = 0; i < m; ++i) {
            if (i != r && a[i][j]) a[i] ^= a[r];
        }
        pivot.push_back(j);
    }
    for (int i = pivot.size(); i < m; ++i) if (a[i][n]) {
        cout << "No\n";  // 左辺がすべて 0 なのに右辺が 1
        return 0;
    }
    string x(n, '0');  // 自由変数は 0 にする
    for (int i = 0; i < (int)pivot.size(); ++i) {
        if (a[i][n]) x[pivot[i]] = '1';
    }
    cout << x << '\n';
}
""")  # p87


add("a71", "O(N + M log M)", "O(N + M log M)",
    "N と正整数を N 個（N と最大値 M は 10⁵ 以下）。交互に一つを真に小さい正の約数へ置換する。動けない側が負け。先手勝ちなら First、後手勝ちなら Second と出す。",
    "3\n4 6 3\n", "First\n", r"""
int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    int m = *max_element(a.begin(), a.end());
    vector<vector<int>> moves(m + 1);
    for (int d = 1; d <= m; ++d) {
        for (int x = 2 * d; x <= m; x += d) moves[x].push_back(d);
    }
    vector<int> grundy(m + 1);
    for (int x = 1; x <= m; ++x) {
        vector<bool> used(moves[x].size() + 1);
        for (int d : moves[x]) {
            if (grundy[d] < (int)used.size()) used[grundy[d]] = true;
        }
        while (used[grundy[x]]) ++grundy[x];  // 最初の未使用値が mex
    }

    int nim = 0;
    for (int x : a) nim ^= grundy[x];
    cout << (nim ? "First" : "Second") << '\n';
}
""")  # a71


add("p86", "O((N+1) ⌈(S+1)/64⌉)", "O(⌈(S+1)/64⌉) ワード",
    "N T と N 個の正整数（1 ≤ N ≤ 2000、各値 1～100000、0 ≤ T ≤ S = 100000）。各要素を 0 回か 1 回使って合計を T にできれば Yes、できなければ No と出す。",
    "4 11\n2 4 7 8\n", "Yes\n", r"""
int main() {
    int n, t;
    cin >> n >> t;
    bitset<100001> dp;
    dp[0] = true;
    while (n--) {
        int x;
        cin >> x;
        dp |= dp << x;
        // a と b のどちらかを必ず選ぶなら dp = (dp << a) | (dp << b);
    }
    cout << (dp[t] ? "Yes" : "No") << '\n';
}
""")  # p86


add("p107", "O(min(r, n−r) + 1)", "O(1)",
    "整数 n r（0 ≤ r ≤ n ≤ 10⁹）。nCr を出す。10¹⁸ を超えるときは −1 と出す。",
    "60 30\n", "118264581564861424\n", r"""
int main() {
    ll n, r;
    cin >> n >> r;
    r = min(r, n - r);
    ll ans = 1;
    for (ll i = 1; i <= r; ++i) {
        // 今の値は C(n-r+i, i)。割る前の積だけ 128 ビットに広げる
        __int128 x = (__int128)ans * (n - r + i) / i;
        if (x > 1'000'000'000'000'000'000LL) {
            cout << -1 << '\n';  // 値は減らない
            return 0;
        }
        ans = (ll)x;
    }
    cout << ans << '\n';
}
""")  # p107


add("p106", "O(N log N)", "O(N)",
    "頂点数 N と木の辺 N−1 本を u v w で与える（頂点 1～N、N ≤ 2×10⁵、重み 0～10⁶）。異なる 2 頂点の全ペアで、パス上の最大の辺重みを合計する。",
    "4\n1 2 3\n2 3 1\n2 4 5\n", "22\n", r"""
#include <atcoder/all>

int main() {
    int n;
    cin >> n;
    vector<tuple<int, int, int>> edges(n - 1);
    for (auto &[w, u, v] : edges) {
        cin >> u >> v >> w;
        --u;
        --v;
    }
    sort(edges.begin(), edges.end());
    atcoder::dsu uf(n);
    ll ans = 0;
    for (auto [w, u, v] : edges) {
        // 今初めてつながる頂点対の最大辺は、ちょうどこの重み
        ans += 1LL * w * uf.size(u) * uf.size(v);
        uf.merge(u, v);
    }
    cout << ans << '\n';
}
""")  # p106


add("a66", "O(log N + log M)", "O(1)",
    "N S K M R（1 ≤ N,K,M ≤ 10⁹、0 ≤ S < N、0 ≤ R < M）。S+Kx が N の倍数で、かつ x を M で割ると R 余る最小の非負整数 x を出す。解なしは −1。",
    "10 4 4 3 2\n", "14\n", r"""
#include <atcoder/all>

int main() {
    ll n, s, k, m, r;
    cin >> n >> s >> k >> m >> r;
    ll g = gcd(n, k);
    if (s % g) {
        cout << -1 << '\n';
        return 0;
    }
    n /= g;
    k /= g;
    s /= g;
    // 法が 1 なら最初の条件は常に成立
    ll a = n == 1 ? 0 : (n - s) * atcoder::inv_mod(k, n) % n;
    auto [x, period] = atcoder::crt({a, r}, {n, m});
    cout << (period == 0 ? -1 : x) << '\n';
}
""")  # a66


add("a67", "O((A+B)²)", "O((A+B)²)",
    "A B K（1 ≤ A+B ≤ 500、A,B ≥ 0、1 ≤ K ≤ 10¹⁸）。a が A 個、b が B 個の文字列で辞書順 K 番目を出す。存在しなければ −1。",
    "2 2 4\n", "baab\n", r"""
int main() {
    int a, b;
    ll k;
    cin >> a >> b >> k;
    int n = a + b;
    vector c(n + 1, vector<ll>(n + 1));
    c[0][0] = 1;
    for (int i = 1; i <= n; ++i) {
        c[i][0] = 1;
        for (int j = 1; j <= i; ++j) {
            c[i][j] = min(k, c[i - 1][j - 1] + c[i - 1][j]);
        }
    }
    if (c[n][a] < k) {
        cout << -1 << '\n';
        return 0;
    }
    while (a + b > 0) {
        ll ways = a ? c[a + b - 1][a - 1] : 0;
        if (k <= ways) {
            cout << 'a';
            --a;
        } else {
            cout << 'b';
            --b;
            k -= ways;  // a で始まる全候補を飛ばす
        }
    }
    cout << '\n';
}
""")  # a67


add("p82", "O(M log M)", "O(M)",
    "M（1 ≤ M ≤ 10⁶）。1 ≤ x,y ≤ M を満たす順序付きの組について、GCD がちょうど d になる個数を d = 1,…,M の順に出す。",
    "4\n", "11 3 1 1\n", r"""
int main() {
    int m;
    cin >> m;
    vector<ll> ways(m + 1);
    for (int d = m; d >= 1; --d) {
        ll count = m / d;
        ways[d] = count * count;
        for (int j = 2 * d; j <= m; j += d) ways[d] -= ways[j];
    }
    for (int d = 1; d <= m; ++d) {
        cout << ways[d] << (d == m ? '\n' : ' ');
    }
}
""")  # p82


add("p84", "O(M)", "O(1)",
    "M と数字 d（1 ≤ M ≤ 10⁷、1 ≤ d ≤ 9）。d だけを並べた正整数が初めて M で割り切れる桁数を出す。存在しなければ −1。",
    "13 7\n", "6\n", r"""
int main() {
    int m, d;
    cin >> m >> d;
    int r = 0;
    // 余りは m 種類。m 回で 0 に戻らなければ別の余りが再登場している
    for (int len = 1; len <= m; ++len) {
        r = (10 * r + d) % m;
        if (r == 0) {
            cout << len << '\n';
            return 0;
        }
    }
    cout << -1 << '\n';
}
""")  # p84


add("a65", "O(√N)", "O(1)",
    "正整数 N（N ≤ 10¹²）。i = 1,…,N に対する ⌊N/i⌋ の合計を出す。",
    "10\n", "27\n", r"""
int main() {
    ll n;
    cin >> n;
    ll ans = 0;
    for (ll l = 1; l <= n; ) {
        ll q = n / l, r = n / q;
        ans += (r - l + 1) * q;  // [l, r] では商が変わらない
        l = r + 1;
    }
    cout << ans << '\n';
}
""")  # a65


add("p102", "O(1)", "O(1)",
    "整数 a b（|a| ≤ 10¹⁸、1 ≤ b ≤ 10¹⁸）。a/b を下に丸めた値と上に丸めた値を順に出す。",
    "-17 5\n", "-4 -3\n", r"""
int main() {
    ll a, b;
    cin >> a >> b;
    ll q = a / b, r = a % b;
    ll floor_q = q - (r < 0);
    ll ceil_q = q + (r > 0);
    cout << floor_q << ' ' << ceil_q << '\n';
}
""")  # p102


add("p83", "O(log A + log B)", "O(1)",
    "非負整数 A と小数第 2 位まで必ず書いた非負数 B（A ≤ 10¹⁸、B ≤ 10⁹）。⌊√(A×B)⌋ を出す。積が 10¹⁸ を超えるときは −1。",
    "27 3.00\n", "9\n", r"""
int main() {
    ll a;
    string s;
    cin >> a >> s;
    s.erase(s.end() - 3);  // 小数点だけを除くと 100 倍の整数
    ll b100 = stoll(s);
    __int128 product = (__int128)a * b100;
    if (product > (__int128)1'000'000'000'000'000'000LL * 100) {
        cout << -1 << '\n';
        return 0;
    }

    ll ok = 0, ng = 1'000'000'001;
    while (ng - ok > 1) {
        ll mid = (ok + ng) / 2;
        if ((__int128)mid * mid * 100 <= product) ok = mid;
        else ng = mid;
    }
    cout << ok << '\n';
}
""")  # p83


add("p85", "O(N + P)", "O(N + P)",
    "素数 P と長さ N の数字列 S（P ≤ 10⁶、N ≤ 2×10⁵）。数として P で割り切れる空でない連続部分文字列を数える。先頭の 0 も許す。",
    "3 1203\n", "6\n", r"""
int main() {
    int p;
    string s;
    cin >> p >> s;
    int n = s.size();
    ll ans = 0;
    if (p == 2 || p == 5) {
        for (int i = 0; i < n; ++i) {
            if ((s[i] - '0') % p == 0) ans += i + 1;
        }
    } else {
        vector<int> cnt(p);
        cnt[0] = 1;  // 空の接尾辞
        int rem = 0, power = 1;
        for (int i = n - 1; i >= 0; --i) {
            rem = (rem + (s[i] - '0') * power) % p;
            ans += cnt[rem]++;
            power = power * 10 % p;
        }
    }
    cout << ans << '\n';
}
""")  # p85


add("p81", "O(N log log N)", "O(N)",
    "正整数 N（N ≤ 10⁶）。N! の正の約数の個数を 1000000007 で割った余りを出す。",
    "6\n", "30\n", r"""
int main() {
    int n;
    cin >> n;
    vector<bool> composite(n + 1);
    ll ans = 1;
    for (int p = 2; p <= n; ++p) if (!composite[p]) {
        for (int j = 2 * p; j <= n; j += p) composite[j] = true;
        int e = 0;
        // p の累乗を掛ける代わりに N の方を繰り返し割る
        for (int q = n / p; q; q /= p) e += q;
        ans = ans * (e + 1) % 1'000'000'007;
    }
    cout << ans << '\n';
}
""")  # p81


add("p5", "O(N(S+1))", "O(N(S+1))",
    "カード数 N と目標 S、次に N 枚の表裏の値 H T（1 ≤ N ≤ 100、0 ≤ S ≤ 10000、各値 1～100）。各カードで片面を選んで和を S にする H/T 列を一つ出す。不可能なら No。",
    "3 10\n2 4\n3 6\n5 8\n", "HHH\n", r"""
int main() {
    int n, s;
    cin >> n >> s;
    vector<int> h(n), t(n);
    vector dp(n + 1, vector<bool>(s + 1));
    dp[0][0] = true;
    for (int i = 0; i < n; ++i) {
        cin >> h[i] >> t[i];
        for (int x = 0; x <= s; ++x) if (dp[i][x]) {
            if (x + h[i] <= s) dp[i + 1][x + h[i]] = true;
            if (x + t[i] <= s) dp[i + 1][x + t[i]] = true;
        }
    }
    if (!dp[n][s]) {
        cout << "No\n";
        return 0;
    }
    string ans(n, 'T');
    for (int i = n - 1; i >= 0; --i) {
        if (s >= h[i] && dp[i][s - h[i]]) {
            ans[i] = 'H';
            s -= h[i];
        } else {
            s -= t[i];
        }
    }
    cout << ans << '\n';
}
""")  # p5


add("a42", "O(N² 2ᴺ)", "O(N 2ᴺ)",
    "都市数 N と N×N の移動費用表 C（2 ≤ N ≤ 18、0 ≤ C[i][j] ≤ 10⁹）。都市 0 から出発し、他の都市を一度ずつ訪れて都市 0 に戻る最小費用を出す。",
    "3\n0 2 8\n4 0 3\n1 7 0\n", "6\n", r"""
int main() {
    int n;
    cin >> n;
    vector cost(n, vector<int>(n));
    for (auto &row : cost) for (int &x : row) cin >> x;
    const ll INF = 1LL << 60;
    int all = (1 << n) - 1;
    vector dp(1 << n, vector<ll>(n, INF));
    dp[1][0] = 0;
    for (int s = 1; s <= all; ++s) {
        for (int u = 0; u < n; ++u) if (dp[s][u] < INF) {
            for (int v = 0; v < n; ++v) if (!(s >> v & 1)) {
                ll &next = dp[s | (1 << v)][v];
                next = min(next, dp[s][u] + cost[u][v]);
            }
        }
    }
    ll ans = INF;
    for (int u = 1; u < n; ++u) ans = min(ans, dp[all][u] + cost[u][0]);
    cout << ans << '\n';
}
""")  # a42


add("p22", "O(N)", "O(1)",
    "N K に続いて N 組の整数 a b（1 ≤ N ≤ 2×10⁵、各値と K は 0～10⁹）。各組から一つ選び、隣り合う選択値の差の絶対値を常に K 以下にできれば Yes、できなければ No。",
    "3 2\n1 8\n4 6\n7 3\n", "Yes\n", r"""
int main() {
    int n, k;
    cin >> n >> k;
    int prev[2];
    cin >> prev[0] >> prev[1];
    bool ok[2] = {true, true};
    for (int i = 1; i < n; ++i) {
        int cur[2];
        cin >> cur[0] >> cur[1];
        bool next[2] = {};
        for (int u = 0; u < 2; ++u) {
            for (int v = 0; v < 2; ++v) {
                if (ok[u] && abs(prev[u] - cur[v]) <= k) next[v] = true;
            }
        }
        copy(cur, cur + 2, prev);
        copy(next, next + 2, ok);
    }
    cout << (ok[0] || ok[1] ? "Yes" : "No") << '\n';
}
""")  # p22


add("p11", "O(HW)", "O(W)",
    "H W と H×W の整数表（各辺 1～2000、−1 は壁、他は 0～10⁶ の得点）。左上から右か下に進み、右下までの経路数を 998244353 で割った余りと最大得点を出す。両端を含め、到達不能なら 0 −1。",
    "3 3\n1 2 3\n4 -1 5\n6 7 8\n", "2 26\n", r"""
int main() {
    int h, w;
    cin >> h >> w;
    vector<int> ways(w + 1);
    vector<ll> best(w + 1, -1);
    ways[1] = 1;
    best[1] = 0;  // 左上の直上に仮の出発点を置く
    for (int i = 0; i < h; ++i) {
        for (int j = 1; j <= w; ++j) {
            int x;
            cin >> x;
            ll before = max(best[j], best[j - 1]);
            if (x == -1 || before == -1) {
                ways[j] = 0;
                best[j] = -1;
            } else {
                // 更新前の j は上、更新済みの j−1 は左
                ways[j] = (ways[j] + ways[j - 1]) % 998244353;
                best[j] = before + x;
            }
        }
    }
    cout << ways[w] << ' ' << best[w] << '\n';
}
""")  # p11


add("p34", "O(S log(S+1))", "O(S)",
    "0 ≤ N ≤ 10¹⁸。f(0)=1、f(n)=f(⌊n/2⌋)+f(⌊n/3⌋) で f(N) を求める。S は出現する引数の種類数で、O((1+log(N+1))²) 以下。",
    "10\n", "9\n", r"""
map<ll, ll> memo = {{0, 1}};

ll solve(ll n) {
    auto it = memo.find(n);
    if (it != memo.end()) return it->second;
    return memo[n] = solve(n / 2) + solve(n / 3);
}

int main() {
    ll n;
    cin >> n;
    cout << solve(n) << '\n';
}
""")  # p34


add("a38", "O(NMK)", "O(K)",
    "N M K（1 ≤ N,M ≤ 100、1 ≤ K ≤ 2500）。1～M が出るサイコロを N 回投げ、合計が K 以下になる出目の列の個数を 998244353 で割った余りで出す。",
    "2 3 4\n", "6\n", r"""
int main() {
    int n, m, k;
    cin >> n >> m >> k;
    const int MOD = 998244353;
    vector<int> dp(k + 1);
    dp[0] = 1;
    for (int i = 0; i < n; ++i) {
        vector<int> next(k + 1);  // 今回は必ず 1 回投げる
        for (int s = 0; s <= k; ++s) {
            for (int x = 1; x <= m && s + x <= k; ++x) {
                next[s + x] = (next[s + x] + dp[s]) % MOD;
            }
        }
        dp.swap(next);
    }
    cout << accumulate(dp.begin(), dp.end(), 0LL) % MOD << '\n';
}
""")  # a38


add("p18", "O(NM)", "O(N + M)",
    "長さ N の文字列 S と長さ M の文字列 T（英小文字、1 ≤ NM ≤ 10⁷）。S から添字を昇順に選び T を作る方法の個数を 1000000007 で割った余りで出す。",
    "ababa aba\n", "4\n", r"""
int main() {
    string s, t;
    cin >> s >> t;
    int m = t.size();
    vector<int> dp(m + 1);
    dp[0] = 1;
    for (char c : s) {
        for (int j = m - 1; j >= 0; --j) {
            if (t[j] == c) dp[j + 1] = (dp[j + 1] + dp[j]) % 1'000'000'007;
        }
    }
    cout << dp[m] << '\n';
}
""")  # p18


add("a39", "O(NM)", "O(M)",
    "N M K（1 ≤ N,M ≤ 3000、0 ≤ K ≤ M）。0～M−1 から N 個並べ、隣接値の差の絶対値が常に K 以上となる列数を 998244353 で割った余りで出す。",
    "3 4 2\n", "10\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int n, m, k;
    cin >> n >> m >> k;
    vector<mint> dp(m, 1);
    for (int i = 1; i < n; ++i) {
        vector<mint> sum(m + 1);
        for (int x = 0; x < m; ++x) sum[x + 1] = sum[x] + dp[x];
        for (int x = 0; x < m; ++x) {
            // K=0 では左右を足すと x が二重になるので分ける
            if (k == 0) dp[x] = sum[m];
            else dp[x] = sum[max(0, x - k + 1)] + sum[m] - sum[min(m, x + k)];
        }
    }
    cout << accumulate(dp.begin(), dp.end(), mint(0)).val() << '\n';
}
""")  # a39


add("a43", "O((K+2)HW + (K+1)² 2ᴷ)", "O(HW + (K+1) 2ᴷ)",
    "H W T と盤面（H,W ≤ 300、T ≤ 10⁸）。S から G へ壁 # を避け上下左右に T 歩以内で移動し、通過できる異なる o の最大数を出す。空きは .、o は K ≤ 17 個。到達不可なら −1。",
    "3 5 6\nS.o.G\n.#.#.\no....\n", "1\n", r"""
int main() {
    int h, w, t;
    cin >> h >> w >> t;
    vector<string> board(h);
    vector<pair<int, int>> points;
    for (auto &row : board) cin >> row;
    for (char mark : string("oSG")) {
        for (int i = 0; i < h; ++i) for (int j = 0; j < w; ++j) {
            if (board[i][j] == mark) points.emplace_back(i, j);
        }
    }
    int k = (int)points.size() - 2;  // S は k、G は k+1
    const int INF = 1'000'000'000;
    vector dist(k + 2, vector<int>(k + 2));
    for (int from = 0; from < k + 2; ++from) {
        vector d(h, vector<int>(w, INF));
        queue<pair<int, int>> q;
        auto [si, sj] = points[from];
        d[si][sj] = 0;
        q.push(points[from]);
        while (!q.empty()) {
            auto [i, j] = q.front();
            q.pop();
            int step[] = {0, 1, 0, -1, 0};
            for (int r = 0; r < 4; ++r) {
                int x = i + step[r], y = j + step[r + 1];
                if (x < 0 || x >= h || y < 0 || y >= w) continue;
                if (board[x][y] == '#' || d[x][y] != INF) continue;
                d[x][y] = d[i][j] + 1;
                q.emplace(x, y);
            }
        }
        for (int j = 0; j < k + 2; ++j) {
            auto [x, y] = points[j];
            dist[from][j] = d[x][y];
        }
    }

    int ans = -1;
    vector dp(1 << k, vector<int>(k + 1, INF));
    dp[0][k] = 0;
    for (int s = 0; s < (1 << k); ++s) {
        for (int i = 0; i <= k; ++i) if (dp[s][i] <= t) {
            if (dp[s][i] + dist[i][k + 1] <= t) {
                ans = max(ans, popcount((unsigned)s));
            }
            for (int j = 0; j < k; ++j) if (!(s >> j & 1)) {
                int &next = dp[s | (1 << j)][j];
                next = min(next, dp[s][i] + dist[i][j]);
            }
        }
    }
    cout << ans << '\n';
}
""")  # a43


add("p55", "O(N log N)", "O(N)",
    "N と各頂点の値、木の N−1 辺 u v（頂点 0～N−1、N ≤ 2×10⁵、|値| ≤ 10⁹）。根 0 から各頂点までの狭義 LIS 長を出す。次に 0 から N−1 へのパスで、いずれかの LIS に入れる頂点をパス順に出す。",
    "5\n1 5 2 7 3\n0 1\n1 2\n1 3\n2 4\n", "1 2 2 3 3\n0 2 4\n", r"""
int main() {
    int n;
    cin >> n;
    vector<int> a(n), parent(n, -1), len(n), ending(n);
    for (int &x : a) cin >> x;
    vector<vector<int>> g(n);
    for (int i = 1; i < n; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    // 入る時に tails を更新し、帰る時に以前の値を戻す
    const int INF = 2'000'000'000;
    vector<int> tails(n, INF);
    int longest = 0;
    struct Event { int v, pos, old, before; };
    vector<Event> st = {{0, -1, 0, 0}};
    while (!st.empty()) {
        auto [v, pos, old, before] = st.back();
        st.pop_back();
        if (pos != -1) {
            tails[pos] = old;
            longest = before;
            continue;
        }
        int p = lower_bound(tails.begin(), tails.end(), a[v]) - tails.begin();
        st.push_back({v, p, tails[p], longest});
        tails[p] = a[v];
        ending[v] = p + 1;
        len[v] = longest = max(longest, p + 1);
        for (int u : g[v]) if (u != parent[v]) {
            parent[u] = v;
            st.push_back({u, -1, 0, 0});
        }
    }
    for (int i = 0; i < n; ++i) cout << len[i] << (i + 1 == n ? '\n' : ' ');

    // 逆順に符号反転して、v を先頭とする最長長を計算する
    vector<int> rev, chosen;
    for (int v = n - 1; v != -1; v = parent[v]) {
        int p = lower_bound(rev.begin(), rev.end(), -a[v]) - rev.begin();
        if (p == (int)rev.size()) rev.push_back(-a[v]);
        else rev[p] = -a[v];
        if (ending[v] + (p + 1) - 1 == len[n - 1]) chosen.push_back(v);
    }
    reverse(chosen.begin(), chosen.end());
    for (int v : chosen) cout << v << (v == chosen.back() ? '\n' : ' ');
}
""")  # p55


add("a44", "O(N 2ᴺ)", "O(2ᴺ + N²)",
    "N と N×N の対称な重み表（N ≤ 20、各重みの絶対値 ≤ 10⁹）。各頂点を高々一度だけ使い、いくつかのペアを選んだ重みの最大合計を出す。",
    "3\n0 3 7\n3 0 4\n7 4 0\n", "7\n", r"""
int main() {
    int n;
    cin >> n;
    vector w(n, vector<int>(n));
    for (auto &row : w) for (int &x : row) cin >> x;
    int all = (1 << n) - 1;
    vector<ll> dp(1 << n, -(1LL << 60));
    dp[0] = 0;
    for (int s = 0; s < all; ++s) {
        int i = countr_zero((unsigned)(all ^ s));
        int skip = s | (1 << i);
        dp[skip] = max(dp[skip], dp[s]);  // i を使わない
        for (int j = i + 1; j < n; ++j) if (!(s >> j & 1)) {
            int next = skip | (1 << j);
            dp[next] = max(dp[next], dp[s] + w[i][j]);
        }
    }
    cout << dp[all] << '\n';
}
""")  # a44


add("p51", "O(HW)", "O(HW)",
    "H W と半角の + と - で作った盤面（1 ≤ H,W ≤ 2000）。左上から交互に右か下へ 1 マス動かし、移動先に応じて手番の人に +1 点か −1 点。右下で終了し、最善時の先手得点−後手得点を出す。",
    "2 3\n+-+\n++-\n", "-1\n", r"""
int main() {
    int h, w;
    cin >> h >> w;
    vector<string> board(h);
    for (auto &row : board) cin >> row;
    vector dp(h, vector<int>(w));
    for (int i = h - 1; i >= 0; --i) {
        for (int j = w - 1; j >= 0; --j) {
            if (i == h - 1 && j == w - 1) continue;
            int best = -1'000'000'000;
            auto try_move = [&](int x, int y) {
                int point = board[x][y] == '+' ? 1 : -1;
                best = max(best, point - dp[x][y]);
            };
            if (i + 1 < h) try_move(i + 1, j);
            if (j + 1 < w) try_move(i, j + 1);
            dp[i][j] = best;
        }
    }
    cout << dp[0][0] << '\n';
}
""")  # p51


add("a45", "O(N K 2ᴷ)", "O(K 2ᴷ + N)",
    "文字種数 K と長さ N の文字列 S（1 ≤ K ≤ 10、N ≤ 1000、A から始まる K 種類）。同じ文字が必ず一まとまりになる空でない部分列を添字で区別し、個数を 998244353 で割った余りで出す。",
    "2 ABA\n", "6\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int k;
    string s;
    cin >> k >> s;
    vector dp(1 << k, vector<mint>(k));
    for (char c : s) {
        int x = c - 'A';
        auto next = dp;  // この文字を使わない
        next[1 << x][x] += 1;  // ここから部分列を始める
        for (int mask = 1; mask < (1 << k); ++mask) {
            for (int last = 0; last < k; ++last) {
                if (x == last || !(mask >> x & 1)) {
                    next[mask | (1 << x)][x] += dp[mask][last];
                }
            }
        }
        dp.swap(next);
    }
    mint ans = 0;
    for (const auto &row : dp) for (mint x : row) ans += x;
    cout << ans.val() << '\n';
}
""")  # a45


add("p98", "O(M + N log M)", "O(M)",
    "N K M と N 個の値（1 ≤ N,M ≤ 5×10⁵、0 ≤ K ≤ M、値は 0～M）。隣り合う値の差の絶対値が K 以下になる最長部分列の長さを出す。",
    "6 2 10\n1 4 3 6 5 8\n", "3\n", r"""
#include <atcoder/all>

int op(int a, int b) { return max(a, b); }
int e() { return 0; }

int main() {
    int n, k, m;
    cin >> n >> k >> m;
    atcoder::segtree<int, op, e> seg(m + 1);
    while (n--) {
        int x;
        cin >> x;
        int l = max(0, x - k), r = min(m, x + k);
        int best = seg.prod(l, r + 1);  // x 自身も候補なので更新前に読む
        seg.set(x, best + 1);
    }
    cout << seg.all_prod() << '\n';
}
""")  # p98


add("a40", "O(N)", "O(N)",
    "N と円周順の N 個の費用（2 ≤ N ≤ 2×10⁵、各費用 0～10⁹）。隣り合うどの 2 点も少なくとも片方を選ぶようにしたとき、選んだ点の費用の最小合計を出す。",
    "5\n2 7 3 1 4\n", "6\n", r"""
int main() {
    int n;
    cin >> n;
    vector<ll> a(n);
    for (ll &x : a) cin >> x;
    const ll INF = 1LL << 60;
    ll ans = INF;
    for (int first : {0, 1}) {
        ll skip = first ? INF : 0;
        ll take = first ? a[0] : INF;
        for (int i = 1; i < n; ++i) {
            ll next_skip = take;
            ll next_take = min(skip, take) + a[i];
            skip = next_skip;
            take = next_take;
        }
        // 先頭を選んでいなければ末尾は必須
        ans = min(ans, first ? min(skip, take) : take);
    }
    cout << ans << '\n';
}
""")  # a40


add("a46", "O(N³ + M)", "O(N²)",
    "N M の後に、組んでよい M 組の番号を与える（N ≤ 200）。0～2N−1 の順で並ぶ人から、隣り合う許可ペアを順に消す。全員を消せる操作列数を 998244353 で割った余りで出す。",
    "2 3\n0 1\n2 3\n0 3\n", "2\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int n, m;
    cin >> n >> m;
    vector ok(2 * n, vector<bool>(2 * n));
    while (m--) {
        int a, b;
        cin >> a >> b;
        ok[a][b] = ok[b][a] = true;
    }
    vector c(n + 1, vector<mint>(n + 1));
    c[0][0] = 1;
    for (int i = 1; i <= n; ++i) {
        c[i][0] = 1;
        for (int j = 1; j <= i; ++j) c[i][j] = c[i - 1][j - 1] + c[i - 1][j];
    }

    vector dp(2 * n + 1, vector<mint>(2 * n + 1));
    for (int i = 0; i <= 2 * n; ++i) dp[i][i] = 1;
    for (int len = 2; len <= 2 * n; len += 2) {
        for (int l = 0; l + len <= 2 * n; ++l) {
            int r = l + len;
            for (int j = l + 1; j < r; j += 2) if (ok[l][j]) {
                // [l,j] では内側を消してから l,j を消す。右側との交ぜ方は自由
                int left = (j - l + 1) / 2;
                dp[l][r] += dp[l + 1][j] * dp[j + 1][r] * c[len / 2][left];
            }
        }
    }
    cout << dp[0][2 * n].val() << '\n';
}
""")  # a46


add("p54", "O(NW)", "O(NW)",
    "品物数 N と容量 W、続いて N 組の重さと価値（1 ≤ N,W ≤ 2000、重さ 1～W、価値 0～10⁹）。各品物を高々一つ使い、i 番目だけ使用禁止のときの最大価値を i の順に出す。",
    "3 5\n2 4\n3 6\n4 9\n", "9 9 10\n", r"""
int main() {
    int n, W;
    cin >> n >> W;
    vector<int> w(n), v(n);
    vector left(n + 1, vector<ll>(W + 1));
    for (int i = 0; i < n; ++i) {
        cin >> w[i] >> v[i];
        left[i + 1] = left[i];
        for (int c = w[i]; c <= W; ++c) {
            left[i + 1][c] = max(left[i][c], left[i][c - w[i]] + v[i]);
        }
    }

    vector<ll> right(W + 1), ans(n);
    for (int i = n - 1; i >= 0; --i) {
        // right にはまだ i を入れない
        for (int c = 0; c <= W; ++c) {
            ans[i] = max(ans[i], left[i][c] + right[W - c]);
        }
        for (int c = W; c >= w[i]; --c) {
            right[c] = max(right[c], right[c - w[i]] + v[i]);
        }
    }
    for (int i = 0; i < n; ++i) cout << ans[i] << (i + 1 == n ? '\n' : ' ');
}
""")  # p54


add("a41", "O(K+1)", "O(1)",
    "H W K と、開始位置・目標位置の行と列（各 1 始まり、2 ≤ H,W ≤ 10⁹、0 ≤ K ≤ 10⁶）。毎回同じ行か列の別マスに動く。ちょうど K 手で着く方法の数を 998244353 で割った余りで出す。",
    "3 4 2\n1 1 2 3\n", "2\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int h, w, k, r, c, x, y;
    cin >> h >> w >> k >> r >> c >> x >> y;
    mint goal = r == x && c == y;
    mint row = r == x && c != y;  // 行だけ一致
    mint col = r != x && c == y;  // 列だけ一致
    mint other = r != x && c != y;
    while (k--) {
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
}
""")  # a41


add("p109", "O(10D(K+1))", "O(D + K)",
    "D 桁の上限 N と K（1 ≤ N < 10¹⁸、0 ≤ K ≤ D）。1～N で、0 以外の桁がちょうど K 個の整数を数える。",
    "100 1\n", "19\n", r"""
int main() {
    string n;
    int k;
    cin >> n >> k;
    // dp[個数][すでに上限より小さいか]。先頭の 0 も通常の 0 も増分なし
    vector<array<ll, 2>> dp(k + 1);
    dp[0][0] = 1;
    for (char c : n) {
        vector<array<ll, 2>> next(k + 1);
        for (int j = 0; j <= k; ++j) for (int less : {0, 1}) {
            int hi = less ? 9 : c - '0';
            for (int x = 0; x <= hi; ++x) {
                int count = j + (x != 0);
                if (count <= k) next[count][less || x < hi] += dp[j][less];
            }
        }
        dp.swap(next);
    }
    cout << dp[k][0] + dp[k][1] - (k == 0) << '\n';  // 0 自体は除外
}
""")  # p109


add("a37", "O(T + N)", "O(T)",
    "最終時刻 T、イベント数 N と N 組の時刻・位置・得点（1 ≤ 時刻 ≤ T ≤ 2×10⁵、位置 0～4、得点 0～10⁹、N ≤ 2×10⁵）。時刻 0 に位置 0 を出発し、毎秒 ±1 移動か待機で得る最大合計を出す。",
    "4 4\n1 4 100\n1 1 5\n3 0 4\n4 1 8\n", "17\n", r"""
int main() {
    int t, n;
    cin >> t >> n;
    vector<array<ll, 5>> reward(t + 1);
    while (n--) {
        int time, x, value;
        cin >> time >> x >> value;
        reward[time][x] += value;
    }

    array<ll, 5> dp = {0, -1, -1, -1, -1};
    for (int i = 1; i <= t; ++i) {
        auto next = dp;
        for (int x = 0; x < 5; ++x) {
            if (x > 0) next[x] = max(next[x], dp[x - 1]);
            if (x < 4) next[x] = max(next[x], dp[x + 1]);
            if (next[x] != -1) next[x] += reward[i][x];
        }
        dp = next;
    }
    cout << *max_element(dp.begin(), dp.end()) << '\n';
}
""")  # a37


add("a48", "O(S log(S+1))", "O(S)",
    "N A X Y（0 ≤ N ≤ 10¹⁶、2 ≤ A ≤ 6、1 ≤ X,Y ≤ 10⁹）。費用 X で A、または費用 Y で公平な 6 面サイコロの出目で割り、商を切り捨てる。0 にする最小期待費用を出す。S は訪れる整数の種類数。",
    "3 2 10 1\n", "1.6800000000\n", r"""
map<ll, long double> memo = {{0, 0}};
int a, x, y;

long double solve(ll n) {
    if (memo.count(n)) return memo[n];
    long double fixed_cost = x + solve(n / a);
    // E = Y + (E + Σ solve(n/d)) / 6 を E について解く
    long double dice_cost = 6.0L * y;
    for (int d = 2; d <= 6; ++d) dice_cost += solve(n / d);
    return memo[n] = min(fixed_cost, dice_cost / 5);
}

int main() {
    ll n;
    cin >> n >> a >> x >> y;
    cout << fixed << setprecision(10) << solve(n) << '\n';
}
""")  # a48


add("p50", "O(N)", "O(N)",
    "N と N−1 本の木の辺 u v（頂点番号 0～N−1、N ≤ 2×10⁵）。隣り合う頂点を同時に選ばない頂点集合の数を、空集合も含め 1000000007 で割った余りで出す。",
    "4\n0 1\n0 2\n0 3\n", "9\n", r"""
int main() {
    int n;
    cin >> n;
    vector<vector<int>> g(n);
    for (int i = 1; i < n; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }
    vector<int> parent(n, -1), order = {0};
    for (int i = 0; i < n; ++i) {
        int v = order[i];
        for (int u : g[v]) if (u != parent[v]) {
            parent[u] = v;
            order.push_back(u);
        }
    }

    const ll MOD = 1'000'000'007;
    vector<ll> skip(n, 1), take(n, 1);
    for (int i = n - 1; i > 0; --i) {
        int v = order[i], p = parent[v];
        skip[p] = skip[p] * (skip[v] + take[v]) % MOD;
        take[p] = take[p] * skip[v] % MOD;  // 親を選べば子は選べない
    }
    cout << (skip[0] + take[0]) % MOD << '\n';
}
""")  # p50


add("a47", "O(10D(K+1))", "O(D + K)",
    "D 桁の正整数 N と K（N < 10¹⁸、0 ≤ K ≤ 10⁴）。1～N で各桁の積が K 以下の整数を数える。例えば 90 は途中で積が 9 になっても最後は 0 になる。",
    "25 2\n", "7\n", r"""
int main() {
    string n;
    int k;
    cin >> n >> k;
    // 0～k は実際の積、k+1 は超過、k+2 はまだ非ゼロの桁を置いていない
    int start = k + 2;
    vector<array<ll, 2>> dp(k + 3);
    dp[start][0] = 1;
    for (char c : n) {
        vector<array<ll, 2>> next(k + 3);
        for (int p = 0; p <= start; ++p) for (int less : {0, 1}) {
            int hi = less ? 9 : c - '0';
            for (int d = 0; d <= hi; ++d) {
                int q;
                if (p == start && d == 0) q = start;
                else q = min(k + 1, (p == start ? 1 : p) * d);
                next[q][less || d < hi] += dp[p][less];
            }
        }
        dp.swap(next);
    }
    ll ans = 0;
    for (int p = 0; p <= k; ++p) ans += dp[p][0] + dp[p][1];
    cout << ans << '\n';
}
""")  # a47


add("p56", "O((N+K) 2ᴷ)", "O(N + 2ᴷ)",
    "N K と A、B、? からなる長さ N の文字列（1 ≤ K ≤ 10、K ≤ N ≤ 1000）。? を A か B に替え、長さ K の回文を連続部分文字列に含まない方法の数を 998244353 で割った余りで出す。",
    "4 3 ????\n", "4\n", r"""
int main() {
    int n, k;
    string s;
    cin >> n >> k >> s;
    int size = 1 << (k - 1);
    vector<bool> palindrome(1 << k, true);
    for (int mask = 0; mask < (1 << k); ++mask) {
        for (int j = 0; j < k / 2; ++j) {
            int left = mask >> (k - 1 - j) & 1;
            int right = mask >> j & 1;
            if (left != right) palindrome[mask] = false;
        }
    }
    const int MOD = 998244353;
    vector<int> dp(size);
    dp[0] = 1;
    for (int i = 0; i < n; ++i) {
        vector<int> next(size);
        for (int m = 0; m < size; ++m) for (int b : {0, 1}) {
            if (s[i] != '?' && s[i] != 'A' + b) continue;
            int last = 2 * m + b;
            if (i + 1 >= k && palindrome[last]) continue;
            int to = last & (size - 1);  // 直近 K−1 文字だけ残す
            next[to] = (next[to] + dp[m]) % MOD;
        }
        dp.swap(next);
    }
    cout << accumulate(dp.begin(), dp.end(), 0LL) % MOD << '\n';
}
""")  # p56


add("p57", "O(N + log P)", "O(N)",
    "N K と玉 N 個の色番号（1～N、1 ≤ K ≤ N ≤ 2×10⁵）。一様に K 個を重複なしで選んだときの色数の期待値を、法 P = 998244353 上の値で出す。分母は逆元で割る。",
    "4 2\n1 1 2 3\n", "831870296\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int n, k;
    cin >> n >> k;
    vector<int> count(n + 1);
    for (int i = 0; i < n; ++i) {
        int color;
        cin >> color;
        ++count[color];
    }
    vector<mint> f(n + 1, 1), inv(n + 1);
    for (int i = 1; i <= n; ++i) f[i] = f[i - 1] * i;
    inv[n] = f[n].inv();
    for (int i = n; i > 0; --i) inv[i - 1] = inv[i] * i;
    auto choose = [&](int m) -> mint {
        if (m < k) return 0;
        return f[m] * inv[k] * inv[m - k];
    };

    mint total = choose(n), sum = 0;
    for (int c : count) if (c) {
        sum += total - choose(n - c);  // この色を少なくとも 1 個含む選び方
    }
    cout << (sum / total).val() << '\n';
}
""")  # p57


add("p49", "O(NM)", "O(NM)",
    "長さ N、M の英小文字列を 2 本与える（各 1～2000）。挿入・削除・置換の最小回数と、同じ部分列を作る添字の組数を順に出す。組数は空列を含め、1000000007 で割った余り。",
    "aba aa\n", "1 6\n", r"""
int main() {
    string a, b;
    cin >> a >> b;
    int n = a.size(), m = b.size();
    const ll MOD = 1'000'000'007;
    vector dist(n + 1, vector<int>(m + 1));
    vector ways(n + 1, vector<ll>(m + 1, 1));  // 片方が空なら空列だけ
    for (int i = 0; i <= n; ++i) dist[i][0] = i;
    for (int j = 0; j <= m; ++j) dist[0][j] = j;
    for (int i = 1; i <= n; ++i) for (int j = 1; j <= m; ++j) {
        bool same = a[i - 1] == b[j - 1];
        dist[i][j] = min({dist[i - 1][j] + 1, dist[i][j - 1] + 1,
                          dist[i - 1][j - 1] + !same});

        ll x = ways[i - 1][j] + ways[i][j - 1] - ways[i - 1][j - 1];
        if (same) x += ways[i - 1][j - 1];  // 両方の末尾を使う組
        ways[i][j] = (x + MOD) % MOD;
    }
    cout << dist[n][m] << ' ' << ways[n][m] << '\n';
}
""")  # p49


add("a49", "O(M³ log(N+2))", "O(M²)",
    "長さ N と、a と b だけからなる長さ M の禁止語（0 ≤ N ≤ 10¹⁸、1 ≤ M ≤ 50）。禁止語を連続部分文字列として含まない長さ N の a,b 列の個数を 998244353 で割った余りで出す。",
    "5 aa\n", "13\n", r"""
#include <atcoder/all>
using mint = atcoder::modint998244353;
using Matrix = vector<vector<mint>>;

Matrix multiply(const Matrix &a, const Matrix &b) {
    int m = a.size();
    Matrix c(m, vector<mint>(m));
    for (int i = 0; i < m; ++i) for (int k = 0; k < m; ++k) {
        for (int j = 0; j < m; ++j) c[i][j] += a[i][k] * b[k][j];
    }
    return c;
}

int main() {
    ll n;
    string word;
    cin >> n >> word;
    int m = word.size();
    Matrix step(m, vector<mint>(m)), result(m, vector<mint>(m));
    for (int i = 0; i < m; ++i) {
        result[i][i] = 1;
        for (char c : string("ab")) {
            // 現在の末尾が禁止語の先頭 i 文字に一致。1 文字加えた後を調べる
            string s = word.substr(0, i) + c;
            int j = i + 1;
            while (!s.ends_with(word.substr(0, j))) --j;
            if (j < m) step[i][j] += 1;
        }
    }
    while (n > 0) {
        if (n & 1) result = multiply(result, step);
        step = multiply(step, step);
        n >>= 1;
    }
    cout << accumulate(result[0].begin(), result[0].end(), mint(0)).val() << '\n';
}
""")  # a49


add("p104", "O(QK)", "O(K)",
    "Q K と Q 個の操作 + x（追加）または - x（存在するものを一つ削除）。1 ≤ Q,K ≤ 5000、1 ≤ x ≤ 5000。空から始め、毎回合計 K を作る部分集合の個数を 998244353 で割った余りで出す。同じ値も区別する。",
    "5 5\n+ 2\n+ 3\n+ 3\n- 2\n+ 5\n", "0\n1\n2\n0\n1\n", r"""
int main() {
    int q, k;
    cin >> q >> k;
    const int MOD = 998244353;
    vector<int> dp(k + 1);
    dp[0] = 1;
    while (q--) {
        char op;
        int x;
        cin >> op >> x;
        if (op == '+') {
            for (int s = k; s >= x; --s) dp[s] = (dp[s] + dp[s - x]) % MOD;
        } else {
            // 小さい和から、既に x を取り除いた後の個数を引く
            for (int s = x; s <= k; ++s) dp[s] = (dp[s] - dp[s - x] + MOD) % MOD;
        }
        cout << dp[k] << '\n';
    }
}
""")  # p104


add("p53", "O(NK (P+1)ᴷ)", "O((P+1)ᴷ + K)",
    "品物数 N、能力数 K、目標 P、選択上限 L と、各品物の K 個の増分（1 ≤ N ≤ 100、1 ≤ K,P ≤ 5、0 ≤ L ≤ N、増分 0～P）。初期値は全て 0。各品物を一度まで、計 L 個以下で全能力を P 以上にする最小個数を出す。不可能なら −1。",
    "4 2 3 2\n2 1\n1 3\n0 1\n3 0\n", "2\n", r"""
int main() {
    int n, k, p, limit;
    cin >> n >> k >> p >> limit;
    int base = p + 1, size = 1;
    for (int j = 0; j < k; ++j) size *= base;
    vector<int> dp(size, n + 1);
    dp[0] = 0;
    for (int i = 0; i < n; ++i) {
        vector<int> a(k);
        for (int &x : a) cin >> x;
        auto next = dp;
        for (int s = 0; s < size; ++s) if (dp[s] < limit) {
            int to = 0, unit = 1;
            for (int x : a) {
                int digit = s / unit % base;
                to += min(p, digit + x) * unit;
                unit *= base;
            }
            next[to] = min(next[to], dp[s] + 1);
        }
        dp.swap(next);
    }
    // 全桁が P の状態は size−1
    cout << (dp.back() <= limit ? dp.back() : -1) << '\n';
}
""")  # p53


add("p52", "O(N + M)", "O(N + M)",
    "N M と M 本の有向辺 u v（頂点 0～N−1、N,M ≤ 2×10⁵）。二人が交互に 1 辺進め、動けなければ負け。無限に続けば引き分け。開始頂点の番号順に、先手の勝ちを W、負けを L、引き分けを D として連結して出す。",
    "5 4\n0 1\n1 2\n3 4\n4 3\n", "LWLDD\n", r"""
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> rev(n);
    vector<int> remaining(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        rev[v].push_back(u);
        ++remaining[u];
    }
    string state(n, 'D');
    queue<int> q;
    for (int v = 0; v < n; ++v) if (!remaining[v]) {
        state[v] = 'L';
        q.push(v);
    }
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        for (int u : rev[v]) if (state[u] == 'D') {
            if (state[v] == 'L') state[u] = 'W';
            else if (--remaining[u] == 0) state[u] = 'L';
            else continue;
            q.push(u);
        }
    }
    cout << state << '\n';
}
""")  # p52


add("p58", "O(3ᴺ + M)", "O(2ᴺ + N)",
    "N M と無向辺 M 本を与える（頂点 0～N−1、1 ≤ N ≤ 16）。同じ組のどの 2 頂点も直接つながるように全頂点を分ける。必要な組の最小数を出す。",
    "5 5\n0 1\n0 2\n1 2\n2 3\n3 4\n", "2\n", r"""
int main() {
    int n, m;
    cin >> n >> m;
    vector<int> adj(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        adj[u] |= 1 << v;
        adj[v] |= 1 << u;
    }

    vector<bool> clique(1 << n);
    vector<int> dp(1 << n, n);
    clique[0] = true;
    dp[0] = 0;
    for (int s = 1; s < (1 << n); ++s) {
        int v = countr_zero((unsigned)s);
        int rest = s ^ (1 << v);
        clique[s] = clique[rest] && (adj[v] & rest) == rest;

        // v を含む最初の組だけ決め、残りを既に計算した最適値に任せる
        for (int t = rest; ; t = (t - 1) & rest) {
            int group = t | (1 << v);
            if (clique[group]) dp[s] = min(dp[s], 1 + dp[s ^ group]);
            if (t == 0) break;
        }
    }
    cout << dp.back() << '\n';
}
""")  # p58
