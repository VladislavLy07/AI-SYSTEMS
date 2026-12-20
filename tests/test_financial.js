const assert = require('node:assert/strict');
const {monthly, simple, fixedBond, compare, decision} = require('../src/financial.js');

assert.equal(monthly(100000, 12, 12).toFixed(2), '112682.50');
assert.equal(simple(1000000, 12, 90).toFixed(2), '29589.04');
assert.equal(monthly(100000, 0, 12), 100000);
assert.equal(monthly(100000, 12, 0), 100000);
assert.throws(() => monthly(100000, Infinity, 12), RangeError);
assert.throws(() => monthly(100000, 12, 0.5), RangeError);
assert.throws(() => simple(-1, 12, 90), RangeError);

function near(actual, expected) {
 assert.ok(Math.abs(actual - expected) < 1e-8, String(actual));
}
const bond = fixedBond(1000, 10, 1000, 1);
near(bond.ytm, .1);
near(bond.modified, 1 / 1.1);
assert.deepEqual(bond.flows, [1100]);
near(bond.shocks.find(row => row.bp === 100).actual, 1100 / 1.11 / 1000 - 1);
assert.ok(bond.shocks.every(({actual}, i, rows) => i === 0 || actual < rows[i-1].actual));
near(fixedBond(1000, 0, 1100, 1).ytm, 1000 / 1100 - 1);

const scenario = {principal:10001, years:1, monthlyRate:12, simpleRate:12, face:1000, price:1000, coupon:10};
const result = compare(scenario);
assert.equal(result.quantity,10);
assert.equal(result.cash,1);
assert.equal(result.totals[2],11001);
assert.equal(compare({...scenario,principal:10.20,price:1.02}).quantity,10);
assert.deepEqual(compare(scenario),result);
console.log('Finance: fixtures 1–4, validation, negative yield, price shocks and cash reconciliation OK');

const pilot = {...scenario,principal:100000,years:2};
const firstYear = decision(pilot,{year:1,amount:10000});
assert.deepEqual(firstYear.available,[0,0,10000]);
assert.deepEqual(firstYear.eligible,[false,false,true]);
assert.deepEqual(firstYear.leaders,[false,false,true]);
near(monthly(100000,firstYear.monthlyBreakEven,24),120000);
assert.deepEqual(decision(pilot,{year:1,amount:10000.01}).leaders,[false,false,false]);
assert.deepEqual(decision(pilot,{year:2,amount:10000}).leaders,[true,false,false]);
assert.deepEqual(decision({...pilot,principal:900},{year:1,amount:900}).available,[0,0,900]);
assert.throws(() => decision(pilot,{year:3,amount:1}),RangeError);
console.log('Finance pilot: liquidity filter, missed requirement, maturity, cash and break-even OK');
