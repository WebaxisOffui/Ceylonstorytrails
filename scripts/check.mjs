import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pages,render,aliases} from '../src/site.js'
import {defaults} from '../src/content.js'
import worker,{validateSite} from '../src/worker.js'
import {memory} from './mock.mjs'
const base='https://test.invalid',env={DB:memory(),ADMIN_TOKEN:crypto.randomUUID()}
const fetchPage=(p,body,admin=false)=>worker.fetch(new Request(base+p,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','Authorization':admin?'Bearer '+env.ADMIN_TOKEN:'','Origin':base,'Content-Length':body?String(JSON.stringify(body).length):'0'},body:body?JSON.stringify(body):undefined}),env)
test('All public pages render and internal links resolve',async()=>{
 const urls=pages(defaults),titles=new Set()
 for(let p of urls){
 const page=await fetchPage(p);assert.equal(page.status,200,p)
 const source=await page.text()
 assert.equal(source.match(/<h1>/g).length,1)
 titles.add(source.match(/<title>(.+?)<\/title>/)[1])
 JSON.parse(source.match(/ld\+json">(.+?)<\/script>/)[1])
 for(let [,path] of source.matchAll(/href="(\/[^"?#]*)/g)){
   if(path.includes('.'))continue
   assert.ok(urls.includes(path)||aliases[path],p+' broken '+path)
 }
 assert.ok(page.headers.get('X-Robots-Tag').includes('noindex'))
 }
 assert.equal(titles.size,urls.length)
 assert.equal((await fetchPage('/missing')).status,404)
 assert.equal((await fetchPage('/tours')).status,301)
 assert.ok((await (await fetchPage('/sitemap.xml')).text()).includes('image:loc'))
})
test('Planner and owner workflow',async()=>{
 const data={name:'Test Person',country:'Sri Lanka',email:'test@example.org',phone:'+94000000000',adults:1,children:0,interests:[],destinations:['Yala'],tour:'',stay:'',currency:'USD',budget:'',requests:'',flexible:true}
 assert.equal((await fetchPage('/api/enquiry',{data:{...data,adults:-1}})).status,400)
 assert.equal((await fetchPage('/api/enquiry',{data,website:'bot'})).status,400)
 const r=await fetchPage('/api/enquiry',{data})
 assert.equal(r.status,201)
 const {ref}=await r.json()
 assert.equal((await fetchPage('/api/admin')).status,401)
 assert.equal((await fetchPage('/api/status',{status:'Closed',ref},true)).status,200)
 const inbox=await (await fetchPage('/api/admin',null,true)).json()
 assert.equal(inbox.entries[0].status,'Closed')
 assert.equal(validateSite(defaults),true)
 let model=structuredClone(defaults)
 model.home.title='Changed'
 for(let [revision,action] of ['draft','publish'].entries()){
   const params={model,revision,action}
   assert.equal((await fetchPage('/api/content',params,true)).status,200)
   assert.equal((await fetchPage('/api/content',params,true)).status,409)
   assert.equal((await (await fetchPage('/')).text()).includes('<h1><span>Changed'),!!revision)
 }
 model.home.title='<script>'
 assert.equal(validateSite(model),false)
})
test('Gallery, portrait, map and discovery links', async()=>{
 const home=render('/')
 assert.match(home,/>Home<\/a>/)
 assert.match(home,/>Gallery<\/a>/)
 assert.equal((home.match(/data-point=/g)||[]).length,6)
 assert.equal((render('/gallery').match(/data-group=/g)||[]).length,28)
 assert.ok(render('/about-ceylon-story-trails').includes('/media/asantha.webp'))
 assert.equal((await fetchPage('/media/guests.webp')).status,410)
 const destinations=pages(defaults).filter(x=>x.startsWith('/destinations/'))
 assert.equal(destinations.length,14)
 for(const p of pages(defaults))assert.ok(!render(p).includes('/media/guests.webp'))
 for(const p of destinations)assert.ok(render(p).includes('?place='+p.split('/').pop()))
})

import {places,regions,findPlaces,slug} from '../src/places.js'
import {plannerPhotos,stays} from '../src/planner-media.js'
import {valid} from '../src/worker.js'
test('Planner coverage, aliases, stay photos and longer itineraries',()=>{
 assert.equal(regions.length,9)
 assert.equal(new Set(places.map(p=>p.district)).size,25)
 assert.equal(new Set(places.map(p=>p.name)).size,places.length)
 assert.ok(places.length>750)
 for(const p of places)assert.ok(p.name&&p.kind&&p.district&&p.province&&p.name.length<=90)
 for(const [query,name] of [['Passikudah','Pasikuda'],['Yalpanam','Jaffna'],['Hiriwaduna','Hiriwadunna'],['Lion Rock','Sigiriya'],['Kithulgala','Kitulgala']])assert.ok(findPlaces(places,query,'','').some(x=>x.name===name),query)
 assert.ok(findPlaces(places,'','Northern','Village').every(p=>p.province==='Northern'&&p.kind==='Village'))
 assert.equal(new Set(stays.map(([,id])=>plannerPhotos[id])).size,5)
 for(const key of Object.keys(plannerPhotos))assert.ok(key.startsWith('stay-')||places.some(p=>slug(p.name)===key),key)
 const data={name:'Test Person',country:'Sri Lanka',email:'test@example.org',phone:'+94000000000',adults:1,children:0,interests:[],destinations:places.map(p=>p.name),tour:'',stay:stays[2][0],currency:'USD',budget:'',requests:'',flexible:true}
 assert.ok(valid(data))
 assert.ok(!valid({...data,destinations:['x'.repeat(91)]}))
 assert.ok(!valid({...data,interests:Array(7).fill('a')}))
 assert.ok(!valid({...data,destinations:Array(901).fill('a')}))
})

test('Production redirect, indexing, local rates and unverified email',async()=>{
 const prod={STAGE:'production'}
 const root='https://ceylonstorytrails.com'
 const send=(url,env=prod)=>worker.fetch(new Request(url),env)
 for(const host of ['http://ceylonstorytrails.com','https://www.ceylonstorytrails.com']){
  const redirected=await send(host+'/plan-your-trip?place=ella')
  assert.equal(redirected.status,308)
  assert.equal(redirected.headers.get('location'),root+'/plan-your-trip?place=ella')
 }
 const live=await send(root+'/')
 assert.equal(live.headers.get('x-robots-tag'),null)
 assert.doesNotMatch(await live.text(),/noindex|mailto:|info@ceylonstorytrails.com/)
 assert.match(await (await send(root+'/robots.txt')).text(),/Sitemap:/)
 assert.match(await (await send(root+'/contact-us',{...prod,PUBLIC_EMAIL_READY:'true'})).text(),/mailto:/)
 const tariffs=await (await send(root+'/private-sri-lanka-journeys')).text()
 assert.match(tariffs,/id="airport-rates"/)
 for(const s of defaults.stops)assert.ok(tariffs.includes('USD '+s.price+' · LKR '+s.lkr.toLocaleString('en')))
 for(const p of pages(defaults))assert.doesNotMatch(render(p),/zyrosite|hostinger|mailto:/i)
 assert.ok((await send('https://preview.example.org/')).headers.get('x-robots-tag').includes('noindex'))
})

test('WebAxis signature and contact channels',()=>{
 for(const path of pages(defaults)){
   const html=render(path)
   assert.equal(html.match(/class="webaxis-mark"/g)?.length,1)
   assert.match(html,/href="https:\/\/webaxislk.com\/"[^>]*>\s*Website by <img [^>]+alt="WebAxis"/)
   assert.equal(html.includes('class="social-links"'),path==='/contact-us')
 }
 const contact=render('/contact-us').split('id="social-title"')[1].split('</section>')[0]
 for(const host of ['wa.me','www.facebook.com','www.instagram.com','www.tripadvisor.com'])assert.ok(contact.includes('https://'+host+'/'))
 assert.equal(contact.match(/<svg /g).length,4)
 assert.equal(contact.match(/rel="noopener noreferrer"/g).length,4)
})

test('Owner pages never grant API access or expose the key',async()=>{
 const config={...env,STAGE:'production'}
 for(const path of ['/admin','/owner']){
   const page=await worker.fetch(new Request('https://ceylonstorytrails.com'+path),config)
   assert.equal(page.status,200)
   assert.match(page.headers.get('Cache-Control'),/no-store/)
   assert.match(page.headers.get('X-Robots-Tag'),/noindex/)
   assert.equal(page.headers.get('Referrer-Policy'),'no-referrer')
   const source=await page.text()
   assert.match(source,/Owner dashboard/)
   assert.doesNotMatch(source,/type=.password/)
   assert.ok(!source.includes(config.ADMIN_TOKEN))
 }
 assert.equal((await fetchPage('/owner/invalid')).status,404)
 assert.equal((await fetchPage('/api/admin')).status,401)
})

test('Verified owner gets one test and reference-only alerts, including queued enquiries',async()=>{
 const db=memory(),sent=[]
 let verified=false
 const cfg={DB:db,STAGE:'production',ALERT_TO:'owner@example.org',OWNER_MAIL:{send:async msg=>{
   if(!verified)throw Object.assign(new Error('Not verified'),{code:'E_RECIPIENT_PLAN_RESTRICTED'})
   sent.push(msg)
 }}}
 const body=JSON.stringify({data:{name:'Private Name',country:'Sri Lanka',email:'guest@example.org',phone:'+94000000000',adults:1,children:0,interests:[],destinations:['Yala'],tour:'',stay:'',currency:'USD',budget:'',requests:'',flexible:true}})
 const send=()=>worker.fetch(new Request('https://ceylonstorytrails.com/api/enquiry',{method:'POST',headers:{Origin:'https://ceylonstorytrails.com','Content-Type':'application/json','Content-Length':String(body.length)},body}),cfg)
 const first=await (await send()).json()
 await worker.scheduled({},cfg)
 assert.equal(sent.length,0)
 verified=true
 await worker.scheduled({},cfg)
 await worker.scheduled({},cfg)
 assert.equal(sent.length,2)
 assert.ok(sent[1].text.includes(first.ref))
 const next=await (await send()).json()
 assert.equal(sent.length,3)
 assert.ok(sent[2].text.includes(next.ref))
 assert.doesNotMatch(JSON.stringify(sent),/guest@example|Private Name|Yala/)
})

test('Production requires the private link for both reading and updating enquiries',async()=>{
 const token=crypto.randomUUID().replaceAll('-','').repeat(2)
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('Bearer '+token))).toString('hex')
 const cfg={...env,DB:memory(),STAGE:'production',OWNER_LINK_HASH:hash}
 const check=(value,config=cfg)=>worker.fetch(new Request('https://ceylonstorytrails.com/api/admin',{headers:{Authorization:'Bearer '+value}}),config)
 assert.equal((await check(token)).status,200)
 assert.equal((await check(env.ADMIN_TOKEN)).status,401)
 assert.equal((await check(token,{...cfg,OWNER_LINK_HASH:null})).status,401)
 assert.equal((await check(token,{...cfg,OWNER_LINK_HASH:'0'.repeat(64)})).status,401)
 assert.equal((await worker.fetch(new Request('https://ceylonstorytrails.com/api/content',{method:'POST',headers:{Origin:'https://ceylonstorytrails.com'},body:'{}'}),cfg)).status,401)
})

test('Owner assets are isolated from the public site',async()=>{
 const page=await (await fetchPage('/owner')).text()
 assert.match(page,/href="\/admin\.css/)
 assert.match(page,/src="\/admin\.js/)
 const home=await (await fetchPage('/')).text()
 assert.doesNotMatch(home,/admin\.css|admin\.js|owner-si\.woff2/)
})

test('The host welcome, guest page and sample itineraries work without placeholder reviews',()=>{
 const home=render('/')
 assert.match(home,/Let me show you/)
 assert.match(home,/id="asantha"/)
 const page='/traveller-reviews-and-experiences'
 assert.doesNotMatch(home+render(page),/<blockquote>/)
 assert.match(render(page),/Read guest reviews on Tripadvisor/)
 assert.match(render(page),/data-group="Guests"/)
 const model=structuredClone(defaults)
 model.reviews.push(['Test review','Test guest'])
 assert.ok(validateSite(model))
 assert.match(render(page,model),/Test review/)
 for(const t of defaults.tours){
   const html=render('/tours/'+t.id)
   assert.ok(t.duration&&t.nights&&html.includes(t.duration)&&html.includes(t.nights))
 }
 model.tours[1].duration='<script>'
 assert.equal(validateSite(model),false)
})
