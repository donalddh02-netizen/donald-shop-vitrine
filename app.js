const F=n=>n.toLocaleString('fr-FR').replace(/\u202f/g,' ')+' FCFA';
function card(p){
 const st=p.s<=0?'<span class="badge out">Rupture</span>':(p.s<=5?'<span class="badge low">Plus que '+p.s+'</span>':'<span class="badge">En stock</span>');
 return '<a class="card" href="/produit?id='+p.id+'"><div class="ph">'+st+'<img src="/'+p.img+'" alt="'+p.n+'" loading="lazy"></div><div class="bd"><span class="cat">'+p.c+'</span><h3>'+p.n+'</h3><div class="price">'+F(p.p)+(p.old?' <small style="text-decoration:line-through">'+F(p.old)+'</small>':'')+'</div></div></a>';
}
const grid=document.getElementById('grid');
if(grid&&!document.getElementById('chips')){const q=new URLSearchParams(location.search).get('c')||'all';grid.innerHTML=PRODUCTS.filter(p=>q==='all'||p.cat===q).slice(0,8).map(card).join('');}
const chips=document.getElementById('chips');
if(chips&&grid){
 let cur=new URLSearchParams(location.search).get('c')||'all';
 const drawChips=function(){chips.innerHTML=['all'].concat(CATS.map(c=>c.id)).map(function(id){return '<button class="chip '+(cur===id?'on':'')+'" data-c="'+id+'">'+(id==='all'?'Tout':CATS.find(c=>c.id===id).n)+'</button>';}).join('');chips.querySelectorAll('.chip').forEach(function(b){b.onclick=function(){cur=b.dataset.c;drawChips();render();};});};
 const render=function(){const term=(document.getElementById('q').value||'').toLowerCase();let list=PRODUCTS.filter(function(p){return (cur==='all'||p.cat===cur)&&(p.n+' '+p.c).toLowerCase().indexOf(term)>-1;});const s=document.getElementById('sort').value;if(s==='asc')list.sort(function(a,b){return a.p-b.p;});if(s==='desc')list.sort(function(a,b){return b.p-a.p;});grid.innerHTML=list.map(card).join('')||'<p class="empty">Aucun produit ne correspond.</p>';document.getElementById('count').textContent=list.length+' produit'+(list.length>1?'s':'');};
 drawChips();render();document.getElementById('q').oninput=render;document.getElementById('sort').onchange=render;
}
const pd=document.getElementById('pd');
if(pd){
 const id=new URLSearchParams(location.search).get('id');const p=PRODUCTS.find(x=>x.id===id)||PRODUCTS[0];
 document.getElementById('cr').textContent=p.n;
 const stock=p.s<=0?'<div class="stock out">Rupture de stock</div>':(p.s<=5?'<div class="stock">Plus que '+p.s+' en stock</div>':'<div class="stock">En stock · '+p.s+' disponibles</div>');
 const old=p.old?' <span style="font-size:15px;color:var(--muted);text-decoration:line-through;font-weight:500">'+F(p.old)+'</span>':'';
 const wa='https://wa.me/2290149662067?text='+encodeURIComponent('Bonjour Donald Shop, je souhaite commander : '+p.n+' ('+F(p.p)+').');
 pd.innerHTML='<div class="gal"><img src="/'+p.img+'" alt="'+p.n+'"></div><div><span class="cat" style="font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">'+p.c+'</span><h1>'+p.n+'</h1>'+stock+'<div class="p">'+F(p.p)+old+'</div><p class="desc">'+p.d+'</p><div class="qty"><button type="button" onclick="step(-1)">−</button><input id="qy" value="1" readonly><button type="button" onclick="step(1)">+</button></div><div class="pd-actions"><button class="btn btn-primary" id="addBtn">Ajouter au panier</button><a class="btn btn-wa" href="'+wa+'" target="_blank" rel="noopener">Commander sur WhatsApp</a></div><div class="reassure"><span>✓ Paiement à la livraison</span><span>✓ Livraison à Calavi sous 24 h</span><span>✓ Échange sous 48 h</span></div></div>';
 const btn=document.getElementById('addBtn');if(btn)btn.onclick=function(){add(p.id,+document.getElementById('qy').value);};
}
function step(d){const i=document.getElementById('qy');if(i)i.value=Math.max(1,Math.min(9,+i.value+d));}
const K='dshop_cart';
function getC(){try{return JSON.parse(localStorage.getItem(K)||'{}');}catch(e){return {};}}
function saveC(c){localStorage.setItem(K,JSON.stringify(c));paint();}
function add(id,n){const c=getC();c[id]=(c[id]||0)+(n||1);saveC(c);openCart();}
function openCart(){const d=document.getElementById('dr');if(d)d.classList.add('open');paint();}
function closeCart(){const d=document.getElementById('dr');if(d)d.classList.remove('open');}
function paint(){const c=getC();const el=document.getElementById('items');const cn=document.getElementById('cn');const tt=document.getElementById('tot');if(!el)return;const ids=Object.keys(c);let tot=0;if(cn)cn.textContent=ids.reduce(function(s,i){return s+c[i];},0);
 if(!ids.length){el.innerHTML='<p class="empty">Votre panier est vide.</p>';if(tt)tt.textContent='0 FCFA';return;}
 el.innerHTML=ids.map(function(i){const p=PRODUCTS.find(function(x){return x.id===i;});if(!p)return '';tot+=p.p*c[i];return '<div class="ci"><img src="/'+p.img+'" alt=""><div><div class="nm">'+p.n+'</div><div class="sm">'+c[i]+' × '+F(p.p)+'</div></div><button class="rm" data-rm="'+i+'">Retirer</button></div>';}).join('');
 el.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){rm(b.dataset.rm);};});
 if(tt)tt.textContent=F(tot);}
function rm(i){const c=getC();delete c[i];saveC(c);}
function checkout(){const c=getC();const ids=Object.keys(c);if(!ids.length)return;let t='Bonjour Donald Shop, je souhaite commander :\n';let tot=0;ids.forEach(function(i){const p=PRODUCTS.find(function(x){return x.id===i;});tot+=p.p*c[i];t+='• '+p.n+' × '+c[i]+' — '+F(p.p*c[i])+'\n';});t+='\nTotal : '+F(tot)+'\nLivraison : à confirmer selon la zone.\nMerci !';window.open('https://wa.me/2290149662067?text='+encodeURIComponent(t),'_blank');}
paint();
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');