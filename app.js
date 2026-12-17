import { shop, shippingFeePaise, offers, welcomeOffer, banners, ingredients, concerns, products, sampleReviews, guides } from './data.js';
import { razorpayMode, payWithRazorpay } from './razorpay.js';

const $ = selector => document.querySelector(selector);
const main = $('#main');
const dialog = $('#overlay');
const query = new URLSearchParams(location.search);
const page = query.get('page') || 'home';
const productById = id => products.find(product => product.id === id);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('herbamons-' + key)) ?? fallback; }
  catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem('herbamons-' + key, JSON.stringify(value)); } catch {}
};
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const url = (pageName, params = {}) => '?' + new URLSearchParams({ page: pageName, ...params });
const price = value => value == null ? '[₹PRICE]' : '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
const logo = '<a class="logo" href="./"><img width="64" height="64" src="logo/herbamons-logo-transparent.png" alt="Herbamons home"></a>';
const paths = {
  leaf: 'M20 4C9 3 3 9 5 16c7 3 15-1 15-12ZM4 21c3-6 7-9 12-13',
  sprout: 'M12 22v-9M12 15C5 15 3 11 3 6c6 0 9 3 9 9Zm0-2c0-6 3-9 9-9 0 5-3 9-9 9Z',
  flower: 'M12 9c-7-9-11 3-4 3-7 4 2 12 4 4 3 8 11 0 4-4 7 0 3-12-4-3Z M12 12h.01',
  sun: 'M12 3v2m0 14v2M3 12h2m14 0h2M6 6l1 1m10 10 1 1M6 18l1-1M17 7l1-1M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  spark: 'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z',
  drop: 'M12 2c3 5 7 9 7 13a7 7 0 1 1-14 0c0-4 4-8 7-13Z',
  gift: 'M3 10h18v4H3zM5 14v7h14v-7M12 10v11m0-11c-8 0-8-7-4-6 2 0 4 6 4 6Zm0 0c8 0 8-7 4-6-2 0-4 6-4 6Z',
  heart: 'M12 20 4 12C-2 6 7 1 12 7c5-6 14-1 8 5Z',
  bag: 'M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 1 1 16 0Z',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  home: 'M3 11 12 3l9 8m-2-2v12H5V9m5 12v-6h4v6',
  close: 'm5 5 14 14M19 5 5 19',
  truck: 'M2 5h13v12H2zM15 9h4l3 4v4h-7M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  chat: 'M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4ZM8 8c0 4 4 8 8 8l1-3-3-1-1 2-3-3 2-1-1-3-3 1Z',
  check: 'm4 12 5 5L20 6'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[name] + '"/></svg>';
const round = name => '<span class="round">' + icon(name) + '</span>';
const largeImageSize = name => ['soap-duo', 'soap-trio'].includes(name) ? 1536 : 1920;
const img = (name, alt, eager = false, sizes = '(max-width: 760px) 100vw, 50vw') => {
  const base = 'web/herbamons-' + name;
  const widths = name === 'soap-pack' ? [720, 1440] : [960, largeImageSize(name)];
  return '<img src="' + base + '-960.webp" srcset="' + base + '-960.webp ' + widths[0] + 'w, ' + base + '-' + largeImageSize(name) + '.webp ' + widths[1] + 'w" sizes="' + sizes + '" alt="' + escape(alt) + '" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
};
const link = (label, target, params, cls = '') => '<a class="' + cls + '" href="' + escape(url(target, params)) + '">' + escape(label) + '</a>';
const button = (label, action, attrs = '', cls = 'btn') => '<button type="button" class="' + cls + '" data-action="' + action + '" ' + attrs + '>' + label + '</button>';
const stepper = (value = 1, id = '') => '<div class="stepper" data-quantity' + (id ? ' data-cart-id="' + id + '"' : '') + '>' + button('−', 'step', 'data-change="-1" aria-label="Decrease quantity"', '') + '<output>' + value + '</output>' + button('+', 'step', 'data-change="1" aria-label="Increase quantity"', '') + '</div>';
const options = (items, selected = '') => items.map(item => {
  const [value, label] = Array.isArray(item) ? item : [item, item];
  return '<option value="' + escape(value) + '"' + (value === selected ? ' selected' : '') + '>' + escape(label) + '</option>';
}).join('');
let cart = read('cart', {});
let wishlist = read('wishlist', []);
let coupon = read('coupon', '');
let bannerIndex = 0;
let offerIndex = 0;
let galleryIndex = 0;
let toastTimer;
let lastOpener;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const totalQuantity = () => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
const showToast = message => {
  $('#toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').textContent = '', 3200);
};
const discount = product => product.price != null && product.mrp > product.price ? Math.round(100 * (1 - product.price / product.mrp)) : 0;
const priceBlock = product => '<div class="price">' + price(product.price) + (product.mrp > product.price ? '<del>' + price(product.mrp) + '</del>' : '') + (discount(product) ? '<span class="sale discount">' + discount(product) + '% off</span>' : '') + '</div>';
const rating = product => product.rating == null ? '<span class="rating">No customer ratings yet</span>' : '<span class="rating"><span class="stars" aria-hidden="true">★</span> ' + escape(product.rating) + ' · ' + escape(product.reviewCount) + ' reviews</span>';
const productImage = (product, secondary = false) => {
  return img(product.gallery[secondary ? 1 : 0], secondary ? '' : product.name, false, '(max-width: 760px) 50vw, 25vw');
};
const productCard = product => '<article class="card">' +
  (product.badge || discount(product) ? '<span class="badge' + (discount(product) ? ' sale' : '') + '">' + (discount(product) ? discount(product) + '% off' : escape(product.badge)) + '</span>' : '') +
  button(icon('heart'), 'wish', 'data-id="' + product.id + '" aria-label="Save ' + escape(product.name) + ' to wishlist" aria-pressed="' + wishlist.includes(product.id) + '"', 'icon-btn heart') +
  '<a class="card-photo" aria-label="View ' + escape(product.name) + '" href="' + escape(url('product', { id: product.id })) + '">' + productImage(product) + (product.gallery[1] ? productImage(product, true) : '') + '</a><div class="card-body"><span class="eyebrow">' + escape(product.range) + '</span><h3>' + link(product.name, 'product', { id: product.id }) + '</h3><p>' + escape(product.benefit) + '</p>' + rating(product) + '<small>' + (product.weight == null ? '[WEIGHT g]' : product.weight + ' g') + '</small>' + priceBlock(product) + '</div><div class="card-buy" data-buy>' + stepper() + button('Add to Cart', 'add', 'data-id="' + product.id + '"') + '</div></article>';
const navLinks = [
  ['Shop All', 'shop'], ['Combos & Gift Sets', 'shop', { category: 'Combos & Gift Sets' }],
  ['Electro Homeopathy', 'electro'], ['Our Story', 'story'], ['Blog', 'blog']
];
const menuLinks = group => (group === 'concern' ? concerns.map(item => item.label) : ingredients.map(item => item.name)).map(item => link(item, 'shop', { [group]: item })).join('');
$('#header').innerHTML = '<div class="wrap header-row">' + button(icon('menu'), 'menu', 'aria-label="Open menu"', 'icon-btn hamburger') + logo +
  '<form class="search" action="./" role="search">' + icon('search') + '<input type="hidden" name="page" value="shop"><input id="search" name="q" type="search" autocomplete="off" placeholder="Search soaps, ingredients…" aria-label="Search products"><div class="search-results" id="suggestions"></div></form>' +
  '<div class="head-actions">' + link(icon('user'), 'account') + '<a class="icon-btn desktop-only" href="?page=wishlist" aria-label="Wishlist">' + icon('heart') + '</a>' +
  button(icon('bag') + '<span class="count" data-count></span>', 'cart', 'aria-label="Open cart"', 'icon-btn cart-button') + '</div></div>' +
  '<nav class="desktop-nav" aria-label="Main navigation">' + link('Shop All', 'shop') +
  '<details><summary>Shop by Concern</summary><div class="mega">' + menuLinks('concern') + '</div></details><details><summary>Shop by Ingredient</summary><div class="mega">' + menuLinks('ingredient') + '</div></details>' + navLinks.slice(1).map(([label, target, params]) => link(label, target, params)).join('') + '</nav>';
$('.head-actions a').outerHTML = '<a class="icon-btn desktop-only" href="?page=account" aria-label="Account">' + icon('user') + '</a>';

const footerLinks = {
  Company: [['Our Story', 'story'], ['Electro Homeopathy', 'electro'], ['Ingredients Glossary', 'ingredients'], ['Blog', 'blog']],
  Shop: navLinks.slice(0, 2).concat([['Bestsellers', 'shop', { badge: 'Bestseller' }], ['Offers', 'offers']]),
  Help: [['FAQ', 'faq'], ['Contact Us', 'contact'], ['Track Order', 'track']],
  Policies: [['Privacy', 'privacy'], ['Terms & Conditions', 'terms'], ['Shipping', 'shipping'], ['Return & Refund', 'returns']]
};
$('#footer').innerHTML = '<div class="wrap"><div class="footer-grid"><div>' + logo + '<p>Pure by Nature, Made with Care</p><a href="#newsletter" data-action="newsletter-link">Newsletter signup</a><a href="https://wa.me/91' + shop.phone + '">WhatsApp</a></div>' +
  Object.entries(footerLinks).map(([label, links]) => '<div><h3>' + label + '</h3>' + links.map(([name, target, params]) => link(name, target, params)).join('') + '</div>').join('') +
  '</div><div class="footer-end"><p>Made with care in India · © Herbamons</p><p aria-label="Payment methods planned">UPI · Cards · Net Banking · Wallets · COD</p></div></div>';
$('#mobile').innerHTML = '<a href="./">' + icon('home') + 'Home</a>' +
  [['bag', 'Shop', 'shop'], ['gift', 'Offers', 'offers'], ['user', 'Account', 'account']].map(([symbol, label, target]) => '<a href="' + url(target) + '">' + icon(symbol) + label + '</a>').join('') +
  button(icon('bag') + '<span>Cart (<span data-count></span>)</span>', 'cart', '', '');
$('.whatsapp').innerHTML = icon('chat');
const updateCount = () => document.querySelectorAll('[data-count]').forEach(node => node.textContent = totalQuantity());
updateCount();

function changeOffer(index) {
  offerIndex = (index + offers.length) % offers.length;
  const offer = offers[offerIndex];
  $('#announcement').textContent = offer.title + (offer.code ? ' · ' + offer.code : '') + (offer.sample ? ' · Sample offer' : '');
}
changeOffer(0);
if (!reduceMotion) setInterval(() => { if (!$('.announcement').matches(':hover,:focus-within') && !document.hidden) changeOffer(offerIndex + 1); }, 6500);

function sectionHead(title, subtitle = '', extra = '') {
  return '<div class="section-head"><div><h2>' + title + '</h2>' + (subtitle ? '<p class="muted">' + subtitle + '</p>' : '') + '</div>' + extra + '</div>';
}
function rail(title, items, id, subtitle = '') {
  const controls = '<div class="rail-actions">' + button('‹', 'rail', 'data-target="' + id + '" data-change="-1" aria-label="Scroll ' + title + ' back"', 'icon-btn') + button('›', 'rail', 'data-target="' + id + '" data-change="1" aria-label="Scroll ' + title + ' forward"', 'icon-btn') + '</div>';
  return sectionHead(title, subtitle, controls) + '<div class="rail" id="' + id + '" tabindex="0" aria-label="' + title + '">' + items.join('') + '</div>';
}
const ingredientTiles = items => '<div class="tiles">' + items.map(item => '<article class="tile">' + round(item.icon) + '<h3>' + link(item.name, 'shop', { ingredient: item.name }) + '</h3><em>' + escape(item.botanical) + '</em><p>' + escape(item.note) + '</p></article>').join('') + '</div>';
const guideTiles = () => '<div class="tiles">' + guides.map(item => '<article class="tile">' + round(item.icon) + '<h3>' + link(item.title, 'blog', { id: item.id }) + '</h3><p>' + item.excerpt + '</p></article>').join('') + '</div>';
const reviewsCards = reviews => reviews.map(item => '<article class="tile"><div class="placeholder">Review photo placeholder</div><span class="stars" aria-label="' + item.stars + ' out of 5 stars">' + '★'.repeat(item.stars) + '☆'.repeat(5 - item.stars) + '</span><p>“' + escape(item.text) + '”</p><small>' + escape(item.author) + '</small></article>');
const newsletter = '<section class="section newsletter" id="newsletter"><div class="wrap"><span class="eyebrow">LETTERS FROM OUR WORKSHOP</span><h2>A little natural care in your inbox</h2><p>Get updates and 10% off your first order.</p><form data-form="newsletter"><label><span>Email address</span><input name="email" type="email" placeholder="you@example.com" autocomplete="email" required></label><button class="btn">Sign up</button></form><p class="form-result" role="status"></p></div></section>';
function renderHero(index) {
  bannerIndex = (index + banners.length) % banners.length;
  const banner = banners[bannerIndex];
  $('#hero-copy').innerHTML = '<span class="eyebrow">' + banner.label + '</span><h1>' + escape(banner.title) + '</h1><span class="rule"></span><p>' + banner.text + '</p><a class="btn" href="' + escape(banner.link) + '">' + banner.action + '</a>';
  $('#hero-media').innerHTML = img(banner.image, bannerIndex === 1 ? 'Medicated Herbal Soap packaging' : 'Herbal Care Gift Box and soap', true);
  document.querySelectorAll('[data-action="slide"]').forEach((control, i) => {
    control.classList.toggle('active', i === bannerIndex);
    control.setAttribute('aria-pressed', i === bannerIndex);
  });
}
const handmadeSteps = [
  ['Choose the botanicals', 'Neem, aloe vera and turmeric are part of our Medicated Herbal Soap blend.', 'leaf'],
  ['Pour by hand', 'We pour and shape the soap in small batches.', 'drop'],
  ['Let the bars cure', 'The bars rest before they are ready to be packed.', 'sun'],
  ['Pack with care', 'We prepare individual bars for everyday use and pack sets for gifting.', 'gift']
];
const handmadeTiles = () => '<div class="tiles">' + handmadeSteps.map(([title, description, symbol]) =>
  '<article class="tile">' + round(symbol) + '<h3>' + title + '</h3><p>' + description + '</p></article>').join('') + '</div>';

function home() {
  const shortcuts = [
    ['Bestsellers', 'spark', { badge: 'Bestseller' }], ['New Launch', 'sun', { badge: 'New' }],
    ...[concerns[0], concerns[1], concerns[3]].map(item => [item.label, item.icon, { concern: item.label }]),
    ...ingredients.slice(0, 3).map(item => [item.name, item.icon, { ingredient: item.name }]),
    ['Gift Box', 'gift', { category: 'Combos & Gift Sets' }]
  ];
  const trust = [['Natural Ingredients', 'leaf'], ['Gentle on Skin', 'drop'], ['Eco Friendly', 'sprout'], ['Hand Crafted', 'flower'], ['Free Shipping From ' + price(shop.freeShipping), 'truck'], ['COD Option', 'bag'], ['Returns Information', 'check']];
  main.innerHTML = '<section class="hero" aria-label="Featured collections"><div class="hero-copy" id="hero-copy"></div><div class="hero-media" id="hero-media"></div><div class="hero-controls">' +
    button('‹', 'slide-prev', 'aria-label="Previous slide"') + banners.map((_, index) => button('<span class="dot"></span>', 'slide', 'data-index="' + index + '" aria-label="Show slide ' + (index + 1) + '"', '')).join('') +
    button('›', 'slide-next', 'aria-label="Next slide"') + '</div></section>' +
    '<nav class="wrap shortcut-list" aria-label="Shop shortcuts">' + shortcuts.map(([label, symbol, params]) => '<a class="shortcut" href="' + escape(url('shop', params)) + '">' + round(symbol) + escape(label) + '</a>').join('') + '</nav>' +
    '<section class="section wrap">' + rail('Most Loved', [products[0], products[1], products[4], products[2], products[3]].map(productCard), 'most-loved', 'Herbal bars and thoughtful gifts for everyday care.') + '</section>' +
    '<section class="section sage"><div class="wrap">' + sectionHead('Shop by Concern') + '<div class="tiles">' +
    concerns.map(item => '<a class="tile concern" href="' + escape(url('shop', { concern: item.label })) + '">' + round(item.icon) + '<h3>' + escape(item.name) + '</h3><strong>' + item.tip + '</strong></a>').join('') + '</div></div></section>' +
    '<section class="section wrap">' + sectionHead('Ingredient Spotlight') + ingredientTiles(ingredients) + '</section>' +
    '<div class="trust wrap">' + trust.map(([label, symbol]) => '<span>' + icon(symbol) + label + '</span>').join('') + '</div>' +
    '<section class="section wrap">' + sectionHead('Handmade, the Herbamons Way', '', link('Our Story', 'story', {}, 'btn alt')) + handmadeTiles() +
    '</section><section class="section sage"><div class="wrap">' + rail('Combos & Gift Sets', products.filter(product => product.category === 'Combos & Gift Sets').map(productCard), 'combos') + '</div></section>' +
    '<section class="section wrap">' + rail('Customer Reviews', reviewsCards(sampleReviews), 'home-reviews', 'Sample reviews for layout preview.') + '</section>' +
    '<section class="section sage"><div class="wrap">' + sectionHead('Skin-care Guides', '', link('Read the Blog', 'blog', {}, 'btn alt')) + guideTiles() + '</div></section>' +
    '<section class="section wrap">' + sectionHead('From Instagram') + '<div class="placeholder">Instagram feed placeholder</div></section>' + newsletter;
  $('.hero-controls button:first-child').className = '';
  $('.hero-controls button:last-child').className = '';
  renderHero(0);
  if (!reduceMotion) setInterval(() => { if (!$('.hero').matches(':hover,:focus-within') && !document.hidden && !dialog.open) renderHero(bannerIndex + 1); }, 8500);
}
function pageBanner(title, description = '', parent = '') {
  document.title = title + ' | Herbamons®';
  const meta = document.querySelector('meta[name="description"]');
  if (description) meta.content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = meta.content;
  return '<section class="page-banner"><div class="wrap"><div class="crumb"><a href="./">Home</a>' + (parent ? ' / ' + link(parent, 'shop') : '') + ' / ' + escape(title) + '</div><h1>' + escape(title) + '</h1>' + (description ? '<p>' + escape(description) + '</p>' : '') + '</div></section>';
}
const matches = (product, search) => [product.name, product.range, product.category, ...product.ingredients, ...product.concerns].join(' ').toLowerCase().includes(search.toLowerCase().trim());
function collection() {
  const categories = [...new Set(products.map(product => product.category))];
  const search = query.get('q') || '';
  const title = search ? 'Search results' : query.get('category') || 'Shop All';
  const filters = [
    ['category', 'Category', categories], ['concern', 'Concern', concerns.map(item => item.label)], ['ingredient', 'Ingredient', ingredients.map(item => item.name)],
    ['skin', 'Skin Type', [...new Set(products.flatMap(product => product.skinTypes))]], ['price', 'Price', [['under', 'Under ₹300'], ['mid', '₹300–₹599'], ['over', '₹600 and above']]], ['rating', 'Rating', [['4', '4 stars and above'], ['5', '5 stars']]]
  ];
  const field = ([key, label, values]) => '<label>' + label + '<select name="' + key + '">' + options([['', 'All'], ...values], query.get(key) || '') + '</select></label>';
  const sorts = [['popular', 'Popular'], ['newest', 'Newest'], ['price-low', 'Price · low to high'], ['price-high', 'Price · high to low'], ['rating', 'Rating']];
  main.innerHTML = pageBanner(title, search ? 'Results for “' + search + '”' : 'Handmade herbal soaps and gifts for everyday care.') +
    '<section class="wrap section listing"><aside class="filter"><form id="filters"><h3>Filters</h3>' + filters.map(field).join('') + link('Clear filters', 'shop', search ? { q: search } : {}) + '</form></aside><div><div class="toolbar"><p id="result-count" role="status"></p><label>Sort <select name="sort" id="sort">' + options(sorts, query.get('sort') || 'popular') + '</select></label></div><div class="grid" id="catalogue"></div></div></section>';
  const update = () => {
    const values = new FormData($('#filters'));
    const filtered = products.filter(product => {
      const [category, concern, ingredient, skin, cost, stars] = [...values.values()];
      return (!search || matches(product, search)) && (!category || category === product.category) && (!concern || product.concerns.includes(concern)) &&
        (!ingredient || product.ingredients.includes(ingredient)) && (!skin || product.skinTypes.includes(skin)) &&
        (!cost || product.price != null && (cost === 'under' ? product.price < 300 : cost === 'mid' ? product.price >= 300 && product.price < 600 : product.price >= 600)) &&
        (!stars || product.rating >= Number(stars)) && (!query.get('badge') || product.badge === query.get('badge'));
    });
    const sort = $('#sort').value;
    if (sort === 'newest') filtered.sort((a, b) => Number(b.badge === 'New') - Number(a.badge === 'New'));
    if (sort === 'rating') filtered.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
    if (sort.startsWith('price')) filtered.sort((a, b) => a.price == null ? Number(b.price != null) : b.price == null ? -1 : (a.price - b.price) * (sort === 'price-low' ? 1 : -1));
    $('#result-count').textContent = filtered.length + (filtered.length === 1 ? ' product' : ' products');
    $('#catalogue').innerHTML = filtered.length ? filtered.map(productCard).join('') : '<p class="empty">No products match these filters.</p>';
    const params = new URLSearchParams({ page: 'shop' });
    if (search) params.set('q', search);
    if (query.get('badge')) params.set('badge', query.get('badge'));
    for (const [key, value] of values) if (value) params.set(key, value);
    if (sort !== 'popular') params.set('sort', sort);
    history.replaceState(null, '', '?' + params);
  };
  $('#filters').addEventListener('change', update);
  $('#sort').addEventListener('change', update);
  update();
}
const offerLines = () => [...offers, welcomeOffer].map(offer => '<div class="offer-line"><div><strong>' + escape(offer.title) + '</strong>' + (offer.code ? ' · ' + escape(offer.code) : '') + (offer.sample ? '<br><small>Sample offer</small>' : '') + '</div>' + (offer.code ? button('Copy code', 'copy', 'data-code="' + escape(offer.code) + '"', 'btn alt') : '') + '</div>').join('');
function faq() {
  return '<details><summary>How often can I use the soap?</summary><div>Use it as part of your daily cleansing routine if it suits your skin. Stop use if irritation occurs.</div></details><details><summary>How should I store the bar?</summary><div>Keep it dry between uses on a well-drained soap dish.</div></details><details><summary>How can I ask about an ingredient?</summary><div>' + link('Contact us', 'contact') + ' for the latest ingredient information.</div></details>';
}
function gallery(product) {
  $('#gallery-main').innerHTML = img(product.gallery[galleryIndex], product.name + ' · view ' + (galleryIndex + 1), true);
  document.querySelectorAll('[data-action="gallery"]').forEach((control, i) => control.setAttribute('aria-pressed', i === galleryIndex));
}
function productPage(product) {
  document.title = product.name + ' | Herbamons®';
  document.querySelector('meta[name="description"]').content = product.benefit;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = product.benefit;
  document.querySelector('meta[property="og:type"]').content = 'product';
  document.querySelector('meta[property="og:image"]').content = new URL('web/herbamons-' + product.gallery[0] + '-' + largeImageSize(product.gallery[0]) + '.webp', location.href).href;
  const schema = { '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.benefit, image: new URL('web/herbamons-' + product.gallery[0] + '-' + largeImageSize(product.gallery[0]) + '.webp', location.href).href, sku: product.id, brand: { '@type': 'Brand', name: 'Herbamons' } };
  if (product.price != null) schema.offers = { '@type': 'Offer', price: product.price, priceCurrency: shop.currency, url: location.href };
  if (product.rating != null && product.reviewCount > 0) schema.aggregateRating = { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount };
  const metadata = document.createElement('script');
  metadata.type = 'application/ld+json';
  metadata.textContent = JSON.stringify(schema);
  document.head.append(metadata);
  const previous = read('recent', []).filter(id => id !== product.id);
  save('recent', [product.id, ...previous].slice(0, 8));
  const related = products.filter(item => item.id !== product.id);
  const properties = [
    ['Description', '<p>' + escape(product.benefit) + ' Part of our ' + escape(product.range) + ' range.</p>'],
    ['Key Ingredients', product.ingredients.length ? ingredientTiles(ingredients.filter(item => product.ingredients.includes(item.name))) : '<p>[FULL INGREDIENT LIST]</p>'],
    ['Benefits', '<p>' + (product.ingredients.length ? 'Cleanses skin and helps leave it feeling fresh and soft.' : escape(product.benefit)) + '</p>'],
    ['How to Use', '<p>Lather on wet skin, rinse well and pat dry. Let the bar drain between uses.</p>'],
    ['Who Is It For', '<p>' + escape(product.skinTypes.join(', ')) + '.' + (product.concerns.length ? ' Made for skin prone to ' + escape(product.concerns.join(', ').toLowerCase()) + '. Patch test before regular use if your skin is sensitive.' : '') + '</p>'],
    ['Full Ingredient List', '<p>' + escape(product.fullIngredients ?? '[FULL INGREDIENT LIST]') + '</p>'],
    ['FAQs', '<div class="accordions">' + faq() + '</div>'],
    ['Shipping & Returns', '<p>' + link('Shipping information', 'shipping') + ' · ' + link('Return & Refund', 'returns') + '</p>']
  ];
  const packOptions = [[product.id === 'handmade' ? 'handmade' : 'medicated', '1 pack'], ['duo', '2 pack'], ['trio', '3 pack'], ['gift', 'Gift Box']];
  const identifier = 'data-id="' + product.id + '"';
  main.innerHTML = '<section class="wrap section"><div class="crumb"><a href="./">Home</a> / ' + link('Shop', 'shop') + ' / ' + escape(product.name) + '</div><div class="product-layout"><div><button type="button" class="gallery-main" id="gallery-main" data-action="zoom" aria-label="Zoom product photo"></button><div class="thumbs">' +
    product.gallery.map((image, i) => button(img(image, 'Product view ' + (i + 1), false, '64px'), 'gallery', 'data-index="' + i + '" aria-label="Show product view ' + (i + 1) + '"', '')).join('') +
    '</div>' + (product.illustrated ? '<small>AI-generated product illustration</small>' : '') + '</div><div class="product-info"><span class="eyebrow">' + escape(product.range) + '</span><h1>' + escape(product.name) + '</h1>' + rating(product) + '<p>' + escape(product.benefit) + '</p>' +
    priceBlock(product) + '<small>Inclusive of all taxes · ' + (product.weight == null ? '[WEIGHT g]' : product.weight + ' g') + '</small>' +
    '<div><strong>Choose a pack</strong><div class="pack">' + packOptions.map(([id, label]) => link(label, 'product', { id }, 'btn alt' + (id === product.id ? ' selected' : ''))).join('') + '</div></div>' +
    '<div class="product-actions" data-buy>' + stepper() + button('Add to Cart', 'add', identifier) + button('Buy Now', 'buy', identifier, 'btn alt') + button(icon('heart'), 'wish', identifier + ' aria-label="Save to wishlist" aria-pressed="' + wishlist.includes(product.id) + '"', 'icon-btn product-wish') + '</div>' +
    '<form data-form="pincode" class="inline-form"><label>Delivery pincode<input name="pincode" autocomplete="postal-code" inputmode="numeric" pattern="[1-9][0-9]{5}" maxlength="6" required></label><button class="btn alt">Check</button></form><p class="form-result" role="status"></p>' +
    '<div><h3>Offers</h3>' + offerLines() + '</div></div></div></section>' +
    '<section class="wrap section"><div class="accordions">' + properties.map(([title, content], i) => '<details' + (i === 0 ? ' open' : '') + '><summary>' + title + '</summary><div>' + content + '</div></details>').join('') + '</div></section>' +
    '<section class="section sage"><div class="wrap">' + sectionHead('Frequently Bought Together') + '<div class="grid">' + [product, related[0]].map(productCard).join('') + '</div><div class="product-actions">' + button('Add both to cart', 'add-pair', 'data-id="' + product.id + '" data-extra="' + related[0].id + '"') + '</div></div></section>' +
    '<section class="section wrap">' + rail('You May Also Like', related.map(productCard), 'related') + '</section>' +
    (previous.length ? '<section class="section wrap">' + rail('Recently Viewed', previous.map(productById).filter(Boolean).map(productCard), 'recent') + '</section>' : '') +
    '<section class="section wrap" id="reviews"></section><div class="mobile-buy">' + priceBlock(product) + button('Add to Cart', 'add', identifier) + '</div>';
  gallery(product);
  renderReviews(product);
}
function renderReviews(product, filter = '', sort = 'newest', photos = false) {
  const local = read('reviews', {})[product.id] || [];
  let reviews = [...local, ...sampleReviews].filter(item => (!filter || item.stars === Number(filter)) && (!photos || item.photo));
  if (sort === 'highest') reviews.sort((a, b) => b.stars - a.stars);
  const breakdown = [5, 4, 3, 2, 1].map(stars => '<label><span>' + stars + '★</span><progress max="' + Math.max(local.length, 1) + '" value="' + local.filter(item => item.stars === stars).length + '"></progress><span>' + local.filter(item => item.stars === stars).length + '</span></label>').join('');
  $('#reviews').innerHTML = sectionHead('Reviews', 'Sample reviews are labelled. Your preview reviews stay on this browser.', button('Write a Review', 'review', 'data-id="' + product.id + '"', 'btn alt')) +
    '<div class="review-summary">' + breakdown + '</div><div class="toolbar"><label>Rating<select id="review-filter">' + options([['', 'All ratings'], '5', '4', '3', '2', '1'], filter) + '</select></label><label>Sort<select id="review-sort">' + options([['newest', 'Newest'], ['highest', 'Highest rating']], sort) + '</select></label><label><input type="checkbox" id="review-photos"' + (photos ? ' checked' : '') + '> Photo reviews</label></div><div class="tiles">' + (reviews.length ? reviewsCards(reviews).join('') : '<p>No reviews match this filter.</p>') + '</div>';
  for (const control of ['#review-filter', '#review-sort', '#review-photos']) $(control).addEventListener('change', () => {
    renderReviews(product, $('#review-filter').value, $('#review-sort').value, $('#review-photos').checked);
    $(control).focus();
  });
}
function setQuantity(id, quantity) {
  if (!productById(id)) return;
  if (quantity <= 0) delete cart[id];
  else cart[id] = Math.min(quantity, 99);
  save('cart', cart);
  updateCount();
}
const cartEntries = () => Object.entries(cart).map(([id, quantity]) => ({ product: productById(id), quantity })).filter(entry => entry.product);
function totals() {
  const entries = cartEntries();
  const subtotal = entries.some(({ product }) => product.price == null) ? null : entries.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  const applied = [...offers, welcomeOffer].find(offer => offer.code && offer.code === coupon && totalQuantity() >= offer.minimum && (!offer.firstOrder || !read('order-ids', []).length));
  const savings = subtotal == null ? null : applied ? Math.round(subtotal * applied.percent) / 100 : 0;
  const shipping = subtotal == null ? shop.shippingFee : shippingFeePaise(Math.round(subtotal * 100)) / 100;
  return { subtotal, savings, shipping, total: subtotal == null || shipping == null ? null : subtotal - savings + shipping, applied };
}
function summary() {
  const { subtotal, savings, total, shipping, applied } = totals();
  return '<div class="stack"><div class="summary-line"><span>Subtotal</span><strong>' + price(subtotal) + '</strong></div>' +
    (applied ? '<div class="summary-line"><span>Discount · ' + escape(applied.code) + '</span><strong>' + (savings == null ? applied.percent + '%' : '−' + price(savings)) + '</strong></div>' : '') +
    '<div class="summary-line"><span>Shipping</span><strong>' + (shipping == null ? 'Pending' : shipping === 0 ? 'Free' : price(shipping)) + '</strong></div><div class="summary-line"><span>Estimated total</span><strong>' + price(total) + '</strong></div></div>';
}
function openDialog(title, html, drawer = false, preserve = false) {
  if (!dialog.open) lastOpener = document.activeElement;
  dialog.className = drawer ? 'drawer' : '';
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  const top = dialog.scrollTop;
  dialog.innerHTML = '<div class="dialog-head"><h2 id="dialog-title">' + title + '</h2>' + button(icon('close'), 'close', 'aria-label="Close dialog"', 'icon-btn') + '</div>' + html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = preserve ? top : 0;
}
function renderCart(preserve = false) {
  const entries = cartEntries();
  const { subtotal } = totals();
  const remaining = subtotal == null ? null : Math.max(0, shop.freeShipping * 100 - Math.round(subtotal * 100)) / 100;
  const upsell = products.find(item => !cart[item.id]);
  const rows = entries.map(({ product, quantity }) => '<div class="cart-row">' + img(product.gallery[0], product.name, false, '62px') + '<div><strong>' + link(product.name, 'product', { id: product.id }) + '</strong><br>' + stepper(quantity, product.id) + '</div><div><strong>' + price(product.price == null ? null : product.price * quantity) + '</strong><br>' + button('Remove', 'remove', 'data-id="' + product.id + '"', '') + '</div></div>').join('');
  const progress = '<div class="notice">' + (remaining == null ? 'Free shipping from ' + price(shop.freeShipping) : remaining ? 'Add ' + price(remaining) + ' more for free delivery.' : 'Your cart qualifies for free delivery.') + '<progress aria-label="Free shipping progress" max="' + shop.freeShipping + '" value="' + (remaining == null ? 0 : shop.freeShipping - remaining) + '"></progress></div>';
  openDialog('Your Cart', entries.length ? '<div class="stack">' + progress + '<div>' + rows + '</div><form data-form="coupon" class="inline-form"><label>Coupon code<input name="code" value="' + escape(coupon) + '" required></label><button class="btn alt">Apply</button>' + (coupon ? button('Remove coupon', 'remove-coupon', '', 'btn alt') : '') + '</form><p class="form-result" role="status"></p>' +
    (upsell ? '<div class="notice"><strong>Complete your routine</strong><div class="offer-line">' + link(upsell.name, 'product', { id: upsell.id }) + button('Add', 'add', 'data-id="' + upsell.id + '"', 'btn alt') + '</div></div>' : '') +
    summary() + link('Continue to Checkout', 'checkout', {}, 'btn') + '</div>' : '<p>Your cart is empty.</p><p>' + link('Explore the shop', 'shop', {}, 'btn') + '</p>', true, preserve);
}

const knownPincodes = { 110001: ['New Delhi', 'Delhi'], 221001: ['Varanasi', 'Uttar Pradesh'], 380001: ['Ahmedabad', 'Gujarat'], 400001: ['Mumbai', 'Maharashtra'], 560001: ['Bengaluru', 'Karnataka'], 700001: ['Kolkata', 'West Bengal'] };
const field = (label, name, attrs = '') => '<label>' + label + '<input name="' + name + '" ' + attrs + ' required></label>';
const contactField = () => field('Email or mobile number', 'contact', 'autocomplete="username" maxlength="254"');
let checkoutVerification;
const otpEndpoint = '/.netlify/functions/checkout-otp';
const otpStatus = () => fetch(otpEndpoint).then(response => response.json()).catch(() => ({ enabled: false }));
async function checkoutOtp(body) {
  const response = await fetch(otpEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Verification is currently unavailable.');
  return data;
}
function buttonElementForNewCode() {
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'btn alt';
  control.dataset.resendCode = '';
  control.textContent = 'Resend code or change contact';
  control.addEventListener('click', () => {
    const form = control.form;
    const code = form.elements.code;
    code.value = '';
    code.disabled = true;
    code.parentElement.parentElement.hidden = true;
    form.elements.contact.readOnly = false;
    form.querySelector('button[type="submit"]').textContent = 'Send code';
    form.elements.contact.focus();
    control.remove();
  });
  return control;
}
const addressFields = () => field('Full name', 'name', 'autocomplete="name"') + field('Street address', 'street', 'autocomplete="street-address"') + field('Pincode', 'pincode', 'inputmode="numeric" autocomplete="postal-code" pattern="[1-9][0-9]{5}" maxlength="6"') + field('City', 'city', 'autocomplete="address-level2"') + field('State', 'state', 'autocomplete="address-level1"');
const accountPhone = () => sessionStorage.getItem('herbamons-checkout-phone');
const personal = key => read(key, {})[accountPhone()] || [];
function savePersonal(key, values) {
  save(key, { ...read(key, {}), [accountPhone()]: values });
}
const orderNotificationsEnabled = Boolean($('#order-notification input[name="form-name"]'));
const pendingOrderSubmissions = new WeakMap();

async function sendOrderNotification(order) {
  const { address, items, payment, totals } = order;
  const body = new URLSearchParams({
    'form-name': 'herbamons-orders',
    'bot-field': '',
    order_id: order.id,
    customer_name: address.name,
    phone: order.phone || '',
    email: order.email || '',
    delivery_address: [address.street, address.city, address.state, address.pincode].join(', '),
    items: items.map(item => item.name + ' (' + item.sku + ') ? ' + item.quantity + ' at ' + price(item.unitPrice)).join('\n'),
    subtotal: price(totals.subtotal),
    discount: price(totals.savings),
    coupon: totals.applied?.code || '',
    delivery_fee: price(totals.shipping),
    total: price(totals.total),
    payment_status: payment.method === 'razorpay' ? (payment.mode === 'live' ? 'Razorpay payment captured' : 'Razorpay test payment verified') : 'Cash on delivery requested ? unpaid',
    payment_reference: payment.paymentId || ''
  });
  const response = await fetch('./', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  });
  if (!response.ok) throw new Error('Order submission failed');
}

function checkout() {
  const paymentPage = page === 'payment';
  main.innerHTML = pageBanner(paymentPage ? 'Payment' : 'Checkout', paymentPage ? 'Enter your delivery details and choose how to pay.' : 'Review your order before choosing how to pay.');
  if (!cartEntries().length) {
    main.innerHTML += '<section class="wrap section"><p>Your cart is empty.</p>' + link('Explore the shop', 'shop', {}, 'btn') + '</section>';
    return;
  }
  if (!paymentPage) {
    main.innerHTML += '<section class="section wrap"><div class="order-box stack"><h2>Review your order</h2>' +
      cartEntries().map(({ product, quantity }) => '<p>' + escape(product.name) + ' ? ' + quantity + '</p>').join('') +
      summary() + link('Continue to payment', 'payment', {}, 'btn') + '</div></section>';
    return;
  }
  const addresses = personal('addresses');
  main.innerHTML += '<section class="section wrap checkout-layout"><div class="prose stack">' +
    '<form class="form-grid" data-form="checkout-otp"><h2>Verify your contact</h2>' +
      contactField() +
      '<div data-code-field hidden>' + field('Verification code', 'code', 'inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" disabled') + '</div>' +
      '<button class="btn" type="submit" disabled>Send code</button></form><p class="form-result" role="status">Checking verification availability...</p>' +
    '<form class="form-grid" data-form="order" style="display:none">' +
      '<h2>Delivery address</h2>' +
      (addresses.length ? '<label>Use a saved address<select data-address>' + options([['', 'Enter a different address'], ...addresses.map((address, i) => [String(i), address.street + ', ' + address.city])]) + '</select></label>' : '') +
      addressFields() + '<label><span><input type="checkbox" name="remember"> Save this address in this browser</span></label><h2>Payment</h2>' +
      '<label><span><input type="radio" name="payment" value="cod"' + (orderNotificationsEnabled ? ' checked' : ' disabled') + '> Cash on delivery</span></label>' +
      '<label><span><input type="radio" name="payment" value="razorpay" disabled> Pay online with Razorpay</span></label>' +
      '<p class="notice" data-payment-notice role="status">Checking payment availability...</p>' +
      '<button class="btn" type="submit" disabled>Continue</button></form><p class="form-result" role="status"></p>' +
    '</div><aside class="order-box stack"><h3>Order Summary</h3>' + cartEntries().map(({ product, quantity }) => '<div class="summary-line"><span>' + escape(product.name) + '</span><span>× ' + quantity + '</span></div>').join('') + summary() + '</aside></section>';
  const form = main.querySelector('[data-form="order"]');
  const verifyForm = main.querySelector('[data-form="checkout-otp"]');
  checkoutVerification = undefined;
  otpStatus().then(({ enabled }) => {
    if (!verifyForm.isConnected) return;
    verifyForm.querySelector('button').disabled = !enabled;
    result(verifyForm, enabled ? '' : 'Verification is currently unavailable. Contact Herbamons to place an order.');
    if (!enabled) verifyForm.nextElementSibling.append(' ', Object.assign(document.createElement('a'), {
      href: 'https://wa.me/91' + shop.phone, textContent: 'Contact Herbamons on WhatsApp'
    }));
  });
  razorpayMode().then(mode => {
    if (!form.isConnected) return;
    const online = form.querySelector('input[value="razorpay"]');
    const onlineAvailable = mode === 'live';
    online.disabled = !onlineAvailable;
    if (onlineAvailable && !orderNotificationsEnabled) online.checked = true;
    const notice = form.querySelector('[data-payment-notice]');
    notice.textContent = onlineAvailable ? 'Razorpay handles online payment. Herbamons uses your contact and delivery details to fulfil your order.' :
      orderNotificationsEnabled ? 'Cash on delivery is available. Online payments are currently unavailable.' :
        'Online checkout is currently unavailable. Contact Herbamons to place an order.';
    if (!onlineAvailable && !orderNotificationsEnabled) {
      notice.append(' ', Object.assign(document.createElement('a'), { href: 'https://wa.me/91' + shop.phone, textContent: 'Contact Herbamons on WhatsApp' }));
    }
    form.querySelector('button[type="submit"]').disabled = !onlineAvailable && !orderNotificationsEnabled;
  });
}
function account() {
  const tab = query.get('tab') || 'orders';
  main.innerHTML = pageBanner('My Account');
  if (!accountPhone()) {
    main.innerHTML += '<section class="wrap section"><div class="prose stack"><h2>Order history</h2><p>Orders placed on this browser will appear here after checkout.</p><p>' + link('View your wishlist', 'wishlist') + '</p></div></section>';
    return;
  }
  const accountLinks = [['My Orders', 'orders'], ['Saved Addresses', 'addresses']];
  if (shop.referralsEnabled) accountLinks.push(['Refer & Earn', 'referrals']);
  if (shop.rewardsEnabled) accountLinks.push(['Reward Points', 'rewards']);
  const tabs = accountLinks.map(([label, id]) => link(label, 'account', { tab: id }, 'btn alt')).join('') + link('Track Order', 'track', {}, 'btn alt') + link('Wishlist', 'wishlist', {}, 'btn alt') + button('Hide order history', 'signout', '', 'btn alt');
  let content = '<h2>My Orders</h2>' + (personal('orders').length ? personal('orders').map(order => '<p>' + link(order.id, 'confirmation', { id: order.id }) + ' · ' + escape(order.status) + '</p>').join('') : '<p>No orders yet.</p>');
  if (tab === 'addresses') content = '<h2>Saved Addresses</h2>' + personal('addresses').map((address, i) => '<p>' + escape([address.street, address.city, address.state, address.pincode].join(', ')) + ' ' + button('Remove', 'address-remove', 'data-index="' + i + '"', 'btn alt') + '</p>').join('') +
    '<form data-form="address" class="form-grid">' + addressFields() + '<button class="btn">Save address</button></form><p class="form-result" role="status"></p>';
  if (tab === 'referrals' && shop.referralsEnabled) content = '<h2>Refer &amp; Earn</h2><p>Give ₹[X] and get ₹[X]. Referral details coming soon.</p>';
  if (tab === 'rewards' && shop.rewardsEnabled) content = '<h2>Reward Points</h2><p>Points programme coming soon.</p>';
  main.innerHTML += '<section class="wrap section"><nav class="account-nav">' + tabs + '</nav><div class="prose">' + content + '</div></section>';
}
function confirmation() {
  const order = personal('orders').find(record => record.id === query.get('id'));
  main.innerHTML = pageBanner(order ? 'Order Confirmation' : 'Order Details') + '<section class="wrap section"><div class="prose stack">' +
    (order ? '<h2>Thank you</h2><p>Order <strong>' + escape(order.id) + '</strong> was ' + (order.payment?.status === 'captured' || order.submitted ? 'submitted to Herbamons' : 'saved on this browser') + '.</p><p>' + escape(order.status) + '</p>' + link('Track Order', 'track', { id: order.id }, 'btn alt') : '<p>This order is unavailable in your current session.</p>' + link('My Account', 'account', {}, 'btn alt')) +
    '</div></section>';
}
const contentPages = {
  story: ['Our Story', 'Pure by Nature, Made with Care', [
    '<h2>It began with Anurag’s own skin concerns</h2>',
    '<p>Before Herbamons became a brand, its founder, Anurag Shrivastava, was dealing with skin concerns of his own. Skincare was already part of his day. The difficult part was figuring out what belonged in that routine when his skin was giving him trouble. That personal experience is where the story of Herbamons begins.</p>',
    '<p>His father, a doctor, took time to understand what Anurag was experiencing. Once he had a clearer picture of his son’s concerns, he put together a skincare kit for him to use at home. He made it with one person in mind. There was no plan to sell it or turn it into a range of products.</p>',
    '<h2>A kit made for one person</h2>',
    '<p>The first kit was a personal response to something Anurag was dealing with every day. His father began by listening and trying to understand his skin concerns before deciding what to put together. For Anurag, that attention was the part of the experience worth carrying forward. It gave him a starting point for thinking about how a skincare product fits into someone’s actual routine.</p>',
    '<h2>Why Anurag decided to share it</h2>',
    '<p>Over time, Anurag realised that other people were facing similar skincare difficulties. He recognised the questions that come with them: which products to reach for, what to look for in the ingredients, and how to keep a daily routine manageable. Until then, the kit his father had made had been for his personal use. Seeing that others were working through similar concerns gave him a reason to make it available beyond his home.</p>',
    '<p>That decision became Herbamons. Anurag took an idea that began in his family and made it available to people looking for everyday skincare. The original kit had a specific purpose for him. The products available today give customers options for their own routines, from a single soap bar to a set they can share or give away.</p>',
    '<h2>What we make today</h2>',
    '<p>Herbamons makes herbal soaps by hand in India. Our Medicated Herbal Soap brings together neem, aloe vera and turmeric in an everyday cleansing bar. The Natural Care range includes our Handmade Organic Soap. We pour the bars in small batches, give them time to cure, and pack them as individual soaps, bundles and gift sets.</p>',
    '<p>When Anurag describes how Herbamons started, he starts with his father taking the time to understand what he was going through. That experience still shapes the choices we make, from the ingredients we list to the care we take in packing a bar someone will use every day.</p>',
    '<p>' + link('Explore our ingredients', 'ingredients') + '</p>'
  ].join('')],
  electro: ['What is Electro Homeopathy?', 'Our signature herbal soap range', '<p>Electro Homeopathy is the name of our Medicated Herbal Soap range. The cleansing bar includes neem, aloe vera and turmeric.</p><p>Use the bar for everyday cleansing. For concerns about a skin condition, speak with a qualified healthcare professional.</p>' + link('Explore Medicated Herbal Soap', 'product', { id: 'medicated' }, 'btn')],
  ingredients: ['Ingredients Glossary', 'Meet the botanicals in our soaps', ingredientTiles(ingredients)],
  faq: ['Frequently Asked Questions', '', '<div class="accordions">' + faq() + '</div>'],
  privacy: ['Privacy', 'Draft policy · Pending store launch', '<p>The demo saves cart, wishlist, demo orders, addresses and form submissions in your browser. Clear this site’s browser storage to remove them. Checkout uses your email and phone as contact details. Order history on this device uses the current browser session. When order submission is available, Netlify processes your contact, delivery and order details so Herbamons can follow up.</p>'],
  terms: ['Terms & Conditions', 'Draft policy · Pending store launch', '<p>Product sizes and full ingredient lists are being finalised. Cash on delivery requests are subject to confirmation.</p>'],
  shipping: ['Shipping', 'Draft policy · Pending store launch', '<p>Shipping is ' + price(shop.shippingFee) + ' on orders below ' + price(shop.freeShipping) + '. Delivery is free from ' + price(shop.freeShipping) + ' before discounts. Use the product page to preview the pincode checker.</p>'],
  returns: ['Return & Refund', 'Draft policy · Pending store launch', '<p>The returns window, eligibility and refund process will be confirmed before live orders open.</p>' + link('Contact Us', 'contact')],
  offers: ['Offers', 'Coupons and bundle savings', offerLines()],
  contact: ['Contact Us', 'Get in touch with Anurag Shrivastava', '<div class="stack"><a href="tel:+91' + shop.phone + '">+91 ' + shop.phone + '</a><a href="mailto:' + shop.email + '">' + shop.email + '</a><a href="https://wa.me/91' + shop.phone + '">Chat on WhatsApp</a></div><form class="form-grid" data-form="contact">' + field('Name', 'name', 'autocomplete="name"') + field('Email', 'email', 'type="email" autocomplete="email"') + '<label>Message<textarea name="message" rows="4" required></textarea></label><button class="btn">Save demo message</button></form><p class="form-result" role="status"></p>'],
  track: ['Track Order', 'Look up an order saved in this browser', '<form class="form-grid" data-form="track"><label>Order number<input name="id" required value="' + escape(query.get('id') || '') + '"></label>' + contactField() + '<button class="btn">Track order</button></form><p class="form-result" role="status"></p>']
};
function content() {
  if (page === 'blog') {
    const guide = guides.find(item => item.id === query.get('id'));
    main.innerHTML = guide ? pageBanner(guide.title, guide.excerpt) + '<section class="wrap section"><article class="prose"><p>' + guide.body + '</p><p>' + link('Back to Blog', 'blog') + '</p></article></section>' : pageBanner('Skin-care Guides', 'Simple routines and botanical ingredients.') + '<section class="wrap section">' + guideTiles() + '</section>';
    return;
  }
  const [title, description, html] = Object.hasOwn(contentPages, page) ? contentPages[page] : ['Page unavailable', '', link('Return home', 'home')];
  main.innerHTML = pageBanner(title, description) + '<section class="wrap section">' +
    (page === 'story' ? '<div class="story-layout"><article class="prose">' + html + '</article>' + img('logo', 'Herbamons handmade natural care logo') + '</div>' :
      '<article class="' + (page === 'ingredients' ? '' : 'prose') + '">' + html + '</article>') + '</section>';
  if (page === 'story') {
    main.insertAdjacentHTML('beforeend', '<section class="section sage"><div class="wrap">' +
      sectionHead('Handmade, the Herbamons Way', 'From choosing the botanicals to packing the finished bars.') +
      handmadeTiles() + '</div></section><section class="section wrap">' +
      sectionHead('Find a bar for your routine') +
      '<div class="product-actions">' + link('Shop soaps', 'shop', { category: 'Soaps' }, 'btn') +
      link('Explore gift sets', 'shop', { category: 'Combos & Gift Sets' }, 'btn alt') +
      '</div></section>');
  }
}
function updateSearch() {
  const value = $('#search').value.trim();
  const items = value ? products.filter(item => matches(item, value)).slice(0, 4) : [];
  $('#suggestions').innerHTML = value ?
    (items.map(item => '<a href="' + escape(url('product', { id: item.id })) + '">' + img(item.gallery[0], '', false, '42px') + escape(item.name) + '</a>').join('') || '<small>No product suggestions</small>') + link('View all results', 'shop', { q: value }) :
    '<strong>Trending searches</strong>' + ['Neem', 'Aloe Vera', 'Gift Box'].map(term => link(term, 'shop', { q: term })).join('');
}
$('#search').addEventListener('focus', updateSearch);
$('#search').addEventListener('input', updateSearch);
$('.search').addEventListener('focusout', event => { if (!event.currentTarget.contains(event.relatedTarget)) $('#suggestions').innerHTML = ''; });
$('.search').addEventListener('keydown', event => { if (event.key === 'Escape') $('#suggestions').innerHTML = ''; });

const currentProduct = page === 'product' ? productById(query.get('id')) : null;
if (page === 'home') home();
else if (page === 'shop') collection();
else if (currentProduct) productPage(currentProduct);
else if (page === 'checkout' || page === 'payment') checkout();
else if (page === 'account') account();
else if (page === 'confirmation') confirmation();
else if (page === 'wishlist') {
  const saved = wishlist.map(productById).filter(Boolean);
  main.innerHTML = pageBanner('Wishlist') + '<section class="wrap section"><div class="grid">' + (saved.length ? saved.map(productCard).join('') : '<p>Your wishlist is empty.</p>') + '</div></section>';
} else content();

dialog.addEventListener('close', () => { if (lastOpener?.isConnected) lastOpener.focus(); });
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  }
});
document.addEventListener('click', async event => {
  document.querySelectorAll('.desktop-nav details[open]').forEach(item => { if (!item.contains(event.target)) item.open = false; });
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action, id, index, change, target, extra, code } = control.dataset;
  if (action === 'offer-prev') changeOffer(offerIndex - 1);
  if (action === 'offer-next') changeOffer(offerIndex + 1);
  if (action === 'slide-prev') renderHero(bannerIndex - 1);
  if (action === 'slide-next') renderHero(bannerIndex + 1);
  if (action === 'slide') renderHero(Number(index));
  if (action === 'rail') {
    const items = document.getElementById(target);
    items.scrollBy({ left: Number(change) * (items.firstElementChild.offsetWidth + 16), behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  if (action === 'gallery') { galleryIndex = Number(index); gallery(currentProduct); }
  if (action === 'zoom') openDialog('Product Photo', '<div class="zoom">' + img(currentProduct.gallery[galleryIndex], currentProduct.name, true, '90vw').replace('<img ', '<img class="zoom-image" ') + '</div>');
  if (action === 'cart') renderCart();
  if (action === 'remove-coupon') { coupon = ''; save('coupon', coupon); renderCart(true); if (page === 'payment' || page === 'checkout') checkout(); }
  if (action === 'close') dialog.close();
  if (action === 'menu') openDialog('Menu', '<nav class="stack">' + navLinks.map(([label, targetPage, params]) => link(label, targetPage, params)).join('') + '<details><summary>Shop by Concern</summary><div class="stack">' + menuLinks('concern') + '</div></details><details><summary>Shop by Ingredient</summary><div class="stack">' + menuLinks('ingredient') + '</div></details>' + link('Wishlist', 'wishlist') + link('Contact Us', 'contact') + '</nav>', true);
  if (action === 'step') {
    const step = control.closest('[data-quantity]');
    const output = step.querySelector('output');
    const next = Number(output.value) + Number(change);
    if (step.dataset.cartId) {
      setQuantity(step.dataset.cartId, next);
      renderCart(true);
      dialog.querySelector('[data-cart-id="' + step.dataset.cartId + '"] button[data-change="' + change + '"]')?.focus();
    } else output.value = Math.max(1, Math.min(next, 99));
  }
  if (action === 'add' || action === 'buy' || action === 'add-pair') {
    const source = control.closest('[data-buy]') || (control.closest('.mobile-buy') ? $('.product-actions[data-buy]') : null);
    const quantity = Number(source?.querySelector('output')?.value || 1);
    setQuantity(id, (cart[id] || 0) + quantity);
    if (extra) setQuantity(extra, (cart[extra] || 0) + 1);
    if (action === 'buy') location.href = url('checkout');
    else renderCart(dialog.open);
  }
  if (action === 'remove') { setQuantity(id, 0); renderCart(true); }
  if (action === 'wish') {
    const adding = !wishlist.includes(id);
    wishlist = adding ? [...wishlist, id] : wishlist.filter(item => item !== id);
    save('wishlist', wishlist);
    document.querySelectorAll('[data-action="wish"][data-id="' + id + '"]').forEach(item => item.setAttribute('aria-pressed', adding));
    if (!adding && page === 'wishlist') {
      control.closest('.card').remove();
      if (!wishlist.length) $('.grid').innerHTML = '<p>Your wishlist is empty.</p>';
    }
    showToast(adding ? 'Saved to your wishlist' : 'Removed from your wishlist');
  }
  if (action === 'copy') {
    try { await navigator.clipboard.writeText(code); showToast('Copied ' + code); }
    catch { showToast('Coupon code · ' + code); }
  }
  if (action === 'newsletter-link' && !$('#newsletter')) {
    event.preventDefault();
    openDialog('Newsletter Signup', newsletter);
  }
  if (action === 'signout') { sessionStorage.removeItem('herbamons-checkout-phone'); account(); }
  if (action === 'address-remove') { savePersonal('addresses', personal('addresses').filter((_, i) => i !== Number(index))); account(); }
  if (action === 'review') openDialog('Write a Review', '<form class="form-grid" data-form="review" data-id="' + id + '">' + field('Display name', 'author', 'maxlength="50"') + '<label>Rating<select name="stars">' + options(['5', '4', '3', '2', '1']) + '</select></label><label>Review<textarea name="text" rows="4" required maxlength="600"></textarea></label><button class="btn">Save preview review</button></form>');
});
function result(form, message) {
  const status = form.nextElementSibling;
  if (status?.classList.contains('form-result')) status.textContent = message;
  else showToast(message);
}
function addressData(data) {
  return Object.fromEntries(['name', 'street', 'pincode', 'city', 'state'].map(key => [key, data[key]]));
}
function addAddress(address) {
  const addresses = personal('addresses');
  if (!addresses.some(item => JSON.stringify(item) === JSON.stringify(address))) savePersonal('addresses', [...addresses, address]);
}
document.addEventListener('change', event => {
  const target = event.target;
  const form = target.form;
  if (!['address', 'order'].includes(form?.dataset.form)) return;
  if (target.name === 'pincode') {
    const [city, state] = knownPincodes[target.value] || [];
    if (city) { form.elements.city.value = city; form.elements.state.value = state; }
  }
  if (target.matches('[data-address]') && target.value !== '') {
    const address = personal('addresses')[Number(target.value)];
    for (const [key, value] of Object.entries(address)) form.elements[key].value = value;
  }
});
document.addEventListener('submit', async event => {
  const form = event.target;
  const action = form.dataset.form;
  if (!action) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (action === 'newsletter') {
    const email = data.email.trim().toLowerCase();
    save('newsletter', [...new Set([...read('newsletter', []), email])]);
    result(form, 'Demo signup saved. First-order coupon · ' + welcomeOffer.code);
    form.reset();
  }
  if (action === 'contact') {
    save('messages', [...read('messages', []), data]);
    form.reset();
    result(form, 'Demo message saved to this browser. Use the email or WhatsApp link to get in touch.');
  }
  if (action === 'pincode') {
    result(form, 'Contact Herbamons to confirm service and delivery timing for this pincode.');
  }
  if (action === 'coupon') {
    const entered = data.code.trim().toUpperCase();
    const offer = [...offers, welcomeOffer].find(item => item.code === entered);
    if (!offer) return result(form, 'Enter a valid coupon code.');
    if (totalQuantity() < offer.minimum) return result(form, 'Add at least ' + offer.minimum + ' items to use this code.');
    if (offer.firstOrder && read('order-ids', []).length) return result(form, 'This code is for your first order.');
    coupon = entered;
    save('coupon', coupon);
    renderCart(true);
    result($('[data-form="coupon"]'), 'Coupon applied.');
  }
  if (action === 'address') { addAddress(addressData(data)); account(); showToast('Address saved'); }
  if (action === 'checkout-otp') {
    const submit = form.querySelector('button[type="submit"]');
    if (submit.disabled) return;
    const codeInput = form.elements.code;
    submit.disabled = true;
    try {
      if (codeInput.disabled) {
        await checkoutOtp({ action: 'send', contact: data.contact });
        form.elements.contact.readOnly = true;
        codeInput.disabled = false;
        codeInput.parentElement.parentElement.hidden = false;
        form.append(buttonElementForNewCode());
        submit.textContent = 'Verify code';
        codeInput.focus();
        result(form, 'Code sent. Enter it to continue.');
      } else {
        const verified = await checkoutOtp({ action: 'verify', contact: data.contact, code: data.code });
        checkoutVerification = { token: verified.token, contact: verified.contact };
        $('[data-form="order"]').style.removeProperty('display');
        submit.textContent = 'Verified';
        form.querySelector('[data-resend-code]').remove();
        codeInput.parentElement.parentElement.hidden = true;
        codeInput.disabled = true;
        result(form, 'Contact verified.');
        return;
      }
    } catch (error) {
      result(form, error.message);
    }
    submit.disabled = false;
  }
  if (action === 'order') {
    if (!cartEntries().length || !checkoutVerification) return;
    const online = form.querySelector('input[value="razorpay"]');
    if (!(data.payment === 'cod' && orderNotificationsEnabled) && !(data.payment === 'razorpay' && !online.disabled)) {
      return result(form, 'Choose an available payment method.');
    }
    const submit = form.querySelector('button[type="submit"], button:not([type])');
    if (submit.disabled) return;
    submit.disabled = true;
    let order = pendingOrderSubmissions.get(form);
    try {
      if (!order) {
        const verifiedContact = checkoutVerification.contact;
        const contact = verifiedContact.includes('@') ? { email: verifiedContact } : { phone: verifiedContact };
        const snapshot = totals();
        const items = cartEntries().map(({ product, quantity }) => ({ sku: product.id, name: product.name, unitPrice: product.price, quantity }));
        let payment = { method: 'cod', status: 'unpaid' };
        if (data.payment === 'razorpay') {
          result(form, 'Opening Razorpay checkout?');
          const verified = await payWithRazorpay(items.map(({ sku, quantity }) => ({ sku, quantity })), snapshot.applied?.code || '', snapshot.total,
            { ...addressData(data), ...contact }, 'live', checkoutVerification);
          payment = { method: 'razorpay', status: verified.mode === 'live' ? 'captured' : 'test-verified', ...verified };
        }
        if (data.payment === 'cod') await checkoutOtp({ action: 'check', ...checkoutVerification });
        order = {
          id: payment.receipt?.toUpperCase() || 'HM-' + crypto.randomUUID().slice(0, 8).toUpperCase(), placedAt: new Date().toISOString(),
          address: addressData(data), ...contact, items, payment, totals: snapshot,
          status: payment.status === 'captured' ? 'Payment received' : 'Cash on delivery requested'
        };
      }
      if (orderNotificationsEnabled) {
        if (order.payment.method === 'razorpay') pendingOrderSubmissions.set(form, order);
        result(form, 'Sending order details to Herbamons...');
        try {
          await sendOrderNotification(order);
          order.submitted = true;
        } catch {
          result(form, 'Herbamons could not receive the order details. Please try submitting again.');
          if (order.payment.status !== 'captured') return;
        }
        pendingOrderSubmissions.delete(form);
        if (order.payment.method === 'cod') order.status = 'Cash on delivery request submitted';
      }
    } catch (error) {
      result(form, error.message);
      return;
    } finally {
      submit.disabled = false;
    }
    sessionStorage.setItem('herbamons-checkout-phone', order.email || order.phone.replace(/^\+91/, ''));
    if (data.remember) addAddress(order.address);
    savePersonal('orders', [order, ...personal('orders')]);
    save('order-ids', [order.id, ...read('order-ids', [])]);
    cart = {};
    coupon = '';
    save('cart', cart);
    save('coupon', coupon);
    window.dispatchEvent(new CustomEvent('herbamons:order-confirmed', { detail: { id: order.id, payment: order.payment } }));
    location.href = url('confirmation', { id: order.id });
  }
  if (action === 'track') {
    const order = (read('orders', {})[data.contact.trim().toLowerCase().replace(/^\+91(?=[6-9]\d{9}$)/, '')] || []).find(item => item.id === data.id.trim().toUpperCase());
    result(form, order ? order.status : 'No matching order in this browser.');
  }
  if (action === 'review') {
    const reviews = read('reviews', {});
    const id = form.dataset.id;
    const entry = { author: data.author + ' · Local preview', text: data.text, stars: Number(data.stars) };
    save('reviews', { ...reviews, [id]: [entry, ...(reviews[id] || [])] });
    dialog.close();
    renderReviews(productById(id));
  }
});

