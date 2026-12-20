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

 const extraPaymentLimit = 7;

 function scheduledPayments(record, start, horizon) {
  const extra = record.additionalPayments === undefined ? [] : record.additionalPayments;
  if (!Array.isArray(extra) || extra.length > extraPaymentLimit) {
   throw new RangeError('Можно указать до восьми платежей.');
  }
  const byDate = new Map();
  for (const payment of [{date:record.needDate, amount:record.minimum}, ...extra]) {
   if (!payment || typeof payment !== 'object') throw new TypeError('Проверьте условия платежа.');
   const date = Deposits.date(payment.date);
   if (date < start || date > horizon) throw new RangeError('Даты платежей должны быть внутри горизонта сравнения.');
   const amount = moneyCents(payment.amount);
   byDate.set(payment.date, (byDate.get(payment.date) || 0) + amount);
  }
  return [...byDate].sort(([first],[second])=>first.localeCompare(second));
 }

 function summarize(initial, flows, schedule) {
  const total = flows.reduce((balance, flow)=>balance + flow.amount, initial);
  if (!Number.isSafeInteger(total) || flows.some(flow=>!Number.isSafeInteger(flow.amount))) {
   throw new RangeError('Размер денежных потоков превышает предел модели.');
  }
  let due = 0;
  let shortfall = 0;
  const checkpoints = schedule.map(([date, amount])=>{
   const available = flows.reduce((balance, flow)=>balance + (flow.date <= date ? flow.amount : 0), initial);
   due += amount;
   const balance = available - due;
   shortfall = Math.max(shortfall, -balance);
   return {date, amount, available, balance};
  });
  return {initial, flows, total, available:checkpoints[0].available, shortfall,
   firstShortfall:checkpoints.find(payment=>payment.balance < 0) || null,
   afterNeed:shortfall ? null : total - due, checkpoints};
 }

 function compare(record) {
  if (record?.version !== 1 || typeof record.title !== 'string' || !record.title.trim() || record.title.length > 80) throw new Error('Проверьте название и формат сценария.');
  const start = Deposits.date(record.open), horizon = Deposits.date(record.horizon);
  if (horizon <= start) throw new RangeError('Конец сравнения должен быть позже даты вложения.');
  const schedule = scheduledPayments(record, start, horizon);
  const budget = moneyCents(record.principal, .01);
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
  return {
   deposit:summarize(0,[{date:deposit.rows.at(-1).date,amount:moneyCents(deposit.payout),label:'Выплата вклада'}],schedule),
   bond:summarize(cash,bondFlows,schedule), contract, quantity, sales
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
 return {compare,bondPayments,validateLibrary,extraPaymentLimit};
})();
if (typeof module !== 'undefined') module.exports = Liquidity;
