// Foot positions are authored in travel space, not tied to waving leg rotations.
// No gameplay state, collision, speed, or timing depends on this module.
const sat=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
const arc=t=>16*t*t*(1-t)*(1-t);
const eye=[-.015,.015,0,.005];
const baseDrop=[.026,.028,.075,.027];
const stepRate=[1.49,1.58,1.56,1.44];

function foot(f,phase,cycle,amp,clearance){
 const p=phase-Math.floor(phase),stance=.59;
 // During stance the offset cancels travel from the moving rig, keeping the boot on the floor.
 if(p<=stance){f.z=(stance*.5-p)*cycle*amp;f.y=0;f.pitch=0;return;}
 const q=(p-stance)/(1-stance),q2=q*q,q3=q2*q,half=stance*.5*cycle;
 // Hermite return matches the contact velocity at both ends.
 f.z=((2*q3-3*q2+1)*-half+(-2*q3+3*q2)*half+(2*q3-3*q2+q)*-(1-stance)*cycle)*amp;
 f.y=arc(q)*clearance*amp;
 f.pitch=Math.sin(q*Math.PI*2)*f.y*.95;
}
export function sampleGait(id,progress,style='walk',still=false,out={},travelProgress=ease(sat(progress)),distance=style==='walk'?1:2){
 const u=sat(progress),travel=sat(travelProgress),e=still?0:ease(sat(u/.15))*ease(sat((1-u)/.15));
 const feet=out.feet??(out.feet=[{},{ }]),pulse=Math.sin(u*Math.PI);
 out.lift=0;out.bob=0;out.hipDrop=0;out.hipZ=0;out.pitch=0;out.roll=0;
 out.headTilt=0;out.armL=0;out.armR=0;out.cloth=0;out.clothRoll=0;
 if(style==='vault'){
  const flight=pulse**1.25*e;
  out.lift=1.53*flight;out.hipDrop=.06*flight;
  out.pitch=.27*flight;out.headTilt=-.09*flight;
  feet[0].y=.20*flight;feet[1].y=.16*flight;
  feet[0].z=.14*flight;feet[1].z=-.14*flight;
  feet[0].pitch=-.11*flight;feet[1].pitch=.14*flight;
  out.armL=-.33*flight;out.armR=-.28*flight;
  out.cloth=.24*flight;
 }else{
  const running=style==='sprint',cycle=1/(running?1.27:stepRate[id]),forward=travel*distance;
  const phase=forward/cycle+.275+(id%2)*.5;
  foot(feet[0],phase,cycle,e,running?.097:.074);
  foot(feet[1],phase+.5,cycle,e,running?.097:.074);
  const wave=Math.cos(phase*Math.PI*2);
  out.bob=(.012+.014*Math.abs(wave))*e;
  out.hipDrop=(baseDrop[id]+(running?.028:0))*e;
  out.hipZ=(id===2?.016:.002)*e;
  out.pitch=(running?.19:id===2?.14:.075)*e;
  out.roll=wave*(running?.038:.026)*e;
  out.headTilt=-out.pitch*.56+eye[id]*e;
  out.armL=-feet[1].z*(running?1.3:1.04)-.045*e;
  out.armR=-feet[0].z*(running?1.3:1.04)-.045*e;
  // Positive cape pitch pulls the hem back, away from the back boot.
  out.cloth=((running?.13:.075)+.017*wave)*e;
  out.clothRoll=.023*wave*e;
 }
 return out;
}

// Planar hip/knee solution; the ankle's compensation maintains the requested pitch.
export function solveLeg(upper,lower,down,forward,bootPitch=0,out={}){
 const raw=Math.hypot(down,forward);
 const reach=Math.min(upper+lower-.0004,Math.max(Math.abs(upper-lower)+.0004,raw));
 const acos=x=>Math.acos(Math.max(-1,Math.min(1,x)));
 const hip=-(Math.atan2(forward,down)+acos((upper*upper+reach*reach-lower*lower)/(2*upper*reach)));
 const knee=Math.PI-acos((upper*upper+lower*lower-reach*reach)/(2*upper*lower));
 out.hip=hip;out.knee=knee;out.ankle=bootPitch-hip-knee;out.clamped=Math.abs(raw-reach)>.001;
 return out;
}

// Let the pelvis follow the shorter reach at the edge of a stride rather than floating a planted boot.
export function groundedHip(desired,hipZ,feet,ankleY,length){
 let y=desired;
 for(const f of feet){
  const z=f.z-hipZ,reach=length-.001;
  y=Math.min(y,ankleY+f.y+Math.sqrt(Math.max(0,reach*reach-z*z)));
 }
 return y;
}
