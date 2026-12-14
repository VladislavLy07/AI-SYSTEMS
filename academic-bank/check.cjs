const assert=require('node:assert/strict'),app=require('./server.cjs');
const server=app.listen(0,'127.0.0.1',async()=>{
 try{
 const base='http://127.0.0.1:'+server.address().port;
 const send=data=>fetch(base+'/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 assert.match(await (await fetch(base)).text(),/name="bf-server"/);
 assert.equal((await fetch(base+'/missing')).status,404);
 for(let [goal,term,income] of [[0,3,3030.1],[0,6,6152.02],[0,12,12682.50],[1,3,3000],[1,6,6000],[1,12,12000]]){
 const res=await send({amount:10000000,goal,term});assert.equal(res.status,200);assert.deepEqual(await res.json(),{income,total:100000+income})}
 for(let p of [{amount:-5},{amount:100.2},{term:0},{goal:2},{amount:10000000001}])assert.equal((await send({amount:100,term:3,goal:1,...p})).status,400);
 console.log('PASS 13 checks • Express')
 }catch(e){console.error(e);process.exitCode=1}finally{server.close()}
});
