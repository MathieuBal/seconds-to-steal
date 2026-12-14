import {atelier} from './atelier.mjs?v=202612141500';

// Costumes identify players, never their deck or their permissions.
export const FIGURES=Object.freeze([
 {name:'La Vigie',shape:'chevron',color:'#12858b',light:'#7fe6d3',dark:'#123545',fabric:'#ffd89a',skin:'#bd7855'},
 {name:'Le Renard',shape:'peak',color:'#b13e2d',light:'#fa915f',dark:'#592737',fabric:'#f2c99e',skin:'#d69668'},
 {name:'L’Ombre',shape:'crest',color:'#72539e',light:'#cbadff',dark:'#32264f',fabric:'#b899eb',skin:'#915041'},
 {name:'Le Corbeau',shape:'brim',color:'#ab7137',light:'#ffd17a',dark:'#322a39',fabric:'#fce7bc',skin:'#c68860'},
].map(Object.freeze));

const gold='#e8a447',bright='#ffe8a3',iron='#232030',leather='#55312c',seam='#9d5936';
const cutList=[
 // hips, leg offset, shoulder, neck, sleeve, cheek width
 [.644,.093,.183,.494,.455,.106],
 [.565,.117,.220,.492,.457,.124],
 [.670,.082,.168,.473,.446,.100],
 [.668,.098,.191,.514,.473,.107]
];

function portrait(id,head,eyes,brush){
 const f=FIGURES[id],w=cutList[id][5],{cut,oval}=brush(head),eye=brush(eyes);
 const hair=['#34202c','#6e2d21','#211927','#292031'][id],strand=['#753e34','#bc582c','#59416b','#62403a'][id];
 const jaw=[.60,.84,.59,.77][id];
 cut(f.skin,[[-.128,w*.36,.046,.054,0,.55],[-.103,w*jaw,.084,.033,0,.78],[-.045,w*.93,.104,.015],[-.018,w,.112,.009],[.025,w*.98,.109,.006],[.07,w,.103],[.115,w*.8,.086,-.003],[.14,.04,.055]],{sides:16});
 for(const s of [-1,1]){
  oval(f.skin,s*w,-.016,0,.022,.042,.022);
  if(id===0||id===2)oval(gold,s*w,-.057,0,.009,.017,.009,1);
  // A contoured domino mask with a swept temple and an exposed bridge.
  const x=s*w*.446,z=.115;
  if(id!==1)cut(iron,[[-.039,.016,.009,.109,x],[-.014,.054,.018,.104,x],[.021,.061,.018,.105,x],[.041,.051,.011,.101,x+s*.011]],{bend:(p,a)=>{p[1]+=s*a*.015;p[2]-=s*a*.024;}});
  const eyeShape=(p,a)=>{p[1]+=s*a*.005;p[2]-=s*a*.011;};
  eye.cut('#f9efce',[[-.011,.010,.004,.128,x],[0,.029,.006,.128,x],[.01,.018,.004,.128,x]],{bend:eyeShape});
  eye.oval(id===0?'#235153':'#3e2525',x,.001,.133,.011,.012,.005);
  eye.oval('#181625',x,.002,.138,.006,.009,.003);
  eye.oval('#fffbd7',x-.004,.006,.14,.0035,.0035,.002,.5);
  cut(hair,[[.016,.031,.004,.13,x],[.026,.041,.009,.125,x],[.033,.026,.004,.126,x-s*.007]],{bend:(p,a)=>{p[1]+=s*a*(id===1?.006:.005);p[2]-=s*a*.016;}});
  if(id!==2){
   oval(hair,s*w*.895,.025,-.002,.023,.078,.073,0,s*.012);
   if(id===1||id===3)oval(hair,s*w*.74,-.067,.049,.021,.055,.033,0,s*.022);
  }
 }
 if(id!==2){
  cut(f.skin,[[-.054,.015,.013,.124],[-.042,id===1?.027:.019,.02,.133],[-.023,.014,.017,.128],[.026,.011,.012,.111]]);
  cut('#59282d',[[-.084,.018,.003,.117],[-.080,.039,.004,.119],[-.075,.020,.004,.12]],{bend:(p,s)=>p[1]+=s*(id===1?.008:.002)});
  if(id===1||id===3){
   cut(hair,[[-.153,.024,.025,.065],[-.124,w*.61,.064,.043],[-.086,w*.83,.066,.042],[-.052,w*.94,.038,.045]],{fold:.046});
   for(const s of [-1,1])cut(hair,[[-.092,.007,.008,.115,s*.059],[-.071,.026,.014,.124,s*.031],[-.056,.018,.012,.127,s*.019]]);
  }
 }
 if(id===0){
  // Windswept fringe, high knot, and brass hair comb.
  oval(hair,0,.068,-.031,.126,.112,.133);
  oval(hair,-.029,.161,-.091,.089,.082,.090);
  for(let i=-2;i<=2;i++){
   const x=i*.035;
   cut(i%2?hair:strand,[[.041+.015*i,.005,.006,.097,x-.034],[.093,.031,.031,.095,x],[.14,.035,.048,.045,x+.023],[.171,.013,.033,-.006,x+.027]]);
  }
  cut(gold,[[.145,.077,.068,-.092,-.025],[.164,.080,.065,-.092,-.025]],{metal:.9});
  for(const s of [-1,1])oval(gold,s*.095,.118,-.048,.013,.039,.014,1,s*.017);
 }else if(id===1){
  cut('#762d26',[[.048,.138,.125,.006],[.076,.155,.145,.01],[.096,.154,.138]],{sides:20});
  oval(leather,0,.061,.124,.15,.016,.097);
  cut(f.color,[[.072,.162,.148,.009],[.109,.184,.174,.011],[.152,.164,.16,-.016],[.188,.111,.117,-.026],[.204,.046,.06,-.035]],{fold:.035,sides:24,bend:(p,s,c,j)=>{p[1]-=.023*s+.014*c;p[3]*=1+.14*Math.cos(j*2+s);}});
  oval(gold,0,.207,-.036,.022,.011,.022,.9);
  oval(gold,.142,.08,.04,.018,.021,.014,1);
 }else if(id===2){
  // Open cowl. The brow projects forward, the tip folds back over the shoulders.
  cut(f.dark,[[-.158,.158,.112,-.066],[-.042,.157,.129,-.053],[.073,.161,.161,-.035],[.16,.128,.145,-.057],[.227,.079,.102,-.115],[.256,.029,.06,-.191],[.26,.012,.038,-.213]],{sides:20,fold:.032});
  for(const s of [-1,1]){
   const edge=[[-.169,.049,.055,.075,s*.126],[-.066,.045,.066,.06,s*.121],[.022,.034,.071,.074,s*.124],[.091,.049,.092,.075,s*.102],[.159,.062,.105,.032,s*.053],[.19,.031,.06,-.031,0]];
   cut(f.color,edge);
   cut(f.light,edge.map(([y,w,d,z,x])=>[y,.009,.008,z+d,x-s*w*.27]));
  }
  cut(f.color,[[.049,.011,.021,.15],[.086,.092,.056,.104],[.139,.11,.105,.044],[.21,.06,.098,-.066],[.242,.023,.082,-.136]]);
  oval(gold,0,.113,.154,.011,.026,.009,1);
  cut('#372643',[[-.157,.068,.071,.063],[-.081,.109,.08,.077],[-.038,.114,.069,.089],[-.015,.104,.054,.102]],{bend:(p,s,c)=>p[1]-=.024*Math.abs(s)});
 }else{
  const curl=(p,s,c)=>{p[1]+=.033*s*s-.015*c-.022*s;};
  cut(f.dark,[[.054,.283,.25],[.075,.287,.253],[.082,.275,.248]],{sides:32,bend:curl});
  cut(iron,[[.073,.17,.159],[.12,.166,.146],[.231,.136,.123,-.012],[.253,.138,.118,-.012],[.263,.113,.095,-.012]],{sides:20,bend:(p,s,c,j)=>p[1]-=.016*s+(j>2?.022*c*c:0)});
  cut('#ac5632',[[.083,.174,.16],[.125,.167,.153]],{sides:20,bend:(p,s)=>p[1]-=.016*s});
  cut(gold,[[.118,.17,.154],[.126,.169,.154]],{metal:1,sides:20,bend:(p,s)=>p[1]-=.016*s});
  cut(f.fabric,[[.105,.007,.005,.04,.162],[.21,.039,.012,.024,.186],[.30,.032,.011,-.016,.201],[.36,.002,.002,-.046,.224]]);
  oval(gold,.16,.098,.052,.022,.026,.018,1);
 }
}

export function makeCostumeRig(id,{THREE,paint,edge}){
 const {group,brush,finish}=atelier(THREE,paint,edge);
 const [hip,stride,width,neck,length]=cutList[id],f=FIGURES[id],heavy=id===1;
 const root=new THREE.Group(),upper=group(root,0,hip),head=group(upper,0,neck+.124),eyes=group(head,0,.001);
 const cape=group(upper,0,neck-.045,-.085),arms=[],elbows=[],legs=[],legRig=[];
 const ankleY=.069,thighLength=(hip-ankleY)*.538,shinLength=(hip-ankleY)*.51;
 const waist=width*(heavy?.93:.75),depth=heavy?.141:.109;
 const {cut,oval}=brush(upper);
 cut(f.color,[[-.115,width*1.04,depth*1.12,-.009,0,.63],[.01,width*.94,depth*1.05],[.093,waist,depth],[.174,waist*.99,depth],[.30,width*.95,depth*1.13,.013],[neck-.089,width*1.05,depth*.96],[neck-.036,width*.82,.089],[neck,.079,.063]],{fold:.028,sides:20});
 cut(f.skin,[[neck-.031,.067,.066],[neck+.084,.055,.061]]);
 cut(iron,[[.048,waist*1.18,depth*1.15],[.121,waist*1.07,depth*1.1]],{bend:(p,s)=>p[1]-=.027*s});
 oval(gold,0,.084,depth*1.14,.049,.036,.014,1);
 oval(iron,0,.084,depth*1.21,.032,.022,.012);
 for(const s of [-1,1]){
  const lapel=[[.139,.008,.01,depth+.011,.024*s],[.264,.035,.021,depth+.025,.064*s],[neck-.116,.051,.02,depth,.113*s],[neck-.084,.034,.018,depth+.005,.089*s],[neck-.06,.05,.024,.081,.114*s],[neck+.005,.019,.016,.035,.101*s]];
  cut(id===3?f.light:f.dark,lapel);
  cut(id===2?f.light:gold,lapel.map(([y,w,d,z,x])=>[y,.006,.007,z+d,x-s*w*.53]),{metal:.68});
  if(id===1||id===3)for(let i=0;i<3;i++)oval(gold,s*.041,.163+i*.056,depth+.027,.011,.011,.007,.94);
  if(id!==1)cut(f.dark,[[-.248,.053,.051,.033,s*.125],[-.098,.091,.069,.027,s*.103],[.049,.061,.056,.044,s*.102]],{bend:(p,a,c,j)=>p[1]-=s*a*(j?0:.061)});
  const pivot=group(root,s*stride,hip),knee=group(pivot,0,-thighLength),ankle=group(knee,0,-shinLength);
  legs.push(pivot);legRig.push({pivot,knee,ankle,thighLength,shinLength,ankleY,pose:{}});
  const boot=id===3?'#462b29':'#31212b',pants=id===2?'#433356':'#413442',w=heavy?.077:.061;
  brush(pivot).cut(pants,[[-thighLength-.023,w*.9,.061],[-thighLength*.8,w,.072],[-.124,w*1.25,.091],[-.04,w*1.32,.102],[.038,w,.072]]);
  const shin=brush(knee),shoe=brush(ankle);
  shin.oval(pants,0,0,0,w,.065,.066);
  shin.cut(boot,[[-shinLength,w*.8,.056],[-shinLength*.71,w*.79,.058,-.003],[-.129,w*1.08,.074,-.012],[-.059,w,.068]]);
  for(const [y,h] of [[-.096,.046],[-shinLength+.043,.022]]){
   shin.cut(leather,[[y,w*1.1,.08,-.008],[y+h,w*1.13,.08,-.008]]);
   shin.oval(gold,s*w,y+.011,.027,.014,.013,.012,.9);
  }
  shoe.cut(iron,[[-.068,w,.111,.044],[-.047,w*1.05,.118,.043]]);
  shoe.cut(boot,[[-.047,w*1.05,.116,.044],[-.025,w*1.05,.115,.045],[.003,w,.091,.029],[.03,w*.81,.066,.007],[.061,w*.73,.055]]);
  const arm=group(upper,s*width,neck-.093),joint=group(arm,0,-length*.52),radius=length*.48;
  arms.push(arm);elbows.push(joint);
  const sleeve=brush(arm),hand=brush(joint),b=heavy?.082:.065;
  sleeve.cut(f.color,[[-length*.55,.046,.048],[-.18,.054,.056],[-.116,b,.067,-.007],[-.061,b*1.09,.079],[0,b*1.13,.084],[.048,b*.87,.061],[.068,b*.39,.039]],{fold:.033});
  sleeve.cut(f.dark,[[-.066,b*1.15,.082],[-.012,b*1.26,.092],[.047,b,.074],[.078,.043,.039]],{bend:(p,a)=>p[1]-=a*s*.026});
  sleeve.cut(heavy?gold:f.light,[[-.064,b*1.18,.085],[-.051,b*1.23,.089]],{metal:.45,bend:(p,a)=>p[1]-=a*s*.026});
  hand.cut(f.color,[[-radius+.02,.034,.045],[-.092,.056,.061,.006],[-.046,.058,.062],[.008,.052,.054],[.038,.033,.036]]);
  hand.cut(leather,[[-radius,.043,.048],[-radius+.09,.052,.058,.007],[-radius+.125,.063,.071,.005]]);
  hand.cut(gold,[[-radius+.09,.057,.063,.007],[-radius+.104,.062,.067,.007]],{metal:.9});
  hand.oval(iron,0,-radius-.027,.011,.042,.062,.048);
  hand.oval(leather,-s*.032,-radius-.029,.047,.019,.033,.019);
  for(let i=0;i<4;i++)hand.oval(iron,-s*.006,-radius-.069,.043-i*.021,.031,.029,.013);
 }
 // Folded silk cravat, leather baldric and a separate cloth pivot for the train.
 const silk=id===2?f.color:f.fabric;
 for(let j=0;j<3;j++)cut(j===0?f.dark:silk,[[neck-.092+j*.039,.124,.108,.022],[neck-.048+j*.039,.133,.107,.019]],{bend:(p,s,c)=>p[1]+=.011*s*(j===1?1:-1)-.027*c});
 if(id===0||id===3)cut(silk,[[.237,.012,.017,.154,-.076],[.27,.039,.025,.157,-.057],[.34,.037,.021,.164,-.03],[.406,.031,.03,.127,0]],{fold:.063});
 if(id===1||id===0){
  const strap=[[.017,.031,.018,.105,-width],[.165,.033,.017,depth+.031,-.084],[.308,.034,.018,depth+.064,.052],[neck-.053,.029,.018,.081,width*.8]];
  cut(leather,strap);
  cut(seam,strap.map(([y,w,d,z,x])=>[y,.004,.004,z+d,x+.014]));
 }
 const hem=[.526,.36,.91,.94][id],cloth=brush(cape);
 const folds=[[-hem,width*1.36,.026,-.175],[-hem*.68,width*1.28,.032,-.123],[-hem*.22,width*1.1,.045,-.069],[-.03,width*1.06,.061,-.026],[.036,.094,.051,-.017]];
 const flow=(p,s,c,j)=>{p[2]+=.036*s*s+Math.cos(11*s)*.029*(1-j*.21);p[1]+=(id===2?-.119:.056)*s*(1-j*.25);};
 cloth.cut(f.dark,folds,{bend:flow,sides:32});
 cloth.cut(id===3?gold:f.light,[[-hem,width*1.36,.028,-.176],[-hem+.024,width*1.35,.033,-.175]],{sides:32,bend:(p,s,c)=>flow(p,s,c,0),metal:.32});
 if(id===0)cloth.cut(f.fabric,[[-.55,.007,.013,-.225,-.147],[-.431,.046,.019,-.209,-.122],[-.16,.042,.02,-.149,-.091],[0,.053,.031,-.088,-.025]]);
 if(id===2)cloth.cut(f.color,[[-.40,.009,.009,-.149],[-.183,.149,.031,-.13],[-.012,.194,.053,-.073],[.031,.109,.04,-.042]]);
 const prop=group(upper,-width*.88,.119,.12),bag=brush(prop);
 if(id===0){
  bag.cut(gold,[[-.203,.067,.062],[-.18,.077,.071],[-.044,.067,.062],[-.021,.038,.047]],{sides:8,metal:1});
  bag.cut('#ffdc78',[[-.168,.078,.073],[-.063,.073,.069]],{sides:8,metal:.64});
  for(const x of [-.049,.049])bag.oval(leather,x,-.117,.05,.008,.061,.009);
  bag.oval(gold,0,-.021,0,.019,.029,.018,1);
 }else if(id===1){
  bag.cut(leather,[[-.221,.082,.043,.03],[-.189,.127,.062,.034],[-.043,.134,.072,.036],[.016,.103,.057,.03]]);
  bag.cut(seam,[[-.116,.069,.019,.099],[-.077,.129,.024,.089],[-.006,.121,.046,.051],[.021,.098,.052,.033]]);
  bag.oval(gold,0,-.101,.119,.024,.024,.009,1);
 }else{
  oval(gold,0,neck-.093,.143,.047,.05,.018,1);
  oval(id===2?'#cca9ff':'#55bfbd',0,neck-.093,.158,.031,.037,.012,.95);
 }
 portrait(id,head,eyes,brush);
 finish();
 return {root,upper,legs,legRig,arms,elbows,cape,head,eyes,prop,badgeY:hip+neck+[.55,.53,.58,.65][id]};
}
