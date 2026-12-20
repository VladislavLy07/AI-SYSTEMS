const Paper = (() => {
 function integer(value, min, max) {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new RangeError('Число вне допустимого диапазона.');
  return value;
 }
 function cents(value) {
  const rounded=Math.round(value*100);
  if (!Number.isFinite(value)||rounded/100!==value) throw new RangeError('Укажите денежную сумму с точностью до копейки.');
  return integer(rounded,1,1e11);
 }
 function replay(ledger) {
  if (ledger?.version!==1||!Array.isArray(ledger.operations)||ledger.operations.length>500) throw new Error('Формат портфеля не поддерживается.');
  let cash=cents(ledger.initial), realized=0;
  const positions=new Map(), seen=new Set(), trades=[];
  for(const entry of ledger.operations) {
   if(typeof entry.id!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(entry.id)||seen.has(entry.id)) throw new Error('Некорректный или повторный идентификатор операции.');
   seen.add(entry.id);
   if(typeof entry.symbol!=='string'||!/^[A-Z0-9.-]{1,16}$/.test(entry.symbol)) throw new Error('Код инструмента: 1–16 символов A–Z, 0–9, точка или дефис.');
   const price=cents(entry.price);
   const p=positions.get(entry.symbol)||{quantity:0,basis:0,mark:null};
   if(entry.kind==='quote') {
    if(!p.quantity) throw new Error('Сначала добавьте позицию.');
    p.mark=price;
    continue;
   }
   if(!['buy','sell'].includes(entry.kind)) throw new Error('Неизвестный тип операции.');
   const quantity=integer(entry.quantity,1,1e5), value=integer(price*quantity,1,1e13);
   const fee=Math.round(value*integer(entry.feeBp,0,1000)/10000);
   if(entry.kind==='buy') {
    if(value+fee>cash) throw new Error('Недостаточно денежных средств.');
    if(entry.bond) Liquidity.bondPayments(entry.bond);
    if(p.quantity && !sameBond(p.bond,entry.bond)) throw new Error('В текущей позиции другие условия бумаги. Используйте отдельный код.');
    if(entry.bond) p.bond=entry.bond;
    p.quantity+=quantity;
    p.basis+=value+fee;
    cash-=value+fee;
   } else {
    if(quantity>p.quantity) throw new Error('Недостаточно бумаг для продажи.');
    const basis=quantity===p.quantity?p.basis:Math.round(p.basis*(quantity/p.quantity));
    p.quantity-=quantity;
    p.basis-=basis;
    cash+=value-fee;
    realized+=value-fee-basis;
   }
   if(!p.quantity) positions.delete(entry.symbol);
   else positions.set(entry.symbol,p);
   trades.push({...entry,value,fee});
  }
  const holdings=[...positions].map(([symbol,p])=>({symbol,...p,value:p.mark===null?null:integer(p.mark*p.quantity,0,1e14)}));
  const known=holdings.every(p=>p.value!==null);
  const total=known?integer(cash+holdings.reduce((sum,p)=>sum+p.value,0),0,1e14):null;
  return {cash,realized,total,holdings,trades};
 }
 function sameBond(a,b) {
  if(!a||!b) return a===b;
  return ['issuer','open','face','coupon','years'].every(key=>a[key]===b[key]);
 }
 function append(ledger, entry) {
  const previous=ledger.operations.find(operation=>operation.id===entry.id);
  if(previous) {
   if (Object.keys(previous).length===Object.keys(entry).length &&
       Object.keys(previous).every(key=>Object.hasOwn(entry,key)&&(key==='bond'?sameBond(previous[key],entry[key]):previous[key]===entry[key]))) return ledger;
   throw new Error('Идентификатор уже занят другой операцией.');
  }
  const next={...ledger,operations:[...ledger.operations,entry]};
  replay(next);
  return next;
 }
 function drawdown(values) {
  if(!Array.isArray(values)||!values.length||values.some(v=>!Number.isFinite(v)||v<=0)) throw new Error('Нужен ряд положительных значений капитала.');
  let peak=0, maximum=0;
  for(const value of values) {
   peak=Math.max(peak,value);
   maximum=Math.max(maximum,(peak-value)/peak);
  }
  return maximum;
 }
 return {replay,append,drawdown};
})();
if (typeof module !== 'undefined') module.exports = Paper;
