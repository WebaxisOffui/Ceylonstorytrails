import {plannerPhotos} from '../src/planner-media.js'
import fs from 'node:fs'
const names=['webaxis','beach','brand','car','coast','colombo','dawn','ella','food','forest','galle','asantha','sigiriya-smiles','first-light','tea-friends','rail-friends','safari-friends','king-coconut','cave-visit','overlook','dinner','panorama','tea-baskets','sunset-shore','elephant','mist','waterfall','rock-view','yapahuwa','ritigala','buduruwagala','pidurangala','polonnaruwa','dambulla','anuradhapura','nuwara-eliya','blue-train','nine-arches','wild-elephant','guide','hills','host','jeep','kandy','sigiriya','sigiriya-dawn','sigiriya-mobile','tea','temple','train','yala']
fs.mkdirSync('public/media',{recursive:true})
for(const name of [...names,...Object.keys(plannerPhotos).map(k=>'pick-'+k)]){
 const dest='public/media/'+name+'.webp'
 if(fs.existsSync(dest))continue
 const res=await fetch('https://ceylon-story-trails-staging.webaxisoffui.workers.dev/media/'+name+'.webp')
 if(!res.ok||!res.headers.get('content-type')?.includes('image/webp'))throw Error(name)
 fs.writeFileSync(dest,Buffer.from(await res.arrayBuffer()))
}

await import('./thumbnails.mjs')
