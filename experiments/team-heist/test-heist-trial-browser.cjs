const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

(async () => {
 const E = await import('./engine-v15.mjs');
 const W = await import('./heist-trial.mjs');
 const b = await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,
  proxy:process.env.STS_TEST_PROXY?{server:process.env.STS_TEST_PROXY}:undefined,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-certificate-errors'],
 });
 try {
  const p = await b.newPage({...devices['iPhone 13'], reducedMotion:'reduce', ignoreHTTPSErrors:true});
  if (process.env.THREE_FIXTURE) await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
    route=>route.fulfill({path:process.env.THREE_FIXTURE,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  const cdp=await p.context().newCDPSession(p);
  const base=process.env.STS_URL || 'http://127.0.0.1:8765/';
  const hand=p.locator('#hand .card');
  async function ready(){await p.locator('#exchange:enabled').waitFor();}
  async function start(kind){
   await p.goto(base);
   await p.locator(kind==='duo'?'#trialDuo':'#trialSolo').tap();
   await p.waitForURL(new RegExp('trial='+kind));
   await p.locator('#stage canvas').waitFor();
   await ready();
  }
  async function touch(type,point){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  }
  async function drag(type,action,cancel=false) {
   const box=await p.locator('#hand .card[data-type="'+type+'"]').first().boundingBox();
   assert.ok(box);
   await touch('touchStart',{x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)});
   const plot=action?p.locator('#aim path[data-move="'+action+'"]'):p.locator('#aim circle').first();
   await plot.waitFor({state:'attached'});
   const point=await plot.evaluate((el,isMove)=>{
    if(!isMove)return {x:Math.round(Number(el.getAttribute('cx'))),y:Math.round(Number(el.getAttribute('cy'))-22)};
    const pt=el.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
    return {x:Math.round(pt[2]),y:Math.round(pt[3])};
   },!!action);
   await touch('touchMove',point);
   if(action)await p.locator('#aim [data-landing="yes"]').waitFor({state:'attached',timeout:4500});
   await touch(cancel?'touchCancel':'touchEnd');
   await p.locator('.dragGhost').waitFor({state:'detached'});
   await ready();
  }

  await start('solo');
  const plan=E.generate(W.TRIAL_SEED,'initiation',1,10);
  let game=E.start(plan);
  let nMoves=0;
  const keys={N:'ArrowUp',E:'ArrowRight',S:'ArrowDown',W:'ArrowLeft',interact:'e'};
  function route(target,adjacent){
   const {x,z}=game.actors[0], queue=[[x,z,[]]], seen=new Set([E.key(x,z)]);
   for(let i=0;i<queue.length;i++){
    const [x,z,path]=queue[i];
    if(E.distance({x,z},target)===Number(adjacent)&&(!adjacent||plan.cells.get(E.key(x,z))===target.room))return path;
    for(const [a,[dx,dz]] of Object.entries(E.DIR)){
     const nx=x+dx,nz=z+dz,k=E.key(nx,nz);
     if(!seen.has(k)&&!plan.objects.some(o=>o.type==='plate'&&o.x===nx&&o.z===nz)&&E.walkable(plan,game,0,x,z,nx,nz)){
      seen.add(k);queue.push([nx,nz,[...path,a]]);
     }
    }
   }
   assert.fail('Aucun trajet vers '+target.id);
  }
  async function play(action,tactile=false){
   let types=await hand.evaluateAll(els=>els.map(el=>el.dataset.type));
   let type=types.find(t=>E.TYPES[t].actions.includes(action));
   if(!type){
    await p.locator('#exchange').tap();await hand.first().tap();
    await p.locator('#exchangeOptions button').nth(E.BASE.indexOf(action)).tap();
    types=await hand.evaluateAll(els=>els.map(el=>el.dataset.type));
    type=types.find(t=>E.TYPES[t].actions.includes(action));assert.ok(type);
   }
   if(tactile){
    const before=await hand.evaluateAll(els=>els.map(el=>el.dataset.type));
    await drag(type,action,true);
    assert.deepEqual(await hand.evaluateAll(els=>els.map(el=>el.dataset.type)),before);
    await drag(type,action);
   } else{
    await p.evaluate(()=>document.activeElement?.blur());await p.keyboard.press(keys[action]);
   }
   const result=E.act(plan,game,0,action);assert.ok(result.ok,result.message);game=result.state;nMoves++;
   if(!game.won)await ready();
  }
  const ids=W.cacheIds(plan);
  for(const [i,id] of ids.entries()){
   for(const action of route(plan.objects[id],true))await play(action,nMoves===0);
   await play('interact');await p.locator('#cacheToggle').tap();
   assert.equal(await p.locator('#cacheCards button').count(),3);
   if(i===0){
    const time=p.locator('div#time');const before=await time.textContent();
    await p.waitForFunction(before=>document.querySelector('div#time').textContent!==before,before);
    await p.locator('#cacheClose').tap();await p.locator('#cachePanel').waitFor({state:'hidden'});
    await p.locator('#cacheToggle').tap();await p.locator('#cacheCards button:enabled').first().tap();
    const card=await p.locator('#cacheCards [aria-pressed=true]').getAttribute('data-card');
    const beforeTypes=await hand.evaluateAll(els=>els.map(el=>el.dataset.type));
    await p.locator('#cacheTake').tap();
    assert.match(await p.locator('#notice').textContent(),/24 cartes/);
    assert.ok(card);assert.equal(beforeTypes.length,await hand.count());
   } else {await p.locator('#cacheSkip').tap();}
   await p.locator('#cacheToggle').waitFor({state:'hidden'});
  }
  for(const action of route(plan.artifacts[0],true))await play(action);
  await play('interact');
  for(const action of route(plan.exit,false))await play(action);
  await play('interact');await p.locator('#result').waitFor();
  assert.equal(await p.locator('#result').getAttribute('data-outcome'),'won');
  assert.match(await p.locator('#resultSeed').textContent(),/Cartes échangées au coffre 1/);

  await start('duo');
  const duoPlan=E.generate(W.TRIAL_SEED,'initiation',2,10),initial=E.start(duoPlan);
  const sprint=E.TYPES.RUN.actions.find(action=>E.act(duoPlan,initial,0,action).ok);
  assert.ok(sprint);
  await drag('RUN',sprint);
  await p.locator('#trialSeat').tap();await ready();
  const relay=hand.locator('small').getByText('Relais',{exact:true});
  assert.equal(await relay.count(),1);
  await drag('RELAY');
  assert.match(await p.locator('#notice').textContent(),/Relais · Sprint/);
  await p.locator('#trialSeat').tap();
  assert.match(await p.locator('#trialSeat').textContent(),/Deck J1/);
  assert.match(await p.locator('#deckCount').textContent(),/⏳ 0/);
  assert.deepEqual(errors,[]);
  console.log({solo:nMoves,coffres:2,tactile:'annulé puis joué',duo:'relais validé',browser:'Chromium WebGL iPhone 13'});
 } finally {await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
