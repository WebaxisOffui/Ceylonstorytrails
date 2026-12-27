import {build} from 'esbuild'
import fs from 'node:fs'
if(!fs.existsSync("public/elevation.png")||!fs.existsSync("public/relief.webp"))await import("./terrain.mjs")
fs.rmSync('dist',{force:true,recursive:true})
fs.mkdirSync('dist')
for(let f of ['owner-si.woff2','owner-si-LICENSE.txt','style.css','display.woff2','sans.woff2','elevation.png','relief.webp'])fs.copyFileSync('public/'+f,'dist/'+f)
await build({entryPoints:['client','planner','admin'].filter(f=>fs.existsSync('src/'+f+(f==='client'?'.js':'.jsx'))).map(f=>'src/'+f+(f==='client'?'.js':'.jsx')),outdir:'dist',bundle:true,format:'esm',splitting:true,external:['/*.woff2'],minify:true,target:'es2021',jsx:'automatic',legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}})
if(fs.existsSync('src/worker.js'))await build({entryPoints:['src/worker.js'],bundle:true,format:'esm',outfile:'server/worker.mjs',minify:true,platform:'browser',target:'es2022'})

fs.appendFileSync('dist/style.css',fs.readFileSync('src/heritage.css'))

fs.appendFileSync('dist/style.css',fs.readFileSync('src/journey.css'))
