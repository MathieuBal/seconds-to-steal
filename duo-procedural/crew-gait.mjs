// Cosmetic poses only. The game still owns positions, timing, and collision.
const STEPS=[
 [.99, .90, .95, .96], // La Vigie: quick, controlled arm swings.
 [.89,1.18,1.12, .70], // Le Renard: heavier footfalls and shorter coat.
 [1.03,.72, .68,1.34], // L’Ombre: soft steps, longer cloth drag.
 [1.04,1.04, .84,1.18], // Le Corbeau: long stride and upright head.
];
const sat=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
function foot(phase,index,out){
 const p=(phase+index*.5)%1,stance=.61,swing=sat((p-stance)/(1-stance));
 // Over the planted portion the foot retracts linearly relative to the moving body.
 out.stride=p<stance?1-2*p/stance:-1+2*ease(swing);
 out.lift=Math.sin(Math.PI*swing);
 return out;
}
export function sampleGait(id,progress,style='walk',still=false,out={}){
 const u=sat(progress),[length,weight,arms,cloth]=STEPS[id]??STEPS[0];
 const envelope=still?0:ease(sat(u/.12))*ease(sat((1-u)/.15));
 const first=out.first??(out.first={}),second=out.second??(out.second={});
 const phase=u*(style==='sprint'?3:1.55)+.18+id*.058;
 const left=foot(phase,0,first),right=foot(phase,1,second);
 const rhythm=Math.cos(phase*2*Math.PI),pulse=Math.sin(u*Math.PI);
 const moving=style==='sprint'?1.16:1;
 if(style==='vault'){
  // Push off, tuck the trailing boot, stretch towards the landing.
  out.lift=pulse**1.25*1.55*envelope;out.pitch=.37*pulse*envelope;out.roll=-.06*pulse*envelope;
  out.left=-.63*pulse*envelope;out.right=.80*pulse*envelope;
  out.leftY=.057*pulse*envelope;out.rightY=.12*pulse*envelope;
  out.leftZ=out.rightZ=0;out.armL=-1.05*pulse*envelope;out.armR=-.79*pulse*envelope;
  out.cloth=-.34*pulse*cloth*envelope;out.clothRoll=-.12*pulse*envelope;
 }else{
  out.lift=0;out.pitch=(style==='sprint'?.30:.12)*envelope;
  out.roll=.09*rhythm*weight*envelope;
  out.left=-left.stride*.40*length*moving*envelope;out.right=-right.stride*.40*length*moving*envelope;
  out.leftY=left.lift*.095*moving*envelope;out.rightY=right.lift*.095*moving*envelope;
  out.leftZ=left.stride*.092*moving*envelope;out.rightZ=right.stride*.092*moving*envelope;
  out.armL=-out.left*.87*arms;out.armR=-out.right*.87*arms;
  out.cloth=-(style==='sprint'?.28:.12)*pulse*cloth*envelope;
  out.clothRoll=.11*Math.sin(phase*2*Math.PI-.65)*cloth*envelope;
 }
 out.bob=(style==='vault'?0:.05*Math.abs(rhythm)*weight)*envelope;
 return out;
}
