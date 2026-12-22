const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:900,height:460}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 p.setDefaultTimeout(6000)
 const click=id=>p.click('#'+id)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
 for(const id of ['createWorld','confirmWorld'])await click(id)
 await p.waitForSelector('#familyBtn')
 await p.evaluate(()=>{
 library.push({id:999,name:'自制飞机',blocks:[[1,0,0,0,0,1]],material:0})
 storeList('models',library.filter(v=>typeof v.id==='number'))
 city=[{type:999,role:'飞机',x:0,z:0,q:0}];refresh()
 })
 for(const id of ['runWorld','walkBtn','rideList','drive0'])await click(id)
 await p.keyboard.down('e');await p.waitForFunction(()=>units[0].position.y>1);await p.keyboard.up('e')
 await click('runWorld')
 console.log('Flight passed')
 await p.evaluate(()=>{
 city=Array.from({length:512},(_,i)=>({x:i%32*3-48,z:Math.floor(i/32)*3-24,q:0,type:'树'}));refresh()
 })
 await click('runWorld')
 await p.waitForFunction(()=>chunks82?.size>1)
 console.log('512 trees in chunks',await p.evaluate(()=>chunks82.size))
 await click('runWorld')
 const payload=await p.evaluate(async()=>{
 city=planWorld(7);refresh()
 return vault.get(await snapshot())
 })
 assert.equal(await p.evaluate(json=>{
 const data=JSON.parse(json)
 data.values=data.values.filter(([key])=>key!=='acorn')
 data.values.push(['acorn',JSON.stringify([[[1]]])])
 try{validate81(data);return false}catch{return true}
 },payload),true)
 await click('realmBtn');await click('settingsBtn');await click('backupBtn')
 p.on('dialog',d=>d.accept())
 const chooser=p.waitForEvent('filechooser')
 await click('import81')
 await (await chooser).setFiles({name:'world.json',mimeType:'application/json',buffer:Buffer.from(payload)})
 await p.waitForFunction(()=>JSON.parse(localStorage.worldIndex).length===2)
 await p.waitForSelector('#continue34')
 assert.deepEqual(errors,[]);console.log('Import copy passed')
 }finally{await b.close()}
})()
