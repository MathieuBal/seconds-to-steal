
const DIR={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
const LEVELS={initiation:{tiles:6,chests:2,plates:2,locks:1},facile:{tiles:10,chests:3,plates:3,locks:2},normal:{tiles:16,chests:4,plates:4,locks:3},difficile:{tiles:24,chests:6,plates:5,locks:5},expert:{tiles:32,chests:8,plates:6,locks:7}};
const THEMES=['library','alchemy','bedroom','vault','observatory'];
const key=(x,z)=>x+','+z, edge=(a,b)=>[a,b].sort().join('|');
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const hasCrew=ruleset=>Number.isInteger(ruleset)&&ruleset>=26&&ruleset<=41;
const geometryRules=ruleset=>hasCrew(ruleset)?ruleset-16:ruleset;
const hasMirrors=ruleset=>geometryRules(ruleset)>=18&&geometryRules(ruleset)<=25;
const baseRules=ruleset=>hasMirrors(ruleset)?geometryRules(ruleset)-8:geometryRules(ruleset);
const hasConcordance=ruleset=>[11,13,15,17].includes(baseRules(ruleset));
const hasDistributedExits=ruleset=>[12,13,16,17].includes(baseRules(ruleset));
const hasDependencies=ruleset=>baseRules(ruleset)>=14&&baseRules(ruleset)<=17;
function generate(seed,level='facile',count=2,ruleset=8){
 if(!Object.hasOwn(LEVELS,level)||!Number.isInteger(count)||count<1||count>4)throw Error('Configuration invalide');
 const cfg=LEVELS[level],r=rng(seed),rooms=[],roomMap=new Map(),links=[],cells=new Map(),objects=[],blocked=new Set(),occupied=new Set();
 function add(x,z,parent){const id=rooms.length,room={id,x,z,theme:id===0?'library':THEMES[Math.floor(r()*THEMES.length)]};rooms.push(room);roomMap.set(key(x,z),id);if(parent!==null)links.push({a:parent,b:id,locked:false});return id;}
 add(0,0,null);add(1,0,0);add(1,1,1);add(0,1,2);add(2,0,1);add(2,1,4);
 while(rooms.length<cfg.tiles){
 const frontier=[];for(const room of rooms)for(const [dx,dz] of Object.values(DIR)){const x=room.x+dx,z=room.z+dz;if(!roomMap.has(key(x,z)))frontier.push({x,z,parent:room.id,neighbors:Object.values(DIR).filter(([a,b])=>roomMap.has(key(x+a,z+b))).length});}
 const compact=frontier.filter(f=>f.neighbors>=2),pool=compact.length&&r()<.72?compact:frontier;const f=pool[Math.floor(r()*pool.length)];add(f.x,f.z,f.parent);
 }
 const extra=[];for(const room of rooms)for(const [dx,dz] of [[1,0],[0,1]]){const b=roomMap.get(key(room.x+dx,room.z+dz));if(b!==undefined&&!links.some(l=>edge(l.a,l.b)===edge(room.id,b)))extra.push({a:room.id,b,locked:false});}
 const extras=shuffle(extra,r);const lockBudget=Math.min(cfg.locks,cfg.chests-(ruleset>=9?1:0),Math.max(0,extras.length-1));extras.forEach((l,i)=>{l.locked=i<lockBudget;if(ruleset>=10&&i===lockBudget)l.secret=true;links.push(l);});
 // At least one free loop when possible; additional locks never sever the spanning tree.
 const portals=new Map();for(const l of links){const a=rooms[l.a],b=rooms[l.b],dx=b.x-a.x,dz=b.z-a.z;
 const x=a.x*5+2+dx*2,z=a.z*5+2+dz*2; l.id=edge(l.a,l.b);l.from={x,z};l.to={x:x+dx,z:z+dz};portals.set(edge(key(x,z),key(x+dx,z+dz)),l);}
 for(const room of rooms)for(let z=0;z<5;z++)for(let x=0;x<5;x++)cells.set(key(room.x*5+x,room.z*5+z),room.id);
 const starts=[[1,2],[2,1],[3,2],[2,3]].slice(0,count).map(([x,z])=>({x,z}));
 for(const p of starts)occupied.add(key(p.x,p.z));
 const targets=shuffle(rooms.slice(1).map(a=>a.id),r),exitRoom=targets.pop(),artifactRooms=targets.splice(0,count);
 function place(roomId,type,solid,extra={}){
 const room=rooms[roomId],spots=shuffle([[1,1],[3,1],[1,3],[3,3],[0,0],[4,0],[0,4],[4,4]],r);
 // Corners are not used for interaction targets: every interactable has an inner neighbor.
 for(const [lx,lz] of spots){if(type!=='furniture'&&(lx===0||lx===4||lz===0||lz===4))continue;
 const x=room.x*5+lx,z=room.z*5+lz,k=key(x,z);if(occupied.has(k)||!cells.has(k))continue;
 const o={id:objects.length,room:roomId,type,x,z,solid,...extra};objects.push(o);occupied.add(k);if(solid)blocked.add(k);return o;}
 return null;
 }
 const exit=place(exitRoom,'exit',false);const artifacts=artifactRooms.map(id=>place(id,'artifact',true));
 const order=shuffle(rooms.map(a=>a.id),r);
 for(let i=0;i<cfg.chests;i++){const room=order[i%order.length];if(!place(room,'chest',true,{loot:i<lockBudget?'key':'gold'}))throw Error('Coffre non placé');}
 for(let i=0;i<cfg.plates;i++){const room=order[(i+cfg.chests)%order.length];if(!place(room,'plate',false))throw Error('Dalle non placée');}
 if(ruleset>=10){
 const secret=links.find(l=>l.secret);
 if(secret){
  const candidates=[secret.a,secret.b,...rooms.map(a=>a.id)].filter((id,i,a)=>id!==0&&a.indexOf(id)===i);
  const placeControl=(type)=>{for(const id of candidates){const o=place(id,type,false,{link:secret.id});if(o)return o;}throw Error('Mécanisme non placé');};
  const lever=placeControl('lever');secret.control=lever.id;
  if(count>1){const rune=placeControl('rune');secret.rune=rune.id;lever.rune=rune.id;}
 }
 // Empty modules can become narrow cross-shaped corridors; all four portal axes stay walkable.
 const empty=shuffle(rooms.filter(a=>a.id!==0&&!objects.some(o=>o.room===a.id)).map(a=>a.id),r);
 const halls=new Set(empty.slice(0,Math.max(1,Math.floor(cfg.tiles/5))));
 for(const room of rooms){
  if(halls.has(room.id)){
   room.layout='corridor';
   for(let z=0;z<5;z++)for(let x=0;x<5;x++)if(x!==2&&z!==2)cells.delete(key(room.x*5+x,room.z*5+z));
   continue;
  }
  room.layout=room.id===0?'hall':r()<.65?'alcoves':'hall';
  if(room.layout==='alcoves'){
   const corners=shuffle([[0,0],[4,0],[0,4],[4,4]],r).slice(0,2);
   for(const [x,z] of corners)cells.delete(key(room.x*5+x,room.z*5+z));
  }
  for(let i=0;i<(room.layout==='hall'?1:2);i++)place(room.id,'furniture',true,{variant:i});
 }
}else for(const room of rooms){for(let i=0;i<2;i++)place(room.id,'furniture',true,{variant:i});}
 // Additional exits do not alter original geometry, props, or resources.
 let exits;
 if(hasDistributedExits(ruleset)){
  exit.actor=0;exits=[exit];const used=new Set([exit.room]),altarRooms=new Set(artifactRooms);
  for(let actor=1;actor<count;actor++){
   const candidates=rooms.filter(room=>room.id!==0&&!used.has(room.id)&&room.layout!=='corridor').sort((a,b)=>{
    const score=room=>Math.min(...exits.map(o=>Math.abs(room.x-rooms[o.room].x)+Math.abs(room.z-rooms[o.room].z)))*2+(altarRooms.has(room.id)?0:1);
    return score(b)-score(a)||a.id-b.id;
   });
   let placed=null;
   for(const room of candidates){
    // Prefer existing empty diagonal spots; the centre is always clear of authored props.
    for(const [lx,lz] of [[1,1],[3,3],[1,3],[3,1],[2,2]]){
     const x=room.x*5+lx,z=room.z*5+lz,k=key(x,z);
     if(!cells.has(k)||occupied.has(k)||blocked.has(k))continue;
     placed={id:objects.length,room:room.id,type:'exit',x,z,solid:false,actor};
     objects.push(placed);occupied.add(k);used.add(room.id);exits.push(placed);break;
    }
    if(placed)break;
   }
   if(!placed)throw Error('Issue individuelle non placée');
  }
 }
 // Nested security zones: every crossing is sealed, including hidden shortcuts.
 // Distances use only the originally free connected graph, so each stage is reachable without optional locks.
 let seals;
 if(hasDependencies(ruleset)){
  const depth=new Map([[0,0]]),queue=[0];
  for(let i=0;i<queue.length;i++){const a=queue[i];for(const l of links){if(l.locked||l.secret)continue;const b=l.a===a?l.b:l.b===a?l.a:null;if(b!==null&&!depth.has(b)){depth.set(b,depth.get(a)+1);queue.push(b);}}}
  const far=Math.max(...artifacts.concat(exits||[exit]).map(o=>depth.get(o.room)));
  const budgets=cfg.tiles>=16&&far>=3?2:1;
  seals=[];let previous=0;
  const candidate=(lo,hi)=>{
   const pool=rooms.filter(a=>depth.get(a.id)>=lo&&depth.get(a.id)<hi&&a.layout!=='corridor').sort((a,b)=>depth.get(b.id)-depth.get(a.id)||a.id-b.id);
   for(const room of pool)for(const [lx,lz] of [[1,1],[3,3],[1,3],[3,1]]){
    const x=room.x*5+lx,z=room.z*5+lz,k=key(x,z);
    if(cells.has(k)&&!occupied.has(k)&&!blocked.has(k))return {room:room.id,x,z,k};
   }
   return null;
  };
  for(let i=0;i<budgets;i++){
   const preferred=Math.max(previous+1,Math.ceil(far*(i+1)/(budgets+1)));
   const options=Array.from({length:far-previous},(_,j)=>previous+1+j).sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred)||a-b);
   let threshold=null,spot=null;
   for(const t of options){if(i===0&&budgets===2&&t===far)continue;const c=candidate(previous,t);if(c){threshold=t;spot=c;break;}}
   if(!spot){if(i===0)throw Error('Sceau non placé');break;}
   const id='seal:'+String(i+1),chest={id:objects.length,room:spot.room,type:'chest',x:spot.x,z:spot.z,solid:true,loot:'seal',seal:id};
   objects.push(chest);occupied.add(spot.k);blocked.add(spot.k);
   const gates=links.filter(l=>(depth.get(l.a)<threshold)!==(depth.get(l.b)<threshold));
   // An optional shortcut may cross several nested boundaries. Every crossed seal must be open.
   for(const l of gates){(l.seals??=[]).push(id);if(!l.secret)l.locked=true;}
   seals.push({id,chest:chest.id,threshold,links:gates.map(l=>l.id)});previous=threshold;
  }
 }
 const mirrors=[];
 if(hasMirrors(ruleset)){
  const candidates=[];for(const room of rooms){if(room.id===0||room.layout==='corridor')continue;for(const [lx,lz] of [[1,1],[3,3],[1,3],[3,1],[2,2]]){const x=room.x*5+lx,z=room.z*5+lz,k=key(x,z);if(cells.has(k)&&!occupied.has(k)&&!blocked.has(k)){candidates.push({room:room.id,x,z,k});break;}}}
  for(let i=0;i<(cfg.tiles>=16?2:1);i++){let best=null;for(const a of candidates)for(const b of candidates){if(a.room===b.room)continue;const dist=distance(rooms[a.room],rooms[b.room]);if(!best||dist>best.dist)best={a,b,dist};}if(!best)break;
   const pair=[best.a,best.b].map((p,j)=>({id:objects.length+j,room:p.room,x:p.x,z:p.z,type:'mirror',solid:false,pair:i+1,partner:objects.length+1-j}));for(const o of pair){objects.push(o);occupied.add(key(o.x,o.z));}mirrors.push(pair.map(o=>o.id));for(const p of [best.a,best.b])candidates.splice(candidates.indexOf(p),1);
  }if(!mirrors.length)throw Error('Miroirs non placés');
 }
 return {seed:seed>>>0,level,count,ruleset,rooms,links,portals,cells,objects,blocked,starts,exit,artifacts,...(hasMirrors(ruleset)?{mirrors}:{}),...(exits?{exits}:{}),...(seals?{seals}:{}),seconds:Math.max(180,150+cfg.tiles*12+(count-1)*55)};
}
function start(plan){return {actors:plan.starts.map((p,id)=>({...p,id,artifact:null,escaped:false})),seen:[0],taken:[],usedPlates:[],opened:[],unlocked:[],keys:0,gold:0,won:false};}
// Concordance: one distinct thief per altar, at a cardinal adjacent tile in the same room.
function concordance(plan,s){
 const positions=plan.artifacts.map(o=>({object:o.id,actor:s.actors.find(a=>!a.escaped&&a.artifact===null&&distance(a,o)===1&&plan.cells.get(key(a.x,a.z))===o.room)?.id??null}));
 return {positions,occupied:positions.filter(p=>p.actor!==null).length,complete:positions.every(p=>p.actor!==null)&&new Set(positions.map(p=>p.actor)).size===plan.count};
}
function ready(s){return s.actors.every(a=>a.artifact!==null);}
function walkable(plan,s,id,x,z,nx,nz){
 if(Math.abs(nx-x)+Math.abs(nz-z)!==1||!plan.cells.has(key(nx,nz))||plan.blocked.has(key(nx,nz)))return false;
 if(s.actors.some(a=>a.id!==id&&!a.escaped&&a.x===nx&&a.z===nz))return false;
 const a=plan.cells.get(key(x,z)),b=plan.cells.get(key(nx,nz));if(a===b)return true;
 const l=plan.portals.get(edge(key(x,z),key(nx,nz)));return !!l&&(!l.seals||l.seals.every(k=>s.unlocked.includes(k)))&&(!(l.locked||l.secret)||s.unlocked.includes(l.id));
}
// A mirror can shorten only a route already open in the physical graph.
function mirrorRouteOpen(plan,s,from,to){
 const seen=new Set([from]),q=[from];
 for(let i=0;i<q.length;i++){const a=q[i];if(a===to)return true;for(const l of plan.links){if((l.locked||l.secret)&&!s.unlocked.includes(l.id)||l.seals?.some(k=>!s.unlocked.includes(k)))continue;const b=l.a===a?l.b:l.b===a?l.a:null;if(b!==null&&!seen.has(b)){seen.add(b);q.push(b);}}}return false;
}
function act(plan,s,id,action){
 const reject=message=>({ok:false,state:s,message});const a=s.actors[id];if(!a||a.escaped||s.won)return reject('Voleur indisponible.');
 const clone=()=>({...s,actors:s.actors.map(a=>({...a})),seen:s.seen.slice(),taken:s.taken.slice(),usedPlates:s.usedPlates.slice(),opened:s.opened.slice(),unlocked:s.unlocked.slice()});
 if(action==='reflect'){
  if(!hasMirrors(plan.ruleset))return reject('Les miroirs ne font pas partie de ce contrat.');
  if(ready(s))return reject('Les miroirs sont éteints depuis le vol des artefacts.');
  const from=plan.objects.find(o=>o.type==='mirror'&&o.x===a.x&&o.z===a.z);
  if(!from)return reject('Place le voleur sur un miroir.');
  const to=plan.objects[from.partner];
  if(!s.seen.includes(from.room)||!s.seen.includes(to.room))return reject('Le miroir jumeau doit être découvert.');
  if(!mirrorRouteOpen(plan,s,from.room,to.room))return reject('Un passage verrouillé sépare les miroirs.');
  if(s.actors.some(v=>!v.escaped&&v.id!==id&&v.x===to.x&&v.z===to.z))return reject('Le miroir d’arrivée est occupé.');
  const next=clone();Object.assign(next.actors[id],{x:to.x,z:to.z});return {ok:true,state:next,kind:'mirror',object:to.id,from:from.id,message:'Traversée du miroir '+from.pair+' !'};
 }
 if(/^[NESW]2?$/.test(action)){
 const [dx,dz]=DIR[action[0]],n=action.length===2?2:1,next=clone(),actor=next.actors[id],flips=[];
 for(let i=0;i<n;i++){const nx=actor.x+dx,nz=actor.z+dz;if(!walkable(plan,next,id,actor.x,actor.z,nx,nz))return reject('Passage bloqué.');
 actor.x=nx;actor.z=nz;const room=plan.cells.get(key(nx,nz));if(!next.seen.includes(room))next.seen.push(room);
 const plate=plan.objects.find(o=>o.type==='plate'&&o.x===nx&&o.z===nz&&!next.usedPlates.includes(o.id));if(plate){next.usedPlates.push(plate.id);flips.push(plate.id);}}
 return {ok:true,state:next,kind:'move',flips,message:flips.length?'Sablier retourné !':next.seen.length>s.seen.length?'Nouvelle tuile découverte.':n===2?'Course · 2 cases':'Déplacement · 1 case'};
 }
 if(plan.ruleset>=9&&/^[NESW]J$/.test(action)){
 const [dx,dz]=DIR[action[0]],mx=a.x+dx,mz=a.z+dz,nx=a.x+2*dx,nz=a.z+2*dz,room=plan.cells.get(key(a.x,a.z));
 const furniture=plan.objects.some(o=>o.type==='furniture'&&o.x===mx&&o.z===mz);
 if(!furniture||plan.cells.get(key(mx,mz))!==room||plan.cells.get(key(nx,nz))!==room||!walkable(plan,s,id,mx,mz,nx,nz)||s.actors.some(v=>!v.escaped&&v.x===mx&&v.z===mz))return reject('Il faut un meuble à franchir et une case libre derrière.');
 const next=clone(),actor=next.actors[id];actor.x=nx;actor.z=nz;const plate=plan.objects.find(o=>o.type==='plate'&&o.x===nx&&o.z===nz&&!next.usedPlates.includes(o.id));if(plate)next.usedPlates.push(plate.id);
 return {ok:true,state:next,kind:'move',vault:true,flips:plate?[plate.id]:[],message:plate?'Franchissement · sablier retourné !':'Franchissement de mobilier · 2 cases'};
 }
 if(plan.ruleset>=9&&action==='pick'){
 const lock=plan.links.find(l=>l.locked&&!l.seals&&!s.unlocked.includes(l.id)&&(distance(a,l.from)===0||distance(a,l.to)===0));
 if(!lock)return reject('Place le voleur devant une porte verrouillée.');
 const next=clone();next.unlocked.push(lock.id);return {ok:true,state:next,kind:'door',door:lock.id,message:'Serrure crochetée · clé économisée !'};
 }
 if(plan.ruleset>=9&&action==='reserve'){
 if(s.gold<1)return reject('Il faut un trésor pour gagner du temps.');
 const next=clone();next.gold--;return {ok:true,state:next,kind:'reserve',timeBonus:12000,message:'Sursis · trésor converti en temps'};
 }
 if(action!=='interact')return reject('Action inconnue.');
 const next=clone(),actor=next.actors[id],near=o=>distance(a,o)===1&&plan.cells.get(key(a.x,a.z))===o.room;
 const gate=hasDependencies(plan.ruleset)&&plan.links.find(l=>!l.secret&&l.seals?.some(k=>!s.unlocked.includes(k))&&(distance(a,l.from)===0||distance(a,l.to)===0));
 if(gate){const sealId=gate.seals.find(k=>!s.unlocked.includes(k)),seal=plan.seals.find(k=>k.id===sealId);if(!s.opened.includes(seal.chest))return reject('Sceau '+sealId.split(':')[1]+' : trouve son coffre runique.');next.unlocked.push(sealId);for(const l of plan.links)if(!l.secret&&l.seals?.includes(sealId)&&l.seals.every(k=>next.unlocked.includes(k))&&!next.unlocked.includes(l.id))next.unlocked.push(l.id);return {ok:true,state:next,kind:'door',door:gate.id,message:'Sceau '+sealId.split(':')[1]+' levé : zone accessible !'};}
 const exit=hasDistributedExits(plan.ruleset)?plan.exits.find(o=>o.x===a.x&&o.z===a.z):a.x===plan.exit.x&&a.z===plan.exit.z?plan.exit:null;
 if(exit&&(!hasDistributedExits(plan.ruleset)||exit.actor===id&&ready(s))){if(!ready(s))return reject('Tous les voleurs doivent porter un artefact.');actor.escaped=true;next.won=next.actors.every(a=>a.escaped);return {ok:true,state:next,kind:'escape',...(hasDistributedExits(plan.ruleset)?{object:exit.id}:{}),message:next.won?'Cambriolage réussi !':'Voleur évacué.'};}
 const artifact=plan.artifacts.find(o=>near(o)&&!s.taken.includes(o.id));
 if(artifact&&a.artifact===null&&hasConcordance(plan.ruleset)){const ritual=concordance(plan,s);if(!ritual.complete)return reject('Concordance : '+ritual.occupied+'/'+plan.count+' autels occupés. Positionne toute l’équipe.');for(const p of ritual.positions){next.actors[p.actor].artifact=p.object;next.taken.push(p.object);}return {ok:true,state:next,kind:'concordance',object:artifact.id,message:'Concordance accomplie ! Tous les artefacts sont récupérés.'};}
 if(artifact&&a.artifact===null){actor.artifact=artifact.id;next.taken.push(artifact.id);return {ok:true,state:next,kind:'artifact',object:artifact.id,message:ready(next)?'Tous les artefacts récupérés : la fuite est ouverte !':'Artefact récupéré.'};}
 const chest=plan.objects.find(o=>o.type==='chest'&&near(o)&&!s.opened.includes(o.id));
 if(chest){next.opened.push(chest.id);if(chest.loot==='seal')return {ok:true,state:next,kind:'chest',object:chest.id,message:'Clé runique '+chest.seal.split(':')[1]+' récupérée !'};if(chest.loot==='key')next.keys++;else next.gold++;return {ok:true,state:next,kind:'chest',object:chest.id,message:chest.loot==='key'?'Clé trouvée !':'Trésor trouvé !'};}
 const lever=plan.ruleset>=10&&plan.objects.find(o=>o.type==='lever'&&(near(o)||distance(a,o)===0)&&!s.unlocked.includes(o.link));
 if(lever){const link=plan.links.find(l=>l.id===lever.link);if(link?.seals?.some(k=>!s.unlocked.includes(k)))return reject('Le passage secret est protégé par un sceau runique.');const rune=lever.rune===undefined?null:plan.objects[lever.rune];if(rune&&!s.actors.some(v=>v.id!==id&&!v.escaped&&v.x===rune.x&&v.z===rune.z))return reject('Un autre voleur doit tenir la rune du passage secret.');next.unlocked.push(lever.link);return {ok:true,state:next,kind:'secret',door:lever.link,object:lever.id,message:'Passage secret ouvert définitivement !'};}
 const lock=plan.links.find(l=>l.locked&&!l.seals&&!s.unlocked.includes(l.id)&&(distance(a,l.from)===0||distance(a,l.to)===0));
 if(lock){if(!s.keys)return reject('Il faut une clé.');next.keys--;next.unlocked.push(lock.id);return {ok:true,state:next,kind:'door',door:lock.id,message:'Raccourci déverrouillé !'};}
 if(exit&&hasDistributedExits(plan.ruleset))return reject(exit.actor!==id?'Cette issue est réservée au voleur V'+(exit.actor+1)+'.':'Tous les voleurs doivent porter un artefact.');
 return reject('Aucun objet utilisable à proximité.');
}
const BASE=['N','E','S','W','interact'];
const TYPES={NE:{actions:['N','E'],name:'Progression'},SW:{actions:['S','W'],name:'Repli'},NW:{actions:['N','W'],name:'Contour'},SE:{actions:['S','E'],name:'Traverse'},NS:{actions:['N','S'],name:'Verticale'},EW:{actions:['E','W'],name:'Horizontale'},ANY:{actions:['N','E','S','W'],name:'Mobilité'},I:{actions:['interact'],name:'Manipulation'},RUN:{actions:['N2','E2','S2','W2'],name:'Sprint',cooldown:5000},VAULT:{actions:['NJ','EJ','SJ','WJ'],name:'Acrobatie',cooldown:7000},PICK:{actions:['pick'],name:'Crochetage',cooldown:8000},RESERVE:{actions:['reserve'],name:'Sursis',cooldown:15000},REFLECT:{actions:['reflect'],name:'Reflet',cooldown:8000}};
// Directional responsibility belongs to the player's deck, never to a thief.
const CREW_DIRECTIONS={2:['NE','SW'],3:['NE','S','W'],4:['N','E','S','W']};
const DIR_NAMES={N:'Nord',E:'Est',S:'Sud',W:'Ouest'};
for(const d of Object.keys(DIR))TYPES['CAP_'+d]={actions:[d],name:'Cap '+DIR_NAMES[d].toLowerCase()};
for(const d of ['NE','SW','N','E','S','W'])for(const [type,suffix] of [['RUN','2'],['VAULT','J']])TYPES[type+'_'+d]={name:TYPES[type].name,cooldown:TYPES[type].cooldown,actions:[...d].map(a=>a+suffix)};
function crewProfile(count,index,ruleset,balanced=false){
 if(!hasCrew(ruleset)||!CREW_DIRECTIONS[count]||!Number.isInteger(index)||index<0||index>=count)throw Error('Équipage invalide');
 const dirs=CREW_DIRECTIONS[count][index],specials=[];
 if(index===0){specials.push('RUN_'+dirs);if(hasMirrors(ruleset))specials.push('REFLECT');}
 if(index===1)specials.push('VAULT_'+dirs);
 if(index===(balanced&&count===2?0:Math.min(2,count-1)))specials.push('PICK');
 if(index===count-1)specials.push('RESERVE');
 return {dirs:[...dirs],name:[...dirs].map(d=>DIR_NAMES[d]).join(' / '),specials};
}
function makeCrewDeck(seed,ruleset,count,index,balanced=false){
 const profile=crewProfile(count,index,ruleset,balanced),dirs=profile.dirs,primary=dirs.length===2?dirs.join(''):'CAP_'+dirs[0];
 const movement=dirs.length===2?[primary,'CAP_'+dirs[0],'CAP_'+dirs[1]]:[primary];
 const hand=[primary,primary,movement.at(-1),'I',profile.specials[0]||'I'];
 const composition={I:6};for(const t of profile.specials)composition[t]=2;
 const movementCount=24-6-2*profile.specials.length;
 for(let i=0;i<movementCount;i++){const t=movement[i%movement.length];composition[t]=(composition[t]||0)+1;}
 const pool=[];for(const [type,n] of Object.entries(composition)){const remain=n-hand.filter(t=>t===type).length;if(remain<0)throw Error('Composition invalide');for(let i=0;i<remain;i++)pool.push(type);}
 return {hand,draw:shuffle(pool,rng(seed^0x9e3779b9)),discard:[],cooling:[],serial:0,played:0,exchanges:0,rescues:0,seed};
}
function makeDeck(seed,ruleset=8){const hand=['NE','SW','ANY','I',hasMirrors(ruleset)?'REFLECT':'RUN'],pool=[];for(const [type,n] of Object.entries({NE:2,SW:2,NW:2,SE:2,NS:2,EW:2,ANY:4,I:4,RUN:ruleset>=9?3:4,...(ruleset>=9?{VAULT:2,PICK:2,RESERVE:1}:{}),...(hasMirrors(ruleset)?{REFLECT:2}:{})}))for(let i=0;i<n-(hand.includes(type)?1:0);i++)pool.push(type);return {hand,draw:shuffle(pool,rng(seed^0x9e3779b9)),discard:[],cooling:[],serial:0,played:0,exchanges:0,rescues:0,seed};}
function copyDeck(d){return {...d,hand:d.hand.slice(),draw:d.draw.slice(),discard:d.discard.slice(),cooling:d.cooling.map(x=>({...x}))};}
function replenish(d,now){const rest=[];for(const c of d.cooling){if(c.until<=now)d.draw.unshift(c.type);else rest.push(c);}d.cooling=rest;while(d.hand.length<5){if(!d.draw.length){d.draw=shuffle(d.discard,rng((d.seed+ ++d.serial)>>>0));d.discard=[];}if(!d.draw.length)break;d.hand.push(d.draw.pop());}return d;}
function tickDeck(d,now){if(!d.cooling.some(c=>c.until<=now))return d;return replenish(copyDeck(d),now);}
function playCard(d,i,action,now,mode='BC'){const t=d.hand[i];if(!TYPES[t]?.actions.includes(action))return d;const n=copyDeck(d);n.hand.splice(i,1);n.played++;if(mode==='BC'&&TYPES[t].cooldown)n.cooling.push({type:t,until:now+TYPES[t].cooldown});else n.discard.push(t);return replenish(n,now);}
function exchange(d,i,action,now,free=false){if(!Number.isInteger(i)||i<0||i>=d.hand.length||!BASE.includes(action))return d;
 const n=copyDeck(d);const pools=[n.draw,n.discard];for(const p of pools){const j=p.findIndex(t=>!TYPES[t].cooldown&&TYPES[t].actions.includes(action));if(j>=0){const t=p.splice(j,1)[0];n.discard.push(n.hand[i]);n.hand[i]=t;if(free)n.rescues++;else n.exchanges++;return n;}}return d;}
function rescue(plan,s,d,now){const legal=BASE.filter(a=>s.actors.some(v=>act(plan,s,v.id,a).ok));if(!legal.length||d.hand.some(t=>TYPES[t].actions.some(a=>legal.includes(a))))return d;
 for(const a of legal){const n=exchange(d,0,a,now,true);if(n!==d)return n;}return d;}
function actionAllowed(plan,state,id,action,clock=null,now=0){const r=act(plan,state,id,action);if(r.ok&&r.timeBonus&&clock&&remaining(clock,now)>=clock.total)return {...r,ok:false,state,message:'Sablier déjà plein.'};return r;}
function remaining(c,now){return c.deadline===null?c.total:Math.max(0,Math.min(c.total,c.deadline-now));}
function clockAction(c,now,flips=0,bonus=0){let n={...c,deadline:c.deadline??now+c.total};for(let i=0;i<flips;i++)n={...n,deadline:now+n.total-remaining(n,now),flips:n.flips+1};if(bonus>0)n={...n,deadline:now+Math.min(n.total,remaining(n,now)+bonus)};return n;}


// Only existing cards move between piles; unexpired specials never return early.
const HAND_EXCHANGE_MS=3000;
function handOptions(plan,state,d,clock,now){
 const found=new Map(),types=new Set([...d.hand,...d.draw,...d.discard,...d.cooling.filter(c=>c.until<=now).map(c=>c.type)]);
 const actors=state.actors.filter(a=>!a.escaped);
 const playable=type=>(TYPES[type]?.actions||[]).some(a=>{
  if(!found.has(a))found.set(a,actors.some(v=>actionAllowed(plan,state,v.id,a,clock,now).ok));
  return found.get(a);
 });
 const available=new Set([...types].filter(playable)),blocked=!d.hand.some(t=>available.has(t));
 return {available,blocked,cost:blocked?2000:4000,possible:d.hand.length>0&&available.size>0};
}
function redrawHand(d,options,now){
 if(!options.possible)return d;
 const n=copyDeck(d);
 // Draw from the rest of the deck before returning the discarded hand to circulation.
 const spent=n.hand;n.hand=[];replenish(n,now);n.discard.push(...spent);
 // With a nearly empty pile, fill the remaining slots without duplicating cards.
 if(n.hand.length<5)replenish(n,now);
 // Prevent consecutive dead hands whenever a playable card exists in these piles.
 if(!n.hand.some(t=>options.available.has(t))){
  for(const pile of [n.draw,n.discard]){
   const j=pile.findIndex(t=>options.available.has(t));if(j<0)continue;
   const candidate=pile.splice(j,1)[0],replaced=n.hand.pop();
   if(replaced!==undefined)n.discard.push(replaced);
   n.hand.push(candidate);break;
  }
 }
 if(n.hand.length===d.hand.length&&n.hand.every((t,i)=>t===d.hand[i]))return d;
 n.redraws=(d.redraws??0)+1;
 return n;
}

export {HAND_EXCHANGE_MS,handOptions,redrawHand,DIR,LEVELS,THEMES,key,edge,distance,generate,start,ready,walkable,act,TYPES,BASE,makeDeck,tickDeck,playCard,exchange,rescue,remaining,clockAction,actionAllowed,concordance,hasConcordance,hasDistributedExits,hasDependencies,hasMirrors,mirrorRouteOpen,hasCrew,crewProfile,makeCrewDeck};
