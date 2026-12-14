// These clips are rendered from the current manor. Playback never creates a game.
export const guidePages=[
 {id:'crew',title:'Un butin par voleur',label:'Objectif',alt:'Les quatre voleurs du manoir réunis.',
  text:'Entrez, prenez <b>un artefact chacun</b> et faites sortir toute l’équipe avant la fin du sablier.',
  note:'Un seul voleur resté à l’intérieur et le casse échoue.'},
 {id:'board',title:'Une équipe, plusieurs mains',label:'Coopération',alt:'Vue d’ensemble des voleurs dans la première salle.',
  text:'En ligne, chacun a ses cartes. <b>Tout le monde peut déplacer chaque voleur.</b> Choisis V1, V2… puis une carte de ta main.',
  note:'En solo, tu pilotes aussi toute l’équipe. Franchis les portes pour dévoiler le manoir.'},
 {id:'move',title:'Une flèche, une case',label:'Mobilité  ↘',alt:'Le voleur turquoise avance d’une case en bas à droite.',
  text:'Touche <b>Mobilité</b>, puis la flèche ↘ pour avancer comme ici. Tu peux aussi glisser la carte dans cette direction.',
  note:'Les flèches suivent les lignes du sol. Une direction te manque ? Utilise Échanger.'},
 {id:'chest',title:'Ouvre les coffres',label:'Manipulation  ✦',alt:'À côté du coffre, le voleur ouvre le couvercle.',
  text:'Place le voleur sur une case voisine du coffre, <b>par un côté</b>. Touche Manipulation puis Ouvrir le coffre.',
  note:'Un coffre peut contenir de l’or ou une clé. Les artefacts sont sur les autels.'},
 {id:'time',title:'Retourne le sablier',label:'Dalle bleue',alt:'Le voleur marche sur la dalle bleue au symbole de sablier.',
  text:'Marcher sur la dalle bleue inverse le temps restant. Avec <b>un quart</b> du sablier, tu récupères <b>trois quarts</b>.',
  note:'Chaque dalle ne sert qu’une fois. Avant la moitié du temps, tu en perds.'},
 {id:'rune',title:'Ouvre un passage secret',label:'Rune A  +  levier A',alt:'Le voleur rouge occupe la rune A, le turquoise actionne le levier A.',
  text:'Laisse un voleur sur la rune violette. Avec un autre, approche le <b>levier de même lettre</b> et joue Manipulation.',
  note:'Cette combinaison s’applique aux passages marqués d’une rune.'},
 {id:'loot',title:'Empare-toi de la gemme',label:'Manipulation  ✦',alt:'Le voleur turquoise prend la gemme dorée sur l’autel.',
  text:'En Classique, place-toi à côté de l’autel et joue <b>Manipulation</b>. Répète le geste avec les autres voleurs.',
  note:'En Concordance, placez d’abord un voleur près de chaque autel. Une seule Manipulation suffit alors à tous.'},
 {id:'exit',title:'Faites sortir toute l’équipe',label:'Sortie  ·  Manipulation',alt:'Chargé de son artefact, le voleur franchit la porte verte.',
  text:'Une fois tous les artefacts pris, place chaque voleur <b>sur le seuil vert</b> et joue Manipulation pour le faire sortir.',
  note:'En Évasion répartie, suis les numéros des issues. La victoire arrive au départ du dernier voleur.'}
];

export function installGuide(getReady){
 const el=id=>document.getElementById(id);
 const dialog=el('fieldGuide'),progress=el('guideDots'),art=el('guideArt');
 const toggle=el('guidePlay'),next=el('guideNext'),movie=el('guideFilm');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=9000;
 let page=0,opener=null,playing=false,elapsed=0,last=0,frame=0;
 const chapters=guidePages.map((s,i)=>{
  const button=document.createElement('button');
  button.type='button';button.setAttribute('aria-label',(i+1)+' · '+s.title);
  button.onclick=()=>show(i);progress.append(button);return button;
 });
 function timeline(){
  const ratio=elapsed/duration;
  chapters[page].style.setProperty('--played',(ratio*100)+'%');
  el('guideTime').textContent=Math.ceil((guidePages.length-page-ratio)*duration/1000)+' s';
 }
 function tick(now){
  if(!playing||!dialog.open||document.hidden)return;
  elapsed+=Math.max(0,now-last);last=now;
  if(elapsed>=duration){
   if(page<guidePages.length-1){show(page+1);return;}
   elapsed=duration;timeline();play(false);return;
  }
  timeline();frame=requestAnimationFrame(tick);
 }
 function play(value){
  playing=value;cancelAnimationFrame(frame);
  toggle.textContent=playing?'Ⅱ  Pause':elapsed>=duration?'↺  Revoir':'▶  Lire';
  if(!playing||!dialog.open||document.hidden){movie.pause();return;}
  last=performance.now();
  // Browsers in low-power mode may allow only the still image until a tap.
  movie.play().catch(error=>{if(error.name==='NotAllowedError')play(false);});
  frame=requestAnimationFrame(tick);
 }
 function show(i){
  if(i<0||i>=guidePages.length)return;
  page=i;elapsed=0;const s=guidePages[page];
  el('guideStep').textContent=(i+1)+' / '+guidePages.length;
  el('guideTitle').textContent=s.title;
  el('guideCopy').innerHTML=s.text;
  el('guideNote').textContent=s.note;
  el('guideLabel').textContent=s.label;
  art.dataset.slide=s.id;movie.setAttribute('aria-label',s.alt);
  movie.pause();movie.poster='./briefing/'+s.id+'.webp';movie.src='./briefing/'+s.id+'.mp4';
  el('guidePrev').disabled=i===0;next.textContent=i===guidePages.length-1?'Terminer':'Suivant';
  chapters.forEach((b,j)=>{
    b.setAttribute('aria-current',j===i?'step':'false');
    b.style.setProperty('--played',j<i?'100%':'0%');
  });
  el('guideBody').scrollTop=0;timeline();play(playing);
 }
 const open=e=>{
  opener=e.currentTarget;
  if(!dialog.open)dialog.showModal();
  playing=!reduced.matches&&opener.id!=='gameGuide';show(0);
  el('guideLive').hidden=opener.id!=='gameGuide'||!document.querySelector('#trainingHint').hidden;
 };
 for(const id of ['showGuide','lobbyGuide','gameGuide'])el(id).onclick=open;
 el('guideClose').onclick=()=>dialog.close();
 el('guidePrev').onclick=()=>show(page-1);
 next.onclick=()=>page===guidePages.length-1?dialog.close():show(page+1);
 toggle.onclick=()=>{if(elapsed>=duration){playing=true;show(0);}else play(!playing);};
 dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(page+(e.key==='ArrowRight'?1:-1));}
 });
 document.addEventListener('visibilitychange',()=>{if(dialog.open)play(playing);});
 reduced.addEventListener('change',()=>{if(reduced.matches)play(false);});
 dialog.addEventListener('close',()=>{
  play(false);movie.removeAttribute('src');movie.load();
  if(opener?.offsetParent)opener.focus();else getReady()?.focus();
 });
 return {close(){if(dialog.open)dialog.close();}};
}
