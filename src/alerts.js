// Only the reference is mailed. The owner must sign in to see traveller details.
const enabled=env=>env.STAGE==='production' && env.ALERT_TO && env.OWNER_MAIL
async function deliver(env,ref){
 const claim=await env.DB.prepare("UPDATE owner_alerts SET status='sending',updated=CURRENT_TIMESTAMP WHERE ref=? AND status='pending' RETURNING ref").bind(ref).first()
 if(!claim)return
 const test=ref==='TEST'
 const subject=test?'Ceylon Story Trails | Enquiry alerts are ready':'New trip enquiry '+ref
 const text=(test?'This is a test. Future trip enquiries will appear in your owner inbox.':'You have a new trip enquiry. Reference: '+ref)+'\n\nSign in to your dashboard:\nhttps://ceylonstorytrails.com/admin'
 let status='sent',error=null
 try {
  await env.OWNER_MAIL.send({to:env.ALERT_TO,from:'enquiries@ceylonstorytrails.com',subject,text})
 }catch(e){
  // Retry only definite rejections. Unknown delivery outcomes need manual review.
  error=String(e.code||'UNKNOWN').slice(0,60)
  status=/E_RECIPIENT_PLAN_RESTRICTED|E_RATE_LIMIT|E_SENDER_DOMAIN_NOT_AVAILABLE/.test(error)||/unverified|not (a )?verified|destination address.*not/i.test(e.message||'')?'pending':'failed'
  console.warn('Enquiry email',status,error)
 }
 await env.DB.prepare('UPDATE owner_alerts SET status=?,error=?,updated=CURRENT_TIMESTAMP WHERE ref=?').bind(status,error,ref).run()
}
export async function notifyOwner(env,ref){
 if(!enabled(env))return
 const test=await env.DB.prepare("SELECT status FROM owner_alerts WHERE ref='TEST'").first()
 if(test?.status==='sent')await deliver(env,ref)
}
export async function flushAlerts(env){
 if(!enabled(env))return
 await deliver(env,'TEST')
 const test=await env.DB.prepare("SELECT status FROM owner_alerts WHERE ref='TEST'").first()
 if(test?.status!=='sent')return
 const {results}=await env.DB.prepare("SELECT ref FROM owner_alerts WHERE status='pending' AND ref!='TEST' ORDER BY rowid LIMIT 10").all()
 for(const {ref} of results)await deliver(env,ref)
}
