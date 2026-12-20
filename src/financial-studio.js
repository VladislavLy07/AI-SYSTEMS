const financeFields = [
 ['principal','Бюджет, ₽',1000000,1,1e9,.01],
 ['years','Горизонт, полных лет',1,1,30,1],
 ['monthlyRate','Вклад с капитализацией, % годовых',12,0,100,.01],
 ['simpleRate','Вклад без капитализации, % годовых',12,0,100,.01],
 ['face','Номинал облигации, ₽',1000,1,1e9,.01],
 ['price','Цена облигации, ₽',1000,1,1e9,.01],
 ['coupon','Годовой купон, % номинала',10,0,100,.01]
];
const financeAssumptions = 'Оба вклада выдаются при погашении. Капитализация ежемесячная, простой вклад использует ACT/365 на условных 365 днях в году. Облигация куплена после купонной даты при нулевом НКД, купон ежегодный. Доступную сумму считаем на конец указанного года. Купоны и остаток бюджета не реинвестируются. Досрочная продажа, затраты и налоги исключены. Выплаты по облигации предполагают исполнение обязательств эмитентом.';

function validateFinanceCase(record, allowOriginal = true) {
 if (record?.version !== Financial.VERSION || ![undefined, 2].includes(record.formatVersion)) {
  throw new Error('Версия формата или модели не поддерживается.');
 }
 Financial.compare(record.input);
 for (const [key,,,min,max,step] of financeFields) {
  const value = record.input[key], units = value / step;
  if (value < min || value > max || Math.abs(units - Math.round(units)) > 1e-5) {
   throw new RangeError('Точность параметров не поддерживается.');
  }
 }
 if (record.formatVersion === 2) {
  if (typeof record.title !== 'string' || !record.title.trim() || record.title.length > 100 ||
      typeof record.conclusion !== 'string' || record.conclusion.length > 1500 ||
      !record.requirement || Math.round(record.requirement.amount * 100) / 100 !== record.requirement.amount) {
   throw new Error('Некорректные данные кейса.');
  }
  Financial.decision(record.input, record.requirement);
  if (record.original !== undefined) {
   if (!allowOriginal) throw new Error('Вложенный вариант недопустим.');
   validateFinanceCase(record.original, false);
  }
 }
 return record;
}

function financialStudio(container) {
 const names = ['Вклад с капитализацией','Вклад без капитализации','Облигация и денежный остаток'];
 container.innerHTML = actionLink('← Banking Intelligence','#/module-banking','text-link') +
  '<div class="page-heading"><h1>Вклад и облигация</h1><p>Сравнение на одном горизонте и бюджете</p></div>' +
  '<form class="panel" id="finance-form"><fieldset id="finance-inputs"><legend>Условия сравнения</legend>' +
  '<label>Название кейса <input name="caseTitle" maxlength="100" required value="Вклад и облигация"></label>' +
  '<div class="model-fields">' +
  financeFields.map(([key,label,value,min,max,step]) => '<label>'+label+'<input name="'+key+
   '" type="number" required min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('') +
  '</div><div class="model-fields"><label>К концу какого года нужны деньги <input name="cashYear" type="number" min="1" max="1" step="1" required value="1"></label>' +
  '<label>Минимально нужно, ₽ <input name="cashAmount" type="number" min="0" max="1000000000" step="0.01" required value="0"></label></div>' +
  '<label>Вывод автора <textarea name="conclusion" rows="2" maxlength="1500"></textarea></label></fieldset>' +
  '<div class="actions"><button class="btn" id="finance-run">Рассчитать</button><button type="button" class="tool" id="finance-save">Сохранить</button>' +
  '<button type="button" class="tool" id="finance-variant" hidden>Создать вариант</button>' +
  '<button type="button" class="tool" id="finance-original" hidden>Открыть исходный кейс</button>' +
  '<button type="button" class="tool" id="finance-export">Экспорт JSON</button>' +
  '<button type="button" class="tool" id="finance-open">Открыть файл JSON</button>' +
  '<button type="button" class="tool" id="finance-keep-file" hidden>Скачать исходный файл</button>' +
  '<input type="file" id="finance-import" accept=".json,application/json" hidden></div>' +
  '<p id="finance-status" role="status"></p></form><section class="panel" id="finance-result" aria-live="polite"></section>' +
  '<details class="panel"><summary>Формулы и допущения</summary><p>'+financeAssumptions+'</p>' +
  '<p>YTM решает уравнение цены как суммы дисконтированных выплат. Переоценка относится к моменту покупки при том же календаре.</p>' +
  actionLink('Формула капитализации · ВМИП','#/vmip/demo/0','text-link')+'</details>';

 const form = $('#finance-form'), status = $('#finance-status'), result = $('#finance-result');
 const inputs = $('#finance-inputs'), file = $('#finance-import'), keepFile = $('#finance-keep-file');
 const pct = value => value === null ? 'Н/Д' : (value * 100).toFixed(2) + ' %';
 let opened = null, original = null, rejectedFile = null;
 const updateYear = () => {form.elements.cashYear.max = form.elements.years.value || '30';};
 form.elements.years.oninput = updateYear;

 function render(record) {
  const {input,requirement} = record;
  const {bond, quantity, cash, totals, available, eligible, leaders, monthlyBreakEven} = record.result;
  const winners = names.filter((_,i) => leaders[i]);
  result.innerHTML = '<h2>'+esc(record.title)+'</h2><p>К концу '+requirement.year+'-го года нужно '+money(requirement.amount)+'</p>' +
   '<p>'+(winners.length ? 'Максимальный итог среди доступных вариантов · '+winners.join(', ') : 'Ни один вариант не покрывает нужную сумму к сроку.')+'</p>' +
   table(['Сценарий','Доступно к сроку, ₽','Условие','Итог, ₽','Доход, ₽','Годовой эквивалент'],
    totals.map((total,i) => [names[i],available[i].toFixed(2),eligible[i]?'Выполнено':'Не выполнено',
     total.toFixed(2),(total-input.principal).toFixed(2),pct((total/input.principal)**(1/input.years)-1)])) +
   '<p>Ставка вклада с капитализацией для равного итога с облигацией · '+monthlyBreakEven.toFixed(4)+' % годовых. ' +
   (monthlyBreakEven < 0 || monthlyBreakEven > 100 ? 'За пределами ставок формы. ' : '') +
   'Равенство итогов рассматривается отдельно от доступности денег к сроку.</p>' +
   '<details><summary>График итогового капитала</summary>'+names.map((name,i) =>
    '<label>'+name+' · '+money(totals[i])+' <meter min="0" max="'+Math.max(...totals)+'" value="'+totals[i]+'"></meter></label><br>').join('')+'</details>' +
   '<p>Облигаций: '+quantity+' · Денежный остаток: '+money(cash)+'</p>' +
   '<p>YTM: '+pct(bond.ytm)+' · Текущая доходность: '+pct(bond.currentYield)+
   ' · Дюрация Маколея: '+fmt(bond.duration)+' г. · Модифицированная: '+fmt(bond.modified)+'</p>' +
   '<details><summary>Календарь выплат</summary>'+table(['Год','Вклад с капитализацией, ₽','Простой вклад, ₽','Купоны и погашение позиции, ₽'],
    bond.flows.map((flow,i) => [i+1,i+1===input.years?totals[0].toFixed(2):'0.00',
     i+1===input.years?totals[1].toFixed(2):'0.00',(flow*quantity).toFixed(2)]))+'</details>' +
   '<details><summary>Стресс-тест цены облигации</summary>'+table(['Сдвиг YTM, б.п.','По дюрации','Полная переоценка'],
     bond.shocks.map(({bp,estimate,actual}) => [bp,pct(estimate),pct(actual)]))+'</details>' +
   (record.conclusion?'<h3>Вывод автора</h3><p>'+esc(record.conclusion)+'</p>':'');
 }

 function calculate() {
  updateYear();
  if (!form.reportValidity()) return;
  const input = Object.fromEntries(financeFields.map(([key]) => [key,form.elements[key].valueAsNumber]));
  const requirement = {year:form.elements.cashYear.valueAsNumber, amount:form.elements.cashAmount.valueAsNumber};
  try {
   const record = validateFinanceCase({version:Financial.VERSION, formatVersion:2, createdAt:new Date().toISOString(),
    source:'manual-hypothetical', title:form.elements.caseTitle.value.trim(), conclusion:form.elements.conclusion.value,
    assumptions:financeAssumptions, input, requirement, ...(original ? {original} : {})});
   record.result = Financial.decision(input,requirement);
   render(record);
   return record;
  } catch (error) {
   status.textContent = error.message;
  }
 }

 function open(record) {
  validateFinanceCase(record);
  const requirement = record.requirement || {year:record.input.years,amount:0};
  for (const [key] of financeFields) form.elements[key].value = record.input[key];
  updateYear();
  form.elements.cashYear.value = requirement.year;
  form.elements.cashAmount.value = requirement.amount;
  form.elements.caseTitle.value = record.title || 'Вклад и облигация';
  form.elements.conclusion.value = record.conclusion || '';
  opened = record;
  original = record.original || null;
  inputs.disabled = true;
  $('#finance-run').hidden = true;
  $('#finance-variant').hidden = false;
  $('#finance-original').hidden = !original;
  render({...record, title:form.elements.caseTitle.value, requirement, result:Financial.decision(record.input,requirement)});
 }

 form.onsubmit = event => {
  event.preventDefault();
  if (!opened && calculate()) status.textContent = '';
 };
 $('#finance-variant').onclick = () => {
  const {original: previous, ...snapshot} = opened;
  original = previous || snapshot;
  opened = null;
  inputs.disabled = false;
  $('#finance-run').hidden = false;
  $('#finance-variant').hidden = true;
  $('#finance-original').hidden = false;
  form.elements.caseTitle.value = (form.elements.caseTitle.value.slice(0,90)+' · вариант');
  status.textContent = 'Измените условия варианта и пересчитайте.';
  form.elements.caseTitle.focus();
 };
 $('#finance-original').onclick = () => {open(original);status.textContent = 'Открыт исходный кейс.';};
 $('#finance-save').onclick = () => {
  const record = opened || calculate();
  if (record) {
   const ok = writeStore('financialScenario',record);
   if (!opened) open(record);
   status.textContent = ok ? 'Сценарий сохранён в браузере.' : 'Сохранение недоступно. Экспортируйте JSON.';
  }
 };
 $('#finance-export').onclick = () => {
  const record = opened || calculate();
  if (record) download('ai-systems-finance.json',JSON.stringify(record,null,2),'application/json');
 };
 $('#finance-open').onclick = () => file.click();
 keepFile.onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(rejectedFile);
  link.download = rejectedFile.name;
  link.click();
  const url = link.href;
  setTimeout(() => URL.revokeObjectURL(url), 1000);
 };
 file.onchange = async () => {
  const selected = file.files[0];
  if (!selected) return;
  rejectedFile = null;
  keepFile.hidden = true;
  try {
   if (selected.size > 32768) throw new Error('Файл сценария слишком большой.');
   const incoming = JSON.parse(await selected.text());
   if (!form.isConnected) return;
   open(incoming);
   status.textContent = 'Сценарий открыт. Для изменения создайте вариант.';
  } catch (error) {
   rejectedFile = selected;
   keepFile.hidden = false;
   status.textContent = error instanceof SyntaxError ? 'Файл содержит некорректный JSON.' : error.message;
  } finally {file.value = '';}
 };
 try {
  const saved = readStore('financialScenario',null);
  if (saved) open(saved);
  else calculate();
 } catch (error) {status.textContent = error.message;}
}
