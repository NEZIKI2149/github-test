"""グラフの応用例。頂点・辺・盤面の座標は 0 始まり。"""

SAMPLES = {}


def add(key, time, mem, fmt, inp, out, code):
    assert key not in SAMPLES
    SAMPLES[key] = (time, mem, fmt, inp, out, code.strip() + "\n")


add('p0', 'O(N + Q α(N))', 'O(N)',
    'N Q と Q 個の操作。頂点は 0 始まり。0 u v は辺を追加、1 u v は連結なら 1、別なら 0 を出力。2 u は u の成分サイズと現在の成分数を出力。',
    '4 6\n0 0 1\n1 0 2\n0 1 2\n0 0 2\n1 0 2\n2 0\n', '0\n1\n3 2\n', r"""
#include <atcoder/all>

int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    atcoder::dsu uf(n); // 最初は各頂点が別々の成分。
    int groups = n;
    for (int query = 0; query < q; query++) {
        int t = 0, u = 0, v = 0;
        cin >> t >> u;
        if (t == 2) {
            cout << uf.size(u) << ' ' << groups << '\n';
            continue;
        }
        cin >> v;
        if (t == 1) {
            cout << uf.same(u, v) << '\n';
        } else if (!uf.same(u, v)) {
            uf.merge(u, v);
            groups--;
        }
    }

    return 0;
}
""")

add('p4', 'O(N + M)', 'O(N + M)',
    'N M と無向辺 u v が M 本。頂点 0 から N−1 までの最短距離と最短経路数を 10⁹+7 で割った余りを出力。到達不能なら −1 0。',
    '4 4\n0 1\n0 2\n1 3\n2 3\n', '2 2\n', r"""
int main() {
    const int MOD = 1'000'000'007;
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<int>> g(n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
    }
    vector<int> dist(n, -1), ways(n, 0);
    queue<int> q;
    dist.at(0) = 0;
    ways.at(0) = 1;
    q.push(0);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (dist.at(v) == -1) {
                dist.at(v) = dist.at(u) + 1;
                q.push(v);
            }
            // 初訪問も含め、最短距離を保つ辺からだけ足す。
            if (dist.at(v) == dist.at(u) + 1) {
                ways.at(v) = (ways.at(v) + ways.at(u)) % MOD;
            }
        }
    }
    cout << dist.back() << ' ' << ways.back() << '\n';

    return 0;
}
""")

add('p6', 'O(N × N!)', 'O(N + M)',
    'N M と単純無向グラフの辺 u v w が M 本。頂点は 0 始まり、N ≤ 10、重みは 0 以上 10⁹ 以下。始点を自由に選び、同じ頂点を二度通らない経路の最大重みを出力。',
    '4 4\n0 1 3\n0 2 2\n1 2 1\n1 3 5\n', '10\n', r"""
void dfs(int u, long long cost, const vector<vector<pair<int, int>>>& g, vector<bool>& used,
         long long& best) {
    best = max(best, cost);
    used.at(u) = true;
    for (int j = 0; j < int(g.at(u).size()); j++) {
        int v = g.at(u).at(j).first;
        int w = g.at(u).at(j).second;
        if (!used.at(v)) {
            dfs(v, cost + w, g, used, best);
        }
    }
    used.at(u) = false; // 別の経路では u を使ってよい。
}

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        g.at(u).push_back({v, w});
        g.at(v).push_back({u, w});
    }
    vector<bool> used(n, false);
    long long best = 0;
    for (int s = 0; s < n; s++) {
        dfs(s, 0, g, used, best);
    }
    cout << best << '\n';

    return 0;
}
""")

add('a20', 'O(N + M)', 'O(N + M)',
    'N M と有向辺 u v w が M 本。費用 w は 0 または 1。頂点 0 から N−1 までの最小費用を出力。到達不能なら −1。',
    '4 5\n0 1 1\n0 2 0\n2 1 0\n1 3 1\n2 3 1\n', '1\n', r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        g.at(u).push_back({v, w});
    }
    vector<int> dist(n, n);
    deque<pair<int, int>> dq;
    dist.at(0) = 0;
    dq.push_back({0, 0});
    while (!dq.empty()) {
        int d = dq.front().first;
        int u = dq.front().second;
        dq.pop_front();
        if (d != dist.at(u)) {
            continue; // より安い経路が見つかった。
        }
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j).first;
            int w = g.at(u).at(j).second;
            if (d + w >= dist.at(v)) {
                continue;
            }
            dist.at(v) = d + w;
            if (w == 0) {
                dq.push_front({d, v});
            } else {
                dq.push_back({d + 1, v});
            }
        }
    }
    if (dist.back() == n) {
        cout << -1 << '\n';
    } else {
        cout << dist.back() << '\n';
    }

    return 0;
}
""")

add('p24', 'O(HW)', 'O(HW)',
    'H W と #（陸）・.（空白）の盤面 H 行。陸は斜めを含む 8 方向、空白は上下左右でつながる。島の数と、外側に通じない空白領域の数を出力。',
    '3 5\n###.#\n#.#..\n###..\n', '2 1\n', r"""
void fill_area(int i, int j, vector<string>& a) {
    int h = int(a.size()) - 2;
    int w = int(a.at(0).size()) - 2;
    char c = a.at(i).at(j);
    queue<pair<int, int>> q;
    q.push({i, j});
    a.at(i).at(j) = '*';
    while (!q.empty()) {
        int x = q.front().first;
        int y = q.front().second;
        q.pop();
        for (int dx = -1; dx <= 1; dx++) {
            for (int dy = -1; dy <= 1; dy++) {
                if (c == '.' && dx != 0 && dy != 0) {
                    continue;
                }
                int r = x + dx, s = y + dy;
                if (r < 0 || r > h + 1 || s < 0 || s > w + 1) {
                    continue;
                }
                if (a.at(r).at(s) != c) {
                    continue;
                }
                a.at(r).at(s) = '*';
                q.push({r, s});
            }
        }
    }
}

int main() {
    int h = 0, w = 0;
    cin >> h >> w;
    vector<string> a(h + 2, string(w + 2, '.'));
    for (int i = 1; i <= h; i++) {
        for (int j = 1; j <= w; j++) {
            cin >> a.at(i).at(j);
        }
    }

    fill_area(0, 0, a); // 外とつながる空白を先に消す。
    int islands = 0, holes = 0;
    for (int i = 1; i <= h; i++) {
        for (int j = 1; j <= w; j++) {
            if (a.at(i).at(j) == '*') {
                continue;
            }
            if (a.at(i).at(j) == '#') {
                islands++;
            } else {
                holes++;
            }
            fill_area(i, j, a);
        }
    }
    cout << islands << ' ' << holes << '\n';

    return 0;
}
""")

add('p33', 'O(N + M + S)', 'O(N + M + S)',
    'N 人、M 組。続く M 行は組の人数 K とメンバー K 人の番号（0 始まり）。S は延べ人数。同じ組の人へ 1 手で移れるとき、0 から N−1 までの最小手数を出力。到達不能なら −1。',
    '5 2\n3 0 1 2\n3 1 3 4\n', '2\n', r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<int>> g(n + m, vector<int>());
    for (int i = 0; i < m; i++) {
        int k = 0;
        cin >> k;
        for (int j = 0; j < k; j++) {
            int u = 0;
            cin >> u;
            g.at(u).push_back(n + i);
            g.at(n + i).push_back(u);
        }
    }
    vector<int> d(n + m, -1);
    queue<int> q;
    q.push(0);
    d.at(0) = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (d.at(v) != -1) {
                continue;
            }
            d.at(v) = d.at(u) + 1;
            q.push(v);
        }
    }
    // 人 → 組 → 人 の 2 辺で 1 手。
    if (d.at(n - 1) == -1) {
        cout << -1 << '\n';
    } else {
        cout << d.at(n - 1) / 2 << '\n';
    }

    return 0;
}
""")

add('a25', 'O(N)', 'O(N)',
    'N と各頂点の行き先 N 個（0 始まり）。閉路上の頂点数と、到達可能な順序対 (始点, 終点) の総数を出力。自分自身も数える。',
    '5\n1 2 1 2 4\n', '3 11\n', r"""
int main() {
    int n = 0;
    cin >> n;
    vector<int> to(n, 0), deg(n, 0), order;
    for (int i = 0; i < n; i++) {
        cin >> to.at(i);
        int v = to.at(i);
        deg.at(v)++;
    }
    for (int i = 0; i < n; i++) {
        if (deg.at(i) == 0) {
            order.push_back(i);
        }
    }
    for (int i = 0; i < int(order.size()); i++) {
        int v = to.at(order.at(i));
        deg.at(v)--;
        if (deg.at(v) == 0) {
            order.push_back(v);
        }
    }
    vector<int> reach(n, 0);
    for (int s = 0; s < n; s++) {
        if (deg.at(s) == 0 || reach.at(s) > 0) {
            continue;
        }
        int len = 1;
        for (int v = to.at(s); v != s; v = to.at(v)) {
            len++;
        }
        int v = s;
        do {
            reach.at(v) = len;
            v = to.at(v);
        } while (v != s);
    }
    reverse(order.begin(), order.end());
    for (int i = 0; i < int(order.size()); i++) {
        int u = order.at(i);
        reach.at(u) = 1 + reach.at(to.at(u));
    }
    cout << n - int(order.size()) << ' ' << accumulate(reach.begin(), reach.end(), 0LL) << '\n';

    return 0;
}
""")

add('p17', 'O(HW)', 'O(HW)',
    'H W と盤面 H 行。S から G へ上下左右に 1 歩、または同じ英小文字に 1 回のワープで移れる。# は壁、. は空き。最小手数を出力。到達不能なら −1。',
    '3 5\nSa###\n#####\n##a.G\n', '4\n', r"""
void visit(int u, int v, vector<int>& d, queue<int>& q) {
    if (d.at(v) != -1) {
        return;
    }
    d.at(v) = d.at(u) + 1;
    q.push(v);
}

int main() {
    int h = 0, w = 0;
    cin >> h >> w;
    vector<string> a(h, "");
    vector<vector<int>> warp(26, vector<int>());
    int s = -1, t = -1;
    for (int i = 0; i < h; i++) {
        cin >> a.at(i);
        for (int j = 0; j < w; j++) {
            char c = a.at(i).at(j);
            int u = i * w + j;
            if (c == 'S') {
                s = u;
            }
            if (c == 'G') {
                t = u;
            }
            if ('a' <= c && c <= 'z') {
                warp.at(c - 'a').push_back(u);
            }
        }
    }
    vector<int> d(h * w, -1);
    queue<int> q;
    d.at(s) = 0;
    q.push(s);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        int i = u / w, j = u % w;
        const array<int, 4> di = {1, -1, 0, 0}, dj = {0, 0, 1, -1};
        for (int k = 0; k < 4; k++) {
            int x = i + di.at(k), y = j + dj.at(k);
            if (x < 0 || x >= h || y < 0 || y >= w || a.at(x).at(y) == '#') {
                continue;
            }
            visit(u, x * w + y, d, q);
        }
        char c = a.at(i).at(j);
        if ('a' <= c && c <= 'z') {
            vector<int>& targets = warp.at(c - 'a');
            for (int k = 0; k < int(targets.size()); k++) {
                visit(u, targets.at(k), d, q);
            }
            targets.clear(); // 次回以降は展開しない。
        }
    }
    cout << d.at(t) << '\n';

    return 0;
}
""")

add('p20', 'O(N)', 'O(N)',
    'N K と各頂点の行き先 N 個、得点 N 個。頂点 0 から K 回、現在地の得点を受け取ってから移動する。最後の頂点と合計点を出力。0 ≤ K ≤ 10¹⁸、得点は 0〜9。',
    '4 8\n1 2 3 1\n1 2 3 4\n', '2 21\n', r"""
int main() {
    int n = 0;
    long long k = 0;
    cin >> n >> k;
    vector<int> to(n, 0), point(n, 0), first(n, -1), path;
    for (int i = 0; i < n; i++) {
        cin >> to.at(i);
    }
    for (int i = 0; i < n; i++) {
        cin >> point.at(i);
    }
    vector<long long> sum{0};
    int u = 0;
    while (first.at(u) == -1) {
        first.at(u) = int(path.size());
        path.push_back(u);
        sum.push_back(sum.back() + point.at(u));
        u = to.at(u);
    }
    int start = first.at(u), period = int(path.size()) - start;
    long long extra = 0;
    if (k >= start) {
        extra = (k - start) / period * (sum.back() - sum.at(start));
        k = start + (k - start) % period;
    }
    cout << path.at(k) << ' ' << sum.at(k) + extra << '\n';

    return 0;
}
""")

add('p12', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と無向辺 u v w が M 本。頂点は 0 始まり、費用は 0〜10⁹。全頂点をつなぐ最小費用を出力。不可能なら −1。',
    '4 5\n0 1 2\n0 2 1\n1 2 4\n1 3 3\n2 3 8\n', '6\n', r"""
#include <atcoder/all>

struct Edge {
    int from = 0;
    int to = 0;
    int weight = 0;

    bool operator<(const Edge& other) const {
        return weight < other.weight;
    }
};

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<Edge> edges(m);
    for (int i = 0; i < m; i++) {
        cin >> edges.at(i).from >> edges.at(i).to >> edges.at(i).weight;
    }
    sort(edges.begin(), edges.end());
    atcoder::dsu uf(n); // 既につながる頂点間の辺は閉路を作るため採らない。
    long long cost = 0;
    for (int i = 0; i < m; i++) {
        int u = edges.at(i).from;
        int v = edges.at(i).to;
        int w = edges.at(i).weight;
        if (uf.same(u, v)) {
            continue;
        }
        uf.merge(u, v);
        cost += w;
    }
    if (uf.size(0) == n) {
        cout << cost << '\n';
    } else {
        cout << -1 << '\n';
    }

    return 0;
}
""")

add('p15', 'O(N)', 'O(N)',
    'N と木の無向辺 u v が N−1 本。頂点 0 を根とし、頂点番号順に親（根は −1）、深さ、本人を含む部分木のサイズを出力。',
    '4\n0 1\n0 2\n1 3\n', '-1 0 4\n0 1 2\n0 1 1\n1 2 1\n', r"""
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
    vector<int> parent(n, -1), depth(n, 0), size(n, 1), order{0};
    for (int i = 0; i < n; i++) {
        int u = order.at(i);
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (v == parent.at(u)) {
                continue;
            }
            parent.at(v) = u;
            depth.at(v) = depth.at(u) + 1;
            order.push_back(v);
        }
    }
    for (int i = n - 1; i > 0; i--) {
        int u = order.at(i);
        size.at(parent.at(u)) += size.at(u);
    }
    for (int v = 0; v < n; v++) {
        cout << parent.at(v) << ' ' << depth.at(v) << ' ' << size.at(v) << '\n';
    }

    return 0;
}
""")

add('a27', 'O(N)', 'O(N)',
    'N と木の無向辺 u v w が N−1 本。頂点は 0 始まり、重みは 0〜10⁹。直径の長さと、始点・終点を自由に選んで全頂点を訪問する最短距離を出力。',
    '4\n0 1 2\n1 2 4\n1 3 3\n', '7 11\n', r"""
pair<int, long long> farthest(int s, const vector<vector<pair<int, int>>>& g) {
    int n = int(g.size());
    vector<long long> d(n, -1);
    vector<int> order{s};
    d.at(s) = 0;
    for (int i = 0; i < n; i++) {
        int u = order.at(i);
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j).first;
            int w = g.at(u).at(j).second;
            if (d.at(v) != -1) {
                continue;
            }
            d.at(v) = d.at(u) + w;
            order.push_back(v);
        }
    }
    int t = int(max_element(d.begin(), d.end()) - d.begin());
    return {t, d.at(t)};
}

int main() {
    int n = 0;
    cin >> n;
    long long total = 0;
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    for (int i = 1; i < n; i++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        g.at(u).push_back({v, w});
        g.at(v).push_back({u, w});
        total += w;
    }
    int a = farthest(0, g).first;
    // a からの最大距離が直径。終点までは折り返さずに済む。
    long long diameter = farthest(a, g).second;
    cout << diameter << ' ' << 2 * total - diameter << '\n';

    return 0;
}
""")

add('a21', 'O(N + M + K)', 'O(N + M)',
    'N M K、無向辺 u v b が M 本、切替可能な K 頂点。開始時のモードは 0。辺はモードが b（0 または 1）のときだけ渡れる。切替は無料。頂点 0 から N−1 までの最小移動回数を出力。到達不能なら −1。',
    '4 3 1\n0 1 0\n1 2 1\n2 3 1\n1\n', '3\n', r"""
int main() {
    int n = 0, m = 0, k = 0;
    cin >> n >> m >> k;
    // 状態の番号は 2 × 頂点 + モード。
    vector<vector<int>> g(2 * n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, b = 0;
        cin >> u >> v >> b;
        g.at(2 * u + b).push_back(2 * v + b);
        g.at(2 * v + b).push_back(2 * u + b);
    }
    vector<bool> sw(n, false);
    for (int step = 0; step < k; step++) {
        int u = 0;
        cin >> u;
        sw.at(u) = true;
    }
    const int INF = 2 * n;
    vector<int> d(2 * n, INF);
    deque<pair<int, int>> dq;
    dq.push_back({0, 0});
    d.at(0) = 0;
    while (!dq.empty()) {
        int cost = dq.front().first;
        int u = dq.front().second;
        dq.pop_front();
        if (cost != d.at(u)) {
            continue;
        }
        // 最下位ビットの反転で、同じ頂点の別モードへ切り替える。
        if (sw.at(u / 2) && d.at(u ^ 1) > cost) {
            d.at(u ^ 1) = cost;
            dq.push_front({cost, u ^ 1});
        }
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (d.at(v) <= cost + 1) {
                continue;
            }
            d.at(v) = cost + 1;
            dq.push_back({cost + 1, v});
        }
    }
    int ans = min(d.at(2 * n - 2), d.at(2 * n - 1));
    if (ans == INF) {
        cout << -1 << '\n';
    } else {
        cout << ans << '\n';
    }

    return 0;
}
""")

add('a16', 'O(N + M α(N))', 'O(N + M)',
    'N M と無向辺 u v が M 本（頂点は 0 始まり）。入力順に 1 本ずつ削除するたび、互いに行き来できない頂点の組数を出力。',
    '4 3\n0 1\n1 2\n2 3\n', '3\n5\n6\n', r"""
#include <atcoder/all>

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<pair<int, int>> edges(m);
    for (int i = 0; i < m; i++) {
        cin >> edges.at(i).first >> edges.at(i).second;
    }

    atcoder::dsu uf(n); // 辺を戻すごとに、成分の併合とサイズの取得を行う。
    vector<long long> ans(m, 0);
    long long pairs = 1LL * n * (n - 1) / 2;
    for (int i = m - 1; i >= 0; i--) {
        ans.at(i) = pairs; // 辺 i を戻す直前が、削除直後の状態。
        int u = edges.at(i).first;
        int v = edges.at(i).second;
        if (uf.same(u, v)) {
            continue;
        }
        pairs -= 1LL * uf.size(u) * uf.size(v);
        uf.merge(u, v);
    }
    for (int i = 0; i < int(ans.size()); i++) {
        cout << ans.at(i) << '\n';
    }

    return 0;
}
""")

add('p10', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と有向辺 u v w が M 本。移動費は 0〜10⁹。頂点 0 から各頂点へ行き、0 に戻る最小費用を頂点番号順に出力。往復できなければ −1。',
    '4 4\n0 1 1\n1 2 3\n2 0 2\n0 3 1\n', '0\n6\n6\n-1\n', r"""
vector<long long> dijkstra(const vector<vector<pair<int, int>>>& graph) {
    int n = int(graph.size());
    const long long INF = 1LL << 60;
    using State = pair<long long, int>;
    priority_queue<State, vector<State>, greater<State>> pq;
    vector<long long> dist(n, INF);
    dist.at(0) = 0;
    pq.push({0, 0});
    while (!pq.empty()) {
        long long d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d != dist.at(u)) {
            continue;
        }
        for (int j = 0; j < int(graph.at(u).size()); j++) {
            int v = graph.at(u).at(j).first;
            int w = graph.at(u).at(j).second;
            if (d + w >= dist.at(v)) {
                continue;
            }
            dist.at(v) = d + w;
            pq.push({dist.at(v), v});
        }
    }
    return dist;
}

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<pair<int, int>>> g(n), rev(n);
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        g.at(u).push_back({v, w});
        rev.at(v).push_back({u, w});
    }
    const long long INF = 1LL << 60;
    vector<long long> go = dijkstra(g);
    vector<long long> back = dijkstra(rev);
    for (int i = 0; i < n; i++) {
        if (go.at(i) == INF || back.at(i) == INF) {
            cout << -1 << '\n';
        } else {
            cout << go.at(i) + back.at(i) << '\n';
        }
    }

    return 0;
}
""")

add('a15', 'O(N + M α(N))', 'O(N + M)',
    'N M と単純無向グラフの辺 u v が M 本（0 始まり）。全成分で頂点数と辺数が等しいかを Yes / No で出力し、成分をまたがず追加できる辺の総数を出力。',
    '5 4\n0 1\n1 2\n2 0\n2 3\n', 'No\n2\n', r"""
#include <atcoder/all>

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    atcoder::dsu uf(n); // 連結成分ごとに代表を一つ決める。
    vector<pair<int, int>> edges(m);
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        edges.at(i) = {u, v};
        uf.merge(u, v);
    }
    // 代表が確定してから 1 辺につき 1 回数える。
    vector<int> count(n, 0);
    for (int i = 0; i < m; i++) {
        int u = edges.at(i).first;
        int root = uf.leader(u);
        count.at(root)++;
    }
    bool ok = true;
    long long missing = 0;
    for (int u = 0; u < n; u++) {
        if (uf.leader(u) != u) {
            continue;
        }
        long long size = uf.size(u);
        if (size != count.at(u)) {
            ok = false;
        }
        missing += size * (size - 1) / 2 - count.at(u);
    }
    if (ok) {
        cout << "Yes\n";
    } else {
        cout << "No\n";
    }
    cout << missing << '\n';

    return 0;
}
""")

add('p23', 'O(N + M)', 'O(N + M)',
    'N M と依存関係 u v が M 個。作業は 0 始まりで各 1 日、u の翌日以降に v を開始できる。実行順が一意なら Unique、複数なら Multiple とし、並行作業を許した最少日数も出力。閉路なら Cycle のみ。',
    '4 4\n0 1\n0 2\n1 3\n2 3\n', 'Multiple 3\n', r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<int>> g(n, vector<int>());
    vector<int> deg(n, 0), day(n, 1);
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        deg.at(v)++;
    }
    queue<int> q;
    for (int u = 0; u < n; u++) {
        if (deg.at(u) == 0) {
            q.push(u);
        }
    }
    bool unique = true;
    int done = 0;
    while (!q.empty()) {
        if (q.size() > 1) {
            unique = false;
        }
        int u = q.front();
        q.pop();
        done++;
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            day.at(v) = max(day.at(v), day.at(u) + 1);
            deg.at(v)--;
            if (deg.at(v) == 0) {
                q.push(v);
            }
        }
    }
    if (done < n) {
        cout << "Cycle\n";
    } else {
        if (unique) {
            cout << "Unique ";
        } else {
            cout << "Multiple ";
        }
        cout << *max_element(day.begin(), day.end()) << '\n';
    }

    return 0;
}
""")

add('p39', 'O(N² + M²)', 'O(N² + M)',
    'N M、各頂点の色 N 個、無向辺 u v が M 本。頂点 0 と N−1 で始めた 2 人が毎手同時に 1 辺進む。移動後の 2 色は異なる必要がある。位置を交換する最小手数を出力。不可能なら −1。',
    '4 3\n0 1 0 1\n0 1\n1 2\n2 3\n', '3\n', r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<int> color(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> color.at(i);
    }
    vector<vector<int>> g(n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
    }
    vector<vector<int>> d(n, vector<int>(n, -1));
    queue<pair<int, int>> q;
    d.at(0).at(n - 1) = 0;
    q.push({0, n - 1});
    while (!q.empty()) {
        int u = q.front().first;
        int v = q.front().second;
        q.pop();
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int x = g.at(u).at(j);
            for (int k = 0; k < int(g.at(v).size()); k++) {
                int y = g.at(v).at(k);
                if (color.at(x) == color.at(y) || d.at(x).at(y) != -1) {
                    continue;
                }
                d.at(x).at(y) = d.at(u).at(v) + 1;
                q.push({x, y});
            }
        }
    }
    cout << d.at(n - 1).at(0) << '\n';

    return 0;
}
""")

add('a30', 'O(N + Q log(N + 1))', 'O(N)',
    'N Q、頂点 1〜N−1 の親を順に N−1 個、質問 u d が Q 個。頂点 0 を根とし、u の部分木に含まれる根からの深さ d の頂点数を出力。0 ≤ d < N。',
    '6 3\n0 0 1 1 2\n1 2\n0 2\n1 0\n', '2\n3\n0\n', r"""
int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    vector<vector<int>> child(n), by_depth(n);
    for (int v = 1; v < n; v++) {
        int p = 0;
        cin >> p;
        child.at(p).push_back(v);
    }
    int timer = 0;
    vector<int> in(n, 0), out(n, 0), depth(n, 0);
    vector<int> stack{0};
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        if (u < 0) {
            out.at(~u) = timer;
            continue;
        }
        in.at(u) = timer;
        timer++;
        by_depth.at(depth.at(u)).push_back(in.at(u));
        stack.push_back(~u); // ~u は負の値。子の処理後に再び反転して頂点番号に戻す。
        for (int j = 0; j < int(child.at(u).size()); j++) {
            int v = child.at(u).at(j);
            depth.at(v) = depth.at(u) + 1;
            stack.push_back(v);
        }
    }
    for (int query = 0; query < q; query++) {
        int u = 0, d = 0;
        cin >> u >> d;
        const vector<int>& a = by_depth.at(d);
        int l = lower_bound(a.begin(), a.end(), in.at(u)) - a.begin();
        int r = lower_bound(a.begin(), a.end(), out.at(u)) - a.begin();
        cout << r - l << '\n';
    }

    return 0;
}
""")

add('p41', 'O(N + M)', 'O(N + M)',
    'N M と有向辺 u v が M 本。頂点は 0 始まり。自己ループも閉路に含め、閉路へ到達できる頂点の総数を出力。ACL の SCC は再帰を使うため深いグラフではスタックサイズに注意。',
    '6 6\n0 1\n1 2\n2 1\n3 0\n4 4\n3 5\n', '5\n', r"""
#include <atcoder/all>

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    atcoder::scc_graph g(n);
    vector<pair<int, int>> edges(m);
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        edges.at(i) = {u, v};
        g.add_edge(u, v);
    }
    // ACL は強連結成分をトポロジカル順に返す。
    vector<vector<int>> groups = g.scc();
    int k = int(groups.size());
    vector<int> id(n, 0);
    vector<bool> ok(k, false);
    vector<vector<int>> dag(k, vector<int>());
    for (int i = 0; i < k; i++) {
        for (int j = 0; j < int(groups.at(i).size()); j++) {
            int u = groups.at(i).at(j);
            id.at(u) = i;
        }
        ok.at(i) = groups.at(i).size() >= 2;
    }
    for (int j = 0; j < int(edges.size()); j++) {
        int u = edges.at(j).first;
        int v = edges.at(j).second;
        if (u == v) {
            ok.at(id.at(u)) = true;
        }
        if (id.at(u) != id.at(v)) {
            dag.at(id.at(u)).push_back(id.at(v));
        }
    }
    int ans = 0;
    for (int i = k - 1; i >= 0; i--) {
        for (int j = 0; j < int(dag.at(i).size()); j++) {
            int to = dag.at(i).at(j);
            if (ok.at(to)) {
                ok.at(i) = true;
            }
        }
        if (ok.at(i)) {
            ans += int(groups.at(i).size());
        }
    }
    cout << ans << '\n';

    return 0;
}
""")

add('a17', 'O(N log²(N + 1) + Q log(N + 1))', 'O(N)',
    'N Q、各頂点の色 N 個、操作 Q 個。0 u v で併合。1 u c は u と同じ成分の色 c の人数、2 u k は同成分で k 番目に大きい頂点番号を出力（1 ≤ k ≤ 10、足りなければ −1）。頂点は 0 始まり。',
    '4 6\n3 1 3 2\n0 0 2\n0 2 3\n1 0 3\n2 0 2\n2 3 4\n1 1 3\n', '2\n2\n-1\n0\n', r"""
#include <atcoder/all>

int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    atcoder::dsu uf(n);
    vector<map<int, int>> freq(n);
    vector<vector<int>> top(n, vector<int>());
    for (int u = 0; u < n; u++) {
        int c = 0;
        cin >> c;
        freq.at(u)[c] = 1;
        top.at(u).push_back(u);
    }
    for (int query = 0; query < q; query++) {
        int t = 0, u = 0, x = 0;
        cin >> t >> u >> x;
        int a = uf.leader(u);
        if (t == 1) {
            // 存在しない色を map に登録しない。
            if (freq.at(a).contains(x)) {
                cout << freq.at(a).at(x) << '\n';
            } else {
                cout << 0 << '\n';
            }
        } else if (t == 2) {
            if (int(top.at(a).size()) < x) {
                cout << -1 << '\n';
            } else {
                cout << top.at(a).at(x - 1) << '\n';
            }
        } else {
            int b = uf.leader(x);
            if (a == b) {
                continue;
            }
            int root = uf.merge(a, b); // ACL の merge は併合後の代表を返す。
            if (root == b) {
                swap(a, b);
            }
            // a が新しい代表。小さい成分のデータを a に移す。
            const map<int, int>& small = freq.at(b);
            for (map<int, int>::const_iterator it = small.begin(); it != small.end(); it++) {
                int c = it->first;
                int count = it->second;
                freq.at(a)[c] += count;
            }
            freq.at(b).clear();
            for (int i = 0; i < int(top.at(b).size()); i++) {
                top.at(a).push_back(top.at(b).at(i));
            }
            sort(top.at(a).begin(), top.at(a).end(), greater<int>());
            if (top.at(a).size() > 10) {
                top.at(a).resize(10);
            }
        }
    }

    return 0;
}
""")

add('a31', 'O((N + Q) log(N + 1))', 'O(N log(N + 1))',
    'N Q と木の無向辺 u v w が N−1 本。頂点と入力順の辺番号は 0 始まり。1 i w で辺 i の重みを w（0〜10⁹）に変更し、2 u v で 2 点間の距離を出力。',
    '4 4\n0 1 5\n1 2 2\n1 3 3\n2 2 3\n1 1 7\n2 2 3\n2 0 2\n', '5\n10\n12\n', r"""
#include <atcoder/all>

int lca(int u, int v, const vector<int>& depth, const vector<vector<int>>& up) {
    int log = int(up.size());
    // 深さの差を二進数で見て、立ったビットの分だけ祖先へ進む。
    if (depth.at(u) < depth.at(v)) {
        swap(u, v);
    }
    int diff = depth.at(u) - depth.at(v);
    for (int j = 0; j < log; j++) {
        if (((diff >> j) & 1) == 1) {
            u = up.at(j).at(u);
        }
    }
    if (u == v) {
        return u;
    }
    for (int j = log - 1; j >= 0; j--) {
        if (up.at(j).at(u) == up.at(j).at(v)) {
            continue;
        }
        u = up.at(j).at(u);
        v = up.at(j).at(v);
    }
    return up.at(0).at(u);
}

void add(int i, long long delta, const vector<int>& child, const vector<int>& in,
         const vector<int>& out, atcoder::fenwick_tree<long long>& bit) {
    // 往路と復路の差分を BIT に置き、部分木の中だけ重みを変える。
    int v = child.at(i);
    bit.add(in.at(v), delta);
    bit.add(out.at(v), -delta);
}

int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    vector<long long> w(n - 1, 0);
    for (int i = 0; i < n - 1; i++) {
        int u = 0, v = 0;
        cin >> u >> v >> w.at(i);
        g.at(u).push_back({v, i});
        g.at(v).push_back({u, i});
    }
    int log = bit_width(unsigned(n));
    vector<vector<int>> up(log, vector<int>(n, 0));
    vector<int> depth(n, 0), in(n, 0), out(n, 0), child(n - 1, 0), stack{0};
    int timer = 0;
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        if (u < 0) {
            out.at(~u) = timer;
            timer++;
            continue;
        }
        in.at(u) = timer;
        timer++;
        stack.push_back(~u); // ~u は負の値。退場時にもう一度反転して頂点へ戻す。
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j).first;
            int i = g.at(u).at(j).second;
            if (v == up.at(0).at(u)) {
                continue;
            }
            up.at(0).at(v) = u;
            depth.at(v) = depth.at(u) + 1;
            child.at(i) = v;
            stack.push_back(v);
        }
    }
    for (int j = 1; j < log; j++) {
        for (int i = 0; i < n; i++) {
            up.at(j).at(i) = up.at(j - 1).at(up.at(j - 1).at(i));
        }
    }

    atcoder::fenwick_tree<long long> bit(2 * n);
    for (int i = 0; i < n - 1; i++) {
        add(i, w.at(i), child, in, out, bit);
    }

    for (int query = 0; query < q; query++) {
        int t = 0, x = 0, y = 0;
        cin >> t >> x >> y;
        if (t == 1) {
            add(x, y - w.at(x), child, in, out, bit);
            w.at(x) = y;
        } else {
            int ancestor = lca(x, y, depth, up);
            long long dx = bit.sum(0, in.at(x) + 1);
            long long dy = bit.sum(0, in.at(y) + 1);
            long long da = bit.sum(0, in.at(ancestor) + 1);
            cout << dx + dy - 2 * da << '\n';
        }
    }

    return 0;
}
""")

add('a24', 'O(N³ + QN² + M)', 'O(N² + M + Q)',
    'N M Q と無向辺 u v w が M 本（重みは 0〜10⁹）。1 i で未削除の辺 i を削除。2 u v で最短距離を出力し、到達不能なら −1。頂点と入力順の辺番号は 0 始まり。',
    '3 3 5\n0 1 2\n1 2 3\n0 2 8\n2 0 2\n1 1\n2 0 2\n1 2\n2 0 2\n', '5\n8\n-1\n', r"""
struct Edge {
    int from = 0;
    int to = 0;
    int weight = 0;
};

struct Query {
    int type = 0;
    int a = 0;
    int b = 0;
};

int main() {
    int n = 0, m = 0, q = 0;
    cin >> n >> m >> q;
    vector<Edge> edges(m);
    vector<Query> queries(q);
    for (int i = 0; i < m; i++) {
        cin >> edges.at(i).from >> edges.at(i).to >> edges.at(i).weight;
    }
    vector<bool> erased(m, false);
    for (int i = 0; i < q; i++) {
        Query& query = queries.at(i);
        cin >> query.type >> query.a;
        if (query.type == 1) {
            erased.at(query.a) = true;
        } else {
            cin >> query.b;
        }
    }
    const long long INF = 1LL << 60;
    vector<vector<long long>> d(n, vector<long long>(n, INF));
    for (int i = 0; i < n; i++) {
        d.at(i).at(i) = 0;
    }
    for (int i = 0; i < m; i++) {
        if (erased.at(i)) {
            continue;
        }
        int u = edges.at(i).from;
        int v = edges.at(i).to;
        int w = edges.at(i).weight;
        d.at(u).at(v) = min(d.at(u).at(v), static_cast<long long>(w));
        d.at(v).at(u) = d.at(u).at(v);
    }
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                d.at(i).at(j) = min(d.at(i).at(j), d.at(i).at(k) + d.at(k).at(j));
            }
        }
    }

    reverse(queries.begin(), queries.end());
    vector<long long> ans;
    for (int index = 0; index < q; index++) {
        int t = queries.at(index).type;
        int a = queries.at(index).a;
        int b = queries.at(index).b;
        if (t == 2) {
            if (d.at(a).at(b) == INF) {
                ans.push_back(-1);
            } else {
                ans.push_back(d.at(a).at(b));
            }
            continue;
        }
        int u = edges.at(a).from;
        int v = edges.at(a).to;
        int w = edges.at(a).weight;
        // 更新中の値が混ざらないよう、追加前の距離をコピーしておく。
        vector<long long> du = d.at(u);
        vector<long long> dv = d.at(v);
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                d.at(i).at(j) =
                    min({d.at(i).at(j), du.at(i) + w + dv.at(j), dv.at(i) + w + du.at(j)});
            }
        }
    }
    reverse(ans.begin(), ans.end());
    for (int i = 0; i < int(ans.size()); i++) {
        cout << ans.at(i) << '\n';
    }

    return 0;
}
""")

add('p43', 'O(N + M)', 'O(N + M)',
    'N M と単純無向グラフの辺 u v が M 本（0 始まり）。1 本だけ追加しても二部グラフになる未接続の頂点の組数を出力。元から二部グラフでなければ 0。',
    '5 3\n0 1\n1 2\n3 4\n', '6\n', r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<int>> g(n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
    }
    vector<int> color(n, -1);
    long long ans = -static_cast<long long>(m), seen = 0;
    for (int s = 0; s < n; s++) {
        if (color.at(s) != -1) {
            continue;
        }
        queue<int> q;
        color.at(s) = 0;
        q.push(s);
        vector<long long> count(2, 0);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            count.at(color.at(u))++;
            for (int j = 0; j < int(g.at(u).size()); j++) {
                int v = g.at(u).at(j);
                if (color.at(v) == color.at(u)) {
                    cout << 0 << '\n';
                    return 0;
                }
                if (color.at(v) != -1) {
                    continue;
                }
                color.at(v) = color.at(u) ^ 1; // 0 と 1 を入れ替えて隣と異なる色にする。
                q.push(v);
            }
        }
        long long size = count.at(0) + count.at(1);
        ans += count.at(0) * count.at(1) + seen * size;
        seen += size;
    }
    cout << ans << '\n';

    return 0;
}
""")

add('p47', 'O((L + R + M) √(L + R))', 'O(L + R + M)',
    '左右の頂点数 L R、辺数 M と M 組の左 u・右 v（各 0 始まり）。最大マッチング数の後に、全ての辺を覆う最少個の頂点を L または R と番号で出力。解が複数なら一例。',
    '3 2 3\n0 0\n1 0\n2 1\n', '2\nL 2\nR 0\n', r"""
#include <atcoder/all>

int main() {
    int l = 0, r = 0, m = 0;
    cin >> l >> r >> m;
    int s = l + r, t = s + 1;
    atcoder::mf_graph<int> flow(t + 1);
    for (int u = 0; u < l; u++) {
        flow.add_edge(s, u, 1);
    }
    for (int v = 0; v < r; v++) {
        flow.add_edge(l + v, t, 1);
    }
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        flow.add_edge(u, l + v, 1);
    }
    int result = flow.flow(s, t);
    cout << result << '\n';
    // 残余グラフで始点から届かない左頂点と、届く右頂点を選ぶ。
    vector<bool> reach = flow.min_cut(s);
    for (int u = 0; u < l; u++) {
        if (!reach.at(u)) {
            cout << "L " << u << '\n';
        }
    }
    for (int v = 0; v < r; v++) {
        if (reach.at(l + v)) {
            cout << "R " << v << '\n';
        }
    }

    return 0;
}
""")

add('a29', 'O(N)', 'O(N)',
    'N と木の無向辺 u v が N−1 本（頂点は 0 始まり）。各頂点から全頂点までの距離の和を、頂点番号順に出力。各辺の長さは 1。',
    '4\n0 1\n1 2\n1 3\n', '5\n3\n5\n5\n', r"""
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
    vector<int> parent(n, -1), size(n, 1), order{0};
    for (int i = 0; i < n; i++) {
        int u = order.at(i);
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (v == parent.at(u)) {
                continue;
            }
            parent.at(v) = u;
            order.push_back(v);
        }
    }
    vector<long long> ans(n, 0);
    for (int i = n - 1; i > 0; i--) {
        int v = order.at(i);
        size.at(parent.at(v)) += size.at(v);
        ans.at(0) += size.at(v); // 親から v への辺を使う終点の個数。
    }
    for (int i = 1; i < n; i++) {
        int v = order.at(i);
        // v 側の size[v] 個には近づき、残りからは遠ざかる。
        ans.at(v) = ans.at(parent.at(v)) + n - 2LL * size.at(v);
    }
    for (int i = 0; i < int(ans.size()); i++) {
        cout << ans.at(i) << '\n';
    }

    return 0;
}
""")

add('p36', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と双方向の路線 u v t k が M 本。発車は時刻 0 から k ごと、乗車時間 t（1 ≤ t,k ≤ 10⁹）。頂点 0 を時刻 0 に出発して N−1 に着く最早時刻を出力。到達不能なら −1。',
    '3 3\n0 1 4 2\n1 2 2 3\n0 2 10 1\n', '8\n', r"""
struct Train {
    int to = 0;
    int time = 0;
    int interval = 0;
};

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<Train>> g(n, vector<Train>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, t = 0, k = 0;
        cin >> u >> v >> t >> k;
        g.at(u).push_back({v, t, k});
        g.at(v).push_back({u, t, k});
    }
    const long long INF = 1LL << 60;
    vector<long long> dist(n, INF);
    using State = pair<long long, int>;
    priority_queue<State, vector<State>, greater<State>> pq;
    dist.at(0) = 0;
    pq.push({0, 0});
    while (!pq.empty()) {
        long long now = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (now != dist.at(u)) {
            continue;
        }
        for (int i = 0; i < int(g.at(u).size()); i++) {
            int v = g.at(u).at(i).to;
            int t = g.at(u).at(i).time;
            int k = g.at(u).at(i).interval;
            long long depart = (now + k - 1) / k * k;
            if (depart + t >= dist.at(v)) {
                continue;
            }
            dist.at(v) = depart + t;
            pq.push({dist.at(v), v});
        }
    }
    if (dist.back() == INF) {
        cout << -1 << '\n';
    } else {
        cout << dist.back() << '\n';
    }

    return 0;
}
""")

add('p37', 'O((N + 1) log(N + 2))', 'O(N + 1)',
    'H W N、開始位置と目標位置 sx sy gx gy、壁の座標 N 組（0 始まり、縦横は 10⁹ 以下）。一方向に滑り、壁の手前でのみ止まれる。盤面の端は壁とみなさない。最小手数を出力。到達不能なら −1。',
    '6 7 2\n1 1 4 4\n1 5\n5 4\n', '2\n', r"""
using Cell = pair<int, int>;

void visit(int x, int y, int distance, map<Cell, int>& d, queue<Cell>& q) {
    Cell v = {x, y};
    if (d.contains(v)) {
        return;
    }
    d[v] = distance;
    q.push(v);
}

int main() {
    int h = 0, w = 0, n = 0, sx = 0, sy = 0, gx = 0, gy = 0;
    cin >> h >> w >> n >> sx >> sy >> gx >> gy;
    // 壁のある行・列だけを作り、座標順に並ぶ set に保存する。
    map<int, set<int>> row, col;
    for (int i = 0; i < n; i++) {
        int x = 0, y = 0;
        cin >> x >> y;
        row[x].insert(y);
        col[y].insert(x);
    }

    map<Cell, int> d;
    queue<Cell> q;
    visit(sx, sy, 0, d, q);
    while (!q.empty()) {
        int x = q.front().first;
        int y = q.front().second;
        q.pop();
        int next = d.at({x, y}) + 1;
        if (row.contains(x)) {
            const set<int>& r = row.at(x);
            set<int>::const_iterator it = r.lower_bound(y);
            if (it != r.end()) {
                visit(x, *it - 1, next, d, q);
            }
            if (it != r.begin()) {
                visit(x, *prev(it) + 1, next, d, q);
            }
        }
        if (col.contains(y)) {
            const set<int>& c = col.at(y);
            set<int>::const_iterator it = c.lower_bound(x);
            if (it != c.end()) {
                visit(*it - 1, y, next, d, q);
            }
            if (it != c.begin()) {
                visit(*prev(it) + 1, y, next, d, q);
            }
        }
    }
    Cell goal = {gx, gy};
    if (d.contains(goal)) {
        cout << d.at(goal) << '\n';
    } else {
        cout << -1 << '\n';
    }

    return 0;
}
""")

add('p38', 'O(N + (M + K) log(M + K + 1))', 'O(N + M + K)',
    'N M K、各頂点の所属 N 個、出発点 K 個、無向辺 u v w が M 本。頂点は 0 始まり、重みは 0〜10⁹。各頂点について自分と異なる所属の最寄りの出発点までの距離を出力。該当なしなら −1。',
    '4 3 2\n1 1 2 1\n0 2\n0 1 3\n1 2 4\n2 3 2\n', '7\n4\n7\n2\n', r"""
struct State {
    long long distance = 0;
    int vertex = 0;
    int group = 0;

    bool operator>(const State& other) const {
        return distance > other.distance;
    }
};

int main() {
    int n = 0, m = 0, k = 0;
    cin >> n >> m >> k;
    vector<int> group(n, 0);
    for (int i = 0; i < n; i++) {
        cin >> group.at(i);
    }
    priority_queue<State, vector<State>, greater<State>> pq;
    for (int step = 0; step < k; step++) {
        int s = 0;
        cin >> s;
        pq.push({0, s, group.at(s)});
    }
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        g.at(u).push_back({v, w});
        g.at(v).push_back({u, w});
    }
    vector<vector<pair<long long, int>>> best(n, vector<pair<long long, int>>());
    while (!pq.empty()) {
        long long d = pq.top().distance;
        int u = pq.top().vertex;
        int c = pq.top().group;
        pq.pop();
        // 到着順に所属の異なる最短候補だけを 2 件確定する。
        if (best.at(u).size() == 2) {
            continue;
        }
        if (!best.at(u).empty()) {
            int firstGroup = best.at(u).at(0).second;
            if (firstGroup == c) {
                continue;
            }
        }
        best.at(u).push_back({d, c});
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j).first;
            int w = g.at(u).at(j).second;
            pq.push({d + w, v, c});
        }
    }
    for (int u = 0; u < n; u++) {
        long long ans = -1;
        for (int i = 0; i < int(best.at(u).size()); i++) {
            long long d = best.at(u).at(i).first;
            int c = best.at(u).at(i).second;
            if (c == group.at(u)) {
                continue;
            }
            ans = d;
            break;
        }
        cout << ans << '\n';
    }

    return 0;
}
""")

add('p46', '全操作で O(N + M + Q)', 'O(N + M)',
    'N M Q と有向辺 u v が M 本（頂点は 0 始まり）。最初は目標なし。1 v で目標を追加し、2 v で v からいずれかの目標へ到達できるかを Yes / No で出力。距離 0 も許す。',
    '4 3 5\n0 1\n1 2\n3 0\n2 0\n1 1\n2 3\n2 2\n2 1\n', 'No\nYes\nNo\nYes\n', r"""
int main() {
    int n = 0, m = 0, q = 0;
    cin >> n >> m >> q;
    vector<vector<int>> rev(n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        rev.at(v).push_back(u);
    }
    vector<bool> ok(n, false);
    for (int query = 0; query < q; query++) {
        int t = 0, s = 0;
        cin >> t >> s;
        if (t == 2) {
            if (ok.at(s)) {
                cout << "Yes" << '\n';
            } else {
                cout << "No" << '\n';
            }
            continue;
        }
        if (ok.at(s)) {
            continue;
        }
        queue<int> que;
        ok.at(s) = true;
        que.push(s);
        while (!que.empty()) {
            int u = que.front();
            que.pop();
            for (int j = 0; j < int(rev.at(u).size()); j++) {
                int v = rev.at(u).at(j);
                if (ok.at(v)) {
                    continue;
                }
                ok.at(v) = true;
                que.push(v);
            }
        }
    }

    return 0;
}
""")

add('a22', 'O(HW)', 'O(HW)',
    'H W、開始位置と目標位置 sx sy gx gy（0 始まり）、盤面 H 行。1 手で同じ斜め方向に好きな正の歩数だけ進める。# は壁、. は空き。最小手数を出力。到達不能なら −1。',
    '4 4\n0 0 3 1\n....\n....\n....\n....\n', '2\n', r"""
struct State {
    int moves = 0;
    int row = 0;
    int col = 0;
    int direction = 0;
};

int main() {
    int h = 0, w = 0, sx = 0, sy = 0, gx = 0, gy = 0;
    cin >> h >> w >> sx >> sy >> gx >> gy;
    vector<string> a(h, "");
    for (int i = 0; i < h; i++) {
        cin >> a.at(i);
    }
    if (sx == gx && sy == gy) {
        cout << 0 << '\n';
        return 0;
    }
    const int INF = 1'000'000'000;
    array<int, 4> initial = {INF, INF, INF, INF};
    vector<vector<array<int, 4>>> dist(h, vector<array<int, 4>>(w, initial));
    const array<int, 4> dx = {1, 1, -1, -1}, dy = {1, -1, 1, -1};
    // どの初期方向を選んでも 1 手。直進は追加費用なし。
    deque<State> dq;
    for (int k = 0; k < 4; k++) {
        dist.at(sx).at(sy).at(k) = 1;
        dq.push_back({1, sx, sy, k});
    }
    while (!dq.empty()) {
        int d = dq.front().moves;
        int x = dq.front().row;
        int y = dq.front().col;
        int prev = dq.front().direction;
        dq.pop_front();
        if (d != dist.at(x).at(y).at(prev)) {
            continue;
        }
        for (int k = 0; k < 4; k++) {
            int i = x + dx.at(k), j = y + dy.at(k);
            if (i < 0 || i >= h || j < 0 || j >= w || a.at(i).at(j) == '#') {
                continue;
            }
            int nd = d;
            if (k != prev) {
                nd++;
            }
            if (nd >= dist.at(i).at(j).at(k)) {
                continue;
            }
            dist.at(i).at(j).at(k) = nd;
            if (k == prev) {
                dq.push_front({nd, i, j, k});
            } else {
                dq.push_back({nd, i, j, k});
            }
        }
    }
    int ans = ranges::min(dist.at(gx).at(gy));
    if (ans == INF) {
        cout << -1 << '\n';
    } else {
        cout << ans << '\n';
    }

    return 0;
}
""")

add('a33', 'O(E √E)（E は構築後の辺数）', 'O(H + W + E)',
    'H W N と駒ごとの長方形 a b c d が N 個。行 [a,c)、列 [b,d) に置ける（0 始まり）。同じ行・列に 2 個以上置かず、各駒を高々 1 個使って置ける最大個数を出力。',
    '3 3 3\n0 0 1 2\n0 1 1 3\n1 2 3 3\n', '2\n', r"""
#include <atcoder/all>

int main() {
    int h = 0, w = 0, n = 0;
    cin >> h >> w >> n;
    // 行、列、各駒の入口と出口、始点、終点の順に番号を振る。
    int s = h + w + 2 * n, t = s + 1;
    atcoder::mf_graph<int> flow(t + 1);
    for (int i = 0; i < h; i++) {
        flow.add_edge(s, i, 1);
    }
    for (int j = 0; j < w; j++) {
        flow.add_edge(h + j, t, 1);
    }
    for (int k = 0; k < n; k++) {
        int a = 0, b = 0, c = 0, d = 0;
        cin >> a >> b >> c >> d;
        int in = h + w + 2 * k, out = in + 1;
        flow.add_edge(in, out, 1); // この駒を通る経路は最大 1 本。
        for (int i = a; i < c; i++) {
            flow.add_edge(i, in, 1);
        }
        for (int j = b; j < d; j++) {
            flow.add_edge(out, h + j, 1);
        }
    }
    int result = flow.flow(s, t);
    cout << result << '\n';

    return 0;
}
""")

add('a19', 'O(M log(M + 1) + (N + Q) log(N + 1))', 'O(M + N log(N + 1))',
    'N M Q と連結無向グラフの辺 u v w が M 本、候補辺 u v w が Q 本。頂点は 0 始まり、重みは 1〜10⁹ で全て異なる。各候補を単独で追加したとき最小全域木に含まれるか Yes / No で出力。',
    '4 4 3\n0 1 3\n1 2 7\n0 2 8\n2 3 1\n0 3 5\n1 3 9\n0 1 2\n', 'Yes\nNo\nYes\n', r"""
#include <atcoder/all>

int path_max(int u, int v, const vector<int>& depth, const vector<vector<int>>& up,
             const vector<vector<int>>& mx) {
    int log = int(up.size());
    // 深さをそろえた後、共通祖先の直前まで同時に上がる。
    int ans = 0;
    if (depth.at(u) < depth.at(v)) {
        swap(u, v);
    }
    int diff = depth.at(u) - depth.at(v);
    for (int j = 0; j < log; j++) {
        if (((diff >> j) & 1) == 0) {
            continue;
        }
        ans = max(ans, mx.at(j).at(u));
        u = up.at(j).at(u);
    }
    if (u == v) {
        return ans;
    }
    for (int j = log - 1; j >= 0; j--) {
        if (up.at(j).at(u) == up.at(j).at(v)) {
            continue;
        }
        ans = max({ans, mx.at(j).at(u), mx.at(j).at(v)});
        u = up.at(j).at(u);
        v = up.at(j).at(v);
    }
    return max({ans, mx.at(0).at(u), mx.at(0).at(v)});
}

struct Edge {
    int from = 0;
    int to = 0;
    int weight = 0;

    bool operator<(const Edge& other) const {
        return weight < other.weight;
    }
};

int main() {
    int n = 0, m = 0, q = 0;
    cin >> n >> m >> q;
    vector<Edge> edges(m);
    for (int i = 0; i < m; i++) {
        cin >> edges.at(i).from >> edges.at(i).to >> edges.at(i).weight;
    }
    sort(edges.begin(), edges.end());
    atcoder::dsu uf(n); // Kruskal 法で最小全域木を作る。
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    for (int i = 0; i < m; i++) {
        int u = edges.at(i).from;
        int v = edges.at(i).to;
        int w = edges.at(i).weight;
        if (uf.same(u, v)) {
            continue;
        }
        uf.merge(u, v);
        g.at(u).push_back({v, w});
        g.at(v).push_back({u, w});
    }
    int log = bit_width(unsigned(n)); // 祖先を 2 の累乗ごとに記録する段数。
    vector<vector<int>> up(log, vector<int>(n, 0)), mx(log, vector<int>(n, 0));
    vector<int> depth(n, 0), order{0};
    for (int i = 0; i < n; i++) {
        int u = order.at(i);
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j).first;
            int w = g.at(u).at(j).second;
            if (v == up.at(0).at(u)) {
                continue;
            }
            up.at(0).at(v) = u;
            mx.at(0).at(v) = w;
            depth.at(v) = depth.at(u) + 1;
            order.push_back(v);
        }
    }
    for (int j = 1; j < log; j++) {
        for (int u = 0; u < n; u++) {
            int v = up.at(j - 1).at(u);
            up.at(j).at(u) = up.at(j - 1).at(v);
            mx.at(j).at(u) = max(mx.at(j - 1).at(u), mx.at(j - 1).at(v));
        }
    }
    for (int query = 0; query < q; query++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        if (w < path_max(u, v, depth, up, mx)) {
            cout << "Yes" << '\n';
        } else {
            cout << "No" << '\n';
        }
    }

    return 0;
}
""")

add('a23', 'O((L + 1)(N + M))（L は元の最短距離、未到達なら 0）', 'O(N + M)',
    'N M と有向辺 u v が M 本。各辺を単独で削除した場合の頂点 0 から N−1 への最短距離を入力順に出力。到達不能なら −1。',
    '4 4\n0 1\n1 3\n1 2\n2 3\n', '-1\n3\n2\n2\n', r"""
int bfs(int skip, const vector<vector<pair<int, int>>>& g, vector<int>& parent, vector<int>& edge) {
    int n = int(g.size());
    queue<int> q;
    vector<int> d(n, -1);
    q.push(0);
    d.at(0) = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j).first;
            int id = g.at(u).at(j).second;
            if (id == skip || d.at(v) != -1) {
                continue;
            }
            d.at(v) = d.at(u) + 1;
            if (skip == -1) {
                parent.at(v) = u;
                edge.at(v) = id;
            }
            q.push(v);
        }
    }
    return d.back();
}

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back({v, i});
    }
    vector<int> parent(n, -1), edge(n, -1);
    int base = bfs(-1, g, parent, edge);
    vector<int> ans(m, base);
    for (int u = n - 1; parent.at(u) != -1; u = parent.at(u)) {
        ans.at(edge.at(u)) = bfs(edge.at(u), g, parent, edge);
    }
    for (int i = 0; i < int(ans.size()); i++) {
        cout << ans.at(i) << '\n';
    }

    return 0;
}
""")

add('p99', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と無向辺 u v w が M 本（1 ≤ w ≤ 10⁹）。頂点 0 から N−1 への最短路に各辺が必ず入るなら All、一部に入るなら Some、入らなければ None と入力順に出力。',
    '5 6\n0 1 1\n0 2 1\n1 3 2\n2 3 2\n3 4 1\n0 4 7\n', 'Some\nSome\nSome\nSome\nAll\nNone\n', r"""
vector<long long> dijkstra(int s, const vector<vector<pair<int, int>>>& g) {
    int n = int(g.size());
    const long long INF = 1LL << 60;
    using State = pair<long long, int>;
    priority_queue<State, vector<State>, greater<State>> pq;
    vector<long long> d(n, INF);
    d.at(s) = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        long long cost = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (cost != d.at(u)) {
            continue;
        }
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j).first;
            int w = g.at(u).at(j).second;
            if (cost + w >= d.at(v)) {
                continue;
            }
            d.at(v) = cost + w;
            pq.push({d.at(v), v});
        }
    }
    return d;
}

struct Edge {
    int from = 0;
    int to = 0;
    int weight = 0;
};

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<Edge> edges(m);
    vector<vector<pair<int, int>>> g(n, vector<pair<int, int>>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        edges.at(i) = {u, v, w};
        g.at(u).push_back({v, w});
        g.at(v).push_back({u, w});
    }
    const long long INF = 1LL << 60;
    vector<long long> a = dijkstra(0, g);
    vector<long long> b = dijkstra(n - 1, g);
    vector<string> ans(m, "None");
    vector<vector<pair<int, int>>> sub(n, vector<pair<int, int>>());
    for (int i = 0; i < m; i++) {
        int u = edges.at(i).from;
        int v = edges.at(i).to;
        int w = edges.at(i).weight;
        if (a.back() == INF) {
            continue;
        }
        if (min(a.at(u) + b.at(v), a.at(v) + b.at(u)) + w != a.back()) {
            continue;
        }
        ans.at(i) = "Some";
        sub.at(u).push_back({v, i});
        sub.at(v).push_back({u, i});
    }
    // 最短路に使える辺だけで橋を探す。多重辺は辺番号で区別する。
    vector<int> ord(n, -1), low(n, 0), parent(n, -1), edge(n, -1), pos(n, 0);
    vector<int> stack{0};
    ord.at(0) = 0;
    low.at(0) = 0;
    int timer = 1;
    while (!stack.empty()) {
        int u = stack.back();
        if (pos.at(u) == int(sub.at(u).size())) {
            stack.pop_back();
            int p = parent.at(u);
            if (p == -1) {
                continue;
            }
            if (ord.at(p) < low.at(u)) {
                ans.at(edge.at(u)) = "All";
            }
            low.at(p) = min(low.at(p), low.at(u));
            continue;
        }
        int v = sub.at(u).at(pos.at(u)).first;
        int id = sub.at(u).at(pos.at(u)).second;
        pos.at(u)++;
        if (id == edge.at(u)) {
            continue;
        }
        if (ord.at(v) == -1) {
            ord.at(v) = timer;
            low.at(v) = timer;
            timer++;
            parent.at(v) = u;
            edge.at(v) = id;
            stack.push_back(v);
        } else {
            low.at(u) = min(low.at(u), ord.at(v));
        }
    }
    for (int i = 0; i < int(ans.size()); i++) {
        cout << ans.at(i) << '\n';
    }

    return 0;
}
""")

add('a28', 'O(N K log K + Q)（K = 20）', 'O(N K)',
    'N Q、各頂点の値 N 個、木の辺 u v が N−1 本、質問 u k が Q 個。頂点 0 を根として、u の部分木で k 番目に大きい値を出力。1 ≤ k ≤ 20 かつ部分木のサイズ以下。',
    '5 3\n3 9 4 7 1\n0 1\n0 2\n1 3\n1 4\n0 3\n1 2\n2 1\n', '4\n7\n4\n', r"""
int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    vector<vector<int>> g(n), best(n);
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        best.at(i).push_back(x);
    }
    for (int i = 1; i < n; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
    }
    vector<int> parent(n, -1), order{0};
    for (int i = 0; i < n; i++) {
        int u = order.at(i);
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (v == parent.at(u)) {
                continue;
            }
            parent.at(v) = u;
            order.push_back(v);
        }
    }
    for (int i = n - 1; i > 0; i--) {
        int v = order.at(i);
        vector<int>& a = best.at(parent.at(v));
        a.insert(a.end(), best.at(v).begin(), best.at(v).end());
        sort(a.begin(), a.end(), greater<int>());
        if (a.size() > 20) {
            a.resize(20);
        }
    }
    for (int query = 0; query < q; query++) {
        int u = 0, k = 0;
        cin >> u >> k;
        cout << best.at(u).at(k - 1) << '\n';
    }

    return 0;
}
""")

add('p44', 'O(N + Q)', 'O(N)',
    'N Q、木の無向辺 u v が N−1 本、操作 a b x が Q 個。a と b は隣接する 0 始まりの頂点。辺 a–b を切ったときの a 側全体に x を加える。初期値は 0。最終値を頂点順に出力。加算の絶対値の総和は 10¹⁸ 以下。',
    '4 2\n0 1\n1 2\n1 3\n1 0 3\n1 2 5\n', '5\n8\n3\n8\n', r"""
int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    vector<vector<int>> g(n, vector<int>());
    for (int i = 1; i < n; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
    }
    vector<int> parent(n, -1), order{0};
    for (int i = 0; i < n; i++) {
        int u = order.at(i);
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (v == parent.at(u)) {
                continue;
            }
            parent.at(v) = u;
            order.push_back(v);
        }
    }
    vector<long long> diff(n, 0);
    for (int query = 0; query < q; query++) {
        int a = 0, b = 0;
        long long x = 0;
        cin >> a >> b >> x;
        if (parent.at(a) == b) {
            diff.at(a) += x;
        } else {
            diff.at(0) += x;
            diff.at(b) -= x;
        }
    }
    for (int i = 1; i < n; i++) {
        int v = order.at(i);
        diff.at(v) += diff.at(parent.at(v));
    }
    for (int i = 0; i < int(diff.size()); i++) {
        cout << diff.at(i) << '\n';
    }

    return 0;
}
""")

add('p40', 'O((K + 1)(N + M))', 'O(N + M)',
    'N M K と移動禁止の無向辺 u v が M 本（単純グラフ、0 始まり）。自分自身と禁止先以外へ 1 歩で移れる。頂点 0 を出て K 歩後に 0 に戻る通り数を 998244353 で割った余りを出力。',
    '4 1 2\n0 1\n', '2\n', r"""
#include <atcoder/all>

int main() {
    // modint は加算・減算のたびに 998244353 を法とする値を保つ。
    using mint = atcoder::modint998244353;
    int n = 0, m = 0, k = 0;
    cin >> n >> m >> k;
    vector<pair<int, int>> ban(m);
    for (int i = 0; i < m; i++) {
        cin >> ban.at(i).first >> ban.at(i).second;
    }
    vector<mint> dp(n, 0), next(n, 0);
    dp.at(0) = 1;
    for (int step = 0; step < k; step++) {
        mint total = accumulate(dp.begin(), dp.end(), mint(0));
        for (int u = 0; u < n; u++) {
            next.at(u) = total - dp.at(u);
        }
        for (int j = 0; j < int(ban.size()); j++) {
            int u = ban.at(j).first;
            int v = ban.at(j).second;
            next.at(u) -= dp.at(v);
            next.at(v) -= dp.at(u);
        }
        dp.swap(next);
    }
    cout << dp.at(0).val() << '\n';

    return 0;
}
""")

add('p35', 'O(N(M + 1))', 'O(N + M)',
    'N M と有向辺 u v w が M 本。頂点 0 から N−1 への最大利益を出力。何度でも通れる辺の利益は |w| ≤ 10⁹。N, M ≤ 10⁴。上限なしなら inf、到達不能なら unreachable。',
    '4 4\n0 1 2\n1 2 3\n2 1 -1\n2 3 4\n', 'inf\n', r"""
struct Edge {
    int from = 0;
    int to = 0;
    int profit = 0;
};

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<Edge> edges(m);
    vector<vector<int>> rev(n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        edges.at(i) = {u, v, w};
        rev.at(v).push_back(u);
    }
    vector<bool> goal(n, false);
    queue<int> q;
    goal.at(n - 1) = true;
    q.push(n - 1);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int j = 0; j < int(rev.at(u).size()); j++) {
            int v = rev.at(u).at(j);
            if (goal.at(v)) {
                continue;
            }
            goal.at(v) = true;
            q.push(v);
        }
    }
    const long long INF = 1LL << 60;
    vector<long long> d(n, INF);
    d.at(0) = 0;
    for (int i = 0; i < n; i++) {
        bool changed = false;
        for (int j = 0; j < m; j++) {
            int u = edges.at(j).from;
            int v = edges.at(j).to;
            int w = edges.at(j).profit;
            if (d.at(u) == INF || !goal.at(v)) {
                continue;
            }
            if (d.at(u) - w >= d.at(v)) {
                continue;
            }
            d.at(v) = d.at(u) - w; // 利益 w を費用 −w とする。
            changed = true;
        }
        if (!changed) {
            break;
        }
        if (i == n - 1) {
            cout << "inf\n";
            return 0;
        }
    }
    if (d.back() == INF) {
        cout << "unreachable\n";
    } else {
        cout << -d.back() << '\n';
    }

    return 0;
}
""")

add('p101', 'O(K(N + M))', 'O(KN + M)',
    'N M K と有向辺 u v が M 本。頂点 0 から N−1 へ K 歩を 1 組として移動する。必要な組数の最小値を出力。不可能なら −1。K ≥ 1、KN ≤ 10⁷。',
    '5 5 3\n0 4\n0 1\n1 2\n2 4\n4 3\n', '1\n', r"""
int main() {
    int n = 0, m = 0, k = 0;
    cin >> n >> m >> k;
    vector<vector<int>> g(n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
    }
    vector<int> d(n * k, -1);
    queue<int> q;
    d.at(0) = 0;
    q.push(0);
    while (!q.empty()) {
        int state = q.front();
        q.pop();
        int u = state / k, r = state % k;
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            int next = v * k + (r + 1) % k;
            if (d.at(next) != -1) {
                continue;
            }
            d.at(next) = d.at(state) + 1;
            q.push(next);
        }
    }
    int steps = d.at((n - 1) * k); // 余り 0 の状態で到着する。
    if (steps == -1) {
        cout << -1 << '\n';
    } else {
        cout << steps / k << '\n';
    }

    return 0;
}
""")

add('p48', 'O(N²(N + M))', 'O(N + M)',
    'N M、各項目の純利益 N 個（負なら費用）、前提 u v が M 組。項目 u を選べば v も必須（0 始まり）。何も選ばなくてもよいときの最大純利益を出力。利益の絶対値の総和は 10¹⁸ 以下。',
    '4 2\n8 -5 3 -8\n0 1\n2 3\n', '3\n', r"""
#include <atcoder/all>

int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    int s = n, t = n + 1;
    atcoder::mf_graph<long long> flow(n + 2);
    long long profit = 0, inf = 1;
    for (int u = 0; u < n; u++) {
        long long x = 0;
        cin >> x;
        inf += abs(x);
        if (x >= 0) {
            flow.add_edge(s, u, x);
            profit += x;
        } else {
            flow.add_edge(u, t, -x);
        }
    }
    // 始点側が採用。u を選び v を外すカットを禁止する。
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        flow.add_edge(u, v, inf);
    }
    long long cut = flow.flow(s, t);
    cout << profit - cut << '\n';

    return 0;
}
""")

add('a18', 'O(N + Q α(N))', 'O(N)',
    'N Q と制約 u v w が Q 個。頂点は 0 始まり、|w| ≤ 10⁹、N ≤ 2×10⁵。値[v] − 値[u] = w を既に採用した等式に追加できれば Yes と出力して採用し、矛盾すれば No として無視する。',
    '3 4\n0 1 3\n1 2 -1\n0 2 4\n2 0 -2\n', 'Yes\nYes\nNo\nYes\n', r"""
struct WeightedDSU {
    vector<int> parent;
    vector<long long> diff; // 値[x] − 値[親]。根では 0。

    explicit WeightedDSU(int n) : parent(n, -1), diff(n, 0) {
    }

    int root(int x) {
        if (parent.at(x) < 0) {
            return x;
        }
        int p = parent.at(x);
        int r = root(p);
        diff.at(x) += diff.at(p);
        parent.at(x) = r;
        return r;
    }

    bool add(int u, int v, long long w) {
        int a = root(u);
        int b = root(v);
        w += diff.at(u) - diff.at(v); // 値[b] − 値[a] に換算。
        if (a == b) {
            return w == 0;
        }
        if (-parent.at(a) < -parent.at(b)) {
            swap(a, b);
            w = -w;
        }
        parent.at(a) += parent.at(b);
        parent.at(b) = a;
        diff.at(b) = w;
        return true;
    }
};

int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    WeightedDSU uf(n);
    for (int query = 0; query < q; query++) {
        int u = 0, v = 0;
        long long w = 0;
        cin >> u >> v >> w;
        bool accepted = uf.add(u, v, w);
        if (accepted) {
            cout << "Yes\n";
        } else {
            cout << "No\n";
        }
    }

    return 0;
}
""")

add('a26', 'O((N + Q) α(N))', 'O(N)',
    'N Q、連結な単純無向グラフの辺 u v が N 本、質問 a b が Q 個。頂点は 0 始まり。各質問で a から b への単純経路がちょうど 1 本なら Yes、複数なら No を出力。',
    '5 3\n0 1\n1 2\n2 0\n1 3\n3 4\n1 4\n0 4\n2 0\n', 'Yes\nNo\nNo\n', r"""
#include <atcoder/all>

int main() {
    int n = 0, q = 0;
    cin >> n >> q;
    vector<vector<int>> g(n, vector<int>());
    vector<int> deg(n, 0);
    for (int i = 0; i < n; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
        g.at(v).push_back(u);
        deg.at(u)++;
        deg.at(v)++;
    }
    queue<int> leaves;
    for (int u = 0; u < n; u++) {
        if (deg.at(u) == 1) {
            leaves.push(u);
        }
    }
    atcoder::dsu uf(n);
    while (!leaves.empty()) {
        int u = leaves.front();
        leaves.pop();
        deg.at(u) = 0;
        for (int j = 0; j < int(g.at(u).size()); j++) {
            int v = g.at(u).at(j);
            if (deg.at(v) == 0) {
                continue;
            }
            uf.merge(u, v); // 葉の辺だけ結び、閉路の辺は残す。
            deg.at(v)--;
            if (deg.at(v) == 1) {
                leaves.push(v);
            }
        }
    }
    for (int query = 0; query < q; query++) {
        int a = 0, b = 0;
        cin >> a >> b;
        if (uf.same(a, b)) {
            cout << "Yes" << '\n';
        } else {
            cout << "No" << '\n';
        }
    }

    return 0;
}
""")

add('p42', 'O(N + M)', 'O(N + M)',
    'N M と有向辺 u v が M 本（0 始まり）。閉路を 1 つ見つけて頂点数と通る順番を出力。最後から先頭へ戻る辺は省略。存在しなければ −1。',
    '5 5\n0 1\n1 2\n2 3\n3 1\n3 4\n', '3\n1 2 3\n', r"""
int main() {
    int n = 0, m = 0;
    cin >> n >> m;
    vector<vector<int>> g(n, vector<int>());
    for (int i = 0; i < m; i++) {
        int u = 0, v = 0;
        cin >> u >> v;
        g.at(u).push_back(v);
    }
    // 色 0 は未訪問、1 は探索中、2 は処理済み。
    vector<int> color(n, 0), parent(n, -1), pos(n, 0);
    for (int s = 0; s < n; s++) {
        if (color.at(s) != 0) {
            continue;
        }
        vector<int> stack{s};
        color.at(s) = 1;
        while (!stack.empty()) {
            int u = stack.back();
            if (pos.at(u) == int(g.at(u).size())) {
                color.at(u) = 2;
                stack.pop_back();
                continue;
            }
            int v = g.at(u).at(pos.at(u));
            pos.at(u)++;
            if (color.at(v) == 0) {
                color.at(v) = 1;
                parent.at(v) = u;
                stack.push_back(v);
            } else if (color.at(v) == 1) {
                vector<int> cycle{u};
                while (cycle.back() != v) {
                    cycle.push_back(parent.at(cycle.back()));
                }
                reverse(cycle.begin(), cycle.end());
                cout << cycle.size() << '\n';
                for (int i = 0; i < int(cycle.size()); i++) {
                    if (i > 0) {
                        cout << ' ';
                    }
                    cout << cycle.at(i);
                }
                cout << '\n';
                return 0;
            }
        }
    }
    cout << -1 << '\n';

    return 0;
}
""")
