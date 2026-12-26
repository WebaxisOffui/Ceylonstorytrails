import {useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
const config=JSON.parse(document.getElementById('options').textContent)
const params=new URLSearchParams(location.search)
const tour=config.tours.find(([key])=>key===params.get('tour'))?.[1]||''
const interest=config.interests.filter(x=>x===params.get('interest'))
const requested=config.stops.find(s=>s.id===params.get('place'))?.name
const defaults={tour,interests:interest,destinations:requested?[requested]:[],flexible:true,arrival:'',departure:'',adults:2,children:0,stay:'Open to suggestions',currency:'USD',budget:'',requests:'',name:'',email:'',country:'',phone:''}
const steps=['What interests you?','Where would you like to go?','When are you travelling?','Who is coming?','Where would you like to stay?','What is your total budget?','Any special requests?','How can we reach you?','Review your enquiry']
const storage='cst-draft'
function getDraft(){
 try{
  const old=JSON.parse(sessionStorage.getItem(storage))
  if(old?.data?.tour===tour){
    if(requested||interest.length){
      const data=old.data
      return {step:0,data:{...data,interests:[...new Set([...data.interests,...interest])],destinations:[...new Set([...data.destinations,...defaults.destinations])]}}
    }
    return old
  }
 }catch{}
 return {data:defaults,step:0}
}
function Planner(){
 const [draft,set]=useState(getDraft),[error,show]=useState(''),[pending,busy]=useState(false),[ref,done]=useState(''),[token,verify]=useState('')
 const {data,step}=draft,f=useRef(null),challenge=useRef(null)
 function update(patch){set({...draft,data:{...data,...patch}})}
 useEffect(()=>{try{if(!ref)sessionStorage.setItem(storage,JSON.stringify(draft))}catch{}},[draft,ref])
 useEffect(()=>{
   if(step!==8||!config.turnstile||ref)return
   const mount=()=>{if(challenge.current)window.turnstile.render(challenge.current,{sitekey:config.turnstile,callback:verify,'expired-callback':()=>verify('')})}
   if(window.turnstile)mount()
   else{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.onload=mount;document.head.append(script)}
 },[step,ref])
 const choices=(k,options,multi=false,images=[])=> <div className={images.length?'choices tiles':'choices'}>{options.map((x,i)=>{
  const selected=multi?data[k].includes(x):data[k]===x
  return <button key={i} type="button" aria-pressed={selected} onClick={()=>update({[k]:multi?(selected?data[k].filter(t=>t!==x):[...data[k],x]):x})}>{images[i]&&<img loading="lazy" alt="" src={'/media/'+images[i]+'.webp'}/>}<span>{String(x)}</span></button>
 })}</div>
 function field(k,title,type='text',opts={}){return <label>{title}<input required type={type} value={data[k]} onChange={e=>update({[k]:['adults','children'].includes(k)&&e.target.value!==''?Number(e.target.value):e.target.value})} {...opts}/></label>}
 function go(to){show('');set({...draft,step:to});requestAnimationFrame(()=>{f.current?.focus({preventScroll:true});document.querySelector('#planner')?.scrollIntoView({block:'start'})})}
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
 const today=new Date().toISOString().slice(0,10)
 const whatsapp=<a className="line" href={'https://wa.me/'+config.phone+'?text='+encodeURIComponent('Hello Ceylon Story Trails, '+ref+'\n'+summary)}>Continue on WhatsApp ↗</a>
 if(ref)return <div role="status"><h2>Enquiry received</h2><p>Your reference is <b>{ref}</b>. Your host will review the details. Your trip is still awaiting confirmation.</p>{whatsapp}</div>
 return <form onSubmit={submit}>
 <div className="milestone"><b>0{step+1}</b><span>Step {step+1} of 9 {tour&&' · '+tour}</span><progress value={step+1} max={9} aria-label="Planner progress"/></div>
 <div className="question" key={step}><h2 ref={f} tabIndex={-1}>{steps[step]}</h2>
 {step<2&&<p>Select as many as you like, or leave this open for Asantha’s suggestions.</p>}
 {step===0&&requested&&data.destinations.includes(requested)&&<p className="requested">✓ {requested} added to your route. You can change it in the next step.</p>}
 {step===0&&choices('interests',config.interests,true,['polonnaruwa','wild-elephant','tea','coast','food','blue-train'].map(id=>id+'-sm'))}
 {step===1&&choices('destinations',config.stops.map(s=>s.name),true,config.stops.map(s=>s.image))}

 {step===2&&<><div className="choices"><button type="button" aria-pressed={data.flexible} onClick={()=>update({flexible:true,arrival:'',departure:''})}>Flexible dates</button><button type="button" aria-pressed={!data.flexible} onClick={()=>update({flexible:false})}>Select dates</button></div>{!data.flexible&&<div className="fields">{field('arrival','Arrival','date',{min:today})}{field('departure','Departure','date',{min:data.arrival||today})}</div>}</>}
 {step===3&&<div className="fields">{field('adults','Adults','number',{min:1,max:80})}{field('children','Children','number',{min:0,max:80})}</div>}
 {step===4&&choices('stay',['Open to suggestions','Guesthouses','Boutique hotels','Luxury stays','Arranging my own'])}
 {step===5&&<>{choices('currency',['USD','GBP','EUR','AUD','LKR'])}{field('budget','Approximate amount (optional)','number',{required:false,min:1,max:9999999999})}</>}
 {step===6&&<label>Things we should plan around (optional)<textarea value={data.requests} maxLength={2000} onChange={e=>update({requests:e.target.value})}/></label>}
 {step===7&&<div className="fields">{field('name','Full name','text',{minLength:2,maxLength:100,autoComplete:'name'})}{field('email','Email','email',{maxLength:180,autoComplete:'email'})}{field('country','Country','text',{minLength:2,maxLength:80,autoComplete:'country-name'})}{field('phone','Phone with country code','tel',{pattern:'[+0-9 ]{7,32}',title:'Use digits, plus and spaces',autoComplete:'tel'})}</div>}
 {step===8&&<><pre>{summary}</pre><p>This is a request for a proposal. We will use the details above to contact you. <a href="/privacy-policy" target="_blank">Privacy policy ↗</a></p><div ref={challenge}/>{whatsapp}</>}
 </div>
 <input type="text" name="website" hidden tabIndex={-1} autoComplete="off"/>
 <p role="alert">{error}</p><div className="actions">{step<2&&<span>{(step?data.destinations:data.interests).length} selected</span>}{step>0&&<button type="button" className="secondary" disabled={pending} onClick={()=>go(step-1)}>Back</button>}<button className="btn" disabled={pending||(step===8&&config.turnstile&&!token)}>{step===8?pending?'Sending…':'Send enquiry':'Continue →'}</button></div></form>
}
createRoot(document.getElementById('planner')).render(<Planner/>)
