// Draw feedback from confirmed public board changes. The deck, moves and clock
// remain controlled by the engine (and the server in a shared room).
const near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z)<=1;
export const CUE_DURATION=Object.freeze({chest:620,door:470,secret:510,artifact:650,escape:530});
export function actionCues(plan,previous,next,{beforeRevision=[],revision=[],hint=null}={}){
 const cues=[];
 const seen=new Set(next.seen),opened=new Set(previous.opened),taken=new Set(previous.taken),unlocked=new Set(previous.unlocked);
 const sameSquare=(a,b)=>a.x===b.x&&a.z===b.z;
 const actorFor=(test,kind,ref)=>{
  if(hint?.kind===kind&&hint.ref===ref)return hint.actor;
  const candidates=next.actors.filter(a=>{
   const old=previous.actors[a.id];return old&&!old.escaped&&!a.escaped&&sameSquare(a,old)&&revision[a.id]>beforeRevision[a.id]&&test(a);
  });
  return candidates.length===1?candidates[0].id:null;
 };
 for(const id of next.opened){
  const o=plan.objects[id];if(opened.has(id)||o?.type!=='chest'||!seen.has(o.room))continue;
  const actor=actorFor(a=>near(a,o)&&plan.cells.get(a.x+','+a.z)===o.room,'chest',id);
  cues.push({kind:'chest',ref:id,actor,x:o.x,z:o.z,style:o.loot});
 }
 for(const id of next.taken){
  const o=plan.objects[id];if(taken.has(id)||o?.type!=='artifact'||!seen.has(o.room))continue;
  const carrier=next.actors.find(a=>!a.escaped&&a.artifact===id&&previous.actors[a.id]?.artifact!==id);
  cues.push({kind:'artifact',ref:id,actor:carrier?.id??null,x:o.x,z:o.z,style:next.taken.length-previous.taken.length>1?'concordance':'gold'});
 }
 for(const l of plan.links){
  if(unlocked.has(l.id)||!next.unlocked.includes(l.id)||(!seen.has(l.a)&&!seen.has(l.b)))continue;
  const kind=l.secret?'secret':'door';
  const o=l.secret?plan.objects.find(o=>o.type==='lever'&&o.link===l.id):null;
  const actor=actorFor(a=>o?near(a,o)&&plan.cells.get(a.x+','+a.z)===o.room:near(a,l.from)||near(a,l.to),kind,l.id);
  cues.push({kind,ref:l.id,actor,x:(l.from.x+l.to.x)/2,z:(l.from.z+l.to.z)/2,lever:o?.id??null});
 }
 for(const a of next.actors){
  if(!a.escaped||previous.actors[a.id]?.escaped)continue;
  const exit=plan.exits?.[a.id]??plan.exit;
  cues.push({kind:'escape',ref:a.id,actor:a.id,x:exit.x,z:exit.z});
 }
 return cues;
}
const sat=n=>Math.min(1,Math.max(0,n));
const smooth=n=>{n=sat(n);return n*n*(3-2*n);};
export function actionBeat(kind,t,out={}){
 const u=sat(t),reach=smooth(u/.30)*(1-smooth((u-.56)/.44));
 out.reach=reach;
 out.open=smooth((u-.30)/.54);
 if(kind==='chest')out.open+=.044*Math.sin(Math.PI*sat((u-.73)/.27))**2;
 out.travel=smooth((u-(kind==='artifact'?.32:.12))/(kind==='artifact'?.60:.80));
 out.ring=smooth((u-.06)/.94);
 out.air=Math.sin(Math.PI*out.travel);
 out.spark=Math.max(0,Math.sin(Math.PI*sat((u-.06)/.94)));
 if(kind==='escape')out.travel=smooth(u);
 return out;
}

// All poses use the same planted feet. Values are relative to the pose at rest,
// and come back to zero before the next action. No action authorization here.
export function actionBody(kind,t,out={}){
 const u=sat(t),approach=smooth(u/.29),release=1-smooth((u-.59)/.41);
 const reach=approach*release,contact=smooth((u-.27)/.19)*release;
 const collect=kind==='artifact'?smooth((u-.48)/.25)*release:0;
 const chest=kind==='chest',lever=kind==='secret';
 out.weight=reach;
 out.yaw=smooth(u/.30);
 const pull=smooth((u-.39)/.22)*release;
 out.twist=(chest?-.08:-.21)*reach+.17*pull;
 out.swing=.13*contact-.24*pull;
 out.drop=(chest?.173:lever?.079:.046)*reach-.029*pull;
 out.shift=(chest?.052:.045)*reach;
 out.lean=(chest?.45:lever?.28:.21)*reach-.13*pull;
 out.roll=(chest?-.015:.040)*reach;
 out.head=(chest?.145:.065)*reach-.09*collect;
 out.right=-((chest?1.05:lever?1.00:kind==='artifact'?1.16:.92)*reach+.18*contact+.25*pull)+.23*collect;
 out.left=-((chest?.38:kind==='artifact'?.64:.20)*reach)+.13*collect;
 out.elbowR=.31*reach+.28*contact+.29*collect;
 out.elbowL=.27*reach+.16*contact+.23*collect;
 out.cape=.097*reach+.085*pull;
 return out;
}
