import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleGait,groundedHip,solveLeg} from './crew-gait.mjs';
import {sampleIdle} from './crew-idle.mjs';
import {actionBody,actionBeat,CUE_DURATION} from './action-cues.mjs';
import {chestTrim,dialTrim,altarTrim} from './hero-props.mjs';
import {SETS,floorPixels} from './nocturne-art.mjs';
import {roomLightPixels} from './manor-light.mjs';
import {readFileSync} from 'node:fs';

test('Planted boots follow the target through walking, sprinting and vaulting',()=>{
 for(const [id,height] of [.644,.565,.670,.668].entries()){
  const a=(height-.069)*.538,b=(height-.069)*.51;
  for(const style of ['walk','sprint','vault']){
   const p={};
   for(let i=0;i<=120;i++){
    sampleGait(id,i/120,style,false,p);
    const y=groundedHip(height-p.hipDrop+p.bob,p.hipZ,p.feet,.069,a+b);
    for(const f of p.feet){
     const q=solveLeg(a,b,y-.069-f.y,f.z-p.hipZ,f.pitch);
     assert.ok(Math.abs(y-a*Math.cos(q.hip)-b*Math.cos(q.hip+q.knee)-.069-f.y)<1e-6);
     assert.ok(Math.abs(p.hipZ-a*Math.sin(q.hip)-b*Math.sin(q.hip+q.knee)-f.z)<1e-6);
     assert.ok(Math.abs(q.hip+q.knee+q.ankle-f.pitch)<1e-6);
    }
    if(i===0||i===120)for(const k of ['lift','twist','swing','flex','hipDrop','cloth'])assert.ok(Math.abs(p[k])<1e-6);
   }
  }
 }
});

test('Reduced motion has no oscillation, foot lift, blink or prop swing',()=>{
 for(let id=0;id<4;id++){
  const pose=sampleIdle(id,0,{still:true});
  assert.deepEqual(pose,sampleIdle(id,11.74,{still:true}));
  assert.equal(pose.lids,1);
  for(const style of ['walk','sprint','vault']){
   const p=sampleGait(id,.53,style,true);
   assert.ok(p.lift===0&&p.swing===0&&p.twist===0&&p.feet.every(f=>f.y===0&&f.z===0));
  }
 }
});
test('Interaction poses release completely and hinges finish open',()=>{
 for(const kind of Object.keys(CUE_DURATION)){
  for(const t of [0,1])for(const [k,v] of Object.entries(actionBody(kind,t)))if(k!=='yaw')assert.ok(Math.abs(v)<1e-6);
  assert.equal(actionBeat(kind,0).open,0);
  assert.equal(actionBeat(kind,1).open,1);
 }
});
test('Five rooms have valid lighting and props, including empty cutouts',()=>{
 for(const [theme,{flooring}] of Object.entries(SETS)){
  const {base,lid}=chestTrim(theme);
  for(const p of [...base,...lid,...altarTrim(theme).pieces,...dialTrim(true).pieces,...dialTrim(false).pieces]){
   assert.ok([p.x,p.y,p.z,p.rx,p.ry,p.rz].every(Number.isFinite));
   assert.ok(p.w>0&&p.h>0&&p.d>0);
  }
  assert.equal(floorPixels(flooring,64).length,64*64*4);
  const rgba=roomLightPixels(theme,[[0,0,0]],[{dx:0,i:0}],[{x:0,z:0}],50,true);
  assert.ok(rgba[4*(5*50+5)+3]>0);
  assert.equal(rgba[4*(5*50+15)+3],0);
 }
});
test('Release metadata matches and local Relais shares its card registry with the UI',()=>{
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8'),html=read('index.html');
 assert.ok(html.includes('name="sts-release" content="'+JSON.parse(read('release.json')).revision+'"'));
 const engine=s=>s.match(/from ['"](.+?engine-v15\.mjs[^'"]*)['"]/)[1];
 assert.equal(engine(html),engine(read('duo-contract.mjs')));
});

test('briefing uses current local footage and stills for every chapter',async()=>{
 const {guidePages}=await import('./onboarding.mjs');
 assert.equal(guidePages.length,8);
 for(const {id,title,alt,text} of guidePages){
  assert.ok(title&&alt&&text);
  for(const ext of ['webp','mp4']){
   const file=readFileSync(new URL('./briefing/'+id+'.'+ext,import.meta.url));
   assert.ok(file.length>1000);
  }
 }
});
