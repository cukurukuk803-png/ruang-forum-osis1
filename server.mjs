import compression from 'compression'
import express from 'express'
import {rateLimit} from 'express-rate-limit'
import {readFileSync} from 'node:fs'
import {randomBytes,createHash,timingSafeEqual,scrypt} from 'node:crypto'
import {promisify} from 'node:util'
import pg from 'pg'
import {PGlite} from '@electric-sql/pglite'
const env=process.env, prod=env.NODE_ENV==='production',app=express()
if(prod&&!env.DATABASE_URL)throw Error('DATABASE_URL PostgreSQL wajib di produksi')
const db=env.DATABASE_URL?new pg.Pool({connectionString:env.DATABASE_URL}):new PGlite(env.LOCAL_DB||'./.local-db')
const sql=async(q,...args)=>(await db.query(q,args)).rows
const first=async(...args)=>(await sql(...args))[0]
const schema=readFileSync('schema.sql','utf8')
if(db.exec)await db.exec(schema)
else await db.query(schema)
const key=promisify(scrypt),random=()=>randomBytes(32).toString('hex')
const digest=t=>createHash('sha256').update(t).digest('hex')
if(env.ADMIN_EMAIL&&env.ADMIN_PASSWORD){
 const salt=random(),hash=salt+':'+(await key(env.ADMIN_PASSWORD,salt,64)).toString('hex')
 await sql('insert into admin_users(email,hash) values($1,$2) on conflict(email) do update set hash=excluded.hash',env.ADMIN_EMAIL.trim().toLowerCase(),hash)
}
const cookie={httpOnly:true,sameSite:'lax',secure:prod,path:'/'}
const fail=(res,status,message='Unauthorized')=>res.status(status).json({message})
async function session(req,res,student,admin=null){
 const token=random(),ttl=admin?1800000:2592000000
 await sql('delete from sessions where token=$1 or expires<now()',req.token)
 await sql('insert into sessions values($1,$2,$3,$4)',digest(token),student,admin,new Date(Date.now()+ttl))
 res.cookie('osis',token,{...cookie,maxAge:ttl}).json(true)
}
app.disable('x-powered-by')
app.use((req,res,next)=>{
 res.set({'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN'})
 next()
})
app.use(compression())
app.use(express.json({limit:'32kb'}))
app.use('/api',async(req,res,next)=>{
 res.set('Cache-Control','no-store')
 if(req.get('X-Ruang')!=='1'||req.get('Sec-Fetch-Site')==='cross-site')return fail(res,403)
 if(req.method==='POST'&&!req.body)return fail(res,400,'Isian belum lengkap')
 req.token=digest(req.headers.cookie?.match(/(?:^|; *)osis=([a-f0-9]{64})/)?.[1]||'')
 req.user=await first('select student,admin_id,ok,name,cls,is_anon from sessions left join profiles on profiles.id=student left join gate_status using(student) where token=$1 and expires>now()',req.token)||{}
 if(req.user.admin_id&&req.get('X-Active')==='1'){
 await sql("update sessions set expires=now()+interval '30 minutes' where token=$1",req.token)
 res.cookie('osis',req.headers.cookie.match(/(?:^|; *)osis=([a-f0-9]{64})/)[1],{...cookie,maxAge:1800000})
 }
 next()
})
const limit=(limit,seconds,byUser=false)=>rateLimit({limit,windowMs:seconds*1000,...(byUser?{keyGenerator:r=>r.user.student||r.user.admin_id}:{}),message:{message:'rate limit'}})
app.get('/api/state',async({user:u},res)=>res.json({posters:await sql('select * from posters'),me:u.student?{name:u.name,cls:u.cls,is_anon:u.is_anon}:null,isAdmin:!!u.admin_id,gateOk:!!(u.admin_id||u.ok)}))
app.post('/api/logout',async(req,res)=>{
 typing.delete(req.user.admin_id||req.user.student)
 await sql('delete from sessions where token=$1',req.token)
 res.clearCookie('osis',cookie).json(true)
})
app.post('/api/login',rateLimit({windowMs:60000,limit:5,skipSuccessfulRequests:true,message:{message:'rate limit'}}),async(req,res)=>{
 const {email,password}=req.body
 const admin=await first('select * from admin_users where email=$1',String(email).trim().toLowerCase())
 const [salt,hash]=(admin?.hash||random()+':').split(':')
 const result=await key(String(password),salt,64)
 if(!admin||!timingSafeEqual(result,Buffer.from(hash,'hex')))return fail(res,401)
 await session(req,res,null,admin.id)
})
const NAME_RE=/^[\p{L}\p{M}][\p{L}\p{M}'.\- ]{1,39}$/u;
const CLS_RE=/^(VII|VIII|IX|7|8|9)[ .\-]?[A-Za-z0-9]{1,4}$/i;
app.post('/api/set_profile',limit(10,60),async(req,res)=>{
 const {n,c,a}=req.body
 if(req.user.admin_id||typeof n!=='string'||typeof c!=='string'||typeof a!=='boolean'||!NAME_RE.test(n)||!CLS_RE.test(c))return fail(res,400)
 if(req.user.student){
 typing.delete(req.user.student)
 if(a)await sql('update conversations set anonymous=true where student=$1',req.user.student)
 await sql('update profiles set name=$1,cls=$2,is_anon=$3,active_at=now() where id=$4',n,c,a,req.user.student)
 return res.json(true)
 }
 const {id}=await first('insert into profiles(name,cls,is_anon) values($1,$2,$3) returning id',n,c,a)
 await sql('insert into gate_status(student) values($1)',id)
 await session(req,res,id)
})
app.post('/api/finish_gate',async({user:u},res)=>res.json(!!await first("update gate_status set ok=true where student=$1 and started<=now()-interval '25 seconds' returning ok",u.student||null)))
const fields='id,body,author_name,author_class,is_anon,created_at'
app.get('/api/feed',async(req,res)=>res.json(await sql('select '+fields+' from messages_public order by id desc limit 8')))
app.get('/api/news_posts',async(req,res)=>res.json(await sql("select * from news_posts where status='published' and published_at<=now() order by published_at desc limit 60")))
app.get('/api/news_posts/:slug',async({params},res)=>res.json(await first(
 "select * from news_posts where status='published' and published_at<=now() and slug=$1",params.slug)||null))
app.get('/api/events',async(req,res)=>res.json(await sql("select * from events where status='published' order by starts_at")))
app.use('/api',async({user:u},res,next)=>{
 if(!u.admin_id&&!u.ok)return fail(res,403,u.student?'Poster belum selesai':'Sesi berakhir')
 if(u.student)await sql("update profiles set active_at=now() where id=$1 and active_at<now()-interval '5 minutes'",u.student)
 next()
})
const adminOnly=({user:u},res,next)=>u.admin_id?next():fail(res,403)
app.post('/api/publish',adminOnly,async({body:b},res)=>{
 const {label,title,summary,body,image,date,slot}=b
 const valid=(v,max)=>typeof v==='string'&&v.trim()&&v.length<=max
 if(label!=='Agenda'){
   if(!valid(image,2048)||!URL.canParse(image))return fail(res,400)
   const url=new URL(image)
   if(url.protocol!=='https:'||url.username||url.password)return fail(res,400)
 }
 if(label==='Poster'){
   if(!/^[0-7]$/.test(String(slot)))return fail(res,400)
 }else if(!valid(title,180)||!valid(summary,600)||!valid(body,20000))return fail(res,400)
 if(label==='Agenda'&&(!valid(date,40)||!Number.isFinite(Date.parse(date))))return fail(res,400)
 if(label==='Poster')await sql('insert into posters values($1,$2) on conflict(slot) do update set image=excluded.image',slot,image)
 else if(label==='Berita')await sql("insert into news_posts(slug,title,excerpt,body,image,status) values($1,$2,$3,$4,$5,'published')",random().slice(0,12),title,summary,body,image)
 else if(label==='Agenda')await sql("insert into events(title,location,description,starts_at,status) values($1,$2,$3,$4,'published')",title,summary,body,date)
 else return fail(res,400)
 res.json(true)
})
app.get('/api/my_conversation',async({user:u},res)=>{
 if(!u.student)return fail(res,403)
 res.json((await first('insert into conversations(student,anonymous) values($1,$2) on conflict(student) do update set anonymous=conversations.anonymous or excluded.anonymous returning id',u.student,u.is_anon)).id)
})
const typing=new Map()
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
const privateFields='id,conv_id,from_admin,body,created_at,seen'
app.use('/api/chat/:id',async(req,res,next)=>{
 const {id}=req.params,u=req.user
 if(id==='public'){if(!u.student)return fail(res,403)}
 else{
   const room=uuid.test(id)&&await first('select anonymous from conversations where id=$1 and (student=$2 or $3)',id,u.student,!!u.admin_id)
   if(!room)return fail(res,403)
   req.anonymous=room.anonymous
 }
 req.room=id
 req.actor=u.admin_id||u.student
 req.label=u.admin_id?'Admin':u.is_anon||req.anonymous?'Anonim':u.name
 next()
})
app.post('/api/chat/:id/typing',limit(60,60,true),(req,res)=>{
 typing.set(req.actor,{room:req.room,label:req.label})
 const entry=typing.get(req.actor)
 setTimeout(()=>{if(typing.get(req.actor)===entry)typing.delete(req.actor)},4000)
 res.json(true)
})
app.get('/api/chat/:id',async({user:u,room,actor},res)=>{
 const peers=[...typing].filter(([id,p])=>id!==actor&&p.room===room).map(([,p])=>p.label)
 const rows=room==='public'?await sql('select '+fields+',student=$1 as mine from messages_public order by id desc limit 50',u.student):await sql('select '+privateFields+' from messages_private where conv_id=$1 order by id desc limit 200',room)
 res.json({rows:rows.reverse(),peers})
})
app.post('/api/chat/:id/read',async({user:u,room,body},res)=>{
 if(!u.student||room==='public')return fail(res,403)
 if(!Number.isSafeInteger(body.id)||body.id<1||body.id>2147483647)return fail(res,400)
 await sql('update messages_private set seen=true where conv_id=$1 and from_admin and id<=$2',room,body.id)
 res.json(true)
})
const pubLimit=limit(4,10,true),pubLong=limit(40,300,true),pmLimit=limit(20,60,true)
app.post('/api/chat/:id',(r,s,n)=>r.room==='public'?pubLimit(r,s,()=>pubLong(r,s,n)):pmLimit(r,s,n),async({user:u,room,label,body,actor},res)=>{
 const t=typeof body.text==='string'&&body.text.trim(),pub=room==='public'
 const id=body.key??null
 if(!t||t.length>(pub?1000:2000)||(id!==null&&!uuid.test(id)))return fail(res,400)
 const row=pub?await first(`insert into messages_public(student,author_name,author_class,is_anon,body,send_key)
    values($1,$2,$3,$4,$5,$6) on conflict(student,send_key) do nothing returning ${fields},true as mine`,
    u.student,label,u.is_anon?null:u.cls,u.is_anon,t,id)
   :await first(`insert into messages_private(conv_id,from_admin,body,sender,send_key)
    values($1,$2,$3,$4,$5) on conflict(conv_id,sender,send_key) do nothing returning ${privateFields}`,
    room,!!u.admin_id,t,actor,id)
 const message=row||(pub
   ?await first(`select ${fields},true as mine from messages_public where student=$1 and send_key=$2`,actor,id)
   :await first(`select ${privateFields} from messages_private where conv_id=$1 and sender=$2 and send_key=$3`,room,actor,id))
 if(message?.body!==t)return fail(res,409,'Pesan sudah berubah')
 if(typing.get(actor)?.room===room)typing.delete(actor)
 res.json(message)
})
app.get('/api/unread',async({user:u},res)=>res.json(!!await first('select 1 from messages_private m join conversations c on c.id=m.conv_id where student=$1 and from_admin and not seen limit 1',u.student)))
app.get('/api/admin_conversations',adminOnly,async(req,res)=>res.json(await sql(`select c.id,case when p.is_anon or c.anonymous then 'Anonim · '||left(c.id::text,5) else p.name||' · '||p.cls end label,
 m.created_at last_at,not m.from_admin pending,m.recent
 from conversations c join profiles p on p.id=c.student join lateral
 (select created_at,from_admin,max(created_at) filter(where not from_admin) over() recent from messages_private where conv_id=c.id order by id desc limit 1)m on true order by last_at desc`)))
app.get('/api/stats',adminOnly,async(req,res)=>res.json(await first(`select
 (select count(*) from profiles where active_at>now()-interval '24 hours') active,
 (select count(*) from messages_public where created_at>=cutoff) posts,
 (select count(*) from messages_private where not from_admin and created_at>=cutoff) incoming
 from (select date_trunc('day',now(),'Asia/Makassar') as cutoff)d`)))
app.use('/api',(req,res)=>fail(res,404),(err,req,res,next)=>{console.error(err.code||err.name);fail(res,500,'Gagal memproses permintaan')})
for(const path of ['js','css','assets','fictur'])app.use('/'+path,express.static(path))
app.use('/vendor/gsap',express.static('node_modules/gsap/dist'))
app.use('/vendor/three',express.static('node_modules/three'))
// Serve the small first-party files in two requests. Keep modules and vendor
// libraries separate so the GLB loaders remain lazy and independently cached.
const html=readFileSync('index.html','utf8')
function bundle(pattern,route,type){
 const files=[...html.matchAll(pattern)].map(match=>match[1])
 const build=()=>files.map(file=>readFileSync(file,'utf8')).join(type==='js'?'\n;\n':'\n')
 const cached=prod?build():null
 app.get(route,(req,res)=>res.type(type).send(cached??build()))
}
bundle(/<link rel="stylesheet" href="\/(css\/[^"]+)">/g,'/ui.css','css')
bundle(/<script defer src="\/(js\/[^"]+)"><\/script>/g,'/ui.js','js')
const index=html.replace(/(?:<link rel="stylesheet" href="\/css\/[^"]+">\s*)+/g,'<link rel="stylesheet" href="/ui.css">\n')
 .replace(/(?:<script defer src="\/js\/[^"]+"><\/script>\s*)+/g,'<script defer src="/ui.js"></script>\n')
const other=index.replace(/<link rel="preload" href="\/assets\/garden\/.*?>/g,'')
app.get(/.*/,(req,res)=>{
 if(/^\/(assets|js|css|vendor|fictur)\//.test(req.path))return res.sendStatus(404)
 const landing=['/','/index.html'].includes(req.path)
 if(!landing&&!/^\/(signin|signup|login|home|poster-wajib|chat|private|ai|profile|admin|forum|berita(?:\/[^/]+)?|profil-osis|posters|kegiatan)\/?$/.test(req.path))res.status(404)
 res.type('html').send(landing?index:other)
})
app.listen(env.PORT||3000,()=>console.log('Ruang Forum OSIS siap'))
