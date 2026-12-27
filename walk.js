/* Balade commentée : carte, position (GPS, simulée ou à la main), arrêts annoncés par la voix */
const WALK=(()=>{
const $=i=>document.getElementById(i),K=256*2**17*.9,snd=new Audio(),mem={};
const src=f=>typeof PK!=='undefined'?PK.src(f):mem[f]||f;
async function load(f){if(typeof PK!=='undefined')return PK.get(f);if(mem[f])return;try{const r=await fetch(f);if(r.ok)mem[f]=URL.createObjectURL(await r.blob())}catch{}}
/* pixels de la carte -> latitude, longitude, et retour */
const my=la=>Math.log(Math.tan(Math.PI/4+la*Math.PI/360));
const sc=c=>256*2**MP[c][2]*.9;
const toPx=(c,la,lo)=>[675.5+(lo-MP[c][1])/360*sc(c),446-(my(la)-my(MP[c][0]))/(2*Math.PI)*sc(c)];
/* distance réelle entre le téléphone et l'arrêt */
const toGeo=(c,x,y)=>[Math.atan(Math.sinh(my(MP[c][0])-(y-446)*2*Math.PI/sc(c)))*180/Math.PI,MP[c][1]+(x-675.5)/sc(c)*360];
const loin=c=>{const [a,b]=toGeo(w.c,w.st[k][0],w.st[k][1]),r=Math.PI/180,h=Math.sin((c.latitude-a)*r/2)**2+Math.cos(a*r)*Math.cos(c.latitude*r)*Math.sin((c.longitude-b)*r/2)**2,m=12742e3*Math.asin(Math.sqrt(h));return m<1000?Math.round(m)+' m':m<10000?(m/1000).toFixed(1).replace('.',',')+' km':Math.round(m/1000)+' km'};
const mpp=c=>40075016*Math.cos(MP[c][0]*Math.PI/180)/sc(c);
const box=(pts,pad,ar)=>{const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]);let a=Math.min(...x)-pad,b=Math.min(...y)-pad,w=Math.max(...x)+pad-a,h=Math.max(...y)+pad-b;
 if(w/h<ar){const n=h*ar;a-=(n-w)/2;w=n}else{const n=w/ar;b-=(n-h)/2;h=n}
 const k=Math.min(1,1351/w,892/h);if(k<1){a+=w*(1-k)/2;b+=h*(1-k)/2;w*=k;h*=k}
 a=Math.max(0,Math.min(1351-w,a));b=Math.max(0,Math.min(892-h,b));return [a,b,w,h]};
const all=w=>w.p.concat(w.st.map(s=>[s[0],s[1]]));
function svg(w,vb,at,done){const u=vb[2]/(innerWidth<700?390:640),r=13*u;
 return `<svg viewBox="${vb.map(n=>n.toFixed(1)).join(' ')}" role="img" aria-label="Plan de la balade"><image href="${src(`m/${w.c}.jpg`)}" width="1351" height="892"/><polyline points="${w.p.map(p=>p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="${9*u}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${w.p.map(p=>p.join()).join(' ')}" fill="none" stroke="#b3123f" stroke-width="${5*u}" stroke-linejoin="round" stroke-linecap="round"/>${w.st.map((s,i)=>`<g data-s="${i}" style="cursor:pointer"><circle cx="${s[0]}" cy="${s[1]}" r="${i===at?r*1.35:r}" fill="${i<done?'#8a6a80':i===at?'#b3123f':'#4a1440'}" stroke="#fff" stroke-width="${2.5*u}"/><text x="${s[0]}" y="${s[1]}" dy=".36em" text-anchor="middle" fill="#fff" font-family="Figtree,sans-serif" font-weight="700" font-size="${(i===at?17:14)*u}">${i+1}</text></g>`).join('')}<circle class="wdot" r="${8*u}" fill="#1a73e8" stroke="#fff" stroke-width="${3.5*u}" cx="-99" cy="-99"/></svg>`}
/* cadre de L sur H pixels qui montre tous les points q : rien n'est coupé, quitte à dépasser un peu du plan */
function entier(q,L,H){const m=24,lim=[0,1].map(i=>[Math.min(...q.map(p=>p[i])),Math.max(...q.map(p=>p[i]))]),T=[L,H];
 const e=Math.max(...lim.map(([a,b],i)=>Math.max((b-a)/(T[i]-2*m),(b-a+92)/T[i])));
 const o=lim.map(([a,b],i)=>{const t=T[i]*e,n=[1351,892][i]-t,c=Math.max(Math.min(0,n),Math.min(Math.max(0,n),(a+b-t)/2));return Math.max(b+m*e-t,Math.min(a-m*e,c))});
 return [...o,L*e,H*e]}
const circuit=(w,L,H)=>svg(w,entier(all(w),L,H),-1,0);
const card=o=>o.w2?`<div class="mapcard">${svg(o.w2,box(all(o.w2),46,1.25),-1,0)}<button class="go" data-w="${o.i}">Démarrer la balade guidée, ${o.w2.st.length} arrêts</button><small class="dim">Fond de carte © contributeurs OpenStreetMap, ODbL</small></div>`:'';

let o,w,k,ph,mode='pied',pos,tm=null,run=0,watch=null,full=false,paused=false;
const g=()=>o.g.find(x=>x[0]===w.st[k][2]);
function voice(list,end){const me=++run;let i=0;const nx=async()=>{if(me!==run)return;if(i>=list.length)return end&&end();const f=son(list[i++]);if(src(f)===f){await load(f);if(me!==run)return}snd.src=src(f);snd.play().catch(e=>{if(me!==run||e.name==='AbortError')return;msg('Le son n’a pas démarré. Touchez « Réécouter ».')})};snd.onended=nx;nx()}
function quiet(){run++;snd.pause()}
/* écran gardé allumé tant que la balade est ouverte : verrouillé, le téléphone coupe le GPS.
   Le navigateur relâche le verrou quand la page passe à l'arrière-plan, on le redemande au retour. */
let ecran=null,demande=false;
async function eveil(){if(demande||ecran||document.hidden||!document.querySelector('dialog[open]')||!navigator.wakeLock)return;demande=true;
 try{const v=await navigator.wakeLock.request('screen');if(document.querySelector('dialog[open]')){ecran=v;v.addEventListener('release',()=>{if(ecran===v)ecran=null})}else v.release()}catch{}demande=false}
function veille(){const v=ecran;ecran=null;v?.release().catch(()=>{})}
document.addEventListener('visibilitychange',eveil);
/* tracé jusqu'à l'arrêt suivant */
const D2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function route(a,b){const s=[];for(let i=1;i<w.p.length;i++){const n=Math.max(1,Math.ceil(D2(w.p[i-1],w.p[i])/3));for(let j=0;j<n;j++)s.push([0,1].map(q=>w.p[i-1][q]+(w.p[i][q]-w.p[i-1][q])*j/n))}s.push(w.p.at(-1));
 const from=w.at||0;let t=-1;for(let i=from;i<s.length;i++)if(D2(s[i],b)<14){t=i;while(t+1<s.length&&D2(s[t+1],b)<D2(s[t],b))t++;break}
 if(t<0){let m=1e9;for(let i=from;i<s.length;i++){const d=D2(s[i],b);if(d<m){m=d;t=i}}}
 w.at=t;return [a,...s.slice(from,t+1),b]}
function mapv(){const vb=full?box(all(w),40,ar()):box([pos||w.st[k],w.st[k]],130*(w.bateau?.9:1),ar());$('wmap').innerHTML=svg(w,vb,k,ph==='fin'?99:k);dot()}
const ar=()=>{const r=$('wmap').getBoundingClientRect();return r.width&&r.height?r.width/r.height:1.2};
function dot(){const d=$('wmap').querySelector('.wdot');if(d&&pos){d.setAttribute('cx',pos[0]);d.setAttribute('cy',pos[1])}}
const metres=()=>Math.round(D2(pos,w.st[k])*mpp(w.c));
let note='';
function msg(m){note=m;const e=$('wnote');if(e)e.textContent=m}
function text(){const s=w.st[k],c=g(),stop=ph==='stop',fin=ph==='fin',p=PH[PT[s[2]]],f=p&&`p/${PT[s[2]]}.jpg`;
 $('wt').textContent=fin?'Terminé':`${k+1} sur ${w.st.length}`;
 $('wcue').className=stop?'here':'';
 $('wcue').innerHTML=fin?'<b>Balade terminée</b> Vous pouvez reprendre votre route.':`<b>${stop?'Arrêtez-vous ici :':'Allez jusqu’à :'}</b> ${s[3]}.<small id="wnote"></small>`;
 if(!fin)msg(mode==='sim'?'':mode==='pied'?(stop?'':'Touchez « J’y suis » en arrivant.'):note);
 $('wscr').classList.toggle('noph',!p);$('wph').innerHTML=p?`<img data-f="${f}" class="${p[2]>p[3]*1.15?'pay':''}" src="${src(f)}" alt="${p[0]}">`:'';
 $('wh').innerHTML=`<h2>${s[2]}</h2><span>Texte plus bas ↓</span>`;
 const v=w.rue&&w.rue[s[2]],vue=v?`<p><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${v[0]},${v[1]}&heading=${v[2]}">Voir la façade dans Street View</a></p>`:'';
 $('wtx').innerHTML=`<p>${c[1]}</p>${vue}${p?`<p class="dim">Photo : ${p[0]}. <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p[1])}">Crédit</a></p>`:''}<p class="dim">Carte © contributeurs OpenStreetMap</p>`;
 $('wgo').textContent=fin?'Recommencer':mode==='sim'?(paused?'Reprendre':'Pause'):stop?(k+1<w.st.length?'Arrêt suivant':'Terminer'):'J’y suis';
 $('wre').disabled=fin;$('wbk').disabled=!k&&!fin}
function draw(){mapv();text()}
function toward(){ph='walk';paused=false;clearInterval(tm);const s=w.st[k],a=pos||w.p[0];if(!pos&&mode!=='gps')pos=a.slice();draw();$('wmid').scrollTop=0;
 for(const f of [son(cue(w.st[Math.min(k+1,w.st.length-1)])),son(g()),PT[s[2]]&&`p/${PT[s[2]]}.jpg`])if(f)load(f);
 voice([cue(s)],()=>{if(mode==='sim')glide(route(a,s))});if(mode==='gps')near()}
function glide(r){let L=0;for(let i=1;i<r.length;i++)L+=D2(r[i-1],r[i]);const T=Math.max(1800,Math.min(7000,L*22)),st=60;let e=0;clearInterval(tm);
 tm=setInterval(()=>{if(paused)return;e+=st;let d=L*Math.min(1,e/T),i=1;while(i<r.length-1&&d>D2(r[i-1],r[i]))d-=D2(r[i-1],r[i++]);const n=D2(r[i-1],r[i])||1,q=Math.min(1,d/n);pos=[0,1].map(z=>r[i-1][z]+(r[i][z]-r[i-1][z])*q);dot();if(e>=T){clearInterval(tm);arrive()}},st)}
function arrive(){if(ph==='stop')return;ph='stop';clearInterval(tm);if(mode!=='gps')pos=[w.st[k][0],w.st[k][1]];try{navigator.vibrate?.([200,100,200])}catch{}draw();$('wmid').scrollTop=0;
 voice([ICI,g()],()=>{if(mode==='sim')tm=setTimeout(()=>{if(!paused)next()},1400);else if(mode==='gps')next()})}
function next(){clearInterval(tm);if(k+1<w.st.length){k++;toward()}else{ph='fin';draw();voice([FIN])}}
function near(){if(mode!=='gps'||ph!=='walk'||!w.fix)return;const m=metres();msg(`GPS actif : arrêt à ${m} m`);if(m<=(w.bateau?140:30))arrive()}
function setMode(m){mode=m;$('wmode').value=m;if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null}w.fix=false;
 if(m==='gps'){pos=null;msg('Recherche de votre position…');watch=navigator.geolocation.watchPosition(p=>{const q=toPx(w.c,p.coords.latitude,p.coords.longitude);if(q[0]<0||q[1]<0||q[0]>1351||q[1]>892){w.fix=false;if(pos){pos=null;mapv()}msg(`GPS actif : vous êtes à ${loin(p.coords)} de cet arrêt, hors de la carte.`);return}pos=q;w.fix=true;if(ph==='walk'){mapv();near()}else dot()},e=>{msg(e.code===1?'Localisation refusée dans les réglages du téléphone.':'Position introuvable pour le moment.')},{enableHighAccuracy:true,maximumAge:3000,timeout:20000})}}
function open(x,m){o=x;w=x.w2;k=0;w.at=0;pos=null;full=false;$('wfull').textContent='Tout le trajet';$('wbig').hidden=true;$('wdlg').showModal();eveil();document.body.style.overflow='hidden';w.st.forEach(s=>PT[s[2]]&&load(`p/${PT[s[2]]}.jpg`));o.g.forEach(c=>load(son(c)));w.st.forEach(s=>load(son(cue(s))));load(son(ICI));load(son(FIN));setMode(m);toward()}
function close(){quiet();clearInterval(tm);if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null}document.body.style.overflow='';$('wdlg').close();veille()}
$('wdlg').addEventListener('click',eveil);$('wx').onclick=close;$('wdlg').addEventListener('cancel',e=>{e.preventDefault();close()});
$('wgo').onclick=()=>{if(ph==='fin'){k=0;w.at=0;pos=null;toward()}else if(mode==='sim'){paused=!paused;if(paused)snd.pause();else if(snd.src&&!snd.ended)snd.play().catch(()=>{});else if(ph==='stop')next();text()}else if(ph==='walk')arrive();else next()};
$('wre').onclick=()=>{paused=false;clearInterval(tm);if(ph==='stop'){ph='walk';arrive()}else toward()};
$('wbk').onclick=()=>{if(ph!=='fin')k=Math.max(0,k-1);w.at=0;if(mode!=='gps')pos=[w.st[Math.max(0,k-1)][0],w.st[Math.max(0,k-1)][1]];toward()};
$('wfull').onclick=()=>{full=!full;$('wfull').textContent=full?'Me suivre':'Tout le trajet';mapv()};
$('wmode').onchange=e=>{setMode(e.target.value);if(ph==='walk')toward();else{if(mode!=='gps')pos=[w.st[k][0],w.st[k][1]];draw()}};
$('wph').onclick=()=>{$('wbig').innerHTML=$('wph').innerHTML;$('wbig').hidden=false};$('wbig').onclick=()=>{$('wbig').hidden=true};
$('wmap').onclick=e=>{const s=e.target.closest('[data-s]');if(s){k=+s.dataset.s;w.at=0;toward()}};
/* point de départ d'une balade : latitude, longitude ; et l'inverse sur la carte d'une ville */
 const depart=w=>toGeo(w.c,...(w.bateau?w.p[0]:w.st[0]));
 /* distance et durée estimée d'une balade, en toutes lettres.
    Distance : le tracé, plus les arrêts situés après sa fin (à vol d'oiseau, majorés de 25 % pour les détours).
    Durée : marche à 4 km/h, commentaires (la voix dit 14,2 caractères par seconde) et une minute par arrêt pour regarder.
    En bateau, seule la distance est donnée : la durée dépend de la croisière. */
 function longueur(w){const long=l=>l.slice(1).reduce((s,b,i)=>s+D2(l[i],b),0);
  const ecart=s=>Math.min(...w.p.slice(1).map((b,i)=>{const a=w.p[i],x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((s[0]-a[0])*x+(s[1]-a[1])*y)/(x*x+y*y||1)));return D2([a[0]+t*x,a[1]+t*y],s)}));
  const hors=w.st.filter(s=>ecart(s)*mpp(w.c)>100),m=long(w.p)+1.25*long([w.p.at(-1),...hors]);return m*mpp(w.c)}
 const enKm=m=>m<975?Math.max(50,Math.round(m/50)*50)+' m':(Math.round(m/100)/10+'').replace('.',',')+' km';
 const enH=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?' '+String(n%60).padStart(2,'0'):'');
 const lecture=(g,s)=>(g.find(x=>x[0]===s[2])?.[1].length||0)/14.2;
 function mesure({w2:w,g}){const m=longueur(w),d=enKm(m);
  if(w.bateau)return d+' en bateau';
  const lu=w.st.reduce((s,a)=>s+lecture(g,a),0),n=Math.max(5,Math.round((m/4000*60+lu/60+w.st.length)/5)*5);
  return `${d} · env. ${enH(n)}`}
 return {card,circuit,entier,box,longueur,lecture,enKm,enH,mesure,open,close,load,src,depart,surCarte:toPx,surSol:toGeo,eveil,veille}})();
