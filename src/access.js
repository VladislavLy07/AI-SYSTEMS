// Access metadata and verified aggregates only. The web build contains no HR records.
const accessCounts={'Отделы':4,'Сотрудники':22,'Паспорт':22,'Образование':22,'Дети':16,'Оплата':35};
const departmentSize=[4,7,5,6];
const yearlyPayments=[[2023,2,60000],[2024,25,847000],[2025,8,286000]];
const optionList=(values)=>values.map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('');
function accessLab(pane,e){
 const n=Number(e.n);
 const titles=['','Конструктор таблиц','Связи и целостность','Параметры запроса','Итоги по годам','Карточка сотрудника','Выплаты по сотрудникам','Изменения в копии','Главное меню'];
 const choose=(id,label,pairs)=>'<label>'+label+'<select id="'+id+'">'+optionList(pairs)+'</select></label>';
 const examples=[['А-01',[18000,7500]],['А-02',[22000]],['А-03',[18000,12000,5000]]];
 const schema=ACCESS_DATA.schema;
 const departments=departmentSize.map((x,i)=>[i,'Отдел № '+(i+1)]);
 const fields=[
  '',
  choose('db-table','Таблица',Object.keys(schema).map(k=>[k,k])),
  choose('db-child','Связанная таблица',Object.keys(schema).filter(k=>k!=='Отделы').map(k=>[k,k])),
  choose('db-dept','3-02 · Номер отдела',departments)+numberField('db-pay','3-11 · Сумма оплаты, ₽',35000,0,.01),
  choose('db-pivot','Показатель',[['sum','Сумма выплат'],['count','Число выплат'],['mean','Средняя выплата']]),
  choose('db-staff','Код сотрудника',examples.map(([k])=>[k,k])),
  choose('db-level','Представление',[['full','Отдельные выплаты'],['group','Итог по сотрудникам']]),
  '<div class="actions"><button class="tool" data-change="remove">7-03 · Удалить 2023</button><button class="tool" data-change="restore">7-04 · Восстановить</button><button class="tool" data-change="scale">7-05 · Разделить на 10</button><button class="tool" data-change="reset">Сбросить</button></div>',
  '<div class="actions">'+[5,6].map(num=>actionLink(titles[num],listedWorks(e.s).find(x=>+x.n===num).route,'tool')).join('')+'<button type="button" class="tool" data-show-edu>Образование</button></div><div hidden id="education"><p>Только чтение · '+accessCounts['Образование']+' записи</p>'+table(['Поля таблицы'],schema['Образование'].map(([k])=>[k]))+'</div><h3>Калькулятор</h3><label>Первое число<input id="db-a" inputmode="decimal" value="3,5"></label><label>Второе число<input id="db-b" inputmode="decimal" value="2"></label>'
 ];
 const intro=['','Выберите таблицу, чтобы увидеть поля и типы данных Access.','Пять связей защищают дочерние записи от ссылок на отсутствующий ключ.','Два независимых примера. Для вычета используется учебный коэффициент 15%.','Сводка по 35 выплатам. Поменяйте показатель, чтобы сравнить годы.','При смене карточки подчинённая форма показывает только связанные выплаты. Данные вымышлены.','Сравните детальный и итоговый отчёты. Вымышленные выплаты те же, что в ЛР № 5.','Модель двух независимых копий. Исходная таблица «Оплата» не меняется.','Кнопки открывают связанные работы и представление только для чтения.'];
 pane.innerHTML='<section class="panel access-model"><h2>'+titles[n]+'</h2><p>'+intro[n]+'</p><div class="access-fields">'+fields[n]+'</div><div id="access-output" aria-live="polite"></div></section>';
 const out=pane.querySelector('#access-output');
 const get=id=>pane.querySelector('#db-'+id).value;
 const fmtTypes={LONG:'Числовой · длинное целое',TEXT:'Короткий текст',MONEY:'Денежный',BOOLEAN:'Логический',SHORT_DATE_TIME:'Дата и время'};
 let removed=false,scaled=false;
 function draw(){
  if(n===1){
   const t=get('table');
   out.innerHTML=metrics([['Таблиц',6],['Полей',schema[t].length],['Записей',accessCounts[t]]])+table(['Поле','Тип данных'],schema[t].map(([key,type])=>[key,fmtTypes[type]||type]))+
    (['Отделы','Сотрудники'].includes(t)?'<p>Первичный ключ · '+esc(schema[t][0][0])+'</p>':'<p>Поле связи · Код сотрудника</p>');
  }else if(n===2){
   const child=get('child'),parent=child==='Сотрудники'?'Отделы':'Сотрудники';
   out.innerHTML='<div class="link-model"><b>'+parent+' · '+accessCounts[parent]+'</b><span>1 → ∞</span><b>'+child+' · '+accessCounts[child]+'</b></div><p>Общее поле · '+(child==='Сотрудники'?'Номер отдела':'Код сотрудника')+'</p>'+studyBars(departments.map(([i,label])=>[label,departmentSize[i]]),'Численность отделов');
  }else if(n===3){
   const field=pane.querySelector('#db-pay'),amount=field.valueAsNumber;
   if(!field.checkValidity()||!Number.isSafeInteger(Math.round(amount*100))){out.textContent='Укажите неотрицательную сумму с точностью до копейки.';return}
   const tax=Math.round(amount*15)/100;
   out.innerHTML=metrics([['Сотрудников в отделе',departmentSize[get('dept')]],['Вычет · 15%',money(tax)],['На руки',money(amount-tax)]])+studyBars(departments.map(([i,label])=>[label,departmentSize[i]]),'Результат 3-02 по отделам');
  }else if(n===4){
   const mode=get('pivot'),series=yearlyPayments.map(([year,count,sum])=>[year,mode==='sum'?sum:mode==='count'?count:sum/count]);
   out.innerHTML=studyBars(series,mode==='count'?'Количество':'Сумма, ₽')+table(['Год','Строк','Всего','Среднее'],yearlyPayments.map(([y,k,v])=>[y,k,money(v),money(v/k)]));
  }else if(n===5||n===6){
   const rows=n===5?examples.filter(([id])=>id===get('staff')):examples;
   const sum=a=>a.reduce((x,y)=>x+y,0);
   const detail=rows.flatMap(([id,amounts])=>amounts.map(v=>[id,v]));
   const list=n===6&&get('level')==='group'?rows.map(([id,a])=>[id,sum(a)]):detail;
   out.innerHTML=metrics([['Строк отчёта',list.length],['Выплат',detail.length],['Всего',money(sum(detail.map(r=>r[1]))) ]])+table(['Код','Сумма','Вычет · 15%','На руки'],list.map(([id,a])=>[id,money(a),money(a*.15),money(a*.85)]));
  }else if(n===7){
   out.innerHTML=metrics([['Оплата-1 · строк',removed?33:35],['Оплата-2 · 2025',money(scaled?28600:286000)]])+table(['Год','Исходная','Оплата-1','Оплата-2'],yearlyPayments.map(([y,k,v])=>[y,money(v),y===2023&&removed?'2 строки удалены':money(v),money(y===2025&&scaled?v/10:v)]))+'<p>7-01 · 9 строк в «Образование-1». 7-02 · 16 строк в «Список+Дети».</p>';
   for(const b of pane.querySelectorAll('[data-change]'))b.disabled=({remove:removed,restore:!removed,scale:scaled,reset:!removed&&!scaled})[b.dataset.change];
  }else{
   const a=[get('a'),get('b')].map(x=>x.trim().replace(',','.'));
   const total=Number(a[0])+Number(a[1]);
   out.innerHTML=a.every(x=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x))&&Number.isFinite(total)?'<div class="result">Сумма · '+esc(total.toLocaleString('ru-RU',{maximumFractionDigits:12}))+'</div>':'Введите два числа.';
  }
 }
 if(n===3)pane.querySelector('#db-pay').max=1e12;
 pane.querySelector('.access-fields').oninput=draw;
 pane.querySelectorAll('[data-change]').forEach(button=>button.onclick=()=>{
  const op=button.dataset.change;
  if(op==='remove')removed=true;
  if(op==='restore')removed=false;
  if(op==='scale')scaled=true;
  if(op==='reset')scaled=removed=false;
  draw();
 });
 if(n===8)pane.querySelector('[data-show-edu]').onclick=()=>{const el=pane.querySelector('#education');el.hidden=!el.hidden};
 draw();
 const queries=Object.entries(ACCESS_DATA.queries[n]||{});
 if(queries.length){
  const section=document.createElement('section');section.className='panel';
  section.innerHTML='<h3>Запросы Access</h3>'+choose('db-query','Запрос',queries.map(([k],i)=>[i,k]))+'<pre class="code"></pre><button class="tool">Скачать SQL</button>';
  pane.append(section);
  const selector=section.querySelector('select');
  selector.onchange=()=>section.querySelector('pre').textContent=queries[+selector.value][1];
  section.querySelector('button').onclick=()=>download('access-'+n+'-'+(+selector.value+1)+'.sql',queries[+selector.value][1]);
  selector.onchange();
 }
}
function compareAccess(container,e,item){
 const course=e.n==='Курсовая',key=course?'13':e.n;
 const part=course?item.n.slice(1):item.n.split('.')[1];
 const prefix=course?'КР '+part.padStart(2,'0'):'ЛР '+key.padStart(2,'0')+'-'+part.padStart(2,'0');
 const pair=Object.entries(ACCESS_DATA.queries[key]||{}).find(([name])=>name.startsWith(prefix+' '));
 if(!pair)return;
 const box=document.createElement('details');box.className='access-comparison source-view';
 box.innerHTML='<summary>'+esc(pair[0])+' · Access</summary><pre class="code">'+esc(pair[1])+'</pre><button class="tool">Скачать запрос из Access</button>';
 box.querySelector('button').onclick=()=>download('access-'+item.n+'.sql',pair[1]);
 container.querySelector('.engineering-example .source-view').after(box);
}
function staffingLab(C){
 // Reuse public course examples. K9 gives the combined allowance and K5 the gross.
 const results=n=>ACADEMIC_EXAMPLES['db:Курсовая'].examples.find(q=>q.n==='K'+n).rows;
 const hazardRate={'Сборка':12,'Контроль':4,'Логистика':0,'Монтаж':8};
 const staff=results(4).map(([id,line])=>{
  const [dept,title]=line.split(' / ');
  const [,additive,gross]=results(9).find(([key])=>key===id);
  // In this variant all base salaries are whole roubles and the multiplier is in [1,2).
  const base=Math.floor(additive)-1,hazard=hazardRate[dept];
  return {uid:String(id),job:title.split(',')[0],base,dep:{dept,hazard},extra:Math.round((gross/base-1)*100)-hazard};
 });
 for(const [id,job] of results(8))staff.push({uid:String(id),job});
 const section=document.createElement('section');
 section.className='panel access-model';
 section.innerHTML='<h2>Штатное расписание</h2><p>Вариант № 9 · 9 штатных единиц · 5 подразделений</p>'+
  '<label>Штатная единица<select id="job-id">'+optionList(staff.map(u=>[u.uid,u.uid+' · '+u.job+' · '+(u.dep?.dept||'Без подразделения')]))+'</select></label>'+
  '<div id="pay-fields"><div class="model-fields">'+numberField('academic-base','Оклад, ₽',50000,0,.01)+numberField('academic-hazard','Вредность, %',12)+numberField('academic-extra','Надбавка, %',5)+numberField('academic-tax','Учебный налог, %',13)+'</div><button id="pay-reset" class="tool">Вернуть исходные значения</button></div>'+
  '<div id="academic-live-output" aria-live="polite"></div><details><summary>К6 · фонд окладов по подразделениям</summary><div id="dept-fund"></div></details>';
 C.prepend(section);
 const job=section.querySelector('#job-id'),fields=[...section.querySelectorAll('input')],box=section.querySelector('#pay-fields'),out=section.querySelector('#academic-live-output');
 fields[3].max=100;
 const funds=results(6).map(([dept,count,fund])=>[dept,fund]);
 section.querySelector('#dept-fund').innerHTML=studyBars(funds,'Исходный фонд, ₽')+'<p>Оклад № 109 не включён в фонд подразделений.</p>';
 function run(){
  if(box.hidden)return;
  const [base,hazard,extra,tax]=fields.map(f=>f.valueAsNumber);
  const gross=Math.round(base*(100+hazard+extra))/100,withheld=Math.round(gross*tax)/100;
  if(fields.some(f=>!f.checkValidity())||!Number.isSafeInteger(Math.round(gross*100))){
   out.dataset.invalid='true';out.textContent='Проверьте значения полей и точность суммы.';return;
  }
  out.removeAttribute('data-invalid');
  out.innerHTML=metrics([['Начислено',money(gross)],['Удержано',money(withheld)],['К выдаче',money(gross-withheld)]])+
   '<p>К5 · '+money(base)+' × (1 + '+fmt(hazard)+'% + '+fmt(extra)+'%) = '+money(gross)+'</p>'+
   studyBars([['Начислено',gross],['Удержано',withheld],['К выдаче',gross-withheld]],'Расчёт выплаты, ₽')+
   '<details><summary>К9 · две трактовки формулы</summary>'+table(['Формула','Результат'],[['Оклад + (1 + доли надбавок)',money(base+1+(hazard+extra)/100)],['Оклад × (1 + доли надбавок)',money(gross)]])+'</details>';
 }
 function reset(){
  const u=staff.find(x=>x.uid===job.value);
  box.hidden=!u.dep;
  out.removeAttribute('data-invalid');
  if(!u.dep){
   out.innerHTML='<p class="result">К8 · Аналитик № 109</p><p>В таблице Allocation нет связи с подразделением. Поэтому эта единица не попадает в расчёт К5.</p>';return;
  }
  fields.forEach((f,i)=>f.value=[u.base,u.dep.hazard,u.extra,13][i]);
  run();
 }
 job.onchange=reset;section.querySelector('#pay-reset').onclick=reset;
 box.oninput=run;reset();
}
