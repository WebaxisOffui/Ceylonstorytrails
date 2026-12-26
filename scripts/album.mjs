import sharp from 'sharp'
import fs from 'node:fs'
const files=fs.readdirSync('..').filter(f=>f.endsWith('.jpeg')).sort()
const picks={asantha:24,'sigiriya-smiles':7,'first-light':23,'tea-friends':160,'safari-friends':149,'king-coconut':158,'cave-visit':155,'overlook':154,'rail-friends':166,'sunset-shore':124,'dinner':157,'panorama':103,'tea-baskets':167,'elephant':144,'waterfall':168,'mist':164,'rock-view':77}
for(const [id,i] of Object.entries(picks)){
 const file=files[i]
 const info=await sharp('../'+file).rotate().webp({quality:88,effort:5}).toFile('public/media/'+id+'.webp')
 console.log(id,info.width,info.height,info.size)
}
