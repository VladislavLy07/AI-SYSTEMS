const DataQuality = (() => {
 function inspect(rows) {
  const ids=new Map();
  let missingHours=0, outOfRange=0, missingReferences=0;
  for(const row of rows) {
   ids.set(row.id,(ids.get(row.id)||0)+1);
   if(row.hours===null||row.hours===undefined||row.hours==='') missingHours++;
   else if(typeof row.hours!=='number'||!Number.isFinite(row.hours)||row.hours<0||row.hours>72) outOfRange++;
   if(!['client_id','employee_id','product_id'].every(key=>Number.isInteger(row[key])&&row[key]>0)) missingReferences++;
  }
  return {rows:rows.length,duplicateIds:[...ids.values()].reduce((sum,count)=>sum+count-1,0),missingHours,outOfRange,missingReferences};
 }
 return {inspect};
})();
if (typeof module !== 'undefined') module.exports = DataQuality;

function dataQualityStudio(container) {
 const raw=DataQuality.inspect(DATA.raw), clean=DataQuality.inspect(DATA.clean);
 const rows=[
  ['Строки',raw.rows,clean.rows],['Повторные ID',raw.duplicateIds,clean.duplicateIds],
  ['Пропуски длительности',raw.missingHours,clean.missingHours],
  ['Ошибки типа и диапазона длительности',raw.outOfRange,clean.outOfRange],
  ['Некорректный формат ссылок',raw.missingReferences,clean.missingReferences]
 ];
 container.innerHTML=actionLink('← AI Intelligence','#/module-ai','text-link')+
  '<div class="page-heading"><h1>Качество данных обращений</h1><p>Сравнение двух фиксированных учебных наборов.</p></div>'+
  '<section class="panel">'+table(['Проверка','Исходный набор','Очищенный набор'],rows)+
  '<div class="actions"><button class="tool" data-file="data/requests_raw.csv">Исходный CSV</button>'+
  '<button class="tool" data-file="modules/03-iis/requests_clean.csv">Очищенный CSV</button>'+
  actionLink('Открыть лабораторную ИИС','#/iis/demo/0','text-link')+'</div></section>'+
  '<details class="panel"><summary>Как получены показатели</summary><p>Каждое повторное появление одного ID после первого увеличивает счётчик. Проверка длительности использует диапазон 0–72 часа. Для ссылок проверяется формат положительного целого. Показатели пересчитываются из учебных выборок и не зависят от изменений в CRM.</p></details>';
}
