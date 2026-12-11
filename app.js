'use strict';
/* MIRROR MVP — moteur local (pas d'IA générative). Sections : stockage · démo · moodboard · moteur · météo · swipe · écrans */
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO={home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',hang:'<path d="M12 7a2 2 0 1 0-2-2M12 7v3l9 6H3l9-6"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',undo:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3" transform="translate(0 -3)"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2"/>'};
/* ---------- STOCKAGE (IndexedDB) ---------- */
const DB=()=>new Promise((ok,ko)=>{const q=indexedDB.open('mirror',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
const dbGet=async k=>{const d=await DB();return new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()})};
const dbSet=async(k,v)=>{try{const d=await DB();return await new Promise((ok,ko)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=ok;t.onerror=()=>ko(t.error)})}catch(e){toast('Stockage plein ou indisponible : exportez ou supprimez des pièces.')}};
let S={own:[],off:[],favs:[],worn:{},pref:{},seen:{},today:null,ctx:'quotidien',style:'',w:{t:18,feel:18,min:12,max:20,rain:10,src:'Démonstration',ts:Date.now()}};
const save=()=>dbSet('state',{...S});
const mode=()=>localStorage.getItem('mode')||'demo';
const items=()=>mode()==='demo'?DEMO:S.own;
const byId=id=>items().find(i=>i.id===id);
function toast(m){const t=document.createElement('div');t.textContent=m;t.style.cssText='position:absolute;left:20px;right:20px;top:calc(var(--sat) + 70px);z-index:60;background:#252B35;color:#fff;padding:12px 16px;border-radius:16px;font-size:.82rem;text-align:center';$('#app').append(t);setTimeout(()=>t.remove(),2800)}
/* ---------- DRESSING DE DÉMO (illustrations vectorielles PROVISOIRES — à remplacer par des photos détourées, voir README) ---------- */
const SH={top:'M30 18L42 12Q50 22 58 12L70 18L92 34L82 48L70 40V88H30V40L18 48L8 34Z',bottom:'M32 6H68L75 94H54L50 38L46 94H25Z',dress:'M38 4H62L58 30L76 96H24L42 30Z',jacket:'M26 8L42 4L50 20L58 4L74 8L94 30L84 46L74 40V94H26V40L16 46L6 30Z',shoes:'M6 60Q30 58 40 42L58 44Q64 68 94 68V82H6Z',bag:'M18 38H82L88 88H12Z',jewel:'',acc:''};
function art(cat,c,name=''){let b='';
 if(cat==='jewel')b=`<circle cx="38" cy="50" r="22" fill="none" stroke="${c}" stroke-width="7"/><circle cx="62" cy="54" r="16" fill="none" stroke="${c}" stroke-width="5" opacity=".8"/>`;
 else if(cat==='acc'&&/Lunettes/.test(name))b=`<circle cx="30" cy="50" r="19" fill="${c}"/><circle cx="70" cy="50" r="19" fill="${c}"/><path d="M49 46h2" stroke="${c}" stroke-width="5"/>`;
 else if(cat==='acc'&&/Chapeau/.test(name))b=`<ellipse cx="50" cy="62" rx="46" ry="14" fill="${c}"/><path d="M26 60Q28 22 50 22Q72 22 74 60Z" fill="${c}"/>`;
 else if(cat==='acc')b=`<path d="M20 10H80V40H64V90H36V40H20Z" fill="${c}"/>`;
 else{b=`<path d="${SH[cat]}" fill="${c}" stroke="#0002" stroke-width="1"/>`;
  if(cat==='jacket')b+=`<path d="M50 20V94M42 30L50 44L58 30" stroke="#0003" fill="none" stroke-width="1.5"/>`;
  if(cat==='bag')b+=`<path d="M32 38Q32 10 50 10Q68 10 68 38" fill="none" stroke="${c}" stroke-width="5"/>`;
  if(cat==='top'||cat==='dress')b+=`<path d="M0 0" /><ellipse cx="50" cy="30" rx="30" ry="14" fill="#fff" opacity=".12"/>`}
 return `<svg viewBox="0 0 100 100">${b}</svg>`}
const CATS={top:'Hauts',bottom:'Bas',dress:'Robes',jacket:'Vestes',shoes:'Chaussures',bag:'Sacs',acc:'Accessoires',jewel:'Bijoux'};
const D=[['Chemise blanche','top','#F4F4F2',1,'travail,rendez-vous,quotidien,cours','chic,minimaliste'],['T-shirt blanc','top','#FBFBFB',0,'quotidien,week-end,cours,voyage','casual,minimaliste'],['Pull bleu glacier','top','#A9C9EF',3,'quotidien,cours,week-end,travail','casual,chic'],['Chemise bleue','top','#9DB8DE',1,'travail,quotidien,rendez-vous','chic,casual'],['Top soie ivoire','top','#EDE3D0',1,'soirée,rendez-vous,travail','chic'],['Pull anthracite','top','#3a414d',3,'quotidien,travail,voyage','minimaliste,streetwear'],['Jean bleu','bottom','#6F8FB8',2,'quotidien,cours,week-end,voyage,rendez-vous','casual,streetwear'],['Pantalon crème','bottom','#E8DFCC',2,'travail,rendez-vous,quotidien,soirée','chic,minimaliste'],['Jupe satin marron','bottom','#7A4A32',1,'soirée,rendez-vous,travail','chic'],['Pantalon noir','bottom','#252B35',2,'travail,soirée,quotidien,cours','chic,minimaliste'],['Short blanc','bottom','#F2F0EA',0,'week-end,voyage,quotidien','casual'],['Jogging gris','bottom','#9BA5B3',2,'sport,week-end,voyage','streetwear,casual'],['Robe noire','dress','#252B35',1,'soirée,rendez-vous,travail','chic,minimaliste'],['Robe lin sable','dress','#D9C7A5',0,'week-end,voyage,rendez-vous,quotidien','casual,chic'],['Blazer kaki','jacket','#6B6B2E',2,'travail,rendez-vous,quotidien','chic,casual'],['Manteau camel','jacket','#B88A5A',3,'travail,quotidien,rendez-vous,voyage','chic,minimaliste',1],['Trench beige','jacket','#C9B393',2,'travail,quotidien,cours','chic,casual',1],['Veste denim','jacket','#7C9CC4',2,'quotidien,week-end,cours','casual,streetwear'],['Baskets blanches','shoes','#F7F7F5',1,'quotidien,cours,week-end,voyage,sport','casual,streetwear,minimaliste',1],['Escarpins noirs','shoes','#1f242c',1,'soirée,travail,rendez-vous','chic'],['Bottines marron','shoes','#6b4430',3,'quotidien,travail,voyage,week-end','chic,casual',1],['Sandales cuir','shoes','#B88A5A',0,'week-end,voyage,quotidien','casual'],['Sac panier raphia','bag','#B8914F',0,'week-end,voyage,quotidien','casual'],['Sac noir structuré','bag','#1f242c',1,'travail,soirée,rendez-vous','chic,minimaliste'],['Sac crème','bag','#EFE8DA',1,'quotidien,rendez-vous,travail','chic,minimaliste'],['Lunettes écaille','acc','#4a2e1f',0,'quotidien,week-end,voyage','casual,chic'],['Chapeau paille','acc','#D9BE86',0,'week-end,voyage','casual'],['Écharpe grise','acc','#B3BBC6',3,'quotidien,travail,voyage','casual,minimaliste'],['Bracelet doré','jewel','#D4AF5A',0,'quotidien,soirée,rendez-vous,travail','chic,minimaliste'],['Créoles dorées','jewel','#D4AF5A',0,'soirée,rendez-vous,week-end,quotidien','chic,casual']]
 .map((a,i)=>({id:'d'+i,name:a[0],cat:a[1],color:a[2],w:a[3],occ:a[4].split(','),style:a[5].split(','),rain:!!a[6],demo:1}));
const DEMO=D;
const artOf=i=>i.img?`<img src="${i.img}" alt="${esc(i.name)}">`:art(i.cat,i.color,i.name);
/* ---------- MOODBOARD (moteur de composition) ---------- */
function layout(L){const has=c=>L.some(i=>i.cat===c),j=has('jacket'),m=[];let a=0,g=0;const P={};
 for(const i of L){let s;switch(i.cat){
  case'jacket':s=[2,3,50,46,-3];break;case'top':s=j?[54,5,42,32,3]:[6,3,50,42,-2];break;
  case'dress':s=j?[50,10,44,62,2]:[14,3,50,62,-2];break;case'bottom':s=j?[48,34,46,46,2]:[40,36,50,50,2];break;
  case'shoes':s=[3,62,36,30,-8];break;case'bag':s=[34,66,34,32,3];break;
  case'acc':s=[[72,84,24,14,0],[42,0,22,14,6]][a++]||[2,86,20,13,0];break;
  case'jewel':s=[[2,48,17,17,0],[80,66,17,17,0]][g++]||[78,48,14,14,0];break}
  m.push([i,s])}return m}
function board(L){return `<div class="board" role="img" aria-label="Tenue : ${esc(L.map(i=>i.name).join(', '))}">`+layout(L).map(([i,s])=>`<div class="p" style="left:${s[0]}%;top:${s[1]/1.2}%;width:${s[2]}%;height:${s[3]/1.2}%;transform:rotate(${s[4]}deg)">${artOf(i)}</div>`).join('')+'</div>'}
/* ---------- MOTEUR DE RECOMMANDATION LOCAL (scores + contraintes) ---------- */
const NEU=c=>{const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return Math.max(r,g,b)-Math.min(r,g,b)<38||(r>g&&g>b&&r-b<90)};
const warmT=t=>t<=8?3:t<=15?2:t<=22?1:0;
const pick=a=>a[Math.random()*a.length|0];
function candidates(){const av=items().filter(i=>!S.off.includes(i.id)),by=c=>av.filter(i=>i.cat===c),{t,rain}=S.w,cold=t<14||rain>60,hot=t>=26,out=[];
 const tops=by('top'),bots=by('bottom'),dr=by('dress'),sh=by('shoes'),jk=by('jacket');
 if(!sh.length||(!dr.length&&!(tops.length&&bots.length)))return null;
 for(let n=0;n<90;n++){let L=[];
  if(dr.length&&(!tops.length||!bots.length||Math.random()<.3))L.push(pick(dr));else L.push(pick(tops),pick(bots));
  L.push(pick(sh));if(jk.length&&(cold||(t<19&&Math.random()<.5)))L.push(pick(jk));
  if(hot&&L.some(i=>i.w>=3))continue;if(cold&&jk.length&&!L.some(i=>i.cat==='jacket'))continue;
  const bg=by('bag'),ac=by('acc'),jw=by('jewel');
  if(bg.length&&Math.random()<.6)L.push(pick(bg));if(ac.length&&Math.random()<.6){const a=pick(ac);if(!(a.w>=3&&hot)&&!(/Chapeau/.test(a.name)&&t<15))L.push(a)}
  if(jw.length&&Math.random()<.6)L.push(pick(jw));
  out.push([...new Set(L)])}
 return out}
function score(L){const {t,rain}=S.w,core=L.filter(i=>['top','bottom','dress','jacket'].includes(i.cat)),tot=core.filter(i=>i.cat!=='jacket').reduce((s,i)=>s+i.w,0)/Math.max(1,core.filter(i=>i.cat!=='jacket').length)+(L.find(i=>i.cat==='jacket')?.w||0)*.5;
 const wea=Math.max(0,1-Math.abs(tot-warmT(t)-(warmT(t)>1?.5:0))/3)*(rain>60&&!L.find(i=>i.cat==='shoes').rain?.6:1);
 const occ=core.concat(L.filter(i=>i.cat==='shoes')).reduce((s,i)=>s+(i.occ.includes(S.ctx)?1:0),0)/(core.length+1);
 const sty=(()=>{const c={};L.forEach(i=>i.style.forEach(s=>c[s]=(c[s]||0)+1));const top=Math.max(...Object.values(c))/L.length;return S.style&&!(c[S.style]>=L.length*.6)?top*.5:top})();
 const col=L.filter(i=>!NEU(i.color)).length,harm=col<=2?1-col*.15:.3;
 const pf=Math.max(0,Math.min(1,.5+L.reduce((s,i)=>s+(S.pref['i'+i.id]||0)*.08+(S.pref['s'+i.style[0]]||0)*.03,0)));
 const red=L.reduce((s,i)=>s+1/(1+(S.worn[i.id]||0)),0)/L.length;
 const rep=S.seen[L.map(i=>i.id).sort().join()]?-.5:0;
 return .25*wea+.25*occ+.2*sty+.15*harm+.1*pf+.05*red+rep+Math.random()*.06}
function suggest(n=8){const c=candidates();if(!c)return[];const seen=new Set();return c.map(L=>[score(L),L]).sort((a,b)=>b[0]-a[0]).filter(([,L])=>{const k=L.map(i=>i.id).sort().join();if(seen.has(k))return false;seen.add(k);return true}).slice(0,n).map(x=>x[1].map(i=>i.id))}
/* ---------- MÉTÉO (Open-Meteo, sans clé) ---------- */
async function locate(){if(!navigator.geolocation)return toast('Géolocalisation indisponible : météo manuelle.');
 navigator.geolocation.getCurrentPosition(async p=>{try{const r=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&current=temperature_2m,apparent_temperature&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`)).json();
  S.w={t:Math.round((r.daily.temperature_2m_max[0]+r.daily.temperature_2m_min[0])/2),feel:Math.round(r.current.apparent_temperature),min:Math.round(r.daily.temperature_2m_min[0]),max:Math.round(r.daily.temperature_2m_max[0]),rain:r.daily.precipitation_probability_max[0]||0,src:'Open-Meteo',ts:Date.now()};
  save();rebuild();render()}catch{toast('Météo indisponible : dernières données conservées.')}},()=>toast('Localisation refusée : touchez la météo pour la régler à la main.'),{timeout:8000})}
const PRE=[{t:6,min:3,max:9,rain:70,l:'Froid pluvieux'},{t:16,min:11,max:20,rain:10,l:'Doux'},{t:28,min:21,max:32,rain:0,l:'Chaud'}];
function manual(){const k=PRE.findIndex(p=>p.t===S.w.t&&S.w.src==='Manuel'),p=PRE[(k+1)%3];S.w={...p,feel:p.t,src:'Manuel',ts:Date.now()};save();rebuild();render()}
/* ---------- ÉTAT DE SESSION / FILE DE CARTES ---------- */
let tab='discover',Q=[],hist=[];const CTX=['quotidien','travail','cours','rendez-vous','soirée','week-end','voyage','sport'],STY=['','casual','chic','streetwear','minimaliste'];
const today=()=>new Date().toISOString().slice(0,10);
function rebuild(){Q=suggest(8);const d=today();if(S.today&&S.today.d===d&&S.today.ctx===S.ctx&&S.today.ids.every(byId)){Q=[S.today.ids,...Q.filter(x=>x.join()!==S.today.ids.join())];S.todayFirst=1}else if(Q[0]){S.today={d,ctx:S.ctx,ids:Q[0]};S.todayFirst=1;save()}}
function more(){if(Q.length<3)Q.push(...suggest(6).filter(x=>!Q.some(y=>y.join()===x.join())))}
function learn(ids,v){const L=ids.map(byId).filter(Boolean);L.forEach(i=>{S.pref['i'+i.id]=(S.pref['i'+i.id]||0)+v;S.pref['s'+i.style[0]]=(S.pref['s'+i.style[0]]||0)+v*.5});S.seen[ids.slice().sort().join()]=1}
function decide(dir,silent){const ids=Q.shift();if(!ids)return;hist.push({ids,dir});if(dir>0){S.favs.unshift({id:'f'+Date.now(),ids,ctx:S.ctx,ts:Date.now(),worn:0});learn(ids,1)}else learn(ids,-.5);S.todayFirst=0;save();more();if(!silent)render()}
function undo(){const h=hist.pop();if(!h)return;if(h.dir>0)S.favs.shift();Q.unshift(h.ids);save();render()}
/* ---------- SWIPE (Pointer Events) ---------- */
function bindSwipe(el){let x0=0,dx=0,on=0;const stL=$('.stamp.l',el),stR=$('.stamp.r',el);
 el.onpointerdown=e=>{on=1;x0=e.clientX;dx=0;el.setPointerCapture(e.pointerId);el.style.transition='none'};
 el.onpointermove=e=>{if(!on)return;dx=e.clientX-x0;el.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;stR.style.opacity=Math.max(0,dx/100);stL.style.opacity=Math.max(0,-dx/100);el.style.opacity=1-Math.min(.35,Math.abs(dx)/600)};
 el.onpointerup=el.onpointercancel=()=>{if(!on)return;on=0;el.style.transition='transform .3s,opacity .3s';if(Math.abs(dx)>90)fly(el,dx>0?1:-1);else{el.style.transform='';el.style.opacity=1;stL.style.opacity=stR.style.opacity=0}}}
function fly(el,d){el=el||$('.card.top');if(!el)return;const s=$(d>0?'.stamp.r':'.stamp.l',el);s.style.opacity=1;el.style.transition='transform .35s ease-in,opacity .35s';el.style.transform=`translateX(${d*520}px) rotate(${d*24}deg)`;el.style.opacity=0;setTimeout(()=>decide(d),300)}
document.addEventListener('keydown',e=>{if(tab==='discover'&&!$('.modal')){if(e.key==='ArrowRight')fly(0,1);if(e.key==='ArrowLeft')fly(0,-1)}});
/* ---------- ÉCRANS ---------- */
function render(){const A=$('#app');A.innerHTML=header()+`<main>${view()}</main>`+nav();bind()}
function header(){const w=S.w,age=Math.round((Date.now()-w.ts)/60000);return `<header><div class="top"><button class="ib" data-a="prof" aria-label="Profil et réglages">${ic(ICO.user)}</button><div class="chrome logo">Mirror</div><button class="ib" data-a="loc" aria-label="Utiliser ma position">${ic(ICO.pin)}</button></div>
${tab==='discover'?`<div class="row"><button class="chip" data-a="meteo" aria-label="Changer la météo">${w.t}° · ressenti ${w.feel}° · pluie ${w.rain}%</button>${CTX.map(c=>`<button class="chip ${c===S.ctx?'on':''}" data-ctx="${c}">${c[0].toUpperCase()+c.slice(1)}</button>`).join('')}</div>
<div class="row">${STY.map(s=>`<button class="chip ${s===S.style?'on':''}" data-sty="${s}">${s||'Tous styles'}</button>`).join('')}</div>`:''}</header>`}
function view(){return {discover:vDiscover,wardrobe:vWardrobe,add:vAdd,saved:vSaved}[tab]()}
function vDiscover(){const L=(Q[0]||[]).map(byId).filter(Boolean),L2=(Q[1]||[]).map(byId).filter(Boolean);
 if(!L.length)return `<div class="view"><div class="empty"><h2 class="chrome">Il manque des pièces</h2>${items().length?'Mirror a besoin d’au moins un haut et un bas (ou une robe) et des chaussures disponibles.':'Votre dressing est vide.'}<button class="btn p" data-t="add">Ajouter des pièces</button></div></div>`;
 return `<div class="view" style="overflow:hidden"><div class="stack">${L2.length?`<div class="card back">${board(L2)}</div>`:''}<div class="card top" id="card"><span class="stamp l">PASS</span><span class="stamp r">LOVE</span>${S.todayFirst?'<span class="tag">Tenue du jour</span>':''}${board(L)}</div></div>
<div class="acts"><button class="round" data-a="no" aria-label="Passer cette tenue">${ic(ICO.x)}</button><button class="round sm" data-a="undo" aria-label="Annuler le dernier choix">${ic(ICO.undo)}</button><button class="round love" data-a="yes" aria-label="Aimer cette tenue">${ic(ICO.heart)}</button></div><p class="hint">À gauche pour passer. À droite pour aimer.</p></div>`}
let wcat='all',wq='';
function vWardrobe(){const l=items().filter(i=>(wcat==='all'||i.cat===wcat)&&i.name.toLowerCase().includes(wq));
 return `<div class="view"><h2 class="chrome">Mon dressing</h2><p class="sub">${items().length} pièces${mode()==='demo'?' · dressing de démonstration':''}</p><input id="q" placeholder="Rechercher une pièce" value="${esc(wq)}" aria-label="Rechercher">
<div class="row"><button class="chip ${wcat==='all'?'on':''}" data-cat="all">Tous</button>${Object.entries(CATS).map(([k,v])=>`<button class="chip ${wcat===k?'on':''}" data-cat="${k}">${v}</button>`).join('')}</div>
${l.length?`<div class="grid g3">${l.map(i=>`<button class="tile ${S.off.includes(i.id)?'off':''}" data-item="${i.id}" aria-label="${esc(i.name)}">${artOf(i)}<b>${esc(i.name)}</b></button>`).join('')}</div>`:`<div class="empty">Rien ici pour l’instant.<br>Photographiez vos pièces depuis l’onglet Ajouter.</div>`}</div>`}
let pend=[];
function vAdd(){if(mode()==='demo')return `<div class="view"><h2 class="chrome">Ajouter</h2><div class="empty">Vous explorez le dressing de démonstration.<button class="btn p" data-a="own">Commencer avec mon dressing</button></div></div>`;
 if(pend.length){const p=pend[0];return `<div class="view"><h2 class="chrome">Nouvelle pièce</h2><div class="tile" style="width:46%;margin:auto"><img src="${p.img}" alt="Aperçu"></div><label>Nom</label><input id="n" value="${esc(p.name)}" maxlength="40"><label>Catégorie</label><select id="c">${Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><label>Couleur principale</label><input id="k" type="color" value="#bbd7fa"><label>Chaleur</label><select id="w"><option value="0">Légère</option><option value="1" selected>Moyenne</option><option value="2">Chaude</option><option value="3">Très chaude</option></select><label>Occasion</label><select id="o">${CTX.map(c=>`<option>${c}</option>`).join('')}</select><button class="btn p" data-a="saveItem">Ajouter au dressing (${pend.length} restante${pend.length>1?'s':''})</button><button class="btn t" data-a="skipItem">Ignorer cette photo</button></div>`}
 return `<div class="view"><h2 class="chrome">Ajouter</h2><p class="sub">Un vêtement à plat, sur fond clair (PNG détouré idéal).</p><label class="btn p" style="display:grid;place-items:center">Prendre ou importer des photos<input id="f" type="file" accept="image/*" multiple hidden></label><p class="hint">Le détourage automatique n’est pas encore disponible (phase 2).</p></div>`}
const fav=()=>S.favs.filter(f=>f.ids.every(byId));let fctx='all';
function vSaved(){const l=fav().filter(f=>fctx==='all'||f.ctx===fctx);
 return `<div class="view"><h2 class="chrome">Saved Looks</h2><p class="sub">${fav().length} tenues aimées</p><div class="row"><button class="chip ${fctx==='all'?'on':''}" data-fc="all">Tous</button>${['travail','quotidien','soirée','voyage','week-end'].map(c=>`<button class="chip ${fctx===c?'on':''}" data-fc="${c}">${c}</button>`).join('')}</div>
 ${l.length?`<div class="grid">${l.map(f=>`<button class="mini" data-fav="${f.id}" aria-label="Ouvrir la tenue">${board(f.ids.map(byId))}</button>`).join('')}</div>`:'<div class="empty">Swipez à droite sur une tenue pour la retrouver ici.</div>'}</div>`}
function nav(){return `<nav aria-label="Navigation">${[['discover','Découvrir','home'],['wardrobe','Dressing','hang'],['add','Ajouter','plus'],['saved','Favoris','heart']].map(([k,l,i])=>`<button data-t="${k}" class="${tab===k?'on':''}" ${tab===k?'aria-current="page"':''}>${ic(ICO[i])}${l}</button>`).join('')}</nav>`}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="sheet">${h}</div>`;m.onclick=e=>{if(e.target===m)m.remove()};$('#app').append(m);return m}
function bind(){const A=$('#app');
 A.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});
 A.querySelectorAll('[data-ctx]').forEach(b=>b.onclick=()=>{S.ctx=b.dataset.ctx;save();rebuild();render()});
 A.querySelectorAll('[data-sty]').forEach(b=>b.onclick=()=>{S.style=b.dataset.sty;save();rebuild();render()});
 A.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{wcat=b.dataset.cat;render()});
 A.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>{fctx=b.dataset.fc;render()});
 const q=$('#q');if(q)q.oninput=()=>{wq=q.value.toLowerCase();const p=q.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p)};
 const a=(k,f)=>A.querySelectorAll(`[data-a="${k}"]`).forEach(b=>b.onclick=f);
 a('yes',()=>fly(0,1));a('no',()=>fly(0,-1));a('undo',undo);a('loc',locate);a('meteo',manual);a('prof',profile);
 a('own',()=>{localStorage.setItem('mode','own');rebuild();render()});
 const c=$('#card');if(c)bindSwipe(c);
 A.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>itemSheet(b.dataset.item));
 A.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>favSheet(b.dataset.fav));
 const f=$('#f');if(f)f.onchange=async()=>{pend=[];for(const x of f.files)pend.push({img:await shrink(x),name:x.name.replace(/\.\w+$/,'').slice(0,40)});render()};
 a('saveItem',async()=>{const p=pend.shift();S.own.push({id:'u'+Date.now(),name:$('#n').value||'Pièce',cat:$('#c').value,color:$('#k').value,w:+$('#w').value,occ:[$('#o').value,'quotidien'],style:['casual'],rain:false,img:p.img});await save();toast('Pièce ajoutée');rebuild();render()});
 a('skipItem',()=>{pend.shift();render()})}
function shrink(file){return new Promise(r=>{const im=new Image();im.onload=()=>{const k=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',.82));URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(file)})}
function itemSheet(id){const i=byId(id),m=modal(`<div class="tile" style="width:50%;margin:auto">${artOf(i)}</div><h2 class="chrome" style="font-size:2rem;text-align:center">${esc(i.name)}</h2><p class="sub" style="text-align:center">${CATS[i.cat]} · portée ${S.worn[id]||0} fois</p><button class="btn" data-x="off">${S.off.includes(id)?'Marquer disponible':'Marquer indisponible (lavage)'}</button>${i.demo?'':'<button class="btn t" data-x="del">Supprimer définitivement</button>'}`);
 $('[data-x=off]',m).onclick=()=>{S.off=S.off.includes(id)?S.off.filter(x=>x!==id):[...S.off,id];save();rebuild();m.remove();render()};
 const d=$('[data-x=del]',m);if(d)d.onclick=()=>{if(confirm('Supprimer cette pièce ? Action définitive.')){S.own=S.own.filter(x=>x.id!==id);S.favs=S.favs.filter(f=>!f.ids.includes(id));save();rebuild();m.remove();render()}}}
function favSheet(id){const f=S.favs.find(x=>x.id===id),m=modal(`<div style="aspect-ratio:5/6;background:#fff;border-radius:24px;box-shadow:0 8px 22px #528bda22">${board(f.ids.map(byId))}</div><p class="sub" style="margin-top:12px">${f.ids.map(byId).map(i=>esc(i.name)).join(' · ')}<br>Portée ${f.worn} fois</p><button class="btn p" data-x="w">Je porte cette tenue</button><button class="btn t" data-x="r">Retirer des favoris</button>`);
 $('[data-x=w]',m).onclick=()=>{f.worn++;f.ids.forEach(i=>S.worn[i]=(S.worn[i]||0)+1);save();m.remove();toast('Tenue enregistrée comme portée')};
 $('[data-x=r]',m).onclick=()=>{S.favs=S.favs.filter(x=>x!==f);save();m.remove();render()}}
function profile(){const m=modal(`<h2 class="chrome" style="font-size:2.2rem">Réglages</h2><p class="sub">Mode actuel : ${mode()==='demo'?'démonstration':'mon dressing'}. Aucune donnée n’est envoyée : tout reste sur votre appareil.</p><button class="btn" data-x="m">${mode()==='demo'?'Passer à mon dressing':'Revenir à la démonstration'}</button><button class="btn" data-x="e">Exporter mes données</button><button class="btn" data-x="p">Réinitialiser les préférences apprises</button><button class="btn t" data-x="o">Revoir l’introduction</button>`);
 $('[data-x=m]',m).onclick=()=>{localStorage.setItem('mode',mode()==='demo'?'own':'demo');rebuild();m.remove();render()};
 $('[data-x=p]',m).onclick=()=>{S.pref={};S.seen={};save();rebuild();m.remove();render();toast('Préférences réinitialisées')};
 $('[data-x=e]',m).onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='mirror-sauvegarde.json';a.click()};
 $('[data-x=o]',m).onclick=()=>{localStorage.removeItem('onb');m.remove();onboarding()}}
function onboarding(){let n=0;const SL=[['See your style<br>differently.','Ton dressing n’a jamais eu autant de possibilités.','Découvrir Mirror',[18,19,14,26,27,29]],['Ton dressing,<br>autrement.','Photographie tes vêtements : ils rejoignent ta garde-robe numérique.','Suivant',[1,6,15,20,22,29]],['Swipe<br>your style.','À droite, tu aimes. À gauche, tu passes. Mirror apprend tes goûts.','C’est parti',[4,7,16,18,23,28]]];
 const draw=()=>{const s=SL[n],o=document.createElement('div');o.className='onb';o.innerHTML=`<div class="art">${board(s[3].map(i=>DEMO[i]))}</div>${n===0?'<div class="chrome big">Mirror</div>':''}<h1 ${n?'class="chrome" style="font-size:2.8rem;font-weight:400"':''}>${s[0]}</h1><p>${s[1]}</p><div class="dots">${SL.map((_,k)=>`<i class="${k===n?'on':''}"></i>`).join('')}</div><button class="btn p" data-x="n">${s[2]}</button>${n===2?'<button class="btn" data-x="own">Commencer avec mon dressing</button><button class="btn t" data-x="demo">Explorer avec la démo</button>':'<button class="btn t" data-x="skip">Passer</button>'}`;
  $('.onb')?.remove();$('#app').append(o);const end=m=>{localStorage.setItem('onb','1');localStorage.setItem('mode',m);o.remove();rebuild();render()};
  $('[data-x=n]',o).onclick=()=>{if(n<2){n++;draw()}else end('demo')};const sk=$('[data-x=skip]',o);if(sk)sk.onclick=()=>end('demo');
  const ow=$('[data-x=own]',o);if(ow)ow.onclick=()=>{end('own');tab='add';render()};const de=$('[data-x=demo]',o);if(de)de.onclick=()=>end('demo')};draw()}
/* ---------- DÉMARRAGE ---------- */
(async()=>{try{Object.assign(S,await dbGet('state')||{})}catch{}
 S.w=S.w||{t:18,feel:18,min:12,max:20,rain:10,src:'Démonstration',ts:Date.now()};rebuild();render();
 if(!localStorage.getItem('onb'))onboarding();
 if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{})})();
