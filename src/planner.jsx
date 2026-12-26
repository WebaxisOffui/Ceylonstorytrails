import {Finder,catalogue} from './finder.jsx'
import {stays} from './planner-media.js'
import {useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
const config=JSON.parse(document.getElementById('options').textContent)
const params=new URLSearchParams(location.search)
const tour=config.tours.find(([key])=>key===params.get('tour'))?.[1]||''
const interest=config.interests.filter(x=>x===params.get('interest'))
const requested=config.stops.find(s=>s.id===params.get('place'))?.name
const defaults={tour,interests:interest,destinations:requested?[requested]:[],flexible:true,arrival:'',departure:'',adults:2,children:0,stay:'Open to suggestions',currency:'USD',budget:'',requests:'',name:'',email:'',country:'',phone:''}
const steps=['What interests you?','Where would you like to go?','When are you travelling?','Who is coming?','Where would you like to stay?','What is your total budget?','Any special requests?','How can we reach you?','Review your enquiry']
const collection=catalogue(config.stops)
const labels=['Interests','Places','Dates','Guests','Stay','Budget','Notes','Contact','Review']
const hints=['Pick as many as you like. Leave this open if you’d prefer a recommendation.','Choose your stops in any order. Asantha will work out the route.','Set your travel dates or leave the timing open.','Count everyone travelling together, including children.','Choose the style you prefer. Photos illustrate the options. Your host will confirm specific properties.','Give an approximate amount for the whole group, or leave it open.','Tell Asantha what would make the trip work for you.','Your host will use these details to follow up on your itinerary.','Check the details below. You can edit any section before sending.']
const storage='cst-draft'
function getDraft(){
 try{
  const old=JSON.parse(sessionStorage.getItem(storage))
  if(old?.data?.tour===tour){
    if(requested||interest.length){
      const data=old.data
      return {step:0,data:{...data,interests:[...new Set([...data.interests,...interest])],destinations:[...new Set([...data.destinations,...defaults.destinations])]}}
    }
    return params.get('step')==='places'?{...old,step:1}:old
  }
 }catch{}
 return {data:defaults,step:params.get('step')==='places'?1:0}
}
function Planner(){
 const [draft,set]=useState(getDraft),[error,show]=useState(''),[pending,busy]=useState(false),[ref,done]=useState(''),[token,verify]=useState('')
 const {data,step}=draft,f=useRef(null),challenge=useRef(null)
 const [furthest,reach]=useState(step),[expanded,expand]=useState(false)
 function update(patch){set({...draft,data:{...data,...patch}})}
 useEffect(()=>{try{if(!ref)sessionStorage.setItem(storage,JSON.stringify(draft))}catch{}},[draft,ref])
 useEffect(()=>{
   if(step!==8||!config.turnstile||ref)return
   let widget,active=true
   const mount=()=>{if(active&&challenge.current)widget=window.turnstile.render(challenge.current,{sitekey:config.turnstile,callback:verify,'expired-callback':()=>verify('')})}
   if(window.turnstile)mount()
   else{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.onload=mount;document.head.append(script)}
   return ()=>{active=false;if(widget!==undefined)window.turnstile?.remove(widget)}
 },[step,ref])
 const choices=(k,options,multi=false,images=[])=> <div className={images.length?'choices tiles':'choices'}>{options.map((x,i)=>{
  const selected=multi?data[k].includes(x):data[k]===x
  return <button key={i} type="button" aria-pressed={selected} onClick={()=>update({[k]:multi?(selected?data[k].filter(t=>t!==x):[...data[k],x]):x})}>{images[i]&&<img loading="lazy" alt="" src={'/media/'+images[i]+'.webp'}/>}<span>{String(x)}</span></button>
 })}</div>
 function field(k,title,type='text',opts={}){return <label>{title}<input required type={type} value={data[k]} onChange={e=>update({[k]:['adults','children'].includes(k)&&e.target.value!==''?Number(e.target.value):e.target.value})} {...opts}/></label>}
 function go(to){
   if(pending||to===step)return
   if(to>step&&!f.current.closest('form').reportValidity())return
   const incomplete=to<step&&!f.current.closest('form').checkValidity()
   show('');expand(false);reach(incomplete?step:Math.max(to,furthest));verify('');set({...draft,step:to});requestAnimationFrame(()=>{f.current?.focus({preventScroll:true});document.querySelector('#planner')?.scrollIntoView({block:'start'})})}
 const summary=[data.tour,'Interests – '+(data.interests.join(', ')||'Open'),'Stops – '+(data.destinations.join(', ')||'Open'),data.flexible?'Flexible dates':data.arrival+' to '+data.departure,data.adults+' adults, '+data.children+' children',data.stay,data.budget?data.currency+' '+data.budget:'Budget open',data.requests,data.name,data.country,data.email,data.phone].filter(Boolean).join('\n')
 async function submit(e){
   e.preventDefault()
   if(step<8){go(step+1);return}
   busy(true);show('')
   try{
     const res=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data,website:e.currentTarget.website.value,token})})
     const answer=await res.json()
     if(!res.ok||!answer.ref)throw Error(answer.error||'Please try again.')
     done(answer.ref);try{sessionStorage.removeItem(storage)}catch{}
   }catch(err){show(err.message);window.turnstile?.reset()}finally{busy(false)}
 }
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Colombo'}).format(new Date())
 const message='Hello Ceylon Story Trails, '+(ref||'I would like to discuss a private journey.')+'\n'+summary
 const whatsapp=<a className="line" href={'https://wa.me/'+config.phone+'?text='+encodeURIComponent(encodeURIComponent(message).length<1700?message:'Hello Ceylon Story Trails, I would like to discuss '+(ref?'enquiry '+ref:'my journey through Sri Lanka')+'.')}>Continue on WhatsApp ↗</a>
 if(ref)return <div role="status"><h2>Enquiry received</h2><p>Your reference is <b>{ref}</b>. Your host will review the details. Your trip is still awaiting confirmation.</p>{whatsapp}</div>
 const party=data.adults+(data.adults===1?' adult':' adults')+(data.children?', '+data.children+(data.children===1?' child':' children'):'')
 const dates=data.flexible?'Flexible dates':data.arrival&&data.departure?data.arrival+' → '+data.departure:'Choose travel dates'
 const duration=Math.round((Date.parse(data.departure)-Date.parse(data.arrival))/86400000)
 const review=[data.interests.join(', ')||'Open to suggestions',data.destinations.join(', ')||'Open to suggestions',dates,party,data.stay,data.budget?data.currency+' '+Number(data.budget).toLocaleString('en'):'Flexible budget',data.requests||'No special requests',[data.name,data.email,data.country,data.phone].filter(Boolean).join(' · ')||'To be added']
 const counter=(key,title,min)=> <div className="guest-control"><strong>{title}</strong><div>
   <button type="button" disabled={data[key]<=min} aria-label={'Remove one '+title.toLowerCase()} onClick={()=>update({[key]:data[key]-1})}>−</button>
   <output aria-label={title}>{data[key]}</output>
   <button type="button" disabled={data[key]>=80} aria-label={'Add one '+title.toLowerCase()} onClick={()=>update({[key]:data[key]+1})}>+</button>
 </div></div>
 const selected=step===0?data.interests:data.destinations
 return <form className="trip-form" onSubmit={submit}>
 <div className="trip-meta">
  <span>Step {String(step+1).padStart(2,'0')} / 09</span>
  <progress value={step+1} max={9} aria-label="Planner progress"/>
  {step!==8&&<button type="button" aria-expanded={expanded} aria-controls="trip-outline" onClick={()=>expand(!expanded)}>{expanded?'Hide trip':'Your trip'} <span>{expanded?'−':'+'}</span></button>}
 </div>
 <ol className="trip-steps" aria-label="Journey steps">{labels.map((label,i)=><li key={label}><button type="button" aria-label={'Step '+(i+1)+' '+label} disabled={i>furthest||pending} aria-current={i===step?'step':undefined} onClick={()=>go(i)}><span aria-hidden="true">{i<step?'✓':i+1}</span>{label}</button></li>)}</ol>
 {tour&&<p className="chosen-tour">{tour}</p>}
 <div id="trip-outline" className="itinerary" hidden={!expanded}>
  {review.slice(0,7).map((value,i)=><button key={i} type="button" disabled={i>furthest} onClick={()=>go(i)}><b>{labels[i]}</b><span>{i<=furthest||i===1?value:'To be decided'}</span></button>)}
 </div>
 <div className="question" key={step}>
 <h2 ref={f} tabIndex={-1}>{steps[step]}</h2>
 <p>{hints[step]}</p>
  {step===0&&requested&&data.destinations.includes(requested)&&<p className="requested">✓ {requested} added to your route. You can change it in the next step.</p>}
 {step===0&&choices('interests',config.interests,true,['polonnaruwa','wild-elephant','tea','coast','food','blue-train'].map(id=>id+'-sm'))}
 {step===1&&<Finder list={collection} selected={data.destinations} onChange={destinations=>update({destinations})}/>}
  {step===2&&<><div className="choices"><button type="button" aria-pressed={data.flexible} onClick={()=>update({flexible:true,arrival:'',departure:''})}>I’m flexible</button><button type="button" aria-pressed={!data.flexible} onClick={()=>update({flexible:false})}>Choose dates</button></div>{!data.flexible&&<div className="fields">{field('arrival','Arrival','date',{min:today})}{field('departure','Departure','date',{min:data.arrival||today})}</div>}</>}
 {step===2&&!data.flexible&&duration>=0&&<p className="feedback" role="status">{duration+1} {duration?'days':'day'} · {duration} {duration===1?'night':'nights'}</p>}
 {step===3&&<div className="guests">{counter('adults','Adults',1)}{counter('children','Children',0)}<div role="status">{data.adults+data.children} {data.adults+data.children===1?'traveller':'travellers'} in total</div></div>}
 {step===4&&<div className="choices tiles stay-grid">{stays.map(([name,photo,desc])=>
   <button key={name} type="button" aria-label={name} aria-pressed={data.stay===name} onClick={()=>update({stay:name})}>
    <img alt="" src={'/media/pick-'+photo+'.webp'} width="820" height="570"/><span>{name}<small>{desc}</small></span>
   </button>)}</div>}
 {step===5&&<>{choices('currency',['USD','GBP','EUR','AUD','LKR'])}
  {field('budget','Group budget in '+data.currency+' (optional)','number',{required:false,min:1,max:9999999999,placeholder:'Enter an amount',inputMode:'numeric'})}
  {Number(data.budget)>0&&<p className="feedback" role="status">About {data.currency} {Math.round(data.budget/(data.adults+data.children)).toLocaleString('en')} per traveller.</p>}
 </>}
 {step===6&&<><div className="choices preferences">{['Vegetarian meals','Step-free access','A slower pace','Early starts','Child seats','Airport pickup'].map(x=>{
  const lines=data.requests.split('\n'),selected=lines.includes(x)
  return <button key={x} type="button" aria-pressed={selected} disabled={!selected&&data.requests.length+x.length>=2000} onClick={()=>update({requests:selected?lines.filter(y=>y!==x).join('\n'):[...lines.filter(Boolean),x].join('\n')})}>{selected?'✓ ':'+ '}{x}</button>
 })}</div><label>Notes for Asantha (optional)<textarea placeholder="We’d like a quiet last day by the sea…" value={data.requests} maxLength={2000} onChange={e=>update({requests:e.target.value})}/></label></>}
  {step===7&&<div className="fields">{field('name','Full name','text',{minLength:2,maxLength:100,autoComplete:'name'})}{field('email','Email','email',{maxLength:180,autoComplete:'email'})}{field('country','Country','text',{minLength:2,maxLength:80,autoComplete:'country-name'})}{field('phone','Phone with country code','tel',{pattern:'(?=(?:[^0-9]*[0-9]){7})[+0-9 ]{7,32}',title:'Use at least seven digits, with optional plus and spaces',autoComplete:'tel'})}</div>}
 {step===8&&<><div className="review-list">{review.map((value,i)=><div key={i}><b>{labels[i]}</b><span>{value}</span><button type="button" aria-label={'Edit '+labels[i]} disabled={pending} onClick={()=>go(i)}>Edit</button></div>)}</div><p>This is a request for a proposal. We will use the details above to contact you. <a href="/privacy-policy" target="_blank">Privacy policy ↗</a></p><div ref={challenge}/>{whatsapp}</>}
 </div>
 <input type="text" name="website" hidden tabIndex={-1} autoComplete="off"/>
 <p role="alert">{error}</p><div className="actions">
  {step>0&&<button type="button" className="secondary" disabled={pending} onClick={()=>go(step-1)}>Back</button>}
  {step===1&&selected.length?<button type="button" className="inspect" onClick={()=>{expand(true);document.querySelector('#planner')?.scrollIntoView({block:'start'})}}>{selected.length} selected ↑</button>:<span aria-live="polite">{step<2?selected.length+' selected':step===4?data.stay:step===3?party:''}</span>}
  <button type="submit" className="btn" disabled={pending||(step===8&&config.turnstile&&!token)}>{step===8?pending?'Sending…':'Send enquiry':'Continue →'}</button>
 </div></form>
}
createRoot(document.getElementById('planner')).render(<Planner/>)
