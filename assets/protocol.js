const lanCapable=!!window.LanTest||navigator.userAgent.includes('WonderLAN')
const roomCall=msg=>window.LanTest?window.LanTest(msg):prompt('acorn.room',msg)
function parseReply(raw){
 const m=/^OK (\d+) (\d+) (\d+) (\S+) ([\s\S]*)$/.exec(raw)
 if(!m)return null
 return {count:+m[1],ack:+m[2],rev:+m[3],notice:m[4],data:m[5]?JSON.parse(m[5]):null}
}
const incoming=location.hash==='#visit'?parseReply(roomCall('answer'))?.data:null
const visiting=!!incoming
const roomID=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('-')
function tagItems(items){
 const used=new Set()
 for(const v of items){
 if(!v.uid||used.has(v.uid))v.uid=roomID()
 used.add(v.uid)
 }
}
function diffItems(before,after){
 const old=new Map(before.map(v=>[v.uid,v])),ops=[]
 for(const v of after){
 const prior=old.get(v.uid)||null
 if(JSON.stringify(prior)!==JSON.stringify(v))ops.push([prior,v])
 old.delete(v.uid)
 }
 for(const v of old.values())ops.push([v,null])
 return ops
}
function applyChanges(base,ops,strict=true){
 const map=new Map(base.map(v=>[v.uid,v]))
 for(let [a,b] of ops){
 const id=(a||b).uid,current=map.get(id)||null
 if(strict&&JSON.stringify(current)!==JSON.stringify(a))return null
 if(b)map.set(id,b);else map.delete(id)
 }
 return [...map.values()]
}
