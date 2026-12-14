// Sweep elliptical sections along a cut. All pieces on a joint share one indexed
// mesh, including the lining and metalwork. Units are fractions of a board cell.
export function atelier(T, material, ink) {
 const batches=new Map(), tint=new T.Color();
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 function brush(parent){
  if(!batches.has(parent))batches.set(parent,{positions:[],colors:[],indices:[],finish:[]});
  const {positions,colors,indices,finish}=batches.get(parent);
  // Sections: [height, half width, depth, forward, sideways, value].
  function cut(color,rings,{sides=12,metal=0,fold=0,bend=null}={}){
   const start=finish.length;
   tint.set(color);
   function point(x,y,z,shade){
    positions.push(x,y,z);colors.push(tint.r*shade,tint.g*shade,tint.b*shade);finish.push(metal);
   }
   for(let j=0;j<rings.length;j++){
    const [y,w,d,z=0,x=0,v=1]=rings[j];
    for(let i=0;i<sides;i++){
     const a=i*Math.PI*2/sides,s=Math.sin(a),c=Math.cos(a),r=1+fold*Math.cos(6*a+j*.24);
     const p=[x+w*s*r,y,z+d*c*r,v*(1+.045*Math.cos(3*a))];
     if(bend)bend(p,s,c,j);
     point(...p);
     if(j){
      const b=start+j*sides+i,k=start+j*sides+(i+1)%sides;
      indices.push(b-sides,k-sides,b,k-sides,k,b);
     }
    }
   }
   // Independent lid normals keep the rim of a boot, cuff or hat crisp.
   for(const j of [0,rings.length-1]){
    const b=finish.length;
    for(let i=0;i<sides;i++){
     const k=(start+j*sides+i)*3;point(positions[k],positions[k+1],positions[k+2],rings[j][5]??1);
     if(i>1)indices.push(b,b+i-(j?1:0),b+i-(j?0:1));
    }
   }
  }
  function oval(c,x,y,z,w,h,d,metal=0,tilt=0){
   cut(c,[-.98,-.75,-.35,.2,.7,.98].map(t=>{
    const f=Math.sqrt(1-t*t);return [y+h*t,w*f,d*f,z,x+t*tilt,.9+t*.12];
   }),{sides:10,metal});
  }
  return {cut,oval};
 }
 function finish(){
  for(const [joint,b] of batches){
   const g=new T.BufferGeometry();
   for(const [name,arr,size] of [['position',b.positions,3],['color',b.colors,3],['polish',b.finish,1]])
    g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
   g.setIndex(b.indices);g.computeVertexNormals();
   const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=true;joint.add(m);
   if(ink){
    const edge=new T.Mesh(g,ink);edge.userData.ink=true;edge.raycast=()=>{};joint.add(edge);
   }
  }
  batches.clear();
 }
 return {group,brush,finish};
}
