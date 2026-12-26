// Tabs and the Places tab (descriptions and picked photos).
const Guide=(()=>{
const $=i=>document.getElementById(i),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),slug=n=>n.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
https=u=>/^https:\/\//i.test(u||'')?esc(u):'',names=P.map(p=>p[0]),sight=n=>SIGHTS.find(s=>s.name==n);
let view='map',texts={},picks={},only=true,editing=null;const pos={};
const text=n=>texts[slug(n)]||ABOUT[n]||sight(n)?.text||'';
// ---- tabs
const show=(v,keep)=>{if(v!=view)pos[view]=scrollY;const was=view;view=v;document.body.dataset.view=v;for(const b of $('tabs').children)b.setAttribute('aria-current',b.dataset.v==v?'page':'false');document.documentElement.style.scrollBehavior='auto';if(was!=v)scrollTo(0,keep?0:pos[v]||0);document.documentElement.style.scrollBehavior='';
if(v=='map')window.__t?.map.invalidateSize();if(v=='places')drawPlaces();if(v=='buy'||v=='tea')Buy.draw()};
// ---- photos: the picked files are part of the page, listed in photos/picks.json
const okf=f=>/^[\w\-./]+$/.test(f||'')&&!f.includes('..');
const loadPicks=async()=>{try{const r=await fetch('photos/picks.json');if(!r.ok)return;const j=await r.json();for(const n of [...names,...SIGHTS.map(s=>s.name)])if(Array.isArray(j.places?.[n]))picks[n]=j.places[n].filter(x=>x&&okf(x.file));if(view=='places'&&!editing)drawPlaces()}catch(e){}};
const credit=x=>{const s=https(x.source),l=https(x.licenseUrl);return`${esc(x.author||'Unknown')}, ${l?`<a href="${l}" target="_blank" rel="noopener">${esc(x.license)}</a>`:esc(x.license)}${s?`, <a href="${s}" target="_blank" rel="noopener">source</a>`:''}`};
const thumb=(n,x,i)=>`<button class="ph" data-n="${esc(n)}" data-ph="${i}" aria-label="Open photo: ${esc(x.caption||n)}"><img loading="lazy" decoding="async" alt="${esc(x.caption||n)}" data-t="${esc(okf(x.thumb)?x.thumb:'')}" data-f="${esc(x.file)}"></button>`;
// small photos: one file per place (photos/<place>/t.json, file name -> data URL), because a page can hold only 512 files.
// Without that file (the offline copy) the small photo's own file is used, then the full one.
// Each picture is filled in when it comes near the screen
const packs={},pack=d=>packs[d]??=Promise.resolve({});
const near=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){const i=e.target,[d,f]=i.dataset.t.split('/');near.unobserve(i);pack(d).then(t=>{const big='photos/'+i.dataset.f;i.onerror=()=>{i.onerror=null;i.src=big};i.src=t[f]||(f?'photos/'+i.dataset.t:big)})}},{rootMargin:'400px'});
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.nodeType==1)for(const i of n.matches('img[data-t]')?[n]:n.querySelectorAll('img[data-t]'))near.observe(i)}).observe(document.documentElement,{childList:true,subtree:true});
// videos of a place, from VIDEOS in places.js: links that open YouTube, because the page may not load its player
const video=v=>`<a class="ph vd" href="${https(v.url)}" target="_blank" rel="noopener" aria-label="Watch on YouTube: ${esc(v.title)}, ${esc(v.time)}"><svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#2f6f6b" d="M0 120V84L34 50l22 26 32-46 30 44 18-18 24 28v36z"/><path fill="#f4ead2" d="M88 30 74 50l8-3 6 6 7-5 7 3z"/><path fill="#1c4a49" d="M0 120v-18l40-14 44 16 40-14 36 12v18z"/></svg><i></i><span>${esc(v.time)}</span></a>`,vids=n=>VIDEOS[n]||[];
let lb=null;
// the enlarged view works on any list of {src, alt, html}
const photos=(list,i)=>{if(!list[i])return;lb={list,i};const d=$('lbox'),x=list[i];$('lbi').removeAttribute('src');$('lbi').alt=x.alt;$('lbc').innerHTML=x.html;for(const b of d.querySelectorAll('[data-go]'))b.hidden=list.length<2;if(!d.open)d.showModal();$('lbi').src=x.src};
const openPhoto=(n,i)=>{const a=picks[n]||[];photos(a.map((x,k)=>({src:'photos/'+x.file,alt:x.caption||n,html:`<b>${esc(x.caption||n)}</b><br>${credit(x)}<br><small>${k+1} of ${a.length}, ${esc(n)}</small>`})),i)};
const step=k=>photos(lb.list,(lb.i+k+lb.list.length)%lb.list.length);
// ---- places
const day=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
// the plan in route order: every stop, with its day trips right after it; a place seen before is not described twice
const route=()=>{const st=Plan.state,out=[];if(st.ex)return out;const seen={},add=(n,o)=>{out.push({n,again:!!seen[n],...o});seen[n]=1};
Plan.sched().st.forEach((s,i)=>{add(s.p,{when:`Stop ${i+1}, ${s.d>1?(day(s.a).slice(-3)==day(s.b).slice(-3)?parseInt(day(s.a)):day(s.a))+'–'+day(s.b):s.d?day(s.a):'passing through'}`});const T=(st.stops[i][3]||[]).map(t=>t.p);T.forEach(t=>{const n=names.includes(t)?t:SIGHTS.find(x=>x.trip==t||x.name==t)?.name;if(n)add(n,{trip:s.p,when:'Day trip from '+s.p})});
SIGHTS.forEach(x=>{if(x.near==s.p&&!seen[x.name]&&!st.stops.some(o=>(o[3]||[]).some(t=>t.p==x.trip||t.p==x.name)))add(x.name,{trip:s.p,when:'Near '+s.p})})});return out};
const drawPlaces=to=>{const r=route(),any=r.length,inR=new Set(r.map(x=>x.n)),list=only&&any?r:[...r,...names.filter(n=>!inR.has(n)).flatMap(n=>[{n,when:''},...SIGHTS.filter(x=>x.near==n&&!inR.has(x.name)).map(x=>({n:x.name,trip:n,when:'Near '+n}))])];
$('places').innerHTML=`<header><h2>Places</h2>${any?`<label class="tg"><input type="checkbox" id="onlyp"${only?' checked':''}>Only places in my plan</label>`:''}</header>${list.map(({n,when,trip,again})=>{const p=P.find(p=>p[0]==n),a=picks[n]||[],own=!!texts[slug(n)],id=slug(n);
const head=`<div><h3>${esc(n)}</h3><p class="m">${when?`<b>${esc(when)}</b><br>`:''}${!p?'':trip?tripTime(trip,n):(FROM[n]||[]).map(([t,a])=>`${t} from ${a}`).join(', ')}</p>`;
if(again)return`<article class="${trip?'trip':''}">${head}</div><div><button class="lk" data-place="${n}">Description and photos</button></div></article>`;
return`<article id="pl-${id}" class="${trip?'trip':''}">${head}${p?`<button class="lk" data-map="${n}">Show on map</button>`:''}</div><div>${tagRow(n)}${editing==n?`<textarea id="abt" maxlength="4000" aria-label="Description of ${n}">${esc(text(n))}</textarea><div class="row"><button class="go" data-save="${n}">Save</button><button data-cancel>Cancel</button>${own?`<button data-reset="${n}">Use the original text</button>`:''}<span id="abm" class="bad" role="status"></span></div>`:`<p class="ab">${esc(text(n))} <button class="lk" data-edit="${n}" aria-label="Edit the description of ${n}">Edit</button></p>`}${gal(n)}</div></article>`}).join('')}`;
if(to)$('pl-'+slug(to))?.scrollIntoView({block:'start'})};
const tripTime=(b,n)=>{const t=Plan.tripText(b,n);return t?t[0].toUpperCase()+t.slice(1):''};
const go=n=>{if(!names.includes(n))return;if(!route().some(x=>x.n==n))only=false;show('places',true);drawPlaces(n);};
const saveText=(n,t)=>{const k=slug(n),v={...texts};t=t.trim().slice(0,4000);if(t)v[k]=t;else delete v[k];if(!Local.set('yn-places',v)){$('abm').textContent='Not saved. This browser blocks saving.';return}texts=v;editing=null;drawPlaces()};
// ---- short version for the map card, and the "More" window with everything the Places tab says about a place
const title=n=>`${esc(Painted.head(n))} <span class="zc">${Painted.zh(n)}</span>`,hard=p=>p?.[3]==2?'<div class="hard">Hard to reach</div>':'',time=p=>FROM[p[0]]?`<div class="f">${FROM[p[0]].map(([t,a,w])=>`<div>${t}<small>from ${Painted.head(a)}<br>${w}</small></div>`).join('')}</div>`:'',
morelk=(k,v,l)=>`<button class="lk" data-${k}="${esc(v)}" aria-label="More about ${esc(l||v)}">More</button>`;
const pin=n=>{const p=P.find(p=>p[0]==n),a=(picks[n]||[]).slice(0,vids(n).length?2:4);return`<h2>${title(n)}</h2>${hard(p)}${time(p)}${tagRow(n)}<p class="cut">${esc(text(n))}</p>${morelk('more',n)}${a.length||vids(n).length?`<div class="mini">${a.map((x,i)=>thumb(n,x,i)).join('')}${vids(n).map(video).join('')}</div>`:''}`};
const open=html=>{const d=$('more');$('mb').innerHTML=html;if(!d.open)d.showModal();d.scrollTop=0};
const gal=n=>(picks[n]||[]).length||vids(n).length?`<div class="gal">${(picks[n]||[]).map((x,i)=>`<figure>${thumb(n,x,i)}</figure>`).join('')}${vids(n).map(v=>`<figure>${video(v)}<figcaption>${esc(v.title)}, by ${esc(v.by)}. Opens YouTube.</figcaption></figure>`).join('')}</div>`:'';
const more=n=>{const p=P.find(p=>p[0]==n),w=route().filter(x=>x.n==n).map(x=>x.when);open(`<h2>${title(n)}</h2>${w.length?`<p class="m"><b>${w.map(esc).join('<br>')}</b></p>`:''}${hard(p)}${time(p)}${tagRow(n)}<p class="ab">${esc(text(n))}</p>${p?.[6]&&!/\bpins?\b/.test(p[6])?`<p class="ab">${eu(p[6])}</p>`:''}${gal(n)}${SIGHTS.filter(s=>s.near==n).map(s=>`<section><h3>${esc(s.name)}</h3>${tagRow(s.name)}<p class="ab">${esc(text(s.name))}</p>${gal(s.name)}</section>`).join('')}`)};
const init=async()=>{
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.v)show(d.v);else if(d.place)go(d.place);else if(d.more)more(d.more);else if(d.ph!=null)openPhoto(d.n,+d.ph);;
if(d.edit){editing=d.edit;drawPlaces();$('abt').focus()}else if('cancel'in d){editing=null;drawPlaces()}else if(d.save)saveText(d.save,$('abt').value);else if(d.reset)saveText(d.reset,'');
else if(d.map){show('map');scrollTo(0,0);const p=P.find(p=>p[0]==d.map);window.__t?.map.setView([p[1],p[2]],CLOSE.includes(p[0])?12:9);window.__t?.open?.(d.map)}else if(d.go)step(+d.go);else if('close'in d)b.closest('dialog').close()});$('more').addEventListener('click',e=>{if(e.target===$('more'))$('more').close()});
$('places').addEventListener('change',e=>{if(e.target.id=='onlyp'){only=e.target.checked;editing=null;drawPlaces()}});
$('lbox').addEventListener('keydown',e=>{if(e.key=='ArrowRight')step(1);if(e.key=='ArrowLeft')step(-1)});$('lbox').addEventListener('click',e=>{if(e.target===$('lbox'))$('lbox').close()});$('lbox').addEventListener('close',()=>{lb=null});
for(const[k,v]of Object.entries(Local.get('yn-places')))if(typeof v=='string'&&v)texts[k]=v;show('map');loadPicks();
};
return{init,pin,show,go,photos,open,morelk}})();
