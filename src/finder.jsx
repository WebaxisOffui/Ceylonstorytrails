import {useState} from 'react'
import {categories,places,regions,normalise,slug,findPlaces} from './places.js'
import {plannerPhotos} from './planner-media.js'
const order=['Colombo','Sigiriya','Kandy','Ella','Yala','Galle','Jaffna','Mirissa','Trincomalee','Knuckles Range','Negombo','Arugam Bay','Ritigala','Nuwara Eliya','Anuradhapura','Bentota','Yapahuwa','Dambulla']
export function catalogue(stops){
 const photos=new Map(stops.map(s=>[s.name,s.image]))
 const list=places.map(p=>({...p,image:photos.get(p.name)||(Object.hasOwn(plannerPhotos,slug(p.name))?'pick-'+slug(p.name):'')}))
 for(const {name,image} of stops)if(!list.some(p=>p.name===name))list.push({name,image,kind:'',district:'Island map',index:normalise(name)})
 return list
}
function Pin(){
 return <svg className="pin-small" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"><path d="M12 22S4.4 14.5 4.4 9.5a7.6 7.6 0 1115.2 0C19.6 14.5 12 22 12 22Z"/><circle cx="12" cy="9.5" r="2.6"/></svg>
}
export function Finder({list,selected,onChange}){
 const [query,search]=useState(''),[category,filter]=useState(''),[region,area]=useState('')
 const [photoLimit,showPhotos]=useState(6),[limit,show]=useState(24),[only,picked]=useState(false)
 const custom=selected.filter(name=>!list.some(p=>p.name===name)).map(name=>({name,index:normalise(name),district:'Your suggestion',kind:''}))
 const source=only?list.filter(p=>selected.includes(p.name)).concat(custom):list.concat(custom)
 const matches=findPlaces(source,query,region,category)
 const featured=matches.filter(p=>p.image)
 const term=query.trim(),active=!!(term||category||region||only)
 if(!term)featured.sort((a,b)=>(order.indexOf(a.name)+1||100)-(order.indexOf(b.name)+1||100))
 const photos=featured.slice(0,photoLimit)
 const rest=matches.filter(p=>!photos.includes(p))
 function reset(){show(24);showPhotos(6)}
 function clear(){reset();search('');area('');filter('');picked(false)}
 function toggle(name){
   if(selected.includes(name)){onChange(selected.filter(p=>p!==name));if(only&&selected.length===1)picked(false)}
   else onChange([...selected,name])
 }
 const exists=[...list,...custom].some(p=>normalise(p.name)===normalise(term))
 const click=p=>({type:'button','aria-pressed':selected.includes(p.name),'aria-label':p.name,onClick:()=>toggle(p.name)})
 const saved=<button type="button" className="saved-places" disabled={!selected.length} aria-pressed={only} onClick={()=>{clear();picked(!only)}}><Pin/>My stops ({selected.length})</button>
 return <section className="finder" aria-label="Find destinations">
   <div className="finder-fields">
    <div className="search-place">
     <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
     <input aria-label="Search places" placeholder="Search a town, village or sight" value={query} maxLength={90} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}} onChange={e=>{reset();search(e.target.value)}}/>
     {query&&<button type="button" aria-label="Clear search" onClick={()=>{reset();search('')}}>×</button>}
    </div>
    <select aria-label="Filter by province" value={region} onChange={e=>{reset();area(e.target.value)}}><option value="">All provinces</option>{regions.map(r=><option key={r}>{r}</option>)}</select>
    <select className="mobile-kind" aria-label="Type of place" value={category} onChange={e=>{reset();filter(e.target.value)}}><option value="">All types</option>{Object.entries(categories).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select>
    {saved}
   </div>
   <div className="kinds" role="group" aria-label="Type of place">
    {[['','All places'],...Object.entries(categories)].map(([k,name])=><button type="button" key={k} onClick={()=>{reset();filter(k)}} aria-pressed={category===k}>{name}</button>)}
   </div>
   <div className="resultline"><span role="status">{matches.length} {matches.length===1?'place':'places'} {only?'on your list':active?'found':'across Sri Lanka'}</span>{active&&<button type="button" onClick={clear}>Reset</button>}{saved}</div>
   {term&&!exists&&!only&&selected.length<900&&<div className="add-place"><span>{matches.length?'Have a different spot in mind?':'No matches here. Add a place for Asantha to check.'}</span><button type="button" onClick={()=>{toggle(term);clear()}}>＋ Add “{term}”</button></div>}
   {!matches.length&&(!term||exists||only)&&<p>No places match those filters. Try another province or reset the filters.</p>}
   {!!photos.length&&<div className="tiles choices results">{photos.map(p=><button key={p.name} {...click(p)}><img loading="lazy" alt="" src={'/media/'+p.image+'.webp'}/><span><small>{p.province}</small>{p.name}</span></button>)}</div>}
   {featured.length>photoLimit&&<button type="button" className="more-picks" onClick={()=>showPhotos(photoLimit+9)}>Show more photos ↓</button>}
   {!!rest.length&&<><div className="directory-title"><h3>{photos.length?'More places':'Places'}</h3><span>Showing {Math.min(limit,rest.length)} of {rest.length}</span></div>
   <div className="place-list">{rest.slice(0,limit).map(p=><button key={p.name} {...click(p)}><Pin/><span><strong>{p.name}</strong><small>{p.district}{p.kind?' · '+categories[p.kind]:''}</small></span><b aria-hidden="true">{selected.includes(p.name)?'✓':'+'}</b></button>)}</div>
   {rest.length>limit&&<button type="button" className="more-picks" onClick={()=>show(limit+48)}>Show more places ↓</button>}</>}
 </section>
}
