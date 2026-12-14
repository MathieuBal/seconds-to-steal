// Local coordinates only. These three kits attach to existing meshes/pivots;
// there is no geometry that participates in movement or hit detection.
const bronze='#b89051',deep='#544032',edge='#dfbc78',iron='#363945',white='#e1deda';
const square=(color,x,y,z,w,h,d,texture='',rz=0)=>({kind:'box', color,x,y,z,w,h,d,texture,rx:0,ry:0,rz,shadow:false});
const pin=(color,x,y,z,size)=>({kind:'sphere',color,x,y,z,w:size,h:size,d:size,texture:'',rx:0,ry:0,rz:0,shadow:false});
const drum=(color,x,y,z,w,h)=>({kind:'cyl',color,x,y,z,w,h,d:w,texture:'',rx:0,ry:0,rz:0,shadow:false});
const chestFinish={
 library:['#705044','#a17350','#753d4c'], alchemy:['#614e3f','#987753','#345851'],
 bedroom:['#765048','#a47462','#743f5b'], vault:['#484453','#776376','#40334d'],
 observatory:['#514d64','#827694','#383c6d']
};
export function chestTrim(theme,runic=false){
 const [wood,highlight,lining]=chestFinish[theme]||chestFinish.library;
 const base=[],lid=[];const B=(...a)=>base.push(square(...a)),L=(...a)=>lid.push(square(...a));
 // A dark hollow and velvet liner are visible only after the actual lid opens.
 B(deep,0,.433,0,.68,.028,.565);
 B(lining,0,.449,0,.57,.018,.455,'textile');
 for(const x of [-.311,.311]){
  B(wood,x,.414,0,.058,.094,.59,'wood');B(edge,x,.461,0,.041,.016,.59);
 }
 for(const z of [-.276,.276]){B(wood,0,.414,z,.64,.094,.055,'wood');B(edge,0,.46,z,.64,.016,.037);}
 for(const x of [-.266,.266]){
  B(iron,x,.221,0,.093,.37,.681);
  for(const z of [-.349,.349]){
   const sign=Math.sign(z);B(bronze,x,.22,z,.071,.32,.022);B(edge,x-.022,.22,z+sign*.012,.015,.32,.013);
   for(const y of [.11,.33])base.push(pin(edge,x,y,z+sign*.019,.052));
  }
  for(const z of [-.234,.234])B(deep,x,.036,z,.15,.07,.17);
  // Curved hardwood staves and two continuous riveted bands follow the hinge.
  for(const z of [-.278,0,.278]){
   lid.push(pin(edge,x,.262-.101*(z/.278)**2,.33+z,.043));
  }
 }
 for(let i=-4;i<=4;i++){
  const dz=.078*i,y=.21-1.10*dz*dz,rx=Math.atan(2.2*dz);
  const stave=(c,x,dy,w,h,texture='')=>lid.push({...square(c,x,y+dy,.33+dz,w,h,.081/Math.cos(rx),texture),rx});
  stave(i%2?wood:highlight,0,0,.821,.056,'wood');
  for(const x of [-.266,.266]){
   stave(iron,x,.023,.104,.04);stave(bronze,x,.039,.075,.025);
   stave(edge,x-.028,.052,.013,.008);
  }
 }
 for(const x of [-.39,.39])for(let i=-2;i<=2;i++){
  const h=.208-.042*i*i;
  L(wood,x,h/2,.33+.133*i,.036,h,.133,'wood');
 }
 L(bronze,0,.054,.691,.814,.044,.036);
 L(iron,0,.070,.696,.182,.172,.040);
 L(bronze,0,.070,.724,.139,.129,.034);
 L(edge,0,.082,.744,.077,.074,.009,'',Math.PI/4);
 L('#291f25',0,.073,.751,.022,.052,.010);
 if(!runic){B(highlight,0,.228,.339,.23,.112,.026,'wood');B(bronze,0,.220,.355,.11,.027,.014);}
 return {base,lid,wood,highlight};
}

export function doorTrim(style){
 const parts=[];const B=(...a)=>parts.push(square(...a));
 for(const side of [-1,1]){
  const z=side;
  for(const x of [.071,.77]){B(style.light,x,.57,z*.083,.079,1.08,.044,'wood');B(edge,x,.57,z*.108,.015,1.01,.012);}
  for(const y of [.20,.93]){
   B(iron,.42,y,z*.091,.83,.076,.022);
   for(const x of [.12,.26,.59,.72])parts.push(pin(bronze,x,y,z*.121,.054));
  }
  for(const y of [.40,.74]) {
   B(deep,.42,y,z*.093,.48,.235,.018);
   B(style.wood,.42,y,z*.11,.428,.183,.017,'wood');
   for(const x of [.239,.602])B(style.light,x,y,z*.125,.023,.163,.012);
  }
  for(const y of [.25,.88])B(bronze,.09,y,z*.13,.11,.105,.039);
  for(const side of [-1,1]){
   B(bronze,.42+side*.082,.565,z*.133,.029,.25,.020,'',side*.78);
   B(bronze,.42+side*.082,.565,z*.134,.029,.25,.020,'',-side*.78);
  }
  B(iron,.704,.553,z*.130,.151,.22,.036);
  B(bronze,.704,.553,z*.153,.118,.158,.019);
  parts.push(pin(edge,.704,.598,z*.190,.088));
  B('#272026',.704,.511,z*.169,.023,.045,.010);
 }
 return {pieces:parts};
}
export function altarTrim(theme){
 const violet=theme==='observatory'?'#777aa7':'#84738c',parts=[];
 for(const [w,y,h,c] of [[.85,.055,.10,iron],[.77,.13,.07,'#544959'],[.56,.211,.085,deep],[.51,.258,.037,bronze],[.58,.73,.083,deep],[.70,.786,.077,bronze],[.63,.842,.043,'#463a49']])parts.push(drum(c,0,y,0,w,h));
 for(let k=0;k<8;k++){
  const t=k*Math.PI/4,x=Math.sin(t),z=Math.cos(t);
  parts.push(square(violet,x*.263,.463,z*.263,.083,.383,.082,'stone'));
  parts.push(pin(edge,x*.293,.687,z*.293,.055));
 }
 for(let k=0;k<4;k++){
  const t=k*Math.PI/2,x=Math.sin(t),z=Math.cos(t);
  parts.push(square(bronze,x*.270,.868,z*.270,.076,.035,.060,'',.04));
  parts.push(pin(white,x*.278,.884,z*.278,.033));
 }
 return {pieces:parts};
}

// An eight-sided table cut. Alternating facets are painted in linear space
// for a gold/amber flash even when the object is completely in shadow.
export function jewelCut(T){
 const points=[],colors=[],tint=new T.Color(),n=8;
 const rings=[[-.23,.013,0],[-.045,.218,.5],[.007,.218,.5],[.134,.129,0],[.155,.10,0],[.155,0,0]];
 function vertex(row,column,shade){
  const [y,r,shift]=rings[row],a=(column+shift)*Math.PI*2/n;
  points.push(r*Math.sin(a),y,r*Math.cos(a));tint.set(shade);colors.push(tint.r,tint.g,tint.b);
 }
 const bands=[['#ad4621','#ffd363'],['#ffb233','#ffeb86'],['#ff8627','#fff2ab'],['#ffe24b','#ffb941'],['#fffaaf','#ffe795']];
 for(let j=0;j<bands.length;j++)for(let i=0;i<n;i++){
  const [a,b]=bands[j];
  vertex(j,i,a);vertex(j,i+1,a);vertex(j+1,i,a);
  if(j===4)continue;
  vertex(j,i+1,b);vertex(j+1,i+1,b);vertex(j+1,i,b);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}

export function dialTrim(squareDial){
 const pieces=[];
 for(const x of [-.35,.35])for(const z of [-.35,.35]){
  pieces.push(square(bronze,x,.063,z,.092,.026,.092,'',0));
  pieces.push(pin(edge,x,.083,z,.043));
 }
 if(!squareDial)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,m=i%3===0;
  pieces.push({...square(m?edge:bronze,.371*Math.sin(a),.068,.371*Math.cos(a),.015,.014,m?.058:.033),ry:a});
 }
 return {pieces};
}
