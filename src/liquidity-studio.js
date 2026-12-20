let selectedLiquidityCase = '';
let paperBondDraft = null;

function liquidityCases() {
 try {return Liquidity.validateLibrary(readStore('liquidityCases',[]));}
 catch {return [];}
}

function liquidityStudio(container) {
 const sample = {version:1,title:'100 000 ₽ к июлю',principal:1000000,open:'2027-01-15',horizon:'2029-01-15',
  needDate:'2028-07-15',minimum:100000,deposit:{mode:'monthly',rate:12,earlyRate:1,fee:0,exit:''},
  bond:{issuer:'Учебный эмитент',face:1000,price:1000,coupon:10,years:2,salePrice:1000}};
 const sections = [
  [['principal','Капитал, ₽','number',.01,.01,1e9],['open','Дата вложения','date'],['horizon','Конец сравнения','date'],
   ['needDate','День, к которому нужны деньги','date'],['minimum','Нужно к этой дате, ₽','number',.01,0,1e9]],
  [['rate','Ставка, %','number',.01,0,100],['exit','Дата досрочного закрытия','date',null,null,null,true],
   ['earlyRate','Досрочная ставка, %','number',.01,0,100],['fee','Комиссия, ₽','number',.01,0,1e9]],
  [['issuer','Эмитент','text'],['face','Номинал, ₽','number',.01,.01,1e9],['price','Цена входа, ₽','number',.01,.01,1e9],
   ['coupon','Купон, % годовых','number',.01,0,100],['years','До погашения, полных лет','number',1,1,30],
   ['salePrice','Цена продажи в конце горизонта, ₽','number',.01,0,1e9]]
 ];
 function inputs(fields) {
  return fields.map(([name,label,type,step,min,max,optional])=>'<label>'+label+
   '<input name="'+name+'" type="'+type+'" '+(type==='number'?'step="'+step+'" min="'+min+'" max="'+max+'" ':'')+
   (type==='text'?'maxlength="60" ':'')+(optional?'':'required')+'></label>').join('');
 }
 container.innerHTML=actionLink('← Banking Intelligence','#/module-banking','text-link')+
  '<header class="page-heading"><h1>Календарь денег</h1><p>Сравните вклад и облигацию по тому, хватит ли денег к датам платежей.</p></header>'+
  '<section id="liquidity-result" class="liquidity-result" aria-live="polite"></section>'+
  '<div class="panel liquidity-library"><label for="liquidity-library">Сохранённые сценарии</label><div class="actions"><select id="liquidity-library"></select>'+
  '<button class="tool" type="button" id="liquidity-delete" hidden>Удалить выбранный</button></div></div>'+
  '<form class="panel" id="liquidity-form" novalidate><h2>Условия сравнения</h2><label class="liquidity-name">Название сценария<input name="title" maxlength="80" required></label>'+
  '<div class="liquidity-fields">'+inputs(sections[0])+'</div>'+
  '<details class="liquidity-options" id="liquidity-payment-options"><summary>Дополнительные платежи</summary>'+
  '<div id="liquidity-payments"></div><div class="actions"><button type="button" class="tool" id="liquidity-add-payment">Добавить платёж</button></div></details>'+
  '<details class="liquidity-options"><summary>Условия вклада</summary><div class="liquidity-fields">'+
  '<label>Начисление<select name="mode"><option value="monthly">Ежемесячная капитализация</option><option value="simple">Без капитализации</option></select></label>'+
  inputs(sections[1])+'</div></details>'+
  '<details class="liquidity-options"><summary>Условия облигации</summary><div class="liquidity-fields">'+inputs(sections[2])+'</div>'+
  '<p class="muted">Цена продажи применяется только при горизонте до погашения. Введите полную цену с НКД, если он применим.</p></details>'+
  '<div class="actions"><button type="submit" class="btn">Пересчитать</button><button type="button" class="tool" id="liquidity-save">Сохранить копию</button>'+
  '<button type="button" class="tool" id="liquidity-paper">В виртуальный портфель</button></div><p id="liquidity-status" role="status"></p></form>'+
  '<details class="panel"><summary>Как устроена модель</summary><p>Вклад использует ACT/365. По облигации годовые выплаты идут от даты покупки сразу после купонной даты. '+
  'Если горизонт короче срока бумаги, модель продаёт её по вручную заданной полной цене в конце горизонта. '+
  'Купоны и свободный остаток лежат без процентов. Поступления учитываются перед платежами в тот же день. Таблица показывает расчётный остаток после всех платежей к каждой дате. Минус означает нехватку средств, без автоматического займа. Налоги, торговые комиссии и дефолт не моделируются.</p>'+
  actionLink('YTM и процентный риск','#/finance','text-link')+'</details>';

 const form=$('#liquidity-form'), library=$('#liquidity-library'), status=$('#liquidity-status'), result=$('#liquidity-result');
 const del=$('#liquidity-delete'), paper=$('#liquidity-paper');
 const startId=selectedLiquidityCase;
 selectedLiquidityCase='';
 const rub=cents=>cents===null?'Н/Д':money(cents/100);
 const day=value=>value.split('-').reverse().join('.');
 const fromFields=fields=>Object.fromEntries(fields.map(([key,,type])=>[key,type==='number'?form.elements[key].valueAsNumber:form.elements[key].value]));
 const paymentOptions=$('#liquidity-payment-options'), payments=$('#liquidity-payments');
 const addPayment=$('#liquidity-add-payment');
 function markChanged(){
  status.textContent='Условия изменены. Пересчитайте, чтобы обновить результат.';
 }
 function updateAddPayment(){
  addPayment.disabled=payments.childElementCount>=Liquidity.extraPaymentLimit;
 }
 function appendPayment({date='',amount=''}={},focus=false){
  const row=document.createElement('div');
  row.className='liquidity-fields';
  row.innerHTML='<label>Дата платежа<input type="date" required></label>'+
   '<label>Сумма, ₽<input type="number" step="0.01" min="0" max="1000000000" required></label>'+
   '<button type="button" class="tool">Убрать платёж</button>';
  const [dateInput,amountInput]=row.querySelectorAll('input');
  dateInput.value=date;
  amountInput.value=amount;
  row.querySelector('button').onclick=()=>{
   row.remove();
   updateAddPayment();
   markChanged();
   addPayment.focus();
  };
  payments.append(row);
  updateAddPayment();
  if(focus)dateInput.focus();
 }
 addPayment.onclick=()=>{
  appendPayment({},true);
  markChanged();
 };
 function readPayments(){
  return Array.from(payments.children,row=>{
   const [date,amount]=row.querySelectorAll('input');
   return {date:date.value,amount:amount.valueAsNumber};
  });
 }
 function render(record,summary) {
  const multiple=Boolean(record.additionalPayments?.length);
  const products=[['Вклад',summary.deposit],['Облигация',summary.bond]];
  const cards=products.map(([name,item])=>'<article class="panel liquidity-card"><h2>'+name+'</h2><span class="liquidity-tag '+(item.shortfall?'liquidity-gap':'')+'">'+
   (item.shortfall?(multiple?'Макс. дефицит ':'Не хватает ')+esc(rub(item.shortfall)):'Суммы хватает')+'</span><dl>'+
   (multiple?'<div><dt>Первый дефицит</dt><dd>'+(item.firstShortfall?day(item.firstShortfall.date)+' · '+esc(rub(-item.firstShortfall.balance)):'Нет')+'</dd></div>':
    '<div><dt>Доступно к дате</dt><dd>'+esc(rub(item.available))+'</dd></div>')+
   '<div><dt>Итог без снятия</dt><dd>'+esc(rub(item.total))+'</dd></div>'+
   '<div><dt>Останется после снятия</dt><dd>'+esc(rub(item.afterNeed))+'</dd></div></dl></article>').join('');
  const flows=products.flatMap(([label,item])=>[
   ...(item.initial?[{date:record.open,amount:item.initial,label:label+' · свободный остаток'}]:[]),
   ...item.flows.map(flow=>({...flow,label:label+' · '+flow.label}))
  ]).sort((a,b)=>a.date.localeCompare(b.date));
  const eligible=products.filter(([,item])=>!item.shortfall).map(([name])=>name.toLowerCase());
  const verdict=eligible.length===2?'Оба варианта покрывают потребность.':eligible.length===1?
   'Потребность покрывает только '+eligible[0]+'.':'К этой дате денег не хватает в обоих вариантах.';
  const verdictText=multiple?(eligible.length===2?'Оба варианта покрывают все платежи.':
   eligible.length===1?'Все платежи покрывает только '+eligible[0]+'.':'В обоих вариантах есть дефицит.'):verdict;
  const paymentTable=multiple?'<section class="panel"><h3>Остаток после платежей по датам</h3>'+
   table(['Дата','Платёж','Вклад','Облигация'],summary.deposit.checkpoints.map((point,index)=>
    [day(point.date),rub(point.amount),rub(point.balance),rub(summary.bond.checkpoints[index].balance)]))+'</section>':'';
  const heading=multiple?summary.deposit.checkpoints.length+' дат платежей':'К '+day(record.needDate)+' нужно '+rub(Math.round(record.minimum*100));
  result.innerHTML='<header><h2>'+esc(record.title)+'</h2><p>'+esc(heading)+'</p><p class="liquidity-verdict">'+esc(verdictText)+'</p></header>'+
   '<div class="liquidity-cards">'+cards+'</div>'+paymentTable+'<details class="panel liquidity-calendar"><summary>Календарь поступлений</summary>'+
   table(['Дата','Событие','Сумма, ₽'],flows.map(flow=>[day(flow.date),flow.label,rub(flow.amount)]))+'</details>';
  paper.disabled=!summary.quantity;
 }
 function calculate() {
  for(const field of form.querySelectorAll('input:invalid, select:invalid')) {
   const details=field.closest('details');
   if(details) details.open=true;
  }
  if(!form.reportValidity()) return;
  const record={version:1,title:form.elements.title.value.trim(),...fromFields(sections[0]),
   deposit:{...fromFields(sections[1]),mode:form.elements.mode.value},bond:fromFields(sections[2])};
  const extra=readPayments();
  if(extra.length)record.additionalPayments=extra;
  try {
   const summary=Liquidity.compare(record);
   status.textContent='';
   render(record,summary);
   return {record,summary};
  } catch(error) {
   status.textContent=error.message;
   result.textContent='';
   paper.disabled=true;
  }
 }
 function load(record) {
  for(const [key,value] of Object.entries({...record,...record.deposit,...record.bond})) {
   if(form.elements[key]) form.elements[key].value=value;
  }
  payments.replaceChildren();
  (record.additionalPayments||[]).forEach(payment=>appendPayment(payment));
  updateAddPayment();
  paymentOptions.open=payments.childElementCount>0;
  calculate();
 }
 function list(id='') {
  library.replaceChildren(new Option('Пример · 100 000 ₽ к июлю',''));
  liquidityCases().forEach(entry=>library.add(new Option(entry.record.title,entry.id)));
  library.value=id;
  del.hidden=!library.value;
 }
 function changeCase() {
  const entry=liquidityCases().find(item=>item.id===library.value);
  list(entry?.id);
  load(entry?.record||sample);
 }
 library.onchange=changeCase;
 form.onsubmit=event=>{event.preventDefault();if(calculate())result.scrollIntoView({block:'start'});};
 form.addEventListener('input',markChanged);
 $('#liquidity-save').onclick=()=>{
  const current=calculate();
  if(!current) return;
  const entries=liquidityCases();
  if(entries.length>=30){status.textContent='Сохранено 30 сценариев. Освободите одно место.';return;}
  const id=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-');
  if(writeStore('liquidityCases',[{id,record:current.record},...entries])) {
   list(id);
   status.textContent='Копия сохранена. Исходный сценарий можно открыть из списка.';
  } else status.textContent='Хранилище недоступно. Копия не записана на диск.';
 };
 del.onclick=()=>{
  if(!library.value||!confirm('Удалить выбранный сценарий?'))return;
  if(writeStore('liquidityCases',liquidityCases().filter(entry=>entry.id!==library.value))) {
   list();load(sample);status.textContent='Сценарий удалён.';
  } else status.textContent='Хранилище недоступно.';
 };
 paper.onclick=()=>{
  const current=calculate();
  if(!current||!current.summary.quantity) return;
  paperBondDraft={contract:current.summary.contract,price:current.record.bond.price,quantity:Math.min(100000,current.summary.quantity)};
  setRoute('paper');
 };
 list(startId);
 changeCase();
}
