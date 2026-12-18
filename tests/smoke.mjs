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
 const base='http://localhost:3791'
 assert.equal((await fetch(base+'/tidak-ada')).status,404)
 const landing=await (await fetch(base+'/')).text()
 assert(landing.includes('/ui.css')&&landing.includes('/ui.js'))
 assert(!(await (await fetch(base+'/login')).text()).includes('narrow0.webp'))
 assert.equal((await fetch(base+'/api/state')).status,403)
 await alice('set_profile',{n:'!',c:'IX-B',a:false},400)
 await alice('set_profile',{n:'Siswa',c:'XII-A',a:false},400)
 for(const c of [alice,bob]){
 await c('set_profile',{n:'Siswa Uji',c:'VII-A',a:true})
 assert.equal(await c('finish_gate',{}),false)
 await c('chat/public',null,403)
 }
 await admin('login',{email,password})
 await admin('publish',{label:'Agenda',title:'Uji',date:'2030-01-01T12:00:00+08:00',summary:'Lokasi',body:'Agenda'})
 assert.equal((await bob('events')).length,1)
 await admin('publish',{label:'Poster',slot:8,image:'https://example.invalid/test'},400)
 await admin('publish',{label:'Poster',slot:0,image:'http://example.invalid/test'},400)
 await admin('publish',{label:'Poster',slot:0,image:'https://example.invalid/test'})
 assert.equal((await bob('state')).posters[0].slot,0)
 await admin('publish',{label:'Berita',title:'Uji berita',summary:'Judul',body:'Baris 1\nBaris 2',image:'https://example.invalid/test'})
 const [story]=await bob('news_posts')
 assert.equal((await bob('news_posts/'+story.slug)).body,'Baris 1\nBaris 2')
 assert.equal(await bob('news_posts/missing'),null)
 await wait(25300)
 for(const c of [alice,bob])assert.equal(await c('finish_gate',{}),true)
 await alice('admin_conversations',null,403)
 await alice('chat/public',{text:'x'.repeat(1001)},400)
 await alice('publish',{label:'Poster'},403)
 const post={text:'Halo',key:randomUUID()}
 const sent=await alice('chat/public',post)
 assert.equal((await alice('chat/public',post)).id,sent.id)
 assert.deepEqual(Object.keys((await bob('feed'))[0]).sort(),['author_class','author_name','body','created_at','id','is_anon'])
 assert.equal((await bob('feed')).length,1)
 assert.equal((await bob('feed'))[0].author_class,null)
 assert.equal((await bob('feed'))[0].author_name,'Anonim')
 const path='chat/'+await alice('my_conversation')
 const privatePost={text:'Pesan',key:randomUUID(),from_admin:true}
 const first=await alice(path,privatePost)
 assert(!first.from_admin&&!('sender' in first)&&!('send_key' in first))
 assert.equal((await alice(path,privatePost)).id,first.id)
 await alice(path,{...privatePost,text:'Lain'},409)
 await alice(path,{text:'a'.repeat(2001)},400)
 await alice(path+'/read',{id:'abc'},400)
 await bob(path+'/typing',{},403)
 await bob(path+'/read',{id:first.id},403)
 await alice('set_profile',{n:'Siswa Uji',c:'VIII-B',a:false})
 await alice(path+'/typing',{})
 assert.deepEqual((await admin(path)).peers,['Anonim'])
 assert.deepEqual((await bob('chat/'+await bob('my_conversation'))).peers,[])
 await bob('chat/'+'-'.repeat(36),null,403)
 await bob(path,null,403);await bob(path,{text:'X'},403)
 const [row]=await admin('admin_conversations')
 assert(row.pending&&row.label.startsWith('Anonim'))
 await admin(path,{text:'Jawab'})
 assert.equal(await alice('unread'),true)
 assert.equal(await bob('unread'),false)
 assert.equal((await admin('admin_conversations'))[0].pending,false)
 const messages=await alice(path)
 assert.equal(messages.rows.length,2)
 await alice(path+'/read',{id:messages.rows[1].id})
 assert.equal(await alice('unread'),false)
 assert.equal(Number((await admin('stats')).incoming),1)
 await alice('logout',{})
 await alice(path,null,403)
 await admin('logout',{})
 await admin('stats',null,403)
 for(let i=0;i<5;i++)await admin('login',{email,password:'wrong'},401)
 await admin('login',{email,password},429)
 console.log('PASS gate, session, publishing, anonymous feed, chat isolation, replies, unread, stats, lockout')
}finally{child.kill()}
