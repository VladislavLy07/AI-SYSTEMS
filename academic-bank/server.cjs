const express=require('express'),fs=require('node:fs'),path=require('node:path');
const app=express();
const page=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('<title>','<meta name="bf-server" content="express"><title>');
app.use(express.json({limit:'2kb'}));
app.get('/',(req,res)=>res.type('html').send(page));
app.post('/api/quote',(req,res)=>{
 const {amount,term,goal}=req.body||{};
 if(!Number.isSafeInteger(amount)||amount<100||amount>10000000000||![3,6,12].includes(term)||![0,1].includes(goal))return res.status(400).json({error:'Invalid amount, term or goal'});
 const income=Math.round(amount*(goal?term*.01:Math.pow(1.01,term)-1));
 res.json({income:income/100,total:(amount+income)/100})
});
if(require.main===module)app.listen(3090,'127.0.0.1',()=>console.log('BANKFLOW http://127.0.0.1:3090/'));
module.exports=app;
