import http from 'node:http'
import fs from 'node:fs'
import {render,pages,aliases} from '../src/site.js'
import {defaults} from '../src/content.js'
const types={js:'application/javascript',css:'text/css',webp:'image/webp',png:'image/png',woff2:'font/woff2'}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),p=url.pathname
 if(p==="/media/guests.webp"){res.writeHead(410);res.end();return}
 if(p.startsWith('/api/')||p==='/admin'){
   const {local}=await import('./mock.mjs')
   const response=await local(req)
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return
 }
 const file=(p.startsWith('/media/')?'public':'dist')+p
 if(/^\/[a-zA-Z0-9./_-]+$/.test(p)&&fs.existsSync(file)&&fs.statSync(file).isFile()){
 res.writeHead(200,{'Content-Type':types[file.split('.').pop()]});fs.createReadStream(file).pipe(res);return}
 if(aliases[p]){res.writeHead(301,{Location:aliases[p]});res.end();return}
 res.writeHead(pages(defaults).includes(p)?200:404,{'Content-Type':'text/html;charset=UTF-8'});res.end(render(p))
})
server.listen(4371,'127.0.0.1',()=>console.log('http://127.0.0.1:4371'))
