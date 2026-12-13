// Procedural visual-only decoration. No mutation of the gameplay plan.
// Unit primitives; all furniture details stay inside the existing blocked tile.
const STYLES={
 library:{floor:'#b9a38a',alt:'#ab957d',rug:'#773b4d',wall:'#70564e',trim:'#b99a59',wood:'#51352e',light:'#9c6946',accent:'#76546e'},
 alchemy:{floor:'#94aaa0',alt:'#829a92',rug:'#365e5a',wall:'#4b6765',trim:'#b8a16a',wood:'#52463d',light:'#847050',accent:'#776290'},
 bedroom:{floor:'#c0a48e',alt:'#b39888',rug:'#8b4b68',wall:'#845e69',trim:'#d0ab72',wood:'#684236',light:'#aa7656',accent:'#a35a76'},
 vault:{floor:'#9b9aa7',alt:'#878797',rug:'#51445f',wall:'#5c586e',trim:'#c4a46a',wood:'#50434a',light:'#887278',accent:'#79618e'},
 observatory:{floor:'#929cb5',alt:'#818da7',rug:'#3d456e',wall:'#515c83',trim:'#c9ad74',wood:'#4c435d',light:'#807698',accent:'#7770a6'}
};
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0;}
function decor(plan,room){
 const style=STYLES[room.theme],pieces=[],variants=[],wallSlots=[],floorMarks=[];
 const emit=(kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=false,zone='floor',owner=null)=>pieces.push({kind,color,x,y,z,w,h,d,rx,ry,rz,shadow,zone,owner});
 const has=(x,z)=>plan.cells.get((room.x*5+x)+','+(room.z*5+z))===room.id;
 const base=hash(plan.seed^Math.imul(room.id+1,1376312589)),pick=(n,i=0)=>hash(base+i)%n;
 const objects=plan.objects.filter(o=>o.room===room.id), occupied=new Set(objects.map(o=>(o.x-room.x*5)+','+(o.z-room.z*5)));
 const brass=style.trim,wood=style.wood,light=style.light,ink='#352c3b',paper='#e6cc9d';
 const books=['#965467','#597d81','#b98d51','#77769f','#63734c'];
 for(const o of objects.filter(o=>o.type==='furniture')){
  const ox=o.x-room.x*5,oz=o.z-room.z*5,variant=(pick(3,o.id*19)+(o.variant||0))%3,turn=pick(4,o.id*31)*Math.PI/2;
  const add=(kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=false)=>{
   const xx=x*Math.cos(turn)+z*Math.sin(turn),zz=-x*Math.sin(turn)+z*Math.cos(turn);
   // Rotation is around the prop centre; keep rectangular footprints aligned with board.
   emit(kind,color,ox+xx,y+.05,oz+zz,w,h,d,rx,ry+turn,rz,shadow,'furniture',o.id);
  };
  const B=(c,x,y,z,w,h,d,sh=false)=>add('box',c,x,y,z,w,h,d,0,0,0,sh);
  const surface=(c,x,y,z,w,h,d,texture)=>{B(c,x,y,z,w,h,d);pieces.at(-1).texture=texture;};
  const C=(c,x,y,z,w,h,d,sh=false)=>add('cyl',c,x,y,z,w,h,d,0,0,0,sh);
  const S=(c,x,y,z,w,h=w,d=w)=>add('sphere',c,x,y,z,w,h,d);
  const T=(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0)=>add('torus',c,x,y,z,w,h,d,rx,ry,rz);
  const table=(top=.64)=>{for(const x of [-.29,.29])for(const z of [-.25,.25])B(wood,x,top*.46,z,.095,top*.86,.095,true);B(wood,0,top-.08,0,.67,.12,.57);B(light,0,top,0,.83,.10,.76,true);
   surface(wood,0,top+.052,0,.72,.012,.65,'wood');
   for(const x of [-.365,.365])B(brass,x,top+.057,0,.018,.012,.63);
   for(const z of [-.325,.325])B(brass,0,top+.057,z,.75,.012,.018);
  };
  const book=(x,y,z,c=books[0],w=.26)=>{B(c,x,y,z,w,.065,.21);B(paper,x,y+.012,z+.013,w*.87,.039,.20);B(brass,x-w*.31,y+.035,z,.014,.006,.173);};
  const candle=(x,y,z)=>{C(brass,x,y+.025,z,.15,.05,.15);C('#eddbad',x,y+.115,z,.08,.15,.08);add('cone','#f7c47b',x,y+.23,z,.075,.13,.075);};
  const bottle=(x,y,z,c)=>{S(c,x,y+.10,z,.18,.21,.18);C(c,x,y+.22,z,.065,.12,.065);C('#b9946b',x,y+.29,z,.085,.045,.085);};
  let name='';
  if(room.theme==='library'){
   if(variant===0){name='Bibliothèque à corniche';B(wood,0,.55,0,.82,1.10,.63,true);for(const x of [-.37,.37])B(light,x,.55,.03,.07,1.1,.64);for(const y of [.16,.51,.87]){B(light,0,y,.05,.72,.055,.62);for(let k=0;k<5;k++){const h=.19+((k+o.id)%3)*.035;B(books[(k+o.id)%books.length],-.27+k*.135,y+.03+h*.5,.14,.105,h,.28);B(brass,-.27+k*.135,y+.06,.283,.075,.025,.012);}}B(light,0,1.13,0,.88,.10,.70);B(brass,0,1.195,0,.76,.035,.60);}
   else if(variant===1){name='Table de lecture';table();book(-.18,.73,-.06,books[2]);book(-.17,.80,-.06,books[0]);B(paper,.13,.70,.10,.28,.025,.30);B(wood,.13,.715,.10,.016,.018,.30);candle(.26,.70,-.24);}
   else{name='Pupitre et globe';table(.57);C(brass,-.15,.67,-.06,.24,.11,.24);S('#697b92',-.15,.87,-.06,.33);T(brass,-.15,.87,-.06,.40,.40,.40,0,0,.65);book(.19,.65,.12,books[4]);candle(.23,.63,-.22);}
  }else if(room.theme==='alchemy'){
   if(variant===0){name='Établi de distillation';table();for(let k=0;k<3;k++)bottle(-.24+k*.24,.70,.12,['#7bb99a','#b58cce','#c9a45f'][k]);C(brass,-.20,.76,-.23,.20,.12,.20);S('#8bbfb4',-.20,.92,-.23,.23);C(brass,-.20,1.06,-.23,.06,.10,.06);B(brass,.03,1.10,-.23,.43,.045,.045);C(brass,.23,.92,-.23,.045,.34,.045);}
   else if(variant===1){name='Chaudron';for(const x of [-.24,.24])for(const z of [-.24,.24])C(ink,x,.13,z,.10,.26,.10,true);S('#3e5151',0,.38,0,.77,.64,.77);C(brass,0,.65,0,.76,.075,.76);C('#689a82',0,.69,0,.65,.035,.65);for(const x of [-.22,.03,.21])S('#a5c88d',x,.74,.03,.075);B(wood,.15,.82,-.08,.055,.37,.055);C(brass,0,.10,0,.42,.09,.42);}
   else{name='Armoire aux composants';B(wood,0,.49,0,.83,.98,.64,true);B(light,0,.98,0,.88,.08,.70);for(const y of [.19,.59]){B(light,0,y,.06,.72,.05,.60);for(let k=0;k<3;k++)bottle(-.24+k*.24,y+.03,.16,['#b78bd0','#81b6a4','#d2b56b'][k]);}}
  }else if(room.theme==='bedroom'){
   if(variant===0){name='Lit à baldaquin';B(wood,0,.17,0,.83,.24,.87,true);B('#e3c9ab',0,.33,0,.76,.13,.82);surface(style.rug,0,.43,.12,.78,.12,.53,'textile');B(brass,0,.492,.28,.74,.012,.035);for(const x of [-.19,.19])B('#f1e0c5',x,.43,-.25,.31,.14,.23);B(light,0,.49,-.40,.83,.62,.08);for(const x of [-.38,.38])for(const z of [-.40,.40])C(wood,x,.65,z,.065,1.2,.065);surface(style.rug,0,1.23,0,.86,.065,.86,'textile');B(brass,0,1.26,.40,.86,.035,.04);}
   else if(variant===1){name='Commode et miroir';B(wood,0,.37,0,.80,.68,.67,true);for(const y of [.16,.38,.60]){B(light,0,y,.35,.70,.17,.05);for(const x of [-.14,.14])S(brass,x,y,.39,.06);}B(light,0,.74,0,.86,.09,.73);B(brass,0,1.02,-.26,.53,.47,.075);B('#b4b7bc',0,1.02,-.213,.44,.38,.025);bottle(.26,.79,.13,'#ae7793');}
   else{name='Coffre à linge et coussins';B(wood,0,.26,0,.82,.48,.73,true);B(light,0,.51,0,.86,.10,.77);for(const x of [-.29,.29])B(brass,x,.30,.38,.055,.49,.035);surface(style.rug,-.15,.62,-.08,.38,.13,.40,'textile');B('#c7a77e',.17,.63,.10,.32,.13,.32);}
  }else if(room.theme==='vault'){
   if(variant===0){name='Coffre-fort';B('#444451',0,.44,0,.81,.82,.77,true);B(brass,0,.44,.40,.65,.67,.065);B('#655d6d',0,.44,.441,.56,.57,.025);T(brass,0,.44,.46,.32);B(brass,0,.44,.466,.22,.045,.025);B(brass,0,.44,.466,.045,.22,.025);for(const x of [-.31,.31])for(const y of [.15,.73])S('#d8c091',x,y,.425,.065);}
   else if(variant===1){name='Rayonnage aux lingots';B(wood,0,.43,0,.82,.80,.65,true);for(const y of [.15,.48,.84])B(light,0,y,.05,.76,.055,.64);for(const y of [.22,.55])for(let k=0;k<3;k++){B('#bfa063',-.23+k*.23,y,.12,.18,.09,.26);B('#d5b879',-.23+k*.23,y+.055,.12,.14,.035,.22);}B(brass,0,.88,0,.87,.06,.72);}
   else{name='Présentoir de richesses';C(ink,0,.08,0,.77,.15,.77,true);C(light,0,.38,0,.53,.54,.53,true);C(brass,0,.68,0,.77,.10,.77);for(const [x,z,h] of [[-.19,-.1,.16],[.14,.14,.12],[.19,-.17,.09]]){C('#b59b69',x,.76+h*.5,z,.17,h,.17);C('#d1b581',x,.77+h,z,.17,.025,.17);}B(wood,-.20,.76,.22,.24,.12,.16);}
  }else{
   if(variant===0){name='Télescope astral';C(ink,0,.08,0,.73,.16,.73,true);C(wood,0,.38,0,.18,.57,.18,true);C(brass,0,.68,0,.31,.12,.31);add('cyl',style.accent,0,.88,0,.25,.76,.25,0,0,-.93,true);add('cyl',brass,.29,1.10,0,.32,.09,.32,0,0,-.93);add('cyl','#adc1ce',.34,1.14,0,.22,.045,.22,0,0,-.93);}
   else if(variant===1){name='Sphère armillaire';C(wood,0,.10,0,.73,.20,.73,true);C(brass,0,.36,0,.15,.36,.15,true);S('#7a82ab',0,.77,0,.38);T(brass,0,.77,0,.72,.72,.72);T(brass,0,.77,0,.68,.68,.68,Math.PI/2);T(brass,0,.77,0,.66,.66,.66,.75,.5);C(brass,0,.50,0,.33,.08,.33);}
   else{name='Table de cartographie céleste';table();B('#a5a9c1',0,.704,0,.65,.024,.53);for(const [x,z] of [[-.22,-.15],[0,.06],[.16,-.12],[.25,.16]])S('#e4cf9c',x,.73,z,.05);B(brass,.04,.74,-.05,.39,.02,.03);book(-.19,.76,.19,books[3]);candle(.28,.70,-.22);}
  }
  variants.push({id:o.id,name,theme:room.theme});
 }
 // Wall ornaments are embedded in existing wall slabs only; no doors, no extra collision.
 for(const [dx,dz] of [[-1,0],[0,-1]]){
  const neighbor=plan.rooms.find(r=>r.x===room.x+dx&&r.z===room.z+dz),link=neighbor&&plan.links.find(l=>(l.a===room.id&&l.b===neighbor.id)||(l.b===room.id&&l.a===neighbor.id));
  if(link)continue; // tall solid walls only
  for(const i of [0,2,4]){
   const cx=dx?0:i,cz=dz?0:i;if(!has(cx,cz))continue;
   const x=dx?-0.415:i,z=dz?-0.415:i,rot=dx?Math.PI/2:0;
   const B=(c,u,y,w,h,d=.065)=>{const a=x+u*Math.cos(rot),b=z-u*Math.sin(rot);emit('box',c,a,y,b,w,h,d,0,rot,0,false,'wall',null);};
   const kind=pick(3,100+dx*17+dz*29+i*5);
   wallSlots.push({x,z,kind});
   if(kind===0){B(brass,0,.98,.57,.06);B(style.accent,0,.68,.45,.48);B(brass,0,.48,.45,.045);B(style.rug,0,.69,.29,.29,.08);}
   else if(kind===1){B(wood,0,.92,.53,.45);B(brass,0,.92,.43,.35,.085);B(style.accent,0,.92,.35,.27,.10);}
   else{B(brass,0,.88,.12,.30);B(brass,0,.79,.29,.06);B('#e5cc9e',-.09,.91,.075,.15);B('#e5cc9e',.09,.91,.075,.15);}
  }
 }
 // Low inlays sit flush with the existing floor and never on a functional object or portal.
 for(let z=0;z<5;z++)for(let x=0;x<5;x++){
  if(!has(x,z)||occupied.has(x+','+z)||x===2||z===2||x===0||x===4||z===0||z===4)continue;
  const col=room.theme==='observatory'?'#c0b9d4':room.theme==='alchemy'?'#b1ba9a':style.trim;
  for(const dx of [-.29,.29])emit('box',col,x+dx,.067,z,.045,.008,.30,0,0,0,false,'floor',null);
  floorMarks.push({x,z});
 }
 return {style,pieces,variants,wallSlots,floorMarks};
}
export {STYLES,decor};
