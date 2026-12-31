(()=>{
const q=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const profiles={Instagram:"",Facebook:"",TikTok:"https://www.tiktok.com/@hicuscohoney"};
for(const [name,url] of Object.entries(profiles)){
 if(!url)continue;
 const a=document.createElement('a');a.textContent=name+' ↗';a.href=url;a.target='_blank';a.rel='noopener';q('#social').append(a)
}
const art=q('#art');all('[data-art]').forEach(b=>b.onclick=()=>{q('#art img').src=b.querySelector('img').src;art.showModal()});q('#art button').onclick=()=>art.close();
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 for(const el of all('.hero,.festive')){
 el.style.position='relative';const layer=document.createElement('div');layer.className='dust';layer.setAttribute('aria-hidden','true');
 for(let n=0;n<28;n++){const dot=document.createElement('i');dot.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*100+'%;width:'+((n%3)+1)+'px;aspect-ratio:1;animation-delay:-'+Math.random()*10+'s;animation-duration:'+(5+n%8)+'s';layer.append(dot)}el.prepend(layer)}
 for(const el of all('.hero,.product-visual')){
 el.onpointermove=e=>{if(e.pointerType!=='mouse')return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 el.style.setProperty('--x',x*100+'%');el.style.setProperty('--y',y*100+'%');
 if(el.matches('button'))el.style.transform='perspective(850px) rotateY('+((x-.5)*11)+'deg) rotateX('+((.5-y)*9)+'deg)';
 else q('.hero-photo').style.translate=((x-.5)*13)+'px '+((y-.5)*9)+'px'};
 el.onpointerleave=()=>{el.style.transform='';q('.hero-photo').style.translate=''}
 }
 for(const b of all('[data-add],[data-pack],#quick-add')) b.addEventListener('click',()=>{
 const target=q(innerWidth<601?'[data-mobile-count]':'.count'),r=b.getBoundingClientRect(),t=target.getBoundingClientRect();
 const drop=document.createElement('i');drop.style.cssText='position:fixed;z-index:90;pointer-events:none;width:16px;height:16px;border-radius:70% 40% 65% 50%;background:radial-gradient(at 30% 20%,#fff5a0,#df8a0a 65%);left:'+r.left+'px;top:'+r.top+'px';document.body.append(drop);
 drop.animate([{transform:'translate(0,0)'},{transform:'translate('+(t.left-r.left)*.4+'px,-90px) scale(1.4)',offset:.35},{transform:'translate('+(t.left-r.left)+'px,'+(t.top-r.top)+'px) scale(.5)'}],{duration:620,easing:'ease-in-out'}).onfinish=()=>{drop.remove();target.animate([{transform:'scale(1.5)'},{transform:'scale(1)'}],300)}
 });
}
const f=q('#opinion'),notice=q('#notice'),box=q('#opinions'),share=q('#share'),key='hch-reviews';
let live=false,local=[];
try{local=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function draw(items){box.replaceChildren();for(const row of items){const a=document.createElement('article'),s=document.createElement('strong'),p=document.createElement('p');s.textContent='★'.repeat(row.rating)+' · '+row.alias;p.textContent=row.review;a.append(s,p);box.append(a)}}
const stars=n=>all('.stars label').forEach((l,i)=>l.classList.toggle('lit',i<n));
all('.stars input').forEach(r=>r.onchange=()=>stars(r.value));
notice.textContent='Tu reseña se guarda en este navegador. Puedes enviárnosla por WhatsApp para solicitar su publicación.';draw(local);
if(location.protocol.startsWith('http'))fetch('./api/reviews').then(r=>r.ok?r.json():null).then(rows=>{if(Array.isArray(rows)){live=true;draw(rows);notice.textContent='Publicaremos tu nombre, valoración y comentario tras revisarlos.';f.querySelector('button').textContent='Enviar a revisión'}}).catch(()=>{});
f.onsubmit=async e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(f));d.alias=d.alias.trim();d.review=d.review.trim();d.rating=Number(d.rating);
 if(!d.alias||d.review.length<5){notice.textContent='Escribe un nombre y al menos cinco caracteres de comentario.';return}
 share.href='https://wa.me/51960776697?text='+encodeURIComponent('Autorizo publicar mi reseña como '+d.alias+' ('+d.rating+'/5)\n'+d.review);share.hidden=false;
 if(live){try{const r=await fetch('./api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(!r.ok)throw Error();notice.textContent='Gracias. Tu reseña está pendiente de revisión.';share.hidden=true}catch{notice.textContent='No se pudo enviar. Inténtalo de nuevo o usa WhatsApp.';return}}
 else{local.unshift(d);draw(local);try{localStorage.setItem(key,JSON.stringify(local));notice.textContent='Guardada en este navegador. Compártela por WhatsApp para solicitar su publicación.'}catch{notice.textContent='Solo visible durante esta sesión. Puedes compartirla por WhatsApp.'}}
 f.reset();stars(0)
}
})();

(()=>{
 const toggle=document.querySelector('#theme');
 function apply(mode){
   document.documentElement.dataset.theme=mode;
   const night=mode==='night';
   toggle.textContent=night?'☀':'☾';
   toggle.title=night?'Activar modo claro':'Activar modo oscuro';
   toggle.setAttribute('aria-pressed',String(night));
 }
 apply(document.documentElement.dataset.theme);
 toggle.onclick=()=>{
   preference=document.documentElement.dataset.theme==='night'?'day':'night';
   apply(preference);
   try{localStorage.setItem('hch-appearance',preference)}catch{}
 };
 systemNight.addEventListener?.('change',e=>{if(!preference)apply(e.matches?'night':'day')});
})();
