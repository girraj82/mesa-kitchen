import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
const db=new DatabaseSync(process.env.DB || 'orders.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, owner TEXT, created INTEGER, items TEXT, total INTEGER, seat INTEGER)')
const menu=JSON.parse(readFileSync('docs/menu.json'))
const files=new Map(['index.html','app.js','style.css','menu.json',...menu.map(m=>'food/'+m.image)].map(f=>['/'+f,f]))
createServer(async(req,res)=>{
 const send=(status,data,type='application/json')=>{
  res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'})
  res.end(type==='application/json'?JSON.stringify(data):data)
 }
 try{
  if(req.url==='/orders'){
   let owner=req.headers.cookie?.match(/(?:^|; )guest=([a-f0-9-]{36})(?:;|$)/)?.[1]
   if(!owner){
    owner=randomUUID()
    res.setHeader('Set-Cookie','guest='+owner+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800')
   }
   if(req.method==='POST'){
    if(req.headers['content-type']!=='application/json')return send(415,{})
    let body=''
    for await(const chunk of req){body+=chunk;if(body.length>4096)return send(413,{})}
    const {items,seat}=JSON.parse(body)
    const valid=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max
    if(!valid(seat,20)||!items||Array.isArray(items)||typeof items!=='object'||!Object.keys(items).length)return send(400,{})
    let total=0
    for(const [i,q] of Object.entries(items)){
     if(!/^(0|[1-9]\d*)$/.test(i)||!menu[i]||!valid(q,20))return send(400,{})
     total+=menu[i].price*q
    }
    db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?)').run(randomUUID(),owner,Date.now(),JSON.stringify(items),total,seat)
   }else if(req.method!=='GET')return send(405,{})
   return send(200,db.prepare('SELECT * FROM orders WHERE owner=? ORDER BY created DESC LIMIT 30').all(owner).map(({id,created,items,total,seat})=>({id:id.slice(0,6),created,items:JSON.parse(items),total,seat})))
  }
  const f=files.get(req.url==='/'?'/index.html':req.url.split('?')[0])
  if(!f)return send(404,{})
  const type={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png',json:'application/json'}[f.split('.').pop()]
  send(200,type==='application/json'?menu:readFileSync('docs/'+f),type)
 }catch(e){send(e instanceof SyntaxError?400:500,{})}
}).listen(process.env.PORT||37892,'127.0.0.1',()=>console.log('Mesa ready'))
