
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
 if(city.some(v=>v.type==='面包店'))button(pane,'厨房接单',kitchen66)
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

function kitchen66(){
 const pane=roomPanel('面包店小厨房')
 const recipe=Math.random()<.5?[2,1,'番茄汤']:[1,2,'蔬菜沙拉']
 const used=[0,0]
 const show=()=>explain(pane,recipe[2]+' · 需要 🍅 × '+recipe[0]+' 和 🥕 × '+recipe[1]+'。 已放 '+used.join(' / '))
 show()
 ;['番茄','胡萝卜'].forEach((k,i)=>button(pane,k,()=>{if(used[i]<stock[k]){used[i]++;show()}else explain(pane,'库存不够，去菜园采摘吧')}))
 button(pane,'重放食材',()=>{used.fill(0);show()})
 button(pane,'上菜',()=>{
 if(used.some((n,i)=>n!==recipe[i]))return explain(pane,'数量不对，再试试')
 stock.番茄-=used[0];stock.胡萝卜-=used[1];stock.橡果+=12;localStorage[stockKey]=JSON.stringify(stock);chime();market64()
 })
 button(pane,'返回',market64)
}

function link67(i){
 const pane=roomPanel('连接世界')
 explain(pane,'选择目的地。在第一人称靠近后出发。')
 for(const w of catalog)if(w.id!==activeWorld.id)button(pane,w.name,()=>{
 if(city[i].locked)return
 remember();city[i].destination=w.id;commit();dismiss()
 })
 button(pane,'返回',dismiss)
}
async function travel67(v){
 const dest=catalog.find(w=>w.id===v.destination)
 if(!dest||localStorage['protect.'+dest.id])return say('请在首页打开受保护的目的地或重新连接')
 await pending;if(saveError)return
 localStorage.lastWorld=sessionStorage.worldId=dest.id
 navigateTo('#town')
}

function guide72(){
 const pane=roomPanel('🐿 果果 · 看看你的世界')
 const has=type=>city.some(v=>v.type===type)
 const tips=[
 [!city.length,'先放一座小房子，让居民有家可回。','小房子'],
 [has('菜园')&&!has('水厂'),'菜园附近十六格内放个水厂，试试自动浇水。','水厂'],
 [has('学校')&&!has('站牌'),'校门口缺个站牌，给小朋友安排一个候车点吧。','站牌'],
 [has('齿轮')&&!has('开关'),'给齿轮装个开关，八格以内就能控制。','开关'],
 [has('小房子')&&!has('学校'),'居民可以去哪里上课？试着放一所学校。','学校'],
 [!has('森林'),'种一片森林，给小镇添点绿。','森林'],
 [true,'试试在路边放一盏灯，晚上会更亮。','路灯']]
 const [,text,type]=tips.find(t=>t[0])
 explain(pane,text)
 button(pane,'听建议',()=>read36(text))
 if(!visiting||!viewOnly)button(pane,'放置'+type,()=>pickType(type))
 button(pane,'返回',dismiss)
}
