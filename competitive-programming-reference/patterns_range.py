"""区間クエリとデータ構造の実装例。添字と操作の意味は各例の入力欄に記す。"""

SAMPLES = {}


def add(key, time, mem, fmt, inp, out, code):
    SAMPLES[key] = (time, mem, fmt, inp, out, code)


add("p1", "O((N + Q) log N)", "O(N)",
    "N Q、配列 A、Q 件の操作を読む。0 始まりで 1 i x は A[i] を x に変更、2 l r は [l, r) の和を出力。N, Q ≤ 2×10⁵、値の絶対値は 10⁹ 以下。",
    "4 4\n2 7 1 8\n2 1 4\n1 1 3\n2 0 2\n2 2 2\n", "16\n5\n0\n",
    r'''#include <atcoder/all>

int main() {
    int n, q;
    cin >> n >> q;
    vector<ll> a(n);
    atcoder::fenwick_tree<ll> bit(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        bit.add(i, a[i]);
    }
    while (q--) {
        int t, i, x;
        cin >> t >> i >> x;
        if (t == 1) {
            bit.add(i, x - a[i]);  // 代入を差分の加算に直す
            a[i] = x;
        } else {
            cout << bit.sum(i, x) << '\n';
        }
    }
}''')


add("a4", "O(N log N)", "O(N)",
    "N と 0〜N−1 の順列を読む。左に 0, 1, …, N−1 個ずつ巡回シフトした各列の転倒数を出力。1 ≤ N ≤ 2×10⁵。",
    "4\n1 3 0 2\n", "3\n4\n1\n4\n",
    r'''#include <atcoder/all>

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    atcoder::fenwick_tree<int> bit(n);
    ll inv = 0;
    for (int& x : a) {
        cin >> x;
        inv += bit.sum(x + 1, n);
        bit.add(x, 1);
    }
    for (int x : a) {
        cout << inv << '\n';
        inv += (n - 1 - x) - x;  // 大きい値との転倒が増え、小さい値との転倒が減る
    }
}''')

add("p21", "O((N + Q) log(N + 1))", "O(N)",
    "N Q、配列 A の後、1 l r x は [l, r) 内の x の個数、2 x k は全体で k 回目の x の位置を出力。位置は 0 始まり、k ≥ 1、該当なしは −1。N, Q, k ≤ 2×10⁵、|値| ≤ 10⁹。",
    "6 4\n7 4 7 7 3 4\n1 1 4 7\n2 4 2\n1 0 6 9\n2 7 4\n", "2\n5\n0\n-1\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    map<int, vector<int>> pos;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        pos[x].push_back(i);
    }
    const vector<int> empty;
    while (q--) {
        int t, l, r, x, k;
        cin >> t;
        if (t == 1) cin >> l >> r >> x;
        else cin >> x >> k;
        // 質問にしかない値を map に追加しない
        auto it = pos.find(x);
        const auto& v = it == pos.end() ? empty : it->second;
        if (t == 1) {
            auto a = lower_bound(v.begin(), v.end(), l);
            auto b = lower_bound(v.begin(), v.end(), r);
            cout << b - a << '\n';
        } else {
            cout << (k <= (int)v.size() ? v[k - 1] : -1) << '\n';
        }
    }
}''')

add("p8", "O(N)", "O(N)",
    "X と . だけの長さ N の文字列 S と K を読む。最大 K 個の . を X に変えた場合の、最長の連続する X の個数を出力。0 ≤ K ≤ N ≤ 2×10⁵。",
    "XX..X.XXX 1\n", "5\n",
    r'''int main() {
    string s;
    int k;
    cin >> s >> k;
    int l = 0, dots = 0, ans = 0;
    for (int r = 0; r < (int)s.size(); ++r) {
        dots += (s[r] == '.');
        while (dots > k) {
            dots -= (s[l] == '.');
            ++l;
        }
        ans = max(ans, r - l + 1);
    }
    cout << ans << '\n';
}''')

add("p16", "O(N log N)", "O(N)",
    "N C と N 行の a b c を読む。a 日目から b 日目まで両端を含め日額 c。全契約を合計した 1 日の支払額の上限が C のとき総額を出力。N ≤ 2×10⁵、1 ≤ a ≤ b ≤ 10⁹、0 ≤ c, C ≤ 10⁹。",
    "3 10\n1 3 7\n3 5 8\n10 10 2\n", "42\n",
    r'''int main() {
    int n;
    ll cap;
    cin >> n >> cap;
    map<ll, ll> delta;
    while (n--) {
        ll a, b, cost;
        cin >> a >> b >> cost;
        delta[a] += cost;
        delta[b + 1] -= cost;
    }
    ll prev = 0, fee = 0, ans = 0;
    for (auto [day, change] : delta) {
        ans += (day - prev) * min(fee, cap);  // [prev, day) の料金
        fee += change;
        prev = day;
    }
    cout << ans << '\n';
}''')

add("p31", "O((N + Q) log N)", "O(N)",
    "N Q、N 個の整数、Q 個の質問値 x を読む。各質問で全要素と x の絶対差の和を出力。N, Q ≤ 2×10⁵、各値の絶対値は 10⁹ 以下。",
    "4 3\n6 2 2 8\n2\n5\n10\n", "10\n10\n22\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    vector<ll> a(n), sum(n + 1);
    for (ll& x : a) cin >> x;
    sort(a.begin(), a.end());
    for (int i = 0; i < n; ++i) sum[i + 1] = sum[i] + a[i];
    while (q--) {
        ll x;
        cin >> x;
        int k = lower_bound(a.begin(), a.end(), x) - a.begin();
        ll left = x * k - sum[k];
        ll right = sum[n] - sum[k] - x * (n - k);
        cout << left + right << '\n';
    }
}''')

add("p61", "O(Q log Q)", "O(Q)",
    "Q 件の操作。1 x は整数 x を追加、2 は小さい側の中央値 m と全要素の |x−m| の和を出力。2 のとき要素は 1 個以上。Q ≤ 2×10⁵、|x| ≤ 10⁹。",
    "7\n1 8\n1 2\n2\n1 5\n2\n1 1\n2\n", "2 6\n5 6\n2 10\n",
    r'''int main() {
    int q;
    cin >> q;
    priority_queue<ll> low;
    priority_queue<ll, vector<ll>, greater<ll>> high;
    ll a = 0, b = 0;  // 下半分と上半分の和
    while (q--) {
        int t;
        cin >> t;
        if (t == 2) {
            ll m = low.top();
            ll left = m * (ll)low.size() - a;
            ll right = b - m * (ll)high.size();
            cout << m << ' ' << left + right << '\n';
            continue;
        }
        ll x;
        cin >> x;
        low.push(x);
        a += x;
        // 下半分の最大を上半分へ。下半分を同数か 1 個多くする。
        ll y = low.top();
        low.pop();
        high.push(y);
        a -= y;
        b += y;
        if (low.size() < high.size()) {
            ll z = high.top();
            high.pop();
            low.push(z);
            a += z;
            b -= z;
        }
    }
}''')

add("p63", "O((N + Q) log N + G)", "O(N + G)",
    "N G Q、N 人の得点と所属、Q 組の i g を読む。人 i を組 g へ移すたび、空でない各組の最高点のうち最小のものを出力。人・組とも 0 始まり。1 ≤ N, G, Q ≤ 2×10⁵、得点は 0〜10⁹。",
    "4 3 3\n8 0\n8 1\n5 0\n6 2\n0 1\n3 0\n1 0\n", "5\n6\n8\n",
    r'''int main() {
    int n, g, q;
    cin >> n >> g >> q;
    vector<int> score(n), group(n);
    vector<multiset<int>> members(g);
    multiset<int> best;
    for (int i = 0; i < n; ++i) {
        cin >> score[i] >> group[i];
        members[group[i]].insert(score[i]);
    }
    auto remove_best = [&](int j) {
        if (!members[j].empty()) best.erase(best.find(*members[j].rbegin()));
    };
    auto add_best = [&](int j) {
        if (!members[j].empty()) best.insert(*members[j].rbegin());
    };
    for (int j = 0; j < g; ++j) add_best(j);

    while (q--) {
        int i, to;
        cin >> i >> to;
        int from = group[i];
        if (from != to) {
            remove_best(from);
            remove_best(to);
            members[from].erase(members[from].find(score[i]));
            members[to].insert(score[i]);
            group[i] = to;
            add_best(from);
            add_best(to);
        }
        cout << *best.begin() << '\n';
    }
}''')

add("c34", "O(Q log Q) 合計", "O(Q)",
    "空の列に Q 件の操作を行う。1 x は末尾に x を追加、2 は先頭を出力して削除、3 は現時点の列全体を昇順ソート。2 のとき列は空でない。Q ≤ 2×10⁵、|x| ≤ 10⁹。",
    "8\n1 5\n1 3\n3\n1 1\n2\n2\n1 2\n2\n", "3\n5\n1\n",
    r'''int main() {
    int q;
    cin >> q;
    queue<int> tail;
    priority_queue<int, vector<int>, greater<int>> sorted;
    while (q--) {
        int t;
        cin >> t;
        if (t == 1) {
            int x;
            cin >> x;
            tail.push(x);
        } else if (t == 2) {
            if (!sorted.empty()) {
                cout << sorted.top() << '\n';
                sorted.pop();
            } else {
                cout << tail.front() << '\n';
                tail.pop();
            }
        } else {
            while (!tail.empty()) {
                sorted.push(tail.front());
                tail.pop();
            }
        }
    }
}''')

add("c6", "O(N + Q)", "O(N)",
    "N Q、配列 A、Q 件の操作を読む。1 x で全要素を x に代入、2 i x で A[i] に x を加算、3 i で A[i] を出力。0 始まり。N, Q ≤ 2×10⁵、入力値の絶対値は 10⁹ 以下。",
    "3 7\n4 5 6\n3 1\n2 1 10\n1 7\n3 1\n2 2 -1\n3 2\n3 0\n", "5\n7\n6\n7\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    vector<ll> extra(n);
    for (ll& x : extra) cin >> x;
    vector<int> stamp(n, 0);
    ll base = 0;
    int version = 0;
    while (q--) {
        int t;
        cin >> t;
        if (t == 1) {
            cin >> base;
            ++version;
            continue;
        }
        int i;
        cin >> i;
        if (stamp[i] != version) {
            extra[i] = 0;
            stamp[i] = version;
        }
        if (t == 2) {
            ll x;
            cin >> x;
            extra[i] += x;
        } else {
            cout << base + extra[i] << '\n';
        }
    }
}''')

add("a2", "O((N + Q) log N)", "O(N)",
    "N K Q と Q 組の i x を読む。初めは長さ N のゼロ列。0 始まりで A[i] を x に変更するたび上位 K 個の総和を出力。1 ≤ K ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵、|x| ≤ 10⁹。",
    "4 2 5\n0 5\n2 3\n1 5\n0 1\n1 -1\n", "5\n8\n10\n8\n4\n",
    r'''int main() {
    int n, k, q;
    cin >> n >> k >> q;
    vector<ll> a(n);
    multiset<ll> high, low;
    for (int i = 0; i < n; ++i) (i < k ? high : low).insert(0);
    ll sum = 0;
    while (q--) {
        int i;
        ll x;
        cin >> i >> x;
        auto it = high.find(a[i]);
        if (it != high.end()) {
            sum -= a[i];
            high.erase(it);
        } else {
            low.erase(low.find(a[i]));
        }
        low.insert(x);
        a[i] = x;
        // 一旦上位を K−1 個にし、残りの最大で補う
        if ((int)high.size() == k) {
            ll y = *high.begin();
            high.erase(high.begin());
            low.insert(y);
            sum -= y;
        }
        auto best = prev(low.end());
        sum += *best;
        high.insert(*best);
        low.erase(best);
        cout << sum << '\n';
    }
}''')

add("p60", "O(V + N + Q)", "O(V)",
    "N Q、相異なる N 個の値、Q 件の操作を読む。1 x y は x の直後に未使用の y を挿入、2 x は x を削除。各 x は操作時に存在する。最後の列を出力。N, Q ≤ 2×10⁵、値は 1〜V（V = 4×10⁵）。",
    "3 4\n3 1 4\n1 1 5\n2 3\n1 4 9\n2 4\n", "1 5 9\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    const int head = 0, tail = 400001;
    vector<int> left(tail + 1), right(tail + 1);
    auto link = [&](int x, int y) {
        right[x] = y;
        left[y] = x;
    };
    int last = head;
    while (n--) {
        int x;
        cin >> x;
        link(last, x);
        last = x;
    }
    link(last, tail);
    while (q--) {
        int t, x;
        cin >> t >> x;
        if (t == 1) {
            int y;
            cin >> y;
            link(y, right[x]);  // right[x] を書き換える前につなぐ
            link(x, y);
        } else {
            link(left[x], right[x]);
        }
    }
    for (int x = right[head]; x != tail; x = right[x]) {
        if (x != right[head]) cout << ' ';
        cout << x;
    }
    cout << '\n';
}''')

add("p59", "O(N log² N + Q) 合計", "O(N)",
    "N Q、N 箱の初期色を 1 個ずつ、Q 組の a b を読む。箱 a の中身をすべて異なる箱 b に移し、箱 b の色数を出力。箱は 0 始まり。N, Q ≤ 2×10⁵、色は 1〜10⁹。",
    "4 4\n2 1 2 3\n0 1\n2 1\n1 3\n0 3\n", "2\n2\n3\n3\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    vector<set<int>> box(n);
    for (auto& s : box) {
        int c;
        cin >> c;
        s.insert(c);
    }
    while (q--) {
        int a, b;
        cin >> a >> b;
        // 和集合の結果を b に残す。入れ物の交換は定数時間。
        if (box[a].size() > box[b].size()) box[a].swap(box[b]);
        for (int c : box[a]) box[b].insert(c);
        box[a].clear();
        cout << box[b].size() << '\n';
    }
}''')

add("c28", "O(N)", "O(N)",
    "英小文字と丸括弧からなる長さ N の文字列を読む。対応する丸括弧とその内側を消し、残る文字を出力する。対応のない括弧は残す。1 ≤ N ≤ 2×10⁵。",
    "a(b(c)d)e)f(g\n", "ae)f(g\n",
    r'''int main() {
    string s, out;
    cin >> s;
    vector<int> open;
    for (char c : s) {
        if (c == ')' && !open.empty()) {
            out.resize(open.back());  // 対応する '(' を積む前まで戻す
            open.pop_back();
        } else {
            if (c == '(') open.push_back(out.size());
            out += c;
        }
    }
    cout << out << '\n';
}''')

add("p62", "O(N log N)", "O(N)",
    "N L、長さを N 個読む。正の長さの総和は L 以下。不足分を 1 本加え、2 本をまとめるたびにその長さの和を支払う。1 本にする最小総費用を出力。1 ≤ N ≤ 2×10⁵、L ≤ 10¹²。",
    "3 12\n2 3 4\n", "24\n",
    r'''int main() {
    int n;
    ll rest;
    cin >> n >> rest;
    priority_queue<ll, vector<ll>, greater<ll>> pq;
    while (n--) {
        ll x;
        cin >> x;
        pq.push(x);
        rest -= x;
    }
    if (rest > 0) pq.push(rest);
    ll cost = 0;
    while (pq.size() >= 2) {
        ll x = pq.top();
        pq.pop();
        ll y = pq.top();
        pq.pop();
        cost += x + y;
        pq.push(x + y);
    }
    cout << cost << '\n';
}''')


add("a11", "O((N + Q)√N + Q log Q)", "O(N + Q)",
    "N Q、0〜N−1 の値からなる配列 A、Q 組の l r を読む。各 [l, r) で A[i] = A[j] = A[k] かつ i < j < k となる組数を出力。0 始まり。1 ≤ N, Q ≤ 2×10⁵。",
    "8 4\n1 2 1 1 2 1 2 1\n0 8\n1 7\n2 6\n0 2\n", "11\n2\n1\n0\n",
    r'''struct Query {
    int l, r, id;
};

int main() {
    int n, q;
    cin >> n >> q;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    vector<Query> queries(q);
    for (int i = 0; i < q; ++i) {
        cin >> queries[i].l >> queries[i].r;
        queries[i].id = i;
    }
    int width = max(1, (int)sqrt(n));
    sort(queries.begin(), queries.end(), [&](Query x, Query y) {
        int bx = x.l / width, by = y.l / width;
        if (bx != by) return bx < by;
        return (bx & 1) ? x.r > y.r : x.r < y.r;
    });

    ll triples = 0;
    vector<ll> freq(n), ans(q);
    auto add = [&](int i) {
        ll c = freq[a[i]]++;
        triples += c * (c - 1) / 2;
    };
    auto remove_one = [&](int i) {
        ll c = --freq[a[i]];
        triples -= c * (c - 1) / 2;
    };
    int l = 0, r = 0;
    for (auto [x, y, id] : queries) {
        // 先に広げてから縮める。途中で区間が逆転しない。
        while (l > x) add(--l);
        while (r < y) add(r++);
        while (l < x) remove_one(l++);
        while (r > y) remove_one(--r);
        ans[id] = triples;
    }
    for (ll x : ans) cout << x << '\n';
}''')

add("a8", "O(N + Q log N)", "O(N)",
    "N Q、配列 A、Q 件の操作を読む。1 i x は A[i] を x に変更、2 l r は [l, r) の異なる値のうち 2 番目に大きい値の出現回数を出力。該当なしは 0。0 始まり。N, Q ≤ 2×10⁵、値は 0〜10⁹。",
    "6 4\n3 5 3 1 5 3\n2 0 6\n1 0 5\n2 0 3\n2 0 2\n", "3\n1\n0\n",
    r'''#include <atcoder/all>

struct Node {
    int first = -1, count1 = 0;
    int second = -1, count2 = 0;
};

Node e() { return {}; }

Node op(Node a, Node b) {
    Node res;
    auto put = [&](int x, int count) {
        if (count == 0) return;
        if (x > res.first) {
            res = {x, count, res.first, res.count1};
        } else if (x == res.first) {
            res.count1 += count;
        } else if (x > res.second) {
            res.second = x;
            res.count2 = count;
        } else if (x == res.second) {
            res.count2 += count;
        }
    };
    put(a.first, a.count1);
    put(a.second, a.count2);
    put(b.first, b.count1);
    put(b.second, b.count2);
    return res;
}

int main() {
    int n, q;
    cin >> n >> q;
    vector<Node> v(n);
    for (Node& s : v) {
        cin >> s.first;
        s.count1 = 1;
    }
    atcoder::segtree<Node, op, e> seg(v);
    while (q--) {
        int t, i, x;
        cin >> t >> i >> x;
        if (t == 1) seg.set(i, Node{x, 1});
        else cout << seg.prod(i, x).count2 << '\n';
    }
}''')

add("p97", "O(N + Q log N)", "O(N)",
    "N Q、空席を 1 とする 01 文字列、Q 件の操作を読む。1 l k は [l, N) の左から、2 r k は [0, r) の右から k 番目の空席の添字を出力。不足なら −1。3 i で空席状態を反転。0 始まり。1 ≤ k ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵。",
    "6 5\n101101\n1 1 2\n2 4 2\n3 2\n1 1 2\n2 3 2\n", "3\n2\n5\n-1\n",
    r'''#include <atcoder/all>

int op(int x, int y) { return x + y; }
int e() { return 0; }

int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) a[i] = s[i] - '0';
    atcoder::segtree<int, op, e> seg(a);
    while (q--) {
        int t, i, k;
        cin >> t >> i;
        if (t == 3) {
            seg.set(i, 1 - seg.get(i));
            continue;
        }
        cin >> k;
        auto less_than_k = [k](int count) { return count < k; };
        if (t == 1) {
            int r = seg.max_right(i, less_than_k);
            cout << (r == n ? -1 : r) << '\n';
        } else {
            // [l, i) の左にもう 1 席足すと初めて k に達する
            int l = seg.min_left(i, less_than_k);
            cout << l - 1 << '\n';
        }
    }
}''')

add("p64", "O(HW + N)", "O(HW + N)",
    "H W N と N 長方形の上端・左端・下端・右端を読む。0 始まりで下端と右端は含めない。各長方形だけを外したとき、1 枚にも覆われないマス数を出力。1 ≤ H, W ≤ 2000、N ≤ 2×10⁵。",
    "3 4 3\n0 0 2 2\n1 1 3 3\n0 3 3 4\n", "5\n5\n5\n",
    r'''int main() {
    int h, w, n;
    cin >> h >> w >> n;
    vector<array<int, 4>> rects(n);
    vector cover(h + 1, vector<int>(w + 1));
    for (auto& [u, l, d, r] : rects) {
        cin >> u >> l >> d >> r;
        ++cover[u][l];
        --cover[u][r];
        --cover[d][l];
        ++cover[d][r];
    }
    int blank = 0;
    vector once(h + 1, vector<int>(w + 1));
    for (int i = 0; i < h; ++i) {
        for (int j = 0; j < w; ++j) {
            int& c = cover[i][j];
            if (i) c += cover[i - 1][j];
            if (j) c += cover[i][j - 1];
            if (i && j) c -= cover[i - 1][j - 1];
            blank += (c == 0);
            once[i + 1][j + 1] = (c == 1) + once[i][j + 1]
                                  + once[i + 1][j] - once[i][j];
        }
    }
    for (auto [u, l, d, r] : rects) {
        int freed = once[d][r] - once[u][r] - once[d][l] + once[u][l];
        cout << blank + freed << '\n';
    }
}''')

add("p67", "O(N + Q)", "O(N)",
    "N Q と Q 組の s k を読む。0〜N−1 を円状に並べ、s から時計回りに延べ k 箇所へ 1 ずつ加算する。初期値は全て 0。最終値を添字順に出力。1 ≤ N, Q ≤ 2×10⁵、0 ≤ k ≤ 10¹²。",
    "5 2\n4 8\n2 5\n", "3 3 2 2 3\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    vector<ll> diff(n + 1);
    auto add = [&](int l, int r, ll x) {
        diff[l] += x;
        diff[r] -= x;
    };
    while (q--) {
        int s;
        ll k;
        cin >> s >> k;
        add(0, n, k / n);
        int end = s + k % n;
        add(s, min(end, n), 1);
        if (end > n) add(0, end - n, 1);
    }
    ll cur = 0;
    for (int i = 0; i < n; ++i) {
        cur += diff[i];
        cout << cur << (i + 1 == n ? '\n' : ' ');
    }
}''')

add("c2", "O(N log N)", "O(N)",
    "N と N 個の整数を読む。左右が空にならないよう 2 分割し、左右の種類数の和の最大値、両側にある種類数の最大値をこの順に出力。2 ≤ N ≤ 2×10⁵、|値| ≤ 10⁹。",
    "6\n1 2 2 3 1 4\n", "6 2\n",
    r'''int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    map<int, int> left, right;
    for (int& x : a) {
        cin >> x;
        ++right[x];
    }
    int total = right.size(), best = 0;
    for (int i = 0; i + 1 < n; ++i) {
        int x = a[i];
        ++left[x];
        if (--right[x] == 0) right.erase(x);
        int sum = left.size() + right.size();
        best = max(best, sum);
    }
    // 両方にある値だけが 2 回数えられた
    cout << best << ' ' << best - total << '\n';
}''')

add("p66", "O(N + K + Q)", "O(N + K)",
    "N K Q、配列 A、Q 組の l r d を読む。0 始まりの [l, r) のうち i を K で割った余りが d の位置について A[i] の和を出力。1 ≤ K ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵、0 ≤ d < K、|値| ≤ 10⁹。",
    "7 3 4\n1 2 3 4 5 6 7\n0 7 0\n2 7 1\n2 5 2\n4 5 0\n", "12\n5\n3\n0\n",
    r'''int main() {
    int n, k, q;
    cin >> n >> k >> q;
    vector<ll> sum(n + k);
    for (int i = 0; i < n; ++i) {
        ll x;
        cin >> x;
        sum[i + k] = sum[i] + x;
    }
    // x 以上で余りが d になる最初の添字。配列の外まで延長しておく。
    auto next_pos = [k](int x, int d) {
        return x + (d - x % k + k) % k;
    };
    while (q--) {
        int l, r, d;
        cin >> l >> r >> d;
        cout << sum[next_pos(r, d)] - sum[next_pos(l, d)] << '\n';
    }
}''')

add("p68", "O((N + Q) log N)", "O(N + Q)",
    "N Q、整数列 A、Q 組の l r を読む。0 始まりの半開区間 [l, r) に含まれる値の種類数を入力順に出力。N, Q ≤ 2×10⁵、|値| ≤ 10⁹。",
    "6 4\n5 7 5 7 8 5\n0 6\n1 4\n2 2\n3 5\n", "3\n2\n0\n2\n",
    r'''#include <atcoder/all>

int main() {
    int n, q;
    cin >> n >> q;
    vector<int> a(n), ans(q);
    for (int& x : a) cin >> x;
    vector<vector<pair<int, int>>> by_r(n + 1);
    for (int id = 0; id < q; ++id) {
        int l, r;
        cin >> l >> r;
        by_r[r].emplace_back(l, id);
    }
    atcoder::fenwick_tree<int> bit(n);
    map<int, int> last;
    for (int r = 0; r <= n; ++r) {
        // ここでは [0, r) の各値につき、最後の位置だけが 1
        for (auto [l, id] : by_r[r]) ans[id] = bit.sum(l, r);
        if (r == n) break;
        int x = a[r];
        if (last.contains(x)) bit.add(last[x], -1);
        bit.add(r, 1);
        last[x] = r;
    }
    for (int x : ans) cout << x << '\n';
}''')

add("c17", "O(N)", "O(N)",
    "N と各値が 1〜N の整数列を読む。先頭から 2 個ずつ組にして各組の値が同じで、組どうしの値が異なる偶数長の連続区間の最長の長さを出力。なければ 0。N ≤ 2×10⁵。",
    "11\n4 1 1 2 2 1 1 3 3 4 4\n", "8\n",
    r'''int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    int ans = 0;
    for (int start : {0, 1}) {
        vector<int> last(n + 1, -2);
        int l = start;
        for (int i = start; i + 1 < n; i += 2) {
            int x = a[i];
            if (x != a[i + 1]) {
                l = i + 2;  // 不揃いの組をまたがない
                continue;
            }
            l = max(l, last[x] + 2);
            last[x] = i;
            ans = max(ans, i + 2 - l);
        }
    }
    cout << ans << '\n';
}''')

add("p65", "O(N² + Q)", "O(N²)",
    "N Q、# と . の N×N 盤面、Q 組の u l d r を読む。縦横に盤面を繰り返したときの行 [u, d)、列 [l, r) にある # の個数を出力。0 始まりで座標は 10⁹ 以下。1 ≤ N ≤ 1000、Q ≤ 2×10⁵。",
    "2 3\n#.\n.#\n0 0 5 5\n1 0 4 3\n2 2 4 6\n", "13\n4\n4\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    vector sum(n + 1, vector<ll>(n + 1));
    for (int i = 0; i < n; ++i) {
        string s;
        cin >> s;
        for (int j = 0; j < n; ++j) {
            sum[i + 1][j + 1] = sum[i + 1][j] + sum[i][j + 1]
                                - sum[i][j] + (s[j] == '#');
        }
    }
    auto pref = [&](ll h, ll w) {
        ll a = h / n, b = w / n, y = h % n, x = w % n;
        // 完全なタイル、右の帯、下の帯、右下の端数
        return a * b * sum[n][n] + a * sum[n][x]
             + b * sum[y][n] + sum[y][x];
    };
    while (q--) {
        ll u, l, d, r;
        cin >> u >> l >> d >> r;
        cout << pref(d, r) - pref(u, r) - pref(d, l) + pref(u, l) << '\n';
    }
}''')


add("p71", "O(H + W + Q log(Q + 1))", "O(H + W + Q)",
    "H W Q と Q 組の t i c を読む。色 0 の盤面で t=1 は行 i、t=2 は列 i を色 c で上書き。行・列は 0 始まり。最後に残った色とマス数を色の昇順で出力。1 ≤ H, W, Q ≤ 2×10⁵、0 ≤ c ≤ 10⁹。",
    "3 4 4\n1 0 5\n2 1 7\n1 0 2\n2 2 0\n", "0 7\n2 3\n7 2\n",
    r'''struct Paint {
    int type, i, color;
};

int main() {
    int h, w, q;
    cin >> h >> w >> q;
    vector<Paint> ops(q);
    for (auto& [t, i, c] : ops) cin >> t >> i >> c;
    vector<bool> row(h), col(w);
    ll rows = h, cols = w;
    map<int, ll> area;
    reverse(ops.begin(), ops.end());
    for (auto [t, i, c] : ops) {
        if (t == 1 && !row[i]) {
            area[c] += cols;
            row[i] = true;
            --rows;
        }
        if (t == 2 && !col[i]) {
            area[c] += rows;
            col[i] = true;
            --cols;
        }
    }
    area[0] += rows * cols;  // 一度も塗られなかった部分
    for (auto [c, count] : area)
        if (count > 0) cout << c << ' ' << count << '\n';
}''')

add("a9", "O((N + Q) log(N + 1))", "O(N)",
    "N Q、N 個の箱の玉数、Q 個の箱番号 i を読む。箱 i を空にし、その玉を次の箱から時計回りに 1 個ずつ配り直す。箱は 0 始まり。最後の玉数を添字順に出力。1 ≤ N, Q ≤ 2×10⁵、初期玉数は各 0〜10⁹。",
    "5 2\n1 0 2 0 9\n4 2\n", "4 3 0 3 2\n",
    r'''#include <atcoder/all>

int main() {
    int n, q;
    cin >> n >> q;
    atcoder::fenwick_tree<ll> diff(n + 1);
    auto add = [&](int l, int r, ll x) {
        diff.add(l, x);
        diff.add(r, -x);
    };
    auto get = [&](int i) { return diff.sum(0, i + 1); };
    for (int i = 0; i < n; ++i) {
        ll x;
        cin >> x;
        add(i, i + 1, x);
    }
    while (q--) {
        int i;
        cin >> i;
        ll balls = get(i);
        add(i, i + 1, -balls);
        add(0, n, balls / n);  // 一周ごとに全員へ配る
        int start = (i + 1) % n;
        int end = start + balls % n;
        add(start, min(n, end), 1);
        if (end > n) add(0, end - n, 1);
    }
    for (int i = 0; i < n; ++i)
        cout << get(i) << (i + 1 == n ? '\n' : ' ');
}''')

add("p70", "O(N)", "O(K)",
    "N K と N 個の整数を読む。幅 K の連続区間ごとに最小値、最大値を左から順に出力。1 ≤ K ≤ N ≤ 2×10⁵、各値の絶対値は 10⁹ 以下。",
    "6 3\n3 1 1 4 2 5\n", "1 3\n1 4\n1 4\n2 5\n",
    r'''int main() {
    int n, k;
    cin >> n >> k;
    deque<pair<int, int>> lo, hi;  // (添字, 値)
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        if (!lo.empty() && lo.front().first <= i - k) lo.pop_front();
        if (!hi.empty() && hi.front().first <= i - k) hi.pop_front();
        // 同値なら、窓に長く残る新しい候補を優先
        while (!lo.empty() && lo.back().second >= x) lo.pop_back();
        while (!hi.empty() && hi.back().second <= x) hi.pop_back();
        lo.emplace_back(i, x);
        hi.emplace_back(i, x);
        if (i + 1 >= k)
            cout << lo.front().second << ' ' << hi.front().second << '\n';
    }
}''')

add("a5", "O(N log N)", "O(N)",
    "N と整数列 A を読む。長さ 2 以上で最初の値が最後の値以下の部分列の個数を 998244353 で割った余りを出力。添字の選び方を区別する。N ≤ 2×10⁵、|値| ≤ 10⁹。",
    "4\n1 3 2 3\n", "10\n",
    r'''#include <atcoder/all>
using mint = atcoder::modint998244353;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    auto vals = a;
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    atcoder::fenwick_tree<mint> bit(vals.size());
    mint half = mint(2).inv(), ans = 0;
    mint scale = half, weight = 1;
    for (int j = 0; j < n; ++j) {
        int k = lower_bound(vals.begin(), vals.end(), a[j]) - vals.begin();
        // scale = 2^(j−1)。既に見た i の重み 2^(−i) を集める。
        ans += scale * bit.sum(0, k + 1);
        bit.add(k, weight);
        scale *= 2;
        weight *= half;
    }
    cout << ans.val() << '\n';
}''')

add("p100", "O(N)", "O(1)",
    "N X Y と N 個の整数を読み、最大値が X、最小値が Y の空でない連続区間の個数を出力。Y ≤ X、N ≤ 2×10⁵、値の絶対値は 10⁹ 以下。",
    "6 3 1\n1 2 3 3 1 4\n", "6\n",
    r'''int main() {
    int n, x, y;
    cin >> n >> x >> y;
    int last_x = -1, last_y = -1, bad = -1;
    ll ans = 0;
    for (int r = 0; r < n; ++r) {
        int v;
        cin >> v;
        if (v == x) last_x = r;
        if (v == y) last_y = r;
        if (v > x || v < y) bad = r;
        // 許される左端は bad < l ≤ min(last_x, last_y)
        ans += max(0, min(last_x, last_y) - bad);
    }
    cout << ans << '\n';
}''')

add("c18", "O(N)", "O(N)",
    "N K と N 個の非負整数を読み、積が K 以下の空でない連続区間の最長の長さを出力。該当なしは 0。N ≤ 2×10⁵、0 ≤ K ≤ 10¹⁸、各値は 10⁹ 以下。",
    "6 12\n2 3 2 1 4 7\n", "4\n",
    r'''int main() {
    int n;
    ll k;
    cin >> n >> k;
    vector<ll> a(n);
    for (ll& x : a) cin >> x;
    if (ranges::find(a, 0) != a.end()) {
        cout << n << '\n';
        return 0;
    }
    ll product = 1;
    int l = 0, best = 0;
    for (int r = 0; r < n; ++r) {
        ll x = a[r];
        if (x > k) {
            l = r + 1;
            product = 1;
            continue;
        }
        // product * x を先に計算するとオーバーフローし得る
        while (product > k / x) product /= a[l++];
        product *= x;
        best = max(best, r - l + 1);
    }
    cout << best << '\n';
}''')

add("a7", "O(N log N)", "O(N)",
    "N と N 個の整数 P[i] を読む。空列から i = 1, …, N の順に、値 i を左から P[i] 番目に挿入した最終結果を出力。挿入位置は 1 始まりで 1 ≤ P[i] ≤ i、N ≤ 2×10⁵。",
    "5\n1 1 3 2 4\n", "2 4 1 5 3\n",
    r'''#include <atcoder/all>

int op(int x, int y) { return x + y; }
int e() { return 0; }

int main() {
    int n;
    cin >> n;
    vector<int> p(n), ans(n);
    for (int& k : p) cin >> k;
    atcoder::segtree<int, op, e> free_pos(vector<int>(n, 1));
    for (int i = n - 1; i >= 0; --i) {
        int k = p[i];
        // 空きが k 個になる直前までの長さが、置く位置の 0 始まりの添字
        int j = free_pos.max_right(0, [k](int sum) { return sum < k; });
        ans[j] = i + 1;
        free_pos.set(j, 0);
    }
    for (int i = 0; i < n; ++i)
        cout << ans[i] << (i + 1 == n ? '\n' : ' ');
}''')

add("a6", "O(N log(M + 1) + M)", "O(M)",
    "N M と N 個の非負整数を読む。全ての空でない連続区間について、区間和を M で割った余りを合計して出力。1 ≤ N, M ≤ 2×10⁵、各値は 10⁹ 以下。",
    "3 5\n1 4 2\n", "10\n",
    r'''#include <atcoder/all>

int main() {
    int n, m;
    cin >> n >> m;
    atcoder::fenwick_tree<int> freq(m);
    freq.add(0, 1);
    int rem = 0;
    ll sum_rem = 0, ans = 0;
    for (int r = 1; r <= n; ++r) {
        int x;
        cin >> x;
        rem = (rem + x) % m;
        // 左端の候補は r 個。このうち rem より大きい余りだけ補正。
        ll bigger = freq.sum(rem + 1, m);
        ans += 1LL * r * rem - sum_rem + bigger * m;
        freq.add(rem, 1);
        sum_rem += rem;
    }
    cout << ans << '\n';
}''')

add("a10", "O(N + Q log N)", "O(N)",
    "N Q、長さ N の 01 文字列、Q 組の t l r を読む。0 始まりで t=1 は [l, r) の 0 と 1 を反転、t=2 は [l, r) 内で 1 が連続する最長の長さを出力。N, Q ≤ 2×10⁵。",
    "8 5\n00111010\n2 0 8\n1 1 5\n2 0 8\n1 2 6\n2 0 8\n", "3\n1\n6\n",
    r'''#include <atcoder/all>

struct Node {
    int len = 0;
    int pref[2]{}, suff[2]{}, best[2]{};
};

Node e() { return {}; }

Node op(Node a, Node b) {
    Node c;
    c.len = a.len + b.len;
    for (int x : {0, 1}) {
        c.pref[x] = a.pref[x] + (a.pref[x] == a.len ? b.pref[x] : 0);
        c.suff[x] = b.suff[x] + (b.suff[x] == b.len ? a.suff[x] : 0);
        c.best[x] = max({a.best[x], b.best[x], a.suff[x] + b.pref[x]});
    }
    return c;
}

Node flip(bool f, Node a) {
    if (f) {
        swap(a.pref[0], a.pref[1]);
        swap(a.suff[0], a.suff[1]);
        swap(a.best[0], a.best[1]);
    }
    return a;
}

bool compose(bool f, bool g) { return f != g; }
bool id() { return false; }

int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<Node> v(n);
    for (int i = 0; i < n; ++i) {
        int x = s[i] - '0';
        v[i].len = 1;
        v[i].pref[x] = v[i].suff[x] = v[i].best[x] = 1;
    }
    atcoder::lazy_segtree<Node, op, e, bool, flip, compose, id> seg(v);
    while (q--) {
        int t, l, r;
        cin >> t >> l >> r;
        if (t == 1) seg.apply(l, r, true);
        else cout << seg.prod(l, r).best[1] << '\n';
    }
}''')

add("p69", "O(N + Q log N)", "O(N)",
    "N Q、配列 A、Q 件の操作を読む。0 始まりの [l, r) に 1 l r x は x を加算、2 l r x は x を代入、3 l r は区間和を出力。N, Q ≤ 2×10⁵、各入力値の絶対値は 10⁶ 以下。",
    "4 6\n1 2 3 4\n1 0 4 3\n2 1 3 5\n3 0 4\n1 2 4 -2\n3 1 4\n3 0 1\n", "21\n13\n4\n",
    r'''#include <atcoder/all>

struct Node { ll sum, len; };
struct Tag { ll mul, add; };  // 各要素 x を mul*x + add に写す

Node op(Node a, Node b) { return {a.sum + b.sum, a.len + b.len}; }
Node e() { return {0, 0}; }

Node apply_tag(Tag f, Node a) {
    return {f.mul * a.sum + f.add * a.len, a.len};
}

Tag compose(Tag f, Tag g) {
    // ACL の composition(f, g) は古い g の後に新しい f を作用させる
    return {f.mul * g.mul, f.mul * g.add + f.add};
}
Tag id() { return {1, 0}; }

int main() {
    int n, q;
    cin >> n >> q;
    vector<Node> v(n);
    for (auto& a : v) {
        cin >> a.sum;
        a.len = 1;
    }
    atcoder::lazy_segtree<Node, op, e, Tag, apply_tag, compose, id> seg(v);
    while (q--) {
        int t, l, r;
        cin >> t >> l >> r;
        if (t == 3) {
            cout << seg.prod(l, r).sum << '\n';
        } else {
            ll x;
            cin >> x;
            seg.apply(l, r, Tag{t == 1 ? 1 : 0, x});
        }
    }
}''')

add("p2", "O(N + Q log N)", "O(N)",
    "英小文字列 S と Q の後、1 i c で S[i] を c に変更し、2 l r で [l, r) の文字の種類数を出力。0 始まり。N は S の長さで N, Q ≤ 2×10⁵。",
    "abac 4\n2 0 4\n1 1 a\n2 0 3\n2 2 4\n", "3\n1\n2\n",
    r'''#include <atcoder/all>

unsigned op(unsigned a, unsigned b) { return a | b; }
unsigned e() { return 0; }
unsigned bit(char c) { return 1u << (c - 'a'); }

int main() {
    string s;
    int q;
    cin >> s >> q;
    vector<unsigned> masks;
    for (char c : s) masks.push_back(bit(c));
    atcoder::segtree<unsigned, op, e> seg(masks);
    while (q--) {
        int t, l;
        cin >> t >> l;
        if (t == 1) {
            char c;
            cin >> c;
            seg.set(l, bit(c));
        } else {
            int r;
            cin >> r;
            cout << popcount(seg.prod(l, r)) << '\n';
        }
    }
}''')

add("p7", "O(N log N)", "O(min(N, M))",
    "N M と N 個の整数を読み、和が M の倍数になる空でない連続区間の個数を出力。N ≤ 2×10⁵、1 ≤ M ≤ 10⁹、各値の絶対値は 10⁹ 以下。",
    "5 3\n1 2 -3 4 2\n", "7\n",
    r'''int main() {
    int n;
    ll m;
    cin >> n >> m;
    map<ll, ll> freq;
    freq[0] = 1;  // 先頭からの区間も数える
    ll rem = 0, ans = 0;
    for (int i = 0; i < n; ++i) {
        ll x;
        cin >> x;
        rem = (rem + x) % m;
        if (rem < 0) rem += m;
        ans += freq[rem];
        ++freq[rem];
    }
    cout << ans << '\n';
}''')

add("c7", "O(N log N)", "O(N)",
    "1 ≤ N ≤ 2×10⁵ と N 組の整数 l r（0 ≤ l < r ≤ 10⁹）を読む。半開区間 [l, r) の和集合を、接する区間もまとめて左端順に 1 行 1 組で出力。",
    "5\n4 7\n1 4\n3 5\n10 11\n10 14\n", "1 7\n10 14\n",
    r'''int main() {
    int n;
    cin >> n;
    vector<pair<int, int>> intervals(n);
    for (auto& [l, r] : intervals) cin >> l >> r;
    sort(intervals.begin(), intervals.end());

    auto [l, r] = intervals[0];
    for (int i = 1; i < n; ++i) {
        auto [a, b] = intervals[i];
        if (a <= r) {
            r = max(r, b);
        } else {
            cout << l << ' ' << r << '\n';
            l = a;
            r = b;
        }
    }
    cout << l << ' ' << r << '\n';  // 最後の区間も確定
}''')

add("c27", "O(N)", "O(N)",
    "N と N 個の整数を順に読む。末尾 2 個が同じ x の間、2 個を 1 個の x+1 に置き換える。全処理後の個数を出力。N ≤ 2×10⁵、0 ≤ x ≤ 10⁹。",
    "6\n1 1 2 3 5 5\n", "2\n",
    r'''int main() {
    int n;
    cin >> n;
    vector<int> st;
    while (n--) {
        int x;
        cin >> x;
        // x はこれから積む値。合体すると一つ前とも一致し得る。
        while (!st.empty() && st.back() == x) {
            st.pop_back();
            ++x;
        }
        st.push_back(x);
    }
    cout << st.size() << '\n';
}''')

add("p30", "O(Q log Q)", "O(Q)",
    "Q 件の操作を空の袋に行う。1 x は x を追加、2 x は全要素に x を加算、3 は最小値を出力して 1 個取り出す。3 のとき袋は空でない。Q ≤ 2×10⁵、|x| ≤ 10⁹。",
    "7\n1 3\n2 5\n1 4\n3\n1 10\n2 -2\n3\n", "4\n6\n",
    r'''int main() {
    int q;
    cin >> q;
    priority_queue<ll, vector<ll>, greater<ll>> heap;
    ll offset = 0;
    while (q--) {
        int t;
        cin >> t;
        if (t == 3) {
            cout << heap.top() + offset << '\n';
            heap.pop();
        } else {
            ll x;
            cin >> x;
            if (t == 1) heap.push(x - offset);
            if (t == 2) offset += x;
        }
    }
}''')

add("a3", "O(N)", "O(N)",
    "N と N 個の高さを読む。各右端 r について、左端を 0 から r まで動かした各区間 [l, r] の最大値の合計を出力。N ≤ 2×10⁵、高さは 0 以上 10⁹ 以下。",
    "5\n3 1 2 2 5\n", "3\n4\n7\n9\n25\n",
    r'''int main() {
    int n;
    cin >> n;
    vector<pair<ll, int>> st;  // 最大値と、その値を取る左端の個数
    ll sum = 0;
    while (n--) {
        ll h;
        cin >> h;
        int count = 1;  // 新しい要素だけの区間
        while (!st.empty() && st.back().first <= h) {
            auto [old, k] = st.back();
            st.pop_back();
            sum -= old * k;
            count += k;
        }
        st.emplace_back(h, count);
        sum += h * count;
        cout << sum << '\n';
    }
}''')

add("c29", "O(N + Q)", "O(N + Q)",
    "長さ N の英小文字列 S と Q を読む。1 は反転、2 f c は f=1 なら先頭、f=2 なら末尾に文字 c を追加。最後の文字列を出力。N, Q ≤ 2×10⁵。",
    "abc 4\n1\n2 1 x\n2 2 y\n1\n", "yabcx\n",
    r'''int main() {
    string s;
    int q;
    cin >> s >> q;
    deque<char> d(s.begin(), s.end());
    bool rev = false;
    while (q--) {
        int t;
        cin >> t;
        if (t == 1) {
            rev = !rev;
        } else {
            int f;
            char c;
            cin >> f >> c;
            if ((f == 1) != rev) d.push_front(c);
            else d.push_back(c);
        }
    }
    if (rev) reverse(d.begin(), d.end());
    for (char c : d) cout << c;
    cout << '\n';
}''')

add("p27", "O(Q) 合計", "O(Q)",
    "Q 件の操作。1 x c は末尾に値 x を c 個追加、2 c は先頭から c 個取り出し合計を出力。取り出す個数は残数以下。Q ≤ 2×10⁵、1 ≤ x, c ≤ 10⁹。",
    "5\n1 3 5\n1 7 2\n2 6\n1 4 3\n2 2\n", "22\n11\n",
    r'''int main() {
    int q;
    cin >> q;
    queue<pair<ll, ll>> blocks;
    while (q--) {
        int t;
        cin >> t;
        if (t == 1) {
            ll x, c;
            cin >> x >> c;
            blocks.emplace(x, c);
        } else {
            ll need, sum = 0;
            cin >> need;
            while (need > 0) {
                auto& [x, left] = blocks.front();
                ll take = min(need, left);
                sum += x * take;
                need -= take;
                left -= take;
                if (left == 0) blocks.pop();
            }
            cout << sum << '\n';
        }
    }
}''')

add("c4", "O(N + Q + V)", "O(V)",
    "N、配列 A、Q、Q 組の b c を読む。b をすべて c に置き換えるたびに新しい総和を出力。N, Q ≤ 2×10⁵、配列と置換に使う値は 0〜V（V = 10⁵）。",
    "4\n1 2 1 3\n3\n1 2\n2 2\n2 5\n", "9\n9\n18\n",
    r'''int main() {
    int n;
    cin >> n;
    vector<ll> freq(100001);
    ll sum = 0;
    while (n--) {
        int x;
        cin >> x;
        ++freq[x];
        sum += x;
    }
    int q;
    cin >> q;
    while (q--) {
        int b, c;
        cin >> b >> c;
        if (b != c) {
            sum += (c - b) * freq[b];
            freq[c] += freq[b];
            freq[b] = 0;
        }
        cout << sum << '\n';
    }
}''')

add("a0", "O((N + Q) log N)", "O(N)",
    "N Q、非負整数列 A、Q 組の i x を読む。0 始まりで A[i] を x に変更した後、配列にない最小の非負整数を出力。N, Q ≤ 2×10⁵、値は 10⁹ 以下。",
    "4 4\n0 1 1 3\n1 2\n2 6\n0 6\n3 0\n", "4\n1\n0\n1\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    vector<int> a(n), freq(n + 1);
    for (int& x : a) {
        cin >> x;
        if (x <= n) ++freq[x];
    }
    set<int> missing;
    for (int x = 0; x <= n; ++x)
        if (freq[x] == 0) missing.insert(x);

    while (q--) {
        int i, x;
        cin >> i >> x;
        int old = a[i];
        if (old <= n && --freq[old] == 0) missing.insert(old);
        if (x <= n && ++freq[x] == 1) missing.erase(x);
        a[i] = x;
        cout << *missing.begin() << '\n';
    }
}''')

add("c3", "O(N log(K + 1))", "O(K)",
    "N K と N 個の整数を読み、長さ K の連続区間ごとに異なる値の個数を左から順に出力。1 ≤ K ≤ N ≤ 2×10⁵、各値の絶対値は 10⁹ 以下。",
    "6 3\n1 2 1 3 3 3\n", "2\n3\n2\n1\n",
    r'''int main() {
    int n, k;
    cin >> n >> k;
    queue<int> window;
    map<int, int> freq;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        window.push(x);
        ++freq[x];
        if (i >= k) {
            int old = window.front();
            window.pop();
            if (--freq[old] == 0) freq.erase(old);
        }
        if (i + 1 >= k) cout << freq.size() << '\n';
    }
}''')

add("c5", "O(N + Q)", "O(N)",
    "N Q、1〜N の順列、Q 個の値 x を読む。各 x と右隣を交換し、右端なら左隣と交換。最後の順列を出力。2 ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵。",
    "4 3\n2 4 1 3\n4\n3\n1\n", "2 3 1 4\n",
    r'''int main() {
    int n, q;
    cin >> n >> q;
    vector<int> a(n), pos(n + 1);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        pos[a[i]] = i;
    }
    while (q--) {
        int x;
        cin >> x;
        int i = pos[x];
        int j = (i + 1 < n ? i + 1 : i - 1);
        swap(a[i], a[j]);
        pos[a[i]] = i;
        pos[a[j]] = j;
    }
    for (int i = 0; i < n; ++i)
        cout << a[i] << (i + 1 == n ? '\n' : ' ');
}''')

add("a1", "O(Q (log Q + K))", "O(Q)",
    "Q 件の操作。1 x は x を追加、2 x k は x 以下で大きい方から k 番目、3 x k は x 以上で小さい方から k 番目を出力。不足なら −1。Q ≤ 2×10⁵、0 ≤ x ≤ 10¹⁸、1 ≤ k ≤ K = 5。",
    "7\n1 3\n1 3\n1 7\n2 5 2\n3 3 3\n2 2 1\n3 7 2\n", "3\n7\n-1\n-1\n",
    r'''int main() {
    int q;
    cin >> q;
    multiset<ll> s;
    while (q--) {
        int t, k;
        ll x;
        cin >> t >> x;
        if (t == 1) {
            s.insert(x);
            continue;
        }
        cin >> k;
        if (t == 2) {
            auto it = s.upper_bound(x);
            while (k > 0 && it != s.begin()) {
                --it;
                --k;
            }
            cout << (k == 0 ? *it : -1) << '\n';
        } else {
            auto it = s.lower_bound(x);
            while (k > 1 && it != s.end()) {
                ++it;
                --k;
            }
            cout << (it != s.end() ? *it : -1) << '\n';
        }
    }
}''')
