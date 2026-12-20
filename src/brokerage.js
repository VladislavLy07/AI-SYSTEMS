const Brokerage = (() => {
 function scenario(input) {
  function range(value,min,max) {
   if(!Number.isFinite(value)||value<min||value>max) throw new RangeError('Проверьте диапазоны исходных данных.');
   return value;
  }
  const starting=range(input.assets,0,1e12);
  const clients=range(input.clients,0,1e6);
  if(!Number.isInteger(clients)) throw new RangeError('Количество клиентов должно быть целым.');
  const inflow=clients*range(input.average,0,1e10);
  const outflow=range(input.outflow,0,100)/100*(starting+inflow);
  const ending=starting+inflow-outflow;
  const commission=range(input.turnover,0,1e12)*range(input.tariff,0,10000)/10000;
  const incentive=Math.max(0,inflow-outflow)*range(input.bonus,0,10000)/10000+
    commission*range(input.share,0,100)/100;
  return {inflow,outflow,ending,net:inflow-outflow,commission,incentive};
 }
 return {scenario};
})();
if (typeof module !== 'undefined') module.exports = Brokerage;

function brokerageStudio(container) {
 const fields=[
  ['assets','Клиентские активы на начало, ₽',0,1e12,0.01],['clients','Новых клиентов',3,1e6,1],
  ['average','Средний взнос нового клиента, ₽',20000000,1e10,0.01],['outflow','Отток от доступных активов, %',10,100,0.01],
  ['turnover','Торговый оборот за период, ₽',20000000,1e12,0.01],['tariff','Тариф за оборот, б.п.',10,10000,1],
  ['bonus','Премия за положительный чистый приток, б.п.',30,10000,1],['share','Доля комиссий в премии, %',20,100,0.01]
 ];
 container.innerHTML=actionLink('← Business Intelligence','#/module-business','text-link')+
  '<div class="page-heading"><h1>Экономика брокерского бизнеса</h1><p>Модель одного периода с редактируемыми условными показателями.</p></div>'+
  '<form class="panel" id="brokerage-form"><div class="model-fields">'+fields.map(([name,label,value,max,step])=>
   '<label>'+label+'<input name="'+name+'" type="number" value="'+value+'" min="0" max="'+max+'" step="'+step+'" required></label>').join('')+
  '</div><div class="actions"><button class="btn">Рассчитать</button><button type="button" class="tool" id="brokerage-save">Сохранить</button>'+
  '<button type="button" class="tool" id="brokerage-export">Скачать JSON</button></div><p role="status" id="brokerage-status"></p></form>'+
  '<section class="panel" id="brokerage-result"></section>'+
  '<details class="panel"><summary>Что моделируется</summary><p>Приток равен числу новых клиентов, умноженному на взнос. Отток считается от суммы начальных активов и притока. Комиссии считаются от оборота. Активы относятся к клиентам на брокерском обслуживании. Рыночная переоценка, расходы и капитал брокера в этот расчёт не входят.</p></details>';
 const form=$('#brokerage-form'), status=$('#brokerage-status'), output=$('#brokerage-result');
 function calculate() {
  if(!form.reportValidity()) return;
  const input=Object.fromEntries(fields.map(([key])=>[key,form.elements[key].valueAsNumber]));
  try {
   const result=Brokerage.scenario(input);
   output.innerHTML='<h2>Показатели периода</h2>'+table(['Показатель','Значение'],
    [['Приток',money(result.inflow)],['Отток',money(result.outflow)],['Чистый приток',money(result.net)],
     ['Клиентские активы на конец',money(result.ending)],['Комиссионный доход',money(result.commission)],
     ['Модельная премия менеджера',money(result.incentive)]]);
   status.textContent='';
   return {input,result};
  } catch(error){status.textContent=error.message;output.textContent='';}
 }
 form.onsubmit=event=>{event.preventDefault();calculate();};
 $('#brokerage-save').onclick=()=>{
  const record=calculate();
  if(record)status.textContent=writeStore('brokerageScenario',record.input)?'Сценарий сохранён.':'Сохранение недоступно. Скачайте JSON.';
 };
 $('#brokerage-export').onclick=()=>{
  const record=calculate();
  if(record)download('brokerage.json',JSON.stringify({version:1,...record},null,2),'application/json');
 };
 const saved=readStore('brokerageScenario',null);
 if(saved) {
  try {
   Brokerage.scenario(saved);
   fields.forEach(([key])=>{form.elements[key].value=saved[key];});
  } catch(error){status.textContent=error.message;}
 }
 calculate();
}
