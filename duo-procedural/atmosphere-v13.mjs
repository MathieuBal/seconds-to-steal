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
// Cached, tile-local material textures. Contrast stays below traversal markers.
function materialPixels(kind,size=64){
 const out=new Uint8Array(size*size*4),r=rng(981367);
 const edge=(x,a,b)=>Math.max(0,1-Math.abs(x-a)/b);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,i=(y*size+x)*4;
  const fine=r()-.5, tau=Math.PI*2;
  let value=248,alpha=255;
  if(kind==='wood'||kind==='parquet'){
   const lane=kind==='parquet'?Math.floor(u*4):0;
   const p=kind==='parquet'?(u*4)%1:u;
   const joint=kind==='parquet'?Math.max(edge(p,0,.065),edge(p,1,.038),.6*edge(v,(lane%2)*.5,.025)):0;
   const grain=Math.sin(tau*(p*9+.27*Math.sin(tau*v)+lane*.14))+.46*Math.sin(tau*(p*21+.4*Math.sin(tau*v*2)));
   value=237+[4,-4,1,-1][lane]+grain*7+fine*12-joint*30;
  }else if(kind==='textile'){
   const du=Math.abs(u-.5),dv=Math.abs(v-.5),diamond=du+dv;
   const stitches=(Math.abs(Math.sin(tau*u*18))*Math.abs(Math.sin(tau*v*18)))*10;
   value=225+stitches+fine*6+19*edge(diamond,.26,.033)+13*edge(diamond,.34,.026)+15*edge(diamond,0,.10);
  }else if(kind==='light'||kind==='shade'){
   const d=Math.hypot(u-.5,v-.5)*2;
   alpha=Math.round(Math.pow(Math.max(0,1-d*d),2.6)*(kind==='light'?80:96));
   value=255;
  }else{
   const vein=Math.sin(tau*(u*1.7-v*2.7+.23*Math.sin(tau*v)+.14*Math.sin(tau*u*3)));
   const edgeWear=Math.pow(Math.max(Math.abs(u-.5),Math.abs(v-.5))*2,8)*13;
   value=240+9*Math.sin(tau*(2*u+3*v))+fine*15-16*Math.pow(Math.max(0,vein),9)-edgeWear;
  }
  out[i]=out[i+1]=out[i+2]=Math.max(0,Math.min(255,Math.round(value)));out[i+3]=alpha;
 }
 return out;
}
export {MOODS,atmosphere,flamePose,dustPose,materialPixels};
