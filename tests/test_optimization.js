const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const path = require('node:path');
process.chdir(path.join(__dirname, '..'));
const read = file=>fs.readFileSync(file, 'utf8');
const files = new Map();
let blocked = false, loads = 0, fail = false, ctx;
const localStorage = {
 getItem:key=>files.get(key)??null,
 setItem:(key,value)=>{if(blocked)throw Error('quota');files.set(key,value)},
 removeItem:key=>files.delete(key),key:index=>[...files.keys()][index],
 get length(){return files.size}
};
const document = {
 createElement:()=>({remove(){}}),
 head:{append(script){
  loads++;
  queueMicrotask(()=>{
   if(fail){script.onerror();return}
   vm.runInContext(read(script.src.slice(2)),ctx);
   script.onload();
  });
 }}
};
ctx=vm.createContext({console,assert,structuredClone,document,localStorage,read,
 publicFiles:JSON.parse(read('assets/public-files.json')),loadCount:()=>loads,
 block:state=>{blocked=state},failLoad:state=>{fail=state}});
for(const file of ['assets/catalog.js','src/campus-data.js','src/workspace.js','src/standards.js','src/studio.js','src/laboratory.js'])
 vm.runInContext(read(file),ctx,{filename:file});
vm.runInContext(read('src/app.js').split("$('.skip').onclick")[0],ctx,{filename:'src/app.js'});
(async()=> {
 await vm.runInContext(`(async()=>{
  const works=entries().map(e=>({title:workTitle(e),labNumber:e.n,meta:e.s.title,alias:e.s.short,detail:e.detail}));
  const firstResults=searchCatalog('ЛР №1',works);
  assert.equal(firstResults.length,9);
  assert.ok(firstResults.slice(0,5).every(r=>r.labNumber==='1'));
  assert.ok(firstResults.slice(5).every(r=>r.labNumber.startsWith('1.')));
  assert.equal(searchCatalog('ЛР1 ИИС',works).length,1);
  assert.equal(searchCatalog('ЛР 2,2',works)[0].labNumber,'2.2');
  assert.equal(searchCatalog('ЛР 1',[{title:'ЛР 3',detail:'пункт 1',labNumber:'3'}]).length,0);
  assert.equal(searchCatalog('ЛР 10',works).length,2);
  assert.equal(searchCatalog('Базы данных ЛР 11',works).length,1);
  const original=JSON.stringify(DATA.raw),base=academicClean(DATA.raw,72),altered=academicClean(DATA.raw,10);
  assert.equal(base.rows.length,360);
  assert.equal(base.changes.filter(c=>c[1]==='Точный дубль').length,1);
  assert.equal(base.changes.filter(c=>c[1].endsWith(', ч')).length,base.missing+base.invalid);
  assert.ok(altered.changes.length>base.changes.length);
  assert.ok(altered.rows.every(r=>r.hours>=0&&r.hours<=10));
  assert.equal(JSON.stringify(DATA.raw),original);
  assert.throws(()=>academicClean(DATA.raw,0));
  assert.equal(reliabilityAt(0).reliability,1);
  assert.equal(estimateDefects(13,15,5).remaining,16);
  assert.equal(estimateDefects(20,15,5).total,60);
  assert.throws(()=>estimateDefects(20,15,17));
  assert.throws(()=>estimateDefects(20,15,0));
  assert.equal(explainStandard(5,[20,15,5]).steps[0][1],'20 × 15 / 5');
  const risk=testReliability(16,40,6,70,4,1400);
  assert.ok(risk.failure>0&&Math.abs(risk.reliability+risk.failure-1)<1e-14);
  console.log('Search, three models, audit rows:',base.changes.length,altered.changes.length,base.median,altered.median);
  const lazy=Object.entries(FILES).filter(([,r])=>r.deferred);
  assert.ok(lazy.length>=7);
  for(const [path,r] of lazy){assert.equal(r.content,undefined);assert.ok(publicFiles.includes(r.deferred));assert.ok(read('sw.js').includes('./'+r.deferred))}
  const [first,record]=lazy[0];
  const a=ensureFileContent(first),b=ensureFileContent(first);
  assert.equal(a,b);
  assert.equal(await a,read(first));
  assert.equal(loadCount(),1);
  assert.equal(await ensureFileContent(first),read(first));
  assert.equal(loadCount(),1);
  const second=lazy[1][0];failLoad(true);
  await assert.rejects(ensureFileContent(second),/не загрузился/);
  failLoad(false);assert.equal(await ensureFileContent(second),read(second));
  await ensureFileContent('modules/07-standards/solutions.json');
  assert.equal(stdBook(),stdBook());
  assert.ok(['1.1','1.2','1.3','1.4','2.1','2.2','2.3','3'].every(n=>Object.hasOwn(stdBook(),n)));
  assert.ok(finderMatches('ЛР № 1','Лабораторная работа № 1 — Предметная область'));
  assert.ok(finderMatches('ЛР 1','Лабораторная работа № 1.1 — Диаграмма Ганта'));
  assert.ok(!finderMatches('ЛР 1','Лабораторная работа № 10 — C++'));
  assert.ok(!finderMatches('ЛР 1.1','Лабораторная работа № 1.12'));
  const home=overview();
  assert.equal(home.split('class="campus-tile"').length-1,8);
  assert.ok(home.includes('#/vmip/demo/0')&&home.includes('Информационный компас'));
  assert.ok(!/Psychometric Intelligence|CRM Intelligence|module-banking|module-brokerage/.test(home));
  assert.equal(SUBJECTS.flatMap(listedWorks).length,42);
  const e=entries().find(e=>e.s.id==='design');
  const key=workKey(e);
  assert.equal(signed(e),false);
  assert.equal(writeStore('progress',{[key]:STAGES[1]}),true);
  block(true);
  assert.equal(writeStore('progress',{[key]:STAGES[2]}),false);
  assert.equal(progress()[key],STAGES[2]);
  assert.equal(readStore('progress',{})[key],STAGES[2]);
  assert.ok(workMarkControls(e).includes('value="2" selected'));
  block(false);
  assert.equal(writeStore('teacherMarks',{[key]:true}),true);
  assert.equal(signed(e),true);
  assert.ok(workMarkControls(e).includes('checked'));
  assert.equal(overview(),home);
 })()`,ctx);
 console.log('Lazy content: full source preserved, deduplication, retry, offline precache; navigation and storage fallback OK');
})().catch(err=>{console.error(err);process.exitCode=1});
