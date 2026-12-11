const art=(title,body)=>'<svg viewBox="0 0 360 128" role="img" aria-label="'+title+'"><rect width="360" height="128" rx="14" fill="#14171d"/><path d="M0 94H360M0 114H360M35 128l54-60m29 60 17-60m47 60V68m45 60-16-60m91 60-63-60" stroke="#584735" stroke-opacity=".48"/>'+body+'</svg>';
const card=(x,y,text,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')"><rect width="63" height="72" rx="8" fill="#252436" stroke="#e2bb75" stroke-width="2"/><text x="31" y="46" text-anchor="middle" fill="#ffe1a3" font-size="32">'+text+'</text></g>';
const exit=(x,y)=>'<g transform="translate('+x+' '+y+')"><rect x="-7" y="-7" width="72" height="25" rx="5" fill="#174338" stroke="#7ee0c3"/><text x="29" y="11" fill="#eafff6" text-anchor="middle" font-weight="800" font-size="13">SORTIE</text><path d="M1 82V48a28 28 0 0 1 56 0v34Z" fill="#132f2b" stroke="#81dabd" stroke-width="5"/><path d="M18 61h21l-7-7m7 7-7 7" stroke="#d6fff1" stroke-width="3" fill="none"/></g>';
const arrow=(x,y)=>'<path d="M'+x+' '+y+'h36l-9-9m9 9-9 9" fill="none" stroke="#e6bf77" stroke-width="3" stroke-linecap="round"/>';
const diamond=(x,y,co='#efba69')=>'<path d="M'+x+' '+(y-20)+'l20 20-20 20-20-20Z" fill="'+co+'" stroke="#fff1c8" stroke-width="2"/>';
const slides=[
 {title:"La mission en 10 secondes",steps:[["Le casse","Vous infiltrez un manoir pour voler ses artefacts."],["Pour gagner","Chacun doit emporter un artefact. Faites sortir les deux voleurs avant la fin du sablier."]],pic:art('Artefact puis porte de sortie',diamond(85,62)+arrow(150,62)+exit(241,24))},
 {title:"Ton premier déplacement",steps:[["1.","Touche V1 ou V2 en bas pour choisir quel voleur déplacer."],["2.","Prends une carte avec des flèches et glisse-la sur le plateau : les flèches apparaissent autour du voleur."],["3.","Vise une flèche. Quand elle devient turquoise et qu’une case s’allume, relâche. Si c’est bloqué, tu gardes la carte."]],pic:art('La carte glisse vers la flèche',card(55,28,'↑',-7)+arrow(130,61)+'<circle cx="248" cy="68" r="15" fill="#79d6c6"/><path d="M248 44V19l-9 9m9-9 9 9" fill="none" stroke="#96ffe1" stroke-width="3"/>')},
 {title:"Ouvre ton premier coffre",steps:[["Approche-toi","Place le voleur sur une case juste à côté du coffre, pas en diagonale."],["Joue Manipulation","Glisse la carte ✦ sur ton voleur, pas sur le coffre. Quand le coffre s’allume, relâche. Le même geste sert pour un levier."]],pic:art('La carte Manipulation vise le voleur placé juste à côté du coffre',card(35,30,'✦',-6)+arrow(112,67)+'<circle cx="185" cy="68" r="15" fill="#79d6c6"/><path d="M206 68h24" stroke="#ad8c59" stroke-dasharray="4 4" stroke-width="2"/><rect x="239" y="52" width="72" height="41" rx="6" fill="#875637" stroke="#edbe80" stroke-width="3"/><path d="M241 60h68m-40-3v20h12V57" stroke="#edbe80" fill="none" stroke-width="3"/>')},
 {title:"Comment voler les artefacts ?",steps:[["Classique","Place ton voleur à côté d’un artefact et joue Manipulation ✦. Fais pareil avec l’autre voleur et un autre artefact."],["Autels Jumeaux","Place un voleur sur chaque anneau violet. Quand les deux sont en place, une seule carte Manipulation ✦ récupère les deux artefacts."]],pic:art('Deux voleurs occupent deux autels',diamond(105,50,'#ab83e1')+diamond(251,50,'#ab83e1')+'<ellipse cx="105" cy="85" rx="25" ry="10" fill="none" stroke="#c4a0f2" stroke-width="3"/><ellipse cx="251" cy="85" rx="25" ry="10" fill="none" stroke="#c4a0f2" stroke-width="3"/><circle cx="105" cy="85" r="8" fill="#60d8c8"/><circle cx="251" cy="85" r="8" fill="#ff9c8e"/>')},
 {title:"Comment sortir ?",steps:[["Attends le signal","La fuite n’est possible que quand les deux voleurs ont leur artefact."],["Monte sur le seuil","Cherche la porte au panneau vert SORTIE. S’il y a SORTIE V1 et SORTIE V2, chacun prend la sienne."],["Joue Manipulation ✦","Glisse la carte sur le voleur au seuil. Fais-le pour les deux voleurs."]],pic:art('Porte signalée et carte Manipulation',card(53,29,'✦',-6)+arrow(144,70)+exit(237,23))},
 {title:"Sablier, carte et portes fermées",steps:[["Sablier","En ligne, il démarre dès le lancement de la partie. Marcher sur une dalle temporelle le retourne une seule fois : attends d’avoir consommé plus de la moitié du temps pour y gagner."],["Plan","Touche la mini-carte pour agrandir les salles déjà explorées."],["Porte verrouillée","Cherche une clé dans les coffres. Pour un sceau, cherche le coffre runique correspondant."]],pic:art('Coffre, dalle temporelle et levier','<rect x="37" y="54" width="67" height="38" rx="6" fill="#875637" stroke="#edbe80" stroke-width="3"/><path d="M39 59h62m-35-3v20h12V56" stroke="#edbe80" fill="none" stroke-width="3"/><ellipse cx="176" cy="73" rx="36" ry="15" fill="#284c55" stroke="#a3eaf0" stroke-width="3"/><ellipse cx="176" cy="73" rx="16" ry="7" fill="none" stroke="#a3eaf0"/><path d="M239 88h61l-7-10h-44Zm32-5 15-44" fill="#55445b" stroke="#cea7f3" stroke-width="4"/><circle cx="287" cy="40" r="8" fill="#cea7f3"/>')},
 {title:"À vous de jouer",steps:[["Dans le salon","Chacun appuie sur Je suis prêt. Quand vous êtes deux à être prêts, l’hôte appuie sur Lancer la partie."],["En cas de doute","Le bouton Aide rouvre ce guide en pleine partie. Le sablier, lui, ne s’arrête pas."]],pic:art('Carte, sablier et statut prêt','<rect x="35" y="34" width="68" height="58" rx="7" fill="#25423c" stroke="#a0d8c7"/><path d="M49 73h22V52h17" fill="none" stroke="#d3fff2" stroke-width="5"/><path d="M152 38h36m-36 53h36m-32-53c0 12 4 17 14 26-10 9-14 14-14 27m28-53c0 12-4 17-14 26 10 9 14 14 14 27" fill="none" stroke="#f8d18c" stroke-width="3"/><rect x="233" y="43" width="98" height="38" rx="9" fill="#244c40" stroke="#a1e4ce"/><text x="282" y="68" fill="#e0fff3" text-anchor="middle" font-weight="800" font-size="17">✓ PRÊT</text>')}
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
  const copy=el('guideCopy');
  copy.replaceChildren(...s.steps.map(([label,body])=>{const row=document.createElement('span');row.style.display='block';row.style.margin='.3rem 0';const strong=document.createElement('strong');strong.textContent=label+' ';row.append(strong,body);return row;}));
  dialog.scrollTop=0;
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
