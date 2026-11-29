// Pure visual descriptors and animation helpers; no gameplay state mutation.
const MOODS={
 library:{warm:'#ffe0b0',cool:'#827b9d',glow:'#e9c18a',particle:'#d3b58d'},
 alchemy:{warm:'#e5efcf',cool:'#71999d',glow:'#a3c9a3',particle:'#b9d4b1'},
 bedroom:{warm:'#ffd7b4',cool:'#a17b9e',glow:'#e4b2bb',particle:'#d5b0ac'},
 vault:{warm:'#f4dfb3',cool:'#81849f',glow:'#d7b373',particle:'#c5b58e'},
 observatory:{warm:'#e2e6ff',cool:'#7386bc',glow:'#a3a7e2',particle:'#b6c0ee'}
};
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function atmosphere(plan,room,pieces){
 const random=rng(plan.seed^Math.imul(room.id+1,0x9e3779b9)),flames=[],dust=[],mood=MOODS[room.theme];
 // Replace only authored candle flames, not ordinary orange geometry.
 for(const p of pieces){
  if(p.kind==='cone'&&(p.color==='#f7c47b'||p.color==='#e7ae68')){
   flames.push({x:p.x,y:p.y,z:p.z,w:p.w,h:p.h,d:p.d,phase:random()*Math.PI*2,source:p});
  }
 }
 const tiles=[];
 for(let z=0;z<5;z++)for(let x=0;x<5;x++){
  const wx=room.x*5+x,wz=room.z*5+z,k=wx+','+wz;
  if(plan.cells.get(k)===room.id&&!plan.blocked.has(k)&&!plan.objects.some(o=>o.x===wx&&o.z===wz))tiles.push([x,z]);
 }
 const count=Math.min(6,tiles.length);
 for(let i=0;i<count;i++){
  const [x,z]=tiles.splice(Math.floor(random()*tiles.length),1)[0];
  dust.push({x:x+(random()-.5)*.30,y:.35+random()*.65,z:z+(random()-.5)*.30,phase:random()*Math.PI*2,size:.020+random()*.012});
 }
 return {mood,flames,dust};
}
function flamePose(t,f,reduced=false){
 const wave=reduced?0:Math.sin(t*6.4+f.phase)*.09+Math.sin(t*10.7+f.phase*.7)*.045;
 return {x:f.x+(reduced?0:Math.sin(t*4.1+f.phase)*.008),y:f.y+f.h*wave*.25,z:f.z,sx:f.w*(1-wave*.45),sy:f.h*(1+wave),sz:f.d*(1-wave*.45),rz:reduced?0:Math.sin(t*5.3+f.phase)*.10};
}
function dustPose(t,p,reduced=false){
 return {x:p.x+(reduced?0:Math.sin(t*.65+p.phase)*.075),y:p.y+(reduced?0:Math.sin(t*.9+p.phase)*.10),z:p.z+(reduced?0:Math.cos(t*.58+p.phase)*.075),scale:p.size*(reduced?1:.75+.25*Math.sin(t*1.3+p.phase))};
}
// Small, seamless grayscale texture. Local seeded PRNG, no external assets.
function materialPixels(kind,size=64){
 const out=new Uint8Array(size*size*4),r=rng(kind==='wood'?74123:38149),phases=Array.from({length:6},()=>r()*Math.PI*2);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size*2*Math.PI,v=y/size*2*Math.PI;
  let signal=kind==='wood'?
   Math.sin(9*u+Math.sin(v+phases[0])*.9+Math.sin(2*v+phases[1])*.25)*.55+Math.sin(17*u+Math.sin(v)*1.6)*.15:
   Math.sin(3*u+2*v+phases[2])*.36+Math.sin(5*u-4*v+phases[3])*.22+Math.sin(8*u+7*v+phases[4])*.11;
  const value=Math.round(243+Math.max(-1,Math.min(1,signal))*12),i=(y*size+x)*4;
  out[i]=out[i+1]=out[i+2]=value;out[i+3]=255;
 }
 return out;
}
export {MOODS,atmosphere,flamePose,dustPose,materialPixels};
