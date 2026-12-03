const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

(async () => {
 const E = await import('./engine-v15.mjs');
 const {DUO_CONTRACT}=await import('./duo-contract.mjs');
  const {makeContractDeck}=await import('./duo-contract.mjs');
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
   await p.locator('#difficulty').selectOption('initiation');
   await p.locator('#contractDuo').tap();
   await p.waitForURL(new RegExp('trial='+kind));
   await p.locator('#stage canvas').waitFor();
   await ready();
   // Verify the live menu generates a different seed, then use a reproducible test seed.
   const first=new URL(p.url());
   await p.locator('#newplan').tap();
   await p.waitForURL(u=>u.searchParams.get('seed')!==first.searchParams.get('seed'));
   assert.equal(new URL(p.url()).searchParams.get('level'),'initiation');
   first.searchParams.set('seed','15');await p.goto(first.href);await p.locator('#stage canvas').waitFor();await ready();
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

  await start('contract');
  makeContractDeck(15,0);
  const {count,ruleset}=DUO_CONTRACT;
  const seed=15,level='initiation';
  const plan=E.generate(seed,level,count,ruleset);
  let game=E.start(plan),active=0,moves=0;
  const keys={N:'ArrowUp',E:'ArrowRight',S:'ArrowDown',W:'ArrowLeft',interact:'e'};
  const tiles=(x,z)=>plan.cells.get(E.key(x,z));
  const plate=(x,z)=>plan.objects.some(o=>o.type==='plate'&&o.x===x&&o.z===z);
  function path(matches){
   const initial=game.actors[active],origin=E.key(initial.x,initial.z);
   const queue=[[initial.x,initial.z,[]]], seen=new Set([origin]);
   for(let i=0;i<queue.length;i++){
    const [x,z,steps]=queue[i];
    if(matches(x,z))return steps;
    for(const [a,[dx,dz]] of Object.entries(E.DIR)){
     const nx=x+dx,nz=z+dz,k=E.key(nx,nz);
     if(!seen.has(k)&&!plate(nx,nz)&&E.walkable(plan,game,active,x,z,nx,nz)){
      seen.add(k);queue.push([nx,nz,[...steps,a]]);
     }
    }
   }
   assert.fail('Aucun trajet pour V'+(active+1));
  }
  async function choose(id){
   await p.locator('#team button').nth(id).tap();
   active=id;await ready();
  }
  async function apply(action,type){
   if(type)await drag(type,action);
   else {
    let types=await hand.evaluateAll(els=>els.map(el=>el.dataset.type));
    if(!types.some(t=>E.TYPES[t].actions.includes(action))){
     await p.locator('#exchange').tap();await hand.first().tap();
     await p.locator('#exchangeOptions button').nth(E.BASE.indexOf(action)).tap();
    }
    await p.evaluate(()=>document.activeElement?.blur());await p.keyboard.press(keys[action]);
   }
   const result=E.act(plan,game,active,action);assert.ok(result.ok,result.message);
   game=result.state;moves++;
   if(!game.won)await ready();
   return result;
  }
  assert.match(await p.locator('#missionPhase').textContent(),/0\/2 autels/);
  assert.match(await p.locator('#trialSeat').textContent(),/Éclaireur/);
  assert.equal(await p.locator('#hand .card[data-type=RELAY]').count(),1);
  await apply('E2','RUN');
  await p.locator('#trialSeat').tap();await ready();
  assert.match(await p.locator('#trialSeat').textContent(),/Acrobate/);
  assert.match(await p.locator('#relayBrief').textContent(),/Sprint · retour en main/);
  await drag('RELAY');
  assert.match(await p.locator('#notice').textContent(),/Sprint de retour/);
  await choose(1);
  const vaultAt=(x,z)=>E.TYPES.VAULT.actions.find(action=>{
   const [dx,dz]=E.DIR[action[0]];
   if(plate(x+2*dx,z+2*dz))return false;
   const state={...game,actors:game.actors.map(a=>a.id===active?{...a,x,z}:a)};
   return E.act(plan,state,active,action).ok;
  });
  for(const action of path(vaultAt))await apply(action);
  await apply(vaultAt(game.actors[active].x,game.actors[active].z),'VAULT');
  await p.locator('#trialSeat').tap();await ready();
  assert.equal(await p.locator('#hand .card[data-type=RUN]').count(),1);
  await p.waitForFunction(()=>document.querySelector('#relayBrief').textContent.includes('Acrobatie · retour en main'));
  await drag('RELAY');
  assert.match(await p.locator('#relayBrief').textContent(),/Bonus 2\/2/);

  await choose(0);
  for(const [i,target] of plan.artifacts.entries()){
   if(i!==active)await choose(i);
   for(const action of path((x,z)=>tiles(x,z)===target.room&&E.distance({x,z},target)===1))await apply(action);
  }
  assert.match(await p.locator('#missionPhase').textContent(),/2\/2 autels/);
  assert.equal((await apply('interact')).kind,'concordance');
  assert.match(await p.locator('#missionPhase').textContent(),/issues individuelles/);
  for(const [i,exit] of plan.exits.entries()){
   await choose(i);
   for(const action of path((x,z)=>x===exit.x&&z===exit.z))await apply(action);
   assert.equal((await apply('interact')).kind,'escape');
  }
  await p.locator('#result').waitFor();
  assert.equal(await p.locator('#result').getAttribute('data-outcome'),'won');
  assert.match(await p.locator('#summary').textContent(),/Bonus Relais réussi/);
  await p.locator('#again').tap();
  await p.locator('#stage canvas').waitFor();
  assert.match(await p.locator('#relayBrief').textContent(),/Bonus 0\/2/);
  assert.equal(new URL(p.url()).searchParams.get('seed'),'15');
  await p.locator('#menu').tap();
  await p.locator('#contractDuo').waitFor();
  assert.equal(new URL(p.url()).searchParams.has('trial'),false);
  assert.deepEqual(errors,[]);
  console.log({moves,concordance:true,exits:2,relayBonus:'2/2',restart:'ok',browser:'Chromium WebGL iPhone 13'});
 } finally {await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
