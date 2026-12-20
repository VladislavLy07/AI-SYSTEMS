const Deposits = (() => {
 const DAY = 86400000;
 function date(value) {
  if (typeof value !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(value)) throw new RangeError('Дата вне диапазона 2000–2099.');
  const time = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(time) || iso(time) !== value) throw new RangeError('Некорректная календарная дата.');
  return time;
 }
 function iso(time) {return new Date(time).toISOString().slice(0,10);}
 function amount(value) {
  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents) || value < 0 || value > 1e9 || cents / 100 !== value) throw new RangeError('Сумма должна быть указана с точностью до копейки.');
  return cents;
 }
 function rate(value) {
  if (!Number.isFinite(value) || value < 0 || value > 100) throw new RangeError('Допустимая ставка 0–100%.');
  return value / 100;
 }
 function monthDate(open, offset) {
  const d = new Date(open), year = d.getUTCFullYear(), month = d.getUTCMonth() + offset;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(d.getUTCDate(), last));
 }
 function calculate(input) {
  const open = date(input.open), maturity = date(input.maturity), exit = date(input.exit || input.maturity);
  if (!(open < maturity && open <= exit && exit <= maturity) || (maturity-open)/DAY > 3653) {
   throw new RangeError('Срок до 10 лет. Дата закрытия должна быть между открытием и погашением.');
  }
  const principal = amount(input.principal), fee = amount(input.fee), annual = rate(input.rate);
  const early = exit < maturity, applied = early ? rate(input.earlyRate) : annual;
  if (!['simple','monthly'].includes(input.mode) || !principal) throw new RangeError('Проверьте сумму и способ начисления.');
  const capitalize = input.mode === 'monthly' && !early;
  let balance = principal, from = open, offset = 1;
  const rows = [];
  if (capitalize) {
   for (let next = monthDate(open,offset); next < exit; next = monthDate(open,++offset)) {
    const interest = balance * applied * ((next-from)/DAY) / 365;
    balance += interest;
    rows.push({date:iso(next), interest:interest/100, cash:0, balance:balance/100});
    from = next;
   }
  }
  const finalInterest = balance * applied * ((exit-from)/DAY) / 365;
  const gross = Math.round(balance + finalInterest) - principal;
  if (fee > principal + gross) throw new RangeError('Комиссия превышает выплату.');
  const payout = (principal + gross - fee) / 100;
  rows.push({date:iso(exit),interest:finalInterest/100,cash:payout,balance:0});
  return {days:(exit-open)/DAY,early,appliedRate:applied*100,gross:gross/100,net:(gross-fee)/100,payout,rows};
 }
 function compare(record) {
  if (record?.version !== 1 || !Array.isArray(record.offers) || record.offers.length < 2 || record.offers.length > 5) throw new Error('Формат сравнения не поддерживается.');
  const need = date(record.needDate), minimum = amount(record.minimum);
  if (need < date(record.open) || need > date(record.maturity)) throw new Error('Дата потребности должна быть внутри срока договора.');
  return record.offers.map(offer => {
   rate(offer.earlyRate);
   if (offer.exit != null && typeof offer.exit !== 'string') throw new RangeError('Проверьте дату закрытия.');
   const result = calculate({...offer,open:record.open,maturity:record.maturity,principal:record.principal});
   const available = result.rows.filter(row => date(row.date)<=need).reduce((sum,row) => sum + row.cash,0);
   const availableCents = Math.round(available * 100);
   const gap = Math.max(0, minimum - availableCents) / 100;
   // Early payouts stay in cash until the common horizon.
   const horizonReturn = result.net / record.principal;
   return {...result, available, gap, horizonReturn, meetsNeed:gap===0};
  });
 }
 return {calculate,compare,date,iso,monthDate};
})();
if (typeof module !== 'undefined') module.exports = Deposits;
