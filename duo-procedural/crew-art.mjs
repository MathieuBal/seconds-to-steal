// Silhouettes only: number and shape identify the pawn, never its job or deck.
export const FIGURES=Object.freeze([
 {name:'La Vigie',shape:'chevron',color:'#286e73',light:'#7ec7bb',dark:'#20434d',fabric:'#eacb9c',skin:'#bd8567'},
 {name:'Le Renard',shape:'peak',color:'#934b42',light:'#d68b69',dark:'#5b3537',fabric:'#bda788',skin:'#b98262'},
 {name:'L’Ombre',shape:'crest',color:'#665786',light:'#a89bc3',dark:'#342c4a',fabric:'#b1a3c4',skin:'#966853'},
 {name:'Le Corbeau',shape:'brim',color:'#8a6743',light:'#d3ae71',dark:'#342e39',fabric:'#dec797',skin:'#b48064'},
].map(Object.freeze));

// Measurements are local to the miniature. Each rig uses the same game animations.
const CUTS=[
 {hip:.505,leg:.104,boot:.073,shoulder:.247,neck:.521,arm:.384,body:[[-.13,.210,.143,0],[.12,.166,.123,0],[.28,.208,.151,.012],[.444,.237,.136,0],[.501,.12,.099,0]],head:[.132,.169,.127],jaw:.70,coat:'scarf'},
 {hip:.427,leg:.139,boot:.101,shoulder:.322,neck:.485,arm:.366,body:[[-.06,.233,.158,0],[.13,.234,.171,0],[.274,.286,.179,.003],[.398,.305,.154,0],[.458,.145,.107,-.004]],head:[.158,.148,.136],jaw:.88,coat:'vest'},
 {hip:.542,leg:.088,boot:.066,shoulder:.219,neck:.535,arm:.380,body:[[-.22,.216,.142,-.012],[.12,.141,.113,-.003],[.33,.184,.131,.010],[.455,.216,.127,-.007],[.521,.105,.088,-.010]],head:[.112,.158,.110],jaw:.69,coat:'cloak'},
 {hip:.552,leg:.114,boot:.076,shoulder:.267,neck:.508,arm:.402,body:[[-.23,.245,.164,-.010],[.11,.164,.125,0],[.303,.215,.142,.006],[.422,.252,.134,.004],[.487,.115,.088,0]],head:[.128,.162,.126],jaw:.78,coat:'duster'},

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
 const legs=[],legRig=[],arms=[],elbows=[],cape=new THREE.Group();cape.position.set(0,c.neck-.106,id===2||id===3?-.034:.004);upper.add(cape);
 const ankleY=.069,thighLength=(c.hip-ankleY)*.548,shinLength=(c.hip-ankleY)*.528;
 for(const side of [-1,1]){
  const pivot=new THREE.Group();pivot.position.set(side*c.leg,c.hip,0);root.add(pivot);legs.push(pivot);
  const knee=new THREE.Group();knee.position.y=-thighLength;pivot.add(knee);
  const ankle=new THREE.Group();ankle.position.y=-shinLength;knee.add(ankle);
  const pants=id===2?'#423751':'#483b46',boots=id===3?'#594536':'#593e37';
  mesh(cachedGeo('crew:thigh:'+id,()=>angularProfile(THREE,[[-thighLength+.008,c.boot*.71,.064,0],[-thighLength*.43,c.boot*.87,.078,-.005],[.065,c.boot*.93,.084,0]])),pants,0,0,0,pivot);
  const kneeCap=ball(.072,pants,0,0,0,knee);kneeCap.scale.set(c.boot/.095,.90,.94);
  mesh(cachedGeo('crew:shin:'+id,()=>angularProfile(THREE,[[-shinLength+.018,c.boot*.61,.067,0],[-shinLength*.53,c.boot*.67,.073,-.005],[.007,c.boot*.76,.062,0]])),boots,0,0,0,knee);
  box(c.boot*1.78,.045,.211,iron,0,-.045,.055,ankle,true);
  const leather=ball(.098,boots,0,-.013,.070,ankle);leather.scale.set(c.boot/.098,.42,1.20);
  box(c.boot*1.50,.027,.063,id===1?'#ac7551':'#705448',0,-.003,.105,ankle);
  legRig.push({pivot,knee,ankle,thighLength,shinLength,ankleY,pose:{}});
 }

 mesh(cachedGeo('crew:torso:'+id,()=>angularProfile(THREE,c.body)),f.color,0,0,0,upper,true);
 // Uneven drape and a faceted hem deform as a unit with the existing cloth animation.
 const fabricWidth=c.shoulder*[.86,.74,1.52,1.21][id],fabricLength=[.51,.22,.93,.91][id],hem=[.09,.03,-.16,.11][id];
 mesh(cachedGeo('crew:cloth:'+id,()=>clothPanel(THREE,fabricWidth,fabricLength,.029,hem)),f.dark,0,0,0,cape);
 if(id===2||id===3){
  // Single cloth surface: an almost coincident lining flickers when the cape turns.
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
  const cut=c.arm*.54,joint=new THREE.Group();joint.position.y=-cut;arm.add(joint);elbows.push(joint);
  const sleeve=mesh(cachedGeo('crew:upper-sleeve:'+id,()=>angularProfile(THREE,[[-cut+.007,.052,.059,.011],[-.077,id===1?.101:.081,.081,0],[.039,.078,.073,0]],7)),f.color,0,0,0,arm);
  sleeve.rotation.z=side*.09;
  const radius=c.arm-cut;
  mesh(cachedGeo('crew:forearm:'+id,()=>angularProfile(THREE,[[-radius+.033,.041,.046,0],[-radius*.5,.056,.059,.013],[.03,.053,.054,0]],7)),f.color,0,0,0,joint);
  const join=ball(.053,f.color,0,0,0,joint);join.scale.set(1,.93,1);
  const cuff=cyl(.061,.053,.053,id===2?f.dark:f.light,0,-radius+.043,.016,joint);cuff.scale.z=.92;
  const glove=ball(.060,id===0?strapBrown:iron,.012*side,-radius-.006,.028,joint);glove.scale.set(.79,1.10,.85);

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

 const head=new THREE.Group();head.position.y=c.neck+.129;upper.add(head);
 const [w,h,d]=c.head;
 const face=mesh(cachedGeo('crew:face:'+id,()=>angularProfile(THREE,[[-h*.90,w*c.jaw*.76,d*.63,.023],[-h*.61,w*c.jaw,d*.88,.034],[-h*.20,w*.94,d,.032],[h*.29,w,d,.009],[h*.72,w*.79,d*.87,-.009],[h*.88,w*.42,d*.66,-.018]])),f.skin,0,0,0,head,true);
 if(id===2){
  // A rear hood with an open front keeps the jaw visible from the board camera.
  const hood=mesh(cachedGeo('crew:hood:'+id,()=>new THREE.SphereGeometry(w*1.37,10,7,Math.PI*.38,Math.PI*1.27)),f.dark,0,.02,-.029,head,true);hood.scale.set(1,h/w*1.01,1.02);
 }else{
  const hair=ball(w*.92,['#302b31','#59372f','#352638','#483934'][id],0,.061,-.045,head);hair.scale.set(1.13,h/w*.85,1.15);
 }
 const eyeY=id===2?.030:.023;
 // A dark eye-line and raised cheekbones read at the board camera, instead of pale spheres.
 if(id!==1){
  for(const sign of [-1,1]){
   const mask=ball(w*.61,id===0?'#222b36':id===2?'#292337':'#44313a',sign*w*.43,eyeY-.003,d*.75+.043,head);
   mask.scale.set(1,.52,.33);mask.rotation.z=sign*(id===2?.25:.14);
  }
  box(w*.50,.016,.026,'#352932',0,eyeY+.003,d+.042,head);
 }
 for(const side of [-1,1]){
  const x=side*w*.43,z=d*.9+.035;
  const brow=box(w*.45,.022,.033,id===1?'#653c32':'#382932',x,eyeY+.037,z,head);brow.rotation.z=-side*(id===1?.27:.14);
  const eye=ball(.032,id===2?'#f4debd':'#e9c9a3',x,eyeY,z+.013,head);eye.scale.set(.74,.32,.38);
  ball(.011,'#22202b',x+side*.004,eyeY,z+.028,head);
 }
 if(id!==2){
  const nose=ball(.045,id===1?'#bb8061':f.skin,0,-.021,d+.045,head);nose.scale.set(id===1?1.06:.71,.87,.82);
  const mouth=box(w*(id===1?.52:.39),.015,.026,id===3?'#4c312a':'#835243',.007,-.077,d+.025,head);mouth.rotation.z=id===1?.13:0;
  if(id===3){for(const side of [-1,1]){const whisker=box(.084,.028,.026,'#503b34',side*.042,-.067,d+.031,head);whisker.rotation.z=side*.27;}}
 }
 return {root,upper,legs,legRig,arms,elbows,cape,head,badgeY:c.hip+c.neck+[.53,.50,.63,.61][id]};
}

// Full-size costume shapes read from front or back and travel with the existing rig.
export function makeWardrobe(id,{THREE,upper,head,cape,ball,box,cyl,mesh,cachedGeo}){
 const f=FIGURES[id],{dark,light,color,fabric}=f,metal='#cba972',shadow='#302735';
 const jewel=(radius,c,x,y,z,p=upper)=>mesh(cachedGeo('crew:noir:jewel:'+radius,()=>new THREE.OctahedronGeometry(radius)),c,x,y,z,p);
 const panel=(name,rings,c,x,y,z,parent=upper,steps=8,outline=true)=>mesh(cachedGeo('crew:noir:'+name+':'+id,()=>angularProfile(THREE,rings,steps)),c,x,y,z,parent,outline);
 const band=(a,b,h,c,y,sz=1)=>{const m=cyl(a,b,h,c,0,y,0,head,false,12);m.scale.z=sz;return m;};
 const stitch=(s,x,y,z,rz,mat=metal)=>{const b=box(s,.026,.016,mat,x,y,z,upper);b.rotation.z=rz;return b;};
 if(id===0){
  // Sharp high collar, diagonal scarf and brass inspection lantern on the hip.
  for(const sign of [-1,1]){
   const collar=box(.119,.238,.052,dark,sign*.138,.501,.068,upper,true);collar.rotation.z=-sign*.31;
   const lapel=box(.076,.257,.038,light,sign*.116,.379,.142,upper);lapel.rotation.z=sign*.29;
  }
  const knit=band(.163,.154,.095,fabric,-.139,.90);knit.position.z=.04;
  const drape=box(.105,.286,.048,fabric,-.137,.263,.173,upper);drape.rotation.z=-.49;
  const tail=panel('scarf-tail',[[-.29,.040,.022,-.038],[-.16,.051,.030,-.019],[0,.057,.032,0]],fabric,-.177,.075,-.233,cape,6);tail.rotation.z=.51;
  const lamp=new THREE.Group();lamp.position.set(.234,.063,.078);lamp.rotation.z=.15;upper.add(lamp);
  box(.178,.237,.167,shadow,0,0,0,lamp,true);
  box(.204,.036,.189,metal,0,.126,0,lamp);box(.207,.036,.194,metal,0,-.119,0,lamp);
  for(const x of [-.069,.069])box(.020,.18,.019,metal,x,.001,.094,lamp);
  box(.109,.13,.024,'#d4ad6d',0,.001,.095,lamp);
  jewel(.040,'#f8d592',0,.013,.112,lamp);
  const lens=band(.091,.091,.034,light,.114,.86);lens.rotation.z=.10;
 }else if(id===1){
  // Weathered flatcap with a full-width peak; boxy leather dispatch satchel.
  const crown=panel('flatcap',[[-.038,.226,.199,.004],[.015,.240,.222,-.011],[.073,.187,.178,-.035],[.107,.11,.12,-.038]],light,0,.145,0,head,10);
  crown.rotation.z=-.135;
  const peak=ball(.189,'#583737',.02,.089,.129,head);peak.scale.set(1.38,.22,.96);peak.rotation.z=-.14;
  for(const sign of [-1,1]){
   const shirt=box(.088,.281,.039,fabric,sign*.102,.309,.173,upper);shirt.rotation.z=sign*.13;
  }
  const strap=box(.076,.52,.028,'#443037',-.01,.259,.203,upper);strap.rotation.z=.78;
  const bag=new THREE.Group();bag.position.set(-.252,.054,.072);bag.rotation.z=-.14;upper.add(bag);
  panel('satchel',[[-.14,.150,.072,0],[-.095,.171,.096,0],[.096,.174,.098,0],[.131,.155,.087,0]],'#744837',0,0,0,bag,8);
  box(.32,.107,.041,'#ba7755',0,.081,.099,bag,true);
  for(const x of [-.102,.102]){box(.038,.172,.030,'#573a30',x,.006,.117,bag);box(.065,.047,.021,metal,x,.021,.141,bag);}
  box(.102,.018,.026,metal,0,.133,-.03,bag);
 }else if(id===2){
  // A sculpted point, slit visor, broad layered shoulders and a long asymmetric cloak.
  const hood=panel('hood',[[-.14,.161,.128,-.020],[-.04,.190,.158,-.037],[.09,.192,.172,-.058],[.23,.140,.124,-.082],[.340,.031,.064,-.120]],dark,0,.020,-.087,head,9);
  // On the front, the facial mask and brow sit proud of the hood volume.
  const veil=panel('veil',[[-.130,.081,.037,.023],[-.068,.119,.047,.013],[.003,.131,.046,0]],'#393046',0,0,.129,head,8,false);
  veil.rotation.z=.07;
  for(const sign of [-1,1]){
   const rim=box(.027,.184,.040,light,sign*.141,.027,.121,head);rim.rotation.z=sign*.29;
   const shoulder=panel('mantle',[[-.045,.109,.131,0],[.018,.133,.141,0],[.089,.087,.108,-.013]],'#62537e',sign*.194,.342,-.034);
   shoulder.rotation.z=sign*-.27;
  }
  const seam=box(.038,.331,.040,light,-.059,.234,.159,upper);seam.rotation.z=-.22;
  jewel(.055,'#bca9ce',.018,.369,.169);jewel(.055,'#a08aba',.03,.026,-.197,cape);
 }else{
  // Tall fedora, ivory neckcloth and separated coat fronts.
  const hat=panel('fedora',[[.08,.246,.199,.003],[.108,.239,.205,.003],[.253,.183,.165,-.013],[.325,.155,.151,-.015],[.343,.132,.137,-.017]],dark,0,0,0,head,12);
  hat.rotation.z=.085;
  const brim=band(.365,.349,.052,'#453542',.103,.86);brim.rotation.z=.085;brim.rotation.x=-.05;
  const ribbon=band(.248,.249,.055,'#ad7e4c',.128,.87);ribbon.rotation.z=.085;
  const pin=box(.071,.064,.022,'#e6ba71',.178,.152,.162,head);pin.rotation.z=.13;
  const scarf=band(.150,.144,.139,fabric,-.146,.85);scarf.position.z=.05;
  for(const sign of [-1,1]){
   const lapel=panel('coat-front',[[-.18,.075,.031,.02],[-.02,.086,.038,0],[.17,.071,.047,-.021]],sign===1?light:'#bc8a54',sign*.112,.268,.147);
   lapel.rotation.z=sign*-.24;
   const skirt=panel('skirt',[[-.25,.100,.037,.024],[-.13,.108,.055,.006],[.037,.084,.052,-.015]],color,sign*.124,-.036,.091);
   skirt.rotation.z=sign*.21;
   stitch(.041,sign*.096,.063,.192,sign*.27);
  }
  const chain=box(.187,.019,.02,metal,.023,.228,.199,upper);chain.rotation.z=-.29;
 }
 return f;
}
