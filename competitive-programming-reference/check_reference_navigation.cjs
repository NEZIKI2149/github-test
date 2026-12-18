const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright');

async function checkReference(page, url, mobile) {
    await page.goto(url + '#notes');
    assert.match(await page.title(), /更新履歴.*ネジキチートシート/);
    const scope = page.locator(mobile ? '.mobile-index' : '#sidebar');
    const links = scope.locator('.side-link');
    const tab = await page.locator('.tab.active').boundingBox();
    assert(tab.x >= -1 && tab.x + tab.width <= page.viewportSize().width + 1);
    await links.nth(80).click();
    const historyLength = await page.evaluate(() => history.length);
    const search = page.locator('#search');
    await search.fill('るい');
    await search.fill('るいせきわ');
    assert.equal(await page.evaluate(() => history.length), historyLength + 1);
    const resultsURL = page.url();
    assert.match(await page.title(), /るいせきわ.*検索結果/);
    const [newTab]=await Promise.all([
        page.context().waitForEvent('page'),page.locator('.tab[data-page=acl]').click({modifiers:['Control']})
    ]);
    await newTab.locator('a.tab[data-page=acl][aria-current=page]').waitFor();
    assert.match(await newTab.title(), /AtCoder Library/);
    assert.equal(page.url(),resultsURL);
    await newTab.close();
    assert.equal(await links.count(), 2);
    if (mobile) {
        const header = await page.locator('header').boundingBox();
        const first = await links.first().boundingBox();
        assert(first.y >= header.height - 1 && first.y < page.viewportSize().height);
    }
    await links.first().click();
    assert(page.url().endsWith('#algo/prefix-sum'));
    assert.match(await page.title(), /^累積和 \| /);
    await page.goBack();
    assert.equal(page.url(), resultsURL);
    await page.reload();
    assert.equal(await search.inputValue(), 'るいせきわ');
    assert.equal(await links.count(), 2);
    for (const [word, target] of [['ナップサック','knapsack'],['BIT全探索','bit-enumeration'],['BFS','bfs']]) {
        await search.fill(word);
        assert.equal(await links.first().getAttribute('href'), '#algo/' + target);
    }
    await search.fill('GCD');
    assert(await scope.locator('a[href="#std/numeric-1"]').count());
    assert(await scope.locator('a[href="#algo/abc-p82"]').count());
    await page.goto(url + '#algo');
    const level = scope.locator('.algorithm-level-select');
    await level.selectOption('D');
    await level.selectOption({label:'全て'});
    assert.equal(await level.locator('option:checked').textContent(), '全て');
    await page.goto(url + '#algo/imos');
    await search.press('Escape');
    assert(page.url().endsWith('#algo/imos'));
    assert.match(await page.locator('main>.section h2').innerText(), /いもす法/);
    await level.focus();
    await level.selectOption('E');
    assert(await level.evaluate(el => document.activeElement===el));
    assert(page.url().endsWith('#algo'));
    await page.reload();
    assert.equal(await level.inputValue(), 'E');
    assert.equal(await page.locator('main>.section').count(), 0);
    for(const [value,href] of [
        ['std::reverse','#std/reverse-1'],['lower_bound()','#std/bounds-1'],
        ['std::vector<int>','#std/vector-1'],['v.push_back(x);','#std/vector-9'],
        ['atcoder::pow_mod','#acl/acl-extra-1'],['vector push_back','#std/vector-9']
    ]){
        await search.fill(value);
        assert(await scope.locator('a[href="'+href+'"]').count(),value);
    }
    for(const [term,expected] of [
        ['std::vector<std::pair<int, int>>::push_back()', ['vector-9']],
        ['std::string::find', ['string-12','string-13']],
        ['std::set::lower_bound', ['set-12','set-14']],
        ['std::stack<int>::push(x)', ['queue-6']],
        ['std::map<int, long long>::find', ['map-6']]
    ]){
        await search.fill(term);
        assert.deepEqual(await links.evaluateAll(nodes=>nodes.map(a=>a.hash)),expected.map(id=>'#std/'+id),term);
    }
    const qualifiedURL=page.url();
    await links.first().click();
    assert(page.url().endsWith('#std/map-6'));
    await page.goBack();
    assert.equal(page.url(),qualifiedURL);
    assert.equal(await search.inputValue(),'std::map<int, long long>::find');
    await search.fill('a');
    const later=links.nth(65),laterHref=await later.getAttribute('href');
    await later.click();
    await page.goBack();
    const resumed=scope.locator('a[href="'+laterHref+'"]');
    await resumed.waitFor();
    assert(await resumed.evaluate(el => el===document.activeElement));
    const bounds=await resumed.boundingBox();
    assert(bounds.y>=(await page.locator('header').boundingBox()).height-1);
    assert(bounds.y+bounds.height<=page.viewportSize().height+1);
    if(!mobile){
        await page.goto(url+'#notes');
        await links.last().scrollIntoViewIfNeeded();
        await page.locator('[data-page=algo]').click();
        assert.equal(await scope.evaluate(el=>el.scrollTop),0);
        await page.goto(url+'#algo/floyd-warshall');
        const current=await scope.locator('.side-link.current').boundingBox();
        const box=await scope.boundingBox();
        assert(current.y>=box.y&&current.y+current.height<=box.y+box.height+1);
    }
    await page.goto(url + '#limits/memory-calculator');
    const kind = page.locator('[data-calc=kind]');
    await kind.focus();
    await kind.press('ArrowDown');
    assert.equal(await kind.inputValue(), 'vector');
    assert(await kind.evaluate(el => el === document.activeElement));
    await kind.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('data-dimension'), '1');
    const details = page.locator('#memory-details');
    await details.locator('summary').click();
    assert.doesNotMatch(await details.innerText(), /ノード|バケット/);
    await kind.selectOption('map');
    assert.match(await details.innerText(), /木の接続/);
    await kind.selectOption('unordered_map');
    assert.match(await details.innerText(), /バケット/);
    const memory = page.locator('#memory-result');
    const field = name => page.locator('[data-calc="'+name+'"]');
    await field('count').fill('2');
    for(const container of ['set','unordered_set','map','unordered_map']){
        await kind.selectOption(container);
        const type=field(container.endsWith('map')?'keyType':'type');
        await type.selectOption('char');
        await field('size').fill('256');
        assert.match(await memory.innerText(), /使用メモリ量/);
        await field('size').fill('２５７');
        assert.match(await memory.innerText(), /char .*256個まで/);
        assert(await details.isHidden());
        await type.selectOption('int');
        if(container.endsWith('map'))await field('valueType').selectOption('char');
        await field('size').fill('4294967296');
        assert.match(await memory.innerText(), /使用メモリ量/);
        await field('size').fill('4294967297');
        assert.match(await memory.innerText(), /int .*4,294,967,296個まで/);
        await type.selectOption('longlong');
        assert.match(await memory.innerText(), /使用メモリ量/);
    }
    for(const container of ['multiset','vector']){
        await kind.selectOption(container);
        await field('type').selectOption('char');
        await field('size').fill('100000');
        assert.match(await memory.innerText(), /使用メモリ量/);
    }
    await field('type').selectOption('int');
    await field('count').fill('1');
    await field('limit').selectOption('256');
    const assumptions=page.locator('#memory-assumptions');
    await field('size').fill('67108864');
    assert.match(await memory.innerText(), /268\.4 MB \/ 268\.4 MB/);
    assert.match(await assumptions.innerText(), /0\.000056 MB 超え/);
    await field('size').fill('67108848');
    assert.match(await assumptions.innerText(), /0\.000008 MB 下回/);
    await field('size').fill('100000');
    assert.doesNotMatch(await assumptions.innerText(), /下回|超え/);
    await page.goto(url + '#limits/time-count');
    await page.selectOption('[data-calc=n]', '10');
    assert.match(await page.locator('#time-result tr').last().innerText(), /N × N!\s+3.63×10⁷ 回/);
}

async function checkPatterns(page, url, mobile) {
    await page.goto(url);
    const home=page.locator('.home-links a');
    assert.equal(await home.count(),6);
    assert.equal(await home.filter({hasText:'スマホ用エディタ'}).getAttribute('href'),'mobile-editor.html');
    await home.filter({hasText:'アルゴリズム'}).click();
    const scope=page.locator(mobile ? '.mobile-index' : '#sidebar');
    const group=scope.locator('details[data-group=prefix-sum]');
    const summary=group.locator('summary');
    await summary.scrollIntoViewIfNeeded();
    await summary.focus();
    const before=await summary.boundingBox();
    await summary.press('Enter');
    await group.locator('a').first().waitFor();
    assert.equal(await page.locator('main>.section').count(),0);
    assert.equal(await group.locator('a').count(),9);
    assert(Math.abs((await summary.boundingBox()).y-before.y)<2);
    const windowLink=group.locator('a[href="#algo/prefix-sum-window"]');
    await windowLink.click();
    await page.goBack();
    await windowLink.waitFor();
    assert(await windowLink.evaluate(el=>el===document.activeElement));
    assert((await windowLink.boundingBox()).y >= (await page.locator('header').boundingBox()).height-1);
    await page.goForward();
    await page.locator('[data-copy="prefix-sum-window"]').waitFor();
    assert.equal(await page.locator('.algorithm-entry').count(),1);
    assert.match(await page.locator('.algorithm-example').innerText(),/4, 5, 6/);
    assert.equal(await page.locator('main>.section h2 a').getAttribute('href'),'#algo/prefix-sum-window');
    assert((await page.locator('main>.section h2').boundingBox()).y >= (await page.locator('header').boundingBox()).height-1);
    await page.locator('.back-to-index').click();
    assert(await windowLink.evaluate(el=>el===document.activeElement && el.getAttribute('aria-current')==='location'));
    await group.locator('a[href="#algo/prefix-sum"]').click();
    assert.equal(await page.locator('main [data-copy]').getAttribute('data-copy'),'prefix-1');
    const type=page.locator('main [data-integer-type]');
    const code=page.locator('main .full-code code');
    assert.equal(await type.inputValue(),'full');
    assert.match(await code.textContent(),/vector<long long> S/);
    assert.doesNotMatch(await code.textContent(),/decimal\(/);
    await type.selectOption('wide');
    assert.match(await code.textContent(),/vector<__int128> S/);
    assert.match(await code.textContent(),/string decimal\(/);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('main [data-download]').click()]);
    assert.equal(download.suggestedFilename(),'prefix-1-int128.cpp');
    assert.equal(fs.readFileSync(await download.path(),'utf8'),await code.textContent());
    await type.selectOption('full');
    assert.doesNotMatch(await code.textContent(),/__int128/);
    await page.locator('.case-switch>summary').click();
    await page.locator('.problem-types a[href="#algo/prefix-sum-target"]').click();
    await page.reload();
    assert.equal(await page.locator('.problem-types [aria-current]').getAttribute('href'),'#algo/prefix-sum-target');
    await page.goBack();
    await page.locator('[data-copy="prefix-1"]').waitFor();
    const search=page.locator('#search');
    for(const [term,key] of [['累積和 固定長','prefix-sum-window'],['しゃくとり 最短','two-pointers-shortest'],
        ['ナップサック 無制限','knapsack-unbounded'],['BFS 経路復元','bfs-path'],['階乗の配列','factorial-array']]){
        await search.fill(term);
        const hit=scope.locator('.side-link').first();
        assert.equal(await hit.getAttribute('href'),'#algo/'+key,term);
        await hit.click();
        assert.equal(await page.locator('main [data-download]').getAttribute('data-download'),key);
        await page.goBack();
        await scope.locator('a[href="#algo/'+key+'"]').waitFor();
        assert.equal(await search.inputValue(),term);
    }
    await page.goto(url+'#algo');
    const level=scope.locator('.algorithm-level-select');
    await level.selectOption('C');
    assert.equal(await group.count(),1);
    await level.selectOption('D');
    assert.equal(await group.count(),0);
    assert.equal(await scope.locator('details[data-group=knapsack]').count(),1);
    await level.selectOption('');
}

async function checkAbc(page, url, mobile) {
    await page.goto(url + '#algo');
    const search = page.locator('#search');
    const scope = page.locator(mobile ? '.mobile-index' : '#sidebar');
    await scope.locator('.algorithm-level-select').selectOption('F');
    assert.equal(await scope.locator('details[data-group=lazy-segtree]').count(), 1);
    await scope.locator('.algorithm-level-select').selectOption('');
    for (const [word, key, id, task] of [
        ['ABC211 D', 'abc-p4', 'abc-p4', 'abc211_d'],
        ['ABC97D', 'union-find', 'abc-p0', 'arc097_b'],
        ['abc322_f', 'abc-a10', 'abc-a10', 'abc322_f'],
        ['ABC276 Ex', 'gaussian-xor', 'abc-p87', 'abc276_h'],
        ['最短経路の本数', 'abc-p4', 'abc-p4', 'abc211_d'],
        ['転倒数', 'abc-a4', 'abc-a4', 'abc190_f']
    ]) {
        await search.fill(word);
        const hit = scope.locator('a[href="#algo/'+key+'"]');
        assert.equal(await hit.count(), 1, word);
        await hit.click();
        const article = page.locator('main .algorithm-entry');
        assert.equal(await article.getAttribute('id'), id);
        assert.equal(await article.locator('.practice-links a[href$="/tasks/'+task+'"]').count(), 1);
        const example = await page.evaluate(id => entries.get(id), id);
        await article.locator('.practice summary').click();
        assert.deepEqual(await article.locator('figure pre').allTextContents(),
            [example.input.trimEnd(), example.expected.trimEnd()]);
        assert.equal(await article.locator('code').textContent(), example.full);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    for (const [expression, id] of [['atcoder::dsu::same','dsu-3'],
        ['atcoder::fenwick_tree<long long>::sum','fenwick-3'],['atcoder::segtree::get','segtree-5']]) {
        await search.fill(expression);
        assert.equal(await scope.locator('a[href="#acl/'+id+'"]').count(), 1, expression);
    }
    await page.goto(url+'#acl/dsu-2');
    await page.locator('main .related-example').click();
    assert.equal(await page.locator('main [data-copy]').getAttribute('data-copy'),'abc-p0');
    await page.goto(url+'#algo/abc-p4');
    const [download] = await Promise.all([page.waitForEvent('download'),page.locator('main [data-download]').click()]);
    assert.equal(fs.readFileSync(await download.path(),'utf8'),await page.locator('main .full-code code').textContent());
    assert.equal(await page.locator('main .case-switch[open]').count(),0);
    await page.locator('main .case-switch summary').click();
    await page.locator('main .case-switch a[href="#algo/bfs"]').click();
    assert.equal(await page.locator('main [data-copy]').getAttribute('data-copy'),'graph-1');
}

async function checkEditor(page, url) {
    await page.goto(url);
    const editor = page.locator('#editor');
    const mode = page.locator('#editor-mode');
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('Ln'));
    await mode.selectOption('native');
    assert(!(await editor.evaluate(el => el.readOnly)));
    await editor.fill('x\n😀');
    await editor.press('Control+Home');
    await editor.press('ArrowRight');
    await mode.selectOption('jis');
    await page.locator('#cursor-pad').press('ArrowDown');
    assert.equal(await editor.evaluate(el => el.selectionStart), 4);
    await page.locator('[data-op=backspace]').click();
    assert.equal(await editor.inputValue(), 'x\n');
    const area = await editor.boundingBox();
    const dock = await page.locator('#keyboard-dock').boundingBox();
    assert(area.y + 20 < dock.y, 'at least one editable line is visible');
}

(async()=>{
    const server = http.createServer((req,res)=>{
        const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
        if (!['index.html','mobile-editor.html','editor-highlighter.js','editor-formatter.js'].includes(name)) { res.writeHead(404).end(); return; }
        res.setHeader('Content-Type',name.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8');
        res.end(fs.readFileSync(path.join(__dirname, name)));
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/';
    const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
    try {
        for (const width of [1366,390]) {
            const page = await browser.newPage({viewport:{width,height:844},hasTouch:width===390});
            for (const url of [base+'index.html',pathToFileURL(path.join(__dirname,'index.html')).href]) {
                await checkReference(page,url,width===390);
                await checkPatterns(page,url,width===390);
                await checkAbc(page,url,width===390);
            }
            await page.close();
        }
        for (const [width,height] of [[667,375],[844,390]]) {
            const page = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
            await checkEditor(page,base+'mobile-editor.html');
            await page.close();
        }
        console.log('PASS: desktop and mobile search, algorithm patterns, navigation, calculators, landscape keyboard and Unicode');
    } finally { await browser.close(); server.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
