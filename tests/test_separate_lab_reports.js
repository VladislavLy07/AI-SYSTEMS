const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const source=p=>fs.readFileSync(p,'utf8');
const ctx=vm.createContext({console,structuredClone,assert,exists:p=>fs.existsSync(p)});
for(const p of ['assets/catalog.js','src/campus-data.js','modules/06-server/exercises.js','modules/06-server/lab-solutions.js','src/workspace.js','src/studio.js','src/standards.js','src/laboratory.js'])vm.runInContext(source(p),ctx,{filename:p});
vm.runInContext(source('src/app.js').split("$('.skip').onclick")[0],ctx,{filename:'src/app.js'});
vm.runInContext(`
const course=SUBJECTS.find(s=>s.id==='server');
const page=subjectPage(course);
assert.ok(page.includes('Горбанёв Андрей Николаевич'));
assert.ok(page.includes('Гончаров Денис Сергеевич'));
assert.ok(page.includes('Репетиция защиты · 25 вопросов'));
assert.ok(REHEARSAL.std.length===33);
const serverLabs=entries().filter(e=>e.s.id==='server'&&!extraFor(e));
assert.equal(serverLabs.length,9);
for(const e of serverLabs){
 const paths=workFiles(e).map(x=>x[1]);
 assert.ok(paths.every(exists));
 assert.ok(serverCase(e).includes('gorbanev-lr'+e.n+'.pdf'));
 assert.ok(workDownloads(e).includes('gorbanev-lr'+e.n+'.pdf'));
 assert.ok(workDownloads(e).includes('sit-'+e.n+'.docx'));
 assert.ok(!workDownloads(e).includes('gorbanev-report.pdf'));
 if(Number(e.n)>6){
  const count=({8:6,9:16,10:3})[e.n];
  assert.ok(serverEvidence(e.n).includes('Все · '+count));
  assert.ok(!serverEvidence(e.n).includes('Орлова'));
 }
}
const reports=new Set();
for(const e of entries().filter(e=>['design','std'].includes(e.s.id))){
 const report=workFiles(e).filter(x=>x[1].endsWith('.docx'));
 assert.equal(report.length,1);
 assert.ok(report[0][0].includes('ЛР № '+e.n));
 assert.ok(exists(report[0][1]),report[0][1]);
 assert.ok(workTitle(e).startsWith('Лабораторная работа № '+e.n));
 assert.ok(workDownloads(e).includes(report[0][1]));
 assert.ok(!workDownloads(e).includes('project-report.docx'));
 assert.ok(!workDownloads(e).includes('variant-3.docx'));
 reports.add(report[0][1]);
 assert.ok(labExecution(e).includes('Как выполняется работа'));
}
assert.equal(reports.size,13);
const clean=academicClean(DATA.raw,72);
assert.equal(clean.rows.length,360);
assert.equal(clean.duplicates,1);
assert.ok(clean.rows.every(r=>r.hours>=0&&r.hours<=72));
const plan=structuredClone(DATA.schedule);
assert.equal(calculatePlan(plan),32);
plan[0].dur+=3;assert.equal(calculatePlan(plan),35);
let tasks=0;
for(const lab of JS_LABS)for(const task of lab.tasks){ displayResult(task[2]());tasks++; }
assert.equal(tasks,47);
assert.ok(subjectPage(SUBJECTS.find(s=>s.id==='design')).includes('Общий архив предмета'));
console.log('13 unique reports, 47 JS tasks, 361→360 cleaning, CPM recalculation, archives: OK');
`,ctx);
