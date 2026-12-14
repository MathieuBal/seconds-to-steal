// Three r160 still handles shadow maps, instancing, color spaces and the toon ramp.
// The additional light is in view space, so the blue edge stays on the silhouette
// in both camera positions. Only polished surfaces get the narrow second glint.
export function finishToon(material, painted=false){
 material.customProgramCacheKey=()=>painted?'enamel':'manor';
 material.onBeforeCompile=shader=>{
  if(painted){
   shader.vertexShader='attribute float polish; varying float vPolish;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPolish=polish;');
   shader.fragmentShader='varying float vPolish;\n'+shader.fragmentShader;
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float gloss=${painted?'vPolish':'smoothstep(.19,.52,diffuseColor.r-diffuseColor.b)*smoothstep(.19,.39,diffuseColor.g)*.62'};
   float edge=1.0-max(0.0,normal.z);
   float rim=smoothstep(.45,.70,edge)*smoothstep(.0,.56,dot(normal,vec3(.75,.65,0.0)));
   float shine=max(dot(normal,normalize(vec3(-.44,.52,.78))),0.);
   float spec=.26*smoothstep(.83,.88,shine)+.74*smoothstep(.965,.985,shine);
   vec3 base=diffuseColor.rgb;
   outgoingLight *= mix(vec3(.82,.89,1.14),vec3(1.13,1.04,.97),smoothstep(.12,.78,normal.y*.56-normal.x*.5+normal.z*.46));
   outgoingLight += vec3(.32,.68,1.)*rim*(.07+gloss*.17+base*.32);
   outgoingLight += vec3(1.,.79,.47)*spec*(.018+gloss*.84);
   ${painted?'outgoingLight=outgoingLight*1.14+base*.045+rim*vec3(.045,.085,.12);':''}
   #include <opaque_fragment>`);
 };
 return material;
}
export function linework(T){
 const ink=new T.MeshBasicMaterial({color:'#191527',side:T.BackSide});
 ink.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normal*.004;');
 };
 return ink;
}
