const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:920,height:460},hasTouch:true}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
p.setDefaultTimeout(4000)
const click=id=>p.click('#'+id),label=name=>p.getByRole('button',{name,exact:true}).click()
require('fs').mkdirSync('work',{recursive:true})
await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
for(let id of ['createWorld','confirmWorld','moreKit'])await click(id)
await p.locator('.star23').first().click();await label('收藏')
assert.equal(await p.locator('#models20 button').count(),1)
await p.locator('#models20 button').first().click()
await p.mouse.move(460,230);await p.mouse.down()
assert.ok(await p.evaluate(()=>action.preview&&!action.invalid))
await p.mouse.up()
await p.evaluate(()=>pickType('小房子'))
await p.mouse.down();assert.ok(await p.evaluate(()=>action.invalid));await p.mouse.up()
assert.equal(await p.evaluate(()=>city.length),1)
await p.evaluate(()=>{choice=null;mark(0)})
await click('editSet');await click('repeat23');await click('repeatxPlus')
assert.equal(await p.evaluate(()=>city.length),5)
await click('menu21');await label('框选')
await p.mouse.move(215,120);await p.mouse.down();await p.mouse.move(719,345);await p.mouse.up()
assert.equal(await p.evaluate(()=>currentSet().length),5)
await click('editSet');await click('align23');await label('同高')
await click('editSet');await click('rules23');await label('保存规则')
await p.evaluate(()=>{city=[];refresh()})
for(let op of ['隆起','下挖','下挖','水','桥梁','森林','花草','沙滩']){
 await click('paint');await label(op);await p.mouse.click(460,230);await click('paint')
 if(op==='隆起')assert.equal(await p.evaluate(()=>elevation(0,0)),1)
 if(op==='桥梁')assert.equal(await p.evaluate(()=>city[0].type),'桥梁')
}
await p.evaluate(()=>{
 city=[[0,0],[0,4],[4,0],[-4,0],[0,-4]].map(([x,z])=>({x,z,type:'公路直道',q:0}))
 connectRoads(city);refresh()
})
assert.equal(await p.evaluate(()=>city[0].type),'公路十字')
await p.evaluate(()=>{
 city=['车','赛道旗','赛道旗','恐龙','挖掘机','直升机','船','站牌','学校','小房子','消防站',fireID,'公交车','火车','铁路直道','铁路直道','车站','车站','警车','树','人','飞机','医院','救护车'].map((type,i)=>({type,x:(i%6-3)*7,z:(Math.floor(i/6)-2)*8,q:0}))
 city[13].x=city[14].x=city[15].x=0;city[13].z=city[14].z=0;city[15].z=4
 refresh();weather('下雨');weather('下雪');weather('彩虹');weather('晴天')
})
await click('menu21');await label('玩法');await p.screenshot({path:'work/games23.png'})
for(const n of [1,2,3,4,6,9]){
 await p.evaluate(i=>startGame(i),n);await p.waitForTimeout(260)
 assert.equal(await p.evaluate(()=>game?.id),n)
 await click('runWorld')
}
await click('runWorld');await click('walkBtn')
await click('exploreBtn23');await label('第三人称')
await click('exploreBtn23');await label('小狗跟随')
for(let i of [4,5,6]){
 await click('rideList');await click('drive'+i);await click('use20')
}
await click('runWorld')
await p.evaluate(()=>{city=[{type:'小房子',x:0,z:8.5,q:0}];refresh()})
await click('runWorld');await click('walkBtn');await label('拜访')
await p.waitForFunction(()=>playerPosition.y>190)
await click('exploreBtn23');await label('电梯上楼')
await p.waitForFunction(()=>playerPosition.y>194)
await click('exploreBtn23');await label('开关灯')
await click('use20');await p.waitForFunction(()=>playerPosition.y<5)
await click('runWorld')
assert.deepEqual(errors,[])
console.log('PASS building, nature, exploration, missions')
}finally{await b.close()}
})()
