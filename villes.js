/* Visite virtuelle de Valenciennes : un chapitre par quartier, au départ de la place d'Armes, chacun avec son fil historique.
   intro est lue à l'entrée du quartier (voix : son(['Quartier', intro])) ; st : titres des arrêts, dans l'ordre.
   Certains commentaires renvoient à un arrêt déjà vu : relire leurs textes avant de changer cet ordre. */
Object.assign(MP,{VT:[50.35699,3.5235,15.7]});
const QUARTIERS_VALENCIENNES=[
 {t:"Place d’Armes, le cœur de la ville",col:'#7a2a86',intro:"Nous commençons au cœur de la ville, sur la place d’Armes. Un marché, un duel, un beffroi, un incendie : tout est passé par ici.",
  st:["La place aux mille vies", "Un duel devant le duc", "Le géant qui a deux cents ans", "L’aiguille aux deux mille mots", "La façade qui a survécu", "Le couple de pierre", "Le Minotaure et le tonneau d’or"]},
 {t:"Autour de la basilique, une histoire de fils",col:'#b3123f',intro:"Deuxième quartier, autour de la basilique. C’est une histoire de fils : celui des dentellières, et celui de la Vierge, en l’an 1008.",
  st:["La maison qui a déménagé", "Le secret des caves", "Le petit Carpeaux", "Le fil de l’an 1008", "La géante fragile", "Les onze Ursulines", "Silence, on tourne la page", "Le fils du prévôt"]},
 {t:"Béguinage et Rhônelle, l’eau et les murs",col:'#23704a',intro:"Troisième quartier, le béguinage et la Rhônelle. Nous retournons au Moyen Âge, puis nous suivons la rivière jusqu’au jardin né à la place des remparts.",
  st:["La béguine et son livre", "La rivière cachée", "Le dos d’âne", "Le vol du Joueur de billes", "Le jardin des cygnes", "Le stade et le train fantômes", "Les billets du jardin"]},
 {t:"Rue de Famars, la route des Romains",col:'#9a5a00',intro:"Quatrième quartier, la rue de Famars. Nous partons du temple romain qui lui a donné son nom, et nous la remontons vers le centre.",
  st:["La rue du dieu Mars", "Un petit air de Flandre", "Les douceurs de la ville", "L’auberge et le joueur de flûte", "Une façade qui se lit par étages", "Une maison de l’Escaut"]},
 {t:"De Notre-Dame au Neuf-Bourg, dentelle et métiers à tisser",col:'#1a5fa8',intro:"Cinquième quartier, de Notre-Dame au Neuf-Bourg. Voici la ville des prévôts, des dentellières et des tisserands. Un certain Watteau y est né.",
  st:["Il ne reste qu’un nom", "Des fils de lin", "La doyenne de brique", "La porte Pissotte", "La rue qui se resserre", "Le beffroi de remplacement", "La maison du tisserand", "Watteau, l’enfant du quartier"]},
 {t:"Rue Ferrand, la foi et les livres",col:'#7a2a86',intro:"Sixième quartier, la rue Ferrand. Au seizième siècle, la ville se déchire pour sa foi. Les Jésuites arrivent ensuite, et ils aiment les livres.",
  st:["Les deux mal brûlés", "La jeune fille et le pigeon", "Le plus vieux poème français"]},
 {t:"La citadelle, une ville assiégée",col:'#b3123f',intro:"Septième quartier, la citadelle. Après la révolte viennent les sièges. Nous finirons sur le boulevard, là où les murs sont tombés.",
  st:["L’eau comme une arme", "Une citadelle contre sa ville", "Le fleuve aux dix ponts", "Neuf heures du matin", "Un ours sur le rempart"]},
 {t:"De Carpeaux à la gare, l’art et le charbon",col:'#23704a',intro:"Huitième quartier, de la place Carpeaux à la gare. Les remparts ont disparu. Voici le temps des sculpteurs, du charbon et des trains.",
  st:["Le prince et le chien Néro", "Carpeaux réfléchit", "L’Athènes du Nord", "Le mineur et le chevalet", "Le grand magasin endormi", "Ugolin attend son train"]},
 {t:"Les casernes et le Phénix, des lieux qui changent de vie",col:'#0b6e78',intro:"Neuvième quartier, celui des casernes. Des moines, des soldats et des pauvres y ont vécu. Leurs murs ont trouvé d’autres métiers.",
  st:["La caserne au bout des Carmes", "La porcelaine au charbon", "Un palais payé par la bière", "La porte des francs-maçons", "Silence dans les rangs", "Des lions chez l’épicier", "L’oiseau rouge"]},
 {t:"De Froissart à la place Verte, la ville en guerre",col:'#9a5a00',intro:"Dixième quartier, la place Verte et ses abords. De Froissart, qui raconta la guerre de Cent Ans, jusqu’aux bombes de 1793.",
  st:["Le reporter du Moyen Âge", "La rescapée de la rue de Mons", "La banque des pauvres", "Quarante-trois jours de bombes"]},
 {t:"Le musée et ses boulevards, l’Athènes du Nord",col:'#1a5fa8',intro:"Dernier quartier, le musée et ses boulevards. Après les guerres, Valenciennes fête ses Incas, ses peintres et ses prix de Rome.",
  st:["Les Incas du Hainaut", "Le kiosque au chocolat", "Le château d’eau en costume", "Le musée des évadés", "Le saint qui porte chance", "Les caves du lycée", "Rock au bord du parc", "Le jardin des lauréats"]}
];
/* Villes du guide. Pour en ajouter une : charger ses données avant ce fichier, puis l'inscrire ici.
   carte : clé du plan général dans MP, image m/<clé>.jpg ; groupe : quartier d'une balade, parmi quartiers ;
   visite, titreVisite et carteVisite, facultatifs : chapitres, titre et plan général de la visite virtuelle, qui enchaîne sinon les balades */
const VILLES=[
 {id:'paris',nom:'Paris',texte:'Passages couverts, îles, tour Eiffel et Champs-Élysées.',photo:'p/ndame.jpg',carte:'P',balades:S,
  quartiers:[['o','Opéra et passages','#7a2a86'],['n','Notre-Dame et îles','#b3123f'],['e','Tour Eiffel','#1a5fa8'],['m','Champs, Étoile et Monceau','#23704a']],
  groupe:o=>o.i<6?'o':o.i<11?'n':o.i<13||o.i>16?'m':'e'},
 {id:'valenciennes',nom:'Valenciennes',texte:'L’Athènes du Nord : beffroi disparu, béguinage, remparts, casernes et prix de Rome.',photo:'p/v-hdv.jpg',carte:'V',balades:SV,
  quartiers:[['n','Place d’Armes','#7a2a86'],['v','Vieux-Valenciennes','#b3123f'],['s','Saint-Géry','#9a5a00'],['r','Remparts','#1a5fa8'],['p','Place Verte','#23704a'],['c','Casernes et Phénix','#0b6e78']],
  groupe:o=>o.gr,titreVisite:'Valenciennes, quartier par quartier',visite:QUARTIERS_VALENCIENNES,carteVisite:'VT'},
 {id:'famars',nom:'Famars',texte:'Le village des Sarrasins : une ville romaine, un trésor et quelques légendes.',photo:'p/f-chateau.jpg',carte:'FA',balades:SF,
  quartiers:[['f','Le village','#9a5a00']],groupe:o=>o.gr}
];
{
const vue=document.getElementById('vue'),titre=document.getElementById('titre'),retour=document.getElementById('retour'),pages={};
const accueil=()=>{const d=document.createElement('div');d.className='villes';
 d.innerHTML='<p>Choisissez une ville, puis une balade commentée.</p>'+VILLES.map(v=>`<a class="ville" href="#${v.id}"><img src="${v.photo}" alt=""><div><h2>${v.nom}</h2><p>${v.texte}</p><small>${v.balades.length} balade${v.balades.length>1?'s':''}</small></div></a>`).join('');return d};
const page=v=>{const d=document.createElement('div');d.className='cz';
 d.affiche=CARTE(d,v.balades.map(o=>({i:o.i,t:o.t,w:o.w2,m:WALK.mesure(o),gr:v.groupe(o)})),v.quartiers,{ville:v,vignettes:true,open:i=>WALK.open(v.balades.find(o=>o.i===i),navigator.geolocation?'gps':'pied')});
 d.children[2].after(VIRTUELLE.carte(v));return d};
/* adresse directe d'une ville : <ville>/ (page paris/index.html, etc.), qui porte la vignette affichée par les messageries */
const envoi=document.createElement('button');envoi.id='envoi';titre.after(envoi);
const dePage=()=>location.pathname.match(/([^/]+)\/(?:index\.html)?$/)?.[1];
const actuelle=()=>VILLES.find(v=>v.id===(location.hash.slice(1)||dePage()));
envoi.onclick=async()=>{const v=actuelle(),url=new URL(v.id+'/',document.baseURI).href;
 if(navigator.share)return navigator.share({title:`${v.nom} · Guide touristique`,url}).catch(()=>{});
 try{await navigator.clipboard.writeText(url);envoi.textContent='Lien copié';setTimeout(()=>envoi.textContent='Partager',2500)}catch{prompt('Adresse de cette ville :',url)}};
/* l'adresse suit la ville, pour que le bouton retour et les liens partagés fonctionnent */
function route(){const v=actuelle(),k=v?v.id:'';WALK.close();VIRTUELLE.fermer();
 const neuf=!pages[k],d=pages[k]??=v?page(v):accueil();vue.replaceChildren(d);if(neuf)d.affiche?.();
 titre.textContent=v?v.nom:'Guide touristique';document.title=v?`${v.nom} · Guide touristique`:'Guide touristique';retour.hidden=envoi.hidden=!v;envoi.textContent='Partager';scrollTo(0,0)}
addEventListener('hashchange',route);route();
}
