const art=(title,body)=>'<svg viewBox="0 0 360 128" role="img" aria-label="'+title+'"><rect width="360" height="128" rx="14" fill="#14171d"/><path d="M0 94H360M0 114H360M35 128l54-60m29 60 17-60m47 60V68m45 60-16-60m91 60-63-60" stroke="#584735" stroke-opacity=".48"/>'+body+'</svg>';
const card=(x,y,text,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')"><rect width="63" height="72" rx="8" fill="#252436" stroke="#e2bb75" stroke-width="2"/><text x="31" y="46" text-anchor="middle" fill="#ffe1a3" font-size="32">'+text+'</text></g>';
const exit=(x,y)=>'<g transform="translate('+x+' '+y+')"><rect x="-7" y="-7" width="72" height="25" rx="5" fill="#174338" stroke="#7ee0c3"/><text x="29" y="11" fill="#eafff6" text-anchor="middle" font-weight="800" font-size="13">SORTIE</text><path d="M1 82V48a28 28 0 0 1 56 0v34Z" fill="#132f2b" stroke="#81dabd" stroke-width="5"/><path d="M18 61h21l-7-7m7 7-7 7" stroke="#d6fff1" stroke-width="3" fill="none"/></g>';
const arrow=(x,y)=>'<path d="M'+x+' '+y+'h36l-9-9m9 9-9 9" fill="none" stroke="#e6bf77" stroke-width="3" stroke-linecap="round"/>';
const diamond=(x,y,co='#efba69')=>'<path d="M'+x+' '+(y-20)+'l20 20-20 20-20-20Z" fill="'+co+'" stroke="#fff1c8" stroke-width="2"/>';
const slides=[
 {title:'Le casse du manoir',text:'Vous êtes des voleurs. Explorez le manoir, récupérez un artefact par voleur, puis faites sortir toute l’équipe avant que le sablier se vide.',pic:art('Artefact puis porte de sortie',diamond(85,62)+arrow(150,62)+exit(241,24))},
 {title:'Jouer une carte',text:'Choisis un voleur en bas de l’écran. Glisse une carte entière vers une flèche autour de lui, puis relâche. Tu vises la direction, pas la case d’arrivée. Une flèche indisponible ne joue pas la carte.',pic:art('La carte glisse vers la flèche',card(55,28,'↑',-7)+arrow(130,61)+'<circle cx="248" cy="68" r="15" fill="#79d6c6"/><path d="M248 44V19l-9 9m9-9 9 9" fill="none" stroke="#96ffe1" stroke-width="3"/>')},
 {title:'Les objets du plateau',text:'La carte Manipulation interagit avec les coffres et les leviers à portée. Les dalles temporelles servent à retourner le sablier et ne se réutilisent pas. Une porte à sceau demande la clé correspondante.',pic:art('Coffre, dalle temporelle et levier','<rect x="37" y="54" width="67" height="38" rx="6" fill="#875637" stroke="#edbe80" stroke-width="3"/><path d="M39 59h62m-35-3v20h12V56" stroke="#edbe80" fill="none" stroke-width="3"/><ellipse cx="176" cy="73" rx="36" ry="15" fill="#284c55" stroke="#a3eaf0" stroke-width="3"/><ellipse cx="176" cy="73" rx="16" ry="7" fill="none" stroke="#a3eaf0"/><path d="M239 88h61l-7-10h-44Zm32-5 15-44" fill="#55445b" stroke="#cea7f3" stroke-width="4"/><circle cx="287" cy="40" r="8" fill="#cea7f3"/>')},
 {title:'Deux autels, deux voleurs',text:'Dans Autels Jumeaux, mets un voleur sur un anneau violet près de chaque autel. Quand les deux sont occupés, joue Manipulation. Dans le contrat Classique, chaque voleur prend son artefact séparément.',pic:art('Deux voleurs occupent deux autels',diamond(105,50,'#ab83e1')+diamond(251,50,'#ab83e1')+'<ellipse cx="105" cy="85" rx="25" ry="10" fill="none" stroke="#c4a0f2" stroke-width="3"/><ellipse cx="251" cy="85" rx="25" ry="10" fill="none" stroke="#c4a0f2" stroke-width="3"/><circle cx="105" cy="85" r="8" fill="#60d8c8"/><circle cx="251" cy="85" r="8" fill="#ff9c8e"/>')},
 {title:'La porte de sortie',text:'Dès que toute l’équipe porte les artefacts, va sur la case de la porte marquée SORTIE et joue Manipulation. Dans Autels Jumeaux, repère le numéro : V1 et V2 ont chacun leur porte.',pic:art('Porte signalée et carte Manipulation',card(53,29,'✦',-6)+arrow(144,70)+exit(237,23))},
 {title:'Avant de lancer le sablier',text:'Agrandis la carte en la touchant. Surveille le sablier en haut et tes cartes en bas. Reviens au salon et appuie sur Prêt : l’hôte lance la partie quand tout le monde est prêt.',pic:art('Carte, sablier et statut prêt','<rect x="35" y="34" width="68" height="58" rx="7" fill="#25423c" stroke="#a0d8c7"/><path d="M49 73h22V52h17" fill="none" stroke="#d3fff2" stroke-width="5"/><path d="M152 38h36m-36 53h36m-32-53c0 12 4 17 14 26-10 9-14 14-14 27m28-53c0 12-4 17-14 26 10 9 14 14 14 27" fill="none" stroke="#f8d18c" stroke-width="3"/><rect x="233" y="43" width="98" height="38" rx="9" fill="#244c40" stroke="#a1e4ce"/><text x="282" y="68" fill="#e0fff3" text-anchor="middle" font-weight="800" font-size="17">✓ PRÊT</text>')}
];
export function installGuide(getReady){
 const el=id=>document.getElementById(id);
 const dialog=el('fieldGuide');
 let page=0,opener=null;
 function paint(){
  const s=slides[page];
  el('guideStep').textContent=(page+1)+' / '+slides.length;
  el('guideTitle').textContent=s.title;
  el('guideArt').innerHTML=s.pic;
  el('guideCopy').textContent=s.text;
  el('guidePrev').disabled=page===0;
  el('guideNext').textContent=page===slides.length-1?'Terminer':'Suivant';
  for(const [i,dot] of [...el('guideDots').children].entries())dot.setAttribute('aria-current',i===page?'step':'false');
 }
 slides.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.setAttribute('aria-label',s.title);b.onclick=()=>{page=i;paint();};el('guideDots').append(b);});
 const open=e=>{opener=e.currentTarget;page=0;paint();dialog.showModal();};
 for(const id of ['showGuide','lobbyGuide','gameGuide'])el(id).onclick=open;
 el('guideClose').onclick=()=>dialog.close();
 el('guidePrev').onclick=()=>{if(page>0){page--;paint();}};
 el('guideNext').onclick=()=>{if(page<slides.length-1){page++;paint();}else dialog.close();};
 dialog.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();page=Math.max(0,Math.min(slides.length-1,page+(e.key==='ArrowRight'?1:-1)));paint();}});
 dialog.addEventListener('close',()=>{if(opener?.offsetParent)opener.focus();else getReady()?.focus();});
 return {close(){if(dialog.open)dialog.close();}};
}
