const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:880,height:410}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
p.setDefaultTimeout(4500)
await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
for(let id of ['createWorld','confirmWorld','moreKit','draw22'])await p.click('#'+id)
const src=await p.evaluate(()=>{
 const c=document.createElement('canvas'),d=c.getContext('2d')
 c.width=500;c.height=320;d.fillStyle='#faf7ee';d.fillRect(0,0,500,320)
 d.fillStyle='red';d.fillRect(60,160,360,80);d.fillRect(300,78,120,100)
 d.fillStyle='skyblue';d.fillRect(320,100,80,50)
 d.fillStyle='#222';for(let x of [140,350]){d.beginPath();d.arc(x,234,35,0,7);d.fill()}
 return c.toDataURL().split(',')[1]
})
await p.setInputFiles('#album22',{name:'truck.png',mimeType:'image/png',buffer:Buffer.from(src,'base64')})
await p.selectOption('#mat22',{index:3});await p.selectOption('#move22',{index:1})
await p.fill('#name22','小红车');await p.waitForTimeout(430)
require('fs').mkdirSync('work',{recursive:true})
await p.screenshot({path:'work/drawing.png'})
await p.click('#place22');await p.mouse.click(420,210)
assert.ok(await p.evaluate(()=>city.length===1&&units[0].children[0].geometry.attributes.position.count>100&&JSON.parse(bundle(city)).models[0].drawing))
await p.click('#runWorld');await p.waitForTimeout(400)
assert.ok(await p.evaluate(()=>units[0].position.y>.11))
await p.click('#runWorld');await p.click('#realmBtn');await p.click('article button');await p.waitForSelector('#menu21')
assert.equal(await p.evaluate(()=>units[0].children[0].userData.motion),1)
assert.deepEqual(errors,[]);console.log('PASS drawing')
}finally{await b.close()}
})()
