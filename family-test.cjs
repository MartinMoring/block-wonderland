const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:860,height:400},hasTouch:true}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 p.setDefaultTimeout(3000)
 const click=id=>p.click('#'+id)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
 for(let id of ['createWorld','confirmWorld','familyBtn','fDuo','fFire'])await click(id)
 const answer=async text=>{await p.getByRole('button',{name:text,exact:true}).click();await click('fNext')}
 await click('fHint');await answer('● 圆形');await answer('3 格');await answer('4 只');await click('fAgain')
 await click('fBack')
 assert.equal(await p.evaluate(()=>city.length),0)
 assert.deepEqual(errors,[]);console.log('family PASS',process.argv[2])
 }finally{await b.close()}
})()
