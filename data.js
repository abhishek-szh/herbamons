export const shop = {
  phone: '9974869800',
  email: 'anuragshirvasta489@gmail.com',
  freeShipping: 198,
  shippingFee: 49,
  referralsEnabled: true,
  rewardsEnabled: true,
  currency: 'INR'
};

export const shippingFeePaise = subtotalPaise => subtotalPaise >= shop.freeShipping * 100 ? 0 : shop.shippingFee * 100;

export const offers = [
  { title: 'Get 10% off orders with 2 or more items', code: 'HERB10', percent: 10, minimum: 2 },
  { title: 'Free shipping from ₹' + shop.freeShipping },
  { title: 'Save with soap bundles from ₹179' }
];
export const welcomeOffer = { title: '10% off your first order', code: 'WELCOME10', percent: 10, minimum: 1, firstOrder: true };

export const banners = [
  { image: 'gift-box-with-soap', label: 'HANDMADE HERBAL SKINCARE', title: 'Pure by Nature,\nMade with Care', text: 'Small-batch herbal soaps made with botanicals and a little extra care. Find your everyday skin ritual.', action: 'Explore the shop', link: '?page=shop' },
  { image: 'medicated-soap-box', label: 'ELECTRO HOMEOPATHY RANGE', title: 'A gentle daily\ncleansing ritual', text: 'Meet our herbal cleansing bar with neem, aloe vera and turmeric.', action: 'Discover the soap', link: '?page=product&id=medicated' },
  { image: 'gift-box-with-soap', label: 'COMBOS & GIFT SETS', title: 'Give a little\nnatural care', text: 'A thoughtful gift for someone who makes every day better.', action: 'Shop the Gift Box', link: '?page=product&id=gift' }
];

export const ingredients = [
  { name: 'Neem', botanical: 'Azadirachta indica', note: 'A botanical used in our daily cleansing bar.', icon: 'leaf' },
  { name: 'Turmeric', botanical: 'Curcuma longa', note: 'A golden root in our herbal soap blend.', icon: 'sun' },
  { name: 'Aloe Vera', botanical: 'Aloe barbadensis', note: 'A moisture-loving botanical for your daily routine.', icon: 'sprout' },
  { name: 'Electro Homeopathy', botanical: 'Herbal blend', note: 'The name of our signature herbal soap range.', icon: 'flower' }
];

export const concerns = [
  { name: 'Acne & Pimples', label: 'Acne', tip: 'A gentle daily cleanse', icon: 'sun' },
  { name: 'Dark Spots', label: 'Dark Spots', tip: 'Care for an even-looking glow', icon: 'spark' },
  { name: 'Rosacea-prone Skin', label: 'Rosacea-prone Skin', tip: 'A simple cleansing routine', icon: 'flower' },
  { name: 'Eczema-prone Skin', label: 'Eczema-prone Skin', tip: 'A gentle approach to cleansing', icon: 'drop' },
  { name: 'Psoriasis-prone Skin', label: 'Psoriasis-prone Skin', tip: 'Consider your skin’s needs', icon: 'leaf' }
];

const details = { price: 99, mrp: null, weight: null, fullIngredients: null, rating: null, reviewCount: 0 };
const soap = { category: 'Soaps', skinTypes: ['All skin types'], gallery: ['medicated-soap-box', 'gift-box-with-soap'] };
export const products = [
  { ...details, ...soap, id: 'medicated', name: 'Medicated Herbal Soap', range: 'Electro Homeopathy', badge: 'Bestseller', benefit: 'A gentle herbal bar with neem, aloe vera and turmeric.', ingredients: ingredients.map(item => item.name), concerns: concerns.map(item => item.label) },
  { ...details, ...soap, id: 'handmade', name: 'Handmade Organic Soap', range: 'Natural Care', gallery: ['soap-pack', 'gift-box-with-soap'], badge: 'New', benefit: 'Handmade soap for an everyday cleansing ritual.', ingredients: [], concerns: [] },
  { ...details, ...soap, id: 'duo', price: 179, gallery: ['soap-duo'], illustrated: true, name: 'Herbal Soap Duo', category: 'Combos & Gift Sets', range: 'Electro Homeopathy', badge: '', benefit: 'Two herbal cleansing bars for your daily routine.', ingredients: ingredients.map(item => item.name), concerns: [], pack: 2 },
  { ...details, ...soap, id: 'trio', price: 249, gallery: ['soap-trio'], illustrated: true, name: 'Herbal Soap Trio', category: 'Combos & Gift Sets', range: 'Electro Homeopathy', badge: '', benefit: 'Three herbal cleansing bars in one set.', ingredients: ingredients.map(item => item.name), concerns: [], pack: 3 },
  { ...details, ...soap, id: 'gift', price: 349, name: 'Herbal Care Gift Box', category: 'Combos & Gift Sets', range: 'Natural Care', gallery: ['gift-box-with-soap', 'soap-pack'], badge: '', benefit: 'A herbal soap gift box for a thoughtful everyday gift.', ingredients: [], concerns: [] }
];

export const sampleReviews = [
  { author: 'Sample review 1', stars: 5, text: 'I liked how simple it was to add the bar to my usual routine.' },
  { author: 'Sample review 2', stars: 4, text: 'The gift box made a lovely small present.' },
  { author: 'Sample review 3', stars: 5, text: 'I enjoyed the feel of the lather and the easy rinse.' }
];

export const guides = [
  { id: 'daily-cleanse', title: 'A simple daily cleansing ritual', excerpt: 'Keep your routine gentle with a few small habits.', icon: 'drop', body: 'Wet your skin with lukewarm water, lather the bar in your hands, rinse well and pat dry. Follow with your usual moisturiser. Store your soap on a draining dish between uses.' },
  { id: 'meet-ingredients', title: 'Meet neem, turmeric and aloe', excerpt: 'Get to know the botanicals in our signature bar.', icon: 'sprout', body: 'Neem leaf, turmeric root and aloe vera are botanicals in our Medicated Herbal Soap. Check the full ingredient list before trying a new product, particularly if you know you react to specific ingredients.' },
  { id: 'gifting', title: 'A small guide to thoughtful gifting', excerpt: 'Pick a small gesture for someone you care about.', icon: 'gift', body: 'A soap duo is an easy everyday gift, and the boxed set is ready for a special occasion. If you know someone’s ingredient preferences, check the product details before choosing.' }
];

export function normalizeContact(input) {
  if (typeof input !== 'string') return null;
  const value = input.trim();
  if (value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { email: value.toLowerCase() };
  const phone = value.replace(/[\s()-]/g, '').replace(/^\+91/, '');
  return /^[6-9][0-9]{9}$/.test(phone) ? { phone: '+91' + phone } : null;
}
