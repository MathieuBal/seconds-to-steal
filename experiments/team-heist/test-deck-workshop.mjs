import assert from 'node:assert/strict';
import * as E from './engine-v15.mjs';
import {DEFAULT_BUILD, SPECIALS, availableSpecials, makeWorkshopDeck, readBuild, validBuild} from './deck-workshop.mjs';

const allCards = d => [...d.hand, ...d.draw, ...d.discard, ...d.cooling.map(c => c.type)].sort();
const multiset = cards => cards.reduce((m, key) => (m[key] = (m[key] ?? 0) + 1, m), {});
const baseline = {NE:2, SW:2, NW:2, SE:2, NS:2, EW:2, ANY:4, I:4};
assert.equal(readBuild(null, 10), null);
assert.equal(readBuild('RUN.VAULT.PICK.REFLECT', 10), null);
assert.equal(readBuild('RUN.RUN.RUN.VAULT', 10), null);
assert.equal(readBuild('RUN.RUN.RUN.VAULT.X', 10), null);
assert.equal(validBuild(new Array(4), 10), false);
assert.throws(() => makeWorkshopDeck(0, 10, ['REFLECT', ...DEFAULT_BUILD.slice(1)]), RangeError);
assert.ok(validBuild(['REFLECT', 'REFLECT', 'RUN', 'VAULT'], 18));

let profiles = 0, cycles = 0, solved = 0;
for (let rules = 10; rules <= 25; rules++) {
  for (const first of availableSpecials(rules)) {
    const build = [first, ...DEFAULT_BUILD.slice(1)];
    for (let seed of [0, 1, 123, 0xffffffff]) {
      let d = makeWorkshopDeck(seed, rules, build);
      const initial = allCards(d), legacy = E.makeDeck(seed, rules);
      const specials = initial.filter(x => Object.hasOwn(SPECIALS,x));
      assert.equal(initial.length, 24);
      assert.equal(d.hand.length, 5);
      assert.equal(d.hand[4], first);
      assert.deepEqual(initial.filter(x => !Object.hasOwn(SPECIALS,x)).reduce((acc,t)=>(acc[t]=(acc[t]??0)+1,acc),{}), baseline);
      assert.deepEqual(multiset(specials), multiset(build));
      assert.deepEqual(d, makeWorkshopDeck(seed, rules, build));
      assert.deepEqual(E.makeDeck(seed, rules), legacy);
      for (let i=0; i<36; i++) {
        const now = i * 1200;
        d = E.tickDeck(d, now);
        const j = i % d.hand.length, t = d.hand[j];
        d = i % 4 === 3 ? E.exchange(d, j, E.BASE[i % E.BASE.length], now) :
          E.playCard(d, j, E.TYPES[t].actions[0], now);
        assert.deepEqual(allCards(d), initial);
        assert.equal(d.hand.length, 5);
        cycles++;
      }
      profiles++;
    }
  }
}

for (let seed = 0; seed < 24; seed++) {
  const plan = E.generate(seed, 'initiation', 1, 10);
  let game = E.start(plan);
  let deck = makeWorkshopDeck(seed, 10, ['RUN','RUN','VAULT','VAULT']);
  let now = 0;
  const initial = allCards(deck);
  function play(action) {
    now += 500;
    deck = E.tickDeck(deck, now);
    let slot = deck.hand.findIndex(t => E.TYPES[t].actions.includes(action));
    if (slot < 0) {
      deck = E.exchange(deck, 0, action, now);
      slot = deck.hand.findIndex(t => E.TYPES[t].actions.includes(action));
    }
    assert.ok(slot >= 0);
    const result = E.act(plan, game, 0, action);
    assert.ok(result.ok, result.message);
    game = result.state;
    deck = E.rescue(plan,game,E.playCard(deck,slot,action,now),now);
    assert.deepEqual(allCards(deck), initial);
  }
  function route(target, adjacent) {
    const {x,z} = game.actors[0];
    const q = [[x,z,[]]], seen = new Set([E.key(x,z)]);
    for (let i=0;i<q.length;i++) {
      const [x,z,steps] = q[i];
      if (E.distance({x,z}, target) === Number(adjacent) &&
        (!adjacent || plan.cells.get(E.key(x,z)) === target.room)) return steps;
      for (const [direction,[dx,dz]] of Object.entries(E.DIR)) {
        const nx=x+dx, nz=z+dz, key=E.key(nx,nz);
        if (!seen.has(key) && E.walkable(plan,game,0,x,z,nx,nz)) {
          seen.add(key); q.push([nx,nz,[...steps,direction]]);
        }
      }
    }
    assert.fail('Aucun trajet');
  }
  for(const a of route(plan.artifacts[0],true)) play(a);
  play('interact');
  for(const a of route(plan.exit,false)) play(a);
  play('interact');
  assert.equal(game.won,true);
  solved++;
}

console.log({profiles, cycles, solved});
