// For each Pages release, bump sts-release in index.html and revision in release.json together.
export function freshLink(href,current,latest){
 if(!Number.isSafeInteger(latest)||latest<=current)return null;
 const url=new URL(href);
 url.searchParams.set('rev',String(latest));return url.href;
}
const current=Number(document.querySelector('meta[name=sts-release]')?.content);
const panel=document.getElementById('stsUpdate'), link=document.getElementById('stsUpdateLink');
let last=0,busy=false;
async function check(){
 if(!current||!panel||!link||document.hidden||busy||Date.now()-last<45000)return;
 last=Date.now();busy=true;
 try{
  const path=new URL('./release.json',import.meta.url);
  path.searchParams.set('check',String(Date.now()));
  const r=await fetch(path,{cache:'no-store',signal:globalThis.AbortSignal?.timeout?.(6000)});
  if(!r.ok)return;
  const url=freshLink(location.href,current,(await r.json()).revision);
  if(!url)return;
  link.href=url;
  // This notice lives inside the setup menu; nothing reloads during a match.
  panel.hidden=false;
 }catch{}finally{busy=false;}
}
addEventListener('pageshow',check);
addEventListener('focus',check);
document.addEventListener('visibilitychange',check);
check();
