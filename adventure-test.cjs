require('node:fs').mkdirSync('work',{recursive:true})
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:510}}),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 const click=id=>p.click('#'+id)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
 await click('createWorld');await click('confirmWorld');await click('moreKit');await p.getByRole('button',{name:'车船',exact:true}).click()
 await p.waitForFunction(()=>[...document.querySelectorAll('#models20 img')].every(im=>im.naturalWidth))
 await p.screenshot({path:'work/models20.jpg',quality:93})
 await p.click('#models20 button:first-child');await p.mouse.click(350,250)
 const initial=await p.evaluate(()=>{
 if(city[0].type!==fireID)throw Error('gallery')
 city=[fireID,'车','火车','飞机','长椅'].map((type,i)=>({type,x:i*4-8,z:0,q:0}))
 for(let z of [-8,-4,0,4,8])city.push({type:'铁路直道',x:0,z,q:0})
 refresh()
 const fn=r.render.bind(r);r.render=(s,c)=>{window.c=c;return fn(s,c)}
 return JSON.stringify(city)
 })
 await click('runWorld');await click('walkBtn');await click('jump20')
 await p.waitForFunction(()=>window.c.position.y>2)
 await p.waitForFunction(()=>window.c.position.y===1.58)
 for(let i=0;i<4;i++){
 await click('rideList');await click('drive'+i)
 assert.equal(await p.evaluate(()=>adventure.vehicle),i)
 if(i===0){await click('spray20');await p.waitForTimeout(300);await p.screenshot({path:'work/fire20.jpg'})};let start=await p.evaluate(i=>units[i].position.toArray(),i)
 await p.keyboard.down('w');await p.waitForTimeout(600);await p.keyboard.up('w')
 assert.notDeepEqual(await p.evaluate(i=>units[i].position.toArray(),i),start)
 if(i===3){await p.keyboard.down('e');await p.waitForTimeout(450);await p.keyboard.up('e');assert.ok(await p.evaluate(()=>units[3].position.y>1))}
 await click('use20')
 }
 await click('runWorld')
 assert.equal(await p.evaluate(()=>JSON.stringify(city)),initial)
 assert.deepEqual(errors,[]);console.log('Gallery, jump and 4 vehicles PASS')
}finally{await b.close()}})()


