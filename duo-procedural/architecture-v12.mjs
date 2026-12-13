// Visual architecture only. Local dimensions are in grid units.
const ARCH={
 library:{stone:'#786054',edge:'#a7896d',metal:'#c09a5e',panel:'#503b34',glass:['#98726d','#bd9c63','#637e81'],motif:'book'},
 alchemy:{stone:'#526e6b',edge:'#81958a',metal:'#b99d61',panel:'#3d5451',glass:['#74a694','#b58eb8','#c6b36f'],motif:'flask'},
 bedroom:{stone:'#89656b',edge:'#b48e83',metal:'#d0aa71',panel:'#69434f',glass:['#c38c9f','#deb68b','#8b779c'],motif:'crest'},
 vault:{stone:'#5e5d71',edge:'#9290a0',metal:'#c6a46c',panel:'#454555',glass:['#a69a78','#797f9c','#b49b8b'],motif:'shield'},
 observatory:{stone:'#526080',edge:'#8c99b4',metal:'#c9ad74',panel:'#3c4565',glass:['#899ec4','#ab95c4','#d9c38c'],motif:'star'}
};
function localPiece(pieces,kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=false){
 pieces.push({kind,color,x,y,z,w,h,d,rx,ry,rz,shadow,zone:'architecture',owner:null});
}
function wallArchitecture(plan,room){
 const style=ARCH[room.theme],pieces=[],slots=[];
 const has=(x,z)=>plan.cells.get((room.x*5+x)+','+(room.z*5+z))===room.id;
 const seed=(plan.seed^Math.imul(room.id+1,0x9e3779b9))>>>0;
 for(const [dx,dz] of [[-1,0],[0,-1]]){
  const neighbor=plan.rooms.find(r=>r.x===room.x+dx&&r.z===room.z+dz);
  const link=neighbor&&plan.links.find(l=>(l.a===room.id&&l.b===neighbor.id)||(l.b===room.id&&l.a===neighbor.id));
  if(link)continue; // same tall-wall policy as buildRoom
  for(let i=0;i<5;i++){
   const cx=dx?0:i,cz=dz?0:i;if(!has(cx,cz))continue;
   // Face lies inside the existing boundary wall. West and north face into the room.
   const face=dx?-0.425:i,z=dz?-0.425:i,rot=dx?Math.PI/2:0;
   const put=(kind,c,u,y,v,w,h,d,rz=0)=>localPiece(pieces,kind,c,face+u*Math.cos(rot)+v*Math.sin(rot),y,z-u*Math.sin(rot)+v*Math.cos(rot),w,h,d,0,rot,rz,false);
   const B=(c,u,y,w,h,d=.045,v=0)=>put('box',c,u,y,v,w,h,d);
   const kind=((seed>>>((i*5+(dx?0:3))%27)) + i)%3;
   slots.push({dx,dz,i,kind});
   // Repeating pilasters and lower wainscot; no ground-level obstruction.
   for(const u of [-.445,.445]){B(style.edge,u,.84,.075,.83,.075);B(style.metal,u,1.235,.105,.055,.09);}
   B(style.panel,0,.22,.72,.20,.052);
   const from=pieces.length;
   if(kind===0||room.theme==='observatory'&&kind===1){
    // Opaque stylized stained-glass inset: a lancet window, individual colored panes.
    B(style.panel,0,.87,.57,.70,.062);
    B(style.edge,0,.87,.49,.64,.075,.012);
    for(let row=0;row<3;row++)for(let col=0;col<2;col++){
     B(style.glass[(row+col+(seed%3))%3],(col-.5)*.18,.65+row*.16,.16,.145,.035,.063);
    }
    put('box',style.glass[2],0,1.12,.064,.22,.22,.037,Math.PI/4);
    B(style.metal,0,.86,.035,.54,.035,.09);
    B(style.metal,0,.81,.38,.025,.035,.09);B(style.metal,0,.97,.38,.025,.035,.09);
    B(style.edge,0,.55,.64,.055,.12,.035);
   }else if(kind===1){
    // Carved thematic heraldic panel.
    B(style.panel,0,.88,.59,.62,.065);
    B(style.metal,0,.88,.48,.49,.045,.043);
    B(style.stone,0,.88,.40,.41,.047,.073);
    if(style.motif==='book'){B(style.glass[2],-.09,.88,.15,.20,.045,.103);B(style.glass[2],.09,.88,.15,.20,.045,.103);B(style.metal,0,.88,.024,.23,.04,.13);}
    else if(style.motif==='flask'){put('sphere',style.glass[0],0,.85,.12,.21,.23,.06);B(style.metal,0,1.02,.065,.12,.045,.11);}
    else if(style.motif==='star'){put('box',style.metal,0,.88,.12,.23,.23,.04,Math.PI/4);B(style.stone,0,.88,.11,.11,.05,.15);}
    else{put('box',style.glass[0],0,.88,.12,.25,.25,.05,Math.PI/4);B(style.metal,0,.88,.08,.25,.04,.15);}
   }else{
    // Wall-mounted brass double sconce above wainscot.
    B(style.panel,0,.87,.26,.36,.06);B(style.metal,0,.85,.32,.045,.13,.065);
    for(const u of [-.105,.105]){B('#e6cf9d',u,.96,.06,.17,.07,.10);put('cone','#e7ae68',u,1.075,.10,.055,.10,.055);}
   }
   // These pieces can be replaced without affecting columns or wall bases.
   for(let j=from;j<pieces.length;j++)pieces[j].ornament=dx+':'+i;
  }
 }
 return {pieces,slots};
}
function portalArchitecture(theme,secret=false){
 const s=ARCH[theme],lower=[],upper=[];
 const B=(list,c,x,y,z,w,h,d,rz=0)=>localPiece(list,'box',c,x,y,z,w,h,d,0,0,rz,false);
 // Inner clearance is 0.98 world units: jambs remain outside the one-cell portal.
 for(const sign of [-1,1]){
  const x=sign*.585;
  B(lower,s.stone,x,.11,0,.19,.22,.27);
  B(lower,s.edge,x,.25,0,.15,.06,.23);
  B(upper,s.stone,x,.78,0,.16,1.0,.19);
  B(upper,s.metal,x,1.26,0,.20,.055,.24);
  B(upper,s.edge,x,1.32,0,.23,.075,.25);
 }
 // Segmented masonry arch, rising above the thief. Cutaway controlled by renderer.
 for(let i=0;i<9;i++){
  const angle=(i+.5)*Math.PI/9,r=.585;
  B(upper,i===4?s.metal:i%2?s.edge:s.stone,Math.cos(angle)*r,1.35+Math.sin(angle)*r,0,.23,.16,.22,angle+Math.PI/2);
 }
 if(!secret){B(upper,s.metal,0,2.015,0,.22,.12,.25);B(upper,s.edge,0,2.09,0,.30,.04,.25);}
 return {lower,upper};
}
export {ARCH,wallArchitecture,portalArchitecture};
