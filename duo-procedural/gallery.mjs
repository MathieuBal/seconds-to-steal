// The reverse side of a connected wall is cut away when its neighbour appears.
// Lighting belongs to the same group so a disappearing window leaves no projection.
export function gallery(T,{renderDecor,cachedGeo,paintRoomLight,glow}){
 const panes=new Map(),halo=mist();
 function mist(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,1],[.09,.77],[.28,.29],[.64,.064],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(c);
 }
 const warm=new T.SpriteMaterial({map:halo,color:'#ff9535',transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false});
 const cool=new T.SpriteMaterial({map:halo,color:'#7dbbff',transparent:true,opacity:.39,blending:T.AdditiveBlending,depthWrite:false});
 function light(parent,x,y,z,size,material=warm){
  const sprite=new T.Sprite(material);sprite.position.set(x,y,z);sprite.scale.set(size,size,1);
  sprite.raycast=()=>{};parent.add(sprite);
 }
 function stainedGlass(theme){
  if(panes.has(theme))return panes.get(theme);
  const c=document.createElement('canvas');c.width=192;c.height=288;
  const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,16,0,288);
  const colour={library:'#5079be',alchemy:'#118384',bedroom:'#9d5387',vault:'#52668c',observatory:'#464aaf'}[theme];
  g.addColorStop(0,colour);g.addColorStop(.52,'#a8edff');g.addColorStop(.95,colour);
  ctx.fillStyle=g;ctx.lineWidth=12;ctx.strokeStyle='#c99757';
  ctx.beginPath();ctx.moveTo(9,280);ctx.lineTo(9,108);ctx.quadraticCurveTo(9,54,96,10);
  ctx.quadraticCurveTo(183,54,183,108);ctx.lineTo(183,280);ctx.closePath();ctx.fill();ctx.stroke();ctx.clip();
  ctx.strokeStyle='#232640';ctx.lineWidth=5;
  for(let i=-3;i<=4;i++)for(const d of [-1,1]){
   ctx.beginPath();ctx.moveTo(96,i*91);ctx.lineTo(96+d*165,i*91+200);ctx.stroke();
   ctx.beginPath();ctx.moveTo(96,i*91);ctx.lineTo(96+d*165,i*91-200);ctx.stroke();
  }
  ctx.fillStyle='#283957';ctx.fillRect(91,0,10,288);ctx.fillRect(0,172,192,9);
  ctx.translate(96,104);ctx.strokeStyle='#ffe2a1';ctx.lineWidth=6;
  ctx.beginPath();ctx.arc(0,0,47,0,2*Math.PI);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff9cc';ctx.beginPath();
  for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?12:i%4?26:42;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
  ctx.closePath();ctx.fill();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,alphaTest:.4});
  panes.set(theme,mat);return mat;
 }
 function dress(room,parent,tiles,hasCell,dx,linked,slots){
  const parts=[],flames=[],windows=[],facing=dx?Math.PI/2:0;
  const theme=room.theme,oak=theme==='library'?'#533035':'#383449',gold='#c28c48',ink='#251f32';
  for(let i=0;i<5;i++){
   if(!hasCell(dx?0:i,dx?i:0)||(linked&&i===2))continue;
   const slot=slots.find(v=>v.dx===dx&&v.i===i);
   const X=(u,v)=>dx?-.46+v:i+u,Z=(u,v)=>dx?i-u:-.46+v;
   const put=(kind,c,u,y,v,w,h,d,rz=0,texture='')=>parts.push({kind,color:c,x:X(u,v),y,z:Z(u,v),w,h,d,rx:0,ry:facing,rz,texture,shadow:false});
   const B=(...a)=>put('box',...a);
   const window=linked?(i===1||i===3):slot&&(slot.kind===0||theme==='observatory'&&slot.kind===1);
   if(linked){
    B(oak,0,.736,-.037,1,1.42,.144,0,'wood');
    B(ink,0,.822,.054,.89,1.06,.049);
    B(gold,0,.264,.063,1,.032,.124);
    B(ink,0,1.423,-.03,1.009,.095,.237);
    B(gold,0,1.481,-.029,1.011,.023,.24);
    B(oak,0,1.517,-.03,1.003,.049,.21,0,"wood");
    if(!window){
     const books=['#9c4442','#3b6d79','#886238','#427066','#714359','#915742'];
     for(let j=0;j<4;j++){
      const y=.32+j*.26;
      B('#8a5439',0,y,.098,.94,.045,.138,0,'wood');
      B(gold,0,y,.172,.94,.011,.014);
      for(let k=0;k<8;k++){
       const u=(k-3.5)*.097,h=.123+((j*7+k*3+i)%5)*.021;
       B(books[(j+k*5+i)%6],u,y+.028+h/2,.116,.084,h,.082,k===7?-.13:0);
       B('#d6a763',u,y+.072,.16,.069,.014,.009);
      }
     }
    }
   }
   for(const s of [-1,1]){
    const x=s*.443;
    B(oak,x,.82,.113,.064,1.12,.084);
    B(gold,x,.82,.159,.017,1.03,.012);
    for(const y of [.286,1.322])B(gold,x,y,.113,.111,.063,.133);
   }
   if(window){
    const glass=new T.Mesh(cachedGeo('lancet',()=>new T.PlaneGeometry(.666,1.0)),stainedGlass(theme));
    glass.position.set(X(0,.177),.837,Z(0,.177));glass.rotation.y=facing;glass.raycast=()=>{};parent.add(glass);
    light(parent,X(0,.24),.846,Z(0,.24),1.75,cool);
    B(gold,0,.327,.137,.83,.069,.188);
    if(linked)windows.push({dx,i});
   }
   if(i===0||i===4){
    const u=(i===0?1:-1)*(dx?1:-1)*.321;
    B(ink,u,.966,.208,.084,.43,.09);
    for(const y of [.791,1.08])put('cyl',gold,u,y,.258,.18,.042,.18);
    put('cone',ink,u,1.166,.258,.21,.15,.21);
    const lamp=new T.Mesh(cachedGeo('wall lamp',()=>new T.CylinderGeometry(.062,.075,.258,8)),glow('#ffe59a'));
    lamp.position.set(X(u,.255),.93,Z(u,.255));lamp.raycast=()=>{};parent.add(lamp);
    light(parent,X(u,.319),.948,Z(u,.319),1.56);
    flames.push({x:lamp.position.x,z:lamp.position.z});
   }
  }
  renderDecor({pieces:parts},parent);
  if(flames.length||windows.length)paintRoomLight(theme,tiles,windows,flames,parent,true);
 }
 return {dress,light};
}
