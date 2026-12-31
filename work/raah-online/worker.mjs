const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const roomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), x => ALPHABET[x % 32]).join('');
const limit = (x, min, max) => Math.max(min, Math.min(max, Number(x) || 0));
const closed = {error:'Room closed or invalid code', closed:true};
const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

// Only game fields cross the network. A ticket is never included in a crew snapshot.
function pose(o) {
  const f=o.foot;
  return JSON.stringify({
    d:limit(o.d,0,330000), x:limit(o.x,-15,15), lean:limit(o.lean,-.7,.7),
    v:limit(o.v,0,100), lat:limit(o.lat,-12,12), time:limit(o.time,0,86400),
    braking:!!o.braking, done:!!o.done,
    path:Math.trunc(limit(o.path,-1,2)), plan:Math.trunc(limit(o.plan,-1,1)),
    aid:Math.trunc(limit(o.aid??-1,-1,Math.floor((limit(o.d,0,330000)+17-652)/1350))),
    crewStep:Math.trunc(limit(o.crewStep,0,4*Math.floor(limit(o.d,0,330000)/1350)+4)),
    tokens:Math.trunc(limit(o.tokens,0,Math.floor((limit(o.d,0,330000)+603)/1350))),
    best:limit(o.best,0,86400),
    foot:f?{x:limit(f.x,-125,125),z:limit(f.z,-330000,25),h:limit(f.h,-40,60),
            yaw:limit(f.yaw,-7,7),moving:!!f.moving,eating:!!f.eating}:null
  });
}

async function room(db, o) {
  const now=Date.now(), cutoff=now-90000, {cmd}=o;
  const create=cmd==='create', join=cmd==='join', entering=create||join;
  const code=create?roomCode():String(o.code||'').toUpperCase();
  const key=entering?crypto.randomUUID():String(o.key||'');
  if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)||key.length!==36)return closed;
  const q=(sql,...params)=>db.prepare(sql).bind(...params);
  const work=[];
  if(entering){
    const name=String(o.name||'').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,15)||'Rider';
    const bike=Math.trunc(limit(o.bike,0,55)), kit=Math.trunc(limit(o.kit,0,127));
    if(create){
      work.push(q('DELETE FROM rides WHERE code IN (SELECT code FROM rides WHERE expires<=? LIMIT 64)',now),
        q('INSERT INTO rides(code,route,depart,expires) VALUES(?,?,?,?)',code,Math.trunc(limit(o.route,0,11)),limit(o.depart,0,24),now+28800000),
        q('INSERT INTO riders(code,seat,ticket,seen,name,bike,kit) VALUES(?,0,?,?,?,?,?)',code,key,now,name,bike,kit));
    }else{
      // D1 batches are atomic. Two simultaneous guests cannot reserve the same seat.
      work.push(q('DELETE FROM riders WHERE code=? AND seen<?',code,cutoff),
        q(`INSERT INTO riders(code,seat,ticket,seen,name,bike,kit)
           SELECT ?,slot,?,?,?,?,? FROM (SELECT 1 AS slot UNION ALL SELECT 2 UNION ALL SELECT 3)
           WHERE EXISTS(SELECT 1 FROM rides JOIN riders USING(code)
                         WHERE code=? AND started=0 AND expires>? AND seat=0)
           AND NOT EXISTS(SELECT 1 FROM riders WHERE code=? AND seat=slot)
           ORDER BY slot LIMIT 1`,code,key,now,name,bike,kit,code,now,code));
    }
  }else if(cmd==='leave'){
    await db.batch([
      q('DELETE FROM riders WHERE code=? AND ticket=?',code,key),
      q(`DELETE FROM rides WHERE code=? AND NOT EXISTS
         (SELECT 1 FROM riders WHERE code=? AND (started>0 OR seat=0) AND seen>=?)`,code,code,cutoff)
    ]);
    return {left:true};
  }else if(cmd==='sync'||cmd==='start'){
    if(cmd==='start')work.push(q(`UPDATE rides SET started=? WHERE code=? AND started=0 AND expires>?
      AND EXISTS(SELECT 1 FROM riders WHERE code=? AND seat=0 AND ticket=? AND seen>=?)
      AND EXISTS(SELECT 1 FROM riders WHERE code=? AND seat<>0 AND seen>=?)`,
      now+3800,code,now,code,key,cutoff,code,cutoff));
    if(o.d!==undefined&&cmd==='sync'){
      work.push(q(`UPDATE riders SET seen=?,pose=? WHERE code=? AND ticket=? AND seen>=?
                  AND EXISTS(SELECT 1 FROM rides WHERE code=? AND started>0 AND expires>?)`,
                  now,pose(o),code,key,cutoff,code,now));
    }else work.push(q('UPDATE riders SET seen=? WHERE code=? AND ticket=? AND seen>=?',now,code,key,cutoff));
  }else return {error:'Invalid request'};

  work.push(q(`SELECT route,depart,started,seat,name,bike,kit,seen,pose,ticket=? AS mine
    FROM rides JOIN riders USING(code) WHERE code=? AND expires>? AND seen>=? ORDER BY seat`,key,code,now,cutoff));
  const results=await db.batch(work), list=results[results.length-1].results;
  const me=list.find(r=>r.mine);
  if(!list.length || (!list[0].started && list[0].seat!==0))return closed;
  if(!me)return join?{error:list[0].started?'Ride already in progress':'Room is full (4/4)'}:closed;
  if(cmd==='start'&&(me.seat!==0||!me.started))return {error:'Only the host can start with at least two riders'};
  const players=list.map(({seat,name,bike,kit,seen,pose})=>({
    seat,name,bike,kit,seen,d:0,x:[-2.55,-.94,.914,2.551][seat],lean:0,time:0,v:0,done:false,
    ...(pose?JSON.parse(pose):{})
  }));
  return {code, ...(entering?{key}:{}), seat:me.seat,players,route:me.route,depart:me.depart,
    active:!!me.started,start:me.started,now:Date.now()};
}

export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname!=='/room'){
      if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
      if(env.ASSETS)return env.ASSETS.fetch(request);
      return new Response('Game unavailable',{status:404});
    }
    if(request.method!=='POST')return json({error:'Use POST'},405);
    const origin=request.headers.get('origin');
    if(origin && origin!==url.origin)return json({error:'Open the original game link'},403);
    if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Expected JSON'},415);
    if(Number(request.headers.get('content-length'))>4096)return json({error:'Request too large'},413);
    let data;
    try{
      const body=await request.text();
      if(body.length>4096)throw Error();
      data=JSON.parse(body);
      if(!data||typeof data.cmd!=='string')throw Error();
    }catch{return json({error:'Invalid request'},400)}
    try{return json(await room(env.DB,data))}
    catch{return json({error:'Server busy. Please retry.'},503)}
  }
};
