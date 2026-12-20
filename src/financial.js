const Financial = (() => {
 const VERSION = 1;

 function number(value, min, max, integer = false) {
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
   throw new RangeError('Проверьте диапазоны и заполнение параметров.');
  }
  return value;
 }

 function monthly(principal, annualPct, months) {
  return number(principal, 0, 1e9) * (1 + number(annualPct, 0, 100) / 1200) ** number(months, 0, 360, true);
 }

 function simple(principal, annualPct, days) {
  return number(principal, 0, 1e9) * number(annualPct, 0, 100) / 100 * number(days, 0, 10950, true) / 365;
 }

 function fixedBond(face, couponPct, price, years) {
  number(face, 1, 1e9);
  number(price, 1, 1e9);
  number(years, 1, 30, true);
  const coupon = face * number(couponPct, 0, 100) / 100;
  const flows = Array.from({length: years}, (_, i) => coupon + (i + 1 === years ? face : 0));
  const present = rate => flows.reduce((sum, flow, i) => sum + flow / (1 + rate) ** (i + 1), 0);
  let low = -1, high = 1;
  while (present(high) > price) high = high * 2 + 1;
  for (let i = 0; i < 100; i++) {
   const mid = (low + high) / 2;
   if (present(mid) > price) low = mid;
   else high = mid;
  }
  const ytm = (low + high) / 2;
  const duration = flows.reduce((sum, flow, i) => sum + (i + 1) * flow / (1 + ytm) ** (i + 1), 0) / price;
  const modified = duration / (1 + ytm);
  const shocks = [-300, -200, -100, -50, 0, 50, 100, 200, 300].map(bp => {
   const delta = bp / 10000;
   return {bp, estimate: -modified * delta, actual: ytm + delta > -1 ? present(ytm + delta) / price - 1 : null};
  });
  return {flows, ytm, currentYield: coupon / price, duration, modified, shocks};
 }

 function compare({principal, years, monthlyRate, simpleRate, face, price, coupon}) {
  number(principal, 1, 1e9);
  const bond = fixedBond(face, coupon, price, years);
  const budgetCents = Math.round(principal * 100);
  const priceCents = Math.round(price * 100);
  if (budgetCents / 100 !== principal || priceCents / 100 !== price) {
   throw new RangeError('Бюджет и цена указываются с точностью до копейки.');
  }
  const quantity = Math.floor(budgetCents / priceCents);
  const cash = (budgetCents - quantity * priceCents) / 100;
  const bondTotal = cash + quantity * bond.flows.reduce((sum, flow) => sum + flow, 0);
  return {bond, quantity, cash, totals: [monthly(principal, monthlyRate, years * 12),
   principal + simple(principal, simpleRate, years * 365), bondTotal]};
 }

 function decision(input, requirement) {
  const comparison = compare(input);
  const year = number(requirement.year, 1, input.years, true);
  const amount = number(requirement.amount, 0, 1e9);
  const available = year === input.years ? comparison.totals :
   [0, 0, comparison.cash + comparison.quantity * comparison.bond.flows.slice(0, year).reduce((a, b) => a + b, 0)];
  const eligible = available.map(value => Math.round(value * 100) >= Math.round(amount * 100));
  const best = Math.max(...comparison.totals.filter((_, i) => eligible[i]));
  const leaders = eligible.map((passes, i) => passes && Math.round(comparison.totals[i] * 100) === Math.round(best * 100));
  const monthlyBreakEven = 1200 * Math.expm1(Math.log(comparison.totals[2] / input.principal) / (12 * input.years));
  return {...comparison, available, eligible, leaders, monthlyBreakEven};
 }

 return {VERSION, monthly, simple, fixedBond, compare, decision};
})();
if (typeof module !== 'undefined') module.exports = Financial;
