import {TYPES, playCard} from './engine-v15.mjs';
import {makeWorkshopDeck} from './deck-workshop.mjs';
import {RELAY, RELAY_ADVANCE, relayTarget} from './heist-trial.mjs';

export const DUO_CONTRACT = Object.freeze({count:2, ruleset:13, name:'Les Autels Jumeaux'});
export const DUO_PROFILES = Object.freeze([
  Object.freeze({name:'Éclaireur', cards:Object.freeze(['RUN','RUN','PICK','RESERVE'])}),
  Object.freeze({name:'Acrobate', cards:Object.freeze(['VAULT','VAULT','PICK','RESERVE'])}),
]);

export function makeContractDeck(seed,seat) {
  const {ruleset}=DUO_CONTRACT;
  TYPES.RELAY=RELAY;
  const deck=makeWorkshopDeck((seed^Math.imul(seat,0x243f6a88))>>>0,ruleset,DUO_PROFILES[seat].cards);
  // One special becomes Relais; the flexible movement card stays in the deck.
  const draw=deck.draw.slice();
  draw[draw.indexOf('RESERVE')]=deck.hand[2];
  return {...deck,hand:[deck.hand[0],deck.hand[1],'RELAY',deck.hand[3],deck.hand[4]],draw};
}

export function relayPreview(ally, now) {
  const target=ally.cooling[relayTarget(ally,now)];
  if (!target) return null;
  return {name:TYPES[target.type].name, returns:target.until-now<=RELAY_ADVANCE};
}

export function playContractRelay(source, ally, slot, now) {
  const i=relayTarget(ally,now);
  if (source===ally || source.hand[slot]!=='RELAY' || i<0) return null;
  const target=ally.cooling[i], preview=relayPreview(ally,now);
  const next=playCard(source,slot,'relay',now,'BC');
  const cooling=ally.cooling.slice();
  if (!preview.returns) {
    cooling[i]={...target,until:target.until-RELAY_ADVANCE};
    return {source:next,ally:{...ally,cooling},...preview};
  }
  cooling.splice(i,1);
  // Put the displaced card on top, not into the discard. Preserve all 24 cards.
  const hand=ally.hand.slice(), draw=ally.draw.slice();
  if(hand.length===5) {
    let slot=hand.length-1;while(slot>=0&&(TYPES[hand[slot]].cooldown||hand[slot]==='I'))slot--;
    if(slot<0)slot=hand.length-1;
    draw.push(hand[slot]);hand[slot]=target.type;
  } else hand.push(target.type);
  return {source:next,ally:{...ally,hand,draw,cooling},...preview};
}
