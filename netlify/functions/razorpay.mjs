import { verifiedContact } from '../auth.mjs';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { offers, products, shippingFeePaise, welcomeOffer } from '../../data.js';

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const credentials = () => {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
  const mode = /^rzp_(test|live)_[a-zA-Z0-9]+$/.exec(id ?? '')?.[1];
  return mode && secret ? { id, secret, mode } : null;
};

export function amountFor(items, coupon) {
  if (!Array.isArray(items) || !items.length || items.length > products.length) return null;
  const seen = new Set();
  let quantity = 0;
  let subtotal = 0;
  for (const item of items) {
    const product = products.find(product => product.id === item?.sku);
    if (!product || product.price == null || seen.has(product.id) ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) return null;
    seen.add(product.id);
    quantity += item.quantity;
    subtotal += Math.round(product.price * 100) * item.quantity;
  }
  // First-order eligibility is simulated until the store has verified customer accounts.
  const offer = [...offers, welcomeOffer].find(offer => offer.code && offer.code === coupon && quantity >= offer.minimum);
  if (coupon && !offer) return null;
  const discounted = subtotal - Math.round(subtotal * (offer?.percent ?? 0) / 100);
  return discounted + shippingFeePaise(subtotal);
}

export default async function handler(request) {
  const keys = credentials();
  if (request.method === 'GET') return json({ enabled: Boolean(keys), mode: keys?.mode ?? null });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!keys) return json({ error: 'Razorpay checkout is unavailable.' }, 503);
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'Invalid origin.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'JSON required.' }, 415);

  const api = async (path, body) => {
    const response = await fetch('https://api.razorpay.com/v1/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: 'Basic ' + Buffer.from(keys.id + ':' + keys.secret).toString('base64'),
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error('Razorpay API request failed');
    return response.json();
  };

  let data;
  try { data = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  try {
    if (data?.action === 'create') {
      if (keys.mode === 'live' && data.coupon === welcomeOffer.code) {
        return json({ error: 'The first-order coupon is unavailable for online payments. Remove it from your cart to continue.' }, 400);
      }
      const amount = amountFor(data.items, data.coupon);
      if (!amount) return json({ error: 'Invalid cart or coupon.' }, 400);
      const contact = await verifiedContact(data.token, data.contact);
      if (!contact) return json({ error: 'Verify your email or mobile number before paying.' }, 401);
      const fields = { name: 100, street: 250, city: 100, state: 100, pincode: 6 };
      const delivery = Object.fromEntries(Object.keys(fields).map(key => [key, typeof data.delivery?.[key] === 'string' ? data.delivery[key].trim() : '']));
      if (Object.entries(fields).some(([key, max]) => !delivery[key] || delivery[key].length > max) ||
        !/^[1-9][0-9]{5}$/.test(delivery.pincode)) {
        return json({ error: 'Enter valid delivery details.' }, 400);
      }
      const receipt = 'HM-' + randomUUID();
      const notes = {
        ...delivery,
        ...contact,
        items: data.items.map(({ sku, quantity }) => sku + ' x ' + quantity).join(', '),
        coupon: data.coupon || 'None'
      };
      const order = await api('orders', { amount, currency: 'INR', receipt, notes });
      return json({ key: keys.id, orderId: order.id, amount: order.amount, currency: order.currency, mode: keys.mode });
    }
    if (data?.action === 'verify') {
      const { orderId, paymentId, signature } = data;
      if (!/^order_[a-zA-Z0-9]+$/.test(orderId) || !/^pay_[a-zA-Z0-9]+$/.test(paymentId) || !/^[a-f0-9]{64}$/i.test(signature)) {
        return json({ error: 'Invalid payment details.' }, 400);
      }
      const expected = createHmac('sha256', keys.secret).update(orderId + '|' + paymentId).digest();
      if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return json({ error: 'Payment signature did not match.' }, 400);
      const [order, payment] = await Promise.all([api('orders/' + orderId), api('payments/' + paymentId)]);
      if (!order.receipt?.startsWith('HM-') || payment.order_id !== order.id || payment.amount !== order.amount ||
        payment.currency !== 'INR' || payment.status !== 'captured') {
        return json({ error: 'Payment is not confirmed yet. Check its status before paying again.' }, 409);
      }
      return json({ paymentId: payment.id, orderId: order.id, receipt: order.receipt, mode: keys.mode });
    }
    return json({ error: 'Unknown action.' }, 400);
  } catch {
    return json({ error: 'Razorpay could not complete the request.' }, 502);
  }
}
