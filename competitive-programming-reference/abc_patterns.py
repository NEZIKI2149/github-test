"""ABCの応用例を五十音順の目次に統合する。既存の項目とURLはそのまま残す。"""
import json
import pathlib
import re

from patterns_dp import SAMPLES as DP
from patterns_graph import SAMPLES as GRAPH
from patterns_more import SAMPLES as MORE
from patterns_range import SAMPLES as RANGE

# キー、見出し、読み、登場目安、検索用の別名、掲載順。
SECTIONS = [
    ("union-find", "Union-Find（DSU）", "ゆにおんふぁいんど", "D", "UnionFind 素集合データ構造 連結判定 グループ分け", "p0 a16 a17 a18"),
    ("fenwick-tree", "Fenwick Tree（BIT）", "ふぇにっくつりー", "D", "フェンウィック木 fenwick_tree Binary Indexed Tree ビット木", "p1 a4 a5"),
    ("segment-tree", "セグメント木", "せぐめんとき", "D", "segtree セグ木 Segment Tree 区間集計", "p2 a8 p97 a7"),
    ("lazy-segtree", "遅延セグメント木", "ちえんせぐめんとき", "F", "lazy_segtree 遅延セグ木 lazy propagation", "p69 a10"),
    ("binomial", "組合せ・二項係数", "くみあわせにこうけいすう", "D", "combination nCr nCk コンビネーション 場合の数", "p3 p107 a67"),
    ("merge-intervals", "区間の併合", "くかんのへいごう", "C", "区間マージ 区間の和集合 interval union", "c7"),
    ("scheduling", "区間スケジューリング", "くかんすけじゅーりんぐ", "D", "貪欲法 greedy 区間選択 締め切り", "p13 p9 p108"),
    ("zero-one-bfs", "0-1 BFS", "ぜろいちびーえふえす", "D", "01BFS 0–1BFS ゼロワンBFS deque", "a20"),
    ("subset-dp", "bit DP（集合DP）", "びっとでぃーぴー", "E", "bitDP ビットDP 部分集合 マスクDP", "a42 a43 a44 a45 p58"),
    ("functional-graph", "Functional Graph（関数グラフ）", "ふぁんくしょなるぐらふ", "D", "関数型グラフ サイクル検出 周期検出", "a25 p20"),
    ("mst", "最小全域木（Kruskal法）", "さいしょうぜんいきぎ", "D", "MST クラスカル コスト最小 Union-Find", "p12 a19"),
    ("tree-diameter", "木の直径", "きのちょっけい", "D", "最遠点 木の最長パス", "a27"),
    ("tree-tour", "オイラーツアー・LCA", "おいらーつあー", "E", "Euler Tour 最近共通祖先 最小共通祖先 木の距離", "a30 a31 p44"),
    ("tree-dp", "木DP・全方位木DP", "きでぃーぴー", "E", "木上DP rerooting 再根付け", "p50 a28 a29"),
    ("flow", "最大流・最小カット", "さいだいりゅう", "F", "フロー maxflow mf_graph 最小カット min_cut", "a33 p47 p48"),
    ("bellman-ford", "ベルマンフォード法", "べるまんふぉーどほう", "E", "Bellman-Ford 負閉路", "p35"),
    ("cycle", "閉路の検出と分解", "へいろのけんしゅつとぶんかい", "D", "サイクル検出 なもりグラフ サイクル分解", "p42 a26 p79"),
    ("grid", "グリッドの走査と回転", "ぐりっどのそうさとかいてん", "B", "盤面 マス目 二次元配列", "c19 c21 c22"),
    ("stack-app", "スタックの活用", "すたっくのかつよう", "C", "stack LIFO", "c27 c28 a3"),
    ("deque-app", "キュー・両端キューの活用", "きゅーりょうたんきゅーのかつよう", "C", "deque デック queue FIFO", "c29 p27 p70"),
    ("heap", "優先度付きキューの活用", "ゆうせんどつききゅーのかつよう", "D", "priority_queue ヒープ heap 貪欲法", "p30 c34 p62 p61 a73"),
    ("frequency", "出現位置・回数と種類数の管理", "しゅつげんいちかいすうとしゅるいすうのかんり", "C", "頻度表 連想配列 map カウント", "c4 c3 c2 a0 p100"),
    ("ordered-set", "順序付き集合の活用", "じゅんじょつきしゅうごうのかつよう", "D", "multiset set 多重集合 平衡二分探索木", "a1 a2 p63 p59"),
    ("array-queries", "配列の位置と更新の管理", "はいれつのいちとこうしんのかんり", "C", "vector 配列クエリ シミュレーション", "c5 c25 c6 p60"),
    ("state-dp", "動的計画法（状態設計）", "どうてきけいかくほうじょうたいせっけい", "D", "DP 状態圧縮 遷移", "p22 p11 a37 a40 a41"),
    ("memoization", "メモ化再帰", "めもかさいき", "D", "DP memoization トップダウン", "p34"),
    ("sum-dp", "動的計画法（合計・部分和）", "どうてきけいかくほうごうけいぶぶんわ", "D", "部分和DP 合計DP ナップサック", "a38 p86 p104"),
    ("string-dp", "動的計画法（文字列）", "どうてきけいかくほうもじれつ", "D", "文字列DP 部分列DP", "p18 p49 p56"),
    ("fast-dp", "動的計画法（遷移の高速化）", "どうてきけいかくほうせんいのこうそくか", "E", "DP高速化 行列 累積和DP", "a39 a49 p40"),
    ("interval-dp", "区間DP", "くかんでぃーぴー", "E", "区間動的計画法 interval DP", "a46"),
    ("digit-dp", "桁DP", "けたでぃーぴー", "E", "桁数 けたDP digit DP", "a47 p109"),
    ("expectation", "確率・期待値DP", "かくりつきたいちでぃーぴー", "E", "確率DP 期待値の線形性", "a48 p57"),
    ("game", "ゲームの勝敗と得点", "げーむのしょうはいととくてん", "D", "ゲームDP 先手 後手 最適戦略", "p51 p52 a71"),
    ("positions", "出現位置の二分探索", "しゅつげんいちのにぶんたんさく", "D", "lower_bound upper_bound 位置リスト", "p21 p77"),
    ("offline", "オフラインクエリ", "おふらいんくえり", "E", "クエリ先読み offline query", "p68 p71 a11"),
    ("circular", "円環・周期列の区間処理", "えんかんしゅうきれつのくかんしょり", "D", "円形 ループ 配列2周 循環", "p65 p67 a9"),
    ("contribution", "主客転倒・寄与の数え上げ", "しゅかくてんとう", "D", "寄与度 貢献度 数え上げ", "a74 p106"),
    ("xor", "XOR・ビットごとの集計", "えっくすおあ", "D", "排他的論理和 ビット演算 ビット独立", "a69"),
    ("inclusion-exclusion", "包除原理", "ほうじょげんり", "D", "集合 積集合 inclusion-exclusion", "a63"),
    ("prefix-suffix", "左右からの累積集計", "さゆうからのるいせきしゅうけい", "D", "前後からの累積 prefix suffix", "p19"),
    ("median", "中央値と絶対差", "ちゅうおうちとぜったいさ", "C", "メディアン median 絶対偏差", "p14"),
    ("enumerate-dfs", "再帰全探索", "さいきぜんたんさく", "D", "バックトラック 枝刈り 再帰関数 DFS", "a36"),
    ("mitm", "半分全列挙", "はんぶんぜんれっきょ", "E", "半分全探索 meet in the middle MITM", "a35"),
    ("two-variable", "二変数の単調性と二点走査", "にへんすうのたんちょうせい", "D", "two pointers しゃくとり法 三角形", "p75"),
    ("geometry", "外積・方向と偏角", "がいせきほうこうとへんかく", "D", "平面幾何 ベクトル 直線 cross product", "a57 p25 p89"),
    ("affine", "回転・平行移動・アフィン変換", "かいてんへいこういどうあふぃんへんかん", "D", "座標変換 回転行列 幾何", "a58 a59"),
    ("manhattan", "マンハッタン距離", "まんはったんきょり", "D", "45度回転 L1 距離和 チェビシェフ距離", "p90 a60"),
    ("circle", "円周の交差・接触判定", "えんしゅうのこうさせっしょくはんてい", "D", "外接 内接 円の交点 幾何", "p88"),
    ("gaussian-xor", "掃き出し法（GF(2)）", "はきだしほう", "F", "ガウスの消去法 XOR 行基本変形 二元体", "p87"),
    ("congruence", "合同式と中国剰余定理", "ごうどうしきとちゅうごくじょうよていり", "E", "CRT 拡張ユークリッドの互除法 一次不定方程式", "a66"),
    ("integer", "整数の除算・平方根", "せいすうのじょざんへいほうこん", "C", "整数演算 オーバーフロー対策", "p102 p83 a65"),
    ("decimal-mod", "十進文字列と剰余", "じっしんもじれつとじょうよ", "D", "巨大整数 合同式 mod 余り", "p84 p85"),
    ("lcp", "共通接頭辞・Trie", "きょうつうせっとうじとらい", "E", "LCP トライ木 prefix tree 最長共通接頭辞", "a50 a51"),
    ("z-algorithm", "Z アルゴリズム", "ぜっとあるごりずむ", "E", "Z法 Z配列 z_algorithm 文字列照合", "p76 a52"),
    ("palindrome", "回文の構成と判定", "かいぶんのこうせいとはんてい", "D", "palindrome 回文判定", "p78 a53"),
    ("convolution", "畳み込み（convolution）", "たたみこみ", "F", "FFT NTT 高速フーリエ変換 文字列照合", "a56"),
    ("custom-sort", "ソートの比較関数", "そーとのひかくかんすう", "C", "sort 比較関数 カスタムソート 辞書順", "c15 p105"),
]

# 追加例を既存の問題選択欄にも配置する。
ATTACH = {
    "bfs": "p4 p33 a21 p39 p46 a23 p101",
    "dfs": "p6 p15", "connected-components": "p24 a15",
    "grid-bfs": "p17 p37 a22", "dijkstra": "p10 p36 p38 p99",
    "topological-sort": "p23", "scc": "p41", "floyd-warshall": "a24",
    "bipartite": "p43", "doubling": "p74",
    "prefix-sum": "p7 p31 p66 a6 c12", "imos": "p16 p64",
    "two-pointers": "p8 c17 c18", "answer-binary-search": "a72 p28 c13 p73 p72",
    "knapsack": "p5 p54 p53", "lis-binary-search": "p29 p55 p98",
    "sieve": "a64 p82", "prime-factorization": "p32 p81",
    "equal-pair-count": "p26 c16", "run-length": "p80 c26",
}



def add_abc_patterns(groups, public, order):
    topics = json.loads(pathlib.Path(__file__).with_name("abc_topics.json").read_text(encoding="utf-8"))
    samples = GRAPH | RANGE | DP | MORE
    assert len(samples) == sum(map(len, (GRAPH, RANGE, DP, MORE)))
    assert set(samples) == set(topics)
    index = {g["key"]: g for g in groups if g["page"] == "algo"}

    def make(key):
        topic = topics.pop(key)  # 同じ型の二重登録と、取りこぼしを検出する。
        time, memory, fmt, inp, out, code = samples[key]
        code = code.strip()
        headers = re.findall(r"^#include <[^>]+>", code, re.M)
        body = re.sub(r"^#include <[^>]+>\s*", "", code, flags=re.M).strip()
        source = "\n".join(["// Reference: " + public, "#include <bits/stdc++.h>",
                            *headers, "using namespace std;", "using ll = long long;", "", body, ""])
        problems, terms = [], [topic["keywords"]]
        # 各実装が使う ACL の型・関数も検索可能にする。
        terms.extend(sorted(set(re.findall(r"atcoder::(\w+)", body))))
        for label, task, title, editorial in topic["problems"]:
            contest, letter = label.split()
            assert re.fullmatch(r"ABC\d{3}", contest) and re.fullmatch(r"[a-z0-9_]+", task)
            base = "https://atcoder.jp/contests/" + contest.lower()
            assert not editorial or re.fullmatch(r"https://atcoder\.jp/contests/[a-z0-9_]+/editorial/\d+", editorial)
            problems.append(dict(label=label, title=title, url=base+"/tasks/"+task, editorial=editorial))
            terms.extend([contest+letter, task, title])
        return dict(id="abc-"+key, title=topic["title"], desc=topic["cue"], cue=topic["cue"],
                    keywords=" ".join(terms), example=fmt, problems=problems,
                    input=inp, expected=out, time=time, memory=memory,
                    note="AtCoder Library（ACL）を使用。" if headers else "", full=source)

    for parent, keys in ATTACH.items():
        index[parent]["items"][0].setdefault("extras", []).extend(make(k) for k in keys.split())
    for key, title, reading, level, keywords, keys in SECTIONS:
        assert key not in index and level in "BCDEF"
        main, *extras = [make(k) for k in keys.split()]
        if extras:
            main["extras"] = extras
        index[key] = dict(page="algo", key=key, title=title, reading=reading, level=level,
                          keywords=keywords, note="", items=[main])
    assert not topics, topics.keys()
    groups[:] = [g for g in groups if g["page"] != "algo"] + sorted(index.values(), key=lambda g: order(g["reading"]))
