// Animated silhouettes, not game state. Feet, tile and badge never leave their logical position.
export const IDLE_PERIODS=Object.freeze([8.1,9.7,10.8,11.9]);
const base=[
 // Lean, counter-lean, turn, chin, tilt; then the arms.
 [-.040,.033,-.18,.032,.024,-.18,.12],
 [.016,-.062,.05,.074,-.026,-.09,-.26],
 [.072,.018,.24,.086,-.041,-.23,-.12],
 [-.023,-.045,-.12,.025,.018,-.22,.05],
];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const hold=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
export function sampleIdle(id,elapsed,{still=false,amount=1}={},out={}){
 const row=base[id],s=still?0:elapsed,enabled=still?0:amount;
 const beat=s%IDLE_PERIODS[id],breathe=enabled*Math.sin(s*(1.9+id*.17)+id*.8);
 out.bodyX=row[0]*amount+.022*breathe;
 out.bodyZ=row[1]*amount+.019*breathe;
 out.headY=row[2]*amount;
 out.headX=row[3]*amount+.012*breathe;
 out.headZ=row[4]*amount;
 out.armL=row[5]*amount;out.armR=row[6]*amount;
 out.armLZ=-.10*amount;out.armRZ=.10*amount;
 out.capeX=.036*breathe;out.capeZ=row[1]*amount*.5+.031*breathe;
 out.scaleY=1+.016*breathe;
 out.propY=0;out.propSpin=0;out.showProp=false;
 if(still||!amount)return out;
 if(id===0){ // Scout: look around the corner, then snap back across the room.
  const forward=hold(beat,.45,.83,1.30,1.78)*amount,other=hold(beat,1.52,1.86,2.25,2.73)*amount;
  out.headY+=.81*forward-.65*other;out.headX-=.10*forward;
  out.bodyZ-=.14*forward-.08*other;out.bodyX+=.18*forward;
  out.armL-=.63*forward;out.armLZ-=.16*forward;
  out.capeX-=.07*forward;
 }else if(id===1){ // Gambler: cup the hand, flick the copper token, then catch it.
  const palmed=hold(beat,1.00,1.55,2.52,3.04)*amount;
  out.armR-=1.40*palmed;out.armRZ-=.31*palmed;
  out.headY+=.29*palmed;out.headX+=.18*palmed;out.bodyZ-=.11*palmed;
  const toss=(beat-1.82)/.62;
  out.showProp=palmed>.58;out.propY=toss>0&&toss<1?Math.sin(Math.PI*toss)*.24:0;out.propSpin=clamp(toss)*Math.PI*4;
 }else if(id===2){ // Draw the cloak close while peering over a shoulder.
  const take=hold(beat,1.70,2.16,2.80,3.49)*amount;
  out.armL-=1.16*take;out.armLZ+=.58*take;
  out.armR-=.44*take;out.armRZ-=.22*take;
  out.headY+=.74*take;out.headZ-=.19*take;
  out.bodyZ+=.16*take;out.bodyX+=.14*take;
  out.capeZ-=.27*take;out.capeX-=.22*take;
 }else{ // A slow tip of the hat and a deliberate nod.
  const raise=hold(beat,2.25,2.85,3.45,3.93)*amount,nod=hold(beat,2.85,3.11,3.25,3.58)*amount;
  out.armR-=2.34*raise;out.armRZ-=.26*raise;
  out.headX+=.42*nod;out.headZ-=.15*raise;out.bodyX+=.12*nod;out.capeX-=.15*nod;
 }
 return out;
}
