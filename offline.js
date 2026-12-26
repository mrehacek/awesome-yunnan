// "Save for offline use": downloads every file of the site into the browser, and only what changed the next time.
(async()=>{const b=document.getElementById('off'),m=document.getElementById('offm');if(!b||!('serviceWorker'in navigator)||!window.caches)return;
const C='yn-offline',B=new URL('./',location).href,mb=n=>Math.max(1,Math.round(n/1e6))+' MB';
const reg=await navigator.serviceWorker.register('sw.js').catch(()=>null);if(!reg)return;
const cache=await caches.open(C),saved=async()=>(await(await cache.match(B+'_active'))?.json())||null,key=(p,f)=>B+p+'?h='+f[p][0];
let files=null,todo=[];
const size=()=>todo.reduce((s,p)=>s+files[p][1],0);
const check=async()=>{const old=await saved();try{const r=await fetch('files.json',{cache:'no-store'});if(!r.ok||r.redirected)throw 0;files=await r.json()}catch(e){files=null;b.hidden=true;m.textContent=old?'Saved for offline use.':'';return}
const have=new Set((await cache.keys()).map(r=>r.url));todo=Object.keys(files).filter(p=>!have.has(new URL(key(p,files)).href));
const same=old&&JSON.stringify(old)==JSON.stringify(files);b.hidden=!!same&&!todo.length;b.disabled=false;b.textContent=old?`Update the offline copy (${mb(size())})`:`Save for offline use (${mb(size())})`;m.textContent=b.hidden?'Saved for offline use.':old?'The saved copy is older than the site.':''};
b.onclick=async()=>{b.disabled=true;try{await navigator.storage?.persist?.()}catch(e){}
const all=size();let done=0,bad=0;const q=[...todo],one=async()=>{for(let p;p=q.shift();){try{const r=await fetch(p+'?h='+files[p][0]);if(!r.ok||r.redirected)throw 0;await cache.put(key(p,files),r);done+=files[p][1];m.textContent=`${Math.round(done/1e6)} of ${mb(all)} saved. Keep this page open.`}catch(e){bad++}}};
await Promise.all([one(),one(),one(),one()]);
if(bad){await check();m.textContent=`${bad} files are still missing. Tap again to continue.`;return}
const had=await saved();await cache.put(B+'_active',new Response(JSON.stringify(files)));const keep=new Set([B+'_active',...Object.keys(files).map(p=>new URL(key(p,files)).href)]);for(const r of await cache.keys())if(!keep.has(r.url))await cache.delete(r);
(await navigator.serviceWorker.ready).active.postMessage('new');await check();if(had)m.textContent='Updated. Reload the page to see it.'};
check()})();
