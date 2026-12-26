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
