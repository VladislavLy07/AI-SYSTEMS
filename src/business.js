const Business = (() => {
 function evaluate(input) {
  function range(value,min,max) {
   if(!Number.isFinite(value)||value<min||value>max) throw new RangeError('Проверьте диапазоны исходных данных.');
   return value;
  }
  const hours=range(input.staff,1,1e5)*range(input.minutes,0,480)*range(input.days,1,31)/60;
  const capacity=hours*range(input.hourCost,0,1e6);
  const monetized=capacity*range(input.capture,0,100)/100;
  const net=monetized-range(input.support,0,1e9);
  const upfront=range(input.setup,0,1e9);
  return {hours,capacity,monetized,net,upfront,payback:net>0?upfront/net:null,year:net*12-upfront};
 }
 return {evaluate};
})();
if (typeof module !== 'undefined') module.exports = Business;

function automationStudio(container) {
 const fields=[
  ['staff','Сотрудников',10,1,100000,1],['minutes','Минут экономии в день на человека',20,0,480,1],
  ['days','Рабочих дней в месяце',20,1,31,1],['hourCost','Стоимость часа, ₽',1000,0,1000000,.01],
  ['capture','Доля времени с денежным эффектом, %',40,0,100,.01],['support','Сопровождение в месяц, ₽',10000,0,1e9,.01],
  ['setup','Внедрение, ₽',120000,0,1e9,.01]
 ];
 container.innerHTML=actionLink('← Business Intelligence','#/module-business','text-link')+
  '<div class="page-heading"><h1>Экономика автоматизации</h1><p>Оцените высвобождаемое время, денежный эффект и окупаемость процесса.</p></div>'+
  '<form class="panel" id="automation-form"><div class="model-fields">'+fields.map(([name,label,value,min,max,step])=>
   '<label>'+label+'<input name="'+name+'" type="number" value="'+value+'" min="'+min+'" max="'+max+'" step="'+step+'" required></label>').join('')+
  '</div><div class="actions"><button class="btn">Рассчитать</button><button type="button" class="tool" id="automation-save">Сохранить</button>'+
  '<button type="button" class="tool" id="automation-export">Скачать JSON</button></div><p role="status" id="automation-status"></p></form>'+
  '<section class="panel" id="automation-result"></section>'+
  '<details class="panel"><summary>Что означает денежный эффект</summary><p>Высвобожденные часы оцениваются по стоимости времени. В деньги попадает только заданная доля. Из неё вычитается сопровождение. Окупаемость измеряется от затрат на запуск при стабильном месячном эффекте. Значения условные.</p>'+
  actionLink('Открыть корпоративный реестр','#/workspace','text-link')+'</details>';
 const form=$('#automation-form'), status=$('#automation-status');
 function render(result) {
  $('#automation-result').innerHTML='<h2>Оценка процесса</h2>'+table(['Показатель','Значение'],
   [['Высвобождается',fmt(result.hours)+' ч/месяц'],['Стоимость высвобождаемого времени',money(result.capacity)],
    ['Ожидаемый денежный эффект до сопровождения',money(result.monetized)],['Эффект в месяц после сопровождения',money(result.net)],
    ['Окупаемость',result.payback===null?'Месячный эффект не положительный':fmt(result.payback)+' мес.'],
    ['Первый год с учётом внедрения',money(result.year)]]);
 }
 function calculate() {
  if(!form.reportValidity()) return;
  const input=Object.fromEntries(fields.map(([key])=>[key,form.elements[key].valueAsNumber]));
  try {
   const result=Business.evaluate(input);
   render(result);
   status.textContent='';
   return {input,result};
  } catch(error){status.textContent=error.message;}
 }
 form.onsubmit=event=>{event.preventDefault();calculate();};
 $('#automation-save').onclick=()=>{
  const scenario=calculate();
  if(scenario)status.textContent=writeStore('automationScenario',scenario.input)?'Сценарий сохранён.':'Сохранение недоступно. Скачайте JSON.';
 };
 $('#automation-export').onclick=()=>{
  const scenario=calculate();
  if(scenario)download('automation.json',JSON.stringify({version:1,...scenario},null,2),'application/json');
 };
 const saved=readStore('automationScenario',null);
 if(saved) {
  try {
   Business.evaluate(saved);
   fields.forEach(([key])=>{form.elements[key].value=saved[key];});
  } catch(error){status.textContent=error.message;}
 }
 calculate();
}
