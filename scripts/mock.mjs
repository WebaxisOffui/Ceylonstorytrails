import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../src/worker.js'
export function memory(){
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync('migrations/0001_initial.sql','utf8'))
 db.exec(readFileSync('migrations/0002_owner_alerts.sql','utf8'))
 return {prepare(sql){
   let args=[]
   const statement=db.prepare(sql)
   return {bind(...a){args=a;return this},first:async()=>statement.get(...args),run:async()=>({meta:statement.run(...args)}),all:async()=>({results:statement.all(...args)})}
 }}
}
const env={DB:memory(),ADMIN_TOKEN:process.env.ADMIN_TOKEN}
export async function local(req){
 let body=''
 for await(const chunk of req)body+=chunk
 return worker.fetch(new Request('http://127.0.0.1:4371'+req.url,{method:req.method,headers:req.headers,body:body||undefined}),env)
}
