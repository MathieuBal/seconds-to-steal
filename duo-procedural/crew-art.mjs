// Silhouettes only: number and shape identify the pawn, never its job or deck.
export const FIGURES=Object.freeze([
 {name:'La Vigie',shape:'chevron',color:'#387e7d',light:'#78b1a3',dark:'#285d5b',fabric:'#f0c797',skin:'#d3a580',height:1.04,width:.96,cape:.9},
 {name:'Le Renard',shape:'peak',color:'#ad5c54',light:'#d78769',dark:'#783a3c',fabric:'#ead1a2',skin:'#b88265',height:.94,width:1.15,cape:.65},
 {name:'L’Ombre',shape:'crest',color:'#8b76b8',light:'#ac9ad1',dark:'#53456e',fabric:'#dac8f4',skin:'#8e604e',height:1.10,width:.91,cape:1.1},
 {name:'Le Corbeau',shape:'brim',color:'#b69a55',light:'#d4b77a',dark:'#755f3c',fabric:'#ead69b',skin:'#c39779',height:1.05,width:1.02,cape:1.08},
].map(Object.freeze));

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
  const crown=cyl(.218,.24,.135,light,0,.127,-.015,head,true,9);crown.scale.z=.9;
  const visor=ball(.16,dark,0,.064,.148,head);visor.scale.set(1.38,.22,.82);
  const brim=box(.37,.042,.267,dark,0,.092,.008,head);brim.rotation.x=-.08;
  const strap=box(.049,.37,.025,'#573b32',.015,.227,.166,upper);strap.rotation.z=.61;
  box(.18,.146,.114,dark,-.196,.051,.121,upper,true);box(.163,.035,.115,light,-.196,.125,.129,upper);clip(-.195,.089,.192);
 }else if(f.shape==='crest'){
  const collar=cyl(.217,.168,.172,dark,0,-.139,-.043,head,false,8);collar.scale.z=.9;
  const point=mesh(cachedGeo('crew:hood-tip',()=>new THREE.ConeGeometry(.184,.316,5)),dark,0,.211,-.036,head,true);point.rotation.x=-.37;
  const mask=ball(.159,dark,0,-.068,.173,head);mask.scale.set(.84,.49,.43);
  const clasp=clip(.01,.335,.167,Math.PI/4);clasp.scale.set(.7,.7,.7);
  for(const x of [-.14,.14]){const trim=box(.023,.233,.025,light,x,.175,.157,upper);trim.rotation.z=x>0?-.24:.24;}
 }else{
  const hat=cyl(.19,.235,.19,dark,0,.174,-.009,head,true,9);hat.scale.z=.92;
  const brim=cyl(.33,.31,.053,dark,0,.107,.005,head,true,12);brim.scale.z=.86;
  const band=cyl(.229,.239,.047,fabric,0,.125,-.009,head,false,9);band.scale.z=.94;
  const lapel=box(.074,.224,.035,light,.114,.288,.137,upper);lapel.rotation.z=-.31;
  const second=box(.074,.224,.035,light,-.114,.288,.137,upper);second.rotation.z=.31;
  box(.108,.105,.052,shadow,.18,.126,.127,upper);clip(.173,.15,.153);
 }
 return f;
}
