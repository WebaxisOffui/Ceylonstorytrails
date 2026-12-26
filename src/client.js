const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const menu=$('#menu')
function toggle(on){document.body.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggle(!document.body.classList.contains('open'))
$('#nav').onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open')){toggle(false);menu.focus()}})
function arrows(name,fn){
 $('#'+name+'Prev').onclick=()=>fn(-1)
 $('#'+name+'Next').onclick=()=>fn(1)
}
const dialog=$('dialog')
if(dialog){
 let index=0
 const images=all('.gallery img')
 function change(n){index=(index+n+images.length)%images.length;const img=images[index];$('dialog img').src=img.src;$('dialog img').alt=img.alt}
 images.forEach((img,i)=>img.parentElement.onclick=()=>{index=i;change(0);dialog.showModal()})
 arrows('photo',change)
 $('#dismiss').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{if(e.key==='ArrowLeft')change(-1);if(e.key==='ArrowRight')change(1)}
 let touch
 dialog.ontouchstart=e=>touch=e.touches[0].clientX
 dialog.ontouchend=e=>{const d=e.changedTouches[0].clientX-touch;if(Math.abs(d)>50)change(Math.sign(-d))}
}
const model=$('.model')
if(model){
 const slides=[['sigiriya-dawn','Sigiriya Rock Fortress','7.957° N','80.760° E','sigiriya'],['colombo','Colombo','6.927° N','79.861° E','colombo'],['coast','South coast','6.030° N','80.217° E','galle']]
 let slide=0
 arrows('slide',n=>{
   slide=(slide+n+3)%3
   const [image,place,lat,lng,id]=slides[slide]
   $('#scene source').srcset='/media/'+(slide?image:'sigiriya-mobile')+'.webp'
   $('#scene img').src='/media/'+image+'.webp'
   $('#scene img').alt=place
   $('#location').href='/destinations/'+id
   $('#location strong').textContent=place;$('#location small').textContent=lat+'  '+lng
   $('#count').textContent='0'+(slide+1);$('.counter i').style.transform='translateX('+100*slide+'%)'
 })
 const pins=all('.marker'),cards=all('#place article'),route=all('.route path')
 const coords=pins.map(p=>{const [a,b]=p.dataset.point.split(',').map(Number);return [(a-79.45)/2.5,(9.92-b)/4.08]})
 function paint(points){
   let line=''
   points.forEach(([x,y],i)=>{
     pins[i].style.left=x/6.2+'%';pins[i].style.top=y/6.2+'%'
     if(!i)line='M'+x+','+y
     else{
       let [a,b]=points[i-1],curve=[0,-27,10,13,-8,-18][i]
       line+=' Q'+((x+a)/2+curve)+','+((y+b)/2+curve*.6)+' '+x+','+y
     }
   })
   route.forEach(p=>p.setAttribute('d',line))
 }
 paint(coords.map(([u,v])=>[120+380*u,620*v]))
 let select=()=>{},index=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function choose(i){
   index=(i+6)%6
   pins.forEach((p,n)=>{p.setAttribute('aria-pressed',n===index);cards[n].hidden=n!==index})
   select(index)
 }
 arrows('stop',n=>choose(index+n))
 pins.forEach((p,i)=>{
   p.onclick=()=>choose(i)
   p.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();choose(i+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1));pins[index].focus()}}
 })
 new IntersectionObserver(([e],observer)=>{
   if(!e.isIntersecting)return
   observer.disconnect()
   if(reduce.matches||navigator.connection?.saveData||!window.WebGL2RenderingContext)return
   import('./island.js').then(m=>m.mount(model,coords,paint)).then(fn=>{select=fn;if(index)select(index)}).catch(()=>model.classList.add('flat'))
 },{rootMargin:'120px'}).observe(model)
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){model.classList.add('draw');o.disconnect()}},{threshold:.32}).observe(model)
}
