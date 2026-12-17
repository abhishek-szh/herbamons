const endpoint = '/.netlify/functions/razorpay';

export async function razorpayMode() {
  try {
    const response = await fetch(endpoint);
    if (response.ok) {
      const status = await response.json();
      if (status.enabled && ['test', 'live'].includes(status.mode)) return status.mode;
    }
  } catch {
    // The payment controls remain unavailable if the server is unreachable.
  }
  return null;
}

async function call(data) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!(response.headers.get('content-type') || '').includes('application/json')) throw new Error('Razorpay checkout is unavailable.');
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Razorpay checkout is unavailable.');
  return result;
}

let checkoutScript;
function loadCheckout() {
  checkoutScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => {
      checkoutScript = null;
      script.remove();
      reject(new Error('Razorpay Checkout could not load.'));
    };
    document.head.append(script);
  });
  return checkoutScript;
}

let pendingVerification;
async function verifyPayment() {
  const verified = await call(pendingVerification);
  pendingVerification = null;
  return verified;
}

export async function payWithRazorpay(items, coupon, total, delivery, mode, verification) {
  if (pendingVerification) return verifyPayment();
  await loadCheckout();
  const order = await call({ action: 'create', items, coupon, delivery, ...verification });
  if (order.amount !== Math.round(total * 100) || order.currency !== 'INR' || order.mode !== mode) throw new Error('The order total changed. Refresh checkout and try again.');
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: order.key,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Herbamons',
      description: mode === 'live' ? 'Herbamons order' : 'Test payment',
      prefill: { name: delivery.name, email: delivery.email, contact: delivery.phone },
      modal: { ondismiss: () => reject(new Error('Payment cancelled.')) },
      handler: result => {
        pendingVerification = {
          action: 'verify',
          orderId: order.orderId,
          paymentId: result.razorpay_payment_id,
          signature: result.razorpay_signature
        };
        verifyPayment().then(resolve, error => reject(new Error(error.message + ' Press Continue to retry verification for ' + order.orderId + '.')));
      }
    });
    checkout.open();
  });
}
