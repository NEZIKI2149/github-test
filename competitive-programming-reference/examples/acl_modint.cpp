#include <bits/stdc++.h>
#include <atcoder/modint>
using namespace std;
using mint = atcoder::modint998244353;

// 入力: N (0 <= N <= 10^6 を想定)
// 出力: 1段/2段ずつN段上る方法の数を998244353で割った余り
int main() {
    int N = 0;
    cin >> N;
    // ゴールから逆に計算。ゴールは1通り、1段先は0通り。
    mint one = 1, two = 0;
    for (int i = N - 1; i >= 0; i--) {
        mint ways = one + two; // 1段先と2段先の通り数
        two = one;
        one = ways;
    }
    cout << one.val() << '\n';

    return 0;
}
