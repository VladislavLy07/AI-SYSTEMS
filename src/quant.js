const Quant = (() => {
 function run({prices,short,long,capital,feeBp,slipBp}) {
  if(!Array.isArray(prices)||prices.length<3||prices.length>500||
     prices.some(p=>!Number.isFinite(p)||p<1||p>1e6)||
     !Number.isInteger(short)||!Number.isInteger(long)||short<1||short>=long||long>=prices.length||
     !Number.isFinite(capital)||capital<10||capital>1e8||
     ![feeBp,slipBp].every(v=>Number.isInteger(v)&&v>=0&&v<=500)) {
   throw new RangeError('Нужны положительные цены, капитал и окна 1 ≤ короткое < длинное < длины ряда.');
  }
  const fee=feeBp/1e4, slip=slipBp/1e4, trades=[], curve=[];
  let cash=capital, units=0, signal=null;
  const average=(end,width)=>prices.slice(end-width+1,end+1).reduce((a,b)=>a+b,0)/width;
  for(let i=0;i<prices.length;i++) {
   const price=prices[i];
   if(signal==='buy'&&!units) {
    const execution=price*(1+slip);
    const count=Math.floor(cash/(execution*(1+fee)));
    if(count) {
     const commission=count*execution*fee;
     cash=Math.max(0,cash-count*execution-commission);
     units=count;
     trades.push({signal:i,period:i+1,kind:'buy',units:count,execution,commission});
    }
   } else if(signal==='sell'&&units) {
    const execution=price*(1-slip), commission=units*execution*fee;
    cash+=units*execution-commission;
    trades.push({signal:i,period:i+1,kind:'sell',units,execution,commission});
    units=0;
   }
   curve.push(cash+units*price);
   signal=null;
   if(i>=long) {
    const previous=average(i-1,short)-average(i-1,long);
    const current=average(i,short)-average(i,long);
    if(previous<=0&&current>0) signal='buy';
    if(previous>=0&&current<0) signal='sell';
   }
  }
  const execution=prices[0]*(1+slip), count=Math.floor(capital/(execution*(1+fee)));
  const benchmark=capital-count*execution*(1+fee)+count*prices.at(-1);
  return {curve,trades,benchmark,final:curve.at(-1),drawdown:Paper.drawdown(curve),
   commission:trades.reduce((sum,t)=>sum+t.commission,0)};
 }
 return {run};
})();
if (typeof module !== 'undefined') module.exports = Quant;

function quantStudio(container) {
 container.innerHTML=actionLink('← TRADEFLOW','#/paper','text-link')+
  '<div class="page-heading"><h1>Quant Lab · SMA</h1><p>Учебная симуляция по введённым ценам. Стартовый пример синтетический.</p></div>'+
  '<form class="panel" id="quant-form"><label>Ряд цен в порядке времени, по пробелам <textarea name="prices" rows="3" maxlength="8000" required>100 98 96 99 104 108 105 102 98 95 98 104 110 107 101 99</textarea></label>'+
  '<div class="model-fields"><label>Короткое окно<input name="short" type="number" min="1" value="2" required></label>'+
  '<label>Длинное окно<input name="long" type="number" min="2" value="4" required></label>'+
  '<label>Капитал, ₽<input name="capital" type="number" min="10" max="100000000" value="100000" required></label>'+
  '<label>Комиссия, б.п.<input name="feeBp" type="number" min="0" max="500" value="10" required></label>'+
  '<label>Проскальзывание, б.п.<input name="slipBp" type="number" min="0" max="500" value="5" required></label></div>'+
  '<button class="btn">Запустить</button><p id="quant-status" role="status"></p></form><section class="panel" id="quant-result"></section>'+
  '<details class="panel"><summary>Модель исполнения</summary><p>Сигнал возникает после пересечения средних. Исполнение происходит на следующем наблюдении с введённым проскальзыванием. Позиция в конце отмечается последней ценой. Бенчмарк покупает в первом периоде с теми же издержками. Модель без плеча. Результат зависит от ряда и параметров.</p></details>';
 const form=$('#quant-form'), status=$('#quant-status'), result=$('#quant-result');
 const fields=['short','long','capital','feeBp','slipBp'];
 function calculate(){
  try {
   const input=Object.fromEntries(fields.map(key=>[key,form.elements[key].valueAsNumber]));
   input.prices=form.elements.prices.value.trim().split(/\s+/).map(v=>Number(v.replace(',','.')));
   const scenario=Quant.run(input);
   status.textContent='';
   result.innerHTML='<h2>Результаты</h2>'+
    table(['Капитал, ₽','Доходность','Buy & Hold, ₽','Максимальная просадка','Сделок','Комиссия, ₽'],
     [[money(scenario.final),fmt((scenario.final/input.capital-1)*100)+' %',money(scenario.benchmark),fmt(scenario.drawdown*100)+' %',scenario.trades.length,money(scenario.commission)]])+
    '<details><summary>Журнал исполнений</summary>'+table(['Период сигнала','Исполнение','Операция','Количество','Цена, ₽','Комиссия'],
     scenario.trades.map(t=>[t.signal,t.period,t.kind==='buy'?'Покупка':'Продажа',t.units,money(t.execution),money(t.commission)]))+'</details>'+
    '<details><summary>График капитала</summary>'+scenario.curve.map((value,i)=>'<div>'+esc(i+1)+' · '+esc(money(value))+
     ' <meter min="0" max="'+Math.max(...scenario.curve)+'" value="'+value+'"></meter></div>').join('')+'</details>';
  } catch(error){status.textContent=error.message;result.textContent='';}
 }
 form.onsubmit=event=>{event.preventDefault();calculate();};
 calculate();
}
