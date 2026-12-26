const Plan=(()=>{
const $=i=>document.getElementById(i),names=P.map(p=>p[0]),DAY=864e5,
ts=d=>Date.parse(d+'T00:00:00Z'),iso=t=>new Date(t).toISOString().slice(0,10),fd=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}),
CL=['#0f6670','#1d8a5b','#8c2f6b','#2f55c4','#a8501c','#5b6b1f','#7a3fa0','#b3261e','#46565a','#8a6a00','#1f6fa8','#a03a5e'];
// ---- graph
const ED=[...E.map(e=>{const[a,b]=(ENDS[e.n]||e.n.replace(' – ','|')).split('|');return{a,b,e,mode:e.mode,h:e.h,y:e.y,maybe:e.maybe,pad:e.pad||0}}),...EXTRA.map(x=>({...x,e:E.find(e=>e.n==x.of)}))],adj={};
ED.forEach((x,i)=>{(adj[x.a]??=[]).push([i,x.b]);(adj[x.b]??=[]).push([i,x.a])});
const through=(from,at,to)=>['Lijiang','Pu’er','Jinghong','Yunxian'].includes(at)||at=='Dali'&&(from=='Kunming'||to=='Kunming');
let cache={};
// quickest path by door-to-door time: vehicle hours + 1 h per change + 2.5 h around each flight
const path=(s,t)=>{const k=s+'|'+t;if(cache[k]!==undefined)return cache[k];if(s==t)return cache[k]={h:0,door:0,steps:[]};
const best={},Q=[{c:0,n:s,l:null,h:0,steps:[]}];while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i].c<Q[m].c)m=i;const q=Q.splice(m,1)[0];if(q.n==t)return cache[k]={h:q.h,door:q.c,steps:q.steps};
const id=q.n+'|'+(q.l?q.l.i:'');if(best[id]<=q.c)continue;best[id]=q.c;
for(const[i,to]of adj[q.n]||[]){const x=ED[i];if(q.l&&q.l.i==i)continue;const ch=q.l&&!(x.mode=='train'&&!x.tag&&!ED[q.l.i].tag&&ED[q.l.i].mode=='train'&&through(q.l.f,q.n,to))?1:0;
Q.push({c:q.c+x.h+ch+(x.mode=='flight'?2.5:0)+(x.pad||0),n:to,l:{i,f:q.n},h:q.h+x.h,steps:[...q.steps,{x,f:q.n,to,ch}]})}}return cache[k]=null};
const tdays=p=>p.door<=4.5?0:Math.ceil(p.door/10);
// ---- state
const ex=()=>({ex:false,eg:true,start:'2027-04-01',max:28,cap:4,stops:[['Kunming',3],['Dali',2],['Lijiang',2],['Shangri-La',3],['Yubeng',3],['Jinghong',4],['Jingmai',2],['Pu’er',1],['Kunming',2]]});
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),trips=a=>(Array.isArray(a)?a:[]).slice(0,30).map(t=>String(t?.p??'').slice(0,120)).filter(Boolean).map(p=>({p}));
const clean=s=>{const d=ex(),D=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(ts(v)),N=(v,l,h)=>Math.min(h,Math.max(l,Math.round(+v)||l));if(!s||!Array.isArray(s.stops))return d;return{ex:!!s.ex,start:D(s.start)?s.start:d.start,max:N(s.max,1,90),cap:Math.min(15,Math.max(1,+s.cap||4)),stops:s.stops.filter(x=>x&&names.includes(x.p??x[0])).map(x=>[x.p??x[0],N(x.d??x[1],0,60),String(x.note??x[2]??'').slice(0,20000),trips(x.trips??x[3])]),kept:(Array.isArray(s.kept)?s.kept:[]).filter(x=>x&&names.includes(x.p)&&x.note).slice(-60).map(x=>({p:x.p,d:N(x.d,0,60),note:String(x.note).slice(0,20000),trips:trips(x.trips)}))}};
let S=ex(),msg='',last=0;
const pack=()=>({...S,stops:S.stops.map(s=>({p:s[0],d:s[1],note:s[2]||'',trips:s[3]||[]})),at:last});
let lsOk=null;const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const status=t=>{const e=$('sv');if(e)e.textContent=t||(lsOk===null?'':lsOk?'Saved in this browser.':'This browser blocks saving.')};
// what makes two copies of a plan the same plan
const key=s=>JSON.stringify([s.start,s.max,s.cap,s.stops.map(x=>[x[0],x[1],x[2]||'',(x[3]||[]).map(t=>t.p)]),...(s.kept?.length?[s.kept.map(x=>[x.p,x.note])]:[])]);
const store=()=>{lsOk=put('yn-plan',pack())};
// ---- saved versions, kept in this browser
let V={},gone=null,vmsg='';
const vput=()=>put('yn-vers',V);
const vdrop=id=>{const o=V[id];delete V[id];vput();return o};
const keep=(name,auto=false,plan=S)=>{const k=key(plan),L=Object.entries(V);if(auto&&L.some(([,o])=>key(clean(o.plan))==k))return true;
const old=L.find(([,o])=>o.name==name&&!!o.auto==auto),id=old&&!auto?old[0]:'v-'+Date.now().toString(36)+(Math.random()*1296|0).toString(36);
V[id]={name,auto,at:Date.now(),plan:{start:plan.start,max:plan.max,cap:plan.cap,ex:false,kept:plan.kept||[],stops:plan.stops.map(s=>({p:s[0],d:s[1],note:s[2]||'',trips:(s[3]||[]).map(t=>({p:t.p}))}))}};
Object.entries(V).filter(([,o])=>o.auto).sort((a,b)=>b[1].at-a[1].at).slice(3).forEach(([i])=>vdrop(i));
const ok=vput();drawVers();return ok};
let hist=[],prev='',lastK=null,sel=null;
// a run of typing in one note counts as one undo step
const save=k=>{S.eg=S.ex=false;const now=JSON.stringify(S);if(now!==prev){if(!k||k!==lastK)hist=[...hist.slice(-49),prev];lastK=k||null;prev=now}persist()};
const setS=s=>{const i=S.stops.indexOf(sel);S=s;sel=S.stops[i]||null;prev=JSON.stringify(S)};
const persist=()=>{last=Math.max(Date.now(),last+1);store();status('')};
// ---- notes of removed stops wait in S.kept until the place is added again or the note is deleted
const putAway=o=>{if(o[2]?.trim())(S.kept||=[]).push({p:o[0],d:o[1],note:o[2],trips:(o[3]||[]).map(t=>({p:t.p}))})};
const takeBack=(n,i)=>{const K=S.kept||[],k=i??K.findLastIndex(x=>x.p==n);if(!K[k])return null;const[o]=K.splice(k,1);return[o.p,o.d,o.note,o.trips.filter(t=>!S.stops.some(s=>s[0]==t.p||(s[3]||[]).some(q=>q.p==t.p)))]};
// ---- schedule
const sched=(stops=S.stops,start=S.start)=>{let t=ts(start),h=0,door=0,y=0,unk=0,trav=0,bad=0;const st=[],legs=[];stops.forEach(([p,d],i)=>{if(i){const q=path(stops[i-1][0],p);legs.push(q);if(q){const n=tdays(q);t+=n*DAY;trav+=n;h+=q.h;door+=q.door;for(const s of q.steps)s.x.y==null?unk++:y+=s.x.y}else bad++}st.push({p,d,a:t,b:t+(d-1)*DAY});t+=d*DAY});return{st,legs,h,door,y,unk,trav,bad,end:t-DAY,days:Math.round((t-ts(start))/DAY)}};
const long=q=>Math.round(q.door*2)/2>S.cap;
const pen=c=>Math.max(0,c.days-S.max)*60+c.bad*999+c.door+c.legs.reduce((a,q)=>a+(q&&long(q)?6*(q.door-S.cap):0),0);
const optimise=()=>{if(S.stops.length<4)return;const A=S.stops[0],Z=S.stops.at(-1),before=sched(),f=m=>pen(sched([A,...m,Z]));let bm=S.stops.slice(1,-1),bc=f(bm);
for(let r=0;r<14;r++){let m=S.stops.slice(1,-1);if(r)for(let i=m.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[m[i],m[j]]=[m[j],m[i]]}let c=f(m),up=true;while(up){up=false;for(let i=0;i<m.length;i++)for(let j=0;j<m.length;j++){if(i==j)continue;for(const kind of[0,1]){let n;if(kind){if(j<i)continue;n=[...m.slice(0,i),...m.slice(i,j+1).reverse(),...m.slice(j+1)]}else{n=m.slice();n.splice(j,0,n.splice(i,1)[0])}const k=f(n);if(k<c-1e-6){m=n;c=k;up=true}}}}if(c<bc-1e-6){bm=m;bc=c}}
S.stops=[A,...bm,Z];const a=sched(),d=before.door-a.door;msg=d>.5?`New order saves about ${Math.round(d)} h of travel.`:d<-.5?`New order keeps journeys shorter, for about ${Math.round(-d)} h more travel in total.`:'This is already the best order I can find for these days.';save();render()};
// ---- day trips: places close enough to visit from a base without moving hotel
const near=p=>names.filter(n=>n!=p&&BASE[n]==p),side=(p,t)=>names.includes(t)?path(p,t):null;
const tripText=(p,t)=>{const q=side(p,t);return q&&q.steps.length?`about ${q.h<.95?Math.round(q.h*12)*5+' min':hh(q.h)} each way`:''};
const known=s=>(s[3]||[]).filter(t=>names.includes(t.p)).length;
// the stay of a base with the most free days takes the day trip
const stay=b=>S.stops.filter(s=>s[0]==b).sort((a,z)=>z[1]-known(z)-(a[1]-known(a)))[0];
const spot=(n,d=2)=>{const x=S.stops,end=x.length>1&&x.at(-1)[0]=='Kunming'?x.length-1:x.length,base=sched().door;let b=null;for(let at=Math.min(1,x.length);at<=end;at++){const c=sched([...x.slice(0,at),[n,d],...x.slice(at)]),v=pen(c);if(!b||v<b.v)b={at,v,more:c.door-base,bad:c.bad}}return b};
const narrow=()=>matchMedia('(max-width:860px)').matches;
const picker=()=>{const q=$('pq').value.trim(),m=n=>!q||n.toLowerCase().includes(q.toLowerCase()),has=n=>S.stops.some(s=>s[0]==n),trip=n=>S.stops.find(s=>(s[3]||[]).some(t=>t.p==n));
const kid=n=>`<div class="kid"><button data-a="trip" data-n="${n}"><b>${n}</b><small>${has(BASE[n])?'':`adds ${BASE[n]}, `}${tripText(BASE[n],n)||'day trip'}</small></button><button class="own" data-a="add" data-n="${n}">Own stop</button></div>`;
const kids=names.filter(n=>BASE[n]&&!trip(n)&&!has(n)),A=kids.filter(n=>has(BASE[n])&&(m(n)||m(BASE[n])));
const B=names.filter(n=>!BASE[n]&&!has(n)&&(m(n)||kids.some(k=>BASE[k]==n&&m(k)))).map(n=>({n,s:spot(n)})).sort((a,b)=>a.s.bad-b.s.bad||a.s.more-b.s.more);
const C=names.filter(n=>(has(n)||trip(n))&&m(n));
let h=A.length?`<h4>Day trips from your stops</h4>${A.map(kid).join('')}`:'';
if(B.length)h+=`<h4>New stops, least extra travel first</h4>${B.map(({n,s})=>`<button data-a="add" data-n="${n}"><b>${n}</b><small>${s.bad?'no known connection':`${s.more<.25?'no extra travel':'+'+hh(s.more)}${s.at?`, after ${S.stops[s.at-1][0]}`:''}`}</small></button>${kids.filter(k=>BASE[k]==n).map(kid).join('')}`).join('')}`;
if(C.length)h+=`<h4>In your plan</h4>${C.map(n=>{const t=trip(n),i=S.stops.findIndex(s=>s[0]==n);return`<div class="kid in"><button data-a="goto" data-i="${t&&i<0?S.stops.indexOf(t):i}"><b>${n}</b><small>${i<0?`day trip from ${t[0]}`:`stop ${S.stops.flatMap((s,k)=>s[0]==n?[k+1]:[]).join(' and ')}`}</small></button>${i<0?'':`<button class="own" data-a="add" data-n="${n}">Stay again</button>`}</div>`}).join('')}`;
if(q&&!names.some(n=>n.toLowerCase()==q.toLowerCase())&&S.stops.length)h+=`<h4>Add “${esc(q)}” as a sight in</h4><div class="chips">${S.stops.map((s,i)=>`<button data-a="tadd" data-i="${i}" data-v="${esc(q)}">${i+1}. ${s[0]}</button>`).join('')}</div>`;
$('pl').innerHTML=h||'<p class="m">Nothing found.</p>'};
const openPick=o=>{$('pl').hidden=!o;if(o)picker()};
// ---- view
const hh=x=>x<10?(Math.round(x*2)/2)+' h':Math.round(x)+' h',MN={train:'train',bus:'bus',car:'car',flight:'flight'};
const legText=q=>{if(!q)return'<span class="bad">No known connection</span>';if(!q.steps.length)return'Same place';const g=[];for(const s of q.steps){const l=g.at(-1);if(l&&l.m==s.x.mode&&!s.ch)l.to=s.to;else g.push({m:s.x.mode,to:s.to})}let y=0,u=0;for(const s of q.steps)s.x.y==null?u++:y+=s.x.y;const n=tdays(q),w=q.steps.some(s=>s.x.maybe);
return`<strong>${hh(q.door)} door to door</strong> (${hh(q.h)} moving): ${g.map(x=>`${MN[x.m]} to ${x.to}`).join(', then ')}. ${y?eu('¥'+Math.round(y))+(u?' plus fares not found':''):'Fare not found'}. ${n?`<strong>${n} travel day${n>1?'s':''}</strong>`:'Fits in a stay day'}${w?'. <span class="warn">Includes a link to confirm</span>':''}${q.steps.some(s=>s.x.tag)?`. ${q.steps.filter(s=>s.x.tag).map(s=>s.x.tag=='direct, 1 a day'?'This direct train runs once a day':'Trains, with a '+s.x.tag).join('. ')}`:''}`};
const warnTrips=s=>{const k=known(s);return k&&k>=s[1]?`${k} day trip${k>1?'s':''} in ${s[1]} day${s[1]==1?'':'s'}`:''};
const tagOf=q=>q.steps.filter(s=>s.x.tag).map(s=>` <i>${s.x.tag}</i>`).join('');
const shortLeg=q=>{if(!q)return'<span class="bad">No known connection</span>';if(!q.steps.length)return'Same place';const n=tdays(q);let y=0,u=0;for(const s of q.steps)s.x.y==null?u++:y+=s.x.y;return`<strong${long(q)?' class="bad"':''}>${hh(q.door)}</strong> ${[...new Set(q.steps.map(s=>MN[s.x.mode]))].join(' and ')}${y?`, €${Math.round(y/FX.cny)}${u?'+':''}`:''}${n?` <i>${n} travel day${n>1?'s':''}</i>`:''}${q.steps.some(s=>s.x.maybe)?' <i class="warn">to confirm</i>':''}${tagOf(q)}`};
const editor=c=>{const i=S.stops.indexOf(sel),s=sel;if(i<0)return`<p class="m">Select a stop to add notes, sights and day trips.</p>`;const p=s[0],T=s[3]||[],sug=near(p).filter(n=>!S.stops.some(o=>o[0]==n||(o[3]||[]).some(t=>t.p==n))),w=warnTrips(s),best=stay(p),q=i?c.legs[i-1]:null;
return`<div class="eh"><h3>${i+1}. ${p}</h3><button class="ic" data-a="up" data-i="${i}" title="Move earlier" aria-label="Move ${p} earlier"${i?'':' disabled'}>↑</button><button class="ic" data-a="down" data-i="${i}" title="Move later" aria-label="Move ${p} later"${i<S.stops.length-1?'':' disabled'}>↓</button><button class="ic" data-a="del" data-i="${i}" title="Remove stop" aria-label="Remove ${p}">🗑</button><button class="ic x" data-a="sel" data-i="${i}" title="Close" aria-label="Close">×</button></div>
${i?`<p class="m">From ${S.stops[i-1][0]}: ${legText(q)}</p>`:''}
<button class="lk" data-place="${p}">About ${p}</button><textarea data-i="${i}" maxlength="20000" aria-label="Note for ${p}" placeholder="Notes: hotels, food, ideas, links">${esc(s[2]||'')}</textarea>
${T.length?`<ul>${T.map((t,j)=>`<li><b>${esc(t.p)}</b><small>${tripText(p,t.p)}</small><button class="ic" data-a="tdel" data-i="${i}" data-j="${j}" aria-label="Remove ${esc(t.p)}">×</button></li>`).join('')}</ul>`:''}
${w?`<p class="bad">${w}. A day trip takes about a full day.${best!==s&&best[1]-known(best)>1?` <button data-a="tmove" data-i="${i}">Move to stop ${S.stops.indexOf(best)+1}, ${best[1]} days</button>`:''}</p>`:''}
<div class="chips">${sug.map(n=>`<button data-a="tadd" data-i="${i}" data-v="${n}">+ ${n}</button>`).join('')}<input data-t="${i}" maxlength="120" enterkeyhint="done" placeholder="Add a sight, then Enter" aria-label="Add a sight in ${p}"></div>
${BASE[p]?`<button data-a="fold" data-i="${i}">Make this a day trip from ${BASE[p]}</button>`:''}`};
const rowSub=s=>{const a=(s[3]||[]).map(t=>`<em>${esc(t.p)}</em>`).join('');return(a||s[2])?`<span class="sub">${a}${s[2]?`<span class="nt">${esc(s[2].trim().split('\n')[0].slice(0,120))}</span>`:''}</span>`:''};
const rowOf=(s,i,c,col)=>{const o=S.stops[i],bad=[warnTrips(o)].filter(Boolean);return`${i?`<div class="leg">${shortLeg(c.legs[i-1])}</div>`:''}<div class="stop${o===sel?' on':''}" data-row="${i}"><button class="num" data-g="${i}" style="background:${col}" title="Drag to move" aria-label="Stop ${i+1}, ${s.p}. Drag or use the arrow keys to move">${i+1}</button><button class="nm" data-a="sel" data-i="${i}" aria-expanded="${o===sel}"><span class="t"><b>${s.p}</b><small>${s.d?fd(s.a)+(s.d>1?' – '+fd(s.b):''):'passing through'}</small></span>${rowSub(o)}${bad.length?`<span class="sub bad">${bad.join('. ')}</span>`:''}</button><span class="st"><button data-a="dec" data-i="${i}" aria-label="One day less in ${s.p}">−</button><span>${s.d} d</span><button data-a="inc" data-i="${i}" aria-label="One day more in ${s.p}">+</button></span></div>`};

const plain=h=>h.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const md=(all=false)=>{const c=sched(),used=new Set(S.stops.flatMap(s=>[s[0],...(s[3]||[]).map(t=>t.p)])),L=['# Yunnan route plan','',`- Dates: ${S.start} to ${iso(c.end)} (${c.days} days; my maximum is ${S.max})`,'- Must start and end in Kunming (flights in and out)',`- Travel: ${hh(c.door)} door to door, ${hh(c.h)} moving, ${c.trav} full travel days`,`- Known transport cost: ¥${Math.round(c.y)} (€${Math.round(c.y/FX.cny)}), ${c.unk} fares missing`,`- Longest journey I want in one day: ${S.cap} h door to door. Over it now: ${c.legs.filter(q=>q&&long(q)).length} of ${c.legs.length} journeys`,'','## Stops in order',''];
c.st.forEach((s,i)=>{const o=S.stops[i];if(i)L.push(`Travel: ${plain(legText(c.legs[i-1]))}`,'');L.push(`### ${i+1}. ${s.p}: ${s.d} day${s.d==1?'':'s'}${s.d?` (${iso(s.a)}${s.d>1?' to '+iso(s.b):''})`:''}`,'');(o[3]||[]).forEach(t=>{const x=tripText(s.p,t.p);L.push(`- ${names.includes(t.p)?'Day trip':'Sight'}: ${t.p}${x?` (${x})`:''}`)});if((o[3]||[]).length)L.push('');if(o[2])L.push('Note:','',...o[2].split('\n').map(x=>'> '+x),'')});
if(all&&S.kept?.length){L.push('## Notes from removed stops','');S.kept.forEach(k=>L.push(`### ${k.p}`,'',...k.note.split('\n').map(x=>'> '+x),''))}
if(all){const cell=v=>String(v||'').replace(/\|/g,'/').replace(/\n/g,' ');L.push('## Places not in the plan','');P.filter(p=>!used.has(p[0])).forEach(p=>L.push(`- ${p[0]}: ${p[5]} from Kunming one way.${BASE[p[0]]?` Can be a day trip from ${BASE[p[0]]}.`:''}${p[6]?' '+p[6]:''}`));
L.push('','## All known connections','','| From – to | How | Time one way | Price one way | Status | Alternatives | Notes |','|---|---|---|---|---|---|---|');E.forEach(e=>L.push(`| ${e.n} | ${M2[e.mode]} | ${e.t} | ${cell(eu(e.p))} | ${e.maybe?'to confirm':'known'} | ${cell(eu(e.alt.join('; ')))} | ${cell(eu([e.save,e.note].filter(Boolean).join(' ')))} |`));
EXTRA.filter(x=>x.via).forEach(x=>{const one=/^direct/.test(x.tag);L.push(`| ${x.a} – ${x.b} | ${x.pad?'Train, '+x.tag:'Direct train'} | ${hh(x.h+(x.pad||0))} | ${x.y?eu('¥'+x.y):'fare not found'} | known, late 2026 timetable | | ${one?'Once a day. From Lincang 14:30, Dali 16:45, Kunming 18:58, Pu’er 22:00, Jinghong 22:48. Back from Jinghong 10:42.':x.pad?'Includes 1 h for the change.':''} |`)});}
{const B=BUSY.filter(b=>all||b[1]>=S.start&&b[0]<=iso(c.end));if(B.length){L.push('','## Dates to watch','');B.forEach(b=>L.push(`- ${b[2]}: ${b[0]} to ${b[1]}. ${b[3]?'I want to be there. ':'Only a busy period. '}${b[4]}`))}}
L.push('','## How time is counted','','Door to door adds 1 h per change and 2.5 h around each flight, plus 1.5 h to reach Jingmai airport. Journeys up to 4.5 h fit in a stay day; longer ones take one travel day, over 10 h take two. Day trips happen inside the stay days and are not added to the travel total.','','## Task','','Suggest a better order and number of days for the least travel, within my longest trip and longest journey, and keep me at the events I want to be at. Keep the notes and day trips. Say which connections still need confirming, and do not invent times or prices that are not listed here.');return L.join('\n')},M2={train:'Train',bus:'Bus',car:'Car or taxi',flight:'Flight'};
// info box for a date on the timeline: what it is, why it matters, and whether the plan covers it
let evt=null,pinned=false;
const showEv=(i,pin)=>{const e=$('evt');evt=i;pinned=i!=null&&!!pin;for(const b of $('busy').querySelectorAll('[data-a=ev]'))b.setAttribute('aria-expanded',+b.dataset.i===i);e.hidden=i==null;if(i==null)return;const[a,z,n,go,t,p,src,best]=BUSY[i],c=sched();let fit='';if(p){const at=d=>c.st.some(s=>s.p==p&&s.d>0&&d>=s.a&&d<=s.b);let k=0,all=0;for(let d=ts(a);d<=ts(z);d+=DAY){all++;if(at(d))k++}const main=best&&!at(ts(best));fit=`<p class="${k&&!main?'good':'bad'}">Your plan has you in ${p} for ${k} of the ${all} days${main?`, and not on ${fd(ts(best))}, the main day`:''}.</p>`}
e.innerHTML=`<b>${n}, ${fd(ts(a))} – ${fd(ts(z))}</b><p>${go?'<strong>Why go:</strong> ':'<strong>No need to go:</strong> '}${t}</p>${fit}<a href="${src}" target="_blank" rel="noopener">Source</a>`};
const when=(a,z)=>{const x=fd(a),y=fd(z);return x.split(' ')[1]==y.split(' ')[1]?`${parseInt(x)}–${y}`:`${x} – ${y}`};
const drawVers=()=>{if(!$('vl'))return;const now=key(S),L=Object.entries(V).sort((a,b)=>!!a[1].auto-!!b[1].auto||b[1].at-a[1].at);
$('vl').innerHTML=L.map(([id,o])=>{const s=clean(o.plan),c=sched(s.stops,s.start),same=key(s)==now;return`<li class="${same?'now':''}"><div><b>${esc(o.name)}</b>${o.auto?'<em>automatic</em>':''}<span>${when(ts(s.start),c.end)}, ${c.days} days, ${hh(c.door)} travel</span><small>${s.stops.map(x=>`${x[0]} ${x[1]}`).join(' · ')}</small><small>Saved ${new Date(o.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div>${same?'<i>Open now</i>':`<button data-a="vload" data-id="${id}" aria-label="Load ${esc(o.name)}">Load</button>`}<button class="ic" data-a="vdel" data-id="${id}" title="Delete" aria-label="Delete ${esc(o.name)}">×</button></li>`}).join('');
$('vm').textContent=vmsg;$('vun').hidden=!gone};
const render=()=>{const f=document.activeElement,fk=f&&$('plan').contains(f)&&(f.dataset.g!=null?'g':f.dataset.a?'a':f.tagName=='TEXTAREA'&&f.dataset.i!=null?'n':f.dataset.t!=null?'t':''),fi=S.stops.indexOf(sel),fd0=f&&{...f.dataset};cache={};const c=sched(),sp=Math.max(c.days,1),over=c.days-S.max,t0=ts(S.start),pos=t=>(t-t0)/DAY/sp*100,color=n=>CL[[...new Set(S.stops.map(s=>s[0]))].indexOf(n)%CL.length];
const bar=(b,i)=>{const x=Math.max(0,pos(ts(b[0]))),y=Math.min(100,pos(ts(b[1])+DAY));return y>0&&x<100?`<div class="ev${b[3]?' go':''}${x>60?' r':''}" style="left:${x}%;width:${y-x}%"><span>${b[2]}<button data-a="ev" data-i="${i}" aria-label="About ${b[2]}" aria-expanded="false">i</button></span></div>`:''};
$('totals').innerHTML=`<div class="${over>0?'bad':''}">${c.days} days<small>${over>0?`${over} over your ${S.max} days`:`${-over} to spare of ${S.max}`}</small></div><div>${fd(t0)} – ${fd(c.end)}<small>dates</small></div><div>${hh(c.door)}<small>travel, door to door (${hh(c.h)} moving)</small></div><div class="${c.legs.some(q=>q&&long(q))?'bad':''}">${hh(Math.max(0,...c.legs.map(q=>q?q.door:0)))}<small>longest journey${(n=>n?`, ${n} over ${S.cap} h`:'')(c.legs.filter(q=>q&&long(q)).length)}</small></div><div>€${Math.round(c.y/FX.cny)}<small>¥${Math.round(c.y)} known transport${c.unk?`, ${c.unk} fares missing`:''}</small></div>`;
$('cal').innerHTML=c.st.map((s,i)=>{const n=i&&c.legs[i-1]?tdays(c.legs[i-1]):0;return(n?`<div class="tr" style="width:${n/sp*100}%" title="Travel"></div>`:'')+(s.d?`<div data-a="goto" data-i="${i}" class="${S.stops[i]===sel?'on':''}" style="width:${s.d/sp*100}%;background:${color(s.p)}" title="${s.p}, ${s.d} days">${s.p}<br>${s.d} d</div>`:'')}).join('');
$('busy').innerHTML=BUSY.map(bar).join('');
// labels that would collide on a narrow screen move down a row
{const put=[];let rows=1;for(const e of $('busy').querySelectorAll('.ev span')){const b=e.getBoundingClientRect();let r=0;while(put.some(o=>o.r==r&&b.left<o.b+6&&b.right>o.a-6))r++;put.push({r,a:b.left,b:b.right});e.style.marginTop=r*19+'px';rows=Math.max(rows,r+1)}$('busy').style.height=17+rows*19+'px'}
if(evt!=null)showEv(evt,pinned);
const ed=$('ed');$('side').append(ed);ed.innerHTML=editor(c);ed.hidden=narrow()&&!S.stops.includes(sel);
$('stops').innerHTML=(S.stops.length?c.st.map((s,i)=>rowOf(s,i,c,color(s.p))).join(''):'<p>No stops yet.</p>')+(S.stops.length&&(S.stops[0][0]!='Kunming'||S.stops.at(-1)[0]!='Kunming')?'<p class="bad">You fly in and out of Kunming, so it should be the first and last stop.</p>':'');
$('kept').innerHTML=S.kept?.length?`<h4>Notes from removed stops</h4>${S.kept.map((k,i)=>`<details><summary>${k.p}</summary><p>${esc(k.note)}</p>${k.trips.length?`<p class="m">Day trips: ${esc(k.trips.map(t=>t.p).join(', '))}</p>`:''}<button data-a="add" data-n="${k.p}" data-k="${i}">Add the stop back</button> <button data-a="kdel" data-i="${i}">Delete notes</button></details>`).join('')}`:'';
if(narrow()&&sel)$('stops').querySelector('.stop.on')?.after(ed);
$('undo').disabled=!hist.length;if(!$('pl').hidden)picker();
if(fk){const k=fk=='g'?`#stops [data-g="${fi}"]`:fk=='n'?'#ed textarea':fk=='t'?'#ed [data-t]':fd0.i!=null?`#plan [data-a="${fd0.a}"][data-i="${fd0.i}"]`:'';const e=k&&document.querySelector(k);if(e&&e!==document.activeElement)e.focus({preventScroll:true})}
$('msg').textContent=msg;{const o=S.stops.map(s=>s[0]),j=o.indexOf('Jinghong'),k=o.indexOf('Lijiang');$('idea').hidden=j>=0&&k>=0&&j<k}if(!$('idea').hidden){const k=sched(IDEA.stops,IDEA.start);$('idea').innerHTML=`<span><b>Idea: ${IDEA.name}.</b> ${k.days} days from ${fd(ts(IDEA.start))}, longest journey ${hh(Math.max(...k.legs.map(q=>q?q.door:99)))}.</span> <button data-a="idea">Try it</button>`}$('exn').hidden=!S.eg;
for(const[k,v]of[['start',S.start],['max',S.max],['cap',S.cap]])if(document.activeElement!==$(k))$(k).value=v;drawVers();
document.getElementById('go').textContent=S.eg?'Plan my route ↓':'My route ↓';api.onchange&&api.onchange()};
const own=n=>S.stops.forEach(s=>{if(s[3])s[3]=s[3].filter(t=>t.p!=n)});
const act=b=>{const i=+b.dataset.i,a=b.dataset.a,x=S.stops,n=b.dataset.n;msg='';
if(a=='sel'){sel=sel===x[i]?null:x[i];return render()}
if(a=='goto'){sel=x[i];openPick(false);return render()}
if(a=='undo'){if(!hist.length)return;const h=hist.pop();setS(clean(JSON.parse(h)));lastK=null;persist();return render()}
if(a=='inc')x[i][1]=Math.min(60,x[i][1]+1);else if(a=='dec')x[i][1]=Math.max(0,x[i][1]-1);
else if(a=='del'){msg=`Removed ${x[i][0]}.${x[i][2]?.trim()?' Its notes are kept below the stops.':' Undo brings it back.'}`;putAway(x[i]);if(sel===x[i])sel=null;x.splice(i,1)}
else if(a=='up'&&i)[x[i-1],x[i]]=[x[i],x[i-1]];else if(a=='down'&&i<x.length-1)[x[i+1],x[i]]=[x[i],x[i+1]];
else if(a=='move'){const t=+b.dataset.to;if(t==i)return;x.splice(t,0,x.splice(i,1)[0])}
else if(a=='add'){own(n);const back=takeBack(n,b.dataset.k==null?null:+b.dataset.k),at=spot(n,back?.[1]||2).at;sel=back||[n,2,'',[]];x.splice(at,0,sel);msg=`Added ${n} as stop ${at+1}${back?', with its notes':''}.`;openPick(false)}
else if(a=='tadd'){const inp=document.querySelector(`[data-t="${i}"]`),v=(b.dataset.v||inp?.value||'').trim().slice(0,120);if(!v)return;const T=x[i][3]||=[];if(!T.some(t=>t.p==v))T.push({p:v});if(inp)inp.value='';sel=x[i];openPick(false)}
else if(a=='tdel')x[i][3].splice(+b.dataset.j,1);
else if(a=='tmove'){const t=stay(x[i][0]),K=x[i][3].filter(q=>names.includes(q.p));x[i][3]=x[i][3].filter(q=>!K.includes(q));t[3]=[...(t[3]||[]),...K.filter(q=>!(t[3]||[]).some(z=>z.p==q.p))];sel=t}
else if(a=='trip'){let t=stay(BASE[n]);if(!t){t=[BASE[n],2,'',[]];x.splice(spot(BASE[n]).at,0,t)}(t[3]||=[]).some(q=>q.p==n)||t[3].push({p:n});sel=t;msg=`Added ${n} as a day trip in ${t[0]}.`;openPick(false)}
else if(a=='untrip')own(n);else if(a=='kdel'){msg=`Deleted the notes for ${S.kept[i].p}. Undo brings them back.`;S.kept.splice(i,1)}
else if(a=='fold'){const f=x[i],B=BASE[f[0]],t=x.filter(s=>s!==f&&s[0]==B).sort((p,q)=>q[1]-known(q)-(p[1]-known(p)))[0];if(!t){x[i]=sel=[B,f[1],f[2],[{p:f[0]},...(f[3]||[])]]}else{t[1]=Math.min(60,t[1]+f[1]);(t[3]||=[]).some(q=>q.p==f[0])||t[3].push({p:f[0]});t[3].push(...(f[3]||[]));if(f[2])t[2]=[t[2],f[0]+': '+f[2]].filter(Boolean).join('\n\n');x.splice(i,1);sel=t}}
else if(a=='idea'){keep('Before the idea',true);const old=[...x];S.stops=IDEA.stops.map(([p,d])=>{const k=old.findIndex(s=>s[0]==p),o=k<0?null:old.splice(k,1)[0];return[p,d,o?.[2]||'',o?.[3]||[]]});for(const o of old){const t=S.stops.find(s=>s[0]==o[0])||(o[2]||o[3]?.length?S.stops[0]:null);if(!t)continue;if(o[2])t[2]=[t[2],o[0]+': '+o[2]].filter(Boolean).join('\n\n');t[3]=[...t[3],...(o[3]||[]).filter(q=>!t[3].some(z=>z.p==q.p))]}S.start=IDEA.start;sel=narrow()?null:S.stops[0];msg='Loaded with your notes and day trips. Undo brings your plan back.'}else if(a=='opt')return optimise();else if(a=='clear'){keep('Before starting a new plan',true);S.stops=[['Kunming',2,'',[]],['Kunming',2,'',[]]];sel=null;msg='Started a new plan. The old one is under Saved versions.'}else return;save();render()};
const uses=e=>[...sched().legs,...S.stops.flatMap(s=>(s[3]||[]).map(t=>side(s[0],t.p)))].some(q=>q&&q.steps.some(s=>s.x.e===e||s.x.via?.includes(e.n)));
const api={get state(){return S},act,uses,onchange:null,sched,md,tripText,
label(n){const i=[],d=S.ex?0:S.stops.reduce((a,s,k)=>s[0]==n?(i.push(k+1),a+s[1]):a,0);return i.length?`${i.join(', ')}. ${n} · ${d} d`:!S.ex&&S.stops.some(s=>(s[3]||[]).some(t=>t.p==n))?`${n} · day trip`:n},
pinHtml(n,done){if(S.stops.some(s=>s[0]==n||(s[3]||[]).some(t=>t.p==n)))return done?`<div class="pd"><span role="status">${esc(msg||'Added to your plan.')}</span></div>`:'';return`<div class="pd"><button data-a="add" data-n="${n}">Add as stop</button>${BASE[n]?` <button data-a="trip" data-n="${n}">Add as day trip from ${BASE[n]}</button>`:''}</div>`},
async init(){
$('plan').innerHTML=`<div class="hd"><div><h2>Route plan</h2><p id="exn" class="m">This is an example, so you can see how it works. Change anything, or clear it and start again.</p>
<div class="row"><label class="fld">Start in Yunnan<input type="date" id="start"></label><label class="fld">Longest trip, days<input type="number" id="max" min="1" max="90" style="width:120px"></label><label class="fld">Longest journey, hours<input type="number" id="cap" min="1" max="15" step="0.5" style="width:120px"></label></div>
<p class="m" id="sv" role="status"></p></div>
<div class="xp" id="xp"><div class="sp"><button class="go" data-a="copy" id="xb">Export as MD</button><button class="go" data-a="xmore" id="xo" aria-label="More export options" aria-expanded="false" aria-controls="xm">▾</button></div><div id="xm" hidden><button data-a="copy" data-all="1">Export with unused places and connections</button></div><p class="m" id="xs" role="status"></p></div></div>
<div id="xt" hidden><textarea id="mdt" readonly aria-label="Markdown export"></textarea><button data-a="xclose">Close</button></div>
<p class="idea" id="idea"></p>
<div class="tot" id="totals"></div><div class="cal" id="cal"></div><div class="busy" id="busy"></div><div id="evt" role="status" hidden></div>
<div class="cols"><section><div class="sh"><h3>Stops</h3><button class="ic" data-a="undo" id="undo" title="Undo" aria-label="Undo">↶</button><button data-a="opt" title="Reorder the stops for the least travel">Shortest order</button></div>
<div id="pick"><input id="pq" type="search" autocomplete="off" maxlength="120" placeholder="Add a place or sight" aria-label="Add a place or sight"><div id="pl" hidden></div></div><p id="msg" role="status"></p><div id="stops"></div><div id="kept"></div></section>
<aside id="side"><div id="ed"></div></aside></div>
<section id="vers"><div class="sh"><h3>Saved versions</h3><button data-a="clear">Start a new plan</button></div>
<form class="row" id="vf"><input id="vn" maxlength="60" autocomplete="off" placeholder="Name this version" aria-label="Name of this version"><button data-a="vsave">Save current plan</button></form>
<p class="m"><span id="vm" role="status"></span> <button data-a="vundo" id="vun" class="lk" hidden>Undo</button></p><ul id="vl"></ul></section>
<h3>How the time is counted</h3><p class="m">Door to door adds 1 hour for each change and 2.5 hours around each flight, plus 1.5 hours to reach Jingmai airport. A journey of up to 4.5 hours fits in a stay day. A longer one takes a travel day of its own, and more than 10 hours takes two. Prices use the ECB rate of ${FX.date}: €1 = ¥${FX.cny}.</p>`;
$('plan').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a=='ev'){const i=+b.dataset.i;return showEv(evt===i&&pinned?null:i,true)}
if(a=='xmore'){const o=$('xm').hidden;$('xm').hidden=!o;b.setAttribute('aria-expanded',o);if(o)$('xm').firstChild.focus();return}
if(a=='xclose'){$('xt').hidden=true;return $('xb').focus()}
if(a=='copy'){const t=$('mdt'),all=!!b.dataset.all;t.value=md(all);if(all)$('xb').focus();xshut();$('xt').hidden=true;const say=m=>{$('xs').textContent=m;clearTimeout(xtm);xtm=setTimeout(()=>$('xs').textContent='',5000)},ok=()=>say(all?'Copied, with unused places and connections.':'Current plan copied.'),no=()=>{$('xt').hidden=false;t.focus();t.select();say('Press Ctrl+C to copy.')};try{navigator.clipboard.writeText(t.value).then(ok,no)}catch(x){no()}return}
if(a=='vsave'){e.preventDefault();return vsave()}
if(a=='vload'){const o=V[b.dataset.id];if(!o)return;keep(`Before loading “${o.name}”`.slice(0,60),true);const before=prev,nm=o.name,old=S.kept||[];setS(clean(o.plan));for(const k of old)if(!S.kept.some(q=>q.p==k.p&&q.note==k.note)&&!S.stops.some(q=>q[0]==k.p&&q[2]==k.note))S.kept.push(k);S.eg=S.ex=false;prev=JSON.stringify(S);hist=[...hist.slice(-49),before];lastK=null;sel=narrow()?null:S.stops[0]||null;gone=null;vmsg=`Loaded “${nm}”.`;persist();render();$('totals').scrollIntoView({block:'center'});return}
if(a=='vdel'){const id=b.dataset.id,o=vdrop(id);if(!o)return;gone=[id,o];vmsg=`Deleted “${o.name}”.`;drawVers();$('vun').focus();return}
if(a=='vundo'){if(!gone)return;const[id,o]=gone;gone=null;V[id]=o;vput();vmsg=`“${o.name}” is back.`;drawVers();return}
act(b)});
let xtm;const xshut=()=>{$('xm').hidden=true;$('xo').setAttribute('aria-expanded',false)};
const vsave=()=>{const n=$('vn').value.trim()||'Plan '+new Date().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),had=Object.values(V).some(o=>o.name==n&&!o.auto);gone=null;vmsg=had?`Replaced “${n}”.`:`Saved “${n}”.`;$('vn').value='';if(!keep(n)){vmsg='This browser blocks saving.';drawVers()}};
$('vf').addEventListener('submit',e=>{e.preventDefault();vsave()});
document.addEventListener('pointerdown',e=>{if(!$('xp').contains(e.target))xshut()});$('xp').addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('xm').hidden){xshut();$('xo').focus()}});
const P0=$('plan');P0.addEventListener('input',e=>{const t=e.target,i=t.dataset.i;if(t.tagName=='TEXTAREA'&&i!=null&&S.stops[i]){S.stops[i][2]=t.value;save('n'+i);$('undo').disabled=false;const s=S.stops[i],n=document.querySelector(`#stops [data-row="${i}"] .nm`);if(n){n.querySelector('.sub:not(.bad)')?.remove();n.querySelector('.t').insertAdjacentHTML('afterend',rowSub(s))}}});
P0.addEventListener('focusout',e=>{const t=e.target;if(t.tagName!='TEXTAREA'||t.dataset.i==null)return;lastK=null;drawVers()});
P0.addEventListener('keydown',e=>{const t=e.target;if(e.key=='Enter'&&t.dataset.t!=null){e.preventDefault();return act({dataset:{a:'tadd',i:t.dataset.t}})}
if(t.dataset.g!=null&&(e.key=='ArrowUp'||e.key=='ArrowDown')){e.preventDefault();const i=+t.dataset.g,j=i+(e.key=='ArrowUp'?-1:1);if(j<0||j>=S.stops.length)return;act({dataset:{a:'move',i,to:j}});document.querySelector(`#stops [data-g="${j}"]`)?.focus();return}
if(!$('pick').contains(t))return;const B=[...$('pl').querySelectorAll('button')],k=B.indexOf(t);if(e.key=='Escape'){$('pq').value='';$('pq').focus();openPick(false)}else if(e.key=='ArrowDown'){e.preventDefault();openPick(true);($('pl').querySelectorAll('button')[k+1]||t).focus()}else if(e.key=='ArrowUp'){e.preventDefault();(k>0?B[k-1]:$('pq')).focus()}else if(e.key=='Enter'&&t===$('pq')){e.preventDefault();if(t.value.trim())B[0]?.click()}});
$('pq').onfocus=$('pq').onclick=$('pq').oninput=()=>openPick(true);
document.addEventListener('pointerdown',e=>{if(!$('pick').contains(e.target))openPick(false)});
$('pick').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('pick').contains(e.relatedTarget))openPick(false)});
$('pick').addEventListener('click',e=>{if(e.target.closest('[data-a]'))$('pq').value=''},true);
$('busy').addEventListener('pointerover',e=>{const b=e.target.closest('[data-a=ev]');if(b&&e.pointerType=='mouse'&&!pinned)showEv(+b.dataset.i)});
$('busy').addEventListener('pointerout',e=>{if(e.target.closest('[data-a=ev]')&&e.pointerType=='mouse'&&!pinned)showEv(null)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&evt!=null)showEv(null)});
document.addEventListener('pointerdown',e=>{if(evt!=null&&!e.target.closest('#evt,#busy'))showEv(null)});
// drag a number to reorder
let dr=null;P0.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-g]');if(!g||e.button)return;const R=[...$('stops').querySelectorAll('.stop')];dr={g,i:+g.dataset.g,y:e.pageY,to:+g.dataset.g,on:false,R,mid:R.map(r=>{const b=r.getBoundingClientRect();return b.top+scrollY+b.height/2})};g.setPointerCapture(e.pointerId)});
P0.addEventListener('pointermove',e=>{if(!dr)return;const d=e.pageY-dr.y;if(!dr.on&&Math.abs(d)<6)return;dr.on=true;const r=dr.R[dr.i];r.classList.add('drag');r.style.transform=`translateY(${d}px)`;const y=dr.mid[dr.i]+d;dr.to=dr.mid.filter((m,k)=>k!=dr.i&&m<y).length;dr.R.forEach((o,k)=>{o.classList.toggle('dt',dr.to<dr.i&&k==dr.to);o.classList.toggle('db',dr.to>dr.i&&k==dr.to)});if(e.clientY<70)scrollBy(0,-14);else if(e.clientY>innerHeight-70)scrollBy(0,14)});
const drop=e=>{if(!dr)return;const d=dr;dr=null;if(e.type=='pointercancel'||d.on&&d.to==d.i)return render();if(d.on)act({dataset:{a:'move',i:d.i,to:d.to}});else act({dataset:{a:'sel',i:d.i}})};P0.addEventListener('pointerup',drop);P0.addEventListener('pointercancel',drop);
matchMedia('(max-width:860px)').addEventListener('change',()=>render());
$('start').onchange=e=>{if(e.target.value){S.start=e.target.value;save();render()}};$('cap').onchange=e=>{S.cap=Math.min(15,Math.max(1,+e.target.value||4));save();render()};$('max').onchange=e=>{S.max=Math.max(1,Math.min(90,+e.target.value||28));save();render()};
V=get('yn-vers')||{};{const o=get('yn-saves');if(o&&typeof o=='object'){let i=0;for(const n in o)V['v-'+(Date.now()+i).toString(36)+'m'+i++]={name:n.slice(0,60),auto:/^Before (loading|the idea|clearing)$/.test(n),at:+o[n].at||Date.now(),plan:JSON.parse(JSON.stringify(o[n]))};if(vput())try{localStorage.removeItem('yn-saves')}catch(e){}}}
const loc=get('yn-plan');if(loc){last=+loc.at||0;lsOk=true}setS(loc?clean(loc):S);if(!narrow())sel=S.stops[0]||null;status('');render();api.onchange&&api.onchange(true);
}};
return api})();
