function knowledgeStudio(container) {
 const applications = {
  db:['Модель связей, выборки и сохранение обращений','Реестр обращений','#/workspace'],
  vmip:['Проценты, капитализация и сравнение денежных потоков','Календарь вкладов','#/deposits'],
  iis:['Очистка и анализ набора обращений','Анализ данных','#/iis/demo/0'],
  isit:['Модель ролей, выдача и отзыв прав','Демонстрация прав','#/isit/demo/0'],
  design:['Функциональная декомпозиция, IDEF0 и IDEF3','Лабораторные проектирования','#/design/labs/0'],
  server:['HTTP, проверка ввода и JavaScript','Лабораторные серверных технологий','#/server/labs/0'],
  std:['Календарное планирование и критический путь','Модель календаря','#/std/demo/0'],
  pe:['Сведения о дисциплине и требования к уточнению','Академическая карточка','#/pe']
 };
 container.innerHTML=actionLink('← DGTU Intelligence','#/study','text-link')+
  '<div class="page-heading"><h1>Знания в работе</h1><p>От дисциплины и материалов к действующему инструменту.</p></div>'+
  allSubjects().map(s=>{
   const [concept,label,route]=applications[s.id]||[s.status,'Дисциплина',routeFor(s)];
   return '<section class="panel"><h2>'+esc(s.title)+'</h2><p>'+esc(concept)+'</p><div class="actions">'+
    actionLink(label,route,'text-link')+actionLink('Академическая карточка',routeFor(s),'text-link')+
    (s.id==='pe'?'':actionLink('Документы и исходники','#/'+s.id+'/code/0','text-link'))+'</div></section>';
  }).join('');
}
