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
  L(iron,x,.122,.33,.108,.13,.745);
  L(bronze,x,.186,.33,.078,.045,.749);
  L(edge,x-.025,.210,.33,.013,.012,.71);
  for(const z of [.078,.33,.582])lid.push(pin(edge,x,.217,z,.038));
 }
 for(const x of [-.145,0,.145])L(highlight,x,.179,.33,.118,.020,.651,'wood');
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
