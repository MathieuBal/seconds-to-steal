import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import * as P from './protocol.mjs';
let checks=0,won=0,commands=0;
const check=(x,m)=>{assert.ok(x,m);checks++;};
for(let n=2;n<=4;n++)for(let i=0;i<12;i++){
 const seed=Math.imul(i+1,2654435761)>>>0,level=['initiation','facile','normal'][i%3],plan=E.generate(seed,level,n),tokens=Array.from({length:n},(_,j)=>(j+1).toString(16).repeat(64));
 let now=10000,room=P.newRoom({level,mode:'BC',limit:n,seed,token:tokens[0]},now),serial=0;
 function cmd(j,kind,extra={}){const command={kind,seq:room.players[j].last+1,request:(++serial).toString(16).padStart(32,'0'),...extra};return {r:P.reduce(room,j,command,now),command};}
 check(!cmd(0,'start').r.ok,'not full');
 for(let j=1;j<n;j++)room=P.join(room,tokens[j],now);
 check(!cmd(1,'start').r.ok,'host only');const start=cmd(0,'start');check(start.r.ok,'start');room=start.r.room;
 const duplicate=P.reduce(room,0,start.command,now);check(duplicate.duplicate&&duplicate.room===room,'idempotence');
 for(let j=0;j<n;j++){const s=P.snapshot(room,j,1,now);check(s.you===j&&s.deck===room.decks[j]&&!Object.hasOwn(s,'decks')&&!JSON.stringify(s).includes(tokens[(j+1)%n]),'private state');}
 function play(j,id,action){now+=1000;let d=P.snapshot(room,j,1,now).deck,slot=d.hand.findIndex(t=>E.TYPES[t].actions.includes(action));if(slot<0){const e=cmd(j,'exchange',{slot:0,card:d.hand[0],action});check(e.r.ok,'exchange');room=e.r.room;d=P.snapshot(room,j,1,now).deck;slot=d.hand.findIndex(t=>E.TYPES[t].actions.includes(action));}
 const p=cmd(j,'play',{actor:id,slot,card:d.hand[slot],action});check(p.r.ok,'play '+p.r.message);room=p.r.room;commands++;check(P.reduce(room,j,p.command,now).duplicate,'retry');}
 function route(id,target,adj){const a=room.game.actors[id],q=[[a.x,a.z,[]]],seen=new Set([E.key(a.x,a.z)]);for(let k=0;k<q.length;k++){const [x,z,path]=q[k];if(Math.abs(x-target.x)+Math.abs(z-target.z)===(adj?1:0)&&(!adj||plan.cells.get(E.key(x,z))===target.room))return path;for(const [act,[dx,dz]] of Object.entries(E.DIR)){const nx=x+dx,nz=z+dz,k=E.key(nx,nz);if(plan.objects.some(o=>o.type==='plate'&&o.x===nx&&o.z===nz))continue;if(!seen.has(k)&&E.walkable(plan,room.game,id,x,z,nx,nz)){seen.add(k);q.push([nx,nz,[...path,act]]);}}}return null;}
 for(let k=0;k<n;k++){let choices=[];for(const a of room.game.actors.filter(a=>a.artifact===null))for(const o of plan.artifacts.filter(o=>!room.game.taken.includes(o.id))){const path=route(a.id,o,true);if(path)choices.push({id:a.id,path});}choices.sort((a,b)=>a.path.length-b.path.length);check(choices.length,'route');const c=choices[0];for(const a of c.path)play(commands%n,c.id,a);play(commands%n,c.id,'interact');}
 check(E.ready(room.game),'ready');for(let k=0;k<n;k++){const choices=room.game.actors.filter(a=>!a.escaped).map(a=>({id:a.id,path:route(a.id,plan.exit,false)})).filter(a=>a.path).sort((a,b)=>a.path.length-b.path.length);check(choices.length,'exit route');const c=choices[0];for(const a of c.path)play(commands%n,c.id,a);play(commands%n,c.id,'interact');check(room.game.won===(k===n-1),'all escape');}check(room.phase==='won','win');won++;
}
console.log({won,commands,checks});
