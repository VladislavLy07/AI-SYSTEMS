// Preserve saved routes and progress keys for the original independent project.
{
 const course=SUBJECTS.find(s=>s.id==='vmip');
 course.lead='Анализ текста и финансовая математика';
 course.labs[0]=['Демо','Информационный компас','Самостоятельный проект · анализ текста, ключевые слова, краткое содержание и расчёт вклада.'];
}

function studyBars(rows,label){
 const max=Math.max(1,...rows.map(row=>row[1]));
 return '<figure class="study-bars"><figcaption>'+esc(label)+'</figcaption>'+rows.map(([name,value])=>
 '<div><span>'+esc(name)+'</span><meter min="0" max="'+max+'" value="'+value+'" aria-label="'+esc(name)+'"></meter><b>'+esc(fmt(value))+'</b></div>').join('')+'</figure>';
}

// Same tokenizer, sentence ranking and TXT export as the standalone Information Compass.
function compassStudy(pane){
 const doc=new DOMParser().parseFromString(FILES['modules/02-vmip/information-compass.html'].content,'text/html');
 pane.innerHTML='<div class="study-switch"><button class="tool" aria-pressed="true">Анализ текста</button><button class="tool" aria-pressed="false">Расчёт вклада</button></div><div class="word-study"></div><div class="money-study" hidden></div>';
 const wordsPane=pane.querySelector('.word-study'),cash=pane.querySelector('.money-study');
 const grid=doc.querySelector('#compass + .grid');
 grid.className='word-grid';
 grid.querySelectorAll('button').forEach(button=>button.className='tool');
 wordsPane.append(grid);
 vmip(cash);
 const tabs=[...pane.querySelectorAll('.study-switch button')];
 grid.querySelector('#keywords').before(Object.assign(document.createElement('small'),{textContent:'Нажмите на слово, чтобы найти его в тексте.'}));
 tabs.forEach((button,i)=>button.onclick=()=>{
  wordsPane.hidden=i===1;cash.hidden=i===0;
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===button)));
 });
const SAMPLE="Информационная система помогает организовать данные и ускорить поиск. Программные алгоритмы позволяют выделять ключевые слова и находить повторения. Анализ текста превращает неструктурированные данные в понятные показатели. Данные можно обрабатывать локально без отправки на сервер. Такой подход полезен при работе с учебными материалами и деловой документацией. Алгоритмы помогают проверить качество информации и подготовить краткое содержание.";
function analyze(source) {
 const text=String(source).trim();
 const words=s=>s.toLocaleLowerCase('ru').match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[];
 const stop=new Set('а и в во на не но с со к ко у о об от до по из за для или же что это как так при мы вы он она они я ты его ее её их то ли бы уже еще ещё если где когда который которая которые быть есть'.split(' '));
 const tokens=words(text);
 const units=(text.match(/[^.!?…\n]+(?:[.!?…]+|$)|[^.!?…\n]+(?=\n)/gu)||[]).map(s=>s.trim()).filter(s=>words(s).length);
 const counts=new Map();
 for(const w of tokens)if(w.length>2&&!stop.has(w)&&/\p{L}/u.test(w))counts.set(w,(counts.get(w)||0)+1);
 const keywords=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ru')).slice(0,8);
 const unique=new Set(tokens);
 const lines=text.split(/\r?\n/).map(x=>x.trim().replace(/\s+/g,' ').toLocaleLowerCase('ru')).filter(Boolean);
 const duplicates=lines.length-new Set(lines).size;
 const seen=new Set();
 const ranked=units.map((sentence,index)=>{const ts=words(sentence);const score=[...new Set(ts)].reduce((acc,w)=>acc+(counts.get(w)||0),0)/Math.sqrt(ts.length||1);return {sentence,index,score,key:ts.join(' ')}}).filter(x=>{if(seen.has(x.key))return false;seen.add(x.key);return true;});
 const summary=ranked.sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,Math.min(3,Math.max(1,Math.ceil(ranked.length/3)))).sort((a,b)=>a.index-b.index).map(x=>x.sentence);
 return {characters:[...text].length,words:tokens.length,unique:unique.size,sentences:units.length,duplicates,minutes:tokens.length?Math.max(1,Math.ceil(tokens.length/180)):0,keywords,summary};
}
function init(){
 const $=id=>document.getElementById(id);
 function render(){
  const raw=$('source').value;
  const r=analyze(raw);
  $('length').textContent='Слов · '+r.words+'   /   Предложений · '+r.sentences;
  $('length').title=raw.length+' / 30 000 символов';
  for(const [id,value] of Object.entries({words:r.words,unique:r.unique,sentences:r.sentences,duplicates:r.duplicates,minutes:r.minutes,characters:r.characters}))$(id).textContent=String(value);
  $('keywords').replaceChildren();$('summary').replaceChildren();
  if(!r.keywords.length)$('keywords').textContent='Нет значимых слов.';
  r.keywords.forEach(([word,count])=>{
   const row=document.createElement('button');row.type='button';row.className='keyword';
   row.title='Найти в тексте';row.setAttribute('aria-label',word+' · '+count+' · найти в тексте');
   let next=0;
   row.onclick=()=>{
    const hits=[...raw.matchAll(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)].filter(m=>m[0].toLocaleLowerCase('ru')===word);
    if(!hits.length)return;
    const pos=next++%hits.length,hit=hits[pos],src=$('source');
    src.focus();src.setSelectionRange(hit.index,hit.index+hit[0].length);
    $('length').textContent='«'+word+'» · '+(pos+1)+' из '+hits.length;
   };
   const label=document.createElement('span');label.textContent=word;
   const bar=document.createElement('progress');bar.max=r.keywords[0][1];bar.value=count;bar.setAttribute('aria-label',word);
   const num=document.createElement('strong');num.textContent=String(count);row.append(label,bar,num);$('keywords').append(row);
  });
  if(!r.summary.length)$('summary').textContent='Введите текст, чтобы получить краткое содержание.';
  r.summary.forEach(sentence=>{const p=document.createElement('p');p.textContent=sentence;$('summary').append(p)});
  $('export').disabled=!r.words;
  return r;
 }
 $('source').addEventListener('input',render);
 $('example').addEventListener('click',()=>{$('source').value=SAMPLE;render()});
 $('clear').addEventListener('click',()=>{$('source').value='';render();$('source').focus()});
 $('export').addEventListener('click',()=>{const r=render();const report=['AI SYSTEMS · Информационный компас','Слов: '+r.words,'Уникальных слов: '+r.unique,'Предложений: '+r.sentences,'Символов: '+r.characters,'Повторных строк: '+r.duplicates,'Чтение (мин, 180 слов/мин): '+r.minutes,'','Ключевые слова:',...r.keywords.map(([w,n])=>w+' — '+n),'','Краткое содержание:',...r.summary].join('\n');const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='AI_SYSTEMS_text_report.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 $('source').value=SAMPLE;render();
}

 init();
}
let defenseRoute='',defenseStep=0;
const stagesOfDefense=['Цель работы','Постановка задачи','Исходные данные','Демонстрация','Результаты','Вывод','Код и документы'];
const savedLab=e=>readStore('experiments',{})[stageKey(e.s,e.i)];
function description(e){
 const work=assignmentFor(e);
 const book=e.s.id==='std'&&sourceReady('modules/07-standards/solutions.json')?stdBook()[e.n]:null;
 return {
  source:work?.source||e.s.source, input:e.s.lead, goal:book?.[0]?.text||e.title, task:e.detail,
  variant:e.s.id==='std'?'В примере используется вариант № 3.':'См. исходное задание'
 };
}

const numberField=(id,label,value,min=0,step='any')=>'<label>'+esc(label)+'<input type="number" id="'+id+'" required min="'+min+'" step="'+step+'" value="'+value+'"></label>';
const originalPlan=()=>structuredClone(DATA.schedule);
let workingPlan;
function calculatePlan(rows){
 for(const row of rows){row.es=Math.max(0,...row.deps.map(id=>rows[id-1].ef));row.ef=row.es+row.dur}
 const days=Math.max(...rows.map(row=>row.ef));
 for(const row of [...rows].reverse()){const children=rows.filter(r=>r.deps.includes(row.id));row.lf=children.length?Math.min(...children.map(c=>c.ls)):days;row.ls=row.lf-row.dur;row.slack=row.ls-row.es}
 return days;
}
// Each function returns its own intermediate values for the displayed calculation.
function reliabilityAt(t){
 const rate=11/2.4;
 return {rate,exponent:-rate*t,reliability:Math.exp(-rate*t)};
}
function estimateDefects(a,b,c){
 if(c>Math.min(a,b))throw Error('Общих ошибок больше, чем нашла одна из групп');
 if(![a,b,c].every(x=>Number.isSafeInteger(x)&&x>0)||!Number.isSafeInteger(a*b))throw Error('Введите положительные целые количества ошибок в пределах точности расчёта');
 const total=a*b/c,seen=a+b-c;
 return {total,seen,remaining:total-seen};
}
function testReliability(t,n,c,n0,m,p){
 const v=3e-7,T0=p/(v*v*n0),exponent=c*t/(n0*m/n*T0),T=T0*Math.exp(exponent);
 const failure=-Math.expm1(-t/T);
 return {T0,exponent,T,failure,reliability:Math.exp(-t/T)};
}
const standardModels={4:reliabilityAt,5:estimateDefects,6:testReliability};
function explainStandard(i,values){
 const result=standardModels[i](...values);
 if(!Object.values(result).every(Number.isFinite))throw Error('Значения выходят за пределы точности расчёта');
 if(i===4){
  const {rate,exponent,reliability}=result;
  return {summary:'Условная интенсивность λ = '+fmt(rate)+' ч⁻¹. R(t) = '+reliability.toFixed(6),
   steps:[['Интенсивность λ','11 / 2,4',rate.toFixed(6)+' ч⁻¹'],['Показатель степени','−λ × '+fmt(values[0]),exponent.toFixed(6)],['Вероятность безотказной работы','exp(−λ × t)',reliability.toFixed(6)]]};
 }
 if(i===5){
  const [a,b,c]=values,{total,seen,remaining}=result;
  return {summary:'Оценка всего: '+fmt(total)+' · найдено: '+seen+' · осталось: '+fmt(remaining),
   steps:[['Оценка числа ошибок',a+' × '+b+' / '+c,fmt(total)],['Найдено без повторов',a+' + '+b+' − '+c,seen],['Осталось по оценке',fmt(total)+' − '+seen,fmt(remaining)]]};
 }
 const [t,n,c,n0,m,p]=values,{T0,exponent,T,failure,reliability}=result;
 return {summary:'При допущении V = 3 × 10⁻⁷: R(t) = '+reliability.toPrecision(16)+' · вероятность отказа ≈ '+failure.toExponential(3),
  steps:[['Начальная наработка T₀',p+' / ((3 × 10⁻⁷)² × '+n0+')',T0.toExponential(6)+' ч'],['Показатель степени',c+' × '+t+' / ('+n0+' × '+m+' / '+n+' × T₀)',exponent.toExponential(6)],['Наработка T','T₀ × exp('+exponent.toExponential(4)+')',T.toExponential(6)+' ч'],['Вероятность отказа','1 − exp(−'+t+' / T)',failure.toExponential(6)]]};
}
function enhanceModel(C,e){
 if(e.s.id==='std'&&e.i<3){
  const duration=C.querySelector('#stageDays');if(duration)duration.onchange=()=>{if(!duration.reportValidity())return;workingPlan[selectedStage-1].dur=duration.valueAsNumber;writeStore('planDurations',workingPlan.map(r=>r.dur));std(C);enhanceModel(C,e);bindFigures(C)};
 }
 if(e.s.id==='std'&&[4,5,6].includes(e.i)){
  const box=C.querySelector('#modelControls');if(!box)return;
  const fields=e.i===4?[['exposure','Время наблюдения, ч',.1]]:e.i===5?[['groupA','Первая группа',13,1,1],['groupB','Вторая группа',15,1,1],['common','Общие ошибки',5,1,1]]:[['hours','Время испытаний, ч',16],['bugs','Выявлено ошибок',40,1,1],['compression','Коэффициент сжатия',6,0.001],['initial','Первоначальные ошибки',70,1,1],['target','Заданная наработка',4,.001],['operators','Операторы',1400,1,1]];
  box.innerHTML='<div class="model-fields">'+fields.map(f=>numberField(...f)).join('')+'</div><output id="modelValue"></output>';
  box.insertAdjacentHTML('beforeend','<section id="calculationSteps"></section><div class="actions"><button type="button" class="tool" id="resetModel">Вернуть исходные значения</button><button type="button" class="tool" id="exportSteps">Скачать ход расчёта · CSV</button></div>');
  const trace=box.querySelector('#calculationSteps'),save=box.querySelector('#exportSteps'),out=box.querySelector('#modelValue');
  const controls=fields.map(([id])=>box.querySelector('#'+id));
  out.setAttribute('aria-live','polite');
  box.querySelector('#resetModel').onclick=()=>{controls.forEach((field,i)=>field.value=fields[i][2]);calc()};
  function calc(){
   trace.replaceChildren();save.disabled=true;save.onclick=null;out.removeAttribute('data-invalid');
   try{
    if(controls.some(f=>!f.checkValidity()||!Number.isFinite(f.valueAsNumber)))throw Error('Проверьте границы параметров');
    const values=controls.map(f=>f.valueAsNumber),current=explainStandard(e.i,values);
    const changed=fields.some((f,i)=>f[2]!==values[i]);
    out.textContent=current.summary;
    trace.innerHTML=reliabilityPlot(e.i,values)+'<h4>Ход расчёта</h4>'+table(['Шаг','Подстановка','Результат'],current.steps)+(changed?'<p>Исходный расчёт — '+esc(explainStandard(e.i,fields.map(f=>f[2])).summary)+'</p>':'');
    save.onclick=()=>download('std-'+e.n+'-steps.csv',academicCSV(['ЛР '+e.n,'Параметр или выражение','Значение'],[...fields.map((f,i)=>['Ввод',f[1],values[i]]),...current.steps,['Итог','',current.summary]]),'text/csv;charset=utf-8');
    save.disabled=false;
   }catch(error){out.textContent=error.message;out.dataset.invalid='true'}
   }box.oninput=calc;calc();
 }
 if(e.s.id==='db'&&e.i===0){C.insertAdjacentHTML('beforeend','<section class="panel"><h3>CRUD · локальная учебная таблица</h3><p>Отдельный набор тестовых записей в этом браузере.</p><form id="sampleForm"><label>Название записи<input required maxlength="100" id="sampleName"></label><button class="tool">Сохранить запись</button></form><div id="sampleRows"></div></section>');let editing=null;
 const draw=()=>{const rows=readStore('specimens',[]);$('#sampleRows').innerHTML=rows.map(r=>'<div class="list-item"><span>'+esc(r.name)+'</span><button class="tool" data-edit="'+r.id+'">Изменить</button><button class="tool" data-remove="'+r.id+'">Удалить</button></div>').join('')||'<p class="empty">Добавьте первую запись.</p>';$('#sampleRows').onclick=event=>{const b=event.target;if(b.dataset.edit){editing=+b.dataset.edit;$('#sampleName').value=rows.find(r=>r.id===editing).name}if(b.dataset.remove){writeStore('specimens',rows.filter(r=>r.id!==+b.dataset.remove));editing=null;$('#sampleName').value='';draw()}}};$('#sampleForm').onsubmit=ev=>{ev.preventDefault();const rows=readStore('specimens',[]),name=$('#sampleName').value.trim();if(!name)return;const id=editing??Math.max(0,...rows.map(r=>r.id))+1;writeStore('specimens',[...rows.filter(r=>r.id!==id),{id,name}]);editing=null;ev.target.reset();draw()};draw()}

}
function inputs(C){return [...C.querySelectorAll('input[id],select[id]')].filter(el=>!['labSelect','stageDays','sampleName'].includes(el.id)&&el.type!=='file')}
function readResult(C,e){
 const pick=sel=>{const el=C.querySelector(sel);return (el?.innerText||el?.textContent||'').trim()};
 if(extraFor(e))return pick('#extra-result');
 if(e.s.id==='server'&&C.querySelector('#exResult'))return pick('#exResult');
 if(e.s.id==='vmip'&&C.querySelector('.word-study:not([hidden])'))return 'Слов: '+pick('#words')+' · Уникальных: '+pick('#unique')+' · Предложений: '+pick('#sentences');
 if(C.querySelector('#access-output'))return pick('#access-output');
 const primary={db:'#count',vmip:'#calcResult',iis:'.metrics',isit:'#queryResult, #rights, #emp',design:'#nodeDetail',server:'#http-help',std:'#modelValue, .stage-info'};
 return [e.s.id==='server'?pick('#exResult')||pick('#http-help'):pick('#academic-live-output'),pick('#engineering-status'),pick('#apiResult')||pick('#serverLab table'),pick('#engineering-output')||pick(primary[e.s.id])||pick('#stdLab h4, #designLab h3, #serverLab h3, h2')||e.title].filter(Boolean).join('\n').slice(0,5000)
}

/* Academic calculation layer. Saved artifacts remain immutable; live outputs are separately exportable. */
function academicCSV(cols,rows){
 const cell=v=>{let s=String(v??'');if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 return '\uFEFF'+[cols,...rows].map(r=>r.map(cell).join(';')).join('\r\n');
}
function academicClean(raw,limit){
 if(!Number.isFinite(limit)||limit<=0)throw Error('Введите положительную границу времени');
 const seen=new Set(),rows=[],changes=[],originals=[];let duplicates=0,invalid=0,missing=0;
 for(const r of raw){
  const key=JSON.stringify(r);if(seen.has(key)){duplicates++;changes.push([r.id,'Точный дубль',r.hours,'Строка удалена']);continue}seen.add(key);originals.push(r);
  const c=String(r.category??'').trim().toLowerCase();
  const blank=r.hours===null||r.hours===undefined||String(r.hours).trim()==='';
  const value=blank?null:Number(r.hours);
  if(blank)missing++;else if(!Number.isFinite(value)||value<0||value>limit)invalid++;
  rows.push({...r,category:c.charAt(0).toUpperCase()+c.slice(1),hours:value!==null&&Number.isFinite(value)&&value>=0&&value<=limit?value:null});
 }
 const valid=rows.map(r=>r.hours).filter(v=>v!==null).sort((a,b)=>a-b);
 if(!valid.length)throw Error('Нет допустимых значений для вычисления медианы');
 const mid=Math.floor(valid.length/2),median=valid.length%2?valid[mid]:(valid[mid-1]+valid[mid])/2;
 let j=0;
 for(const row of rows){
  const original=originals[j++];
  if(original.category!==row.category)changes.push([row.id,'Категория',original.category,row.category]);
  if(row.hours===null){
   const blank=original.hours==null||String(original.hours).trim()==='';
   changes.push([row.id,blank?'Пропуск, ч':'Вне диапазона, ч',blank?'Пусто':original.hours,median]);
   row.hours=median;
  }
 }
 const groups=new Map();for(const r of rows){const a=groups.get(r.category)||[];a.push(r.hours);groups.set(r.category,a)}
 const summary=[...groups].map(([k,a])=>[k,a.length,a.reduce((s,v)=>s+v,0)/a.length,Math.min(...a),Math.max(...a)]);
 return {rows,duplicates,invalid,missing,median,summary,changes,unique:new Set(rows.map(r=>r.id)).size===rows.length};
}
function academicLive(C,e){
 const name=e.s.id+'-'+e.n;
 if(e.s.id==='iis'&&e.n==='1'){
  const reference=C.querySelector('h2');
  if(reference)reference.textContent='Исходный результат Python при пороге 72 ч';
  C.insertAdjacentHTML('afterbegin','<section class="panel"><h2>Очистка данных</h2><p>Меняйте порог в часах. Значения выше порога заменяются медианой. В исходном расчёте Python порог равен 72 ч.</p><div class="model-fields">'+numberField('academic-limit','Максимум часов',72,.01)+'</div><div id="academic-live-output" aria-live="polite"></div><div id="cleanTrace"></div><div class="actions"><button class="tool" id="academic-csv">Скачать пересчитанный CSV</button><button class="tool" id="changesCSV">Скачать журнал изменений · CSV</button><button class="tool" id="resetLimit">Вернуть 72 ч</button></div></section>');
  const baseline=document.createElement('details');
  baseline.className='panel python-baseline';
  baseline.innerHTML='<summary>Сравнить с исходным расчётом Python · 72 ч</summary>';
  baseline.append(...[...C.children].slice(1));C.append(baseline);
  const input=C.querySelector('#academic-limit'),out=C.querySelector('#academic-live-output'),button=C.querySelector('#academic-csv');let result;
  const trace=C.querySelector('#cleanTrace'),changesCSV=C.querySelector('#changesCSV'),headers=['ID','Причина','Было','Стало'];
  C.querySelector('#resetLimit').onclick=()=>{input.value=72;input.dispatchEvent(new Event('input',{bubbles:true}))};
  changesCSV.onclick=()=>{if(result)download(name+'-changes.csv',academicCSV(headers,result.changes),'text/csv;charset=utf-8')};
  const recalc=()=>{try{
   if(!input.checkValidity())throw Error('Укажите границу от 0,01 ч');
   result=academicClean(DATA.raw,input.valueAsNumber);
   const replaced=result.missing+result.invalid,valid=result.rows.length-replaced;
   let comparison=C.querySelector('#clean-compare');
   if(!comparison){comparison=document.createElement('section');comparison.id='clean-compare';comparison.className='panel';C.insertBefore(comparison,baseline)}
   const omitted=new Set(result.changes.filter(x=>x[1].startsWith('Вне диапазона')).map(x=>x[0]));
   const kept=result.rows.filter(x=>!omitted.has(x.id));
   const summary=rows=>[rows.length,(rows.reduce((s,x)=>s+x.hours,0)/rows.length).toFixed(3)];
   comparison.innerHTML='<h3>Два способа обработки аномалий</h3><p>В обоих случаях удалён точный дубль и заполнены пропуски. Сравните влияние замены и удаления недопустимых значений на среднее время.</p>'+table(['Способ','Строк','Среднее, ч'],[['Замена медианой',...summary(result.rows)],['Удаление аномалий',...summary(kept)]]);

   trace.innerHTML='<h3>Как изменились строки</h3><p>Медиана рассчитана по '+valid+' допустимым значениям. Заменено длительностей — '+replaced+'. Удалено дублей — '+result.duplicates+'.</p>'+table(headers,result.changes.slice(0,8))+(result.changes.length>8?'<details><summary>Остальные изменения ('+(result.changes.length-8)+')</summary>'+table(headers,result.changes.slice(8))+'</details>':'');
   changesCSV.disabled=false;out.removeAttribute('data-invalid');
   out.innerHTML=metrics([['До очистки',DATA.raw.length],['После',result.rows.length],['Дубли',result.duplicates],['Медиана',fmt(result.median)],['Пропуски',result.missing],['Вне диапазона',result.invalid]])+(result.unique?'':notice('Остались повторяющиеся ID'))+studyBars(result.summary.map(r=>[r[0],r[2]]),'Средняя длительность по категориям, ч')+table(['Категория','N','Среднее, ч','Мин.','Макс.'],result.summary.map(r=>[r[0],r[1],...r.slice(2).map(fmt)]));button.disabled=false}catch(err){result=null;trace.replaceChildren();changesCSV.disabled=true;out.dataset.invalid="true";out.textContent=err.message;button.disabled=true}};
  input.addEventListener('input',recalc);button.onclick=()=>{if(!result)return;const cols=Object.keys(result.rows[0]);download(name+'-live.csv',academicCSV(cols,result.rows.map(r=>cols.map(k=>r[k]))),'text/csv;charset=utf-8')};recalc();
 }
 if(e.s.id==='server'&&/^[1-6]$/.test(e.n)){
  const labData=JS_LABS.find(l=>l.n===Number(e.n));if(!labData)return;
  C.insertAdjacentHTML('beforeend','<section class="panel"><h2>Итоги выполнения заданий</h2><p>Выполняются функции из исходного файла ЛР. Результаты не являются проверкой преподавателем; часы — снимок времени запуска.</p><button class="tool" id="academic-run">Пересчитать всё</button> <button class="tool" id="academic-csv">Скачать результаты CSV</button><div id="academic-live-output" aria-live="polite"></div></section>');
  const out=C.querySelector('#academic-live-output');let rows=[];
  const run=()=>{rows=labData.tasks.map(t=>{try{return [t[0],t[1],displayResult(t[2]()),'Выполнено']}catch(err){return [t[0],t[1],err.message,'Ошибка']}});out.innerHTML=metrics([['Заданий',rows.length],['Выполнено',rows.filter(r=>r[3]==='Выполнено').length],['Ошибки',rows.filter(r=>r[3]==='Ошибка').length]])+table(['№','Задание','Результат','Статус'],rows)};
  C.querySelector('#academic-run').onclick=run;C.querySelector('#academic-csv').onclick=()=>download(name+'-live.csv',academicCSV(['№','Задание','Результат','Статус'],rows),'text/csv;charset=utf-8');run();
 }
 if(e.s.id==='db'&&e.n==='Курсовая')staffingLab(C);
}

let academicQuerySupport={};
const mysqlLabels={
 '1':['Создание пользователя','Выдача прав','Дочерние учётные записи','Разрешённое чтение','Запрет на добавление','Отзыв прав и удаление','Проверка удаления'],
 '2':['Таблица сотрудников','Добавление столбцов','Обновление данных'],
 '3':['Создание базы и таблицы','Структура таблицы','Список баз','Новая запись','Все сотрудники','Имена и почта','Оклад, надбавки и стаж','Число записей','Оклад и фамилия','Загрузка примеров','Возраст старше 30 лет','Веб-разработчики','Оклад до 100 000 включительно','Надбавки свыше 16 000','Бухгалтеры','Фамилии на К','Поиск слова «продавец»','Имена с буквой «к»','Программисты','Средний возраст по должности'],
 'КР1':['Схема медпункта','Наполнение таблиц','Журнал посещений','Поиск по фамилии и дате','Больничный лист','Сводка по пациентам','Целостность связей','Структура таблиц']
};
function queryCaption(item,index,e){
 const title=e.s.id==='isit'&&mysqlLabels[e.n]?.[index];
 return title?(index+1)+' · '+title:item.n+' · '+item.title;
}
function engineeringExamples(container, exampleSet, e){
 const dialect=e.s.id==='isit'?'MySQL':e.n==='Курсовая'?'SQLite':'Access';
 container.innerHTML='<section class="panel engineering-example"><h2>Запросы и результаты</h2>'+
  '<label>Запрос <select id="engineering-query"></select></label>'+
  '<details class="source-view"><summary>Исходный SQL · '+dialect+'</summary><pre class="code" id="engineering-sql"></pre></details>'+
  '<div class="actions"><button type="button" class="tool" id="engineering-run" disabled>Выполнить в SQLite</button>'+
  '<button type="button" class="tool" id="engineering-download-sql">Скачать SQL · '+dialect+'</button>'+
  '<button type="button" class="tool" id="engineering-export">Скачать результат</button></div>'+
  '<p id="engineering-status" role="status"></p><div id="engineering-output"></div></section>';
 const selector=container.querySelector('#engineering-query');
 selector.insertAdjacentHTML('afterend','<small id="query-file"></small>');
 const output=container.querySelector('#engineering-output');
 const status=container.querySelector('#engineering-status');
 const run=container.querySelector('#engineering-run');
 const exp=container.querySelector('#engineering-export');
 selector.replaceChildren(...exampleSet.examples.map((item,index)=>
  new Option(queryCaption(item,index,e),index)));
 const selected=()=>exampleSet.examples[Number(selector.value)];
 const filename=()=>[e.s.id,e.n,selected().n].join('-').replace(/[^a-zA-Z0-9._Ѐ-ӿ-]/g,'-');
 const canRun=()=>e.s.id==='db'&&Boolean(academicQuerySupport[e.n==='Курсовая'?'coursework':'labs']);
 let current,revision=0;
 function paint(item,live){
  current=item;
  const label=live?'Результат SQLite (новое выполнение)':'Сохранённый результат';
  output.innerHTML=Array.isArray(item.rows)
   ? '<h3>'+label+'</h3>'+table(item.cols,item.rows)+'<p class="muted">Строк: '+item.rows.length+'</p>'
   : item.output?'<h3>'+label+'</h3><pre>'+esc(item.output)+'</pre>':'<p>В исходном файле нет вывода. Проверьте условие в SQL.</p><pre class="code">'+esc(item.sql)+'</pre>';
  if(item.rows?.length>1){
   const filter=document.createElement('input');
   filter.type='search';filter.placeholder='Поиск по результату';filter.setAttribute('aria-label',filter.placeholder);
   const count=document.createElement('p');count.setAttribute('role','status');
   output.querySelector('h3').after(filter,count);
   const rows=[...output.querySelectorAll('tbody tr')];
   const headers=[...output.querySelectorAll('th')];
   const body=output.querySelector('tbody');
   const order=rows.map((row,index)=>({row,index}));
   const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'});
   let column=-1,direction=1;
   function update(){
    const q=filter.value.trim().toLowerCase();
    const visible=[];
    for(const entry of order){
     entry.row.hidden=!!q&&![...entry.row.cells].some(c=>c.textContent.toLowerCase().includes(q));
     if(!entry.row.hidden)visible.push(item.rows[entry.index]);
    }
    current={...item,rows:visible};
    exp.disabled=!visible.length;
    count.textContent=q?'Показано '+visible.length+' из '+order.length+' · CSV учитывает фильтр':'';
   }
   if(rows.length>1)headers.forEach((head,i)=>{
    const label=head.textContent;
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.title='Сортировать по столбцу «'+label+'»';
    head.replaceChildren(button);head.setAttribute('aria-sort','none');
    button.onclick=()=>{
     direction=column===i?-direction:1;column=i;
     const number=x=>x!==null&&String(x).trim()!==''&&Number.isFinite(Number(x));
     const numeric=item.rows.every(r=>number(r[i]));
     order.sort((a,b)=>{
      const x=item.rows[a.index][i],y=item.rows[b.index][i];
      return direction*(numeric?Number(x)-Number(y):collator.compare(x??'',y??''))||a.index-b.index;
     });
     headers.forEach((cell,j)=>cell.setAttribute('aria-sort',i===j?(direction===1?'ascending':'descending'):'none'));
     body.replaceChildren(...order.map(o=>o.row));update();
    };
   });
   filter.oninput=update;
  }
  if(!live)explainQuery(output,e,item);
  exp.hidden=exp.disabled=!Array.isArray(item.rows)&&!item.output;
  exp.textContent=Array.isArray(item.rows)?'Скачать CSV':'Скачать вывод · TXT';
 }
 function updateRunMode(){
  run.hidden=!canRun();
  run.disabled=!canRun();
  if(e.s.id==='isit')status.textContent='Скрипт можно выполнить в MySQL 8.';
  else if(!canRun())status.textContent=e.n==='Курсовая'
   ? 'Для выполнения запроса запустите локальный сервер.'
   : 'Для запуска SQL нужна локальная база SQLite.';
  else status.textContent=dialect==='Access'?'При запуске запрос адаптируется для SQLite.':'';
 }
 function show(){
  revision++;
  const note=container.querySelector('.access-comparison');
  if(note)note.remove();
  if(e.n==='Курсовая')compareAccess(container,e,selected());
  container.querySelector('#query-file').textContent=e.s.id==='isit'?selected().title:'';
  container.querySelector('#engineering-sql').textContent=selected().sql;
  if(dialect==='Access'){
   const [labNum,index]=selected().n.split('.');
   const id='ЛР '+labNum.padStart(2,'0')+'-'+index.padStart(2,'0');
   const original=Object.entries(ACCESS_DATA.queries[labNum]).find(([k])=>k.startsWith(id+' '));
   if(original){
    container.querySelector('#query-file').textContent=original[0]+' · Строк по отчёту Access: '+ACCESS_DATA.counts[selected().n];
    container.querySelector('#engineering-sql').textContent=original[1];
   }
  }
  paint(selected(),false);
  updateRunMode();
 }
 run.onclick=async()=>{
  if(!canRun())return;
  const token=++revision;
  const params=new URLSearchParams({work:e.n,index:selector.value});
  run.disabled=true;
  status.textContent='Выполнение SQL…';
  try{
   const response=await fetch('./api/academic-query?'+params,{signal:AbortSignal.timeout(10000)});
   const result=await response.json();
   if(!response.ok)throw Error(result.error||('HTTP '+response.status));
   if(token!==revision||!container.isConnected)return;
   paint(result,true);
   status.textContent='Источник: '+result.source;
  }catch(error){
   if(token===revision)status.textContent='Выполнить SQL не удалось. '+error.message;
  }finally{if(token===revision)run.disabled=false;}
 };
 container.querySelector('#engineering-download-sql').onclick=()=>
  download(filename()+'-'+dialect.toLowerCase()+'.sql',container.querySelector('#engineering-sql').textContent,'text/plain;charset=utf-8');
 exp.onclick=()=>{
  if(Array.isArray(current.rows))download(filename()+'.csv',academicCSV(current.cols,current.rows),'text/csv;charset=utf-8');
  else if(current.output)download(filename()+'.txt',current.output);
 };
 selector.onchange=show;
 container.addEventListener('academic-server-ready',updateRunMode);
 show();
}
function labExecution(e,examples){
 const subject=e.s.id,n=e.n;
 let mode='Учебная демонстрация',steps='Измените входные данные, если доступны поля, и изучите результат.',code='',source='';
 if(extraFor(e)){mode=extraFor(e)[4];steps=extraFor(e)[5]}
 else if(examples){
  mode=subject==='isit'?'Сохранённый вывод MySQL · запуск отдельно':'SQL · сохранённый вывод / локальный SQLite';
  steps=subject==='isit'?'Выберите точный запрос, прочитайте SQL, сравните сохранённый результат. Для фактического выполнения необходим MySQL.':'Выберите запрос. SQL виден сразу. На GitHub Pages результат сохранённый; локальный backend выполняет запрос с подключённой базой.';
 }else if(subject==='iis'&&n==='1'){
  mode='Выполняется JavaScript в браузере';steps='Исходные строки → удалить дубли → нормализовать категории → проверить длительность → заполнить медианой → сгруппировать. Измените максимум часов и сравните итог.';code=academicClean.toString();source='modules/03-iis/analysis.py';
 }else if(subject==='server'&&/^[1-6]$/.test(n)){
  mode='Выполняется JavaScript в браузере';steps='Введите параметры в редактируемый пример. Ниже доступны все пункты выбранной ЛР: запуск, исходный код и отдельный результат. Автоматический прогон выполняет тот же набор функций.';source='modules/06-server/lab-solutions.js';
 }else if(subject==='server'){
  mode='Сохранённые испытания · запуск сервера локально';
  steps=n==='8'?'Сервер использует каталог web с файлами 1.1.html, 1.2.html и изображениями images/drink.jpg и images/sushi.jpg. В полном ZIP по СИТ эти ресурсы находятся в папке web. Распакуйте архив, запустите node lab8.cjs и откройте http://127.0.0.1:8088/.':n==='9'?'Распакуйте проект Express. В папке проекта выполните npm ci, затем npm start. Откройте http://127.0.0.1:3000/#api, создайте заявку через POST и найдите её через GET. На сайте доступны предпросмотр страницы и сохранённые проверки.':'В Linux выполните g++ -std=c++17 socket10.cpp -o sit10 и запустите ./sit10. Откройте http://127.0.0.1:8000/demo?lab=10 и проверьте метод и путь.';
  source=n==='8'?'delivery/server/works/lab8.cjs':n==='9'?'delivery/server/defense/server.js':'delivery/academic/server/socket10.cpp';
 }else if(subject==='std'&&e.i<3){
  mode='Выполняется JavaScript в браузере';steps='Выберите этап и измените длительность. Прямой проход рассчитывает ранние даты, обратный — поздние даты и резерв. Таблица и диаграмма обновляются.';code=calculatePlan.toString();source='modules/07-standards/schedule.py';
 }else if(subject==='std'&&[4,5,6].includes(e.i)){
  mode='Выполняется JavaScript в браузере';steps='Меняйте параметры в полях. Используются формулы исходного варианта; допущения и постоянные показаны вместе с результатом.';source='modules/07-standards/engineering.md';code=standardModels[e.i].toString();
 }else if(subject==='design'||subject==='std'){
  mode='Проектный документ / модель';steps='Результат — схема, спецификация или техническая документация. Изучите материалы выбранной работы и скачайте её отдельный отчёт. Численный пересчёт здесь не предусмотрен.';
 }else if(subject==='vmip'&&n==='Демо'){
  mode='Выполняется JavaScript в браузере';steps='Вставьте текст для анализа или выберите расчёт вклада. Сумма вычисляется по формуле S = P × (1 + r / 1200)^n. ';source='modules/02-vmip/calculation.py';
 }else if(subject==='db'&&+n<=8){
  mode='Проверка в Microsoft Access';steps=e.detail;
 }else if(subject==='db'&&n==='Демо'){
  mode='Поиск по снимку / локальный SQLite';steps='Введите запрос и сегмент. На GitHub Pages фильтруются встроенные учебные данные; с backend — выполняется запрос к локальному SQLite.';source='modules/01-databases/queries.sql';
 }else {mode='Задание требует уточнения';steps='Нет подтверждённого полного задания для этой работы.'}
 if(source&&!code&&FILES[source]?.encoding==='text')code=FILES[source].content;
 return '<section class="panel lab-execution"><h2>Как выполняется работа</h2><strong class="execution-mode">'+esc(mode)+'</strong><p>'+esc(steps)+'</p>'+
 (code?'<details class="source-view"><summary>'+esc(code&&code.startsWith('function ')?'Исполняемый код JavaScript':source?'Исходный код и формулы':'Алгоритм выполнения')+'</summary><pre class="code">'+esc(code)+'</pre></details>':'')+'</section>';
}
let labObserver=null;
function disposeLabObserver(){if(labObserver){labObserver.disconnect();labObserver=null}}
function demo(s){
 disposeLabObserver();
 const C=$('#content'),e=entries().find(x=>x.s.id===s.id&&x.i===lab);if(!C||!e)return;
 const key=stageKey(s,lab),saved=savedLab(e),examples=ACADEMIC_EXAMPLES[s.id+':'+e.n];workingPlan??=originalPlan();
 const related=listedWorks(s),at=related.findIndex(x=>x.i===e.i);
 const needed=s.id==='std'?'modules/07-standards/solutions.json':s.id==='design'&&e.i<3?'delivery/academic/design/design-lr'+e.n+'.html':null;
 const durations=readStore('planDurations',null);if(e.s.id==='std'&&e.i<3&&Array.isArray(durations)&&durations.length===workingPlan.length)durations.forEach((v,i)=>{if(Number.isInteger(v)&&v>0&&v<=365)workingPlan[i].dur=v});
 const label=extraFor(e)?'Дополнительная работа':e.n==='Курсовая'?'Курсовая работа':e.n==='КР1'?'Контрольная · вариант № 9':e.n==='Демо'?(s.id==='db'?'Дополнительный практикум':'Самостоятельный проект'):/^\d/.test(e.n)?'Лабораторная работа № '+e.n:faculty[s.id];
 C.innerHTML='<div class="study-work"><aside class="study-guide panel"><header><span>'+esc(label)+'</span><h1>'+esc(e.title)+'</h1><p>'+(/^\d/.test(e.n)?nameLines(s):esc(s.id==='vmip'?'ВМИП':s.short))+'</p></header>'+
 (related.length>1?'<nav class="lab-navigation" aria-label="Выбор лабораторной"><label>Открытая работа <select id="work-nav">'+related.map(x=>'<option value="'+esc(x.route)+'" '+(x.i===e.i?'selected':'')+'>'+esc((/^\d/.test(x.n)?'№ '+x.n+' · ':'')+x.title)+'</option>').join('')+'</select></label><div class="lab-neighbours">'+(at>0?actionLink('← Предыдущая',related[at-1].route,'tool'):'')+(at+1<related.length?actionLink('Следующая →',related[at+1].route,'tool'):'')+'</div></nav>':'')+
 workBrief(e)+
 (workFiles(e).length?'<button type="button" class="tool jump-to-files">Материалы ↓</button>':'')+
 '<button type="button" class="tool focus-button" data-focus-view aria-pressed="false">Развернуть работу</button>'+
 '<details><summary>Как это работает</summary>'+labExecution(e,examples)+'</details>'+
 '</aside>'+
 '<div class="lab-body"><div id="modelPane"></div>'+serverCase(e)+workDownloads(e)+(e.s.id==='db'&&/^[1-8]$/.test(e.n)?'<p class="muted">В браузере работает учебная модель. Исходная база Access передана преподавателю отдельно.</p>':'')+
 '<details class="panel lab-result"><summary>Заметки</summary><output id="resultText"></output>'+
 '<label>Мой вывод<textarea id="labNote" rows="3"></textarea></label><div class="actions">'+
 '<button class="btn" data-op="2">Сохранить</button><button class="tool" data-op="3">Скачать заметку · JSON</button></div>'+
 '<details class="minor-actions"><summary>Дополнительно</summary><button class="tool" data-op="1">Проверить</button> '+
 '<button class="tool" data-op="4">Сбросить</button></details><p id="labMessage" role="status"></p></details></div></div>';

 const pane=$('#modelPane');
 bindFocusView(C.querySelector('.study-work'));
 if(related.length>1)C.querySelector('#work-nav').onchange=ev=>{location.hash=ev.target.value.slice(1)};
 bindFiles();
 const jump=C.querySelector('.jump-to-files');
 if(jump)jump.onclick=()=>{
  const files=C.querySelector('.work-downloads');
  files.focus({preventScroll:true});
  files.scrollIntoView({block:'start',behavior:'instant'});
 };
 if(needed&&FILES[needed]?.deferred&&!sourceReady(needed)){
  // All downloads and navigation stay usable while the material is loaded.
  const note=C.querySelector('.lab-result');note.hidden=true;
  const alive=()=>C.isConnected&&C.querySelector('#modelPane')===pane;
  function showError(error){if(!alive())return;pane.innerHTML='<section class="panel"><h2>Материал не загрузился</h2><p>'+esc(error.message)+'</p><button class="tool" id="retryContent">Повторить загрузку</button></section>';pane.querySelector('#retryContent').onclick=load}
  function load(){
   pane.innerHTML='<section class="panel" role="status" aria-busy="true"><h2>Загрузка материалов выбранной работы…</h2><p>Отчёт и файлы доступны ниже.</p></section>';
   ensureFileContent(needed).then(()=>{if(alive()){try{demo(s)}catch(error){const current=C.querySelector('#modelPane');if(current)current.innerHTML='<section class="panel"><h2>Не удалось открыть модель</h2><p>'+esc(error.message)+'</p></section>'}}},showError);
  }
  load();return;
 }
 if(extraFor(e))extraPractice(pane,e);
 else if(s.id==='db'&&+e.n>=1&&+e.n<=8)accessLab(pane,e);
 else if(examples)engineeringExamples(pane,examples,e);
 else if(s.id==='vmip'&&lab===0)compassStudy(pane);
 else legacyDemo(s,pane);
 if(s.id==='design'){
  const headings=[...pane.querySelectorAll('.design-preview :is(h2,h3),.idef-diagram h2')];
  if(headings.length>1){
   const menu=document.createElement('select');
   menu.setAttribute('aria-label','Разделы работы');
   menu.add(new Option('Перейти к разделу…',''));
   headings.forEach((h,i)=>menu.add(new Option(h.textContent,i)));
   menu.onchange=()=>{if(menu.value!=='')headings[Number(menu.value)].scrollIntoView({block:'start'});menu.value=''};
   pane.prepend(menu);
  }
 }
 bindFiles();
 projectCase(pane,e);enhanceModel(pane,e);academicLive(pane,e);bindFigures(pane);$('#labNote').value=saved?.note||'';
 const restoreInputs=data=>{for(const el of inputs(pane)){if(!Object.hasOwn(data,el.id))continue;el.value=data[el.id];el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}))}};
 if(saved){restoreInputs(saved.inputs||{});pane.querySelector('#runExercise')?.click()}
 const refresh=()=>{if(pane.isConnected)$('#resultText').textContent=readResult(pane,e)};refresh();pane.addEventListener('input',refresh);pane.addEventListener('change',refresh);pane.addEventListener('click',()=>queueMicrotask(()=>{if(pane.isConnected)refresh()}));
 labObserver=new MutationObserver(()=>{if(pane.isConnected)refresh();else disposeLabObserver()});labObserver.observe(pane,{childList:true,subtree:true,characterData:true});
 function snapshot(){return {route:e.route,title:e.title,inputs:Object.fromEntries(inputs(pane).map(el=>[el.id,el.value])),durations:e.s.id==='std'&&e.i<3?workingPlan.map(r=>r.dur):undefined,result:readResult(pane,e),provenance:pane.querySelector('#engineering-status')?.textContent||'Демонстрация / текущий вывод',note:$('#labNote').value,time:new Date().toISOString()}}
 C.querySelectorAll('[data-zone].tool').forEach(b=>b.onclick=()=>C.querySelector('.lab-grid').dataset.zone=b.dataset.zone);
 C.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{
 const msg=$('#labMessage');if(b.dataset.op==='4'){const all=readStore('experiments',{});delete all[key];if(e.s.id==='std'&&e.i<3){workingPlan=originalPlan();writeStore('planDurations',workingPlan.map(r=>r.dur))}writeStore('experiments',all);demo(s);return}
 const invalid=[...pane.querySelectorAll('input:invalid:not(#sampleName),[data-invalid=true]')].find(el=>!el.closest('[hidden]'));if(invalid){msg.textContent='Проверьте входные параметры';invalid?.reportValidity?.();return}
 if(b.dataset.op==='0'){pane.querySelector('#runExercise')?.click();for(const el of inputs(pane))el.dispatchEvent(new Event('input',{bubbles:true}));refresh();msg.textContent='Модель обновлена'}
 if(b.dataset.op==='1'){
  refresh();let verdict='Проверены входные поля и наличие результата. Содержательный вывод сверьте с заданием.';
  if(e.s.id==='std'&&e.i<3){const ok=workingPlan.every(r=>r.slack>=0&&r.deps.every(id=>workingPlan[id-1].ef<=r.es));verdict=ok?'Зависимости соблюдены, резервы всех этапов неотрицательны.':'Нарушены зависимости плана.'}
  if(e.s.id==='std'&&e.i===5)verdict='Пересечение допустимо. Сравните оценку общего числа ошибок с числом уникальных.';
  if(e.s.id==='std'&&[4,6].includes(e.i))verdict='Параметры допустимы. Результат зависит от исходных допущений.';
  if(e.s.id==='iis'&&e.i===0)verdict=new Set(DATA.clean.map(r=>r.id)).size===DATA.clean.length&&DATA.clean.every(r=>r.hours>=0&&r.hours<=72)?'Очищенный набор: ID уникальны, длительности в диапазоне 0–72 ч.':'Найдены нарушения в наборе.';
  msg.textContent=verdict
 }
 if(b.dataset.op==='2'){if(e.s.id==='std'&&e.i<3)writeStore('planDurations',workingPlan.map(r=>r.dur));const ok=writeStore('experiments',{...readStore('experiments',{}),[key]:snapshot()});logActivity('Сохранение',e.title,e.route);msg.textContent=ok?'Результат сохранён в браузере':'Сохранено только до закрытия страницы'}
 if(b.dataset.op==='3')download(s.id+'-'+e.n+'.json',JSON.stringify(snapshot(),null,2),'application/json');
 });
 if(subject!=='defense')logActivity('Лабораторная',e.title,e.route);
}
function showDefense(){
 disposeLabObserver();
 const all=entries(),e=all.find(x=>x.route===defenseRoute)||lastLab(),d=description(e),saved=savedLab(e);
 const body=[d.goal,d.task,d.variant+' · '+d.input+' · '+d.source,null,saved?.result||'Запустите демонстрацию и сохраните результат.',saved?.note||'Добавьте свой вывод в результатах лабораторной.',null];
 $('#main').innerHTML='<div class="defense-head"><small>Режим защиты · '+esc(e.s.short)+'</small>'+actionLink('В рабочую область',e.route,'tool')+'</div><div class="panel slide"><label>Работа<select id="defLab">'+all.map(x=>'<option value="'+x.route+'" '+(x.route===e.route?'selected':'')+'>'+esc(x.s.short+' · '+x.title)+'</option>').join('')+'</select></label><small>Этап '+(defenseStep+1)+' / 7</small><h1>'+esc(stagesOfDefense[defenseStep])+'</h1><h2>'+esc(e.title)+'</h2><div id="slideBody">'+(body[defenseStep]?'<p>'+esc(body[defenseStep])+'</p>':'')+'</div><div class="actions"><button class="tool" id="prevSlide" '+(defenseStep===0?'disabled':'')+'>← Назад</button><button class="btn" id="nextSlide" '+(defenseStep===6?'disabled':'')+'>Далее →</button><button class="tool" id="full">Полный экран</button></div></div>';
 if(defenseStep===3){lab=e.i;$('#slideBody').innerHTML='<div id="content"></div>';demo(e.s)}
 if(defenseStep===6){$('#slideBody').innerHTML=actionLink('Исходники и документы','#/'+e.s.id+'/code/0')+' <button class="tool" data-file="exports/'+e.s.folder+'.zip">Скачать комплект</button>';bindFiles()}
 $('#defLab').onchange=ev=>{defenseRoute=ev.target.value;defenseStep=0;showDefense()};$('#prevSlide').onclick=()=>{defenseStep--;showDefense()};$('#nextSlide').onclick=()=>{defenseStep++;showDefense()};$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Полный экран недоступен в этом браузере')}};
}

// Short interactive cases for work that otherwise consists of diagrams or prose.
function projectCase(pane,e){
 const cases={
  'design:1':['Этап обслуживания',
   ['Поступил запрос','Зарегистрируйте обращение. В сравнительной таблице эту операцию поддерживают Jira SM, GLPI и Zammad.'],
   ['Работа передана коллеге','Назначьте исполнителя. Проверьте соответствующую строку сравнения трёх систем.'],
   ['Клиент уточняет статус','Найдите текущее состояние обращения. Все три аналога поддерживают эту функцию.']],
  'design:2':['Операция',
   ['Регистрация запроса','Менеджер регистрирует клиента и уточняет потребности.'],
   ['Проверка сведений','Специалист проверяет полноту данных и передаёт результат менеджеру.'],
   ['Контроль сроков','Руководитель проверяет нагрузку и распределяет обращения.']],
  'design:3':['Граница проекта',
   ['Принять обращение','Входит в ТЗ. Начальное событие — регистрация запроса клиента.'],
   ['Сохранить ответ клиента','Входит в ТЗ. В истории обращения должно остаться решение клиента.'],
   ['Провести платёж','За пределами рассматриваемого процесса. Он завершается фиксацией решения.']],
  'design:4':['Элемент IDEF0',
   ['Запрос клиента','Вход слева. Запрос преобразуется в предложение.'],
   ['Правила подготовки','Управление сверху. Правила ограничивают допустимые действия.'],
   ['Менеджер','Механизм снизу. Менеджер выполняет работу.'],
   ['Зафиксированное решение','Выход справа. Результат процесса можно передать дальше.']],
  'design:5':['Состояние процесса',
   ['Проверены только данные','Ожидание. Для соединения AND требуется также завершить выявление целей.'],
   ['Данные и цели проверены','Обе ветви завершены. Менеджер готовит предложение.'],
   ['Клиент согласен','Выбрана одна ветвь XOR. Менеджер фиксирует согласие.'],
   ['Клиент отказался','Выбрана другая ветвь XOR. Менеджер фиксирует отказ.']],
  'std:1.4':['Бронь номера 101 на 10–12 июня',
   ['Второй запрос на те же даты','Конфликт дат. Из двух заявок подтверждается только одна.'],
   ['Новый заезд 12 июня','Дата выезда не занята предыдущей бронью. При отсутствии других броней заезд доступен.'],
   ['Две ночи по 3 500 ₽, оплачено 5 000 ₽','Остаток к оплате составляет 2 × 3 500 − 5 000 = 2 000 ₽. Стойка регистрации не может изменить оплату.']],
  'std:3':['Событие в проекте',
   ['Первая версия','Идентификация конфигурации. Укажите состав версии и присвойте ей уникальное обозначение.'],
   ['Предложено исправление','Контроль изменений. Зарегистрируйте запрос и согласуйте изменение до включения в версию.'],
   ['Выпуск версии','Проверка конфигурации. Сопоставьте фактический состав поставки с утверждённым перечнем.']]
 }[e.s.id+':'+e.n];
 if(!cases)return;
 const [label,...choices]=cases;
 const box=document.createElement('section');
 box.className='panel project-case';
 box.innerHTML='<h3>Учебный сценарий</h3><label>'+esc(label)+'<select>'+choices.map(([name])=>'<option>'+esc(name)+'</option>').join('')+'</select></label><p role="status"></p>';
 const select=box.querySelector('select');
 select.onchange=()=>{box.querySelector('p').textContent=choices[select.selectedIndex][1]};
 select.onchange();
 pane.prepend(box);
}

function extraPractice(pane,e){
 const name=e.n;
 pane.innerHTML='<section class="panel"><h2>'+esc(e.title)+'</h2><div class="extra-input"></div><div id="extra-result" aria-live="polite"></div></section>';
 const box=pane.querySelector('.extra-input'),result=pane.querySelector('#extra-result');
 if(name==='Ирисы'){
  const {centers,sd,test}=irisModel,labels=['setosa','versicolor','virginica'];
  function predict(x){
   const distances=centers.map(c=>c.reduce((sum,v,i)=>sum+((v-x[i])/sd[i])**2,0));
   return {distances,index:distances.indexOf(Math.min(...distances))};
  }
  const matrix=labels.map(()=>[0,0,0]);
  for(const sample of test)matrix[sample[4]][predict(sample).index]++;
  const correct=matrix.reduce((s,row,i)=>s+row[i],0);
  box.innerHTML='<p>Выберите контрольное наблюдение или измените размеры цветка в сантиметрах. Побеждает класс с наименьшим квадратом расстояния до центра после стандартизации.</p><label>Наблюдение<select id="iris-row">'+test.map((x,i)=>'<option value="'+i+'">'+(i+1)+' · '+labels[x[4]]+'</option>').join('')+'</select></label><div class="model-fields">'+['Длина чашелистика','Ширина чашелистика','Длина лепестка','Ширина лепестка'].map((s,i)=>numberField('iris-'+i,s,1,0.01)).join('')+'</div>';
  const fields=[...box.querySelectorAll('input')],select=box.querySelector('select');
  pane.querySelector('section').insertAdjacentHTML('beforeend','<h3>Контрольная выборка · '+correct+' из '+test.length+' ('+Math.round(correct/test.length*100)+' %)</h3><p>Строки обозначают фактический вид, столбцы — прогноз. Изменения выше влияют только на один пробный расчёт.</p>'+table(['Вид',...labels],matrix.map((row,i)=>[labels[i],...row])));
  function calc(){
   const x=fields.map(f=>f.valueAsNumber);
   if(fields.some(f=>!f.checkValidity()||f.valueAsNumber>100)){result.textContent='Укажите размеры от 0,01 до 100 см.';return}
   const r=predict(x),source=test[select.selectedIndex];
   result.innerHTML='<h3>Прогноз · '+labels[r.index]+'</h3><p>'+(x.every((v,i)=>v===source[i])?(source[4]===r.index?'Совпадает с контрольным классом.':'Ошибка классификации. Фактический вид — '+labels[source[4]]+'.'):'Собственные измерения. Фактический вид неизвестен.')+'</p>'+table(['Класс','Квадрат расстояния'],labels.map((v,i)=>[v,r.distances[i].toFixed(4)]));
  }
  fields.forEach(f=>f.oninput=calc);
  select.onchange=()=>{fields.forEach((f,i)=>f.value=test[select.selectedIndex][i]);calc()};select.onchange();
 }else if(name==='Prolog'){
  box.innerHTML='<p>Просроченной считается открытая заявка старше 24 часов. Время закрытых заявок входит в общую сумму.</p><div class="model-fields">'+[30,12,48,27].map((v,i)=>numberField('ticket-'+i,'Заявка '+('abcd'[i])+' · часы',v,0,1)).join('')+'</div><label><input type="checkbox" id="closed-c" checked> Заявка c закрыта</label>';
  box.oninput=()=>{
   const inputs=[...box.querySelectorAll('input[type=number]')],x=inputs.map(f=>f.valueAsNumber);
   if(inputs.some(f=>!f.checkValidity()||f.valueAsNumber>1000000)){result.textContent='Введите целые часы от 0 до 1 000 000.';return}
   const late=x.map((v,i)=>v>24&&(i!==2||!box.querySelector('#closed-c').checked)?'abcd'[i]:'').filter(Boolean);
   result.innerHTML=metrics([['Просрочены',late.join(', ')||'Нет'],['Уровень a',x[0]>24?'urgent':'regular'],['Всего часов',x.reduce((s,v)=>s+v,0)]])+'<pre class="code">late(X) :- ticket(X,H), H &gt; 24, not(closed(X)).</pre>';
  };box.oninput();
 }else{
  box.innerHTML='<p>Модель маршрута /hours/{minutes:int}. Попробуйте 90, −1 и abc. Запрос не отправляется на сервер.</p><label>Минуты<input id="http-minutes" value="90" maxlength="24"></label>';
  box.oninput=()=>{
   const raw=box.querySelector('input').value.trim(),v=Number(raw);
   const ok=/^[+-]?[0-9]+$/.test(raw)&&v>=-2147483648&&v<=2147483647;
   const reply=!ok?'404 · маршрут не найден':v<0?'400 · отрицательное время':'200 · application/xml\n<duration>\n  <hours>'+Number((v/60).toFixed(8))+'</hours>\n</duration>';
   result.innerHTML='<pre class="code">'+esc('GET /hours/'+encodeURIComponent(raw)+'\n'+reply)+'</pre><p>Дробные значения в модели округляются до восьми знаков.</p>';
  };box.oninput();
 }
}
