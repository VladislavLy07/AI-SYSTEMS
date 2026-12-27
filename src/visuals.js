// Academic views consume the same inputs as the lab functions.
function drawExercise(box,n,values){
 const [a,b,c,d]=values;
 if(n==='1'){
  const [u,v,w]=b.split(',').map(Number);
  const x=(u*u+w*w-v*v)/(2*u),y=Math.sqrt(Math.max(0,w*w-x*x));
  const left=Math.min(0,x),span=Math.max(u,x)-left;
  const scale=Math.min(428/span,138/y);
  const X=t=>250+(t-left-span/2)*scale;
  const top=167-y*scale;
  if(![top,X(x),X(u)].every(Number.isFinite))return;
  box.innerHTML=`<svg viewBox="0 0 500 205" role="img" aria-label="Треугольник со сторонами ${u}, ${v}, ${w}">
   <path d="M${X(x)} ${top}V167 M${X(left)} 167h${span*scale}" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/>
   <polygon points="${X(0)},167 ${X(u)},167 ${X(x)},${top}" fill="currentColor" fill-opacity=".09" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
   <g fill="currentColor" text-anchor="middle" font-size="16"><text x="${(X(0)+X(u))/2}" y="190">a = ${fmt(u)}</text>
   <text x="${(X(u)+X(x))/2+18}" y="${(167+top)/2}">b</text><text x="${(X(0)+X(x))/2-18}" y="${(167+top)/2}">c</text></g></svg>
   <small>Формула Герона · полупериметр ${fmt((u+v+w)/2)} · высота к a ≈ ${fmt(y)}</small>`;
  return;
 }
 if(n==='2'){
  const sorted=b.split(',').map(Number).sort((x,y)=>x-y);
  box.innerHTML='<small>По возрастанию</small>'+valueChips(sorted.slice(0,40))+(sorted.length>40?'<small>Показаны первые 40 чисел</small>':'');
 }else if(n==='3'){
  box.innerHTML='<small>Разложение по степеням двойки</small>'+valueChips([...a].map((bit,i)=>bit==='1'?'2^'+(a.length-i-1):'').filter(Boolean).join(' + ').split(' ').filter(Boolean).concat(a.includes('1')?[]:['0']));
 }else if(n==='4'){
  box.innerHTML=valueChips(['Оригинал · Ростов-на-Дону','Копия · '+b]);
 }else if(n==='5'){
  const [inc,mul]=b.split(',').map(Number);
  box.innerHTML=valueChips([fmt(a),'→ + ('+fmt(inc)+')',fmt(+a+inc),'→ × ('+fmt(mul)+')',fmt((+a+inc)*mul)]);
 }else if(n==='6'){
  const numbers=c.split(',').map(Number),used=pairSum(numbers,+d)||[];
  box.innerHTML='<small>Пара с суммой '+fmt(d)+'</small>'+valueChips(numbers,used);
 }
}
function valueChips(items,active=[]){
 const rest=[...active];
 return '<div class="value-chips">'+items.map(x=>{
  const i=rest.indexOf(x);if(i>=0)rest.splice(i,1);
  return '<span class="'+(i>=0?'picked':'')+'">'+esc(x)+'</span>';
 }).join('')+'</div>';
}
function reliabilityPlot(index,values){
 if(index===5){
  const {seen,remaining}=estimateDefects(...values);
  return studyBars([['Уже найдено',seen],['Осталось',remaining]],'Оценка числа ошибок');
 }
 const end=values[0];
 if(!end)return '';
 const points=Array.from({length:61},(_,i)=>{
  const result=standardModels[index](end*(i/60),...values.slice(1));
  return index===4?result.reliability:result.failure;
 });
 if(!points.every(Number.isFinite))return '';
 const max=Math.max(...points)||1;
 const coords=points.map((y,i)=>(6+i*8)+','+(116-108*y/max)).join(' ');
 const label=index===4?'Вероятность безотказной работы':'Вероятность отказа';
 const format=x=>x>0&&x<.0001?x.toExponential(3):fmt(x);
 return `<figure class="curve"><figcaption>${label} · от 0 до ${esc(end)} ч</figcaption>
 <div><small>${format(max)}</small><svg role="img" aria-label="${label} к концу периода ${format(points[60])}" viewBox="0 0 492 122"><path d="M6 8H486M6 62H486M6 116H486" stroke="currentColor" opacity=".2"/><polygon points="6,116 ${coords} 486,116" fill="currentColor" opacity=".08"/><polyline points="${coords}" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="486" cy="${116-108*points[60]/max}" r="5" fill="currentColor"/></svg></div></figure>`;
}
function bindFigures(pane){
 const images=[...pane.querySelectorAll('.idef-diagram img,.design-preview img,.imgchart,.study-notes img')];
 if(!images.length)return;
 const dialog=document.createElement('dialog');
 dialog.className='figure-view';
 dialog.innerHTML='<header><strong></strong><button class="tool" data-zoom>Увеличить</button><button class="tool" data-close>Закрыть</button></header><div><img alt=""></div>';
 pane.append(dialog);
 const img=dialog.querySelector('img'),zoom=dialog.querySelector('[data-zoom]');
 const resize=large=>{
  img.classList.toggle('zoomed',large);zoom.textContent=large?'Вписать':'Увеличить';
 };
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 zoom.onclick=img.onclick=()=>resize(!img.classList.contains('zoomed'));
 images.forEach(source=>{
  source.setAttribute('role','button');source.tabIndex=0;
  source.setAttribute('aria-label','Развернуть · '+(source.alt||'Рисунок'));
  source.onclick=ev=>{
   ev.preventDefault();resize(false);img.src=source.src;img.alt=source.alt;
   dialog.querySelector('strong').textContent=source.alt||'Рисунок';
   dialog.showModal();
  };
  source.onkeydown=ev=>{if(['Enter',' '].includes(ev.key)){ev.preventDefault();source.click()}};
 });
}
function bindFocusView(root){
 const button=root.querySelector('[data-focus-view]');
 const apply=state=>{
  root.classList.toggle('expanded-work',state);
  button.setAttribute('aria-pressed',String(state));
  button.textContent=state?'Вернуть панель':'Развернуть работу';
 };
 button.onclick=()=>apply(!root.classList.contains('expanded-work'));
 root.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&!document.querySelector('dialog[open]'))apply(false);
 });
}

// Rehearsal cards use the questions already included in the course guides.
function bindRehearsal(container,course){
 const launch=container.querySelector('[data-rehearse]');
 if(!launch)return;
 const deck=REHEARSAL[course];
 const modal=document.createElement('dialog');
 modal.className='practice-dialog';
 modal.innerHTML='<header><strong></strong><button class="tool" data-close>Закрыть</button></header><progress></progress><div aria-live="polite"><h2></h2><p></p></div><div class="actions"></div>';
 container.append(modal);
 const bar=modal.querySelector('progress'),title=modal.querySelector('h2'),answer=modal.querySelector('p'),actions=modal.querySelector('.actions');
 let pending,again,total;
 function button(label,fn){
  const b=document.createElement('button');b.type='button';b.className='tool';b.textContent=label;b.onclick=fn;actions.append(b);
 }
 function start(items){
  pending=[...items];again=[];total=pending.length;bar.max=total;next();
 }
 function next(){
  actions.replaceChildren();
  modal.querySelector('strong').textContent='Разобрано '+(total-pending.length)+' из '+total;
  bar.value=total-pending.length;
  if(!pending.length){
   title.textContent='Круг завершён';
   answer.hidden=false;
   answer.textContent=again.length?'Осталось повторить · '+again.length:'Все карточки пройдены.';
   if(again.length)button('Повторить сложные',()=>start(again));
   button('Начать заново',()=>start(deck));
  }else{
   const [q,a]=pending[0];
   title.textContent=q;answer.textContent=a;answer.hidden=true;
   button('Показать ответ',()=>{
    answer.hidden=false;actions.replaceChildren();
    button('Повторить позже',()=>{again.push(pending.shift());next()});
    button('Помню',()=>{pending.shift();next()});
    actions.lastChild.focus();
   });
  }
  actions.firstChild.focus();
 }
 modal.querySelector('[data-close]').onclick=()=>modal.close();
 launch.onclick=()=>{modal.showModal();if(!pending)start(deck)};
}

// Keep illustrative, editable examples separate from recorded SQL output.
function explainQuery(output,e,item){
 if(e.s.id==='db'&&['11.4','11.6'].includes(item.n)&&item.rows?.some(r=>r.includes('Скрыто'))){
  const upper=item.n==='11.6';
  const example=document.createElement('section');
  example.className='query-demo';
  example.innerHTML='<h3>Вычисляемое поле</h3><p>В опубликованной таблице персональные данные скрыты. Ниже показана логика выражения на вымышленных данных.</p>'+
   '<div class="model-fields"><label>Учебная запись<select><option>Ольга Примерова</option><option>Иван Примеров</option></select></label><label>Год рождения<input type="number" min="1" max="9999" required value="2003"></label>'+
   (upper?'<label>Курс<select><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label>':'')+
   '</div><output class="result" aria-live="polite"></output>';
  const [name,course]=example.querySelectorAll('select'),year=example.querySelector('input');
  function compute(){
   const value=name.value+(name.selectedIndex?' родился в ':' родилась в ')+year.valueAsNumber+' году.';
   example.querySelector('output').textContent=course&&![1,2,4].includes(+course.value)?'Строка не попадает в выборку. Условие KURS IN (1, 2, 4) не выполнено.':
    !year.value?'NULL · дата рождения отсутствует':!year.checkValidity()?'Укажите целый год от 1 до 9999':upper?value.toLocaleUpperCase('ru'):value;
  }
  example.oninput=compute;compute();output.prepend(example);
 }
 if(e.s.id==='isit'&&e.n==='3'&&item.n==='17_like_2'){
  const sql=ACADEMIC_EXAMPLES['isit:3'].examples.filter(x=>['04_insert_rudolf','10_seed_examples'].includes(x.n)).map(x=>x.sql).join('\n');
  const titles=Array.from(sql.matchAll(/\('([^']*)','([^']*)','([^']*)',/gu),m=>m[3]);
  if(!titles.length)return;
  output.innerHTML='<section class="query-demo"><h3>Поиск по части должности</h3><p>В примерах 04 и 10 нет должности со словом «продавец». Измените фрагмент, чтобы проверить совпадения в браузере.</p><label>Часть названия<input type="search" value="продавец"></label><output class="result" aria-live="polite"></output></section>';
  const input=output.querySelector('input');
  input.oninput=()=>{
   const q=input.value.trim().toLocaleLowerCase('ru');
   const found=titles.filter(t=>t.toLocaleLowerCase('ru').includes(q));
   output.querySelector('output').textContent='Совпадений · '+found.length+' из '+titles.length+(found.length?' — '+[...new Set(found)].join(', '):'. Попробуйте «программист».');
  };
  input.oninput();
 }
}
