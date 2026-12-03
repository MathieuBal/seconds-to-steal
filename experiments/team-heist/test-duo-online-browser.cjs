const assert = require('node:assert/strict');
const {chromium,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const endpoint='https://cepmzlrykhoswohzvojz.supabase.co/functions/v1/sts-room-v08';
(async()=>{
 const P=await import('./network/protocol.mjs');
 const E=await import('./engine-v15.mjs');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  proxy:process.env.STS_TEST_PROXY?{server:process.env.STS_TEST_PROXY}:undefined,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-certificate-errors']});
 const rooms=new Map(),errors=[],snapshots=[];
 const cors={'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'POST, OPTIONS'};
 try{
  async function phone(){
   const p=await b.newPage({...devices['iPhone 13'],reducedMotion:'reduce',ignoreHTTPSErrors:true});
   p.on('pageerror',e=>errors.push(e.message));
   if(process.env.THREE_FIXTURE)await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
     r=>r.fulfill({path:process.env.THREE_FIXTURE,contentType:'text/javascript',headers:cors}));
   // Real checked-in room protocol, with independent in-memory room state.
   // No requests or room changes on the production server.
   await p.route(endpoint, async r=>{
    if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:cors});
    const body=r.request().postDataJSON(),now=Date.now(); let code=body.code;
    try{
     if(body.kind==='create'){
      assert.equal(body.ruleset,13);assert.equal(body.limit,2);assert.equal(body.level,'facile');
      code='DUOTESTAA'+(2+rooms.size);
      rooms.set(code,{room:P.newRoom({...body,seed:42+rooms.size},now),version:1});
     }
     const entry=rooms.get(code);assert.ok(entry);
     if(body.kind==='join'){entry.room=P.join(entry.room,body.token,now);entry.version++;}
     const index=P.playerIndex(entry.room,body.token);
     if(['start','play','exchange'].includes(body.kind)){
      const res=P.reduce(entry.room,index,body,now);
      if(!res.ok)return r.fulfill({status:409,headers:cors,json:{error:res.message,snapshot:P.snapshot(entry.room,index,entry.version,now)}});
      entry.room=res.room;entry.version++;
     }
     const snapshot=P.snapshot(entry.room,index,entry.version,now);
     if(snapshot.phase==='playing')snapshots.push({code,...snapshot});
     await r.fulfill({status:200,headers:cors,json:{code,snapshot}});
    }catch(error){errors.push(error.message);await r.fulfill({status:500,headers:cors,json:{error:error.message}});}
   });
   return p;
  }
  const base=process.env.STS_URL||'http://127.0.0.1:8765/';
  const host=await phone(),guest=await phone();
  for(let n=0;n<2;n++){
   await host.goto(base);await host.locator('#multiTab').tap();await host.locator('#createDuoRoom').tap();
   await host.locator('#roomCode').waitFor();
   const code=await host.locator('#roomCode').textContent();
   assert.match(code,/^DUOTESTAA[23]$/);
   await guest.goto(base+'?room='+code+'&contract=13');await guest.locator('#joinRoom').tap();
   await host.locator('#startRoom:enabled').tap();
   await Promise.all([host,guest].map(p=>p.locator('#stage canvas').waitFor()));
   const first=snapshots.find(s=>s.code===code&&s.you===0);
   const second=snapshots.find(s=>s.code===code&&s.you===1);
   assert.equal(first.seed,42+n);assert.equal(first.seed,second.seed);
   assert.deepEqual(first.game,second.game);
   assert.equal(first.game.actors.length,2);
   for(const p of [host,guest])assert.match(await p.locator('#missionPhase').textContent(),/0\/2 autels/);
   if(n===0){
    const from=rooms.get(code).room.game.actors[0];
    const mapBefore=await guest.locator('#map').innerHTML();
    const plan=E.generate(first.seed,first.level,first.limit,first.ruleset);
    const action=['N','E','S','W'].find(a=>first.deck.hand.some(t=>E.TYPES[t].actions.includes(a))&&E.act(plan,first.game,0,a).ok);
    await host.evaluate(()=>document.activeElement?.blur());
    await host.keyboard.press({N:'ArrowUp',E:'ArrowRight',S:'ArrowDown',W:'ArrowLeft'}[action]);
    await new Promise((resolve,reject)=>{let i=0;const timer=setInterval(()=>{if(snapshots.some(s=>s.code===code&&s.you===1&&s.revisions[0]===1)){clearInterval(timer);resolve();}else if(++i>60){clearInterval(timer);reject(Error('Mouvement non synchronisé'));}},100);});
    assert.notDeepEqual(rooms.get(code).room.game.actors[0],from);
    await guest.waitForFunction(before=>document.querySelector('#map').innerHTML!==before,mapBefore);
   }
  }
  const plans=[...rooms.values()].map(({room})=>E.generate(room.seed,room.level,2,13));
  assert.notDeepEqual(plans[0].rooms.map(r=>[r.x,r.z]),plans[1].rooms.map(r=>[r.x,r.z]));
  assert.deepEqual(errors,[]);
  console.log('Deux navigateurs : salon, cartes partagées, mouvement synchronisé et topologies différentes entre deux salons.');
 }finally{await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
