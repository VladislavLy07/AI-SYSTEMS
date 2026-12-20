const assert = require('node:assert/strict');
global.Deposits=require('../src/deposits.js');
global.Liquidity=require('../src/liquidity.js');
const Paper=require('../src/paper.js');
const record={version:1,title:'План',principal:100001,open:'2028-02-29',horizon:'2030-02-28',
 needDate:'2029-02-28',minimum:10000,deposit:{mode:'simple',rate:12,earlyRate:1,fee:0,exit:''},
 bond:{issuer:'Модельный эмитент',face:1000,price:1000,coupon:10,years:2,salePrice:900}};
const result=Liquidity.compare(record);
assert.equal(result.deposit.shortfall,1000000);
assert.equal(result.deposit.afterNeed,null);
assert.equal(result.bond.available,1000100);
assert.equal(result.bond.total,12000100);
assert.equal(result.bond.afterNeed,11000100);
assert.equal(result.bond.initial,100);
assert.deepEqual(result.bond.flows.map(x=>x.date),['2029-02-28','2030-02-28']);
const sale=Liquidity.compare({...record,horizon:'2029-06-01',needDate:'2029-06-01'});
assert.equal(sale.bond.total,10000100);
assert.equal(sale.bond.flows.at(-1).label,'Продажа по заданной цене');
assert.equal(Liquidity.compare({...record,minimum:10001.01}).bond.shortfall,1);
assert.throws(()=>Liquidity.compare({...record,needDate:'2027-01-01'}));
assert.throws(()=>Liquidity.validateLibrary([{id:'one',record},{id:'one',record}]));
const ledger={version:1,initial:100000,operations:[]};
const buy={id:'buy-1',kind:'buy',symbol:'BOND',quantity:1,price:1000,feeBp:0,bond:result.contract};
const bought=Paper.append(ledger,buy);
assert.deepEqual(Paper.replay(bought).holdings[0].bond,result.contract);
assert.equal(Paper.append(bought,JSON.parse(JSON.stringify(buy))),bought);
assert.throws(()=>Paper.append(bought,{...buy,id:'buy-2',bond:{...buy.bond,years:3}}),/другие условия/);
console.log('Liquidity: coupon dates, model sale, cents, case validation and portfolio metadata OK');

const extra = [
 {date:'2030-02-28',amount:500},
 {date:'2029-02-28',amount:2000},
 {date:'2028-12-01',amount:3000}
];
const scheduled=Liquidity.compare({...record,additionalPayments:extra});
assert.deepEqual(scheduled.bond.checkpoints,[
 {date:'2028-12-01',amount:300000,available:100,balance:-299900},
 {date:'2029-02-28',amount:1200000,available:1000100,balance:-499900},
 {date:'2030-02-28',amount:50000,available:12000100,balance:10450100}
]);
assert.equal(scheduled.bond.firstShortfall.date,'2028-12-01');
assert.equal(scheduled.bond.shortfall,499900);
assert.equal(scheduled.bond.afterNeed,null);
const covered=Liquidity.compare({...record,minimum:10000,
 additionalPayments:[{date:'2029-02-28',amount:1},{date:'2030-02-28',amount:100}]});
assert.equal(covered.bond.checkpoints[0].balance,0);
assert.equal(covered.bond.shortfall,0);
assert.equal(covered.bond.afterNeed,10990000);
for (const additionalPayments of [null,[null],Array(8).fill(extra[0]),[{date:'2027-01-01',amount:2}],[{date:'2029-02-28',amount:.005}]]) {
 assert.throws(()=>Liquidity.compare({...record,additionalPayments}));
}
