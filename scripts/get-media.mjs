import fs from 'node:fs'
const names=['beach','brand','car','coast','colombo','dawn','ella','food','forest','galle','guests','guide','hills','host','jeep','kandy','sigiriya','sigiriya-dawn','sigiriya-mobile','tea','temple','train','yala']
fs.mkdirSync('public/media',{recursive:true})
for(const name of names){
 const dest='public/media/'+name+'.webp'
 if(fs.existsSync(dest))continue
 const res=await fetch('https://ceylon-story-trails-staging.webaxisoffui.workers.dev/media/'+name+'.webp')
 if(!res.ok||!res.headers.get('content-type')?.includes('image/webp'))throw Error(name)
 fs.writeFileSync(dest,Buffer.from(await res.arrayBuffer()))
}
