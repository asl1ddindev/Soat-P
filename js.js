function getCart() {
  return JSON.parse(localStorage.getItem('wz_cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('wz_cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(product) {
  let cart = getCart();
  let existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart(cart);
  showToast(`<span style="color:var(--gold)">◈</span> ${product.name} savatga qo'shildi`);
}

function removeFromCart(index) {
  let cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  showToast('Mahsulot savatdan olib tashlandi');
  if (typeof renderCart === 'function') renderCart();
}

function updateQuantity(index, delta) {
  let cart = getCart();
  if (!cart[index]) return;
  let q = (cart[index].quantity || 1) + delta;
  cart[index].quantity = Math.max(1, Math.min(99, q));
  saveCart(cart);
  if (typeof renderCart === 'function') renderCart();
}

function clearCart() {
  if (!confirm('Savatni tozalaysizmi?')) return;
  saveCart([]);
  showToast('Savat tozalandi');
  if (typeof renderCart === 'function') renderCart();
}

function updateCartBadge() {
  let cart = getCart();
  let count = cart.reduce((s, i) => s + (i.quantity || 1), 0);
  document.querySelectorAll('.cart-badge-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

function checkout() {
  let cart = getCart();
  if (!cart.length) { showToast('Savat bo\'sh!', 'warn'); return; }
  let num = '#WZ' + Math.floor(Math.random() * 900000 + 100000);
  let orders = JSON.parse(localStorage.getItem('wz_orders') || '[]');
  orders.push({ num, date: new Date().toLocaleString('uz-UZ'), items: cart, total: cart.reduce((s, i) => s + i.price * (i.quantity || 1), 0) });
  localStorage.setItem('wz_orders', JSON.stringify(orders));
  saveCart([]);
  showToast(`Buyurtma qabul qilindi! ${num}`, 'success');
  setTimeout(() => { if (typeof renderCart === 'function') renderCart(); }, 500);
}

/* ── TOAST ── */
function showToast(msg, type = 'info') {
  let t = document.createElement('div');
  t.className = 'wz-toast';
  if (type === 'warn') t.style.borderLeftColor = '#e67e22';
  if (type === 'success') t.style.borderLeftColor = 'var(--success)';
  t.innerHTML = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'all 0.3s';
    t.style.opacity = '0';
    t.style.transform = 'translateX(100%)';
    setTimeout(() => t.remove(), 300);
  }, 2600);
}


let _currentModalProduct = null;

function openModal(product) {
  _currentModalProduct = product;
  let overlay = document.getElementById('wzModal');
  if (!overlay) return;
  overlay.querySelector('#mCategory').textContent = product.category || 'Premium';
  overlay.querySelector('#mName').textContent = product.name;
  overlay.querySelector('#mPrice').textContent = '$' + (product.price || 0).toLocaleString();
  overlay.querySelector('#mImg').src = product.img || '';
  overlay.querySelector('#mDesc').textContent = product.description || product.name + ' — premium sifatli soat.';
  let specsHtml = (product.specs || ['Mexanizm: Avtomatik', 'Kafolat: 2 yil', 'Original mahsulot']).map(s => `<li>${s}</li>`).join('');
  overlay.querySelector('#mSpecs').innerHTML = specsHtml;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  let overlay = document.getElementById('wzModal');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

function initModal() {
  let overlay = document.getElementById('wzModal');
  if (!overlay) return;
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  overlay.querySelector('.wz-modal-close')?.addEventListener('click', closeModal);
  overlay.querySelector('#mAddBtn')?.addEventListener('click', () => {
    if (_currentModalProduct) { addToCart(_currentModalProduct); closeModal(); }
  });
}


function getUser() { return localStorage.getItem('wz_user'); }
function isAdmin() { return localStorage.getItem('wz_admin') === '1'; }

function updateNavAuth() {
  let user = getUser();
  let adminLink = document.getElementById('navAdminLink');
  let userBtn = document.getElementById('navUserBtn');
  if (userBtn) userBtn.textContent = user ? '⌀ ' + user : 'Kirish';
  if (adminLink) adminLink.style.display = (user && isAdmin()) ? 'inline-block' : 'none';
}

function logout() {
  localStorage.removeItem('wz_user');
  localStorage.removeItem('wz_admin');
  updateNavAuth();
  showToast('Siz tizimdan chiqdingiz');
}


function initNavToggle() {
  let btn = document.getElementById('navToggle');
  let links = document.getElementById('navLinksWrap');
  if (btn && links) {
    btn.addEventListener('click', () => {
      links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
    });
  }
}


function startCountdown() {
  let target = new Date(); target.setHours(23, 59, 59, 999);
  function tick() {
    let diff = target - new Date();
    if (diff < 0) diff = 0;
    let d = Math.floor(diff / 86400000);
    let h = Math.floor((diff % 86400000) / 3600000);
    let m = Math.floor((diff % 3600000) / 60000);
    let s = Math.floor((diff % 60000) / 1000);
    let fmt = n => String(n).padStart(2, '0');
    ['days', 'hours', 'minutes', 'seconds'].forEach((id, i) => {
      let el = document.getElementById(id);
      if (el) el.textContent = fmt([d, h, m, s][i]);
    });
  }
  tick(); setInterval(tick, 1000);
}


const WZ_DEFAULT_PRODUCTS = {
  rolex: [
    { id: 101, category: 'Rolex', name: 'Rolex Submariner Gold', price: 12500, img: 'https://i.ytimg.com/vi/Xo9ZabYdCFQ/maxresdefault.jpg', description: 'Rolex Submariner — 1953-yildan buyon qadrlanadigan sho\'ng\'ich soati. 18K oltin korpus, keramik bezel, 70 soat quvvat.', specs: ['Mexanizm: Avtomatik Caliber 3235', 'Quvvat zaxirasi: 70 soat', 'Suv o\'tkazmaslik: 300m', 'Korpus: 18K Sariq Oltin', 'Bezel: Keramik'] },
    { id: 102, category: 'Rolex', name: 'Rolex Daytona Black', price: 14200, img: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500', description: 'Rolex Daytona — poyga pistasida tug\'ilgan xronograf. Xronografiya va takimetr shkalasi bilan.', specs: ['Mexanizm: Caliber 4131', 'Quvvat: 72 soat', 'Xronograf: Ha', 'Takimetr shkalasi', 'Suv o\'tkazmaslik: 100m'] },
    { id: 103, category: 'Rolex', name: 'Rolex Datejust Silver', price: 9800, img: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=500', description: 'Rolex Datejust — klassik elegant soat. Siklop linzali tarix ko\'rsatkichi, Oyster bangla.', specs: ['Mexanizm: Caliber 3235', 'Siklop linza: Ha', 'Suv o\'tkazmaslik: 100m', 'Korpus: Oq Oltin/Po\'lat', 'Kafolat: 5 yil'] },
    { id: 104, category: 'Rolex', name: 'Rolex GMT-Master II', price: 15800, img: 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=500', description: 'Rolex GMT-Master II — ikki vaqt zonasini bir vaqtda ko\'rsatuvchi sayohatchi soati.', specs: ['Ikkilamchi vaqt: Ha', 'Keramik Cerachrom bezel', 'Quvvat: 70 soat', 'Suv o\'tkazmaslik: 100m', 'Oystersteel korpus'] },
  ],
  smart: [
    { id: 201, category: 'Smart Watch', name: 'Apple Watch Ultra 2', price: 799, img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', description: 'Apple Watch Ultra 2 — eng bardoshli Apple Watch. Ekstremal sharoitlar, sho\'ng\'ish va tog\' alpinizmi uchun maxsus.', specs: ['Chip: S9 SiP dual-core', 'Batareya: 36 soat (60 soat energy saver)', 'Suv o\'tkazmaslik: WR100 / EN 13319', 'Ekran: 3000 nit maksimal', 'GPS: Dual-frequency L1/L5'] },
    { id: 202, category: 'Smart Watch', name: 'Samsung Galaxy Watch 6 Pro', price: 599, img: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=500', description: 'Samsung Galaxy Watch 6 Pro — sapphire shisha ekranli premium smartwatch. Salomatlik monitoring.', specs: ['Protsessor: Exynos W930 Dual-core', 'Batareya: 590mAh', 'Suv o\'tkazmaslik: 5ATM + IP68', 'Sapphire Crystal ekran', 'EKG va qon bosimi'] },
    { id: 203, category: 'Smart Watch', name: 'Garmin Epix Pro', price: 899, img: 'https://images.unsplash.com/photo-1557935728-e6d1684ab5d1?w=500', description: 'Garmin Epix Pro — multisport GPS smartwatch. Titanium korpus, AMOLED ekran.', specs: ['Ekran: 1.4" AMOLED 454x454', 'GPS: Multi-band GPS', 'Batareya: 31 kun (smartwatch rejim)', 'Titan korpus', '100m suv o\'tkazmaslik'] },
    { id: 204, category: 'Smart Watch', name: 'Huawei Watch GT 4', price: 349, img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500', description: 'Huawei Watch GT 4 — 14 kunlik batareya quvvati, sport va salomatlik funksiyalari.', specs: ['Batareya: 14 kun', 'Suv o\'tkazmaslik: 5ATM', 'GPS: Dual-band GPS', 'SpO2: Ha', 'Sapphire ekran shisha'] },
  ],
  mexanik: [
    { id: 301, category: 'Mexanik', name: 'Omega Seamaster 300', price: 5800, img: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=500', description: 'Omega Seamaster — 1957-yildan buyon ishonchli hamroh. James Bond soati sifatida shuhrat qozongan.', specs: ['Mexanizm: Master Chronometer 8806', 'Quvvat: 55 soat', 'Suv o\'tkazmaslik: 300m', 'Ceramized titanium ring', 'Anti-magnetic: 15,000 gauss'] },
    { id: 302, category: 'Mexanik', name: 'IWC Portugieser', price: 8200, img: 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=500', description: 'IWC Portugieser — sof horolog san\'ati. Ko\'rinadigan mexanizm, arabcha raqamlar, charm tovar.', specs: ['Mexanizm: Caliber 52010', 'Quvvat zaxirasi: 7 kun', 'Korpus: 42.3mm Po\'lat', 'Safir kristall shisha', 'Kafolat: 2 yil'] },
    { id: 303, category: 'Mexanik', name: 'Longines Master Collection', price: 2800, img: 'https://images.unsplash.com/photo-1602052793312-b99c2a9ee797?w=500', description: 'Longines Master Collection — klassik elegantlik va aniqlik. Moonphase indikator bilan.', specs: ['Mexanizm: Caliber L889 ETA 2892', 'Moonphase: Ha', 'Quvvat: 64 soat', 'Sapphire shisha', 'Suv o\'tkazmaslik: 30m'] },
    { id: 304, category: 'Mexanik', name: 'TAG Heuer Carrera', price: 4500, img: 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=500', description: 'TAG Heuer Carrera — sport elegantligi. Xronograf funksiyasi, tachymeter shkalasi.', specs: ['Mexanizm: Calibre 16', 'Xronograf: Ha', 'Quvvat: 48 soat', 'Suv o\'tkazmaslik: 100m', 'Tachymeter bezel'] },
  ]
};


document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  updateNavAuth();
  initModal();
  initNavToggle();
});
