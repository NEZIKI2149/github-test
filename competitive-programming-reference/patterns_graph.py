"""グラフの応用例。頂点・辺・盤面の座標は 0 始まり。"""

SAMPLES = {}


def add(key, time, mem, fmt, inp, out, code):
    assert key not in SAMPLES
    SAMPLES[key] = (time, mem, fmt, inp, out, code.strip() + "\n")


add('p0', 'O(N + Q α(N))', 'O(N)',
    'N Q と Q 個の操作。頂点は 0 始まり。0 u v は辺を追加、1 u v は連結なら 1、別なら 0 を出力。2 u は u の成分サイズと現在の成分数を出力。',
    '4 6\n0 0 1\n1 0 2\n0 1 2\n0 0 2\n1 0 2\n2 0\n', '0\n1\n3 2\n', r'''
#include <atcoder/all>

int main() {
    int n, q;
    cin >> n >> q;
    atcoder::dsu uf(n);
    int groups = n;
    while (q--) {
        int t, u, v;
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
            --groups;
        }
    }
}
''')

add('p4', 'O(N + M)', 'O(N + M)',
    'N M と無向辺 u v が M 本。頂点 0 から N−1 までの最短距離と最短経路数を 10⁹+7 で割った余りを出力。到達不能なら −1 0。',
    '4 4\n0 1\n0 2\n1 3\n2 3\n', '2 2\n', r'''
int main() {
    const int MOD = 1'000'000'007;
    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }
    vector<int> dist(n, -1), ways(n);
    queue<int> q;
    dist[0] = 0;
    ways[0] = 1;
    q.push(0);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : g[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
            // 初訪問も含め、最短距離を保つ辺からだけ足す。
            if (dist[v] == dist[u] + 1)
                ways[v] = (ways[v] + ways[u]) % MOD;
        }
    }
    cout << dist.back() << ' ' << ways.back() << '\n';
}
''')

add('p6', 'O(N × N!)', 'O(N + M)',
    'N M と単純無向グラフの辺 u v w が M 本。頂点は 0 始まり、N ≤ 10、重みは 0 以上 10⁹ 以下。始点を自由に選び、同じ頂点を二度通らない経路の最大重みを出力。',
    '4 4\n0 1 3\n0 2 2\n1 2 1\n1 3 5\n', '10\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> g(n);
    while (m--) {
        int u, v, w;
        cin >> u >> v >> w;
        g[u].emplace_back(v, w);
        g[v].emplace_back(u, w);
    }
    vector<bool> used(n);
    ll best = 0;
    auto dfs = [&](auto& self, int u, ll cost) -> void {
        best = max(best, cost);
        used[u] = true;
        for (auto [v, w] : g[u])
            if (!used[v]) self(self, v, cost + w);
        used[u] = false;  // 別の経路では u を使ってよい。
    };
    for (int s = 0; s < n; ++s) dfs(dfs, s, 0);
    cout << best << '\n';
}
''')

add('a20', 'O(N + M)', 'O(N + M)',
    'N M と有向辺 u v w が M 本。費用 w は 0 または 1。頂点 0 から N−1 までの最小費用を出力。到達不能なら −1。',
    '4 5\n0 1 1\n0 2 0\n2 1 0\n1 3 1\n2 3 1\n', '1\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> g(n);
    while (m--) {
        int u, v, w;
        cin >> u >> v >> w;
        g[u].emplace_back(v, w);
    }
    vector<int> dist(n, n);
    deque<pair<int, int>> dq;
    dist[0] = 0;
    dq.emplace_back(0, 0);
    while (!dq.empty()) {
        auto [d, u] = dq.front();
        dq.pop_front();
        if (d != dist[u]) continue;  // より安い経路が見つかった。
        for (auto [v, w] : g[u]) {
            if (d + w >= dist[v]) continue;
            dist[v] = d + w;
            if (w == 0) dq.emplace_front(d, v);
            else dq.emplace_back(d + 1, v);
        }
    }
    cout << (dist.back() == n ? -1 : dist.back()) << '\n';
}
''')

add('p24', 'O(HW)', 'O(HW)',
    'H W と #（陸）・.（空白）の盤面 H 行。陸は斜めを含む 8 方向、空白は上下左右でつながる。島の数と、外側に通じない空白領域の数を出力。',
    '3 5\n###.#\n#.#..\n###..\n', '2 1\n', r'''
int main() {
    int h, w;
    cin >> h >> w;
    vector<string> a(h + 2, string(w + 2, '.'));
    for (int i = 1; i <= h; ++i)
        for (int j = 1; j <= w; ++j) cin >> a[i][j];

    auto fill_area = [&](int i, int j) {
        char c = a[i][j];
        queue<pair<int, int>> q;
        q.emplace(i, j);
        a[i][j] = '*';
        while (!q.empty()) {
            auto [x, y] = q.front();
            q.pop();
            for (int dx = -1; dx <= 1; ++dx)
                for (int dy = -1; dy <= 1; ++dy) {
                    if (c == '.' && dx && dy) continue;
                    int r = x + dx, s = y + dy;
                    if (r < 0 || r > h + 1 || s < 0 || s > w + 1) continue;
                    if (a[r][s] != c) continue;
                    a[r][s] = '*';
                    q.emplace(r, s);
                }
        }
    };
    fill_area(0, 0);  // 外とつながる空白を先に消す。
    int islands = 0, holes = 0;
    for (int i = 1; i <= h; ++i)
        for (int j = 1; j <= w; ++j) {
            if (a[i][j] == '*') continue;
            if (a[i][j] == '#') ++islands;
            else ++holes;
            fill_area(i, j);
        }
    cout << islands << ' ' << holes << '\n';
}
''')

add('p33', 'O(N + M + S)', 'O(N + M + S)',
    'N 人、M 組。続く M 行は組の人数 K とメンバー K 人の番号（0 始まり）。S は延べ人数。同じ組の人へ 1 手で移れるとき、0 から N−1 までの最小手数を出力。到達不能なら −1。',
    '5 2\n3 0 1 2\n3 1 3 4\n', '2\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n + m);
    for (int i = 0; i < m; ++i) {
        int k;
        cin >> k;
        while (k--) {
            int u;
            cin >> u;
            g[u].push_back(n + i);
            g[n + i].push_back(u);
        }
    }
    vector<int> d(n + m, -1);
    queue<int> q;
    q.push(0);
    d[0] = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : g[u]) {
            if (d[v] != -1) continue;
            d[v] = d[u] + 1;
            q.push(v);
        }
    }
    // 人 → 組 → 人 の 2 辺で 1 手。
    cout << (d[n - 1] == -1 ? -1 : d[n - 1] / 2) << '\n';
}
''')

add('a25', 'O(N)', 'O(N)',
    'N と各頂点の行き先 N 個（0 始まり）。閉路上の頂点数と、到達可能な順序対 (始点, 終点) の総数を出力。自分自身も数える。',
    '5\n1 2 1 2 4\n', '3 11\n', r'''
int main() {
    int n;
    cin >> n;
    vector<int> to(n), deg(n), order;
    for (int& v : to) {
        cin >> v;
        ++deg[v];
    }
    for (int i = 0; i < n; ++i)
        if (deg[i] == 0) order.push_back(i);
    for (int i = 0; i < int(order.size()); ++i) {
        int v = to[order[i]];
        if (--deg[v] == 0) order.push_back(v);
    }
    vector<int> reach(n);
    for (int s = 0; s < n; ++s) {
        if (deg[s] == 0 || reach[s]) continue;
        int len = 1;
        for (int v = to[s]; v != s; v = to[v]) ++len;
        int v = s;
        do {
            reach[v] = len;
            v = to[v];
        } while (v != s);
    }
    reverse(order.begin(), order.end());
    for (int u : order) reach[u] = 1 + reach[to[u]];
    cout << n - order.size() << ' '
         << accumulate(reach.begin(), reach.end(), 0LL) << '\n';
}
''')

add('p17', 'O(HW)', 'O(HW)',
    'H W と盤面 H 行。S から G へ上下左右に 1 歩、または同じ英小文字に 1 回のワープで移れる。# は壁、. は空き。最小手数を出力。到達不能なら −1。',
    '3 5\nSa###\n#####\n##a.G\n', '4\n', r'''
int main() {
    int h, w;
    cin >> h >> w;
    vector<string> a(h);
    vector<vector<int>> warp(26);
    int s = -1, t = -1;
    for (int i = 0; i < h; ++i) {
        cin >> a[i];
        for (int j = 0; j < w; ++j) {
            char c = a[i][j];
            int u = i * w + j;
            if (c == 'S') s = u;
            if (c == 'G') t = u;
            if ('a' <= c && c <= 'z') warp[c - 'a'].push_back(u);
        }
    }
    vector<int> d(h * w, -1);
    queue<int> q;
    d[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        auto visit = [&](int v) {
            if (d[v] != -1) return;
            d[v] = d[u] + 1;
            q.push(v);
        };
        int i = u / w, j = u % w;
        int di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
        for (int k = 0; k < 4; ++k) {
            int x = i + di[k], y = j + dj[k];
            if (x < 0 || x >= h || y < 0 || y >= w || a[x][y] == '#') continue;
            visit(x * w + y);
        }
        char c = a[i][j];
        if ('a' <= c && c <= 'z') {
            auto& targets = warp[c - 'a'];
            for (int v : targets) visit(v);
            targets.clear();  // 次回以降は展開しない。
        }
    }
    cout << d[t] << '\n';
}
''')

add('p20', 'O(N)', 'O(N)',
    'N K と各頂点の行き先 N 個、得点 N 個。頂点 0 から K 回、現在地の得点を受け取ってから移動する。最後の頂点と合計点を出力。0 ≤ K ≤ 10¹⁸、得点は 0〜9。',
    '4 8\n1 2 3 1\n1 2 3 4\n', '2 21\n', r'''
int main() {
    int n;
    ll k;
    cin >> n >> k;
    vector<int> to(n), point(n), first(n, -1), path;
    for (int& v : to) cin >> v;
    for (int& x : point) cin >> x;
    vector<ll> sum{0};
    int u = 0;
    while (first[u] == -1) {
        first[u] = int(path.size());
        path.push_back(u);
        sum.push_back(sum.back() + point[u]);
        u = to[u];
    }
    int start = first[u], period = int(path.size()) - start;
    ll extra = 0;
    if (k >= start) {
        extra = (k - start) / period * (sum.back() - sum[start]);
        k = start + (k - start) % period;
    }
    cout << path[k] << ' ' << sum[k] + extra << '\n';
}
''')

add('p12', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と無向辺 u v w が M 本。頂点は 0 始まり、費用は 0〜10⁹。全頂点をつなぐ最小費用を出力。不可能なら −1。',
    '4 5\n0 1 2\n0 2 1\n1 2 4\n1 3 3\n2 3 8\n', '6\n', r'''
#include <atcoder/all>

int main() {
    int n, m;
    cin >> n >> m;
    vector<tuple<int, int, int>> edges;
    while (m--) {
        int u, v, w;
        cin >> u >> v >> w;
        edges.emplace_back(w, u, v);  // 費用を先頭に置く。
    }
    sort(edges.begin(), edges.end());
    atcoder::dsu uf(n);
    ll cost = 0;
    for (auto [w, u, v] : edges) {
        if (uf.same(u, v)) continue;
        uf.merge(u, v);
        cost += w;
    }
    cout << (uf.size(0) == n ? cost : -1) << '\n';
}
''')

add('p15', 'O(N)', 'O(N)',
    'N と木の無向辺 u v が N−1 本。頂点 0 を根とし、頂点番号順に親（根は −1）、深さ、本人を含む部分木のサイズを出力。',
    '4\n0 1\n0 2\n1 3\n', '-1 0 4\n0 1 2\n0 1 1\n1 2 1\n', r'''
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
    vector<int> parent(n, -1), depth(n), size(n, 1), order{0};
    for (int i = 0; i < n; ++i) {
        int u = order[i];
        for (int v : g[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            depth[v] = depth[u] + 1;
            order.push_back(v);
        }
    }
    for (int i = n - 1; i > 0; --i) {
        int u = order[i];
        size[parent[u]] += size[u];
    }
    for (int v = 0; v < n; ++v)
        cout << parent[v] << ' ' << depth[v] << ' ' << size[v] << '\n';
}
''')

add('a27', 'O(N)', 'O(N)',
    'N と木の無向辺 u v w が N−1 本。頂点は 0 始まり、重みは 0〜10⁹。直径の長さと、始点・終点を自由に選んで全頂点を訪問する最短距離を出力。',
    '4\n0 1 2\n1 2 4\n1 3 3\n', '7 11\n', r'''
int main() {
    int n;
    cin >> n;
    ll total = 0;
    vector<vector<pair<int, int>>> g(n);
    for (int i = 1; i < n; ++i) {
        int u, v, w;
        cin >> u >> v >> w;
        g[u].emplace_back(v, w);
        g[v].emplace_back(u, w);
        total += w;
    }
    auto farthest = [&](int s) {
        vector<ll> d(n, -1);
        vector<int> order{s};
        d[s] = 0;
        for (int i = 0; i < n; ++i) {
            int u = order[i];
            for (auto [v, w] : g[u]) {
                if (d[v] != -1) continue;
                d[v] = d[u] + w;
                order.push_back(v);
            }
        }
        int t = int(max_element(d.begin(), d.end()) - d.begin());
        return pair{t, d[t]};
    };
    int a = farthest(0).first;
    // a からの最大距離が直径。終点までは折り返さずに済む。
    ll diameter = farthest(a).second;
    cout << diameter << ' ' << 2 * total - diameter << '\n';
}
''')

add('a21', 'O(N + M + K)', 'O(N + M)',
    'N M K、無向辺 u v b が M 本、切替可能な K 頂点。開始時のモードは 0。辺はモードが b（0 または 1）のときだけ渡れる。切替は無料。頂点 0 から N−1 までの最小移動回数を出力。到達不能なら −1。',
    '4 3 1\n0 1 0\n1 2 1\n2 3 1\n1\n', '3\n', r'''
int main() {
    int n, m, k;
    cin >> n >> m >> k;
    // 状態の番号は 2 × 頂点 + モード。
    vector<vector<int>> g(2 * n);
    while (m--) {
        int u, v, b;
        cin >> u >> v >> b;
        g[2 * u + b].push_back(2 * v + b);
        g[2 * v + b].push_back(2 * u + b);
    }
    vector<bool> sw(n);
    while (k--) {
        int u;
        cin >> u;
        sw[u] = true;
    }
    const int INF = 2 * n;
    vector<int> d(2 * n, INF);
    deque<pair<int, int>> dq;
    dq.emplace_back(0, 0);
    d[0] = 0;
    while (!dq.empty()) {
        auto [cost, u] = dq.front();
        dq.pop_front();
        if (cost != d[u]) continue;
        if (sw[u / 2] && d[u ^ 1] > cost) {
            d[u ^ 1] = cost;
            dq.emplace_front(cost, u ^ 1);
        }
        for (int v : g[u]) {
            if (d[v] <= cost + 1) continue;
            d[v] = cost + 1;
            dq.emplace_back(cost + 1, v);
        }
    }
    int ans = min(d[2 * n - 2], d[2 * n - 1]);
    cout << (ans == INF ? -1 : ans) << '\n';
}
''')

add('a16', 'O(N + M α(N))', 'O(N + M)',
    'N M と無向辺 u v が M 本（頂点は 0 始まり）。入力順に 1 本ずつ削除するたび、互いに行き来できない頂点の組数を出力。',
    '4 3\n0 1\n1 2\n2 3\n', '3\n5\n6\n', r'''
#include <atcoder/all>

int main() {
    int n, m;
    cin >> n >> m;
    vector<pair<int, int>> edges(m);
    for (auto& [u, v] : edges) cin >> u >> v;

    atcoder::dsu uf(n);
    vector<ll> ans(m);
    ll pairs = 1LL * n * (n - 1) / 2;
    for (int i = m - 1; i >= 0; --i) {
        ans[i] = pairs;  // 辺 i を戻す直前が、削除直後の状態。
        auto [u, v] = edges[i];
        if (uf.same(u, v)) continue;
        pairs -= 1LL * uf.size(u) * uf.size(v);
        uf.merge(u, v);
    }
    for (ll x : ans) cout << x << '\n';
}
''')

add('p10', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と有向辺 u v w が M 本。移動費は 0〜10⁹。頂点 0 から各頂点へ行き、0 に戻る最小費用を頂点番号順に出力。往復できなければ −1。',
    '4 4\n0 1 1\n1 2 3\n2 0 2\n0 3 1\n', '0\n6\n6\n-1\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    using Graph = vector<vector<pair<int, int>>>;
    Graph g(n), rev(n);
    while (m--) {
        int u, v, w;
        cin >> u >> v >> w;
        g[u].emplace_back(v, w);
        rev[v].emplace_back(u, w);
    }
    const ll INF = 1LL << 60;
    auto dijkstra = [&](const Graph& graph) {
        using State = pair<ll, int>;
        priority_queue<State, vector<State>, greater<State>> pq;
        vector<ll> dist(n, INF);
        dist[0] = 0;
        pq.emplace(0, 0);
        while (!pq.empty()) {
            auto [d, u] = pq.top();
            pq.pop();
            if (d != dist[u]) continue;
            for (auto [v, w] : graph[u]) {
                if (d + w >= dist[v]) continue;
                dist[v] = d + w;
                pq.emplace(dist[v], v);
            }
        }
        return dist;
    };
    auto go = dijkstra(g), back = dijkstra(rev);
    for (int i = 0; i < n; ++i) {
        if (go[i] == INF || back[i] == INF) cout << -1 << '\n';
        else cout << go[i] + back[i] << '\n';
    }
}
''')

add('a15', 'O(N + M α(N))', 'O(N + M)',
    'N M と単純無向グラフの辺 u v が M 本（0 始まり）。全成分で頂点数と辺数が等しいかを Yes / No で出力し、成分をまたがず追加できる辺の総数を出力。',
    '5 4\n0 1\n1 2\n2 0\n2 3\n', 'No\n2\n', r'''
#include <atcoder/all>

int main() {
    int n, m;
    cin >> n >> m;
    atcoder::dsu uf(n);
    vector<pair<int, int>> edges(m);
    for (auto& [u, v] : edges) {
        cin >> u >> v;
        uf.merge(u, v);
    }
    // 代表が確定してから 1 辺につき 1 回数える。
    vector<int> count(n);
    for (auto [u, v] : edges) ++count[uf.leader(u)];
    bool ok = true;
    ll missing = 0;
    for (int u = 0; u < n; ++u) {
        if (uf.leader(u) != u) continue;
        ll size = uf.size(u);
        if (size != count[u]) ok = false;
        missing += size * (size - 1) / 2 - count[u];
    }
    cout << (ok ? "Yes" : "No") << '\n' << missing << '\n';
}
''')

add('p23', 'O(N + M)', 'O(N + M)',
    'N M と依存関係 u v が M 個。作業は 0 始まりで各 1 日、u の翌日以降に v を開始できる。実行順が一意なら Unique、複数なら Multiple とし、並行作業を許した最少日数も出力。閉路なら Cycle のみ。',
    '4 4\n0 1\n0 2\n1 3\n2 3\n', 'Multiple 3\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n);
    vector<int> deg(n), day(n, 1);
    while (m--) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        ++deg[v];
    }
    queue<int> q;
    for (int u = 0; u < n; ++u)
        if (deg[u] == 0) q.push(u);
    bool unique = true;
    int done = 0;
    while (!q.empty()) {
        if (q.size() > 1) unique = false;
        int u = q.front();
        q.pop();
        ++done;
        for (int v : g[u]) {
            day[v] = max(day[v], day[u] + 1);
            if (--deg[v] == 0) q.push(v);
        }
    }
    if (done < n) cout << "Cycle\n";
    else cout << (unique ? "Unique " : "Multiple ")
              << *max_element(day.begin(), day.end()) << '\n';
}
''')

add('p39', 'O(N² + M²)', 'O(N² + M)',
    'N M、各頂点の色 N 個、無向辺 u v が M 本。頂点 0 と N−1 で始めた 2 人が毎手同時に 1 辺進む。移動後の 2 色は異なる必要がある。位置を交換する最小手数を出力。不可能なら −1。',
    '4 3\n0 1 0 1\n0 1\n1 2\n2 3\n', '3\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<int> color(n);
    for (int& c : color) cin >> c;
    vector<vector<int>> g(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }
    vector d(n, vector<int>(n, -1));
    queue<pair<int, int>> q;
    d[0][n - 1] = 0;
    q.emplace(0, n - 1);
    while (!q.empty()) {
        auto [u, v] = q.front();
        q.pop();
        for (int x : g[u]) {
            for (int y : g[v]) {
                if (color[x] == color[y] || d[x][y] != -1) continue;
                d[x][y] = d[u][v] + 1;
                q.emplace(x, y);
            }
        }
    }
    cout << d[n - 1][0] << '\n';
}
''')

add('a30', 'O(N + Q log(N + 1))', 'O(N)',
    'N Q、頂点 1〜N−1 の親を順に N−1 個、質問 u d が Q 個。頂点 0 を根とし、u の部分木に含まれる根からの深さ d の頂点数を出力。0 ≤ d < N。',
    '6 3\n0 0 1 1 2\n1 2\n0 2\n1 0\n', '2\n3\n0\n', r'''
int main() {
    int n, q;
    cin >> n >> q;
    vector<vector<int>> child(n), by_depth(n);
    for (int v = 1; v < n; ++v) {
        int p;
        cin >> p;
        child[p].push_back(v);
    }
    int timer = 0;
    vector<int> in(n), out(n), depth(n);
    vector<int> stack{0};
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        if (u < 0) {
            out[~u] = timer;
            continue;
        }
        in[u] = timer++;
        by_depth[depth[u]].push_back(in[u]);
        stack.push_back(~u);  // 子を全て処理した後の退場イベント。
        for (int v : child[u]) {
            depth[v] = depth[u] + 1;
            stack.push_back(v);
        }
    }
    while (q--) {
        int u, d;
        cin >> u >> d;
        const auto& a = by_depth[d];
        auto l = lower_bound(a.begin(), a.end(), in[u]);
        auto r = lower_bound(a.begin(), a.end(), out[u]);
        cout << r - l << '\n';
    }
}
''')

add('p41', 'O(N + M)', 'O(N + M)',
    'N M と有向辺 u v が M 本。頂点は 0 始まり。自己ループも閉路に含め、閉路へ到達できる頂点の総数を出力。ACL の SCC は再帰を使うため深いグラフではスタックサイズに注意。',
    '6 6\n0 1\n1 2\n2 1\n3 0\n4 4\n3 5\n', '5\n', r'''
#include <atcoder/all>

int main() {
    int n, m;
    cin >> n >> m;
    atcoder::scc_graph g(n);
    vector<pair<int, int>> edges(m);
    for (auto& [u, v] : edges) {
        cin >> u >> v;
        g.add_edge(u, v);
    }
    // ACL は強連結成分をトポロジカル順に返す。
    auto groups = g.scc();
    int k = int(groups.size());
    vector<int> id(n);
    vector<bool> ok(k);
    vector<vector<int>> dag(k);
    for (int i = 0; i < k; ++i) {
        for (int u : groups[i]) id[u] = i;
        ok[i] = groups[i].size() >= 2;
    }
    for (auto [u, v] : edges) {
        if (u == v) ok[id[u]] = true;
        if (id[u] != id[v]) dag[id[u]].push_back(id[v]);
    }
    int ans = 0;
    for (int i = k - 1; i >= 0; --i) {
        for (int j : dag[i])
            if (ok[j]) ok[i] = true;
        if (ok[i]) ans += int(groups[i].size());
    }
    cout << ans << '\n';
}
''')

add('a17', 'O(N log²(N + 1) + Q log(N + 1))', 'O(N)',
    'N Q、各頂点の色 N 個、操作 Q 個。0 u v で併合。1 u c は u と同じ成分の色 c の人数、2 u k は同成分で k 番目に大きい頂点番号を出力（1 ≤ k ≤ 10、足りなければ −1）。頂点は 0 始まり。',
    '4 6\n3 1 3 2\n0 0 2\n0 2 3\n1 0 3\n2 0 2\n2 3 4\n1 1 3\n', '2\n2\n-1\n0\n', r'''
#include <atcoder/all>

int main() {
    int n, q;
    cin >> n >> q;
    atcoder::dsu uf(n);
    vector<map<int, int>> freq(n);
    vector<vector<int>> top(n);
    for (int u = 0; u < n; ++u) {
        int c;
        cin >> c;
        freq[u][c] = 1;
        top[u].push_back(u);
    }
    while (q--) {
        int t, u, x;
        cin >> t >> u >> x;
        int a = uf.leader(u);
        if (t == 1) {
            // 存在しない色を map に登録しない。
            cout << (freq[a].contains(x) ? freq[a].at(x) : 0) << '\n';
        } else if (t == 2) {
            cout << (int(top[a].size()) < x ? -1 : top[a][x - 1]) << '\n';
        } else {
            int b = uf.leader(x);
            if (a == b) continue;
            if (uf.merge(a, b) == b) swap(a, b);
            // a が新しい代表。小さい成分のデータを a に移す。
            for (auto [c, count] : freq[b]) freq[a][c] += count;
            freq[b].clear();
            for (int v : top[b]) top[a].push_back(v);
            sort(top[a].begin(), top[a].end(), greater<int>());
            if (top[a].size() > 10) top[a].resize(10);
        }
    }
}
''')

add('a31', 'O((N + Q) log(N + 1))', 'O(N log(N + 1))',
    'N Q と木の無向辺 u v w が N−1 本。頂点と入力順の辺番号は 0 始まり。1 i w で辺 i の重みを w（0〜10⁹）に変更し、2 u v で 2 点間の距離を出力。',
    '4 4\n0 1 5\n1 2 2\n1 3 3\n2 2 3\n1 1 7\n2 2 3\n2 0 2\n', '5\n10\n12\n', r'''
#include <atcoder/all>

int main() {
    int n, q;
    cin >> n >> q;
    vector<vector<pair<int, int>>> g(n);
    vector<ll> w(n - 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v >> w[i];
        g[u].emplace_back(v, i);
        g[v].emplace_back(u, i);
    }
    int log = bit_width(unsigned(n));
    vector up(log, vector<int>(n));
    vector<int> depth(n), in(n), out(n), child(n - 1), stack{0};
    int timer = 0;
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        if (u < 0) {
            out[~u] = timer++;
            continue;
        }
        in[u] = timer++;
        stack.push_back(~u);
        for (auto [v, i] : g[u]) {
            if (v == up[0][u]) continue;
            up[0][v] = u;
            depth[v] = depth[u] + 1;
            child[i] = v;
            stack.push_back(v);
        }
    }
    for (int j = 1; j < log; ++j)
        for (int i = 0; i < n; ++i)
            up[j][i] = up[j - 1][up[j - 1][i]];

    auto lca = [&](int u, int v) {
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int j = 0; j < log; ++j)
            if (diff >> j & 1) u = up[j][u];
        if (u == v) return u;
        for (int j = log - 1; j >= 0; --j) {
            if (up[j][u] == up[j][v]) continue;
            u = up[j][u];
            v = up[j][v];
        }
        return up[0][u];
    };
    atcoder::fenwick_tree<ll> bit(2 * n);
    auto add = [&](int i, ll delta) {
        int v = child[i];
        bit.add(in[v], delta);
        bit.add(out[v], -delta);
    };
    for (int i = 0; i < n - 1; ++i) add(i, w[i]);
    auto dist = [&](int u) { return bit.sum(0, in[u] + 1); };
    while (q--) {
        int t, x, y;
        cin >> t >> x >> y;
        if (t == 1) {
            add(x, y - w[x]);
            w[x] = y;
        } else {
            cout << dist(x) + dist(y) - 2 * dist(lca(x, y)) << '\n';
        }
    }
}
''')

add('a24', 'O(N³ + QN² + M)', 'O(N² + M + Q)',
    'N M Q と無向辺 u v w が M 本（重みは 0〜10⁹）。1 i で未削除の辺 i を削除。2 u v で最短距離を出力し、到達不能なら −1。頂点と入力順の辺番号は 0 始まり。',
    '3 3 5\n0 1 2\n1 2 3\n0 2 8\n2 0 2\n1 1\n2 0 2\n1 2\n2 0 2\n', '5\n8\n-1\n', r'''
int main() {
    int n, m, q;
    cin >> n >> m >> q;
    vector<tuple<int, int, int>> edges(m), queries(q);
    for (auto& [u, v, w] : edges) cin >> u >> v >> w;
    vector<bool> erased(m);
    for (auto& [t, a, b] : queries) {
        cin >> t >> a;
        if (t == 1) erased[a] = true;
        else cin >> b;
    }
    const ll INF = 1LL << 60;
    vector d(n, vector<ll>(n, INF));
    for (int i = 0; i < n; ++i) d[i][i] = 0;
    for (int i = 0; i < m; ++i) {
        if (erased[i]) continue;
        auto [u, v, w] = edges[i];
        d[u][v] = d[v][u] = min(d[u][v], ll(w));
    }
    for (int k = 0; k < n; ++k)
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < n; ++j)
                d[i][j] = min(d[i][j], d[i][k] + d[k][j]);

    reverse(queries.begin(), queries.end());
    vector<ll> ans;
    for (auto [t, a, b] : queries) {
        if (t == 2) {
            ans.push_back(d[a][b] == INF ? -1 : d[a][b]);
            continue;
        }
        auto [u, v, w] = edges[a];
        auto du = d[u], dv = d[v];  // 追加前の距離を保存。
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < n; ++j)
                d[i][j] = min({d[i][j], du[i] + w + dv[j],
                                dv[i] + w + du[j]});
    }
    reverse(ans.begin(), ans.end());
    for (ll v : ans) cout << v << '\n';
}
''')

add('p43', 'O(N + M)', 'O(N + M)',
    'N M と単純無向グラフの辺 u v が M 本（0 始まり）。1 本だけ追加しても二部グラフになる未接続の頂点の組数を出力。元から二部グラフでなければ 0。',
    '5 3\n0 1\n1 2\n3 4\n', '6\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }
    vector<int> color(n, -1);
    ll ans = -ll(m), seen = 0;
    for (int s = 0; s < n; ++s) {
        if (color[s] != -1) continue;
        queue<int> q;
        color[s] = 0;
        q.push(s);
        ll count[2] = {};
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            ++count[color[u]];
            for (int v : g[u]) {
                if (color[v] == color[u]) {
                    cout << 0 << '\n';
                    return 0;
                }
                if (color[v] != -1) continue;
                color[v] = color[u] ^ 1;
                q.push(v);
            }
        }
        ll size = count[0] + count[1];
        ans += count[0] * count[1] + seen * size;
        seen += size;
    }
    cout << ans << '\n';
}
''')

add('p47', 'O((L + R + M) √(L + R))', 'O(L + R + M)',
    '左右の頂点数 L R、辺数 M と M 組の左 u・右 v（各 0 始まり）。最大マッチング数の後に、全ての辺を覆う最少個の頂点を L または R と番号で出力。解が複数なら一例。',
    '3 2 3\n0 0\n1 0\n2 1\n', '2\nL 2\nR 0\n', r'''
#include <atcoder/all>

int main() {
    int l, r, m;
    cin >> l >> r >> m;
    int s = l + r, t = s + 1;
    atcoder::mf_graph<int> flow(t + 1);
    for (int u = 0; u < l; ++u) flow.add_edge(s, u, 1);
    for (int v = 0; v < r; ++v) flow.add_edge(l + v, t, 1);
    while (m--) {
        int u, v;
        cin >> u >> v;
        flow.add_edge(u, l + v, 1);
    }
    cout << flow.flow(s, t) << '\n';
    // 残余グラフで始点から届かない左頂点と、届く右頂点を選ぶ。
    auto reach = flow.min_cut(s);
    for (int u = 0; u < l; ++u)
        if (!reach[u]) cout << "L " << u << '\n';
    for (int v = 0; v < r; ++v)
        if (reach[l + v]) cout << "R " << v << '\n';
}
''')

add('a29', 'O(N)', 'O(N)',
    'N と木の無向辺 u v が N−1 本（頂点は 0 始まり）。各頂点から全頂点までの距離の和を、頂点番号順に出力。各辺の長さは 1。',
    '4\n0 1\n1 2\n1 3\n', '5\n3\n5\n5\n', r'''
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
    vector<int> parent(n, -1), size(n, 1), order{0};
    for (int i = 0; i < n; ++i) {
        int u = order[i];
        for (int v : g[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            order.push_back(v);
        }
    }
    vector<ll> ans(n);
    for (int i = n - 1; i > 0; --i) {
        int v = order[i];
        size[parent[v]] += size[v];
        ans[0] += size[v];  // 親から v への辺を使う終点の個数。
    }
    for (int i = 1; i < n; ++i) {
        int v = order[i];
        // v 側の size[v] 個には近づき、残りからは遠ざかる。
        ans[v] = ans[parent[v]] + n - 2LL * size[v];
    }
    for (ll x : ans) cout << x << '\n';
}
''')

add('p36', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と双方向の路線 u v t k が M 本。発車は時刻 0 から k ごと、乗車時間 t（1 ≤ t,k ≤ 10⁹）。頂点 0 を時刻 0 に出発して N−1 に着く最早時刻を出力。到達不能なら −1。',
    '3 3\n0 1 4 2\n1 2 2 3\n0 2 10 1\n', '8\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<tuple<int, int, int>>> g(n);
    while (m--) {
        int u, v, t, k;
        cin >> u >> v >> t >> k;
        g[u].emplace_back(v, t, k);
        g[v].emplace_back(u, t, k);
    }
    const ll INF = 1LL << 60;
    vector<ll> dist(n, INF);
    using State = pair<ll, int>;
    priority_queue<State, vector<State>, greater<State>> pq;
    dist[0] = 0;
    pq.emplace(0, 0);
    while (!pq.empty()) {
        auto [now, u] = pq.top();
        pq.pop();
        if (now != dist[u]) continue;
        for (auto [v, t, k] : g[u]) {
            ll depart = (now + k - 1) / k * k;
            if (depart + t >= dist[v]) continue;
            dist[v] = depart + t;
            pq.emplace(dist[v], v);
        }
    }
    cout << (dist.back() == INF ? -1 : dist.back()) << '\n';
}
''')

add('p37', 'O((N + 1) log(N + 2))', 'O(N + 1)',
    'H W N、開始位置と目標位置 sx sy gx gy、壁の座標 N 組（0 始まり、縦横は 10⁹ 以下）。一方向に滑り、壁の手前でのみ止まれる。盤面の端は壁とみなさない。最小手数を出力。到達不能なら −1。',
    '6 7 2\n1 1 4 4\n1 5\n5 4\n', '2\n', r'''
int main() {
    int h, w, n, sx, sy, gx, gy;
    cin >> h >> w >> n >> sx >> sy >> gx >> gy;
    map<int, vector<int>> row, col;
    while (n--) {
        int x, y;
        cin >> x >> y;
        row[x].push_back(y);
        col[y].push_back(x);
    }
    for (auto& [x, a] : row) sort(a.begin(), a.end());
    for (auto& [y, a] : col) sort(a.begin(), a.end());

    using Cell = pair<int, int>;
    map<Cell, int> d;
    queue<Cell> q;
    d[{sx, sy}] = 0;
    q.emplace(sx, sy);
    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();
        auto visit = [&](int a, int b) {
            Cell v{a, b};
            if (d.contains(v)) return;
            d[v] = d[{x, y}] + 1;
            q.push(v);
        };
        const auto& r = row[x];
        auto it = lower_bound(r.begin(), r.end(), y);
        if (it != r.end()) visit(x, *it - 1);
        if (it != r.begin()) visit(x, *prev(it) + 1);
        const auto& c = col[y];
        auto jt = lower_bound(c.begin(), c.end(), x);
        if (jt != c.end()) visit(*jt - 1, y);
        if (jt != c.begin()) visit(*prev(jt) + 1, y);
    }
    Cell goal{gx, gy};
    cout << (d.contains(goal) ? d[goal] : -1) << '\n';
}
''')

add('p38', 'O(N + (M + K) log(M + K + 1))', 'O(N + M + K)',
    'N M K、各頂点の所属 N 個、出発点 K 個、無向辺 u v w が M 本。頂点は 0 始まり、重みは 0〜10⁹。各頂点について自分と異なる所属の最寄りの出発点までの距離を出力。該当なしなら −1。',
    '4 3 2\n1 1 2 1\n0 2\n0 1 3\n1 2 4\n2 3 2\n', '7\n4\n7\n2\n', r'''
int main() {
    int n, m, k;
    cin >> n >> m >> k;
    vector<int> group(n);
    for (int& c : group) cin >> c;
    using State = tuple<ll, int, int>;  // 距離、現在地、出発点の所属
    priority_queue<State, vector<State>, greater<State>> pq;
    while (k--) {
        int s;
        cin >> s;
        pq.emplace(0, s, group[s]);
    }
    vector<vector<pair<int, int>>> g(n);
    while (m--) {
        int u, v, w;
        cin >> u >> v >> w;
        g[u].emplace_back(v, w);
        g[v].emplace_back(u, w);
    }
    vector<vector<pair<ll, int>>> best(n);
    while (!pq.empty()) {
        auto [d, u, c] = pq.top();
        pq.pop();
        if (best[u].size() == 2) continue;
        if (!best[u].empty() && best[u][0].second == c) continue;
        best[u].emplace_back(d, c);
        for (auto [v, w] : g[u]) pq.emplace(d + w, v, c);
    }
    for (int u = 0; u < n; ++u) {
        ll ans = -1;
        for (auto [d, c] : best[u]) {
            if (c == group[u]) continue;
            ans = d;
            break;
        }
        cout << ans << '\n';
    }
}
''')

add('p46', '全操作で O(N + M + Q)', 'O(N + M)',
    'N M Q と有向辺 u v が M 本（頂点は 0 始まり）。最初は目標なし。1 v で目標を追加し、2 v で v からいずれかの目標へ到達できるかを Yes / No で出力。距離 0 も許す。',
    '4 3 5\n0 1\n1 2\n3 0\n2 0\n1 1\n2 3\n2 2\n2 1\n', 'No\nYes\nNo\nYes\n', r'''
int main() {
    int n, m, q;
    cin >> n >> m >> q;
    vector<vector<int>> rev(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        rev[v].push_back(u);
    }
    vector<bool> ok(n);
    while (q--) {
        int t, s;
        cin >> t >> s;
        if (t == 2) {
            cout << (ok[s] ? "Yes" : "No") << '\n';
            continue;
        }
        if (ok[s]) continue;
        queue<int> que;
        ok[s] = true;
        que.push(s);
        while (!que.empty()) {
            int u = que.front();
            que.pop();
            for (int v : rev[u]) {
                if (ok[v]) continue;
                ok[v] = true;
                que.push(v);
            }
        }
    }
}
''')

add('a22', 'O(HW)', 'O(HW)',
    'H W、開始位置と目標位置 sx sy gx gy（0 始まり）、盤面 H 行。1 手で同じ斜め方向に好きな正の歩数だけ進める。# は壁、. は空き。最小手数を出力。到達不能なら −1。',
    '4 4\n0 0 3 1\n....\n....\n....\n....\n', '2\n', r'''
int main() {
    int h, w, sx, sy, gx, gy;
    cin >> h >> w >> sx >> sy >> gx >> gy;
    vector<string> a(h);
    for (auto& row : a) cin >> row;
    if (sx == gx && sy == gy) {
        cout << 0 << '\n';
        return 0;
    }
    const int INF = 1'000'000'000;
    vector dist(h, vector(w, array<int, 4>{INF, INF, INF, INF}));
    int dx[] = {1, 1, -1, -1}, dy[] = {1, -1, 1, -1};
    // どの初期方向を選んでも 1 手。直進は追加費用なし。
    deque<array<int, 4>> dq;
    for (int k = 0; k < 4; ++k) {
        dist[sx][sy][k] = 1;
        dq.push_back({1, sx, sy, k});
    }
    while (!dq.empty()) {
        auto [d, x, y, prev] = dq.front();
        dq.pop_front();
        if (d != dist[x][y][prev]) continue;
        for (int k = 0; k < 4; ++k) {
            int i = x + dx[k], j = y + dy[k];
            if (i < 0 || i >= h || j < 0 || j >= w || a[i][j] == '#') continue;
            int nd = d + (k != prev);
            if (nd >= dist[i][j][k]) continue;
            dist[i][j][k] = nd;
            if (k == prev) dq.push_front({nd, i, j, k});
            else dq.push_back({nd, i, j, k});
        }
    }
    int ans = ranges::min(dist[gx][gy]);
    cout << (ans == INF ? -1 : ans) << '\n';
}
''')

add('a33', 'O(E √E)（E は構築後の辺数）', 'O(H + W + E)',
    'H W N と駒ごとの長方形 a b c d が N 個。行 [a,c)、列 [b,d) に置ける（0 始まり）。同じ行・列に 2 個以上置かず、各駒を高々 1 個使って置ける最大個数を出力。',
    '3 3 3\n0 0 1 2\n0 1 1 3\n1 2 3 3\n', '2\n', r'''
#include <atcoder/all>

int main() {
    int h, w, n;
    cin >> h >> w >> n;
    // 行、列、各駒の入口と出口、始点、終点の順に番号を振る。
    int s = h + w + 2 * n, t = s + 1;
    atcoder::mf_graph<int> flow(t + 1);
    for (int i = 0; i < h; ++i) flow.add_edge(s, i, 1);
    for (int j = 0; j < w; ++j) flow.add_edge(h + j, t, 1);
    for (int k = 0; k < n; ++k) {
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        int in = h + w + 2 * k, out = in + 1;
        flow.add_edge(in, out, 1);  // この駒を通る経路は最大 1 本。
        for (int i = a; i < c; ++i) flow.add_edge(i, in, 1);
        for (int j = b; j < d; ++j) flow.add_edge(out, h + j, 1);
    }
    cout << flow.flow(s, t) << '\n';
}
''')

add('a19', 'O(M log(M + 1) + (N + Q) log(N + 1))', 'O(M + N log(N + 1))',
    'N M Q と連結無向グラフの辺 u v w が M 本、候補辺 u v w が Q 本。頂点は 0 始まり、重みは 1〜10⁹ で全て異なる。各候補を単独で追加したとき最小全域木に含まれるか Yes / No で出力。',
    '4 4 3\n0 1 3\n1 2 7\n0 2 8\n2 3 1\n0 3 5\n1 3 9\n0 1 2\n', 'Yes\nNo\nYes\n', r'''
#include <atcoder/all>

int main() {
    int n, m, q;
    cin >> n >> m >> q;
    vector<tuple<int, int, int>> edges(m);
    for (auto& [w, u, v] : edges) cin >> u >> v >> w;
    sort(edges.begin(), edges.end());
    atcoder::dsu uf(n);
    vector<vector<pair<int, int>>> g(n);
    for (auto [w, u, v] : edges) {
        if (uf.same(u, v)) continue;
        uf.merge(u, v);
        g[u].emplace_back(v, w);
        g[v].emplace_back(u, w);
    }
    int log = bit_width(unsigned(n));
    vector up(log, vector<int>(n)), mx(log, vector<int>(n));
    vector<int> depth(n), order{0};
    for (int i = 0; i < n; ++i) {
        int u = order[i];
        for (auto [v, w] : g[u]) {
            if (v == up[0][u]) continue;
            up[0][v] = u;
            mx[0][v] = w;
            depth[v] = depth[u] + 1;
            order.push_back(v);
        }
    }
    for (int j = 1; j < log; ++j) {
        for (int u = 0; u < n; ++u) {
            int v = up[j - 1][u];
            up[j][u] = up[j - 1][v];
            mx[j][u] = max(mx[j - 1][u], mx[j - 1][v]);
        }
    }
    auto path_max = [&](int u, int v) {
        int ans = 0;
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int j = 0; j < log; ++j) {
            if (!(diff >> j & 1)) continue;
            ans = max(ans, mx[j][u]);
            u = up[j][u];
        }
        if (u == v) return ans;
        for (int j = log - 1; j >= 0; --j) {
            if (up[j][u] == up[j][v]) continue;
            ans = max({ans, mx[j][u], mx[j][v]});
            u = up[j][u];
            v = up[j][v];
        }
        return max({ans, mx[0][u], mx[0][v]});
    };
    while (q--) {
        int u, v, w;
        cin >> u >> v >> w;
        cout << (w < path_max(u, v) ? "Yes" : "No") << '\n';
    }
}
''')

add('a23', 'O((L + 1)(N + M))（L は元の最短距離、未到達なら 0）', 'O(N + M)',
    'N M と有向辺 u v が M 本。各辺を単独で削除した場合の頂点 0 から N−1 への最短距離を入力順に出力。到達不能なら −1。',
    '4 4\n0 1\n1 3\n1 2\n2 3\n', '-1\n3\n2\n2\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> g(n);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].emplace_back(v, i);
    }
    vector<int> parent(n, -1), edge(n, -1);
    auto bfs = [&](int skip) {
        queue<int> q;
        vector<int> d(n, -1);
        q.push(0);
        d[0] = 0;
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (auto [v, id] : g[u]) {
                if (id == skip || d[v] != -1) continue;
                d[v] = d[u] + 1;
                if (skip == -1) {
                    parent[v] = u;
                    edge[v] = id;
                }
                q.push(v);
            }
        }
        return d.back();
    };
    int base = bfs(-1);
    vector<int> ans(m, base);
    for (int u = n - 1; parent[u] != -1; u = parent[u])
        ans[edge[u]] = bfs(edge[u]);
    for (int x : ans) cout << x << '\n';
}
''')

add('p99', 'O(N + M log(M + 1))', 'O(N + M)',
    'N M と無向辺 u v w が M 本（1 ≤ w ≤ 10⁹）。頂点 0 から N−1 への最短路に各辺が必ず入るなら All、一部に入るなら Some、入らなければ None と入力順に出力。',
    '5 6\n0 1 1\n0 2 1\n1 3 2\n2 3 2\n3 4 1\n0 4 7\n', 'Some\nSome\nSome\nSome\nAll\nNone\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<tuple<int, int, int>> edges(m);
    vector<vector<pair<int, int>>> g(n);
    for (auto& [u, v, w] : edges) {
        cin >> u >> v >> w;
        g[u].emplace_back(v, w);
        g[v].emplace_back(u, w);
    }
    const ll INF = 1LL << 60;
    auto dijkstra = [&](int s) {
        using State = pair<ll, int>;
        priority_queue<State, vector<State>, greater<State>> pq;
        vector<ll> d(n, INF);
        d[s] = 0;
        pq.emplace(0, s);
        while (!pq.empty()) {
            auto [cost, u] = pq.top();
            pq.pop();
            if (cost != d[u]) continue;
            for (auto [v, w] : g[u]) {
                if (cost + w >= d[v]) continue;
                d[v] = cost + w;
                pq.emplace(d[v], v);
            }
        }
        return d;
    };
    auto a = dijkstra(0), b = dijkstra(n - 1);
    vector<string> ans(m, "None");
    vector<vector<pair<int, int>>> sub(n);
    for (int i = 0; i < m; ++i) {
        auto [u, v, w] = edges[i];
        if (a.back() == INF) continue;
        if (min(a[u] + b[v], a[v] + b[u]) + w != a.back()) continue;
        ans[i] = "Some";
        sub[u].emplace_back(v, i);
        sub[v].emplace_back(u, i);
    }
    // 最短路に使える辺だけで橋を探す。多重辺は辺番号で区別する。
    vector<int> ord(n, -1), low(n), parent(n, -1), edge(n, -1), pos(n);
    vector<int> stack{0};
    ord[0] = low[0] = 0;
    int timer = 1;
    while (!stack.empty()) {
        int u = stack.back();
        if (pos[u] == int(sub[u].size())) {
            stack.pop_back();
            int p = parent[u];
            if (p == -1) continue;
            if (ord[p] < low[u]) ans[edge[u]] = "All";
            low[p] = min(low[p], low[u]);
            continue;
        }
        auto [v, id] = sub[u][pos[u]++];
        if (id == edge[u]) continue;
        if (ord[v] == -1) {
            ord[v] = low[v] = timer++;
            parent[v] = u;
            edge[v] = id;
            stack.push_back(v);
        } else {
            low[u] = min(low[u], ord[v]);
        }
    }
    for (const auto& s : ans) cout << s << '\n';
}
''')

add('a28', 'O(N K log K + Q)（K = 20）', 'O(N K)',
    'N Q、各頂点の値 N 個、木の辺 u v が N−1 本、質問 u k が Q 個。頂点 0 を根として、u の部分木で k 番目に大きい値を出力。1 ≤ k ≤ 20 かつ部分木のサイズ以下。',
    '5 3\n3 9 4 7 1\n0 1\n0 2\n1 3\n1 4\n0 3\n1 2\n2 1\n', '4\n7\n4\n', r'''
int main() {
    int n, q;
    cin >> n >> q;
    vector<vector<int>> g(n), best(n);
    for (auto& a : best) {
        int x;
        cin >> x;
        a.push_back(x);
    }
    for (int i = 1; i < n; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }
    vector<int> parent(n, -1), order{0};
    for (int i = 0; i < n; ++i) {
        int u = order[i];
        for (int v : g[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            order.push_back(v);
        }
    }
    for (int i = n - 1; i > 0; --i) {
        int v = order[i];
        auto& a = best[parent[v]];
        a.insert(a.end(), best[v].begin(), best[v].end());
        sort(a.begin(), a.end(), greater<int>());
        if (a.size() > 20) a.resize(20);
    }
    while (q--) {
        int u, k;
        cin >> u >> k;
        cout << best[u][k - 1] << '\n';
    }
}
''')

add('p44', 'O(N + Q)', 'O(N)',
    'N Q、木の無向辺 u v が N−1 本、操作 a b x が Q 個。a と b は隣接する 0 始まりの頂点。辺 a–b を切ったときの a 側全体に x を加える。初期値は 0。最終値を頂点順に出力。加算の絶対値の総和は 10¹⁸ 以下。',
    '4 2\n0 1\n1 2\n1 3\n1 0 3\n1 2 5\n', '5\n8\n3\n8\n', r'''
int main() {
    int n, q;
    cin >> n >> q;
    vector<vector<int>> g(n);
    for (int i = 1; i < n; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }
    vector<int> parent(n, -1), order{0};
    for (int i = 0; i < n; ++i) {
        int u = order[i];
        for (int v : g[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            order.push_back(v);
        }
    }
    vector<ll> diff(n);
    while (q--) {
        int a, b;
        ll x;
        cin >> a >> b >> x;
        if (parent[a] == b) {
            diff[a] += x;
        } else {
            diff[0] += x;
            diff[b] -= x;
        }
    }
    for (int v : order)
        if (v != 0) diff[v] += diff[parent[v]];
    for (ll x : diff) cout << x << '\n';
}
''')

add('p40', 'O((K + 1)(N + M))', 'O(N + M)',
    'N M K と移動禁止の無向辺 u v が M 本（単純グラフ、0 始まり）。自分自身と禁止先以外へ 1 歩で移れる。頂点 0 を出て K 歩後に 0 に戻る通り数を 998244353 で割った余りを出力。',
    '4 1 2\n0 1\n', '2\n', r'''
#include <atcoder/all>

int main() {
    using mint = atcoder::modint998244353;
    int n, m, k;
    cin >> n >> m >> k;
    vector<pair<int, int>> ban(m);
    for (auto& [u, v] : ban) cin >> u >> v;
    vector<mint> dp(n), next(n);
    dp[0] = 1;
    while (k--) {
        mint total = accumulate(dp.begin(), dp.end(), mint(0));
        for (int u = 0; u < n; ++u) next[u] = total - dp[u];
        for (auto [u, v] : ban) {
            next[u] -= dp[v];
            next[v] -= dp[u];
        }
        dp.swap(next);
    }
    cout << dp[0].val() << '\n';
}
''')

add('p35', 'O(N(M + 1))', 'O(N + M)',
    'N M と有向辺 u v w が M 本。頂点 0 から N−1 への最大利益を出力。何度でも通れる辺の利益は |w| ≤ 10⁹。N, M ≤ 10⁴。上限なしなら inf、到達不能なら unreachable。',
    '4 4\n0 1 2\n1 2 3\n2 1 -1\n2 3 4\n', 'inf\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<tuple<int, int, int>> edges(m);
    vector<vector<int>> rev(n);
    for (auto& [u, v, w] : edges) {
        cin >> u >> v >> w;
        rev[v].push_back(u);
    }
    vector<bool> goal(n);
    queue<int> q;
    goal[n - 1] = true;
    q.push(n - 1);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : rev[u]) {
            if (goal[v]) continue;
            goal[v] = true;
            q.push(v);
        }
    }
    const ll INF = 1LL << 60;
    vector<ll> d(n, INF);
    d[0] = 0;
    for (int i = 0; i < n; ++i) {
        bool changed = false;
        for (auto [u, v, w] : edges) {
            if (d[u] == INF || !goal[v]) continue;
            if (d[u] - w >= d[v]) continue;
            d[v] = d[u] - w;  // 利益 w を費用 −w とする。
            changed = true;
        }
        if (!changed) break;
        if (i == n - 1) {
            cout << "inf\n";
            return 0;
        }
    }
    if (d.back() == INF) cout << "unreachable\n";
    else cout << -d.back() << '\n';
}
''')

add('p101', 'O(K(N + M))', 'O(KN + M)',
    'N M K と有向辺 u v が M 本。頂点 0 から N−1 へ K 歩を 1 組として移動する。必要な組数の最小値を出力。不可能なら −1。K ≥ 1、KN ≤ 10⁷。',
    '5 5 3\n0 4\n0 1\n1 2\n2 4\n4 3\n', '1\n', r'''
int main() {
    int n, m, k;
    cin >> n >> m >> k;
    vector<vector<int>> g(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
    }
    vector<int> d(n * k, -1);
    queue<int> q;
    d[0] = 0;
    q.push(0);
    while (!q.empty()) {
        int state = q.front();
        q.pop();
        int u = state / k, r = state % k;
        for (int v : g[u]) {
            int next = v * k + (r + 1) % k;
            if (d[next] != -1) continue;
            d[next] = d[state] + 1;
            q.push(next);
        }
    }
    int steps = d[(n - 1) * k];  // 余り 0 の状態で到着する。
    cout << (steps == -1 ? -1 : steps / k) << '\n';
}
''')

add('p48', 'O(N²(N + M))', 'O(N + M)',
    'N M、各項目の純利益 N 個（負なら費用）、前提 u v が M 組。項目 u を選べば v も必須（0 始まり）。何も選ばなくてもよいときの最大純利益を出力。利益の絶対値の総和は 10¹⁸ 以下。',
    '4 2\n8 -5 3 -8\n0 1\n2 3\n', '3\n', r'''
#include <atcoder/all>

int main() {
    int n, m;
    cin >> n >> m;
    int s = n, t = n + 1;
    atcoder::mf_graph<ll> flow(n + 2);
    ll profit = 0, inf = 1;
    for (int u = 0; u < n; ++u) {
        ll x;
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
    while (m--) {
        int u, v;
        cin >> u >> v;
        flow.add_edge(u, v, inf);
    }
    cout << profit - flow.flow(s, t) << '\n';
}
''')

add('a18', 'O(N + Q α(N))', 'O(N)',
    'N Q と制約 u v w が Q 個。頂点は 0 始まり、|w| ≤ 10⁹、N ≤ 2×10⁵。値[v] − 値[u] = w を既に採用した等式に追加できれば Yes と出力して採用し、矛盾すれば No として無視する。',
    '3 4\n0 1 3\n1 2 -1\n0 2 4\n2 0 -2\n', 'Yes\nYes\nNo\nYes\n', r'''
struct WeightedDSU {
    vector<int> parent;
    vector<ll> diff;  // 値[x] − 値[親]。根では 0。
    explicit WeightedDSU(int n) : parent(n, -1), diff(n) {}

    int root(int x) {
        if (parent[x] < 0) return x;
        int p = parent[x];
        int r = root(p);
        diff[x] += diff[p];
        return parent[x] = r;
    }

    bool add(int u, int v, ll w) {
        int a = root(u), b = root(v);
        w += diff[u] - diff[v];  // 値[b] − 値[a] に換算。
        if (a == b) return w == 0;
        if (-parent[a] < -parent[b]) {
            swap(a, b);
            w = -w;
        }
        parent[a] += parent[b];
        parent[b] = a;
        diff[b] = w;
        return true;
    }
};

int main() {
    int n, q;
    cin >> n >> q;
    WeightedDSU uf(n);
    while (q--) {
        int u, v;
        ll w;
        cin >> u >> v >> w;
        cout << (uf.add(u, v, w) ? "Yes" : "No") << '\n';
    }
}
''')

add('a26', 'O((N + Q) α(N))', 'O(N)',
    'N Q、連結な単純無向グラフの辺 u v が N 本、質問 a b が Q 個。頂点は 0 始まり。各質問で a から b への単純経路がちょうど 1 本なら Yes、複数なら No を出力。',
    '5 3\n0 1\n1 2\n2 0\n1 3\n3 4\n1 4\n0 4\n2 0\n', 'Yes\nNo\nNo\n', r'''
#include <atcoder/all>

int main() {
    int n, q;
    cin >> n >> q;
    vector<vector<int>> g(n);
    vector<int> deg(n);
    for (int i = 0; i < n; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
        ++deg[u];
        ++deg[v];
    }
    queue<int> leaves;
    for (int u = 0; u < n; ++u)
        if (deg[u] == 1) leaves.push(u);
    atcoder::dsu uf(n);
    while (!leaves.empty()) {
        int u = leaves.front();
        leaves.pop();
        deg[u] = 0;
        for (int v : g[u]) {
            if (deg[v] == 0) continue;
            uf.merge(u, v);  // 葉の辺だけ結び、閉路の辺は残す。
            if (--deg[v] == 1) leaves.push(v);
        }
    }
    while (q--) {
        int a, b;
        cin >> a >> b;
        cout << (uf.same(a, b) ? "Yes" : "No") << '\n';
    }
}
''')

add('p42', 'O(N + M)', 'O(N + M)',
    'N M と有向辺 u v が M 本（0 始まり）。閉路を 1 つ見つけて頂点数と通る順番を出力。最後から先頭へ戻る辺は省略。存在しなければ −1。',
    '5 5\n0 1\n1 2\n2 3\n3 1\n3 4\n', '3\n1 2 3\n', r'''
int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
    }
    // 色 0 は未訪問、1 は探索中、2 は処理済み。
    vector<int> color(n), parent(n, -1), pos(n);
    for (int s = 0; s < n; ++s) {
        if (color[s]) continue;
        vector<int> stack{s};
        color[s] = 1;
        while (!stack.empty()) {
            int u = stack.back();
            if (pos[u] == int(g[u].size())) {
                color[u] = 2;
                stack.pop_back();
                continue;
            }
            int v = g[u][pos[u]++];
            if (color[v] == 0) {
                color[v] = 1;
                parent[v] = u;
                stack.push_back(v);
            } else if (color[v] == 1) {
                vector<int> cycle{u};
                while (cycle.back() != v)
                    cycle.push_back(parent[cycle.back()]);
                reverse(cycle.begin(), cycle.end());
                cout << cycle.size() << '\n';
                for (int x : cycle) cout << x << (x == u ? '\n' : ' ');
                return 0;
            }
        }
    }
    cout << -1 << '\n';
}
''')
