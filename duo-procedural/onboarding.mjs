import {cardArt} from './interface-v14.mjs';

const asset=(name,alt,attrs='')=>'<img src="./guide-assets/'+name+'.webp" width="720" height="335" alt="'+alt+'" '+attrs+'>';
const miniCard=(type,name,actions)=>'<div class="guide-card" data-card="'+type+'" aria-hidden="true"><span>'+name+'</span>'+cardArt(type,actions)+'</div>';
const overlay=body=>'<svg class="guide-overlay" viewBox="0 0 720 335" aria-hidden="true">'+body+'</svg>';
const moveLine=overlay('<path d="M377 178L438 196m-10-12 11 12-15 4" fill="none" stroke="#90ffe1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>');
const dropLine=overlay('<path d="M162 249Q245 204 331 143" stroke="#f8d59b" stroke-width="3" stroke-dasharray="7 7" fill="none" stroke-linecap="round"/><circle cx="345" cy="135" r="13" fill="#14443c" stroke="#90ffe1" stroke-width="3"/><path d="M338 135h14m-7-7v14" stroke="#90ffe1" stroke-width="2"/>');
const sign='<span class="guide-exit" aria-hidden="true">SORTIE</span>';
const lore='<div class="lore-frame"><img src="./guide-assets/manoir.webp" width="840" height="560" alt="Deux voleurs encapuchonnés, l’un en vert et l’autre en rouge, observent le manoir éclairé sous la lune." fetchpriority="high"><div class="lore-mist" aria-hidden="true"></div><svg class="lore-branches" viewBox="0 0 840 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#180f20" d="M0 0h103L49 30l-18 29 15 13-27 4L0 108zm840 560H684l67-16 21-41 4 34 31-20-10 21 43-13z"/></svg></div>';

const plateLegend=(type)=>{
 const content=type==='altars'?
 '<circle cx="185" cy="128" r="44" fill="#584465" stroke="#f1c774" stroke-width="5"/><path d="M185 91l27 35-27 35-27-35z" fill="#f1c774"/><circle cx="535" cy="128" r="44" fill="#584465" stroke="#f1c774" stroke-width="5"/><path d="M535 91l27 35-27 35-27-35z" fill="#f1c774"/><path d="M161 229l24-25 24 25-24 25zM511 229l24-25 24 25-24 25z" fill="none" stroke="#f1c774" stroke-width="5"/><text x="185" y="286">V1 près de l’autel</text><text x="535" y="286">V2 près de l’autel</text><text x="360" y="48">AUTELS JUMEAUX</text><path d="M185 195v-21m-8 9 8-9 8 9m342 12v-21m-8 9 8-9 8 9" fill="none" stroke="#e8ddbd" stroke-width="4"/>' :
 '<rect x="113" y="88" width="145" height="139" rx="8" fill="#314457" stroke="#8de1ef" stroke-width="4"/><path d="M155 125h60m-60 65h60m-52-64v13l44 38v13m0-64v13l-44 38v13" stroke="#8de1ef" stroke-width="5" fill="none"/><rect x="461" y="88" width="145" height="139" rx="8" fill="#49375a" stroke="#d9b4ff" stroke-width="4"/><ellipse cx="517" cy="163" rx="12" ry="25" fill="#d9b4ff"/><ellipse cx="549" cy="143" rx="12" ry="25" fill="#d9b4ff"/><text x="185" y="63">SABLIER</text><text x="535" y="63">RUNE</text><text x="185" y="271">Marche dessus</text><text x="535" y="271">Laisse un voleur dessus</text>';
 return '<svg viewBox="0 0 720 315" role="img" aria-label="'+(type==='altars'?'Un voleur près de chaque autel sur un repère doré.':'Dalle bleue au sablier et rune violette à empreintes.')+'" style="display:block;width:100%;height:auto;color:#f5e3bd;background:#1f1b2a" fill="currentColor" text-anchor="middle" font-family="system-ui" font-size="24" font-weight="600">'+content+'</svg>';
};
export const guidePages=[
  {id:'mission',title:'Le casse du manoir', art:lore, text:'Chacun prend un artefact et on se tire. S’il reste un voleur dans le manoir quand le sablier se vide, c’est perdu.'},
  {id:'move',title:'Déplace un voleur',art:asset('deplacement','Le voleur turquoise est sur sa case. La flèche de déplacement vise la case voisine éclairée.')+miniCard('SE','Traverse',['S','E'])+moveLine,text:'Touche le bouton de ton voleur (<b>V1</b>, <b>V2</b>…). Fais glisser une carte de déplacement vers une flèche. La case s’allume ? Lâche la carte.',note:'Pas de case éclairée ? Tu gardes la carte.'},
  {id:'chest',title:'Ouvre un coffre',art:asset('coffre','La carte Manipulation se dépose sur le voleur qui se tient sur la case voisine du coffre.')+miniCard('I','Manipulation',['interact'])+dropLine,text:'Mets ton voleur juste à côté du coffre, pas en diagonale. Lâche <b>Manipulation</b> sur la figurine : c’est elle qui ouvre le coffre.',note:'Même geste pour un levier.'},
  {id:'altars',title:'Prends les artefacts',art:plateLegend('altars'),text:'Dans <b>Autels Jumeaux</b>, placez un voleur différent près de chaque autel, sur un <b>losange doré</b>. Quand ils sont tous en place, jouez <b>Manipulation</b> avec l’un de ces voleurs.',note:'En Classique, approche-toi d’un artefact et joue Manipulation. Pas besoin d’attendre l’autre voleur.'},
  {id:'exit',title:'Passe la porte verte',art:asset('sortie','Le voleur turquoise, qui porte déjà un artefact, se tient sur le seuil de la porte verte.')+sign,text:'Tout le monde a son artefact ? Mets ton voleur sur le seuil de la porte <b>SORTIE</b> et joue <b>Manipulation</b>. Faites sortir toute l’équipe.',note:'S’il y a deux portes numérotées, V1 sort par SORTIE V1 et V2 par SORTIE V2.'},
  {id:'tools',title:'Dalle bleue ou rune violette ?',art:plateLegend('tools'),text:'<b>Sablier bleu :</b> marche dessus pour le retourner. Une seule fois, et trop tôt tu perds du temps.<br><br><b>Rune violette :</b> laisse un voleur sur les empreintes. Avec un autre, approche le levier de même lettre et joue <b>Manipulation</b>.',note:'Le même joueur peut déplacer les deux voleurs.'}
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
