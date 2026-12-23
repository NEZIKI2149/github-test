// Run with Chrome on Linux. No network requests or npm dependencies are needed.
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
function exercise(){
  const el = s=>document.querySelector(s);
  const click = s=>el(s).click();
  const expect = (value,message)=>{ if(!value)throw Error(message); };
  function layout(){
    expect(document.documentElement.scrollWidth <= innerWidth,'横にはみ出しています');
    for(const s of ['#menu-dialog','#compare-dialog','#card']){
      const node=el(s);
      expect(node.scrollWidth<=node.clientWidth+1, s+' の幅が足りません');
    }
  }
  try{
    expect(el('#total').textContent==='241' && !el('#reference a'),'初期状態');
    layout();
    click('#card');
    expect(el('#reference a').hash==='#algo/imos' && el('#reference a').target==='_blank','実装');
    click('#next');
    expect(!el('#reference a'),'次の問題');
    click('#prev');
    expect(el('#reference a'),'戻る');
    click('#menu-open');
    click('[data-level=C]');click('[data-level=D]');
    layout();
    expect(el('#scope-count').textContent.includes('188問'),'C・D');
    click('[data-kind=ordered]');
    expect(el('#total').textContent==='188','絞り込み');
    click('#quick-five');
    expect(el('#total').textContent==='05','5問');
    click('#mark');click('#quick-review');
    expect(el('#total').textContent==='01','復習');
    click('#next');click('#finish-all');
    click('#menu-open');click('#compare-open');
    expect(el('.study-solutions').hidden,'使い分け');
    click('.study-compare-reveal');
    expect(document.querySelectorAll('.study-solutions a.reference-link').length===2,'使い分けの実装');
    layout();
    click('.study-close');click('#menu-dialog [data-close]');
    click('[data-mode=library]');
    expect(el('#total').textContent==='32','ライブラリ');
    click('#card');
    expect(el('#reference a').hash.startsWith('#std/'),'ライブラリの実装');
    click('[data-mode=mixed]');
    expect(el('#total').textContent==='273','混合');
    click('#menu-open');click('[value=implementation]');click('#menu-dialog [data-close]');
    click('#reveal');
    expect(el('#implementation pre').textContent.length,'C++');
    click('#shuffle');expect(!el('#reference a'),'シャッフル');
    for(const c of state.catalog.mixed){
      linkedCard=c;linkedOpened=false;displayCard();
      expect(!el('#reference a'),c.task);
      click('#card');
      expect(el('#source').href.includes('/tasks/'+(c.source||c.task)+'?lang=ja'),c.task);
      expect(el('#reference a').hash==='#'+c.ref,c.task);
      expect(el('#reason').textContent,c.task);
      layout();
    }
    document.body.textContent='TEFUDA_PASS';
  }catch(error){document.body.textContent='TEFUDA_FAIL '+error.stack;}
}
const dir=mkdtempSync(join(tmpdir(),'tefuda-'));
try{
  const html=readFileSync('index.html','utf8').replace('</body>',
    '<script>document.addEventListener("DOMContentLoaded",'+exercise.toString()+');</script></body>');
  writeFileSync(join(dir,'index.html'),html);
  for(const [,name] of html.matchAll(/(?:src|href)="([a-z-]+\.(?:js|css))"/g))writeFileSync(join(dir,name),readFileSync(name));
  for(const width of [360,1280]){
    const result=spawnSync(process.env.CHROME || 'google-chrome',['--headless','--disable-gpu','--disable-background-networking',
      '--no-first-run','--user-data-dir='+join(dir,'profile-'+width),'--window-size='+width+',820','--dump-dom',
      pathToFileURL(join(dir,'index.html')).href],{encoding:'utf8',timeout:60000,maxBuffer:2e6});
    if(result.error)throw result.error;
    assert.ok(result.stdout.includes('<body') && result.stdout.includes('>TEFUDA_PASS</body>'),result.stdout.slice(-1000)+result.stderr.slice(-500));
    console.log(width+'px OK');
  }
}finally{rmSync(dir,{recursive:true,force:true});}
