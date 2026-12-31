"use strict";
(() => {
  // Los precios y estados de disponibilidad se conservan del sitio original.
  const PRODUCTS = Object.freeze({
    "250": {name:"Miel de 250 g", size:"250 g", price:10, image:"img/miel-250.webp", description:"Un pequeño regalo o tu primera prueba."},
    "500": {name:"Miel de 500 g", size:"500 g", price:18, image:"img/miel-500.webp", description:"El compañero para tus desayunos de cada día."},
    "1000": {name:"Miel de 1 kg", size:"1 kg", price:35, image:"img/miel-1kg.webp", description:"Por cada kilo, 50 g gratis. Cada tres frascos de 1 kg cuestan S/ 100."},
  });
  const PHONE = "51960776697";
  const STORAGE = "hi-cusco-honey-cart-v2";
  const MAX = 99;
  const money = n => "S/ " + n.toFixed(2);
  const amount = n => Math.min(MAX, Math.max(1, Math.floor(Number(n) || 1)));
  const readCart = raw => {
    try {
      const parsed = JSON.parse(raw || "{}"), clean = {};
      if (!parsed || typeof parsed !== "object") return clean;
      for (const id of Object.keys(PRODUCTS)) if (Number.isInteger(parsed[id]) && parsed[id] > 0) clean[id] = Math.min(MAX, parsed[id]);
      return clean;
    } catch (_) { return {}; }
  };
  const lines = state => Object.entries(PRODUCTS).filter(([id]) => state[id] > 0).map(([id,p]) => ({id,...p,quantity:state[id],total:p.price*state[id]-(id==="1000"?5*Math.floor(state[id]/3):0)}));
  const totals = state => lines(state).reduce((a,p) => ({count:a.count+p.quantity,subtotal:a.subtotal+p.total}), {count:0,subtotal:0});
  const orderURL = state => {
    const selected = lines(state);
    if (!selected.length) return "";
    const message = ["¡Hola, Hi! Cusco Honey! Quisiera hacer el siguiente pedido:","",
      ...(state["1000"]?["Regalos de 50 g: "+state["1000"],"Tríos a S/ 100: "+Math.floor(state["1000"]/3)]:[]), ...selected.map(p => "• "+p.quantity+" × "+p.name+" — "+money(p.total)),
      "", "Subtotal: "+money(totals(state).subtotal), "", "¿Me pueden confirmar disponibilidad y el costo de entrega?"].join("\n");
    return "https://wa.me/"+PHONE+"?text="+encodeURIComponent(message);
  };
  // Exponer únicamente funciones puras en Node para verificaciones reproducibles.
  if (typeof module !== "undefined" && module.exports) {module.exports={PRODUCTS,amount,readCart,lines,totals,orderURL};return;}
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const storageRead = () => {try{return localStorage.getItem(STORAGE)}catch(_){return null}};
  let cart = readCart(storageRead()), quickID = "500", quickQty = 1, toastTimer, lastFocus;
  const cartDialog = $("#cart-dialog"), quickDialog = $("#quick-dialog");
  const cartItems = $("#cart-items"), checkout = $("#checkout");
  const toast = $(".toast");
  function showToast(message){
    clearTimeout(toastTimer);
    toast.textContent = message;toast.classList.add("visible");
    toastTimer=setTimeout(()=>toast.classList.remove("visible"),2200);
  }
  function modalOpen(dialog){
    if (dialog.open) return;
    lastFocus = document.activeElement;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open","");
    document.body.classList.add("modal-open");
  }
  function modalClose(dialog){
    if (!dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else {dialog.removeAttribute("open"); onClose();}
  }
  function onClose(){
    if (!document.querySelector("dialog[open]")) document.body.classList.remove("modal-open");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({preventScroll:true});
  }
  for (const dialog of [cartDialog,quickDialog]){
    dialog.addEventListener("close",onClose);
    dialog.addEventListener("click",e=>{if(e.target===dialog){const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modalClose(dialog);}});
    $$("[data-close]",dialog).forEach(btn=>btn.addEventListener("click",()=>modalClose(dialog)));
  }
  function storeCart(){
    try {localStorage.setItem(STORAGE,JSON.stringify(cart));}catch(_){}
    renderCart();
  }
  function renderCart(){
    const summary=totals(cart);
    $$("[data-count],[data-mobile-count]").forEach(el=>el.textContent=summary.count);
    $("#cart-total").textContent=money(summary.subtotal);
    const focus = document.activeElement;
    const focusID = focus?.dataset?.cartId, focusStep = focus?.dataset?.cartStep, focusRemove = focus?.dataset?.remove;
    cartItems.replaceChildren();
    if(!summary.count){
      const empty=document.createElement("div");
      empty.className="empty-cart";empty.innerHTML="<strong>Tu pedido empieza aquí.</strong><p>Elige una de nuestras mieles y añádela al carrito.</p>";
      cartItems.appendChild(empty);
    } else for(const product of lines(cart)){
      const article=document.createElement("article");article.className="cart-row";
      article.innerHTML='<img class="cart-row-img" src="'+product.image+'" alt="'+product.name+'"><div><h3>'+product.name+'</h3><p>'+money(product.price)+' / unidad</p><div class="stepper"><button type="button" data-cart-id="'+product.id+'" data-cart-step="-1" aria-label="Reducir '+product.size+'" '+(product.quantity<=1?'disabled':'')+'>−</button><output>'+product.quantity+'</output><button type="button" data-cart-id="'+product.id+'" data-cart-step="1" aria-label="Aumentar '+product.size+'" '+(product.quantity>=MAX?'disabled':'')+'>+</button></div></div><div class="cart-row-right"><strong>'+money(product.total)+'</strong><button type="button" class="remove" data-remove="'+product.id+'" aria-label="Eliminar '+product.name+'">Eliminar</button></div>';
      if(product.id==="1000") $(".cart-row p",article).textContent=product.quantity+" × 50 g gratis"+(product.quantity>=3?" · Descuento S/ "+5*Math.floor(product.quantity/3):"");
      cartItems.appendChild(article);
    }
    if(summary.count){
      checkout.href=orderURL(cart);checkout.removeAttribute("aria-disabled");checkout.removeAttribute("tabindex");
    }else{
      checkout.removeAttribute("href");checkout.setAttribute("aria-disabled","true");checkout.setAttribute("tabindex","-1");
    }
    if(focusID && focusStep) {
      const next=$('[data-cart-id="'+focusID+'"][data-cart-step="'+focusStep+'"]',cartItems);
      if(next&&!next.disabled)next.focus({preventScroll:true});
      else if(next) $('[data-cart-id="'+focusID+'"]:not(:disabled)',cartItems)?.focus({preventScroll:true});
    } else if(focusRemove && cartDialog.open) ($("[data-remove]",cartItems)||$(".close-btn",cartDialog)).focus({preventScroll:true});
  }
  checkout.addEventListener("click",e=>{if(!totals(cart).count)e.preventDefault();});
  function add(id, qty){
    if(!PRODUCTS[id])return;
    const before=cart[id]||0;
    cart[id]=Math.min(MAX,before+amount(qty));
    storeCart();
    showToast(cart[id]>before ? (cart[id]-before)+" × "+PRODUCTS[id].name+" añadido al pedido" : "Has alcanzado el máximo por presentación.");
  }
  cartItems.addEventListener("click",e=>{
    const step=e.target.closest("[data-cart-step]"), remove=e.target.closest("[data-remove]");
    if(step&&cart[step.dataset.cartId]){ const id=step.dataset.cartId;cart[id]=amount(cart[id]+Number(step.dataset.cartStep));storeCart(); }
    if(remove&&cart[remove.dataset.remove]){delete cart[remove.dataset.remove];storeCart();}
  });
  $$("[data-pack]").forEach(b=>b.onclick=()=>{const n=Number(b.dataset.pack); if((cart[1000]||0)+n>MAX)return showToast("Máximo 99 frascos por tamaño");add("1000",n);openCart()});
  function openCart(){renderCart();modalOpen(cartDialog);}
  $$("[data-open-cart]").forEach(btn=>btn.addEventListener("click",openCart));
  function setStepper(root,qty){
    $("output",root).textContent=qty;
    $("[data-qty='-1']",root)?.toggleAttribute("disabled",qty<=1);
    $("[data-qty='1']",root)?.toggleAttribute("disabled",qty>=MAX);
    $("[data-quick-qty='-1']",root)?.toggleAttribute("disabled",qty<=1);
    $("[data-quick-qty='1']",root)?.toggleAttribute("disabled",qty>=MAX);
  }
  for(const card of $$("[data-product]")){
    let qty=1;const stepper=$(".stepper",card);setStepper(stepper,qty);
    $$("[data-qty]",card).forEach(btn=>btn.addEventListener("click",()=>{qty=amount(qty+Number(btn.dataset.qty));setStepper(stepper,qty);}));
    $("[data-add]",card).addEventListener("click",()=>{add(card.dataset.product,qty);qty=1;setStepper(stepper,qty);});
  }
  function renderQuick(){
    const p=PRODUCTS[quickID];
    if($("#quick-image").getAttribute("src")!==p.image)$("#quick-image").src=p.image;$("#quick-image").alt=p.name+" Hi! Cusco Honey";
    $("#quick-title").textContent=p.name;$("#quick-price").textContent=money(p.price);
    $("#quick-description").textContent=p.description;
    $$("input[name=variant]",quickDialog).forEach(r=>r.checked=r.value===quickID);
    setStepper($(".quick-stepper"),quickQty);
    $("#quick-add").textContent="Añadir al carrito · "+money(totals({[quickID]:quickQty}).subtotal);
  }
  const stage=$(".quick-inner"), heroJar=$("#quick-image");
  let flying, originJar, flight;
  function finishFlight(){
    heroJar.style.visibility="";
    if(originJar) originJar.style.visibility="";
    originJar=null;
    flying?.remove();flying=null;
    flight?.cancel();flight=null;
    quickDialog.classList.remove("in-flight");
    stage.inert=false;
  }
  quickDialog.addEventListener("close",finishFlight);
  window.addEventListener("resize",()=>{if(flying)finishFlight()});
  function present(btn){
    finishFlight();
    const jar=$("img",btn), start=jar.getBoundingClientRect();
    quickID=btn.dataset.quick;
    quickQty=amount($("output",btn.closest("article")).textContent);
    renderQuick();
    modalOpen(quickDialog);
    stage.scrollTop=0;
    if(reduced.matches || !jar.animate) return;
    const end=heroJar.getBoundingClientRect();
    if(!end.width||!end.height)return;
    const side=Math.min(end.width,end.height);
    const mid=Math.min(innerWidth*.9,innerHeight*.76,560);
    const shift=(x,y,w)=>'translate3d('+x+'px,'+y+'px,0) scale('+(w/side)+')';
    const center=shift(innerWidth/2,innerHeight/2,mid);
    flying=jar.cloneNode(false);
    flying.removeAttribute('loading');flying.alt='';
    flying.className='travel';
    flying.style.cssText='width:'+side+'px;height:'+side+'px;left:'+(-side/2)+'px;top:'+(-side/2)+'px';
    quickDialog.append(flying);
    originJar=jar;jar.style.visibility='hidden';
    quickDialog.classList.add('in-flight');
    stage.inert=true;
    quickDialog.focus({preventScroll:true});
    flight=flying.animate([
      {transform:shift(start.left+start.width/2,start.top+start.height/2,Math.min(start.width,start.height)),easing:'cubic-bezier(.18,.72,.22,1)'},
      {transform:center,offset:.5,easing:'ease-in-out'},
      {transform:center,offset:.62,easing:'cubic-bezier(.3,0,.16,1)'},
      {transform:shift(end.left+end.width/2,end.top+end.height/2,side)}
    ],{duration:940,fill:'forwards'});
    const panel=stage.animate([{opacity:0,offset:0},{opacity:0,offset:.73},{opacity:1}],{duration:940});
    heroJar.style.visibility="hidden";
    flight.oncancel=()=>panel.cancel();
    flight.onfinish=()=>{
      finishFlight();
      $(".quick-close").focus({preventScroll:true});
    };
  }
  $$("[data-quick]").forEach(btn=>btn.addEventListener("click",()=>present(btn)));
  $$("input[name=variant]",quickDialog).forEach(r=>r.addEventListener("change",()=>{
    if(!r.checked)return;
    quickID=r.value; renderQuick();
    if(!reduced.matches && heroJar.animate)heroJar.animate([{opacity:.2,transform:"translateX(24px) scale(.93)"},{opacity:1,transform:"none"}],{duration:360,easing:"ease-out"});
  }));
  $$("[data-quick-qty]").forEach(btn=>btn.addEventListener("click",()=>{quickQty=amount(quickQty+Number(btn.dataset.quickQty));renderQuick();}));
  $("#quick-add").addEventListener("click",()=>{add(quickID,quickQty);modalClose(quickDialog);});
  renderCart();
  const menuButton=$(".menu-button"), navLinks=$("#navlinks");
  function setMenu(open){navLinks.classList.toggle("open",open);menuButton.setAttribute("aria-expanded",open);menuButton.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú");}
  menuButton.addEventListener("click",()=>setMenu(menuButton.getAttribute("aria-expanded")!=="true"));
  $$("a",navLinks).forEach(a=>a.addEventListener("click",()=>setMenu(false)));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false);});
  document.addEventListener("pointerdown",e=>{if(!e.target.closest(".nav"))setMenu(false);});
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  if("IntersectionObserver" in window && !reduced.matches){
    const obs=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add("visible");obs.unobserve(entry.target);}},{threshold:.08,rootMargin:"0px 0px 25px 0px"});
    document.documentElement.classList.add("js-ready");
    $$(".reveal").forEach(el=>obs.observe(el));
  }
  const header=$(".header"), photo=$(".hero-photo");
  let frame=0;
  function scrollFrame(){
    const y=window.scrollY;
    header.classList.toggle("scrolled",y>110);
    if(!reduced.matches && innerWidth>900 && y<900)photo.style.setProperty("--parallax",Math.min(12,y*.023)+"px");
    else photo.style.removeProperty("--parallax");
    frame=0;
  }
  window.addEventListener("scroll",()=>{if(!frame)frame=requestAnimationFrame(scrollFrame)},{passive:true});scrollFrame();
  if("IntersectionObserver" in window){
    const links=$$(".navlinks a");
    const obs=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){links.forEach(a=>a.removeAttribute("aria-current"));links.find(a=>a.hash==="#"+e.target.id)?.setAttribute("aria-current","location");}},{rootMargin:"-18% 0px -55% 0px"});
    links.forEach(a=>{const section=document.querySelector(a.hash);if(section)obs.observe(section);});
  }
  if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!reduced.matches){
    document.addEventListener("pointermove",e=>{const button=e.target.closest(".liquid,.glass-button");if(!button)return;const b=button.getBoundingClientRect();button.style.setProperty("--px",(100*(e.clientX-b.left)/b.width)+"%");button.style.setProperty("--py",(100*(e.clientY-b.top)/b.height)+"%");},{passive:true});
  }
})();
