const CART_KEY = 'luxeCart';
const LAST_ORDER_KEY = 'luxeLastOrder';

function productFromElement(element) {
  const list = (value) => value ? value.split('|').filter(Boolean) : [];
  return {
    id: element.dataset.productId,
    name: element.dataset.productName,
    sku: element.dataset.productSku || '',
    category: element.dataset.productCategory,
    price: Number(element.dataset.productPrice || 0),
    openingStock: Number(element.dataset.productOpeningStock || 0),
    currentStock: Number(element.dataset.productCurrentStock || 0),
    oldPrice: Number(element.dataset.productOldPrice || 0) || null,
    badge: element.dataset.productBadge || '',
    rating: Number(element.dataset.productRating || 0),
    reviews: Number(element.dataset.productReviews || 0),
    image: element.dataset.productImage,
    status: element.dataset.productStatus || '',
    description: element.dataset.productDescription || '',
    colors: list(element.dataset.productColors),
    sizes: list(element.dataset.productSizes),
  };
}

function getProducts() { return [...document.querySelectorAll('[data-product-record]')].map(productFromElement); }
function getCategories() {
  return [...document.querySelectorAll('[data-category-record]')].map((element) => ({
    id: Number(element.dataset.categoryId || 0),
    name: element.dataset.categoryName || '',
    icon: element.dataset.categoryIcon || '',
    slug: element.dataset.categorySlug || '',
    description: element.dataset.categoryDescription || ''
  }));
}
function getCategory(name) { return getCategories().find((category) => category.name === name) || { name, icon: '✦', className: '', copy: '' }; }
function getProduct(id) { return getProducts().find((product) => product.id === id) || getCart().find((item) => item.id === id && item.product)?.product || null; }
// function formatMoney(amount) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount); }
function formatMoney(amount) {
  return `${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0
  }).format(Number(amount) || 0)} Ks`;
}
function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } }
function saveCart(cart) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); }
function cartCount() { return getCart().reduce((total, item) => total + item.quantity, 0); }
function updateCartCount() { document.querySelectorAll('[data-cart-count]').forEach((element) => { element.textContent = cartCount(); element.classList.toggle('d-none', cartCount() === 0); }); }

function showToast(message, tone = 'dark') {
  const toast = document.getElementById('site-toast');
  if (!toast) return;
  toast.className = `toast align-items-center border-0 position-fixed bottom-0 end-0 m-4 text-bg-${tone}`;
  toast.querySelector('.toast-body').textContent = message;
  if (window.bootstrap) bootstrap.Toast.getOrCreateInstance(toast, { delay: 2800 }).show();
}

function cloneTemplate(id) { return document.getElementById(id)?.content.cloneNode(true) || null; }
function setText(root, selector, value) { const element = root.querySelector(selector); if (element) element.textContent = value; return element; }
function setHidden(element, hidden) { if (element) element.classList.toggle('d-none', hidden); }

function productCard(product) {
  const fragment = cloneTemplate('product-card-template');
  if (!fragment) return null;
  const card = fragment.querySelector('.product-card');
  const link = `/product.html?id=${encodeURIComponent(product.id)}`;
  fragment.querySelectorAll('[data-card-link]').forEach((element) => element.href = link);
  // setText(fragment, '[data-card-category]', `${getCategory(product.category).icon} ${product.category}`);
  const categoryElement = fragment.querySelector('[data-card-category]');
  const category = getCategory(product.category);

  categoryElement.replaceChildren(
    createBootstrapIcon(category.icon),
    document.createTextNode(` ${product.category}`)
  );
  setText(fragment, '[data-card-rating]', product.rating);
  setText(fragment, '[data-card-reviews]', product.reviews);
  setText(fragment, '[data-card-price]', formatMoney(product.price));
  const image = fragment.querySelector('[data-card-image]');
  // image.src = product.image; image.alt = product.name;
  image.src = resolveProductImage(product);
  image.alt = product.name;
  const badge = fragment.querySelector('[data-card-badge]');
  setHidden(badge, !product.badge); setText(fragment, '[data-card-badge]', product.badge);
  const add = fragment.querySelector('[data-add-product]');
  add.dataset.addProduct = product.id; add.setAttribute('aria-label', `Add ${product.name} to bag`);
  setText(fragment, '[data-card-link-title]', product.name);
  return fragment;
}

function renderProductGrid(products, targetId = 'product-grid') {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.replaceChildren(...products.map(productCard).filter(Boolean));
  const empty = document.getElementById('empty-results');
  setHidden(empty, products.length > 0);
  setHidden(target, products.length === 0);
}

function seedSampleCartFromHtml() {
  // if (localStorage.getItem(CART_KEY)) return;
  // const sample = [...document.querySelectorAll('[data-sample-cart]')].map((element) => ({ id: element.dataset.productId, quantity: Number(element.dataset.quantity || 1), size: element.dataset.size || 'One size', color: element.dataset.color || 'Original' }));
  // if (sample.length) localStorage.setItem(CART_KEY, JSON.stringify(sample));
  // Sample cart seeding disabled.
}

// function addToCart(id, quantity = 1, options = {}) {
//   const product = getProduct(id); if (!product) return;
//   const cart = getCart();
//   const size = options.size || product.sizes[0] || 'One size';
//   const color = options.color || product.colors[0] || 'Original';
//   const existing = cart.find((item) => item.id === id && item.size === size && item.color === color);
//   if (existing) existing.quantity += quantity; else cart.push({ id, quantity, size, color, product });
//   saveCart(cart); showToast(`${product.name} added to your bag.`, 'dark');
// }
function addToCart(id, quantity = 1, options = {}) {
  const product = getProduct(id);

  if (!product) {
    return;
  }

  const maxStock = Number(product.currentStock || 0);

  if (maxStock <= 0) {
    showToast('This product is out of stock.', 'warning');
    return;
  }

  const cart = getCart();

  const size = options.size || product.sizes[0] || 'One size';
  const color = options.color || product.colors[0] || 'Original';

  const existing = cart.find((item) =>
    item.id === id &&
    item.size === size &&
    item.color === color
  );

  const existingQuantity = existing ? existing.quantity : 0;
  const requestedQuantity = existingQuantity + quantity;

  if (requestedQuantity > maxStock) {
    showToast(`Only ${maxStock} item(s) available.`, 'warning');
    return;
  }

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      id,
      quantity,
      size,
      color,
      product
    });
  }

  saveCart(cart);
  showToast(`${product.name} added to your bag.`, 'dark');
  window.location.href = `/product.html?id=${encodeURIComponent(product.id)}`;
}
// async function addToCart(id, quantity = 1, options = {}) {

//     try {
//         const response = await fetch(
//             `/cart/add/${id}?quantity=${quantity}`,
//             {
//                 method: 'POST'
//             }
//         );

//         if (response.redirected) {
//             window.location.href = response.url;
//             return;
//         }

//         if (!response.ok) {
//             throw new Error('Failed to add product to cart.');
//         }

//         showToast('Product added to your bag.', 'dark');

//     } catch (error) {
//         console.error(error);
//         showToast('Unable to add product to cart.', 'warning');
//     }
// }

function initHome() {
  renderProductGrid(getProducts().slice(0, 4), 'home-product-grid');
  const target = document.getElementById('home-category-grid');
  const template = document.getElementById('category-tile-template');
  if (!target || !template) return;
  target.replaceChildren(...getCategories().map((meta, index) => {
    const fragment = template.content.cloneNode(true);
    const category = meta.name;
    const image = meta.image || getProducts().find((product) => product.category === category)?.image;
    const tile = fragment.querySelector('.category-tile');
    tile.classList.add(meta.className); tile.href = `products.html?category=${encodeURIComponent(category)}`;
    const imageElement = fragment.querySelector('[data-category-image]'); imageElement.src = image; imageElement.alt = category;
    setText(fragment, '[data-category-number]', `0${index + 1}`); setText(fragment, '[data-category-name]', category); setText(fragment, '[data-category-copy]', meta.copy);
    return fragment;
  }));
}

function initProducts() {
  if (!document.getElementById('product-grid')) return;
  const params = new URLSearchParams(window.location.search);
  const state = { category: params.get('category') || 'All', search: params.get('search') || '', sort: 'featured' };
  const searchInput = document.getElementById('catalog-search'); const categorySelect = document.getElementById('category-filter'); const sortSelect = document.getElementById('sort-filter');
  if (searchInput) searchInput.value = state.search; if (categorySelect) categorySelect.value = state.category;
  const render = () => {
    let visible = getProducts().filter((product) => state.category === 'All' || product.category === state.category).filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(state.search.toLowerCase()));
    if (state.sort === 'price-low') visible.sort((a, b) => a.price - b.price); if (state.sort === 'price-high') visible.sort((a, b) => b.price - a.price); if (state.sort === 'rating') visible.sort((a, b) => b.rating - a.rating);
    setText(document, '#catalog-title', state.category === 'All' ? 'The full edit' : state.category); setText(document, '#catalog-count', `${visible.length} ${visible.length === 1 ? 'piece' : 'pieces'}`); renderProductGrid(visible);
  };
  categorySelect?.addEventListener('change', (event) => { state.category = event.target.value; render(); }); sortSelect?.addEventListener('change', (event) => { state.sort = event.target.value; render(); }); searchInput?.addEventListener('input', (event) => { state.search = event.target.value; render(); }); render();
}

function initProductDetail() {
  const root = document.getElementById('product-detail'); if (!root) return;
  const product = getProduct(new URLSearchParams(window.location.search).get('id')) || getProducts()[0];
  const template = document.getElementById('product-detail-template'); if (!product || !template) return;
  const fragment = template.content.cloneNode(true); const detail = fragment.querySelector('.row');
  //const image = fragment.querySelector('[data-detail-image]'); image.src = product.image; image.alt = product.name;
  const image = fragment.querySelector('[data-detail-image]');
  image.src = resolveProductImage(product);
  image.alt = product.name;
  setText(fragment, '[data-detail-note]', `Luxe edit / ${product.category}`);
  //setText(fragment, '[data-detail-category]', `${getCategory(product.category).icon} ${product.category}`); 
  renderCategoryLabel(
    fragment,
    '[data-detail-category]',
    product.category
  );
  setText(fragment, '[data-detail-name]', product.name);
  setText(fragment, '[data-detail-rating]', product.rating);
  setText(fragment, '[data-detail-reviews]', product.reviews);
  setText(fragment, '[data-detail-price]', formatMoney(product.price));
  setText(fragment, '[data-detail-description]', product.description);
  const oldPrice = fragment.querySelector('[data-detail-old-price]');
  const saving = fragment.querySelector('[data-detail-saving]'); setHidden(oldPrice, !product.oldPrice); setHidden(saving, !product.oldPrice); if (product.oldPrice) { oldPrice.textContent = formatMoney(product.oldPrice); saving.textContent = `Save ${formatMoney(product.oldPrice - product.price)}`; }
  const addOptions = (selector, values, type) => { const group = fragment.querySelector(`[data-detail-${type}s]`); const row = fragment.querySelector(selector); setHidden(group, values.length === 0); values.forEach((value, index) => { const button = document.createElement('button'); button.type = 'button'; button.className = `option-chip${index === 0 ? ' selected' : ''}`; button.dataset.option = type; button.dataset.value = value; button.textContent = value; row.append(button); }); };
  addOptions('#color-options', product.colors, 'color'); addOptions('#size-options', product.sizes, 'size'); root.replaceChildren(fragment);
  // let quantity = 1; const selections = { color: product.colors[0] || 'Original', size: product.sizes[0] || 'One size' };
  // root.querySelectorAll('.option-chip').forEach((button) => button.addEventListener('click', () => { root.querySelectorAll(`[data-option="${button.dataset.option}"]`).forEach((item) => item.classList.remove('selected')); button.classList.add('selected'); selections[button.dataset.option] = button.dataset.value; }));
  // root.querySelector('[data-detail-quantity="minus"]').addEventListener('click', () => { quantity = Math.max(1, quantity - 1); setText(root, '#detail-quantity', quantity); }); root.querySelector('[data-detail-quantity="plus"]').addEventListener('click', () => { quantity += 1; setText(root, '#detail-quantity', quantity); }); root.querySelector('#detail-add').addEventListener('click', () => addToCart(product.id, quantity, selections));
const quantityDisplay = root.querySelector('#detail-quantity');
const quantityInput = root.querySelector('#detail-qty');

const maxStock = Math.max(0, Number(product.currentStock || 0));
let quantity = maxStock > 0 ? 1 : 0;

setText(root, '#detail-stock', maxStock);

function updateQuantity() {
    quantityDisplay.textContent = quantity;
    quantityInput.value = quantity;
}

updateQuantity();

const minusButton = root.querySelector(
    '[data-detail-quantity="minus"]'
);

const plusButton = root.querySelector(
    '[data-detail-quantity="plus"]'
);

const addButton = root.querySelector('#detail-add');
const addForm = root.querySelector('.purchase-row');

if (maxStock === 0) {
    addButton.disabled = true;
    addButton.textContent = 'Out of stock';
}

minusButton.addEventListener('click', () => {
    quantity = Math.max(1, quantity - 1);
    updateQuantity();
});

plusButton.addEventListener('click', () => {
    if (quantity >= maxStock) {
        showToast(`Only ${maxStock} item(s) available.`, 'warning');
        return;
    }

    quantity++;
    updateQuantity();
});

addForm.addEventListener('submit', (event) => {
    if (maxStock === 0) {
        event.preventDefault();
        showToast('This product is out of stock.', 'warning');
        return;
    }

    updateQuantity();
});
  renderProductGrid(getProducts().filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3), 'related-product-grid');
}

function initCart() {
 // seedSampleCartFromHtml(); 
  const empty = document.getElementById('cart-empty'); const content = document.getElementById('cart-content'); if (!empty || !content) return;
  const cart = getCart(); setHidden(empty, cart.length > 0); setHidden(content, cart.length === 0); if (!cart.length) return;
  const rows = document.getElementById('cart-rows'); rows.replaceChildren(...cart.map(cartRow).filter(Boolean)); renderSummary(document.getElementById('cart-summary'));
}

function cartRow(item) {
  const product = getProduct(item.id); const fragment = cloneTemplate('cart-row-template'); if (!product || !fragment) return null;
  const row = fragment.querySelector('.cart-row'); row.dataset.cartId = item.id; row.dataset.cartSize = item.size; row.dataset.cartColor = item.color;
  const link = `product?id=${encodeURIComponent(product.id)}`; fragment.querySelector('[data-cart-link]').href = link; fragment.querySelector('[data-cart-link-title]').href = link;
  // const image = fragment.querySelector('[data-cart-image]'); image.src = product.image; image.alt = product.name;
  const image = fragment.querySelector('[data-cart-image]');
  image.src = resolveProductImage(product);
  image.alt = product.name;
  setText(fragment, '[data-cart-category]', product.category); setText(fragment, '[data-cart-link-title]', product.name); setText(fragment, '[data-cart-variant]', `${item.color}${item.size !== 'One size' ? ` · Size ${item.size}` : ''}`); setText(fragment, '[data-cart-unit-price]', formatMoney(product.price)); setText(fragment, '[data-cart-quantity]', item.quantity); setText(fragment, '[data-cart-line-total]', formatMoney(product.price * item.quantity)); return fragment;
}

function getTotals(discount = 0) { const subtotal = getCart().reduce((total, item) => { const product = getProduct(item.id); return total + (product ? product.price * item.quantity : 0); }, 0); const discountAmount = subtotal * discount; const shipping = subtotal === 0 || subtotal - discountAmount >= 100 ? 0 : 8; const tax = (subtotal - discountAmount) * 0.08; return { subtotal, discountAmount, shipping, tax, total: subtotal - discountAmount + shipping + tax }; }
function renderSummary(root, discount = 0) { if (!root) return; const totals = getTotals(discount); setText(root, '[data-summary-subtotal]', formatMoney(totals.subtotal)); setText(root, '[data-summary-shipping]', totals.shipping ? formatMoney(totals.shipping) : 'Free'); setText(root, '[data-summary-tax]', formatMoney(totals.tax)); setText(root, '[data-summary-total]', formatMoney(totals.total)); const discountRow = root.querySelector('[data-summary-discount-row]'); setHidden(discountRow, !totals.discountAmount); setText(root, '[data-summary-discount]', `−${formatMoney(totals.discountAmount)}`); }
//function updateCartItem(row, delta) { const cart = getCart(); const item = cart.find((entry) => entry.id === row.dataset.cartId && entry.size === row.dataset.cartSize && entry.color === row.dataset.cartColor); if (!item) return; item.quantity += delta; if (item.quantity <= 0) cart.splice(cart.indexOf(item), 1); saveCart(cart); initCart(); }
function updateCartItem(row, delta) {
  const cart = getCart();

  const item = cart.find((entry) =>
    entry.id === row.dataset.cartId &&
    entry.size === row.dataset.cartSize &&
    entry.color === row.dataset.cartColor
  );

  if (!item) {
    return;
  }

  const product = getProduct(item.id);
  const maxStock = Number(product?.currentStock || 0);
  const newQuantity = item.quantity + delta;

  if (newQuantity > maxStock) {
    showToast(`Only ${maxStock} item(s) available.`, 'warning');
    return;
  }

  item.quantity = newQuantity;

  if (item.quantity <= 0) {
    cart.splice(cart.indexOf(item), 1);
  }

  saveCart(cart);
  initCart();
}

function initCheckout() {
  seedSampleCartFromHtml(); 
  const form = document.getElementById('checkout-form'); const empty = document.getElementById('checkout-empty'); const content = document.getElementById('checkout-content'); if (!form || !empty || !content) return; const hasCart = getCart().length > 0; setHidden(empty, hasCart); setHidden(content, !hasCart); if (!hasCart) return;
  let discount = 0; const summary = document.getElementById('checkout-summary'); renderSummary(summary, discount); document.getElementById('apply-promo')?.addEventListener('click', () => { const code = document.getElementById('promo-code').value.trim().toUpperCase(); if (code === 'WELCOME20') { discount = 0.2; renderSummary(summary, discount); showToast('WELCOME20 applied — 20% off your order.', 'success'); } else showToast('Try WELCOME20 for 20% off your first order.', 'warning'); });
  form.addEventListener('submit', (event) => { event.preventDefault(); if (!form.checkValidity()) { form.classList.add('was-validated'); return; } const formData = Object.fromEntries(new FormData(form).entries()); const safeData = { ...formData, paymentLast4: String(formData.card).replace(/\D/g, '').slice(-4) }; delete safeData.card; delete safeData.cvc; const totals = getTotals(discount); localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ ...safeData, ...totals, orderNumber: `LX-${Date.now().toString().slice(-7)}`, itemCount: cartCount(), placedAt: new Date().toISOString() })); localStorage.removeItem(CART_KEY); window.location.href = 'order-success.html'; });
}

function initSuccess() { const root = document.getElementById('order-success'); if (!root) return; let order = null; try { order = JSON.parse(localStorage.getItem(LAST_ORDER_KEY)); } catch { } const template = document.getElementById(order ? 'success-template' : 'no-order-template'); if (!template) return; const fragment = template.content.cloneNode(true); if (order) { setText(fragment, '[data-success-order]', `Order placed · ${order.orderNumber}`); setText(fragment, '[data-success-name]', `Good choice, ${order.firstName || 'there'}.`); setText(fragment, '[data-success-email]', order.email); setText(fragment, '[data-success-total]', formatMoney(order.total)); setText(fragment, '[data-success-items]', order.itemCount); setText(fragment, '[data-success-delivery]', order.shipping ? '2–3 days' : 'Free delivery'); } root.replaceChildren(fragment); }
function initContact() { document.getElementById('contact-form')?.addEventListener('submit', (event) => { event.preventDefault(); const form = event.currentTarget; if (!form.checkValidity()) { form.classList.add('was-validated'); return; } form.reset(); showToast('Message received. We’ll be in touch soon.', 'success'); }); }
function bindGlobalEvents() { document.addEventListener('click', (event) => { const authButton = event.target.closest('[data-auth-action="logout"]'); if (authButton) { logout(); return; } const addButton = event.target.closest('[data-add-product]'); if (addButton) addToCart(addButton.dataset.addProduct); const cartButton = event.target.closest('[data-cart-action]'); if (!cartButton) return; const row = cartButton.closest('.cart-row'); if (cartButton.dataset.cartAction === 'remove') { saveCart(getCart().filter((item) => !(item.id === row.dataset.cartId && item.size === row.dataset.cartSize && item.color === row.dataset.cartColor))); initCart(); } if (cartButton.dataset.cartAction === 'increase') updateCartItem(row, 1); if (cartButton.dataset.cartAction === 'decrease') updateCartItem(row, -1); }); document.getElementById('newsletter-form')?.addEventListener('submit', (event) => { event.preventDefault(); event.currentTarget.reset(); showToast('You’re on the list. Welcome to the edit.', 'success'); }); }
function init() { document.querySelectorAll('#year').forEach((element) => element.textContent = new Date().getFullYear()); localStorage.removeItem(CART_KEY);updateCartCount(); updateAuthNav(); bindGlobalEvents(); initHome(); initProducts(); initProductDetail(); initCart(); initCheckout(); initSuccess(); initContact(); initLogin(); initRegister(); initProfile(); }
document.addEventListener('DOMContentLoaded', init);

const USERS_KEY = 'luxeUsers';
const CURRENT_USER_KEY = 'luxeCurrentUser';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; }
}

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)); } catch { return null; }
}

function setCurrentUser(user) {
  if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(CURRENT_USER_KEY);
}

function updateAuthNav() {
  const user = getCurrentUser();
  const signIn = document.getElementById('auth-signin');
  const profile = document.getElementById('auth-user');
  if (signIn) signIn.classList.toggle('d-none', Boolean(user));
  if (profile) profile.classList.toggle('d-none', !user);
  document.querySelectorAll('[data-user-name]').forEach((element) => { element.textContent = user?.name?.split(' ')[0] || 'Account'; });
}

function redirectAfterAuth(defaultPage = 'index.html') {
  const target = new URLSearchParams(window.location.search).get('next');
  window.location.href = target || defaultPage;
}

function initLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const error = document.getElementById('login-error');
    if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
    const values = Object.fromEntries(new FormData(form).entries());
    const user = getUsers().find((entry) => entry.username.toLowerCase() === values.username.trim().toLowerCase() && entry.password === values.password);
    if (!user) { error.textContent = 'That username or password does not match. Try again or create an account.'; error.classList.remove('d-none'); return; }
    setCurrentUser(user); redirectAfterAuth();
  });
}

function initRegister() {
  const form = document.getElementById('register-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const error = document.getElementById('register-error');
    if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
    const values = Object.fromEntries(new FormData(form).entries());
    const users = getUsers();
    if (users.some((entry) => entry.username.toLowerCase() === values.username.trim().toLowerCase())) { error.textContent = 'That username is already taken. Choose another one.'; error.classList.remove('d-none'); return; }
    const user = { name: values.name.trim(), username: values.username.trim(), email: values.email.trim(), password: values.password, address: values.address.trim() };
    users.push(user); localStorage.setItem(USERS_KEY, JSON.stringify(users)); setCurrentUser(user); redirectAfterAuth();
  });
}

function initProfile() {
  const card = document.getElementById('profile-card');
  const guest = document.getElementById('profile-guest');
  if (!card && !guest) return;
  const user = getCurrentUser();
  setHidden(card, !user); setHidden(guest, Boolean(user));
  if (!user) return;
  setText(document, '[data-profile-name]', user.name.split(' ')[0]); setText(document, '[data-profile-full-name]', user.name); setText(document, '[data-profile-username]', user.username); setText(document, '[data-profile-email]', user.email); setText(document, '[data-profile-address]', user.address);
}

function logout() {
  setCurrentUser(null); updateAuthNav();
  if (document.getElementById('profile-card')) initProfile();
  else window.location.href = 'index.html';
}

function resolveProductImage(product) {
  const value = String(product.image || '').trim();

  if (!value) {
    return '';
  }

  // Keep full external or absolute URLs unchanged
  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('/')
  ) {
    return value;
  }

  // If the database already contains the complete path,
  // do not add the path again.
  if (value.startsWith('uploads/products/')) {
    return `/${value}`;
  }

  // If Product.image contains only the filename:
  // toner.jpg -> /uploads/products/1/toner.jpg
  const fileName = value.split('/').pop();

  return `/uploads/products/${encodeURIComponent(product.id)}/${encodeURIComponent(fileName)}`;
}
function createBootstrapIcon(iconName, extraClass = '') {
  const icon = document.createElement('i');

  let value = String(iconName || '').trim().toLowerCase();

  if (!value) {
    return icon;
  }

  // Supports both:
  // bi-stars
  // bi bi-stars
  const classes = value.split(/\s+/);

  if (!classes.includes('bi')) {
    classes.unshift('bi');
  }

  icon.className = [...classes, extraClass]
    .filter(Boolean)
    .join(' ');

  icon.setAttribute('aria-hidden', 'true');

  return icon;
}
function renderCategoryLabel(root, selector, categoryName) {
  const element = root.querySelector(selector);

  if (!element) {
    return;
  }

  const category = getCategory(categoryName);

  element.replaceChildren(
    createBootstrapIcon(category.icon),
    document.createTextNode(` ${categoryName}`)
  );
}
