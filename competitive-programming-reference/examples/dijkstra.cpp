#include <bits/stdc++.h>
using namespace std;

// 128ビット整数を10進数で出力するための変換
string decimal(__int128 value) {
    bool negative = value < 0;
    string digits = "";
    do {
        int digit = static_cast<int>(value % 10);
        digits.push_back('0' + abs(digit));
        value /= 10;
    } while (value != 0);
    if (negative) {
        digits.push_back('-');
    }
    reverse(digits.begin(), digits.end());
    return digits;
}

// 入力: N M、続いてM本の有向辺 a b cost (頂点は1始まり)
// N >= 1、cost >= 0（各辺のコストはlong long）
// 出力: 頂点1から各頂点への最短距離。到達不可は-1
int main() {
    int N = 0, M = 0;
    cin >> N >> M;
    vector<vector<pair<int, long long>>> G(N, vector<pair<int, long long>>());
    for (int i = 0; i < M; i++) {
        int a = 0, b = 0;
        long long cost = 0;
        cin >> a >> b >> cost;
        a--;
        b--;
        G.at(a).push_back({b, cost});
        // 無向グラフなら次の行も有効にする
        // G.at(b).push_back({a, cost});
    }
    vector<__int128> dist(N, -1); // -1は未到達
    using State = pair<__int128, int>; // 距離と頂点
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
                Q.push({dist.at(to), to});
            }
        }
    }
    for (int i = 0; i < N; i++) {
        __int128 d = dist.at(i);
        cout << decimal(d) << '\n';
    }

    return 0;
}
