// v0.16: pure presentation helpers. Only discovered objects are exposed.
const SYMBOLS={artifact:'◆',chest:'▣',plate:'◷',lever:'✦',rune:'◇',exit:'↪'};
const LABELS={artifact:'Artefact',chest:'Coffre',plate:'Dalle temporelle',lever:'Levier secret',rune:'Rune de coopération',exit:'Sortie'};
function handReadiness(E,plan,game,deck,active,clock,now){
 const cache=new Map();
 return deck.hand.map(type=>{
  const actions=E.TYPES[type]?.actions||[];
  const legal=actions.filter(action=>{if(!cache.has(action))cache.set(action,E.actionAllowed(plan,game,active,action,clock,now));return cache.get(action).ok;});
  return {type,legal,total:actions.length,ready:legal.length>0,reason:legal.length?'':(cache.get(actions[0])?.message||'Action indisponible')};
 });
}
function discoveredObjects(plan,game){
 const seen=new Set(game.seen),taken=new Set(game.taken),opened=new Set(game.opened),used=new Set(game.usedPlates),unlocked=new Set(game.unlocked);
 return plan.objects.filter(o=>seen.has(o.room)&&SYMBOLS[o.type]&&!(o.type==='artifact'&&taken.has(o.id))&&!(o.type==='chest'&&opened.has(o.id))&&!(o.type==='plate'&&used.has(o.id))&&!(['lever','rune'].includes(o.type)&&unlocked.has(o.link))).map(o=>({id:o.id,type:o.type,x:o.x,z:o.z,room:o.room,symbol:SYMBOLS[o.type],label:LABELS[o.type]}));
}
function cooldownInfo(deck,now,types){return deck.cooling.map(c=>({type:c.type,name:types[c.type]?.name||c.type,seconds:Math.max(0,Math.ceil((c.until-now)/1000))})).sort((a,b)=>a.seconds-b.seconds||a.name.localeCompare(b.name));}
function interactionTarget(plan,result,action,actor){
 if(!result?.ok)return null;
 if(result.object!==undefined){const o=plan.objects[result.object];if(o)return {x:o.x,z:o.z,label:LABELS[o.type]||'Objet'};}
 if(result.door!==undefined){const link=plan.links.find(l=>l.id===result.door);if(link)return {x:(link.from.x+link.to.x)/2,z:(link.from.z+link.to.z)/2,label:link.secret?'Passage secret':'Porte'};}
 if(result.kind==='escape')return {x:plan.exit.x,z:plan.exit.z,label:'Sortie'};
 if(action==='reserve')return null;
 return null;
}
export {SYMBOLS,LABELS,handReadiness,discoveredObjects,cooldownInfo,interactionTarget};
