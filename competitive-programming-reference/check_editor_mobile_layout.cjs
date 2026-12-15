const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const playwright = require(process.env.PLAYWRIGHT_PATH || 'playwright');

async function check(browser) {
    const context = await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(5000);
    const entry = process.env.LAYOUT_EDITOR || 'mobile-editor.html';
    await context.route('https://layout.test/**', route => {
        const name = new URL(route.request().url()).pathname.slice(1);
        if (![entry, 'editor-formatter.js', 'editor-highlighter.js'].includes(name)) return route.abort();
        return route.fulfill({body:fs.readFileSync(path.join(__dirname,name)), contentType:name.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});
    });
    await page.goto('https://layout.test/' + entry);
    const editor = page.locator('#editor');
    const mode = page.locator('#editor-mode');
    await page.waitForFunction(() => document.body.dataset.editorMode === 'jis');
    async function checkCodeFont() {
        const sizes = await page.locator('#editor, #syntax-layer, #selection-layer, #caret-measure').evaluateAll(
            elements => elements.map(element => getComputedStyle(element).fontSize)
        );
        assert.deepEqual(sizes,['16px','16px','16px','16px']);
    }
    await checkCodeFont();
    // Tap a visible character boundary in the painted first line of the template.
    const tap = await page.locator('#syntax-layer').evaluate(layer => {
        const node = document.createTreeWalker(layer,NodeFilter.SHOW_TEXT).nextNode();
        const offset = Math.min(3,node.length);
        const range = document.createRange();
        range.setStart(node,0);range.setEnd(node,offset);
        const rect = range.getBoundingClientRect();
        return {x:rect.right,y:rect.top+rect.height/2,offset,scale:window.visualViewport.scale};
    });
    await page.touchscreen.tap(tap.x,tap.y);
    assert.equal(await editor.evaluate(el=>el.selectionStart),tap.offset);
    assert.equal(await page.evaluate(()=>window.visualViewport.scale),tap.scale);
    // A second contact, including one outside the code, cancels a pending caret tap.
    for (const secondTarget of [editor, page.locator('#site-head')]) {
        const first = {pointerType:'touch',pointerId:11,isPrimary:true,clientX:tap.x+24,clientY:tap.y,button:0};
        const second = {...first,pointerId:12,isPrimary:false,clientX:tap.x+60};
        await editor.dispatchEvent('pointerdown',first);
        await secondTarget.dispatchEvent('pointerdown',second);
        await secondTarget.dispatchEvent('pointerup',second);
        await editor.dispatchEvent('pointerup',first);
        assert.equal(await editor.evaluate(el=>el.selectionStart),tap.offset);
    }
    assert.equal(await page.locator('#keyboard-main .key-row').count(),5);
    const bounds = await page.evaluate(() => {
        const bar=document.querySelector('#site-head').getBoundingClientRect();
        const caret=document.querySelector('#edit-caret').getBoundingClientRect();
        const dock=document.querySelector('#keyboard-dock').getBoundingClientRect();
        return {bar:bar.bottom, caret:caret.top>=bar.bottom&&caret.bottom<=dock.top};
    });
    assert(bounds.bar<=55 && bounds.caret,JSON.stringify(bounds));
    await page.locator('#open-reference').tap();
    assert(await page.locator('#site-search-input').isVisible());
    assert(await page.locator('#keyboard-dock').isHidden());
    await page.locator('#open-reference').tap();
    await page.locator('#open-editor-options').tap();
    assert(await page.locator('#auto-format').isVisible());
    assert(await page.locator('#open-code-find').isVisible());
    await page.locator('#open-editor-options').tap();
    await page.locator('#fit-keys').tap();
    assert.equal(await page.locator('#keyboard-viewport').evaluate(el=>el.scrollWidth>el.clientWidth),true);
    await mode.selectOption('native');
    await checkCodeFont();
    // Preserve textarea (UTF-16) columns, including empty final lines and backward selections.
    async function checkPosition(start,end,direction,line,column) {
        await editor.evaluate((el,range)=>{
            el.focus();el.setSelectionRange(...range);el.dispatchEvent(new Event('select'));
        },[start,end,direction]);
        assert.equal(await page.locator('#status').textContent(),'自動保存 · Ln '+line+', Col '+column);
        const active=page.locator('.line-number.active');
        if(start===end)assert.equal(await active.textContent(),String(line));
        else assert.equal(await active.count(),0);
    }
    await editor.fill('あ\n😀a\n');
    assert.equal(await page.locator('.line-number').count(),3);
    await checkPosition(4,4,'forward',2,3);
    await checkPosition(2,6,'backward',2,1);
    await checkPosition(6,6,'forward',3,1);
    await editor.fill('\nあ😀\na'); // Same length, different newline offsets.
    await checkPosition(1,1,'forward',2,1);
    await checkPosition(6,6,'forward',3,2);
    await editor.fill('cin ');
    assert.equal(await page.locator('.line-number').count(),1);
    await page.locator('#operator-keys').getByRole('button',{name:'>>',exact:true}).tap();
    await page.waitForFunction(()=>document.querySelector('#editor').value==='cin >>');
    await editor.press('Control+a');
    assert(await page.locator('#selection-tools').isVisible());
    await page.locator('[data-selection-op="/"]').tap();
    assert.match(await editor.inputValue(),/^\/\//);
    await mode.selectOption('read');
    await checkCodeFont();
    assert(await editor.evaluate(el=>el.readOnly && el.inputMode==='none'));
    assert(await page.locator('#keyboard').isHidden());
    const before=await editor.inputValue();
    for (const key of ['z','Enter','Backspace','Tab','Control+z','Control+/']){
        await editor.press(key);
        assert.equal(page.url(),'https://layout.test/'+entry, key+' navigated away from the editor');
    }
    await page.locator('#keyboard-main [data-value="a"]').evaluate(key=>key.click());
    await page.locator('#operator-keys button').first().evaluate(key=>key.click());
    assert.equal(await editor.inputValue(),before);
    await page.reload();
    await page.waitForFunction(()=>document.body.dataset.editorMode==='read');
    await mode.selectOption('jis');
    assert.equal(await page.locator('#fit-keys').getAttribute('aria-pressed'),'true');
    await page.setViewportSize({width:844,height:390});
    await page.waitForFunction(()=>document.querySelector('#app').classList.contains('fit-keys'));
    await mode.selectOption('native');
    await page.setViewportSize({width:320,height:568});
    await page.waitForFunction(()=>document.body.dataset.editorMode==='jis'&&!document.querySelector('#app').classList.contains('fit-keys'));
    await mode.selectOption('native');
    await editor.fill(Array.from({length:100},(_,i)=>'int n'+i+';').join('\n'));
    await page.keyboard.insertText('x');
    const caretAboveDock = () => {
        const ed=document.querySelector('#editor'), caret=document.querySelector('#edit-caret');
        const y=ed.getBoundingClientRect().top+parseFloat(caret.style.top)-ed.offsetTop-ed.scrollTop;
        return y>=document.querySelector('#site-head').getBoundingClientRect().bottom &&
            y+parseFloat(caret.style.height)<=document.querySelector('#keyboard-dock').getBoundingClientRect().top+1;
    };
    await page.waitForFunction(caretAboveDock);
    await page.setViewportSize({width:320,height:420});
    await page.waitForFunction(caretAboveDock);
    // Model a software keyboard that reduces only the visual viewport.
    await page.evaluate(() => {
        const view=window.visualViewport;
        Object.defineProperty(view,'height',{configurable:true,value:view.height-100});
        view.dispatchEvent(new Event('resize'));
    });
    await page.waitForFunction(caretAboveDock);
    assert.equal(await page.evaluate(()=>document.body.style.getPropertyValue('--native-keyboard-inset')),'100px');
    await page.evaluate(() => {
        delete window.visualViewport.height;
        window.visualViewport.dispatchEvent(new Event('resize'));
    });
    await page.evaluate(()=>window.scrollTo(0,1200));
    assert(await page.locator('#copy').evaluate(el=>{
        const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<60&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el;
    }));
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('PASS: mobile toolbar, 5 JIS rows, operator insertion, selection actions, reading, orientation preferences and fixed full-copy button');
}

(async()=>{
    const engine=process.env.LAYOUT_BROWSER||'chromium';
    const browser=await playwright[engine].launch({headless:true,channel:engine==='chromium'?process.env.BROWSER_CHANNEL:undefined});
    try { await check(browser); } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
