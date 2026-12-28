/* Balade virtuelle d'une ville : tous les arrêts de toutes ses balades, à écouter de chez soi.
   Le parcours, sa distance et ses durées sont calculés à partir des balades : rien n'est à tenir à jour ici.
   Une ville peut fixer ses propres chapitres (« visite » dans villes.js) et suivre ses rues (rues-<ville>.js). */
const VIRTUELLE=(()=>{
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),long=l=>l.slice(1).reduce((s,b,i)=>s+D(l[i],b),0);
/* mètres entre deux points [latitude, longitude], majorés de 25 % pour les détours des rues */
const estime=(a,b)=>1.25*111195*Math.hypot(a[0]-b[0],(a[1]-b[1])*Math.cos(a[0]*Math.PI/180));
/* ordre des balades qui marche le moins de l'une à l'autre : au plus proche depuis chaque départ, puis déplacements d'une balade */
function ordre(B){const sol=B.map(({w2:w})=>[w.st[0],w.st.at(-1)].map(s=>WALK.surSol(w.c,s[0],s[1]))),e=(i,j)=>estime(sol[i][1],sol[j][0]);
 const cout=l=>l.slice(1).reduce((s,j,i)=>s+e(l[i],j),0);let top=null,min=Infinity;
 for(let d=0;d<B.length;d++){let l=[d],reste=B.map((_,i)=>i).filter(i=>i!==d);
  while(reste.length){const j=reste.reduce((a,b)=>e(l.at(-1),b)<e(l.at(-1),a)?b:a);l.push(j);reste=reste.filter(i=>i!==j)}
  let c=cout(l);for(let mieux=true;mieux;){mieux=false;
   for(let i=0;i<l.length;i++)for(let j=0;j<l.length;j++){const t=l.slice(),[x]=t.splice(i,1);t.splice(j,0,x);const n=cout(t);if(n<c-1){l=t;c=n;mieux=true}}}
  if(c<min-1){min=c;top=l}}
 return top.map(i=>B[i])}
/* chemin entre les arrêts d'une balade, en suivant son tracé ; en ligne droite après la fin du tracé */
function chemins(w){const s=[];for(let i=1;i<w.p.length;i++){const a=w.p[i-1],b=w.p[i],n=Math.max(1,Math.ceil(D(a,b)/3));for(let j=0;j<n;j++)s.push([0,1].map(q=>a[q]+(b[q]-a[q])*j/n))}s.push(w.p.at(-1));
 let de=0;return w.st.map((b,k)=>{let t=-1;for(let i=de;i<s.length;i++)if(D(s[i],b)<14){t=i;while(t+1<s.length&&D(s[t+1],b)<D(s[t],b))t++;break}
  if(t<0){t=de;for(let i=de;i<s.length;i++)if(D(s[i],b)<D(s[t],b))t=i}
  const l=t>de?s.slice(de,t+1):[];de=t;return k?[w.st[k-1].slice(0,2),...l,b.slice(0,2)]:null})}
/* chapitres de la visite. Par défaut une balade chacun ; sinon ceux de la ville, où un arrêt absent de la liste
   se range derrière celui qui le précède dans sa balade */
function chapitres(v){const col=o=>v.quartiers.find(q=>q[0]===v.groupe(o))[2];
 if(!v.visite)return ordre(v.balades).map(o=>({t:o.t,col:col(o),S:o.w2.st.map((s,k)=>({o,s,k}))}));
 const tous=v.balades.map(o=>o.w2.st.map((s,k)=>({o,s,k}))),C=v.visite.map(c=>({...c,S:c.st.map(t=>tous.flat().find(x=>x.s[2]===t)).filter(Boolean)}));
 for(const l of tous)l.forEach((x,i)=>{const ou=y=>{const c=C.find(c=>c.S.includes(y));return c&&[c.S,c.S.indexOf(y)]};if(ou(x))return;
  const av=i&&ou(l[i-1]),ap=l.slice(i+1).map(ou).find(Boolean);if(av)av[0].splice(av[1]+1,0,x);else if(ap)ap[0].splice(ap[1],0,x);else C.at(-1).S.push(x)});
 return C.filter(c=>c.S.length)}
/* rues d'une ville : chaque arrêt est relié au point de rue le plus proche, ou à toutes les entrées de la place où il se trouve, puis on cherche le plus court chemin à pied */
function rues(R,sols){const K=111195,Q=K*Math.cos(R.o[0]*Math.PI/180),P=[],G=[],xy=([a,b])=>[(b-R.o[1])*Q,(a-R.o[0])*K];
 for(let i=0;i<R.p.length;i+=2){P.push([R.p[i+1]*1e-5*Q,R.p[i]*1e-5*K]);G.push(new Map())}
 const lie=(a,b)=>{const d=D(P[a],P[b]);G[a].set(b,d);G[b].set(a,d)};for(let i=0;i<R.l.length;i+=2)lie(R.l[i],R.l[i+1]);
 const A=(R.a||[]).map(([c,e])=>({c:Array.from({length:c.length/2},(_,i)=>[c[2*i+1]*1e-5*Q,c[2*i]*1e-5*K]),n:e})),pres=(q,c)=>{let r=false,m=Infinity;c.forEach((a,i)=>{const b=c[(i+1)%c.length],X=b[0]-a[0],Y=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*X+(q[1]-a[1])*Y)/(X*X+Y*Y||1)));m=Math.min(m,D([a[0]+t*X,a[1]+t*Y],q));if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<X*(q[1]-a[1])/Y+a[0])r=!r});return r||m<12};
 const N=sols.map(g=>{const q=xy(g);let m=Infinity,ou;const place=A.filter(a=>pres(q,a.c));
  if(place.length){const n=P.push(q)-1;G.push(new Map());for(const a of place){for(const x of a.n)lie(n,x);a.n=[...a.n,n]}return n}
  G.forEach((v,a)=>v.forEach((_,b)=>{if(a>b)return;const [x,y]=P[a],X=P[b][0]-x,Y=P[b][1]-y,t=Math.max(0,Math.min(1,((q[0]-x)*X+(q[1]-y)*Y)/(X*X+Y*Y||1))),p=[x+t*X,y+t*Y],d=D(p,q);if(d<m){m=d;ou=[a,b,p]}}));
  const [a,b,p]=ou,n=P.push(p)-1;G.push(new Map());G[a].delete(b);G[b].delete(a);lie(a,n);lie(n,b);return n});
 /* chemin du i-ème au j-ème arrêt, en latitude et longitude */
 return (i,j)=>{const a=N[i],b=N[j],dist=new Map([[a,0]]),de=new Map(),file=new Set([a]);
  while(file.size){let u,m=Infinity;for(const x of file)if(dist.get(x)<m){m=dist.get(x);u=x}if(u===b)break;file.delete(u);
   for(const [w,d] of G[u])if(m+d<(dist.get(w)??Infinity)){dist.set(w,m+d);de.set(w,u);file.add(w)}}
  if(!dist.has(b))return null;const l=[];for(let x=b;x!==undefined;x=de.get(x))l.unshift(P[x]);
  return [sols[i],...l.map(([x,y])=>[R.o[0]+y/K,R.o[1]+x/Q]),sols[j]]}}
/* plan le plus détaillé de la ville qui contient tous ces points, avec de la marge */
function planDe(v,pts){const l=[v.carteVisite||v.carte,...new Set(v.balades.map(o=>o.w2.c))].filter(c=>pts.every(g=>{const [x,y]=WALK.surCarte(c,...g);return x>110&&x<1241&&y>90&&y<802}));return l.sort((a,b)=>MP[b][2]-MP[a][2])[0]}
/* la visite : une étape par arrêt. r et k : rangs du chapitre et de l'arrêt dans le chapitre ; c : son plan détaillé ;
   trajet : chemin depuis l'arrêt précédent, en latitude et longitude ; lien : trajet sans tracé connu ;
   m et t : mètres et secondes fictifs depuis le départ, à l'arrivée à l'arrêt */
const VITESSE=4000/3600,BATEAU=11000/3600,faits={},aller=(a,b)=>estime(a,b)/1.25;
function visite(v){if(faits[v.id])return faits[v.id];
 const E=[],R=chapitres(v),reseau=globalThis.RUES?.[v.id],T=new Map();let m=0,t=0,ecoute=0;
 R.forEach((c,r)=>c.S.forEach(({o,s,k:rang},k)=>E.push({o,w:o.w2,r,k,rang,s,col:c.col,intro:k?null:c.intro,g:o.g.find(x=>x[0]===s[2]),sol:WALK.surSol(o.w2.c,s[0],s[1]),lu:WALK.lecture(o.g,s)})));
 const va=v.visite&&reseau&&rues(reseau,E.map(e=>e.sol));
 E.forEach((e,i)=>{const av=E[i-1],w=e.w;let dm=0;e.c=w.c;
  if(va){e.trajet=av&&va(i-1,i);if(e.trajet)dm=e.trajet.slice(1).reduce((s,b,j)=>s+aller(e.trajet[j],b),0);e.c=planDe(v,e.trajet||[e.sol])||w.c}
  else if(av&&av.o===e.o&&av.rang+1===e.rang){if(!T.has(w)){const C=chemins(w);T.set(w,[C,C.reduce((s,l)=>s+(l?long(l):0),0)||1,WALK.longueur(w)])}
   const [C,somme,M]=T.get(w),l=C[e.rang];e.trajet=l.map(q=>WALK.surSol(w.c,q[0],q[1]));dm=M*long(l)/somme}
  if(av&&!e.trajet){e.lien=true;dm=estime(av.sol,e.sol);e.trajet=arc(av.sol,e.sol)}
  e.dm=dm;e.dt=dm/(w.bateau&&!e.lien&&e.k?BATEAU:VITESSE);e.m=m+=dm;e.t=t+=e.dt;
  t+=e.lu+60;ecoute+=e.lu+6+(e.intro||'').length/14.2});
 return faits[v.id]={v,E,R,m,t,ecoute,titre:v.titreVisite||`${v.nom}, balade virtuelle`}}
/* d'une balade à la suivante : une courbe, car ce trajet-là n'a pas de tracé dans les rues */
function arc(a,b){const c=[(a[0]+b[0])/2+(b[1]-a[1])*.18,(a[1]+b[1])/2-(b[0]-a[0])*.18];return Array.from({length:25},(_,i)=>{const t=i/24;return [0,1].map(q=>(1-t)**2*a[q]+2*t*(1-t)*c[q]+t*t*b[q])})}
const cinq=s=>WALK.enH(Math.max(5,Math.round(s/300)*5)),photo=e=>PT[e.s[2]]&&PH[PT[e.s[2]]]?`p/${PT[e.s[2]]}.jpg`:null;

/* reprise : la dernière étape est gardée dans le téléphone, par balade et titre d'arrêt, pour survivre à l'ajout d'arrêts */
const cle=()=>'balade-virtuelle-'+V.v.id;
function garde(){try{if(n>0)localStorage.setItem(cle(),JSON.stringify([V.E[n].o.i,V.E[n].s[2]]));else localStorage.removeItem(cle())}catch{}}
function gardee(){try{const [i,t]=JSON.parse(localStorage.getItem(cle()));return Math.max(0,V.E.findIndex(e=>e.o.i===i&&e.s[2]===t),V.E.findIndex(e=>e.o.i===i))}catch{return 0}}

const dlg=document.createElement('dialog');dlg.id='vdlg';dlg.setAttribute('aria-label','Balade virtuelle');
dlg.innerHTML=`<div id="vtop"><b id="vt"></b><button id="vx" aria-label="Quitter la balade virtuelle"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<div id="vbar"><select id="vsel" aria-label="Aller à un arrêt"></select><div id="vprog"><i></i></div><p id="vkm"></p></div>
<div id="vmid"><div id="vscr"><div id="vmap"></div><button id="vtout"></button><button id="vph" aria-label="Agrandir la photo"></button><div id="vh" aria-live="polite"></div></div><div id="vtx"></div></div>
<div id="vfoot"><button id="vbk" aria-label="Arrêt précédent"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button id="vgo" class="go"></button><button id="vnx" aria-label="Passer à l’arrêt suivant">Passer<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
<button id="vbig" hidden aria-label="Fermer la photo"></button>`;
document.body.append(dlg);
const $=i=>document.getElementById(i),snd=new Audio(),calme=matchMedia('(prefers-reduced-motion:reduce)');
/* ph : intro, marche, arret ou fin ; part : avancée sur le trajet en cours, de 0 à 1 */
let V=null,n=0,ph='intro',pause=false,tout=false,part=1,voixFinie=true,animFinie=true,tm=null,raf=0,note='';

const PIETON='M13.5 5.500a2 2 0 100-4 2 2 0 000 4zM9.800 8.900L7 23h2.100l1.800-8 2.100 2v6h2v-7.500l-2.100-2 .6-3A7 7 0 0019 13v-2a5 5 0 01-4.300-2.400l-1-1.600a2 2 0 00-2.500-.9L6 8.300V13h2V9.600z',NAVIRE='M2 15h20l-3 6H5zM5 13V9h10l3 4zM8 7V4h2v3z';
const ligne=(l,a)=>`<polyline points="${l.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${a}/>`;
/* plan : toute la ville, ou la balade en cours. Le tracé se colore à mesure que le promeneur avance */
function plan(){const box=$('vmap').getBoundingClientRect();if(!box.width||!box.height)return;const L=box.width,H=box.height,e=V.E[n],ville=ph==='intro'||ph==='fin'||tout||(ph==='marche'&&e.lien),carte=ville?V.v.carteVisite||V.v.carte:e.c,sur=l=>l.map(g=>WALK.surCarte(carte,...g));
 const E=ville?V.E:V.E.filter(x=>x.r===e.r),tr=x=>x.trajet&&(ville||!x.lien)?sur(x.trajet):null,pt=x=>sur([x.sol])[0];
 const vb=ph==='intro'||ph==='fin'||tout?WALK.entier(E.flatMap(x=>[pt(x),...(tr(x)||[])]),L,H):WALK.box(tr(e)&&ph==='marche'?tr(e):[pt(e)],ville?90:130,L/H),u=vb[2]/L;
 const rang=x=>V.E.indexOf(x),fait=x=>ph==='fin'||ph!=='intro'&&(rang(x)<n||rang(x)===n&&ph==='arret'),bouge=ph==='marche'&&tr(e);
 const trait=(x,plein)=>{const l=tr(x);return l?ligne(l,`stroke="${x.lien?'#4a1440':x.col}" stroke-width="${(ville?4:5)*u}" stroke-opacity="${plein?1:.38}"${!x.lien?'':` stroke-dasharray="${.1*u} ${7*u}"`}`):''};
 const fond=E.map(x=>tr(x)?ligne(tr(x),`stroke="#fff" stroke-width="${(ville?7:9)*u}"${!x.lien?'':' stroke-opacity=".75"'}`):'').join('');
 const points=E.map(x=>{const [a,b]=pt(x),ici=x===e&&ph!=='intro'&&ph!=='fin',num=!ville||(ph==='intro'&&!x.k),r=(num?ville?10:ici?17:13:ici?6:3)*u;
  return `<g data-e="${rang(x)}"><circle cx="${a}" cy="${b}" r="${r}" fill="${ville?x.col:fait(x)&&!ici?'#8a6a80':ici?'#b3123f':'#4a1440'}" stroke="#fff" stroke-width="${(num?2:1.2)*u}"/>${num?`<text x="${a}" y="${b}" dy=".36em" text-anchor="middle" fill="#fff" font-family="Figtree,sans-serif" font-weight="700" font-size="${(ville?11.5:14)*u}">${(ville?x.r:x.k)+1}</text>`:''}</g>`});
 if(ph==='intro')points.sort((a,b)=>a.includes('<text')-b.includes('<text'));
 $('vmap').innerHTML=`<svg viewBox="${vb.map(q=>q.toFixed(1)).join(' ')}" role="img" aria-label="${ville?`Parcours virtuel dans ${V.v.nom}`:`Plan : ${V.R[e.r].t}`}"><image href="${WALK.src(`m/${carte}.jpg`)}" width="1351" height="892"/>${fond}${E.map(x=>trait(x,ph==='intro'||fait(x))).join('')}${bouge&&!e.lien?`<g id="vtrace">${ligne(bouge,`stroke="${e.col}" stroke-width="${(ville?4:5)*u}" pathLength="1" stroke-dasharray="0 2"`)}</g>`:''}${points.join('')}${ph==='intro'||ph==='fin'?'':`<g id="vmoi" data-u="${u}"><path d="M0 0L-7 -13H7Z" fill="#1a73e8" stroke="#fff" stroke-width="2"/><circle cy="-25" r="16" fill="#1a73e8" stroke="#fff" stroke-width="2.5"/><path transform="translate(-11.5 -36.500) scale(.95)" fill="#fff" d="${e.w.bateau&&!e.lien&&e.k?NAVIRE:PIETON}"/></g>`}</svg>`;
 $('vmap').trajet=bouge||[pt(e)];place();
 /* le bouton passe à gauche s'il cache l'arrêt ou le promeneur */
 const b=$('vtout');b.className='';const r=b.getBoundingClientRect(),[x,y]=pt(e),X=box.left+(x-vb[0])/u,Y=box.top+(y-vb[1])/u;if(X>r.left-20&&Y<r.bottom+62)b.className='g'}
/* pose le promeneur et le tracé parcouru au point « part » du trajet, puis met à jour les compteurs */
function place(){const moi=$('vmoi'),l=$('vmap').trajet,e=V.E[n];
 if(moi&&l){let d=long(l)*part,i=1;while(i<l.length-1&&d>D(l[i-1],l[i]))d-=D(l[i-1],l[i++]);
  const q=l.length<2?0:Math.min(1,d/(D(l[i-1],l[i])||1)),[x,y]=l.length<2?l[0]:[0,1].map(z=>l[i-1][z]+(l[i][z]-l[i-1][z])*q);
  /* à l'arrêt, au-dessus de la pastille pour laisser lire son numéro */
  moi.setAttribute('transform',`translate(${x} ${y-(ph==='arret'&&!tout?17*moi.dataset.u:0)}) scale(${moi.dataset.u})`);$('vtrace')?.firstChild.setAttribute('stroke-dasharray',`${part} 2`)}
 if(ph==='intro')return;
 const fin=ph==='fin',m=fin?V.m:e.m-e.dm*(1-part),t=fin?V.t:e.t-e.dt*(1-part);
 $('vprog').firstChild.style.width=100*m/V.m+'%';$('vkm').textContent=`${m<50?'0 m':WALK.enKm(m)} sur ${WALK.enKm(V.m)} · ${WALK.enH(Math.round(t/60))} de balade fictive`}
function fiche(){const e=V.E[n],intro=ph==='intro',fin=ph==='fin',f=!intro&&!fin&&photo(e),p=f&&PH[PT[e.s[2]]];
 dlg.className=ph;$('vt').textContent=intro||fin?V.titre:`${n+1} sur ${V.E.length}`;$('vsel').value=n;
 $('vscr').classList.toggle('noph',!f);$('vph').innerHTML=f?`<img src="${WALK.src(f)}" class="${p[2]>p[3]*1.15?'pay':''}" alt="${p[0]}">`:'';
 $('vtout').textContent=tout?'Me suivre':'Tout le parcours';$('vtout').hidden=intro||fin;
 if(intro){const r=gardee();
  $('vh').innerHTML=`<dl><div><dt>Distance virtuelle</dt><dd>${WALK.enKm(V.m)}</dd></div><div><dt>Durée fictive</dt><dd>${cinq(V.t)}</dd></div><div><dt>À écouter</dt><dd>${cinq(V.ecoute)}</dd></div></dl>`;
  $('vtx').innerHTML=`<p>Restez dans votre fauteuil : le promeneur relie les ${V.E.length} arrêts ${V.v.visite?`en ${V.R.length} quartiers, chacun avec son histoire`:V.R.length>1?`des ${V.R.length} balades`:'de la balade'}, avec photos et commentaires. La durée fictive est le temps qu’il faudrait sur place.</p>${r?'<button data-e="0">Recommencer au début</button>':''}<h2>Le parcours</h2>${V.R.map((c,i)=>{const d=V.E.findIndex(x=>x.r===i),x=V.E[d];return `<button class="bal" data-e="${d}"><i style="background:${x.col}">${i+1}</i><span><b>${c.t}</b><small>${c.S.length} arrêts</small></span><span aria-hidden="true">→</span></button>`}).join('')}<p class="dim">${V.E.some(e=>e.lien)?'Entre deux balades, le trajet en pointillés est une estimation. ':''}Carte © contributeurs OpenStreetMap</p>`;
  $('vgo').textContent=r?`Reprendre à l’arrêt ${r+1}`:'Commencer la visite'}
 else if(fin){$('vh').innerHTML='<h2>Vous avez fait le tour !</h2>';$('vtx').innerHTML=`<p>${WALK.enKm(V.m)} parcourus et ${V.E.length} arrêts visités, sans quitter votre fauteuil.</p>`;$('vgo').textContent='Revoir le parcours'}
 else{$('vh').innerHTML=`<small>${ph==='marche'?e.k?'En route vers':V.v.visite?`Quartier ${e.r+1} :`:'Balade suivante :':'Arrêt '+(e.k+1)+(V.v.visite?` sur ${V.R[e.r].S.length} :`:' de')} ${ph==='marche'&&e.k?e.s[3]:V.R[e.r].t}</small><h2>${e.s[2]}</h2><p id="vnote">${note}</p>`;
  $('vtx').innerHTML=`${e.intro?`<p class="dim">${e.intro}</p>`:''}<p>${e.g[1]}</p>${f?`<p class="dim">Photo : ${p[0]}. <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p[1])}">Crédit</a></p>`:''}<p class="dim">Carte © contributeurs OpenStreetMap</p>`;
  $('vgo').textContent=pause?'Reprendre':'Pause'}
 $('vbk').disabled=!n;$('vmid').scrollTop=0;telephone()}
/* commandes de l'écran verrouillé et du casque */
function telephone(){const s=navigator.mediaSession;if(!s)return;const joue=ph==='marche'||ph==='arret',e=V?.E[n],f=joue&&photo(e);
 s.metadata=joue?new MediaMetadata({title:e.s[2],artist:V.R[e.r].t,album:V.titre,artwork:f?[{src:new URL(f,document.baseURI).href}]:[]}):null;
 for(const [a,h] of [['play',()=>pause&&bascule()],['pause',()=>!pause&&bascule()],['previoustrack',()=>va(n-1)],['nexttrack',()=>va(n+1)]])try{s.setActionHandler(a,joue?h:null)}catch{}}

/* l'enchaînement suit la voix : écran verrouillé, les animations s'arrêtent mais la visite continue */
let reste=[];
function dit(g,...suivants){reste=suivants;voixFinie=false;note='';const f=son(g);snd.src=WALK.src(f);if(!pause)joue()}
function joue(){const s=snd.src;snd.play().catch(e=>{if(e.name!=='AbortError'&&snd.src===s)muet()})}
function muet(){if(!V||ph==='intro'||ph==='fin')return;pause=true;note='Le son n’a pas démarré. Touchez « Reprendre ».';fiche()}
function suite(){clearTimeout(tm);if(!V||pause||!voixFinie)return;
 if(ph==='marche'){if(animFinie)arrive()}else if(ph==='arret'){if(document.hidden)va(n+1);else tm=setTimeout(()=>va(n+1),1200)}}
snd.onended=()=>{if(reste.length)dit(...reste);else{voixFinie=true;suite()}};snd.onerror=()=>{if(V&&snd.getAttribute('src'))muet()};
/* le téléphone peut couper le son lui-même : appel, casque débranché */
snd.onpause=()=>{if(V&&!pause&&!snd.ended&&!voixFinie&&snd.readyState>1){pause=true;fiche()}};
function va(i){if(!V)return;clearTimeout(tm);cancelAnimationFrame(raf);if(i>=V.E.length){n=V.E.length-1;ph='fin';pause=false;try{localStorage.removeItem(cle())}catch{}fiche();plan();dit(FIN);return}
 n=Math.max(0,i);ph='marche';const e=V.E[n];garde();
 for(const x of V.E.slice(n,n+2)){WALK.load(son(x.g));const f=photo(x);if(f)WALK.load(f)}if(V.E[n+1])WALK.load(son(cue(V.E[n+1].s)));
 const annonce=e.intro?[['Quartier',e.intro]]:[];if(e.trajet)annonce.push(cue(e.s));if(!annonce.length){arrive();return}
 part=e.trajet?0:1;animFinie=!e.trajet;dit(...annonce);fiche();plan();if(!animFinie)anime()}
function anime(){cancelAnimationFrame(raf);if(document.hidden||calme.matches){part=1;animFinie=true;place();suite();return}
 const T=Math.max(3500,Math.min(8000,long($('vmap').trajet)*22));let avant=null;
 const pas=t=>{if(pause||!V)return;part=Math.min(1,part+(avant===null?0:(t-avant)/T));avant=t;place();if(part<1)raf=requestAnimationFrame(pas);else{animFinie=true;suite()}};raf=requestAnimationFrame(pas)}
function arrive(){ph='arret';part=1;animFinie=true;dit(V.E[n].g);fiche();plan()}
function bascule(){pause=!pause;if(pause){clearTimeout(tm);snd.pause()}else{note='';if(!voixFinie){if(snd.error)snd.load();joue()}if(!animFinie)anime();suite()}fiche()}
document.addEventListener('visibilitychange',()=>{if(!V||ph==='intro'||ph==='fin')return;if(document.hidden){if(!animFinie&&!pause)anime();else if(voixFinie)suite()}else{WALK.eveil();plan()}});

function ouvrir(v){V=visite(v);n=0;ph='intro';pause=tout=false;note='';part=1;
 $('vsel').innerHTML=V.R.map((c,r)=>`<optgroup label="${r+1}. ${c.t}">${V.E.map((e,i)=>e.r===r?`<option value="${i}">${i+1}. ${e.s[2]}</option>`:'').join('')}</optgroup>`).join('');
 dlg.showModal();document.body.style.overflow='hidden';$('vbig').hidden=true;fiche();plan()}
function fermer(){if(!V)return;V=null;clearTimeout(tm);cancelAnimationFrame(raf);snd.pause();ph='intro';telephone();document.body.style.overflow='';dlg.close();WALK.veille()}
const lance=i=>{pause=false;WALK.eveil();va(i)};
$('vx').onclick=fermer;dlg.addEventListener('cancel',e=>{e.preventDefault();if(!$('vbig').hidden)$('vbig').hidden=true;else fermer()});
$('vgo').onclick=()=>{if(ph==='intro')lance(gardee());else if(ph==='fin'){snd.pause();n=0;ph='intro';fiche();plan()}else bascule()};
$('vbk').onclick=()=>lance(ph==='fin'?n:n-1);$('vnx').onclick=()=>lance(n+1);$('vsel').onchange=e=>lance(+e.target.value);
$('vtout').onclick=()=>{tout=!tout;$('vtout').textContent=tout?'Me suivre':'Tout le parcours';plan()};
$('vmap').onclick=e=>{const g=e.target.closest('[data-e]');if(g&&(ph==='intro'||!tout))lance(+g.dataset.e)};
$('vtx').onclick=e=>{const b=e.target.closest('[data-e]');if(b)lance(+b.dataset.e)};
$('vph').onclick=()=>{$('vbig').innerHTML=$('vph').innerHTML;$('vbig').hidden=false};$('vbig').onclick=()=>{$('vbig').hidden=true};
new ResizeObserver(()=>{if(V)plan()}).observe($('vmap'));

/* carte d'entrée, sur la page de la ville */
function carte(v){const x=visite(v),d=document.createElement('section');d.className='virt';
 d.innerHTML=`<h2>${v.titreVisite||'Balade virtuelle'}</h2><p>Toute la ville depuis chez vous : ${x.E.length} arrêts, ${WALK.enKm(x.m)} virtuels, env. ${cinq(x.ecoute)} d’écoute.</p><button class="go">Partir en balade virtuelle</button>`;
 d.querySelector('button').onclick=()=>ouvrir(v);return d}
return {carte,ouvrir,fermer,visite}})();
