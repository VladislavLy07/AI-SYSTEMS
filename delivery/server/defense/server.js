'use strict';
const express = require('express');
const path = require('node:path');
const app = express();
const rows = new Map();
let next = 1;
app.disable('x-powered-by');
app.use((req,res,next)=>{
  res.set('Cache-Control','no-store');
  res.on('finish',()=>console.log(req.method,req.path,res.statusCode));
  next();
});
app.use(express.json({limit:'8kb'}));
app.get('/',(req,res)=>res.sendFile(path.join(__dirname,'labs.html')));
for(const file of ['labs.html','lab-solutions.js','tasks.js','demo.js','style.css',
  'logo.svg','server.js','check.js',
  'evidence.js','guide.html','summary.html']){
  app.get('/'+file,(req,res)=>res.sendFile(path.join(__dirname,file)));
}
app.get('/health.xml',(req,res)=>res.type('application/xml').send('<service><status>ok</status></service>'));
app.get('/api/health',(req,res)=>res.json({status:'ok',module:'AI SYSTEMS',lab:9}));
app.get('/api/requests',(req,res)=>res.json([...rows.values()]));
app.get('/api/requests/:id',(req,res)=>{
  const item=rows.get(Number(req.params.id));
  if(!item)return res.status(404).json({error:'Заявка не найдена'});
  res.json(item);
});
app.post('/api/requests',(req,res)=>{
  if(!req.is('application/json'))return res.status(415).json({error:'Нужен application/json'});
  const title=req.body?.title;
  if(typeof title!=='string'||!title.trim()||title.trim().length>100)
    return res.status(400).json({error:'Название от 1 до 100 символов'});
  const item={id:next++,title:title.trim(),status:'open'};
  rows.set(item.id,item);
  res.location('/api/requests/'+item.id).status(201).json(item);
});
app.use((req,res)=>res.status(404).json({error:'Нет маршрута'}));
app.use((err,req,res,next)=>{
  const code=err.status||500;
  res.status(code).json({error:code===413?'Тело слишком велико':code===400?'Ошибка JSON':'Запрос не выполнен'});
});
if(require.main===module){
  const host=process.env.HOST||'127.0.0.1';
  app.listen(3000,host,()=>console.log('AI SYSTEMS http://'+host+':3000/'));
}
module.exports=app;
