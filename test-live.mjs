import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src=readFileSync('docs/app.js','utf8')
const api=src.match(/https:\/\/[^']+mesa_orders/)[0]
const apikey=src.match(/sb_publishable_[\w-]+/)[0]
const guest=crypto.randomUUID()
async function call(data,ok=true){
 const r=await fetch(api,{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({guest,...data})})
 const result=await r.json()
 if(r.ok!==ok)throw Error(JSON.stringify(result))
 return result
}
assert.deepEqual(await call({}),[])
for(const cart of [{0:0},{42:1},{0:21},{}])await call({cart,table_no:1},false)
const [order]=await call({cart:{0:2,1:1},table_no:7})
assert.equal(order.total,39)
assert.deepEqual(await call({}),[order])
assert.deepEqual(await call({guest:crypto.randomUUID()}),[])
console.log('Hosted API passed',order.id)
