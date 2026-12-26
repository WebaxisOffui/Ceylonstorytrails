import {WebGLRenderer,Scene,OrthographicCamera,Mesh,MeshStandardMaterial,BufferGeometry,Float32BufferAttribute,DirectionalLight,HemisphereLight,TextureLoader,SRGBColorSpace,DoubleSide,Vector3} from 'three'
import {gsap} from 'gsap'

export async function mount(el, locations, paint) {
 const dem=new Image()
 dem.src='/elevation.png'
 const [texture]=await Promise.all([new TextureLoader().loadAsync('/relief.webp'),dem.decode()])
 texture.colorSpace=SRGBColorSpace
 const sampler=document.createElement('canvas')
 sampler.width=380;sampler.height=620
 const ctx=sampler.getContext('2d');ctx.drawImage(dem,0,0)
 const data=ctx.getImageData(0,0,380,620).data
 const get=(x,y)=>data[4*(Math.round(y)*380+Math.round(x))]||0
 const geo=new BufferGeometry(), vertices=[],uv=[],indices=[],walls=[],lookup=new Map()
 const step=2
 function vertex(x,y){
   const key=y*380+x
   if(!lookup.has(key)){
     lookup.set(key,vertices.length/3)
     vertices.push(x-190,310-y,get(x,y)*.23)
     uv.push(x/380,1-y/620)
   }
   return lookup.get(key)
 }
 function wall(a,b){
   const A=vertices.slice(a*3,a*3+3),B=vertices.slice(b*3,b*3+3),C=[A[0],A[1],-17],D=[B[0],B[1],-17]
   walls.push(...A,...B,...C,...C,...B,...D)
 }
 for(let y=2;y<617;y+=step) for(let x=2;x<377;x+=step){
   if(!get(x+1,y+1))continue
   const a=vertex(x,y),b=vertex(x+2,y),c=vertex(x,y+2),d=vertex(x+2,y+2)
   indices.push(a,c,b,b,c,d)
   if(!get(x+1,y-1))wall(a,b)
   if(!get(x+3,y+1))wall(b,d)
   if(!get(x+1,y+3))wall(d,c)
   if(!get(x-1,y+1))wall(c,a)
 }
 geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals()
 const sides=new BufferGeometry()
 sides.setAttribute('position',new Float32BufferAttribute(walls,3));sides.computeVertexNormals()
 const land=new Mesh(geo,new MeshStandardMaterial({map:texture,roughness:1}))
 const edge=new Mesh(sides,new MeshStandardMaterial({color:0xa7895c,side:DoubleSide}))
 land.add(edge)
 const scene=new Scene(),cam=new OrthographicCamera(-310,310,310,-310,1,2000)
 cam.position.z=900;cam.updateMatrixWorld()
 const sun=new DirectionalLight(0xffecc6,2.45)
 sun.position.set(-4,6,5);scene.add(land,sun,new HemisphereLight(0xfffcf2,0xd8d2b6,1.8))
 const renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');el.prepend(canvas)
 const state={tilt:-1.08,y:-95,angle:-.14,zoom:.84,x:0},projected=new Vector3()
 let shown=false,focus=-1,disposed=false
 const points=locations.map(([u,v])=>new Vector3((u-.5)*380,(.5-v)*620,get(u*380,v*620)*.23+2))
 function render(){
   if(!shown||disposed)return
   land.rotation.set(state.tilt,0,state.angle)
   land.position.set(state.x,state.y,0);cam.zoom=state.zoom;cam.updateProjectionMatrix()
   renderer.render(scene,cam)
   paint(points.map(pt=>{
     projected.copy(pt).applyMatrix4(land.matrixWorld).project(cam)
     return [(projected.x+1)*310,(1-projected.y)*310]
   }))
 }
 let startX=null,initial,drag=false
 function down(e){
   if(e.target.closest('button'))return
   startX=e.clientX;initial=state.angle
 }
 function move(e){
   if(startX==null||!shown)return
   if(!drag&&Math.abs(e.clientX-startX)<5)return
   drag=true;el.setPointerCapture(e.pointerId);gsap.killTweensOf(state)
   state.angle=Math.max(-.34,Math.min(.34,initial+(e.clientX-startX)*.003))
   state.tilt=-.59;state.zoom=1;state.x=state.y=0;render()
 }
 function up(){drag=false;startX=null}
 function select(i){
   focus=i
   if(!shown)return
   const pt=points[i]
   gsap.to(state,{x:pt?-.14*pt.x:0,y:pt?-.09*pt.y:0,angle:pt?-.0006*pt.x:0,tilt:-.59,zoom:pt?1.06:1,duration:.8,ease:'power2.out',overwrite:true,onUpdate:render})
 }
 const resize=new ResizeObserver(()=>{if(el.clientWidth){renderer.setSize(el.clientWidth,el.clientWidth,false);render()}})
 resize.observe(el)
 let first=true
 const observer=new IntersectionObserver(([e])=>{
   shown=e.isIntersecting
   if(!shown){gsap.killTweensOf(state);return}
   if(first){first=false;render();el.classList.add('ready');select(focus)}
   else {render();if(state.tilt<-.6)select(focus)}
 })
 observer.observe(el)
 for(let [k,fn] of Object.entries({pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up}))el.addEventListener(k,fn)
 function dispose(){
   if(disposed)return
   disposed=true;gsap.killTweensOf(state);observer.disconnect();resize.disconnect()
   for(let m of [land,edge]){m.geometry.dispose();m.material.dispose()}
   texture.dispose();renderer.dispose();canvas.remove();el.classList.remove('ready')
   paint(locations.map(([u,v])=>[120+380*u,620*v]))
 }
 canvas.addEventListener('webglcontextlost',dispose)
 window.addEventListener('pagehide',e=>{if(!e.persisted)dispose()})
 return select
}
