import {hasMirrors, makeDeck} from './engine-v15.mjs';

export const DEFAULT_BUILD = Object.freeze(['RUN', 'VAULT', 'PICK', 'RESERVE']);
export const SPECIALS = Object.freeze({
  RUN: 'Avance de deux cases si le passage est libre.',
  VAULT: 'Franchis un meuble et atterris derrière.',
  PICK: 'Ouvre une serrure ordinaire sans dépenser de clé.',
  RESERVE: 'Convertis un trésor en douze secondes.',
  REFLECT: 'Traverse deux miroirs découverts et reliés.',
});
export const availableSpecials = ruleset =>
  hasMirrors(ruleset) ? Object.keys(SPECIALS) : [...DEFAULT_BUILD];

export function validBuild(cards, ruleset) {
  const available = availableSpecials(ruleset);
  return Array.isArray(cards) && cards.length === 4 &&
    Array.from(cards).every(card => available.includes(card) &&
      cards.filter(other => other === card).length <= 2);
}

export function readBuild(encoded, ruleset) {
  if (typeof encoded !== 'string') return null;
  const cards = encoded.split('.');
  return validBuild(cards, ruleset) ? cards : null;
}

// Reuse the common twenty cards and the battle-tested play/exchange pipeline.
// Reserve one selected special in the opening hand; shuffle the other three
// into the seeded, already shuffled common draw pile.
export function makeWorkshopDeck(seed, ruleset, cards) {
  if (!validBuild(cards, ruleset)) throw new RangeError('Configuration du deck invalide');
  const deck = makeDeck(seed, ruleset);
  deck.hand = [...deck.hand.filter(type => !Object.hasOwn(SPECIALS, type)), cards[0]];
  deck.draw = deck.draw.filter(type => !Object.hasOwn(SPECIALS, type));
  let state = (seed ^ 0x7f4a7c15) >>> 0;
  for (const card of cards.slice(1)) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    deck.draw.splice(state % (deck.draw.length + 1), 0, card);
  }
  return deck;
}
