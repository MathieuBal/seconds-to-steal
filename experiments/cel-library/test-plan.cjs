// Run with: node experiments/cel-library/test-plan.cjs
// Extracts pure logic from the same HTML served in the preview.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const mod=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
new (Object.getPrototypeOf(async function(){}).constructor)(mod);
const logic=mod.slice(mod.indexOf('function tickClock'),mod.indexOf('function boot'));
const F=new Function(logic+'\nreturn {generatePlan,stepGame,distances,adjacentDistance,canMove,cellKey,DIRS,tickClock,advanceClock};')();
const fingerprint=p=>JSON.stringify([p.minX,p.maxX,p.minZ,p.maxZ,p.northZ,p.entryX,p.chest,p.plate,p.deskZ,p.relic,p.benchX,p.benchZ]);
function pathTo(p,st,target,adj=false){
 const q=[[st.x,st.z,[]]],seen=new Set([F.cellKey(st.x,st.z)]);
 for(let i=0;i<q.length;i++){const [x,z,actions]=q[i];if(Math.abs(x-target[0])+Math.abs(z-target[1])===(adj?1:0))return actions;
 for(const [action,[dx,dz]] of Object.entries(F.DIRS)){const nx=x+dx,nz=z+dz,k=F.cellKey(nx,nz);if(!seen.has(k)&&F.canMove(p,x,z,nx,nz,st.doorOpen)){seen.add(k);q.push([nx,nz,[...actions,action]]);}}}
 throw Error('No path');
}
let assertions=0,freeWins=0,keyWins=0,minTiles=Infinity,maxTiles=0,minSavings=Infinity,maxSavings=0;const unique=new Set();
function check(v,msg){assert.ok(v,msg);assertions++;}
for(let i=0;i<300;i++){
 const seed=Math.imul(i,2654435761)>>>0,p=F.generatePlan(seed),p2=F.generatePlan(seed);
 unique.add(fingerprint(p));check(fingerprint(p)===fingerprint(p2),'repeat seed');
 minTiles=Math.min(minTiles,p.cells.size);maxTiles=Math.max(maxTiles,p.cells.size);
 const init={x:1,z:2,keys:0,chestOpen:false,doorOpen:false,plateUsed:false,northSeen:false,studySeen:false,relic:false,won:false};
 const d=F.distances(p,p.start),o=F.distances(p,p.start,true),saving=F.adjacentDistance(d,p.relic)-F.adjacentDistance(o,p.relic);
 check(d.size===p.cells.size-p.blocked.size,'all walkable tiles');check(saving>0,'shortcut');minSavings=Math.min(minSavings,saving);maxSavings=Math.max(maxSavings,saving);
 let st={...init};const act=a=>{const r=F.stepGame(st,a,p);st=r.state;return r;};
 const walk=(target,adj=false)=>{for(const a of pathTo(p,st,target,adj)){const old=st,r=act(a);check(r.kind!=='reject'&&Math.abs(old.x-st.x)+Math.abs(old.z-st.z)===1,'one tile');}};
 walk(p.relic,true);check(act('interact').kind==='relic','free relic');walk(p.exit);check(act('interact').kind==='escape'&&st.won,'free win');freeWins++;
 st={...init};walk(p.chest,true);check(act('interact').kind==='chest'&&st.keys===1,'key');walk([3,0]);check(act('E').kind==='reject','locked');check(act('interact').kind==='door'&&st.keys===0,'open');check(act('E').kind!=='reject','cross');walk(p.relic,true);check(act('interact').kind==='relic','key relic');walk(p.exit);check(act('interact').kind==='escape','key win');keyWins++;
 st={...init};walk(p.plate);check(st.plateUsed,'plate');
}
console.log({seeds:300,unique:unique.size,freeWins,keyWins,assertions,minTiles,maxTiles,minSavings,maxSavings});
