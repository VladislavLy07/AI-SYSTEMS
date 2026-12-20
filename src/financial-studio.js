function financialStudio(container) {
 const fields = [
  ['principal','Бюджет, ₽',1000000,1,1e9,.01],
  ['years','Горизонт, полных лет',1,1,30,1],
  ['monthlyRate','Вклад с капитализацией, % годовых',12,0,100,.01],
  ['simpleRate','Вклад без капитализации, % годовых',12,0,100,.01],
  ['face','Номинал облигации, ₽',1000,1,1e9,.01],
  ['price','Цена облигации, ₽',1000,1,1e9,.01],
  ['coupon','Годовой купон, % номинала',10,0,100,.01]
 ];
 container.innerHTML = actionLink('← Banking Intelligence','#/module-banking','text-link') +
  '<div class="page-heading"><h1>Вклад и облигация</h1><p>Сравнение на одном горизонте и бюджете</p></div>' +
  '<form class="panel" id="finance-form"><div class="model-fields">' +
  fields.map(([key,label,value,min,max,step]) => '<label>'+label+'<input name="'+key+
   '" type="number" required min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('') +
  '</div><div class="actions"><button class="btn">Рассчитать</button><button type="button" class="tool" id="finance-save">Сохранить</button>'+
  '<button type="button" class="tool" id="finance-export">Экспорт JSON</button>' +
  '<button type="button" class="tool" id="finance-open">Открыть файл JSON</button>' +
  '<input type="file" id="finance-import" accept=".json,application/json" hidden></div>' +
  '<p id="finance-status" role="status"></p></form><section class="panel" id="finance-result" aria-live="polite"></section>' +
  '<details class="panel"><summary>Формулы и допущения</summary><p>Капитализация ежемесячная по номинальной ставке. ' +
  'Простой вклад использует ACT/365 на условных 365 × число лет днях. Облигация куплена сразу после купонной даты ' +
  'с нулевым НКД, ежегодным купоном и погашением в конце срока. Остаток бюджета и купоны лежат без процентов. ' +
  'Суммы до комиссий, налогов и инфляции. Результат облигации предполагает исполнение обязательств эмитентом.</p>' +
  '<p>YTM решает уравнение цены как суммы дисконтированных выплат. Переоценка относится к моменту покупки при том же календаре.</p>' +
  actionLink('Формула капитализации · ВМИП','#/vmip/demo/0','text-link')+'</details>';

 const form = $('#finance-form'), status = $('#finance-status'), result = $('#finance-result');
 const file = $('#finance-import');
 const pct = value => value === null ? 'Н/Д' : (value * 100).toFixed(2) + ' %';
 function calculate() {
  if (!form.reportValidity()) return;
  const input = Object.fromEntries(fields.map(([key]) => [key,form.elements[key].valueAsNumber]));
  const comparison = Financial.compare(input);
  const {bond, quantity, cash, totals} = comparison;
  const names = ['Вклад с капитализацией','Вклад без капитализации','Облигация и денежный остаток'];
  result.innerHTML = '<h2>Сравнение</h2>' + table(['Сценарий','Итог, ₽','Доход, ₽','Годовой эквивалент'],
   totals.map((total, i) => [names[i],total.toFixed(2),(total - input.principal).toFixed(2),
    pct((total / input.principal) ** (1 / input.years) - 1)])) +
   '<details><summary>График итогового капитала</summary>'+names.map((name,i) =>
    '<label>'+name+' · '+money(totals[i])+' <meter min="0" max="'+Math.max(...totals)+'" value="'+totals[i]+'"></meter></label><br>').join('')+'</details>' +
   '<p>Облигаций: '+quantity+' · Денежный остаток: '+money(cash)+'</p>' +
   '<p>YTM: '+pct(bond.ytm)+' · Текущая доходность: '+pct(bond.currentYield)+
   ' · Дюрация Маколея: '+fmt(bond.duration)+' г. · Модифицированная: '+fmt(bond.modified)+'</p>' +
   '<details><summary>Календарь выплат</summary>'+table(['Год','Облигация, ₽','Сумма по позиции, ₽'],
    bond.flows.map((flow,i) => [i+1,flow.toFixed(2),(flow*quantity).toFixed(2)]))+'</details>' +
   '<details><summary>Стресс-тест цены облигации</summary>'+table(['Сдвиг YTM, б.п.','По дюрации','Полная переоценка'],
    bond.shocks.map(({bp,estimate,actual}) => [bp,pct(estimate),pct(actual)]))+'</details>';
  return {version:Financial.VERSION, createdAt:new Date().toISOString(), source:'manual-hypothetical', input, result:comparison};
 }
 function restore(scenario) {
  if (scenario?.version !== Financial.VERSION) throw new Error('Версия модели отличается. Исходный сценарий сохранён в его формате.');
  Financial.compare(scenario.input);
  for (const [key,,,,,step] of fields) {
   const units = scenario.input[key] / step;
   if (Math.abs(units - Math.round(units)) > 1e-5) throw new RangeError('Точность параметров не поддерживается.');
  }
  for (const [key] of fields) form.elements[key].value = scenario.input[key];
  calculate();
 }
 form.onsubmit = event => {
  event.preventDefault();
  calculate();
  status.textContent = '';
 };
 $('#finance-save').onclick = () => {
  const scenario = calculate();
  if (scenario) status.textContent = writeStore('financialScenario',scenario) ? 'Сценарий сохранён в браузере.' : 'Сохранение недоступно. Экспортируйте JSON.';
 };
 $('#finance-export').onclick = () => {
  const scenario = calculate();
  if (scenario) download('ai-systems-finance.json',JSON.stringify(scenario,null,2),'application/json');
 };
 $('#finance-open').onclick = () => file.click();
 file.onchange = async () => {
  try {
   if (!file.files.length) return;
   if (file.files[0].size > 16384) throw new Error('Файл сценария слишком большой.');
   restore(JSON.parse(await file.files[0].text()));
   status.textContent = 'Сценарий открыт. Нажмите «Сохранить», чтобы оставить его в браузере.';
  } catch (error) {
   status.textContent = error instanceof SyntaxError ? 'Файл содержит некорректный JSON.' : error.message;
  } finally {file.value = '';}
 };
 try {
  const saved = readStore('financialScenario',null);
  if (saved) restore(saved);
  else calculate();
 } catch (error) {status.textContent = error.message;}
}
