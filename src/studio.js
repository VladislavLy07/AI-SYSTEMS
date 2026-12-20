const menu=[['home','Главная'],['subjects','Предметы'],['audit','План сдачи']];
const EXTRA=['home','library','finance','liquidity','deposits','paper','automation','knowledge','quant','data-quality','research','brokerage','study','subjects','pe','audit','workspace','catalog','projects','docs','defense','settings','module-ai','module-business','module-banking','module-crm','module-psychometric','module-engineering','module-projects'];
const pe = {id:'pe',short:'Физическая культура',title:'Физическая культура (ОФП/СМГ)',teacher:'Преподаватель уточняется',form:'Зачёт',status:'Требования уточняются',labs:[]};
const allSubjects = ()=>[...SUBJECTS,pe];
const entries = ()=>SUBJECTS.flatMap(s=>s.labs.map(([n,title,detail],i)=>({s,i,n,title,detail,route:'#/'+s.id+'/demo/'+i})));
const actionLink=(label,route,cls='btn secondary')=>'<a class="'+cls+'" href="'+esc(route)+'">'+esc(label)+'</a>';
const groupTitle=(title,aside='')=>'<div class="group-title"><h2>'+esc(title)+'</h2>'+aside+'</div>';
const routeFor=s=>s.id==='pe'?'#/pe':'#/'+s.id+'/labs/0';
const subjectInitials=['БД','ƒx','AI','SQL','ИС','JS','QA','ФК'];

/* Approved workspace directory. All live destinations use existing internal routes. */
const aiDirectory=[
 {id:'module-ai',name:'AI Intelligence',icon:'brain',description:'Интеллектуальные информационные системы и учебные модели.',items:[['Качество данных обращений','#/data-quality','Пропуски, дубли и сравнение учебных выборок.'],['Интеллектуальные информационные системы','#/iis/labs/0','Подготовка датасета и аналитика.'],['Мои материалы','#/library','Сохранённые финансовые сценарии и недавно открытые лабораторные.']]},
 {id:'module-business',name:'Business Intelligence',icon:'chart',description:'Анализ, расчёты и моделирование бизнес-процессов.',items:[['Экономика брокерского бизнеса','#/brokerage','Приток, отток, оборот и модельная премия.'],['Экономика автоматизации','#/automation','Высвобождение времени, затраты и окупаемость.'],['Вычислительный модуль','#/vmip/demo/0','Учебный калькулятор капитализации.'],['Анализ и проектирование','#/design/labs/0','Предметная область и модели процессов.'],['Business Audit',null,'Отдельный бизнес-аудит пока не подключён.']]},
 {id:'module-banking',name:'Banking Intelligence',icon:'bank',description:'Учебные банковские продукты и операции BANKFLOW.',items:[['Календарь денег','#/liquidity','Доступная сумма к выбранной дате и сохранение сценариев.'],['TRADEFLOW · виртуальный портфель','#/paper','Покупки, продажи, ручная оценка и журнал.'],['Календарь вкладов','#/deposits','Сравнение 2–5 вариантов и доступность денег по датам.'],['Quant Lab','#/quant','Стратегия SMA, сделки и просадка на учебных данных.'],['Вклад и облигация','#/finance','Сравнение депозитов и облигации, купоны и процентный риск.'],['Банковская база данных','#/db/labs/0','Клиенты, продукты и связанные таблицы.'],['Калькулятор вклада','#/vmip/demo/0','Учебный расчёт капитализации.'],['Реестр обращений','#/workspace','Работа с синтетическими данными.']]},
 {id:'module-crm',name:'CRM Intelligence',icon:'users',description:'Учебный клиентский контур и управление обращениями.',items:[['Реестр обращений','#/workspace','Создание и изменение учебных обращений.'],['Клиентский реестр','#/db/demo/0','Поиск по синтетическим данным.']]},
 {id:'study',name:'DGTU Intelligence',icon:'cap',description:'Дисциплины, преподаватели, лабораторные работы и сдача.'},
 {id:'module-psychometric',name:'Psychometric Intelligence',icon:'psych',description:'Планируемые инструменты изучения психометрии.',items:[['Межличностные отношения',null,'Методика Лири — инструмент не подключён.'],['RIASEC',null,'Профориентация — инструмент не подключён.'],['Мотивация',null,'Мотивационный модуль пока не подключён.']]},
 {id:'module-engineering',name:'System Engineering',icon:'network',description:'Проектирование, базы данных и серверные технологии.',items:[['Знания в работе','#/knowledge','Как учебные алгоритмы используются в инструментах.'],['Проектирование ИС','#/design/labs/0','Техническое задание, IDEF0 и IDEF3.'],['Серверные технологии','#/server/labs/0','JavaScript и серверная практика.'],['Информационные системы','#/isit/labs/0','MySQL и права доступа.']]},
 {id:'module-projects',name:'Projects',icon:'folder',description:'Проекты и учебные демонстрации AI SYSTEMS.',items:[['Research Intelligence','#/research','Воспроизводимые эксперименты и границы доказательств.'],['AI SYSTEMS','#/study','Академический контур проекта.'],['BANKFLOW','#/workspace','Учебный банковский прототип.'],['Business Lab','#/automation','Экономика автоматизации и связь с рабочим реестром.']]}
];
const directoryPaths={
 brain:'M12 5a4 4 0 0 0-7-2 4 4 0 0 0-1 6 4 4 0 0 0 1 7 4 4 0 0 0 7 2V5Zm0 0a4 4 0 0 1 7-2 4 4 0 0 1 1 6 4 4 0 0 1-1 7 4 4 0 0 1-7 2M8 8v3m8-3v3',
 chart:'M3 19V9m5 10v-6m5 6V7m5 12V3M2 9l7-6 4 3 8-5',
 bank:'M3 8h18L12 3 3 8Zm2 2v7m5-7v7m4-7v7m5-7v7M3 18h18M2 21h20',
 users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-3-11a4 4 0 0 1 0 8M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
 cap:'M2 9l10-5 10 5-10 5L2 9Zm4 2v6c3 3 9 3 12 0v-6m4-2v7',
 psych:'M12 4a4 4 0 0 0-7-1 4 4 0 0 0-1 6 4 4 0 0 0 1 7 4 4 0 0 0 7 2V4Zm0 4h5l3-3m-8 7h8m-8 4h5l3 3M20 3v4m-2-2h4',
 network:'M12 7v5m-8 5v-2a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2M12 1a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM4 17a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm16 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
 folder:'M3 5h7l2 3h8a2 2 0 0 1 2 2l-2 9H4a2 2 0 0 1-2-2V7a2 2 0 0 1 1-2Zm0 7h18'
};
function directoryIcon(id){return '<svg class="directory-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+directoryPaths[id]+'"/></svg>'}
function workspaceDirectory(){
 const examples=[
  ['Календарь денег','Проверьте, хватит ли денег к нужной дате.','#/liquidity','bank'],
  ['Виртуальный портфель','Покупки, котировки и календарь выплат.','#/paper','chart'],
  ['Экономика автоматизации','Оцените затраты, эффект и окупаемость.','#/automation','network']
 ];
 return '<section class="workspace-directory"><header class="workspace-hero"><div><h1>Рабочее<br class="workspace-break"> пространство</h1>'+
  '<p>Финансовые расчёты, операционные сценарии и академические работы в одном месте.</p>'+
  '<div class="workspace-hero-actions"><button type="button" class="btn" id="workspace-search">Найти инструмент <kbd>Ctrl K</kbd></button>'+
  actionLink('Мои материалы','#/library','tool')+'</div></div>'+
  '<nav class="workspace-examples" aria-label="Готовые примеры"><h2>Готовые примеры</h2>'+
  examples.map(([title,detail,route,icon])=>'<a href="'+route+'">'+directoryIcon(icon)+'<span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></span><span class="route-arrow" aria-hidden="true"></span></a>').join('')+
  '</nav></header><section aria-labelledby="workspace-sections"><h2 class="workspace-section-heading" id="workspace-sections">Разделы</h2><div class="directory-grid">'+
  aiDirectory.map(module=>{
   const live=module.items?.filter(([,route])=>route).length;
   return '<a class="directory-entry" href="#/'+module.id+'">'+directoryIcon(module.icon)+
    '<div class="directory-entry-copy"><span>'+esc(module.name)+'</span><p>'+esc(module.description)+'</p>'+
    '<small>'+(module.items?(live?'Инструментов: '+live:'Раздел в разработке'):'8 дисциплин')+'</small></div><span class="route-arrow" aria-hidden="true"></span></a>';
  }).join('')+'</div></section><footer class="directory-footer"><span><i aria-hidden="true"></i> <span id="connectionStatus"></span></span><span>JARVIS OS · 5.0</span></footer></section>';
}
function moduleDirectory(module){
 const available=module.items.filter(([,route])=>route);
 const planned=module.items.filter(([,route])=>!route);
 const items=(entries)=>entries.map(([label,route,detail])=>route?
  '<a class="directory-item" href="'+esc(route)+'"><span><strong>'+esc(label)+'</strong><small>'+esc(detail)+'</small></span><span class="route-arrow" aria-hidden="true"></span></a>':
  '<div class="directory-item unavailable"><span><strong>'+esc(label)+'</strong><small>'+esc(detail)+'</small></span></div>').join('');
 return '<section class="module-directory">'+actionLink('← Рабочее пространство','#/home','section-back')+
  '<header class="module-intro">'+directoryIcon(module.icon)+'<div><h1>'+esc(module.name)+'</h1><p>'+esc(module.description)+'</p></div></header>'+
  (available.length?'<div class="directory-list">'+items(available)+'</div>':'<p class="panel">Рабочие инструменты пока не опубликованы.</p>')+
  (planned.length?'<details class="panel module-planned" '+(available.length?'':'open')+'><summary>В разработке · '+planned.length+'</summary>'+items(planned)+'</details>':'')+
  (module.id==='module-ai'?'<button type="button" class="tool module-search" id="workspace-search">Открыть быстрый переход</button>':'')+
  '</section>';
}
function activityHistory(){
 const value=readStore('activity',[]);
 return Array.isArray(value)?value.filter(item=>item&&typeof item.route==='string'&&typeof item.kind==='string'):[];
}
function libraryPage(){
 const activity=activityHistory();
 const recent=activity.filter(item=>item.kind==='Лабораторная');
 const known=entries();
 const records=[...new Set(recent.map(item=>item.route))].map(route=>known.find(entry=>entry.route===route)).filter(Boolean).slice(0,8);
 const scenarios=liquidityCases();
 return '<div class="page-heading"><h1>Мои материалы</h1><p>Продолжите сохранённый сценарий или недавно открытую работу.</p></div>'+
  '<div class="library-grid"><section class="panel"><h2>Финансовые сценарии</h2>'+
  (scenarios.length?scenarios.map(entry=>'<button type="button" class="library-item" data-library-case="'+esc(entry.id)+'"><strong>'+esc(entry.record.title)+'</strong><small>'+(entry.record.additionalPayments?.length
    ? 'Платежей: '+(1+entry.record.additionalPayments.length)
    : esc(entry.record.needDate.split('-').reverse().join('.'))+' · '+esc(money(entry.record.minimum)))+'</small></button>').join(''):
  '<p>Сохраните первый сценарий из календаря денег.</p>')+actionLink('Открыть календарь денег','#/liquidity','text-link')+'</section>'+
  '<section class="panel"><h2>Недавние лабораторные</h2>'+
  (records.length?records.map(entry=>'<a class="library-item" href="'+esc(entry.route)+'"><strong>'+esc(workTitle(entry))+'</strong><small>'+esc(entry.s.short)+'</small></a>').join(''):
  '<p>Открытые лабораторные появятся здесь.</p>')+actionLink('Открыть дисциплины','#/subjects','text-link')+'</section></div>';
}
function guideContext(route){
 const [id,t,n]=String(route||'#/home').replace(/^#\/?/,'').split('/');
 const m=aiDirectory.find(x=>x.id===id);
 const s=allSubjects().find(x=>x.id===id);
 if(s){
  const e=entries().find(x=>x.s.id===id&&x.i===Number(n));
  if(t==='demo'&&e){const d=description(e);return [s.short+' · '+workTitle(e),d.task+' · По реестру: '+d.result,'Перед сдачей: '+d.requirements];}
  if(t==='code')return [s.title,'Документы и исходники','Выберите файл для просмотра или скачивания.'];
  if(t==='deliver')return [s.title,'Учебный комплект ZIP',s.next];
  return [s.title,s.lead||(s.id==='std'?'8 учебных разделов · пример варианта № 3':s.status),s.teacher+' · '+s.form+(s.next?' · '+s.next:'')];
 }
 if(m)return [m.name,m.description,m.items?(m.items.some(item=>item[1])?'Откройте доступный внутренний модуль.':'Инструменты пока не подключены.'):'Выберите дисциплину или план сдачи.'];
 if(['subjects','catalog','docs'].includes(id))return ['Дисциплины','Перечень учебных предметов и преподавателей.','Выберите предмет, чтобы открыть его работы.'];
 if(['audit','settings'].includes(id))return ['План сдачи','Личные отметки выполнения и сдачи.','Статус преподавателя отмечается вручную, не является официальной оценкой.'];
 if(id==='liquidity')return ['Календарь денег','Сравнение выплат по вкладу и облигации на общую дату.','Введите потребность, сохраните вариант или откройте виртуальную покупку.'];
 if(id==='finance')return ['Вклад и облигация','Сравнение на одном бюджете и горизонте.','Задайте условия, затем сохраните или экспортируйте сценарий.'];
 if(id==='workspace'||id==='projects')return ['Реестр обращений','Учебный контур BANKFLOW с синтетическими данными.','Создайте обращение или измените его статус.'];
 return ['Рабочее пространство','Единая навигация AI SYSTEMS.','Выберите раздел; неподключённые инструменты явно помечены.'];
}
function updateGuide(route=location.hash){
 const parts=guideContext(route);
 for(const [id,value] of [['contextTitle',parts[0]],['contextText',parts[1]],['contextNext',parts[2]]]){const e=document.getElementById(id);if(e)e.textContent=value||'';}
}
function setupGuide(){
 const guide=document.getElementById('contextGuide'),main=document.getElementById('main');
 if(!guide||!main)return;
 let temporary=false;
 const reserveSpace=()=>document.documentElement.style.setProperty('--guide-height',Math.ceil(guide.getBoundingClientRect().height)+'px');
 new ResizeObserver(reserveSpace).observe(guide);
 function target(e){return e.target.closest('a[href^="#/"]')}
 function show(e){const a=target(e);if(!a)return;updateGuide(a.getAttribute('href'));if(((e.type==='pointerover'&&e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)||(e.type==='focusin'&&a.matches(':focus-visible')))&&!guide.open&&a.getBoundingClientRect().bottom<window.innerHeight*.6){guide.open=true;temporary=true;}}
 main.addEventListener('pointerover',show);main.addEventListener('focusin',show);
 main.addEventListener('pointerout',e=>{const a=target(e);if(a&&!a.contains(e.relatedTarget)){if(temporary){guide.open=false;temporary=false;}updateGuide();}});
 main.addEventListener('focusout',e=>{const a=target(e);if(a&&!a.contains(e.relatedTarget)){if(temporary){guide.open=false;temporary=false;}updateGuide();}});
 guide.querySelector('summary').addEventListener('click',()=>{temporary=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&guide.open){guide.open=false;temporary=false;}});
 window.addEventListener('hashchange',()=>{guide.open=false;temporary=false;updateGuide();});
}

function nav(){
 const active=['audit','settings'].includes(subject)?'audit':
  ['study','subjects','catalog','docs','knowledge','pe','defense'].includes(subject)||SUBJECTS.some(s=>s.id===subject)?'subjects':
  !subject||subject==='home'?'home':'';
 $('#nav').innerHTML=menu.map(([id,name])=>'<a class="rail-link" '+(id===active?'aria-current="page"':'')+' href="#/'+id+'">'+name+'</a>').join('');
 document.body.classList.toggle('directory-view',!subject||subject==='home');queueMicrotask(()=>{
  updateGuide();
  updateConnection();
  const heading=$('#main h1')?.textContent;
  document.title=heading?heading+' · AI SYSTEMS':'AI SYSTEMS';
 });
}
function logActivity(kind,label,route,file){
 const item={kind,label,route,file,time:new Date().toISOString()};
 const recent=activityHistory().filter(x=>!(x.route===route&&x.label===label));
 writeStore('activity',[item,...recent].slice(0,16));
}
function lastLab(){const r=activityHistory().find(x=>x.kind==='Лабораторная');return entries().find(e=>e.route===r?.route)||entries().find(e=>e.s.id==='std')}
function notify(message){const box=$('#toast');box.textContent=message;box.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>box.classList.remove('show'),3200)}
const planLabels=['','В работе','Готово','Сдано'];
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
function assignmentStatus(work){
 if(work?.assignment_state==='original_laboratory_file')return 'Оригинал указан в реестре';
 if(work?.assignment_state==='assignment_variant_unknown')return 'Задание известно · вариант уточняется';
 return 'Требования уточняются';
}
function assignmentArtifacts(work){
 if(!work?.artifacts?.length)return '';
 return '<div class="actions">'+work.artifacts.map(path=>
  '<button type="button" class="tool" data-file="'+esc(path)+'">'+esc(FILES[path].name)+'</button>'
 ).join('')+'</div>';
}
function workTitle(e){return (/^\d/.test(e.n)?'ЛР '+e.n+' · ':'')+e.title}
function tag(e){if(!mark(e))return '';return '<span class="work-status status-'+mark(e)+'">'+planLabels[mark(e)]+'</span>'}
function nextWork(){
 const items=entries().filter(official),recent=activityHistory().find(r=>r.kind==='Лабораторная');
 return entries().find(e=>e.route===recent?.route&&mark(e)<2)||items.find(e=>mark(e)===1)||items.find(e=>mark(e)===0)||items.find(e=>mark(e)===2);
}
function cards(){
 return '<div class="subject-grid">'+allSubjects().map((s,i)=>{
 const works=entries().filter(e=>e.s.id===s.id),known=works.filter(official).length;
 return '<a class="subject-card" href="'+routeFor(s)+'"><div class="subject-card-head"><span class="subject-icon tone-'+i+'">'+subjectInitials[i]+'</span><span class="subject-index">0'+(i+1)+'</span><span class="subject-form">'+esc(s.form)+'</span></div><div class="subject-copy"><h3>'+esc(s.title)+'</h3><div class="subject-teacher">'+esc(s.teacher).split('; ').map(x=>'<span>'+x+'</span>').join('')+'</div></div><div class="subject-card-footer"><small>'+(known?known+' · подтверждённые задания':'Требования уточняются')+'</small><strong>Открыть предмет →</strong></div></a>';
 }).join('')+'</div>';
}
function overview(){
 const works=entries().filter(official),next=nextWork(),done=works.filter(e=>mark(e)>=2),submitted=works.filter(e=>mark(e)===3);
 const pending=works.filter(e=>mark(e)<3&&e.route!==next?.route).sort((a,b)=>mark(b)-mark(a)).slice(0,2);
 return '<div class="page-heading"><small>ДГТУ · ВОЗПИ-31 · 3 курс</small><h1>Моя учёба</h1><p>Восемь дисциплин, материалы и план сдачи.</p><div class="actions">'+
 actionLink('Открыть режим защиты','#/defense','tool')+'</div></div>'+
 '<div class="home-focus"><section class="continue-panel"><small>Следующая работа</small><h2>'+esc(next?workTitle(next):'Нет следующей работы в плане')+'</h2><p>'+esc(next?next.s.title:'Новые задания появятся после уточнения требований.')+'</p>'+actionLink(next?'Продолжить работу →':'Открыть план сдачи',next?.route||'#/audit','btn')+'</section>'+
 '<section class="plan-preview"><div class="group-title"><h2>План сдачи</h2>'+actionLink('Весь план →','#/audit','text-link')+'</div><p>Выполнено <b>'+done.length+' из '+works.length+'</b> · сдано '+submitted.length+'</p>'+pending.map(e=>'<a class="list-item" href="'+e.route+'"><span><small>'+esc(e.s.short)+'</small><b>'+esc(workTitle(e))+'</b></span>'+tag(e)+'</a>').join('')+'</section></div>'+groupTitle('Предметы')+cards();
}
function workRows(items,editable=false){
 return items.map(e=>{
  const key=esc(workKey(e)),title=esc(workTitle(e));
  const tools=editable?'<select aria-label="Статус: '+title+'" data-progress="'+key+'">'+planLabels.map((v,i)=>'<option value="'+i+'" '+(mark(e)===i?'selected':'')+'>'+v+'</option>').join('')+'</select><label class="teacher"><input type="checkbox" data-teacher="'+key+'" '+(signed(e)?'checked':'')+'> Отметка преподавателя</label>':tag(e);
  return '<div class="work-row"><a class="work-description" href="'+e.route+'">'+title+(editable?'':'<small>'+esc(e.detail)+'</small><small class="assignment-status">'+esc(description(e).status)+'</small>')+'</a>'+tools+'</div>';
 }).join('');
}
function assignmentRegister(s,tasks){
 const items=assignmentRecords(s.id);
 if(!items.length)return '';
 return '<section class="panel assignment-register"><h2>Задания и источники</h2>'+
 '<p>По учебному реестру. Личные отметки о сдаче ведутся в плане сдачи.</p>'+
 items.map(work=>{
  const associated=tasks.filter(e=>assignmentFor(e)===work);
  return '<details><summary><strong>'+esc(work.title)+'</strong><small>'+esc(assignmentStatus(work))+'</small></summary>'+
   '<dl><dt>Источник по реестру</dt><dd>'+esc(work.source)+'</dd>'+
   (work.requirements_summary?'<dt>Условия по учебному аудиту</dt><dd>'+esc(work.requirements_summary)+'</dd>':'')+
   '<dt>Что подготовлено</dt><dd>'+esc(work.implementation)+'</dd>'+
   '<dt>Что проверить перед сдачей</dt><dd>'+esc(work.remaining_evidence)+'</dd></dl>'+
   assignmentArtifacts(work)+
   (associated.length?'<div class="actions">'+associated.map(e=>actionLink('Открыть · '+workTitle(e),e.route,'text-link')).join('')+'</div>':'')+
   '</details>';
 }).join('')+'</section>';
}
function subjectPage(s){
 const tasks=entries().filter(e=>e.s.id===s.id);
 return actionLink('← DGTU Intelligence','#/study','text-link')+'<div class="page-heading"><h1>'+esc(s.title)+'</h1><p>'+esc(s.teacher)+' · '+esc(s.form)+'</p><p>'+esc(s.lead||(s.id==='std'?'8 учебных разделов · пример варианта № 3':s.status))+'</p></div>'+
 (['server','iis'].includes(s.id)&&typeof EMBEDDED==='undefined'?disciplineFiles(s.id):'')+
 (s.id==='vmip'?'<section class="panel"><h2>Демонстрационная лаборатория ВМИП</h2><p>Два интерактивных эксперимента: частотный анализ текста и финансовая математика. Встроенные примеры, методика, помесячный расчёт и экспорт. Самостоятельная учебная инициатива.</p><div class="actions">' +actionLink('Открыть лабораторию','./modules/02-vmip/information-compass.html','btn')+'</div></section>':'')+
 (s.id==='db'?'<section class="panel"><h2>Практикум</h2><div class="actions">'+
 actionLink('ЛР 9–12 · схема и 16 запросов','./practicum.html#db','btn')+
 '</div></section>':'')+
 (tasks.length?'<section class="panel"><h2>Работы и практика</h2>'+workRows(tasks)+'</section>':'')+assignmentRegister(s,tasks)+
 (s.id==='server'||s.id==='iis'?'<details class="panel extra-practice"><summary>Дополнительная практика и ссылка на предмет</summary>'+subjectTools(s)+'</details>':subjectTools(s))+
 '<details class="panel resources"><summary>Учебные материалы</summary><div class="actions">'+(s.id==='pe'?'<button class="tool" data-file="docs/08-physical-education.md">Справка по ОФП / СМГ</button>':actionLink('Файлы и исходники','#/'+s.id+'/code/0')+actionLink('Комплект для сдачи','#/'+s.id+'/deliver/0'))+
 (s.id==='std'?actionLink('Вариант № 3 и отчёт Word','./kanygin.html'):'')+(['db','isit','design'].includes(s.id)?actionLink('Реестр обращений','#/workspace'):'')+'</div></details>';
}
function submissionPlan(){
 const items=entries(),required=items.filter(official),extra=items.filter(e=>!official(e));
 function groups(rows){return SUBJECTS.map(s=>{const subset=rows.filter(e=>e.s.id===s.id);return subset.length?'<section class="plan-group"><h3>'+esc(s.short)+'</h3>'+workRows(subset,true)+'</section>':''}).join('')}
 const panel='<div class="page-heading"><small>ВОЗПИ-31 · 3 курс</small><h1>План сдачи</h1><p>Сдано '+required.filter(e=>mark(e)===3).length+' из '+required.length+' известных работ. Отметки хранятся в этом браузере.</p></div>';
 return panel+'<div class="panel">'+groups(required)+'</div><details class="panel resources"><summary>Практика и требования к уточнению</summary>'+groups(extra)+'<h3>Физическая культура</h3>'+actionLink('Уточнить требования к зачёту','#/pe','text-link')+'</details>'+
 '<details class="panel resources"><summary>Данные и настройки</summary>'+settings()+'<details><summary>Прежний чек-лист и аудит источников</summary><div id="legacyAudit"></div></details></details>';
}
function bindPlan(){
 const items=new Map(entries().map(e=>[workKey(e),e]));
 const update=()=>{const works=entries().filter(official);$('#main .page-heading p').textContent='Сдано '+works.filter(e=>mark(e)===3).length+' из '+works.length+' известных работ. Отметки хранятся в этом браузере.'};
 function save(key,v){if(!writeStore(key,v))notify('Данные доступны только до закрытия страницы')}
 $('#main').onchange=ev=>{
  const el=ev.target;
  if(el.dataset.teacher)save('teacherMarks',{...readStore('teacherMarks',{}),[el.dataset.teacher]:el.checked});
  if(el.dataset.progress){const k=el.dataset.progress,e=items.get(k);save('teacherMarks',{...readStore('teacherMarks',{}),[k]:signed(e)});save('progress',{...progress(),[k]:STAGES[+el.value]});update()}
 };
 const legacy=document.createElement('div');legacy.innerHTML=audit();
 for(const selector of ['.checklist','.doc']){const part=legacy.querySelector(selector);if(part)$('#legacyAudit').append(part)}
 $('#legacyAudit').querySelectorAll('[data-check]').forEach(el=>{const key='bf-check-'+el.dataset.check;try{el.checked=localStorage.getItem(key)==='1'}catch{}el.onchange=()=>{try{localStorage.setItem(key,el.checked?'1':'0')}catch{notify('Хранилище недоступно')}}});
 $('#exportAll').onclick=()=>download('BANKFLOW-state.json',JSON.stringify(backup(),null,2),'application/json');
 $('#importAll').onchange=async ev=>{
  try{const copy=JSON.parse(await ev.target.files[0].text());
   if(copy.version===1&&copy.progress&&typeof copy.progress==='object'&&!Array.isArray(copy.progress)){
    const vals=Object.entries(copy.progress);if(!vals.every(([k,v])=>items.has(k)&&STAGES.includes(v)))throw Error('Некорректный файл прогресса');save('progress',{...progress(),...copy.progress})
   }else restore(copy);
   applyTheme();render();notify('Данные импортированы')
  }catch(err){notify(err.message)}
 };
 $('#setTheme').onclick=()=>applyTheme(true);
}
function settings(){return '<div class="actions"><button class="tool" id="exportAll">Экспорт JSON</button><label class="tool">Импорт JSON <input type="file" id="importAll" accept=".json"></label><button class="tool" id="setTheme">Переключить тему</button></div>'}
function applyTheme(toggle=false){let dark=readStore('theme','dark')==='dark';if(toggle){dark=!dark;writeStore('theme',dark?'dark':'light')}document.documentElement.dataset.theme=dark?'dark':'light';const button=document.getElementById('shellTheme');if(button){button.setAttribute('aria-label',dark?'Светлая тема':'Тёмная тема');button.title=button.getAttribute('aria-label');button.innerHTML=dark?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 15.1A8.5 8.5 0 0 1 8.9 4 8.5 8.5 0 1 0 20 15.1Z"/></svg>'}}
function backup(){
 const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(STORE)||/^bf-check-\d+$/.test(k))data[k]=localStorage.getItem(k)}
 return {application:'BANKFLOW',version:2,data};
}
function restore(copy){
 if(copy?.application!=='BANKFLOW'||copy.version!==2||!copy.data||Array.isArray(copy.data)||typeof copy.data!=='object')throw Error('Формат файла не поддерживается');
 const rows=Object.entries(copy.data),object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 for(const [key,raw] of rows){
  if(typeof raw!=='string')throw Error('Повреждена запись');
  if(/^bf-check-\d+$/.test(key)&&['0','1'].includes(raw))continue;
  if(!key.startsWith(STORE))throw Error('Неизвестный ключ');
  const k=key.slice(STORE.length),v=JSON.parse(raw);
  const safeRoute=r=>typeof r==='string'&&r.startsWith('#/');
  const valid={liquidityCases:()=>Boolean(Liquidity.validateLibrary(v)),brokerageScenario:()=>Boolean(Brokerage.scenario(v)),automationScenario:()=>Boolean(Business.evaluate(v)),paperLedger:()=>Boolean(Paper.replay(v)),depositScenario:()=>Boolean(Deposits.compare(v)),financialScenario:()=>Boolean(validateFinanceCase(v)),teacherMarks:()=>object(v)&&Object.values(v).every(x=>typeof x==="boolean"),planDurations:()=>Array.isArray(v)&&v.length===DATA.schedule.length&&v.every(x=>Number.isInteger(x)&&x>=1&&x<=365),theme:()=>['light','dark'].includes(v),collapsed:()=>typeof v==='boolean',progress:()=>object(v)&&Object.values(v).every(x=>STAGES.includes(x)),
   activity:()=>Array.isArray(v)&&v.every(x=>object(x)&&safeRoute(x.route)&&typeof x.label==='string'&&typeof x.kind==='string'),
   requests:()=>Array.isArray(v)&&v.every(x=>object(x)&&Number.isInteger(x.id)&&statuses.includes(x.status)&&['client_id','employee_id','product_id'].every(f=>Number.isInteger(x[f]))),
   experiments:()=>object(v)&&Object.values(v).every(x=>object(x)&&object(x.inputs)&&typeof x.result==='string'&&typeof x.note==='string'),
   specimens:()=>Array.isArray(v)&&v.every(x=>object(x)&&typeof x.name==='string'&&Number.isInteger(x.id))};
  if(!Object.hasOwn(valid,k)||!valid[k]())throw Error('Некорректная запись: '+k);
 }
 const before=rows.map(([k])=>[k,localStorage.getItem(k)]);try{for(const [k,v] of rows)localStorage.setItem(k,v)}catch(e){for(const [k,v] of before){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}throw e}
}
function renderStudio(){
 const C=$('#main');C.onchange=null;
 document.body.classList.toggle('defending',subject==='defense');
 if(!subject||subject==='home')C.innerHTML=workspaceDirectory();
 else if(subject==='library'){C.innerHTML=libraryPage();C.querySelectorAll('[data-library-case]').forEach(button=>button.onclick=()=>openLibraryCase(button.dataset.libraryCase));}
 else if(subject==='liquidity')liquidityStudio(C);
 else if(subject==='brokerage')brokerageStudio(C);
 else if(subject==='research')researchStudio(C);
 else if(subject==='data-quality')dataQualityStudio(C);
 else if(subject==='quant')quantStudio(C);
 else if(subject==='automation')automationStudio(C);
 else if(subject==='knowledge')knowledgeStudio(C);
 else if(subject==='paper')paperStudio(C);
 else if(subject==='deposits')depositStudio(C);
 else if(subject==='finance')financialStudio(C);
 else if(subject==='study')C.innerHTML=actionLink('← Рабочее пространство','#/home','text-link')+' · '+actionLink('Знания в работе','#/knowledge','text-link')+overview();
 else if(subject.startsWith('module-'))C.innerHTML=moduleDirectory(aiDirectory.find(m=>m.id===subject));
 else if(['subjects','catalog','docs'].includes(subject))C.innerHTML='<div class="page-heading"><h1>Предметы</h1></div>'+cards();
 else if(['settings','audit'].includes(subject)){C.innerHTML=submissionPlan();bindPlan()}
 else if(subject==='pe'){C.innerHTML=subjectPage(pe);bindSubjectTools()}
 else if(tab==='labs' && SUBJECTS.some(s=>s.id===subject)){C.innerHTML=subjectPage(SUBJECTS.find(s=>s.id===subject));bindSubjectTools()}
 else if(subject==='defense')showDefense();
 else if(['projects','workspace'].includes(subject)){workspace();C.insertAdjacentHTML('afterbegin',actionLink('← Рабочее пространство','#/home','text-link'))}
 else return false;
 const launch=C.querySelector('#workspace-search');
 if(launch) launch.onclick=()=>$('#globalSearch').click();
 bindFiles();return true;
}
function initStudio(){
 applyTheme();const theme=document.getElementById('shellTheme');if(theme)theme.onclick=()=>applyTheme(true);setupGuide();
 setupFinder();
 window.addEventListener('online',updateConnection);
 window.addEventListener('offline',updateConnection);
}
function updateConnection(){
 const status=$('#connectionStatus');
 if(status)status.textContent=navigator.onLine?'SYSTEM ONLINE':'SYSTEM OFFLINE';
}

function openLibraryCase(id){
 selectedLiquidityCase=id;
 setRoute('liquidity');
}
function setupFinder(){
 const dialog=$('#finder'), input=$('#findText'), results=$('#matches');
 const normalize=text=>text.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
 const sections=aiDirectory.map(m=>({title:m.name,meta:m.description,href:'#/'+m.id}));
 sections.push({title:'Мои материалы',meta:'Сохранённые сценарии и недавние работы',href:'#/library'});
 sections.push({title:'План сдачи',meta:'Прогресс и настройки',href:'#/audit'},
               {title:'Реестр обращений',meta:'BANKFLOW · CRM Intelligence',href:'#/workspace'});
 const subjects=allSubjects().map(s=>({title:s.title,meta:s.teacher+' · '+s.form,href:routeFor(s)}));
 const works=entries().map(e=>({title:workTitle(e),meta:e.s.title,href:e.route,detail:e.detail}));
 const files=Object.keys(FILES).map(file=>({title:FILES[file].name,meta:'Скачать · '+file,file}));
 sections.push({title:'Экономика автоматизации',meta:'BUSINESS INTELLIGENCE · окупаемость',href:'#/automation'},
               {title:'Знания в работе',meta:'DGTU · дисциплины и инструменты',href:'#/knowledge'});
 sections.push({title:'Экономика брокерского бизнеса',meta:'TRADEFLOW · приток, отток и комиссии',href:'#/brokerage'});
 sections.push({title:'Research Intelligence',meta:'Эксперименты · расчёты · проверка гипотез',href:'#/research'});
 sections.push({title:'Качество данных обращений',meta:'ИИС · полнота, дубликаты и типы',href:'#/data-quality'});
 sections.push({title:'Quant Lab · SMA',meta:'TRADEFLOW · бэктест и просадка',href:'#/quant'});
 sections.push({title:'TRADEFLOW · виртуальный портфель',meta:'PAPER TRADING · покупки, продажи и котировки',href:'#/paper'});
 sections.push({title:'Календарь денег',meta:'BANKFLOW · вклад, облигация, ликвидность',href:'#/liquidity'});
 sections.push({title:'Календарь вкладов',meta:'BANKFLOW · ACT/365 · досрочное закрытие',href:'#/deposits'});
 sections.push({title:'Вклад и облигация',meta:'BANKFLOW · TRADEFLOW · YTM · сравнение вкладов',href:'#/finance'});
 const catalog=[...sections,...subjects,...works,...files];
 function group(label,items){
  if(!items.length)return '';
  return '<h3>'+esc(label)+'</h3>'+items.map(item=>{
   const text='<span><b>'+esc(item.title)+'</b><small>'+esc(item.meta)+'</small></span>';
   if(item.caseId)return '<button data-case-id="'+esc(item.caseId)+'">'+text+'</button>';
   return item.file?'<button data-download="'+esc(item.file)+'">'+text+'</button>':
                    '<a href="'+esc(item.href)+'">'+text+'</a>';
  }).join('');
 }
 function search(){
  const query=normalize(input.value);
  const cases=liquidityCases().map(entry=>({title:entry.record.title,meta:'Сохранённый сценарий · Календарь денег',caseId:entry.id}));
  if(query){
   const words=query.split(/\s+/);
   const found=[...cases,...catalog].filter(item=>{
    const text=normalize([item.title,item.meta,item.detail].join(' '));
    return words.every(word=>text.includes(word));
   });
   found.sort((a,b)=>Number(normalize(b.title).includes(query))-Number(normalize(a.title).includes(query)));
   results.innerHTML=group('Найдено · '+found.length,found)||'<p class="empty">Нет совпадений. Попробуйте название предмета или номер работы.</p>';
  }else{
   const activity=activityHistory();
   const recent=activity.map(record=>works.find(w=>w.href===record?.route)).filter(Boolean).slice(0,4);
   results.innerHTML=group('Сценарии',cases.slice(0,4))+group('Недавние работы',recent)+group('Разделы',sections)+group('Дисциплины',subjects);
  }
  results.scrollTop=0;
 }
 $('#globalSearch').onclick=()=>{
  $('#contextGuide').open=false;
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
  if(item.dataset.download)dlFile(item.dataset.download);
  if(item.dataset.caseId)openLibraryCase(item.dataset.caseId);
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

// Extra journal topics are practice aids, never graded assignments.
const serverExample = `#:sdk Microsoft.NET.Sdk.Web
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using System.Xml.Linq;

var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/requests", (string? status) =>
{
    var rows = new[] { (Id: 101, Status: "open"), (Id: 102, Status: "closed"),
                       (Id: 103, Status: "open") };
    var xml = new XElement("requests");
    foreach (var row in rows)
        if (status == null || status == row.Status)
            xml.Add(new XElement("request", new XAttribute("id", row.Id),
                                  new XAttribute("status", row.Status)));
    return Results.Text(xml.ToString(), "application/xml");
});
app.Run("http://127.0.0.1:5080");
`;
const prologExample = `PREDICATES
    nondeterm ticket(integer, symbol, symbol)
    nondeterm pending(integer)
CLAUSES
    ticket(101, open, high).
    ticket(102, closed, high).
    ticket(103, open, normal).
    pending(Id) :- ticket(Id, open, high).
GOAL
    pending(Id), write(Id), nl, fail.
`;

function subjectTools(s) {
 const url = new URL(routeFor(s), location.href);
 url.search = '';
 const share = location.protocol === 'file:' ? '' :
   '<div class="actions"><button class="tool" data-share-subject>Скопировать ссылку на предмет</button>'+
   '<input readonly hidden aria-label="Прямая ссылка" style="max-width:100%" value="'+esc(url.href)+'"></div>';
 const server = s.id === 'server';
 if (!server && s.id !== 'iis') return share;
 const code = server ? serverExample : prologExample;
 const filename = server ? 'Requests.cs' : 'Tickets.pro';
 const title = server ? 'ASP.NET Core и XML' : 'Правила Турбо-Пролога';
 return share + '<section class="panel" data-topic><h2>'+title+'</h2>'+
 '<p>Дополнительная практика по темам журнала · учебные данные</p>'+
 (server ? '<p>Отфильтруйте обращения и откройте XML-ответ. В браузере работает модель сервиса на JavaScript.</p>'+
 '<label>Статус <select data-query><option value="">Все</option><option value="open">Открытые</option><option value="closed">Закрытые</option></select></label>' :
 '<p>Найдите открытые обращения с высоким приоритетом. Измените приоритет в правиле и сравните результат поиска с возвратом.</p>'+
 '<label>Приоритет <select data-query><option value="high">Высокий</option><option value="normal">Обычный</option><option value="_">Любой</option></select></label>')+
 '<pre style="white-space:pre-wrap;overflow-wrap:anywhere" aria-live="polite" data-result></pre>'+
 '<details><summary>Исходный код и запуск</summary><p>'+
 (server ? 'Сохраните файл в пустую папку. В .NET 10 SDK выполните dotnet run --file Requests.cs и откройте http://127.0.0.1:5080/requests?status=open. Сравните ID с моделью.' :
 'Откройте файл в Turbo Prolog. Цель перебирает решения через fail, поэтому после вывода всех ID поиск завершится неуспехом. В браузере показана пошаговая модель, а не выполнение .pro.')+
 '</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code data-source>'+esc(code)+'</code></pre>'+
 '<a class="btn secondary" data-source-download download="'+filename+'">Скачать '+filename+'</a></details></section>';
}

function updateTopic(panel) {
 const value = panel.querySelector('[data-query]').value;
 const rows = [[101,'open','high'],[102,'closed','high'],[103,'open','normal']];
 const server = subject === 'server';
 let code, result;
 if (server) {
   const path = '/requests'+(value ? '?status='+value : '');
   const xml = rows.filter(([,status])=>!value || status===value)
     .map(([id,status])=>'  <request id="'+id+'" status="'+status+'" />');
   result = ['GET '+path,'<requests>',...xml,'</requests>'].join('\n');
   code = serverExample;
 } else {
   const matches = [];
   const trace = rows.map(([id,status,priority])=>{
     const why = status !== 'open' ? 'закрыто' :
       value !== '_' && priority !== value ? 'другой приоритет' : '';
     if (!why) matches.push(id);
     return id+' · '+status+' · '+priority+' → '+(why || 'подходит');
   });
   code = prologExample.replace('ticket(Id, open, high)', 'ticket(Id, open, '+value+')');
   result = [...trace,'Ответ: '+matches.join(', ')].join('\n');
 }
 panel.querySelector('[data-result]').textContent = result;
 panel.querySelector('[data-source]').textContent = code;
 panel.querySelector('[data-source-download]').href = 'data:text/plain;charset=utf-8,'+encodeURIComponent(code);
}

function bindSubjectTools() {
 const main = document.getElementById('main');
 const share = main.querySelector('[data-share-subject]');
 if (share) share.onclick = async () => {
   const input = share.nextElementSibling;
   try { await navigator.clipboard.writeText(input.value); notify('Ссылка на предмет скопирована'); }
   catch { input.hidden=false; input.select(); notify('Скопируйте выделенную ссылку'); }
 };
 const panel = main.querySelector('[data-topic]');
 if (panel) {
   panel.querySelector('[data-query]').onchange=()=>updateTopic(panel);
   updateTopic(panel);
 }
}


function disciplineFiles(id){
 const dir='./delivery/'+id+'/';
 const sit=id==='server';
 const zipName='Ливенко_ВВ_ВОЗПИ-31_'+(sit?'Серверные_интернет_технологии':'Интеллектуальные_ИС')+'.zip';
 return '<div class="actions">'+(sit?actionLink('Защита · Горбанев А. Н.','./delivery/server/defense/labs.html','btn'):'')+actionLink(sit?'Практикум · Гончаров':'ЛР 1 · код и результаты',dir+(sit?'labs.html':'results.html'),'btn')+
 ['PDF','DOCX','ZIP'].map(ext=>'<a class="btn secondary" download="'+(ext==='ZIP'?zipName:'')+'" href="'+dir+'AI_SYSTEMS_'+(sit?'SIT':'IIS')+'.'+ext.toLowerCase()+'">'+(sit?'Гончаров · ':'')+(ext==='ZIP'?'Весь комплект':'Отчёт')+' · '+ext+'</a>').join('')+
 (sit?actionLink('Практикум JS','./practicum.html#server')+actionLink('Запуск серверов','./practicum.html#node'):'')+'</div>';
}
