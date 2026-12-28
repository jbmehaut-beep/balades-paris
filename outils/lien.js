/* Images d'aperçu des liens partagés, 1200 × 630.
   node outils/lien.js <sortie.jpg> <titre> <sous-titre> <photo.jpg> [autres photos]
   ex. : node outils/lien.js p/lien-paris.jpg Paris "20 balades commentées" p/ndame.jpg */
const {chromium}=require('playwright'),fs=require('fs');
const [sortie,titre,texte,...photos]=process.argv.slice(2);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});
 await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gloock&family=Figtree:wght@400;600&display=swap"><style>
 body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:600px 600px;background:#4a1440;color:#fff;font:400 34px/1.3 Figtree,sans-serif}
 section{padding:0 50px;align-self:center}h1{font:400 ${titre.length>10?82:112}px/1.05 Gloock,serif;margin:0 0 22px}p{margin:0}small{display:block;margin-top:44px;font-size:22px;opacity:.75}
 div{display:grid;grid-template-rows:repeat(${photos.length},1fr);gap:6px;height:630px}img{width:100%;height:100%;object-fit:cover;object-position:50% 35%;min-height:0}</style>
 <section><h1></h1><p></p><small>Guide touristique · Photo Wikimedia Commons</small></section><div>${photos.map(f=>`<img src="data:image/jpeg;base64,${fs.readFileSync(f,'base64')}">`).join('')}</div>`,{waitUntil:'networkidle'});
 await p.evaluate(([t,s])=>{document.querySelector('h1').textContent=t;document.querySelector('p').textContent=s;return document.fonts.ready},[titre,texte]);await p.waitForTimeout(500);
 await p.screenshot({path:sortie,type:'jpeg',quality:82});await b.close()})();
