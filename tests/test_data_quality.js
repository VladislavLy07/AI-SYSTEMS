const assert=require('node:assert/strict');
const {inspect}=require('../src/data-quality.js');
const base={id:1,client_id:1,employee_id:1,product_id:1,hours:8};
assert.deepEqual(inspect([base,{...base,hours:null},{...base,id:2,hours:73,product_id:0}]),
 {rows:3,duplicateIds:1,missingHours:1,outOfRange:1,missingReferences:1});
assert.equal(inspect(require('../src/demo-data.json').raw).rows,361);
console.log('Data Quality: duplicate IDs, missing values, invalid durations and reference format OK');
