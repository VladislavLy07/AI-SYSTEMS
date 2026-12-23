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
for(const file of ['assets/catalog.js','src/workspace.js','src/standards.js','src/studio.js','src/laboratory.js'])
 vm.runInContext(read(file),ctx,{filename:file});
vm.runInContext(read('src/app.js').split("$('.skip').onclick")[0],ctx,{filename:'src/app.js'});
(async()=> {
 await vm.runInContext(`(async()=>{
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
  assert.ok(workspaceDirectory().includes('Psychometric Intelligence'));
  assert.ok(workspaceDirectory().includes('CRM Intelligence'));
  const e=entries().find(e=>e.s.id==='design');
  const key=workKey(e);
  assert.equal(signed(e),false);
  assert.equal(writeStore('progress',{[key]:STAGES[1]}),true);
  block(true);
  assert.equal(writeStore('progress',{[key]:STAGES[2]}),false);
  assert.equal(progress()[key],STAGES[2]);
  assert.equal(JSON.parse(backup().data[STORE+'progress'])[key],STAGES[2]);
  assert.ok(workMarkControls(e).includes('value="2" selected'));
  block(false);
  assert.equal(writeStore('teacherMarks',{[key]:true}),true);
  assert.equal(signed(e),true);
  assert.ok(workMarkControls(e).includes('checked'));
  assert.ok(overview().includes('1 из '));
 })()`,ctx);
 console.log('Lazy content: full source preserved, deduplication, retry, offline precache; navigation and storage fallback OK');
})().catch(err=>{console.error(err);process.exitCode=1});
