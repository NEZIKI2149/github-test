# 計算量・メモリ

制約と必要な容量を確認する。

[入口へ](../README.md)

使用言語：**C++23 (GCC 15.2.0)**。ローカルのコンパイル設定は `-std=gnu++23`。

## 計算量：制約から見る候補

<div class="table-wrap"><table><thead><tr><th>入力規模</th><th>候補になる計算量</th></tr></thead><tbody><tr><td>N ≲ 10</td><td>O(N × N!)</td></tr><tr><td>N ≲ 20</td><td>O(N × 2ᴺ)</td></tr><tr><td>N ≲ 3×10³</td><td>O(N²)</td></tr><tr><td>N ≲ 2×10⁵</td><td>O(N log N)、O(N)</td></tr><tr><td>値の範囲が10⁹〜10¹⁸</td><td>二分探索・数式など。値を1ずつ列挙しない</td></tr></tbody></table></div><p class="note">制限時間・処理内容・定数倍で変わる目安。秒数の保証ではない。</p>

## 計算量計算機

<div class="table-wrap"><table><thead><tr><th>N / O(N)</th><th>N log₂N</th><th>N²</th><th>N³</th></tr></thead><tbody><tr><td>10²</td><td>6.6×10²</td><td>10⁴</td><td>10⁶</td></tr><tr><td>10³</td><td>10⁴</td><td>10⁶</td><td>10⁹</td></tr><tr><td>3×10³</td><td>3.5×10⁴</td><td>9×10⁶</td><td>2.7×10¹⁰</td></tr><tr><td>10⁴</td><td>1.3×10⁵</td><td>10⁸</td><td>10¹²</td></tr><tr><td>2×10⁵</td><td>3.5×10⁶</td><td>4×10¹⁰</td><td>8×10¹⁵</td></tr><tr><td>10⁶</td><td>2×10⁷</td><td>10¹²</td><td>10¹⁸</td></tr></tbody></table></div><div class="table-wrap"><table><thead><tr><th>N</th><th>2ᴺ</th><th>N × 2ᴺ</th><th>N!</th><th>N × N!</th></tr></thead><tbody><tr><td>10</td><td>10³</td><td>10⁴</td><td>3.6×10⁶</td><td>3.6×10⁷</td></tr><tr><td>15</td><td>3.3×10⁴</td><td>4.9×10⁵</td><td>1.3×10¹²</td><td>2×10¹³</td></tr><tr><td>20</td><td>10⁶</td><td>2.1×10⁷</td><td>2.4×10¹⁸</td><td>4.9×10¹⁹</td></tr><tr><td>25</td><td>3.4×10⁷</td><td>8.4×10⁸</td><td>1.6×10²⁵</td><td>3.9×10²⁶</td></tr><tr><td>30</td><td>1.1×10⁹</td><td>3.2×10¹⁰</td><td>2.7×10³²</td><td>8×10³³</td></tr></tbody></table></div><p class="note">実際のCPU命令数ではなく、計算量の式の値。文字列コピーやmap操作などは単純な加算より重い。</p>

## メモリ計算機

<p>コンテナを選択してメモリ容量を計算する。配列（vector）は一次元／二次元を切り替えられる。set・multiset・map・unordered_set・unordered_mapにも対応し、管理領域込みの推定容量を選択式のメモリ制限と比較する。</p>

## 型と配列のメモリ

<div class="table-wrap"><table><thead><tr><th>型</th><th>1要素の目安</th><th>10⁵要素</th><th>10⁶要素</th><th>10⁷要素</th></tr></thead><tbody><tr><td>char</td><td>1バイト</td><td>0.1 MB</td><td>1 MB</td><td>10 MB</td></tr><tr><td>int</td><td>4バイト</td><td>0.4 MB</td><td>4 MB</td><td>40 MB</td></tr><tr><td>long long / double</td><td>8バイト</td><td>0.8 MB</td><td>8 MB</td><td>80 MB</td></tr><tr><td>__int128</td><td>16バイト</td><td>1.6 MB</td><td>16 MB</td><td>160 MB</td></tr><tr><td>pair&lt;int,int&gt;</td><td>通常8バイト</td><td>約0.8 MB</td><td>約8 MB</td><td>約80 MB</td></tr></tbody></table></div><p>配列の要素だけを数えた目安。1 MB = 10⁶ バイト。vector の管理領域や余分な容量は別にかかる。</p><p>累積和なら N × 最大の |A[i]| を確認する。N ≤ 2×10⁵、|A[i]| ≤ 10⁹ なら最大でも 2×10¹⁴ なので long long で足りる。途中の計算が 2⁶³−1（約 9.22×10¹⁸）を超えそうなら __int128 版を使う。どちらも前処理 O(N)、区間和は1回 O(1)。</p>

## 二次元配列のメモリ

<div class="table-wrap"><table><thead><tr><th>H × W</th><th>要素数</th><th>int</th><th>long long / double</th></tr></thead><tbody><tr><td>10² × 10²</td><td>10⁴</td><td>0.04 MB</td><td>0.08 MB</td></tr><tr><td>10³ × 10³</td><td>10⁶</td><td>4 MB</td><td>8 MB</td></tr><tr><td>2×10³ × 2×10³</td><td>4×10⁶</td><td>16 MB</td><td>32 MB</td></tr><tr><td>3×10³ × 3×10³</td><td>9×10⁶</td><td>36 MB</td><td>72 MB</td></tr><tr><td>5×10³ × 5×10³</td><td>2.5×10⁷</td><td>100 MB</td><td>200 MB</td></tr><tr><td>10⁴ × 10⁴</td><td>10⁸</td><td>400 MB</td><td>800 MB</td></tr></tbody></table></div>

## 容器・グラフ・コピーの注意

<div class="table-wrap"><table><thead><tr><th>対象</th><th>容量の見積もり</th></tr></thead><tbody><tr><td>vector&lt;T&gt;</td><td>確保済みcapacity × sizeof(T) ÷ 10⁶ MB + 管理領域。sizeだけでは正確に見積もれない</td></tr><tr><td>vector&lt;vector&lt;T&gt;&gt;</td><td>各行のcapacity × sizeof(T) ÷ 10⁶ MB + H個のvector管理領域 + 各確保の管理領域</td></tr><tr><td>map / set / multiset</td><td>ノードごとの参照などで、値本体より大きくなる。要素数 × sizeof(値) ÷ 10⁶ MBだけでは不足</td></tr><tr><td>unordered_map / unordered_set</td><td>要素ノードに加え、バケット配列も必要</td></tr><tr><td>無向グラフの隣接リスト</td><td>頂点数N、辺数Mの場合、intの行き先を通常2M個持つ。本体は約 8 × M バイト + N個のvectorなど</td></tr><tr><td>vector&lt;bool&gt;</td><td>一般にbit圧縮。通常のbool配列とは扱いが異なる。分かりやすさ重視ならvector&lt;char&gt;</td></tr><tr><td>関数の引数</td><td>vector&lt;int&gt; Aはコピー。const vector&lt;int&gt;&amp; Aなら読むだけで参照</td></tr><tr><td>再帰DFS</td><td>呼び出しごとのスタックも消費。深いグラフではstackなどの反復実装を検討</td></tr></tbody></table></div>
