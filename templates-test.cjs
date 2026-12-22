require('node:fs').mkdirSync('work',{recursive:true})
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 p.setDefaultTimeout(6500)
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 const click=id=>p.click('#'+id)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
 await click('createWorld')
 for(let i=0;i<7;i++){
 await click('templates');await click('plan'+i);await p.waitForSelector('#runWorld')
 console.log(i,await p.evaluate(()=>[city.length,roadRoutes().size]))
 if(process.env.COVERS&&[1,6].includes(i)){
 await p.evaluate(()=>{angle=.22;tilt=.83;zoom=.85;orbit();r.render(s,cam);document.body.classList.add('cover')})
 await p.addStyleTag({content:'body.cover > :not(canvas){display:none!important}'})
 await p.screenshot({path:'assets/plan'+i+'.jpg',quality:86,clip:{x:90,y:10,width:780,height:520}})
 await p.evaluate(()=>document.body.classList.remove('cover'))
 }
 await click('runWorld');await p.waitForTimeout(300);await click('runWorld')
 assert.ok(await p.evaluate(()=>units.every((g,i)=>g.position.x===city[i].x&&g.position.z===city[i].z)))
 await click('realmBtn')
 }
 await click('templates');await p.waitForTimeout(300);await p.screenshot({path:'work/plans.jpg'})
 await click('plan1');await p.waitForSelector('#runWorld')
 assert.equal(await p.evaluate(()=>catalog.length),8)
 console.log(await p.evaluate(()=>{let count=0;for(const type of [...houses,...traffic,...fixtures,...streetMap.keys()]){const g=model({type,x:0,z:0,q:0});if(!g.children.length)throw Error(type);count++}return count}))
 assert.deepEqual(errors,[])
}finally{await b.close()}})()

