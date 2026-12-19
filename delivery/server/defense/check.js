const assert=require('node:assert/strict');
const {JS_LABS}=require('./lab-solutions.js');
const same=(v,x)=>{assert.deepEqual(v,x);return true};
const url=v=>same(v.map(x=>x[1]),[true,true,false,false]);
const checks=[
[v=>v===Infinity,v=>same(v.slice(0,3),['123456','123456','123name']),v=>v==='Результат = 579',v=>v[1]&&!v[3],v=>v===17,v=>Math.abs(v[0][3]-Math.sqrt(216))<1e-10&&v[1][3].includes('не существует'),v=>v.length===4&&v[2]==='Равно 3'&&v[3].startsWith('Не'),v=>v[0]==='Понедельник'&&v[2]==='Воскресенье'&&v[3]==='Неверный номер',v=>same(v,['по умолчанию',0,false]),url],
[v=>v.divisible&&v.digitCheck&&v.digitSum===45,v=>same(v.map(x=>x[1]),['object','number','string','object','function']),v=>v[1]==='a1B2c3D4e5G6h',v=>same(v,[16,0]),v=>same(v,[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97]),v=>same(v,[[-4,7,15,32,64,90,900],['C++','CSS','HTML','Python','RUBY']]),v=>[5,177].every((n,i)=>{const d=new Date();d.setDate(d.getDate()+n);return v[i].endsWith(d.toLocaleDateString('ru-RU'))}),url],
[v=>same(v.map(x=>x.cm),[6.35,6.35,0,'Введите длину']),v=>v.length===7&&v[3].tg===1&&v[6].tg==='не определён',v=>same(v,[['110011',51],['111',7]]),v=>Math.abs(v[0]-.824132)<.001&&v[1]==='Нет смены знака',v=>/^\d\d:\d\d:\d\d$/.test(v),v=>same(v,{name:'Bob',age:21}),v=>same(v.keys,['2','7','100'])&&same(v.values,['b','c','a']),v=>!('title'in v)&&v.log_width===Math.log10(200)&&v.log_height===Math.log10(300)],
[v=>same(v,['name','last_name','year','average_mark']),v=>v.afterUserNull==='Alex'&&v.sharedObject.salary===51000&&v.afterDirectorNull==='TypeError',v=>same(v,{width:400,height:600,depth:500,title:'My cube'}),v=>same(v,{c:3,d:4,e:5,str2:'Peter'}),v=>same(Object.fromEntries(v),{name:'Ann',age:22,city:'Rostov'}),v=>same(v,{Ann:'name',22:'age',Rostov:'city'}),v=>v==='jQuery',v=>v.obj1.inner_obj.city==='Krasnodar'&&v.obj3.inner_obj.city==='Rostov'],
[v=>same(v.map(x=>x.profession),['unknown','NaN','false']),v=>same(v,{sum:15,mul:50,substr:-5,div:2}),v=>same(v,['JS: 500','SQL: 700','Python: 900']),v=>same(v,[1,0,0]),v=>v[0].includes('mom')&&v[1].includes('undefined')&&v[2].includes('outer'),v=>v.values.length===4&&v.symbolValue===123],
[v=>v.reflect.length===5&&v.keys.length===3&&Object.keys(JSON.parse(v.json)).length===3,v=>v.getSameReference==='first'&&v.getNewArray==='undefined',v=>v['[object Object]']==='client',v=>same(v.map(x=>x[1]),[91,45,25,24,9]),v=>same(v,['card','loan','deposit']),v=>same(v.map(x=>[...x].sort().join('')),['нос','кот','дмо'].map(x=>[...x].sort().join(''))),v=>same(v,[true,false])]
];
let count=0;
console.log(process.version,new Date().toISOString());
for(const l of JS_LABS)l.tasks.forEach(([n,t,f],i)=>{
 const v=f();assert.ok(checks[l.n-1][i](v),l.n+'.'+n);
 console.log('PASS',l.n+'.'+n,t,typeof v==='number'?String(v):JSON.stringify(v));count++;
});
assert.equal(count,47);console.log('PASS 45 + 2');
