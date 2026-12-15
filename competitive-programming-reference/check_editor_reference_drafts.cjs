const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const pw = require(process.env.PLAYWRIGHT_PATH || 'playwright');

async function main() {
  const engine = process.env.EDITOR_BROWSER || 'chromium';
  const browser = await pw[engine].launch({headless:true,...(engine==='chromium' && process.env.BROWSER_CHANNEL ? {channel:process.env.BROWSER_CHANNEL} : {})});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const root = 'https://reference.test/';
    const key = 'neziki-cpp-mobile-editor-v1';
    const original = 'int x;\n// x x';
    const refData = JSON.parse(await fs.readFile(path.join(__dirname,'reference-data.json'),'utf8'));
    const sample = refData.groups.find(group=>group.key==='vector').items[0];
    const serve=async route=>{
      const name = new URL(route.request().url()).pathname.slice(1);
      if (!['index.html','mobile-editor.html','editor-highlighter.js','editor-formatter.js'].includes(name)) return route.abort();
      const file=name==='mobile-editor.html'&&process.env.EDITOR_OFFLINE==='1'?'mobile-editor-offline.html':name;
      await route.fulfill({contentType:name.endsWith('.html')?'text/html; charset=utf-8':'text/javascript',body:await fs.readFile(path.join(__dirname,file))});
    };
    await context.route(root+'**',serve);
    // A fresh template and an old-format draft have no revision yet. A reference
    // round trip must use this tab's text and caret even if a peer saved meanwhile.
    for(const legacy of [false,true]){
      const isolated=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await isolated.route(root+'**',serve);
      const tab=await isolated.newPage();
      tab.setDefaultTimeout(7000);
      if(legacy){
        await tab.goto(root+'index.html');
        await tab.evaluate(({key,original})=>localStorage.setItem(key,JSON.stringify({code:original,anchor:4,head:4})),{key,original});
      }
      await tab.goto(root+'mobile-editor.html');
      const field=tab.locator('#editor');
      await tab.locator('#editor-mode').selectOption('native');
      const initial=await field.inputValue();
      if(legacy)assert.equal(initial,original);
      await field.evaluate(el=>{el.focus();el.setSelectionRange(0,0);el.dispatchEvent(new Event('select'));});
      await tab.locator('#open-reference').click();
      await tab.locator('a[href="index.html#std"]').click();
      await tab.locator('#search').fill('vector');
      await tab.locator('.mobile-index a[href="#std/'+sample.id+'"]').click();
      const other=await isolated.newPage();
      await other.goto(root+'mobile-editor.html');
      await other.locator('#editor-mode').selectOption('native');
      const otherCode='int independent;';
      await other.locator('#editor').fill(otherCode);
      await tab.bringToFront();
      await tab.locator('[data-editor-insert="'+sample.id+'"]').click();
      await tab.waitForFunction(t=>document.querySelector('#editor')?.value===t,sample.code+initial);
      assert(await tab.evaluate(({key,otherCode})=>Object.keys(localStorage)
        .some(k=>k.startsWith(key+':draft:')&&JSON.parse(localStorage.getItem(k)).code===otherCode),{key,otherCode}));
      // The clipboard and a fresh draft must use the same integer type as the listing.
      const prefix=refData.groups.find(group=>group.key==='prefix-sum').items[0];
      const variant=legacy?'wide':'full';
      await tab.goto(root+'index.html#algo/prefix-sum');
      await tab.evaluate(()=>Object.defineProperty(navigator,'clipboard',{
        configurable:true,value:{writeText:async text=>{window.copied=text;}}
      }));
      await tab.locator('[data-integer-type]').selectOption(variant);
      await tab.locator('[data-copy="prefix-1"]').click();
      assert.equal(await tab.evaluate(()=>window.copied),prefix[variant]);
      await tab.locator('[data-editor-full="prefix-1"]').click();
      await tab.waitForFunction(t=>document.querySelector('#editor')?.value===t,prefix[variant]);
      await tab.reload();
      await tab.waitForFunction(t=>document.querySelector('#editor')?.value===t,prefix[variant]);
      await isolated.close();
    }
    await context.addInitScript(({key,original})=>{
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify({code:original,anchor:4,head:4}));
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>{throw Error('denied');}}});
    },{key,original});
    const page = await context.newPage(), errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('dialog',dialog=>dialog.accept());
    page.setDefaultTimeout(7000);
    const value=()=>page.locator('#editor').inputValue();
    const equals=async text=>{
      try{await page.waitForFunction(text=>document.querySelector('#editor')?.value===text,text);}
      catch(error){
        const state=await page.evaluate(()=>({url:location.href,value:document.querySelector('#editor')?.value,notice:document.querySelector('#toast')?.textContent,keys:Object.keys(sessionStorage)}));
        throw Error(error.message+'; '+JSON.stringify({errors,state,expected:text.slice(0,100)}));
      }
    };
    const command=async id=>{
      await page.locator('#open-editor-options').click();
      await page.locator('#'+id).click();
    };
    const ref=()=>page.goto(root+'index.html#std/'+sample.id);
    const restore=async text=>{
      const id=await page.evaluate(({key,text})=>{
        const keys=Object.keys(localStorage).filter(k=>k.startsWith(key+':draft:')||k.startsWith(key+':archive:'));
        return keys.map(k=>JSON.parse(localStorage.getItem(k))).find(d=>d.code===text)?.revision;
      },{key,text});
      assert.ok(id,'previous draft persisted');
      await page.locator('#open-editor-options').click();
      await page.locator('#draft-choices').selectOption(id);
      await equals(text);
    };
    await ref();
    const handoff=await page.locator('[data-editor-insert="'+sample.id+'"]').evaluate((button,key)=>{
      button.click();
      const data=JSON.parse(sessionStorage.getItem(key+':handoff'));
      button.click();
      if(JSON.parse(sessionStorage.getItem(key+':handoff')).token!==data.token)throw Error('duplicate transfer');
      return data;
    },key);
    const inserted=original.slice(0,4)+sample.code+original.slice(4);
    await equals(inserted);
    // Recreate a reload after the source has been saved but before the ticket was cleared.
    await page.evaluate(({key,handoff})=>{
      sessionStorage.setItem(key+':handoff',JSON.stringify(handoff));
      history.replaceState(null,'','#reference-'+handoff.token);
    },{key,handoff});
    await page.reload();await equals(inserted);
    await page.waitForFunction(key=>!location.hash&&!sessionStorage.getItem(key+':handoff'),key);
    await ref();
    await page.locator('[data-editor-full="'+sample.id+'"]').click();
    await equals(sample.full);await page.reload();await equals(sample.full);
    await restore(inserted);
    await command('open-code-find');
    await page.locator('#code-find-query').fill('x');
    assert.match(await page.locator('#code-find-count').innerText(),/\/3$/);
    const first=await page.locator('#editor').evaluate(e=>e.selectionStart);
    await page.locator('#code-find-next').click();
    assert.notEqual(await page.locator('#editor').evaluate(e=>e.selectionStart),first);
    await page.locator('#code-find-prev').click();
    assert.equal(await page.locator('#editor').evaluate(e=>e.selectionStart),first);
    await page.locator('#code-find-query').fill('no-such-identifier');
    assert.equal(await page.locator('#code-find-count').innerText(),'0件');
    await page.locator('#code-find-query').fill('x');
    await page.locator('#code-find-close').click();
    const before=await value();
    const [a,b]=await page.locator('#editor').evaluate(e=>[e.selectionStart,e.selectionEnd]);
    assert.equal(before.slice(a,b),'x');
    await command('paste');
    await page.locator('#manual-paste-text').fill('cancelled edit');
    await page.locator('#paste-cancel').click();
    assert.equal(await value(),before);
    await command('paste');
    await page.locator('#manual-paste-text').fill('日本語\nvalue');
    await page.locator('#paste-apply').click();
    const pasted=before.slice(0,a)+'日本語\nvalue'+before.slice(b);
    await equals(pasted);
    const peer=await context.newPage();
    await peer.goto(root+'mobile-editor.html');
    await peer.waitForFunction(text=>document.querySelector('#editor')?.value===text,pasted);
    await command('new');await page.reload();
    // The other tab retires the live parent, which must not retire the protected previous draft.
    await peer.locator('#keyboard-main [data-value="z"]').tap();
    await peer.waitForFunction(text=>document.querySelector('#editor').value!==text,pasted);
    assert.equal(await page.evaluate(({key,pasted})=>Object.keys(localStorage)
      .filter(k=>k.startsWith(key+':draft:')).some(k=>JSON.parse(localStorage.getItem(k)).code===pasted),{key,pasted}),false);
    await page.bringToFront();await restore(pasted);
    await peer.bringToFront();
    const peerEditor=peer.locator('#editor'),peerBefore=await peerEditor.inputValue();
    await peer.locator('#keyboard-main [data-value="y"]').tap();
    await peer.waitForFunction(previous=>document.querySelector('#editor').value!==previous,peerBefore);
    const peerDraft=await peerEditor.inputValue();
    await page.bringToFront();await page.reload();await equals(pasted);
    await peer.bringToFront();await peer.reload();
    await peer.waitForFunction(expected=>document.querySelector('#editor').value===expected,peerDraft);
    await page.bringToFront();await restore(sample.full);
    const editor=page.locator('#editor'),mode=page.locator('#editor-mode');
    await mode.selectOption('native');
    // A cursor-only move does not create a revision. Recover its direction
    // and keep the editing history with the draft, not the active textarea.
    const selectedCode='int initial;';
    const selectRange=(field,a,b,direction)=>field.evaluate((el,[a,b,direction])=>{
      el.focus();el.setSelectionRange(a,b,direction);el.dispatchEvent(new Event('select'));
    },[a,b,direction]);
    const endpoints=()=>page.evaluate(k=>{
      const {anchor,head}=JSON.parse(sessionStorage.getItem(k+':position'));
      return [anchor,head];
    },key);
    await editor.fill(selectedCode);
    await selectRange(editor,4,11,'backward');
    const sharedId=await page.evaluate(k=>JSON.parse(sessionStorage.getItem(k+':position')).revision,key);
    await command('new');
    // A second tab archives its own cursor for the very same revision.
    await peer.bringToFront();await peer.reload();
    const peerId=await peer.evaluate(k=>JSON.parse(sessionStorage.getItem(k+':position')).revision,key);
    const switchPeer=async id=>{
      await peer.locator('#open-editor-options').click();
      await peer.locator('#draft-choices').selectOption(id);
    };
    await switchPeer(sharedId);
    await peer.locator('#editor-mode').selectOption('native');
    await selectRange(peerEditor,0,0,'forward');
    await switchPeer(peerId);
    assert.equal(await peerEditor.inputValue(),peerDraft);
    await page.bringToFront();await page.reload();
    await restore(selectedCode);
    assert.deepEqual(await endpoints(),[11,4]);
    await editor.press('x');await equals('int x;');
    await editor.press('Control+z');await equals(selectedCode);
    assert.deepEqual(await endpoints(),[11,4]);
    await selectRange(editor,0,3,'forward');
    const ownId=await page.evaluate(k=>JSON.parse(sessionStorage.getItem(k+':position')).revision,key);
    assert.notEqual(ownId,sharedId);
    await command('new');
    await page.locator('#open-editor-options').click();
    await page.locator('#draft-choices').selectOption(ownId);
    await equals(selectedCode);
    assert.deepEqual(await endpoints(),[0,3]);
    await editor.press('Control+Shift+z');await equals('int x;');
    await editor.press('Control+z');await equals(selectedCode);
    await editor.fill('ab\nXYZ');
    await editor.press('End');
    for(let i=0;i<4;i++)await editor.press('Backspace');
    await equals('ab');
    await editor.press('Control+z');await equals('ab\n');
    await editor.press('Control+z');await equals('ab\nXYZ');
    await editor.press('Control+Shift+z');await equals('ab\n');
    await editor.fill('');
    await editor.pressSequentially('value ');
    await editor.press('Control+z');await equals('');
    await editor.press('Control+Shift+z');await equals('value ');
    await editor.press('Backspace');
    await editor.pressSequentially('XYZ');
    await equals('valueXYZ');
    // Some native editing commands emit only input; others offer a cancelable beforeinput.
    if(engine==='chromium'){
      await editor.evaluate(el=>{el.focus();document.execCommand('undo');});
      await equals('value');
    }else{
      await editor.evaluate(el=>el.dispatchEvent(new InputEvent('beforeinput',{inputType:'historyUndo',bubbles:true,cancelable:true})));
      await equals('value');
    }
    await editor.evaluate(el=>el.dispatchEvent(new InputEvent('beforeinput',{inputType:'historyRedo',bubbles:true,cancelable:true})));
    await equals('valueXYZ');
    await editor.press('Control+z');await editor.press('Control+z');await equals('value ');
    await editor.press('Control+f');
    const query=page.locator('#code-find-query');
    await query.fill('value');
    assert.equal(await page.locator('#code-find-count').innerText(),'1/1');
    await query.press('Escape');
    await mode.selectOption('read');
    await editor.press('Control+f');await query.press('Escape');
    assert.ok(await editor.evaluate(el=>document.activeElement===el),'focus returns to the code in reading mode');
    await page.locator('#open-editor-options').click();
    assert.ok(await page.locator('#paste').isDisabled());
    await page.locator('#open-editor-options').click();
    await mode.selectOption('native');
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      readText:()=>new Promise(resolve=>window.resolveDelayedPaste=resolve)
    }}));
    await command('paste');
    await mode.selectOption('read');
    await page.evaluate(async()=>{window.resolveDelayedPaste('late clipboard text');await Promise.resolve();});
    await equals('value ');
    // Bad metadata or one unreadable record must leave other saved drafts accessible.
    const recovered='int recovered;\n// intact';
    await page.addInitScript(({key,recovered})=>{
      sessionStorage.setItem(key+':position','{');
      localStorage.setItem(key+':draft:broken','{');
      localStorage.setItem(key+':archive:usable',JSON.stringify({revision:'usable',at:1,code:recovered,anchor:0,head:0}));
    },{key,recovered});
    await page.reload();await equals('value ');
    await page.locator('#open-editor-options').click();
    await page.locator('#draft-choices').selectOption('usable');await equals(recovered);
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine+': reference transfer, draft recovery, code search, native undo/redo, manual paste and reading-mode edit protection');
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
