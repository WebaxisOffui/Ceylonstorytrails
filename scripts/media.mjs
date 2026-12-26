import sharp from 'sharp'
import fs from 'node:fs'
let files=fs.readdirSync('..').filter(f=>f.endsWith('.jpeg')).sort()
let media={brand:0,host:24,sigiriya:76,ella:162,yala:148,coast:128,temple:104,tea:163,train:116,dawn:16,jeep:146,beach:48,car:57,food:153,fort:55,hills:108,guide:51,forest:168,rocks:2,journey:87,shore:101,sunrise:21}
for(const [name,index] of Object.entries(media)){
 let file=files[index]
 await sharp('../'+file).rotate().resize({width:name==='brand'?210:1200,withoutEnlargement:true}).webp({quality:78}).toFile('public/media/'+name+'.webp')
}
for(let name of ['colombo','kandy','galle']){
 const file=process.argv[2]+'/'+name+'.jpg'
 if(fs.existsSync(file))await sharp(file).resize({width:1100,withoutEnlargement:true}).webp({quality:80}).toFile('public/media/'+name+'.webp')
}
let hero=sharp('../generated_images/'+fs.readdirSync('../generated_images').find(f=>f.includes('2f1af2e0')))
await hero.clone().webp({quality:83}).toFile('public/media/sigiriya-dawn.webp')
await hero.clone().extract({top:0,left:827,width:805,height:887}).webp({quality:81}).toFile('public/media/sigiriya-mobile.webp')
