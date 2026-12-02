// COFINTZ - JavaScript dasar untuk keranjang dan pembayaran demo
const money = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let cart = read('cofintzCart', []);
let order = read('cofintzOrder', {});
let discountValid = read('cofintzDiscount', false);

function saveCart(){ 
  write('cofintzCart',cart); 
  updateNavCount(); 
  renderCartFloat(); 
}

function updateNavCount(){ 
  const el = document.getElementById('nav-count'); 
  if(el) {
    let cartData = JSON.parse(localStorage.getItem('cofintzCart')) || [];
    let totalItems = cartData.reduce((sum, item) => sum + (item.qty || 0), 0);
    el.textContent = totalItems > 0 ? `(${totalItems})` : ''; 
  }
}

function totals(){ 
  const subtotal=cart.reduce((n,x)=>n+x.price*x.qty,0); 
  const discount=discountValid?Math.round(subtotal*.05):0; 
  const delivery=order.service==='Delivery'?15000:0; 
  return {subtotal,discount,delivery,total:subtotal-discount+delivery}; 
}

function imageName(name){
  return name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.jpg';
}

// Template kartu produk horizontal konsisten (foto kiri, teks kanan)
function productCard(p){
  const imgFileName = p.image || imageName(p.name);
  return `
    <div style="background: #3A1F1F; border: 1.5px solid #8A5A4A; border-radius: 20px; padding: 16px; display: flex; align-items: center; gap: 16px; cursor: pointer; margin-bottom: 16px;" role="button" tabindex="0" data-product="${p.name}">
      <div style="width: 100px; height: 100px; border-radius: 14px; overflow: hidden; flex-shrink: 0; background: #2A0E0E;">
        <img src="img/${imgFileName}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'">
      </div>
      <div style="flex-grow: 1; color: #F5ECEA;">
        <div style="font-family: 'Coda', Georgia, serif; font-size: 18px; font-weight: 700; margin-bottom: 4px;">${p.name.toUpperCase()}</div>
        <div style="font-size: 13px; color: #DDB9A8; margin-bottom: 8px;">${p.desc || 'Menu spesial pilihan dari COFINTZ'}</div>
        <div style="font-size: 16px; font-weight: 700; color: #DDB9A8;">${money(p.price)}</div>
      </div>
    </div>
  `;
}

function renderProducts(){
  const home=document.getElementById('home-products');
  if(home) home.innerHTML=PRODUCTS.filter(p=>p.category==='Coffee').slice(0,6).map(productCard).join('');
  const menu=document.getElementById('menu-products');
  if(menu) menu.innerHTML=PRODUCTS.filter(p=>p.category===menu.dataset.category).map(productCard).join('');
}

function addProduct(name){
  const p=PRODUCTS.find(x=>x.name===name);
  if(!p)return;
  sessionStorage.setItem('cofintzSelected',JSON.stringify(p));
  location.href='detail.html';
}

let quantity = 1;
let selectedSugar = 'Normal Sugar';

function renderDetail(){
  const nameEl = document.getElementById('detail-name');
  if(!nameEl) return;
  const p = JSON.parse(sessionStorage.getItem('cofintzSelected')||'null');
  if(!p){
    nameEl.textContent = 'Produk tidak ditemukan';
    document.getElementById('detail-desc').textContent = 'Silakan kembali ke menu.';
    return;
  }
  nameEl.textContent = p.name.toUpperCase();
  const descEl = document.getElementById('detail-desc');
  if(descEl) descEl.textContent = p.desc || 'Nikmati kelezatan menu pilihan dari COFINTZ.';
  const priceEl = document.getElementById('detail-price');
  if(priceEl) priceEl.textContent = money(p.price);
  const imgEl = document.getElementById('detail-img');
  if(imgEl){
    imgEl.src = `img/${p.image || imageName(p.name)}`;
    imgEl.alt = p.name;
  }
  quantity = 1;
  selectedSugar = 'Normal Sugar';
  const qtyVal = document.getElementById('qty-value');
  if(qtyVal) qtyVal.textContent = quantity;
}

function renderCartFloat() {
  let floatBox = document.getElementById('cart-float-box');
  
  if (
    window.location.pathname.includes('order.html') || 
    window.location.pathname.includes('wallet.html') || 
    window.location.pathname.includes('pembayaran.html') || 
    window.location.pathname.includes('berhasil.html') || 
    window.location.pathname.includes('gagal.html') || 
    !cart.length
  ) {
    if (floatBox) floatBox.remove();
    return;
  }

  if (!floatBox) {
    floatBox = document.createElement('div');
    floatBox.id = 'cart-float-box';
    floatBox.className = 'cart-float';
    document.body.appendChild(floatBox);
  }

  const totalItems = cart.reduce((n, x) => n + x.qty, 0);
  const totalPrice = cart.reduce((n, x) => n + (x.price * x.qty), 0);
  const sampleNames = cart.map(x => `${x.qty}x ${x.name}`).join(', ');

  floatBox.innerHTML = `
    <div>
      <div style="font-weight:700;font-size:16px;">Keranjang (${totalItems} item)</div>
      <div style="font-size:13px;color:#DDB9A8;max-width:350px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${sampleNames}</div>
    </div>
    <div style="display:flex;align-items:center;gap:14px;">
      <b>${money(totalPrice)}</b>
      <button type="button" onclick="location.href='order.html'">Lihat Order</button>
    </div>
  `;
}

function renderOrder(){
  const list=document.getElementById('cart-items');
  if(!list)return;
  list.innerHTML=cart.length?cart.map((x,i)=>`<div class="cart-line"><div><b>${x.name}</b><div class="muted">${x.sugar||'Tanpa pilihan gula'} · ${money(x.price)} / item</div><div><button type="button" class="choice" data-cart="minus" data-index="${i}">−</button> ${x.qty} <button type="button" class="choice" data-cart="plus" data-index="${i}">+</button><button type="button" class="choice" data-cart="remove" data-index="${i}">Hapus</button></div></div><b>${money(x.price*x.qty)}</b></div>`).join(''):'<p>Keranjang masih kosong. <a href="menu.html">Pilih menu</a>.</p>';
  const t=totals();
  document.getElementById('subtotal').textContent=money(t.subtotal);
  document.getElementById('discount-amount').textContent='− '+money(t.discount);
  document.getElementById('delivery-fee').textContent=money(t.delivery);
  document.getElementById('grand-total').textContent=money(t.total);
  const msg=document.getElementById('discount-message');
  if(msg) msg.textContent=discountValid?'Kode berhasil! Diskon 5% ('+money(t.discount)+').':'Kode diskon gagal.';
}

function startOrder(){
  const form=document.getElementById('order-form');
  if(!form)return;
  renderOrder();
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    if(!cart.length){alert('Keranjang masih kosong. Silakan pilih menu.');return;}
    const fd=new FormData(form);
    order={name:fd.get('buyerName').trim(),table:fd.get('tableNumber').trim(),service:fd.get('service'),note:document.getElementById('order-note').value.trim(),payment:fd.get('payment'),number:'#CF-'+Math.floor(1000+Math.random()*9000)};
    write('cofintzOrder',order);
    write('cofintzDiscount',discountValid);
    
    if(order.payment==='QRIS'){
      const t=totals();
      order.total=t.total;
      order.started=Date.now();
      write('cofintzOrder',order);
      location.href='wallet.html';
    } else {
      location.href='cash.html';
    }
  });
  const applyDisc = document.getElementById('apply-discount');
  if(applyDisc) applyDisc.addEventListener('click',()=>{
    const code=document.getElementById('discount-code').value.trim();
    discountValid=code==='cofintZ14';
    write('cofintzDiscount',discountValid);
    renderOrder();
  });
}

function orderTotal(){return totals().total;}
function showPayDetails(){
  const o=read('cofintzOrder',{});
  const total=orderTotal();
  ['pay-total','wallet-total','cash-total','success-total','failed-total'].forEach(id=>{
    const el=document.getElementById(id);
    if(el)el.textContent=money(total);
  });
  const no=document.getElementById('order-number');
  if(no)no.textContent=o.number||'#CF-0000';
}

let timerId=null;
function paymentTimer(){
  const timer=document.getElementById('payment-timer');
  if(!timer)return;
  const o=read('cofintzOrder',{});
  if(!o.started){
    o.started=Date.now();
    write('cofintzOrder',o);
  }
  const tick=()=>{
    const left=Math.max(0,30000-(Date.now()-o.started));
    timer.textContent='00:'+String(Math.ceil(left/1000)).padStart(2,'0');
    if(left<=0){
      clearInterval(timerId);
      location.href='gagal.html?reason=timeout';
    }
  };
  tick();
  timerId=setInterval(tick,200);
}

function renderSuccess(){
  const o=read('cofintzOrder',{});
  const ids={'success-number':o.number||'#CF-0000','success-method':o.payment||'QRIS'};
  Object.entries(ids).forEach(([id,val])=>{
    const el=document.getElementById(id);
    if(el)el.textContent=val;
  });
  const items=document.getElementById('success-items');
  if(items)items.innerHTML=cart.map(x=>`<div class="cart-line"><span>${x.qty}× ${x.name} (${x.sugar||'-'})</span><b>${money(x.qty*x.price)}</b></div>`).join('');
}

function completePayment(){
  const o=read('cofintzOrder',{});
  o.paid=true;
  write('cofintzOrder',o);
  renderSuccess();
}

function failed(){
  const el=document.getElementById('failed-message');
  const reason=new URLSearchParams(location.search).get('reason');
  if(el)el.textContent=reason==='cash'?'Kamu belum melakukan pembayaran cash. Pesananmu belum diproses.':'Waktu pembayaran habis. Pesananmu belum diproses.';
  showPayDetails();
}

function clearOrder(){
  cart=[];
  discountValid=false;
  order={};
  saveCart();
  write('cofintzDiscount',false);
  write('cofintzOrder',{});
  location.href='index.html';
}

document.addEventListener('click',e=>{
  const card=e.target.closest('[data-product]');
  if(card){addProduct(card.dataset.product);return;}

  if(e.target.matches('.sugar-btn')){
    document.querySelectorAll('.sugar-btn').forEach(b=>{
      b.style.background = '#B9AEAE';
      b.style.color = '#2A0E0E';
    });
    e.target.style.background = '#583F3F';
    e.target.style.color = '#F3E6DE';
    selectedSugar = e.target.dataset.sugar;
    
    const p = JSON.parse(sessionStorage.getItem('cofintzSelected') || 'null');
    const basePriceEl = document.getElementById('detail-price');
    if(p && basePriceEl) {
      let finalPrice = p.price;
      if(selectedSugar === 'Plus Sugar') finalPrice += 2000;
      basePriceEl.textContent = money(finalPrice);
    }
    return;
  }

  if(e.target.id==='qty-minus'){
    quantity=Math.max(1,quantity-1);
    const qv = document.getElementById('qty-value');
    if(qv) qv.textContent=quantity;
  }
  if(e.target.id==='qty-plus'){
    quantity++;
    const qv = document.getElementById('qty-value');
    if(qv) qv.textContent=quantity;
  }

  if(e.target.id==='add-cart'){
    const p=JSON.parse(sessionStorage.getItem('cofintzSelected')||'null');
    if(!p) return;
    const sugar = selectedSugar || 'Normal Sugar';
    const price = p.price + (sugar === 'Plus Sugar' ? 2000 : 0);
    const key = p.name + '|' + sugar;
    const existing = cart.find(x => x.key === key);
    if(existing) existing.qty += quantity;
    else cart.push({key, name: p.name, price, qty: quantity, sugar});
    saveCart();
  }

  if(e.target.id==='buy-now'){
    const p=JSON.parse(sessionStorage.getItem('cofintzSelected')||'null');
    if(!p) return;
    const sugar = selectedSugar || 'Normal Sugar';
    const price = p.price + (sugar === 'Plus Sugar' ? 2000 : 0);
    const key = p.name + '|' + sugar;
    const existing = cart.find(x => x.key === key);
    if(existing) existing.qty += quantity;
    else cart.push({key, name: p.name, price, qty: quantity, sugar});
    saveCart();
    
    let floatBox = document.getElementById('cart-float-box');
    if(floatBox) floatBox.remove();
    
    location.href='order.html';
  }

  if(e.target.matches('[data-cart]')){
    const i=Number(e.target.dataset.index);
    if(e.target.dataset.cart==='plus') cart[i].qty++;
    if(e.target.dataset.cart==='minus') cart[i].qty--;
    if(e.target.dataset.cart==='remove'||cart[i].qty<=0) cart.splice(i,1);
    saveCart();
    renderOrder();
  }

  if(e.target.id==='confirm-wallet'){
    const pass=document.getElementById('wallet-password').value;
    if(!pass){alert('Masukkan password untuk melanjutkan.');return;}
    const o=read('cofintzOrder',{});
    if(Date.now()-o.started>=30000){location.href='gagal.html?reason=timeout';return;}
    completePayment();
    location.href='berhasil.html';
  }
  if(e.target.id==='cancel-payment'){location.href='gagal.html?reason=cancel';}
  if(e.target.id==='cash-yes'){const o=read('cofintzOrder',{});o.payment='CASH';write('cofintzOrder',o);completePayment();location.href='berhasil.html';}
  if(e.target.id==='cash-no'){location.href='gagal.html?reason=cash';}
  if(e.target.id==='retry-payment'){
    const o=read('cofintzOrder',{});
    if(o.payment==='CASH'){location.href='cash.html';}
    else{o.started=Date.now();write('cofintzOrder',o);location.href='wallet.html';}
  }
  if(e.target.id==='cancel-order'){clearOrder();}
});

document.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (btn && btn.textContent.trim() === 'Lihat Order') {
    let floatBox = document.getElementById('cart-float-box');
    if (floatBox) floatBox.remove();
  }
});

document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-product]')){e.preventDefault();addProduct(e.target.dataset.product);}});

renderProducts();
renderDetail();
startOrder();
showPayDetails();
paymentTimer();
renderSuccess();
failed();
updateNavCount();
renderCartFloat();