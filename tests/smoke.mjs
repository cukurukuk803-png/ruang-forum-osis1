import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
const email='test@example.invalid', password=randomUUID()
const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,NODE_ENV:'test',LOCAL_DB:'memory://',DATABASE_URL:'',ADMIN_EMAIL:email,ADMIN_PASSWORD:password,PORT:'3791'},stdio:['ignore','pipe','inherit']})
function client(){
 let cookie=''
 return async(path,body,status=200)=>{
 const r=await fetch('http://localhost:3791/api/'+path,{method:body?'POST':'GET',headers:{cookie,'X-Ruang':'1','Content-Type':'application/json'},body:JSON.stringify(body||undefined)})
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 assert.equal(r.status,status,path+' '+r.status)
 return r.json()
 }
}
try{
 await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('exit',reject)})
 const alice=client(),bob=client(),admin=client()
 for(const c of [alice,bob]){
 await c('set_profile',{n:'Siswa Uji',c:'VII-A',a:true})
 assert.equal(await c('finish_gate',{}),false)
 await c('chat/public',null,403)
 }
 await admin('login',{email,password})
 await admin('publish',{label:'Agenda',title:'Uji',date:'2030-01-01T12:00:00+08:00',summary:'Lokasi',body:'Agenda'})
 assert.equal((await bob('events')).length,1)
 await wait(25300)
 for(const c of [alice,bob])assert.equal(await c('finish_gate',{}),true)
 await alice('admin_conversations',null,403)
 await alice('chat/public',{text:'Halo'})
 assert.equal((await bob('feed'))[0].author_name,'Anonim')
 const path='chat/'+await alice('my_conversation')
 await alice(path,{text:'Pesan',from_admin:true})
 await bob(path,null,403);await bob(path,{text:'X'},403)
 const [row]=await admin('admin_conversations')
 assert(row.pending&&row.label.startsWith('Anonim'))
 await admin(path,{text:'Jawab'})
 assert.equal(await alice('unread'),true)
 const messages=await alice(path)
 assert.equal(messages.rows.length,2)
 await alice(path+'/read',{id:messages.rows[1].id})
 assert.equal(await alice('unread'),false)
 assert.equal(Number((await admin('stats')).incoming),1)
 await admin('logout',{})
 await admin('stats',null,403)
 for(let i=0;i<5;i++)await admin('login',{email,password:'wrong'},401)
 await admin('login',{email,password},429)
 console.log('PASS gate, session, publishing, anonymous feed, chat isolation, replies, unread, stats, lockout')
}finally{child.kill()}
