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
    priority_queue<pair<__int128, int>, vector<pair<__int128, int>>,
                   greater<pair<__int128, int>>> Q;
    dist.at(0) = 0;
    Q.push({0, 0});
    while(!Q.empty()){
        __int128 d = Q.top().first;
        int v = Q.top().second;
        Q.pop();
        if(d != dist.at(v)){
            continue;
        }
        for(int i = 0;i < (int)G.at(v).size();i++){
            int to = G.at(v).at(i).first;
            long long cost = G.at(v).at(i).second;
            if(dist.at(to) == -1 || dist.at(to) > d+cost){
                dist.at(to) = d+cost;
                Q.push({dist.at(to), to});
            }
        }
    }
    for(int i = 0;i < N;i++){
        cout << decimal(dist.at(i)) << endl;
    }
}
