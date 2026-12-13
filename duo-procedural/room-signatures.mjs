// Set dressing fits inside the existing walls and doesn't introduce new board objects.
const THEMES={
 library:{ink:'#472c35',accent:'#c39d64',stone:'#876657'},
 alchemy:{ink:'#294741',accent:'#b7905d',stone:'#5d8273'},
 bedroom:{ink:'#552b46',accent:'#dbaf78',stone:'#926273'},
 vault:{ink:'#35333e',accent:'#aaa083',stone:'#686878'},
 observatory:{ink:'#283155',accent:'#c8b87f',stone:'#777cab'}
};
const BOOKS=['#925962','#56767a','#bc945c','#6d6381','#6b7a59'];
function variation(seed,salt){let n=(seed^Math.imul(salt+1,0x45d9f3b))>>>0;n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0;}
export function roomWallSignatures(plan,room,slots){
 const theme=room.theme,s=THEMES[theme],pieces=[];
 if(!s)return {pieces,slots:new Set()};
 // Keep the existing wall rhythms: one feature panel per visible wall, other slots remain quiet.
 const featured=new Set();
 for(const dx of [-1,0]){
  const face=slots.filter(p=>p.dx===dx).sort((a,b)=>Math.abs(a.i-2)-Math.abs(b.i-2))[0];if(!face)continue;
  const {i,dz}=face,turn=dx!==0?Math.PI/2:0,co=Math.cos(turn),si=Math.sin(turn),x=dx!==0?-.425:i,z=dz!==0?-.425:i;
  featured.add(dx+':'+i);
  const local=(kind,color,u,y,v,w,h,d,rz=0)=>pieces.push({kind,color,x:x+u*co+v*si,y,z:z-u*si+v*co,w,h,d,rx:0,ry:turn,rz,shadow:false,zone:'identity',owner:null});
  const B=(c,u,y,w,h,d=.047,v=.08,rz=0)=>local('box',c,u,y,v,w,h,d,rz);
  const bead=(c,u,y,w=.065)=>local('sphere',c,u,y,.15,w,w,w);
  const seed=variation(plan.seed,room.id*8+i*2+Math.abs(dx));
  B(s.ink,0,.79,.78,.88,.064,.043);
  B(s.accent,0,1.252,.84,.062,.105,.094);
  B(s.stone,0,.345,.79,.055,.093,.092);
  for(const u of [-.365,.365])B(s.stone,u,.81,.053,.822,.10,.10);
  if(theme==='library'){
   for(const [j,y] of [.40,.655,.908].entries()){
    B('#98734e',0,y,.76,.045,.093,.116);
    for(let k=0;k<7;k++){
     const u=-.298+k*.095,h=.108+(variation(seed,j*7+k)%5)*.021,c=BOOKS[(k+j+seed)%BOOKS.length];
     B(c,u,y+h*.5+.026,.077,h,.060,.132,(k%4===0?-.08:0));B('#e0b782',u,y+.064,.052,.022,.017,.168);
    }
   }
   B('#be9464',.237,.87,.024,.72,.041,.201,-.16);B('#be9464',.33,.87,.024,.72,.041,.201,-.16);
   for(const y of [.60,.77,.94,1.11])B('#c6a575',.28+(y-.87)*.16,y,.11,.022,.034,.20);
  }else if(theme==='alchemy'){
   B('#a16b46',-.277,.831,.071,.73,.079,.12);B('#a16b46',.123,1.146,.85,.063,.078,.12);B('#a16b46',.284,.995,.068,.282,.076,.12);
   for(const u of [-.277,.284]){bead('#d0a978',u,1.136,.12);B('#a98153',u,.82,.098,.034,.018,.163);}
   B('#718b81',.014,.457,.65,.056,.117,.11);
   const reagents=['#b9bd7a','#75b29f','#9576a9'];
   for(let j=0;j<3;j++){
    const u=-.165+j*.173,h=.11+(variation(seed,j)%3)*.035,c=reagents[j];
    local('sphere',c,u,.58+h*.25,.145,.117,h,.076);
    B(c,u,.595+h*.6,.050,.095,.044,.148);B('#c29b6d',u,.660+h*.5,.063,.034,.045,.151);
    B('#e4d7a2',u,.571+h*.24,.046,.041,.013,.190);
   }
   local('torus','#d0b386',.04,.91,.147,.38,.38,.078);B('#d6bea0',.04,.91,.295,.295,.012,.16);B('#66584d',.045,.951,.018,.113,.012,.173,-.55);
  }else if(theme==='bedroom'){
   B('#693046',0,.78,.60,.77,.038,.091);
   for(const side of [-1,1]){
    for(let k=0;k<3;k++)B(k%2?'#b77782':'#9e586f',side*(.275+k*.047),.801,.061,.752,.055,.13,side*.12);
    B('#ddb680',side*.29,.67,.12,.038,.041,.167,side*.17);
   }
   B('#dcba8c',0,1.188,.74,.032,.066,.153);
   B('#dcba8c',0,.831,.322,.357,.047,.145);
   B('#7b5260',0,.831,.26,.289,.030,.175);
   local('sphere','#d7ac8e',.002,.86,.177,.108,.186,.018);B('#a77481',0,.762,.168,.061,.014,.194);
  }else if(theme==='vault'){
   B('#3d424e',0,.81,.661,.744,.043,.09);
   for(const x of [-.246,0,.246]){B('#a9a397',x,.809,.048,.719,.051,.145);for(const y of [.488,1.13])bead('#ddd1ae',x,y);}
   for(const y of [.54,1.08])B('#9c978a',0,y,.68,.054,.045,.149);
   for(const x of [-.135,.135]){B('#d3ae5e',x,.659,.18,.083,.05,.101);B('#efd187',x,.716,.137,.037,.047,.104);}
   local('torus','#c6a16c',0,.847,.175,.332,.332,.058);
   B('#c5a77f',0,.848,.21,.023,.02,.192);B('#c5a77f',0,.849,.023,.21,.02,.192);
  }else{
   local('torus','#c3ac79',0,.842,.128,.632,.632,.074);
   local('torus','#7487ac',0,.842,.143,.527,.527,.048);
   local('torus','#ac98c1',0,.842,.153,.422,.422,.037,-.14);
   for(let k=0;k<8;k++){const a=k*Math.PI/4;bead(k%2?'#afd0db':'#e6c992',Math.cos(a)*.23,.84+Math.sin(a)*.23,.042);}
   local('sphere','#c5a0b7',0,.842,.167,.167,.167,.073);
   B('#d4be8b',0,.843,.45,.019,.016,.178,.72);B('#a1b3d5',0,.833,.325,.013,.015,.182,-.48);
  }
 }
 // A room framed only by low cutaways still gets its own landmark.
 // An edge ledge excludes the center portal, even if an existing layout is missing tiles.
 if(!featured.size){
  const edge=[[-1,0],[0,-1]].flatMap(([dx,dz])=>[1,3,0,4].map(i=>({dx,dz,i,x:dx?0:i,z:dz?0:i})))
   .find(v=>plan.cells.get((room.x*5+v.x)+','+(room.z*5+v.z))===room.id);
  if(edge){
   const {dx,dz,i}=edge,x=dx?-.46:i,z=dz?-.46:i,rot=dx?Math.PI/2:0,co=Math.cos(rot),si=Math.sin(rot);
   const item=(kind,color,u,y,w,h,d,v=.018,rz=0)=>pieces.push({kind,color,x:x+u*co+v*si,y,z:z-u*si+v*co,w,h,d,rx:0,ry:rot,rz,shadow:false,zone:'identity',owner:null});
   item('box',s.stone,0,.313,.68,.054,.23);item('box',s.accent,0,.348,.68,.025,.24);
   for(const u of [-.24,.24])item('box',s.ink,u,.246,.071,.122,.16);
   if(theme==='alchemy'){
    for(const [j,c] of ['#97bd92','#be94b7','#c2ad73'].entries()){
     const u=-.225+j*.223,h=j===1?.193:.136;
     item('sphere',c,u,.362+h*.50,.136,h,.13);
     item('cyl',c,u,.369+h,.052,.095,.052);item('cyl','#b78860',u,.426+h,.065,.028,.065);
    }
    item('box','#b98b60',.102,.635,.224,.029,.035,.019);
   }else if(theme==='library'){
    for(let n=0;n<6;n++)item('box',BOOKS[n%5],-.22+n*.084,.45+n%2*.02,.067,.182+n%2*.04,.13,.025,n%2*.11);
   }else if(theme==='bedroom'){
    for(let j=0;j<3;j++)item('box',j===1?'#dda990':'#a66a85',j*.01,.39+j*.048,.45-j*.04,.049,.18);
    item('box','#e2c197',0,.507,.439,.018,.019,.113);
   }else if(theme==='vault'){
    for(const u of [-.21,0,.21]){item('box','#b79257',u,.396,.175,.064,.125);item('box','#e2c180',u,.441,.139,.032,.103);}
   }else{
    item('torus','#d2b279',0,.554,.408,.408,.102);item('torus','#8ea8bf',0,.569,.302,.302,.081,.024,.57);
    item('sphere','#ad9ebd',0,.545,.149,.149,.133);
   }
  }
 }
 return {pieces,slots:featured};
}
// One centered rug/engraving per room. Coordinates visible across the tile seams.
export function paintSignature(ctx,theme,size){
 const s=THEMES[theme];if(!s)return;
 const u=size/256;ctx.save();ctx.scale(u,u);
 ctx.fillStyle=s.ink;ctx.fillRect(0,0,256,256);
 ctx.strokeStyle=s.accent;ctx.lineWidth=2;ctx.globalAlpha=.63;
 for(const i of [9,16])ctx.strokeRect(i,i,256-i*2,256-i*2);
 ctx.globalAlpha=.32;
 const p=(commands)=>{ctx.beginPath();for(const [i,[x,y]] of commands.entries()){if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();};
 const ring=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();};
 if(theme==='library'){
  for(const a of [46,128,210])for(const b of [44,128,212]){
   p([[a-21,b-15],[a-15,b-19],[a,b-12],[a+15,b-19],[a+21,b-15],[a+21,b+14],[a+13,b+10],[a,b+17],[a-13,b+10],[a-21,b+14],[a-21,b-15]]);
   p([[a,b-12],[a,b+17]]);p([[a-16,b-7],[a-4,b-2]]);p([[a+16,b-7],[a+4,b-2]]);
  }
 }else if(theme==='alchemy'){
  for(const x of [51,128,205])for(const y of [63,193]){
   p([[x,y-24],[x+23,y+16],[x-23,y+16],[x,y-24]]);p([[x-17,y+5],[x+17,y+5]]);
  }
  for(const x of [43,214])p([[x,103],[128,128],[x,153]]);
 }else if(theme==='bedroom'){
  for(const x of [45,128,211]){
   ctx.beginPath();ctx.moveTo(x,25);ctx.bezierCurveTo(x-71,83,x+71,173,x,231);ctx.stroke();
   for(const y of [65,110,156,199]){ctx.beginPath();ctx.ellipse(x,y,22,10,Math.PI/4,0,Math.PI*2);ctx.stroke();}
  }
 }else if(theme==='vault'){
  for(let i=32;i<229;i+=32){p([[i,18],[i,238]]);p([[18,i],[238,i]]);}
  ctx.lineWidth=4;
  for(const x of [42,214])for(const y of [36,220]){p([[x-12,y],[x+12,y]]);p([[x,y-12],[x,y+12]]);}
 }else{
  for(const r of [45,69,101])ring(128,128,r);
  const stars=[[40,96],[71,79],[108,97],[152,56],[186,90],[214,73],[190,140],[158,164],[128,202],[77,179],[60,151]];
  p(stars);for(const [x,y] of stars){ring(x,y,3);p([[x-5,y],[x+5,y]]);p([[x,y-5],[x,y+5]]);}
 }
 ctx.globalAlpha=.13;
 // Low-contrast yarn structure is drawn last instead of introducing a noisy PBR map.
 ctx.strokeStyle='#e8cc9f';ctx.lineWidth=.5;
 for(let i=0;i<256;i+=4){p([[i,0],[i,256]]);p([[0,i],[256,i]]);}
 ctx.restore();
}
