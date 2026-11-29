import * as P from './protocol.mjs';
const origin='https://mathieubal.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type, apikey','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const url=Deno.env.get('SUPABASE_URL')!;
const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
async function db(path:string,method='GET',data?:unknown){
 const r=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json',Prefer:'return=representation'},body:data===undefined?undefined:JSON.stringify(data)});
 if(!r.ok)throw Error('storage');return await r.json();
}
function code(){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ23456789',a=crypto.getRandomValues(new Uint8Array(10));return Array.from(a,x=>alphabet[x%alphabet.length]).join('');}
async function hash(token:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,'0')).join('');}
Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({error:'Méthode refusée'},405);
 try{
  const raw=await req.text();if(raw.length>4096)return reply({error:'Requête trop grande'},413);
  let body;try{body=JSON.parse(raw)}catch{return reply({error:'JSON invalide'},400);}
  if(!body||!P.TOKEN.test(body.token||''))return reply({error:'Session invalide'},403);
  const token=await hash(body.token),now=Date.now();
  if(body.kind==='create'){
   let room;try{room=P.newRoom({level:body.level,mode:body.mode,limit:body.limit,seed:crypto.getRandomValues(new Uint32Array(1))[0],token},now)}catch{return reply({error:'Configuration invalide'},400);}
   const c=code();const ok=await db('rpc/sts_v08_admit','POST',{p_code:c,p_payload:room,p_expiry:new Date(room.expires).toISOString()});
   if(!ok)return reply({error:'Capacité des salons atteinte. Réessaie plus tard.'},429);
   return reply({code:c,snapshot:P.snapshot(room,0,0,Date.now())});
  }
  const c=String(body.code||'').toUpperCase();if(!P.VALID_CODE.test(c))return reply({error:'Code invalide'},400);
  const filter='sts_v08_rooms?code=eq.'+c;
  for(let attempt=0;attempt<5;attempt++){
   const rows=await db(filter+'&select=payload,version');const row=rows[0];
   if(!row||Date.now()>=row.payload.expires)return reply({error:'Salon introuvable ou expiré'},404);
   const room=row.payload,i=P.playerIndex(room,token),version=Number(row.version),t=Date.now();
   if(body.kind==='poll'){if(i<0)return reply({error:'Accès refusé'},403);return reply({code:c,snapshot:P.snapshot(room,i,version,t)});}
   let next,j=i,message='';
   if(body.kind==='join'){
    if(i>=0)return reply({code:c,snapshot:P.snapshot(room,i,version,t)});
    try{next=P.join(room,token,t);j=next.players.length-1}catch{return reply({error:'Salon complet ou déjà lancé'},409);}
   }else{
    if(i<0)return reply({error:'Accès refusé'},403);
    if(!['start','play','exchange'].includes(body.kind))return reply({error:'Commande inconnue'},400);
    const result=P.reduce(room,i,body,t);if(!result.ok)return reply({error:result.message,code:c,snapshot:P.snapshot(room,i,version,t)},409);
    if(result.duplicate)return reply({code:c,snapshot:P.snapshot(room,i,version,t),message:result.message});
    next=result.room;message=result.message;
   }
   const updated=await db(filter+'&version=eq.'+version,'PATCH',{payload:next,version:version+1});
   if(updated.length===1)return reply({code:c,snapshot:P.snapshot(next,j,version+1,Date.now()),message});
  }
  return reply({error:'Actions simultanées, réessaie.'},409);
 }catch(e){console.error('STS backend failure',e instanceof Error?e.message:'unknown');return reply({error:'Serveur indisponible'},503);}
});