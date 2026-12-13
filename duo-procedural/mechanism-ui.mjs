export const CUES=Object.freeze({
 rune:'#d9b4ff', lever:'#d9b4ff', time:'#8de1ef', altar:'#efc777',
 occupied:'#6ddac0', done:'#71888a'
});
const key=(x,z)=>x+','+z;
const runeName=i=>String.fromCharCode(65+(i%26));
export function runeLetter(plan,link){
 const i=plan.objects.filter(o=>o.type==='rune').findIndex(o=>o.link===link);
 return i<0?'':runeName(i);
}
export function localMechanisms(E,plan,game,active){
 const a=game.actors[active],room=plan.cells.get(key(a?.x,a?.z)),marks=[];
 if(room===undefined||a.escaped)return {marks,tip:''};
 const local=plan.objects.filter(o=>o.room===room),runes=plan.objects.filter(o=>o.type==='rune');
 const visible=new Set(game.seen);
 const mark=(kind,o,text,state='')=>marks.push({id:kind+':'+o.id,kind,x:o.x,z:o.z,text,state});
 const holder=o=>o&&game.actors.find(v=>!v.escaped&&v.x===o.x&&v.z===o.z);
 const near=o=>Math.abs(a.x-o.x)+Math.abs(a.z-o.z);
 const plate=local.filter(o=>o.type==='plate'&&!game.usedPlates.includes(o.id)).sort((x,y)=>near(x)-near(y))[0];
 if(plate)mark('time',plate,'Sablier · marche dessus');
 const mechanisms=[];
 for(const o of local){
  if((o.type!=='rune'&&o.type!=='lever')||game.unlocked.includes(o.link))continue;
  const rune=runes.find(r=>r.link===o.link),lever=plan.objects.find(r=>r.type==='lever'&&r.link===o.link),held=holder(rune),letter=runeLetter(plan,o.link);
  if(o.type==='rune'){
   mark('rune',o,'Rune '+letter+(held?' · V'+(held.id+1):' · reste dessus'),held?'held':'');
   const tip=held?'V'+(held.id+1)+' tient la rune. Avec un autre voleur, approche le levier '+letter+' et joue Manipulation.':
    'Fais monter un voleur sur la rune '+letter+' et laisse-le dessus. Avec un autre, '+(lever&&visible.has(lever.room)?'active le levier '+letter+'.':'cherche le levier '+letter+'.');
   mechanisms.push({tip,rank:near(o)});
  }else{
   mark('lever',o,'Levier'+(letter?' '+letter:'')+(rune&&!held?' · rune nécessaire':' · Manipulation'));
   const tip=rune?(held?'V'+(held.id+1)+' tient la rune. Place un autre voleur près du levier '+letter+' et joue Manipulation.':
    (visible.has(rune.room)?'Place d’abord un voleur sur la rune '+letter+'.':'Trouve d’abord la rune '+letter+'.')+' Garde-le dessus pendant qu’un autre active le levier.'):
    'Place un voleur près du levier et joue Manipulation pour ouvrir le passage secret.';
   mechanisms.push({tip,rank:near(o)});
  }
 }
 const ritual=E.hasConcordance(plan.ruleset)&&!E.ready(game)?E.concordance(plan,game):null;
 if(ritual){
  for(const [i,p] of ritual.positions.entries()){
   const o=plan.objects[p.object];if(o.room!==room)continue;
   mark('altar',o,'Autel '+(i+1)+(p.actor===null?' · place un voleur à côté':' · V'+(p.actor+1)),p.actor===null?'':'held');
  }
  if(marks.some(x=>x.kind==='altar'))mechanisms.push({rank:0,tip:ritual.complete?
   'Tous les autels sont occupés. Avec un des voleurs en place, joue Manipulation.':
   'Place un voleur différent près de chaque autel, sur un repère doré. Quand ils sont tous en place, joue Manipulation. ('+ritual.occupied+'/'+plan.count+')'});
 }
 mechanisms.sort((x,y)=>x.rank-y.rank);
 const tip=mechanisms[0]?.tip||(plate?'Marche sur la dalle bleue pour retourner le sablier. Elle ne sert qu’une fois et peut te faire perdre du temps si tu la prends trop tôt.':'');
 return {marks,tip};
}
