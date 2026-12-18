# アルゴリズム

五十音順のアルゴリズム名から、問題の形に合う使い方を選ぶ。

[入口へ](../README.md)

使用言語：**C++23 (GCC 15.2.0)**。ローカルのコンパイル設定は `-std=gnu++23`。

関連問題のある例は手法を試せるように入出力を簡略化しています。各問題の提出形式はリンク先で確認してください。

## いもす法

### 区間に加算して最後に全要素を求める

加算の途中で値を聞かれない。区間 [l, r) の両端に +x と −x を記録し、最後に左から足して戻す。

**例**　長さ5のゼロ配列に [1, 4) だけ +3 → [0, 3, 3, 3, 0]

計算量 O(N+Q)　メモリ O(N)

**long long で安全な目安**　Q × 加算値の絶対値の最大値 ≤ 2⁶³−1（差分も含む）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　Q × 加算値の絶対値の最大値 ≤ 2⁶³−1（差分も含む）
int main(){
    int N, Q;
    cin >> N >> Q;
    vector<long long> D(N+1, 0);
    for(int i = 0;i < Q;i++){
        int l, r;
        long long x;
        cin >> l >> r >> x; // 添字l以上r未満
        D.at(l) += x;
        D.at(r) -= x;
    }
    for(int i = 0;i < N;i++){
        if(i > 0){
            D.at(i) += D.at(i-1);
        }
        cout << D.at(i) << '\n';
    }
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int N, Q;
    cin >> N >> Q;
    vector<__int128> D(N+1, 0);
    for(int i = 0;i < Q;i++){
        int l, r;
        long long x;
        cin >> l >> r >> x; // 添字l以上r未満
        D.at(l) += x;
        D.at(r) -= x;
    }
    for(int i = 0;i < N;i++){
        if(i > 0){
            D.at(i) += D.at(i-1);
        }
        cout << decimal(D.at(i)) << '\n';
    }
    return 0;
}
```

</details>

### 長方形に加算して最後に盤面を求める

まとめて加算する範囲が縦と横に広がる。四隅に符号を変えて記録し、横、縦の順に累積和を取る。

**例**　2×3の盤面で左2列に +1、上段の右2マスに +2 → 上段 [1, 3, 2]、下段 [1, 1, 0]

計算量 O(HW+Q)　メモリ O(HW)

**long long で安全な目安**　Q × 加算値の絶対値の最大値 ≤ 2⁶³−1（四隅の差分も含む）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　Q × 加算値の絶対値の最大値 ≤ 2⁶³−1（四隅の差分も含む）
int main(){
    int H, W, Q;
    cin >> H >> W >> Q;
    vector<vector<long long>> D(H+1, vector<long long>(W+1, 0));
    for(int i = 0;i < Q;i++){
        int h1, w1, h2, w2;
        long long x;
        cin >> h1 >> w1 >> h2 >> w2 >> x; // 行 [h1,h2)、列 [w1,w2)
        D[h1][w1] += x;
        D[h1][w2] -= x;
        D[h2][w1] -= x;
        D[h2][w2] += x;
    }
    for(int h = 0;h < H;h++){
        for(int w = 1;w < W;w++){
            D[h][w] += D[h][w-1];
        }
    }
    for(int h = 0;h < H;h++){
        for(int w = 0;w < W;w++){
            if(h > 0){
                D[h][w] += D[h-1][w];
            }
            cout << D[h][w] << (w+1 == W ? '\n' : ' ');
        }
    }
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int H, W, Q;
    cin >> H >> W >> Q;
    vector<vector<__int128>> D(H+1, vector<__int128>(W+1, 0));
    for(int i = 0;i < Q;i++){
        int h1, w1, h2, w2;
        long long x;
        cin >> h1 >> w1 >> h2 >> w2 >> x; // 行 [h1,h2)、列 [w1,w2)
        D[h1][w1] += x;
        D[h1][w2] -= x;
        D[h2][w1] -= x;
        D[h2][w2] += x;
    }
    for(int h = 0;h < H;h++){
        for(int w = 1;w < W;w++){
            D[h][w] += D[h][w-1];
        }
    }
    for(int h = 0;h < H;h++){
        for(int w = 0;w < W;w++){
            if(h > 0){
                D[h][w] += D[h-1][w];
            }
            cout << decimal(D[h][w]) << (w+1 == W ? '\n' : ' ');
        }
    }
    return 0;
}
```

</details>

### 座標が巨大な時間区間をイベントで走査する

開始で増やし、終了直後で減らす。時刻ごとにまとめた後、次の時刻との差に現在の料金や人数を掛ける。圧縮した添字の差は実時間の長さにはならない。

**入出力**　N C と N 行の a b c を読む。a 日目から b 日目まで両端を含め日額 c。全契約を合計した 1 日の支払額の上限が C のとき総額を出力。N ≤ 2×10⁵、1 ≤ a ≤ b ≤ 10⁹、0 ≤ c, C ≤ 10⁹。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
3 10
1 3 7
3 5 8
10 10 2
```

**出力例**

```text
42
```

**関連問題**　[ABC188 D](https://atcoder.jp/contests/abc188/tasks/abc188_d) ・ [ABC221 D](https://atcoder.jp/contests/abc221/tasks/abc221_d) ・ [ABC183 D](https://atcoder.jp/contests/abc183/tasks/abc183_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 二次元いもす法の後にもう一度累積和を取る

各マスを覆う回数を復元し、ちょうど1回覆われたマスを1とする累積和を作る。ある長方形だけを外した場合に増える空白を区間和で取れる。

**入出力**　H W N と N 長方形の上端・左端・下端・右端を読む。0 始まりで下端と右端は含めない。各長方形だけを外したとき、1 枚にも覆われないマス数を出力。1 ≤ H, W ≤ 2000、N ≤ 2×10⁵。

計算量 O(HW + N)　メモリ O(HW + N)

**入力例**

```text
3 4 3
0 0 2 2
1 1 3 3
0 3 3 4
```

**出力例**

```text
5
5
5
```

**関連問題**　[ABC434 D](https://atcoder.jp/contests/abc434/tasks/abc434_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## XOR・ビットごとの集計

### XOR をビットごとに独立に考える

ABC365 E は累積 XOR の各桁で 0 と 1 を組にして区間 XOR の総和を求め、長さ 1 の寄与を引く。ABC396 E は成分ごとに矛盾を調べ、各桁の 1 が少なくなる向きを選ぶ。

**入出力**　N と N 個の整数 A（1 ≤ N ≤ 10⁵、0 ≤ A[i] < 2³⁰）。長さ 2 以上の全連続区間について XOR の総和を出す。

計算量 O(30N)　メモリ O(30)

**入力例**

```text
3
1 2 3
```

**出力例**

```text
4
```

**関連問題**　[ABC365 E](https://atcoder.jp/contests/abc365/tasks/abc365_e)（[解説](https://atcoder.jp/contests/abc365/editorial/10669)） ・ [ABC396 E](https://atcoder.jp/contests/abc396/tasks/abc396_e)（[解説](https://atcoder.jp/contests/abc396/editorial/12402)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## エラトステネスの篩

### N以下の素数をすべて列挙する

上限が共通で、小さい数をまとめて判定したい。素数 p ごとに p² から p の倍数を消す。

**例**　N=10 → 2, 3, 5, 7

計算量 O(N log log N)　メモリ O(N)

⚠︎ N は0以上で、N+1 個の表がメモリに収まる範囲。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    vector<char> prime(N+1, true);
    prime.at(0) = false;
    if(N >= 1){
        prime.at(1) = false;
    }
    for(long long x = 2;x*x <= N;x++){
        if(!prime.at(x)){
            continue;
        }
        for(long long y = x*x;y <= N;y += x){
            prime.at(y) = false;
        }
    }
    for(int x = 2;x <= N;x++){
        if(prime.at(x)){
            cout << x << '\n';
        }
    }
    return 0;
}
```

### 指定区間の素数の個数を返す

同じ上限のもとで範囲を何度も聞かれる。素数の表を作り、素数なら1として累積和を取る。

**例**　N=10 で [0, 5), [5, 11) → {2, 3} と {5, 7} で各2個

計算量 O(N log log N + Q)　メモリ O(N)

⚠︎ 0 ≤ l ≤ r ≤ N+1。右端 r 自体は含めない。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N, Q;
    cin >> N >> Q;
    vector<bool> prime(N+1, true);
    prime.at(0) = false;
    if(N >= 1){
        prime.at(1) = false;
    }
    for(long long x = 2;x*x <= N;x++){
        if(prime.at(x)){
            for(long long y = x*x;y <= N;y += x){
                prime.at(y) = false;
            }
        }
    }
    vector<int> S(N+2, 0);
    for(int x = 0;x <= N;x++){
        S.at(x+1) = S.at(x) + prime.at(x);
    }
    for(int i = 0;i < Q;i++){
        int l, r;
        cin >> l >> r;
        cout << S.at(r)-S.at(l) << endl;
    }
    return 0;
}
```

### 篩を使った多数の整数の判定・組合せ

ABC177 E は各素数の倍数が二個以上あるかで、どの二数も互いに素か調べる。ABC250 D は素数 p < q の積 p×q³ が上限以下になる組を数える。

**入出力**　N と正整数 N 個（1 ≤ N ≤ 10⁶、最大値 M ≤ 10⁶）。どの 2 個を取っても互いに素なら Yes、そうでなければ No と出す。

計算量 O(N + M log log M)　メモリ O(M)

**入力例**

```text
4
6 35 11 14
```

**出力例**

```text
No
```

**関連問題**　[ABC177 E](https://atcoder.jp/contests/abc177/tasks/abc177_e)（[解説](https://atcoder.jp/contests/abc177/editorial/93)） ・ [ABC250 D](https://atcoder.jp/contests/abc250/tasks/abc250_d)（[解説](https://atcoder.jp/contests/abc250/editorial/3896)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 倍数側から引いてGCDがちょうどdの個数を求める

全てdの倍数である組数をまず求め、大きいdから順に2d、3dなどがGCDである分を引く。約数ごとの重複を除く基本形。

**入出力**　M（1 ≤ M ≤ 10⁶）。1 ≤ x,y ≤ M を満たす順序付きの組について、GCD がちょうど d になる個数を d = 1,…,M の順に出す。

計算量 O(M log M)　メモリ O(M)

**入力例**

```text
4
```

**出力例**

```text
11 3 1 1
```

**関連問題**　[ABC162 E](https://atcoder.jp/contests/abc162/tasks/abc162_e) ・ [ABC206 E](https://atcoder.jp/contests/abc206/tasks/abc206_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 円環・周期列の区間処理

### 繰り返す配列・盤面を周期と端数に分ける

同じ配列や盤面が無限に繰り返されるなら、完全な周期の和と残りの和を組み合わせる。2次元なら縦横ともに商と余りに分ける。

**入出力**　N Q、# と . の N×N 盤面、Q 組の u l d r を読む。縦横に盤面を繰り返したときの行 [u, d)、列 [l, r) にある # の個数を出力。0 始まりで座標は 10⁹ 以下。1 ≤ N ≤ 1000、Q ≤ 2×10⁵。

計算量 O(N² + Q)　メモリ O(N²)

**入力例**

```text
2 3
#.
.#
0 0 5 5
1 0 4 3
2 2 4 6
```

**出力例**

```text
13
4
4
```

**関連問題**　[ABC220 C](https://atcoder.jp/contests/abc220/tasks/abc220_c) ・ [ABC331 D](https://atcoder.jp/contests/abc331/tasks/abc331_d) ・ [ABC425 C](https://atcoder.jp/contests/abc425/tasks/abc425_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 円環の加算を最大2区間に分ける

全周分を一括加算し、残りの区間が配列の末尾をまたぐ場合だけ、末尾側と先頭側に分ける。

**入出力**　N Q と Q 組の s k を読む。0〜N−1 を円状に並べ、s から時計回りに延べ k 箇所へ 1 ずつ加算する。初期値は全て 0。最終値を添字順に出力。1 ≤ N, Q ≤ 2×10⁵、0 ≤ k ≤ 10¹²。

計算量 O(N + Q)　メモリ O(N)

**入力例**

```text
5 2
4 8
2 5
```

**出力例**

```text
3 3 2 2 3
```

**関連問題**　[ABC338 D](https://atcoder.jp/contests/abc338/tasks/abc338_d) ・ [ABC340 E](https://atcoder.jp/contests/abc340/tasks/abc340_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 巡回区間を分けて区間加算・一点取得

取り出した玉数を N で割り、商を全区間に、余りを次の箱から最大2区間に分けて加算する。差分配列を Fenwick Tree で管理し、先頭からの和で各箱の玉数を得る。

**入出力**　N Q、N 個の箱の玉数、Q 個の箱番号 i を読む。箱 i を空にし、その玉を次の箱から時計回りに 1 個ずつ配り直す。箱は 0 始まり。最後の玉数を添字順に出力。1 ≤ N, Q ≤ 2×10⁵、初期玉数は各 0〜10⁹。

計算量 O((N + Q) log(N + 1))　メモリ O(N)

**入力例**

```text
5 2
1 0 2 0 9
4 2
```

**出力例**

```text
4 3 0 3 2
```

**関連問題**　[ABC340 E](https://atcoder.jp/contests/abc340/tasks/abc340_e)（[解説](https://atcoder.jp/contests/abc340/editorial/9251)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

## 円周の交差・接触判定

### 円同士の接触判定をグラフにする

半径差の二乗以上、半径和の二乗以下に中心間距離の二乗が入るとき、円周は共有点を持つ。内部に完全に含まれる場合を除外する。

**入出力**　N 個の円を中心 x y と半径 r で指定。各値の絶対値 ≤ 10⁹、r > 0。最初の円周から最後の円周へ共有点を伝って移れるか判定。α は逆アッカーマン関数。

計算量 O(N² α(N))　メモリ O(N)

**入力例**

```text
3
0 0 2
3 0 1
6 0 2
```

**出力例**

```text
Yes
```

**関連問題**　[ABC259 D](https://atcoder.jp/contests/abc259/tasks/abc259_d)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<ll> x(n), y(n), r(n);
    for (int i = 0; i < n; ++i) cin >> x[i] >> y[i] >> r[i];
    atcoder::dsu d(n);
    auto sq = [](ll v) { return v*v; };
    for (int i = 0; i < n; ++i) for (int j = 0; j < i; ++j) {
        ll dist = sq(x[i]-x[j]) + sq(y[i]-y[j]);
        if (sq(r[i]-r[j]) <= dist && dist <= sq(r[i]+r[j])) d.merge(i,j);
    }
    cout << (d.same(0,n-1) ? "Yes" : "No") << '\n';
}
```

## オイラーツアー・LCA

### DFS の入退時刻で部分木を一区間にする

頂点を訪問順に並べ、各深さの訪問時刻を別々に保存する。ある部分木の中で指定した深さの頂点数を二分探索で数える。

**入出力**　N Q、頂点 1〜N−1 の親を順に N−1 個、質問 u d が Q 個。頂点 0 を根とし、u の部分木に含まれる根からの深さ d の頂点数を出力。0 ≤ d < N。

計算量 O(N + Q log(N + 1))　メモリ O(N)

**入力例**

```text
6 3
0 0 1 1 2
1 2
0 2
1 0
```

**出力例**

```text
2
3
0
```

**関連問題**　[ABC202 E](https://atcoder.jp/contests/abc202/tasks/abc202_e)（[解説](https://atcoder.jp/contests/abc202/editorial/1864)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### オイラーツアーと最小共通祖先（LCA）

木の辺の往路に正、復路に負の重みを置き、更新後も根からの距離を求める。二点間距離は両方の根距離から LCA の根距離を二回引く。

**入出力**　N Q と木の無向辺 u v w が N−1 本。頂点と入力順の辺番号は 0 始まり。1 i w で辺 i の重みを w（0〜10⁹）に変更し、2 u v で 2 点間の距離を出力。

計算量 O((N + Q) log(N + 1))　メモリ O(N log(N + 1))

**入力例**

```text
4 4
0 1 5
1 2 2
1 3 3
2 2 3
1 1 7
2 2 3
2 0 2
```

**出力例**

```text
5
10
12
```

**関連問題**　[ABC294 G](https://atcoder.jp/contests/abc294/tasks/abc294_g)（[解説](https://atcoder.jp/contests/abc294/editorial/5997)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 木の差分で辺を切った片側全体に加算する

辺を切った側が子の部分木なら子に足す。反対側なら根に足して子から引く。最後に根から子へ合計を伝播する。

**入出力**　N Q、木の無向辺 u v が N−1 本、操作 a b x が Q 個。a と b は隣接する 0 始まりの頂点。辺 a–b を切ったときの a 側全体に x を加える。初期値は 0。最終値を頂点順に出力。加算の絶対値の総和は 10¹⁸ 以下。

計算量 O(N + Q)　メモリ O(N)

**入力例**

```text
4 2
0 1
1 2
1 3
1 0 3
1 2 5
```

**出力例**

```text
5
8
3
8
```

**関連問題**　[ABC187 E](https://atcoder.jp/contests/abc187/tasks/abc187_e) ・ [ABC138 D](https://atcoder.jp/contests/abc138/tasks/abc138_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## オフラインクエリ

### 区間内の種類数を最新出現位置で数える

右端の小さい順に質問を処理し、各値の最後の出現位置にだけ1を立てる。前の位置を0に戻し、BITで区間和を求める。

**入出力**　N Q、整数列 A、Q 組の l r を読む。0 始まりの半開区間 [l, r) に含まれる値の種類数を入力順に出力。N, Q ≤ 2×10⁵、|値| ≤ 10⁹。

計算量 O((N + Q) log N)　メモリ O(N + Q)

**入力例**

```text
6 4
5 7 5 7 8 5
0 6
1 4
2 2
3 5
```

**出力例**

```text
3
2
0
2
```

**関連問題**　[ABC174 F](https://atcoder.jp/contests/abc174/tasks/abc174_f)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### 変更を逆順に見て未確定部分だけ埋める

後の代入が前の結果を消す場合、操作を逆順に処理する。行や列を初めて見たときに、反対方向の未確定数だけ色の面積へ加える。

**入出力**　H W Q と Q 組の t i c を読む。色 0 の盤面で t=1 は行 i、t=2 は列 i を色 c で上書き。行・列は 0 始まり。最後に残った色とマス数を色の昇順で出力。1 ≤ H, W, Q ≤ 2×10⁵、0 ≤ c ≤ 10⁹。

計算量 O(H + W + Q log(Q + 1))　メモリ O(H + W + Q)

**入力例**

```text
3 4 4
1 0 5
2 1 7
1 0 2
2 2 0
```

**出力例**

```text
0 7
2 3
7 2
```

**関連問題**　[ABC346 E](https://atcoder.jp/contests/abc346/tasks/abc346_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

struct Paint {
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
}
```

### Mo 法で区間ごとの同じ値の三つ組を数える

変更のない配列で多数の区間質問を並べ替え、左右の端を少しずつ動かす。値の出現回数を管理し、同じ値の三つ組の数を増減する。

**入出力**　N Q、0〜N−1 の値からなる配列 A、Q 組の l r を読む。各 [l, r) で A[i] = A[j] = A[k] かつ i < j < k となる組数を出力。0 始まり。1 ≤ N, Q ≤ 2×10⁵。

計算量 O((N + Q)√N + Q log Q)　メモリ O(N + Q)

**入力例**

```text
8 4
1 2 1 1 2 1 2 1
0 8
1 7
2 6
0 2
```

**出力例**

```text
11
2
1
0
```

**関連問題**　[ABC293 G](https://atcoder.jp/contests/abc293/tasks/abc293_g)（[解説](https://atcoder.jp/contests/abc293/editorial/5947)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

struct Query {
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
}
```

## 階乗

### Nの階乗だけを求める

必要なのが N! の値1つなら、1から N までを掛け合わせる。0! は1。

**例**　5! = 1 × 2 × 3 × 4 × 5 → 120

計算量 O(N)　メモリ O(1)

⚠︎ この実装はNが0以上20以下のとき限定

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    long long ans = 1;
    for(int i = 1;i < N+1;i++){
        ans *= i;
    }
    cout << ans << endl;
    return 0;
}
```

### 階乗の配列を作る

複数の階乗を何度も使う。A[i] が i! になるように用意して、1! から N! までを取り出す。

**例**　N=5 → 1, 2, 6, 24, 120

計算量 O(N)　メモリ O(N)

⚠︎ この実装はNが1以上12以下のとき限定

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    vector<int> A(N+1);
    A[0] = 1; // 0! = 1
    for(int i = 1;i <= N;i++){
        A[i] = A[i-1] * i;
        cout << A[i] << '\n';
    }
    return 0;
}
```

## 外積・方向と偏角

### 外積で向きと一直線を判定

二次元ベクトルの外積の符号で左折・右折・一直線を判定する。傾きを割り算で求めず、垂直線も同じ式で扱える。

**入出力**　3点 A, B, C の x y を順に入力（各座標の絶対値 ≤ 10¹⁸）。A→B に対する C の位置を Left, Right, Line で表示。A と B は異なる。

計算量 O(1)　メモリ O(1)

**入力例**

```text
0 0
0 4
-1 2
```

**出力例**

```text
Left
```

**関連問題**　[ABC266 C](https://atcoder.jp/contests/abc266/tasks/abc266_c)（[解説](https://atcoder.jp/contests/abc266/editorial/4659)） ・ [ABC248 E](https://atcoder.jp/contests/abc248/tasks/abc248_e)（[解説](https://atcoder.jp/contests/abc248/editorial/3792)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    ll ax, ay, bx, by, cx, cy;
    cin >> ax >> ay >> bx >> by >> cx >> cy;
    __int128 cross = (__int128)(bx-ax)*(cy-ay) - (__int128)(by-ay)*(cx-ax);
    cout << (cross > 0 ? "Left" : cross < 0 ? "Right" : "Line") << '\n';
}
```

### 最大公約数で整数ベクトルの向きを正規化する

座標差を絶対値のGCDで割って既約方向にする。反対向きを同じ直線とみなすかは問題による。零ベクトルは別扱い。

**入出力**　N と N 個の整数座標（絶対値 ≤ V＝10⁹）。異なる位置にある点への向きの種類数と、正負を区別しない方向の種類数を出力。

計算量 O(N² (log N + log V))　メモリ O(N²)

**入力例**

```text
3
0 0
2 0
0 1
```

**出力例**

```text
6 3
```

**関連問題**　[ABC226 D](https://atcoder.jp/contests/abc226/tasks/abc226_d) ・ [ABC168 E](https://atcoder.jp/contests/abc168/tasks/abc168_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<pair<ll,ll>> p(n);
    for (auto& [x,y] : p) cin >> x >> y;
    set<pair<ll,ll>> rays, lines;
    for (auto [a,b] : p) for (auto [x,y] : p) {
        ll dx = x-a, dy = y-b;
        ll g = gcd(dx, dy);
        if (g == 0) continue;
        dx /= g;
        dy /= g;
        rays.emplace(dx, dy);
        if (dx < 0 || (dx == 0 && dy < 0)) dx = -dx, dy = -dy;
        lines.emplace(dx, dy);
    }
    cout << rays.size() << ' ' << lines.size() << '\n';
}
```

### 偏角順に並べて180度未満の範囲に入る最大本数を求める

上下の半平面に分けてから、外積の符号で角度を比較する。非零ベクトルを偏角順に並べて複製し、境目をまたぐ扇形も連続区間として調べる。始点は同じ向きの先頭だけを使う。

**入出力**　N と N 本の整数ベクトル（成分の絶対値 ≤ 10⁹）。幅が180度未満の扇形に入る非零ベクトルの最大本数を数える。同じ向きも本数に含む。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
5
1 -1
1 0
2 0
1 1
-1 0
```

**出力例**

```text
4
```

**関連問題**　[ABC139 F](https://atcoder.jp/contests/abc139/tasks/abc139_f) ・ [ABC033 D](https://atcoder.jp/contests/abc033/tasks/abc033_d) ・ [ABC225 E](https://atcoder.jp/contests/abc225/tasks/abc225_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

struct Point { ll x, y; };
int half(Point p) { return p.y < 0 || (p.y == 0 && p.x < 0); }
ll cross(Point p, Point q) { return p.x*q.y - p.y*q.x; }
int main() {
    int n;
    cin >> n;
    vector<Point> a;
    for (int i = 0; i < n; ++i) {
        Point p;
        cin >> p.x >> p.y;
        if (p.x || p.y) a.push_back(p);
    }
    sort(a.begin(), a.end(), [](Point p, Point q) {
        if (half(p) != half(q)) return half(p) < half(q);
        return cross(p,q) > 0;
    });
    // 同方向は同じ始点としてまとめ、2周目の同方向を誤って数えない。
    int m = a.size(), ans = 0;
    for (int i = 0; i < m; ++i) a.push_back(a[i]);
    for (int i = 0, j = 0; i < m; ++i) {
        if (i && half(a[i-1]) == half(a[i]) && cross(a[i-1],a[i]) == 0) continue;
        while (j < i+m) {
            ll c = cross(a[i],a[j]);
            if (c < 0 || (c == 0 && half(a[i]) != half(a[j]))) break;
            ++j;
        }
        ans = max(ans, j-i);
    }
    cout << ans << '\n';
}
```

## 回転・平行移動・アフィン変換

### 任意の点を中心に座標を回転する

回転中心を引いて原点の周りで回し、中心を足し戻す。点集合の合同判定では重心を合わせ、基準点がどこへ移るかを試す。

**入出力**　点 x y、回転中心 a b、反時計回りの角度 d（度）を入力。回転後の座標を小数点以下10桁で出力。浮動小数点の誤差を含む。

計算量 O(1)　メモリ O(1)

**入力例**

```text
3 1 1 1 90
```

**出力例**

```text
1.0000000000 3.0000000000
```

**関連問題**　[ABC197 D](https://atcoder.jp/contests/abc197/tasks/abc197_d)（[解説](https://atcoder.jp/contests/abc197/editorial/1025)） ・ [ABC207 D](https://atcoder.jp/contests/abc207/tasks/abc207_d)（[解説](https://atcoder.jp/contests/abc207/editorial/2203)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    long double x, y, a, b, d;
    cin >> x >> y >> a >> b >> d;
    long double t = d * numbers::pi_v<long double> / 180;
    x -= a;
    y -= b;
    long double u = x*cos(t) - y*sin(t) + a;
    long double v = x*sin(t) + y*cos(t) + b;
    cout << fixed << setprecision(10) << u << ' ' << v << '\n';
}
```

### アフィン変換の合成

回転・反転を行列と平行移動で表し、先頭から各回までの合成を記録して、多数の点への操作結果を求める。

**入出力**　操作数 M と質問数 Q。操作は 1 が原点周りの時計回り90度、2 p が直線 x=p に関する反転。質問 k x y ごとに先頭 k 操作後の座標を出力。M ≤ 2×10⁵、座標と p の絶対値 ≤ 10⁹。

計算量 O(M+Q)　メモリ O(M)

**入力例**

```text
2 3
1
2 3
0 1 2
1 1 2
2 1 2
```

**出力例**

```text
1 2
2 -1
4 -1
```

**関連問題**　[ABC189 E](https://atcoder.jp/contests/abc189/tasks/abc189_e)（[解説](https://atcoder.jp/contests/abc189/editorial/539)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

struct Transform {
    ll a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0;
};
int main() {
    int m, q;
    cin >> m >> q;
    vector<Transform> f(m+1);
    for (int i = 0; i < m; ++i) {
        auto [a,b,c,d,x,y] = f[i];
        int op;
        cin >> op;
        if (op == 1) f[i+1] = {c,d,-a,-b,y,-x};
        else {
            ll p;
            cin >> p;
            f[i+1] = {-a,-b,c,d,2*p-x,y};
        }
    }
    while (q--) {
        int k;
        ll x, y;
        cin >> k >> x >> y;
        auto t = f[k];
        cout << t.a*x+t.b*y+t.tx << ' ' << t.c*x+t.d*y+t.ty << '\n';
    }
}
```

## 回文の構成と判定

### 回文を前半から構成する

桁数ごとの個数を引き、前半だけを決めて鏡写しにする。奇数長は中央を二重にしない。上限と比較する場合はできた回文全体で最後に補正する。

**入出力**　0 を1番目とする十進回文数の順位 K（1〜10¹⁸）。先頭に余計な 0 を置かず、K 番目の回文を文字列で出力。

計算量 O(log K)　メモリ O(log K)

**入力例**

```text
12
```

**出力例**

```text
22
```

**関連問題**　[ABC363 D](https://atcoder.jp/contests/abc363/tasks/abc363_d) ・ [ABC414 C](https://atcoder.jp/contests/abc414/tasks/abc414_c) ・ [ABC242 E](https://atcoder.jp/contests/abc242/tasks/abc242_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    ll k;
    cin >> k;
    if (k == 1) {
        cout << "0\n";
        return 0;
    }
    --k;
    ll base = 1;  // 前半部分で最小の値
    for (int len = 1; ; ++len) {
        if (k <= 9*base) {
            string s = to_string(base+k-1);
            string tail = s.substr(0,len/2);
            reverse(tail.begin(), tail.end());
            cout << s+tail << '\n';
            return 0;
        }
        k -= 9*base;
        if (len%2 == 0) base *= 10;
    }
}
```

### 更新付きローリングハッシュ

順方向・逆方向のハッシュをセグメント木で管理し、文字変更後も指定区間が回文かを判定する。異なる文字列が同じハッシュになる可能性がある。

**入出力**　長さ N の英小文字列、Q、Q 件の操作。0始まりで 1 i c は文字変更、2 l r は [l,r) の回文判定。異なる2つの法を使ってもハッシュ衝突の可能性は残る。

計算量 O(N+Q log N)　メモリ O(N)

**入力例**

```text
abcba 3
2 0 5
1 0 z
2 0 5
```

**出力例**

```text
Yes
No
```

**関連問題**　[ABC331 F](https://atcoder.jp/contests/abc331/tasks/abc331_f)（[解説](https://atcoder.jp/contests/abc331/editorial/7820)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

using M1 = atcoder::modint998244353;
using M2 = atcoder::modint1000000007;
struct Hash {
    M1 h1 = 0, p1 = 1;
    M2 h2 = 0, p2 = 1;
};
Hash op(Hash a, Hash b) {
    return {a.h1*b.p1+b.h1, a.p1*b.p1, a.h2*b.p2+b.h2, a.p2*b.p2};
}
Hash e() { return {}; }
Hash letter(char c) { return {c, 10007, c, 10009}; }
int main() {
    string s;
    int q;
    cin >> s >> q;
    int n = s.size();
    vector<Hash> v;
    for (char c : s) v.push_back(letter(c));
    atcoder::segtree<Hash,op,e> f(v);
    reverse(v.begin(),v.end());
    atcoder::segtree<Hash,op,e> b(v);
    while (q--) {
        int type, l;
        cin >> type >> l;
        if (type == 1) {
            char c;
            cin >> c;
            f.set(l,letter(c));
            b.set(n-1-l,letter(c));
        } else {
            int r;
            cin >> r;
            auto x = f.prod(l,r), y = b.prod(n-r,n-l);
            cout << (x.h1 == y.h1 && x.h2 == y.h2 ? "Yes" : "No") << '\n';
        }
    }
}
```

## 確率・期待値DP

### 期待値 DP の基本と、同じ状態に戻る場合の処理

ABC280 E は残り体力が必ず減り、1 回分と次の状態の期待値の加重平均を足す。ABC350 E はサイコロで 1 が出ると元に戻るため、その項を左辺に移してから他の選択肢と費用を比べる。

**入出力**　N A X Y（0 ≤ N ≤ 10¹⁶、2 ≤ A ≤ 6、1 ≤ X,Y ≤ 10⁹）。費用 X で A、または費用 Y で公平な 6 面サイコロの出目で割り、商を切り捨てる。0 にする最小期待費用を出す。S は訪れる整数の種類数。

計算量 O(S log(S+1))　メモリ O(S)

**入力例**

```text
3 2 10 1
```

**出力例**

```text
1.6800000000
```

**関連問題**　[ABC280 E](https://atcoder.jp/contests/abc280/tasks/abc280_e)（[解説](https://atcoder.jp/contests/abc280/editorial/5343)） ・ [ABC350 E](https://atcoder.jp/contests/abc350/tasks/abc350_e)（[解説](https://atcoder.jp/contests/abc350/editorial/9812)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 確率と期待値の線形性で1要素ずつ計算する

異なる色の数なら「その色が1個以上入るか」を色ごとに足す。N 個から K 個選ぶとき、c 個ある色の出現確率は 1−C(N−c,K)/C(N,K)。各色が独立でなくても足せる。

**入出力**　N K と玉 N 個の色番号（1～N、1 ≤ K ≤ N ≤ 2×10⁵）。一様に K 個を重複なしで選んだときの色数の期待値を、法 P = 998244353 上の値で出す。分母は逆元で割る。

計算量 O(N + log P)　メモリ O(N)

**入力例**

```text
4 2
1 1 2 3
```

**出力例**

```text
831870296
```

**関連問題**　[ABC008 C](https://atcoder.jp/contests/abc008/tasks/abc008_3) ・ [ABC215 G](https://atcoder.jp/contests/abc215/tasks/abc215_g) ・ [ABC149 F](https://atcoder.jp/contests/abc149/tasks/abc149_f)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 木DP・全方位木DP

### 木DPで親側の選択だけを引き渡す

頂点を選ぶ問題では、親を選んだら子は選べない。親が未選択なら子は自由に選べる。辺を選ぶ問題では、親との辺を使ったかで子に使える本数が変わる。

**入出力**　N と N−1 本の木の辺 u v（頂点番号 0～N−1、N ≤ 2×10⁵）。隣り合う頂点を同時に選ばない頂点集合の数を、空集合も含め 1000000007 で割った余りで出す。

計算量 O(N)　メモリ O(N)

**入力例**

```text
4
0 1
0 2
0 3
```

**出力例**

```text
9
```

**関連問題**　[ABC036 D](https://atcoder.jp/contests/abc036/tasks/abc036_d) ・ [ABC259 F](https://atcoder.jp/contests/abc259/tasks/abc259_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 木 DP で子の上位候補をまとめる

ABC239 E は各部分木の大きい値を最大 20 件残す。ABC394 F は次数 4 の頂点を作る際に、親への辺を使うかに応じて子の候補を 3 本または 4 本選ぶ。

**入出力**　N Q、各頂点の値 N 個、木の辺 u v が N−1 本、質問 u k が Q 個。頂点 0 を根として、u の部分木で k 番目に大きい値を出力。1 ≤ k ≤ 20 かつ部分木のサイズ以下。

計算量 O(N K log K + Q)（K = 20）　メモリ O(N K)

**入力例**

```text
5 3
3 9 4 7 1
0 1
0 2
1 3
1 4
0 3
1 2
2 1
```

**出力例**

```text
4
7
4
```

**関連問題**　[ABC239 E](https://atcoder.jp/contests/abc239/tasks/abc239_e)（[解説](https://atcoder.jp/contests/abc239/editorial/3385)） ・ [ABC394 F](https://atcoder.jp/contests/abc394/tasks/abc394_f)（[解説](https://atcoder.jp/contests/abc394/editorial/12287)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 根を移しながら全頂点からの距離の和を求める

ABC220 F は単位重みの木で根を隣の子に動かすと、距離和が N−2×子の部分木サイズだけ変わる。ABC222 F は別の頂点への距離とその頂点の費用を足した最大値を、子側・親側から集める。

**入出力**　N と木の無向辺 u v が N−1 本（頂点は 0 始まり）。各頂点から全頂点までの距離の和を、頂点番号順に出力。各辺の長さは 1。

計算量 O(N)　メモリ O(N)

**入力例**

```text
4
0 1
1 2
1 3
```

**出力例**

```text
5
3
5
5
```

**関連問題**　[ABC220 F](https://atcoder.jp/contests/abc220/tasks/abc220_f)（[解説](https://atcoder.jp/contests/abc220/editorial/2693)） ・ [ABC222 F](https://atcoder.jp/contests/abc222/tasks/abc222_f)（[解説](https://atcoder.jp/contests/abc222/editorial/2749)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 木の直径

### 木の直径から全頂点を訪れる最短距離を求める

非負の重みの木を二度探索して直径の両端を求める。ABC361 E は全頂点を一度以上訪れ、始点に戻る必要がないので、最短距離は辺の重みの総和の 2 倍から直径を引く。ABC267 F はどちらかの端点へ K 辺進めるかを調べる。

**入出力**　N と木の無向辺 u v w が N−1 本。頂点は 0 始まり、重みは 0〜10⁹。直径の長さと、始点・終点を自由に選んで全頂点を訪問する最短距離を出力。

計算量 O(N)　メモリ O(N)

**入力例**

```text
4
0 1 2
1 2 4
1 3 3
```

**出力例**

```text
7 11
```

**関連問題**　[ABC361 E](https://atcoder.jp/contests/abc361/tasks/abc361_e)（[解説](https://atcoder.jp/contests/abc361/editorial/10329)） ・ [ABC267 F](https://atcoder.jp/contests/abc267/tasks/abc267_f)（[解説](https://atcoder.jp/contests/abc267/editorial/4714)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## キュー・両端キューの活用

### 反転フラグと deque で両端に追加

反転のたびに真偽値だけを切り替え、逆向きなら先頭と末尾への追加操作を入れ替える。途中で全体を並べ直す必要がなく、最後に向きに従って 1 度だけ読み出せばよい。

**入出力**　長さ N の英小文字列 S と Q を読む。1 は反転、2 f c は f=1 なら先頭、f=2 なら末尾に文字 c を追加。最後の文字列を出力。N, Q ≤ 2×10⁵。

計算量 O(N + Q)　メモリ O(N + Q)

**入力例**

```text
abc 4
1
2 1 x
2 2 y
1
```

**出力例**

```text
yabcx
```

**関連問題**　[ABC158 D](https://atcoder.jp/contests/abc158/tasks/abc158_d) ・ [ABC066 C](https://atcoder.jp/contests/abc066/tasks/arc077_a)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 同じ値と個数をまとめ、途中まで取り出すキュー

同じ値の巨大な連続追加を1件で保持する。取り出しでは要求数と先頭の残数の小さい方だけを消費し、使い切った塊だけを捨てる。

**入出力**　Q 件の操作。1 x c は末尾に値 x を c 個追加、2 c は先頭から c 個取り出し合計を出力。取り出す個数は残数以下。Q ≤ 2×10⁵、1 ≤ x, c ≤ 10⁹。

計算量 O(Q) 合計　メモリ O(Q)

**入力例**

```text
5
1 3 5
1 7 2
2 6
1 4 3
2 2
```

**出力例**

```text
22
11
```

**関連問題**　[ABC247 D](https://atcoder.jp/contests/abc247/tasks/abc247_d) ・ [ABC413 C](https://atcoder.jp/contests/abc413/tasks/abc413_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 幅の決まった窓の最小・最大を単調dequeで求める

後ろから不要な候補を取り除き、窓からはみ出た添字を先頭から取り除く。長方形の最大なら横と縦に1回ずつ適用できる。

**入出力**　N K と N 個の整数を読む。幅 K の連続区間ごとに最小値、最大値を左から順に出力。1 ≤ K ≤ N ≤ 2×10⁵、各値の絶対値は 10⁹ 以下。

計算量 O(N)　メモリ O(K)

**入力例**

```text
6 3
3 1 1 4 2 5
```

**出力例**

```text
1 3
1 4
1 4
2 5
```

**関連問題**　[ABC228 F](https://atcoder.jp/contests/abc228/tasks/abc228_f) ・ [ABC352 D](https://atcoder.jp/contests/abc352/tasks/abc352_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## 共通接頭辞・Trie

### 最長共通接頭辞（LCP）を再帰分類やソートで調べる

ABC287 E の公式解説では次の一文字でグループを再帰的に分ける。別解として、辞書順の前後の文字列とだけ先頭から比較しても、各文字列に対する一致長の最大値が分かる。

**入出力**　N と N 個の文字列。各文字列について他の1本と共有できる接頭辞の最大長を入力順に出力。M は最大長、L は総文字数。

計算量 O(N M log(N+1))　メモリ O(L+N)

**入力例**

```text
4
abc
abxy
axy
z
```

**出力例**

```text
2
2
1
0
```

**関連問題**　[ABC287 E](https://atcoder.jp/contests/abc287/tasks/abc287_e)（[解説](https://atcoder.jp/contests/abc287/editorial/5609)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<string> s(n);
    for (auto& t : s) cin >> t;
    vector<int> id(n), ans(n);
    iota(id.begin(),id.end(),0);
    sort(id.begin(),id.end(),[&](int i, int j) { return s[i]<s[j]; });
    for (int k = 1; k < n; ++k) {
        int i = id[k-1], j = id[k], len = 0;
        while (len < (int)min(s[i].size(),s[j].size()) && s[i][len] == s[j][len])
            ++len;
        ans[i] = max(ans[i],len);
        ans[j] = max(ans[j],len);
    }
    for (int x : ans) cout << x << '\n';
}
```

### Trieで共通接頭辞や接頭辞の包含関係を集計

ABC353 E では根以外の各節点で、通過する文字列から二つ選ぶ組合せを足す。ABC268 G は祖先・子孫の関係から、ランダムな辞書順でも前後が確定する名前を数える。

**入出力**　N と英小文字の文字列 N 個（総文字数 L ≤ 3×10⁵）。全ての添字ペアについて共通接頭辞の長さの合計を出力。重複する文字列も別々に数える。

計算量 O(L)　メモリ O(26L)

**入力例**

```text
4
abc
abd
a
xyz
```

**出力例**

```text
4
```

**関連問題**　[ABC353 E](https://atcoder.jp/contests/abc353/tasks/abc353_e)（[解説](https://atcoder.jp/contests/abc353/editorial/9969)） ・ [ABC268 G](https://atcoder.jp/contests/abc268/tasks/abc268_g)（[解説](https://atcoder.jp/contests/abc268/editorial/4782)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

struct Node {
    array<int,26> next{};  // 0 は子が未作成
    int count = 0;
};
int main() {
    int n;
    cin >> n;
    vector<Node> trie(1);
    ll sum = 0;
    while (n--) {
        string s;
        cin >> s;
        int v = 0;
        for (char ch : s) {
            int c = ch-'a';
            if (!trie[v].next[c]) {
                trie[v].next[c] = trie.size();
                trie.emplace_back();
            }
            v = trie[v].next[c];
            sum += trie[v].count++;  // 既出の文字列とこの1文字も共通
        }
    }
    cout << sum << '\n';
}
```

## 強連結成分分解（SCC）

### 有向グラフを相互に行き来できる組に分ける

道が一方通行。片方から届くだけでは同じ組にせず、戻れる頂点同士をまとめる。

**例**　1↔2 → 3↔4 → 5 では {1, 2}, {3, 4}, {5} の3組

計算量 O(N+M)　メモリ O(N+M)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N), revG(N);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        revG.at(b).push_back(a);
    }
    vector<char> seen(N, false);
    vector<int> order;
    for(int s = 0;s < N;s++){
        if(seen.at(s)){
            continue;
        }
        vector<pair<int,int>> st;
        seen.at(s) = true;
        st.push_back({s, 0});
        while(!st.empty()){
            int v = st.back().first;
            int &i = st.back().second;
            if(i < (int)G.at(v).size()){
                int to = G.at(v).at(i);
                i++;
                if(!seen.at(to)){
                    seen.at(to) = true;
                    st.push_back({to, 0});
                }
            }
            else{
                order.push_back(v);
                st.pop_back();
            }
        }
    }
    vector<int> component(N, -1);
    int group_count = 0;
    for(int i = N-1;i >= 0;i--){
        int s = order.at(i);
        if(component.at(s) != -1){
            continue;
        }
        vector<int> st = {s};
        component.at(s) = group_count;
        while(!st.empty()){
            int v = st.back();
            st.pop_back();
            for(int j = 0;j < (int)revG.at(v).size();j++){
                int to = revG.at(v).at(j);
                if(component.at(to) == -1){
                    component.at(to) = group_count;
                    st.push_back(to);
                }
            }
        }
        group_count++;
    }
    cout << group_count << endl;
    for(int v = 0;v < N;v++){
        cout << component.at(v)+1;
        if(v+1 < N){
            cout << " ";
        }
    }
    cout << endl;
    return 0;
}
```

### SCCを縮約して閉路へ届く範囲や制約を伝える

強連結成分を1頂点にまとめるとDAGになる。閉路に入れる成分を逆向きに広げたり、同じ成分で厳密な大小関係が生じないかを調べたりする。

**入出力**　N M と有向辺 u v が M 本。頂点は 0 始まり。自己ループも閉路に含め、閉路へ到達できる頂点の総数を出力。ACL の SCC は再帰を使うため深いグラフではスタックサイズに注意。

計算量 O(N + M)　メモリ O(N + M)

**入力例**

```text
6 6
0 1
1 2
2 1
3 0
4 4
3 5
```

**出力例**

```text
5
```

**関連問題**　[ABC245 F](https://atcoder.jp/contests/abc245/tasks/abc245_f) ・ [ABC478 E](https://atcoder.jp/contests/abc478/tasks/abc478_e)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 区間スケジューリング

### 区間を選ぶ問題と全区間を覆う問題を右端順で解く

重ならない区間を最多にするなら、選べる中で最も早く終わる区間を選ぶ。各区間に少なくとも1点を置くなら、右端が最も早い未処理区間の右端に置く。端点が含まれるかに注意する。

**入出力**　N と N 個の閉区間 [l,r]。交わらない区間の最大個数と、全区間に少なくとも1点ずつ含ませるための最小点数、続いて選んだ点を出力。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
1 3
3 5
4 7
5 6
```

**出力例**

```text
2 2
3 6
```

**関連問題**　[ABC103 D](https://atcoder.jp/contests/abc103/tasks/abc103_d) ・ [ABC230 D](https://atcoder.jp/contests/abc230/tasks/abc230_d) ・ [ABC225 E](https://atcoder.jp/contests/abc225/tasks/abc225_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<pair<ll,ll>> intervals(n);
    for (auto& [r, l] : intervals) cin >> l >> r;
    sort(intervals.begin(), intervals.end());  // 右端が早い順
    vector<ll> points;
    int disjoint = 0;
    for (auto [r, l] : intervals) {
        if (!points.empty() && l <= points.back()) continue;
        ++disjoint;             // 直前に選んだ区間と交わらない
        points.push_back(r);    // 後続の区間もできるだけ多く覆う
    }
    cout << disjoint << ' ' << points.size() << '\n';
    for (int i = 0; i < disjoint; ++i) cout << (i ? " " : "") << points[i];
    cout << '\n';
}
```

### 開始時刻と締切を持つ仕事をできるだけ多く選ぶ

処理時間が1の仕事を開始順に見て、開始済みのものを締切の早い順に選ぶ。期限切れは捨て、候補が空なら次の開始時刻へ飛ぶ。全件を処理できるか聞かれた場合は期限切れが一つでもあれば失敗。

**入出力**　N と N 件の開始・締切（両端を含む整数、0〜10¹⁸）。各時刻に1件だけ実行するときの最大件数を求める。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
1 2
1 1
1 2
8 9
```

**出力例**

```text
3
```

**関連問題**　[ABC325 D](https://atcoder.jp/contests/abc325/tasks/abc325_d) ・ [ABC214 E](https://atcoder.jp/contests/abc214/tasks/abc214_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<pair<ll,ll>> job(n);
    for (auto& [l, r] : job) cin >> l >> r;
    sort(job.begin(), job.end());
    priority_queue<ll, vector<ll>, greater<ll>> ends;
    int i = 0, done = 0;
    ll t = 0;
    while (i < n || !ends.empty()) {
        if (ends.empty()) t = max(t, job[i].first);
        while (i < n && job[i].first <= t) ends.push(job[i++].second);
        while (!ends.empty() && ends.top() < t) ends.pop();
        if (ends.empty()) continue;
        ends.pop();  // 今日の候補で最も早く期限を迎える仕事
        ++done;
        ++t;
    }
    cout << done << '\n';
}
```

### 順序の候補を左右から作って必須要素を判定する

最速で選んだときと最遅で選んだときの各順位を比べる。両端からの選択時点が一致する日があれば、その順位では他の日を選べない。

**入出力**　N K C と長さ N の文字列（o が勤務可、x が不可）。勤務日間に C 日以上空けて K 日働ける前提。必ず働く日の番号を1始まりで昇順に出力。なければ None。

計算量 O(N)　メモリ O(N+K)

**入力例**

```text
7 3 1
ooxooxo
```

**出力例**

```text
7
```

**関連問題**　[ABC161 E](https://atcoder.jp/contests/abc161/tasks/abc161_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, k, c;
    string s;
    cin >> n >> k >> c >> s;
    vector<int> first, last;
    for (int i = 0; i < n && (int)first.size() < k; ++i) {
        if (s[i] != 'o') continue;
        first.push_back(i);
        i += c;
    }
    for (int i = n-1; i >= 0 && (int)last.size() < k; --i) {
        if (s[i] != 'o') continue;
        last.push_back(i);
        i -= c;
    }
    reverse(last.begin(), last.end());
    bool found = false;
    for (int i = 0; i < k; ++i) if (first[i] == last[i]) {
        cout << first[i]+1 << '\n';
        found = true;
    }
    if (!found) cout << "None\n";
}
```

## 区間DP

### 区間 DP と処理順の数え上げ

隣り合う二人を順に取り除く。左端の相手を決めて内側と残りを分割し、独立な操作列を交ぜる順序も組合せで数える。

**入出力**　N M の後に、組んでよい M 組の番号を与える（N ≤ 200）。0～2N−1 の順で並ぶ人から、隣り合う許可ペアを順に消す。全員を消せる操作列数を 998244353 で割った余りで出す。

計算量 O(N³ + M)　メモリ O(N²)

**入力例**

```text
2 3
0 1
2 3
0 3
```

**出力例**

```text
2
```

**関連問題**　[ABC217 F](https://atcoder.jp/contests/abc217/tasks/abc217_f)（[解説](https://atcoder.jp/contests/abc217/editorial/2584)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 区間の併合

### 重なった区間と接する区間をまとめる

左端でソートし、次の左端が現在の右端以下なら右端を大きい方に延ばし、離れていれば現在の区間を確定する。半開区間の和集合は端が一致しても併合でき、雨量記録では時刻を先に 5 分単位で外側に丸める。

**入出力**　1 ≤ N ≤ 2×10⁵ と N 組の整数 l r（0 ≤ l < r ≤ 10⁹）を読む。半開区間 [l, r) の和集合を、接する区間もまとめて左端順に 1 行 1 組で出力。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
5
4 7
1 4
3 5
10 11
10 14
```

**出力例**

```text
1 7
10 14
```

**関連問題**　[ABC256 D](https://atcoder.jp/contests/abc256/tasks/abc256_d) ・ [ABC001 D](https://atcoder.jp/contests/abc001/tasks/abc001_4)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## 組合せ・二項係数

### 組合せ nCr と重複組合せを何度も求める

法 P が素数で、階乗が必要な最大の添字が P 未満なら、階乗と逆階乗を前計算できる。重複組合せ nHr は n+r−1 個の位置から r 個を選ぶため、n+r−1 まで必要。

**入出力**　上限 M と質問数 Q、続いて Q 組の n r。1 ≤ n ≤ M ≤ 10⁶、0 ≤ r、n+r−1 ≤ M。重複なしの nCr（r > n なら 0）と重複ありの nHr を順に出す。法 P は 998244353。

計算量 O(M + Q + log P)　メモリ O(M)

**入力例**

```text
10 3
4 2
2 3
1 0
```

**出力例**

```text
6 10
0 4
1 1
```

**関連問題**　[ABC034 C](https://atcoder.jp/contests/abc034/tasks/abc034_c) ・ [ABC021 D](https://atcoder.jp/contests/abc021/tasks/abc021_d) ・ [ABC110 D](https://atcoder.jp/contests/abc110/tasks/abc110_d) ・ [ABC145 D](https://atcoder.jp/contests/abc145/tasks/abc145_d)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### modを取らない二項係数を安全に計算する

rとn−rの小さい方を使い、分子を1個ずつ掛けて対応する分母で割る。積の途中が型を超えないか確認する。順位比較ならパスカルの三角形で上限に達した値を打ち切れる。

**入出力**　整数 n r（0 ≤ r ≤ n ≤ 10⁹）。nCr を出す。10¹⁸ を超えるときは −1 と出す。

計算量 O(min(r, n−r) + 1)　メモリ O(1)

**入力例**

```text
60 30
```

**出力例**

```text
118264581564861424
```

**関連問題**　[ABC185 C](https://atcoder.jp/contests/abc185/tasks/abc185_c) ・ [ABC202 D](https://atcoder.jp/contests/abc202/tasks/abc202_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 二項係数で辞書順 K 番目を構築

先頭を小さい文字にしたときの残りの並べ方を数え、その個数と K を比較する。順位比較では剰余を使わず、必要なら K を上限にする。

**入出力**　A B K（1 ≤ A+B ≤ 500、A,B ≥ 0、1 ≤ K ≤ 10¹⁸）。a が A 個、b が B 個の文字列で辞書順 K 番目を出す。存在しなければ −1。

計算量 O((A+B)²)　メモリ O((A+B)²)

**入力例**

```text
2 2 4
```

**出力例**

```text
baab
```

**関連問題**　[ABC202 D](https://atcoder.jp/contests/abc202/tasks/abc202_d)（[解説](https://atcoder.jp/contests/abc202/editorial/1860)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## グリッドの走査と回転

### グリッドの 8 方向を調べる

縦横の変化量をそれぞれ −1、0、1 から選び、両方 0 の組だけを除く。隣接数なら 1 歩、一直線の文字列なら同じ方向に k 歩進め、配列を読む前に盤内か確認する。

**入出力**　H W、盤面 H 行、長さ L ≥ 1 の単語。8方向の直線上で一致した最初の始点（0始まりの行・列）と進行方向 dr dc を出力。なければ −1。

計算量 O(HW × L)　メモリ O(HW + L)

**入力例**

```text
3 3
abc
def
ghi
ceg
```

**出力例**

```text
0 2 1 -1
```

**関連問題**　[ABC075 B](https://atcoder.jp/contests/abc075/tasks/abc075_b) ・ [ABC302 B](https://atcoder.jp/contests/abc302/tasks/abc302_b) ・ [ABC241 C](https://atcoder.jp/contests/abc241/tasks/abc241_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int h, w;
    cin >> h >> w;
    vector<string> a(h);
    for (auto& row : a) cin >> row;
    string s;
    cin >> s;
    for (int r = 0; r < h; ++r) for (int c = 0; c < w; ++c) {
        for (int dr = -1; dr <= 1; ++dr) for (int dc = -1; dc <= 1; ++dc) {
            if (dr == 0 && dc == 0) continue;
            bool ok = true;
            for (int k = 0; k < (int)s.size(); ++k) {
                int i = r+k*dr, j = c+k*dc;
                if (i<0 || i>=h || j<0 || j>=w || a[i][j]!=s[k]) {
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
    cout << -1 << '\n';
}
```

### 正方形グリッドを 90 度ずつ回す

0 始まりなら元の (r,c) を別の盤面の (c,N−1−r) に書き込み、元の向きを含む 4 通りを比較する。条件が包含なら対象のマスだけを検査し、回転と色変更の最小回数なら回転数に不一致数を加える。

**入出力**　N と N×N の文字盤 A, B を順に入力。A 全体の時計回り90度回転と1マスの書き換えを各1回とし、B にする最小操作数を求める。

計算量 O(N²)　メモリ O(N²)

**入力例**

```text
2
ab
cd
ca
db
```

**出力例**

```text
1
```

**関連問題**　[ABC298 B](https://atcoder.jp/contests/abc298/tasks/abc298_b) ・ [ABC404 B](https://atcoder.jp/contests/abc404/tasks/abc404_b)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<string> a(n), b(n);
    for (auto& row : a) cin >> row;
    for (auto& row : b) cin >> row;
    int ans = n*n;
    for (int t = 0; t < 4; ++t) {
        auto next = a;
        int cost = t;
        for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) {
            cost += a[i][j] != b[i][j];
            next[j][n-1-i] = a[i][j];
        }
        ans = min(ans, cost);
        a.swap(next);
    }
    cout << ans << '\n';
}
```

### 行と列の個数を集計して交点を補正

対象のマス数を行別・列別に持ち、L 字の三つ組なら各角で (行の個数−1)×(列の個数−1) を足す。行列の和が K になる場所を数える場合は個数別の行数と列数を掛け、対象がある交点だけ二重計上を補正する。

**入出力**　H W と o, . の盤面（H,W ≤ 3000）。o のマス3個で、角と同じ行・同じ列に各1個を置く L 字の個数を数える。

計算量 O(HW)　メモリ O(HW)

**入力例**

```text
2 3
ooo
o.o
```

**出力例**

```text
6
```

**関連問題**　[ABC330 D](https://atcoder.jp/contests/abc330/tasks/abc330_d) ・ [ABC023 C](https://atcoder.jp/contests/abc023/tasks/abc023_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int h, w;
    cin >> h >> w;
    vector<string> a(h);
    vector<int> row(h), col(w);
    for (int i = 0; i < h; ++i) {
        cin >> a[i];
        for (int j = 0; j < w; ++j) if (a[i][j] == 'o') {
            ++row[i];
            ++col[j];
        }
    }
    ll ans = 0;
    for (int i = 0; i < h; ++i)
        for (int j = 0; j < w; ++j)
            if (a[i][j] == 'o') ans += 1LL*(row[i]-1)*(col[j]-1);
    cout << ans << '\n';
}
```

## グリッドBFS

### スタートからゴールまでの最短手数を求める

出発点と目的地が1つずつ。壁を避けて上下左右に1マスずつ進み、到達できなければ −1 を返す。

**例**　上段が「.#.」、下段が「...」の盤面で (0, 0) から (1, 2) → 下・右・右の3手

計算量 O(HW)　メモリ O(HW)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int H, W, sh, sw, gh, gw;
    // 開始座標 (sh, sw) と目標座標 (gh, gw) はどちらも0始まり
    cin >> H >> W >> sh >> sw >> gh >> gw;
    vector<string> S(H);
    for(int h = 0;h < H;h++){
        cin >> S.at(h);
    }
    vector<vector<int>> dist(H, vector<int>(W, -1));
    queue<pair<int,int>> Q;
    if(S.at(sh).at(sw) != '#'){
        dist.at(sh).at(sw) = 0;
        Q.push({sh, sw});
    }
    vector<int> dh = {1,0,-1,0}, dw = {0,1,0,-1};
    while(!Q.empty()){
        int h = Q.front().first, w = Q.front().second;
        Q.pop();
        for(int k = 0;k < 4;k++){
            int nh = h+dh.at(k), nw = w+dw.at(k);
            if(nh < 0 || nh >= H || nw < 0 || nw >= W){
                continue;
            }
            if(S.at(nh).at(nw) == '#' || dist.at(nh).at(nw) != -1){
                continue;
            }
            dist.at(nh).at(nw) = dist.at(h).at(w)+1;
            Q.push({nh,nw});
        }
    }
    cout << dist.at(gh).at(gw) << endl;
    return 0;
}
```

### 各マスから最寄りのSまでの距離を求める

複数のSから上下左右に同時に広がるなら、全てのSを距離0でキューへ入れる。

**例**　上段 S.#、下段 ..S → 距離は上段 0 1 −1、下段 1 1 0

計算量 O(HW)　メモリ O(HW)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // H W、H行の盤面。Sは始点、.は空きマス、#は壁
    int H, W;
    cin >> H >> W;
    vector<string> S(H);
    vector<vector<int>> dist(H, vector<int>(W, -1));
    queue<pair<int,int>> Q;
    for(int h = 0;h < H;h++){
        cin >> S.at(h);
        for(int w = 0;w < W;w++){
            if(S.at(h).at(w) == 'S'){
                dist.at(h).at(w) = 0;
                Q.push({h, w});
            }
        }
    }
    vector<int> dh = {1,0,-1,0}, dw = {0,1,0,-1};
    while(!Q.empty()){
        auto [h, w] = Q.front();
        Q.pop();
        for(int k = 0;k < 4;k++){
            int nh = h+dh.at(k), nw = w+dw.at(k);
            if(nh < 0 || nh >= H || nw < 0 || nw >= W){
                continue;
            }
            if(S.at(nh).at(nw) == '#' || dist.at(nh).at(nw) != -1){
                continue;
            }
            dist.at(nh).at(nw) = dist.at(h).at(w)+1;
            Q.push({nh, nw});
        }
    }
    for(int h = 0;h < H;h++){
        for(int w = 0;w < W;w++){
            if(w > 0) cout << " ";
            cout << dist.at(h).at(w); // 壁と到達できないマスは-1
        }
        cout << endl;
    }
    return 0;
}
```

### 同じ記号へ飛べるワープを1回だけ展開する

記号ごとに移動先をまとめる。同じ費用で全候補へ行けるなら、その記号の最短距離が初めて確定したときに一覧を使い切る。

**入出力**　H W と盤面 H 行。S から G へ上下左右に 1 歩、または同じ英小文字に 1 回のワープで移れる。# は壁、. は空き。最小手数を出力。到達不能なら −1。

計算量 O(HW)　メモリ O(HW)

**入力例**

```text
3 5
Sa###
#####
##a.G
```

**出力例**

```text
4
```

**関連問題**　[ABC184 E](https://atcoder.jp/contests/abc184/tasks/abc184_e) ・ [ABC436 D](https://atcoder.jp/contests/abc436/tasks/abc436_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 巨大盤面で壁の直前に止まる移動を調べる

壁が少ない巨大盤面では行・列ごとに壁座標を整列し、直前と直後の壁を二分探索する。別の型で最大 K 歩まで途中停止できる場合、距離 d のマスから走査して、既知の距離が d 以下なら打ち切り、d+1 ならそのマスを飛ばして先を調べる。

**入出力**　H W N、開始位置と目標位置 sx sy gx gy、壁の座標 N 組（0 始まり、縦横は 10⁹ 以下）。一方向に滑り、壁の手前でのみ止まれる。盤面の端は壁とみなさない。最小手数を出力。到達不能なら −1。

計算量 O((N + 1) log(N + 2))　メモリ O(N + 1)

**入力例**

```text
6 7 2
1 1 4 4
1 5
5 4
```

**出力例**

```text
2
```

**関連問題**　[ABC241 F](https://atcoder.jp/contests/abc241/tasks/abc241_f) ・ [ABC170 F](https://atcoder.jp/contests/abc170/tasks/abc170_f) ・ [ABC273 D](https://atcoder.jp/contests/abc273/tasks/abc273_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 方向を状態に追加した最短路

ABC246 E では位置と直前の斜め方向を記録し、直進を 0、方向変更を 1 とする。開始地点から斜め隣への最初の移動は 1 手として数える。

**入出力**　H W、開始位置と目標位置 sx sy gx gy（0 始まり）、盤面 H 行。1 手で同じ斜め方向に好きな正の歩数だけ進める。# は壁、. は空き。最小手数を出力。到達不能なら −1。

計算量 O(HW)　メモリ O(HW)

**入力例**

```text
4 4
0 0 3 1
....
....
....
....
```

**出力例**

```text
2
```

**関連問題**　[ABC246 E](https://atcoder.jp/contests/abc246/tasks/abc246_e)（[解説](https://atcoder.jp/contests/abc246/editorial/3702)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 桁DP

### 各桁の積に上限がある整数を数える

上限との一致と先頭の 0 を区別して上位桁から決める。ABC336 E は桁和を先に固定して余りを管理する。ABC208 E は桁の積を持ち、いったん上限を超えても後で 0 を選ぶと積は 0 に戻る。

**入出力**　D 桁の正整数 N と K（N < 10¹⁸、0 ≤ K ≤ 10⁴）。1～N で各桁の積が K 以下の整数を数える。例えば 90 は途中で積が 9 になっても最後は 0 になる。

計算量 O(10D(K+1))　メモリ O(D + K)

**入力例**

```text
25 2
```

**出力例**

```text
7
```

**関連問題**　[ABC336 E](https://atcoder.jp/contests/abc336/tasks/abc336_e)（[解説](https://atcoder.jp/contests/abc336/editorial/9055)） ・ [ABC208 E](https://atcoder.jp/contests/abc208/tasks/abc208_e)（[解説](https://atcoder.jp/contests/abc208/editorial/2189)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 巨大な状態をまとめる桁DPの工夫

使った数字の個数、非ゼロの桁数、桁積など、次の遷移に必要な情報だけを残す。先頭ゼロと数の途中のゼロで扱いが異なる場合は開始済みフラグも持つ。

**入出力**　D 桁の上限 N と K（1 ≤ N < 10¹⁸、0 ≤ K ≤ D）。1～N で、0 以外の桁がちょうど K 個の整数を数える。

計算量 O(10D(K+1))　メモリ O(D + K)

**入力例**

```text
100 1
```

**出力例**

```text
19
```

**関連問題**　[ABC154 E](https://atcoder.jp/contests/abc154/tasks/abc154_e) ・ [ABC194 F](https://atcoder.jp/contests/abc194/tasks/abc194_f) ・ [ABC208 E](https://atcoder.jp/contests/abc208/tasks/abc208_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## ゲームの勝敗と得点

### 交互に手番が来るゲームの勝敗・得点差DP

自分から見た得点差は「今得る点 − 次の手番の得点差」の最大値。差が0なら引き分け。閉路があり同じ局面に戻れる場合は、後退解析などを検討する。

**入出力**　H W と半角の + と - で作った盤面（1 ≤ H,W ≤ 2000）。左上から交互に右か下へ 1 マス動かし、移動先に応じて手番の人に +1 点か −1 点。右下で終了し、最善時の先手得点−後手得点を出す。

計算量 O(HW)　メモリ O(HW)

**入力例**

```text
2 3
+-+
++-
```

**出力例**

```text
-1
```

**関連問題**　[ABC201 D](https://atcoder.jp/contests/abc201/tasks/abc201_d) ・ [ABC195 E](https://atcoder.jp/contests/abc195/tasks/abc195_e) ・ [ABC025 C](https://atcoder.jp/contests/abc025/tasks/abc025_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 閉路を含むゲームの後退解析

行き先のない状態を負けとし、負けに進める状態を勝ち、全ての行き先が勝ちの状態を負けとする。無限に続けば引き分けとするルールなら、最後まで未確定の状態が引き分け。

**入出力**　N M と M 本の有向辺 u v（頂点 0～N−1、N,M ≤ 2×10⁵）。二人が交互に 1 辺進め、動けなければ負け。無限に続けば引き分け。開始頂点の番号順に、先手の勝ちを W、負けを L、引き分けを D として連結して出す。

計算量 O(N + M)　メモリ O(N + M)

**入力例**

```text
5 4
0 1
1 2
3 4
4 3
```

**出力例**

```text
LWLDD
```

**関連問題**　[ABC209 E](https://atcoder.jp/contests/abc209/tasks/abc209_e) ・ [ABC261 Ex](https://atcoder.jp/contests/abc261/tasks/abc261_h)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### Grundy 数とゲームの直和

有限の公平ゲームで、次に移れる状態の Grundy 数にない最小の非負整数を求める。独立な複数のゲームを通常ルールで遊ぶ場合は XOR で勝敗を判定する。

**入出力**　N と正整数を N 個（N と最大値 M は 10⁵ 以下）。交互に一つを真に小さい正の約数へ置換する。動けない側が負け。先手勝ちなら First、後手勝ちなら Second と出す。

計算量 O(N + M log M)　メモリ O(N + M log M)

**入力例**

```text
3
4 6 3
```

**出力例**

```text
First
```

**関連問題**　[ABC368 F](https://atcoder.jp/contests/abc368/tasks/abc368_f)（[解説](https://atcoder.jp/contests/abc368/editorial/10781)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 合同式と中国剰余定理

### 一次合同方程式と中国剰余定理

ABC186 E は最大公約数で可解性を確認し、約分後に逆元を使って目標に着く最小回数を求める。ABC193 E は二周期で同時に活動する時刻を ACL の crt で求める。

**入出力**　N S K M R（1 ≤ N,K,M ≤ 10⁹、0 ≤ S < N、0 ≤ R < M）。S+Kx が N の倍数で、かつ x を M で割ると R 余る最小の非負整数 x を出す。解なしは −1。

計算量 O(log N + log M)　メモリ O(1)

**入力例**

```text
10 4 4 3 2
```

**出力例**

```text
14
```

**関連問題**　[ABC186 E](https://atcoder.jp/contests/abc186/tasks/abc186_e)（[解説](https://atcoder.jp/contests/abc186/editorial/401)） ・ [ABC193 E](https://atcoder.jp/contests/abc193/tasks/abc193_e)（[解説](https://atcoder.jp/contests/abc193/editorial/812)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 答えに対する二分探索

### 条件を満たす最小値を探す

値を大きくすると、ある境界から先はすべて条件を満たす。ここでは x² ≥ K となる最小の非負整数を探す。

**例**　K=20 → 4² < 20 ≤ 5² なので最小値は5

計算量 O(log K)　メモリ O(1)

⚠︎ この実装は 1 ≤ K ≤ 10¹⁸。条件を変えるときは ok と ng の初期値も確認する。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 入力: K (1 <= K <= 10^18)
// 出力: x*x >= K となる最小の非負整数x
int main(){
    long long K;
    cin >> K;
    long long ng = 0;
    long long ok = K;
    while(ok-ng > 1){
        long long mid = ng + (ok-ng)/2;
        long long required = K/mid + (K % mid != 0);
        if(mid >= required){
            ok = mid;
        }
        else{
            ng = mid;
        }
    }
    cout << ok << endl;
}
```

### 条件を満たす最大の長さを求める

短くしても条件を満たすなら、長さの上限を探す。N本の丸太から同じ長さの棒をK本以上作れる範囲で、長さを最大化する。

**例**　丸太が [8, 5, 4] で4本必要 → 長さ4なら4本、長さ5では2本なので最大4

計算量 O(N log(L+2))　メモリ O(N)

⚠︎ NとKは1以上。長さは正の整数で、丸太の最大長Lは10¹⁸以下。K本作れない場合は0を返す。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    long long K;
    cin >> N >> K;
    vector<long long> A(N);
    for(int i = 0;i < N;i++){
        cin >> A.at(i);
    }
    long long ok = 0; // 正の長さで作れないときの答え
    long long ng = *max_element(A.begin(), A.end()) + 1;
    while(ng-ok > 1){
        long long mid = ok + (ng-ok)/2;
        long long remaining = K;
        for(long long a : A){
            remaining -= a/mid;
            if(remaining <= 0) break; // 必要な本数に達した
        }
        if(remaining <= 0){
            ok = mid;
        }
        else{
            ng = mid;
        }
    }
    cout << ok << endl;
    return 0;
}
```

### K 番目の距離を二分探索

半径 d を決め、ソート列の区間内に K 個以上含まれるかを上下の境界探索で判定する。条件を初めて満たす d が答え。

**入出力**　N Q、N 個の座標、Q 組の基準点 b と順位 k（1〜N）。座標は ±10⁹ 以内。各 b から k 番目に近い距離を出力。V＝探索幅 2×10⁹＋1。

計算量 O(N log N + Q log N log V)　メモリ O(N)

**入力例**

```text
5 2
-3 2 2 8 12
2 2
4 3
```

**出力例**

```text
0
4
```

**関連問題**　[ABC364 D](https://atcoder.jp/contests/abc364/tasks/abc364_d)（[解説](https://atcoder.jp/contests/abc364/editorial/10549)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, q;
    cin >> n >> q;
    vector<ll> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    while (q--) {
        ll b, k;
        cin >> b >> k;
        ll ng = -1, ok = 2000000000;
        while (ok - ng > 1) {
            ll d = (ok + ng) / 2;
            auto l = lower_bound(a.begin(), a.end(), b - d);
            auto r = upper_bound(a.begin(), a.end(), b + d);
            if (r - l >= k) ok = d;
            else ng = d;
        }
        cout << ok << '\n';
    }
}
```

### 平均・濃度を二分探索できる和に変換する

平均が x 以上かは、各項から x を引いた和の符号で判定できる。重み付きなら重み×（値−x）を使う。ちょうど K 個を選ぶときは、この値が大きい順に K 個足して 0 以上になるか調べる。

**入出力**　N K（1 ≤ K ≤ N）、各試料の正の重さと濃度（0〜100）。ちょうど K 個混ぜた最大濃度を小数点以下8桁で表示。浮動小数点による近似。

計算量 O(80 N log N)　メモリ O(N)

**入力例**

```text
3 2
10 40
10 80
20 20
```

**出力例**

```text
60.00000000
```

**関連問題**　[ABC034 D](https://atcoder.jp/contests/abc034/tasks/abc034_d) ・ [ABC236 E](https://atcoder.jp/contests/abc236/tasks/abc236_e) ・ [ABC488 E](https://atcoder.jp/contests/abc488/tasks/abc488_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, k;
    cin >> n >> k;
    vector<long double> w(n), p(n), score(n);
    for (int i = 0; i < n; ++i) cin >> w[i] >> p[i];
    long double lo = 0, hi = 100;
    for (int step = 0; step < 80; ++step) {
        long double mid = (lo + hi) / 2;
        for (int i = 0; i < n; ++i) score[i] = w[i] * (p[i] - mid);
        sort(score.rbegin(), score.rend());
        if (accumulate(score.begin(), score.begin()+k, 0.0L) >= 0) lo = mid;
        else hi = mid;
    }
    cout << fixed << setprecision(8) << lo << '\n';
}
```

### 予算から上限を探す二分探索

費用が候補値に対して単調に増加または横ばいなら、予算以下の最大値を探す。ABC365 C では全額を補助できるなら上限なしと判定し、ABC146 C では最小の整数も買えないときに 0 を返す。

**入出力**　N 予算 M、各人の希望額 A。N は 1〜2×10⁵、金額は非負、V＝最大希望額 ≤ 10⁹。総支給額が予算内に収まる最大の上限を出力。全額支給できれば infinite。

計算量 O(N log(V+1))　メモリ O(N)

**入力例**

```text
4 11
2 3 9 7
```

**出力例**

```text
3
```

**関連問題**　[ABC365 C](https://atcoder.jp/contests/abc365/tasks/abc365_c) ・ [ABC146 C](https://atcoder.jp/contests/abc146/tasks/abc146_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    ll m;
    cin >> n >> m;
    vector<ll> a(n);
    for (auto& x : a) cin >> x;
    if (accumulate(a.begin(), a.end(), 0LL) <= m) {
        cout << "infinite\n";
        return 0;
    }
    ll ok = 0, ng = *max_element(a.begin(), a.end());
    while (ng - ok > 1) {
        ll mid = (ok + ng) / 2, cost = 0;
        for (ll x : a) cost += min(x, mid);
        if (cost <= m) ok = mid;
        else ng = mid;
    }
    cout << ok << '\n';
}
```

### 切り分けや完了時刻の判定を整数で書く

長さaを各片x以下にする切断数は正整数なら(a−1)/xの切り捨て。締切型は上限から各仕事の期限を逆算し、整列して間に合うか判定する。

**入出力**　N K と N 本の長さ（正整数、最大 V ≤ 10⁹）。N ≤ 2×10⁵、K ≥ 0。合計 K 回まで整数位置で切り、最長の片を最小化する。

計算量 O(N log(V+1))　メモリ O(N)

**入力例**

```text
3 3
8 5 3
```

**出力例**

```text
3
```

**関連問題**　[ABC174 E](https://atcoder.jp/contests/abc174/tasks/abc174_e) ・ [ABC023 D](https://atcoder.jp/contests/abc023/tasks/abc023_d) ・ [ABC063 D](https://atcoder.jp/contests/abc063/tasks/arc075_b)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    ll k;
    cin >> n >> k;
    vector<ll> a(n);
    for (ll& x : a) cin >> x;
    ll ng = 0, ok = *max_element(a.begin(), a.end());
    while (ok-ng > 1) {
        ll mid = (ok+ng)/2, cuts = 0;
        for (ll x : a) cuts += (x-1)/mid;
        if (cuts <= k) ok = mid;
        else ng = mid;
    }
    cout << ok << '\n';
}
```

### ペア和の K 番目と上位 K 個の総和を求める

ペア和が閾値以上になる組数を数え、K 組以上残る最大の閾値を二分探索する。同点で余分に入った分を総和から引く。積に応用する場合、負数で割ると不等号が反転し、0 は別に扱う。

**入出力**　N K と N 個の非負整数（各値 ≤ 10⁶、1 ≤ N ≤ 2×10⁵）。同じ添字も許す N² 個の順序付きペア和から K 番目の値と上位 K 個の和を出力。1 ≤ K ≤ N²、V はペア和の範囲の幅＋1。

計算量 O(N log N + N log V)　メモリ O(N)

**入力例**

```text
3 4
1 3 3
```

**出力例**

```text
6 24
```

**関連問題**　[ABC155 D](https://atcoder.jp/contests/abc155/tasks/abc155_d) ・ [ABC149 E](https://atcoder.jp/contests/abc149/tasks/abc149_e) ・ [ABC294 F](https://atcoder.jp/contests/abc294/tasks/abc294_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    ll k;
    cin >> n >> k;
    vector<ll> a(n), s(n+1);
    for (ll& x : a) cin >> x;
    sort(a.begin(), a.end());
    for (int i = 0; i < n; ++i) s[i+1] = s[i]+a[i];
    auto collect = [&](ll threshold) {
        ll count = 0, total = 0;
        int j = n;
        for (ll x : a) {
            while (j > 0 && x + a[j-1] >= threshold) --j;
            count += n-j;
            total += x*(n-j) + s[n]-s[j];
        }
        return pair{count, total};
    };
    ll ok = 0, ng = 2*a.back()+1;
    while (ng-ok > 1) {
        ll mid = (ok+ng)/2;
        if (collect(mid).first >= k) ok = mid;
        else ng = mid;
    }
    auto [count, total] = collect(ok);
    cout << ok << ' ' << total - (count-k)*ok << '\n';
}
```

## 再帰全探索

### 再帰全探索で重複を減らす

最初の空きマスや最初の未使用者を固定し、置くタイルや組にする相手だけを試す。探索から戻るたびに使用状態を復元する。

**入出力**　偶数 N（2〜16）と、i < j の順に並ぶペア得点（非負の int）。全員を2人ずつ組ませたときの XOR の最大値を出力。(N−1)!! は N−1, N−3, …, 1 の積。

計算量 O(N × (N−1)!!)　メモリ O(N²)

**入力例**

```text
4
1 2 3
4 5
6
```

**出力例**

```text
7
```

**関連問題**　[ABC345 D](https://atcoder.jp/contests/abc345/tasks/abc345_d)（[解説](https://atcoder.jp/contests/abc345/editorial/9579)） ・ [ABC236 D](https://atcoder.jp/contests/abc236/tasks/abc236_d)（[解説](https://atcoder.jp/contests/abc236/editorial/3285)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector a(n, vector<int>(n));
    for (int i = 0; i < n; ++i)
        for (int j = i+1; j < n; ++j) cin >> a[i][j];
    vector<bool> used(n);
    int ans = 0;
    auto dfs = [&](auto& self, int score) -> void {
        int i = 0;
        while (i < n && used[i]) ++i;
        if (i == n) {
            ans = max(ans, score);
            return;
        }
        used[i] = true;
        for (int j = i+1; j < n; ++j) if (!used[j]) {
            used[j] = true;
            self(self, score ^ a[i][j]);
            used[j] = false;
        }
        used[i] = false;
    };
    dfs(dfs, 0);
    cout << ans << '\n';
}
```

## 最小全域木（Kruskal法）

### 最小全域木を作るKruskal法

費用の小さい順に、異なる成分を結ぶ辺だけを採用する。空港や港の利用が任意なら、使う交通手段の組合せごとに対応する仮想頂点を加えて最小費用を比較する。

**入出力**　N M と無向辺 u v w が M 本。頂点は 0 始まり、費用は 0〜10⁹。全頂点をつなぐ最小費用を出力。不可能なら −1。

計算量 O(N + M log(M + 1))　メモリ O(N + M)

**入力例**

```text
4 5
0 1 2
0 2 1
1 2 4
1 3 3
2 3 8
```

**出力例**

```text
6
```

**関連問題**　[ABC218 E](https://atcoder.jp/contests/abc218/tasks/abc218_e) ・ [ABC270 F](https://atcoder.jp/contests/abc270/tasks/abc270_f) ・ [ABC065 D](https://atcoder.jp/contests/abc065/tasks/arc076_b)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 最小全域木と経路上の最大辺（オンライン別解）

辺の重みが全て異なる ABC235 E の別解。最小全域木に候補辺を足すとき、既存の経路の最大辺より候補が軽ければ採用される。ダブリング表に最大重みを併記する。

**入出力**　N M Q と連結無向グラフの辺 u v w が M 本、候補辺 u v w が Q 本。頂点は 0 始まり、重みは 1〜10⁹ で全て異なる。各候補を単独で追加したとき最小全域木に含まれるか Yes / No で出力。

計算量 O(M log(M + 1) + (N + Q) log(N + 1))　メモリ O(M + N log(N + 1))

**入力例**

```text
4 4 3
0 1 3
1 2 7
0 2 8
2 3 1
0 3 5
1 3 9
0 1 2
```

**出力例**

```text
Yes
No
Yes
```

**関連問題**　[ABC235 E](https://atcoder.jp/contests/abc235/tasks/abc235_e)（[解説](https://atcoder.jp/contests/abc235/editorial/3258)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 最大流・最小カット

### 最大流と頂点分割

行・駒・列の選択を経路で表し、駒を入出力二頂点に分けて容量 1 の辺でつなぐ。行・列・駒を各一度だけ使う配置を最大化する。

**入出力**　H W N と駒ごとの長方形 a b c d が N 個。行 [a,c)、列 [b,d) に置ける（0 始まり）。同じ行・列に 2 個以上置かず、各駒を高々 1 個使って置ける最大個数を出力。

計算量 O(E √E)（E は構築後の辺数）　メモリ O(H + W + E)

**入力例**

```text
3 3 3
0 0 1 2
0 1 1 3
1 2 3 3
```

**出力例**

```text
2
```

**関連問題**　[ABC205 F](https://atcoder.jp/contests/abc205/tasks/abc205_f)（[解説](https://atcoder.jp/contests/abc205/editorial/2057)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 二部マッチングと最小頂点被覆

条件を満たすペアを重複なしで最大化するなら、左右に分けて容量1の辺でつなぐ。縦区間か横区間のどちらかを選ぶ問題では最小頂点被覆に置き換えられる。

**入出力**　左右の頂点数 L R、辺数 M と M 組の左 u・右 v（各 0 始まり）。最大マッチング数の後に、全ての辺を覆う最少個の頂点を L または R と番号で出力。解が複数なら一例。

計算量 O((L + R + M) √(L + R))　メモリ O(L + R + M)

**入力例**

```text
3 2 3
0 0
1 0
2 1
```

**出力例**

```text
2
L 2
R 0
```

**関連問題**　[ABC091 C](https://atcoder.jp/contests/abc091/tasks/arc092_a) ・ [ABC274 G](https://atcoder.jp/contests/abc274/tasks/abc274_g)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 選ぶ利益と前提条件を最小カットで表す

採用した項目を始点側に置く。正の利益は始点→項目、費用は項目→終点の容量にする。u を選ぶと v が必要なら u→v に全利益・費用の絶対値の総和を超える容量を置く。正の利益の合計から最小カットを引く。

**入出力**　N M、各項目の純利益 N 個（負なら費用）、前提 u v が M 組。項目 u を選べば v も必須（0 始まり）。何も選ばなくてもよいときの最大純利益を出力。利益の絶対値の総和は 10¹⁸ 以下。

計算量 O(N²(N + M))　メモリ O(N + M)

**入力例**

```text
4 2
8 -5 3 -8
0 1
2 3
```

**出力例**

```text
3
```

**関連問題**　[ABC326 G](https://atcoder.jp/contests/abc326/tasks/abc326_g) ・ [ABC259 G](https://atcoder.jp/contests/abc259/tasks/abc259_g) ・ [ABC225 G](https://atcoder.jp/contests/abc225/tasks/abc225_g)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 最長増加部分列（二重ループ）

### 各位置を末尾にした増加列の長さを調べる

N が小さく、各位置で終わる長さも使いたい。手前にある小さい値をすべて試し、最後に最大長を出力する。

**例**　[3, 1, 2, 5] → 各位置では [1, 1, 2, 3]、最大長は3

計算量 O(N²)　メモリ O(N)

⚠︎ 同じ値を続けて選ぶことはできない

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;

    vector<int> A(N);
    for(int i = 0;i < N;i++){
        cin >> A.at(i);
    }
    vector<int> dp(N, 1);
    int ans = 0;
    for(int i = 0;i < N;i++){
        for(int j = 0;j < i;j++){
            if(A.at(j) < A.at(i)){
                dp.at(i) = max(dp.at(i), dp.at(j)+1);
            }
        }
        ans = max(ans, dp.at(i));
    }
    cout << ans << endl;
    return 0;
}
```

## 最長増加部分列（二分探索）

### 同じ値を許さずに最大長を求める

前の値より大きいものだけ選べる。lower_bound で今の値以上の最初の位置を更新する。

**例**　[3, 1, 2, 5] → [1, 2, 5] で長さ3

計算量 O(N log N)　メモリ O(N)

⚠︎ 同じ値を続けて選ぶことはできない。tailの中身は、実際に選べる並びとは限らない。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;

    vector<int> tail;
    for(int i = 0;i < N;i++){
        int x;
        cin >> x;
        auto it = lower_bound(tail.begin(), tail.end(), x);
        if(it == tail.end()){
            tail.push_back(x);
        }else{
            *it = x;
        }
    }
    cout << tail.size() << endl;
    return 0;
}
```

### 同じ値も許して部分列の最大長を求める

前の値以上なら選べる最長非減少部分列では、upper_bound で今の値より大きい最初の位置を探す。

**例**　[3, 1, 2, 2, 5] → [1, 2, 2, 5] で長さ4。同じ値を許さない場合は長さ3

計算量 O(N log N)　メモリ O(N)

⚠︎ tailの中身は、実際に選べる並びとは限らない。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    vector<int> tail;
    for(int i = 0;i < N;i++){
        int x;
        cin >> x;
        auto it = upper_bound(tail.begin(), tail.end(), x);
        if(it == tail.end()){
            tail.push_back(x);
        }
        else{
            *it = x;
        }
    }
    cout << tail.size() << endl;
    return 0;
}
```

### 二つの値が両方増える最長列を求める

第1キーを昇順、同値なら第2キーを降順に並べる。第2キーの狭義LISを取ると、第1キーが同じものを二重に選ばない。

**入出力**　N と N 個の整数の組。並べ替えて両方の値が狭義に増えるように選べる最大個数を出力。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
5
1 1
1 2
2 3
3 4
2 2
```

**出力例**

```text
3
```

**関連問題**　[ABC038 D](https://atcoder.jp/contests/abc038/tasks/abc038_d) ・ [ABC439 E](https://atcoder.jp/contests/abc439/tasks/abc439_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<pair<ll,ll>> a(n);
    for (auto& [x,y] : a) cin >> x >> y;
    sort(a.begin(), a.end(), [](auto p, auto q) {
        if (p.first != q.first) return p.first < q.first;
        return p.second > q.second;
    });
    vector<ll> tail;
    for (auto [x,y] : a) {
        auto it = lower_bound(tail.begin(), tail.end(), y);
        if (it == tail.end()) tail.push_back(y);
        else *it = y;
    }
    cout << tail.size() << '\n';
}
```

### LISを木の各頂点で求める・採用可能な要素を探す

木の各頂点への LIS は DFS から戻る時に上書きを元に戻す。配列である要素を採用できるかは、その要素で終わる LIS とその要素から始まる LIS の長さの和から1を引き、全体の LIS 長と一致するかで判定する。

**入出力**　N と各頂点の値、木の N−1 辺 u v（頂点 0～N−1、N ≤ 2×10⁵、|値| ≤ 10⁹）。根 0 から各頂点までの狭義 LIS 長を出す。次に 0 から N−1 へのパスで、いずれかの LIS に入れる頂点をパス順に出す。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
5
1 5 2 7 3
0 1
1 2
1 3
2 4
```

**出力例**

```text
1 2 2 3 3
0 2 4
```

**関連問題**　[ABC165 F](https://atcoder.jp/contests/abc165/tasks/abc165_f) ・ [ABC354 F](https://atcoder.jp/contests/abc354/tasks/abc354_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 値の差に条件がある最長部分列

隣り合う採用値の差がK以下なら、末尾の値ごとの最長の長さを持ち、次の値の前後Kの区間最大に1を足す。通常のLISの配列だけでは候補が消えてしまう。

**入出力**　N K M と N 個の値（1 ≤ N,M ≤ 5×10⁵、0 ≤ K ≤ M、値は 0～M）。隣り合う値の差の絶対値が K 以下になる最長部分列の長さを出す。

計算量 O(M + N log M)　メモリ O(M)

**入力例**

```text
6 2 10
1 4 3 6 5 8
```

**出力例**

```text
3
```

**関連問題**　[ABC339 E](https://atcoder.jp/contests/abc339/tasks/abc339_e)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 座標圧縮

### 各値を0始まりの順位にする

値の範囲が広くても、大小と一致だけが必要なら、重複を除いた昇順の配列で位置を調べる。

**例**　[100, 5, 100, 20] → [2, 0, 2, 1]。同じ値は同じ順位

計算量 O(N log N)　メモリ O(N)

⚠︎ 圧縮後の番号の差は、元の値の差にはならない

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    vector<long long> A(N);
    for(int i = 0;i < N;i++){
        cin >> A.at(i);
    }
    vector<long long> B = A;
    sort(B.begin(), B.end());
    B.erase(unique(B.begin(), B.end()), B.end());
    for(int i = 0;i < N;i++){
        int p = lower_bound(B.begin(), B.end(), A.at(i)) - B.begin();
        cout << p << endl;
    }
    return 0;
}
```

## 左右からの累積集計

### 左右の累積集計で1要素を除いた答えを出す

左区間と右区間のGCDを別々に前計算する。空の区間のGCDを0とすれば先頭・末尾を除く場合も同じ式で処理できる。 最大値でも同じ考え方を使える。

**入出力**　N と N 個の正整数 A（2 ≤ N ≤ 2×10⁵、A[i] ≤ 10⁹）。ちょうど一つ取り除いた残りの最大公約数の最大値を出す。

計算量 O(N log Amax)　メモリ O(N)

**入力例**

```text
4
12 18 7 30
```

**出力例**

```text
6
```

**関連問題**　[ABC125 C](https://atcoder.jp/contests/abc125/tasks/abc125_c) ・ [ABC134 C](https://atcoder.jp/contests/abc134/tasks/abc134_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 十進文字列と剰余

### 剰余だけで巨大な十進数を処理する

次の数字dを読むときは余りrを(10r+d) mod Mに変える。同じ数字を繰り返し付ける場合、余りが再訪した時点で周期が分かる。

**入出力**　M と数字 d（1 ≤ M ≤ 10⁷、1 ≤ d ≤ 9）。d だけを並べた正整数が初めて M で割り切れる桁数を出す。存在しなければ −1。

計算量 O(M)　メモリ O(1)

**入力例**

```text
13 7
```

**出力例**

```text
6
```

**関連問題**　[ABC174 C](https://atcoder.jp/contests/abc174/tasks/abc174_c) ・ [ABC135 D](https://atcoder.jp/contests/abc135/tasks/abc135_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 部分文字列の割り切れ方を後ろから数える

10と法が互いに素なら、末尾から作る剰余の同値ペアに変換できる。法が2や5の場合は末尾の桁が決めるので分けて扱う。

**入出力**　素数 P と長さ N の数字列 S（P ≤ 10⁶、N ≤ 2×10⁵）。数として P で割り切れる空でない連続部分文字列を数える。先頭の 0 も許す。

計算量 O(N + P)　メモリ O(N + P)

**入力例**

```text
3 1203
```

**出力例**

```text
6
```

**関連問題**　[ABC164 D](https://atcoder.jp/contests/abc164/tasks/abc164_d) ・ [ABC158 E](https://atcoder.jp/contests/abc158/tasks/abc158_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## しゃくとり法

### 和がK以下の区間を数える

長さは自由で、求めるのは個数。左端を固定し、右端を限界まで伸ばすと、条件を満たす長さは 1 から r−l まで。

**例**　[2, 1, 3]、K=3 → 1要素の3区間と [2, 1] の計4区間

計算量 O(N)　メモリ O(N)

⚠︎ 配列の各要素と K は0以上。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    long long K;
    cin >> N >> K;
    vector<long long> A(N);
    for(int i = 0;i < N;i++){
        cin >> A.at(i);
    }
    int r = 0;
    long long sum = 0, ans = 0;
    for(int l = 0;l < N;l++){
        while(r < N && A.at(r) <= K - sum){
            sum += A.at(r);
            r++;
        }
        ans += r-l;
        if(r == l){
            r++;
        }
        else{
            sum -= A.at(l);
        }
    }
    cout << ans << endl;
    return 0;
}
```

### 和がK以下の最長区間を求める

予算内でできるだけ長く取りたい。右端を伸ばし、上限を超えたら左端を進め、残った長さの最大値を取る。

**例**　[2, 1, 3]、K=3 → [2, 1] が最長で長さ2

計算量 O(N)　メモリ O(N)

⚠︎ 各要素と K は0以上。条件を満たす空でない区間がなければ0。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    long long K;
    cin >> N >> K;
    vector<long long> A(N);
    int l = 0, ans = 0;
    __int128 sum = 0; // 左端を縮める前の和が long long を超える場合に備える
    for(int r = 0;r < N;r++){
        cin >> A.at(r);
        sum += A.at(r);
        while(sum > K){
            sum -= A.at(l++);
        }
        ans = max(ans, r+1-l);
    }
    cout << ans << endl;
    return 0;
}
```

### 和がK以上の最短区間を求める

目標に届く最短の長さが欲しい。和が K 以上の間は長さを記録してから左端を進め、どこまで縮むか試す。

**例**　[2, 1, 3]、K=4 → [1, 3] が最短で長さ2

計算量 O(N)　メモリ O(N)

⚠︎ 各要素は0以上、K は正。目標に届かなければ −1。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    long long K;
    cin >> N >> K;
    vector<long long> A(N);
    int l = 0, ans = N+1;
    __int128 sum = 0; // 左端を縮める前の和が long long を超える場合に備える
    for(int r = 0;r < N;r++){
        cin >> A.at(r);
        sum += A.at(r);
        while(sum >= K){
            ans = min(ans, r+1-l);
            sum -= A.at(l++);
        }
    }
    cout << (ans == N+1 ? -1 : ans) << endl;
    return 0;
}
```

### 変更回数や重複を制限した区間をしゃくとりで探す

変更回数や値の重複に制約があるとき、右端を進めて違反したら左端を進めて解消する。直前の出現位置や順序集合を持つと窓の検査を短縮できる。この例では窓内の . の数を K 以下に保つ。

**入出力**　X と . だけの長さ N の文字列 S と K を読む。最大 K 個の . を X に変えた場合の、最長の連続する X の個数を出力。0 ≤ K ≤ N ≤ 2×10⁵。

計算量 O(N)　メモリ O(N)

**入力例**

```text
XX..X.XXX 1
```

**出力例**

```text
5
```

**関連問題**　[ABC229 D](https://atcoder.jp/contests/abc229/tasks/abc229_d) ・ [ABC017 D](https://atcoder.jp/contests/abc017/tasks/abc017_4) ・ [ABC444 E](https://atcoder.jp/contests/abc444/tasks/abc444_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 同じ値のペアが連続する区間で左端を飛ばす

値 x を追加するとき、左端を現在の左端と x の前回位置の直後のうち遅い方にする。ABC381 D では先頭の偶奇を分け、隣接する同値 2 個を 1 組として扱い、不揃いの組で区間を切る。

**入出力**　N と各値が 1〜N の整数列を読む。先頭から 2 個ずつ組にして各組の値が同じで、組どうしの値が異なる偶数長の連続区間の最長の長さを出力。なければ 0。N ≤ 2×10⁵。

計算量 O(N)　メモリ O(N)

**入力例**

```text
11
4 1 1 2 2 1 1 3 3 4 4
```

**出力例**

```text
8
```

**関連問題**　[ABC381 D](https://atcoder.jp/contests/abc381/tasks/abc381_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 積の上限を守るしゃくとり法

0 があれば列全体を選べる。全要素が正なら、x > K の場合は窓を空にして次へ進む。それ以外は積が K / x 以下になるまで左端の値で割って進めてから、x を掛ける。

**入出力**　N K と N 個の非負整数を読み、積が K 以下の空でない連続区間の最長の長さを出力。該当なしは 0。N ≤ 2×10⁵、0 ≤ K ≤ 10¹⁸、各値は 10⁹ 以下。

計算量 O(N)　メモリ O(N)

**入力例**

```text
6 12
2 3 2 1 4 7
```

**出力例**

```text
4
```

**関連問題**　[ABC032 C](https://atcoder.jp/contests/abc032/tasks/abc032_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## 主客転倒・寄与の数え上げ

### 各値が区間やペアの総和に寄与する回数を数える

ABC371 E は直前に同じ値が出た位置から、その要素が区間内で初出になる範囲を数える。ABC353 D は連結する相手の桁数に応じて左の数に掛かる倍率を集計する。

**入出力**　N と長さ N の列 A（1 ≤ A[i] ≤ N ≤ 2×10⁵）。各連続区間内の異なる値の個数を全区間について合計する。

計算量 O(N)　メモリ O(N)

**入力例**

```text
4
1 2 1 3
```

**出力例**

```text
18
```

**関連問題**　[ABC371 E](https://atcoder.jp/contests/abc371/tasks/abc371_e)（[解説](https://atcoder.jp/contests/abc371/editorial/10933)） ・ [ABC353 D](https://atcoder.jp/contests/abc353/tasks/abc353_d)（[解説](https://atcoder.jp/contests/abc353/editorial/9958)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 一つの要素・一つの辺が何通りに入るか数える

固定長の窓なら各要素を含む開始位置の個数を掛けて足す。木のパス上の最大辺の総和は、重みの小さい順に辺を追加し、両成分の人数の積に辺の重みを掛けて足す。

**入出力**　頂点数 N と木の辺 N−1 本を u v w で与える（頂点 1～N、N ≤ 2×10⁵、重み 0～10⁶）。異なる 2 頂点の全ペアで、パス上の最大の辺重みを合計する。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
1 2 3
2 3 1
2 4 5
```

**出力例**

```text
22
```

**関連問題**　[ABC037 C](https://atcoder.jp/contests/abc037/tasks/abc037_c) ・ [ABC214 D](https://atcoder.jp/contests/abc214/tasks/abc214_d)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 出現位置・回数と種類数の管理

### 同じ値を一括置換して合計を直す

値 b をすべて c に変えるとき、合計に (c−b)×頻度[b] を足し、b の個数を c に移す。b = c の場合は何もせず、掛け算の前に 64 ビット整数へ変換する。

**入出力**　N、配列 A、Q、Q 組の b c を読む。b をすべて c に置き換えるたびに新しい総和を出力。N, Q ≤ 2×10⁵、配列と置換に使う値は 0〜V（V = 10⁵）。

計算量 O(N + Q + V)　メモリ O(V)

**入力例**

```text
4
1 2 1 3
3
1 2
2 2
2 5
```

**出力例**

```text
9
9
18
```

**関連問題**　[ABC171 D](https://atcoder.jp/contests/abc171/tasks/abc171_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 窓や得点表の種類数を差分更新

対象に入る値の頻度を増やし、外れる値の頻度が 0 になったら map から消す。正の頻度だけを残せば、固定長の窓をずらす場合も得点を更新する場合も map.size() が種類数になる。

**入出力**　N K と N 個の整数を読み、長さ K の連続区間ごとに異なる値の個数を左から順に出力。1 ≤ K ≤ N ≤ 2×10⁵、各値の絶対値は 10⁹ 以下。

計算量 O(N log(K + 1))　メモリ O(K)

**入力例**

```text
6 3
1 2 1 3 3 3
```

**出力例**

```text
2
3
2
1
```

**関連問題**　[ABC210 C](https://atcoder.jp/contests/abc210/tasks/abc210_c) ・ [ABC343 D](https://atcoder.jp/contests/abc343/tasks/abc343_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 分割位置を動かして左右の種類数を更新

全要素を右の頻度表に入れ、1 個ずつ左へ移すたびに出現回数が 0 と 1 の間で変わった種類だけ数え直す。左右が空でない位置で、種類数の和や両方にある種類数を比較する。

**入出力**　N と N 個の整数を読む。左右が空にならないよう 2 分割し、左右の種類数の和の最大値、両側にある種類数の最大値をこの順に出力。2 ≤ N ≤ 2×10⁵、|値| ≤ 10⁹。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
6
1 2 2 3 1 4
```

**出力例**

```text
6 2
```

**関連問題**　[ABC397 C](https://atcoder.jp/contests/abc397/tasks/abc397_c) ・ [ABC098 B](https://atcoder.jp/contests/abc098/tasks/abc098_b)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 更新付き mex

長さ N なら答えは 0〜N に収まる。各値の出現回数と欠けている値の集合を持ち、更新で回数が 0 と 1 の間を動いたときだけ集合を直す。

**入出力**　N Q、非負整数列 A、Q 組の i x を読む。0 始まりで A[i] を x に変更した後、配列にない最小の非負整数を出力。N, Q ≤ 2×10⁵、値は 10⁹ 以下。

計算量 O((N + Q) log N)　メモリ O(N)

**入力例**

```text
4 4
0 1 1 3
1 2
2 6
0 6
3 0
```

**出力例**

```text
4
1
0
1
```

**関連問題**　[ABC330 E](https://atcoder.jp/contests/abc330/tasks/abc330_e)（[解説](https://atcoder.jp/contests/abc330/editorial/7752)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 最大値・最小値を指定された区間の数え上げ

右端を固定して、有効な左端の範囲を最後に現れた位置から決める。最大がX・最小がYなら、それぞれの直近位置の小さい方から最後の範囲外の位置を引き、0を下限にする。

**入出力**　N X Y と N 個の整数を読み、最大値が X、最小値が Y の空でない連続区間の個数を出力。Y ≤ X、N ≤ 2×10⁵、値の絶対値は 10⁹ 以下。

計算量 O(N)　メモリ O(1)

**入力例**

```text
6 3 1
1 2 3 3 1 4
```

**出力例**

```text
6
```

**関連問題**　[ABC247 E](https://atcoder.jp/contests/abc247/tasks/abc247_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## 出現位置の二分探索

### 値別に出現位置を持ち、区間内の個数を調べる

値 x ごとに出現位置を昇順の配列 v に保存する。[l, r) 内の個数は v 上の lower_bound(r) と lower_bound(l) のイテレータの差。全体で K 回目の位置は、存在すれば v[K−1]。

**入出力**　N Q、配列 A の後、1 l r x は [l, r) 内の x の個数、2 x k は全体で k 回目の x の位置を出力。位置は 0 始まり、k ≥ 1、該当なしは −1。N, Q, k ≤ 2×10⁵、|値| ≤ 10⁹。

計算量 O((N + Q) log(N + 1))　メモリ O(N)

**入力例**

```text
6 4
7 4 7 7 3 4
1 1 4 7
2 4 2
1 0 6 9
2 7 4
```

**出力例**

```text
2
5
0
-1
```

**関連問題**　[ABC248 D](https://atcoder.jp/contests/abc248/tasks/abc248_d) ・ [ABC235 C](https://atcoder.jp/contests/abc235/tasks/abc235_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 部分列照合で次の出現へ飛ぶ

各文字の出現位置を並べ、今の位置より後ろの最初の候補を二分探索する。末尾なら次の周へ進む。一度も現れない文字は先に検出する。

**入出力**　長さ N, M の英小文字列 S, T。S を繰り返す列の先頭から何文字あれば T を部分列として取れるか、最小の長さを出力。不可能なら −1。N, M ≤ 10⁶。

計算量 O(N + M log(N+1))　メモリ O(N+M)

**入力例**

```text
abc cabc
```

**出力例**

```text
6
```

**関連問題**　[ABC138 E](https://atcoder.jp/contests/abc138/tasks/abc138_e) ・ [ABC346 F](https://atcoder.jp/contests/abc346/tasks/abc346_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    string s,t;
    cin >> s >> t;
    vector<vector<int>> pos(26);
    for (int i = 0; i < (int)s.size(); ++i) pos[s[i]-'a'].push_back(i);
    ll offset = 0;
    int last = -1;
    for (char c : t) {
        const auto& v = pos[c-'a'];
        if (v.empty()) {
            cout << -1 << '\n';
            return 0;
        }
        auto it = upper_bound(v.begin(), v.end(), last);
        if (it == v.end()) {
            offset += s.size();
            it = v.begin();
        }
        last = *it;
    }
    cout << offset+last+1 << '\n';
}
```

## 順序付き集合の活用

### 順序付き多重集合で前後 K 個をたどる

ABC241 D では K ≤ 5。X 以下の大きい方から K 番目なら upper_bound(X) から K 回戻る。X 以上の小さい方からなら lower_bound(X) から K−1 回進む。端を越える前に打ち切る。

**入出力**　Q 件の操作。1 x は x を追加、2 x k は x 以下で大きい方から k 番目、3 x k は x 以上で小さい方から k 番目を出力。不足なら −1。Q ≤ 2×10⁵、0 ≤ x ≤ 10¹⁸、1 ≤ k ≤ K = 5。

計算量 O(Q (log Q + K))　メモリ O(Q)

**入力例**

```text
7
1 3
1 3
1 7
2 5 2
3 3 3
2 2 1
3 7 2
```

**出力例**

```text
3
7
-1
-1
```

**関連問題**　[ABC241 D](https://atcoder.jp/contests/abc241/tasks/abc241_d)（[解説](https://atcoder.jp/contests/abc241/editorial/3453)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 二つの multiset で上位 K 個の和を保つ

古い値を1個だけ取り除き、新しい値を下位に入れる。上位をいったん K−1 個にそろえ、下位の最大を上位に移して合計を更新する。

**入出力**　N K Q と Q 組の i x を読む。初めは長さ N のゼロ列。0 始まりで A[i] を x に変更するたび上位 K 個の総和を出力。1 ≤ K ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵、|x| ≤ 10⁹。

計算量 O((N + Q) log N)　メモリ O(N)

**入力例**

```text
4 2 5
0 5
2 3
1 5
0 1
1 -1
```

**出力例**

```text
5
8
10
8
4
```

**関連問題**　[ABC306 E](https://atcoder.jp/contests/abc306/tasks/abc306_e)（[解説](https://atcoder.jp/contests/abc306/editorial/6607)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### グループ別最大値の最小を保つ

各グループの多重集合と、各グループの最大だけを集めた別の多重集合を使う。移動前の代表を1個ずつ消し、変更後の代表を入れ直す。

**入出力**　N G Q、N 人の得点と所属、Q 組の i g を読む。人 i を組 g へ移すたび、空でない各組の最高点のうち最小のものを出力。人・組とも 0 始まり。1 ≤ N, G, Q ≤ 2×10⁵、得点は 0〜10⁹。

計算量 O((N + Q) log N + G)　メモリ O(N + G)

**入力例**

```text
4 3 3
8 0
8 1
5 0
6 2
0 1
3 0
1 0
```

**出力例**

```text
5
6
8
```

**関連問題**　[ABC170 E](https://atcoder.jp/contests/abc170/tasks/abc170_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 小さい集合から大きい集合へ併合する

色数の小さい集合から大きい集合へ色を追加する。移動先のほうが小さければ先に入れ物を交換し、併合後は移動元を空にする。同じ色は set で1種類にまとめる。

**入出力**　N Q、N 箱の初期色を 1 個ずつ、Q 組の a b を読む。箱 a の中身をすべて異なる箱 b に移し、箱 b の色数を出力。箱は 0 始まり。N, Q ≤ 2×10⁵、色は 1〜10⁹。

計算量 O(N log² N + Q) 合計　メモリ O(N)

**入力例**

```text
4 4
2 1 2 3
0 1
2 1
1 3
0 3
```

**出力例**

```text
2
2
3
3
```

**関連問題**　[ABC329 F](https://atcoder.jp/contests/abc329/tasks/abc329_f) ・ [ABC183 F](https://atcoder.jp/contests/abc183/tasks/abc183_f) ・ [ABC359 G](https://atcoder.jp/contests/abc359/tasks/abc359_g)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## 順列全探索

### 異なる並びをすべて列挙する

使う値は決まっていて、順番だけを変える。昇順から next_permutation で次の並びに進む。

**例**　[2, 1] → [1, 2]、[2, 1] の順に出力

計算量 O(N × N!)　メモリ O(N)

⚠︎ 同じ値を入れ替えただけの並びは、別の並びとして数えない

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    vector<int> A(N);
    for(int i = 0;i < N;i++){
        cin >> A.at(i);
    }
    sort(A.begin(), A.end());
    do{
        for(int i = 0;i < N;i++){
            if(i > 0){
                cout << " ";
            }
            cout << A.at(i);
        }
        cout << endl;
    }while(next_permutation(A.begin(), A.end()));
    return 0;
}
```

### 出発点を固定して最小の巡回費用を求める

全地点に1回ずつ寄って最初の地点に戻る。地点0を固定し、残りの訪問順だけを変えて費用を比べる。

**例**　0→1→2→0 が 2+3+1、0→2→1→0 が 4+5+2 → 最小は6

計算量 O(N × (N−1)!)　メモリ O(N²)

⚠︎ N ≥ 2。全地点間の費用が与えられ、順列をすべて試せる小さな N 向け。

**long long で安全な目安**　N × 移動費用の絶対値の最大値 ≤ 2⁶³−1。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　N × 移動費用の絶対値の最大値 ≤ 2⁶³−1
int main(){
    int N;
    cin >> N;
    vector<vector<long long>> C(N, vector<long long>(N));
    for(auto &row : C){
        for(long long &x : row){
            cin >> x;
        }
    }
    vector<int> order(N);
    iota(order.begin(), order.end(), 0);
    optional<long long> best;
    do{
        long long cost = C[order.back()][0]; // 帰りの費用
        for(int i = 1;i < N;i++){
            cost += C[order[i-1]][order[i]];
        }
        if(!best || cost < *best){
            best = cost;
        }
    }while(next_permutation(order.begin()+1, order.end()));
    cout << *best << endl;
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int N;
    cin >> N;
    vector<vector<long long>> C(N, vector<long long>(N));
    for(auto &row : C){
        for(long long &x : row){
            cin >> x;
        }
    }
    vector<int> order(N);
    iota(order.begin(), order.end(), 0);
    optional<__int128> best;
    do{
        __int128 cost = C[order.back()][0]; // 帰りの費用
        for(int i = 1;i < N;i++){
            cost += C[order[i-1]][order[i]];
        }
        if(!best || cost < *best){
            best = cost;
        }
    }while(next_permutation(order.begin()+1, order.end()));
    cout << decimal(*best) << endl;
    return 0;
}
```

</details>

## スタックの活用

### スタックで末尾の削除や合体を繰り返す

左から要素を積み、新しい一致が末尾にだけ生じるときは必要な長さだけ確認して削除・合体する。合体後も条件が続く限り繰り返し、操作ごとに要素数が減るため全体の繰り返しは線形回で済む。

**入出力**　N と N 個の整数を順に読む。末尾 2 個が同じ x の間、2 個を 1 個の x+1 に置き換える。全処理後の個数を出力。N ≤ 2×10⁵、0 ≤ x ≤ 10⁹。

計算量 O(N)　メモリ O(N)

**入力例**

```text
6
1 1 2 3 5 5
```

**出力例**

```text
2
```

**関連問題**　[ABC328 D](https://atcoder.jp/contests/abc328/tasks/abc328_d) ・ [ABC351 C](https://atcoder.jp/contests/abc351/tasks/abc351_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 括弧の対応と内側の削除

開き括弧の種類や出力中の位置をスタックに積み、閉じ括弧が来たら直近の開き括弧と対応させる。正しさの判定では不一致や残りを拒否し、対応区間だけを消す問題では出力を開き位置まで縮める。

**入出力**　英小文字と丸括弧からなる長さ N の文字列を読む。対応する丸括弧とその内側を消し、残る文字を出力する。対応のない括弧は残す。1 ≤ N ≤ 2×10⁵。

計算量 O(N)　メモリ O(N)

**入力例**

```text
a(b(c)d)e)f(g
```

**出力例**

```text
ae)f(g
```

**関連問題**　[ABC394 D](https://atcoder.jp/contests/abc394/tasks/abc394_d) ・ [ABC307 D](https://atcoder.jp/contests/abc307/tasks/abc307_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 単調スタックで区間最大値の総和を更新

右端を伸ばし、新しい高さ以下の候補をまとめる。高さと担当区間の個数を持つと、最大値の合計も差分更新できる。

**入出力**　N と N 個の高さを読む。各右端 r について、左端を 0 から r まで動かした各区間 [l, r] の最大値の合計を出力。N ≤ 2×10⁵、高さは 0 以上 10⁹ 以下。

計算量 O(N)　メモリ O(N)

**入力例**

```text
5
3 1 2 2 5
```

**出力例**

```text
3
4
7
9
25
```

**関連問題**　[ABC359 E](https://atcoder.jp/contests/abc359/tasks/abc359_e)（[解説](https://atcoder.jp/contests/abc359/editorial/10262)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## 整数の除算・平方根

### 整数の床除算・天井除算を負数でも間違えない

C++の整数除算は0方向への丸め。正の除数に対し、負の余りなら商を1減らすと床、正の余りなら商を1増やすと天井になる。

**入出力**　整数 a b（|a| ≤ 10¹⁸、1 ≤ b ≤ 10¹⁸）。a/b を下に丸めた値と上に丸めた値を順に出す。

計算量 O(1)　メモリ O(1)

**入力例**

```text
-17 5
```

**出力例**

```text
-4 -3
```

**関連問題**　[ABC239 B](https://atcoder.jp/contests/abc239/tasks/abc239_b)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    ll a, b;
    cin >> a >> b;
    ll q = a / b, r = a % b;
    ll floor_q = q - (r < 0);
    ll ceil_q = q + (r > 0);
    cout << floor_q << ' ' << ceil_q << '\n';
}
```

### 整数平方根・小数の整数化・乗算前の上限確認

小数点以下の桁数が固定なら文字列から整数化する。平方根の境界は整数で再確認し、大きな積は割り算による事前判定か十分な幅の型で比較する。

**入出力**　非負整数 A と小数第 2 位まで必ず書いた非負数 B（A ≤ 10¹⁸、B ≤ 10⁹）。⌊√(A×B)⌋ を出す。積が 10¹⁸ を超えるときは −1。

計算量 O(log A + log B)　メモリ O(1)

**入力例**

```text
27 3.00
```

**出力例**

```text
9
```

**関連問題**　[ABC169 B](https://atcoder.jp/contests/abc169/tasks/abc169_b) ・ [ABC169 C](https://atcoder.jp/contests/abc169/tasks/abc169_c) ・ [ABC191 D](https://atcoder.jp/contests/abc191/tasks/abc191_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 商が同じ区間をまとめる

q = ⌊N/l⌋ とすると ⌊N/i⌋ が q になる区間は右端 ⌊N/q⌋ まで続く。区間長を掛けて合計し、次の区間に飛ぶ。

**入出力**　正整数 N（N ≤ 10¹²）。i = 1,…,N に対する ⌊N/i⌋ の合計を出す。

計算量 O(√N)　メモリ O(1)

**入力例**

```text
10
```

**出力例**

```text
27
```

**関連問題**　[ABC230 E](https://atcoder.jp/contests/abc230/tasks/abc230_e)（[解説](https://atcoder.jp/contests/abc230/editorial/3015)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## セグメント木

### セグメント木で更新と区間集計を両立する

結合演算と空区間の値を決め、1点を変更しながら区間を集計する。ABC157 Eなら文字をビットに変え、ORと1のビット数で種類数を求める。

**入出力**　英小文字列 S と Q の後、1 i c で S[i] を c に変更し、2 l r で [l, r) の文字の種類数を出力。0 始まり。N は S の長さで N, Q ≤ 2×10⁵。

計算量 O(N + Q log N)　メモリ O(N)

**入力例**

```text
abac 4
2 0 4
1 1 a
2 0 3
2 2 4
```

**出力例**

```text
3
1
2
```

**関連問題**　[ABC157 E](https://atcoder.jp/contests/abc157/tasks/abc157_e) ・ [ABC185 F](https://atcoder.jp/contests/abc185/tasks/abc185_f) ・ [ABC339 E](https://atcoder.jp/contests/abc339/tasks/abc339_e) ・ [ABC476 E](https://atcoder.jp/contests/abc476/tasks/abc476_e)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### セグメント木で上位二種類と出現回数を管理

区間ごとに最大値・次に大きい異なる値と各個数を持つ。結合時に同じ値の個数を合算してから上位二種類に絞る。

**入出力**　N Q、配列 A、Q 件の操作を読む。1 i x は A[i] を x に変更、2 l r は [l, r) の異なる値のうち 2 番目に大きい値の出現回数を出力。該当なしは 0。0 始まり。N, Q ≤ 2×10⁵、値は 0〜10⁹。

計算量 O(N + Q log N)　メモリ O(N)

**入力例**

```text
6 4
3 5 3 1 5 3
2 0 6
1 0 5
2 0 3
2 0 2
```

**出力例**

```text
3
1
0
```

**関連問題**　[ABC343 F](https://atcoder.jp/contests/abc343/tasks/abc343_f)（[解説](https://atcoder.jp/contests/abc343/editorial/9429)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### セグメント木の境界探索 max_right・min_left

非負の個数の累積や区間最大のように、伸ばすと条件が真から偽へ一度だけ変わる場合に使う。条件は単位元で真にする。K個目の空席なら個数の和がK未満の間だけ進める。

**入出力**　N Q、空席を 1 とする 01 文字列、Q 件の操作を読む。1 l k は [l, N) の左から、2 r k は [0, r) の右から k 番目の空席の添字を出力。不足なら −1。3 i で空席状態を反転。0 始まり。1 ≤ k ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵。

計算量 O(N + Q log N)　メモリ O(N)

**入力例**

```text
6 5
101101
1 1 2
2 4 2
3 2
1 1 2
2 3 2
```

**出力例**

```text
3
2
5
-1
```

**関連問題**　[ABC392 F](https://atcoder.jp/contests/abc392/tasks/abc392_f) ・ [ABC470 G](https://atcoder.jp/contests/abc470/tasks/abc470_g)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### 累積個数から K 番目の位置を探す

ABC392 F では空き位置を 1 とし、挿入の逆順に K 番目の空きを埋める。ABC241 D ではクエリを先読みする別解で、座標圧縮した頻度表から条件に合う K 番目の値を探す。

**入出力**　N と N 個の整数 P[i] を読む。空列から i = 1, …, N の順に、値 i を左から P[i] 番目に挿入した最終結果を出力。挿入位置は 1 始まりで 1 ≤ P[i] ≤ i、N ≤ 2×10⁵。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
5
1 1 3 2 4
```

**出力例**

```text
2 4 1 5 3
```

**関連問題**　[ABC392 F](https://atcoder.jp/contests/abc392/tasks/abc392_f)（[解説](https://atcoder.jp/contests/abc392/editorial/12206)） ・ [ABC241 D](https://atcoder.jp/contests/abc241/tasks/abc241_d)（[解説](https://atcoder.jp/contests/abc241/editorial/3453)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

## Z アルゴリズム

### 文字列を2周させてZ配列で巡回一致を求める

パターンと、両方に現れない区切りと、検索先を2回つないだ文字列を作る。Z値がパターン長以上になる先頭1周の位置を抽出する。 XORのずれは隣接XORで消してから照合する。

**入出力**　長さ N が等しい英小文字列 S,T。S を左に k 文字回して T になる全ての k（0 ≤ k < N）を出力。該当なしは −1。

計算量 O(N)　メモリ O(N)

**入力例**

```text
abab baba
```

**出力例**

```text
1
3
```

**関連問題**　[ABC430 E](https://atcoder.jp/contests/abc430/tasks/abc430_e) ・ [ABC150 F](https://atcoder.jp/contests/abc150/tasks/abc150_f)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

int main() {
    string s, t;
    cin >> s >> t;
    int n = s.size();
    auto z = atcoder::z_algorithm(t+'#'+s+s);
    bool found = false;
    for (int k = 0; k < n; ++k) if (z[n+1+k] >= n) {
        cout << k << '\n';
        found = true;
    }
    if (!found) cout << -1 << '\n';
}
```

### Z 配列で反転文字列との重なりを判定する

前半を A、後半を反転したものを B とする。A+B と B+A の両方で Z 配列を求め、切り出す位置の前後で必要な一致をまとめて判定する。

**入出力**　N ≥ 1 と長さ 2N の文字列 T。位置 i から N 文字を抜き、残りが抜いた部分の反転になる最小の i（0始まり）と残りの文字列を出力。なければ −1。

計算量 O(N)　メモリ O(N)

**入力例**

```text
2
abab
```

**出力例**

```text
1
ab
```

**関連問題**　[ABC284 F](https://atcoder.jp/contests/abc284/tasks/abc284_f)（[解説](https://atcoder.jp/contests/abc284/editorial/5469)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

int main() {
    int n;
    string t;
    cin >> n >> t;
    string a = t.substr(0,n), b = t.substr(n);
    reverse(b.begin(), b.end());
    auto ab = atcoder::z_algorithm(a+b);
    auto ba = atcoder::z_algorithm(b+a);
    for (int i = 0; i <= n; ++i) {
        // A の先頭 i 文字 ≡ B の末尾 i 文字。残る n-i 文字は逆の関係。
        if (i > 0 && ab[2*n-i] < i) continue;
        if (i < n && ba[n+i] < n-i) continue;
        cout << i << '\n' << t.substr(0,i) + t.substr(n+i) << '\n';
        return 0;
    }
    cout << -1 << '\n';
}
```

## 0-1 BFS

### コストが0か1の辺で最短距離を求める

辺の重みが 0 または 1 のとき、距離が改善した頂点を重み 0 なら deque の先頭、1 なら末尾に入れる。無料移動と壁破壊の最小回数に使う。

**入出力**　N M と有向辺 u v w が M 本。費用 w は 0 または 1。頂点 0 から N−1 までの最小費用を出力。到達不能なら −1。

計算量 O(N + M)　メモリ O(N + M)

**入力例**

```text
4 5
0 1 1
0 2 0
2 1 0
1 3 1
2 3 1
```

**出力例**

```text
1
```

**関連問題**　[ABC400 D](https://atcoder.jp/contests/abc400/tasks/abc400_d)（[解説](https://atcoder.jp/contests/abc400/editorial/12668)） ・ [ABC213 E](https://atcoder.jp/contests/abc213/tasks/abc213_e)（[解説](https://atcoder.jp/contests/abc213/editorial/2397)） ・ [ABC176 D](https://atcoder.jp/contests/abc176/tasks/abc176_d) ・ [ABC481 D](https://atcoder.jp/contests/abc481/tasks/abc481_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 素因数分解

### 素因数と指数を列挙する

どの素数が何回掛かっているかを求めたい。小さい素数から割り切れる限り割る。

**例**　360 = 2³ × 3² × 5 → (2, 3), (3, 2), (5, 1)

計算量 O(√N)　メモリ O(1)

⚠︎ 処理後はNの値が変わる。元の値も使うなら先にコピー。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    long long N;
    cin >> N;
    for(long long x = 2;x <= N/x;x++){
        int cnt = 0;
        while(N % x == 0){
            N /= x;
            cnt++;
        }
        if(cnt > 0){
            cout << x << ' ' << cnt << '\n';
        }
    }
    if(N > 1){
        cout << N << " 1\n";
    }
    return 0;
}
```

### 約数の個数だけを求める

約数そのものを並べる必要はない。素因数の指数が e なら、約数に含める個数は0から e までの e+1 通り。

**例**　360 = 2³ × 3² × 5 → 約数は (3+1) × (2+1) × (1+1) = 24個

計算量 O(√N)　メモリ O(1)

⚠︎ N は正の整数。N=1 の約数は1だけ。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    long long N;
    cin >> N;
    long long ans = 1;
    for(long long x = 2;x <= N/x;x++){
        int e = 0;
        while(N % x == 0){
            N /= x;
            e++;
        }
        ans *= e+1;
    }
    if(N > 1){
        ans *= 2; // 残った素因数の指数は1
    }
    cout << ans << endl;
    return 0;
}
```

### 素因数の指数の偶奇から平方数になるペアを数える

各数から平方因子を取り除くと、残りが同じ2数の積は平方数になる。0を含む積はすべて0なので、先に分けて数える。

**入出力**　N と N 個の非負整数 A（1 ≤ N ≤ 2×10⁵、最大値 M ≤ 2×10⁵）。積が平方数になる添字の組 i < j を数える。

計算量 O(M log log M + N log M)　メモリ O(N + M)

**入力例**

```text
5
0 2 8 3 12
```

**出力例**

```text
6
```

**関連問題**　[ABC342 D](https://atcoder.jp/contests/abc342/tasks/abc342_d) ・ [ABC254 D](https://atcoder.jp/contests/abc254/tasks/abc254_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 階乗に含まれる素数の指数と約数の個数

N!に含まれる素数pの指数は、Nをp、p²、…で割った商の和。各指数に1を足して掛けると約数の個数になる。

**入出力**　正整数 N（N ≤ 10⁶）。N! の正の約数の個数を 1000000007 で割った余りを出す。

計算量 O(N log log N)　メモリ O(N)

**入力例**

```text
6
```

**出力例**

```text
30
```

**関連問題**　[ABC052 C](https://atcoder.jp/contests/abc052/tasks/arc067_a) ・ [ABC114 D](https://atcoder.jp/contests/abc114/tasks/abc114_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 素数判定（試し割り）

### 1つの整数が素数か判定する

少数の値を判定するなら、2以上で √N 以下の約数があるかを調べる。2未満は素数ではない。

**例**　97 は2から9のどれでも割り切れない → Yes

計算量 O(√N)　メモリ O(1)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

bool is_prime(long long N){
    if(N < 2){
        return false;
    }
    for(long long x = 2;x <= N/x;x++){
        if(N % x == 0){
            return false;
        }
    }
    return true;
}

int main(){
    long long N;
    cin >> N;
    cout << (is_prime(N) ? "Yes" : "No") << endl;
    return 0;
}
```

## ソートの比較関数

### 分数を誤差なく並べ替える

分母がともに正なら a/b と c/d を a×d と c×b の比較に置き換え、等しいときは元の番号で順序を決める。積の上限から整数型を選び、比較関数は同一要素に対して必ず false を返す。

**入出力**　N と N 組の分子・分母。分母は正、絶対値は 10¹⁸ 以下。分数の降順、同値なら入力順に、1始まりの番号を出力。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
1 3
5 10
2 6
2 3
```

**出力例**

```text
4 2 1 3
```

**関連問題**　[ABC308 C](https://atcoder.jp/contests/abc308/tasks/abc308_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<ll> a(n), b(n);
    vector<int> order(n);
    iota(order.begin(), order.end(), 0);
    for (int i = 0; i < n; ++i) cin >> a[i] >> b[i];
    sort(order.begin(), order.end(), [&](int i, int j) {
        __int128 x = (__int128)a[i] * b[j], y = (__int128)a[j] * b[i];
        return x == y ? i < j : x > y;
    });
    for (int i = 0; i < n; ++i) cout << (i ? " " : "") << order[i]+1;
    cout << '\n';
}
```

### 辞書順を決める連結順の比較と交換論法

aとbの並びを比較するとき、a+bとb+aのどちらがよいかで順序を決める。独自得点では隣接する二つを交換したときの増減を式にする。

**入出力**　N と空でない文字列 N 個。全てを一度ずつ連結した辞書順最小の文字列を出力。M は最大文字列長、L は総文字数。

計算量 O(N M log(N+1))　メモリ O(L+N)

**入力例**

```text
3
b
ba
ab
```

**出力例**

```text
abbab
```

**関連問題**　[ABC225 F](https://atcoder.jp/contests/abc225/tasks/abc225_f) ・ [ABC268 F](https://atcoder.jp/contests/abc268/tasks/abc268_f) ・ [ABC434 F](https://atcoder.jp/contests/abc434/tasks/abc434_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<string> a(n);
    for (auto& s : a) cin >> s;
    sort(a.begin(),a.end(),[](const string& x, const string& y) {
        return x+y < y+x;  // 同じ連結結果なら同順位
    });
    for (const auto& s : a) cout << s;
    cout << '\n';
}
```

## ダイクストラ法（Dijkstra）

### 各頂点までの最小コストを求める

辺によって費用が違い、必要なのは合計の最小値。一方通行の辺を使い、頂点1から各頂点への費用を求める。

**例**　1→2 が8、1→3 が2、3→2 が1、頂点4は孤立 → [0, 3, 2, −1]

計算量 O((N+M) log(N+M))　メモリ O(N+M)

⚠︎ 各ルートを通るコストがすべて0以上のとき限定

**long long で安全な目安**　N × 辺の最大コスト ≤ 2⁶³−1（次の辺を足す分も含む）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 入力: N M、続いてM本の有向辺 a b cost (頂点は1始まり)
// N >= 1、cost >= 0（各辺のコストはlong long）
// 出力: 頂点1から各頂点への最短距離。到達不可は-1
// long long で安全な目安　N × 辺の最大コスト ≤ 2⁶³−1（次の辺を足す分も含む）
int main(){
    int N, M;
    cin >> N >> M;
    vector<vector<pair<int, long long>>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        long long cost;
        cin >> a >> b >> cost;
        a--; b--;
        G.at(a).push_back({b, cost});
        // 無向グラフなら次の行も有効にする
        // G.at(b).push_back({a, cost});
    }
    vector<long long> dist(N, -1); // -1は未到達
    using State = pair<long long, int>; // 距離と頂点
    priority_queue<State, vector<State>, greater<State>> Q;
    dist.at(0) = 0;
    Q.push({0, 0});
    while(!Q.empty()){
        auto [d, v] = Q.top();
        Q.pop();
        if(d != dist.at(v)){
            continue;
        }
        for(const auto& [to, cost] : G.at(v)){
            auto candidate = d + cost;
            if(dist.at(to) == -1 || candidate < dist.at(to)){
                dist.at(to) = candidate;
                Q.push({dist.at(to), to});
            }
        }
    }
    for(auto d : dist){
        cout << d << '\n';
    }
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

// 入力: N M、続いてM本の有向辺 a b cost (頂点は1始まり)
// N >= 1、cost >= 0（各辺のコストはlong long）
// 出力: 頂点1から各頂点への最短距離。到達不可は-1
int main(){
    int N, M;
    cin >> N >> M;
    vector<vector<pair<int, long long>>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        long long cost;
        cin >> a >> b >> cost;
        a--; b--;
        G.at(a).push_back({b, cost});
        // 無向グラフなら次の行も有効にする
        // G.at(b).push_back({a, cost});
    }
    vector<__int128> dist(N, -1); // -1は未到達
    using State = pair<__int128, int>; // 距離と頂点
    priority_queue<State, vector<State>, greater<State>> Q;
    dist.at(0) = 0;
    Q.push({0, 0});
    while(!Q.empty()){
        auto [d, v] = Q.top();
        Q.pop();
        if(d != dist.at(v)){
            continue;
        }
        for(const auto& [to, cost] : G.at(v)){
            auto candidate = d + cost;
            if(dist.at(to) == -1 || candidate < dist.at(to)){
                dist.at(to) = candidate;
                Q.push({dist.at(to), to});
            }
        }
    }
    for(auto d : dist){
        cout << decimal(d) << '\n';
    }
}
```

</details>

### 頂点1からNへの最小コストの経路を復元する

一方通行の道で最も安い経路を答えるなら、コストが小さくなったときだけ直前の頂点を更新する。

**例**　1→3 は7、1→2 は2、2→3 は1 → 経路は 1 → 2 → 3（合計3）

計算量 O((N+M) log(N+M))　メモリ O(N+M)

⚠︎ 各辺のコストは0以上。最小コストの経路が複数あれば1つを出力し、届かなければ−1。

**long long で安全な目安**　N × 辺の最大コスト ≤ 2⁶³−1（次の辺を足す分も含む）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　N × 辺の最大コスト ≤ 2⁶³−1（次の辺を足す分も含む）
int main(){
    // N M、M本の有向辺 a b cost。頂点は1始まり、N ≥ 1
    int N, M;
    cin >> N >> M;
    vector<vector<pair<int, long long>>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        long long cost;
        cin >> a >> b >> cost;
        G.at(a-1).push_back({b-1, cost});
    }
    vector<long long> dist(N, -1);
    vector<int> parent(N, -1);
    using State = pair<long long, int>;
    priority_queue<State, vector<State>, greater<State>> Q;
    dist.at(0) = 0;
    Q.push({0, 0});
    while(!Q.empty()){
        auto [d, v] = Q.top();
        Q.pop();
        if(d != dist.at(v)){
            continue;
        }
        for(const auto& [to, cost] : G.at(v)){
            auto candidate = d + cost;
            if(dist.at(to) == -1 || candidate < dist.at(to)){
                dist.at(to) = candidate;
                parent.at(to) = v;
                Q.push({dist.at(to), to});
            }
        }
    }
    if(dist.at(N-1) == -1){
        cout << -1 << endl;
        return 0;
    }
    vector<int> path;
    for(int v = N-1;v != -1;v = parent.at(v)){
        path.push_back(v+1);
    }
    reverse(path.begin(), path.end());
    for(int i = 0;i < (int)path.size();i++){
        if(i > 0) cout << " ";
        cout << path.at(i);
    }
    cout << endl;
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // N M、M本の有向辺 a b cost。頂点は1始まり、N ≥ 1
    int N, M;
    cin >> N >> M;
    vector<vector<pair<int, long long>>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        long long cost;
        cin >> a >> b >> cost;
        G.at(a-1).push_back({b-1, cost});
    }
    vector<__int128> dist(N, -1);
    vector<int> parent(N, -1);
    using State = pair<__int128, int>;
    priority_queue<State, vector<State>, greater<State>> Q;
    dist.at(0) = 0;
    Q.push({0, 0});
    while(!Q.empty()){
        auto [d, v] = Q.top();
        Q.pop();
        if(d != dist.at(v)){
            continue;
        }
        for(const auto& [to, cost] : G.at(v)){
            auto candidate = d + cost;
            if(dist.at(to) == -1 || candidate < dist.at(to)){
                dist.at(to) = candidate;
                parent.at(to) = v;
                Q.push({dist.at(to), to});
            }
        }
    }
    if(dist.at(N-1) == -1){
        cout << -1 << endl;
        return 0;
    }
    vector<int> path;
    for(int v = N-1;v != -1;v = parent.at(v)){
        path.push_back(v+1);
    }
    reverse(path.begin(), path.end());
    for(int i = 0;i < (int)path.size();i++){
        if(i > 0) cout << " ";
        cout << path.at(i);
    }
    cout << endl;
    return 0;
}
```

</details>

### 逆向きのDijkstraで往復や乗り換えを最適化する

有向辺を逆向きにすると、各地点からゴールまでの最短距離を一度で求められる。往路と復路、乗り換え前と後を各候補地点で足す。

**入出力**　N M と有向辺 u v w が M 本。移動費は 0〜10⁹。頂点 0 から各頂点へ行き、0 に戻る最小費用を頂点番号順に出力。往復できなければ −1。

計算量 O(N + M log(M + 1))　メモリ O(N + M)

**入力例**

```text
4 4
0 1 1
1 2 3
2 0 2
0 3 1
```

**出力例**

```text
0
6
6
-1
```

**関連問題**　[ABC035 D](https://atcoder.jp/contests/abc035/tasks/abc035_d) ・ [ABC325 E](https://atcoder.jp/contests/abc325/tasks/abc325_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 出発時刻の制約や待機を伴う最短路

到着時刻を距離として、次の発車時刻へ切り上げてから移動時間を足す。遅く出る方が速い問題では、出発候補を絞る手順が別に必要。

**入出力**　N M と双方向の路線 u v t k が M 本。発車は時刻 0 から k ごと、乗車時間 t（1 ≤ t,k ≤ 10⁹）。頂点 0 を時刻 0 に出発して N−1 に着く最早時刻を出力。到達不能なら −1。

計算量 O(N + M log(M + 1))　メモリ O(N + M)

**入力例**

```text
3 3
0 1 4 2
1 2 2 3
0 2 10 1
```

**出力例**

```text
8
```

**関連問題**　[ABC192 E](https://atcoder.jp/contests/abc192/tasks/abc192_e) ・ [ABC204 E](https://atcoder.jp/contests/abc204/tasks/abc204_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 多始点ダイクストラで出所が違う最短距離を2本持つ

所属が同じ出発点を除きたいときは、各頂点に異なる所属からの距離を短い順に2件残す。最も近い候補が自分と同じ所属ならもう一方を使う。

**入出力**　N M K、各頂点の所属 N 個、出発点 K 個、無向辺 u v w が M 本。頂点は 0 始まり、重みは 0〜10⁹。各頂点について自分と異なる所属の最寄りの出発点までの距離を出力。該当なしなら −1。

計算量 O(N + (M + K) log(M + K + 1))　メモリ O(N + M + K)

**入力例**

```text
4 3 2
1 1 2 1
0 2
0 1 3
1 2 4
2 3 2
```

**出力例**

```text
7
4
7
2
```

**関連問題**　[ABC429 E](https://atcoder.jp/contests/abc429/tasks/abc429_e) ・ [ABC245 G](https://atcoder.jp/contests/abc245/tasks/abc245_g)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 最短路に含まれ得る辺と必ず通る辺を見分ける

始点から u までの距離、辺 (u,v) の重み、v から終点までの距離の和が最短距離と一致するかを両向きで調べる。正の重みの無向グラフなら、該当する辺だけを残したグラフの橋が全最短路で必須となる。

**入出力**　N M と無向辺 u v w が M 本（1 ≤ w ≤ 10⁹）。頂点 0 から N−1 への最短路に各辺が必ず入るなら All、一部に入るなら Some、入らなければ None と入力順に出力。

計算量 O(N + M log(M + 1))　メモリ O(N + M)

**入力例**

```text
5 6
0 1 1
0 2 1
1 3 2
2 3 2
3 4 1
0 4 7
```

**出力例**

```text
Some
Some
Some
Some
All
None
```

**関連問題**　[ABC375 G](https://atcoder.jp/contests/abc375/tasks/abc375_g) ・ [ABC051 D](https://atcoder.jp/contests/abc051/tasks/abc051_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 畳み込み（convolution）

### 畳み込みで二値文字列のずれごとに不一致数を求める

短い方を反転してから、長い方の 0 と短い方の 1 が重なる位置を畳み込みで数える。0 と 1 を逆にした結果を足すと、各位置の不一致数になる。

**入出力**　長さ N, M の二値文字列 S, T（1 ≤ M ≤ N、N+M−1 ≤ 2²³）。T を S に重ねる全位置で不一致数を求め、最小値を出力。

計算量 O((N+M) log(N+M))　メモリ O(N+M)

**入力例**

```text
001011 101
```

**出力例**

```text
0
```

**関連問題**　[ABC196 F](https://atcoder.jp/contests/abc196/tasks/abc196_f)（[解説](https://atcoder.jp/contests/abc196/editorial/959)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

int main() {
    string s, t;
    cin >> s >> t;
    int n = s.size(), m = t.size();
    reverse(t.begin(),t.end());
    vector<int> diff(n-m+1);
    for (char c : {'0','1'}) {
        vector<int> a(n), b(m);
        for (int i = 0; i < n; ++i) a[i] = s[i] == c;
        for (int j = 0; j < m; ++j) b[j] = t[j] != c;
        auto v = atcoder::convolution(a,b);
        for (int k = 0; k <= n-m; ++k) diff[k] += v[k+m-1];
    }
    cout << *min_element(diff.begin(),diff.end()) << '\n';
}
```

## ダブリング

### K回移動した後の位置を求める

各頂点の次の行き先は一定で、最後の位置だけが必要。K を2の累乗に分けて移動する。

**例**　1→2→3→4→2 と進むとき、1から0回なら1、3回なら4、4から10回なら2

計算量 O(61 × (N+Q))　メモリ O(61N)

⚠︎ 移動回数Kは0以上10¹⁸以下。各頂点の移動先が1つに決まるとき限定

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N, Q;
    cin >> N >> Q;
    const int LOG = 61;
    vector<vector<int>> jump(LOG, vector<int>(N));
    for(int v = 0;v < N;v++){
        cin >> jump[0][v];
        jump[0][v]--; // 1回の移動先を0始まりにする
    }
    for(int bit = 1;bit < LOG;bit++){
        for(int v = 0;v < N;v++){
            int mid = jump[bit-1][v];
            jump[bit][v] = jump[bit-1][mid];
        }
    }
    for(int q = 0;q < Q;q++){
        int v;
        long long K;
        cin >> v >> K;
        v--;
        for(int bit = 0;bit < LOG;bit++){
            if((K >> bit) & 1LL){
                v = jump[bit][v];
            }
        }
        cout << v+1 << '\n';
    }
    return 0;
}
```

### K回移動する間の得点を合計する

移動先に加えて途中の合計も必要。2の累乗回の移動先と、その間の得点を対にして保存する。

**例**　1→2→3→1、出発時の得点が順に [4, 2, 7]。1から4回 → 4+2+7+4 = 17点、2から0回 → 0点

計算量 O(61 × (N+Q))　メモリ O(61N)

⚠︎ 頂点は1始まりで、各頂点の移動先は1つ。0 ≤ K ≤ 10¹⁸。最後の到着点の得点は含めない。10¹⁸回分の得点を扱うので、合計には __int128 を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int N, Q;
    cin >> N >> Q;
    const int LOG = 61;
    vector<vector<int>> jump(LOG, vector<int>(N));
    vector<vector<__int128>> gain(LOG, vector<__int128>(N));
    for(int v = 0;v < N;v++){
        cin >> jump[0][v];
        jump[0][v]--;
    }
    for(int v = 0;v < N;v++){
        long long x;
        cin >> x;
        gain[0][v] = x; // 移動の直前にいる頂点の得点
    }
    for(int b = 1;b < LOG;b++){
        for(int v = 0;v < N;v++){
            int mid = jump[b-1][v];
            jump[b][v] = jump[b-1][mid];
            gain[b][v] = gain[b-1][v] + gain[b-1][mid];
        }
    }
    for(int q = 0;q < Q;q++){
        int v;
        long long K;
        cin >> v >> K;
        v--;
        __int128 sum = 0;
        for(int b = 0;b < LOG;b++){
            if((K >> b) & 1LL){
                sum += gain[b][v];
                v = jump[b][v];
            }
        }
        cout << decimal(sum) << '\n';
    }
    return 0;
}
```

### 二分探索で次の位置を求めてダブリングで飛ぶ

円環を2周並べて累積和を作る。各開始位置 i で合計が X 以上になる最初の境界 j を二分探索し、次を j mod N とする。この遷移をダブリングで K 回適用する。

**入出力**　N Q X、円環上の正の重さ N 個、Q 組の開始位置 i と操作回数 K。i は0始まり。毎回合計 X 以上の最短列を消費し、次の開始位置を出力。X は1以上かつ1周分以下、1 ≤ K ≤ 10¹⁸、2周の和は long long 内。

計算量 O(N log N + (N+Q) log(Kₘₐₓ+1))　メモリ O(N log(Kₘₐₓ+1))

**入力例**

```text
3 3 5
2 3 4
0 1
0 2
1 3
```

**出力例**

```text
2
1
1
```

**関連問題**　[ABC258 E](https://atcoder.jp/contests/abc258/tasks/abc258_e) ・ [ABC370 F](https://atcoder.jp/contests/abc370/tasks/abc370_f) ・ [ABC212 F](https://atcoder.jp/contests/abc212/tasks/abc212_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, q;
    ll x;
    cin >> n >> q >> x;
    vector<ll> a(n), s(2*n+1);
    for (ll& w : a) cin >> w;
    for (int i = 0; i < 2*n; ++i) s[i+1] = s[i] + a[i%n];
    vector jump(60, vector<int>(n));
    for (int i = 0; i < n; ++i) {
        int j = lower_bound(s.begin()+i, s.end(), s[i]+x) - s.begin();
        jump[0][i] = j%n;
    }
    for (int b = 1; b < 60; ++b)
        for (int i = 0; i < n; ++i) jump[b][i] = jump[b-1][jump[b-1][i]];
    while (q--) {
        int i;
        ll k;
        cin >> i >> k;
        for (int b = 0; b < 60; ++b) if ((k>>b)&1) i = jump[b][i];
        cout << i << '\n';
    }
}
```

## 遅延セグメント木

### 遅延セグメント木の基本と更新順序

区間和と長さを保持し、各要素の更新を x → ax+b で表す。加算は a=1、代入は a=0。ACL の composition(f,g) には、先に g、後から f を適用した f(g(x)) を返す。

**入出力**　N Q、配列 A、Q 件の操作を読む。0 始まりの [l, r) に 1 l r x は x を加算、2 l r x は x を代入、3 l r は区間和を出力。N, Q ≤ 2×10⁵、各入力値の絶対値は 10⁶ 以下。

計算量 O(N + Q log N)　メモリ O(N)

**入力例**

```text
4 6
1 2 3 4
1 0 4 3
2 1 3 5
3 0 4
1 2 4 -2
3 1 4
3 0 1
```

**出力例**

```text
21
13
4
```

**関連問題**　[ABC327 F](https://atcoder.jp/contests/abc327/tasks/abc327_f) ・ [ABC223 F](https://atcoder.jp/contests/abc223/tasks/abc223_f) ・ [ABC237 G](https://atcoder.jp/contests/abc237/tasks/abc237_g)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### 遅延セグメント木で区間反転と最長連続長

各区間で 0 と 1 の先頭・末尾・最長の連続長を持つ。左右の境界をまたぐ長さも調べ、反転時は 0 と 1 の情報を交換する。

**入出力**　N Q、長さ N の 01 文字列、Q 組の t l r を読む。0 始まりで t=1 は [l, r) の 0 と 1 を反転、t=2 は [l, r) 内で 1 が連続する最長の長さを出力。N, Q ≤ 2×10⁵。

計算量 O(N + Q log N)　メモリ O(N)

**入力例**

```text
8 5
00111010
2 0 8
1 1 5
2 0 8
1 2 6
2 0 8
```

**出力例**

```text
3
1
6
```

**関連問題**　[ABC322 F](https://atcoder.jp/contests/abc322/tasks/abc322_f)（[解説](https://atcoder.jp/contests/abc322/editorial/7303)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

## 中央値と絶対差

### 絶対差の合計を最小にする中央値

直線上で移動距離の合計を最小にするなら中央値が最適。隣り合わせの位置に集めるなら、昇順の位置x[i]からiを引いて先に必要な間隔を除く。

**入出力**　N と、異なる整数位置 x を昇順に N 個（1 ≤ N ≤ 2×10⁵、|x[i]| ≤ 10⁹）。順序を保って連続する N 個の整数位置に集める移動距離の最小合計を出す。

計算量 O(N)　メモリ O(N)

**入力例**

```text
4
1 3 7 8
```

**出力例**

```text
7
```

**関連問題**　[ABC102 C](https://atcoder.jp/contests/abc102/tasks/arc100_a) ・ [ABC393 D](https://atcoder.jp/contests/abc393/tasks/abc393_d) ・ [ABC229 G](https://atcoder.jp/contests/abc229/tasks/abc229_g)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 動的計画法（階段）

### すべての段を使えるときの上り方を数える

1段または2段ずつ進める。ゴールから逆にたどり、1段先と2段先の通り数だけを覚えて足す。

**例**　5段 → 1段目からの5通りと2段目からの3通りで計8通り

計算量 O(N)　メモリ O(1)

⚠︎ 余りは998244353で計算する。AtCoder Libraryが必要。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/modint>
using namespace std;
using mint = atcoder::modint998244353;

// 入力: N (0 <= N <= 10^6 を想定)
// 出力: 1段/2段ずつN段上る方法の数を998244353で割った余り
int main(){
    int N;
    cin >> N;
    // ゴールから逆に計算。ゴールは1通り、1段先は0通り。
    mint one = 1, two = 0;
    for(int i = N-1;i >= 0;i--){
        mint ways = one + two; // 1段先と2段先の通り数
        two = one;
        one = ways;
    }
    cout << one.val() << '\n';
}
```

### 壊れた段を避けて上る方法を数える

踏めない段が指定されたら、その段から先へ進む方法を0通りとし、1段・2段ずつ上る方法を数える。

**例**　5段のうち2段目が壊れている → 0→1→3→5 と 0→1→3→4→5 の2通り

計算量 O(N+M)　メモリ O(N)

⚠︎ 0段目から出発。壊れたM段は1〜N段目から指定する。余りは998244353で計算し、AtCoder Libraryを使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/modint>
using namespace std;

int main(){
    using mint = atcoder::modint998244353;
    int N, M;
    cin >> N >> M;
    vector<bool> broken(N+1, false);
    for(int i = 0;i < M;i++){
        int a;
        cin >> a;
        broken.at(a) = true;
    }
    mint one = broken.at(N) ? 0 : 1; // ゴールに立てるときだけ1通り
    mint two = 0;
    for(int i = N-1;i >= 0;i--){
        mint ways = broken.at(i) ? mint(0) : one + two;
        two = one;
        one = ways;
    }
    cout << one.val() << '\n';
    return 0;
}
```

## 動的計画法（合計・部分和）

### 合計値を状態にして通り数や到達可否を更新するDP

ABC248 C はサイコロの合計値ごとに列の個数を加算する。ABC289 D は使える歩幅を足した先に到達できるかを論理和で更新し、罠のある位置を除く。

**入出力**　N M K（1 ≤ N,M ≤ 100、1 ≤ K ≤ 2500）。1～M が出るサイコロを N 回投げ、合計が K 以下になる出目の列の個数を 998244353 で割った余りで出す。

計算量 O(NMK)　メモリ O(K)

**入力例**

```text
2 3 4
```

**出力例**

```text
6
```

**関連問題**　[ABC248 C](https://atcoder.jp/contests/abc248/tasks/abc248_c)（[解説](https://atcoder.jp/contests/abc248/editorial/3745)） ・ [ABC289 D](https://atcoder.jp/contests/abc289/tasks/abc289_d)（[解説](https://atcoder.jp/contests/abc289/editorial/5715)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### bitsetをシフトして到達可能和を一括更新する

ビットsを和sが作れる印にする。1回だけ選べる品物なら元の集合と左シフトした集合のORを取る。2択で必ず選ぶ場合は両側をずらす。

**入出力**　N T と N 個の正整数（1 ≤ N ≤ 2000、各値 1～100000、0 ≤ T ≤ S = 100000）。各要素を 0 回か 1 回使って合計を T にできれば Yes、できなければ No と出す。

計算量 O((N+1) ⌈(S+1)/64⌉)　メモリ O(⌈(S+1)/64⌉) ワード

**入力例**

```text
4 11
2 4 7 8
```

**出力例**

```text
Yes
```

**関連問題**　[ABC204 D](https://atcoder.jp/contests/abc204/tasks/abc204_d) ・ [ABC274 D](https://atcoder.jp/contests/abc274/tasks/abc274_d) ・ [ABC221 G](https://atcoder.jp/contests/abc221/tasks/abc221_g)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 部分和DPを使って要素の追加と削除を処理する

部分和を作る組の個数を配列に持つ。正の値xを追加するときは大きい和から加算し、削除では小さい和から減算する。同じ要素を繰り返し使う更新と混同しやすい。

**入出力**　Q K と Q 個の操作 + x（追加）または - x（存在するものを一つ削除）。1 ≤ Q,K ≤ 5000、1 ≤ x ≤ 5000。空から始め、毎回合計 K を作る部分集合の個数を 998244353 で割った余りで出す。同じ値も区別する。

計算量 O(QK)　メモリ O(K)

**入力例**

```text
5 5
+ 2
+ 3
+ 3
- 2
+ 5
```

**出力例**

```text
0
1
2
0
1
```

**関連問題**　[ABC321 F](https://atcoder.jp/contests/abc321/tasks/abc321_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 動的計画法（状態設計）

### 1つ前の選択を記録する小さな状態のDP

次の選択を制限する直前の値や種類だけを状態にする。ABC149 DではK手前の手が制約になるので添字をKで割った余りで分けてから使う。

**入出力**　N K に続いて N 組の整数 a b（1 ≤ N ≤ 2×10⁵、各値と K は 0～10⁹）。各組から一つ選び、隣り合う選択値の差の絶対値を常に K 以下にできれば Yes、できなければ No。

計算量 O(N)　メモリ O(1)

**入力例**

```text
3 2
1 8
4 6
7 3
```

**出力例**

```text
Yes
```

**関連問題**　[ABC245 C](https://atcoder.jp/contests/abc245/tasks/abc245_c) ・ [ABC242 C](https://atcoder.jp/contests/abc242/tasks/abc242_c) ・ [ABC149 D](https://atcoder.jp/contests/abc149/tasks/abc149_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### グリッド上の経路数・到達可否・最大値を求める

上と左の両方を計算してから、経路数なら足し算、最高得点なら最大値でまとめる。障害物では到達不能に戻す。経路数の余りが0でも到達できることがある。

**入出力**　H W と H×W の整数表（各辺 1～2000、−1 は壁、他は 0～10⁶ の得点）。左上から右か下に進み、右下までの経路数を 998244353 で割った余りと最大得点を出す。両端を含め、到達不能なら 0 −1。

計算量 O(HW)　メモリ O(W)

**入力例**

```text
3 3
1 2 3
4 -1 5
6 7 8
```

**出力例**

```text
2 26
```

**関連問題**　[ABC232 D](https://atcoder.jp/contests/abc232/tasks/abc232_d) ・ [ABC175 E](https://atcoder.jp/contests/abc175/tasks/abc175_e) ・ [ABC183 E](https://atcoder.jp/contests/abc183/tasks/abc183_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 時刻と位置の DP

各時刻に各位置で獲得可能な最大得点を記録する。初期位置以外を到達不能にし、前の時刻から移動可能な候補だけを比較する。

**入出力**　最終時刻 T、イベント数 N と N 組の時刻・位置・得点（1 ≤ 時刻 ≤ T ≤ 2×10⁵、位置 0～4、得点 0～10⁹、N ≤ 2×10⁵）。時刻 0 に位置 0 を出発し、毎秒 ±1 移動か待機で得る最大合計を出す。

計算量 O(T + N)　メモリ O(T)

**入力例**

```text
4 4
1 4 100
1 1 5
3 0 4
4 1 8
```

**出力例**

```text
17
```

**関連問題**　[ABC266 D](https://atcoder.jp/contests/abc266/tasks/abc266_d)（[解説](https://atcoder.jp/contests/abc266/editorial/4661)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 先頭の状態を固定して円環を直線にする

最初の選択や色を固定して直線上の DP にし、最後と最初を結ぶ制約や費用を最後に反映する。

**入出力**　N と円周順の N 個の費用（2 ≤ N ≤ 2×10⁵、各費用 0～10⁹）。隣り合うどの 2 点も少なくとも片方を選ぶようにしたとき、選んだ点の費用の最小合計を出す。

計算量 O(N)　メモリ O(N)

**入力例**

```text
5
2 7 3 1 4
```

**出力例**

```text
6
```

**関連問題**　[ABC251 E](https://atcoder.jp/contests/abc251/tasks/abc251_e)（[解説](https://atcoder.jp/contests/abc251/editorial/3960)） ・ [ABC229 F](https://atcoder.jp/contests/abc229/tasks/abc229_f)（[解説](https://atcoder.jp/contests/abc229/editorial/2964)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 対称性を使いルークの移動を四状態にまとめる

ABC232 E は目標と同じ行か、同じ列かで全マスを四種類に分ける。各種類への移動先の個数を掛けて K 回更新すれば解ける。

**入出力**　H W K と、開始位置・目標位置の行と列（各 1 始まり、2 ≤ H,W ≤ 10⁹、0 ≤ K ≤ 10⁶）。毎回同じ行か列の別マスに動く。ちょうど K 手で着く方法の数を 998244353 で割った余りで出す。

計算量 O(K+1)　メモリ O(1)

**入力例**

```text
3 4 2
1 1 2 3
```

**出力例**

```text
2
```

**関連問題**　[ABC232 E](https://atcoder.jp/contests/abc232/tasks/abc232_e)（[解説](https://atcoder.jp/contests/abc232/editorial/3148)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 動的計画法（遷移の高速化）

### 累積和・いもす法で DP の遷移を高速化

ABC253 E は遷移元となる範囲の合計を前の段の累積和から求める。ABC179 D は連続区間全体へ同じ値を配るため、両端に差分を置く。

**入出力**　N M K（1 ≤ N,M ≤ 3000、0 ≤ K ≤ M）。0～M−1 から N 個並べ、隣接値の差の絶対値が常に K 以上となる列数を 998244353 で割った余りで出す。

計算量 O(NM)　メモリ O(M)

**入力例**

```text
3 4 2
```

**出力例**

```text
10
```

**関連問題**　[ABC253 E](https://atcoder.jp/contests/abc253/tasks/abc253_e)（[解説](https://atcoder.jp/contests/abc253/editorial/4018)） ・ [ABC179 D](https://atcoder.jp/contests/abc179/tasks/abc179_d)（[解説](https://atcoder.jp/contests/abc179/editorial/121)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 行列累乗で同じ DP 遷移をまとめる

禁止語の先頭と一致する末尾の長さを状態にして、次の1文字の遷移行列を累乗する。複数の禁止語なら直近の文字列を状態にできる。ABC009 D では和を XOR、積を AND に、ABC236 G では和を最小、積を最大に置き換える。

**入出力**　長さ N と、a と b だけからなる長さ M の禁止語（0 ≤ N ≤ 10¹⁸、1 ≤ M ≤ 50）。禁止語を連続部分文字列として含まない長さ N の a,b 列の個数を 998244353 で割った余りで出す。

計算量 O(M³ log(N+2))　メモリ O(M²)

**入力例**

```text
5 aa
```

**出力例**

```text
13
```

**関連問題**　[ABC305 G](https://atcoder.jp/contests/abc305/tasks/abc305_g)（[解説](https://atcoder.jp/contests/abc305/editorial/6540)） ・ [ABC232 E](https://atcoder.jp/contests/abc232/tasks/abc232_e)（[解説](https://atcoder.jp/contests/abc232/editorial/3148)） ・ [ABC009 D](https://atcoder.jp/contests/abc009/tasks/abc009_4) ・ [ABC236 G](https://atcoder.jp/contests/abc236/tasks/abc236_g)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 補グラフの辺を作らずに移動の通り数を求める

補グラフでは自分自身と禁止先に移れない。各頂点への次の通り数は、全頂点の通り数の合計から、自分と禁止先の分を引いて求める。

**入出力**　N M K と移動禁止の無向辺 u v が M 本（単純グラフ、0 始まり）。自分自身と禁止先以外へ 1 歩で移れる。頂点 0 を出て K 歩後に 0 に戻る通り数を 998244353 で割った余りを出力。

計算量 O((K + 1)(N + M))　メモリ O(N + M)

**入力例**

```text
4 1 2
0 1
```

**出力例**

```text
2
```

**関連問題**　[ABC212 E](https://atcoder.jp/contests/abc212/tasks/abc212_e) ・ [ABC319 G](https://atcoder.jp/contests/abc319/tasks/abc319_g)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## 動的計画法（ナップザック）

### 各品物を1個まで選ぶ

重さの上限 W が小さく、各品物は1個だけ。重さを大きい順に更新して再利用を防ぐ。

**例**　上限5、(重さ, 価値) が (2, 3), (3, 4), (4, 5) → 最初の2個で最大価値7

計算量 O(N(W+1))　メモリ O(W+1)

⚠︎ 重さは0以上の整数限定

**long long で安全な目安**　N × 価値の絶対値の最大値 ≤ 2⁶³−1。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　N × 価値の絶対値の最大値 ≤ 2⁶³−1
int main(){
    int N, W;
    cin >> N >> W;
    vector<long long> dp(W+1, 0);
    for(int i = 0;i < N;i++){
        int weight;
        long long value;
        cin >> weight >> value;
        for(int w = W;w >= weight;w--){
            dp.at(w) = max(dp.at(w), dp.at(w-weight)+value);
        }
    }
    cout << dp.at(W) << endl;
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int N, W;
    cin >> N >> W;
    vector<__int128> dp(W+1, 0);
    for(int i = 0;i < N;i++){
        int weight;
        long long value;
        cin >> weight >> value;
        for(int w = W;w >= weight;w--){
            dp.at(w) = max(dp.at(w), dp.at(w-weight)+value);
        }
    }
    cout << decimal(dp.at(W)) << endl;
    return 0;
}
```

</details>

### 同じ品物を何個でも選ぶ

同じ品物を繰り返し使えるなら、重さを小さい順に更新して、今の品物を使った結果も次に使う。

**例**　上限6、品物は（重さ2・価値3）と（重さ5・価値7） → 重さ2を3個選んで最大価値9

計算量 O(N(W+1))　メモリ O(W+1)

⚠︎ 重さは正の整数限定。重さ0で価値が正の品物があると、価値に上限がない。

**long long で安全な目安**　W × 価値の絶対値の最大値 ≤ 2⁶³−1（重さは1以上）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　W × 価値の絶対値の最大値 ≤ 2⁶³−1（重さは1以上）
int main(){
    int N, W;
    cin >> N >> W;
    vector<long long> dp(W+1, 0);
    for(int i = 0;i < N;i++){
        int weight;
        long long value;
        cin >> weight >> value;
        for(int w = weight;w <= W;w++){
            dp.at(w) = max(dp.at(w), dp.at(w-weight)+value);
        }
    }
    cout << dp.at(W) << endl;
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int N, W;
    cin >> N >> W;
    vector<__int128> dp(W+1, 0);
    for(int i = 0;i < N;i++){
        int weight;
        long long value;
        cin >> weight >> value;
        for(int w = weight;w <= W;w++){
            dp.at(w) = max(dp.at(w), dp.at(w-weight)+value);
        }
    }
    cout << decimal(dp.at(W)) << endl;
    return 0;
}
```

</details>

### 価値ごとに最小の重さを求める

上限Wが大きく、価値の総和Vが小さいなら、価値を添字にする。各品物は1個まで選べる。

**例**　上限10⁹、重さが [4×10⁸, 6×10⁸, 7×10⁸]、価値が [3, 4, 6] → 最初の2個で最大価値7

計算量 O(N(V+1))　メモリ O(V+1)

⚠︎ 重さと価値は0以上の整数。価値の総和Vに応じた配列を確保できるときに使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    long long W;
    cin >> N >> W;
    vector<long long> dp(1, 0); // 価値vを達成する最小の重さ。上限内で作れないときは -1
    int V = 0;
    for(int i = 0;i < N;i++){
        long long weight;
        int value;
        cin >> weight >> value;
        V += value;
        dp.resize(V+1, -1);
        for(int v = V;v >= value;v--){
            long long prev = dp.at(v-value);
            if(prev == -1 || weight > W-prev) continue; // 足す前に上限を確認
            if(dp.at(v) == -1 || prev+weight < dp.at(v)){
                dp.at(v) = prev+weight;
            }
        }
    }
    for(int v = V;v >= 0;v--){
        if(dp.at(v) != -1){
            cout << v << endl;
            break;
        }
    }
    return 0;
}
```

### 部分和が作れるか判定し、選び方も復元する

和sを作れるかを真偽値で持つ。ABC271 Dでは各カードから表か裏を必ず一つ選び、最後に目標値から前の行を逆にたどって選択を復元する。枚数制限がある場合は残枚数も管理する。

**入出力**　カード数 N と目標 S、次に N 枚の表裏の値 H T（1 ≤ N ≤ 100、0 ≤ S ≤ 10000、各値 1～100）。各カードで片面を選んで和を S にする H/T 列を一つ出す。不可能なら No。

計算量 O(N(S+1))　メモリ O(N(S+1))

**入力例**

```text
3 10
2 4
3 6
5 8
```

**出力例**

```text
HHH
```

**関連問題**　[ABC204 D](https://atcoder.jp/contests/abc204/tasks/abc204_d) ・ [ABC271 D](https://atcoder.jp/contests/abc271/tasks/abc271_d) ・ [ABC286 D](https://atcoder.jp/contests/abc286/tasks/abc286_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 品物を一つ除いたナップザックDP

i より前と後の最適値を、容量 W の分け方ごとに足して最大を取る。i を必ず使う場合は W−w[i] を両側に分け、最後に v[i] を足せば比較できる。

**入出力**　品物数 N と容量 W、続いて N 組の重さと価値（1 ≤ N,W ≤ 2000、重さ 1～W、価値 0～10⁹）。各品物を高々一つ使い、i 番目だけ使用禁止のときの最大価値を i の順に出す。

計算量 O(NW)　メモリ O(NW)

**入力例**

```text
3 5
2 4
3 6
4 9
```

**出力例**

```text
9 9 10
```

**関連問題**　[ABC441 F](https://atcoder.jp/contests/abc441/tasks/abc441_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 重さ以外の制約・目標以上・個数上限

選んだ枚数を軸に足す、目標を超えた値を同一状態にする、能力値を小さな基数で1整数にまとめるなど、余分な状態を削ってから更新する。

**入出力**　品物数 N、能力数 K、目標 P、選択上限 L と、各品物の K 個の増分（1 ≤ N ≤ 100、1 ≤ K,P ≤ 5、0 ≤ L ≤ N、増分 0～P）。初期値は全て 0。各品物を一度まで、計 L 個以下で全能力を P 以上にする最小個数を出す。不可能なら −1。

計算量 O(NK (P+1)ᴷ)　メモリ O((P+1)ᴷ + K)

**入力例**

```text
4 2 3 2
2 1
1 3
0 1
3 0
```

**出力例**

```text
2
```

**関連問題**　[ABC015 D](https://atcoder.jp/contests/abc015/tasks/abc015_4) ・ [ABC219 D](https://atcoder.jp/contests/abc219/tasks/abc219_d) ・ [ABC322 E](https://atcoder.jp/contests/abc322/tasks/abc322_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 動的計画法（文字列）

### 指定した文字列を部分列として作る個数

目標の先頭から何文字を作ったかを状態にする。1文字を何度も使わないように長い側から逆順に足す。文字の置換候補が複数なら不採用の通り数も増える。

**入出力**　長さ N の文字列 S と長さ M の文字列 T（英小文字、1 ≤ NM ≤ 10⁷）。S から添字を昇順に選び T を作る方法の個数を 1000000007 で割った余りで出す。

計算量 O(NM)　メモリ O(N + M)

**入力例**

```text
ababa aba
```

**出力例**

```text
4
```

**関連問題**　[ABC211 C](https://atcoder.jp/contests/abc211/tasks/abc211_c) ・ [ABC104 D](https://atcoder.jp/contests/abc104/tasks/abc104_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 編集距離と共通部分列の個数

2列の先頭i個とj個を状態にする。最小操作数なら挿入・削除・置換の最小を取り、部分列の個数なら同じ組を二重に数えないよう包除する。

**入出力**　長さ N、M の英小文字列を 2 本与える（各 1～2000）。挿入・削除・置換の最小回数と、同じ部分列を作る添字の組数を順に出す。組数は空列を含め、1000000007 で割った余り。

計算量 O(NM)　メモリ O(NM)

**入力例**

```text
aba aa
```

**出力例**

```text
1 6
```

**関連問題**　[ABC185 E](https://atcoder.jp/contests/abc185/tasks/abc185_e) ・ [ABC130 E](https://atcoder.jp/contests/abc130/tasks/abc130_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 直前K文字や禁止パターンを状態とするDP

次の1文字を追加したときに禁止列が生じるかを判定できる長さだけ持つ。文字集合が小さければ整数マスクで状態を表せる。

**入出力**　N K と A、B、? からなる長さ N の文字列（1 ≤ K ≤ 10、K ≤ N ≤ 1000）。? を A か B に替え、長さ K の回文を連続部分文字列に含まない方法の数を 998244353 で割った余りで出す。

計算量 O((N+K) 2ᴷ)　メモリ O(N + 2ᴷ)

**入力例**

```text
4 3 ????
```

**出力例**

```text
4
```

**関連問題**　[ABC122 D](https://atcoder.jp/contests/abc122/tasks/abc122_d) ・ [ABC359 D](https://atcoder.jp/contests/abc359/tasks/abc359_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## トポロジカルソート

### 前後関係を満たす順序を1つ求める

正しい順序ならどれでもよい。未処理の前提がない頂点をキューから取り出す。

**例**　1の後に2、2の後に3 → 1, 2, 3

計算量 O(N+M)　メモリ O(N+M)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N);
    vector<int> indeg(N, 0);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        indeg.at(b)++;
    }
    queue<int> Q;
    for(int v = 0;v < N;v++){
        if(indeg.at(v) == 0){
            Q.push(v);
        }
    }
    vector<int> order;
    while(!Q.empty()){
        int v = Q.front();
        Q.pop();
        order.push_back(v);
        for(int to : G.at(v)){
            indeg.at(to)--;
            if(indeg.at(to) == 0){
                Q.push(to);
            }
        }
    }
    if((int)order.size() != N){
        cout << -1 << endl;
    }
    else{
        for(int i = 0;i < N;i++){
            cout << order.at(i)+1 << endl;
        }
    }
    return 0;
}
```

### 辞書順で最小の順番を求める

条件を守る順番のうち辞書順最小を求めるなら、入次数0の候補から毎回最小の頂点を選ぶ。

**例**　頂点1〜4で 2 は 1 より先、3 は 4 より先 → 2, 1, 3, 4

計算量 O(M+N log N)　メモリ O(N+M)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // N M、M本の有向辺 a b（aをbより先に処理）。頂点は1始まり
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N);
    vector<int> indeg(N, 0);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        indeg.at(b)++;
    }
    priority_queue<int, vector<int>, greater<int>> Q;
    for(int v = 0;v < N;v++){
        if(indeg.at(v) == 0){
            Q.push(v);
        }
    }
    vector<int> order;
    while(!Q.empty()){
        int v = Q.top();
        Q.pop();
        order.push_back(v);
        for(int to : G.at(v)){
            indeg.at(to)--;
            if(indeg.at(to) == 0){
                Q.push(to);
            }
        }
    }
    if((int)order.size() != N){
        cout << -1 << endl; // 閉路があって並べられない
    }
    else{
        for(int v : order){
            cout << v+1 << endl;
        }
    }
    return 0;
}
```

### 順序が一意か判定し、依存関係の最少日数を出す

入次数0の候補が同時に2個以上あれば順序は一意でない。日数を求める場合は親の日数の最大値に1を足す。未処理頂点が残れば閉路がある。

**入出力**　N M と依存関係 u v が M 個。作業は 0 始まりで各 1 日、u の翌日以降に v を開始できる。実行順が一意なら Unique、複数なら Multiple とし、並行作業を許した最少日数も出力。閉路なら Cycle のみ。

計算量 O(N + M)　メモリ O(N + M)

**入力例**

```text
4 4
0 1
0 2
1 3
2 3
```

**出力例**

```text
Multiple 3
```

**関連問題**　[ABC291 E](https://atcoder.jp/contests/abc291/tasks/abc291_e) ・ [ABC139 E](https://atcoder.jp/contests/abc139/tasks/abc139_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 二次元累積和

### 指定された長方形の和を返す

クエリごとに左上と右下が変わる。指定した行の範囲で、右端までの和から左端の手前までの和を引く。

**例**　上段 [1, 2]、下段 [3, 4] で行 [0, 2)、列 [1, 2) → 2 + 4 = 6

計算量 O(HW+Q)　メモリ O(HW)

⚠︎ 盤面の値を途中で書き換えないとき限定

**long long で安全な目安**　H × W × マスの絶対値の最大値 ≤ 2⁶³−1。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　H × W × マスの絶対値の最大値 ≤ 2⁶³−1
int main(){
    int H, W, Q;
    cin >> H >> W >> Q;
    vector<vector<long long>> S(H+1, vector<long long>(W+1, 0));
    for(int h = 1;h <= H;h++){
        long long row = 0;
        for(int w = 1;w <= W;w++){
            long long x;
            cin >> x;
            row += x;
            S[h][w] = S[h-1][w] + row; // 上の長方形と、この行の左からw個
        }
    }
    for(int i = 0;i < Q;i++){
        int h1, w1, h2, w2;
        cin >> h1 >> w1 >> h2 >> w2; // 行[h1,h2)、列[w1,w2)
        // 同じ行範囲の左端からの和を2つ求め、差を取る
        long long ans = (S[h2][w2] - S[h1][w2]) - (S[h2][w1] - S[h1][w1]);
        cout << ans << '\n';
    }
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int H, W, Q;
    cin >> H >> W >> Q;
    vector<vector<__int128>> S(H+1, vector<__int128>(W+1, 0));
    for(int h = 1;h <= H;h++){
        __int128 row = 0;
        for(int w = 1;w <= W;w++){
            long long x;
            cin >> x;
            row += x;
            S[h][w] = S[h-1][w] + row; // 上の長方形と、この行の左からw個
        }
    }
    for(int i = 0;i < Q;i++){
        int h1, w1, h2, w2;
        cin >> h1 >> w1 >> h2 >> w2; // 行[h1,h2)、列[w1,w2)
        // 同じ行範囲の左端からの和を2つ求め、差を取る
        __int128 ans = (S[h2][w2] - S[h1][w2]) - (S[h2][w1] - S[h1][w1]);
        cout << decimal(ans) << '\n';
    }
    return 0;
}
```

</details>

### 同じ大きさの長方形で和を最大化する

高さ A と幅 B が固定で位置だけが自由。左上を1マスずつずらし、各長方形の和を定数時間で比べる。

**例**　上段 [1, 2, 3]、下段 [4, 5, 6] で 2×2 → 左が12、右が16なので最大16

計算量 O(HW)　メモリ O(HW)

⚠︎ 1 ≤ A ≤ H、1 ≤ B ≤ W。

**long long で安全な目安**　H × W × マスの絶対値の最大値 ≤ 2⁶³−1。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　H × W × マスの絶対値の最大値 ≤ 2⁶³−1
int main(){
    int H, W, A, B;
    cin >> H >> W >> A >> B;
    vector<vector<long long>> S(H+1, vector<long long>(W+1));
    for(int h = 1;h <= H;h++){
        long long row = 0;
        for(int w = 1;w <= W;w++){
            long long x;
            cin >> x;
            row += x;
            S[h][w] = S[h-1][w] + row;
        }
    }
    long long best = S[A][B];
    for(int h = A;h <= H;h++){
        for(int w = B;w <= W;w++){
            long long sum = (S[h][w] - S[h-A][w]) - (S[h][w-B] - S[h-A][w-B]);
            best = max(best, sum);
        }
    }
    cout << best << endl;
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int H, W, A, B;
    cin >> H >> W >> A >> B;
    vector<vector<__int128>> S(H+1, vector<__int128>(W+1));
    for(int h = 1;h <= H;h++){
        __int128 row = 0;
        for(int w = 1;w <= W;w++){
            long long x;
            cin >> x;
            row += x;
            S[h][w] = S[h-1][w] + row;
        }
    }
    __int128 best = S[A][B];
    for(int h = A;h <= H;h++){
        for(int w = B;w <= W;w++){
            __int128 sum = (S[h][w] - S[h-A][w]) - (S[h][w-B] - S[h-A][w-B]);
            best = max(best, sum);
        }
    }
    cout << decimal(best) << endl;
    return 0;
}
```

</details>

## 二部グラフ判定

### 隣り合う頂点を別の色にできるか調べる

2色に分ける制約がある。辺の両端を反対色に塗り、すでに同色なら矛盾する。

**例**　三角形 1–2–3–1 → 1の隣の2と3が同色になり、辺 2–3 で矛盾するため No

計算量 O(N+M)　メモリ O(N+M)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // N M、M本の無向辺（頂点1始まり）。塗り分け可能ならYes。
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    vector<int> color(N, -1);
    bool ok = true;
    for(int s = 0;s < N;s++){
        if(color.at(s) != -1){continue;}
        queue<int> Q;
        color.at(s) = 0;
        Q.push(s);
        while(!Q.empty()){
            int v = Q.front();
            Q.pop();
            for(int i = 0;i < (int)G.at(v).size();i++){
                int to = G.at(v).at(i);
                if(color.at(to) == -1){
                    color.at(to) = 1-color.at(v);
                    Q.push(to);
                }
                else if(color.at(to) == color.at(v)){
                    ok = false;
                }
            }
        }
    }
    cout << (ok ? "Yes" : "No") << endl;
    return 0;
}
```

### 二部グラフの色ごとの人数から追加可能な辺を数える

成分内は異なる色同士の積から既存辺を引く。別成分なら片方の色を反転できる。オンラインなら代表との色差を持つDSUに発展する。

**入出力**　N M と単純無向グラフの辺 u v が M 本（0 始まり）。1 本だけ追加しても二部グラフになる未接続の頂点の組数を出力。元から二部グラフでなければ 0。

計算量 O(N + M)　メモリ O(N + M)

**入力例**

```text
5 3
0 1
1 2
3 4
```

**出力例**

```text
6
```

**関連問題**　[ABC282 D](https://atcoder.jp/contests/abc282/tasks/abc282_d) ・ [ABC451 F](https://atcoder.jp/contests/abc451/tasks/abc451_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 二変数の単調性と二点走査

### 固定する変数を選び、残りを二点走査で絞る

一方を増やしたとき条件の境界が同じ向きにしか動かないなら、境界を毎回探し直す必要はない。三角形の辺や2冊の本の山、単調な二変数関数などに使える。

**入出力**　N と N 本の棒の長さ（1〜10⁹）。N ≤ 5000。3本の添字を選んで面積が正の三角形にできる組数を出力。

計算量 O(N²)　メモリ O(N)

**入力例**

```text
4
2 3 4 5
```

**出力例**

```text
3
```

**関連問題**　[ABC143 D](https://atcoder.jp/contests/abc143/tasks/abc143_d) ・ [ABC246 D](https://atcoder.jp/contests/abc246/tasks/abc246_d) ・ [ABC172 C](https://atcoder.jp/contests/abc172/tasks/abc172_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<ll> a(n);
    for (ll& x : a) cin >> x;
    sort(a.begin(), a.end());
    ll ans = 0;
    for (int k = 2; k < n; ++k) {  // 最長辺を固定
        int i = 0, j = k-1;
        while (i < j) {
            if (a[i] + a[j] > a[k]) {
                ans += j-i;  // i から j-1 まで全部成立
                --j;
            } else ++i;
        }
    }
    cout << ans << '\n';
}
```

## 配列の位置と更新の管理

### 逆順列で値から現在位置を引く

値が重複しない順列なら pos[a[i]] = i を初期化し、位置と値を双方向に引けるようにする。交換後は動いた 2 要素の pos だけ更新すれば、毎回の探索が不要になる。

**入出力**　N Q、1〜N の順列、Q 個の値 x を読む。各 x と右隣を交換し、右端なら左隣と交換。最後の順列を出力。2 ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵。

計算量 O(N + Q)　メモリ O(N)

**入力例**

```text
4 3
2 4 1 3
4
3
1
```

**出力例**

```text
2 3 1 4
```

**関連問題**　[ABC217 C](https://atcoder.jp/contests/abc217/tasks/abc217_c) ・ [ABC250 C](https://atcoder.jp/contests/abc250/tasks/abc250_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 先頭位置だけを変えて巡回シフト

先頭が元の配列のどこにあるかを記録し、左回転で増やし、右回転で減らして 0〜N−1 に戻す。値が変わらないなら元の配列を 2 周並べた累積和を作ると、末尾をまたぐ区間和も 1 回の引き算で求まる。

**入出力**　N Q、長さ N の配列、Q 操作。1 k は右に k 個回転（負なら左）、2 l r は現在の [l,r) の和を出力。0 ≤ l ≤ r ≤ N、N ≥ 1、2周の絶対値の和は long long 内。

計算量 O(N+Q)　メモリ O(N)

**入力例**

```text
4 3
1 2 3 4
1 1
2 0 2
2 2 4
```

**出力例**

```text
5
5
```

**関連問題**　[ABC258 C](https://atcoder.jp/contests/abc258/tasks/abc258_c) ・ [ABC425 C](https://atcoder.jp/contests/abc425/tasks/abc425_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, q;
    cin >> n >> q;
    vector<ll> a(n), s(2*n+1);
    for (ll& x : a) cin >> x;
    for (int i = 0; i < 2*n; ++i) s[i+1] = s[i]+a[i%n];
    int head = 0;
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            ll k;
            cin >> k;
            head = (head-k%n+n)%n;
        } else {
            int l, r;
            cin >> l >> r;
            cout << s[head+r]-s[head+l] << '\n';
        }
    }
}
```

### 一括代入を更新時刻で管理

全体の代入値と時刻を記録し、各要素にはその後の加算分と最終更新時刻を持つ。全体代入より古い加算分を 0 と扱い、最初の全体代入までは入力値を初期値として使う。

**入出力**　N Q、配列 A、Q 件の操作を読む。1 x で全要素を x に代入、2 i x で A[i] に x を加算、3 i で A[i] を出力。0 始まり。N, Q ≤ 2×10⁵、入力値の絶対値は 10⁹ 以下。

計算量 O(N + Q)　メモリ O(N)

**入力例**

```text
3 7
4 5 6
3 1
2 1 10
1 7
3 1
2 2 -1
3 2
3 0
```

**出力例**

```text
5
7
6
7
```

**関連問題**　[ABC278 D](https://atcoder.jp/contests/abc278/tasks/abc278_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 双方向リストを前後2配列で管理する

値から場所をすぐ引ける場合、挿入と削除では隣のリンクだけを書き換える。先頭・末尾に番兵を置くと端の処理を減らせる。

**入出力**　N Q、相異なる N 個の値、Q 件の操作を読む。1 x y は x の直後に未使用の y を挿入、2 x は x を削除。各 x は操作時に存在する。最後の列を出力。N, Q ≤ 2×10⁵、値は 1〜V（V = 4×10⁵）。

計算量 O(V + N + Q)　メモリ O(V)

**入力例**

```text
3 4
3 1 4
1 1 5
2 3
1 4 9
2 4
```

**出力例**

```text
1 5 9
```

**関連問題**　[ABC225 D](https://atcoder.jp/contests/abc225/tasks/abc225_d) ・ [ABC344 E](https://atcoder.jp/contests/abc344/tasks/abc344_e) ・ [ABC421 F](https://atcoder.jp/contests/abc421/tasks/abc421_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

## 掃き出し法（GF(2)）

### GF(2)の連立方程式をXORで掃き出す

各変数の値が0か1で、条件をXORの等式に直せる場合に使う。行同士のXORである変数を消し、矛盾する行があれば解なし。ABC276 Exでは行列の条件の一部をこの形に変換する。

**入出力**　変数数 N と式数 M（各 1～500）、次に各式を長さ N の 01 列と右辺のビットで与える。1 の列の変数の XOR が右辺になる解を一つ、なければ No と出す。

計算量 O(NM + M min(N,M) ⌈501/64⌉)　メモリ O(M ⌈501/64⌉ + N)

**入力例**

```text
3 3
110 1
011 0
001 1
```

**出力例**

```text
011
```

**関連問題**　[ABC276 Ex](https://atcoder.jp/contests/abc276/tasks/abc276_h)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 幅優先探索（BFS）

### 1つの始点から全頂点までの距離を求める

出発地点が1つで、無向辺を何本通るかが問われる。頂点1から近い順に調べ、未到達は −1 とする。

**例**　4頂点で道が 1–2–3 だけ → 距離は [0, 1, 2, −1]

計算量 O(N+M)　メモリ O(N+M)

⚠︎ すべてのルートを同じ1回の移動として数えられるとき限定

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 入力: N M、続いてM本の無向辺 a b (頂点は1始まり)。N >= 1
// 出力: 頂点1から各頂点への最短距離。到達不可は-1
int main(){
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    vector<int> dist(N, -1);
    queue<int> Q;
    dist.at(0) = 0;
    Q.push(0);
    while(!Q.empty()){
        int v = Q.front();
        Q.pop();
        for(int to : G.at(v)){
            if(dist.at(to) != -1){
                continue;
            }
            dist.at(to) = dist.at(v)+1;
            Q.push(to);
        }
    }
    for(int d : dist){
        cout << d << '\n';
    }
}
```

### 各頂点から最寄りの始点までの距離を求める

どの拠点からでも出発できるなら、全拠点を距離0で先にキューへ入れる。

**例**　道が 1–2–3–4–5、拠点が 1 と 5 → 各頂点までの距離は 0, 1, 2, 1, 0

計算量 O(N+M)　メモリ O(N+M)

⚠︎ どの辺も1回の移動として数えられるとき限定

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // N M K、K個の始点（K ≤ N）、M本の無向辺。頂点は1始まり
    int N, M, K;
    cin >> N >> M >> K;
    vector<int> dist(N, -1);
    queue<int> Q;
    for(int i = 0;i < K;i++){
        int s;
        cin >> s;
        s--;
        if(dist.at(s) == -1){
            dist.at(s) = 0;
            Q.push(s);
        }
    }
    vector<vector<int>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    while(!Q.empty()){
        int v = Q.front();
        Q.pop();
        for(int to : G.at(v)){
            if(dist.at(to) != -1){
                continue;
            }
            dist.at(to) = dist.at(v)+1;
            Q.push(to);
        }
    }
    for(int d : dist){
        cout << d << endl; // どの始点からも届かなければ-1
    }
    return 0;
}
```

### 頂点1からNへの最短経路を復元する

最少の移動回数で通る頂点を答えるなら、最初に到達したときの直前の頂点を記録する。

**例**　道が 1–2, 2–3, 3–4, 1–3 → 最短経路は 1 → 3 → 4

計算量 O(N+M)　メモリ O(N+M)

⚠︎ 各辺は1回の移動。最短経路が複数あれば1つを出力し、届かなければ−1。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // N M、M本の無向辺。頂点は1始まり、N ≥ 1
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    vector<int> parent(N, -1);
    queue<int> Q;
    parent.at(0) = 0; // 始点も訪問済みにする
    Q.push(0);
    while(!Q.empty()){
        int v = Q.front();
        Q.pop();
        for(int to : G.at(v)){
            if(parent.at(to) != -1){
                continue;
            }
            parent.at(to) = v;
            Q.push(to);
        }
    }
    if(parent.at(N-1) == -1){
        cout << -1 << endl;
        return 0;
    }
    vector<int> path;
    for(int v = N-1;v != 0;v = parent.at(v)){
        path.push_back(v+1);
    }
    path.push_back(1);
    reverse(path.begin(), path.end());
    for(int i = 0;i < (int)path.size();i++){
        if(i > 0) cout << " ";
        cout << path.at(i);
    }
    cout << endl;
    return 0;
}
```

### BFSで最短距離と一緒に最短経路の本数を数える

始点の通り数を1にする。初めて距離が決まったら親の通り数を入れ、同じ最短距離で来たときも加算する。キューに入れるのは初回だけ。

**入出力**　N M と無向辺 u v が M 本。頂点 0 から N−1 までの最短距離と最短経路数を 10⁹+7 で割った余りを出力。到達不能なら −1 0。

計算量 O(N + M)　メモリ O(N + M)

**入力例**

```text
4 4
0 1
0 2
1 3
2 3
```

**出力例**

```text
2 2
```

**関連問題**　[ABC021 C](https://atcoder.jp/contests/abc021/tasks/abc021_c) ・ [ABC211 D](https://atcoder.jp/contests/abc211/tasks/abc211_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 同じ組の人への移動を仮想頂点で表す

組ごとに仮想頂点を作り、メンバー全員と結ぶ。人→組→人の2辺で1手なので、BFS の距離を2で割る。必要な辺は延べ人数分で済む。

**入出力**　N 人、M 組。続く M 行は組の人数 K とメンバー K 人の番号（0 始まり）。S は延べ人数。同じ組の人へ 1 手で移れるとき、0 から N−1 までの最小手数を出力。到達不能なら −1。

計算量 O(N + M + S)　メモリ O(N + M + S)

**入力例**

```text
5 2
3 0 1 2
3 1 3 4
```

**出力例**

```text
2
```

**関連問題**　[ABC302 F](https://atcoder.jp/contests/abc302/tasks/abc302_f) ・ [ABC463 E](https://atcoder.jp/contests/abc463/tasks/abc463_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 状態を増やした最短路

ABC277 E は頂点とスイッチを押した回数の偶奇を組にし、切替え 0・移動 1 の 0-1 BFS で解ける。ABC395 E は辺の向きを状態に加え、反転コストを含めて Dijkstra で解く。

**入出力**　N M K、無向辺 u v b が M 本、切替可能な K 頂点。開始時のモードは 0。辺はモードが b（0 または 1）のときだけ渡れる。切替は無料。頂点 0 から N−1 までの最小移動回数を出力。到達不能なら −1。

計算量 O(N + M + K)　メモリ O(N + M)

**入力例**

```text
4 3 1
0 1 0
1 2 1
2 3 1
1
```

**出力例**

```text
3
```

**関連問題**　[ABC277 E](https://atcoder.jp/contests/abc277/tasks/abc277_e)（[解説](https://atcoder.jp/contests/abc277/editorial/5204)） ・ [ABC395 E](https://atcoder.jp/contests/abc395/tasks/abc395_e)（[解説](https://atcoder.jp/contests/abc395/editorial/12609)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 2人や両端の位置を組にした積グラフ

2人が同時に動く場合や、経路の両端から同じ文字を足す場合は、頂点の組を1状態とする。状態数は元の頂点数の二乗になる。

**入出力**　N M、各頂点の色 N 個、無向辺 u v が M 本。頂点 0 と N−1 で始めた 2 人が毎手同時に 1 辺進む。移動後の 2 色は異なる必要がある。位置を交換する最小手数を出力。不可能なら −1。

計算量 O(N² + M²)　メモリ O(N² + M)

**入力例**

```text
4 3
0 1 0 1
0 1
1 2
2 3
```

**出力例**

```text
3
```

**関連問題**　[ABC289 E](https://atcoder.jp/contests/abc289/tasks/abc289_e) ・ [ABC339 D](https://atcoder.jp/contests/abc339/tasks/abc339_d) ・ [ABC197 F](https://atcoder.jp/contests/abc197/tasks/abc197_f) ・ [ABC394 E](https://atcoder.jp/contests/abc394/tasks/abc394_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 後から目標が増える到達可能性判定

辺を逆向きに持ち、新しい目標からまだ印のない頂点だけを訪れる。目標が増える一方なら各頂点・辺を何度も調べ直さずに済む。

**入出力**　N M Q と有向辺 u v が M 本（頂点は 0 始まり）。最初は目標なし。1 v で目標を追加し、2 v で v からいずれかの目標へ到達できるかを Yes / No で出力。距離 0 も許す。

計算量 全操作で O(N + M + Q)　メモリ O(N + M)

**入力例**

```text
4 3 5
0 1
1 2
3 0
2 0
1 1
2 3
2 2
2 1
```

**出力例**

```text
No
Yes
No
Yes
```

**関連問題**　[ABC435 D](https://atcoder.jp/contests/abc435/tasks/abc435_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 最短経路の復元を使った再探索の削減

辺を一本ずつ除いた答えを調べるとき、まず最短経路を一つ復元する。その経路上にない辺を除いても元の最短距離は保たれる。

**入出力**　N M と有向辺 u v が M 本。各辺を単独で削除した場合の頂点 0 から N−1 への最短距離を入力順に出力。到達不能なら −1。

計算量 O((L + 1)(N + M))（L は元の最短距離、未到達なら 0）　メモリ O(N + M)

**入力例**

```text
4 4
0 1
1 3
1 2
2 3
```

**出力例**

```text
-1
3
2
2
```

**関連問題**　[ABC218 F](https://atcoder.jp/contests/abc218/tasks/abc218_f)（[解説](https://atcoder.jp/contests/abc218/editorial/2606)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 辺数や通過回数の偶奇・剰余を状態に加える

各頂点を剰余の数だけ複製する。長さが3の倍数なら余り0で到着する状態を目標にする。偶数歩と奇数歩を区別したいなら2層にする。

**入出力**　N M K と有向辺 u v が M 本。頂点 0 から N−1 へ K 歩を 1 組として移動する。必要な組数の最小値を出力。不可能なら −1。K ≥ 1、KN ≤ 10⁷。

計算量 O(K(N + M))　メモリ O(KN + M)

**入力例**

```text
5 5 3
0 4
0 1
1 2
2 4
4 3
```

**出力例**

```text
1
```

**関連問題**　[ABC132 E](https://atcoder.jp/contests/abc132/tasks/abc132_e) ・ [ABC460 D](https://atcoder.jp/contests/abc460/tasks/abc460_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 半分全列挙

### 半分全列挙

ABC184 F は集合を二分し、片側の部分和をソートして予算内の最大和を探す。ABC326 F は縦横を独立に解き、各軸で符号付き和が目標になる選択を復元する。

**入出力**　N T と N 個の非負整数。N ≤ 40、各値と T は 0〜10¹⁶。各要素を高々1回選び、T 以下の最大和を出力。

計算量 O(N × 2^⌈N/2⌉)　メモリ O(2^⌈N/2⌉)

**入力例**

```text
5 17
2 6 9 11 14
```

**出力例**

```text
17
```

**関連問題**　[ABC184 F](https://atcoder.jp/contests/abc184/tasks/abc184_f)（[解説](https://atcoder.jp/contests/abc184/editorial/376)） ・ [ABC326 F](https://atcoder.jp/contests/abc326/tasks/abc326_f)（[解説](https://atcoder.jp/contests/abc326/editorial/7476)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

vector<ll> sums(const vector<ll>& a, int l, int r) {
    vector<ll> s{0};
    for (int i = l; i < r; ++i) {
        int size = s.size();
        for (int j = 0; j < size; ++j) s.push_back(s[j] + a[i]);
    }
    return s;
}
int main() {
    int n;
    ll t;
    cin >> n >> t;
    vector<ll> a(n);
    for (ll& x : a) cin >> x;
    auto left = sums(a, 0, n/2), right = sums(a, n/2, n);
    sort(right.begin(), right.end());
    ll ans = 0;
    for (ll x : left) if (x <= t) {
        auto it = upper_bound(right.begin(), right.end(), t - x);
        ans = max(ans, x + *prev(it));  // 空集合の和 0 が必ず候補に残る
    }
    cout << ans << '\n';
}
```

## ビット全探索

### 個数を決めずに和がKになる選び方を数える

選ぶ個数に制限がない。各ビットを選ぶかどうかに対応させ、添字の集合ごとに合計する。

**例**　[2, 3, 5]、K=5 → {2, 3} と {5} の2通り

計算量 O(N × 2ᴺ)　メモリ O(N)

⚠︎ 何も選ばない場合も数える。Nは20前後までが目安。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    long long K;
    cin >> N >> K;
    vector<long long> A(N);
    for(int i = 0;i < N;i++){
        cin >> A.at(i);
    }
    long long ans = 0;
    for(long long bit = 0;bit < (1LL << N);bit++){
        __int128 sum = 0; // 選んだ値の合計だけは long long を超える場合がある
        for(int i = 0;i < N;i++){
            if((bit >> i) & 1LL){
                sum += A.at(i);
            }
        }
        if(sum == K){
            ans++;
        }
    }
    cout << ans << endl;
    return 0;
}
```

### ちょうどR個を選んで和をKにする

個数にも制限がある。立っているビットの数が R の集合だけを調べて、合計が K になる選び方を数える。

**例**　[2, 3, 5]、R=2、K=5 → {5} は1個なので除き、{2, 3} の1通り

計算量 O(N × 2ᴺ)　メモリ O(N)

⚠︎ N は20前後までが目安。同じ値でも添字が違えば別の選び方。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N, R;
    long long K;
    cin >> N >> R >> K;
    vector<long long> A(N);
    for(long long &x : A){
        cin >> x;
    }
    long long ans = 0;
    for(unsigned long long bit = 0;bit < (1ULL << N);bit++){
        if(popcount(bit) != R){
            continue;
        }
        __int128 sum = 0; // 選んだ値の合計だけは long long を超える場合がある
        for(int i = 0;i < N;i++){
            if((bit >> i) & 1ULL){
                sum += A.at(i);
            }
        }
        if(sum == K){
            ans++;
        }
    }
    cout << ans << endl;
    return 0;
}
```

## bit DP（集合DP）

### bit DP で巡回費用を最小化

ABC180 E は訪問済み集合と最後の都市ごとに最小費用を持ち、全都市を訪れて出発点に戻る。ABC274 E は任意で寄れる加速地点も集合に含め、現在の速度を求める。 順列全探索のO(N!)から、代表的な巡回型ではO(N²·2^N)に減らせる。

**入出力**　都市数 N と N×N の移動費用表 C（2 ≤ N ≤ 18、0 ≤ C[i][j] ≤ 10⁹）。都市 0 から出発し、他の都市を一度ずつ訪れて都市 0 に戻る最小費用を出す。

計算量 O(N² 2ᴺ)　メモリ O(N 2ᴺ)

**入力例**

```text
3
0 2 8
4 0 3
1 7 0
```

**出力例**

```text
6
```

**関連問題**　[ABC180 E](https://atcoder.jp/contests/abc180/tasks/abc180_e)（[解説](https://atcoder.jp/contests/abc180/editorial/249)） ・ [ABC274 E](https://atcoder.jp/contests/abc274/tasks/abc274_e)（[解説](https://atcoder.jp/contests/abc274/editorial/5020)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### BFS と bit DP で制限時間内の回収数を最大化

スタート・回収地点・ゴールからそれぞれ BFS を行い、地点間の距離だけを使って回収順を最適化する。

**入出力**　H W T と盤面（H,W ≤ 300、T ≤ 10⁸）。S から G へ壁 # を避け上下左右に T 歩以内で移動し、通過できる異なる o の最大数を出す。空きは .、o は K ≤ 17 個。到達不可なら −1。

計算量 O((K+2)HW + (K+1)² 2ᴷ)　メモリ O(HW + (K+1) 2ᴷ)

**入力例**

```text
3 5 6
S.o.G
.#.#.
o....
```

**出力例**

```text
1
```

**関連問題**　[ABC301 E](https://atcoder.jp/contests/abc301/tasks/abc301_e)（[解説](https://atcoder.jp/contests/abc301/editorial/6343)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### bit DP で重み付きペア選択

処理済みの頂点集合をビット列で持つ。最初の未処理頂点を選び、相手にする未処理頂点を試す。頂点を使わない遷移も入れて重みの総和を最大化する。

**入出力**　N と N×N の対称な重み表（N ≤ 20、各重みの絶対値 ≤ 10⁹）。各頂点を高々一度だけ使い、いくつかのペアを選んだ重みの最大合計を出す。

計算量 O(N 2ᴺ)　メモリ O(2ᴺ + N²)

**入力例**

```text
3
0 3 7
3 0 4
7 4 0
```

**出力例**

```text
7
```

**関連問題**　[ABC318 D](https://atcoder.jp/contests/abc318/tasks/abc318_d)（[解説](https://atcoder.jp/contests/abc318/editorial/7066)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 使用済みの種類と末尾の種類を覚えるDP

同じ種類は連続してしか使えない部分列を数える。末尾と同じ種類を続けるか、まだ使っていない種類を始める。

**入出力**　文字種数 K と長さ N の文字列 S（1 ≤ K ≤ 10、N ≤ 1000、A から始まる K 種類）。同じ文字が必ず一まとまりになる空でない部分列を添字で区別し、個数を 998244353 で割った余りで出す。

計算量 O(N K 2ᴷ)　メモリ O(K 2ᴷ + N)

**入力例**

```text
2 ABA
```

**出力例**

```text
6
```

**関連問題**　[ABC215 E](https://atcoder.jp/contests/abc215/tasks/abc215_e)（[解説](https://atcoder.jp/contests/abc215/editorial/2483)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 集合を分割する部分集合DP

未使用の最小要素を含む集合だけを次のグループとして試すと、同じ分割の順番違いを避けられる。全マスクの部分マスク列挙は合計O(3^N)。

**入出力**　N M と無向辺 M 本を与える（頂点 0～N−1、1 ≤ N ≤ 16）。同じ組のどの 2 頂点も直接つながるように全頂点を分ける。必要な組の最小数を出す。

計算量 O(3ᴺ + M)　メモリ O(2ᴺ + N)

**入力例**

```text
5 5
0 1
0 2
1 2
2 3
3 4
```

**出力例**

```text
2
```

**関連問題**　[ABC187 F](https://atcoder.jp/contests/abc187/tasks/abc187_f) ・ [ABC213 G](https://atcoder.jp/contests/abc213/tasks/abc213_g)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## Functional Graph（関数グラフ）

### 各頂点から出る辺が1本のときに閉路と到達数を求める

ABC296 E は入次数 0 の頂点を繰り返し除き、閉路上の頂点数を数える。ABC357 E は各閉路の長さを初期値にし、除去の逆順に到達可能な頂点数を求めて合計する。

**入出力**　N と各頂点の行き先 N 個（0 始まり）。閉路上の頂点数と、到達可能な順序対 (始点, 終点) の総数を出力。自分自身も数える。

計算量 O(N)　メモリ O(N)

**入力例**

```text
5
1 2 1 2 4
```

**出力例**

```text
3 11
```

**関連問題**　[ABC296 E](https://atcoder.jp/contests/abc296/tasks/abc296_e)（[解説](https://atcoder.jp/contests/abc296/editorial/6116)） ・ [ABC357 E](https://atcoder.jp/contests/abc357/tasks/abc357_e)（[解説](https://atcoder.jp/contests/abc357/editorial/10185)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 周期検出で移動の前半と繰り返しを分ける

各状態を初めて訪れた手数と、そこまでの合計を記録する。2度目に同じ状態に来たら、残りを周期の商と余りに分ける。始点が一つなら表が小さく済む。

**入出力**　N K と各頂点の行き先 N 個、得点 N 個。頂点 0 から K 回、現在地の得点を受け取ってから移動する。最後の頂点と合計点を出力。0 ≤ K ≤ 10¹⁸、得点は 0〜9。

計算量 O(N)　メモリ O(N)

**入力例**

```text
4 8
1 2 3 1
1 2 3 4
```

**出力例**

```text
2 21
```

**関連問題**　[ABC167 D](https://atcoder.jp/contests/abc167/tasks/abc167_d) ・ [ABC179 E](https://atcoder.jp/contests/abc179/tasks/abc179_e) ・ [ABC241 E](https://atcoder.jp/contests/abc241/tasks/abc241_e) ・ [ABC258 E](https://atcoder.jp/contests/abc258/tasks/abc258_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## Fenwick Tree（BIT）

### Fenwick Treeで更新を含む区間和を求める

配列の1点が何度も変わると累積和の作り直しは重い。差をaddし、半開区間の和をsum(l,r)で取る。値を添字にすると、直前までに見た自分より大きい値の個数を数えて転倒数を計算できる。

**入出力**　N Q、配列 A、Q 件の操作を読む。0 始まりで 1 i x は A[i] を x に変更、2 l r は [l, r) の和を出力。N, Q ≤ 2×10⁵、値の絶対値は 10⁹ 以下。

計算量 O((N + Q) log N)　メモリ O(N)

**入力例**

```text
4 4
2 7 1 8
2 1 4
1 1 3
2 0 2
2 2 2
```

**出力例**

```text
16
5
0
```

**関連問題**　[ABC190 F](https://atcoder.jp/contests/abc190/tasks/abc190_f) ・ [ABC174 F](https://atcoder.jp/contests/abc174/tasks/abc174_f) ・ [ABC452 F](https://atcoder.jp/contests/abc452/tasks/abc452_f)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### Fenwick Tree で転倒数と巡回シフトの差分を求める

左から値を追加し、自分より大きい既出要素を数える。0〜N−1 の順列の先頭 x を末尾に移すと、転倒数は N−1−2x だけ変化する。

**入出力**　N と 0〜N−1 の順列を読む。左に 0, 1, …, N−1 個ずつ巡回シフトした各列の転倒数を出力。1 ≤ N ≤ 2×10⁵。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
1 3 0 2
```

**出力例**

```text
3
4
1
4
```

**関連問題**　[ABC190 F](https://atcoder.jp/contests/abc190/tasks/abc190_f)（[解説](https://atcoder.jp/contests/abc190/editorial/631)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### 座標圧縮と重み付き Fenwick Tree

部分列の両端 i < j で A[i] ≤ A[j] なら間の選び方は 2^(j−i−1) 通り。2^(j−1) と 2^(−i) に分け、後者を法上の逆元で求めて値別に加算する。

**入出力**　N と整数列 A を読む。長さ 2 以上で最初の値が最後の値以下の部分列の個数を 998244353 で割った余りを出力。添字の選び方を区別する。N ≤ 2×10⁵、|値| ≤ 10⁹。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
1 3 2 3
```

**出力例**

```text
10
```

**関連問題**　[ABC221 E](https://atcoder.jp/contests/abc221/tasks/abc221_e)（[解説](https://atcoder.jp/contests/abc221/editorial/2718)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

## 深さ優先探索（DFS）

### 始点から到達できる頂点を列挙する

距離は不要で、道が続く限り先へ進みたい。スタックを使い、訪問した頂点を順に出力する。

**例**　道が 1–2–3、頂点4は孤立。2からこの入力順で探索 → 2, 1, 3

計算量 O(N+M)　メモリ O(N+M)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // N M、M本の無向辺（頂点1始まり）、開始頂点。訪問順を出力。
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    int start;
    cin >> start;
    start--;
    vector<char> seen(N, false);
    vector<int> st = {start};
    while(!st.empty()){
        int v = st.back();
        st.pop_back();
        if(seen.at(v)){continue;}
        seen.at(v) = true;
        cout << v+1 << endl;
        for(int i = (int)G.at(v).size()-1;i >= 0;i--){
            int to = G.at(v).at(i);
            if(!seen.at(to)){
                st.push_back(to);
            }
        }
    }
    return 0;
}
```

### DFSの帰りに訪問印や個数を元に戻す

経路に入った頂点に印を付け、戻るときに外す。別の枝では同じ頂点を再び使える。全頂点を始点に試すと、完全グラフでは単純パスの数が N! の規模になる。

**入出力**　N M と単純無向グラフの辺 u v w が M 本。頂点は 0 始まり、N ≤ 10、重みは 0 以上 10⁹ 以下。始点を自由に選び、同じ頂点を二度通らない経路の最大重みを出力。

計算量 O(N × N!)　メモリ O(N + M)

**入力例**

```text
4 4
0 1 3
0 2 2
1 2 1
1 3 5
```

**出力例**

```text
10
```

**関連問題**　[ABC317 C](https://atcoder.jp/contests/abc317/tasks/abc317_c) ・ [ABC198 E](https://atcoder.jp/contests/abc198/tasks/abc198_e) ・ [ABC448 D](https://atcoder.jp/contests/abc448/tasks/abc448_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 木で親・深さ・部分木サイズをまとめて求める

親を記録しながら訪問順を作り、逆順に各部分木の結果を親へ渡す。往路で祖先からの加算を伝え、復路では子の人数や最良値を集める。

**入出力**　N と木の無向辺 u v が N−1 本。頂点 0 を根とし、頂点番号順に親（根は −1）、深さ、本人を含む部分木のサイズを出力。

計算量 O(N)　メモリ O(N)

**入力例**

```text
4
0 1
0 2
1 3
```

**出力例**

```text
-1 0 4
0 1 2
0 1 1
1 2 1
```

**関連問題**　[ABC138 D](https://atcoder.jp/contests/abc138/tasks/abc138_d) ・ [ABC026 C](https://atcoder.jp/contests/abc026/tasks/abc026_c) ・ [ABC220 F](https://atcoder.jp/contests/abc220/tasks/abc220_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## ペア数の数え上げ（同じ値）

### 配列全体の同じ値のペアを数える

値を1つ読むたびに、同じ値が前に出た回数だけペアが増える。計 c 回なら 0+1+…+(c−1) = c(c−1)/2 組。

**例**　[2, 2, 2, 3, 3] → 2のペアが3組、3のペアが1組で計4組

計算量 O(N log N)　メモリ O(値の種類数)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    map<long long, int> cnt;
    long long ans = 0;
    for(int i = 0;i < N;i++){
        long long x;
        cin >> x;
        auto& count = cnt[x];
        ans += count; // これまでに読んだ同じ値の個数
        count++;
    }
    cout << ans << endl;
    return 0;
}
```

### 1個ずつ除いた後のペア数を返す

各添字について、その1個だけを除く独立した質問。値が c 個あるなら、取り除いた1個が組んでいた c−1 組だけ減る。

**例**　[2, 2, 2, 3, 3] は計4組。2を1個除くと2組、3を1個除くと3組

計算量 O(N log N)　メモリ O(N)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    cin >> N;
    vector<long long> A(N);
    map<long long, long long> freq;
    long long pairs = 0;
    for(long long &x : A){
        cin >> x;
        auto& count = freq[x];
        pairs += count;
        count++;
    }
    for(long long x : A){
        cout << pairs - (freq[x]-1) << '\n';
    }
    return 0;
}
```

### 離れた位置を結ぶ条件を移項してペアにする

i < j の条件 j−i = A[i]+A[j] を i+A[i] = j−A[j] に直す。j を左から走査し、j−A[j] の登録数を答えに足してから j+A[j] を登録すると、自分や未来の位置を数えずに済む。

**入出力**　N と N 個の整数 A（1 ≤ N ≤ 2×10⁵、|A[i]| ≤ 10⁹）。i < j かつ j−i = A[i]+A[j] となる組数を出す。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
1 0 1 2
```

**出力例**

```text
5
```

**関連問題**　[ABC166 E](https://atcoder.jp/contests/abc166/tasks/abc166_e) ・ [ABC417 C](https://atcoder.jp/contests/abc417/tasks/abc417_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### アナグラムを同じキーにそろえる

各文字列をソートしたもの、または文字ごとの個数を並べた配列をキーにして既出数を加算する。同じ文字が何回現れたかもキーに含める。

**入出力**　N 個の空でない英小文字列を入力。文字を並べ替えて一致する添字ペアの数を出力。L は総文字数、M は最大文字列長。

計算量 O(L log(N+1))　メモリ O(26N + M)

**入力例**

```text
4
eat
tea
aaa
ate
```

**出力例**

```text
3
```

**関連問題**　[ABC137 C](https://atcoder.jp/contests/abc137/tasks/abc137_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    map<array<int,26>,ll> freq;
    ll pairs = 0;
    while (n--) {
        string s;
        cin >> s;
        array<int,26> count{};
        for (char c : s) ++count[c-'a'];
        pairs += freq[count]++;
    }
    cout << pairs << '\n';
}
```

## 閉路の検出と分解

### 閉路を実際に一つ取り出す

未訪問・探索中・処理済みの3色を分け、探索中の頂点へ戻る辺を見つけたら親をたどる。最短閉路を要求されるときは全始点BFSも検討する。

**入出力**　N M と有向辺 u v が M 本（0 始まり）。閉路を 1 つ見つけて頂点数と通る順番を出力。最後から先頭へ戻る辺は省略。存在しなければ −1。

計算量 O(N + M)　メモリ O(N + M)

**入力例**

```text
5 5
0 1
1 2
2 3
3 1
3 4
```

**出力例**

```text
3
1 2 3
```

**関連問題**　[ABC311 C](https://atcoder.jp/contests/abc311/tasks/abc311_c) ・ [ABC142 F](https://atcoder.jp/contests/abc142/tasks/abc142_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 閉路が一つの無向グラフ

葉を取り除いて閉路を見つける。閉路の辺を外した森で、二頂点が同じ木に属するかを調べて単純経路の一意性を判定する。

**入出力**　N Q、連結な単純無向グラフの辺 u v が N 本、質問 a b が Q 個。頂点は 0 始まり。各質問で a から b への単純経路がちょうど 1 本なら Yes、複数なら No を出力。

計算量 O((N + Q) α(N))　メモリ O(N)

**入力例**

```text
5 3
0 1
1 2
2 0
1 3
3 4
1 4
0 4
2 0
```

**出力例**

```text
Yes
No
No
```

**関連問題**　[ABC266 F](https://atcoder.jp/contests/abc266/tasks/abc266_f)（[解説](https://atcoder.jp/contests/abc266/editorial/4698)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 置換をサイクルに分ける

各位置の行き先が重複しないなら、列全体を互いに独立な閉路に分けられる。周期の最小公倍数や交換回数、閉路ごとの選び方を合成する。

**入出力**　N と 1〜N の順列。サイクルの長さを最小要素の小さい順に列挙し、任意の2要素の交換で昇順にする最小交換回数を出力。

計算量 O(N)　メモリ O(N)

**入力例**

```text
6
2 1 4 5 3 6
```

**出力例**

```text
2
3
1
3
```

**関連問題**　[ABC175 D](https://atcoder.jp/contests/abc175/tasks/abc175_d) ・ [ABC226 F](https://atcoder.jp/contests/abc226/tasks/abc226_f) ・ [ABC247 F](https://atcoder.jp/contests/abc247/tasks/abc247_f) ・ [ABC436 E](https://atcoder.jp/contests/abc436/tasks/abc436_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    vector<int> p(n);
    for (int& x : p) {
        cin >> x;
        --x;
    }
    vector<bool> used(n);
    int moves = 0;
    for (int i = 0; i < n; ++i) if (!used[i]) {
        int len = 0;
        for (int v = i; !used[v]; v = p[v]) {
            used[v] = true;
            ++len;
        }
        cout << len << '\n';
        moves += len-1;
    }
    cout << moves << '\n';
}
```

## ベルマンフォード法

### 負の辺と利益の上限を調べるBellman–Ford法

利益を負の重みに変えて緩和する。始点から到達でき、かつ終点に届く負閉路だけが答えを無限にする。閉路が別の成分にあるだけでは無限にならない。

**入出力**　N M と有向辺 u v w が M 本。頂点 0 から N−1 への最大利益を出力。何度でも通れる辺の利益は |w| ≤ 10⁹。N, M ≤ 10⁴。上限なしなら inf、到達不能なら unreachable。

計算量 O(N(M + 1))　メモリ O(N + M)

**入力例**

```text
4 4
0 1 2
1 2 3
2 1 -1
2 3 4
```

**出力例**

```text
inf
```

**関連問題**　[ABC061 D](https://atcoder.jp/contests/abc061/tasks/abc061_d) ・ [ABC137 E](https://atcoder.jp/contests/abc137/tasks/abc137_e) ・ [ABC264 G](https://atcoder.jp/contests/abc264/tasks/abc264_g)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 包除原理

### 包除原理で少なくとも一つの倍数になる整数を数える

複数条件のどれかを満たす個数や総和を、共通部分の加減で数える。倍数の共通部分には最小公倍数を使い、多条件なら集合をビット列挙する。

**入出力**　N K と K 個の正整数 A（A[i] ≤ N ≤ 10⁹、1 ≤ K ≤ 18）。1 以上 N 以下で、A の少なくとも一つの倍数となる整数の個数を出す。

計算量 O(2ᴷ K log N)　メモリ O(K)

**入力例**

```text
20 3
2 3 5
```

**出力例**

```text
14
```

**関連問題**　[ABC253 D](https://atcoder.jp/contests/abc253/tasks/abc253_d)（[解説](https://atcoder.jp/contests/abc253/editorial/4031)） ・ [ABC246 F](https://atcoder.jp/contests/abc246/tasks/abc246_f)（[解説](https://atcoder.jp/contests/abc246/editorial/3703)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## マンハッタン距離

### マンハッタン距離の最大値を2方向の幅で求める

座標をx+yとx−yに写すと、マンハッタン距離は変換後の各軸の差の最大値になる。最大距離なら各軸の最大・最小を保持するだけでよい。

**入出力**　N ≥ 1 と N 点の整数座標（絶対値 ≤ 10¹⁸）。2点間のマンハッタン距離の最大値を出力。

計算量 O(N)　メモリ O(1)

**入力例**

```text
3
0 0
-2 3
4 1
```

**出力例**

```text
8
```

**関連問題**　[ABC178 E](https://atcoder.jp/contests/abc178/tasks/abc178_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n;
    cin >> n;
    ll umin = LLONG_MAX, umax = LLONG_MIN;
    ll vmin = LLONG_MAX, vmax = LLONG_MIN;
    while (n--) {
        ll x, y;
        cin >> x >> y;
        umin = min(umin, x+y);
        umax = max(umax, x+y);
        vmin = min(vmin, x-y);
        vmax = max(vmax, x-y);
    }
    cout << max(umax-umin, vmax-vmin) << '\n';
}
```

### 距離和を座標ごとに分ける方法と斜め移動の変換

ABC351 E は x+y と x−y に変換し、偶奇の合う点どうしで各軸の絶対差の和を求めて 2 で割る。ABC366 E は元の座標のまま各軸の距離和を計算し、合計が上限以内の組を数える。

**入出力**　N 点の整数座標。1歩で x, y をそれぞれ独立に ±1 する。移動できる全ての点対について最短歩数の和を求める。N ≤ 2×10⁵、座標の絶対値 ≤ 10⁷。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
4
0 0
1 1
3 1
0 1
```

**出力例**

```text
6
```

**関連問題**　[ABC351 E](https://atcoder.jp/contests/abc351/tasks/abc351_e)（[解説](https://atcoder.jp/contests/abc351/editorial/9890)） ・ [ABC366 E](https://atcoder.jp/contests/abc366/tasks/abc366_e)（[解説](https://atcoder.jp/contests/abc366/editorial/10653)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

ll distances(vector<ll>& a) {
    sort(a.begin(), a.end());
    ll sum = 0, ans = 0;
    for (int i = 0; i < (int)a.size(); ++i) {
        ans += i*a[i] - sum;  // 左側の i 点との距離
        sum += a[i];
    }
    return ans;
}
int main() {
    int n;
    cin >> n;
    vector<ll> u[2], v[2];
    while (n--) {
        ll x, y;
        cin >> x >> y;
        int b = abs(x+y)%2;
        u[b].push_back(x+y);
        v[b].push_back(x-y);
    }
    ll ans = 0;
    for (int b : {0,1}) ans += (distances(u[b])+distances(v[b]))/2;
    cout << ans << '\n';
}
```

## メモ化再帰

### メモ化再帰で必要な状態だけを計算する

引数が巨大でも、商で縮む遷移なら実際に現れる引数の種類は少ないことがある。計算済みの答えを辞書に保存し、同じ状態に戻る式は先に整理する。

**入出力**　0 ≤ N ≤ 10¹⁸。f(0)=1、f(n)=f(⌊n/2⌋)+f(⌊n/3⌋) で f(N) を求める。S は出現する引数の種類数で、O((1+log(N+1))²) 以下。

計算量 O(S log(S+1))　メモリ O(S)

**入力例**

```text
10
```

**出力例**

```text
9
```

**関連問題**　[ABC275 D](https://atcoder.jp/contests/abc275/tasks/abc275_d) ・ [ABC340 C](https://atcoder.jp/contests/abc340/tasks/abc340_c) ・ [ABC350 E](https://atcoder.jp/contests/abc350/tasks/abc350_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## 約数列挙

### 正の約数を小さい順に列挙する

個数に加えて各約数の値も必要。割り切れた x と N/x を組で拾い、平方数では重複を除く。

**例**　12 → 1, 2, 3, 4, 6, 12

計算量 O(√N + D log D)　メモリ O(D)（Dは約数の個数）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    long long N;
    cin >> N;
    vector<long long> D;
    for(long long x = 1;x <= N/x;x++){
        if(N % x == 0){
            D.push_back(x);
            if(x != N/x){
                D.push_back(N/x);
            }
        }
    }
    sort(D.begin(), D.end());
    for(int i = 0;i < (int)D.size();i++){
        cout << D.at(i) << endl;
    }
    return 0;
}
```

## 優先度付きキューの活用

### 全体加算をまとめて最小値を取り出す

一括加算分を別変数に置き、追加時に引いて格納し、取り出し時に戻す。後から入れた値に過去の加算を適用しない。ABC471 D では初期残量から開始時刻を引いて最大ヒープに保存し、取り出す時刻を足して上限 V で切る。

**入出力**　Q 件の操作を空の袋に行う。1 x は x を追加、2 x は全要素に x を加算、3 は最小値を出力して 1 個取り出す。3 のとき袋は空でない。Q ≤ 2×10⁵、|x| ≤ 10⁹。

計算量 O(Q log Q)　メモリ O(Q)

**入力例**

```text
7
1 3
2 5
1 4
3
1 10
2 -2
3
```

**出力例**

```text
4
6
```

**関連問題**　[ABC212 D](https://atcoder.jp/contests/abc212/tasks/abc212_d) ・ [ABC471 D](https://atcoder.jp/contests/abc471/tasks/abc471_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### ソート済みの列と追加入力を分ける

末尾追加、全体ソート、先頭取り出しの 3 操作なら、未ソート分はキューに保持し、ソート時にまとめて最小ヒープへ移す。取り出しはヒープを優先し、空ならキューの先頭を使う。

**入出力**　空の列に Q 件の操作を行う。1 x は末尾に x を追加、2 は先頭を出力して削除、3 は現時点の列全体を昇順ソート。2 のとき列は空でない。Q ≤ 2×10⁵、|x| ≤ 10⁹。

計算量 O(Q log Q) 合計　メモリ O(Q)

**入力例**

```text
8
1 5
1 3
3
1 1
2
2
1 2
2
```

**出力例**

```text
3
5
1
```

**関連問題**　[ABC217 E](https://atcoder.jp/contests/abc217/tasks/abc217_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 最小2個の併合を繰り返すハフマン法

併合した長さがそのまま今回の費用になるとき、短いもの二つをまとめて戻す。総長が指定される場合は不足分も1要素として足す。

**入出力**　N L、長さを N 個読む。正の長さの総和は L 以下。不足分を 1 本加え、2 本をまとめるたびにその長さの和を支払う。1 本にする最小総費用を出力。1 ≤ N ≤ 2×10⁵、L ≤ 10¹²。

計算量 O(N log N)　メモリ O(N)

**入力例**

```text
3 12
2 3 4
```

**出力例**

```text
24
```

**関連問題**　[ABC252 F](https://atcoder.jp/contests/abc252/tasks/abc252_f)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 2つのヒープで中央値と絶対偏差和を保つ

下半分の要素数を上半分と同じか1個多く保つと、下半分の最大値が小さい側の中央値になる。左右の個数と和から絶対偏差の合計を求める。

**入出力**　Q 件の操作。1 x は整数 x を追加、2 は小さい側の中央値 m と全要素の |x−m| の和を出力。2 のとき要素は 1 個以上。Q ≤ 2×10⁵、|x| ≤ 10⁹。

計算量 O(Q log Q)　メモリ O(Q)

**入力例**

```text
7
1 8
1 2
2
1 5
2
1 1
2
```

**出力例**

```text
2 6
5 6
2 10
```

**関連問題**　[ABC127 F](https://atcoder.jp/contests/abc127/tasks/abc127_f) ・ [ABC458 D](https://atcoder.jp/contests/abc458/tasks/abc458_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 優先度付きキューで上位 K 組だけを列挙

各配列を降順にし、添字を一つ進めても値が増えない条件で最大候補から展開する。訪問済みの添字組を管理して重複を防ぐ。

**入出力**　N K と長さ N の3列 A,B,C（0〜10⁹）。全 N³ 組の xy+yz+zx のうち大きい順に K 個を出力。1 ≤ K ≤ min(N³, 2×10⁵)。値が等しい別の組も数える。

計算量 O(N log N + K log(K+1))　メモリ O(N+K)

**入力例**

```text
2 3
3 1
4 2
5 0
```

**出力例**

```text
47
31
29
```

**関連問題**　[ABC391 F](https://atcoder.jp/contests/abc391/tasks/abc391_f)（[解説](https://atcoder.jp/contests/abc391/editorial/12085)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, k;
    cin >> n >> k;
    vector<ll> a(n), b(n), c(n);
    for (auto p : {&a, &b, &c}) {
        for (ll& x : *p) cin >> x;
        sort(p->rbegin(), p->rend());
    }
    set<array<int,3>> seen;
    priority_queue<tuple<ll,int,int,int>> pq;
    auto add = [&](int i, int j, int h) {
        if (i == n || j == n || h == n || !seen.insert({i,j,h}).second) return;
        pq.emplace(a[i]*b[j] + b[j]*c[h] + c[h]*a[i], i, j, h);
    };
    add(0, 0, 0);
    while (k--) {
        auto [value, i, j, h] = pq.top();
        pq.pop();
        cout << value << '\n';
        add(i+1, j, h);
        add(i, j+1, h);
        add(i, j, h+1);
    }
}
```

## Union-Find（DSU）

### Union-Findで辺追加と連結性を扱う

辺の追加後に2頂点が同じ組か、組に何人いるかを調べる。異なる組を merge したときだけ成分数が1減る。辺の削除しかない場合は逆順に追加する。α(N) は逆アッカーマン関数で、実用上は非常に小さい。

**入出力**　N Q と Q 個の操作。頂点は 0 始まり。0 u v は辺を追加、1 u v は連結なら 1、別なら 0 を出力。2 u は u の成分サイズと現在の成分数を出力。

計算量 O(N + Q α(N))　メモリ O(N)

**入力例**

```text
4 6
0 0 1
1 0 2
0 1 2
0 0 2
1 0 2
2 0
```

**出力例**

```text
0
1
3 2
```

**関連問題**　[ABC177 D](https://atcoder.jp/contests/abc177/tasks/abc177_d) ・ [ABC097 D](https://atcoder.jp/contests/abc097/tasks/arc097_b) ・ [ABC157 D](https://atcoder.jp/contests/abc157/tasks/abc157_d) ・ [ABC120 D](https://atcoder.jp/contests/abc120/tasks/abc120_d)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 辺削除を逆順の追加に変える Union-Find

全辺を削除した状態から逆順に戻す。各辺を戻す直前が、その辺を削除した直後に対応する。両端が別成分なら、成分サイズの積だけ非連結の組数を減らす。

**入出力**　N M と無向辺 u v が M 本（頂点は 0 始まり）。入力順に 1 本ずつ削除するたび、互いに行き来できない頂点の組数を出力。

計算量 O(N + M α(N))　メモリ O(N + M)

**入力例**

```text
4 3
0 1
1 2
2 3
```

**出力例**

```text
3
5
6
```

**関連問題**　[ABC264 E](https://atcoder.jp/contests/abc264/tasks/abc264_e)（[解説](https://atcoder.jp/contests/abc264/editorial/4583)） ・ [ABC120 D](https://atcoder.jp/contests/abc120/tasks/abc120_d)

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### Union-Find に成分ごとの集計を追加

ABC183 F では小さい成分の頻度表を大きい側に移す。ABC372 E では質問が上位 10 件に限られるので、併合するたびに上位 10 頂点だけを残す。

**入出力**　N Q、各頂点の色 N 個、操作 Q 個。0 u v で併合。1 u c は u と同じ成分の色 c の人数、2 u k は同成分で k 番目に大きい頂点番号を出力（1 ≤ k ≤ 10、足りなければ −1）。頂点は 0 始まり。

計算量 O(N log²(N + 1) + Q log(N + 1))　メモリ O(N)

**入力例**

```text
4 6
3 1 3 2
0 0 2
0 2 3
1 0 3
2 0 2
2 3 4
1 1 3
```

**出力例**

```text
2
2
-1
0
```

**関連問題**　[ABC183 F](https://atcoder.jp/contests/abc183/tasks/abc183_f)（[解説](https://atcoder.jp/contests/abc183/editorial/345)） ・ [ABC372 E](https://atcoder.jp/contests/abc372/tasks/abc372_e)（[解説](https://atcoder.jp/contests/abc372/editorial/10989)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

### 重み付き Union-Find で差の制約を判定

各頂点と代表の値の差を管理し、同じ成分なら新しい等式と整合するかを調べる。異なる成分なら基準の差を合わせて統合する。

**入出力**　N Q と制約 u v w が Q 個。頂点は 0 始まり、|w| ≤ 10⁹、N ≤ 2×10⁵。値[v] − 値[u] = w を既に採用した等式に追加できれば Yes と出力して採用し、矛盾すれば No として無視する。

計算量 O(N + Q α(N))　メモリ O(N)

**入力例**

```text
3 4
0 1 3
1 2 -1
0 2 4
2 0 -2
```

**出力例**

```text
Yes
Yes
No
Yes
```

**関連問題**　[ABC328 F](https://atcoder.jp/contests/abc328/tasks/abc328_f)（[解説](https://atcoder.jp/contests/abc328/editorial/7656)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

## ランレングス圧縮

### 連続する文字と長さを列挙する

同じ文字が隣り合う部分をひとまとまりにする。離れた同じ文字は別のまとまりとして数える。

**例**　aaabbc → (a, 3), (b, 2), (c, 1)

計算量 O(N)　メモリ O(N)

⚠︎ 英数字など1文字1バイトの文字列向け。入力文字列以外の追加メモリは O(1)。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    string S;
    cin >> S;
    int N = S.size();
    for(int l = 0;l < N;){
        int r = l+1;
        while(r < N && S[r] == S[l]){
            r++;
        }
        cout << S[l] << ' ' << r-l << '\n'; // [l,r) が1つのまとまり
        l = r;
    }
    return 0;
}
```

### 同じ文字だけの連続部分を数える

まとまりの中の短い部分もすべて数える。長さ L のまとまりからは L(L+1)/2 個の空でない部分文字列が取れる。

**例**　aaabbc → aaa から6個、bb から3個、c から1個で計10個

計算量 O(N)　メモリ O(N)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    string S;
    cin >> S;
    int N = S.size();
    long long ans = 0;
    for(int l = 0;l < N;){
        int r = l+1;
        while(r < N && S.at(r) == S.at(l)){
            r++;
        }
        long long len = r-l;
        ans += len*(len+1)/2;
        l = r;
    }
    cout << ans << endl;
    return 0;
}
```

### 圧縮した連続区間同士を重なり長で照合する

左右の列の現在の塊について残り長の小さい方だけ進め、値が同じならその長さを足す。展開後の長さに比例する配列は不要。

**入出力**　塊数 N M、各列の（値, 正の連続長）を N 組、M 組の順で入力。展開した長さは等しく 10¹⁸ 以下。両列の値が一致する位置の数を出力。

計算量 O(N+M)　メモリ O(N+M)

**入力例**

```text
2 3
1 3
2 2
1 1
2 3
1 1
```

**出力例**

```text
2
```

**関連問題**　[ABC294 E](https://atcoder.jp/contests/abc294/tasks/abc294_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, m;
    cin >> n >> m;
    vector<pair<ll,ll>> a(n), b(m);
    for (auto& [x,y] : a) cin >> x >> y;
    for (auto& [x,y] : b) cin >> x >> y;
    ll ans = 0;
    int i = 0, j = 0;
    while (i < n && j < m) {
        ll step = min(a[i].second,b[j].second);
        if (a[i].first == b[j].first) ans += step;
        if ((a[i].second -= step) == 0) ++i;
        if ((b[j].second -= step) == 0) ++j;
    }
    cout << ans << '\n';
}
```

### 連続する文字の塊を比較して変換できるか判定する

文字と連続長の組に直し、挿入で変換できるかを調べるときは文字の並びと各連続長を比較する。ABC259 C では元の長さ 1 は固定で 2 以上は伸ばせる一方、ABC380 C では指定された 1 の塊と直前の 0 の塊を交換する。

**入出力**　長さ N, M の文字列 S, T。同じ文字が2個以上続く塊にその文字を追加する操作だけで S を T にできるか判定。

計算量 O(N+M)　メモリ O(N+M)

**入力例**

```text
abbc abbbbc
```

**出力例**

```text
Yes
```

**関連問題**　[ABC259 C](https://atcoder.jp/contests/abc259/tasks/abc259_c) ・ [ABC380 C](https://atcoder.jp/contests/abc380/tasks/abc380_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

vector<pair<char,int>> encode(const string& s) {
    vector<pair<char,int>> v;
    for (char c : s) {
        if (v.empty() || v.back().first != c) v.emplace_back(c,0);
        ++v.back().second;
    }
    return v;
}
int main() {
    string s,t;
    cin >> s >> t;
    auto a = encode(s), b = encode(t);
    bool ok = a.size() == b.size();
    for (int i = 0; ok && i < (int)a.size(); ++i) {
        auto [c,x] = a[i];
        auto [d,y] = b[i];
        ok = c == d && x <= y && (x >= 2 || x == y);
    }
    cout << (ok ? "Yes" : "No") << '\n';
}
```

## 累積和

### 指定区間の和をクエリごとに返す

左右の端が毎回指定される。S[i] を先頭 i 個の和とすると、区間 [l, r) の和は S[r] − S[l]。前処理 O(N)、1問 O(1)。

**例**　[3, 1, 4, 2] の [1, 3), [0, 4), [2, 2) → 順に 5, 10, 0

計算量 O(N+Q)　メモリ O(N)

⚠︎ 配列の値を途中で書き換えないとき限定

**long long で安全な目安**　N × 最大の |A[i]| ≤ 2⁶³−1。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　N × 最大の |A[i]| ≤ 2⁶³−1
int main(){
    int N, Q;
    cin >> N >> Q;
    vector<long long> S(N+1, 0);
    for(int i = 0;i < N;i++){
        long long x;
        cin >> x;
        S.at(i+1) = S.at(i) + x;
    }
    for(int i = 0;i < Q;i++){
        int l, r;
        cin >> l >> r; // 添字l以上r未満
        cout << S.at(r)-S.at(l) << '\n';
    }
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int N, Q;
    cin >> N >> Q;
    vector<__int128> S(N+1, 0);
    for(int i = 0;i < N;i++){
        long long x;
        cin >> x;
        S.at(i+1) = S.at(i) + x;
    }
    for(int i = 0;i < Q;i++){
        int l, r;
        cin >> l >> r; // 添字l以上r未満
        cout << decimal(S.at(r)-S.at(l)) << '\n';
    }
    return 0;
}
```

</details>

### 固定長Kの窓を全位置で調べる

長さ K は固定で、開始位置を選べる。S[i] を先頭 i 個の和とし、左端 l を 0 から N−K まで動かして S[l+K] − S[l] を求める。

**例**　[3, 1, 4, 2]、K=2 → 3+1, 1+4, 4+2 の順に 4, 5, 6。最大は6

計算量 O(N)　メモリ O(N)

⚠︎ 1 ≤ K ≤ N。最大値だけなら、最初の窓の和で初期化すると全要素が負でも正しく求まる。

**long long で安全な目安**　N × 最大の |A[i]| ≤ 2⁶³−1（窓の外も含む）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　N × 最大の |A[i]| ≤ 2⁶³−1（窓の外も含む）
int main(){
    int N, K;
    cin >> N >> K;
    vector<long long> S(N+1, 0);
    for(int i = 0;i < N;i++){
        long long x;
        cin >> x;
        S.at(i+1) = S.at(i) + x;
    }
    for(int l = 0;l <= N-K;l++){
        long long sum = S.at(l+K) - S.at(l);
        cout << sum << '\n';
    }
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    int N, K;
    cin >> N >> K;
    vector<__int128> S(N+1, 0);
    for(int i = 0;i < N;i++){
        long long x;
        cin >> x;
        S.at(i+1) = S.at(i) + x;
    }
    for(int l = 0;l <= N-K;l++){
        __int128 sum = S.at(l+K) - S.at(l);
        cout << decimal(sum) << '\n';
    }
    return 0;
}
```

</details>

### 条件に合う区間内の要素数を返す

条件に合う要素だけを数えたい。条件を満たせば1、ほかは0に置き換えて区間和を取る。

**例**　[3, 1, 4, 2] の偶数なら [0, 0, 1, 1]。区間 [1, 3), [0, 4) → 1個, 2個

計算量 O(N+Q)　メモリ O(N)

⚠︎ 配列も数える条件も途中で変わらないときに使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N, Q;
    cin >> N >> Q;
    vector<int> S(N+1, 0);
    for(int i = 0;i < N;i++){
        long long x;
        cin >> x;
        S.at(i+1) = S.at(i) + (x % 2 == 0); // ここを数えたい条件に替える
    }
    for(int i = 0;i < Q;i++){
        int l, r;
        cin >> l >> r; // 0始まりの [l, r)
        cout << S.at(r) - S.at(l) << '\n';
    }
    return 0;
}
```

### 和がちょうどKの区間を数える

両端も長さも自由。先頭 i 個の和を S[i] とし、右端 r ごとに S[l] = S[r] − K を満たす l < r の個数を足す。負の値も使える。

**例**　[1, −1, 1]、K=1 → [0, 1), [2, 3), [0, 3) の3区間

計算量 O(N log N)　メモリ O(N)

**long long で安全な目安**　N × 最大の |A[i]| ＋ |K| ≤ 2⁶³−1（sum − K も計算）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　N × 最大の |A[i]| ＋ |K| ≤ 2⁶³−1（sum − K も計算）
int main(){
    int N;
    long long K;
    cin >> N >> K;
    map<long long, long long> freq;
    freq[0] = 1; // 先頭から始まる区間のために S[0] を登録
    long long sum = 0;
    long long ans = 0;
    for(int r = 1;r <= N;r++){
        long long x;
        cin >> x;
        sum += x;
        auto it = freq.find(sum-K);
        if(it != freq.end()){
            ans += it->second;
        }
        freq[sum]++; // K=0 で空区間を数えないよう、調べた後に登録
    }
    cout << ans << endl;
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    int N;
    long long K;
    cin >> N >> K;
    map<__int128, long long> freq;
    freq[0] = 1; // 先頭から始まる区間のために S[0] を登録
    __int128 sum = 0;
    long long ans = 0;
    for(int r = 1;r <= N;r++){
        long long x;
        cin >> x;
        sum += x;
        auto it = freq.find(sum-K);
        if(it != freq.end()){
            ans += it->second;
        }
        freq[sum]++; // K=0 で空区間を数えないよう、調べた後に登録
    }
    cout << ans << endl;
    return 0;
}
```

</details>

### 累積和の余りが等しい端点を数える

区間和がMの倍数なら両端の累積和の余りが等しい。最初に余り0を1件登録し、今の余りの件数を答えに足してから登録する。ABC146 Eでは各項から1を引き、長さがK未満の区間に絞る。ABC200 Cでは元の値を余りで分類する。

**入出力**　N M と N 個の整数を読み、和が M の倍数になる空でない連続区間の個数を出力。N ≤ 2×10⁵、1 ≤ M ≤ 10⁹、各値の絶対値は 10⁹ 以下。

計算量 O(N log N)　メモリ O(min(N, M))

**入力例**

```text
5 3
1 2 -3 4 2
```

**出力例**

```text
7
```

**関連問題**　[ABC105 D](https://atcoder.jp/contests/abc105/tasks/abc105_d) ・ [ABC146 E](https://atcoder.jp/contests/abc146/tasks/abc146_e) ・ [ABC200 C](https://atcoder.jp/contests/abc200/tasks/abc200_c)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 絶対差の和を整列と累積和で何度も求める

x未満と以上の境界を二分探索し、左をx×個数−和、右を和−x×個数で求める。全ペアの合計なら各値を大きい側として1回ずつ足す。

**入出力**　N Q、N 個の整数、Q 個の質問値 x を読む。各質問で全要素と x の絶対差の和を出力。N, Q ≤ 2×10⁵、各値の絶対値は 10⁹ 以下。

計算量 O((N + Q) log N)　メモリ O(N)

**入力例**

```text
4 3
6 2 2 8
2
5
10
```

**出力例**

```text
10
10
22
```

**関連問題**　[ABC255 D](https://atcoder.jp/contests/abc255/tasks/abc255_d) ・ [ABC437 D](https://atcoder.jp/contests/abc437/tasks/abc437_d) ・ [ABC186 D](https://atcoder.jp/contests/abc186/tasks/abc186_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 剰余や添字のクラスごとに別々に前計算する

K個飛びに足すときは、同じ剰余の位置だけで累積和を作る。区間内の各剰余の和や、値がKずつ増える移動距離を求められる。

**入出力**　N K Q、配列 A、Q 組の l r d を読む。0 始まりの [l, r) のうち i を K で割った余りが d の位置について A[i] の和を出力。1 ≤ K ≤ N ≤ 2×10⁵、Q ≤ 2×10⁵、0 ≤ d < K、|値| ≤ 10⁹。

計算量 O(N + K + Q)　メモリ O(N + K)

**入力例**

```text
7 3 4
1 2 3 4 5 6 7
0 7 0
2 7 1
2 5 2
4 5 0
```

**出力例**

```text
12
5
3
0
```

**関連問題**　[ABC089 D](https://atcoder.jp/contests/abc089/tasks/abc089_d) ・ [ABC288 D](https://atcoder.jp/contests/abc288/tasks/abc288_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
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
}
```

### 累積和の余りと大小関係の集計

部分配列和を M で割った余りの総和を求める。累積和の余りを引いたとき負になる組を数え、その組にだけ M を足す。

**入出力**　N M と N 個の非負整数を読む。全ての空でない連続区間について、区間和を M で割った余りを合計して出力。1 ≤ N, M ≤ 2×10⁵、各値は 10⁹ 以下。

計算量 O(N log(M + 1) + M)　メモリ O(M)

**入力例**

```text
3 5
1 4 2
```

**出力例**

```text
10
```

**関連問題**　[ABC378 E](https://atcoder.jp/contests/abc378/tasks/abc378_e)（[解説](https://atcoder.jp/contests/abc378/editorial/11300)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
}
```

### 上限付きペア和をまとめて計算

min(a+b,P) の全組を足すとき、片側の b をソートして累積和を作り、各 a について P−a 以上になる境界を探す。境界の左は a×個数と b の和、右は P×個数としてまとめる。

**入出力**　N M P、長さ N の列 A、長さ M の列 B。全組の min(A[i]+B[j], P) の合計。N,M ≤ 2×10⁵、各値と P は 0〜10⁸。

計算量 O((N+M) log(M+1))　メモリ O(N+M)

**入力例**

```text
2 3 7
1 5
1 3 6
```

**出力例**

```text
33
```

**関連問題**　[ABC321 D](https://atcoder.jp/contests/abc321/tasks/abc321_d)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    int n, m;
    ll p;
    cin >> n >> m >> p;
    vector<ll> a(n), b(m), s(m+1);
    for (auto& x : a) cin >> x;
    for (auto& x : b) cin >> x;
    sort(b.begin(), b.end());
    for (int j = 0; j < m; ++j) s[j+1] = s[j] + b[j];
    ll ans = 0;
    for (ll x : a) {
        ll k = lower_bound(b.begin(), b.end(), p-x) - b.begin();
        ans += k*x + s[k] + (m-k)*p;
    }
    cout << ans << '\n';
}
```

## 連結成分分解（無向グラフ）

### 無向グラフをグループ分けする

道を双方向に通れる。未訪問の頂点から探索するたびに新しいグループ番号を付ける。

**例**　3頂点で道が 2–3 のみ → 2グループ、所属は [1, 2, 2]

計算量 O(N+M)　メモリ O(N+M)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

int main(){
    // N M、M本の無向辺（頂点1始まり）。成分数と各頂点のグループ番号を出力。
    int N, M;
    cin >> N >> M;
    vector<vector<int>> G(N);
    for(int i = 0;i < M;i++){
        int a, b;
        cin >> a >> b;
        a--; b--;
        G.at(a).push_back(b);
        G.at(b).push_back(a);
    }
    vector<int> component(N, -1);
    int count = 0;
    for(int s = 0;s < N;s++){
        if(component.at(s) != -1){continue;}
        vector<int> st = {s};
        component.at(s) = count;
        while(!st.empty()){
            int v = st.back();
            st.pop_back();
            for(int i = 0;i < (int)G.at(v).size();i++){
                int to = G.at(v).at(i);
                if(component.at(to) == -1){
                    component.at(to) = count;
                    st.push_back(to);
                }
            }
        }
        count++;
    }
    cout << count << endl;
    for(int v = 0;v < N;v++){
        cout << component.at(v)+1 << (v+1 == N ? '\n' : ' ');
    }
    return 0;
}
```

### グリッドの島・穴を数え、盤面外との連結を調べる

未訪問の対象マスから探索するたびに島が一つ増える。穴を判定する場合は盤面を一周広げ、外側から届かない空白を探す。4近傍と8近傍を分ける。

**入出力**　H W と #（陸）・.（空白）の盤面 H 行。陸は斜めを含む 8 方向、空白は上下左右でつながる。島の数と、外側に通じない空白領域の数を出力。

計算量 O(HW)　メモリ O(HW)

**入力例**

```text
3 5
###.#
#.#..
###..
```

**出力例**

```text
2 1
```

**関連問題**　[ABC325 C](https://atcoder.jp/contests/abc325/tasks/abc325_c) ・ [ABC219 E](https://atcoder.jp/contests/abc219/tasks/abc219_e)

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```

### 連結成分ごとの頂点数と辺数

ABC292 D では各成分で辺数と頂点数が等しいかを判定する。ABC350 D では各成分で頂点数を n とし、n(n−1)/2 から現在の辺数を引いて追加可能な辺を数える。 木なら辺数は頂点数より1少ない。

**入出力**　N M と単純無向グラフの辺 u v が M 本（0 始まり）。全成分で頂点数と辺数が等しいかを Yes / No で出力し、成分をまたがず追加できる辺の総数を出力。

計算量 O(N + M α(N))　メモリ O(N + M)

**入力例**

```text
5 4
0 1
1 2
2 0
2 3
```

**出力例**

```text
No
2
```

**関連問題**　[ABC292 D](https://atcoder.jp/contests/abc292/tasks/abc292_d)（[解説](https://atcoder.jp/contests/abc292/editorial/5873)） ・ [ABC350 D](https://atcoder.jp/contests/abc350/tasks/abc350_d)（[解説](https://atcoder.jp/contests/abc350/editorial/9811)）

AtCoder Library（ACL）を使用。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
#include <atcoder/all>
using namespace std;
using ll = long long;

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
```

## ワーシャルフロイド法

### すべての頂点間の最短距離を求める

出発点も目的地も変わり、全組の答えが必要。頂点数が小さければ、経由を許す頂点を順に増やす。

**例**　有向辺 1→2 の費用が4だけなら、1→2 は4、2→1 は到達できず −1

計算量 O(N³+M)　メモリ O(N²)

⚠︎ この実装は、各ルートを通るコストが0以上のとき限定

**long long で安全な目安**　2 × N × 辺の最大コスト ≤ 2⁶³−1（経由地の前後を足すため）。超える可能性があれば下の __int128 版を使う。

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// long long で安全な目安　2 × N × 辺の最大コスト ≤ 2⁶³−1（経由地の前後を足すため）
int main(){
    // N M、M本の有向辺 a b cost（頂点1始まり）。距離行列を出力、到達不可は-1。
    int N, M;
    cin >> N >> M;
    vector<vector<long long>> dist(N, vector<long long>(N, -1));
    for(int v = 0;v < N;v++){dist.at(v).at(v) = 0;}
    for(int i = 0;i < M;i++){
        int a, b;
        long long cost;
        cin >> a >> b >> cost;
        a--; b--;
        if(dist.at(a).at(b) == -1 || cost < dist.at(a).at(b)){
            dist.at(a).at(b) = cost;
        }
    }
    for(int k = 0;k < N;k++){
        for(int i = 0;i < N;i++){
            for(int j = 0;j < N;j++){
                if(dist.at(i).at(k) == -1 || dist.at(k).at(j) == -1){continue;}
                long long candidate = dist.at(i).at(k) + dist.at(k).at(j);
                if(dist.at(i).at(j) == -1 || candidate < dist.at(i).at(j)){
                    dist.at(i).at(j) = candidate;
                }
            }
        }
    }
    for(int i = 0;i < N;i++){
        for(int j = 0;j < N;j++){
            cout << dist.at(i).at(j);
            cout << (j+1 == N ? '\n' : ' ');
        }
    }
    return 0;
}
```

<details><summary>__int128 版（入力値は long long）</summary>

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value){
    bool negative = value < 0;
    string digits;
    do{
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    }while(value != 0);
    if(negative){
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

int main(){
    // N M、M本の有向辺 a b cost（頂点1始まり）。距離行列を出力、到達不可は-1。
    int N, M;
    cin >> N >> M;
    vector<vector<__int128>> dist(N, vector<__int128>(N, -1));
    for(int v = 0;v < N;v++){dist.at(v).at(v) = 0;}
    for(int i = 0;i < M;i++){
        int a, b;
        long long cost;
        cin >> a >> b >> cost;
        a--; b--;
        if(dist.at(a).at(b) == -1 || cost < dist.at(a).at(b)){
            dist.at(a).at(b) = cost;
        }
    }
    for(int k = 0;k < N;k++){
        for(int i = 0;i < N;i++){
            for(int j = 0;j < N;j++){
                if(dist.at(i).at(k) == -1 || dist.at(k).at(j) == -1){continue;}
                __int128 candidate = dist.at(i).at(k) + dist.at(k).at(j);
                if(dist.at(i).at(j) == -1 || candidate < dist.at(i).at(j)){
                    dist.at(i).at(j) = candidate;
                }
            }
        }
    }
    for(int i = 0;i < N;i++){
        for(int j = 0;j < N;j++){
            cout << decimal(dist.at(i).at(j));
            cout << (j+1 == N ? '\n' : ' ');
        }
    }
    return 0;
}
```

</details>

### ワーシャルフロイド法の辺追加更新

削除を逆順にたどり、無向辺 (u,v,w) を戻す。各頂点対 (i,j) について、追加前の距離と i→u→v→j、i→v→u→j の3候補の最小値を取る。

**入出力**　N M Q と無向辺 u v w が M 本（重みは 0〜10⁹）。1 i で未削除の辺 i を削除。2 u v で最短距離を出力し、到達不能なら −1。頂点と入力順の辺番号は 0 始まり。

計算量 O(N³ + QN² + M)　メモリ O(N² + M + Q)

**入力例**

```text
3 3 5
0 1 2
1 2 3
0 2 8
2 0 2
1 1
2 0 2
1 2
2 0 2
```

**出力例**

```text
5
8
-1
```

**関連問題**　[ABC375 F](https://atcoder.jp/contests/abc375/tasks/abc375_f)（[解説](https://atcoder.jp/contests/abc375/editorial/11143)）

```cpp
// Reference: https://github.com/NEZIKI2149/github-test/tree/master/competitive-programming-reference
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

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
```
