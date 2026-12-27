const menu=[['study','ДГТУ'],['module-banking','Банкинг'],['module-brokerage','Брокерка'],['workspace-directory','Модули']];
const EXTRA=['home','workspace-directory','pilot','library','finance','liquidity','deposits','paper','automation','knowledge','quant','data-quality','research','brokerage','study','subjects','pe','audit','workspace','catalog','projects','docs','defense','settings','module-brokerage','module-ai','module-business','module-banking','module-crm','module-psychometric','module-engineering','module-projects'];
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
 {id:'module-banking',name:'Банкинг',icon:'bank',description:'Банковские расчёты и операции.',items:[['Вклады','#/deposits','Условия, даты и доход.'],['Вклад и облигация','#/finance','Сравнение дохода и риска.'],['Календарь денег','#/liquidity','Поступления и обязательные платежи по датам.']]},
 {id:'module-brokerage',name:'Брокерка',icon:'chart',description:'Учебные инструменты брокера.',items:[['Экономика брокерского бизнеса','#/brokerage','Приток, отток, тарифы и премия.'],['Виртуальный портфель','#/paper','Операции и история учебного счёта.'],['Quant Lab','#/quant','Проверка торговой стратегии на учебных данных.']]},
 {id:'module-crm',name:'CRM Intelligence',icon:'users',description:'Учебный клиентский контур и управление обращениями.',items:[['Реестр обращений','#/workspace','Создание и изменение учебных обращений.'],['Клиентский реестр','#/db/demo/0','Поиск по синтетическим данным.']]},
 {id:'study',name:'ДГТУ',icon:'cap',description:'Предметы, лабораторные и файлы.'},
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
 return '<section class="workspace-directory"><div class="page-heading"><h1>AI SYSTEMS</h1></div><div class="directory-grid core-directory">'+
  aiDirectory.map(section=>'<a class="directory-entry" href="#/'+section.id+'">'+directoryIcon(section.icon)+
   '<div class="directory-entry-copy"><span>'+esc(section.name)+'</span><p>'+esc(section.description)+'</p></div>'+
   '<span class="route-arrow" aria-hidden="true"></span></a>').join('')+
  '</div><footer class="directory-footer"><span id="connectionStatus" hidden></span><button type="button" class="tool" data-file="docs/HQV.txt">Скачать HQV</button></footer></section>';
}
function moduleDirectory(module){
 const available=module.items.filter(([,route])=>route);
 const planned=module.items.filter(([,route])=>!route);
 const items=(entries)=>entries.map(([label,route,detail])=>route?
  '<a class="directory-item" href="'+esc(route)+'"><span><strong>'+esc(label)+'</strong><small>'+esc(detail)+'</small></span><span class="route-arrow" aria-hidden="true"></span></a>':
  '<div class="directory-item unavailable"><span><strong>'+esc(label)+'</strong><small>'+esc(detail)+'</small></span></div>').join('');
 return '<section class="module-directory">'+actionLink('← Все модули','#/workspace-directory','section-back')+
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
function academicRoute(){
 return !subject||['home','study','subjects','catalog','docs','pilot','audit','defense','settings'].includes(subject)||
  allSubjects().some(item=>item.id===subject);
}
function nav(){
 const active=academicRoute()?'study':
  ['module-banking','finance','liquidity','deposits'].includes(subject)?'module-banking':
  ['module-brokerage','paper','quant','brokerage'].includes(subject)?'module-brokerage':'workspace-directory';
 $('#nav').innerHTML=menu.map(([id,name])=>'<a class="rail-link" '+(id===active?'aria-current="page"':'')+' href="#/'+id+'">'+name+'</a>').join('');
 document.body.classList.toggle('directory-view',subject==='workspace-directory');queueMicrotask(()=>{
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
function listedWorks(s){
 return entries().filter(e=>e.s.id===s.id&&workFiles(e).length);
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
 const files=workFiles(e),report=files.filter(f=>f[1].endsWith('.docx')),materials=files.filter(f=>!f[1].endsWith('.docx')&&!(e.s.id==='server'&&f[1].endsWith('.pdf')));
 return '<section class="panel work-downloads" tabindex="-1"><h2>Отчёт и материалы: '+esc(workTitle(e))+'</h2>'+
 (e.s.id==='server'?'<div class="actions">'+documentButtons(files.filter(f=>f[1].endsWith('.pdf')))+'</div>':'')+
 (report.length?'<div class="lab-report"><strong>Отдельный отчёт этой работы</strong><div class="actions">'+documentButtons(report)+'</div><p class="muted">Готовый документ исходного выполнения. Изменения в расчёте на странице не переписывают этот отчёт.</p></div>':'<p class="muted">Отдельный отчёт Word пока отсутствует.</p>')+
 (materials.length?'<h3>Исходники и дополнительные материалы</h3><div class="actions">'+documentButtons(materials)+'</div>':'')+'</section>';
}
function cards(){
 return '<div class="subject-grid">'+allSubjects().map((s,i)=>
  '<a class="subject-card compact-subject" href="'+routeFor(s)+'">'+
  '<span class="subject-icon tone-'+i+'" aria-hidden="true">'+subjectInitials[i]+'</span>'+
  '<div class="subject-copy"><h3>'+esc(s.title)+'</h3><span class="subject-teacher">'+
  esc(s.id==='pe'?'Справка · '+s.form:s.teacher+' · '+s.form)+'</span></div></a>'
 ).join('')+'</div>';
}
function overview(){
 const known=entries().filter(official),done=known.filter(e=>signed(e)).length;
 const recent=activityHistory().find(a=>a.kind==='Лабораторная'&&entries().some(e=>e.route===a.route));
 const last=recent&&entries().find(e=>e.route===recent.route);
 return '<div class="page-heading"><h1>ДГТУ</h1><p>Учебная рабочая область: восемь дисциплин, демонстрации, отчёты и личный контроль сдачи.</p></div>'+
  '<div class="study-dashboard"><section class="study-quick panel"><h2>План сдачи</h2><p><strong>'+done+' из '+known.length+'</strong> известных работ отмечены как принятые преподавателем. Отметки личные.</p>'+
  actionLink('Открыть план','#/audit','tool')+' '+actionLink('Режим защиты','#/defense','tool')+'</section>'+
  '<section class="study-quick panel"><h2>'+ (last?'Продолжить работу':'Мои материалы')+'</h2>'+
  (last?'<p>'+esc(last.s.short)+' — '+esc(workTitle(last))+'</p>'+actionLink('Продолжить',last.route,'tool'):'<p>Недавние лабораторные и сохранённые сценарии.</p>')+
  ' '+actionLink('Мои материалы','#/library','tool')+'</section></div>'+cards()+
  '<p class="academic-guide"><button type="button" class="tool" data-file="docs/HQV.txt">Скачать HQV</button></p>';
}
function pilotPage(){
 return '<section class="page-heading"><h1>AI SYSTEMS на iPhone</h1>'+
  '<p>Откройте нужный раздел или добавьте сайт на экран «Домой» через меню «Поделиться» в Safari.</p></section>'+
  '<nav class="directory-list" aria-label="Быстрый старт">'+
  actionLink('Предметы ДГТУ','#/study','directory-item')+
  '</nav><div class="actions pilot-actions"><button type="button" class="tool" data-file="docs/HQV.txt">Скачать HQV</button></div>';
}
function workRows(items,editable=false){
 return items.map(e=>{
  const key=esc(workKey(e)),title=esc(workTitle(e));
  const tools=editable?'<select aria-label="Статус: '+title+'" data-progress="'+key+'">'+planLabels.map((v,i)=>'<option value="'+i+'" '+(mark(e)===i?'selected':'')+'>'+v+'</option>').join('')+'</select><label class="teacher"><input type="checkbox" data-teacher="'+key+'" '+(signed(e)?'checked':'')+'> Отметка преподавателя</label>':'';
  return '<div class="work-row"><a class="work-description" href="'+e.route+'">'+title+(editable?'':'<small>'+esc(e.detail)+'</small>')+'</a>'+tools+'</div>';
 }).join('');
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
function serverIntro(){
 return '<section class="panel server-intro"><h2>А. Н. Горбанёв · материалы для защиты</h2>'+
 '<p>В ЛР № 1–6 можно запустить 45 основных упражнений и два дополнительных. Для № 8–10 доступны исходники и протоколы 25 HTTP-проверок от 19 декабря 2026 года.</p>'+
 '<div class="actions">'+defenseLink('Открыть практикум','labs.html')+defenseLink('25 вопросов и сценарий защиты','guide.html')+defenseLink('Результаты испытаний','labs.html#docs')+(typeof EMBEDDED==='undefined'?'<a class="tool" href="./delivery/academic/server/gorbanev-report.pdf" target="_blank" rel="noopener">Открыть полный отчёт · 13 стр.</a>':'')+'</div>'+
 '<p class="muted">В отчёте нет отдельного условия № 7. Работы № 8 и 10 подготовлены по учебным примерам.</p></section>';
}
function serverCase(e){
 const item=e.s.id==='server'&&serverCases[e.n];if(!item)return '';
 const [name,anchor,page]=item;
 const pdf=workFiles(e).find(x=>x[1].endsWith('.pdf'));
 return '<section class="panel server-example"><h2>А. Н. Горбанёв · ЛР № '+esc(e.n)+'</h2><p>'+esc(name)+' · стр. '+page+' исходного отчёта</p>'+
 '<div class="actions">'+defenseLink(anchor.startsWith('lab-')?'Открыть задание '+anchor.split('-')[2]+' в практикуме':anchor==='api'?'Открыть страницу Express':'Открыть исходный код','labs.html#'+anchor)+(pdf&&typeof EMBEDDED==='undefined'?'<a class="tool" target="_blank" rel="noopener" href="./'+esc(pdf[1])+'">Посмотреть ЛР № '+esc(e.n)+' · PDF</a>':'')+'</div></section>';
}
function serverEvidence(n){
 const log=FILES['delivery/academic/server/http-'+n+'.txt'].content.trim().split('\n').slice(1);
 const rows=log.map(line=>{const [port,path,status,...info]=line.split(' ');return [port,path,status,info.join(' ')]});
 return '<h3>ЛР № '+esc(n)+' · сохранённые результаты HTTP</h3><p>Испытания от 19 декабря 2026 года. Число проверок — '+rows.length+'. Ответы 4xx показывают реакцию на ошибочные запросы.</p>'+
 table(['Порт','Путь','HTTP','Ответ'],rows)+(n==='9'?'<p>При создании заявки сервер возвращает 201 и адрес ресурса. GET возвращает список заявок. Данные хранятся до перезапуска сервера.</p>':'');
}
function subjectPage(s){

 const works=listedWorks(s),missing=entries().filter(e=>e.s.id===s.id&&!works.some(w=>w.i===e.i));
 const archive=s.id==='server'?'delivery/server/AI_SYSTEMS_SIT.zip':s.folder?'exports/'+s.folder+'.zip':null;
 const shared=s.id==='server'?[['А. Н. Горбанёв · полный отчёт · 13 стр. · PDF','delivery/academic/server/gorbanev-report.pdf'],['Д. С. Гончаров · сводный отчёт · Word','delivery/server/AI_SYSTEMS_SIT.docx'],['Архивная версия · C++','delivery/server/works/lab10.cpp'],['Архивная версия · HTTP','delivery/server/works/http.txt']]:s.id==='design'?[['Сводный проект · Word','delivery/academic/design/project-report.docx']]:s.id==='std'?[['Методичка и полный вариант · Word','modules/07-standards/variant-3.docx']]:[];
 if(archive&&Object.hasOwn(FILES,archive))shared.push([s.id==='server'?'Комплект с отчётом Д. С. Гончарову · ZIP':'Комплект предмета · ZIP',archive]);
 if(s.id==='pe')shared.push(['Справка ОФП / СМГ','docs/08-physical-education.md']);
 return actionLink('← ДГТУ','#/study','text-link')+
  '<div class="page-heading"><h1>'+esc(s.title)+'</h1><p>'+esc(s.id==='pe'?s.form:s.teacher)+'</p></div>'+
  (s.id==='pe'?'<section class="panel"><h2>Подготовка к зачёту</h2>'+FILES['docs/08-physical-education.md'].content.trim().split('\n\n').slice(1).map(t=>'<p>'+esc(t)+'</p>').join('')+'</section>':'')+
  (s.id==='server'?serverIntro():'')+
  (works.length?'<ul class="course-works">'+works.map(e=>'<li>'+
   actionLink(workTitle(e),e.route,'work-description')+'<small>'+esc(e.detail)+'</small><small class="course-status">'+esc(signed(e)?'Принято (личная отметка)':planLabels[mark(e)]||'Не проверено')+'</small></li>').join('')+'</ul>':'')+
  (missing.length?'<details class="panel resources"><summary>Работы и требования к уточнению ('+missing.length+')</summary><ul class="course-works">'+missing.map(e=>'<li>'+actionLink(workTitle(e),e.route,'work-description')+'<small>'+esc(e.detail)+'</small></li>').join('')+'</ul></details>':'')+
  (shared.length?(s.id==='pe'?'<div class="actions">'+documentButtons(shared)+'</div>':'<details class="panel resources"><summary>Общий архив предмета</summary><div class="actions">'+documentButtons(shared)+'</div></details>'):'');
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
 const data=Object.create(null);let storageReadable=true;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.startsWith(STORE)||/^bf-check-\d+$/.test(k)))data[k]=localStorage.getItem(k)}}catch{storageReadable=false}
 for(const [key,value] of Object.entries(volatileStore))if(!storageReadable||pendingWrites.has(key))data[STORE+key]=JSON.stringify(value);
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
 const before=rows.map(([k])=>[k,localStorage.getItem(k)]);try{for(const [k,v] of rows)localStorage.setItem(k,v)}catch(e){for(const [k,v] of before){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}}throw e}
 for(const [k,v] of rows)if(k.startsWith(STORE)){const key=k.slice(STORE.length);volatileStore[key]=JSON.parse(v);pendingWrites.delete(key)}
}
function renderStudio(){
 const C=$('#main');C.onchange=null;
 document.body.classList.toggle('defending',subject==='defense');
 if(!subject||subject==='home'||subject==='study')C.innerHTML=overview();
 else if(subject==='workspace-directory')C.innerHTML=workspaceDirectory();
 else if(subject==='pilot')C.innerHTML=pilotPage();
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
 else if(subject.startsWith('module-'))C.innerHTML=moduleDirectory(aiDirectory.find(m=>m.id===subject));
 else if(['subjects','catalog','docs'].includes(subject))C.innerHTML='<div class="page-heading"><h1>Предметы</h1></div>'+cards();
 else if(['settings','audit'].includes(subject)){C.innerHTML=submissionPlan();bindPlan()}
 else if(subject==='pe'){C.innerHTML=subjectPage(pe);bindSubjectTools()}
 else if(tab==='labs' && SUBJECTS.some(s=>s.id===subject)){C.innerHTML=subjectPage(SUBJECTS.find(s=>s.id===subject));bindSubjectTools()}
 else if(subject==='defense')showDefense();
 else if(['projects','workspace'].includes(subject)){workspace();C.insertAdjacentHTML('afterbegin',actionLink('← Все модули','#/workspace-directory','text-link'))}
 else return false;
 const launch=C.querySelector('#workspace-search');
 if(launch) launch.onclick=()=>$('#globalSearch').click();
 bindFiles();return true;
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

function openLibraryCase(id){
 selectedLiquidityCase=id;
 setRoute('liquidity');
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
 const sections=aiDirectory.map(m=>({title:m.name,meta:m.description,href:'#/'+m.id}));
 sections.push({title:'Горбанёв А. Н. · практикум и отчёты',meta:'СИТ · Серверные интернет-технологии',href:'#/server/labs/0'});
 sections.push({title:'Все модули AI SYSTEMS',meta:'Рабочие разделы системы',href:'#/workspace-directory'},{title:'План сдачи',meta:'Личные статусы и резервная копия данных',href:'#/audit'},{title:'Режим защиты',meta:'Презентация лабораторной',href:'#/defense'});
 for(const module of aiDirectory)for(const item of module.items||[]){const [title,href,meta]=item;if(href)sections.push({title,meta,href})}
 sections.push({title:'Пилот для iPhone',meta:'Быстрый старт и HQV',href:'#/pilot'});
 sections.push({title:'Мои материалы',meta:'Сохранённые сценарии и недавние работы',href:'#/library'});
 const subjects=allSubjects().map(s=>({title:s.title,meta:s.id==='pe'?'Справка · '+s.form:s.teacher+' · '+s.form,href:routeFor(s)}));
 const works=entries().map(e=>({title:workTitle(e),meta:e.s.title,href:e.route,detail:e.detail,labNumber:e.n,alias:[e.s.short,e.s.id==='server'?'СИТ '+serverCases[e.n]?.[0]:'',subjectInitials[SUBJECTS.indexOf(e.s)],e.s.teacher,e.s.id].join(" ")}));
 const files=Object.keys(FILES).filter(file=>file.startsWith('modules/')||file.startsWith('delivery/')||file.startsWith('exports/')).map(file=>({title:FILES[file].name,meta:'Скачать · '+file,file}));

 sections.push({title:'Экономика брокерского бизнеса',meta:'TRADEFLOW · приток, отток и комиссии',href:'#/brokerage'});
 sections.push({title:'Качество данных обращений',meta:'ИИС · полнота, дубликаты и типы',href:'#/data-quality'});
 sections.push({title:'Quant Lab · SMA',meta:'TRADEFLOW · бэктест и просадка',href:'#/quant'});
 sections.push({title:'TRADEFLOW · виртуальный портфель',meta:'PAPER TRADING · покупки, продажи и котировки',href:'#/paper'});
 sections.push({title:'Календарь денег',meta:'BANKFLOW · вклад, облигация, ликвидность',href:'#/liquidity'});
 sections.push({title:'Календарь вкладов',meta:'BANKFLOW · ACT/365 · досрочное закрытие',href:'#/deposits'});
 sections.push({title:'Вклад и облигация',meta:'BANKFLOW · TRADEFLOW · YTM · сравнение вкладов',href:'#/finance'});
 const catalog=[...new Map([...sections,...subjects,...works,...files].map(item=>[(item.href||item.file)+'|'+item.title,item])).values()];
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
  const available=catalog;
  const cases=liquidityCases().map(entry=>({title:entry.record.title,meta:'Сохранённый сценарий · Календарь денег',caseId:entry.id}));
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
