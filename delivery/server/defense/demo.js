const el=id=>document.getElementById(id);
let clock,lab,idx;
const live=location.protocol==='http:'&&location.port==='3000';
function tab(id){
 for(const section of document.querySelectorAll('section'))section.hidden=section.id!==id;
 for(const b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.dataset.tab===id);
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function button(parent,label,fn,active=false){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;
 if(active)b.className='active';el(parent).append(b);return b;
}
function select(n,i=0){
 clearInterval(clock);lab=JS_LABS[n-1];idx=i;
 for(const k of ['labs','items','controls'])el(k).replaceChildren();
 JS_LABS.forEach(l=>button('labs','ЛР '+l.n,()=>select(l.n),l.n===n));
 lab.tasks.forEach(([num,t],j)=>button('items',num+'  '+t,()=>select(n,j),i===j));
 const [num,t,f]=lab.tasks[i];
 el('number').textContent='ЛР '+n+'   /   '+lab.title;el('title').textContent=num+' · '+t;
 el('orig').textContent=originals[n-1];el('code').textContent=f.toString();
 el('out').textContent='Нажмите «Выполнить», чтобы получить результат.';
 button('controls','Выполнить',run).id='run';
 if(n===1&&(i===0||i===5))button('controls','Диалог с вводом',runPromptLab1);
 if(n===5&&i===1)button('controls','Ввести числа',runPromptLab5);
 if(n===3&&i===0){const input=document.createElement('input');input.id='inches';input.value='2,5';input.setAttribute('aria-label','Дюймы');el('controls').append(input)}
}
function run(){
 clearInterval(clock);
 const f=lab.tasks[idx][2],n=lab.n,o=el('out'),v=f();o.textContent=displayResult(v);
 if(n===3&&idx===0){const r=f(el('inches').value);o.textContent=typeof r==='number'?r+' см':r}
 if(n===3&&idx===4)clock=setInterval(()=>o.textContent=f(),1000);
 if(n===2&&idx===1){const ul=document.createElement('ul');for(const pair of v){let li=document.createElement('li');li.textContent=pair.join(' → ');ul.append(li)}o.replaceChildren(ul)}
 if(n===3&&idx===1){const t=document.createElement('table');for(const row of [['x°','sin','cos','tg'],...v.map(Object.values)]){
 const tr=t.insertRow();for(const val of row)tr.insertCell().textContent=val}o.replaceChildren(t)}
}
const heading=document.createElement('h1'),figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption');
heading.textContent='AI SYSTEMS · Сервер Express';image.src='logo.svg';image.alt='Браузер отправляет POST и получает 201 Created';
caption.textContent='Схема создания заявки через HTTP';figure.append(image,caption);el('intro').append(heading,figure);
el('mode').textContent=live?'HTTP · сервер проверяется при запросе':'Автономно · для API запустите node server.js и откройте http://127.0.0.1:3000/';
for(const id of ['post','get','xml'])el(id).disabled=!live;
async function request(method,path,body){
 const start=performance.now(),pre=el('response');pre.textContent='Отправка…';
 try{
 const r=await fetch(path,{method,headers:body?{'Content-Type':'application/json'}:{},body,cache:'no-store',signal:AbortSignal.timeout(5000)});
 const type=r.headers.get('content-type')||'',raw=await r.text();
 pre.textContent=method+' '+path+'\n'+(body||'')+'\nHTTP '+r.status+' '+r.statusText+' · '+Math.round(performance.now()-start)+' мс\n'+type+'\n\n'+(type.includes('json')?JSON.stringify(JSON.parse(raw),null,2):raw);
 el('mode').textContent='Получен ответ по HTTP';
 }catch(e){el('mode').textContent='Сервер недоступен';pre.textContent=String(e)}
}
el('post').onclick=()=>request('POST','/api/requests',JSON.stringify({title:el('name').value}));
el('get').onclick=()=>request('GET','/api/requests');el('xml').onclick=()=>request('GET','/health.xml');
for(const k of ['backend','cpp','n8','net'])el(k).textContent=sources[k];
el('task9').textContent=originals[6];el('proof').textContent=proof;
if(typeof privateKit!=='undefined')for(const ext of ['pdf','docx']){let a=document.createElement('a');a.textContent='Отчёт '+ext.toUpperCase();a.href='Report.'+ext;el('docslinks').append(a)}
function openSection(){
 const link=location.hash.slice(1),task=link.match(/^lab-([1-6])-(\d+)$/);
 if(task){
  const n=Number(task[1]),i=JS_LABS[n-1].tasks.findIndex(t=>String(t[0])===task[2]);
  select(n,Math.max(0,i));tab('js');return;
 }
 select(1);
 if(link==='node8'||link==='cpp10'){
  tab('more');
  el(link==='node8'?'n8':'cpp').closest('details').open=true;
 }else tab(['api','docs','more'].includes(link)?link:'js');
}
window.addEventListener('hashchange',openSection);
openSection();
