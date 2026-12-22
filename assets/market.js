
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
 button(pane,'继续',dismiss)
}
