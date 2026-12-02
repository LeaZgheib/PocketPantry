import test from 'node:test';
import assert from 'node:assert/strict';
import {lookup} from '../www/lookup.js';
test('lookup asks for product name using the required URL',async()=>{
  const result=await lookup('3017624010701',undefined,async url=>{
    assert.equal(url,'https://world.openfoodfacts.org/api/v2/product/3017624010701.json?fields=product_name');
    return {ok:true,json:async()=>({status:1,product:{product_name:'Nutella'}})};
  });
  assert.equal(result,'Nutella');
});
for(const data of [{status:0},{status:1,product:{}}]){
  test('not found for '+JSON.stringify(data),async()=>assert.equal(await lookup('0',undefined,async()=>({ok:true,json:async()=>data})), ''));
}
test('service failure stays separate from unknown product',async()=>await assert.rejects(lookup('0',undefined,async()=>({status:503,ok:false}))));
