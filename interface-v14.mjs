// Presentation only: no changes to cards, movement or clock rules.
const DIRECTIONS={N:[1,-1],E:[1,1],S:[-1,1],W:[-1,-1]};
const ART={
 I:'<path d="M27 37l8-15 6 6 8-10 8 8-10 15-9 3z" fill="#b9d0bd" stroke="#3c504a" stroke-width="1.6"/><path d="M24 36l8 5-4 9-10-6z" fill="#d3b47b"/><path d="M55 13v8m-4-4h8" stroke="#f4dd9e" stroke-width="2"/>',
 PICK:'<circle cx="30" cy="21" r="9" fill="none" stroke="#e5c17d" stroke-width="5"/><path d="M36 28l22 22m-8-8 6-6m-1 11 6-6" stroke="#e5c17d" stroke-width="5" stroke-linecap="round"/>',
 RESERVE:'<path d="M27 11h26M27 49h26M30 13c0 12 5 12 10 17-5 5-10 6-10 17m20-34c0 12-5 12-10 17 5 5 10 6 10 17" fill="none" stroke="#e7cb91" stroke-width="3"/><path d="M34 19h12l-6 8zm6 16 8 10H32z" fill="#e7cb91"/><circle cx="57" cy="42" r="10" fill="#745237" stroke="#e7cb91" stroke-width="2"/><path d="M53 42h8m-4-4v8" stroke="#f5e3b7" stroke-width="1.8"/>'
};
function cardArt(type,actions){
 const special=['RUN','VAULT','PICK','RESERVE'].includes(type),color=special?'#dcc3ff':type==='I'?'#bce2cc':'#f2d6a1';
 let svg='<svg viewBox="0 0 80 62" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M40 2 74 31 40 60 6 31Z" fill="none" stroke="'+color+'" stroke-opacity=".26" stroke-width="1"/><circle cx="40" cy="31" r="19" fill="none" stroke="'+color+'" stroke-opacity=".23" stroke-width="1"/>';
 if(ART[type])return svg+ART[type]+'</svg>';
 svg+='<path d="M40 24l7 7-7 7-7-7z" fill="'+color+'"/>';
 for(const [dir,[dx,dy]] of Object.entries(DIRECTIONS)){
  const action=actions.find(a=>a[0]===dir),opacity=action?1:.16;
  const sx=40+dx*10,sy=31+dy*8,ex=40+dx*25,ey=31+dy*21,bx=ex-dx*7,by=ey-dy*6;
  svg+='<g opacity="'+opacity+'"><path d="M'+sx+' '+sy+' L'+ex+' '+ey+'" stroke="'+color+'" stroke-width="3.4" stroke-linecap="round"/><path d="M'+ex+' '+ey+' L'+(bx-dy*4.5)+' '+(by+dx*4.5)+' L'+(bx+dy*4.5)+' '+(by-dx*4.5)+' Z" fill="'+color+'"/></g>';
 }
 if(type==='RUN'||type==='VAULT')svg+='<rect x="30" y="49" width="20" height="12" rx="4" fill="#42334f" stroke="'+color+'" stroke-width=".7"/><text x="40" y="58" text-anchor="middle" font-size="8" font-weight="bold" fill="'+color+'">2</text>';
 return svg+'</svg>';
}
function cardCategory(type){return ['RUN','VAULT','PICK','RESERVE'].includes(type)?'special':type==='I'?'utility':'movement';}
function clockDisplay(left,total,started,ended){
 const ms=Math.max(0,Math.min(total,left)),s=Math.ceil(ms/1000);
 return {text:String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'),percent:total>0?ms/total*100:0,urgent:s<=15,stream:started&&!ended&&ms>0};
}
function resultData(game,deck,count,seenTotal,remaining,online){
 return [{label:'Artefacts',value:game.taken.length+'/'+count},{label:'Voleurs évacués',value:game.actors.filter(a=>a.escaped).length+'/'+count},{label:'Exploration',value:game.seen.length+'/'+seenTotal},{label:'Temps restant',value:Math.ceil(Math.max(0,remaining)/1000)+' s'},{label:online?'Tes cartes jouées':'Cartes jouées',value:String(deck.played)},{label:online?'Tes échanges':'Échanges',value:String(deck.exchanges)}];
}
export {cardArt,cardCategory,clockDisplay,resultData};
