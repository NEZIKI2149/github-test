"""WSL/Linuxで python3 validate.py。公式ACLを一時フォルダへ取得して検証する。"""
import json
import os
import pathlib
import random
import re
import subprocess
import tempfile
import urllib.request
from collections import deque

ROOT = pathlib.Path(__file__).resolve().parent
RNG = random.Random(20261108)
COMPILER_VERSION = subprocess.check_output(["g++", "-dumpfullversion"], text=True).strip()
if COMPILER_VERSION != "15.2.0":
    raise RuntimeError(f"対象はGCC 15.2.0です。現在のg++は{COMPILER_VERSION}です。")
print(f"Compiler: GCC {COMPILER_VERSION}; -std=gnu++23", flush=True)


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "cpp-reference-validation"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


with tempfile.TemporaryDirectory(prefix="cpp-reference-") as directory:
    work = pathlib.Path(directory)
    if local := os.environ.get("ACL_ROOT"):
        library = pathlib.Path(local).resolve()
        assert (library / "atcoder/all").is_file()
        (work / "atcoder").symlink_to(library / "atcoder", target_is_directory=True)
        commit = subprocess.check_output(["git", "-C", str(library), "rev-parse", "HEAD"], text=True).strip()
    else:
        commit = json.loads(fetch("https://api.github.com/repos/atcoder/ac-library/commits/master"))["sha"]
        headers = work / "atcoder"
        headers.mkdir()
        pending = ["all"]
        downloaded = set()
        while pending:
            name = pending.pop()
            if name in downloaded:
                continue
            data = fetch(f"https://raw.githubusercontent.com/atcoder/ac-library/{commit}/atcoder/{name}")
            (headers / name).write_bytes(data)
            downloaded.add(name)
            pending.extend(re.findall(r'#include [<"]atcoder/([^>"]+)[>"]', data.decode()))

    programs = {}
    for source in sorted((ROOT / "examples").glob("*.cpp")):
        binary = work / source.stem
        subprocess.run(["g++", "-std=gnu++23", "-O2", "-Wall", "-Wextra",
                        "-I", str(work), str(source), "-o", str(binary)], check=True)
        programs[source.stem] = binary

    count = 0

    def check(name, input_text, expected):
        global count
        result = subprocess.run([str(programs[name])], input=input_text, text=True,
                                capture_output=True, check=True, timeout=5)
        assert result.stdout.split() == list(map(str, expected)), (name, input_text, result.stdout, expected)
        count += 1

    import math
    for k in list(range(1, 101)) + [10**18, 10**18-1, 999999999**2, 999999999**2+1]:
        root = math.isqrt(k)
        check("binary_search", f"{k}\n", [root + (root*root != k)])

    for _ in range(30):
        n = RNG.randint(1, 12)
        edges = [(RNG.randrange(n), RNG.randrange(n), RNG.randrange(10)) for _ in range(RNG.randrange(35))]
        g = [[] for _ in range(n)]
        inf = 10**30
        dist = [[inf]*n for _ in range(n)]
        for i in range(n):
            dist[i][i] = 0
        for a, b, cost in edges:
            g[a].append(b)
            g[b].append(a)
            dist[a][b] = min(dist[a][b], cost)
        for k in range(n):
            for i in range(n):
                for j in range(n):
                    dist[i][j] = min(dist[i][j], dist[i][k]+dist[k][j])
        text = f"{n} {len(edges)}\n" + "".join(f"{a+1} {b+1} {c}\n" for a, b, c in edges)
        check("dijkstra", text, [-1 if d == inf else d for d in dist[0]])
        bfs = [-1]*n
        bfs[0] = 0
        q = deque([0])
        while q:
            v = q.popleft()
            for to in g[v]:
                if bfs[to] == -1:
                    bfs[to] = bfs[v]+1
                    q.append(to)
        text = f"{n} {len(edges)}\n" + "".join(f"{a+1} {b+1}\n" for a, b, c in edges)
        check("bfs", text, bfs)

        labels = list(range(n))
        queries, expected = [], []
        for i in range(100):
            t, a, b = RNG.randrange(2), RNG.randrange(n), RNG.randrange(n)
            queries.append(f"{t} {a} {b}\n")
            if t == 0:
                old, new = labels[b], labels[a]
                labels = [new if x == old else x for x in labels]
            else:
                expected.append(int(labels[a] == labels[b]))
        check("acl_dsu", f"{n} 100\n"+"".join(queries), expected)

        initial = [RNG.randint(-20, 20) for _ in range(n)]
        for kind in ["acl_fenwick", "acl_segtree"]:
            a = initial[:]
            queries, expected = [], []
            for i in range(100):
                if RNG.randrange(2) == 0:
                    p, x = RNG.randrange(n), RNG.randint(-20, 20)
                    queries.append(f"0 {p} {x}\n")
                    if kind == "acl_fenwick":
                        a[p] += x
                    else:
                        a[p] = x
                else:
                    l = RNG.randrange(n+1)
                    r = RNG.randint(l, n)
                    queries.append(f"1 {l} {r}\n")
                    expected.append(sum(a[l:r]) if kind == "acl_fenwick" else min(a[l:r], default=2**63-1))
            check(kind, f"{n} 100\n"+" ".join(map(str, initial))+"\n"+"".join(queries), expected)

    a, b = 1, 1
    for n in range(101):
        check("acl_modint", f"{n}\n", [a])
        a, b = b, (a+b) % 998244353

    data = json.loads((ROOT / "reference-data.json").read_text(encoding="utf-8"))
    items = [example for g in data["groups"] for item in g["items"]
             for example in (item, *item.get("extras", []))]
    # 全コードを別々の名前空間に置き、mainのみrunに改名して一括検証。
    # includeは外に出すが、本文・補助関数・型定義はそのままコンパイルする。
    includes = set()
    namespaces, runs = [], []
    edge_cases = {
        "abc-p0": [("2 5\n0 0 1\n0 0 1\n2 0\n1 0 1\n2 1\n", "2 1\n1\n2 1\n")],
        "abc-p1": [("2 4\n1 2\n1 0 -7\n2 0 1\n2 1 1\n2 0 2\n", "-7\n0\n-5\n")],
        "abc-p4": [("1 0\n", "0 1\n"), ("2 0\n", "-1 0\n")],
        "abc-p69": [("3 6\n1 2 3\n1 0 3 1\n2 0 2 0\n3 0 3\n1 1 3 -5\n3 0 3\n3 1 1\n", "4\n-6\n0\n")],
        "abc-p74": [("1 1 1\n1\n0 1000000000000000000\n", "0\n")],
        "abc-p89": [("4\n1 0\n2 0\n-1 0\n0 0\n", "2\n")],
        "abc-a52": [("1\naa\n", "0\na\n"), ("1\nab\n", "-1\n")],
        "abc-p78": [("1\n", "0\n"), ("20\n", "101\n")],
        "prefix-sum-window": [("3 1\n-4 -3 -2\n", "-4\n-3\n-2\n")],
        "prefix-sum-count": [("3 3\n-2 -1 0\n0 3\n1 2\n3 3\n", "2\n0\n0\n")],
        "prefix-sum-target": [("3 0\n0 0 0\n", "6\n"), ("4 0\n1 -1 1 -1\n", "4\n")],
        "prefix-sum-2d-window": [("2 2 1 2\n-4 -3\n-2 -1\n", "-3\n")],
        "imos-2d": [("1 2 2\n0 0 1 2 -2\n0 1 1 2 4\n", "-2 2\n")],
        "two-pointers-longest": [("4 0\n1 0 0 1\n", "2\n"), ("1 0\n1\n", "0\n")],
        "two-pointers-shortest": [("3 4\n0 0 3\n", "-1\n"), ("3 4\n2 2 4\n", "1\n")],
        "bit-enumeration-size": [("3 2 4\n2 2 2\n", "3\n"), ("2 0 0\n1 2\n", "1\n")],
        "permutation-tour": [("3\n0 9 1\n1 0 9\n9 1 0\n", "3\n")],
        "equal-pair-remove": [("1\n8\n", "0\n")],
        "sieve-range": [("0 1\n0 1\n", "0\n")],
        "prime-factorization-count": [("1\n", "1\n"), ("49\n", "3\n")],
        "run-length-substrings": [("aabaa\n", "7\n")],
        "doubling-sum": [("1 1\n1\n-100\n1 1000000000000000000\n", "-100000000000000000000\n")],
        "bfs-multi": [("4 1 2\n1 3\n1 2\n", "0\n1\n0\n-1\n")],
        "bfs-path": [("1 0\n", "1\n"), ("2 0\n", "-1\n")],
        "dijkstra-path": [("3 3\n1 2 0\n2 1 0\n2 3 0\n", "1 2 3\n"), ("2 0\n", "-1\n")],
        "grid-bfs-multi": [("1 4\nS#..\n", "0 -1 -1 -1\n")],
        "topological-sort-lex": [("2 2\n1 2\n2 1\n", "-1\n")],
        "knapsack-value": [("2 0\n0 2\n1 4\n", "2\n")],
        "knapsack-unbounded": [("1 3\n2 8\n", "8\n")],
        "stair-dp-broken": [("3 1\n3\n", "0\n"), ("3 2\n1\n2\n", "0\n")],
        "lis-nondecreasing": [("3\n2 2 2\n", "3\n")],
        "answer-binary-search-max": [("2 5\n2 2\n", "0\n"), ("1 1\n7\n", "7\n")],
        "prefix-1": [("2 2\n4000000000 -7000000000\n0 2\n1 1\n", "-3000000000\n0\n")],
        "prefix-2": [("2 2 2\n9223372036854775807 0\n0 0\n0 0 2 2\n1 1 2 2\n", "9223372036854775807\n0\n")],
        "prefix-sum-2d-window": [("2 2 1 1\n9223372036854775807 0\n0 0\n", "9223372036854775807\n")],
        "prefix-3": [("3 2\n0 2 -4000000000\n1 3 3000000000\n", "-4000000000\n-1000000000\n3000000000\n")],
        "graph-2": [("3 2\n1 2 4000000000\n2 3 3000000000\n", "0\n4000000000\n7000000000\n")],
        "dp-4": [("2 0\n0 4000000000\n0 3000000000\n", "7000000000\n")],
        "dp-3": [("5\n5 5 5 1 1\n", "1\n")],
        "dp-1": [("0\n", "1\n"), ("1\n", "1\n")],
        "number-4": [("1\n", ""), ("13\n", "13 1\n"), ("49\n", "7 2\n")],
        "run-length-1": [("aabaa\n", "a 2\nb 1\na 2\n")],
        "factorial-array": [("12\n", "1\n2\n6\n24\n120\n720\n5040\n40320\n362880\n3628800\n39916800\n479001600\n")],
        "set-16": [("", "2\n5\n9\n")],
        "map-9": [("", "2 1\n5 2\n")],
        "answer-search-2": [("2 9223372036854775807\n9223372036854775807 1\n", "2\n")],
        "enumeration-1": [("2 -9223372036854775808\n9223372036854775807 1\n", "0\n")],
    }
    edge_cases["knapsack-value"].append(("2 9223372036854775807\n9223372036854775807 4\n1 2\n", "4\n"))
    edge_cases["answer-binary-search-max"].append(("10 9223372036854775807\n"+"1000000000000000000 "*10+"\n", "1\n"))
    # 通常のテストは両方の版で実行。long long の前提を超える入力は広い版で検証。
    wide_cases = {
        "prefix-sum-window": [("2 2\n9223372036854775807 1\n", "9223372036854775808\n")],
        "prefix-sum-target": [("2 -1\n9223372036854775807 -1\n", "1\n")],
        "prefix-sum-2d-window": [("1 2 1 2\n9223372036854775807 1\n", "9223372036854775808\n")],
        "imos-2d": [("1 1 2\n0 0 1 1 9223372036854775807\n0 0 1 1 1\n", "9223372036854775808\n")],
        "knapsack-unbounded": [("1 2\n1 5000000000000000000\n", "10000000000000000000\n")],
        "permutation-tour": [("2\n0 9223372036854775807\n1 0\n", "9223372036854775808\n")],
        "dijkstra-path": [("3 2\n1 2 9223372036854775807\n2 3 1\n", "1 2 3\n")],
        "prefix-1": [("3 3\n9223372036854775807 1 -9223372036854775807\n0 2\n1 2\n0 3\n",
                      "9223372036854775808\n1\n1\n")],
        "prefix-2": [("1 2 2\n9223372036854775807 1\n0 0 1 2\n0 1 1 2\n", "9223372036854775808\n1\n")],
        "dp-4": [("2 0\n0 9223372036854775807\n0 1\n", "9223372036854775808\n")],
        "prefix-3": [("2 2\n0 1 -5000000000000000000\n1 2 5000000000000000000\n",
                      "-5000000000000000000\n5000000000000000000\n")],
        "graph-2": [("4 2\n1 2 9223372036854775807\n2 3 1\n", "0\n9223372036854775807\n9223372036854775808\n-1\n")],
        "floyd-warshall-1": [("3 2\n1 2 9223372036854775807\n2 3 1\n",
                             "0 9223372036854775807 9223372036854775808\n-1 0 1\n-1 -1 0\n")],
    }
    wide = [dict(item, full=item["wide"], id=item["id"]+"-wide")
            for item in items if "wide" in item]
    assert set(wide_cases) == {item["id"] for item in items if "wide" in item}
    for key, cases in wide_cases.items():
        edge_cases[key+"-wide"] = edge_cases.get(key, []) + cases
    assert set(edge_cases) <= {item["id"] for item in items + wide}
    for index, item in enumerate(items + wide):
        full = item["full"]
        assert "int main()" in full and "#include" in full, item["id"]
        includes.update(re.findall(r"^#include[^\n]+", full, re.M))
        full = re.sub(r"^#include[^\n]+\n", "", full, flags=re.M)
        full = full.replace("int main()", "int run()", 1)
        # C++でmain末尾のreturn省略は許可される。改名したrunには明記する。
        last = full.rfind("}")
        full = full[:last]+"\nreturn 0;\n"+full[last:]
        namespaces.append(f"namespace example{index} {{\n{full}\n}}\n")
        if "sync_with_stdio" in full:
            continue  # 入出力バッファ設定の例は構文のみ検証
        cases = [(item.get("input", ""), item.get("expected"))]
        if re.search(r"cin\s*>>|getline\s*\(cin", full):
            assert cases[0][0] and cases[0][1] is not None, item["id"]
        cases.extend(edge_cases.get(item["id"], []))
        for input_text, expected in cases:
            inp = json.dumps(input_text)
            compare = "" if expected is None else f"if(output.str() != {json.dumps(expected)}){{ cerr << \"Output mismatch: {item['id']}\\n\"; return 1; }}"
            runs.append(f"""{{
                istringstream input({inp}); ostringstream output;
                auto inbuf = cin.rdbuf(input.rdbuf()); auto outbuf = cout.rdbuf(output.rdbuf());
                cin.clear(); cout.clear();
                example{index}::run();
                cin.rdbuf(inbuf); cout.rdbuf(outbuf); cin.clear(); cout.clear();
                {compare}
            }}""")
    # 「この部分をコピー」のコードを、全体コードとは異なる型の入力でも検証する。
    snippets = {item["id"]: item["code"] for item in items if "code" in item}
    copy_cases = [
        ("bounds-5", "vector<int> A = {1,3,3,7}; int x = 3;", "cnt == 3"),
        ("bounds-6", "vector<int> A = {1,3,3,7}; int x = 3;", "cnt == 1"),
        ("map-4", "map<int,double> cnt = {{2,3.5}}; int x = 2;", "num == 3.5"),
        ("vector-3", "vector<long long> A = {3000000000LL}; int i = 0;", "x == A[0]"),
        ("vector-18", "vector<long long> A = {3000000000LL};", "B == A"),
        ("set-9", "set<long long> S = {3000000000LL};", "x == *S.begin()"),
        ("queue-3", "queue<long long> Q; Q.push(3000000000LL);", "ans == Q.front()"),
        ("priority-queue-4", "priority_queue<long long> Q; Q.push(3000000000LL);", "ans == Q.top()"),
        ("priority-queue-4", snippets["priority-queue-6"]+" Q.push({3000000000LL, 2});", "ans == Q.top()"),
        ("pair-2", "pair<long long,int> P = {3000000000LL,3};", "a == P.first && b == P.second"),
        ("aggregate-2", "int a = -4, b = -3;", "ans == -3"),
        ("aggregate-2", "long long a = 3000000000LL, b = 7;", "ans == a"),
        ("sort-2", "vector<long long> A = {1, 3000000000LL};", "A.front() == 3000000000LL"),
        ("sort-6", "vector<pair<long long,int>> A = {{3000000000LL,0},{1,1},{1,2}};",
         "A[0].second == 1 && A[1].second == 2 && A[2].second == 0"),
        ("sort-7", "vector<int> A = {5,8,5};", "(order == vector<int>{1,0,2})"),
        ("aggregate-6", "vector<long long> A = {3000000000LL};", "ans == A.front()"),
        ("aggregate-13", "vector<long long> A = {3000000000LL};", "ok"),
        ("fill-7", "vector<long long> A = {3000000000LL,-1};", "A.size() == 1 && A[0] == 3000000000LL"),
        ("numeric-1", "int a = INT_MIN, b = 0;", "g == 2147483648LL"),
        ("numeric-2", "int a = 50000, b = 50001;", "l == 2500050000LL"),
        ("numeric-3", "int x = INT_MIN;", "d == 2147483648LL"),
        ("modint-2", "using mint = atcoder::modint998244353; int a = 100000, b = 100000, c = 1;",
         "ans.val() == 10000000001LL % 998244353"),
        ("modint-5", "using mint = atcoder::modint998244353; int a = 1, b = 2;", "ans.val() == 499122177"),
    ]
    # ans は範囲確認のブロック内でのみ有効なので、そこで読み取った値を検証する。
    for key in ("bounds-9", "bounds-10", "bounds-11"):
        sample = snippets[key].removesuffix("}") + "    observed = ans; }"
        x = 1 if key == "bounds-9" else 4000000000
        runs.append(f"""{{ vector<long long> A = {{3000000000LL}};
            int N = A.size(); long long x = {x}LL, observed = 0;
            {sample}
            if(observed != A.front()){{ cerr << "Copy mismatch: {key}" << endl; return 1; }}
        }}""")
    for key, setup, condition in copy_cases:
        runs.append(f"""{{ {setup}
            {snippets[key]}
            if(!({condition})){{ cerr << "Copy mismatch: {key}" << endl; return 1; }}
        }}""")
    bundle = work / "all-examples.cpp"
    bundle.write_text("\n".join(sorted(includes))+"\nusing namespace std;\n"+"\n".join(namespaces)+
                      "\nint main(){\n"+"\n".join(runs)+"\nreturn 0;\n}\n", encoding="utf-8")
    binary = work / "all-examples"
    result = subprocess.run(["g++", "-std=gnu++23", "-O1", "-Werror=return-type", "-fsanitize=signed-integer-overflow",
                             "-fno-sanitize-recover=signed-integer-overflow", "-I", str(work),
                             str(bundle), "-o", str(binary)], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    subprocess.run([str(binary)], check=True, timeout=20)
    print(f"PASS: {len(programs)} standalone files compiled; {count} randomized/boundary output checks; {len(items)} reference examples and {len(wide)} wide variants compiled; {len(runs)} reference cases executed")
    print(f"ACL revision: {commit}")
