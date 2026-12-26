import sharp from 'sharp'
import fs from 'node:fs'
const W=380,H=620, polygons=JSON.parse(fs.readFileSync('scripts/coast.json')).coordinates
const lon=x=>79.45+2.5*x/W,lat=y=>9.92-4.08*y/H
const d=polygons.map(([ring])=>'M'+ring.map(([a,b])=>[(a-79.45)/2.5*W,(9.92-b)/4.08*H].join(',')).join(' ')+'Z').join('')
const mask=await sharp(Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)).extractChannel(3).raw().toBuffer()
const tiles={}
for(let x=184;x<=186;x++)for(let y=120;y<=123;y++){
 if(x===186&&y===120)continue
 const file=x+'-'+y+'.png'
 const png=process.argv[2]?fs.readFileSync(process.argv[2]+'/'+file):Buffer.from(await (await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/8/'+x+'/'+y+'.png')).arrayBuffer())
 tiles[x+'-'+y]=await sharp(png).removeAlpha().raw().toBuffer()
}
const heights=Buffer.alloc(W*H)
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let i=y*W+x
 if(mask[i]<110)continue
 let a=Math.floor((lon(x)+180)/360*65536),b=Math.floor(32768*(1-Math.asinh(Math.tan(lat(y)*Math.PI/180))/Math.PI))
 let t=tiles[(a>>8)+'-'+(b>>8)],j=3*((a%256)+256*(b%256))
 let metres=Math.max(0,t[j]*256+t[j+1]-32768)
 heights[i]=Math.min(255,Math.round(1+254*Math.pow(metres/2500,.71)))
}
await sharp(heights,{raw:{width:W,height:H,channels:1}}).greyscale().png({compressionLevel:9}).toFile('public/elevation.png')
const pixels=Buffer.alloc(W*H*4)
let seed=566
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<heights.length;i++){
 const h=heights[i];if(!h)continue
 let slope=(heights[i+1]-heights[i-1])*.065+(heights[i+W]-heights[i-W])*.045
 const x=i%W,y=i/W
 const dry= .5+.18*Math.sin(x*.042+y*.017)+.1*Math.sin(x*.17-y*.08)+.07*Math.cos(y*.22)+.15*Math.sin(y*.062)
 const edge=[1,-1,W,-W].some(k=>!heights[i+k])
 const factor=.94+.42*Math.tanh(slope)+.24*(rand()-.5)
 const rock=Math.pow(h/255,1.6)
 const color=edge?[225,197,139]:[53+75*dry+105*rock,96+52*dry+55*rock,66+18*dry+53*rock]
 color.forEach((c,k)=>pixels[4*i+k]=Math.min(255,c*factor))
 pixels[4*i+3]=255
}
await sharp(pixels,{raw:{width:W,height:H,channels:4}}).webp({quality:92}).toFile('public/relief.webp')
