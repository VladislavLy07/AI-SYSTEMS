function depositStudio(container) {
 const fields = [
  ['principal','Бюджет, ₽','number','1000000','min="0.01" max="1000000000" step="0.01"'],
  ['open','Дата открытия','date','2028-01-31'],
  ['maturity','Дата погашения','date','2029-01-31'],
  ['needDate','День, к которому нужны деньги','date','2028-07-31'],
  ['minimum','Нужно к этой дате, ₽','number','100000','min="0" max="1000000000" step="0.01"']
 ];
 const offerFields = [
  ['rate','Договорная ставка, %','number','12','min="0" max="100" step="0.01"'],
  ['earlyRate','Ставка при закрытии, %','number','0.1','min="0" max="100" step="0.01"'],
  ['fee','Комиссия при выплате, ₽','number','0','min="0" max="1000000000" step="0.01"'],
  ['exit','Плановое досрочное закрытие','date','','optional']
 ];
 const field = ([key,label,type,value,attrs], suffix='') => '<label>'+label+'<input name="'+key+suffix+'" type="'+type+'" value="'+value+'" '+(attrs==='optional'?'':(attrs||'')+' required')+'></label>';
 container.innerHTML = actionLink('← Banking Intelligence','#/module-banking','text-link')+
  '<div class="page-heading"><h1>Календарь вкладов</h1><p>Сравните от двух до пяти вариантов на одну сумму. Проверьте, сколько денег будет доступно к нужной дате.</p></div>'+
  '<form class="panel" id="deposit-form"><div class="model-fields">'+fields.map(f=>field(f)).join('')+'</div>'+
  '<div id="deposit-offers"></div><div class="actions"><button type="button" class="tool" id="deposit-add">Добавить вариант</button>'+
  '<button type="button" class="tool" id="deposit-remove">Убрать последний</button></div>'+
  '<div class="actions"><button class="btn" type="submit">Рассчитать</button><button type="button" class="tool" id="deposit-save">Сохранить</button>'+
  '<button type="button" class="tool" id="deposit-export">Скачать JSON</button><label>Открыть JSON <input type="file" id="deposit-import" accept=".json,application/json"></label></div>'+
  '<p id="deposit-status" role="status"></p></form><section class="panel" id="deposit-result" aria-live="polite"></section>'+
  '<details class="panel"><summary>Условия модели</summary><p>ACT/365 включает дни от открытия до дня перед выплатой. Капитализация происходит в день открытия каждого месяца или в последний день короткого месяца. При досрочном закрытии весь срок пересчитывается простыми процентами по указанной ставке. Деньги доступны после выплаты в эту дату, дальше лежат без процентов. Округление до копеек применяется при выплате. Ставки и комиссии условные, налоги и пополнения в этой модели не учитываются.</p></details>';
 const form = $('#deposit-form'), status = $('#deposit-status'), output = $('#deposit-result');
 const offerPanel=i=>'<section class="deposit-offer"><h2>Вклад '+(i+1)+'</h2><div class="model-fields"><label>Начисление<select name="mode'+i+'">'+
   '<option value="simple">Без капитализации</option><option value="monthly" '+(i===0?'selected':'')+'>Ежемесячная капитализация</option></select></label>'+
   offerFields.map(f=>field(f,i)).join('')+'</div></section>';
 const offers=$('#deposit-offers'), add=$('#deposit-add'), remove=$('#deposit-remove');
 function resize(count) {
  while(offers.childElementCount<count) offers.insertAdjacentHTML('beforeend',offerPanel(offers.childElementCount));
  while(offers.childElementCount>count) offers.lastElementChild.remove();
  add.disabled=count>=5;
  remove.disabled=count<=2;
 }
 function changed(){
  output.textContent='Условия изменились. Пересчитайте варианты.';
  status.textContent='';
 }
 resize(2);
 add.onclick=()=>{
  resize(offers.childElementCount+1);
  changed();
  offers.lastElementChild.querySelector('input').focus();
 };
 remove.onclick=()=>{resize(offers.childElementCount-1);changed();};
 form.oninput=event=>{if(event.target.type!=='file')changed();};
 function input() {
  const value = (key,type) => type==='number'?form.elements[key].valueAsNumber:form.elements[key].value;
  return {version:1,...Object.fromEntries(fields.map(([key,,type])=>[key,value(key,type)])),
   offers:Array.from(offers.children,(_,i)=>({mode:value('mode'+i),...Object.fromEntries(offerFields.map(([key,,type])=>[key,value(key+i,type)]))}))};
 }
 function render(rows) {
  const scale=Math.max(1,...rows.map(row=>row.available));
  const graph=rows.map((row,i)=>'<div class="deposit-bar"><span>Вклад '+(i+1)+'</span>'+
   '<meter aria-label="Доступно по вкладу '+(i+1)+'" min="0" max="'+scale+'" value="'+row.available+'"></meter>'+
   '<strong>'+esc(money(row.available))+'</strong><small>'+(row.gap?'Не хватает '+esc(row.gap.toFixed(2))+' ₽':'Суммы хватает')+'</small></div>').join('');
  output.innerHTML = '<h2>Доступно к '+esc(form.elements.needDate.value.split('-').reverse().join('.'))+'</h2>'+graph+
   '<h2>Результат сравнения</h2><p>Доходность за общий срок после комиссии. После досрочной выплаты деньги остаются без процентов.</p>'+table(['Вклад','Срок, дней','Проценты, ₽','Чистый доход, ₽','За срок, %','Выплата, ₽','Доступно к сроку, ₽','Условие'],
   rows.map((r,i)=>[i+1,r.days,r.gross.toFixed(2),r.net.toFixed(2),(100*r.horizonReturn).toFixed(2),r.payout.toFixed(2),r.available.toFixed(2),r.meetsNeed?'Выполнено':'Не выполнено']))+
   rows.map((r,i)=>'<details><summary>Календарь вклада '+(i+1)+' · ставка '+fmt(r.appliedRate)+' %'+(r.early?' при закрытии':'')+'</summary>'+
    table(['Дата','Начислено, ₽','Выплачено, ₽','Остаток, ₽'],r.rows.map(row=>[row.date,row.interest.toFixed(2),row.cash.toFixed(2),row.balance.toFixed(2)]))+'</details>').join('');
 }
 function calculate() {
  if (!form.reportValidity()) return;
  try {
   const record=input();
   render(Deposits.compare(record));
   status.textContent='';
   return record;
  } catch (error) {
   status.textContent=error.message;
   output.textContent='';
  }
 }
 function restore(record) {
  const rows=Deposits.compare(record);
  resize(rows.length);
  fields.forEach(([key])=>{form.elements[key].value=record[key];});
  record.offers.forEach((offer,i)=>{
   form.elements['mode'+i].value=offer.mode;
   offerFields.forEach(([key])=>{form.elements[key+i].value=offer[key]??'';});
  });
  render(rows);
 }
 form.onsubmit=event=>{event.preventDefault();calculate();};
 $('#deposit-save').onclick=()=>{
  const record=calculate();
  if (record) status.textContent=writeStore('depositScenario',record)?'Сценарий сохранён.':'Сохранение недоступно. Скачайте JSON.';
 };
 $('#deposit-export').onclick=()=>{
  const record=calculate();
  if (record) download('deposit-comparison.json',JSON.stringify(record,null,2),'application/json');
 };
 $('#deposit-import').onchange=async event=>{
  const file=event.target.files[0];
  if (!file) return;
  try {
   if (file.size>16384) throw new Error('Файл слишком большой.');
   const record=JSON.parse(await file.text());
   if (!form.isConnected) return;
   restore(record);
   status.textContent='Сценарий открыт.';
  } catch (error) {status.textContent=error.message;}
  finally {event.target.value='';}
 };
 try {
  const saved=readStore('depositScenario',null);
  if(saved) restore(saved);
  else calculate();
 } catch (error) {calculate();status.textContent="Сохранённые данные не открыты. Показан пример. "+error.message;}
}
