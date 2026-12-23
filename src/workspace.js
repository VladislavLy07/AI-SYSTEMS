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
let workEpoch=0;
function workspace(){const C=$('#main');C.innerHTML=`<div class="module-header"><div class="eyebrow">BANKFLOW / Рабочий контур</div><h1>Обращения клиентов</h1><p>Реестр, назначение исполнителя и жизненный цикл обращения. Используются только существующие вымышленные клиенты и продукты.</p></div><div id="workMetrics" class="sp"></div><div class="panel"><div class="row"><h2>Создать учебное обращение</h2><span class="pill" id="workMode">${server?'SQLite · сохраняется на ПК':'Демо · этот браузер'}</span></div><form id="requestForm"><div class="work-form"><label>Клиент<select id="reqClient" required>${options(DATA.clients)}</select></label><label>Продукт<select id="reqProduct" required>${options(DATA.products)}</select></label><label>Исполнитель<select id="reqEmployee" required>${options(DATA.employees)}</select></label><label>Приоритет<select id="reqPriority">${priorities.map(p=>`<option>${p}</option>`).join('')}</select></label></div><div class="control-row"><button class="btn" type="submit">Создать обращение +</button><button class="btn ghost" type="button" id="resetWork">Сбросить демо-изменения</button></div><p role="status" id="workMessage" class="muted"></p></form></div><div class="panel"><div class="row"><h2>Реестр обращений</h2><button class="btn ghost small" id="exportWork">CSV ↓</button></div><div class="control-row"><div class="field search"><label for="workSearch">Клиент, категория, ID</label><input id="workSearch" placeholder="Орлова, карты, 361"></div><div class="field"><label for="workFilter">Статус</label><select id="workFilter"><option value="">Все</option>${statuses.map(x=>`<option>${x}</option>`).join('')}</select></div></div><div class="row"><small id="workCount"></small><div class="row"><button class="btn ghost small" id="workPrev">←</button><small id="workPage"></small><button class="btn ghost small" id="workNext">→</button></div></div><div id="workRows"></div><p class="muted">Изменение статуса сохраняется. Аналитика ИИС остаётся на исходном учебном снимке: результаты лабораторной воспроизводимы.</p></div>${footer()}`;
const useServer=server;let writable=!useServer;
let rows=demoRequests(),page=0,filtered=[],busy=false;const epoch=++workEpoch;const alive=()=>epoch===workEpoch&&['workspace','projects'].includes(subject)&&$('#workRows');const msg=t=>{if(alive())$('#workMessage').textContent=t};
function draw(){if(!alive())return;const q=$('#workSearch').value.toLocaleLowerCase('ru').trim(),st=$('#workFilter').value;filtered=rows.filter(r=>(!st||r.status===st)&&[r.id,entity('clients',r.client_id)?.name,r.category].join(' ').toLocaleLowerCase('ru').includes(q)).sort((a,b)=>b.id-a.id);let max=Math.max(1,Math.ceil(filtered.length/12));page=Math.min(page,max-1);const counts=new Map();
for(const row of rows)counts.set(row.status,(counts.get(row.status)||0)+1);
$('#workMetrics').innerHTML=['',...statuses].map(status=>
 `<button type="button" class="tool" data-status="${status}" aria-pressed="${status===st}">${status||'Все обращения'} <strong>${status?(counts.get(status)||0):rows.length}</strong></button>`
).join('');
$('#workCount').textContent='Найдено: '+filtered.length;$('#workPage').textContent=`${page+1} / ${max}`;$('#workPrev').disabled=page===0;$('#workNext').disabled=page+1>=max;$('#workRows').innerHTML=`<div class="table-wrap"><table><thead><tr><th>ID</th><th>Клиент / продукт</th><th>Исполнитель</th><th>Дата</th><th>Приоритет</th><th>Статус</th></tr></thead><tbody>${filtered.slice(page*12,page*12+12).map(r=>`<tr><td>#${r.id}</td><td><b>${esc(entity('clients',r.client_id)?.name)}</b><br><small>${esc(entity('products',r.product_id)?.name)}</small></td><td>${esc(entity('employees',r.employee_id)?.name)}</td><td>${esc(r.date)}</td><td>${esc(r.priority)}</td><td><select aria-label="Статус обращения ${r.id}" data-req-id="${r.id}" ${writable?'':'disabled'}>${statuses.map(x=>`<option ${r.status===x?'selected':''}>${x}</option>`).join('')}</select></td></tr>`).join('')||'<tr><td colspan="6">Нет записей</td></tr>'}</tbody></table></div>`;$('#workRows').querySelectorAll('[data-req-id]').forEach(el=>el.onchange=()=>change(Number(el.dataset.reqId),el.value))}
async function call(path,method='GET',data){const r=await fetch(path,{method,headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
$('#workMetrics').onclick=e=>{
 const button=e.target.closest('button[data-status]');
 if(!button)return;
 $('#workFilter').value=button.dataset.status;
 $('#workFilter').onchange();
 $('#workSearch').scrollIntoView({block:'center'});
 $('#workSearch').focus({preventScroll:true});
};
async function load(){
 if(!useServer)return;
 const submit=$('#requestForm button[type=submit]');
 submit.disabled=true;
 $('#resetWork').disabled=true;
 $('#workMode').textContent='Загрузка SQLite…';
 try{
  const snapshot=await call('/api/requests');
  if(!alive())return;
  if(!Array.isArray(snapshot))throw Error('Invalid snapshot');
  rows=snapshot;
  writable=true;
  submit.disabled=false;
  $('#workMode').textContent='SQLite · сохраняется на ПК';
  draw();
 }catch{
  if(!alive())return;
  $('#workMode').textContent='Локальный снимок · только чтение';
  msg('SQLite недоступна. Обновите страницу для повторного подключения.');
 }
}
function persist(){logActivity('Проект','Реестр обращений','#/workspace');const ok=writeStore('requests',rows);msg(ok?'Сохранено в этом браузере.':'Сохранено только до закрытия страницы.');draw()}
async function change(id,status){if(!writable||busy){draw();return}busy=true;try{if(useServer){const saved=await call('/api/requests/'+id,'PATCH',{status});rows=rows.map(r=>r.id===id?saved:r);msg('Статус сохранён в SQLite.');draw()}else{rows=rows.map(r=>r.id===id?{...r,status}:r);persist()}}catch{msg('Не удалось изменить статус. Проверьте локальный сервер.');draw()}finally{busy=false}}
$('#requestForm').onsubmit=async e=>{e.preventDefault();if(!writable||busy)return;busy=true;const row={client_id:+$('#reqClient').value,employee_id:+$('#reqEmployee').value,product_id:+$('#reqProduct').value,priority:$('#reqPriority').value};try{if(useServer){const saved=await call('/api/requests','POST',row);rows.push(saved);msg('Создано в SQLite: #'+saved.id)}else{const id=Math.max(0,...rows.map(x=>x.id))+1;rows.push({...row,id,category:entity('products',row.product_id).category,date:new Date().toISOString().slice(0,10),hours:0,status:'Новое'});persist()}if(alive()){$('#workSearch').value='';$('#workFilter').value='';page=0;draw()}}catch{msg('Создание не удалось. Проверьте локальный сервер.')}finally{busy=false}};
$('#resetWork').onclick=()=>{if(useServer)return;if(!confirm('Удалить изменения только в этом браузере и вернуть учебный снимок?'))return;rows=DATA.requests.map(r=>({...r}));page=0;persist()};$('#workSearch').oninput=$('#workFilter').onchange=()=>{page=0;draw()};$('#workPrev').onclick=()=>{page=Math.max(0,page-1);draw()};$('#workNext').onclick=()=>{page++;draw()};$('#exportWork').onclick=()=>download('bankflow-requests.csv',csvText(['id','client','product','employee','category','date','hours','priority','status'],filtered.map(r=>[r.id,entity('clients',r.client_id)?.name,entity('products',r.product_id)?.name,entity('employees',r.employee_id)?.name,r.category,r.date,r.hours,r.priority,r.status])),'text/csv;charset=utf-8');draw();load()}
function routeHash(){return '#/'+(subject||'home')+(subject&& !EXTRA.includes(subject)?'/'+tab+'/'+lab:'')}
function syncRoute(replace=false){if(location.hash===routeHash())return;try{history[replace?'replaceState':'pushState'](null,'',routeHash())}catch{location.hash=routeHash()}}
function readRoute(){const [s,t,l]=location.hash.replace(/^#\/?/,'').split('/');subject=SUBJECTS.some(x=>x.id===s)||EXTRA.includes(s)?s:null;tab=['demo','labs','code','deliver'].includes(t)?t:'labs';const n=Number(l);lab=Number.isInteger(n)&&n>=0&&n<(SUBJECTS.find(x=>x.id===subject)?.labs.length||1)?n:0}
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
   badge.replaceChildren('Готова новая версия. ',refresh);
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
