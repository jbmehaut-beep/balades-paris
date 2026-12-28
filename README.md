# Guide touristique

Balades commentées, ville par ville : carte, photos, voix, et arrêts déclenchés par la position du téléphone.

JBM · Famars (59)

Les villes sont déclarées dans `villes.js`. Leurs balades, plans et photos sont dans `data.js` pour Paris, `valenciennes.js` pour Valenciennes et `famars.js` pour Famars.

Chaque ville a son adresse directe, `paris/`, `valenciennes/` ou `famars/`, à partager. Pour une nouvelle ville : copier `paris/index.html` dans un dossier au nom de son `id`, y changer les textes, et ajouter l'image d'aperçu `p/lien-<ville>.jpg` (1200 × 630), produite par `outils/lien.js`.

La balade virtuelle de chaque ville (`virtuelle.js`) enchaîne tous les arrêts de toutes ses balades. Son ordre, sa distance et ses durées sont calculés à partir des données : une nouvelle balade s'y ajoute seule. À Valenciennes, elle suit des quartiers fixés dans `villes.js` et de vraies rues : `rues-valenciennes.js`, produit par `outils/rues.py`.

Le plan de Famars est dessiné à partir des données OpenStreetMap par `outils/plan.py`.

Cartes © contributeurs OpenStreetMap (ODbL). Photos Wikimedia Commons, crédit sous chaque image. Voix Piper, corpus SIWIS (CC BY 4.0).
