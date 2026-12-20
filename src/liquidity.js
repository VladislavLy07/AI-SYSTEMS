const Liquidity = (() => {
 function moneyCents(value, min=0) {
  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents) || cents / 100 !== value || value < min || value > 1e9) {
   throw new RangeError('Допустимая сумма до 1 млрд ₽ с точностью до копейки.');
  }
  return cents;
 }
 function bondPayments(contract) {
  const start = Deposits.date(contract.open);
  if (!Number.isInteger(contract.years) || contract.years < 1 || contract.years > 30 ||
      !Number.isFinite(contract.coupon) || contract.coupon < 0 || contract.coupon > 100 ||
      typeof contract.issuer !== 'string' || !contract.issuer.trim() || contract.issuer.length > 60) {
   throw new RangeError('Проверьте срок, ставку купона и название эмитента.');
  }
  const face = moneyCents(contract.face, .01);
  const coupon = Math.round(face * contract.coupon / 100);
  return Array.from({length:contract.years}, (_,i) => ({
   date:Deposits.iso(Deposits.monthDate(start,12*(i+1))),
   amount:coupon + (i+1===contract.years ? face : 0),
   label:i+1===contract.years?'Купон и погашение':'Купон'
  }));
 }

 function compare(record) {
  if (record?.version !== 1 || typeof record.title !== 'string' || !record.title.trim() || record.title.length > 80) throw new Error('Проверьте название и формат сценария.');
  const start = Deposits.date(record.open), horizon = Deposits.date(record.horizon), need = Deposits.date(record.needDate);
  if (horizon <= start || need < start || need > horizon) throw new RangeError('Дата потребности должна быть внутри горизонта сравнения.');
  const budget = moneyCents(record.principal, .01), required = moneyCents(record.minimum);
  const price = moneyCents(record.bond.price, .01);
  const quantity = Math.floor(budget/price), cash = budget-quantity*price;
  const deposit = Deposits.calculate({...record.deposit,open:record.open,maturity:record.horizon,principal:record.principal});
  const contract = {open:record.open,years:record.bond.years,face:record.bond.face,coupon:record.bond.coupon,issuer:record.bond.issuer};
  const payments = bondPayments(contract);
  const sales = horizon < Deposits.date(payments.at(-1).date);
  const salePrice = sales ? moneyCents(record.bond.salePrice) : 0;
  const bondFlows = payments.filter(payment => payment.date <= record.horizon)
   .map(payment => ({...payment,amount:payment.amount * quantity})).filter(payment=>payment.amount>0);
  if (sales && quantity) bondFlows.push({date:record.horizon,amount:quantity*salePrice,label:'Продажа по заданной цене'});
  const summarize = (initial,flows) => {
   if(flows.some(flow=>!Number.isSafeInteger(flow.amount))) throw new RangeError('Размер денежных потоков превышает предел модели.');
   const available=initial+flows.filter(flow=>flow.date<=record.needDate).reduce((sum,flow)=>sum+flow.amount,0);
   const total=initial+flows.reduce((sum,flow)=>sum+flow.amount,0);
   if(!Number.isSafeInteger(total)) throw new RangeError('Размер денежных потоков превышает предел модели.');
   const shortfall=Math.max(0,required-available);
   return {initial,flows,available,total,shortfall,afterNeed:shortfall?null:total-required};
  };
  return {
   deposit:summarize(0,[{date:deposit.rows.at(-1).date,amount:moneyCents(deposit.payout),label:'Выплата вклада'}]),
   bond:summarize(cash,bondFlows), contract, quantity, sales
  };
 }

 function validateLibrary(library) {
  if (!Array.isArray(library) || library.length > 30) throw new Error('Допустимо до 30 сохранённых сценариев.');
  const ids=new Set();
  for (const entry of library) {
   if (typeof entry.id!=='string'||!/^[a-z0-9-]{1,60}$/.test(entry.id)||ids.has(entry.id)) throw new Error('Некорректный идентификатор сценария.');
   ids.add(entry.id);
   compare(entry.record);
  }
  return library;
 }
 return {compare,bondPayments,validateLibrary};
})();
if (typeof module !== 'undefined') module.exports = Liquidity;
