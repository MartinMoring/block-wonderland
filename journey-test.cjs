const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:900,height:460}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 p.setDefaultTimeout(3800)
 const click=id=>p.click('#'+id)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/assets/index.html').href)
 await click('createWorld');await click('confirmWorld');await p.waitForSelector('#familyBtn')
 await p.evaluate(async()=>{
 const check=x=>{if(!x)throw Error('check failed')}
 {check(palette[0]==='#eebf8b')}
 {family.home();$('fFire').click();check($('read36'));$('fBack').click();$('fBack').click()}
 {check(knowledge37.length>=5)}
 {let n=0;checkpoint(quests.get(10).steps[0],()=>n++);[...$('lanPanel').querySelectorAll('button')].find(b=>b.textContent==='5').click();check(n===1)}
 {check(quests.get(11).steps.length===3&&quests.get(12).steps.length===2)}
 {check(quests.get(15).vehicle==='车'&&planWorld(0).some(v=>v.type==='商场'))}
 {family.reward(1);family.home();$('fStars').click();$('jobs41').click();check($('family').textContent.includes('救援员 · 1'));$('fBack').click();$('fBack').click();$('fBack').click()}
 {relay.show(100002);check($('relay42'));relay.stop()}
 {relay.show(200001);check($('blind43').children.length===9);relay.stop()}
 {for(const type of ['菜园','蜜蜂']){let g=model({type,x:0,z:0,q:0});check(g.children.length>2);dropGroup(g)}}
 {let o={};programEditor(fn=>fn([o]),o);$('lanPanel').querySelector('button').click();$('save45').click();check(o.program[0]===0)}
 {const g=model({type:'自动门',x:0,z:0,q:0});check(g.children.length===5);dropGroup(g)}
 {check(petSize47()>=1)}
 {check(quests.get(18).steps.every(([type])=>planWorld(7).some(v=>v.type===type)))}
 {family.parents();check($('lanPanel').querySelector('select'));dismiss()}
 {family.parents();$('author50').click();$('lanPanel').querySelectorAll('input').forEach((b,i)=>b.value='题'+i);$('save50').click();dismiss();family.home();check($('fCustom'));$('fBack').click()}
 {backups();check($('export51'));dismiss();const saved=JSON.parse(vault.get(await snapshot()));check(saved.entries.length===1)}
 {let a=model({type:'树',x:0,z:0,q:0}),b=model({type:'树',x:1,z:0,q:0});check(a.children[0].geometry===b.children[0].geometry);dropGroup(a);dropGroup(b);check(shapePool.size<=320)}
 {
 const original=city
 city=planWorld(7);refresh()
 const reset=prepareLife()
 const get=type=>units[city.findIndex(v=>v.type===type)]
 get('开关').userData.life.on=true
 get('菜园').userData.life.water=performance.now()
 units.forEach((g,i)=>runLife(g,city[i],i,.1))
 check(get('自动门').userData.open46&&get('齿轮').rotation.y>0)
 reset();city=original;refresh()
 gameMenu();check($('game10'));$('questTabs').children[1].click();check($('game1'));dismiss()
 }
 {toggle54();check(document.body.classList.contains('kids54'));toggle54()}
 {check(typeof previewPlacement==='function')}
 {array56();check($('lanPanel').querySelectorAll('select').length===2);dismiss()}
 {filter57(3);check(window.cut57===3);filter57(null)}
 {check(typeof runLife==='function')}
 {check(vehicle59({type:333,role:'飞机'})==='飞机')}
 {check(typeof blue60==='function')}
 {const g=new T.Group();resident61(g,{home:{x:1,z:1}},420,0);check(!g.visible)}
 {check(!window.crowd62)}
 {check(fixtures.includes('水厂'))}
 {check(ripe64({userData:{life:{water:performance.now()-8000}}}))}
 {trade65('番茄',3);check($('lanPanel').textContent.includes('10'));dismiss()}
 {kitchen66();check($('lanPanel').textContent.includes('上菜'));dismiss()}
 {link67(0);check($('lanPanel'));dismiss()}
 {experiment(0);$('lanPanel').querySelector('button').click();check($('experiment').querySelector('svg'));dismiss()}
 {check(labs[1][6](5,5)[4].includes('animate'))}
 {for(const l of labs.slice(1))check(l[6](2,8)[4].includes('svg'))}
 {programEditor(()=>{},{});check($('lanPanel').textContent.includes('夜晚才做下一步'));dismiss()}
 {guide72();check($('lanPanel').textContent.includes('果果'));dismiss()}
 {relay.show(400000);check($('relay42').querySelectorAll('.routeBoard button').length===16);relay.stop()}
 {check(typeof startCargo74==='function')}
 {relay.show(500001);check($('relay42').textContent.includes('图案'));relay.stop()}
 {const g=model({type:'四合院',x:0,z:0,q:0});check(g.children.length>12);dropGroup(g)}
 {season77(3);check(floorMesh.material.color.getHex()===0xe1effd);season77(1)}
 {check(typeof adventure.leaveHome==='function')}
 {const g=model({type:'树',x:0,z:0,q:0,sign:'小树'});check(g.children.at(-1).userData.ownMap);dropGroup(g)}
 {restore80();check($('lanPanel').querySelector('article'));dismiss()}
 {check(validate81(JSON.parse(vault.get(await snapshot()))).entries.length);let rejected=false;try{validate81({})}catch{rejected=true}check(rejected)}
 {check(typeof render82==='function')}
 // checks
 })
 await click('realmBtn');await p.waitForSelector('#continue34')
 assert.ok(await p.locator('#picker article img').count())
 await click('continue34');await p.waitForSelector('#familyBtn')
 assert.deepEqual(errors,[]);console.log('PASS',process.argv[2])
 }finally{await b.close()}
})()
