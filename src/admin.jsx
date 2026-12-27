import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
// Never persist the bearer in browser storage, query parameters or the DOM.
let token=location.hash.slice(1)
if(location.hash)history.replaceState(null,'',location.pathname)
addEventListener('hashchange',()=>location.reload())
addEventListener('pagehide',()=>{token='';document.getElementById('admin')?.replaceChildren()})
addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
const endpoint='/api/'
async function request(token,path='admin',payload){
 const img=payload instanceof Blob
 const r=await fetch(endpoint+path,{method:payload?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':img?'image/webp':'application/json'},body:img?payload:JSON.stringify(payload)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
function csv(rows){
 const str=[['Reference','Received','Status','Details'],...rows.map(x=>[x.ref,x.created,x.status,x.data])].map(r=>r.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([str],{type:'text/csv'}));a.download='enquiries.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function Admin(){
 const [state,load]=useState(null),[note,tell]=useState(''),[search,query]=useState(''),[tab,show]=useState('home'),[editing,edit]=useState(''),[busy,setBusy]=useState(false)
 async function run(action,msg=''){
   setBusy(true);tell('')
   try{await action();tell(msg)}catch(e){tell(e.message)}finally{setBusy(false)}
 }
 async function refresh(){
   const data=await request(token);load(data);edit(JSON.stringify(data.model[tab],null,2))
 }
 const report=<p role="status">{busy?'Working…':note}</p>
 useEffect(()=>{if(/^[a-f0-9]{64}$/.test(token))run(refresh);else tell('Open the full private link shared with you to view trip enquiries.')},[])
 if(!state)return <section><p className="label">Ceylon Story Trails</p><h2>Owner dashboard</h2>{report}
 {note&&token&&<button className="secondary" onClick={()=>run(refresh)}>Try again</button>}</section>
 const rows=state.entries.filter(r=>(r.ref+r.status+r.data).toLowerCase().includes(search.toLowerCase()))
 function select(k){if(editing!==JSON.stringify(state.model[tab],null,2)&&!confirm('Discard your unsaved changes?'))return;show(k);edit(JSON.stringify(state.model[k],null,2))}
 const save=action=>run(async()=>{
   if(action==='publish'&&!confirm('Publish all draft sections to this environment?'))return
   await request(token,'content',{model:{...state.model,[tab]:JSON.parse(editing)},action,revision:state.revision})
   await refresh()
 },'Changes saved')
 async function upload(file){
   if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16000000)throw Error('Select a JPEG, PNG or WebP under 16 MB.')
   const bitmap=await createImageBitmap(file)
   const factor=Math.min(1,1800/Math.max(bitmap.width,bitmap.height))
   const canvas=document.createElement('canvas');canvas.width=bitmap.width*factor;canvas.height=bitmap.height*factor
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.84))
   const {id}=await request(token,'media',blob)
   edit(JSON.stringify([...JSON.parse(editing),id],null,2))
 }
 let photos=[]
 try{if(tab==='gallery'&&Array.isArray(JSON.parse(editing)))photos=JSON.parse(editing)}catch{}
 function reorder(from,to){
   let list=photos.slice()
   if(to<0||to>=list.length||from<0||from>=list.length)return
   list.splice(to,0,...list.splice(from,1));edit(JSON.stringify(list,null,2))
 }
 return <><button onClick={()=>{token='';location.replace('/')}} className="secondary">Sign out</button><h2>Trip enquiries</h2>
 <p role="status">{state.entries.length===0?"No enquiries yet. New requests from the trip planner will appear here.":rows.length===0?"No matching enquiries.":rows.length+" matching enquiries"}</p>
 <button className="secondary" disabled={busy} onClick={()=>run(async()=>{const data=await request(token);load(prev=>({...prev,entries:data.entries}))})}>Refresh inbox</button>
 <input type="search" placeholder="Filter by name, reference or status" aria-label="Search enquiries" onChange={e=>query(e.target.value)}/>
 <button className="secondary" onClick={()=>csv(rows)}>Export {rows.length} as CSV</button>
 {rows.map(r=><article key={r.ref}><strong>{r.ref} · {r.created} UTC</strong><pre>{Object.entries(JSON.parse(r.data)).map(([key,val])=>key+' · '+val).join('\n')}</pre><label>Status<select value={r.status} onChange={e=>{let status=e.target.value;run(async()=>{await request(token,'status',{status,ref:r.ref});load({...state,entries:state.entries.map(t=>r===t?{...r,status}:t)})})}}>{['New','Contacted','Closed'].map(s=><option key={s}>{s}</option>)}</select></label></article>)}
 <h2>Website content</h2><p>{state.draft?'Unpublished draft':'Published content'} · Revision {state.revision}</p>
 <div className="choices">{Object.keys(state.model).map(k=><button key={k} aria-pressed={k===tab} onClick={()=>select(k)}>{k}</button>)}</div>
 <p>Edit values inside quotes. Keep field names and map coordinates intact. Save a draft before switching sections.</p>
 {tab==='gallery'&&<><label>Upload photo<input type="file" accept="image/jpeg,image/webp,image/png" onChange={e=>run(()=>upload(e.target.files[0]))}/></label>{photos.map((s,i)=><article draggable key={i} onDragStart={e=>e.dataTransfer.setData('text/plain',i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();reorder(+e.dataTransfer.getData('text/plain'),i)}}><img src={'/media/'+s+'.webp'} alt={String(s)}/>{String(s)} <button className="secondary" onClick={()=>reorder(i,i-1)}>Earlier</button><button className="secondary" onClick={()=>reorder(i,i+1)}>Later</button><button className="secondary" onClick={()=>confirm('Remove from this gallery?')&&edit(JSON.stringify(photos.filter((_,n)=>n!==i),null,2))}>Remove</button></article>)}</>}
 <textarea aria-label={tab+' content'} spellCheck="false" value={editing} onChange={e=>edit(e.target.value)}/>
 {report}<div className="actions"><button disabled={busy} className="secondary" onClick={()=>save('draft')}>Save draft</button><button disabled={busy} className="btn" onClick={()=>save('publish')}>Publish changes</button></div>
 <h2>Recent activity</h2>{state.history.map(e=><p key={e.id}>{e.created} UTC · {e.action}</p>)}</>
}
createRoot(document.getElementById('admin')).render(<Admin/>)
