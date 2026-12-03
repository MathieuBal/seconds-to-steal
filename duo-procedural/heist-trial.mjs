import {TYPES, playCard, tickDeck} from './engine-v15.mjs';
import {availableSpecials, makeWorkshopDeck, SPECIALS} from './deck-workshop.mjs';

export const TRIAL_SEED = 15;
export const RELAY = {name:'Relais', actions:['relay'], cooldown:12000};
export const RELAY_ADVANCE = 5000;
const ZONES = ['discard','draw','hand','cooling'];
const cardType = card => typeof card === 'string' ? card : card.type;

// Only existing ordinary chests get a cache; their original key/gold remains.
export function cacheIds(plan) {
  return plan.objects.filter(o => o.type === 'chest' && (o.loot === 'key' || o.loot === 'gold'))
    .slice(0, 2).map(o => o.id);
}
export function cacheChoices(plan, id) {
  if (!cacheIds(plan).includes(id)) return [];
  const cards = availableSpecials(plan.ruleset);
  let seed = (plan.seed ^ Math.imul(id + 1, 0x9e3779b9)) >>> 0;
  for (let i=cards.length-1;i>0;i--) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    const j = seed % (i+1);
    [cards[i],cards[j]] = [cards[j],cards[i]];
  }
  return cards.slice(0,3);
}

export function startCaches() {return {offers:[], resolved:[], taken:0};}
export function discoverCache(caches, plan, game, id, seat) {
  const choices = cacheChoices(plan,id);
  if (!choices.length || !game.opened.includes(id) ||
      caches.resolved.includes(id) || caches.offers.some(x=>x.id===id)) return caches;
  return {...caches, offers:[...caches.offers,{id, seat, choices}]};
}

// Prefer an unused copy. A card in recharge keeps the timestamp when replaced.
export function replacementOptions(deck, incoming) {
  if (!Object.hasOwn(SPECIALS,incoming)) return [];
  const pool = ZONES.flatMap(zone => deck[zone].map(cardType));
  if (pool.filter(t => t===incoming).length >= 2) return [];
  return [...new Set(pool.filter(t=>Object.hasOwn(SPECIALS,t)&&t!==incoming))];
}
export function settleCache(caches, deck, {id,seat,incoming=null,outgoing=null}) {
  const offer = caches.offers.find(x=>x.id===id && x.seat===seat);
  if (!offer) return null;
  let next = deck;
  if (incoming!==null) {
    if (!offer.choices.includes(incoming)||!replacementOptions(deck,incoming).includes(outgoing)) return null;
    const zone = ZONES.find(k=>deck[k].some(t=>cardType(t)===outgoing));
    const i = deck[zone].findIndex(x=>cardType(x)===outgoing);
    const cards = deck[zone].slice();
    cards[i] = zone==='cooling' ? {...cards[i],type:incoming} : incoming;
    next = {...deck,[zone]:cards};
  }
  return {deck:next,caches:{offers:caches.offers.filter(x=>x!==offer),
    resolved:[...caches.resolved,id],taken:caches.taken+Number(incoming!==null)}};
}

export function trialDeck(seed, ruleset, seat, cards) {
  const mix = seat===1 ? ['RUN','VAULT','PICK','RESERVE'] : cards;
  if (seat===1) TYPES.RELAY = RELAY;
  const deck = makeWorkshopDeck((seed^Math.imul(seat,0x243f6a88))>>>0,ruleset,mix);
  return seat===1 ? {...deck,hand:[...deck.hand.slice(0,4),'RELAY']} : deck;
}

export function relayTarget(deck,now) {
  return deck.cooling.reduce((best,c,i) => c.type!=='RELAY' && c.until>now &&
    (best<0||deck.cooling[best].until>c.until) ? i : best,-1);
}
export function playRelay(source, ally, slot, now) {
  const i = relayTarget(ally,now);
  if (source===ally || source.hand[slot]!=='RELAY' || i<0) return null;
  const next = playCard(source,slot,'relay',now,'BC');
  if (next===source) return null;
  const cooling=ally.cooling.slice();
  const target=cooling[i];
  cooling[i]={...target,until:Math.max(now,target.until-RELAY_ADVANCE)};
  return {source:next, ally:tickDeck({...ally,cooling},now), target:TYPES[target.type].name};
}

// Small angular hysteresis stops touch jitter from alternating adjacent arrows.
// Resolve against all projected directions before checking the card's allowed moves.
export function aimDirection(origin,vectors,point,actions,{touch=false,previous=null}={}) {
  if (actions.length===1 && /^[a-z]+$/.test(actions[0])) return actions[0];
  const dx=point.x-origin.x,dy=point.y-origin.y,length=Math.hypot(dx,dy);
  if (length<(touch ? (previous?16:21) : 24)) return null;
  const scores=Object.entries(vectors).map(([dir,v])=>{
    const magnitude=Math.hypot(v.x,v.y);
    return [dir,magnitude?(dx*v.x+dy*v.y)/(length*magnitude):-Infinity];
  }).sort((a,b)=>b[1]-a[1]);
  if (!scores.length||!Number.isFinite(scores[0][1])) return null;
  let [dir,score]=scores[0];
  const prev=scores.find(([d])=>d===previous?.[0]);
  if(touch&&prev&&score-prev[1]<.075) dir=prev[0];
  return actions.find(a=>a[0]===dir)||null;
}
