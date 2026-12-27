import {useEffect,useState} from 'react'
import './admin.css'
import {createRoot} from 'react-dom/client'
let token=location.hash.slice(1)
if(location.hash)history.replaceState(null,'',location.pathname)
addEventListener('hashchange',()=>location.reload())
addEventListener('pagehide',()=>{token='';document.getElementById('admin')?.replaceChildren()})
addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
const statuses=['New','Contacted','Closed']
const paths={
 phone:'M6 3H3c0 10 8 18 18 18v-5l-5-2-2 2a16 16 0 0 1-6-6l2-2-2-5z',
 chat:'M5 18l-2 4 6-2a9 9 0 1 0-4-2z M8 11h8M8 8h5',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 publish:'M2 10 22 2l-8 20-4-8-8-4zM10 14 22 2',
 save:'M4 3h13l4 4v14H3V3z M8 3v6h8V3 M7 21v-8h10v8',

 inbox:'M3 5h18v14H3z M3 6l9 7 9-7',photos:'M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M16 7h.1v.1H16z',
 site:'M3 4h18v16H3z M3 9h18 M9 9v11',refresh:'M21 4v6h-6 M3 20v-6h6 M20 10a8 8 0 0 0-15-2 M4 14a8 8 0 0 0 15 2',
 exit:'M10 3H4v18h6 M9 12h12 M16 7l5 5-5 5',plus:'M12 4v16M4 12h16',down:'M6 9l6 6 6-6',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7'}
function Icon({id}){return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={paths[id]}/></svg>}
async function api(path='admin',body){
 const image=body instanceof Blob
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':image?'image/webp':'application/json'},body:image?body:JSON.stringify(body)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
function download(rows){
 const sheet=[['Reference','Received UTC','Status','Name','Country','Email','Phone','Details'],...rows.map(r=>[r.ref,r.created,r.status,r.guest.name,r.guest.country,r.guest.email,r.guest.phone,r.data])]
 const csv=sheet.map(row=>row.map(v=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.download='enquiries.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
async function upload(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16000000)throw Error('photo')
 const img=await createImageBitmap(file)
 const scale=Math.min(1,1800/Math.max(img.width,img.height))
 const c=document.createElement('canvas');c.width=img.width*scale;c.height=img.height*scale
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/webp',.85))
 if(!blob||blob.type!=='image/webp'||blob.size>5000000)throw Error('photo')
 return (await api('media',blob)).id
}
function Admin(){
 const [si,lang]=useState(()=>{try{return localStorage.getItem('owner-language')==='si'}catch{return false}})
 const t=(en,sinhala)=>si?sinhala:en
 const [state,set]=useState(null),[tab,show]=useState('inbox'),[busy,wait]=useState(false),[error,fail]=useState(''),[saved,done]=useState('')
 const [dirty,mark]=useState(false),[section,choose]=useState('home'),[search,query]=useState(''),[filter,select]=useState('')
 const [item,pick]=useState(0)
 useEffect(()=>{document.documentElement.lang=si?'si':'en';try{localStorage.setItem('owner-language',si?'si':'en')}catch{}},[si])
 useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue=true};addEventListener('beforeunload',warn);return()=>removeEventListener('beforeunload',warn)},[dirty])
 async function run(fn,msg=''){
  if(busy)return
  wait(true);fail('');done('')
  try{await fn();done(msg)}catch(e){fail(e.message||'error')}finally{wait(false)}
 }
 async function open(){if(!/^[a-f0-9]{64}$/.test(token))throw Error('401');set(await api())}
 useEffect(()=>{run(open)},[])
 const statusLabel=s=>t(s,({New:'අලුත්',Contacted:'සම්බන්ධ වුණා',Closed:'අවසන්'})[s]||s)
 const tabs={inbox:t('Enquiries','විමසීම්'),photos:t('Photos','ඡායාරූප'),site:t('Website','වෙබ් අඩවිය')}
 const messages={
  '401':t('Open your original private link to access the dashboard.','මෙහි පිවිසීමට ඔබට ලැබුණු මුල් පෞද්ගලික සබැඳිය විවෘත කරන්න.'),
  '409':t('Someone else made changes. Copy your edits and reopen your private link.','වෙනත් අයෙකු වෙනස්කම් කර ඇත. ඔබේ වෙනස්කම් පිටපත් කර මුල් සබැඳිය නැවත විවෘත කරන්න.'),
  '400':t('Check for empty fields or invalid details before saving.','හිස් තැන් සහ වැරදි තොරතුරු පරීක්ෂා කරන්න.'),
  '429':t('Please try again in ten minutes.','මිනිත්තු දහයකින් නැවත උත්සාහ කරන්න.'),
  photo:t('Choose a JPG, PNG or WebP under 16 MB.','16 MB ට අඩු JPG, PNG හෝ WebP ගොනුවක් තෝරන්න.')}
 const ok={draft:t('Draft saved','කෙටුම්පත සුරැකුණි'),publish:t('Published on the website','වෙබ් අඩවියේ පළ විය'),refresh:t('Inbox updated','විමසීම් යාවත්කාලීන විය'),status:t('Status updated','තත්ත්වය යාවත්කාලීන විය')}
 const model=state?.model
 function change(keys,value){
  const next=structuredClone(model);let at=next
  for(const k of keys.slice(0,-1))at=at[k]
  at[keys.at(-1)]=value
  set({...state,model:next});mark(true);fail('');done('')
 }
 function save(action){
  if(action==='publish'&&!confirm(t('Publish all photo and website changes for visitors to see?','ඡායාරූප සහ වෙබ් අඩවියේ සියලු වෙනස්කම් පළ කරන්නද?')))return
  run(async()=>{await api('content',{action,model,revision:state.revision});set({...state,revision:state.revision+1,draft:action==='draft',history:[{id:'change'+state.revision,created:new Date().toISOString().slice(0,19).replace('T',' '),action},...state.history]});mark(false)},action)
 }
 const top=<div className="top"><div className="bar"><div className="word">Ceylon <small>STORY TRAILS</small></div>
 <div className="languages">{['English','සිංහල'].map((v,i)=><button lang={i?'si':'en'} key={v} aria-pressed={si===!!i} onClick={()=>lang(!!i)}>{v}</button>)}</div>
 {state&&<button className="exit" aria-label={t('Sign out','ඉවත් වන්න')} onClick={()=>{if(!dirty||confirm(t('Leave without saving?','සුරැකීමකින් තොරව ඉවත් වන්නද?'))){mark(false);token='';location.replace('/')}}}><Icon id="exit"/><span>{t('Sign out','ඉවත් වන්න')}</span></button>}</div>
 {state&&<div className="tabs">{Object.entries(tabs).map(([k,v])=><button key={k} aria-pressed={tab===k} onClick={()=>{show(k);window.scrollTo(0,0);done('');fail('')}}><Icon id={k}/>{v}</button>)}</div>}</div>
 const feedback=<div className={error?'notice err':'notice'} role="status">{busy?t('Please wait…','මඳක් රැඳෙන්න…'):error?messages[error]||t('Could not complete that. Please try again.','ක්‍රියාව අසාර්ථකයි. නැවත උත්සාහ කරන්න.'):ok[saved]}</div>
 if(!state)return <>{top}<div className="wrap welcome"><h1>{t('Owner dashboard','හිමිකරුගේ පිටුව')}</h1>{feedback}{error&&token&&<button onClick={()=>run(open)}>{t('Try again','නැවත උත්සාහ කරන්න')}</button>}</div></>
 const entries=state.entries.map(r=>({...r,guest:JSON.parse(r.data)}))
 const rows=entries.filter(r=>(!filter||filter===r.status)&&(r.ref+r.data).toLowerCase().includes(search.toLowerCase().trim()))
 function inbox(){
  return <><div className="title"><h1>{t('Trip enquiries','සංචාර පිළිබඳ විමසීම්')}</h1><button disabled={busy} onClick={()=>run(async()=>{const data=await api();set({...state,entries:data.entries})},'refresh')}><Icon id="refresh"/>{t('Refresh','යාවත්කාලීන කරන්න')}</button></div>
  {entries.length>0&&<div className="filters"><input type="search" aria-label={t('Search','සොයන්න')} placeholder={t('Search name or reference','නම හෝ අංකය සොයන්න')} value={search} onChange={e=>query(e.target.value)}/><select aria-label={t('Filter','වෙන් කරන්න')} value={filter} onChange={e=>select(e.target.value)}><option value="">{t('All enquiries','සියල්ල')}</option>{statuses.map(s=><option key={s} value={s}>{statusLabel(s)} ({entries.filter(r=>r.status===s).length})</option>)}</select><button disabled={!rows.length} onClick={()=>download(rows)}><Icon id="download"/>{t('Download CSV','CSV බාගන්න')}</button></div>}
  {!rows.length&&<div className="empty"><Icon id="inbox"/><h2>{entries.length?t('No matches','ගැළපෙන විමසීම් නැත'):t('No enquiries yet','තවම විමසීම් නැත')}</h2><p>{entries.length?t('Try a different name or filter.','වෙනත් නමකින් සොයන්න.'):t('When a traveller sends a trip request, you’ll see it here.','සංචාරකයෙකු එවන ඉල්ලීම් මෙහි දිස් වනු ඇත.')}</p></div>}
  {rows.map(r=>{
   const g=r.guest
   const fields=[[t('Travel dates','සංචාර දින'),g.flexible?t('Flexible','දින වෙනස් කළ හැක'):[g.arrival,g.departure].join(' – ')],[t('Adults','වැඩිහිටියන්'),g.adults],[t('Children','ළමුන්'),g.children],[t('Tour','සංචාරය'),g.tour],[t('Places','ස්ථාන'),g.destinations.join(', ')],[t('Interests','කැමැත්ත'),g.interests.join(', ')],[t('Stay','නවාතැන්'),g.stay],[t('Budget','අයවැය'),g.budget&&g.currency+' '+g.budget],[t('Requests','ඉල්ලීම්'),g.requests],[t('Phone','දුරකථනය'),g.phone],[t('Email','ඊමේල්'),g.email]]
   return <details key={r.ref}><summary><div><b>{g.name}</b><p>{g.country} · {new Date(r.created.replace(' ','T')+'Z').toLocaleString('en-GB',{timeZone:'Asia/Colombo',dateStyle:si?'short':'medium',timeStyle:'short',hour12:false})}</p></div><span className={'pill '+r.status}>{statusLabel(r.status)}</span><Icon id="down"/></summary>
   <div className="inside"><div className="quick"><a className="btn" href={'https://wa.me/'+g.phone.replace(/\D/g,'')} target="_blank" rel="noreferrer"><Icon id="chat"/>WhatsApp</a><a className="btn" href={'tel:'+g.phone}><Icon id="phone"/>{t('Call','අමතන්න')}</a><a className="btn" href={'mailto:'+encodeURIComponent(g.email).replace('%40','@')}><Icon id="inbox"/>{t('Email','ඊමේල්')}</a></div>
   <dl>{[[t('Reference','යොමු අංකය'),r.ref],...fields].filter(([,v])=>v||v===0).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
   <label>{t('Enquiry status','විමසීමේ තත්ත්වය')}<select disabled={busy} value={r.status} onChange={e=>{const status=e.target.value;run(async()=>{await api('status',{ref:r.ref,status});set({...state,entries:state.entries.map(v=>v.ref===r.ref?{...v,status}:v)})},'status')}}>{statuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label></div></details>
  })}</>
 }
 const gallery=model.gallery
 function move(i,n){const list=gallery.slice();list.splice(n,0,...list.splice(i,1));change(['gallery'],list)}
 function photos(){
  return <><div className="title"><h1>{t('Gallery','ඡායාරූප')} ({gallery.length})</h1><label className="btn upload"><Icon id="plus"/>{t('Add photos','එකතු කරන්න')}<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>{
   const files=Array.from(e.target.files);e.target.value=''
   if(files.length)run(async()=>{const ids=[];try{for(const file of files)ids.push(await upload(file))}finally{if(ids.length)change(['gallery'],[...gallery,...ids])}})
  }}/></label></div>
  <p>{t('The first six photos also appear on the homepage. Use the arrows to change their order.','මුල් ඡායාරූප හය මුල් පිටුවේද දිස් වේ. පිළිවෙළ වෙනස් කිරීමට ඊතල භාවිත කරන්න.')}</p>
  <div className="gallery">{gallery.map((id,i)=><div className="photo" key={id+i}><img loading="lazy" src={'/media/'+id+'.webp'} alt={t('Photo ','ඡායාරූපය ')+(i+1)}/><b>{i+1}</b>
  <div><button type="button" aria-label={t('Move earlier','ඉදිරියට ගන්න')} disabled={!i} onClick={()=>move(i,i-1)}><Icon id="left"/></button><button type="button" aria-label={t('Move later','පසුපසට ගන්න')} disabled={i===gallery.length-1} onClick={()=>move(i,i+1)}><Icon id="right"/></button><button className="remove" type="button" aria-label={t('Remove','ඉවත් කරන්න')} onClick={()=>{if(confirm(t('Remove this photo from the gallery?','මෙම ඡායාරූපය ඉවත් කරන්නද?')))change(['gallery'],gallery.filter((_,n)=>n!==i))}}><Icon id="trash"/></button></div></div>)}</div></>
 }
 function website(){
  const titles={home:t('Homepage','මුල් පිටුව'),contact:t('Contact details','සම්බන්ධතා'),stops:t('Destinations & fares','ගමනාන්ත සහ ගාස්තු'),tours:t('Tours','සංචාර'),faq:t('Questions & answers','ප්‍රශ්න සහ පිළිතුරු'),reviews:t('Guest reviews','අමුත්තන්ගේ අදහස්'),guides:t('Travel guides','සංචාරක මාර්ගෝපදේශ'),interests:t('Interests','රුචිකත්ව'),seo:t('Search listings','සෙවුම් ප්‍රතිඵල')}
  const list=model[section],many=Array.isArray(list)&&section!=='interests',row=many?list[item]:list
  function field(key,en,sl,type='text'){
   const path=[section,...(many?[item]:[]),...[key].flat()]
   const value=path.reduce((a,k)=>a?.[k],model)??''
   const Input=type==='long'?'textarea':'input'
   return <label key={path.join('-')}>{t(en,sl)}<Input {...(Input==='input'?{type}:{rows:4})} required maxLength={1799} min={type==='number'?0:undefined} step={type==='number'?'any':undefined} value={value} onChange={e=>change(path,type==='number'&&e.target.value!==''?Number(e.target.value):e.target.value)}/></label>
  }
  return <><div className="title"><h1>{t('Edit website','වෙබ් අඩවිය සංස්කරණය')}</h1><a className="btn" href="/" target="_blank" rel="noreferrer">{t('View site ↗','වෙබ් අඩවිය ↗')}</a></div>
   <div className="editor"><div className="fields"><label>{t('What would you like to edit?','වෙනස් කිරීමට අවශ්‍ය කොටස')}<select value={section} onChange={e=>{choose(e.target.value);pick(0)}}>{Object.entries(titles).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
   {many&&list.length>0&&<label>{t('Choose an item','තෝරන්න')}<select value={item} onChange={e=>pick(+e.target.value)}>{list.map((v,i)=><option value={i} key={i}>{v.name||v.title||v[section==='reviews'?1:0]}</option>)}</select></label>}</div>
   <p>{t('The text below appears on the public website.','පහත පෙළ වෙබ් අඩවියේ අමුත්තන්ට දිස් වේ.')}</p>
   {section==='home'&&<>{field('title','Headline','ප්‍රධාන මාතෘකාව')}{field('second','Second line','දෙවන පේළිය')}{field('intro','Introduction','හැඳින්වීම','long')}</>}
   {section==='contact'&&<>{field('phone','WhatsApp and phone (country code and digits only)','WhatsApp සහ දුරකථන අංකය (රටේ කේතය සමඟ ඉලක්කම් පමණි)','tel')}{field('email','Business email','ව්‍යාපාරික ඊමේල් ලිපිනය','email')}{field('address','Address','ලිපිනය')}</>}
   {section==='stops'&&<>{field('name','Destination','ගමනාන්තය')}{field('region','Region','ප්‍රදේශය')}<div className="fields">{field('price','Airport fare (USD)','ගුවන් තොටුපළ ගාස්තුව (USD)','number')}{field('lkr','Airport fare (LKR)','ගුවන් තොටුපළ ගාස්තුව (රු.)','number')}</div>{field('text','Description','විස්තරය','long')}{field('tip','Travel tip','සංචාරක උපදෙස්','long')}</>}
   {section==='tours'&&<>{field('name','Tour name','සංචාරයේ නම')}{field('theme','Theme','තේමාව')}{field('summary','Description','විස්තරය','long')}{row.duration&&field('duration','Suggested length','යෝජිත කාලය')}{row.nights&&field('nights','Overnight stops','රාත්‍රී නවාතැන්','long')}{row.rates!==undefined&&field('rates','Rates','ගාස්තු')}{row.route.map((_,i)=><div key={i}>{field(['route',i],'Stop '+(i+1),'ස්ථානය '+(i+1))}{field(['notes',i],'Activities','ක්‍රියාකාරකම්','long')}</div>)}</>}
   {section==='faq'&&<>{field(0,'Question','ප්‍රශ්නය')}{field(1,'Answer','පිළිතුර','long')}</>}
   {section==='reviews'&&<><button type="button" onClick={()=>{change(['reviews'],[...list,['','']]);pick(list.length)}}>{t('Add a genuine guest review','අමුත්තෙකුගේ සැබෑ අදහසක් එක් කරන්න')}</button>{row&&<>{field(1,'Guest','අමුත්තා')}{field(0,'Review','අදහස','long')}<button type="button" onClick={()=>{change(['reviews'],list.filter((_,i)=>i!==item));pick(0)}}>{t('Remove review','අදහස ඉවත් කරන්න')}</button></>}</>}
   {section==='guides'&&<>{field('title','Title','මාතෘකාව')}{field('intro','Introduction','හැඳින්වීම','long')}{row.sections.map((_,i)=><div key={i}>{field(['sections',i,0],'Heading','ශීර්ෂය')}{field(['sections',i,1],'Paragraph','ඡේදය','long')}</div>)}</>}
   {section==='interests'&&list.map((_,i)=>field(i,'Interest '+(i+1),'රුචිකත්වය '+(i+1)))}
   {section==='seo'&&<>{Object.keys(list).map(k=><div key={k}><h2>{k}</h2>{field([k,'title'],'Title','මාතෘකාව')}{field([k,'description'],'Description','විස්තරය','long')}</div>)}
   <button type="button" onClick={()=>{const k=prompt(t('Page path, for example /gallery','පිටුවේ මාර්ගය, උදාහරණයක් ලෙස /gallery'));if(k&&/^\/[a-z0-9/-]*$/.test(k)&&!list[k])change(['seo',k],{title:'',description:''})}}>{t('Add page','පිටුවක් එකතු කරන්න')}</button></>}
   </div>
   <details><summary>{t('Recent changes','මෑත වෙනස්කම්')}<Icon id="down"/></summary><div className="inside">{state.history.length===0?t('No changes yet','තවම වෙනස්කම් නැත'):state.history.map(h=><p key={h.id}>{h.created} UTC · {h.action.startsWith('Uploaded')?t('Photo added','ඡායාරූපයක් එකතු විය'):ok[h.action]||h.action.replace(/New|Contacted|Closed/g,statusLabel)}</p>)}</div></details></>
 }
 return <>{top}<div className="wrap">{feedback}<fieldset key={tab} disabled={busy}>{tab==='inbox'?inbox():tab==='photos'?photos():website()}</fieldset>
 {(dirty||state.draft)&&<div className="save"><b>{dirty?t('Unsaved changes','සුරැකීමට ඇත'):t('Draft saved','කෙටුම්පත සුරැකුණි')}</b>
 {dirty&&<button disabled={busy} onClick={()=>save('draft')}><Icon id="save"/>{t('Save draft','සුරකින්න')}</button>}
 <button className="primary" disabled={busy} onClick={()=>save('publish')}><Icon id="publish"/>{t('Publish','පළ කරන්න')}</button></div>}
 </div></>
}
createRoot(document.getElementById('admin')).render(<Admin/>)
