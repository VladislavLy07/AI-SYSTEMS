function knowledgeStudio(container) {
 const applications = {
  db:['Модель связей, выборки и сохранение обращений','Реестр обращений','#/workspace'],
  vmip:['Проценты, капитализация и сравнение денежных потоков','Календарь вкладов','#/deposits'],
  iis:['Очистка и анализ набора обращений','Анализ данных','#/iis/demo/0'],
  isit:['Модель ролей, выдача и отзыв прав','Демонстрация прав','#/isit/demo/0'],
  design:['Функциональная декомпозиция, IDEF0 и IDEF3','Лабораторные проектирования','#/design/labs/0'],
  server:['HTTP, проверка ввода и JavaScript','Лабораторные серверных технологий','#/server/labs/0'],
  std:['Календарное планирование и критический путь','Модель календаря','#/std/demo/0'],
  pe:['Сведения о дисциплине и требования к уточнению','Открыть дисциплину','#/pe']
 };
 container.innerHTML=actionLink('← DGTU Intelligence','#/study','text-link')+
  '<div class="page-heading"><h1>Знания в работе</h1><p>От дисциплины и материалов к действующему инструменту.</p></div>'+
  allSubjects().map(s=>{
   const [concept,label,route]=applications[s.id]||[s.status,'Дисциплина',routeFor(s)];
   return '<section class="panel"><h2>'+esc(s.title)+'</h2><p>'+esc(concept)+'</p><div class="actions">'+
    actionLink(label,route,'text-link')+(route===routeFor(s)?'':actionLink('Академическая карточка',routeFor(s),'text-link'))+
    (s.id==='pe'?'':actionLink('Документы и исходники','#/'+s.id+'/code/0','text-link'))+'</div></section>';
  }).join('');
}

function researchStudio(container) {
 const experiments = [
  ['CF-V5-01','Вклад или облигация','Порог ликвидности может поменять выбор при одном бюджете и горизонте.','#/finance','Расчёт и стресс-тест','Проверен численный сценарий. Пользовательский пилот открыт.'],
  ['DC-V5-01','Календарная конвенция','Високосный день и неполный месяц влияют на начисление.','#/deposits','Календарь вкладов','ACT/365 и досрочное закрытие покрыты контрольными примерами.'],
  ['DQ-V5-01','Повторяемость очистки','Сравнение фиксированных наборов отделяет доказательства очистки от операций CRM.','#/data-quality','Аудит выборок','Число строк пересчитывается из снимков приложения.'],
  ['QT-V5-01','Порядок сигнала и исполнения','Решение на одной цене исполняется на следующем наблюдении.','#/quant','Запустить SMA','Порядок наблюдений подтверждён тестом. Будущая доходность из примера не следует.']
 ];
 container.innerHTML=actionLink('← Projects','#/module-projects','text-link')+
  '<div class="page-heading"><h1>Research Intelligence</h1><p>Откройте расчёт, измените допущения и проверьте результат.</p></div>'+
  experiments.map(([id,title,question,route,label,evidence])=>'<section class="panel"><h2>'+esc(title)+'</h2><p>'+esc(question)+'</p><p class="muted">'+esc(id)+' · '+esc(evidence)+'</p>'+actionLink(label,route,'text-link')+'</section>').join('');
}
