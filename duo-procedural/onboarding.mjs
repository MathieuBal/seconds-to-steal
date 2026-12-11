import {cardArt} from './interface-v14.mjs';

const asset=(name,alt,attrs='')=>'<img src="./guide-assets/'+name+'.webp" width="720" height="335" alt="'+alt+'" '+attrs+'>';
const miniCard=(type,name,actions)=>'<div class="guide-card" data-card="'+type+'" aria-hidden="true"><span>'+name+'</span>'+cardArt(type,actions)+'</div>';
const overlay=body=>'<svg class="guide-overlay" viewBox="0 0 720 335" aria-hidden="true">'+body+'</svg>';
const moveLine=overlay('<path d="M377 178L438 196m-10-12 11 12-15 4" fill="none" stroke="#90ffe1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>');
const dropLine=overlay('<path d="M162 249Q245 204 331 143" stroke="#f8d59b" stroke-width="3" stroke-dasharray="7 7" fill="none" stroke-linecap="round"/><circle cx="345" cy="135" r="13" fill="#14443c" stroke="#90ffe1" stroke-width="3"/><path d="M338 135h14m-7-7v14" stroke="#90ffe1" stroke-width="2"/>');
const sign='<span class="guide-exit" aria-hidden="true">SORTIE</span>';
const lore='<div class="lore-frame"><img src="./guide-assets/manoir.webp" width="840" height="560" alt="Deux voleurs encapuchonnés, l’un en vert et l’autre en rouge, observent le manoir éclairé sous la lune." fetchpriority="high"><div class="lore-mist" aria-hidden="true"></div><svg class="lore-branches" viewBox="0 0 840 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#180f20" d="M0 0h103L49 30l-18 29 15 13-27 4L0 108zm840 560H684l67-16 21-41 4 34 31-20-10 21 43-13z"/></svg></div>';

export const guidePages=[
  {id:'mission',title:'Le casse du manoir', art:lore, text:'Le manoir dort. Entrez, volez un artefact chacun et ressortez tous les deux avant que le sablier se vide.'},
  {id:'move',title:'Déplace un voleur',art:asset('deplacement','Le voleur turquoise est sur sa case. La flèche de déplacement vise la case voisine éclairée.')+miniCard('SE','Traverse',['S','E'])+moveLine,text:'Touche <b>V1 ou V2</b>. Glisse une carte vers une flèche autour du voleur et relâche quand la case s’allume.',note:'Flèche bloquée ? Tu gardes ta carte.'},
  {id:'chest',title:'Ouvre un coffre',art:asset('coffre','La carte Manipulation se dépose sur le voleur qui se tient sur la case voisine du coffre.')+miniCard('I','Manipulation',['interact'])+dropLine,text:'Place le voleur sur une case à côté du coffre, pas en diagonale. Glisse <b>Manipulation</b> sur le voleur, pas sur le coffre.',note:'Tu utilises aussi cette carte pour actionner un levier.'},
  {id:'altars',title:'Prends les artefacts',art:asset('autels','Deux voleurs occupent les anneaux violets, chacun près de son autel.'),text:'Dans <b>Autels Jumeaux</b>, place un voleur sur chaque anneau violet. Une seule carte <b>Manipulation</b> permet alors de prendre les deux artefacts.',note:'En Classique, chaque voleur prend son artefact séparément.'},
  {id:'exit',title:'Courez vers la sortie',art:asset('sortie','Le voleur turquoise, qui porte déjà un artefact, se tient sur le seuil de la porte verte.')+sign,text:'Quand chacun a son artefact, monte sur le seuil marqué <b>SORTIE</b> et joue <b>Manipulation</b>. Il faut faire sortir les deux voleurs.',note:'S’il y a deux portes numérotées, V1 sort par SORTIE V1 et V2 par SORTIE V2.'},
  {id:'tools',title:'Garde un œil sur le temps',art:asset('reperes','Un coffre, une dalle temporelle turquoise et un levier sur le plateau.'),text:'Marche sur la <b>dalle aux anneaux turquoise</b> pour retourner le sablier une fois. Garde-la pour quand il reste moins de la moitié du temps.',note:'Touche la mini-carte pour l’agrandir. Depuis le salon, chacun appuie sur « Je suis prêt » avant que l’hôte lance la partie.'}
];

export function installGuide(getReady){
 const el=id=>document.getElementById(id);
 const dialog=el('fieldGuide'), progress=el('guideDots'), art=el('guideArt');
 let page=0,opener=null;
 for(const _ of guidePages)progress.append(document.createElement('span'));
 function paint(){
  const s=guidePages[page];
  el('guideStep').textContent=(page+1)+' / '+guidePages.length;
  el('guideTitle').textContent=s.title;
  art.dataset.slide=s.id;art.innerHTML=s.art;
  el('guideCopy').innerHTML=s.text;
  const note=el('guideNote');note.textContent=s.note||'';note.hidden=!s.note;
  el('guidePrev').disabled=page===0;
  el('guideNext').textContent=page===guidePages.length-1?'Terminer':'Suivant';
  for(const [i,tick] of [...progress.children].entries())tick.toggleAttribute('data-read',i<=page);
  el('guideBody').scrollTop=0;
 }
 function turn(by){const next=page+by;if(next>=0&&next<guidePages.length){page=next;paint();}}
 const open=e=>{opener=e.currentTarget;page=0;paint();if(!dialog.open)dialog.showModal();};
 for(const id of ['showGuide','lobbyGuide','gameGuide'])el(id).onclick=open;
 el('guideClose').onclick=()=>dialog.close();
 el('guidePrev').onclick=()=>turn(-1);
 el('guideNext').onclick=()=>page===guidePages.length-1?dialog.close():turn(1);
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);}});
 dialog.addEventListener('close',()=>{if(opener?.offsetParent)opener.focus();else getReady()?.focus();});
 return {close(){if(dialog.open)dialog.close();}};
}
