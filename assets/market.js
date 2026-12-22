
const stockKey='farm.'+(localStorage.child50||'main')
const stock=JSON.parse(localStorage[stockKey]||'{"番茄":0,"胡萝卜":0,"橡果":0}')
function ripe64(g){return performance.now()-(g.userData.life?.water||Infinity)>7000}
function harvest64(g){
 if(!ripe64(g))return
 g.userData.life.water=null
 stock.番茄+=2;stock.胡萝卜++;localStorage[stockKey]=JSON.stringify(stock);say('收获番茄和胡萝卜！');chime()
}
function market64(){
 const pane=roomPanel('果蔬背包')
 explain(pane,'🍅 '+stock.番茄+'   🥕 '+stock.胡萝卜+'   橡果 '+stock.橡果)
 if(city.some(v=>v.type==='商场'))for(const item of ['番茄','胡萝卜']){
 const price=item==='番茄'?3:4
 button(pane,'出售'+item,()=>trade65(item,price)).disabled=!stock[item]
 }
 else button(pane,'建商场后可以出售',dismiss)
 button(pane,'继续',dismiss)
}

function trade65(item,price){
 const pane=roomPanel('小小收银员')
 explain(pane,item+'售价 '+price+' 橡果，收到 10，找回多少？')
 for(let n of [4,5,6,7])button(pane,n+' 枚',()=>{
 if(n+price!==10)return explain(pane,price+' 加多少等于 10？')
 if(stock[item]>0){stock[item]--;stock.橡果+=price;localStorage[stockKey]=JSON.stringify(stock);chime()}
 market64()
 })
 button(pane,'返回',market64)
}
