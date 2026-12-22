const $=s=>document.querySelector(s)
const hosted=location.hostname.endsWith('.github.io')
async function remoteOrders(order={}){
 let guest=localStorage.getItem('mesa.guest')
 if(!guest){
  guest=crypto.randomUUID()
  localStorage.setItem('mesa.guest',guest)
 }
 const response=await fetch('https://mrnkofjcrbtlshenegvz.supabase.co/rest/v1/rpc/mesa_orders',{
  method:'POST',
  headers:{apikey:'sb_publishable_M41EYrLGNJLDGgyVtUXHyg_c9PFlPsq','Content-Type':'application/json'},
  body:JSON.stringify({guest,...order}),
  signal:AbortSignal.timeout(20000)
 })
 if(!response.ok)throw Error('Order service unavailable')
 return response.json()
}
const menu=await fetch('./menu.json').then(r=>r.json())
const dialog=$('dialog'), panel=$('#panel')
let cart=JSON.parse(localStorage.mesa||'{}'), category='',seat=1
const categories={'':'All dishes',taco:'Tacos',burrito:'Burritos',nachos:'Nachos',salsa:'Salsas',side:'Sides',dessert:'Desserts',drink:'Drinks'}
function render(){
 localStorage.mesa=JSON.stringify(cart)
 $('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
 $('nav').innerHTML=Object.entries(categories).map(([key,label])=>`<button data-key="${key}" aria-pressed="${category===key}">${label}</button>`).join('')
 $('#grid').innerHTML=menu.map(({name,image,price,portion},i)=>{
 if(!image.startsWith(category)||!name.toLowerCase().includes($('input').value.trim().toLowerCase()))return ''
 return `<article><img loading="lazy" src="food/${image}" alt=""><h3>${name}</h3><span>${portion}</span><div class="row"><strong>$${price}</strong>${controls(i)}</div></article>`
 }).join('')||'No dishes found. Try another search or category.'
}
function controls(i){
 return `<div class="step">${cart[i]?`<button data-minus="${i}" aria-label="Remove one ${menu[i].name}">−</button> ${cart[i]} `:''}<button data-plus="${i}" aria-label="Add ${menu[i].name}" ${cart[i]===20?'disabled':''}>+</button></div>`
}
function change(i,d){
 cart[i]=Math.min(20,(cart[i]||0)+d)
 if(!cart[i])delete cart[i]
 render()
 if(dialog.open)bag()
}
document.onclick=e=>{
 const {key,plus,minus}=e.target.dataset
 if(key!==undefined){category=key;render()}
 if(plus!==undefined)change(plus,1)
 if(minus!==undefined)change(minus,-1)
}
$('input').oninput=render
$('#hero').onclick=()=>{change(0,1);bag()}
$('#close').onclick=()=>dialog.close()
$('#bag').onclick=bag
$('#orders').onclick=()=>historyView()
function bag(){
 dialog.showModal()
 let total=0
 panel.innerHTML='<h2>Your bag</h2>'+Object.entries(cart).map(([i,q])=>{
 const cost=menu[i].price*q
 total+=cost
 return `<div class="row"><div>${menu[i].name}<p>$${cost}</p></div>${controls(i)}</div>`
 }).join('')+(total?`<label>Table <select>${Array.from({length:20},(_,i)=>`<option ${seat===i+1?'selected':''}>${i+1}</option>`).join('')}</select></label><h3>Total &nbsp; $${total}</h3><p>Demo only. No payment or food delivery. ${hosted?"Receipts are saved online for this browser.":""}</p><button class="dark" id="place">Place demo order</button><p role="alert"></p>`:'Choose a dish to get started.')
 if(!total)return
 $('select').onchange=e=>seat=Number(e.target.value)
 $('#place').onclick=async e=>{
 e.target.disabled=true
 try{
 let data
 if(hosted)data=await remoteOrders({cart,table_no:seat})
 else{
 const r=await fetch('/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:cart,seat})})
 if(!r.ok)throw Error()
 data=await r.json()
 }
 cart={}
 render()
 historyView(data)
 }catch{
 e.target.disabled=false
 $('[role=alert]').textContent='Could not confirm. Check My orders before retrying.'
 }
 }
}
async function historyView(data){
 dialog.showModal()
 panel.innerHTML='<h2>'+(data?'Order placed!':'My orders')+'</h2><div id="receipts">Loading…</div>'
 const box=$('#receipts')
 try{
 const orders=data||(hosted?await remoteOrders():await fetch('/orders').then(r=>r.json()))
 box.innerHTML=orders.map(o=>`<hr><h3>#${o.id} · Table ${o.seat} · $${o.total}</h3><p>${new Date(o.created).toLocaleString()}</p>${Object.entries(o.items).map(([i,q])=>q+' × '+menu[i].name).join('<br>')}`).join('')||'No orders yet.'
 }catch{box.textContent='Could not load orders.'}
}
render()

