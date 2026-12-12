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
    assert.deepEqual(await links.evaluateAll(nodes => nodes.map(a => a.hash)), ['#std/numeric-1']);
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
    for(const [value,href] of [['std::reverse','#std/reverse-1'],['lower_bound()','#std/bounds-1']]){
        await search.fill(value);
        assert(await scope.locator('a[href="'+href+'"]').count());
    }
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
    await page.goto(url + '#limits/time-count');
    await page.selectOption('[data-calc=n]', '10');
    assert.match(await page.locator('#time-result tr').last().innerText(), /N × N!\s+3.63×10⁷ 回/);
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
            }
            await page.close();
        }
        for (const [width,height] of [[667,375],[844,390]]) {
            const page = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
            await checkEditor(page,base+'mobile-editor.html');
            await page.close();
        }
        console.log('PASS: desktop and mobile search, navigation, calculators, landscape keyboard and Unicode');
    } finally { await browser.close(); server.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
