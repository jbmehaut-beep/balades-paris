/* Villes du guide. Pour en ajouter une : charger ses données avant ce fichier, puis l'inscrire ici.
   carte : clé du plan général dans MP, image m/<clé>.jpg ; groupe : quartier d'une balade, parmi quartiers */
const VILLES=[
 {id:'paris',nom:'Paris',texte:'Passages couverts, îles, tour Eiffel et Champs-Élysées.',photo:'p/ndame.jpg',carte:'P',balades:S,
  quartiers:[['o','Opéra et passages','#7a2a86'],['n','Notre-Dame et îles','#b3123f'],['e','Tour Eiffel','#1a5fa8'],['m','Champs, Étoile et Monceau','#23704a']],
  groupe:o=>o.i<6?'o':o.i<11?'n':o.i<13||o.i>16?'m':'e'},
 {id:'valenciennes',nom:'Valenciennes',texte:'L’Athènes du Nord : beffroi disparu, béguinage, remparts, casernes et prix de Rome.',photo:'p/v-hdv.jpg',carte:'V',balades:SV,
  quartiers:[['n','Place d’Armes','#7a2a86'],['v','Vieux-Valenciennes','#b3123f'],['s','Saint-Géry','#9a5a00'],['r','Remparts','#1a5fa8'],['p','Place Verte','#23704a'],['c','Casernes et Phénix','#0b6e78']],
  groupe:o=>o.gr}
];
{
const vue=document.getElementById('vue'),titre=document.getElementById('titre'),retour=document.getElementById('retour'),pages={};
const accueil=()=>{const d=document.createElement('div');d.className='villes';
 d.innerHTML='<p>Choisissez une ville, puis une balade commentée.</p>'+VILLES.map(v=>`<a class="ville" href="#${v.id}"><img src="${v.photo}" alt=""><div><h2>${v.nom}</h2><p>${v.texte}</p><small>${v.balades.length} balades</small></div></a>`).join('');return d};
const page=v=>{const d=document.createElement('div');d.className='cz';
 d.affiche=CARTE(d,v.balades.map(o=>({i:o.i,t:o.t,w:o.w2,m:WALK.mesure(o),gr:v.groupe(o)})),v.quartiers,{ville:v,vignettes:true,open:i=>WALK.open(v.balades.find(o=>o.i===i),navigator.geolocation?'gps':'pied')});
 d.children[2].after(VIRTUELLE.carte(v));return d};
/* l'adresse suit la ville, pour que le bouton retour et les liens partagés fonctionnent */
function route(){const v=VILLES.find(v=>'#'+v.id===location.hash),k=v?v.id:'';WALK.close();VIRTUELLE.fermer();
 const neuf=!pages[k],d=pages[k]??=v?page(v):accueil();vue.replaceChildren(d);if(neuf)d.affiche?.();
 titre.textContent=v?v.nom:'Guide touristique';document.title=v?`${v.nom} · Guide touristique`:'Guide touristique';retour.hidden=!v;scrollTo(0,0)}
addEventListener('hashchange',route);route();
}
