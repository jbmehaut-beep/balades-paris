/* Carte d'une ville : un numéro par balade, posé au point de départ ; toucher un numéro montre son circuit.
   L : [{i,t,w,gr,m,q}], m : distance et durée, G : [[clé, nom, couleur]], o.ville : {nom, carte} ; renvoie la fonction qui affiche la carte */
const CARTE=(el,L,G,o)=>{
 const col=Object.fromEntries(G.map(g=>[g[0],g[2]]));let gr=null,sel=null,circuit=false;
 L.forEach((b,n)=>{b.n=n+1;b.geo=WALK.depart(b.w);b.xy=WALK.surCarte(o.ville.carte,...b.geo);b.f=`p/${b.w.v||PT[b.w.st[Math.min(1,b.w.st.length-1)][2]]}.jpg`;
  b.d=b.w.bateau?'le port de la Bourdonnais, au pied de la tour Eiffel':b.w.st[0][3];b.k=`${b.m} · ${b.w.st.length} arrêts`});
 el.innerHTML='<div class="cch"></div><div id="cmap"></div><div id="csel" aria-live="polite"></div><div id="clis"></div>';
 const [ch,map,card,lis]=el.children,vus=()=>L.filter(b=>gr===null||b.gr===gr);
 function cadre(l,ar){const x=l.map(b=>b.xy[0]),y=l.map(b=>b.xy[1]);let x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y);
  const m=Math.max(46,(x1-x0)*.09);let w=Math.max(330,x1-x0+2*m),h=Math.max(330/ar,y1-y0+2*m);if(w/h<ar)w=h*ar;else h=w/ar;
  const k=Math.min(1,1310/w,820/h);w*=k;h*=k;
  return [Math.max(0,Math.min(1310-w,(x0+x1-w)/2)),Math.max(52,Math.min(872-h,(y0+y1-h)/2)),w,h]}
 /* écarte les numéros qui se chevauchent ; un trait les relie au vrai départ */
 function ecarte(l,d,v){const p=l.map((b,i)=>[b.xy[0]+i*.01,b.xy[1]-i*.01]);
  for(let t=0;t<300;t++){for(let i=0;i<p.length;i++){for(let j=0;j<i;j++){const x=p[i][0]-p[j][0],y=p[i][1]-p[j][1],n=Math.hypot(x,y)||.01;if(n<d){const q=(d-n)/2/n;p[i][0]+=x*q;p[i][1]+=y*q;p[j][0]-=x*q;p[j][1]-=y*q}}
   p[i][0]=Math.max(v[0]+d*.6,Math.min(v[0]+v[2]-d*.6,p[i][0]));p[i][1]=Math.max(v[1]+d*.6,Math.min(v[1]+v[3]-d*.6,p[i][1]))}}return p}
 /* met le bouton dans le coin qui cache le moins d'arrêts */
 function degage(){const b=map.querySelector('[data-ville]'),s=[...map.querySelectorAll('[data-s] circle')].map(c=>c.getBoundingClientRect());let m=1e9,c='';
  for(const k of ['','g','b','b g']){b.className=k;const r=b.getBoundingClientRect(),n=s.filter(a=>a.right>r.left&&a.left<r.right&&a.bottom>r.top&&a.top<r.bottom).length;if(n<m){m=n;c=k}}
  b.className=c}
 function plan(){const r=map.getBoundingClientRect();if(!r.width)return;
  if(circuit){map.innerHTML=WALK.circuit(L.find(b=>b.i===sel).w,r.width,r.height)+'<button data-ville aria-label="Revoir toutes les balades">← Toutes</button>';degage();return}
  const l=vus(),v=cadre(l,r.width/r.height),u=v[2]/r.width,P=ecarte(l,31*u,v);
  const g=l.map((b,i)=>{const [x,y]=P[i],[a,c]=b.xy,s=b.i===sel,R=(s?17:14)*u;return [s,`<g data-n="${b.i}" role="button" tabindex="0" aria-label="${b.n}. ${b.t}">${Math.hypot(x-a,y-c)>4*u?`<path d="M${a} ${c}L${x} ${y}" stroke="${col[b.gr]}" stroke-width="${2.5*u}"/><circle cx="${a}" cy="${c}" r="${4*u}" fill="${col[b.gr]}" stroke="#fff" stroke-width="${1.5*u}"/>`:''}<circle class="c" cx="${x}" cy="${y}" r="${R}" fill="${s?'#2a1026':col[b.gr]}" stroke="#fff" stroke-width="${(s?3.5:2)*u}"/><text x="${x}" y="${y}" dy=".36em" text-anchor="middle" fill="#fff" font-family="Figtree,sans-serif" font-weight="700" font-size="${(s?17:14.5)*u}">${b.n}</text></g>`]}).sort((a,b)=>a[0]-b[0]);
  map.innerHTML=`<svg viewBox="${v.map(n=>n.toFixed(1)).join(' ')}" role="group" aria-label="Carte de ${o.ville.nom}, départs des balades"><image href="m/${o.ville.carte}.jpg" width="1351" height="892"/>${g.map(x=>x[1]).join('')}</svg>`}
 function fiche(){const b=L.find(b=>b.i===sel);card.className=b?'':'vide';
  if(!b){card.innerHTML='<p>Touchez un numéro pour voir le circuit de la balade.</p>';return}
  o.photo?.(b.f);card.innerHTML=`<img data-f="${b.f}" src="${WALK.src(b.f)}" alt=""><div><h3>${b.n}. ${b.t}</h3><p>Départ : ${b.d}.</p><p class="dim">${b.q?b.q+' · ':''}${b.k}</p></div><div class="r"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${b.geo.map(n=>n.toFixed(5)).join(',')}&travelmode=transit">M’y rendre</a><button class="go" data-o="${b.i}">Démarrer</button></div>`}
 function tout(){ch.hidden=G.length<2;ch.innerHTML=[[null,'Toutes les balades']].concat(G).map((g,i)=>`<button data-g="${i}" aria-pressed="${g[0]===gr}">${g[2]?`<i style="background:${g[2]}"></i>`:''}${g[1]}</button>`).join('');
  lis.innerHTML=vus().map(b=>{const n=`<i style="background:${col[b.gr]}">${b.n}</i>`;return `<button class="bal${o.vignettes?' ph':''}" data-o="${b.i}">${o.vignettes?`<span><img loading="lazy" src="${b.f}" alt="">${n}</span>`:n}<span><b>${b.t}</b><small>${b.q?b.q+' · ':''}${b.k}</small><small>Départ : ${b.d}</small></span><span aria-hidden="true">→</span></button>`}).join('');plan();fiche()}
 const choix=e=>{const g=e.target.closest('[data-n]');if(g){sel=+g.dataset.n;circuit=true;plan();fiche()}
  else if(e.target.closest('[data-ville]')){circuit=false;plan()}else return;
  if(e.type==='keydown'||e.detail===0)map.querySelector(circuit?'[data-ville]':`[data-n="${sel}"]`)?.focus()};
 map.onclick=choix;map.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choix(e)}};
 ch.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=ch.scrollLeft;gr=+b.dataset.g?G[b.dataset.g-1][0]:null;if(gr!==null&&L.find(b=>b.i===sel)?.gr!==gr)sel=null;circuit=false;tout();ch.scrollLeft=x};
 el.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b)o.open(+b.dataset.o)});
 let lg=0;new ResizeObserver(()=>{const w=map.clientWidth;if(w&&w!==lg){lg=w;plan()}}).observe(map);
 return s=>{if(s!==undefined&&sel===null)sel=s;tout()}};
