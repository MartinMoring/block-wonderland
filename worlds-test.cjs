require('node:fs').mkdirSync('work',{recursive:true})
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:900,height:500}});p.setDefaultTimeout(3500)
p.on('pageerror',e=>console.error(e.message))
let click=id=>p.click('#'+id),url=require('url').pathToFileURL(process.cwd()+'/assets/index.html').href
await p.goto(url);await p.waitForSelector('#createWorld');assert.equal(await p.locator('button:visible').count(),1)
await p.evaluate(()=>{localStorage.clear();for(let key of ['city','skyCity','spaceCity'])localStorage[key]=JSON.stringify([{type:'人',q:0,x:0,z:0}])})
await p.reload();await p.click('article button');await p.waitForSelector('#menu21')
console.log(await p.evaluate(()=>city.map(altitude)));await p.evaluate(()=>mark(0));await p.evaluate(()=>axisMove('h',1,true));await click('styleBtn');await p.click('#swatches button:nth-child(3)');await p.click('#surfaces button:nth-child(4)');await click('applyStyle');await click('runWorld');await click('runWorld')
await click('realmBtn');await click('createWorld');await p.fill('#worldName','新家');await click('confirmWorld');await p.waitForSelector('#menu21');assert.equal(await p.evaluate(()=>city.length),0)
await click('moreKit');await click('makeBrick');await p.screenshot({path:'work/maker.png'});await click('createBrick');await p.mouse.click(300,265);await click('copy21');assert.equal(await p.evaluate(()=>city.filter(a=>a.type==='brick:7').length),2);await click('editSet');await click('saveSet');await click('realmBtn');await p.waitForSelector('#createWorld');await p.screenshot({path:'work/picker.png'});await p.click('article button:first-child');await p.waitForSelector('#menu21');assert.deepEqual(await p.evaluate(()=>city.map(altitude)),[1,13,26]);assert.deepEqual(await p.evaluate(()=>[city[0].tint,city[0].surface]),['#ff8c24',2]);await click('moreKit');await p.getByRole('button',{name:'作品',exact:true}).click();await p.locator('#models20 button').last().click();await p.mouse.click(320,275);assert.equal(await p.evaluate(()=>city.length),4);console.log('PASS')
}finally{await b.close()}})()


