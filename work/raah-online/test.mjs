import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const live=process.argv[2];
const origin=live||'https://localhost';
export function localDB(){
 const db=new DatabaseSync(':memory:');
 db.exec(fs.readFileSync(new URL('./drizzle/0000_rides.sql',import.meta.url),'utf8'));
 return {
   prepare(sql){return {bind(...args){return ()=>({results:db.prepare(sql).all(...args)})}}},
   batch(queries){db.exec('BEGIN');try{let r=queries.map(q=>q());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');console.error(e);throw e}}
 };
}
export async function test(){
 const DB=live?null:localDB();
 async function post(cmd,{code,key,...rider}={}){
   const req=new Request(origin+'/room',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({cmd,code,key,...rider}),signal:AbortSignal.timeout(15000)});
   const r=live?await fetch(req):await worker.fetch(req,{DB});
   assert.equal(r.status,200,'HTTP '+r.status+' '+r.headers.get('content-type'));
   return r.json();
 }
 let riders=[];
 const id=p=>({code:p.code,key:p.key});
 try{
   let a=await post('create',{name:'Host',bike:9,kit:54,route:7,depart:20});assert(a.key,a.error);riders.push(a);
   assert.match((await post('start',id(a))).error,/two/);
   let guests=await Promise.all([1,2,3,4].map(i=>post('join',{code:a.code,bike:i,name:'Guest'+i})));
   riders.push(...guests.filter(p=>p.key));assert.equal(riders.length,4);
   assert.match(guests.find(p=>p.error).error,/full/);
   const [host,guest]=riders;
   assert.equal(new Set(riders.map(p=>p.seat)).size,4);
   assert.equal(guest.route,7);assert.equal(guest.depart,20);
   assert.match((await post('start',id(guest))).error,/host/);
   assert((await post('sync',{code:a.code,key:crypto.randomUUID()})).closed);
   let begin=await post('start',id(host));assert(begin.active);
   assert.match((await post('join',{code:a.code})).error,/progress/);
   const seen=await Promise.all(riders.map((p,i)=>post('sync',{...id(p),d:310+i,x:i,v:24,foot:i==1?{x:6,eating:true}:null})));
   for(const s of seen){assert.equal(s.start,begin.start);assert.equal(s.players.length,4)}
   let snapshot=await post('sync',id(a));
   for(const [i,p] of riders.entries()){
     const view=snapshot.players.find(v=>v.seat===p.seat);
     assert.equal(view.d,310+i);assert(!JSON.stringify(snapshot).includes(p.key));
     if(i===1)assert(view.foot.eating);
   }
   assert.equal(snapshot.players.find(v=>v.seat===0).kit,54);
   await post('leave',id(host));assert.equal((await post('sync',id(guest))).players.length,3);
   console.log('PASS 4 seats, simultaneous joins, capacity, host permission, ticket isolation, countdown, position, dismount, leave');
 }finally{await Promise.allSettled(riders.map(p=>post('leave',id(p))))}
}
if(process.argv[1]?.endsWith('test.mjs'))await test();
