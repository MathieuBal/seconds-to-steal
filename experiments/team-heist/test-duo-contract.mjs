import assert from 'node:assert/strict';
import * as E from './engine-v15.mjs';
import {DUO_CONTRACT, makeContractDeck, playContractRelay, relayPreview} from './duo-contract.mjs';
const {count,ruleset}=DUO_CONTRACT;
const seed=15,level='initiation';
const plan=E.generate(seed,level,count,ruleset);
assert.equal(plan.exits.length,2);
assert.notEqual(plan.exits[0].room,plan.exits[1].room);
assert.equal(plan.artifacts.length,2);
const total=d=>d.hand.length+d.draw.length+d.discard.length+d.cooling.length;
for(const seat of [0,1]){
 const ours=makeContractDeck(seed,seat),their=makeContractDeck(seed,1-seat);
 const type=seat?'RUN':'VAULT',action=E.TYPES[type].actions[0],slot=ours.hand.indexOf('RELAY');
 assert.deepEqual(makeContractDeck(seed,seat),ours);
 assert.ok(slot>=0);
 assert.equal(ours.hand.length,5);
 assert.equal(total(ours),24);
 assert.ok(E.BASE.every(a=>[...ours.hand,...ours.draw].some(t=>E.TYPES[t].actions.includes(a))));
 assert.equal(playContractRelay(ours,their,slot,0),null);
 assert.equal(playContractRelay(ours,ours,slot,0),null);
 let cooling=E.playCard(their,their.hand.indexOf(type),action,10);
 const before=JSON.stringify(cooling);
 const now=type==='VAULT'?2010:10;
 assert.equal(relayPreview(cooling,now).returns,true);
 const r=playContractRelay(ours,cooling,slot,now);
 assert.equal(r.name,E.TYPES[type].name);
 assert.ok(r.returns);
 assert.ok(r.ally.hand.includes(type));
 assert.equal(r.ally.hand.length,5);
 assert.equal(r.source.played,1);
 assert.equal(r.source.cooling[0].type,'RELAY');
 assert.equal(total(r.ally),24);
 assert.equal(total(r.source),24);
 assert.equal(JSON.stringify(cooling),before);
 assert.equal(playContractRelay(r.source,r.ally,slot,now),null);
 if(type==='VAULT'){
  const reduced=playContractRelay(ours,cooling,slot,11);
  assert.equal(reduced.returns,false);
  assert.equal(reduced.ally.cooling[0].until,2010);
  assert.equal(reduced.ally.hand.includes(type),false);
  assert.equal(playContractRelay(ours,cooling,slot,7010),null);
 }
}
console.log('Deux decks déterministes, 24 cartes, relais dans les deux sens, réduction, retour en main et refus.');

// Validate the map, not just the seed. Both altars and both exits must be
// reachable without needing any optional locked shortcut.
for(const difficulty of Object.keys(E.LEVELS)){
 const layouts=new Set(),positions=new Set();
 for(let i=0;i<96;i++){
  const n=Math.imul(i+1,0x9e3779b9)>>>0;
  const p=E.generate(n,difficulty,count,ruleset),s=E.start(p);
  assert.deepEqual(E.generate(n,difficulty,count,ruleset),p);
  layouts.add(JSON.stringify(p.rooms.map(r=>[r.x,r.z,r.layout])));
  positions.add(JSON.stringify([...p.artifacts,...p.exits].map(o=>[o.x,o.z])));
  const clean={...s,actors:[]};
  const seen=new Set(),queue=[[s.actors[0].x,s.actors[0].z]];
  for(let j=0;j<queue.length;j++){
   const [x,z]=queue[j];if(seen.has(E.key(x,z)))continue;seen.add(E.key(x,z));
   for(const [dx,dz] of Object.values(E.DIR))if(E.walkable(p,clean,0,x,z,x+dx,z+dz))queue.push([x+dx,z+dz]);
  }
  for(const a of s.actors)assert.ok(seen.has(E.key(a.x,a.z)));
  for(const e of p.exits)assert.ok(seen.has(E.key(e.x,e.z)));
  for(const a of p.artifacts)assert.ok(Object.values(E.DIR).some(([dx,dz])=>p.cells.get(E.key(a.x+dx,a.z+dz))===a.room&&seen.has(E.key(a.x+dx,a.z+dz))));
 }
 assert.ok(layouts.size>6);
 assert.ok(positions.size>40);
 console.log(difficulty+': 96 cartes, '+layouts.size+' distributions de salles, '+positions.size+' dispositions des objectifs.');
}
