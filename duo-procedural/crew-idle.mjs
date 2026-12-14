// Low-amplitude anticipation and weight shifts. The strict reduced-motion pose does not drift.
export const IDLE_PERIODS=Object.freeze([8.1,9.7,10.8,11.9]);
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const hold=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
const profiles=[
 // posture, head angle, tucked arm and glance direction
 [.026,.055,-.095,-.17,.08,.28],
 [.035,-.028,.024,-.20,-.26,-.21],
 [.056,.021,.185,-.11,-.20,.32],
 [-.023,-.019,-.085,-.15,-.13,-.31],
];
export function sampleIdle(id,elapsed,{still=false,amount=1}={},out={}){
 const row=profiles[id],s=still?0:elapsed,beat=s%IDLE_PERIODS[id],m=still?0:amount;
 const breathe=Math.sin(s*(1.60+id*.135)+id*.8)*m;
 const signal=hold(beat,1.3+id*.62,2.25+id*.62,2.96+id*.62,3.8+id*.62)*m;
 const settle=hold(beat,3.4+id*.62,3.84+id*.62,4.0+id*.62,4.57+id*.62)*m;
 out.bodyX=row[0]*amount+.010*breathe+.026*signal;
 out.bodyZ=row[1]*amount+.018*signal*Math.sign(row[5]);
 out.headY=row[2]*amount+row[5]*signal-.11*settle*Math.sign(row[5]);
 out.headX=-.105*amount+.021*breathe+.085*signal-.027*settle;
 const blink=(s+id*.53)%(3.67+.27*id);
 out.lids=1-.96*hold(blink,1.46,1.526,1.547,1.633)*m;
 out.twist=.021*breathe+row[5]*.39*signal;
 out.swing=.04*breathe+.075*signal;
 out.dip=(.008+.006*breathe+.016*signal)*m;
 out.headZ=-.037*signal;
 out.armL=row[3]*amount+.035*breathe+(id===0?-.11:0)*signal;
 out.armR=row[4]*amount-.024*breathe+(id===1||id===3?-.15:0)*signal;
 out.armLZ=-.074*amount;out.armRZ=.074*amount;
 out.elbowL=.19*amount+(id===0?.12:0)*signal;
 out.elbowR=.22*amount+(id===1||id===3?.17:0)*signal;
 out.capeX=.018*breathe+.032*signal;
 out.capeZ=row[1]*amount*.34+.020*breathe;
 out.scaleY=1+.011*breathe;
 // Lantern raised for a glance, hand on satchel, cloak pulled in, hat tipped.
 const gesture=hold(beat,1.63+id*.62,2.38+id*.62,2.73+id*.62,3.54+id*.62)*m;
 if(id===0){out.elbowL+=gesture*.71;out.headY-=gesture*.43;out.headX+=gesture*.29;out.swing-=gesture*.47;}
 if(id===1){out.elbowR+=gesture*.68;out.armRZ-=gesture*.39;out.headX+=gesture*.13;}
 if(id===2){out.elbowL+=gesture*.68;out.armLZ+=gesture*.19;out.capeZ-=gesture*.12;}
 if(id===3){out.armR-=gesture*.93;out.elbowR+=gesture*1.52;out.headX+=gesture*.19;}
 return out;
}
