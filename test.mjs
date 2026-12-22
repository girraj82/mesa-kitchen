import assert from 'node:assert/strict'
process.env.DB=':memory:'
process.env.PORT=37891
await import('./server.mjs')
const get=(path,opts)=>fetch('http://127.0.0.1:37891/'+path,opts)
const menu=await (await get('menu.json')).json()
assert.equal(menu.length,42)
for(const m of menu)assert.equal((await get('food/'+m.image)).status,200)
const post=items=>get('orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({seat:3,items,total:1})})
for(const items of [{},{0:-1},{42:1},{0:21}])assert.equal((await post(items)).status,400)
const result=await post({0:2,1:1})
assert.equal((await result.json())[0].total,39)
const cookie=result.headers.get('set-cookie').split(';')[0]
assert.equal((await (await get('orders',{headers:{cookie}})).json()).length,1)
assert.deepEqual(await (await get('orders')).json(),[])
console.log('Passed')
process.exit()
