# アルゴリズム

五十音順のアルゴリズム名から、問題の形に合う使い方を選ぶ。

[入口へ](../README.md)

使用言語：**C++23 (GCC 15.2.0)**。ローカルのコンパイル設定は `-std=gnu++23`。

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
