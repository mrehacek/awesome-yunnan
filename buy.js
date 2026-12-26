// Buy list and Tea tabs: items in data/buy.json whose id starts with tea- are on the Tea tab, tea-intro is its introduction. The visitor's notes and bought marks stay in their browser.
const Buy=(()=>{
const $=i=>document.getElementById(i),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),https=u=>/^https:\/\//i.test(u||'')?esc(u):'',okA=a=>/^[\w-]{6,80}$/.test(a||''),
num=v=>Number.isFinite(+v)&&v!==''&&v!=null?Math.round(+v):null,arr=v=>Array.isArray(v)?v:[],
linked=t=>esc(t).replace(/https:\/\/[^\s<]+?(?=[.,;:)]*(?:\s|$|&#))/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u.replace('https://','').slice(0,48)}</a>`);
let items={},mine={},got=false,off=false,editing=null,gone=null,says={};
const tea=id=>id.startsWith('tea-'),tab=()=>document.body.dataset.view,shown=()=>['buy','tea'].includes(tab()),here=()=>Object.keys(items).filter(id=>tea(id)==(tab()=='tea'));
let intro=null;
const pics=id=>arr(items[id].pics).filter(p=>p&&okA(p.asset)),file=p=>'photos/tea/'+p.asset+'.jpg',every=id=>pics(id).map(p=>({src:file(p),alt:p.alt||items[id].name,by:p}));
const zhp=o=>o.zh?`<span lang="zh">${esc(o.zh)}</span>${o.pinyin?` <span class="py">${esc(o.pinyin)}</span>`:''}`:'';
const words=t=>arr(t).length?`<ul class="tm">${arr(t).map(x=>`<li><b lang="zh">${esc(x?.zh)}</b> <span class="py">${esc(x?.py)}</span><small>${esc(x?.en)}</small></li>`).join('')}</ul>`:'';
const text=id=>typeof mine[id]?.text=='string'?mine[id].text:String(items[id].text||'');
const write=async(id,make)=>{const v={...mine[id],...make(mine[id]||{}),at:Date.now()};for(const k in v)if(v[k]===undefined)delete v[k];const all={...mine,[id]:v};if(!Local.set('yn-buy',all))throw Error('blocked');mine=all;draw()};
const say=(id,t)=>{says[id]=t;const e=$('bs-'+id);if(e)e.textContent=t};
const range=(lo,hi,f)=>{const a=num(lo),b=num(hi);return a==null&&b==null?'':a==null||b==null||a==b?f(a??b):f(a)+'–'+f(b).slice(1)};
const cny=v=>'¥'+v.toLocaleString('en-GB'),eur=v=>'€'+Math.round(v/FX.cny).toLocaleString('en-GB');
// items with a group start as one line; the first price is the one to expect
const GR=['Black tea (dian hong)','Raw puerh','Ripe puerh','White tea','Curiosities'],REST='Tea gear',grp=id=>String(items[id].group||'').trim()||REST,full=id=>!items[id].group||wide.has(id)||editing==id;
const wide=new Set(),must=o=>o.must===true?'<em>Must try</em>':'',unit=o=>o.unit?` <small class="un">${esc(o.unit)}</small>`:'';
const line=id=>{const o=items[id],p=arr(o.prices)[0],ph=every(id)[0],m=mine[id]||{};return`<article data-item="${id}" id="buy-${id}" class="ln${m.bought?' done':''}"><button data-wide="${id}" aria-expanded="false">${ph?`<img loading="lazy" alt="${esc(ph.alt)}" src="${ph.src}">`:'<i></i>'}<span class="nm2"><b>${esc(o.name||id)}</b> ${must(o)}<small>${zhp(o)}</small>${o.region?`<small class="rg">${esc(o.region)}</small>`:''}</span><span class="lp">${m.bought?'Bought':p?`<b>${esc(range(p.lo,p.hi,cny))}</b><small>${esc(range(p.lo,p.hi,eur))} ${esc(o.unit||'')}</small>`:'<small>Price being researched</small>'}</span></button></article>`};
const card=id=>{if(!full(id))return line(id);const o=items[id],m=mine[id]||{},own=typeof m.text=='string',T=text(id),newer=own&&o.text&&m.base!==o.text;
return`<article data-item="${id}" id="buy-${id}" class="${m.bought?'done':''}"><div><h3>${o.group?`<button class="tw3" data-wide="${id}" aria-expanded="true">${esc(o.name||id)}</button>`:esc(o.name||id)}</h3>${must(o)}${pics(id)[0]?`<button class="ph mn" data-bp="0" data-id="${id}" aria-label="Open the main photo"><img alt="${esc(pics(id)[0].alt||o.name)}" src="${file(pics(id)[0])}"></button>`:''}${o.zh?`<p class="zh"><span lang="zh">${esc(o.zh)}</span>${o.pinyin?` <span class="py">${esc(o.pinyin)}</span>`:''} <button class="lk" data-zh="${id}">Copy</button></p>`:''}${o.region?`<p class="m">${esc(o.region)}</p>`:''}<label class="tg"><input type="checkbox" data-got="${id}"${m.bought?' checked':''}>Bought</label>${https(o.link)?`<a href="${https(o.link)}" target="_blank" rel="noopener">Example listing</a>`:''}</div>
<div>${arr(o.prices).length?`<dl class="pr">${arr(o.prices).map(p=>`<div><dt>${esc(p?.label||'Fair price')}</dt><dd>${esc(range(p?.lo,p?.hi,cny))} <small>${esc(range(p?.lo,p?.hi,eur))}</small>${unit(o)}</dd>${p?.note?`<dd class="m">${esc(p.note)}</dd>`:''}</div>`).join('')}</dl>`:'<p class="m">Prices are still being researched.</p>'}
${o.where?`<h4>Where to look</h4><p class="ab">${linked(o.where)}</p>`:''}
${o.china?`<h4>Ordering online in China</h4><p class="ab">${linked(o.china)}</p>`:''}
<h4>Notes</h4>${editing==id?`<textarea id="bt" maxlength="8000" aria-label="Notes for ${esc(o.name)}">${esc(T)}</textarea><div class="row"><button class="go" data-bsave="${id}">Save</button><button data-bcancel>Cancel</button>${own?`<button data-borig="${id}">Use the original text</button>`:''}</div>`:`<p class="ab">${linked(T)} <button class="lk" data-bedit="${id}" aria-label="Edit the notes for ${esc(o.name)}">${T?'Edit':'Add notes'}</button></p>${newer?`<details class="nw"><summary>The original text has changed</summary><p class="ab">${linked(o.text)}</p><button data-borig="${id}">Replace my notes with this</button></details>`:''}`}
${arr(o.terms).length?`<h4>Words to know</h4>${words(o.terms)}`:''}
<div class="gal">${pics(id).slice(1).map((p,i)=>`<figure><button class="ph" data-bp="${i+1}" data-id="${id}" aria-label="Open photo: ${esc(p.alt||o.name)}"><img loading="lazy" alt="${esc(p.alt||o.name)}" src="${file(p)}"></button></figure>`).join('')}</div>
<p class="m"><span id="bs-${id}" role="status">${esc(says[id]||'')}</span>${gone?.id==id?' <button class="lk" data-bundo>Undo</button>':''}</p>
${arr(o.offers).length?`<details class="of"${open.has(id)?' open':''} data-of="${id}"><summary>${arr(o.offers).length} price${arr(o.offers).length==1?'':'s'} found online</summary><ul>${arr(o.offers).map(x=>`<li><b>${num(x?.y)==null?'Price not shown':`${cny(num(x.y))} <small>${eur(num(x.y))}${o.unit?' '+esc(o.unit):''}</small>`}</b><span>${https(x?.url)?`<a href="${https(x.url)}" target="_blank" rel="noopener">${esc(x.title||'Listing')}</a>`:esc(x?.title||'Listing')}${x?.shop?`, ${esc(x.shop)}`:''}${x?.note?`<small>${esc(x.note)}</small>`:''}</span></li>`).join('')}</ul></details>`:''}
${num(o.at)?`<p class="m">Prices checked ${new Date(+o.at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</p>`:''}</div></article>`};
const open=new Set();
const draw=()=>{if(!shown())return;const T=tab()=='tea',box=$(tab()),t=box.querySelector('#bt'),keep=t&&{v:t.value,s:t.selectionStart,e:t.selectionEnd,f:document.activeElement===t,h:t.style.height};
const ids=here().sort((a,b)=>!!mine[a]?.bought-!!mine[b]?.bought||(num(items[a].order)??1e9)-(num(items[b].order)??1e9)||String(items[a].name).localeCompare(String(items[b].name)));
const rank=g=>g==REST?99:GR.includes(g)?GR.indexOf(g):50,groups=[...new Set(ids.map(grp))].sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b)),heads=groups.length>1||groups[0]!=REST;
if(editing&&!items[editing])editing=null;
const gi=g=>T?arr(intro?.groups).find(x=>x?.group==g):null;
box.innerHTML=`<header><h2>${T?'Tea':'Buy list'}</h2></header>${T&&intro?`<div class="in">${intro.text?`<p class="ab">${linked(intro.text)}</p>`:''}${arr(intro.terms).length?`<details data-of="tea-intro"${open.has('tea-intro')?' open':''}><summary>Tea words</summary>${words(intro.terms)}</details>`:''}</div>`:''}${ids.length?groups.map(g=>`<section>${heads?`<h3 class="gh">${esc(g)}</h3>`:''}${gi(g)?`<div class="in">${gi(g).text?`<p class="ab">${linked(gi(g).text)}</p>`:''}${words(gi(g).terms)}</div>`:''}${ids.filter(i=>grp(i)==g).map(card).join('')}</section>`).join(''):`<p>${off?'The list could not be loaded. Reload the page to try again.':got?'Nothing here yet.':'Loading the list…'}</p>`}`;
if(keep&&$('bt')){const n=$('bt');n.value=keep.v;n.style.height=keep.h;if(keep.f){n.focus({preventScroll:true});n.setSelectionRange(keep.s,keep.e)}}};
const forget=()=>{if(gone){says[gone.id]='';gone=null}};
const undo=()=>{if(!gone)return;const g=gone;gone=null;write(g.id,()=>g.note).then(()=>{says[g.id]='Your notes are back.';draw()},()=>{gone=g;say(g.id,'Not restored. Please try again.')})};
const saveText=(id,v,after)=>{for(const b of document.querySelectorAll('[data-bsave]'))b.disabled=true;write(id,()=>v==null?{text:undefined,base:undefined}:{text:v.trim(),base:String(items[id].text||'')}).then(()=>{editing=null;says[id]='';after?.();draw()},()=>{for(const b of document.querySelectorAll('[data-bsave]'))b.disabled=false;say(id,'Not saved. Please try again.')})};
const wire=box=>{
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.wide){const id=d.wide;wide.has(id)?wide.delete(id):wide.add(id);draw();const n=box.querySelector(`[data-wide="${id}"]`);n?.focus({preventScroll:true});n?.scrollIntoView({block:'nearest'})}
else if(d.bedit){editing=d.bedit;draw();$('bt').value=text(editing);$('bt').focus()}else if('bcancel'in d){editing=null;draw()}else if(d.bsave){const id=d.bsave,v=$('bt').value;v.trim()===String(items[id].text||'').trim()?saveText(id,null):saveText(id,v)}else if(d.borig){const id=d.borig,{text:t,base}=mine[id]||{};saveText(id,null,()=>{forget();if(typeof t=='string'){gone={id,note:{text:t,base}};says[id]='Your notes were replaced.'}})}
else if(d.bp){const id=d.id;const L=every(id);Guide.photos(L.map((x,i)=>({src:x.src,alt:x.alt,html:`<b>${esc(x.alt)}</b>${x.by?.credit?`<br>${https(x.by.link)?`<a href="${https(x.by.link)}" target="_blank" rel="noopener">${esc(x.by.credit)}</a>`:esc(x.by.credit)}`:''}<br><small>${i+1} of ${L.length}</small>`})),+d.bp)}
else if('bundo'in d)undo();
else if(d.zh){const z=items[d.zh].zh,ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500)},no=()=>{const r=document.createRange();r.selectNodeContents(b.parentNode.querySelector('[lang]'));const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Press Ctrl+C'};try{navigator.clipboard.writeText(z).then(ok,no)}catch(x){no()}}});
box.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.got){const id=d.got,v=t.checked;write(id,()=>({bought:v})).catch(()=>{t.checked=!v;say(id,'Not saved. Please try again.')})}});
box.addEventListener('toggle',e=>{const id=e.target.dataset?.of;if(id)e.target.open?open.add(id):open.delete(id)},true);
};
const init=async()=>{for(const box of[$('buy'),$('tea')])wire(box);
mine=Local.get('yn-buy');
try{const r=await fetch('data/buy.json');if(!r.ok)throw Error(r.status);const all=await r.json();intro=all['tea-intro']||null;delete all['tea-intro'];items=all;got=true}catch(e){off=true}draw()};
return{init,draw}})();
