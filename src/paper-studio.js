function paperStudio(container) {
 container.innerHTML=actionLink('← Banking Intelligence','#/module-banking','text-link')+
  '<div class="page-heading"><h1>TRADEFLOW · виртуальный портфель</h1><p>PAPER TRADING · рубли, ручные котировки и симуляция сделок.</p>'+actionLink('Quant Lab · проверка SMA','#/quant','text-link')+'</div>'+
  '<form class="panel" id="paper-account"><div class="model-fields"><label>Начальный баланс нового счёта, ₽ <input name="initial" type="number" min="0.01" max="1000000000" step="0.01" value="100000" required></label></div>'+
  '<button class="tool">Создать счёт</button></form>'+
  '<form class="panel" id="paper-form"><h2>Операция</h2><div class="model-fields"><label>Тип<select name="kind"><option value="buy">Покупка</option><option value="sell">Продажа</option><option value="quote">Ручная котировка</option></select></label>'+
  '<label>Код инструмента<input name="symbol" maxlength="16" value="DEMO" required></label>'+
  '<label>Цена единицы, ₽<input name="price" type="number" min="0.01" max="1000000000" step="0.01" value="1000" required></label>'+
  '<label>Количество<input name="quantity" type="number" min="1" max="100000" step="1" value="10" required></label>'+
  '<label>Комиссия, б.п.<input name="feeBp" type="number" min="0" max="1000" step="1" value="10" required></label></div>'+
  '<div class="actions"><button class="btn">Применить</button><button type="button" class="tool" id="paper-export">Скачать журнал JSON</button>'+
  '<label>Открыть журнал <input id="paper-import" type="file" accept=".json,application/json"></label></div>'+
  '<p id="paper-status" role="status"></p></form><section class="panel" id="paper-result" aria-live="polite"></section>'+
  '<details class="panel"><summary>Условия симулятора</summary><p>Исполнение по введённой цене. Покупки учитываются по средней себестоимости с комиссией, продажа уменьшает её пропорционально количеству. Для оценки портфеля задайте ручную котировку каждой открытой позиции. Котировки не поступают с биржи.</p></details>';
 const form=$('#paper-form'), status=$('#paper-status'), output=$('#paper-result'), account=$('#paper-account');
 let ledger={version:1,initial:100000,operations:[]};
 let draft=paperBondDraft;
 paperBondDraft=null;
 if(draft) {
  form.elements.symbol.value='BOND';
  form.elements.price.value=draft.price;
  const budget=readStore('paperLedger',ledger);
  try {
   form.elements.quantity.value=Math.min(draft.quantity,Math.max(1,Math.floor(Paper.replay(budget).cash/100/draft.price/1.001)));
  } catch {form.elements.quantity.value=1;}
  status.textContent='Подготовлена покупка облигации с календарём выплат. Проверьте сумму и подтвердите операцию.';
 }
 function rub(cents){return cents===null?'Н/Д':money(cents/100);}
 function holdingsSummary(holdings) {
  const withIssuer=holdings.filter(p=>p.bond);
  if(!withIssuer.length) return '';
  const today=new Date().toISOString().slice(0,10);
  const payments=withIssuer.flatMap(p=>Liquidity.bondPayments(p.bond)
   .filter(flow=>flow.date>=today)
   .map(flow=>[flow.date,p.symbol,flow.label,rub(flow.amount*p.quantity)]))
   .sort((a,b)=>a[0].localeCompare(b[0]));
  const issuers=new Map();
  withIssuer.filter(p=>p.value!==null).forEach(p=>issuers.set(p.bond.issuer,(issuers.get(p.bond.issuer)||0)+p.value));
  const largest=[...issuers].sort((a,b)=>b[1]-a[1])[0];
  const priced=holdings.filter(p=>p.value!==null).reduce((sum,p)=>sum+p.value,0);
  const concentration=largest&&priced ? esc(largest[0])+' · '+esc(fmt(100*largest[1]/priced))+' % стоимости позиций с котировкой.' : 'Для расчёта задайте ручную котировку.';
  return '<h3>Концентрация по известным эмитентам</h3><p>'+concentration+'</p>'+
   '<details><summary>Предстоящие купоны и погашения</summary><p class="muted">Прогноз по текущим позициям. Денежный баланс не изменяется.</p>'+
   (payments.length?table(['Дата','Код','Событие','Сумма'],payments):'<p>Будущих выплат по этим условиям нет.</p>')+'</details>';
 }
 function render({cash,realized,total,holdings,trades}) {
  output.innerHTML='<h2>Портфель</h2>'+metrics([['Деньги',rub(cash)],['Стоимость',rub(total)],['Результат продаж',rub(realized)]])+
   table(['Инструмент','Количество','Себестоимость, ₽','Ручная цена','Оценка','Нереализованный результат'],
    holdings.map(p=>[p.symbol,p.quantity,rub(p.basis),rub(p.mark),rub(p.value),rub(p.value===null?null:p.value-p.basis)]))+
   holdingsSummary(holdings)+'<details><summary>История сделок · '+trades.length+'</summary>'+
    table(['Код','Тип','Количество','Цена, ₽','Комиссия'],trades.map(t=>[t.symbol,t.kind==='buy'?'Покупка':'Продажа',t.quantity,t.price,rub(t.fee)]))+'</details>';
 }
 function save(next,message) {
  const result=Paper.replay(next);
  ledger=next;
  render(result);
  status.textContent=writeStore('paperLedger',ledger)?message:message+' Хранилище недоступно. Скачайте журнал.';
 }
 form.elements.kind.onchange=()=>{
  const quote=form.elements.kind.value==='quote';
  form.elements.quantity.disabled=quote;
  form.elements.feeBp.disabled=quote;
 };
 form.onsubmit=event=>{
  event.preventDefault();
  const data=form.elements;
  const kind=data.kind.value;
  const id=typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-');
  const op={id,kind,symbol:data.symbol.value.trim().toUpperCase(),price:data.price.valueAsNumber};
  if(kind!=='quote') Object.assign(op,{quantity:data.quantity.valueAsNumber,feeBp:data.feeBp.valueAsNumber});
  if(kind==='buy'&&draft) op.bond=draft.contract;
  try {
   save(Paper.append(ledger,op),'Операция сохранена.');
   if(kind==='buy') draft=null;
  } catch(error){status.textContent=error.message;}
 };
 account.onsubmit=event=>{
  event.preventDefault();
  if(ledger.operations.length&&!confirm('Заменить текущий счёт? Журнал можно сначала скачать.')) return;
  try {save({version:1,initial:account.elements.initial.valueAsNumber,operations:[]},'Новый виртуальный счёт создан.');}
  catch(error){status.textContent=error.message;}
 };
 $('#paper-export').onclick=()=>download('tradeflow.json',JSON.stringify(ledger,null,2),'application/json');
 $('#paper-import').onchange=async event=>{
  const file=event.target.files[0];
  if(!file) return;
  try {
   if(file.size>131072) throw new Error('Файл журнала слишком большой.');
   const data=JSON.parse(await file.text());
   Paper.replay(data);
   if(!form.isConnected) return;
   if(ledger.operations.length&&!confirm('Заменить текущий журнал загруженным?')) return;
   save(data,'Журнал открыт и пересчитан.');
  } catch(error){status.textContent=error.message;}
  finally {event.target.value='';}
 };
 try {
  const saved=readStore('paperLedger',null);
  if(saved) {const result=Paper.replay(saved);ledger=saved;render(result);}
  else render(Paper.replay(ledger));
 } catch(error){status.textContent='Сохранённый журнал повреждён. '+error.message;render(Paper.replay(ledger));}
}
