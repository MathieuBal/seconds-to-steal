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
 // These poses change the outline at the normal board zoom; foot cycles alone are too small.
 const beat=Math.sin(phase*2*Math.PI),pace=style==='sprint'?1.15:1;
 const crouch=style==='walk'?1:.72;
 out.headTilt=0;out.headTurn=0;out.armLZ=0;out.armRZ=0;out.depth=0;out.drop=0;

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
 if(style==='vault')return out;
 if(id===0){ // Scout: shoulder forward, palm out ahead of the body.
  out.pitch+=(.26+.047*rhythm)*pace*envelope;out.depth=.10*envelope;
  out.armL+=(-1.03+.20*beat)*envelope;out.armLZ=-.44*envelope;
  out.armR+=.23*envelope;out.headTilt=-.17*envelope;out.headTurn=.41*envelope;
  out.drop=-.055*envelope;
 }else if(id===1){ // Fox: rocking shoulders and wide, forceful elbows.
  out.pitch+=.17*envelope;out.roll+=.24*rhythm*envelope;
  out.bob+=.09*Math.max(0,beat)*envelope;
  out.armLZ=-.60*envelope;out.armRZ=.60*envelope;
  out.armL-=.35*beat*envelope;out.armR+=.35*beat*envelope;
  out.headTurn=.23*rhythm*envelope;
 }else if(id===2){ // Shadow: low silhouette, arms tucked, trailing cape.
  out.drop=-.23*crouch*envelope;out.depth=.12*envelope;
  out.bob*=.32;out.pitch+=(.48+.045*rhythm)*envelope;out.roll*=.48;
  out.armL=(-.89-.16*beat)*envelope;out.armR=(-.62+.14*beat)*envelope;
  out.armLZ=.33*envelope;out.armRZ=-.37*envelope;
  out.cloth-=.35*envelope;out.clothRoll+=.09*beat*envelope;
 }else{ // Crow: upright, elbow out as he steadies his brim.
  out.pitch-=.17*envelope;out.bob+=.038*envelope;out.headTilt=.14*envelope;
  out.armR=(-2.17+.19*beat)*envelope;out.armRZ=-.46*envelope;out.armL-=.27*envelope;
  out.clothRoll+=.22*beat*envelope;
 }
 return out;
}
