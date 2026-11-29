// Client-only consolidation helpers. Training is a separate, untimed solo run.
function qualityState(dpr){const cap=Math.max(.75,Math.min(1.6,dpr||1));return {cap,scale:cap,slow:0,fast:0,ms:16.7,samples:0};}
function qualitySample(s,dt,mode='auto'){
 if(!Number.isFinite(dt)||dt<=0||dt>250)return s;
 const ms=s.ms*.95+dt*.05;
 let scale=s.scale,slow=ms>24?s.slow+1:0,fast=ms<18?s.fast+1:0;
 if(mode==='eco')scale=Math.min(s.cap,.85);
 else if(mode==='high')scale=s.cap;
 else if(slow>=75){scale=Math.max(Math.min(.75,s.cap),Math.round((scale-.15)*100)/100);slow=fast=0;}
 else if(fast>=360){scale=Math.min(s.cap,Math.round((scale+.10)*100)/100);slow=fast=0;}
 return {...s,ms,scale,slow,fast,samples:s.samples+1};
}
function trainingHint(E,plan,game,deck){
 const a=game.actors[0];if(game.won)return {title:'Entraînement terminé',text:'Tu as récupéré un artefact et trouvé la sortie.'};
 const target=a.artifact===null?plan.artifacts.find(o=>!game.taken.includes(o.id)):plan.exit;
 if(!target)return {title:'Explore',text:'Déplace le voleur et observe les cartes.'};
 const arrived=(x,z)=>a.artifact===null?Math.abs(x-target.x)+Math.abs(z-target.z)===1&&plan.cells.get(E.key(x,z))===target.room:x===target.x&&z===target.z;
 let action=null;
 if(arrived(a.x,a.z))action='interact';
 else{const queue=[[a.x,a.z,null]],seen=new Set([E.key(a.x,a.z)]);
  for(let i=0;i<queue.length&&!action;i++){const [x,z,first]=queue[i];if(arrived(x,z)){action=first;break;}for(const [d,[dx,dz]] of Object.entries(E.DIR)){const nx=x+dx,nz=z+dz,k=E.key(nx,nz);if(!seen.has(k)&&E.walkable(plan,game,0,x,z,nx,nz)){seen.add(k);queue.push([nx,nz,first||d]);}}}
 }
 if(!action)return {title:'Explore',text:'Essaie une carte de déplacement pour poursuivre.'};
 const slot=deck.hand.findIndex(t=>E.TYPES[t].actions.includes(action));
 const title=a.artifact!==null?'3 · Évacue le voleur':game.seen.length>1?'2 · Récupère l’artefact':'1 · Découvre le manoir';
 const arrows={N:'↗',E:'↘',S:'↙',W:'↖'};
 return {title,action,slot,text:slot<0?'La direction utile manque : touche Échanger, choisis une carte, puis '+(arrows[action]||'✧')+'.':action==='interact'?'Glisse la carte Manipulation sur le plateau pour '+(a.artifact===null?'prendre l’artefact.':'quitter le manoir.'):'Glisse la carte mise en évidence vers '+arrows[action]+' autour du voleur.'};
}
const SOUNDS={
 card:[[380,260,.08,'triangle',.04]],move:[[130,67,.09,'triangle',.045]],chest:[[180,80,.18,'triangle',.055],[490,620,.16,'sine',.025,.08]],door:[[145,55,.28,'triangle',.045]],secret:[[330,440,.22,'sine',.045],[495,660,.28,'triangle',.035,.10]],artifact:[[523,659,.2,'sine',.05],[659,784,.3,'triangle',.045,.12]],escape:[[392,523,.2,'triangle',.04],[523,784,.3,'sine',.04,.10]],flip:[[280,780,.32,'sine',.045],[660,440,.25,'triangle',.03,.13]],reserve:[[330,660,.22,'sine',.04],[660,880,.25,'sine',.035,.12]],reject:[[160,110,.13,'triangle',.035]],win:[[392,523,.23,'sine',.05],[523,659,.24,'sine',.04,.14],[659,784,.36,'triangle',.04,.28]],lost:[[220,165,.28,'sine',.04],[165,110,.35,'sine',.035,.18]],tick:[[230,140,.055,'triangle',.022]]
};
function createAudio(getContext){
 let ctx=null,master=null,bed=null,enabled=false,epoch=0;
 function stopBed(){if(!bed)return;for(const [o,g] of bed)try{o.stop();o.disconnect();g.disconnect()}catch{}bed=null;}
 function startBed(){if(!enabled||!ctx||ctx.state!=='running'||bed)return;bed=[];for(const [f,amp] of [[55,.012],[82.41,.008],[110,.006]]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.value=amp;o.connect(g).connect(master);o.start();bed.push([o,g]);}}
 async function setEnabled(v){enabled=!!v;const id=++epoch;try{if(!enabled){stopBed();if(master)master.gain.value=0;return false;}if(!ctx){ctx=getContext();master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination);}await ctx.resume();if(id!==epoch||!enabled)return false;master.gain.value=.65;startBed();return ctx.state==='running';}catch{return false;}}
 function play(kind){if(!enabled||!ctx||ctx.state!=='running')return;for(const [a,b,d,type,amp,delay=0] of SOUNDS[kind]||SOUNDS.card){const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.02);}}
 function pause(){stopBed();if(ctx&&master)master.gain.value=0;}
 function resume(){if(enabled&&ctx?.state==='running'){master.gain.value=.65;startBed();}}
 return {setEnabled,play,pause,resume};
}
export {qualityState,qualitySample,trainingHint,createAudio};
