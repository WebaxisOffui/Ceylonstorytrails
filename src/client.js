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
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const dialog=$('dialog')
if(dialog){
 let index=0
 const photos=all('.gallery button')
 let visible=photos
 all('[data-filter]').forEach(button=>button.onclick=()=>{
   all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===button))
   visible=photos.filter(p=>{
     p.hidden=button.dataset.filter!=='All'&&p.dataset.group!==button.dataset.filter
     return !p.hidden
   })
 })
 function change(n){
   index=(index+n+visible.length)%visible.length
   const tile=visible[index],img=tile.querySelector('img'),large=$('dialog img')
   large.src=img.dataset.full||img.src;large.alt=img.alt
   $('.viewfoot span').textContent=(index+1)+' / '+visible.length+'   ·   '+tile.dataset.caption
   if(!reduced.matches)large.animate([{opacity:.35,transform:'translateX('+n*12+'px)'},{opacity:1,transform:'none'}],{duration:300})
 }
 photos.forEach(tile=>tile.onclick=()=>{index=visible.indexOf(tile);change(0);dialog.showModal()})
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 arrows('photo',change)
 $('#dismiss').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{if(e.key==='ArrowLeft')change(-1);if(e.key==='ArrowRight')change(1)}
 let touch
 dialog.ontouchstart=e=>touch=e.touches[0].clientX
 dialog.ontouchend=e=>{if(e.changedTouches.length!==1||!touch)return;const d=e.changedTouches[0].clientX-touch;if(Math.abs(d)>50)change(Math.sign(-d))}
}
const model=$('.model')
if(model){
 const slides=[['sigiriya-dawn','Sigiriya Rock Fortress','7.957° N','80.760° E','sigiriya'],['blue-train','Nine Arches Bridge','6.877° N','81.061° E','ella'],['galle','Galle Fort','6.030° N','80.217° E','galle']]
 let slide=0,request=0
 arrows('slide',async n=>{
   slide=(slide+n+3)%3
   const [image,place,lat,lng,id]=slides[slide]
   const current=++request,src='/media/'+(!slide&&matchMedia('(max-width:650px)').matches?'sigiriya-mobile':image)+'.webp'
   const preload=new Image()
   preload.src=src
   try{await preload.decode()}catch{return}
   if(request!==current)return
   const scene=$('#scene')
   if(!reduced.matches){
     const last=scene.cloneNode(true)
     last.removeAttribute('id');last.setAttribute('aria-hidden','true');last.querySelector('img').loading='eager'
     scene.after(last)
     const animation=last.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:n>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'}],{duration:900,easing:'cubic-bezier(.67,0,.17,1)'})
     animation.onfinish=()=>last.remove()
     scene.animate([{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:1350,easing:'ease-out'})
   }
   $('#scene source').srcset='/media/'+(slide?image:'sigiriya-mobile')+'.webp'
   $('#scene img').src='/media/'+image+'.webp'
   $('#scene img').alt=slide?place:'An artist’s view of sunrise over Sigiriya'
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
   if(!reduced.matches)cards[index].querySelector('img').animate([{clipPath:'inset(0 0 75% 0)'},{clipPath:'inset(0)'}],{duration:630,easing:'cubic-bezier(.22,.65,.2,1)'})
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

// Content remains visible when animation or scripting is unavailable.
if(!reduced.matches&&'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries){
    if(!isIntersecting)continue
    reveal.unobserve(target)
    const group=target.matches('.dest-cards a,.gallery button,.editorial a')
    const delay=group?[...target.parentElement.children].indexOf(target)%3*85:0
    target.animate(group?[{clipPath:'inset(0 0 36% 0)',opacity:.3,transform:'translateY(24px)'},{clipPath:'inset(0)',opacity:1,transform:'none'}]:[{opacity:.2,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:860,delay,fill:'backwards',easing:'cubic-bezier(.16,.7,.25,1)'})
  }
 },{threshold:.04})
 all('.heading,.portrait,.dest-cards a,.gallery button,.editorial a,.list>a,.quotes,.closing>div,.atlasHead').forEach(el=>reveal.observe(el))
}
if(model){
 function navState(){
  const active=location.hash==='#island'?'/#island':'/'
  all('#nav a').filter(a=>a.pathname==='/').forEach(a=>a.getAttribute('href')===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 navState()
 window.addEventListener('hashchange',navState)
}
