"""探索、グリッド、平面幾何、文字列の応用例。"""
SAMPLES = {}


def add(key, time, memory, fmt, inp, out, code):
    assert key not in SAMPLES
    SAMPLES[key] = time, memory, fmt, inp, out, code


add("p9", "O(N log N)", "O(N)",
    "N と N 件の開始・締切（両端を含む整数、0〜10¹⁸）。各時刻に1件だけ実行するときの最大件数を求める。",
    "4\n1 2\n1 1\n1 2\n8 9\n", "3\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<pair<long long, long long>> job(n);
    for (int i = 0; i < n; i++) {
        cin >> job.at(i).first >> job.at(i).second;
    }
    sort(job.begin(), job.end());
    priority_queue<long long, vector<long long>, greater<long long>> ends;
    int i = 0, done = 0;
    long long t = 0;
    while (i < n || !ends.empty()) {
        if (ends.empty()) {
            long long nextStart = job.at(i).first;
            t = max(t, nextStart);
        }
        while (i < n) {
            long long start = job.at(i).first;
            long long deadline = job.at(i).second;
            if (start > t) {
                break;
            }
            ends.push(deadline);
            i++;
        }
        while (!ends.empty() && ends.top() < t) {
            ends.pop();
        }
        if (ends.empty()) {
            continue;
        }
        ends.pop(); // 今日の候補で最も早く期限を迎える仕事
        done++;
        t++;
    }
    cout << done << '\n';

    return 0;
}
""")

add("p13", "O(N log N)", "O(N)",
    "N と N 個の閉区間 [l,r]。交わらない区間の最大個数と、全区間に少なくとも1点ずつ含ませるための最小点数、続いて選んだ点を出力。",
    "4\n1 3\n3 5\n4 7\n5 6\n", "2 2\n3 6\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<pair<long long, long long>> intervals(n);
    for (int i = 0; i < n; i++) {
        cin >> intervals.at(i).second >> intervals.at(i).first;
    }
    sort(intervals.begin(), intervals.end()); // 右端が早い順
    vector<long long> points;
    int disjoint = 0;
    for (int i = 0; i < n; i++) {
        long long r = intervals.at(i).first;
        long long l = intervals.at(i).second;
        if (!points.empty() && l <= points.back()) {
            continue;
        }
        disjoint++; // 直前に選んだ区間と交わらない
        points.push_back(r); // 後続の区間もできるだけ多く覆う
    }
    cout << disjoint << ' ' << points.size() << '\n';
    for (int i = 0; i < disjoint; i++) {
        if (i > 0) {
            cout << ' ';
        }
        cout << points.at(i);
    }
    cout << '\n';

    return 0;
}
""")

add("a72", "O(N log N + Q log N log V)", "O(N)",
    "N Q、N 個の座標、Q 組の基準点 b と順位 k（1〜N）。座標は ±10⁹ 以内。各 b から k 番目に近い距離を出力。V＝探索幅 2×10⁹＋1。",
    "5 2\n-3 2 2 8 12\n2 2\n4 3\n", "0\n4\n", r"""
int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    vector<long long> a(n, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    sort(a.begin(), a.end());
    for (int step = 0; step < q; step++) {
        long long b = 0, k = 0;
        cin >> b >> k;
        long long ng = -1, ok = 2000000000;
        while (ok - ng > 1) {
            long long d = (ok + ng) / 2;
            int l = lower_bound(a.begin(), a.end(), b - d) - a.begin();
            int r = upper_bound(a.begin(), a.end(), b + d) - a.begin();
            if (r - l >= k) {
                ok = d;
            } else {
                ng = d;
            }
        }
        cout << ok << '\n';
    }

    return 0;
}
""")

add("a36", "O(N × (N−1)!!)", "O(N²)",
    "偶数 N（2〜16）と、i < j の順に並ぶペア得点（非負の int）。全員を2人ずつ組ませたときの XOR の最大値を出力。(N−1)!! は N−1, N−3, …, 1 の積。",
    "4\n1 2 3\n4 5\n6\n", "7\n", r"""
void dfs(const vector<vector<int>>& a, vector<bool>& used, int score, int& ans) {
    int n = a.size();
    int i = 0;
    while (i < n && used.at(i)) {
        i++;
    }
    if (i == n) {
        ans = max(ans, score);
        return;
    }
    used.at(i) = true;
    for (int j = i + 1; j < n; j++) {
        if (!used.at(j)) {
            used.at(j) = true;
            dfs(a, used, score ^ a.at(i).at(j), ans);
            used.at(j) = false;
        }
    }
    used.at(i) = false; // 別の候補を試す前に元に戻す
}

int main() {
    int n = 0;
    cin >> n;
    vector<vector<int>> a(n, vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            cin >> a.at(i).at(j);
        }
    }
    vector<bool> used(n, false);
    int ans = 0;
    dfs(a, used, 0, ans);
    cout << ans << '\n';

    return 0;
}
""")

add("a35", "O(N × 2^⌈N/2⌉)", "O(2^⌈N/2⌉)",
    "N T と N 個の非負整数。N ≤ 40、各値と T は 0〜10¹⁶。各要素を高々1回選び、T 以下の最大和を出力。",
    "5 17\n2 6 9 11 14\n", "17\n", r"""
vector<long long> sums(const vector<long long>& a, int l, int r) {
    vector<long long> s{0};
    for (int i = l; i < r; i++) {
        int size = s.size();
        for (int j = 0; j < size; j++) {
            s.push_back(s.at(j) + a.at(i));
        }
    }
    return s;
}

int main() {
    int n = 0;
    long long t = 0;
    cin >> n >> t;
    vector<long long> a(n, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    vector<long long> left = sums(a, 0, n / 2);
    vector<long long> right = sums(a, n / 2, n);
    sort(right.begin(), right.end());
    long long ans = 0;
    for (int i = 0; i < (int)left.size(); i++) {
        long long x = left.at(i);
        if (x > t) {
            continue;
        }
        int pos = upper_bound(right.begin(), right.end(), t - x) - right.begin();
        ans = max(ans, x + right.at(pos - 1)); // 空集合の和 0 が必ず候補に残る
    }
    cout << ans << '\n';

    return 0;
}
""")

add("p28", "O(80 N log N)", "O(N)",
    "N K（1 ≤ K ≤ N）、各試料の正の重さと濃度（0〜100）。ちょうど K 個混ぜた最大濃度を小数点以下8桁で表示。浮動小数点による近似。",
    "3 2\n10 40\n10 80\n20 20\n", "60.00000000\n", r"""
int main() {
    int n = 0, k = 0;
    cin >> n >> k;
    vector<long double> w(n, 0), p(n, 0), score(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> w.at(i) >> p.at(i);
    }
    long double lo = 0, hi = 100;
    for (int step = 0; step < 80; step++) {
        long double mid = (lo + hi) / 2;
        for (int i = 0; i < n; i++) {
            score.at(i) = w.at(i) * (p.at(i) - mid);
        }
        sort(score.rbegin(), score.rend());
        if (accumulate(score.begin(), score.begin() + k, 0.0L) >= 0) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    cout << fixed << setprecision(8) << lo << '\n';

    return 0;
}
""")

add("c12", "O((N+M) log(M+1))", "O(N+M)",
    "N M P、長さ N の列 A、長さ M の列 B。全組の min(A[i]+B[j], P) の合計。N,M ≤ 2×10⁵、各値と P は 0〜10⁸。",
    "2 3 7\n1 5\n1 3 6\n", "33\n", r"""
int main() {
    int n = 0, m = 0;
    long long p = 0;
    cin >> n >> m >> p;
    vector<long long> a(n, 0), b(m, 0), s(m + 1, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    for (int i = 0; i < (int)b.size(); i++) {
        cin >> b.at(i);
    }
    sort(b.begin(), b.end());
    for (int j = 0; j < m; j++) {
        s.at(j + 1) = s.at(j) + b.at(j);
    }
    long long ans = 0;
    for (int i = 0; i < n; i++) {
        long long x = a.at(i);
        long long k = lower_bound(b.begin(), b.end(), p - x) - b.begin();
        ans += k * x + s.at(k) + (m - k) * p;
    }
    cout << ans << '\n';

    return 0;
}
""")

add("c13", "O(N log(V+1))", "O(N)",
    "N 予算 M、各人の希望額 A。N は 1〜2×10⁵、金額は非負、V＝最大希望額 ≤ 10⁹。総支給額が予算内に収まる最大の上限を出力。全額支給できれば infinite。",
    "4 11\n2 3 9 7\n", "3\n", r"""
int main() {
    int n = 0;
    long long m = 0;
    cin >> n >> m;
    vector<long long> a(n, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    if (accumulate(a.begin(), a.end(), 0LL) <= m) {
        cout << "infinite\n";
        return 0;
    }
    long long ok = 0, ng = *max_element(a.begin(), a.end());
    while (ng - ok > 1) {
        long long mid = (ok + ng) / 2, cost = 0;
        for (int i = 0; i < n; i++) {
            cost += min(a.at(i), mid);
        }
        if (cost <= m) {
            ok = mid;
        } else {
            ng = mid;
        }
    }
    cout << ok << '\n';

    return 0;
}
""")

add("a73", "O(N log N + K log(K+1))", "O(N+K)",
    "N K と長さ N の3列 A,B,C（0〜10⁹）。全 N³ 組の xy+yz+zx のうち大きい順に K 個を出力。1 ≤ K ≤ min(N³, 2×10⁵)。値が等しい別の組も数える。",
    "2 3\n3 1\n4 2\n5 0\n", "47\n31\n29\n", r"""
struct Candidate {
    long long value = 0;
    int i = 0, j = 0, h = 0;

    bool operator<(const Candidate& other) const {
        return value < other.value;
    }
};

struct Index {
    int i = 0, j = 0, h = 0;

    bool operator<(const Index& other) const {
        if (i != other.i) {
            return i < other.i;
        }
        if (j != other.j) {
            return j < other.j;
        }
        return h < other.h;
    }
};

void read_desc(vector<long long>& a) {
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    sort(a.rbegin(), a.rend());
}

void add(int i, int j, int h, const vector<long long>& a, const vector<long long>& b,
         const vector<long long>& c, set<Index>& seen, priority_queue<Candidate>& pq) {
    int n = a.size();
    if (i == n || j == n || h == n) {
        return;
    }
    Index pos = {i, j, h};
    if (seen.contains(pos)) {
        return;
    }
    seen.insert(pos);
    long long value = a.at(i) * b.at(j) + b.at(j) * c.at(h) + c.at(h) * a.at(i);
    pq.push({value, i, j, h});
}

int main() {
    int n = 0, k = 0;
    cin >> n >> k;
    vector<long long> a(n, 0), b(n, 0), c(n, 0);
    read_desc(a);
    read_desc(b);
    read_desc(c);
    set<Index> seen;
    priority_queue<Candidate> pq;
    add(0, 0, 0, a, b, c, seen, pq);
    for (int rank = 0; rank < k; rank++) {
        Candidate cur = pq.top();
        pq.pop();
        cout << cur.value << '\n';
        int i = cur.i, j = cur.j, h = cur.h;
        // 1つの添字だけ進めた3通りを候補に加える。
        add(i + 1, j, h, a, b, c, seen, pq);
        add(i, j + 1, h, a, b, c, seen, pq);
        add(i, j, h + 1, a, b, c, seen, pq);
    }

    return 0;
}
""")

add("c15", "O(N log N)", "O(N)",
    "N と N 組の分子・分母。分母は正、絶対値は 10¹⁸ 以下。分数の降順、同値なら入力順に、1始まりの番号を出力。",
    "4\n1 3\n5 10\n2 6\n2 3\n", "4 2 1 3\n", r"""
struct Fraction {
    long long a = 0, b = 0;
    int id = 0;
};

bool larger(const Fraction& p, const Fraction& q) {
    // 割り算の丸めを防ぎ、掛け算の前に型を広げる。
    __int128 x = (__int128)p.a * q.b;
    __int128 y = (__int128)q.a * p.b;
    if (x == y) {
        return p.id < q.id;
    }
    return x > y;
}

int main() {
    int n = 0;
    cin >> n;
    vector<Fraction> fractions(n);
    for (int i = 0; i < n; i++) {
        cin >> fractions.at(i).a >> fractions.at(i).b;
        fractions.at(i).id = i + 1;
    }
    sort(fractions.begin(), fractions.end(), larger);
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            cout << ' ';
        }
        cout << fractions.at(i).id;
    }
    cout << '\n';

    return 0;
}
""")


add("p73", "O(N log(V+1))", "O(N)",
    "N K と N 本の長さ（正整数、最大 V ≤ 10⁹）。N ≤ 2×10⁵、K ≥ 0。合計 K 回まで整数位置で切り、最長の片を最小化する。",
    "3 3\n8 5 3\n", "3\n", r"""
int main() {
    int n = 0;
    long long k = 0;
    cin >> n >> k;
    vector<long long> a(n, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    long long ng = 0, ok = *max_element(a.begin(), a.end());
    while (ok - ng > 1) {
        long long mid = (ok + ng) / 2, cuts = 0;
        for (int i = 0; i < n; i++) {
            cuts += (a.at(i) - 1) / mid;
        }
        if (cuts <= k) {
            ok = mid;
        } else {
            ng = mid;
        }
    }
    cout << ok << '\n';

    return 0;
}
""")

add("p75", "O(N²)", "O(N)",
    "N と N 本の棒の長さ（1〜10⁹）。N ≤ 5000。3本の添字を選んで面積が正の三角形にできる組数を出力。",
    "4\n2 3 4 5\n", "3\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<long long> a(n, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    sort(a.begin(), a.end());
    long long ans = 0;
    for (int k = 2; k < n; k++) { // 最長辺を固定
        int i = 0, j = k - 1;
        while (i < j) {
            if (a.at(i) + a.at(j) > a.at(k)) {
                ans += j - i; // i から j-1 まで全部成立
                j--;
            } else {
                i++;
            }
        }
    }
    cout << ans << '\n';

    return 0;
}
""")

add("p74", "O(N log N + (N+Q) log(Kₘₐₓ+1))", "O(N log(Kₘₐₓ+1))",
    "N Q X、円環上の正の重さ N 個、Q 組の開始位置 i と操作回数 K。i は0始まり。毎回合計 X 以上の最短列を消費し、次の開始位置を出力。X は1以上かつ1周分以下、1 ≤ K ≤ 10¹⁸、2周の和は long long 内。",
    "3 3 5\n2 3 4\n0 1\n0 2\n1 3\n", "2\n1\n1\n", r"""
int main() {
    int n = 0, q = 0;
    long long x = 0;
    cin >> n >> q >> x;
    vector<long long> a(n, 0), s(2 * n + 1, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    for (int i = 0; i < 2 * n; i++) {
        s.at(i + 1) = s.at(i) + a.at(i % n);
    }
    vector<vector<int>> jump(60, vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        int j = lower_bound(s.begin() + i, s.end(), s.at(i) + x) - s.begin();
        jump.at(0).at(i) = j % n;
    }
    for (int b = 1; b < 60; b++) {
        for (int i = 0; i < n; i++) {
            jump.at(b).at(i) = jump.at(b - 1).at(jump.at(b - 1).at(i));
        }
    }
    for (int step = 0; step < q; step++) {
        int i = 0;
        long long k = 0;
        cin >> i >> k;
        // K の b ビット目が 1 なら 2 の b 乗回進む。
        for (int b = 0; b < 60; b++) {
            if (((k >> b) & 1) != 0) {
                i = jump.at(b).at(i);
            }
        }
        cout << i << '\n';
    }

    return 0;
}
""")

add("p72", "O(N log N + N log V)", "O(N)",
    "N K と N 個の非負整数（各値 ≤ 10⁶、1 ≤ N ≤ 2×10⁵）。同じ添字も許す N² 個の順序付きペア和から K 番目の値と上位 K 個の和を出力。1 ≤ K ≤ N²、V はペア和の範囲の幅＋1。",
    "3 4\n1 3 3\n", "6 24\n", r"""
pair<long long, long long> collect(const vector<long long>& a, const vector<long long>& s,
                                   long long threshold) {
    int n = a.size();
    long long count = 0, total = 0;
    int j = n;
    for (int i = 0; i < n; i++) {
        long long x = a.at(i);
        while (j > 0 && x + a.at(j - 1) >= threshold) {
            j--;
        }
        count += n - j;
        total += x * (n - j) + s.at(n) - s.at(j);
    }
    return {count, total};
}

int main() {
    int n = 0;
    long long k = 0;
    cin >> n >> k;
    vector<long long> a(n, 0), s(n + 1, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    sort(a.begin(), a.end());
    for (int i = 0; i < n; i++) {
        s.at(i + 1) = s.at(i) + a.at(i);
    }

    long long ok = 0, ng = 2 * a.back() + 1;
    while (ng - ok > 1) {
        long long mid = (ok + ng) / 2;
        long long count = collect(a, s, mid).first;
        if (count >= k) {
            ok = mid;
        } else {
            ng = mid;
        }
    }
    pair<long long, long long> result = collect(a, s, ok);
    long long count = result.first;
    long long total = result.second;
    cout << ok << ' ' << total - (count - k) * ok << '\n';

    return 0;
}
""")

add("p108", "O(N)", "O(N+K)",
    "N K C と長さ N の文字列（o が勤務可、x が不可）。勤務日間に C 日以上空けて K 日働ける前提。必ず働く日の番号を1始まりで昇順に出力。なければ None。",
    "7 3 1\nooxooxo\n", "7\n", r"""
int main() {
    int n = 0, k = 0, c = 0;
    string s = "";
    cin >> n >> k >> c >> s;
    vector<int> first, last;
    for (int i = 0; i < n && (int)first.size() < k; i++) {
        if (s.at(i) != 'o') {
            continue;
        }
        first.push_back(i);
        i += c;
    }
    for (int i = n - 1; i >= 0 && (int)last.size() < k; i--) {
        if (s.at(i) != 'o') {
            continue;
        }
        last.push_back(i);
        i -= c;
    }
    reverse(last.begin(), last.end());
    bool found = false;
    for (int i = 0; i < k; i++) {
        if (first.at(i) == last.at(i)) {
            cout << first.at(i) + 1 << '\n';
            found = true;
        }
    }
    if (!found) {
        cout << "None\n";
    }

    return 0;
}
""")

add("c19", "O(HW × L)", "O(HW + L)",
    "H W、盤面 H 行、長さ L ≥ 1 の単語。8方向の直線上で一致した最初の始点（0始まりの行・列）と進行方向 dr dc を出力。なければ −1。",
    "3 3\nabc\ndef\nghi\nceg\n", "0 2 1 -1\n", r"""
int main() {
    int h = 0, w = 0;
    cin >> h >> w;
    vector<string> a(h, "");
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    string s = "";
    cin >> s;
    for (int r = 0; r < h; r++) {
        for (int c = 0; c < w; c++) {
            for (int dr = -1; dr <= 1; dr++) {
                for (int dc = -1; dc <= 1; dc++) {
                    if (dr == 0 && dc == 0) {
                        continue;
                    }
                    bool ok = true;
                    for (int k = 0; k < (int)s.size(); k++) {
                        int i = r + k * dr, j = c + k * dc;
                        if (i < 0 || i >= h || j < 0 || j >= w || a.at(i).at(j) != s.at(k)) {
                            ok = false;
                            break;
                        }
                    }
                    if (ok) {
                        cout << r << ' ' << c << ' ' << dr << ' ' << dc << '\n';
                        return 0;
                    }
                }
            }
        }
    }
    cout << -1 << '\n';

    return 0;
}
""")

add("c21", "O(N²)", "O(N²)",
    "N と N×N の文字盤 A, B を順に入力。A 全体の時計回り90度回転と1マスの書き換えを各1回とし、B にする最小操作数を求める。",
    "2\nab\ncd\nca\ndb\n", "1\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<string> a(n, ""), b(n, "");
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    for (int i = 0; i < (int)b.size(); i++) {
        cin >> b.at(i);
    }
    int ans = n * n;
    for (int t = 0; t < 4; t++) {
        vector<string> next = a;
        int cost = t;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                cost += a.at(i).at(j) != b.at(i).at(j);
                next.at(j).at(n - 1 - i) = a.at(i).at(j);
            }
        }
        ans = min(ans, cost);
        a.swap(next);
    }
    cout << ans << '\n';

    return 0;
}
""")

add("c22", "O(HW)", "O(HW)",
    "H W と o, . の盤面（H,W ≤ 3000）。o のマス3個で、角と同じ行・同じ列に各1個を置く L 字の個数を数える。",
    "2 3\nooo\no.o\n", "6\n", r"""
int main() {
    int h = 0, w = 0;
    cin >> h >> w;
    vector<string> a(h, "");
    vector<int> row(h, 0), col(w, 0);
    for (int i = 0; i < h; i++) {
        cin >> a.at(i);
        for (int j = 0; j < w; j++) {
            if (a.at(i).at(j) == 'o') {
                row.at(i)++;
                col.at(j)++;
            }
        }
    }
    long long ans = 0;
    for (int i = 0; i < h; i++) {
        for (int j = 0; j < w; j++) {
            if (a.at(i).at(j) == 'o') {
                ans += 1LL * (row.at(i) - 1) * (col.at(j) - 1);
            }
        }
    }
    cout << ans << '\n';

    return 0;
}
""")


add("a57", "O(1)", "O(1)",
    "3点 A, B, C の x y を順に入力（各座標の絶対値 ≤ 10¹⁸）。A→B に対する C の位置を Left, Right, Line で表示。A と B は異なる。",
    "0 0\n0 4\n-1 2\n", "Left\n", r"""
int main() {
    long long ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0;
    cin >> ax >> ay >> bx >> by >> cx >> cy;
    __int128 cross = (__int128)(bx - ax) * (cy - ay) - (__int128)(by - ay) * (cx - ax);
    if (cross > 0) {
        cout << "Left\n";
    } else if (cross < 0) {
        cout << "Right\n";
    } else {
        cout << "Line" << '\n';
    }

    return 0;
}
""")

add("p25", "O(N² (log N + log V))", "O(N²)",
    "N と N 個の整数座標（絶対値 ≤ V＝10⁹）。異なる位置にある点への向きの種類数と、正負を区別しない方向の種類数を出力。",
    "3\n0 0\n2 0\n0 1\n", "6 3\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<pair<long long, long long>> p(n);
    for (int i = 0; i < (int)p.size(); i++) {
        cin >> p.at(i).first >> p.at(i).second;
    }
    set<pair<long long, long long>> rays, lines;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            long long a = p.at(i).first;
            long long b = p.at(i).second;
            long long x = p.at(j).first;
            long long y = p.at(j).second;
            long long dx = x - a, dy = y - b;
            long long g = gcd(dx, dy);
            if (g == 0) {
                continue;
            }
            dx /= g;
            dy /= g;
            rays.insert({dx, dy});
            if (dx < 0 || (dx == 0 && dy < 0)) {
                dx = -dx;
                dy = -dy;
            }
            lines.insert({dx, dy});
        }
    }
    cout << rays.size() << ' ' << lines.size() << '\n';

    return 0;
}
""")

add("p90", "O(N)", "O(1)",
    "N ≥ 1 と N 点の整数座標（絶対値 ≤ 10¹⁸）。2点間のマンハッタン距離の最大値を出力。",
    "3\n0 0\n-2 3\n4 1\n", "8\n", r"""
int main() {
    int n = 0;
    cin >> n;
    long long umin = LLONG_MAX, umax = LLONG_MIN;
    long long vmin = LLONG_MAX, vmax = LLONG_MIN;
    for (int step = 0; step < n; step++) {
        long long x = 0, y = 0;
        cin >> x >> y;
        umin = min(umin, x + y);
        umax = max(umax, x + y);
        vmin = min(vmin, x - y);
        vmax = max(vmax, x - y);
    }
    cout << max(umax - umin, vmax - vmin) << '\n';

    return 0;
}
""")

add("p89", "O(N log N)", "O(N)",
    "N と N 本の整数ベクトル（成分の絶対値 ≤ 10⁹）。幅が180度未満の扇形に入る非零ベクトルの最大本数を数える。同じ向きも本数に含む。",
    "5\n1 -1\n1 0\n2 0\n1 1\n-1 0\n", "4\n", r"""
struct Point {
    long long x = 0, y = 0;
};

int half(Point p) {
    return p.y < 0 || (p.y == 0 && p.x < 0);
}

long long cross(Point p, Point q) {
    return p.x * q.y - p.y * q.x;
}

bool angle_less(Point p, Point q) {
    if (half(p) != half(q)) {
        return half(p) < half(q);
    }
    return cross(p, q) > 0;
}

int main() {
    int n = 0;
    cin >> n;
    vector<Point> a;
    for (int i = 0; i < n; i++) {
        Point p;
        cin >> p.x >> p.y;
        if (p.x || p.y) {
            a.push_back(p);
        }
    }
    sort(a.begin(), a.end(), angle_less);
    // 同方向は同じ始点としてまとめ、2周目の同方向を誤って数えない。
    int m = a.size(), ans = 0;
    for (int i = 0; i < m; i++) {
        a.push_back(a.at(i));
    }
    for (int i = 0, j = 0; i < m; i++) {
        if (i > 0 && half(a.at(i - 1)) == half(a.at(i)) && cross(a.at(i - 1), a.at(i)) == 0) {
            continue;
        }
        while (j < i + m) {
            long long c = cross(a.at(i), a.at(j));
            if (c < 0 || (c == 0 && half(a.at(i)) != half(a.at(j)))) {
                break;
            }
            j++;
        }
        ans = max(ans, j - i);
    }
    cout << ans << '\n';

    return 0;
}
""")

add("p88", "O(N² α(N))", "O(N)",
    "N 個の円を中心 x y と半径 r で指定。各値の絶対値 ≤ 10⁹、r > 0。最初の円周から最後の円周へ共有点を伝って移れるか判定。α は逆アッカーマン関数。",
    "3\n0 0 2\n3 0 1\n6 0 2\n", "Yes\n", r"""
#include <atcoder/all>

long long sq(long long x) {
    return x * x;
}

int main() {
    int n = 0;
    cin >> n;
    vector<long long> x(n, 0), y(n, 0), r(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> x.at(i) >> y.at(i) >> r.at(i);
    }
    // 共有点を持つ円を同じグループにする。
    atcoder::dsu d(n);

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            long long dist = sq(x.at(i) - x.at(j)) + sq(y.at(i) - y.at(j));
            if (sq(r.at(i) - r.at(j)) <= dist && dist <= sq(r.at(i) + r.at(j))) {
                d.merge(i, j);
            }
        }
    }
    if (d.same(0, n - 1)) {
        cout << "Yes\n";
    } else {
        cout << "No" << '\n';
    }

    return 0;
}
""")

add("a58", "O(1)", "O(1)",
    "点 x y、回転中心 a b、反時計回りの角度 d（度）を入力。回転後の座標を小数点以下10桁で出力。浮動小数点の誤差を含む。",
    "3 1 1 1 90\n", "1.0000000000 3.0000000000\n", r"""
int main() {
    long double x = 0, y = 0, a = 0, b = 0, d = 0;
    cin >> x >> y >> a >> b >> d;
    long double t = d * numbers::pi_v<long double> / 180;
    x -= a;
    y -= b;
    long double u = x * cos(t) - y * sin(t) + a;
    long double v = x * sin(t) + y * cos(t) + b;
    cout << fixed << setprecision(10) << u << ' ' << v << '\n';

    return 0;
}
""")

add("a59", "O(M+Q)", "O(M)",
    "操作数 M と質問数 Q。操作は 1 が原点周りの時計回り90度、2 p が直線 x=p に関する反転。質問 k x y ごとに先頭 k 操作後の座標を出力。M ≤ 2×10⁵、座標と p の絶対値 ≤ 10⁹。",
    "2 3\n1\n2 3\n0 1 2\n1 1 2\n2 1 2\n", "1 2\n2 -1\n4 -1\n", r"""
struct Transform {
    long long a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0;
};

int main() {
    int m = 0, q = 0;
    cin >> m >> q;
    vector<Transform> f(m + 1);
    for (int i = 0; i < m; i++) {
        Transform cur = f.at(i);
        int op = 0;
        cin >> op;
        if (op == 1) {
            f.at(i + 1) = {cur.c, cur.d, -cur.a, -cur.b, cur.ty, -cur.tx};
        } else {
            long long p = 0;
            cin >> p;
            f.at(i + 1) = {-cur.a, -cur.b, cur.c, cur.d, 2 * p - cur.tx, cur.ty};
        }
    }
    for (int step = 0; step < q; step++) {
        int k = 0;
        long long x = 0, y = 0;
        cin >> k >> x >> y;
        Transform t = f.at(k);
        cout << t.a * x + t.b * y + t.tx << ' ' << t.c * x + t.d * y + t.ty << '\n';
    }

    return 0;
}
""")

add("a60", "O(N log N)", "O(N)",
    "N 点の整数座標。1歩で x, y をそれぞれ独立に ±1 する。移動できる全ての点対について最短歩数の和を求める。N ≤ 2×10⁵、座標の絶対値 ≤ 10⁷。",
    "4\n0 0\n1 1\n3 1\n0 1\n", "6\n", r"""
long long distances(vector<long long>& a) {
    sort(a.begin(), a.end());
    long long sum = 0, ans = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        ans += i * a.at(i) - sum; // 左側の i 点との距離
        sum += a.at(i);
    }
    return ans;
}

int main() {
    int n = 0;
    cin >> n;
    vector<vector<long long>> u(2), v(2);
    for (int step = 0; step < n; step++) {
        long long x = 0, y = 0;
        cin >> x >> y;
        int b = abs(x + y) % 2;
        u.at(b).push_back(x + y);
        v.at(b).push_back(x - y);
    }
    long long ans = 0;
    for (int b = 0; b < 2; b++) {
        ans += (distances(u.at(b)) + distances(v.at(b))) / 2;
    }
    cout << ans << '\n';

    return 0;
}
""")


add("p29", "O(N log N)", "O(N)",
    "N と N 個の整数の組。並べ替えて両方の値が狭義に増えるように選べる最大個数を出力。",
    "5\n1 1\n1 2\n2 3\n3 4\n2 2\n", "3\n", r"""
bool by_size(pair<long long, long long> p, pair<long long, long long> q) {
    // 同じ幅のものを二度選ばないよう、高さは降順。
    long long widthP = p.first, widthQ = q.first;
    long long heightP = p.second, heightQ = q.second;
    if (widthP != widthQ) {
        return widthP < widthQ;
    }
    return heightP > heightQ;
}

int main() {
    int n = 0;
    cin >> n;
    vector<pair<long long, long long>> a(n);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i).first >> a.at(i).second;
    }
    sort(a.begin(), a.end(), by_size);
    vector<long long> tail;
    for (int i = 0; i < n; i++) {
        long long y = a.at(i).second;
        int pos = lower_bound(tail.begin(), tail.end(), y) - tail.begin();
        if (pos == (int)tail.size()) {
            tail.push_back(y);
        } else {
            tail.at(pos) = y;
        }
    }
    cout << tail.size() << '\n';

    return 0;
}
""")

add("c25", "O(N+Q)", "O(N)",
    "N Q、長さ N の配列、Q 操作。1 k は右に k 個回転（負なら左）、2 l r は現在の [l,r) の和を出力。0 ≤ l ≤ r ≤ N、N ≥ 1、2周の絶対値の和は long long 内。",
    "4 3\n1 2 3 4\n1 1\n2 0 2\n2 2 4\n", "5\n5\n", r"""
int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    vector<long long> a(n, 0), s(2 * n + 1, 0);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    for (int i = 0; i < 2 * n; i++) {
        s.at(i + 1) = s.at(i) + a.at(i % n);
    }
    int head = 0;
    for (int step = 0; step < q; step++) {
        int type = 0;
        cin >> type;
        if (type == 1) {
            long long k = 0;
            cin >> k;
            head = (head - k % n + n) % n;
        } else {
            int l = 0, r = 0;
            cin >> l >> r;
            cout << s.at(head + r) - s.at(head + l) << '\n';
        }
    }

    return 0;
}
""")

add("a51", "O(L)", "O(26L)",
    "N と英小文字の文字列 N 個（総文字数 L ≤ 3×10⁵）。全ての添字ペアについて共通接頭辞の長さの合計を出力。重複する文字列も別々に数える。",
    "4\nabc\nabd\na\nxyz\n", "4\n", r"""
struct Node {
    array<int, 26> next{}; // 0 は子が未作成
    int count = 0;
};

int main() {
    int n = 0;
    cin >> n;
    vector<Node> trie(1);
    long long sum = 0;
    for (int step = 0; step < n; step++) {
        string s = "";
        cin >> s;
        int v = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            char ch = s.at(i);
            int c = ch - 'a';
            if (!trie.at(v).next.at(c)) {
                trie.at(v).next.at(c) = trie.size();
                trie.push_back(Node{});
            }
            v = trie.at(v).next.at(c);
            sum += trie.at(v).count; // 既出の文字列とこの1文字も共通
            trie.at(v).count++;
        }
    }
    cout << sum << '\n';

    return 0;
}
""")

add("a52", "O(N)", "O(N)",
    "N ≥ 1 と長さ 2N の文字列 T。位置 i から N 文字を抜き、残りが抜いた部分の反転になる最小の i（0始まり）と残りの文字列を出力。なければ −1。",
    "2\nabab\n", "1\nab\n", r"""
#include <atcoder/all>

int main() {
    int n = 0;
    string t = "";
    cin >> n >> t;
    string a = t.substr(0, n), b = t.substr(n);
    reverse(b.begin(), b.end());
    // z[i] は先頭と位置 i からの共通接頭辞の長さ。
    vector<int> ab = atcoder::z_algorithm(a + b);
    vector<int> ba = atcoder::z_algorithm(b + a);
    for (int i = 0; i <= n; i++) {
        // A の先頭 i 文字 ≡ B の末尾 i 文字。残る n-i 文字は逆の関係。
        if (i > 0 && ab.at(2 * n - i) < i) {
            continue;
        }
        if (i < n && ba.at(n + i) < n - i) {
            continue;
        }
        cout << i << '\n' << t.substr(0, i) + t.substr(n + i) << '\n';
        return 0;
    }
    cout << -1 << '\n';

    return 0;
}
""")

add("c16", "O(L log(N+1))", "O(26N + M)",
    "N 個の空でない英小文字列を入力。文字を並べ替えて一致する添字ペアの数を出力。L は総文字数、M は最大文字列長。",
    "4\neat\ntea\naaa\nate\n", "3\n", r"""
int main() {
    int n = 0;
    cin >> n;
    map<array<int, 26>, long long> freq;
    long long pairs = 0;
    for (int step = 0; step < n; step++) {
        string s = "";
        cin >> s;
        array<int, 26> count{};
        for (int i = 0; i < (int)s.size(); i++) {
            count.at(s.at(i) - 'a')++;
        }
        if (freq.contains(count)) {
            pairs += freq.at(count);
        }
        freq[count]++;
    }
    cout << pairs << '\n';

    return 0;
}
""")

add("p78", "O(log K)", "O(log K)",
    "0 を1番目とする十進回文数の順位 K（1〜10¹⁸）。先頭に余計な 0 を置かず、K 番目の回文を文字列で出力。",
    "12\n", "22\n", r"""
int main() {
    long long k = 0;
    cin >> k;
    if (k == 1) {
        cout << "0\n";
        return 0;
    }
    k--;
    long long base = 1; // 前半部分で最小の値
    for (int len = 1;; len++) {
        if (k <= 9 * base) {
            string s = to_string(base + k - 1);
            string tail = s.substr(0, len / 2);
            reverse(tail.begin(), tail.end());
            cout << s + tail << '\n';
            return 0;
        }
        k -= 9 * base;
        if (len % 2 == 0) {
            base *= 10;
        }
    }

    return 0;
}
""")

add("p80", "O(N+M)", "O(N+M)",
    "塊数 N M、各列の（値, 正の連続長）を N 組、M 組の順で入力。展開した長さは等しく 10¹⁸ 以下。両列の値が一致する位置の数を出力。",
    "2 3\n1 3\n2 2\n1 1\n2 3\n1 1\n", "2\n", r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<pair<long long, long long>> a(n), b(m);
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i).first >> a.at(i).second;
    }
    for (int i = 0; i < (int)b.size(); i++) {
        cin >> b.at(i).first >> b.at(i).second;
    }
    long long ans = 0;
    int i = 0, j = 0;
    while (i < n && j < m) {
        long long valueA = a.at(i).first, valueB = b.at(j).first;
        long long& leftA = a.at(i).second;
        long long& leftB = b.at(j).second;
        long long step = min(leftA, leftB);
        if (valueA == valueB) {
            ans += step;
        }
        leftA -= step;
        if (leftA == 0) {
            i++;
        }
        leftB -= step;
        if (leftB == 0) {
            j++;
        }
    }
    cout << ans << '\n';

    return 0;
}
""")

add("p76", "O(N)", "O(N)",
    "長さ N が等しい英小文字列 S,T。S を左に k 文字回して T になる全ての k（0 ≤ k < N）を出力。該当なしは −1。",
    "abab baba\n", "1\n3\n", r"""
#include <atcoder/all>

int main() {
    string s = "", t = "";
    cin >> s >> t;
    int n = s.size();
    // 区切り文字を挟み、各回転位置で先頭との一致長を求める。
    vector<int> z = atcoder::z_algorithm(t + '#' + s + s);
    bool found = false;
    for (int k = 0; k < n; k++) {
        if (z.at(n + 1 + k) >= n) {
            cout << k << '\n';
            found = true;
        }
    }
    if (!found) {
        cout << -1 << '\n';
    }

    return 0;
}
""")

add("a53", "O(N+Q log N)", "O(N)",
    "長さ N の英小文字列、Q、Q 件の操作。0始まりで 1 i c は文字変更、2 l r は [l,r) の回文判定。異なる2つの法を使ってもハッシュ衝突の可能性は残る。",
    "abcba 3\n2 0 5\n1 0 z\n2 0 5\n", "Yes\nNo\n", r"""
#include <atcoder/all>

struct Hash {
    atcoder::modint998244353 h1 = 0, p1 = 1;
    atcoder::modint1000000007 h2 = 0, p2 = 1;
};

Hash op(Hash a, Hash b) {
    return {a.h1 * b.p1 + b.h1, a.p1 * b.p1, a.h2 * b.p2 + b.h2, a.p2 * b.p2};
}

Hash e() {
    return {};
}

Hash letter(char c) {
    return {c, 10007, c, 10009};
}

int main() {
    string s = "";
    int q = 0;
    cin >> s >> q;
    int n = s.size();
    vector<Hash> v;
    for (int i = 0; i < n; i++) {
        v.push_back(letter(s.at(i)));
    }
    // f は左から、b は右から読んだ区間のハッシュを返す。
    atcoder::segtree<Hash, op, e> f(v);
    reverse(v.begin(), v.end());
    atcoder::segtree<Hash, op, e> b(v);
    for (int step = 0; step < q; step++) {
        int type = 0, l = 0;
        cin >> type >> l;
        if (type == 1) {
            char c = '\0';
            cin >> c;
            f.set(l, letter(c));
            b.set(n - 1 - l, letter(c));
        } else {
            int r = 0;
            cin >> r;
            Hash x = f.prod(l, r);
            Hash y = b.prod(n - r, n - l);
            if (x.h1 == y.h1 && x.h2 == y.h2) {
                cout << "Yes\n";
            } else {
                cout << "No" << '\n';
            }
        }
    }

    return 0;
}
""")


add("a50", "O(N M log(N+1))", "O(L+N)",
    "N と N 個の文字列。各文字列について他の1本と共有できる接頭辞の最大長を入力順に出力。M は最大長、L は総文字数。",
    "4\nabc\nabxy\naxy\nz\n", "2\n2\n1\n0\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<pair<string, int>> words(n);
    vector<int> ans(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> words.at(i).first;
        words.at(i).second = i;
    }
    sort(words.begin(), words.end());
    for (int k = 1; k < n; k++) {
        int i = words.at(k - 1).second;
        int j = words.at(k).second;
        const string& a = words.at(k - 1).first;
        const string& b = words.at(k).first;
        int len = 0;
        while (len < (int)min(a.size(), b.size()) && a.at(len) == b.at(len)) {
            len++;
        }
        ans.at(i) = max(ans.at(i), len);
        ans.at(j) = max(ans.at(j), len);
    }
    for (int i = 0; i < n; i++) {
        cout << ans.at(i) << '\n';
    }

    return 0;
}
""")

add("a56", "O((N+M) log(N+M))", "O(N+M)",
    "長さ N, M の二値文字列 S, T（1 ≤ M ≤ N、N+M−1 ≤ 2²³）。T を S に重ねる全位置で不一致数を求め、最小値を出力。",
    "001011 101\n", "0\n", r"""
#include <atcoder/all>

int main() {
    string s = "", t = "";
    cin >> s >> t;
    int n = s.size(), m = t.size();
    reverse(t.begin(), t.end());
    vector<int> diff(n - m + 1, 0);
    for (int bit = 0; bit < 2; bit++) {
        char c = '0' + bit;
        vector<int> a(n, 0), b(m, 0);
        for (int i = 0; i < n; i++) {
            a.at(i) = s.at(i) == c;
        }
        for (int j = 0; j < m; j++) {
            b.at(j) = t.at(j) != c;
        }
        // 畳み込みの k + m - 1 番目が、ずらし幅 k の不一致数に対応。
        vector<int> v = atcoder::convolution(a, b);
        for (int k = 0; k <= n - m; k++) {
            diff.at(k) += v.at(k + m - 1);
        }
    }
    cout << *min_element(diff.begin(), diff.end()) << '\n';

    return 0;
}
""")

add("p79", "O(N)", "O(N)",
    "N と 1〜N の順列。サイクルの長さを最小要素の小さい順に列挙し、任意の2要素の交換で昇順にする最小交換回数を出力。",
    "6\n2 1 4 5 3 6\n", "2\n3\n1\n3\n", r"""
int main() {
    int n = 0;
    cin >> n;
    vector<int> p(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> p.at(i);
        p.at(i)--; // 0 始まりにそろえる
    }
    vector<bool> used(n, false);
    int moves = 0;
    for (int i = 0; i < n; i++) {
        if (!used.at(i)) {
            int len = 0;
            for (int v = i; !used.at(v); v = p.at(v)) {
                used.at(v) = true;
                len++;
            }
            cout << len << '\n';
            moves += len - 1;
        }
    }
    cout << moves << '\n';

    return 0;
}
""")

add("p105", "O(N M log(N+1))", "O(L+N)",
    "N と空でない文字列 N 個。全てを一度ずつ連結した辞書順最小の文字列を出力。M は最大文字列長、L は総文字数。",
    "3\nb\nba\nab\n", "abbab\n", r"""
bool concat_less(const string& x, const string& y) {
    return x + y < y + x; // 同じ連結結果なら同順位
}

int main() {
    int n = 0;
    cin >> n;
    vector<string> a(n, "");
    for (int i = 0; i < (int)a.size(); i++) {
        cin >> a.at(i);
    }
    sort(a.begin(), a.end(), concat_less);
    for (int i = 0; i < n; i++) {
        cout << a.at(i);
    }
    cout << '\n';

    return 0;
}
""")

add("c26", "O(N+M)", "O(N+M)",
    "長さ N, M の文字列 S, T。同じ文字が2個以上続く塊にその文字を追加する操作だけで S を T にできるか判定。",
    "abbc abbbbc\n", "Yes\n", r"""
vector<pair<char, int>> encode(const string& s) {
    vector<pair<char, int>> v;
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s.at(i);
        if (!v.empty()) {
            char last = v.back().first;
            if (last == c) {
                int& count = v.back().second;
                count++;
                continue;
            }
        }
        v.push_back({c, 1});
    }
    return v;
}

int main() {
    string s = "", t = "";
    cin >> s >> t;
    vector<pair<char, int>> a = encode(s);
    vector<pair<char, int>> b = encode(t);
    bool ok = a.size() == b.size();
    for (int i = 0; ok && i < (int)a.size(); i++) {
        char c = a.at(i).first;
        int x = a.at(i).second;
        char d = b.at(i).first;
        int y = b.at(i).second;
        ok = c == d && x <= y && (x >= 2 || x == y);
    }
    if (ok) {
        cout << "Yes\n";
    } else {
        cout << "No" << '\n';
    }

    return 0;
}
""")

add("p77", "O(N + M log(N+1))", "O(N+M)",
    "長さ N, M の英小文字列 S, T。S を繰り返す列の先頭から何文字あれば T を部分列として取れるか、最小の長さを出力。不可能なら −1。N, M ≤ 10⁶。",
    "abc cabc\n", "6\n", r"""
int main() {
    string s = "", t = "";
    cin >> s >> t;
    vector<vector<int>> pos(26, vector<int>());
    for (int i = 0; i < (int)s.size(); i++) {
        pos.at(s.at(i) - 'a').push_back(i);
    }
    long long offset = 0;
    int last = -1;
    for (int i = 0; i < (int)t.size(); i++) {
        char c = t.at(i);
        const vector<int>& v = pos.at(c - 'a');
        if (v.empty()) {
            cout << -1 << '\n';
            return 0;
        }
        int j = upper_bound(v.begin(), v.end(), last) - v.begin();
        if (j == (int)v.size()) {
            offset += s.size();
            j = 0;
        }
        last = v.at(j);
    }
    cout << offset + last + 1 << '\n';

    return 0;
}
""")
