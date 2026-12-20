const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const routes = ['/1.1.html','/1.2.html','/images/drink.jpg','/images/sushi.jpg'];
http.createServer((req,res)=>{
 const url = req.url==='/' ? '/1.2.html' : req.url;
 if(!routes.includes(url)){res.writeHead(404);return res.end('Not found')}
 fs.readFile(path.join(__dirname,'web',url),(err,data)=>{
   if(err){res.writeHead(500);return res.end('File error')}
   res.setHeader('Content-Type',url.endsWith('jpg')?'image/jpeg':'text/html; charset=utf-8');
   res.end(data);
 });
}).listen(8088,'127.0.0.1',()=>console.log('http://127.0.0.1:8088'));
