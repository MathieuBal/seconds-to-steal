// Stage art only: no new objects, obstacles, rooms or visibility rules.
export const SETS={
 library:{floor:'#995939',alt:'#7e422d',slab:'#3b3340',frieze:'#39616d',wall:'#555462',trim:'#bf9261',weave:'#70243d',thread:'#daaf78',flooring:'oak'},
 alchemy:{floor:'#8ca6a2',alt:'#748d8e',slab:'#273e46',frieze:'#476869',wall:'#40565d',trim:'#bd9c6f',weave:'#284c49',thread:'#b7c58d',flooring:'ceramic'},
 bedroom:{floor:'#bfa18c',alt:'#a98779',slab:'#4a3348',frieze:'#714558',wall:'#6e4a60',trim:'#c79872',weave:'#754150',thread:'#f1ba8f',flooring:'limestone'},
 vault:{floor:'#888d9b',alt:'#737986',slab:'#2d3547',frieze:'#4e4e67',wall:'#4a4b60',trim:'#bc9b61',weave:'#2a303f',thread:'#bba477',flooring:'slate'},
 observatory:{floor:'#7c8ca8',alt:'#6b7e9b',slab:'#2d3652',frieze:'#425878',wall:'#465776',trim:'#bca279',weave:'#303b61',thread:'#dcc782',flooring:'porphyry'}
};

export function floorPixels(kind,size=96){
 const a=new Uint8Array(size*size*4),fract=x=>x-Math.floor(x);
 const soft=(n,w)=>Math.max(0,1-Math.abs(n)/w);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,k=(y*size+x)*4;
  const noise=fract(Math.sin(x*12.9898+y*78.233)*43758.5453)-.5;
  let c=237;
  if(kind==='oak'){
   // Bookmatched chevron parquet with a dark bevel and a thin waxed edge.
   const lane=Math.floor(u*2),cross=fract(u*2),q=(lane?1-cross:cross)*.49+v;
   const board=Math.floor(q*5),grain=q*190+Math.sin(u*19+board)*1.3;
   const seam=Math.min(fract(q*5),1-fract(q*5),cross,1-cross);
   c=215+[15,-20,23,-8,3][(board+lane*2)%5]+12*Math.sin(grain)+7*Math.cos(grain*3.1)
     -85*soft(seam,.062)+34*soft(fract(q*5)-.085,.06)+18*noise;
  }else if(kind==='ceramic'){
   const oct=Math.abs(u-.5)+Math.abs(v-.5),inset=Math.max(Math.abs(u-.5),Math.abs(v-.5));
   c=234-27*soft(oct-.67,.025)-16*soft(inset-.443,.023)-38*(oct>.72)+8*Math.sin((u-v)*15)+noise*10;
  }else{
   const shift=kind==='porphyry'?.21:kind==='slate'?.13:.28;
   const vein=Math.sin((u+v*1.72+shift*Math.sin(v*10+u*5))*23);
   const v2=Math.cos((u*1.9-v+shift*Math.sin(u*11))*32);
   c=231-34*Math.max(0,vein)**10-16*Math.max(0,v2)**8+18*noise+6*Math.sin((v-u)*8);
  }
  a[k]=a[k+1]=a[k+2]=Math.round(Math.max(0,Math.min(255,c)));a[k+3]=255;
 }
 return a;
}

export function paintCarpet(ctx,theme,size){
 const art=SETS[theme];if(!art)return;
 const s=size/320;ctx.save();ctx.scale(s,s);ctx.fillStyle=art.weave;ctx.fillRect(0,0,320,320);
 const pat=ctx.createRadialGradient(160,160,29,160,160,195);
 pat.addColorStop(0,'#efb86a22');pat.addColorStop(.7,'#17152000');pat.addColorStop(1,'#13182598');
 ctx.fillStyle=pat;ctx.fillRect(0,0,320,320);
 const line=(points,w=2,alpha=.7,fill=false)=>{ctx.beginPath();for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);ctx.lineWidth=w;ctx.globalAlpha=alpha;if(fill){ctx.closePath();ctx.fill();}else ctx.stroke();ctx.globalAlpha=1;};
 const ring=(x,y,r,w=2,a=.65)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=w;ctx.globalAlpha=a;ctx.stroke();ctx.globalAlpha=1;};
 ctx.strokeStyle=ctx.fillStyle=art.thread;
 for(const [w,f] of [[4,7],[1,15],[2,24],[1,31]]){ctx.lineWidth=w;ctx.globalAlpha=.72;ctx.strokeRect(f,f,320-2*f,320-2*f);}
 ctx.globalAlpha=1;
 for(let i=40;i<=280;i+=15)for(const e of [17,303]){
  line([[i-5,e],[i,e-4],[i+5,e],[i,e+4]],1,.65,true);line([[e,i-5],[e-4,i],[e,i+5],[e+4,i]],1,.65,true);
 }
 const petals=theme==='observatory'?12:theme==='bedroom'?8:theme==='alchemy'?6:theme==='vault'?4:8;
 for(const r of [47,58,102])ring(160,160,r,2,r===102?.40:.72);
 for(let i=0;i<petals;i++){
  ctx.save();ctx.translate(160,160);ctx.rotate(i*Math.PI*2/petals);
  line([[0,-45],[11,-70],[0,-94],[-11,-70],[0,-45]],2,.58);
  line([[0,-64],[4,-72],[0,-80],[-4,-72]],1,.5,true);
  ctx.restore();
 }
 for(const x of [51,269])for(const y of [51,269]){
  ring(x,y,9,1,.62);line([[x-12,y],[x,y-12],[x+12,y],[x,y+12],[x-12,y]],2,.58);
 }
 if(theme==='library')for(const side of [-1,1])line([[160,178],[160+side*24,164],[160+side*24,145],[160+side*8,152],[160,145],[160,178]],3,.70);
 if(theme==='bedroom')for(let i=0;i<6;i++){ctx.save();ctx.translate(160,160);ctx.rotate(i*Math.PI/3);ctx.beginPath();ctx.ellipse(0,-11,11,22,0,0,7);ctx.lineWidth=2;ctx.stroke();ctx.restore();}
 if(theme==='observatory')line([[160,132],[166,153],[190,160],[166,166],[160,190],[154,166],[130,160],[154,153]],2,.76,true);
 if(theme==='vault')for(const r of [27,18])ring(160,160,r,3,.75);
 if(theme==='alchemy'){line([[160,128],[190,179],[130,179],[160,128]],3,.8);line([[140,163],[180,163]],3,.8);}
 ctx.globalAlpha=.09;ctx.strokeStyle='#e7d9ca';for(let i=1;i<320;i+=3){line([[i,0],[i,320]],.6,.12);line([[0,i],[320,i]],.6,.10);}
 ctx.restore();
}

// Landmark spans rear wall bays only. Keep the low foreground cutaways.
export function setLandmark(room,slots,hasCell){
 const art=SETS[room.theme],pieces=[];
 const wall=[0,-1].map(side=>slots.filter(s=>s.dx===side).sort((a,b)=>a.i-b.i))
 .find(s=>s.some((v,i)=>s[i+2]?.i===v.i+2));
 if(!wall){
  // If both rear walls have doors, a narrow console keeps the room recognizable.
  // Never occupy a portal's center index or a missing corner.
  const ledge=[[0,1],[0,3],[1,0],[3,0]].find(([x,z])=>hasCell(x,z));
  if(!ledge)return pieces;
  const [x,z]=ledge,turn=x===0?Math.PI/2:0,dx=x===0?.12:0,dz=x===0?0:.12;
  const X=x===0?-.44:x,Z=z===0?-.44:z;
  const mount=(kind,color,u,y,w,h,d,rz=0)=>pieces.push({kind,color,x:X+u*Math.cos(turn)+dx,y,z:Z-u*Math.sin(turn)+dz,w,h,d,rx:0,ry:turn,rz,shadow:false,zone:'set'});
  mount('box',art.wall,0,.52,.78,1.02,.16);
  mount('box',art.frieze,0,.70,.65,.49,.18);
  mount('box',art.trim,0,1.04,.81,.065,.22);
  mount('box',art.trim,0,.27,.77,.038,.21);
  const theme=room.theme;
  if(theme==='alchemy'){
   for(const [u,c] of [[-.20,'#88bd9f'],[0,'#bf92bc'],[.20,'#dabb79']]){
    mount('sphere',c,u,1.16,.13,.19,.15);
    mount('cyl',c,u,1.29,.063,.17,.074);mount('cyl',art.trim,u,1.39,.080,.039,.08);
   }
  }else if(theme==='observatory'){
   mount('torus',art.trim,0,1.37,.52,.52,.10,.30);
   mount('torus','#86abc1',0,1.37,.37,.45,.11,-.5);
   mount('sphere','#c3a9c5',0,1.37,.20,.20,.18);
  }else if(theme==='vault'){
   mount('torus',art.trim,0,1.22,.31,.31,.062);
   for(const u of [-.24,.24])mount('box','#c9a464',u,1.12,.17,.087,.16);
  }else{
   mount('box',theme==='bedroom'?'#9a5774':'#7c7560',0,1.22,.44,.28,.16);
   mount('box',art.trim,0,1.37,.50,.045,.18);
  }
  return pieces;
 }
 const first=wall.find((v,i)=>wall[i+2]?.i===v.i+2),{dx}=first, mid=first.i+1;
 const r=dx?Math.PI/2:0,co=Math.cos(r),sn=Math.sin(r),baseX=dx?-.44:mid,baseZ=dx?mid:-.44;
 const put=(kind,c,u,y,d,w,h,b,rz=0)=>pieces.push({kind,color:c,x:baseX+u*co+d*sn,y,z:baseZ-u*sn+d*co,w,h,d:b,rx:0,ry:r,rz,shadow:false,zone:'set'});
 const B=(c,u,y,w,h,d=.10,v=.002,rz=0)=>put('box',c,u,y,v,w,h,d,rz);
 const dark=art.slab,bronze=art.trim,stone=art.wall,patina=art.frieze;
 B(dark,0,1.58,2.77,.46,.18,-.045);
 B(stone,0,1.83,2.87,.12,.23,-.04);
 B(bronze,0,1.92,2.92,.045,.255,-.035);
 for(const side of [-1,1]){
  B(patina,side*1.29,1.20,.12,1.23,.14,.075);
  B(bronze,side*1.29,1.77,.20,.11,.17,.078);
  B(stone,side*1.29,.64,.19,.12,.17,.08);
 }
 // Large silhouette in each room, rising above the carved cornice.
 if(room.theme==='observatory'){
  for(const [w,c,d] of [[.82,bronze,.14],[.67,'#8eabcd',.16],[.52,'#9b93bf',.17]])put('torus',c,0,2.01,d,w,w,.085);
  put('sphere','#dbcda6',0,2.01,.20,.23,.23,.12);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;put('sphere','#efe0ac',Math.cos(a)*.41,2.01+Math.sin(a)*.41,.2,.043,.043,.043);}
 }else if(room.theme==='library'||room.theme==='bedroom'){
  B(dark,0,1.995,.98,.15,.13,.02);
  for(const side of [-1,1]){
   B(stone,side*.38,2.03,.54,.095,.15,.06,side*-.24);
   B(bronze,side*.36,2.075,.61,.030,.165,.074,side*-.24);
  }
  put('sphere',room.theme==='bedroom'?'#d1a185':'#d7bb79',0,1.91,.158,.36,.33,.09);
  B(room.theme==='bedroom'?'#804252':'#3e5b68',0,1.91,.15,.18,.036,.202,Math.PI/4);
 }else if(room.theme==='alchemy'){
  for(const u of [-.56,0,.56]){
   put('torus','#aa7654',u,1.94,.085,.38,.38,.10);
   B('#96beb0',u,1.94,.075,.22,.06,.10,.55);
  }
  B('#a47e59',0,2.10,1.53,.056,.09,.04);
 }else{
  for(const u of [-.82,-.42,0,.42,.82]){
   B('#777889',u,1.94,.19,.22,.14,.05);
   put('sphere','#bdac80',u,1.98,.14,.085,.085,.056);
  }
 }
 return pieces;
}

// In rooms without textiles, an architectural floor inlay runs between the planks/slabs.
export function paintInlay(ctx,theme,size){
 const art=SETS[theme];if(!art)return;
 const s=size/320;ctx.save();ctx.scale(s,s);
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=art.thread;
 const path=(points,width=2,alpha=.68,close=false)=>{ctx.beginPath();for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);if(close)ctx.closePath();ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.stroke();};
 const ring=(x,y,r,w=2,a=.52)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=w;ctx.globalAlpha=a;ctx.stroke();};
 if(theme==='observatory'){
  for(const [r,w] of [[36,1.5],[58,1],[89,2],[97,1],[126,2.4],[131,1]])ring(160,160,r,w,.54);
  for(let i=0;i<60;i++){
   const a=i*Math.PI/30,r=i%5?123:116;
   path([[160+Math.sin(a)*r,160+Math.cos(a)*r],[160+Math.sin(a)*129,160+Math.cos(a)*129]],i%5?1:2,.74);
  }
  path(Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,r=i%2?25:i%4?64:109;return [160+Math.sin(a)*r,160+Math.cos(a)*r];}),2.3,.77,true);
  for(const [x,y] of [[46,66],[94,47],[223,78],[268,109],[253,205],[124,251],[74,246]]){ring(x,y,4,1.6,.7);path([[x-8,y],[x+8,y]],1,.65);path([[x,y-8],[x,y+8]],1,.65);}
 }else if(theme==='alchemy'){
  for(const r of [47,54,94,105])ring(160,160,r,2,.56);
  path([[160,62],[244,209],[76,209]],2.6,.63,true);
  path([[160,247],[85,116],[235,116]],1.8,.60,true);
  for(const [x,y] of [[160,62],[244,209],[76,209],[160,247],[85,116],[235,116]])ring(x,y,8,2,.65);
  for(const [x,y] of [[57,57],[263,57],[57,263],[263,263]]){path([[x,y-13],[x+13,y],[x,y+13],[x-13,y]],2,.58,true);ring(x,y,5,1.3,.6);}
 }else{
  for(const m of [22,30,49])path([[m,m],[320-m,m],[320-m,320-m],[m,320-m]],m===22?4:1.6,.57,true);
  for(const [x,y] of [[76,76],[244,76],[76,244],[244,244]])ring(x,y,6,2,.64);
  const shield=[[160,87],[209,108],[205,164],[189,198],[160,224],[131,198],[115,164],[111,108]];
  path(shield,4,.65,true);path(shield.map(([x,y])=>[.88*x+19.2,.88*y+19.2]),1.5,.60,true);
  path([[132,147],[188,147],[188,173],[132,173]],2,.58,true);
 }
 ctx.restore();
}
