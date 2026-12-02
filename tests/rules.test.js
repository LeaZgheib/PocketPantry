import test from 'node:test';
import assert from 'node:assert/strict';
import {daysLeft,relative,sorted,status} from '../www/rules.js';
for (const [days, expected] of [[-1,'Expired'],[0,'Soon'],[4,'Soon'],[5,'OK']]) {
  test('status at '+days+' days', () => assert.equal(status(days),expected));
}
test('dates across month boundary',()=>assert.equal(daysLeft('2027-01-01','2026-12-31'),1));
test('display calendar days',()=>assert.deepEqual([-2,-1,0,1,3].map(relative),['2 days ago','1 day ago','today','in 1 day','in 3 days']));
test('earliest expiry first with alphabetical ties',()=>{
  const items=[{name:'Tea',expiry:'2026-12-07'},{name:'Yogurt',expiry:'2026-12-03'},{name:'Apples',expiry:'2026-12-03'}];
  assert.deepEqual(sorted(items).map(x=>x.name),['Apples','Yogurt','Tea']);
  assert.equal(items[0].name,'Tea');
});
