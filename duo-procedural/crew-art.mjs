// Silhouettes only: number and shape identify the pawn, never its job or deck.
export const FIGURES=Object.freeze([
 {name:'La Vigie',shape:'chevron',color:'#387e7d',light:'#78b1a3',dark:'#285d5b',fabric:'#f0c797',skin:'#d3a580',height:1.04,width:.96,cape:.9},
 {name:'Le Renard',shape:'peak',color:'#ad5c54',light:'#d78769',dark:'#783a3c',fabric:'#ead1a2',skin:'#b88265',height:.94,width:1.15,cape:.65},
 {name:'L’Ombre',shape:'crest',color:'#8b76b8',light:'#ac9ad1',dark:'#53456e',fabric:'#dac8f4',skin:'#8e604e',height:1.10,width:.91,cape:1.1},
 {name:'Le Corbeau',shape:'brim',color:'#b69a55',light:'#d4b77a',dark:'#755f3c',fabric:'#ead69b',skin:'#c39779',height:1.05,width:1.02,cape:1.08},
].map(Object.freeze));

// Measurements are local to the miniature. Each rig uses the same game animations.
const CUTS=[
 {hip:.385,leg:.110,boot:.083,shoulder:.247,neck:.521,arm:.347,body:[[0,.172,.12,0],[.12,.173,.129,0],[.28,.222,.145,.012],[.444,.242,.126,0],[.501,.12,.099,0]],head:[.154,.187,.134],jaw:.71,coat:'scarf'},
 {hip:.345,leg:.134,boot:.098,shoulder:.301,neck:.477,arm:.326,body:[[0,.215,.133,0],[.13,.208,.151,0],[.274,.265,.162,.003],[.398,.286,.149,0],[.458,.132,.107,-.004]],head:[.173,.151,.138],jaw:.88,coat:'vest'},
 {hip:.411,leg:.098,boot:.079,shoulder:.221,neck:.552,arm:.361,body:[[-.10,.196,.137,-.012],[.12,.149,.112,-.003],[.33,.183,.131,.010],[.455,.216,.127,-.007],[.530,.11,.088,-.010]],head:[.126,.180,.116],jaw:.68,coat:'cloak'},
 {hip:.375,leg:.119,boot:.090,shoulder:.266,neck:.508,arm:.350,body:[[-.115,.20,.139,-.010],[.11,.176,.129,0],[.303,.223,.142,.006],[.422,.251,.129,0],[.487,.124,.088,0]],head:[.143,.161,.136],jaw:.79,coat:'duster'},
];
const iron='#302832',strapBrown='#614237',brass='#c5a06a',stitch='#dfbd82';
function angularProfile(THREE,rings,steps=8,offset=Math.PI/8){
 const vertices=[],tri=[];
 for(const [y,x,z,cz] of rings)for(let k=0;k<steps;k++){
  const t=k*Math.PI*2/steps+offset;vertices.push(Math.sin(t)*x,y,cz+Math.cos(t)*z);
 }
 for(let r=1;r<rings.length;r++)for(let k=0;k<steps;k++){
  const a=(r-1)*steps+k,b=(r-1)*steps+(k+1)%steps,c=a+steps,d=b+steps;tri.push(a,b,c,b,d,c);
 }
 for(let k=1;k+1<steps;k++)tri.push(0,k+1,k,(rings.length-1)*steps,(rings.length-1)*steps+k,(rings.length-1)*steps+k+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(tri);
 const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();return flat;
}
function clothPanel(THREE,width,length,curve,asym){
 const vertices=[],idx=[];
 for(let r=0;r<4;r++)for(let c=0;c<7;c++){
  const u=c/3-1,t=r/3,fold=Math.cos(c*Math.PI)*curve*t;
  vertices.push(u*width*(.69+.38*t),-length*t+asym*u*t*t,-.09-(1-u*u)*.068-t*.125+fold);
 }
 for(let r=0;r<3;r++)for(let c=0;c<6;c++){const a=r*7+c,b=a+1,d=a+7,e=b+7;idx.push(a,b,d,b,e,d,a,d,b,b,d,e);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(idx);const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();return flat;
}
export function makeCostumeRig(id, kit){
 const {THREE,mesh,cachedGeo,box,cyl,ball}=kit,f=FIGURES[id],c=CUTS[id];
 const root=new THREE.Group(),upper=new THREE.Group();root.add(upper);upper.position.y=c.hip;
 const legs=[],arms=[],cape=new THREE.Group();cape.position.set(0,c.neck-.106,.004);upper.add(cape);
 for(const side of [-1,1]){
  const pivot=new THREE.Group();pivot.position.set(side*c.leg,c.hip,0);root.add(pivot);legs.push(pivot);
  const pants=mesh(cachedGeo('crew:leg:'+id,()=>angularProfile(THREE,[[-c.hip+.08,c.boot*.80,.065,.015],[-c.hip*.53,c.boot*.76,.078,-.01],[-.045,c.boot*.98,.085,0],[.014,c.boot*.95,.082,0]])),id===2?'#3e364e':'#433640',0,0,0,pivot,true);
  box(c.boot*1.86,.079,.226,iron,0,-c.hip+.049,.057,pivot,true);
  const leather=ball(.098,id===3?'#594536':'#593e37',0,-c.hip+.089,.085,pivot);leather.scale.set(c.boot/.098,.42,1.19);
  box(c.boot*1.72,.035,.18,id===1?'#ac7551':'#705448',0,-c.hip+.145,.023,pivot);
  if(id===1||id===3)box(.045,.037,.025,brass,side*.018,-c.hip+.146,.114,pivot);
 }
 mesh(cachedGeo('crew:torso:'+id,()=>angularProfile(THREE,c.body)),f.color,0,0,0,upper,true);
 // Uneven drape and a faceted hem deform as a unit with the existing cloth animation.
 const fabricWidth=c.shoulder*(id===2?1.18:1.04),fabricLength=[.48,.29,.71,.65][id],hem=[.073,.03,-.078,.04][id];
 mesh(cachedGeo('crew:cloth:'+id,()=>clothPanel(THREE,fabricWidth,fabricLength,.029,hem)),f.dark,0,0,0,cape);
 if(id===2||id===3){
  // Lining and embroidery follow the cape sway rather than floating off its surface.
  const inside=mesh(cachedGeo('crew:cloth-lining:'+id,()=>clothPanel(THREE,fabricWidth*.96,fabricLength*.97,.027,hem*.94)),id===2?'#696389':'#85483e',0,-.013,.018,cape);inside.castShadow=false;
  for(const side of [-1,1])for(let i=0;i<4;i++){const t=.55+i*.105,u=side*.82,fold=Math.cos((u+1)*3*Math.PI)*.029*t;
   ball(.018,id===2?'#b8aadb':'#d9b178',u*fabricWidth*(.69+.38*t),-fabricLength*t+hem*u*t*t,-.101-(1-u*u)*.068-t*.125+fold,cape).castShadow=false;
  }
 }
 const seam=(w,h,x,y,z,rz,colour=stitch)=>{const a=box(w,h,.015,colour,x,y,z,upper);a.rotation.z=rz;return a;};
 const front=c.body[2][2]+c.body[2][3];
 if(c.coat==='scarf'){
  seam(.076,.263,-.095,.335,front,.27,f.light);seam(.033,.162,.119,.312,front,-.32,f.dark);
  seam(.075,.124,.107,.18,front,-.10,strapBrown);
 }else if(c.coat==='vest'){
  for(const x of [-.11,.11])seam(.128,.25,x,.246,front,.12*Math.sign(x),f.dark);
  seam(.021,.233,0,.24,front+.023,0,f.fabric);
  for(const y of [.15,.23,.31])ball(.023,brass,.019,y,front+.035,upper);
 }else if(c.coat==='cloak'){
  seam(.038,.37,-.074,.304,front,.25,f.light);seam(.024,.42,.072,.272,front,-.22,'#4c3b64');
  const brooch=box(.074,.074,.035,brass,-.004,.469,.118,upper);brooch.rotation.z=Math.PI/4;
 }else{
  for(const side of [-1,1]){
   seam(.076,.245,side*.105,.344,front,-side*.345,f.light);
   seam(.067,.20,side*.117,.083,front,side*.18,f.dark);
   for(const y of [.25,.17])ball(.021,brass,side*.055,y,front+.016,upper);
  }
 }
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*c.shoulder,c.neck-.132,0);arms.push(arm);upper.add(arm);
  const sleeve=mesh(cachedGeo('crew:sleeve:'+id,()=>angularProfile(THREE,[[-c.arm+.056,.060,.062,.025],[-c.arm*.56,.064,.071,.009],[-.06,id===1?.108:.079,.081,0],[.039,.082,.070,0]],6)),f.color,0,0,0,arm,true);sleeve.rotation.z=side*.16;
  const cuff=cyl(.075,.066,.059,id===2?f.dark:f.light,side*.034,-c.arm+.074,.019,arm);cuff.scale.z=.92;
  const glove=ball(.067,id===0?strapBrown:iron,side*.039,-c.arm+.023,.04,arm);glove.scale.set(.79,1.10,.85);
  ball(.022,brass,side*.040,-c.arm+.074,.079,arm);
 }
 const belt=cyl(c.body[1][1]*1.09,c.body[1][1]*1.08,.055,iron,0,.105,0,upper,true,8);belt.scale.z=.76;
 const beltFront=c.body[1][1]*.76;
 box(.104,.066,.041,brass,0,.105,beltFront+.010,upper);box(.055,.032,.018,iron,0,.105,beltFront+.035,upper);
 box(.11,.12,.08,strapBrown,.175,.094,-.093,upper,true);
 // Distinct shapes still read from the rear and are not usable items.
 if(id===0){const glass=cyl(.036,.054,.15,'#bd9863',-.146,.142,-.140,upper,true,8);glass.rotation.z=-.66;box(.117,.032,.065,'#e1c397',-.148,.147,-.147,upper);}
 if(id===1){box(.171,.155,.095,'#754433',.169,.154,-.128,upper,true);for(const x of [.123,.205])box(.024,.135,.030,brass,x,.151,-.182,upper);}
 if(id===2){const panel=box(.116,.127,.030,'#a69bcb',0,.385,-.156,upper);panel.rotation.z=Math.PI/4;const gem=box(.055,.058,.022,'#443451',0,.385,-.178,upper);gem.rotation.z=Math.PI/4;}
 if(id===3){for(const x of [-.058,.058])box(.053,.108,.031,'#ad774e',x,.413,-.118,upper);}

 const head=new THREE.Group();head.position.y=c.neck+.142;upper.add(head);
 const [w,h,d]=c.head;
 const face=mesh(cachedGeo('crew:face:'+id,()=>angularProfile(THREE,[[-h*.90,w*c.jaw*.76,d*.63,.023],[-h*.61,w*c.jaw,d*.88,.034],[-h*.20,w*.94,d,.032],[h*.29,w,d,.009],[h*.72,w*.79,d*.87,-.009],[h*.88,w*.42,d*.66,-.018]])),f.skin,0,0,0,head,true);
 if(id===0||id===2){
  // A rear hood with an open front keeps the jaw visible from the board camera.
  const hood=mesh(cachedGeo('crew:hood:'+id,()=>new THREE.SphereGeometry(w*1.37,10,7,Math.PI*.38,Math.PI*1.27)),f.dark,0,.02,-.029,head,true);hood.scale.set(1,h/w*1.01,1.02);
 }else{
  const hair=ball(w*.91,id===1?'#59372f':'#483934',0,.061,-.045,head);hair.scale.set(1.13,h/w*.85,1.15);
 }
 const eyeY=id===2?.030:.023;
 for(const side of [-1,1]){
  const x=side*w*.43,z=d*.9+.035;
  const brow=box(w*.45,.022,.033,id===1?'#653c32':'#382932',x,eyeY+.037,z,head);brow.rotation.z=-side*(id===1?.27:.14);
  const eye=ball(.032,id===2?'#f4debd':'#e9c9a3',x,eyeY,z+.013,head);eye.scale.set(1,.51,.47);
  ball(.016,iron,x+side*.004,eyeY,z+.026,head);
 }
 if(id!==2){
  const nose=ball(.045,id===1?'#bb8061':f.skin,0,-.021,d+.045,head);nose.scale.set(id===1?1.06:.71,.87,.82);
  const mouth=box(w*(id===1?.52:.39),.015,.026,id===3?'#4c312a':'#835243',.007,-.077,d+.025,head);mouth.rotation.z=id===1?.13:0;
  if(id===3){for(const side of [-1,1]){const whisker=box(.084,.028,.026,'#503b34',side*.042,-.067,d+.031,head);whisker.rotation.z=side*.27;}}
 }
 let token=null;
 if(id===1){const hand=arms[1],el=cyl(.047,.047,.015,'#ce8664',.041,-c.arm+.025,.095,hand,false,8);el.castShadow=false;el.visible=false;token={mesh:el,rest:el.position.clone(),up:new THREE.Vector3(),inverse:new THREE.Quaternion()};}
 return {root,upper,legs,arms,cape,head,token,badgeY:c.hip+c.neck+.69};
}

export function makeWardrobe(id,{THREE,upper,head,cape,ball,box,cyl,mesh,cachedGeo}){
 const f=FIGURES[id],{dark,light,color,fabric}=f,metal='#cba972',shadow='#302735';
 const clip=(x,y,z,rz=0)=>{const a=box(.082,.096,.028,metal,x,y,z,upper);a.rotation.z=rz;return a;};
 if(f.shape==='chevron'){
  const wrap=cyl(.195,.17,.10,fabric,0,-.157,.036,head,false,8);wrap.scale.z=.88;
  const tip=box(.09,.215,.035,fabric,-.155,.248,.112,upper);tip.rotation.z=-.22;
  const tail=box(.073,.22,.034,fabric,-.16,.11,-.23,cape);tail.rotation.z=.29;
  for(const x of [-.11,.11]){const e=box(.030,.145,.018,light,x,.080,.183,head);e.rotation.z=x>0?-.44:.44;}
 }else if(f.shape==='peak'){
  // Flat cap with a low peak, plus a cross-body dispatch case.
  const crown=cyl(.202,.231,.108,light,0,.164,-.009,head,true,9);crown.scale.z=.9;
  const visor=ball(.16,dark,0,.064,.148,head);visor.scale.set(1.38,.22,.82);
  const brim=box(.37,.041,.267,dark,0,.116,.008,head);brim.rotation.x=-.08;
  const strap=box(.049,.37,.025,'#573b32',.015,.227,.166,upper);strap.rotation.z=.61;
  box(.18,.146,.114,dark,-.196,.051,.121,upper,true);box(.163,.035,.115,light,-.196,.125,.129,upper);clip(-.195,.089,.192);
 }else if(f.shape==='crest'){
  const collar=cyl(.217,.168,.172,dark,0,-.139,-.043,head,false,8);collar.scale.z=.9;
  const point=mesh(cachedGeo('crew:hood-tip',()=>new THREE.ConeGeometry(.149,.262,5)),dark,0,.174,-.067,head,true);point.rotation.x=-.39;
  const mask=ball(.159,dark,0,-.068,.173,head);mask.scale.set(.84,.49,.43);
  const clasp=clip(.01,.335,.167,Math.PI/4);clasp.scale.set(.7,.7,.7);
  for(const x of [-.14,.14]){const trim=box(.023,.233,.025,light,x,.175,.157,upper);trim.rotation.z=x>0?-.24:.24;}
 }else{
  const hat=cyl(.174,.225,.173,dark,0,.185,-.009,head,true,9);hat.scale.z=.92;
  const brim=cyl(.33,.31,.053,dark,0,.107,.005,head,true,12);brim.scale.z=.86;
  const band=cyl(.229,.239,.047,fabric,0,.125,-.009,head,false,9);band.scale.z=.94;
  const lapel=box(.074,.224,.035,light,.114,.288,.137,upper);lapel.rotation.z=-.31;
  const second=box(.074,.224,.035,light,-.114,.288,.137,upper);second.rotation.z=.31;
  box(.108,.105,.052,shadow,.18,.126,.127,upper);clip(.173,.15,.153);
 }
 return f;
}
