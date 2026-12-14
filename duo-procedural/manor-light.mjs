// Floor-only light bake for the cutaway set. No raycasting, dynamic lights, or extra shadow pass.
const PALETTES={
 library:[151,182,242], alchemy:[144,184,197], bedroom:[173,160,230],
 vault:[151,172,221], observatory:[139,179,255],
};
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const halo=(x,z,r)=>Math.max(0,1-(x*x+z*z)/(r*r))**2;
function roomLightPixels(theme,tiles,windows,flames,size=96,extra=false){
 const out=new Uint8Array(size*size*4),present=new Set(tiles.map(([x,,z])=>x+','+z));
 const cool=PALETTES[theme]||PALETTES.library;
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const x=(col+.5)*5/size-.5,z=(row+.5)*5/size-.5,u=Math.floor(x+.5),v=Math.floor(z+.5);
  if(!present.has(u+','+v))continue;
  const i=(row*size+col)*4;
  let warm=0,moon=0;
  for(const f of flames)warm=Math.max(warm,halo(x-f.x,z-f.z,1.42));
  for(const w of windows){
   const depth=w.dx?x+.44:z+.44,cross=(w.dx?z:x)-w.i-depth*(w.dx?.30:.40);
   const p=cross/(.37+.13*depth),lancet=smooth(.08,.38,depth)*(1-smooth(1.7,2.4,depth))*(1-smooth(.83,1,Math.abs(p)));
   const mullion=.34+.66*smooth(.036,.105,Math.abs(p));
   const crossbar=.45+.55*smooth(.035,.13,Math.abs(depth-1.11));
   moon=Math.max(moon,Math.max(0,lancet)*mullion*crossbar);
  }
  let edge=0;
  // Darken the actual cut edges of this room only; softer than the traversal grid.
  for(const [dx,dz,d] of [[-1,0,x-u+.5],[1,0,u+.5-x],[0,-1,z-v+.5],[0,1,v+.5-z]]){
   if(!present.has((u+dx)+','+(v+dz)))edge=Math.max(edge,1-smooth(.015,.34,d));
  }
  const weights=[warm*.34,moon*(theme==='observatory'?.40:.29),extra?0:edge*.39],alpha=weights[0]+weights[1]+weights[2];
  if(alpha<.005)continue;
  for(let k=0;k<3;k++)out[i+k]=Math.round(([255,151,53][k]*weights[0]+cool[k]*weights[1]+[39,30,51][k]*weights[2])/alpha);
  out[i+3]=Math.round(255*Math.min(.61,alpha));
 }
 return out;
}
export {roomLightPixels};
