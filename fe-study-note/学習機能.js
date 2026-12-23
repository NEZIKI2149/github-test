'use strict';
const $ = s => document.querySelector(s);
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 教材の表示だけを補い、採点用の原文や保存データはそのまま使う。
const readingAidEntries = [
 'AAC|Advanced Audio Coding',
 'ACID|Atomicity, Consistency, Isolation, Durability',
 'ACK|Acknowledgment',
 'AI|Artificial Intelligence',
 'ALU|Arithmetic Logic Unit',
 'API|Application Programming Interface',
 'ARP|Address Resolution Protocol',
 'AVL|Adelson-Velsky and Landis',
 'B2B|Business to Business',
 'B2C|Business to Consumer',
 'BFS|Breadth-First Search',
 'BPM|Business Process Management',
 'BPO|Business Process Outsourcing',
 'BPR|Business Process Reengineering',
 'BS|Balance Sheet',
 'BSC|Balanced Scorecard',
 'C2C|Consumer to Consumer',
 'CA|Certificate Authority',
 'CAD|Computer-Aided Design',
 'CAE|Computer-Aided Engineering',
 'CAM|Computer-Aided Manufacturing',
 'CD|Continuous Delivery / Continuous Deployment',
 'CI|Continuous Integration',
 'CIDR|Classless Inter-Domain Routing',
 'CIO|Chief Information Officer',
 'CPI|Cycles Per Instruction',
 'CPU|Central Processing Unit',
 'CRC|Cyclic Redundancy Check',
 'CRM|Customer Relationship Management',
 'CS|Customer Satisfaction',
 'CSF|Critical Success Factor',
 'CSMA|Carrier Sense Multiple Access',
 'CSP|Content Security Policy',
 'CSRF|Cross-Site Request Forgery',
 'CSS|Cascading Style Sheets',
 'D2C|Direct to Consumer',
 'DB|Database',
 'DBMS|Database Management System',
 'DDL|Data Definition Language',
 'DFS|Depth-First Search',
 'DHCP|Dynamic Host Configuration Protocol',
 'DMA|Direct Memory Access',
 'DNS|Domain Name System',
 'DORA|Discover, Offer, Request, Acknowledge',
 'DRAM|Dynamic Random Access Memory',
 'DX|Digital Transformation',
 'EA|Enterprise Architecture',
 'EC|Electronic Commerce',
 'EDI|Electronic Data Interchange',
 'ERP|Enterprise Resource Planning',
 'FAQ|Frequently Asked Questions',
 'FCFS|First Come, First Served',
 'FIFO|First In, First Out',
 'FN|False Negative',
 'FP|False Positive',
 'FW|Firewall',
 'GB|Gigabyte',
 'GNU|GNU’s Not Unix',
 'GPL|General Public License',
 'HCD|Human-Centred Design',
 'HDD|Hard Disk Drive',
 'HTML|HyperText Markup Language',
 'HTTP|Hypertext Transfer Protocol',
 'HTTPS|Hypertext Transfer Protocol Secure',
 'IBM|International Business Machines',
 'ICMP|Internet Control Message Protocol',
 'ID|Identifier',
 'IEC|International Electrotechnical Commission',
 'IEEE|Institute of Electrical and Electronics Engineers',
 'IETF|Internet Engineering Task Force',
 'IMAP|Internet Message Access Protocol',
 'IP|Internet Protocol',
 'IPA|Information-technology Promotion Agency, Japan',
 'ISO|International Organization for Standardization',
 'ISTQB|International Software Testing Qualifications Board',
 'IT|Information Technology',
 'JIS|Japanese Industrial Standards',
 'JIT|Just In Time',
 'JPEG|Joint Photographic Experts Group',
 'KGI|Key Goal Indicator',
 'KPI|Key Performance Indicator',
 'KSF|Key Success Factor',
 'LAN|Local Area Network',
 'LIFO|Last In, First Out',
 'LRU|Least Recently Used',
 'MAC|Media Access Control',
 'MB|Megabyte',
 'MFA|Multi-Factor Authentication',
 'MOT|Management of Technology',
 'MP3|MPEG Audio Layer III',
 'MP4|MPEG-4 Part 14',
 'MTBF|Mean Time Between Failures',
 'MTTR|Mean Time To Repair',
 'MX|Mail Exchange',
 'NAPT|Network Address and Port Translation',
 'NAT|Network Address Translation',
 'NDA|Non-Disclosure Agreement',
 'NIST|National Institute of Standards and Technology',
 'NTP|Network Time Protocol',
 'O2O|Online to Offline',
 'OS|Operating System',
 'OSI|Open Systems Interconnection',
 'OSS|Open Source Software',
 'PC|Program Counter',
 'IR|Instruction Register',
 'PCM|Pulse Code Modulation',
 'PDCA|Plan, Do, Check, Act',
 'PIN|Personal Identification Number',
 'PKI|Public Key Infrastructure',
 'PL|Product Liability',
 'PMI|Project Management Institute',
 'PNG|Portable Network Graphics',
 'POS|Point of Sale',
 'PPM|Product Portfolio Management',
 'QC|Quality Control',
 'RAID|Redundant Array of Independent Disks',
 'RAM|Random Access Memory',
 'RFC|Request for Comments',
 'RFI|Request for Information',
 'RFID|Radio Frequency Identification',
 'RFP|Request for Proposal',
 'RFQ|Request for Quotation',
 'RGB|Red, Green, Blue',
 'ROI|Return on Investment',
 'ROM|Read-Only Memory',
 'RPA|Robotic Process Automation',
 'RPO|Recovery Point Objective',
 'RTO|Recovery Time Objective',
 'SBOM|Software Bill of Materials',
 'SCM|Supply Chain Management',
 'SFA|Sales Force Automation',
 'SHA|Secure Hash Algorithm',
 'SLA|Service Level Agreement',
 'SLI|Service Level Indicator',
 'SLM|Service Level Management',
 'SLO|Service Level Objective',
 'SMTP|Simple Mail Transfer Protocol',
 'SNMP|Simple Network Management Protocol',
 'SNS|Social Networking Service',
 'SQL|Structured Query Language',
 'SRAM|Static Random Access Memory',
 'SSD|Solid-State Drive',
 'SSH|Secure Shell',
 'SWOT|Strengths, Weaknesses, Opportunities, Threats',
 'TB|Terabyte',
 'TCO|Total Cost of Ownership',
 'TCP|Transmission Control Protocol',
 'TLS|Transport Layer Security',
 'TN|True Negative',
 'TP|True Positive',
 'TTL|Time To Live',
 'UDP|User Datagram Protocol',
 'UI|User Interface',
 'UML|Unified Modeling Language',
 'UPS|Uninterruptible Power Supply',
 'URL|Uniform Resource Locator',
 'UX|User Experience',
 'VLAN|Virtual Local Area Network',
 'W3C|World Wide Web Consortium',
 'WAF|Web Application Firewall',
 'WAI|Web Accessibility Initiative',
 'WAL|Write-Ahead Logging',
 'WAN|Wide Area Network',
 'WBS|Work Breakdown Structure',
 'WCAG|Web Content Accessibility Guidelines',
 'XOR|Exclusive OR',
 'XSS|Cross-Site Scripting',
 'IaaS|Infrastructure as a Service',
 'PaaS|Platform as a Service',
 'SaaS|Software as a Service',
 'IPv4|Internet Protocol version 4',
 'IPv6|Internet Protocol version 6',
 'AC|Actual Cost',
 'EV|Earned Value',
 'PV|Planned Value',
 'SPI|Schedule Performance Index',
 'STP|Segmentation, Targeting, Positioning',
 'CF|Cash Flow',
 'P/L|Profit and Loss',
 'TCP/IP|Transmission Control Protocol / Internet Protocol',
 'CI/CD|Continuous Integration / Continuous Delivery',
 'CSMA/CD|Carrier Sense Multiple Access with Collision Detection',
 'CSMA/CA|Carrier Sense Multiple Access with Collision Avoidance',
 'GNU GPL|GNU General Public License',
 'WPA2|Wi-Fi Protected Access 2',
 'WPA3|Wi-Fi Protected Access 3',
 '3C|Customer, Competitor, Company'
].map(entry=>entry.split('|'));
const kanjiReadingEntries = [
 '脆弱性|ぜいじゃくせい',
 '脆弱|ぜいじゃく',
 '輻輳|ふくそう',
 '網羅|もうら',
 '冗長|じょうちょう',
 '冗長性|じょうちょうせい',
 '閾値|しきいち',
 '閾|しきい',
 '桁|けた',
 '桁上がり|けたあがり',
 '桁落ち|けたおち',
 '剰余|じょうよ',
 '商と余り|しょうとあまり',
 '整数商|せいすうしょう',
 '除算|じょざん',
 '乗算|じょうざん',
 '被除数|ひじょすう',
 '擬似|ぎじ',
 '遡及|そきゅう',
 '遡る|さかのぼる',
 '遡って|さかのぼって',
 '遡り|さかのぼり',
 '改竄|かいざん',
 '改ざん|かいざん',
 '毀損|きそん',
 '漏洩|ろうえい',
 '漏えい|ろうえい',
 '秘匿|ひとく',
 '機密性|きみつせい',
 '可用性|かようせい',
 '否認|ひにん',
 '逓減|ていげん',
 '拘束|こうそく',
 '暗黙|あんもく',
 '明示|めいじ',
 '排他|はいた',
 '併発|へいはつ',
 '競合|きょうごう',
 '重複|ちょうふく',
 '隣接|りんせつ',
 '枝刈り|えだがり',
 '幅優先|はばゆうせん',
 '深さ優先|ふかさゆうせん',
 '走査|そうさ',
 '探索|たんさく',
 '巡回|じゅんかい',
 '循環|じゅんかん',
 '整列|せいれつ',
 '昇順|しょうじゅん',
 '降順|こうじゅん',
 '挿入|そうにゅう',
 '再帰|さいき',
 '漸化式|ぜんかしき',
 '漸近|ぜんきん',
 '逐次|ちくじ',
 '直列|ちょくれつ',
 '併合|へいごう',
 '疎結合|そけつごう',
 '密結合|みつけつごう',
 '搬送|はんそう',
 '伝搬|でんぱん',
 '帯域|たいいき',
 '復号|ふくごう',
 '符号化|ふごうか',
 '伸長|しんちょう',
 '圧縮|あっしゅく',
 '標本化|ひょうほんか',
 '量子化|りょうしか',
 '歪み|ゆがみ',
 '誤謬|ごびゅう',
 '棄却|ききゃく',
 '尤度|ゆうど',
 '相関|そうかん',
 '偏差|へんさ',
 '分散|ぶんさん',
 '累積|るいせき',
 '閑散|かんさん',
 '概算|がいさん',
 '乖離|かいり',
 '稼働|かどう',
 '故障|こしょう',
 '保守|ほしゅ',
 '耐障害|たいしょうがい',
 '滞留|たいりゅう',
 '滞納|たいのう',
 '枯渇|こかつ',
 '散逸|さんいつ',
 '冗余|じょうよ',
 '連携|れんけい',
 '調達|ちょうたつ',
 '漸増|ぜんぞう',
 '委託|いたく',
 '受託|じゅたく',
 '遵守|じゅんしゅ',
 '瑕疵|かし',
 '債務|さいむ',
 '債権|さいけん',
 '償却|しょうきゃく',
 '減価償却|げんかしょうきゃく',
 '損益|そんえき',
 '損益分岐点|そんえきぶんきてん',
 '簿記|ぼき',
 '残高|ざんだか',
 '貸借対照表|たいしゃくたいしょうひょう',
 '棚卸|たなおろし',
 '棚卸し|たなおろし',
 '売掛金|うりかけきん',
 '買掛金|かいかけきん',
 '需給|じゅきゅう',
 '施策|しさく',
 '措置|そち',
 '是正|ぜせい',
 '監査|かんさ',
 '勧告|かんこく',
 '監督|かんとく',
 '統制|とうせい',
 '規程|きてい',
 '罰則|ばっそく',
 '侵害|しんがい',
 '権利|けんり',
 '許諾|きょだく',
 '著作権|ちょさくけん',
 '頒布|はんぷ',
 '配賦|はいふ',
 '帰属|きぞく',
 '代替|だいたい',
 '代替案|だいたいあん',
 '代償|だいしょう',
 '概念|がいねん',
 '抽象|ちゅうしょう',
 '継承|けいしょう',
 '委譲|いじょう',
 '依存|いぞん',
 '遷移|せんい',
 '整合|せいごう',
 '制約|せいやく',
 '従属|じゅうぞく',
 '関数従属|かんすうじゅうぞく',
 '索引|さくいん',
 '照合|しょうごう',
 '参照|さんしょう',
 '該当|がいとう',
 '該当箇所|がいとうかしょ',
 '階層|かいそう',
 '箇条書き|かじょうがき',
 '箇所|かしょ',
 '端末|たんまつ',
 '汎用|はんよう',
 '専有|せんゆう',
 '介在|かいざい',
 '仲介|ちゅうかい',
 '成否|せいひ',
 '容易|ようい',
 '逸脱|いつだつ',
 '逸失|いっしつ',
 '恣意的|しいてき',
 '偽装|ぎそう',
 '偽造|ぎぞう',
 '盗聴|とうちょう',
 '窃取|せっしゅ',
 '騙す|だます',
 '騙され|だまされ',
 '欺く|あざむく',
 '欺瞞|ぎまん',
 '抑止|よくし',
 '遮断|しゃだん',
 '隔離|かくり',
 '猶予|ゆうよ',
 '把握|はあく',
 '踏襲|とうしゅう',
 '紐付け|ひもづけ',
 '付与|ふよ',
 '有効桁|ゆうこうけた',
 '宣言|せんげん',
 '初期化|しょきか',
 '反復|はんぷく',
 '逐語|ちくご',
 '競争優位|きょうそうゆうい',
 '顧客|こきゃく',
 '獲得|かくとく',
 '拡充|かくじゅう',
 '促進|そくしん',
 '策定|さくてい',
 '遂行|すいこう',
 '推移|すいい',
 '推論|すいろん',
 '推奨|すいしょう',
 '推敲|すいこう'
].map(entry=>entry.split('|'));
const readingAids = new Map([...readingAidEntries,...kanjiReadingEntries]);
const readingAidPattern = new RegExp(
 [...readingAids.keys()].sort((a,b)=>b.length-a.length)
  .map(term=>/^[A-Za-z0-9]/.test(term)?'\\b'+term+'\\b':term).join('|'),'g'
);
function addReadingAids(root, seen=new Set(), expandAbbreviations=true){
 if(!root?.ownerDocument?.createTreeWalker)return;
 const doc=root.ownerDocument;
 const walker=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];
 for(let node=walker.nextNode();node;node=walker.nextNode()){
  if(!node.parentElement.closest('pre,code,a,ruby,small,script,style'))nodes.push(node);
 }
 // A41の用語表など、英語名がすでに併記されている用語は重ねない。
 const original=root.textContent;
 const folded=original.toLowerCase();
 for(const [term,english] of readingAidEntries){
  if(folded.includes(english.toLowerCase()))seen.add(term);
 }
 for(const node of nodes){
  const fragment=doc.createDocumentFragment();
  let offset=0;
  for(const match of node.data.matchAll(readingAidPattern)){
   const term=match[0],english=/^[A-Za-z0-9]/.test(term);
   if(english&&(!expandAbbreviations||seen.has(term)||node.parentElement.closest('#quiz fieldset:not(:disabled)')))continue;
   fragment.append(node.data.slice(offset,match.index));
   if(english){
    seen.add(term);
    const name=doc.createElement('small');
    name.lang='en';name.className='term-expansion';
    const expansion=term==='CPI'&&/EV\s*[/／]\s*AC/.test(original)
     ?'Cost Performance Index':readingAids.get(term);
    name.textContent=' ('+expansion+')';
    fragment.append(term,name);
   }else{
    const ruby=doc.createElement('ruby'),rt=doc.createElement('rt');
    rt.textContent=readingAids.get(term);
    ruby.append(term,rt);fragment.append(ruby);
   }
   offset=match.index+term.length;
  }
  if(offset){fragment.append(node.data.slice(offset));node.replaceWith(fragment);}
 }
}
// 教材固有のidから既存の保存idへ固定。目次の配列位置から既存idを再採番しない。
const stableStudyIds = Object.freeze({
 'base':'u0-0','logic':'u0-1','numbers':'u0-2','probability-statistics-math':'u0-3','information-communication-control':'u0-4','ai-fundamentals':'u0-5',
 'data-structure-choice':'u1-0','search-sort-complexity':'u1-1','programming-language-basics':'u1-2','cpu':'u2-0','memory-storage':'u2-1','bus-io':'u2-2','system-architecture':'u3-0','performance-reliability':'u3-1',
 'os-resources':'u4-0','files-middleware':'u4-1','tools-oss':'u4-2','logic-circuits-devices':'u5-0','ui-ux-accessibility':'u6-0','image-audio-video-compression':'u7-0',
 'db-design':'u8-0','sql':'u8-1','transactions':'u8-2','network-models':'u9-0','ip-routing':'u9-1','network-protocols':'u9-2','security-threats':'u10-0','crypto-auth':'u10-1','security-management':'u10-2',
 'requirements-design':'u11-0','implementation-testing':'u11-1','maintenance-retirement':'u11-2','development-methods':'u12-0','configuration-ip':'u12-1','project-schedule':'u13-0','project-quality-risk':'u13-1',
 'operations-incidents':'u14-0','service-levels':'u14-1','facility-management':'u14-2','audit-controls':'u15-0','strategy-process':'u16-0','service-sourcing':'u16-1','planning-procurement':'u17-0',
 'business-marketing':'u18-0','business-goals':'u18-1','technology-strategy':'u19-0','industry-commerce':'u20-0','organization-analysis':'u21-0','data-finance':'u21-1','ip-and-information-law':'u22-0','contracts-ethics-standards':'u22-1',
 'er-model-basics':'u30-0',
 'pseudo':'u23-0','trace':'u23-1','array-scan':'u24-0','strings':'u24-1','functions':'u25-0','recursion':'u25-1','list-stack-queue':'u26-0','trees-graphs':'u26-1','purpose-blanks':'u27-0','testing-debugging':'u27-1','applied-math-data-ai-reading':'u28-0','security-case-analysis':'u29-0'
});
const units = syllabus.flatMap(([group,category,titles])=>titles.map(title=>({id:stableStudyIds[lessons[title]?.id]||`unmapped:${lessons[title]?.id||title}`,group,category,title,lesson:lessons[title]})));
// 引き継ぎ形式の固定対応。順番の変更・既存要素の削除は禁止。新単元は各配列の末尾へ追加する。
const transferUnitIds = Object.freeze({
 A:Object.freeze(['u0-0','u0-1','u0-2','u0-3','u0-4','u0-5','u1-0','u1-1','u1-2','u2-0','u2-1','u2-2','u3-0','u3-1','u4-0','u4-1','u4-2','u5-0','u6-0','u7-0','u8-0','u8-1','u8-2','u9-0','u9-1','u9-2','u10-0','u10-1','u10-2','u11-0','u11-1','u11-2','u12-0','u12-1','u13-0','u13-1','u14-0','u14-1','u14-2','u15-0','u16-0','u16-1','u17-0','u18-0','u18-1','u19-0','u20-0','u21-0','u21-1','u22-0','u22-1','u30-0']),
 B:Object.freeze(['u23-0','u23-1','u24-0','u24-1','u25-0','u25-1','u26-0','u26-1','u27-0','u27-1','u28-0','u29-0'])
});
const transferLabels = new Map(Object.entries(transferUnitIds).flatMap(([subject,ids])=>ids.map((id,i)=>[id,subject+(i+1)])));
for(const unit of units){
 unit.label=transferLabels.get(unit.id)||'';
}
const readyUnits = units.filter(u=>u.lesson);
const questionCount = readyUnits.reduce((sum,u)=>sum+u.lesson.questions.length,0);
const byId = new Map(units.map(u=>[u.id,u]));
const storageKey = 'neziki-fe-study-v1';
let records = {}, current = null;
let studySubject = '';
let updateReadingTools = () => {};
const subjectOf = unit => unit.label.charAt(0);
const chapters = new Map();
for(const subject of ['A','B']){
 const groups=syllabus.filter(([group])=>group.startsWith('科目'+subject));
 groups.forEach(([,category],index)=>chapters.set(subject+category,subject+'-'+(index+1)+'　'+category));
}
const chapterTitle = u => chapters.get(subjectOf(u)+u.category) || u.category;
const transferBackupKey = '__checkTransferBackup';
let checkTransferBackup=null, checkTransferStorageReady=true, lastSavedRecordsText=null;
let expandedCategories = new Set(), treeFiltered = false;
// 回答は問題と選択肢の位置で保存される。改訂前の位置を新しい問題に流用しない。
function readStudyRecord(unit, stored = {}) {
 const version = unit.lesson.quizVersion;
 const migration = unit.lesson.quizMigration;
 const fromPrevious = migration && stored?.quizVersion === migration.from;
 const answers = {};
 if (stored?.quizVersion === version || fromPrevious) {
  unit.lesson.questions.forEach((q,i)=>{
   if (fromPrevious && migration.changed.includes(i)) return;
   const a=stored?.answers?.[i];
   if(Number.isInteger(a)&&a>=0&&a<q[1].length) answers[i]=a;
  });
 }
 const result={done:stored?.done===true,review:stored?.review===true,answers};
 if(version!==undefined) result.quizVersion=version;
 return result;
}
try {
 lastSavedRecordsText=localStorage.getItem(storageKey);
 const stored = JSON.parse(lastSavedRecordsText ?? '{}');
 if(!stored||typeof stored!=='object'||Array.isArray(stored))throw new Error('Invalid study records');
 for (const u of units.filter(u=>u.lesson)) {
  const r=stored[u.id]; if(!r || typeof r!=='object') continue;
  records[u.id]=readStudyRecord(u,r);
 }
 checkTransferBackup=readCheckTransferBackup(stored[transferBackupKey]);
} catch { checkTransferStorageReady=false; $('#storage').textContent='保存記録を読み込めませんでした。この画面では学習できますが、記録の保存状態を確認してください。'; }
function record(id){return records[id] ||= readStudyRecord(byId.get(id));}
function serializeStudyRecords(source,backup){return JSON.stringify(backup?{...source,[transferBackupKey]:backup}:source);}
// 別の版や壊れたデータを既定値で上書きしない。未設定のチェックは従来どおり許可する。
function validStudyChecks(raw){
 return raw===undefined || (raw!==null && typeof raw==='object' && !Array.isArray(raw) &&
  ['done','review'].every(key=>raw[key]===undefined || typeof raw[key]==='boolean'));
}
function canReplaceAnswers(unit,raw,before){
 if(!raw)return true;
 if(raw.quizVersion!==undefined && (!Number.isInteger(raw.quizVersion) || raw.quizVersion>unit.lesson.quizVersion))return false;
 if(raw.answers===undefined)return true;
 if(!raw.answers || typeof raw.answers!=='object' || Array.isArray(raw.answers))return false;
 // 旧版では問題の位置が異なるため、現行版と同じ位置での検証は行わない。
 return raw.quizVersion!==unit.lesson.quizVersion ||
  Object.keys(raw.answers).length===Object.keys(before.answers).length;
}
// 模試の「復習に追加」は、他の回答の保存可否とは別に該当チェックの保存結果を返す。
function save(checkId){
 const status=$('#storage');
 if(!checkTransferStorageReady){
  status.textContent='記録を読み込めなかったため保存できません。今回の変更はこの画面だけで保持します。';
  return false;
 }
 try{
  if(localStorage.getItem(storageKey)!==lastSavedRecordsText){
   status.textContent='別のタブで学習記録が変わりました。この画面の変更は未保存です。最新の記録を読み込むにはページを再読み込みしてください。';
   return false;
  }
  const persisted=JSON.parse(lastSavedRecordsText??'{}');
  const unsaved=[];
  for(const [id,r] of Object.entries(records)){
   const raw=persisted[id];
   const unit=byId.get(id);
   const before=readStudyRecord(unit,raw);
   const answersChanged=JSON.stringify(r.answers)!==JSON.stringify(before.answers);
   if(!answersChanged && before.done===r.done && before.review===r.review)continue;
   if(!validStudyChecks(raw)){
    unsaved.push(unit.label+'の記録');
    continue;
   }
   // 1単元の回答を読めなくても、チェックや他の単元の保存は続ける。
   if(answersChanged && canReplaceAnswers(unit,raw,before)){
    persisted[id]={...raw,...r};
   }else{
    if(answersChanged)unsaved.push(unit.label+'の回答');
    if(before.done!==r.done || before.review!==r.review)
     persisted[id]={...raw,done:r.done,review:r.review};
   }
  }
  const text=JSON.stringify(persisted);
  if(text!==lastSavedRecordsText)localStorage.setItem(storageKey,text);
  lastSavedRecordsText=text;
  status.textContent=unsaved.length
   ? unsaved.join('、')+'は元の記録を保護するため未保存です。この画面だけで保持します。' : '';
  if(!checkId)return !unsaved.length;
  const saved=persisted[checkId];
  return validStudyChecks(saved) && saved?.review===records[checkId].review;
 }catch{
  status.textContent='記録を保存できません。この画面だけで保持しています。ブラウザの保存設定や空き容量を確認してください。';
  return false;
 }
}
function normalize(s){return s.normalize('NFKC').toLowerCase().trim();}
const searchIndex=new Map(units.map(u=>[u.id,normalize([
 u.label,u.title,u.category,u.group,u.lesson?.aliases,u.lesson?.goal,
 u.lesson?.html.replace(/<[^>]*>/g,' ').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
].join(' '))]));
function unitFilter(){
 const query=normalize($('#search').value);
 const terms=query ? query.split(/\s+/) : [];
 const mode=$('#filter').value;
 return u=>{
  if(studySubject && subjectOf(u)!==studySubject)return false;
  const r=records[u.id];
  if(mode==='todo' && r?.done || mode==='review' && !r?.review ||
     mode==='done' && !r?.done || mode==='ready' && !u.lesson)return false;
  return terms.every(t=>/^[ab]\d+$/.test(t) ? u.label.toLowerCase()===t : searchIndex.get(u.id).includes(t));
 };
}
function visible(u){return unitFilter()(u);}
// 画像出力も目次も同じ読み取り専用スナップショットを使う。record()/save()は呼ばない。
function progressSnapshot(sourceUnits=readyUnits, sourceRecords=records, now=new Date()){
 const rows=sourceUnits.filter(u=>u.lesson).map(u=>({id:u.id,label:u.label,category:u.category,group:u.group,
  subject:u.group.startsWith('科目A')?'A':'B',done:sourceRecords[u.id]?.done===true,review:sourceRecords[u.id]?.review===true}));
 const count=subject=>{const list=rows.filter(u=>u.subject===subject);return{total:list.length,done:list.filter(u=>u.done).length};};
 const a=count('A'),b=count('B');
 return{rows,a,b,total:rows.length,done:a.done+b.done,review:rows.filter(u=>u.review).length,
  percent:50*(a.total?a.done/a.total:0)+50*(b.total?b.done/b.total:0),createdAt:now.toLocaleString('ja-JP'),
  filenameDate:[now.getFullYear(),now.getMonth()+1,now.getDate(),now.getHours(),now.getMinutes(),now.getSeconds()].map((v,i)=>i?String(v).padStart(2,'0'):v).join('')};
}
function unitStatus(r, image=false){
 return r?.review?(r.done&&!image?'済・復習':'復習'):r?.done?'済':'';
}
// 1カテゴリにつき1行以上。4単元ごとに折り返し、画像の高さを教材に合わせる。
function progressLayout(snapshot){
 const categories=[];
 let y=300;
 for(const row of snapshot.rows){
  let category=categories.at(-1);
  if(!category||category.group!==row.group||category.name!==row.category){
   if(!category||category.group!==row.group)y+=40;
   category={group:row.group,name:row.category,y,rows:[]};
   categories.push(category);
  }
  if(category.rows.length%4===0)y+=32;
  category.rows.push(row);
 }
 return {categories,height:y+28};
}
function drawProgressPage(ctx,snapshot,layout){
 ctx.fillStyle='#fff';ctx.fillRect(0,0,720,layout.height);ctx.fillStyle='#000';ctx.textAlign='left';ctx.textBaseline='top';
 const font=size=>{ctx.font=`${size}px "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif`;};
 font(28);ctx.fillText('基本情報技術者 学習進捗',32,30);
 font(17);ctx.fillText(`出力日時：${snapshot.createdAt}`,32,80);
 font(25);ctx.fillText(`全体進捗率：${snapshot.percent.toFixed(1)}％`,32,120);
 font(18);ctx.fillText('A：B＝5：5で計算',32,160);
 ctx.fillText(`科目A 学習済み ${snapshot.a.done}/${snapshot.a.total}単元`,32,194);
 ctx.fillText(`科目B 学習済み ${snapshot.b.done}/${snapshot.b.total}単元`,370,194);
 ctx.fillText(`合計 ${snapshot.done}/${snapshot.total}単元　復習対象 ${snapshot.review}単元`,32,228);
 ctx.fillText('状態：済＝学習済み／復習＝復習対象／空欄＝未学習',32,263);
 let group='';
 for(const category of layout.categories){
  if(category.group!==group){
   group=category.group;
   font(21);ctx.fillText(group,32,category.y-34);
  }
  font(17);ctx.fillText(category.name,32,category.y,258);
  category.rows.forEach((row,index)=>{
   const x=300+100*(index%4),y=category.y+32*Math.floor(index/4);
   ctx.fillText(row.label,x,y);
   ctx.fillText(unitStatus(row,true),x+42,y);
  });
 }
}
let progressImageUrl;
async function exportProgressImages(){
 const trigger=$('#progress-export'),dialog=$('#progress-dialog'),output=$('#progress-images'),notice=$('#progress-export-status');
 const snapshot=progressSnapshot(); // フォント待機中に記録が変わっても、同じ時点のデータを表示する。
 trigger.disabled=true;output.replaceChildren();notice.textContent='画像を作成しています…';
 if(progressImageUrl)URL.revokeObjectURL(progressImageUrl);
 try{
  dialog.showModal();
  if(document.fonts)await document.fonts.ready;
  const layout=progressLayout(snapshot);
  const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=layout.height*2;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');
  ctx.scale(2,2);
  drawProgressPage(ctx,snapshot,layout);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG unavailable')),'image/png'));
  const url=URL.createObjectURL(blob);progressImageUrl=url;
  const name=`基本情報_学習進捗_${snapshot.filenameDate}.png`;
  const section=document.createElement('section');
  const img=document.createElement('img');img.src=url;img.alt='科目A・科目Bの単元番号別学習進捗';img.width=canvas.width;img.height=canvas.height;
  const actions=document.createElement('p'),download=document.createElement('a'),open=document.createElement('a');
  download.href=url;download.download=name;download.textContent='PNGを保存';
  open.href=url;open.target='_blank';open.rel='noopener';open.textContent='画像を開く';
  actions.append(download,open);
  if(typeof File!=='undefined'){
  // 共有APIが利用制限で例外を返してもダウンロードは利用できる。
   let file;
   try{
    const image=new File([blob],name,{type:'image/png'});
    if(navigator.canShare?.({files:[image]}))file=image;
   }catch{ /* PNGの保存と別タブ表示は引き続き利用できる。 */ }
   if(file){
    const share=document.createElement('button');share.type='button';share.textContent='画像を共有';
    share.addEventListener('click',async()=>{try{await navigator.share({files:[file]});}catch(error){if(error.name!=='AbortError')notice.textContent='共有できませんでした。「画像を開く」から保存してください。';}});
    actions.append(share);
   }
  }
  section.append(actions,img);output.append(section);
  canvas.width=1;canvas.height=1;
  notice.textContent=`全単元を1枚の画像にまとめました。iPhoneでは画像の長押し、または「画像を開く」からの保存・共有も利用できます。`;
 }catch{
  notice.textContent='画像を作成できませんでした。ブラウザの空きメモリを確認し、もう一度お試しください。学習記録は変更していません。';
 }finally{trigger.disabled=false;}
}

function collapsedSearchCategories(){
 if(!treeFiltered)return [];
 return [...document.querySelectorAll('#tree details')].filter(d=>!d.open).map(d=>d.dataset.category);
}
function renderTree(resetSearch=false){
 const tocScrollTop=$('#toc').scrollTop;
 const selected=studySubject || (current && subjectOf(byId.get(current)));
 $('#toc').setAttribute('data-subject',selected||'');
 for(const subject of ['A','B']){
  $('#select-subject-'+subject.toLowerCase()).setAttribute('aria-pressed',String(selected===subject));
 }
 // 検索で一時的に開いた目次と、通常時に利用者が開いた目次を区別する。
 if(!treeFiltered)expandedCategories=new Set([...document.querySelectorAll('#tree details[open]')].map(d=>d.dataset.category));
 const activeQuery=!!$('#search').value.trim()||$('#filter').value!=='all';
 const collapsed=resetSearch ? [] : collapsedSearchCategories();
 treeFiltered=activeQuery;
 const list=units.filter(unitFilter()); let lastGroup='';
 const hint=list.length===1 && $('#search').value.trim() ? '検索欄でEnterを押すと開きます。' : '';
 $('#search-count').textContent=activeQuery ? `該当する単元は${list.length}件です。${hint}` : '';
 $('#tree').innerHTML=list.length?'':'<p class="empty">該当する項目がありません。</p>';
 syllabus.forEach(([group,category],ci)=>{
  const children=list.filter(u=>u.category===category&&u.group===group);if(!children.length)return;
  if(lastGroup!==group){$('#tree').insertAdjacentHTML('beforeend',`<h2 class="group">${escapeHTML(group)}</h2>`);lastGroup=group;}
  const d=document.createElement('details');d.dataset.category=String(ci);d.open=activeQuery
   ? !collapsed.includes(d.dataset.category) : expandedCategories.has(d.dataset.category);
  d.innerHTML=`<summary>${escapeHTML(chapterTitle(children[0]))}</summary><div class="units">${children.map(u=>`<button class="unit" data-id="${u.id}" ${current===u.id?'aria-current="page"':''}><span>${u.label}　${escapeHTML(u.title)}</span>${unitStatus(records[u.id])?`<span class="tag">${unitStatus(records[u.id])}</span>`:''}</button>`).join('')}</div>`;
  $('#tree').append(d);
 });
 const p=progressSnapshot();
 $('#progress').textContent=`学習済み：A ${p.a.done}/${p.a.total}単元　B ${p.b.done}/${p.b.total}単元　合計 ${p.done}/${p.total}単元`;
 $('#transfer-progress').textContent=`A : ${p.a.done}/${p.a.total}単元　B : ${p.b.done}/${p.b.total}単元`;
 $('#transfer-button-progress').textContent=`${$('#transfer-progress').textContent}`;
 $('#toc').scrollTop=tocScrollTop;
 return list.length;
}
function showPlaceholder(overview=false){
 current=null;renderTree();
 if(!overview){
  $('#content').innerHTML=`<div id="intro" class="selection-guide study-home">
   <h1>基本情報の学習ノート</h1>
   <button type="button" class="exam-entry" data-entry="mock-a-open">科目A 模試　60問・90分</button>
   <ul>
    <li>「科目A」「科目B」を押し、目次から単元を選んでください。各単元に6問の確認問題があります。</li>
    <li>科目Aの修了試験と科目Bの模試は、<button type="button" class="text-action" data-entry="exam-jump">演習一覧</button>から開けます。</li>
    <li>学習メモは単元ごとに保存され、一覧でも読めます。<button type="button" class="text-action" data-entry="overview-open">学習の進み具合</button>から未学習の単元や復習に戻れます。</li>
   </ul>
  </div>`;
  return;
 }
 const rows=['科目A','科目B'].map(subject=>{
  const group=readyUnits.filter(u=>u.group.startsWith(subject));
  const remaining=group.filter(u=>!records[u.id]?.done);
  const next=remaining[0];
  const done=group.length-remaining.length;
  const progress=`<progress value="${done}" max="${group.length}" aria-label="${subject}の学習済み単元"></progress>`;
  const link=next?`<button data-start="${next.id}">${next.label}　${escapeHTML(next.title)}</button>`:'全単元を学習済みです';
  return `<section><h3>${subject}<small>学習済み ${done} / ${group.length}単元</small></h3>${progress}${link}</section>`;
 }).join('');
 const review=readyUnits.filter(u=>records[u.id]?.review);
 const links=review.map(u=>`<button data-start="${u.id}">${u.label}　${escapeHTML(u.title)}</button>`).join('');
 $('#content').innerHTML=`<div class="selection-guide study-home">
  <h2>学習の進み具合</h2>
  <p>${readyUnits.some(u=>!records[u.id]?.done)?'各科目の未学習単元を順番に開けます。':''}好きな順に学ぶときは、目次から単元を選んでください。</p>
  <div class="study-progress">${rows}</div>
  ${links?`<h3>復習したい単元</h3><div class="review-list">${links}</div>`:''}
 </div>`;
}
// 未採点の選択はこのタブで教材を行き来する間だけ保持する。
const quizDrafts=new Map();
function lessonPager(unit){
 const group=readyUnits.filter(u=>subjectOf(u)===subjectOf(unit));
 const i=group.indexOf(unit);
 const link=(u,rel,label)=>u ? `<button type="button" data-start="${u.id}" data-direction="${rel}"><strong>${label}</strong>${u.label}　${escapeHTML(u.title)}</button>` : '';
 return `<div class="lesson-pager" role="navigation" aria-label="前後の単元">${link(group[i-1],'prev','前の単元')}${link(group[i+1],'next','次の単元')}</div>`;
}
function openUnit(id){
 const u=byId.get(id);if(!u)return;
 current=id;renderTree();
 const main=$('#content');
 const seenReadingTerms=new Set();
 const title=`<button type="button" class="chapter-jump" aria-controls="toc">${escapeHTML(chapterTitle(u))} › 目次</button><h2>${u.label}　${escapeHTML(u.title)}</h2>`;
 if(!u.lesson){main.innerHTML=title+`<div class="callout"><strong>この単元の教材は準備中です。</strong><br>今は全体の学習範囲を把握するための目次として掲載しています。</div><p>「教材がある単元」で絞り込むと、今すぐ学べる${readyUnits.length}単元を探せます。</p>`;}
 else{
  const l=u.lesson,r=record(id);
  let draft=quizDrafts.get(id)||{};
  main.innerHTML=title+`<p class="meta">この単元の目標：${escapeHTML(l.goal)}</p>${l.html}<div class="checks"><label><input type="checkbox" id="done" ${r.done?'checked':''}> 学習済み</label><label><input type="checkbox" id="review" ${r.review?'checked':''}> 復習したい</label></div><h3>確認問題 · 全6問</h3><p class="note">「採点する」で回答した問題の解説が出ます。採点済みの回答は保存されます。未採点の選択は、このタブを閉じるか再読み込みするまで保持します。</p><form id="quiz" autocomplete="off">${l.questions.map((q,i)=>{
   const submitted=Number.isInteger(r.answers[i]),a=submitted?r.answers[i]:draft[i];
   return `<div class="question" tabindex="-1"><fieldset ${submitted?'disabled':''}><legend>問${i+1}　${escapeHTML(q[0])}</legend>${q[1].map((o,j)=>`<label class="option"><input type="radio" name="q${i}" value="${j}" ${a===j?'checked':''}><span>${escapeHTML(o)}</span></label>`).join('')}</fieldset>${submitted?feedback(q,a):''}</div>`;
  }).join('')}<button class="primary" type="submit">採点する</button> <button type="button" id="retry">この6問を解き直す</button></form><div id="quizresult" class="quizresult" role="status"></div>${lessonPager(u)}<div class="sources">出題範囲の参照：<a href="https://www.ipa.go.jp/shiken/syllabus/gaiyou.html" target="_blank" rel="noopener">IPA 公式シラバス</a>。解説・問題はこのサイト用に作成したものです。</div>`;
  for(const k of ['done','review'])$('#'+k).addEventListener('change',e=>{record(id)[k]=e.target.checked;save();renderTree();});
  $('#quiz').addEventListener('change',e=>{
   if(e.target.type!=='radio')return;
   draft[e.target.name.slice(1)]=Number(e.target.value);
   quizDrafts.set(id,draft);
  });
  $('#quiz').addEventListener('submit',e=>{
   e.preventDefault();const r=record(id),data=new FormData(e.target);let newly=0;
   l.questions.forEach((q,i)=>{if(Number.isInteger(r.answers[i])||!data.has('q'+i))return;const a=Number(data.get('q'+i));r.answers[i]=a;newly++;const box=e.target.querySelectorAll('.question')[i];box.querySelector('fieldset').disabled=true;box.insertAdjacentHTML('beforeend',feedback(q,a));if(box.lastElementChild)addReadingAids(box.lastElementChild,seenReadingTerms);});
   if(newly){
    quizDrafts.delete(id);
    draft={};
    save();
   }
   updateQuizResult(l,r,!newly);
   $('#quizresult').scrollIntoView({block:'nearest'});
  });
  updateQuizResult(l,r);
  $('#retry').addEventListener('click',()=>{
   if(typeof confirm==='function' && (Object.keys(record(id).answers).length || Object.keys(draft).length)
      && !confirm('この単元の確認問題の回答を消して、6問を解き直しますか？'))return;
   quizDrafts.delete(id);
   record(id).answers={};save();openUnit(id);$('#quiz').scrollIntoView({block:'start'});
  });
  if(id===units.find(x=>x.title==='進数').id)renderBits();
 }
 if(typeof matchMedia==='function'&&matchMedia('(max-width:760px)').matches)setTocOpen(false);
 addReadingAids(main,seenReadingTerms);
 main.scrollTop=0;main.focus({preventScroll:true});
}
function feedback(q,a){return `<div class="feedback ${a===q[2]?'':'wrong'}"><strong>${a===q[2]?'正解':'不正解'} · 正答：${escapeHTML(q[1][q[2]])}</strong><br>${escapeHTML(q[3])}</div>`;}
function score(l,r){const entries=Object.entries(r.answers);return `回答済み ${entries.length} / 6問 · 正解 ${entries.filter(([i,a])=>l.questions[Number(i)][2]===a).length}問`+(entries.length===6?'。解説を読んで、復習が必要か判断しましょう。':'');}
function updateQuizResult(lesson,r,emptySubmit=false){
 const result=$('#quizresult');
 const complete=Object.keys(r.answers).length===lesson.questions.length;
 result.textContent=score(lesson,r)+(emptySubmit&&!complete?' 未回答の問題を選んでから採点してください。':'');
 if(!result.ownerDocument)return;
 const form=$('#quiz');
 form.querySelector('button[type=submit]').disabled=complete;
 if(!Object.keys(r.answers).length)return;
 const jumps=document.createElement('div');
 jumps.className='quiz-jumps';
 const boxes=form.querySelectorAll('.question');
 lesson.questions.forEach((q,i)=>{
  const answer=r.answers[i];
  const button=document.createElement('button');
  button.type='button';
  button.textContent=`問${i+1} ${answer===undefined?'未回答':answer===q[2]?'正解':'不正解'}`;
  button.addEventListener('click',()=>{
   boxes[i].focus({preventScroll:true});
   boxes[i].scrollIntoView({block:'start'});
  });
  jumps.append(button);
 });
 result.append(jumps);
}
function renderBits(){
 let value=13;const box=$('#bittool');
 const draw=()=>{box.innerHTML=`<div class="bits" aria-label="8ビットの切替">${[7,6,5,4,3,2,1,0].map(i=>`<button type="button" data-bit="${i}" aria-label="重み${2**i}のビット" aria-pressed="${!!(value&(1<<i))}"><small>${2**i}</small>${value>>i&1}</button>`).join('')}</div><p id="bitresult" aria-live="polite">${value.toString(2).padStart(8,'0')}₂ ＝ ${value}₁₀ ＝ ${value.toString(16).toUpperCase().padStart(2,'0')}₁₆</p>`;};
 box.addEventListener('click',e=>{const b=e.target.closest('[data-bit]');if(!b)return;const bit=b.dataset.bit;value^=1<<Number(bit);draw();box.querySelector(`[data-bit="${bit}"]`).focus();});draw();
}
function changeSearch(resetSearch=false){
 current=null;
 const n=renderTree(resetSearch);
 $('#content').innerHTML=`<div class="selection-guide"><div class="eyebrow">単元を探す</div><h2>${n?'目次から単元を選んでください':'該当する項目がありません'}</h2><p>${n?`${n}件の単元が見つかりました。目次の項目を選ぶと本文を開きます。`:'検索する言葉を短くするか、表示条件を変えてください。'}</p></div>`;
}
// チェックだけの引き継ぎ。確認問題・模試のデータは入力形式にも復元元にも含めない。
function studyChecks(source=records){
 return Object.fromEntries(readyUnits.map(u=>[u.id,{done:source[u.id]?.done===true,review:source[u.id]?.review===true}]));
}
function readCheckTransferBackup(value){
 if(value?.version!==1||!value.checks||typeof value.checks!=='object')return null;
 for(const u of readyUnits){const r=value.checks[u.id];if(typeof r?.done!=='boolean'||typeof r?.review!=='boolean')return null;}
 return {version:1,checks:studyChecks(value.checks)};
}
const uncheckedTransferText='全件未チェック';
function exportStudyChecks(source=records){
 return Object.values(transferUnitIds).flatMap(ids=>ids.map(id=>{
  const r=source[id],flags=(r?.done===true?'g':'')+(r?.review===true?'r':'');
  return flags?transferLabels.get(id)+flags:'';
 })).filter(Boolean).join(',')||uncheckedTransferText;
}
function parseStudyChecks(text){
 if(typeof text!=='string'||text.length>10000)throw new Error('文字列が長すぎるか、形式が正しくありません。');
 const trimmed=text.trim(),checks=studyChecks({});
 if(!trimmed)throw new Error('引き継ぐ記録がありません');
 if(trimmed===uncheckedTransferText)return checks;
 const seen=new Set();
 for(const part of trimmed.split(',')){
  const token=part.trim(),match=/^([AB])([1-9]\d*)(g|r|gr)$/.exec(token);
  if(!match)throw new Error('形式が正しくありません。「A1g,A5gr,B3r」のように半角で入力してください。');
  const id=transferUnitIds[match[1]][Number(match[2])-1];
  if(!id||!byId.has(id))throw new Error('存在しない単元番号が含まれています。');
  if(seen.has(id))throw new Error('同じ単元が重複しています。状態が異なる指定もまとめて拒否します。');
  seen.add(id);checks[id]={done:match[3].includes('g'),review:match[3].includes('r')};
 }
 return checks;
}
function combineStudyChecks(local,imported,mode){
 if(!['overwrite','merge','restore'].includes(mode))throw new Error('適用方法が正しくありません。');
 return Object.fromEntries(readyUnits.map(u=>{
  const l=local[u.id],r=imported[u.id];
  return [u.id,mode==='merge'?{done:l?.done===true||r?.done===true,review:l?.review===true&&r?.review===true}:{done:r?.done===true,review:r?.review===true}];
 }));
}
function studyCheckChanges(before,after){
 const changes={doneAdded:0,doneRemoved:0,reviewAdded:0,reviewRemoved:0};
 for(const u of readyUnits)for(const key of ['done','review']){
  const l=before[u.id]?.[key]===true,r=after[u.id]?.[key]===true;
  if(l!==r)changes[key+(r?'Added':'Removed')]++;
 }
 return changes;
}

const examPageRenderers = new Map();
let displayedView;
let nextEntry=Date.now();
const scrollPositions=new Map();
const mobileLayout = () => matchMedia('(max-width:760px)').matches;
function markExamPage(page) {
 for(const button of document.querySelectorAll('.exam-links button')){
  const source=button.dataset.entry ? document.getElementById(button.dataset.entry) : button;
  if(source.dataset.examPage===page)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 }
}

function studyView(page,entry=++nextEntry) {
 const tocOpen = !$('#app-layout').classList.contains('toc-collapsed');
 const categories = treeFiltered ? [...expandedCategories] :
  [...document.querySelectorAll('#tree details[open]')].map(item => item.dataset.category);
 return {page,entry,subject:studySubject,query: $('#search').value, filter: $('#filter').value, categories, tocOpen, mobile:mobileLayout(),
  collapsed:collapsedSearchCategories(),
  tocTop: tocOpen ? $('#toc').scrollTop : savedTocScrollTop,
  contentTop: tocOpen && mobileLayout() ? savedContentTop : $('#content').scrollTop};
}

function visitStudyPage(page, render, toggleMobileToc = false) {
 if (typeof history === 'undefined') { render(); return; }
 const previous = history.state?.feStudy;
 const leaving = previous && studyView(previous.page,previous.entry);
 if (leaving) {
  // input/change の発火時点では、入力欄が既に移動後の値になっている。
  leaving.query = previous.query;
  leaving.filter = previous.filter;
 }
 render();
 markExamPage(page);
 const next = studyView(page);
 if (previous?.page === page && !toggleMobileToc && previous.tocOpen === next.tocOpen){
  next.entry=previous.entry;
  history.replaceState({feStudy: next}, '');
 }else {
  if (leaving) history.replaceState({feStudy: leaving}, '');
  history.pushState({feStudy: next}, '');
 }
 displayedView=next;
 updateReadingTools();
}

function restoreStudyView(view,previous) {
 studySubject=['A','B'].includes(view.subject) ? view.subject : '';
 $('#search').value = view.query;
 $('#filter').value = view.filter;
 expandedCategories = new Set(view.categories);
 treeFiltered = true; // 現在のDOMから移動先の展開状態を上書きしない。
 const samePage = previous?.page===view.page && !['home','search'].includes(view.page);
 if (samePage) renderTree();
 else if (byId.has(view.page)) openUnit(view.page);
 else if (examPageRenderers.has(view.page)) examPageRenderers.get(view.page)();
 else if (view.page === 'search') changeSearch();
 else if(view.page==='subject-A' || view.page==='subject-B')showSubject();
 else showPlaceholder(view.page==='overview');
 if(treeFiltered){
  // 検索中に手で閉じた分野は検索前の目次とは別に復元する。
  for(const d of document.querySelectorAll('#tree details'))d.open=!view.collapsed?.includes(d.dataset.category);
 }
 markExamPage(view.page);
 const mobile=mobileLayout();
 const tocOpen=mobile && view.mobile===false ? isIndexPage(view.page) : view.tocOpen;
 setTocOpen(tocOpen);
 savedTocScrollTop = view.tocTop;
 savedContentTop = view.contentTop;
 if (tocOpen) $('#toc').scrollTop = view.tocTop;
 $('#content').scrollTop = view.contentTop;
 updateReadingTools();
 if (tocOpen && mobile)
  $(['search','home'].includes(view.page)?'#overview-open':'#toc-toggle').focus({preventScroll:true});
 else if (samePage) $('#content').focus({preventScroll:true});
}

function initStudyHistory() {
 if (typeof history === 'undefined') return;
 history.scrollRestoration='manual';
 // ダイアログは元のページと同じ記録を参照する。閉じても本文や受験画面を描き直さない。
 const dialogs=new Map([['manual-open','manual-dialog'],['transfer-open','transfer-dialog'],['progress-export','progress-dialog']]);
 for(const [trigger,id] of dialogs){
  const dialog=document.getElementById(id);
  document.getElementById(trigger).addEventListener('click',()=>{
   if(!dialog.open || history.state?.feDialog===trigger)return;
   const parent=studyView(displayedView.page,displayedView.entry);
   history.replaceState({feStudy:parent},'');
   history.pushState({feStudy:parent,feDialog:trigger},'');
  });
  dialog.addEventListener('close',()=>{
   if(!dialog.open && history.state?.feDialog===trigger)history.back();
  });
 }
 function restoreDialog(trigger){
  if(!dialogs.has(trigger))return;
  const button=document.getElementById(trigger);
  if(button.disabled && trigger==='progress-export')$('#progress-dialog').showModal();
  else button.click();
 }
 // 旧版で開いたタブの履歴にも、最初に表示するときに一意の番号を付ける。
 function identifyView(state){
  const view=state?.feStudy;
  if(!view || view.entry!=null)return view;
  const identified={...view,entry:++nextEntry};
  history.replaceState({...state,feStudy:identified},'');
  return identified;
 }
 const previous=identifyView(history.state);
 if(previous){
  displayedView=previous;
  try{
   const saved=JSON.parse(sessionStorage.getItem('neziki-fe-view'));
   if(saved && saved.entry===previous.entry && saved.page===previous.page)displayedView=saved;
  }catch{ /* 保存が制限された環境では履歴の位置で開く。 */ }
  restoreStudyView(displayedView);
  restoreDialog(history.state.feDialog);
 }else{
  setTocOpen(!mobileLayout());
  displayedView=studyView('home');
  history.replaceState({feStudy:displayedView},'');
 }
 // 戻る・進むでは、移動元をreplaceStateできる時点を過ぎてからpopstateが届く。
 window.addEventListener('popstate', event => {
  const incoming=identifyView(event.state);
  if (!incoming) return;
  document.querySelector('dialog[open]')?.close();
  if(incoming.entry===displayedView.entry){
   restoreDialog(event.state.feDialog);
   return;
  }
  const previous=studyView(displayedView.page,displayedView.entry);
  scrollPositions.set(previous.entry,previous);
  const view=scrollPositions.get(incoming.entry) || incoming;
  scrollPositions.delete(view.entry);
  const outgoing=displayedView;
  displayedView=view;
  restoreStudyView(view,outgoing);
  restoreDialog(event.state.feDialog);
 });
 window.addEventListener('pagehide',()=>{
  // 再読み込み時は履歴の切り替えが先に始まるので、同じタブの位置を別に残す。
  const view=studyView(displayedView.page,displayedView.entry);
  try{sessionStorage.setItem('neziki-fe-view',JSON.stringify(view));}catch{ /* 任意の位置保存 */ }
 });
 matchMedia('(max-width:760px)').addEventListener('change',event=>{
  setTocOpen(!event.matches || isIndexPage(displayedView.page),false);
  updateReadingTools();
 });
 document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  if(mobileLayout() && isIndexPage(displayedView.page) && !$('#app-layout').classList.contains('toc-collapsed'))$('#search').focus();
  else {
   if(mobileLayout() && !$('#app-layout').classList.contains('toc-collapsed'))$('#toc-toggle').click();
   $('#content').focus({preventScroll:true});
  }
 });
}

$('#tree').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)visitStudyPage(b.dataset.id,()=>openUnit(b.dataset.id));});
// 補足と本編を行き来したときも、目次で移動先と現在位置を確認できるようにする。
$('#content').addEventListener('click',e=>{
 const button=e.target.closest('button[data-related-study], button[data-start]');
 if(!button)return;
 goToUnit(byId.get(button.dataset.relatedStudy || button.dataset.start));
});
function goToUnit(unit){
 if(!unit)return;
 visitStudyPage(unit.id, () => {
  if(!visible(unit)){
   if(studySubject)studySubject=subjectOf(unit);
   $('#search').value='';$('#filter').value='all';
   renderTree();
  }
  const category=$(`#tree button[data-id="${unit.id}"]`)?.closest('details');
  if(category)category.open=true;
  openUnit(unit.id);
 });
}
let savedTocScrollTop=0,savedContentTop=0;
function setTocOpen(open,restorePosition=true){
 const wasOpen=!$('#app-layout').classList.contains('toc-collapsed');
 const mobile=typeof matchMedia==='function' && mobileLayout();
 if(!open && wasOpen)savedTocScrollTop=$('#toc').scrollTop;
 if(open && !wasOpen && mobile)savedContentTop=$('#content').scrollTop;
 $('#app-layout').classList.toggle('toc-collapsed',!open);
 if(open && !wasOpen)$('#toc').scrollTop=savedTocScrollTop;
 if(!open && wasOpen && mobile && restorePosition)$('#content').scrollTop=savedContentTop;
 $('#toc-toggle').setAttribute('aria-expanded',String(open));
 const label=open?'目次を閉じる':'目次を開く';
 $('#toc-toggle').setAttribute('aria-label',label);
 $('#toc-toggle').textContent=mobile ? (open?'閉じる':'目次') : label;
}
$('#toc-toggle').addEventListener('click',()=>{
 const toggle=()=>setTocOpen($('#app-layout').classList.contains('toc-collapsed'));
 if(typeof history!=='undefined' && matchMedia('(max-width:760px)').matches)
  visitStudyPage(history.state?.feStudy?.page || 'home',toggle,true);
 else toggle();
});
function isIndexPage(page){return ['search','subject-A','subject-B'].includes(page);}
function resetFilters(subject=''){
 studySubject=subject;
 $('#search').value='';
 $('#filter').value='all';
}
function showSubject(){
 current=null;
 renderTree();
 const id=studySubject==='A'?'mock-a-open':'mock-open';
 $('#content').innerHTML=`<div class="selection-guide"><h2>科目${studySubject}</h2>
  <p>目次から読みたい単元を選んでください。</p>
  <button type="button" class="exam-entry" data-entry="${id}">${studySubject==='A'?'模試を解く　60問・90分':'第1回 模試を解く　20問・100分'}</button></div>`;
}
function showIndexTarget(target){
 if($('#app-layout').classList.contains('toc-collapsed'))$('#toc-toggle').click();
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'nearest'});
}
function showCurrentCategory(){
 if(!current)return;
 const unit=byId.get(current);
 if(!visible(unit)){
  resetFilters(subjectOf(unit));
  renderTree();
 }
 const item=$(`#tree [data-id="${current}"]`);
 item.closest('details').open=true;
 showIndexTarget(item);
}
function initStudyNavigation(){
 $('#site-home').addEventListener('click',event=>{
  event.preventDefault();
  visitStudyPage('home',()=>{
   resetFilters();
   showPlaceholder();
   setTocOpen(!mobileLayout());
   $('#toc').scrollTop=$('#content').scrollTop=0;
   $('#content').focus({preventScroll:true});
  });
 });
 for(const subject of ['A','B']){
  $('#select-subject-'+subject.toLowerCase()).addEventListener('click',()=>{
   if(current && subjectOf(byId.get(current))===subject){
    showCurrentCategory();
    return;
   }
   visitStudyPage('subject-'+subject,()=>{
    resetFilters(subject);
    showSubject();
    setTocOpen(true);
    $('#toc').scrollTop=$('#content').scrollTop=0;
    $('#toc').focus({preventScroll:true});
   });
  });
 }
 $('#exam-jump').addEventListener('click',()=>showIndexTarget($('#exam-title')));
 document.addEventListener('click',event=>{
  const entry=event.target.closest('[data-entry]');
  if(entry)document.getElementById(entry.dataset.entry).click();
  if(event.target.closest('.chapter-jump'))showCurrentCategory();
 });
}
$('#overview-open').addEventListener('click',()=>visitStudyPage('overview',()=>{
 resetFilters();
 showPlaceholder(true);
 if(mobileLayout())setTocOpen(false);
 $('#content').scrollTop=0;
 $('#content').focus({preventScroll:true});
}));
const visitSearch=()=>visitStudyPage('search',()=>{
 const label=normalize($('#search').value).match(/^([ab])\d+$/);
 if(studySubject && label)studySubject=label[1].toUpperCase();
 changeSearch(true);
});
$('#search').addEventListener('keydown',event=>{
 // 日本語入力の変換確定では移動しない。
 if(event.key!=='Enter' || event.isComposing || event.keyCode===229 || event.repeat)return;
 const list=units.filter(unitFilter());
 if(list.length!==1)return;
 event.preventDefault();
 visitStudyPage(list[0].id,()=>openUnit(list[0].id));
});
$('#search').addEventListener('input',visitSearch);$('#filter').addEventListener('change',visitSearch);
$('#clear').addEventListener('click',()=>{visitStudyPage('search',()=>{resetFilters();changeSearch(true);});$('#search').focus();});
$('#progress-export').addEventListener('click',exportProgressImages);
$('#progress-dialog-close').addEventListener('click',()=>$('#progress-dialog').close());

let pendingCheckTransfer=null;
function cancelCheckTransfer(){pendingCheckTransfer=null;$('#transfer-preview').hidden=true;}
function clearCheckTransferOutput(){
 $('#transfer-output').value='';$('#transfer-copy').disabled=true;$('#transfer-export-status').textContent='';
}
function assertCheckTransferStorage(writing=false){
 if(!checkTransferStorageReady)throw new Error('保存記録を正しく読み込めていません。既存の記録を保護するため適用できません。');
 let text;try{text=localStorage.getItem(storageKey);}catch{throw new Error('保存記録を読み取れません。ブラウザの保存設定を確認してください。');}
 if(text!==lastSavedRecordsText)throw new Error('別のタブなどで記録が変更されました。再読み込みしてから、内容を確認し直してください。');
 const stored=JSON.parse(text??'{}');
 const invalid=readyUnits.find(u=>!validStudyChecks(stored[u.id]));
 if(invalid)throw new Error(invalid.label+'のチェックを読み取れません。記録を保護するため引き継ぎを中止しました。');
 if(writing && stored[transferBackupKey]!==undefined && !checkTransferBackup)
  throw new Error('復元用の記録を読み取れないため、上書きできません。');
 // 通常の採点・チェック保存が失敗した場合も、未保存の変更を巻き込まない。
 const meaningfulState=source=>readyUnits.map(u=>readStudyRecord(u,source[u.id]));
 if(JSON.stringify(meaningfulState(records))!==JSON.stringify(meaningfulState(stored)))throw new Error('この画面の変更を保存できていません。ブラウザの保存状態を確認してから、やり直してください。');
}
function previewCheckTransfer(mode){
 cancelCheckTransfer();
 try{
  assertCheckTransferStorage(true);
  const input=$('#transfer-input').value;
  const imported=mode==='restore'?checkTransferBackup?.checks:parseStudyChecks(input);
  if(!imported)throw new Error('復元できるチェックがありません。');
  const before=studyChecks(),after=combineStudyChecks(before,imported,mode),changes=studyCheckChanges(before,after);
  pendingCheckTransfer={mode,after,before:JSON.stringify(before),storageText:lastSavedRecordsText,input};
  const name={overwrite:'上書き',merge:'統合',restore:'適用前へ復元'}[mode];
  $('#transfer-summary').textContent=`${name}：学習済み 追加${changes.doneAdded}件・解除${changes.doneRemoved}件 ／ 復習 追加${changes.reviewAdded}件・解除${changes.reviewRemoved}件。`;
  const rule=$('#transfer-rule');
  rule.textContent={
   overwrite:'入力にないチェックは外れます。',
   merge:'学習済みはどちらかにあれば残り、復習は両方にある場合だけ残ります。',
   restore:''
  }[mode];
  rule.hidden=!rule.textContent;
  $('#transfer-apply').textContent=mode==='restore'?'この内容で復元':'この内容で適用';
  $('#transfer-preview').hidden=false;$('#transfer-status').textContent='変更内容を確認し、問題なければ適用してください。まだ記録は変更していません。';
  $('#transfer-preview-title').focus();
 }catch(error){
  $('#transfer-status').textContent=error.message||'保存記録を確認できません。記録は変更していません。';
  $('#transfer-status').focus();
 }
}
function applyCheckTransfer(){
 const pending=pendingCheckTransfer;if(!pending)return;
 try{
  assertCheckTransferStorage(true);
  if(pending.storageText!==lastSavedRecordsText||pending.before!==JSON.stringify(studyChecks())||pending.input!==$('#transfer-input').value)throw new Error('確認中に記録または入力が変わりました。変更内容を確認し直してください。');
  if(pending.mode!=='restore' && JSON.stringify(pending.after)===pending.before){
   cancelCheckTransfer();
   $('#transfer-status').textContent='チェックに変更はありません。保存記録も復元元も変更していません。';
   $('#transfer-status').focus();
   return;
  }
  const next={...records};
  for(const u of readyUnits)next[u.id]={...(records[u.id]||readStudyRecord(u)),...pending.after[u.id]};
  const backup=pending.mode==='restore'?null:{version:1,checks:studyChecks()};
  // 永続化済みの回答・補助項目・未知の旧単元も、そのまま保全する。
  const persisted=JSON.parse(lastSavedRecordsText||'{}');delete persisted[transferBackupKey];
  for(const u of readyUnits)persisted[u.id]={...persisted[u.id],...pending.after[u.id]};
  const text=serializeStudyRecords(persisted,backup);
  // Web Storageの1回のsetItemで本体と復元元を同時保存。失敗時はメモリ・画面も変更しない。
  try{localStorage.setItem(storageKey,text);}catch{throw new Error('保存できませんでした。ブラウザの保存設定や空き容量を確認してください。');}
  records=next;checkTransferBackup=backup;lastSavedRecordsText=text;
 }catch(error){cancelCheckTransfer();$('#transfer-status').textContent=(error.message||'保存できませんでした。')+' 適用は行っていません。';$('#transfer-status').focus();return;}
 const restored=pending.mode==='restore';cancelCheckTransfer();
 if(displayedView?.page==='overview')showPlaceholder(true);
 else if(displayedView?.page==='search')changeSearch();
 else renderTree();
 clearCheckTransferOutput();
 // 本文を作り直さず、未採点の回答・模試・スクロール位置を維持する。
 if(current)for(const key of ['done','review']){const input=$('#'+key);if(input)input.checked=records[current]?.[key]===true;}
 $('#transfer-restore').disabled=!checkTransferBackup;
 $('#transfer-status').textContent=restored?'適用前のチェックへ戻しました。回答履歴・模試記録は変更していません。':'チェックを適用しました。必要なら「適用前のチェックへ戻す」で復元できます。';
 $('#transfer-status').focus();
}
$('#transfer-open').addEventListener('click',()=>{
 cancelCheckTransfer();clearCheckTransferOutput();$('#transfer-status').textContent='';$('#transfer-restore').disabled=!checkTransferBackup;$('#transfer-dialog').showModal();
});
$('#transfer-close').addEventListener('click',()=>$('#transfer-dialog').close());
$('#transfer-dialog').addEventListener('close',cancelCheckTransfer);
$('#transfer-dialog').addEventListener('cancel',cancelCheckTransfer);
$('#transfer-export').addEventListener('click',()=>{
 clearCheckTransferOutput();
 try{
  assertCheckTransferStorage();
  $('#transfer-output').value=exportStudyChecks();
  $('#transfer-copy').disabled=false;
  $('#transfer-export-status').textContent='文字列をコピーして別端末の入力欄へ貼り付けてください。';
 }catch(error){$('#transfer-export-status').textContent=error.message||'保存記録を確認できません。';}
});
$('#transfer-copy').addEventListener('click',async()=>{
 const text=$('#transfer-output').value;if(!text)return;
 try{assertCheckTransferStorage();}
 catch(error){clearCheckTransferOutput();$('#transfer-export-status').textContent=error.message;return;}
 try{await navigator.clipboard.writeText(text);$('#transfer-export-status').textContent='文字列をコピーしました。';}
 catch{$('#transfer-output').focus();$('#transfer-output').select();$('#transfer-export-status').textContent='自動コピーできませんでした。選択した文字列を手動でコピーしてください。';}
});
$('#transfer-input').addEventListener('input',()=>{cancelCheckTransfer();$('#transfer-status').textContent='入力を変更しました。適用方法を選び、内容を確認してください。';});
$('#transfer-overwrite').addEventListener('click',()=>previewCheckTransfer('overwrite'));
$('#transfer-merge').addEventListener('click',()=>previewCheckTransfer('merge'));
$('#transfer-restore').addEventListener('click',()=>previewCheckTransfer('restore'));
$('#transfer-cancel').addEventListener('click',()=>{cancelCheckTransfer();$('#transfer-status').textContent='キャンセルしました。記録は変更していません。';$('#transfer-status').focus();});
$('#transfer-apply').addEventListener('click',applyCheckTransfer);
showPlaceholder();
if (typeof window !== 'undefined') window.addEventListener('DOMContentLoaded',()=>{
 // index.html だけを開いた場合や、模試のファイルが足りない場合は案内を残す。
 const entries=document.querySelectorAll('.exam-links button:not(#manual-open):not([data-entry])');
 if([...entries].every(button=>button.dataset.examPage))$('#startup').hidden=true;
 initStudyNavigation();
 initReadingTools();
 initStudyHistory();
 updateReadingTools();
});


// 応用情報の学習ノートの電卓を配信ファイル内で共用する。
// Shared, input-order calculator for lessons and timed practice.
function attachCalculator(calculator, closeCalculator) {
  const calcValue = calculator.querySelector("#calc-value");
  const calcOperation = calculator.querySelector("#calc-operation");
  const calcKeys = calculator.querySelector(".calc-keys");
  let entry = "0";
  let leftOperand = 0;
  let operator = "";
  let replaceEntry = true;
  let repeatOperator = "";
  let repeatOperand = 0;
  let calcError = "";
  function resetCalculation() {
    entry = "0";
    leftOperand = 0;
    operator = repeatOperator = calcError = "";
    replaceEntry = true;
  }
  // Align decimal places before addition/subtraction, so 1.2 − 1.1 displays 0.1.
  function decimalParts(value) {
    const [mantissa, exponent = "0"] = String(value).split("e");
    const [whole, fraction = ""] = mantissa.split(".");
    return { digits: BigInt(whole + fraction), power: Number(exponent) - fraction.length };
  }
  function evaluatePair(left, op, right) {
    if (op === "÷" && right === 0) {
      calcError = "0で割れません";
      return;
    }
    let result;
    switch (op) {
      case "＋":
      case "−": {
        const a = decimalParts(left);
        const b = decimalParts(right);
        const power = Math.min(a.power, b.power);
        const first = a.digits * 10n ** BigInt(a.power - power);
        const second = b.digits * 10n ** BigInt(b.power - power);
        result = Number(String(op === "＋" ? first + second : first - second) + "e" + power);
        break;
      }
      case "×": result = left * right; break;
      case "÷": result = left / right; break;
    }
    if (!Number.isFinite(result)) calcError = "計算範囲外";
    else entry = String(Number(result.toPrecision(15)));
  }
  function pressCalcKey(key) {
    const numeric = /^(?:[0-9]|00|\.)$/.test(key);
    if (key === "AC" || (calcError && numeric)) resetCalculation();
    if (numeric) {
      if (replaceEntry) entry = "0";
      replaceEntry = false;
      repeatOperator = "";
      if (key === ".") {
        if (!entry.includes(".")) entry += ".";
      } else {
        const digits = (entry + key).replace(/^(-?)0+(?=\d)/, "$1");
        if (digits.replace(/[-.]/g, "").length <= 15) entry = digits;
      }
    } else if (!calcError && key === "±") {
      if (operator && replaceEntry) entry = "0";
      entry = entry.startsWith("-") ? entry.slice(1) : "-" + entry;
      replaceEntry = entry.includes("e");
      repeatOperator = "";
    } else if (!calcError && key === "BS") {
      if ((replaceEntry && operator) || entry.includes("e")) entry = "0";
      else entry = entry.slice(0, -1);
      if (entry === "-" || !entry) entry = "0";
      replaceEntry = false;
      repeatOperator = "";
    } else if (!calcError && ["＋", "−", "×", "÷"].includes(key)) {
      if (operator && !replaceEntry) evaluatePair(leftOperand, operator, Number(entry));
      leftOperand = Number(entry);
      operator = key;
      replaceEntry = true;
      repeatOperator = "";
    } else if (!calcError && key === "=") {
      if (operator) {
        repeatOperator = operator;
        repeatOperand = Number(entry);
        evaluatePair(leftOperand, operator, repeatOperand);
      } else if (repeatOperator) {
        evaluatePair(Number(entry), repeatOperator, repeatOperand);
      }
      operator = "";
      replaceEntry = true;
    }
    calcValue.textContent = calcError || entry;
    calcOperation.textContent = operator && !calcError ? leftOperand + " " + operator : "";
  }
  const keyLabels = { "±": "符号切替", AC: "全消去", BS: "1文字削除" };
  for (const key of ["±","AC","BS","÷","7","8","9","×","4","5","6","−","1","2","3","＋","0","00",".","="]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = key;
    if (keyLabels[key]) button.setAttribute("aria-label", key + " " + keyLabels[key]);
    if (key === "=") button.className = "primary";
    button.addEventListener("click", event => {
      pressCalcKey(key);
      if (event.detail) calculator.focus({ preventScroll: true });
    });
    calcKeys.append(button);
  }
  calculator.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      closeCalculator(true);
      return;
    }
    if (event.key === "Enter" && event.target.closest("button")) return;
    const keys = { "+": "＋", "-": "−", "*": "×", "/": "÷", Enter: "=", Backspace: "BS", Delete: "AC" };
    const key = keys[event.key] ?? event.key;
    if (!/^[0-9.=＋−×÷]$/.test(key) && key !== "BS" && key !== "AC") return;
    event.preventDefault();
    pressCalcKey(key);
  });
  return resetCalculation;
}

function initReadingTools(){
 const narrowScreen=matchMedia('(max-width:760px)');
 const themeControls=$('.theme-controls');
 const calcLaunch=$('#calc-launch');
 const theme=$('#theme-toggle'), poison=$('#poison-toggle');
 const themeKey='neziki-fe-theme';
 const root=document.documentElement;
 let standard=root.dataset.standardTheme || 'light', usePoison=root.dataset.theme==='poison';
 function paint(){
  const active=usePoison?'poison':standard;
  root.dataset.standardTheme=standard;
  root.dataset.theme=active;
  theme.setAttribute('aria-pressed',String(active==='dark'));
  poison.setAttribute('aria-pressed',String(usePoison));
 }
 paint();
 themeControls.addEventListener('click',event=>{
  if(event.target===theme){
   standard=standard==='dark'?'light':'dark';
   usePoison=false;
  }else if(event.target===poison)usePoison=!usePoison;
  else return;
  paint();
  try{localStorage.setItem(themeKey,JSON.stringify({standard,poison:usePoison}));}catch{}
 });

 const panel=$('#lesson-notes'), sheet=$('#note-sheet'), views=$('#note-views');
 // ソフトウェアキーボードが開いてもメモ欄を表示領域に収める。
 function fitSheet(){
  const viewport=window.visualViewport;
  if(!viewport || !sheet.open)return;
  sheet.style.setProperty('--sheet-available',viewport.height+'px');
  sheet.style.setProperty('--sheet-edge',(viewport.offsetTop+viewport.height)+'px');
 }
 window.visualViewport?.addEventListener('resize',fitSheet);
 window.visualViewport?.addEventListener('scroll',fitSheet);
 const input=$('#lesson-note-text'), list=$('#note-list'), error=$('#note-error');
 const pageMode=$('#note-page-mode'), allMode=$('#note-all-mode');
 const noteKey=id=>'neziki-fe-note-v1:'+id;
 const drafts=new Map();
 let editor=null, showAll=false;
 function closeNoteSheet(){
  if(sheet.open)sheet.close();
 }
 const calculator = $('#calculator');
 const calcSizes = calculator.querySelector(".calc-sizes");
 const calcFromNotes = $('#note-sheet-calculator');
 let calcPosition = null;

 function closeCalculator(restoreFocus = false) {
   calculator.hidden = true;
   calcLaunch.setAttribute("aria-expanded", "false");
   if (restoreFocus) calcLaunch.focus({ preventScroll: true });
 }
 function openCalculator() {
   closeNoteSheet();
   calculator.hidden = false;
   calcLaunch.setAttribute("aria-expanded", "true");
   placeCalculator();
   calculator.focus({ preventScroll: true });
 }
 function placeCalculator() {
   if (narrowScreen.matches || !calcPosition) {
     for (const prop of ["left", "top", "right", "bottom"]) calculator.style.removeProperty(prop);
     return;
   }
   if (calculator.hidden) return;
   const x = Math.max(0, Math.min(window.innerWidth - calculator.offsetWidth, calcPosition.x));
   const y = Math.max(0, Math.min(window.innerHeight - calculator.offsetHeight, calcPosition.y));
   Object.assign(calculator.style, { left: x + "px", top: y + "px", right: "auto", bottom: "auto" });
 }
 attachCalculator(calculator, closeCalculator);
 calcLaunch.addEventListener("click", () => calculator.hidden ? openCalculator() : closeCalculator(true));
 $('#calc-close').addEventListener("click", () => closeCalculator(true));
 calcFromNotes.addEventListener("click", openCalculator);
 $('#content').addEventListener("focusin", event => {
   if (narrowScreen.matches && event.target.matches('textarea, input[type="text"], input[type="number"], input[type="password"]')) closeCalculator();
 });
 calcSizes.addEventListener("click", event => {
   const selected = event.target.closest("button");
   if (!selected) return;
   calculator.dataset.size = selected.dataset.size;
   for (const button of calcSizes.children) button.setAttribute("aria-pressed", String(button === selected));
   placeCalculator();
 });
 const calcHandle = $('#calc-title');
 let dragOffset = null;
 calcHandle.addEventListener("pointerdown", event => {
   if (narrowScreen.matches || !event.isPrimary || event.button !== 0) return;
   const rect = calculator.getBoundingClientRect();
   dragOffset = { x: event.clientX - rect.left, y: event.clientY - rect.top };
   calcHandle.setPointerCapture(event.pointerId);
 });
 calcHandle.addEventListener("pointermove", event => {
   if (!dragOffset || !calcHandle.hasPointerCapture(event.pointerId)) return;
   calcPosition = { x: event.clientX - dragOffset.x, y: event.clientY - dragOffset.y };
   placeCalculator();
 });
 calcHandle.addEventListener("lostpointercapture", () => { dragOffset = null; });
 window.addEventListener("resize", placeCalculator);

 function placeTools(){
  if(narrowScreen.matches){
   $('#reading-tools').prepend(themeControls,calcLaunch);
   sheet.append(views);
  }else{
   closeNoteSheet();
   themeControls.prepend(calcLaunch);
   $('#toc-toggle').before(themeControls);
   panel.append(views);
  }
  placeCalculator();
 }
 placeTools();
 narrowScreen.addEventListener('change',placeTools);
 panel.open=matchMedia('(min-width:1152px)').matches;

 function noteTitle(u){return u.label+'　'+u.title;}
 function warn(message=''){
  error.textContent=message;
  error.hidden=!message;
  $('#note-save-help').hidden=!!message;
 }
 function displayNotes(){
  const unit=current && byId.get(current);
  const editable=!!unit && (!narrowScreen.matches || $('#app-layout').classList.contains('toc-collapsed'));
  const all=showAll || !editable;
  pageMode.disabled=!editable;
  pageMode.setAttribute('aria-pressed',String(!all));
  allMode.setAttribute('aria-pressed',String(all));
  $('#note-page').hidden=all;
  $('#note-all').hidden=!all;
  warn();
  if(!all){
   const id=unit.id;
   $('#note-page-title').textContent=noteTitle(unit);
   if(editor?.id===id && document.activeElement===input){
    warn(editor.warning);
    return;
   }
   editor=drafts.get(id);
   if(!editor){
    editor={id,text:'',base:null,warning:''};
    try{
     editor.base=localStorage.getItem(noteKey(id));
     editor.text=editor.base??'';
    }catch{
     editor.base=undefined;
     editor.warning='メモを読み込めません。この画面だけで保持します。';
    }
   }
   input.value=editor.text;
   warn(editor.warning);
   return;
  }
  editor=null;
  if(!panel.open && !sheet.open)return;
  const fragment=document.createDocumentFragment();
  for(const u of readyUnits){
   const draft=drafts.get(u.id);
   let saved='';
   try{saved=localStorage.getItem(noteKey(u.id))??'';}catch{warn('このブラウザのメモを読み込めません。');}
   if(!saved.trim() && !draft)continue;
   const row=document.createElement('li');
   const link=document.createElement('button');
   link.type='button';
   link.textContent=noteTitle(u);
   link.addEventListener('click',()=>{
    closeNoteSheet();
    showAll=false;
    goToUnit(u);
   });
   row.append(link);
   for(const text of [draft && '未保存：'+draft.text,saved]){
    if(!text)continue;
    const p=document.createElement('p');
    p.textContent=text;
    row.append(p);
   }
   fragment.append(row);
  }
  list.replaceChildren(fragment);
  $('#note-empty').hidden=!!list.children.length;
 }
 input.addEventListener('input',()=>{
  if(!editor)return;
  const key=noteKey(editor.id);
  editor.text=input.value;
  try{
   if(localStorage.getItem(key)!==editor.base){
    editor.warning='別のタブのメモを保護するため未保存です。文章をコピーして控えてください。';
   }else{
    if(editor.text)localStorage.setItem(key,editor.text);
    else localStorage.removeItem(key);
    editor.base=editor.text||null;
    editor.warning='';
   }
  }catch{editor.warning='未保存です。この画面を閉じる前にメモをコピーしてください。';}
  if(editor.warning)drafts.set(editor.id,editor);
  else drafts.delete(editor.id);
  warn(editor.warning);
 });
 pageMode.addEventListener('click',()=>{showAll=false;displayNotes();input.focus();});
 allMode.addEventListener('click',()=>{showAll=true;displayNotes();});
 panel.addEventListener('toggle',displayNotes);
 $('#note-launch').addEventListener('click',()=>{
  closeCalculator();
  sheet.showModal();
  fitSheet();
  displayNotes();
 });
 $('#note-sheet-close').addEventListener('click',closeNoteSheet);
 $('#note-sheet-resize').addEventListener('click',event=>{
  const button=event.currentTarget;
  const full=button.getAttribute('aria-pressed')!=='true';
  button.setAttribute('aria-pressed',String(full));
  button.setAttribute('aria-label',full?'メモ欄を元の高さに戻す':'メモ欄を全画面表示');
 });
 window.addEventListener('storage',event=>{
  if(event.key===null || event.key.startsWith('neziki-fe-note-v1:'))displayNotes();
 });
 let lastPage;
 updateReadingTools=()=>{
  const page=displayedView?.page;
  if(page!==lastPage){closeCalculator();lastPage=page;}
  displayNotes();
 };
}
