// BANKFLOW v1.1: shared operational workspace and personal submission tracking.
const STORE='bankflow:v1.1:';
const volatileStore=Object.create(null),pendingWrites=new Set();
function readStore(key,fallback){
 if(pendingWrites.has(key))return volatileStore[key];
 try{const raw=localStorage.getItem(STORE+key);if(raw===null){delete volatileStore[key];return fallback}const value=JSON.parse(raw);volatileStore[key]=value;return value}catch{return Object.hasOwn(volatileStore,key)?volatileStore[key]:fallback}
}
function writeStore(key,value){
 volatileStore[key]=value;
 try{localStorage.setItem(STORE+key,JSON.stringify(value));pendingWrites.delete(key);return true}catch{pendingWrites.add(key);return false}
}
const STAGES=['Не проверено','В работе','Готово к показу','Передано','Принято'];
const progress=()=>readStore('progress',{});
const stageKey=(s,i)=>s.id+':'+s.labs[i][0]+':'+i;
function progressSummary(){const p=progress(),items=SUBJECTS.flatMap(s=>s.labs.map((_,i)=>p[stageKey(s,i)]||STAGES[0]));return {total:items.length,ready:items.filter(x=>STAGES.indexOf(x)>=2).length,accepted:items.filter(x=>x===STAGES[4]).length}}
function progressPanel(){const m=progressSummary();return `<section class="panel progress-panel"><div class="row"><div><div class="eyebrow">Личный контроль сдачи</div><h2>${m.ready} из ${m.total} позиций готовы к показу</h2></div><span class="pill">Принято: ${m.accepted}</span></div><div class="progress-track" aria-label="Прогресс"><span style="width:${m.total?100*m.ready/m.total:0}%"></span></div><p class="muted">Это твои отметки, а не оценки преподавателя. Число позиций включает уточнения и демонстрации, а не официальный объём семестра.</p><div class="control-row"><button class="btn secondary" data-go="audit">Открыть план сдачи</button><button class="btn ghost" id="exportProgress">Скачать прогресс JSON</button></div></section>`}
function bindProgress(){const e=$('#exportProgress');if(e)e.onclick=()=>download('bankflow-progress.json',JSON.stringify({version:1,progress:progress(),savedAt:new Date().toISOString()},null,2),'application/json');document.querySelectorAll('[data-stage]').forEach(x=>{const p=progress();x.value=p[x.dataset.stage]||STAGES[0];x.onchange=()=>{const p=progress();p[x.dataset.stage]=x.value;const ok=writeStore('progress',p);const el=$('#progressMessage');if(el)el.textContent=ok?'Сохранено в этом браузере.':'Сохранено до закрытия страницы: хранилище недоступно.'}});const imp=$('#importProgress');if(imp)imp.onchange=async()=>{try{const obj=JSON.parse(await imp.files[0].text());if(obj.version!==1||!obj.progress||typeof obj.progress!=='object'||Array.isArray(obj.progress))throw Error();let p={};for(const s of SUBJECTS)s.labs.forEach((_,i)=>{const k=stageKey(s,i),v=obj.progress[k];if(STAGES.includes(v))p[k]=v});writeStore('progress',p);render();$('#progressMessage').textContent='Прогресс импортирован.'}catch{$('#progressMessage').textContent='Не удалось прочитать файл прогресса.'}}}
function progressRows(){const p=progress();return SUBJECTS.map(s=>`<details class="progress-subject"><summary>${esc(s.short)} <small>${s.labs.filter((_,i)=>STAGES.indexOf(p[stageKey(s,i)])>=2).length}/${s.labs.length}</small></summary>${s.labs.map((l,i)=>`<label class="progress-row"><span>${esc(l[0])} · ${esc(l[1])}</span><select aria-label="${esc(s.short+' '+l[1])}" data-stage="${esc(stageKey(s,i))}">${STAGES.map(st=>`<option>${esc(st)}</option>`).join('')}</select></label>`).join('')}</details>`).join('')}
const statuses=['Новое','В работе','Закрыто'];const priorities=['Обычный','Высокий'];
function demoRequests(){const p=readStore('requests',null);return Array.isArray(p)?p:DATA.requests.map(r=>({...r}))}
const entity=(key,id)=>DATA[key].find(x=>x.id===Number(id));
const options=(list)=>list.map(x=>`<option value="${x.id}">${esc(x.name)} · #${x.id}</option>`).join('');
const csvText=(headers,rows)=>'\ufeff'+[headers,...rows].map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
function routeHash(){return '#/'+(subject||'home')+(subject&& !EXTRA.includes(subject)?'/'+tab+'/'+lab:'')}
function syncRoute(replace=false){if(location.hash===routeHash())return;try{history[replace?'replaceState':'pushState'](null,'',routeHash())}catch{location.hash=routeHash()}}
function readRoute(){const [s,t,l]=location.hash.replace(/^#\/?/,'').split('/');subject=SUBJECTS.some(x=>x.id===s)||EXTRA.includes(s)?s:null;tab=['demo','labs','code','deliver'].includes(t)?t:'labs';const n=Number(l);lab=Number.isInteger(n)&&n>=0&&n<(SUBJECTS.find(x=>x.id===subject)?.labs.length||1)?n:0
 const course=SUBJECTS.find(item=>item.id===subject);
 if(course){
  const valid=listedWorks(course);
  if(valid.length===1 || tab==='demo'&&!valid.some(e=>e.i===lab)){tab='demo';lab=valid[0].i}
  if(tab!=='demo')tab='labs';
 }
}
async function initOffline(){
 const worker=navigator.serviceWorker;
 if(!worker||!['https:','http:'].includes(location.protocol))return;
 const badge=$('#offlineState');
 const startedAt=Date.now();
 let controller=worker.controller;
 let interacted=false;
 const markInteraction=()=>{interacted=true;};
 for(const event of ['pointerdown','keydown','input']){
  document.addEventListener(event,markInteraction,{once:true,capture:true});
 }
 worker.addEventListener('controllerchange',()=>{
  const next=worker.controller;
  const updated=controller&&next&&controller!==next;
  controller=next;
  if(!updated)return;
  if(!interacted&&Date.now()-startedAt<8000){
   location.reload();
   return;
  }
  if(badge){
   const refresh=document.createElement('button');
   refresh.type='button';
   refresh.textContent='Обновить страницу';
   refresh.onclick=()=>location.reload();
   badge.hidden=false;badge.replaceChildren('Готова новая версия. ',refresh);
  }
 });
 try{
  await worker.register('./sw.js',{updateViaCache:'none'});
  if(badge&&!worker.controller)badge.textContent='Подготовка офлайн-кэша…';
  await worker.ready;
  if(badge&&!badge.querySelector('button'))badge.textContent='Офлайн-кэш готов';
 }catch{
  if(badge)badge.textContent='Офлайн-кэш недоступен';
 }
}
