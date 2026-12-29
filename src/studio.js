const EXTRA=['study','home','pe'];
const pe = {id:'pe',short:'Физическая культура',title:'Физическая культура (ОФП/СМГ)',teacher:'Преподаватель уточняется',form:'Зачёт',status:'Требования уточняются',labs:[]};
const allSubjects = ()=>[...SUBJECTS,pe];
const entries = ()=>SUBJECTS.flatMap(s=>s.labs.map(([n,title,detail],i)=>({s,i,n,title,detail,route:'#/'+s.id+'/demo/'+i})));
const actionLink=(label,route,cls='btn secondary')=>'<a class="'+cls+'" href="'+esc(route)+'">'+esc(label)+'</a>';
const groupTitle=(title,aside='')=>'<div class="group-title"><h2>'+esc(title)+'</h2>'+aside+'</div>';
const routeFor=s=>s.id==='pe'?'#/pe':'#/'+s.id+'/labs/0';
const subjectInitials=['БД','ƒx','AI','SQL','ИС','JS','QA','ФК'];

function activityHistory(){
 const value=readStore('activity',[]);
 return Array.isArray(value)?value.filter(item=>item&&typeof item.route==='string'&&typeof item.kind==='string'):[];
}
function nav(){
 queueMicrotask(()=>{document.title=($('#main h1')?.textContent||'Прикладная информатика')+' · ДГТУ'});
}
function logActivity(kind,label,route,file){
 const item={kind,label,route,file,time:new Date().toISOString()};
 const recent=activityHistory().filter(x=>!(x.route===route&&x.label===label));
 writeStore('activity',[item,...recent].slice(0,16));
}
function lastLab(){const r=activityHistory().find(x=>x.kind==='Лабораторная');return entries().find(e=>e.route===r?.route)||entries().find(e=>e.s.id==='std')}
function notify(message){const box=$('#toast');box.textContent=message;box.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>box.classList.remove('show'),3200)}
const planLabels=['Не проверено','В работе','Готово','Сдано'];
function workKey(e){return stageKey(e.s,e.i)}
function mark(e){return Math.max(0,Math.min(3,STAGES.indexOf(progress()[workKey(e)])))}
function signed(e){
 const id=workKey(e),marks=readStore('teacherMarks',{});
 return marks[id]??(progress()[id]==='Принято');
}
function assignmentRecords(subjectId){
 return REGISTER.subjects.find(subject=>subject.id===subjectId)?.works||[];
}
function assignmentFor(e){
 const special={
  'isit:КР1':'isit-control-1','server:8':'server-extra','server:10':'server-extra',
  'iis:—':'iis-other-unknown','db:ТЗ':'db-unknown-labs','vmip:ТЗ':'vmip-unknown'
 };
 const id=special[e.s.id+':'+e.n]||e.s.id+'-lr'+e.n.replace('.','');
 return assignmentRecords(e.s.id).find(work=>work.id===id);
}
function official(e){
 return ['original_laboratory_file','assignment_variant_unknown'].includes(assignmentFor(e)?.assignment_state);
}
function workTitle(e){return (/^\d/.test(e.n)?'Лабораторная работа № '+e.n+' — ':'')+e.title}
function hasWork(e){return workFiles(e).length>0||(e.s.id==="db"&&/^[1-8]$/.test(e.n));}
function listedWorks(s){
 const items=entries().filter(e=>e.s.id===s.id&&hasWork(e));
 if(s.id!=='db')return items;
 const rank=e=>Number(e.n)|| (e.n==='Курсовая'?13:14);
 return items.sort((a,b)=>rank(a)-rank(b));
}
function workFiles(e){
 return (ACADEMIC_FILES[e.s.id]?.[e.n]||[]).filter((x,i,a)=>Object.hasOwn(FILES,x[1])&&a.findIndex(y=>y[1]===x[1])===i);
}
function documentButtons(files){
 return files.map(([label,path])=>{
  const attributes=' class="tool" data-file="'+esc(path)+'"';
  if(typeof EMBEDDED!=='undefined')return '<button type="button"'+attributes+'>'+esc(label)+'</button>';
  return '<a'+attributes+' href="./'+esc(path)+'" download="'+esc(FILES[path].name)+'">'+esc(label)+'</a>';
 }).join('');
}
function workDownloads(e){
 const files=workFiles(e);
 if(!files.length)return '';
 const reports=files.filter(([,path])=>/\.(docx|pdf)$/i.test(path));
 const sources=files.filter(f=>!reports.includes(f));
 return '<section class="panel work-downloads" tabindex="-1"><h2>Материалы</h2>'+
 (reports.length?'<div class="actions">'+documentButtons(reports)+'</div><p class="muted">Word доступен отдельно от исходников.</p>':'')+
 (sources.length?'<div class="actions">'+documentButtons(sources)+'</div>':'')+'</section>';
}
const faculty=Object.fromEntries(SUBJECTS.map(s=>[s.id,s.teacher]));
faculty.pe='ОФП / СМГ · преподаватель уточняется';
const nameLines=s=>faculty[s.id].split(' · ').map(esc).join('<br>');
const glyphs=[
 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M16.5 7.5l-3 6-6 3 3-6z',
 'M5 6h14M5 18h14M5 6l14 12M5 18L19 6M3 4h4v4H3zM17 4h4v4h-4zM3 16h4v4H3zM17 16h4v4h-4z',
 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 'M8 3h8v5H8zM2 16h7v5H2zM15 16h7v5h-7zM12 8v4M5.5 16v-4h13v4',
 'M8 7l-6 5 6 5M16 7l6 5-6 5M14 4l-4 16',
 'M4 5h16M4 12h9M4 19h6M14 18l3 3 5-7',
 'M2 12h5l3-8 4 16 3-8h5'
];
function overview(){
 const waves=Array.from({length:32},(_,i)=>'<path d="M0 '+(110-i*1.6)+' C130 '+(155-i*4)+' 162 '+(-98+i*6)+' 285 '+(62+i*2)+' S440 '+(120-i*6)+' 530 '+(10+i*3)+'"/>').join('');
 return '<section class="campus-hero"><div><p>ВОЗПИ-31 &nbsp; / &nbsp; 3 курс</p><h1>Прикладная информатика</h1></div><svg aria-hidden="true" viewBox="0 0 530 160" fill="none" stroke="currentColor" stroke-width="1">'+waves+'</svg></section>'+
 '<div class="campus-list">'+allSubjects().map((s,i)=>{
 const works=listedWorks(s);
 const title=s.id==='vmip'?'Информационный компас':s.id==='std'?'Разработка и стандартизация ПО и ИТ':s.id==='pe'?'Физическая культура':s.title;
 return '<a class="campus-tile" href="'+(works.length===1?works[0].route:routeFor(s))+'" title="'+esc(s.title)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[i]+'"/></svg><div><h2>'+esc(title)+'</h2><p>'+(s.id==='vmip'?'ВМИП · ':'')+nameLines(s)+'</p></div><span aria-hidden="true">→</span></a>'
 }).join('')+'</div>'+(typeof EMBEDDED==='undefined'?'<a class="tool" href="./study-downloads.html">Все отчёты Word · 45</a>':'');
}
function workMarkControls(e){
 const key=esc(workKey(e));
 return '<div class="lab-progress" aria-label="Личный статус работы"><label>Мой статус <select data-lab-progress="'+key+'">'+planLabels.map((v,i)=>'<option value="'+i+'" '+(mark(e)===i?'selected':'')+'>'+esc(v||'Не проверено')+'</option>').join('')+'</select></label>'+
 '<label class="teacher"><input type="checkbox" data-lab-teacher="'+key+'" '+(signed(e)?'checked':'')+'> Принято преподавателем (моя отметка)</label><small role="status" class="lab-progress-message"></small></div>';
}
function bindWorkMark(C,e){
 const key=workKey(e),status=C.querySelector('[data-lab-progress]'),accepted=C.querySelector('[data-lab-teacher]'),message=C.querySelector('.lab-progress-message');
 if(!status||!accepted)return;
 function put(name,value){return writeStore(name,value)}
 function feedback(ok){message.textContent=ok?'Сохранено в этом браузере':'Доступно только до закрытия страницы'}
 status.onchange=()=>{
  const flags=put('teacherMarks',{...readStore('teacherMarks',{}),[key]:accepted.checked});
  const result=put('progress',{...progress(),[key]:STAGES[+status.value]});
  feedback(flags&&result);
 };
 accepted.onchange=()=>feedback(put('teacherMarks',{...readStore('teacherMarks',{}),[key]:accepted.checked}));
}
const serverCases={
 '1':['Площадь треугольника по трём сторонам','lab-1-6','3'],
 '2':['Простые числа от 1 до 100','lab-2-5','4'],
 '3':['Синус, косинус и тангенс для семи углов','lab-3-2','5'],
 '4':['Проверка независимости глубокой копии','lab-4-8','6'],
 '5':['Калькулятор и методы объекта','lab-5-2','7'],
 '6':['Пять самых популярных языков','lab-6-4','8'],
 '8':['Статический сервер на порту 8088','node8','9'],
 '9':['Страница Express и API заявок','api','10–11'],
 '10':['Обработка HTTP-запроса через TCP','cpp10','12']
};
function defenseLink(label,path){
 if(typeof EMBEDDED!=='undefined')return '';
 return '<a class="tool" href="./delivery/server/defense/'+esc(path)+'">'+esc(label)+'</a>';
}
function serverCase(e){
 const item=e.s.id==='server'&&serverCases[e.n];if(!item)return '';
 const [name,anchor,page]=item;
 const pdf=workFiles(e).find(x=>x[1].endsWith('.pdf'));
 return '<section class="panel server-example"><h2>Горбанёв Андрей Николаевич · ЛР № '+esc(e.n)+'</h2><p>'+esc(name)+' · стр. '+page+' исходного отчёта</p>'+
 '<div class="actions">'+defenseLink(anchor.startsWith('lab-')?'Открыть задание '+anchor.split('-')[2]+' в практикуме':anchor==='api'?'Открыть страницу Express':'Открыть исходный код','labs.html#'+anchor)+(pdf&&typeof EMBEDDED==='undefined'?'<a class="tool" target="_blank" rel="noopener" href="./'+esc(pdf[1])+'">Посмотреть ЛР № '+esc(e.n)+' · PDF</a>':'')+'</div></section>';
}
function serverEvidence(n){
 const log=FILES['delivery/academic/server/http-'+n+'.txt'].content.trim().split('\n').slice(1);
 const rows=log.map(line=>{const [port,path,status,...info]=line.split(' ');return [port,path,status,info.join(' ')]});
 return '<h3>Журнал HTTP</h3><p>Сохранённые ответы сервера за 19 декабря 2026 года.</p>'+
 '<div class="http-filters" role="group" aria-label="Ответы сервера">'+['Все',...new Set(rows.map(r=>r[2]))].map((code,i)=>'<button class="tool" aria-pressed="'+(i===0)+'" data-status="'+(i?esc(code):'')+'">'+esc(code)+' · '+(i?rows.filter(r=>r[2]===code).length:rows.length)+'</button>').join('')+'</div><p id="http-help" role="status">Выберите код ответа для фильтрации записей.</p>'+
 table(['Порт','Путь','HTTP','Ответ'],rows)+(n==='9'?'<p>При создании заявки сервер возвращает 201 и адрес ресурса. GET возвращает список заявок. Данные хранятся до перезапуска сервера.</p>':'');
}
function subjectPage(s){

 const works=listedWorks(s);
 const archive=s.id==='iis'?'delivery/iis/AI_SYSTEMS_IIS.zip':s.id==='server'?'delivery/server/AI_SYSTEMS_SIT.zip':s.folder?'exports/'+s.folder+'.zip':null;
 const shared=s.id==='server'?[['Горбанёв Андрей Николаевич · полный отчёт · 13 стр. · PDF','delivery/academic/server/gorbanev-report.pdf'],['Гончаров Денис Сергеевич · сводный отчёт · Word','delivery/server/AI_SYSTEMS_SIT.docx'],['Архивная версия · C++','delivery/server/works/lab10.cpp'],['Архивная версия · HTTP','delivery/server/works/http.txt']]:s.id==='design'?[['Сводный проект · Word','delivery/academic/design/project-report.docx']]:s.id==='std'?[['Методичка и полный вариант · Word','modules/07-standards/variant-3.docx']]:[];
 if(s.id!=='db'&&archive&&Object.hasOwn(FILES,archive))shared.push([s.id==='server'?'Гончаров Денис Сергеевич · комплект с отчётом · ZIP':'Комплект предмета · ZIP',archive]);
 if(s.id==='pe')shared.push(['Справка ОФП / СМГ','docs/08-physical-education.md']);
 return actionLink('← ДГТУ','#/study','text-link')+
  '<div class="page-heading"><h1>'+esc(s.title)+'</h1><p>'+nameLines(s)+'</p></div>'+
  (REHEARSAL[s.id]?'<div class="practice-actions"><button type="button" class="tool" data-rehearse>Репетиция защиты · '+REHEARSAL[s.id].length+' '+(s.id==='server'?'вопросов':'вопроса')+'</button>'+(s.id==='server'?defenseLink('Практикум','labs.html')+defenseLink('План защиты','guide.html'):'')+'</div>':'')+
  (s.id==='pe'?'<section class="panel"><h2>Подготовка к зачёту</h2><p>Отметьте, что уже уточнили у преподавателя.</p><div class="pe-list">'+['Группа ОФП или СМГ','Нормативы','Посещаемость','Дата зачёта','Нужна ли письменная работа'].map((t,i)=>'<label><input type="checkbox" data-pe="'+i+'" '+(readStore('pe'+i,false)?'checked':'')+'> '+t+'</label>').join('')+'</div></section>':'')+
  (s.id==='pe'?'':'<p class="db-caption">'+esc(({db:'12 лабораторных · курсовая · практикум',iis:'ЛР № 1 · два дополнительных эксперимента',server:'47 заданий JavaScript · Node.js · Express · C++ · .NET',design:'5 лабораторных · 9 схем IDEF и Swim Lane',isit:'3 лабораторных · контрольная «Медпункт» · 38 файлов MySQL',std:'8 работ по варианту № 3',vmip:'Анализ текста и финансовые расчёты'})[s.id])+'</p>')+
  taskList(s)+'<div class="campus-works'+(s.id==='db'?' db-works':'')+'">'+works.map(e=>'<a href="'+e.route+'"><small>'+(/^\d/.test(e.n)?'ЛР № '+e.n:e.n==='КР1'?'КР':e.n==='Демо'?'Практикум':esc(e.n))+'</small><strong>'+esc(e.title)+'</strong><span>→</span></a>').join('')+'</div>'+
  (shared.length?(s.id==='pe'?'<div class="actions">'+documentButtons(shared)+'</div>':'<details class="panel resources"><summary>Общий архив предмета</summary><div class="actions">'+documentButtons(shared)+'</div></details>'):'');
}
function applyTheme(toggle=false){let dark=readStore('theme','light')==='dark';if(toggle){dark=!dark;writeStore('theme',dark?'dark':'light')}document.documentElement.dataset.theme=dark?'dark':'light';const button=document.getElementById('shellTheme');if(button){button.setAttribute('aria-label',dark?'Светлая тема':'Тёмная тема');button.title=button.getAttribute('aria-label');button.innerHTML=dark?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 15.1A8.5 8.5 0 0 1 8.9 4 8.5 8.5 0 1 0 20 15.1Z"/></svg>'}}
function renderStudio(){
 const C=$('#main');
 if(!subject||EXTRA.includes(subject)&&subject!=='pe')C.innerHTML=overview();
 else if(subject==='pe'){
  C.innerHTML=subjectPage(pe);
  C.querySelectorAll('[data-pe]').forEach(box=>box.onchange=()=>writeStore('pe'+box.dataset.pe,box.checked));
 }else if(tab==='labs'){C.innerHTML=subjectPage(SUBJECTS.find(s=>s.id===subject));bindRehearsal(C,subject)}
 else return false;
 bindTaskList(C);bindFiles();return true;
}
function initStudio(){
 applyTheme();const theme=document.getElementById('shellTheme');if(theme)theme.onclick=()=>applyTheme(true);
 setupFinder();
 window.addEventListener('online',updateConnection);
 window.addEventListener('offline',updateConnection);
}
function updateConnection(){
 const status=$('#connectionStatus');
 if(status)status.textContent=navigator.onLine?'SYSTEM ONLINE':'SYSTEM OFFLINE';
}

function normalizeFinder(text){return String(text??'').toLocaleLowerCase('ru').replaceAll('ё','е').replace(/лабораторная\s+работа/g,'лр').replace(/лр(?=\d)/g,'лр ').replace(/№/g,' ').replace(/\s+/g,' ').trim()}
function finderMatches(query,text){
 const words=normalizeFinder(query).split(/\s+/),haystack=normalizeFinder(text);
 return words.every(word=>/^\d+(?:\.\d+)*$/.test(word)
  ?new RegExp('(^|[^0-9])'+word.replaceAll('.','\\.')+'(?![0-9])').test(haystack)
  :haystack.includes(word));
}
function searchCatalog(query,items){
 const q=normalizeFinder(query),lab=q.match(/(?:^|\s)лр\s+(\d+(?:[.,]\d+)*)(?=\s|$)/);
 const number=lab?.[1].replace(',','.'),rest=lab?q.replace(lab[0],' ').trim():q;
 const matches=items.filter(item=>{
  if(number&&item.labNumber!==number&&!item.labNumber?.startsWith(number+'.'))return false;
  return !rest||finderMatches(rest,[item.title,item.meta,item.detail,item.alias].join(' '));
 });
 const rank=item=>(number&&item.labNumber===number?4:0)+(rest&&finderMatches(rest,item.title)?2:0);
 return matches.sort((a,b)=>rank(b)-rank(a));
}
function setupFinder(){
 const dialog=$('#finder'), input=$('#findText'), results=$('#matches');
 const normalize=normalizeFinder;
 const sections=[];
 const subjects=allSubjects().map(s=>({title:s.id==='vmip'?'Информационный компас':s.title,meta:faculty[s.id],alias:s.title+' '+s.teacher+' '+s.short,href:routeFor(s)}));
 const works=entries().filter(hasWork).map(e=>({title:workTitle(e),meta:e.s.title+' · '+faculty[e.s.id],href:e.route,detail:e.detail,labNumber:e.n,alias:[e.s.short,e.s.id==='server'?'СИТ '+serverCases[e.n]?.[0]:'',subjectInitials[SUBJECTS.indexOf(e.s)],e.s.teacher,e.s.id].join(" ")}));
 const catalog=[...subjects,...works.filter(w=>w.href!=='#/vmip/demo/0'),...SUBJECTS.flatMap(taskIndex)];
 function group(label,items){
  if(!items.length)return '';
  return '<h3>'+esc(label)+'</h3>'+items.map(item=>{
   const text='<span><b>'+esc(item.title)+'</b><small>'+esc(item.meta)+'</small></span>';
   if(item.task)return '<button data-task="'+esc(item.task)+'">'+text+'</button>';
   if(item.caseId)return '<button data-case-id="'+esc(item.caseId)+'">'+text+'</button>';
   return item.file?'<button data-download="'+esc(item.file)+'">'+text+'</button>':
                    '<a href="'+esc(item.href)+'">'+text+'</a>';
  }).join('');
 }
 function search(){
  const query=normalize(input.value);
  const available=catalog;
  const cases=[];
  if(query){
   const found=searchCatalog(query,[...cases,...available]);
   results.innerHTML=group('Найдено · '+found.length+(found.length>60?' (первые 60)':''),found.slice(0,60))||'<p class="empty">Нет совпадений. Попробуйте название предмета или номер работы.</p>';
  }else{
   const activity=activityHistory();
   const recent=activity.map(record=>works.find(w=>w.href===record?.route)).filter(Boolean).slice(0,4);
   results.innerHTML=group('Сценарии',cases.slice(0,4))+group('Недавние работы',recent)+group('Разделы',sections.slice(0,12))+group('Дисциплины',subjects);
  }
  results.scrollTop=0;
 }
 $('#globalSearch').onclick=()=>{
  input.value='';
  search();
  dialog.showModal();
  input.focus();
 };
 input.oninput=search;
 results.onclick=event=>{
  const item=event.target.closest('a,button');
  if(!item)return;
  dialog.close();
  if(item.dataset.task)openTask(item.dataset.task);
  if(item.dataset.download)dlFile(item.dataset.download);
  
 };
 dialog.addEventListener('keydown',event=>{
  if(event.isComposing)return;
  const items=[...results.querySelectorAll('a,button')];
  if(event.key==='Enter'&&event.target===input){
   event.preventDefault();
   items[0]?.click();
  }
  if(!['ArrowDown','ArrowUp'].includes(event.key)||!items.length)return;
  event.preventDefault();
  const index=items.indexOf(event.target);
  const next=event.key==='ArrowDown'?index+1:index-1;
  if(next<0||next>=items.length)input.focus();
  else items[next].focus();
 });
 document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.code==='KeyK'){
   event.preventDefault();
   if(dialog.open)dialog.close();
   else $('#globalSearch').click();
  }
 });
}


function workBrief(e){
 const goal=workGoals[e.s.id]?.[e.n];
 if(!goal)return '';
 const report=workFiles(e).find(([,path])=>path.endsWith('.docx'));
 const id=e.s.id;
 const mode=extraFor(e)?.[4]||(id==='db'&&+e.n<=8?'Модель Access':
   id==='isit'?'Результаты MySQL':
   id==='db'&&e.n!=='Демо'?'SQL · примеры запросов':
   id==='server'&&+e.n>=8?'Журнал HTTP':
   id==='design'||(id==='std'&&['1.4','3'].includes(e.n))?'Разбор проекта':'В браузере');
 return '<section class="work-brief"><div><h2>Цель работы</h2><span>'+mode+'</span></div><p>'+esc(goal)+'</p>'+
 (report?documentButtons([['Скачать Word · DOCX',report[1]]]):'')+'</section>';
}

// Search individual tasks without renumbering laboratory work or saved progress.
function taskIndex(s){
 return listedWorks(s).flatMap(e=>{
  const js=s.id==='server'&&JS_LABS.find(l=>l.n===Number(e.n));
  const sql=ACADEMIC_EXAMPLES[s.id+':'+e.n]?.examples;
  const access=s.id==='db'&&Object.keys(ACCESS_DATA.queries[e.n]||{});
  const names=js?js.tasks.map(([n,t])=>n+' · '+t):sql?sql.map((x,i)=>queryCaption(x,i,e)):access||[];
  return names.map((title,i)=>({title,meta:s.short+' · '+workTitle(e),labNumber:e.n,alias:s.id+' '+s.title,
   task:[s.id,e.i,js?'js':sql?'sql':'access',i].join('/')}))
 });
}
function openTask(key){
 const [id,labIndex,kind,index]=key.split('/');
 setRoute(id,'demo',Number(labIndex));
 const control=kind==='js'?document.querySelector('[data-exact="'+index+'"]'):document.querySelector(kind==='sql'?'#engineering-query':'#db-query');
 if(!control)return;
 if(kind==='js')control.click();
 else{
  control.selectedIndex=Number(index);
  control.dispatchEvent(new Event('change',{bubbles:true}));
  if(kind==='sql')document.querySelector('#engineering-sql').closest('details').open=true;
 }
 control.focus({preventScroll:true});
 control.scrollIntoView({block:'center'});
}
function taskList(s){
 if(!['db','server','isit'].includes(s.id))return '';
 const tasks=taskIndex(s);
 return '<details class="panel task-index"><summary>Задания и запросы · '+tasks.length+'</summary><label>Поиск внутри предмета<input type="search" placeholder="Название или номер задания"></label><p role="status"></p><div>'+tasks.map(x=>'<button type="button" class="tool" data-task="'+x.task+'"><small>'+esc(x.meta)+'</small>'+esc(x.title)+'</button>').join('')+'</div></details>';
}
function bindTaskList(root){
 const list=root.querySelector('.task-index');
 if(!list)return;
 const input=list.querySelector('input'),items=[...list.querySelectorAll('button')];
 list.onclick=event=>{const task=event.target.closest('[data-task]');if(task)openTask(task.dataset.task)};
 input.oninput=()=>{
  const q=normalizeFinder(input.value);
  for(const item of items)item.hidden=!!q&&!finderMatches(q,item.textContent);
  list.querySelector('p').textContent='Найдено заданий и запросов — '+items.filter(x=>!x.hidden).length;
 };
}
