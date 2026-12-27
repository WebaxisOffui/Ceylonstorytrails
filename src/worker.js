import {notifyOwner,flushAlerts} from './alerts.js'
import {discoveries} from './discovery.js'
import {render,pages,origin,aliases,escape} from './site.js'
import {defaults} from './content.js'
const types={txt:'text/plain;charset=utf-8',js:'application/javascript;charset=utf-8',css:'text/css',png:'image/png',webp:'image/webp',woff2:'font/woff2',jpg:'image/jpeg',mp4:'video/mp4'}
const html=(body,status=200)=>new Response(body,{status,headers:{'Content-Type':'text/html;charset=UTF-8'}})
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>json({error},status)
const clean=v=>JSON.parse(JSON.stringify(v,(k,t)=>typeof t==='string'?escape(t):t))
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('')
export function valid(data){
 const text=(v,a,b)=>typeof v==='string'&&v.trim().length>=a&&v.length<=b
 const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
 const person=(v,min)=>Number.isInteger(v)&&v>=min&&v<=80
 return data&&text(data.name,2,100)&&text(data.country,2,80)&&text(data.email,5,180)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)&&text(data.phone,7,32)&&/^[+()\d .-]{7,32}$/.test(data.phone)&&data.phone.replace(/\D/g,'').length>=7&&person(data.adults,1)&&person(data.children,0)&&
 (data.flexible===true||(date(data.arrival)&&date(data.departure)&&data.arrival>=new Date().toISOString().slice(0,10)&&data.departure>=data.arrival))&&
 ['interests','destinations'].every(k=>Array.isArray(data[k])&&data[k].length<=(k==='destinations'?900:6)&&data[k].every(t=>text(t,1,90)))&&
 ['tour','stay','budget','currency','requests'].every(k=>text(data[k],0,k==='requests'?2000:150))&&(!data.budget||/^[0-9]{1,10}$/.test(data.budget))
}
export function validateSite(c){
 try{
   const safe=s=>typeof s==='string'&&s.trim().length>0&&s.length<1800&&!/[<>]/.test(s)
   const key=s=>typeof s==='string'&&/^[a-z0-9-]{1,80}$/.test(s)
   const rows=xs=>Array.isArray(xs)&&xs.every(x=>Array.isArray(x)&&x.length===2&&x.every(safe))
   return c.stops.length===6&&c.stops.every((s,i)=>s.id===defaults.stops[i].id&&s.lng===defaults.stops[i].lng&&s.lat===defaults.stops[i].lat&&key(s.image)&&[s.name,s.region,s.text,s.tip].every(safe)&&Number.isFinite(s.price)&&Number.isFinite(s.lkr)&&s.tours.length&&s.tours.every(t=>c.tours.some(x=>x.id===t)))&&
   c.tours.length>=4&&c.tours.every(s=>key(s.id)&&key(s.image)&&[s.name,s.theme,s.summary].every(safe)&&[s.duration,s.nights].every(x=>x===undefined||safe(x))&&(!s.rates||safe(s.rates))&&s.route.length>0&&s.route.length===s.notes.length&&s.route.every(safe)&&s.notes.every(safe))&&
   c.guides.every(g=>key(g.image)&&key(g.id)&&[g.title,g.intro].every(safe)&&rows(g.sections))&&
   rows(c.faq)&&rows(c.reviews)&&c.gallery.every(key)&&c.interests.length===6&&c.interests.every(safe)&&
   [c.home.title,c.home.second,c.home.intro,c.contact.address].every(safe)&&/^\d{9,15}$/.test(c.contact.phone)&&/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(c.contact.email)&&Object.values(c.seo).every(t=>safe(t.title)&&safe(t.description))
 }catch{return false}
}
async function limit(req,db,kind,count){
 const now=Math.floor(Date.now()/600000)
 const key=await digest(kind+now+req.headers.get('cf-connecting-ip'))
 await db.prepare('DELETE FROM limits WHERE expires<?').bind(now).run()
 const r=await db.prepare('INSERT INTO limits VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,now).first()
 return r.count<=count
}
async function api(req,env,path,url){
 const db=env.DB
 const post=req.method==='POST'
 if(post&&req.headers.get('origin')!==url.origin)return fail('Invalid origin',403)
 if(!db)return fail('Storage unavailable',503)
 const size=Number(req.headers.get('content-length'))
 if(path==='/api/enquiry'){
   if(!post||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Expected JSON',405)
   if(!size||size>64000)return fail('Please shorten your message.')
   if(!await limit(req,db,'enquiry',8))return fail('Please try again in ten minutes.',429)
   const {data,website,token}=await req.json()
   if(website||!valid(data))return fail('Please check the dates and contact details.')
   if(env.TURNSTILE_SECRET){
     const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token||''})}).then(r=>r.json())
     if(!check.success||check.hostname!==url.hostname)return fail('Please complete verification.',403)
   }
   const ref='CST-'+crypto.randomUUID().slice(0,8).toUpperCase()
   await db.prepare('INSERT INTO enquiries(ref,data) VALUES(?,?)').bind(ref,JSON.stringify(data)).run()
   try{await notifyOwner(env,ref)}catch{console.warn('Owner notification pending')}
   if(env.NOTIFY_URL){try{await fetch(env.NOTIFY_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref})})}catch{}}
   return json({ref},201)
 }
 const auth=req.headers.get('authorization')||''
 const expected=env.OWNER_LINK_HASH||(env.STAGE!=='production'&&env.ADMIN_TOKEN?await digest('Bearer '+env.ADMIN_TOKEN):null)
 if(!expected||!auth||await digest(auth)!==expected){
   if(!await limit(req,db,'admin',12))return fail('Try again later',429)
   return fail('Owner access required',401)
 }
 if(!post&&path==='/api/admin'&&req.method==='GET'){
   const row=await db.prepare('SELECT * FROM content WHERE id=1').first()
   const {results}=await db.prepare('SELECT * FROM enquiries ORDER BY created DESC').all()
   const history=await db.prepare('SELECT * FROM history ORDER BY id DESC LIMIT 40').all()
   return json({entries:results,history:history.results,model:JSON.parse(row.draft||row.published||'null')||defaults,revision:row.revision,draft:!!row.draft})
 }
 if(!post||!size||size>5000000)return fail('Invalid size or method')
 if(path==='/api/media'){
   const bytes=new Uint8Array(await req.arrayBuffer())
   const sig=new TextDecoder().decode(bytes.slice(0,16))
   if(!sig.startsWith('RIFF')||sig.slice(8,12)!=='WEBP'||!['VP8 ','VP8L','VP8X'].includes(sig.slice(12))||new DataView(bytes.buffer).getUint32(4,true)+8!==bytes.length)return fail('Use a WebP photograph')
   const id='photo-'+crypto.randomUUID()
   await env.MEDIA.put('media/'+id+'.webp',bytes)
   await db.prepare("INSERT INTO history(action) VALUES(?)").bind('Uploaded '+id).run()
   return json({id})
 }
 if(size>160000)return fail('Content too large')
 const {action,model,revision,ref,status}=await req.json()
 if(path==='/api/content'&&['publish','draft'].includes(action)&&validateSite(model)){
   const column=action==='publish'?'published=?,draft=NULL':'draft=?'
   const result=await db.prepare('UPDATE content SET '+column+', revision=revision+1 WHERE id=1 AND revision=?').bind(JSON.stringify(model),revision).run()
   if(!result.meta.changes)return fail('Content changed. Reload before saving.',409)
 }else if(path==='/api/status'&&['New','Contacted','Closed'].includes(status)&&/^CST-[\dA-F]{8}$/.test(ref)){
   await db.prepare('UPDATE enquiries SET status=? WHERE ref=?').bind(status,ref).run()
 }else return fail('Check field names, image IDs and route details.')
 await db.prepare('INSERT INTO history(action) VALUES(?)').bind(path==='/api/status'?ref+' '+status:action).run()
 return json({ok:true})
}
async function handle(req,env,stage){
 const url=new URL(req.url),p=url.pathname
 if(env.STAGE==='production'&&(url.hostname==='www.ceylonstorytrails.com'||(url.hostname==='ceylonstorytrails.com'&&url.protocol!=='https:'))){
   return Response.redirect(origin+url.pathname+url.search,308)
 }
 if(p.startsWith('/api/'))return api(req,env,p,url)
 if(!['GET','HEAD'].includes(req.method))return fail('Method not allowed',405)
 if(p==='/admin'||p==='/owner'){
   const page=html('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Owner · Ceylon Story Trails</title><link rel="stylesheet" href="/admin.css?v=desk4"><main id="admin" class="console"><h2>Owner dashboard</h2><p>Opening your inbox…</p><p>If it does not open, enable JavaScript and reopen your full private link.</p></main><script type="module" src="/admin.js?v=host1"></script></html>')
   page.headers.set('Cache-Control','private, no-store, no-transform')
   page.headers.set('X-Robots-Tag','noindex, nofollow')
   page.headers.set('Referrer-Policy','no-referrer')
   return page
 }
 if(p==='/robots.txt')return new Response(stage?'User-agent: *\nDisallow: /':'User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml')
 if(p.endsWith('.txt')&&p!=='/owner-si-LICENSE.txt')return fail('Not found',404)
 if(p==='/media/guests.webp')return new Response('Photo removed',{status:410})
 const ext=p.split('.').pop()
 if(Object.hasOwn(types,ext)&&/^\/(media\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(p)){
   if(env.ASSETS&&!p.startsWith('/media/'))return env.ASSETS.fetch(req)
   const key=(['js','css'].includes(ext)?'dist/':'')+p.slice(1)
   const obj=await env.MEDIA.get(key)
   if(!obj)return new Response('Missing asset',{status:404})
   return new Response(obj.body,{headers:{'Content-Type':types[ext],'Cache-Control':p.startsWith('/media/')||p.startsWith('/island-')?'public,max-age=86400':'public,max-age=300','ETag':obj.httpEtag}})
 }
 const canonical=p.replace(/\/+$/,'')||'/'
 if(Object.hasOwn(aliases,canonical)||p!==canonical)return Response.redirect(url.origin+(Object.hasOwn(aliases,canonical)?aliases[canonical]:canonical)+url.search,301)
 let c=defaults
 if(env.DB){
   const row=await env.DB.prepare('SELECT published FROM content WHERE id=1').first()
   if(row?.published)c=clean(JSON.parse(row.published))
 }
 const paths=pages(c)
 if(p==='/sitemap.xml')return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+paths.map(path=>{const img=[...c.stops,...discoveries,...c.tours,...c.guides].find(s=>path.endsWith('/'+s.id))?.image||(path==='/'?'sigiriya-dawn':null);return '<url><loc>'+origin+path+'</loc>'+(img?'<image:image><image:loc>'+origin+'/media/'+img+'.webp</image:loc></image:image>':'')+'</url>'}).join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}})
 return html(render(p,c,stage,env.TURNSTILE_SITE||'',env.PUBLIC_EMAIL_READY==='true'),paths.includes(p)?200:404)
}
export default {async scheduled(event,env){await flushAlerts(env)},async fetch(req,env){
 const stage=env.STAGE!=='production'||new URL(req.url).origin!==origin
 let r
 try{r=await handle(req,env,stage)}catch(e){r=e instanceof SyntaxError?fail('Invalid input'):fail('Service unavailable. Please try again.',503)}
 const headers=new Headers(r.headers)
 headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'")
 if(['/admin','/owner'].includes(new URL(req.url).pathname))headers.set('Content-Security-Policy',"default-src 'none'; script-src 'self'; connect-src 'self'; img-src 'self' blob:; font-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 headers.set('X-Content-Type-Options','nosniff')
 if(!headers.has('Referrer-Policy'))headers.set('Referrer-Policy','strict-origin-when-cross-origin')
 headers.set('Permissions-Policy','camera=(),microphone=(),geolocation=()')
 if(stage||new URL(req.url).pathname.startsWith('/admin'))headers.set('X-Robots-Tag','noindex, nofollow')
 return new Response(req.method==='HEAD'?null:r.body,{headers,status:r.status})
}}
