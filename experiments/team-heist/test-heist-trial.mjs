import assert from 'node:assert/strict';
import * as E from './engine-v15.mjs';
import {DEFAULT_BUILD} from './deck-workshop.mjs';
import {TRIAL_SEED, cacheIds, cacheChoices, startCaches, discoverCache, replacementOptions, settleCache, trialDeck, relayTarget, playRelay, aimDirection} from './heist-trial.mjs';

const pile = d => [...d.hand,...d.draw,...d.discard,...d.cooling.map(t=>t.type)];
let plans=0, claims=0;
for(let seed=0;seed<36;seed++)for(let rule=10;rule<=25;rule++)for(let count of [1,2]){
 const plan=E.generate(seed,'initiation',count,rule),ids=cacheIds(plan);
 assert.equal(ids.length,2);
 assert.ok(ids.every(id=>['key','gold'].includes(plan.objects[id].loot)));
 let caches=startCaches(),deck=trialDeck(seed,rule,0,DEFAULT_BUILD);
 for(const id of ids){
  const unopened={opened:[]},opened={opened:[id]};
  assert.equal(discoverCache(caches,plan,unopened,id,0),caches);
  caches=discoverCache(caches,plan,opened,id,0);
  assert.equal(discoverCache(caches,plan,opened,id,0),caches);
  assert.equal(new Set(cacheChoices(plan,id)).size,3);
  assert.equal(settleCache(caches,deck,{id,seat:1}),null);
  const old=JSON.stringify(deck),common=pile(deck).filter(x=>!E.TYPES[x].cooldown).sort();
  const incoming=cacheChoices(plan,id).find(t=>replacementOptions(deck,t).length);
  assert.ok(incoming);
  const outgoing=replacementOptions(deck,incoming)[0];
  assert.equal(settleCache(caches,deck,{id,seat:0,incoming,outgoing:'I'}),null);
  const result=settleCache(caches,deck,{id,seat:0,incoming,outgoing});
  assert.equal(pile(result.deck).length,24);
  assert.deepEqual(pile(result.deck).filter(x=>!E.TYPES[x].cooldown).sort(),common);
  assert.equal(JSON.stringify(deck),old);
  assert.equal(settleCache(result.caches,result.deck,{id,seat:0}),null);
  assert.equal(discoverCache(result.caches,plan,opened,id,0),result.caches);
  ({caches,deck}=result);claims++;
 }
 assert.equal(caches.taken,2);
 plans++;
}

const plan=E.generate(TRIAL_SEED,'initiation',1,10),id=cacheIds(plan)[0];
const pending=discoverCache(startCaches(),plan,{opened:[id]},id,0);
const run=trialDeck(TRIAL_SEED,10,0,DEFAULT_BUILD);
const cooling=E.playCard(run,4,'N2',1000);
const target=cacheChoices(plan,id).find(t=>t!=='RUN');
const replaced=settleCache(pending,cooling,{id,seat:0,incoming:target,outgoing:'RUN'});
assert.deepEqual(replaced.deck.cooling,[{type:target,until:6000}]);
const skip=settleCache(pending,run,{id,seat:0});
assert.equal(skip.deck,run);assert.equal(skip.caches.taken,0);

const support=trialDeck(TRIAL_SEED,10,1,DEFAULT_BUILD);
for(const d of [run,support]) {
 assert.equal(pile(d).length,24);
 assert.ok(E.BASE.every(a=>d.hand.some(t=>E.TYPES[t].actions.includes(a))));
}
assert.equal(relayTarget(support,1000),-1);
assert.equal(playRelay(support,run,4,1100),null);
assert.equal(playRelay(support,support,4,1100),null);
const relay=playRelay(support,cooling,4,1100);
assert.deepEqual(relay.source.cooling,[{type:'RELAY',until:13100}]);
assert.equal(relay.ally.cooling.length,0);
assert.equal(pile(relay.ally).length,24);assert.equal(pile(relay.source).length,24);
assert.equal(relay.source.played,1);
assert.equal(playRelay(support,relay.source,4,1100),null);

const vectors={N:{x:0,y:-80},E:{x:80,y:0},S:{x:0,y:80},W:{x:-80,y:0}},origin={x:0,y:0};
assert.equal(aimDirection(origin,vectors,{x:40,y:-39},['N','E'],{touch:true,previous:'N'}),'N');
assert.equal(aimDirection(origin,vectors,{x:90,y:2},['N','E'],{touch:true,previous:'N'}),'E');
assert.equal(aimDirection(origin,vectors,{x:90,y:2},['N']),null);
assert.equal(aimDirection(origin,vectors,{x:8,y:4},['E'],{touch:true}),null);
assert.equal(aimDirection(origin,vectors,origin,['relay'],{touch:true}),'relay');
console.log({plans,claims,relay:'ok',touch:'ok'});
