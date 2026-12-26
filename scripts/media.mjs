import sharp from 'sharp'
import fs from 'node:fs'
let files=fs.readdirSync('..').filter(f=>f.endsWith('.jpeg')).sort()
let media={brand:0,host:24,sigiriya:76,ella:162,yala:148,coast:128,temple:104,tea:163,train:116,guests:184,dawn:16,jeep:146,beach:48,car:57,food:153,fort:55,hills:108,guide:51,forest:168,rocks:2,journey:87,shore:101,sunrise:21}
let log=['# Photography register','','Client-supplied WhatsApp photographs, selected under the redesign brief. Confirm releases for identifiable guests before launch.','']
for(const [name,index] of Object.entries(media)){
 let file=files[index];log.push('- '+name+' / '+file)
 await sharp('../'+file).rotate().resize({width:name==='brand'?210:1200,withoutEnlargement:true}).webp({quality:78}).toFile('public/media/'+name+'.webp')
}
for(let name of ['colombo','kandy','galle']){
 const file=process.argv[2]+'/'+name+'.jpg'
 if(fs.existsSync(file))await sharp(file).resize({width:1100,withoutEnlargement:true}).webp({quality:80}).toFile('public/media/'+name+'.webp')
}
let hero=sharp('../generated_images/'+fs.readdirSync('../generated_images').find(f=>f.includes('2f1af2e0')))
await hero.clone().webp({quality:83}).toFile('public/media/sigiriya-dawn.webp')
await hero.clone().extract({top:0,left:827,width:805,height:887}).webp({quality:81}).toFile('public/media/sigiriya-mobile.webp')
fs.writeFileSync('docs/media.md',log.join('\n')+'\n\nThe two opening Sigiriya images are AI-assisted editorial reinterpretations of the supplied Pidurangala landscape and host poster. The destination panel uses the original location photography.\n\nColombo by Thilina Alagiyawanna, https://unsplash.com/photos/26H2Gmu3afg (Unsplash License). Kandy by Thilina Alagiyawanna https://www.pexels.com/photo/40442105/ and Galle https://www.pexels.com/photo/38143955/ (Pexels License). Stock is used only for landscapes and architecture.\n\nCoastline from Natural Earth 1:10m public domain. Terrain Tiles accessed on 2026-12-26 from https://registry.opendata.aws/terrain-tiles/ via Mapzen. See https://github.com/tilezen/joerd/blob/master/docs/attribution.md. Terrain heights vertically exaggerated. Routes are illustrative.\n')
