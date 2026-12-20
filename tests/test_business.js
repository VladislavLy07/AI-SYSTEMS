const assert = require('node:assert/strict');
const {evaluate}=require('../src/business.js');
const input={staff:10,minutes:20,days:20,hourCost:1000,capture:40,support:10000,setup:120000};
const result=evaluate(input);
assert.equal(result.hours.toFixed(2),'66.67');
assert.equal(result.net.toFixed(2),'16666.67');
assert.equal(result.payback.toFixed(2),'7.20');
assert.equal(result.year.toFixed(2),'80000.00');
assert.equal(evaluate({...input,capture:0}).payback,null);
assert.throws(()=>evaluate({...input,capture:101}));
console.log('Business: capacity, monetization, recurring costs, payback and validation OK');

const {scenario}=require('../src/brokerage.js');
const broker={assets:0,clients:3,average:20000000,outflow:10,turnover:20000000,tariff:10,bonus:30,share:20};
assert.deepEqual(scenario(broker),{inflow:60000000,outflow:6000000,ending:54000000,net:54000000,commission:20000,incentive:166000});
assert.equal(scenario({...broker,outflow:100}).incentive,4000);
assert.throws(()=>scenario({...broker,clients:1.5}));
console.log('Brokerage: assets, flow, fee revenue, incentive and validation OK');
