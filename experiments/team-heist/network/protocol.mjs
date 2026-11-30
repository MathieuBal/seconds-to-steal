
import * as E from './engine.mjs';
const VALID_CODE=/^[A-Z2-9]{10}$/;
const TOKEN=/^[a-f0-9]{64}$/;
const MAX_AGE=4*60*60*1000;
function newRoom({level,mode,limit,seed,token,ruleset=8},now){
 if(!(Number.isInteger(ruleset)&&ruleset>=8&&ruleset<=41)||!Object.hasOwn(E.LEVELS,level)||!['B','BC'].includes(mode)||!Number.isInteger(limit)||limit<2||limit>4||!Number.isInteger(seed)||seed<0||seed>0xffffffff||!TOKEN.test(token))throw Error('Configuration invalide');
 return {ruleset,level,mode,limit,seed,phase:'lobby',players:[{token,last:0,request:null}],game:null,decks:[],clock:null,locks:[],revisions:[],finished:null,created:now,expires:now+MAX_AGE};
}
function playerIndex(room,token){return TOKEN.test(token||'')?room.players.findIndex(p=>p.token===token):-1;}
function join(room,token,now){
 if(now>=room.expires||room.phase!=='lobby'||room.players.length>=room.limit||!TOKEN.test(token)||playerIndex(room,token)>=0)throw Error('Salon indisponible');
 return {...room,players:[...room.players,{token,last:0,request:null}]};
}
function leave(room,i,now){
 if(i<0||i>=room.players.length||now>=room.expires||room.phase!=='lobby')throw Error('Départ impossible');
 return {...room,players:room.players.filter((_,j)=>j!==i)};
}
function snapshot(room,i,version,now){
 if(i<0||i>=room.players.length)throw Error('Accès refusé');
 const phase=room.phase==='playing'&&E.remaining(room.clock,now)<=0?'lost':room.phase;
 const deck=room.decks[i]?E.tickDeck(room.decks[i],now):null;
 // Hand is private. Never send other players' tokens or decks.
 return {version,serverNow:now,ruleset:room.ruleset??8,phase,level:room.level,mode:room.mode,limit:room.limit,seed:phase==='lobby'?null:room.seed,players:room.players.length,you:i,game:room.game,deck,clock:room.clock,...(E.hasCrew(room.ruleset)?{signals:(room.signals||[]).filter(p=>p.until>now&&p.revision===(room.revisions[p.actor]??0)&&!room.game?.actors[p.actor]?.escaped)}:{}),finished:room.finished,locks:room.locks.map(t=>Math.max(0,t-now)),revisions:room.revisions??room.locks.map(()=>0),next:room.players[i].last+1,lastRequest:room.players[i].request,expires:room.expires};
}
function reduce(room,i,command,now){
 const fail=message=>({ok:false,room,message});
 if(i<0||i>=room.players.length||now>=room.expires)return fail('Accès refusé');
 const player=room.players[i];
 if(command.seq===player.last&&command.request===player.request)return {ok:true,room,duplicate:true,message:'Action déjà traitée.'};
 if(!Number.isSafeInteger(command.seq)||command.seq!==player.last+1||typeof command.request!=='string'||!/^[a-f0-9]{32}$/.test(command.request))return fail('Commande périmée.');
 const accepted=(next,message)=>{const players=next.players.map((p,j)=>j===i?{...p,last:command.seq,request:command.request}:p);return {ok:true,room:{...next,players},message};};
 if(command.kind==='start'){
  if(i!==0||room.phase!=='lobby'||room.players.length!==room.limit)return fail('Il faut que tous les joueurs soient présents.');
  const p=E.generate(room.seed,room.level,room.limit,room.ruleset??8),game=E.start(p),decks=room.players.map((_,j)=>E.rescue(p,game,(E.hasCrew(room.ruleset)?E.makeCrewDeck((room.seed^Math.imul(j+1,2654435761))>>>0,room.ruleset,room.limit,j):E.makeDeck((room.seed^Math.imul(j+1,2654435761))>>>0,room.ruleset??8)),now));
  return accepted({...room,phase:'playing',game,decks,clock:{total:p.seconds*1000,deadline:now+p.seconds*1000,flips:0},locks:p.starts.map(()=>0),revisions:p.starts.map(()=>0)},'Partie lancée.');
 }
 if(room.phase!=='playing'||E.remaining(room.clock,now)<=0)return fail('Partie terminée.');
 const plan=E.generate(room.seed,room.level,room.limit,room.ruleset??8),deck=E.rescue(plan,room.game,E.tickDeck(room.decks[i],now),now);
 if(command.kind==='signal'){
  if(!E.hasCrew(room.ruleset)||!Number.isInteger(command.actor)||command.actor<0||command.actor>=room.limit||!E.BASE.includes(command.action))return fail('Appel invalide.');
  const revision=room.revisions[command.actor]??0;if(command.expectedRevision!==revision)return fail('Ce voleur a changé de position.');
  if(!E.actionAllowed(plan,room.game,command.actor,command.action,room.clock,now).ok)return fail('Action impossible ici.');
  const target=Array.from({length:room.limit},(_,j)=>j).filter(j=>j!==i&&(command.action==='interact'||E.crewProfile(room.limit,j,room.ruleset).dirs.includes(command.action)));
  if(!target.length)return fail('Cette direction relève de ton deck.');
  const old=room.signals||[];if(old.some(p=>p.from===i&&p.sent+1500>now))return fail('Attends avant un nouvel appel.');
  const signal={from:i,target,actor:command.actor,action:command.action,revision,sent:now,until:now+7000};
  return accepted({...room,signals:[...old.filter(p=>p.from!==i&&p.until>now),signal]},'Appel envoyé.');
 }
 if(command.kind==='exchange'){
  if(!Number.isInteger(command.slot)||deck.hand[command.slot]!==command.card)return fail('Main modifiée.');
  const d=E.exchange(deck,command.slot,command.action,now);if(d===deck)return fail('Échange impossible.');
  const decks=room.decks.slice();decks[i]=E.rescue(plan,room.game,d,now);
  const clock={...room.clock,deadline:room.clock.deadline-1000};
  return accepted({...room,decks,clock,phase:E.remaining(clock,now)<=0?'lost':'playing'},'Carte échangée.');
 }
 if(command.kind!=='play'||!Number.isInteger(command.actor)||command.actor<0||command.actor>=room.limit||!Number.isInteger(command.slot)||typeof command.action!=='string')return fail('Commande invalide.');
 const revisions=(room.revisions??room.locks.map(()=>0)).slice();
 if(command.expectedRevision!==undefined&&command.expectedRevision!==revisions[command.actor])return fail('Ce voleur a changé de position. Choisis à nouveau sa direction.');
 if(room.locks[command.actor]>now)return fail('Ce voleur est déjà en mouvement.');
 if(deck.hand[command.slot]!==command.card||!E.TYPES[command.card]?.actions.includes(command.action))return fail('Carte indisponible.');
 const action=E.actionAllowed(plan,room.game,command.actor,command.action,room.clock,now);if(!action.ok)return fail(action.message);
 const decks=room.decks.slice();decks[i]=E.playCard(deck,command.slot,command.action,now,room.mode);
 for(let j=0;j<decks.length;j++)decks[j]=E.rescue(plan,action.state,E.tickDeck(decks[j],now),now);
 const clock=E.clockAction(room.clock,now,action.flips?.length||0,action.timeBonus||0),locks=room.locks.slice();locks[command.actor]=now+(action.kind==='move'?(/[2J]$/.test(command.action)?620:410):650);
 if(action.kind==='concordance'){for(let j=0;j<revisions.length;j++){revisions[j]++;locks[j]=Math.max(locks[j],now+650);}}else revisions[command.actor]++;
 const won=action.state.won,phase=won?'won':E.remaining(clock,now)<=0?'lost':'playing';
 return accepted({...room,game:action.state,decks,clock,locks,revisions,phase,finished:won?E.remaining(clock,now):null},action.message);
}
export {VALID_CODE,TOKEN,newRoom,join,leave,playerIndex,snapshot,reduce};
