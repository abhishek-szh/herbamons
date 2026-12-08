const endpoint = '/.netlify/functions/razorpay';

export async function enableRazorpay(option) {
  try {
    const response = await fetch(endpoint);
    if (response.ok && (await response.json()).enabled && option.isConnected) option.disabled = false;
  } catch {
    // Keep the demo payment choice when the server function is unavailable.
  }
}

async function call(data) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!(response.headers.get('content-type') || '').includes('application/json')) throw new Error('Razorpay test checkout is unavailable.');
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Razorpay test checkout is unavailable.');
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

export async function payWithRazorpay(items, coupon, total) {
  await loadCheckout();
  const order = await call({ action: 'create', items, coupon });
  if (order.amount !== Math.round(total * 100) || order.currency !== 'INR') throw new Error('The test total changed. Refresh checkout and try again.');
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: order.key,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Herbamons',
      description: 'Test payment',
      modal: { ondismiss: () => reject(new Error('Test payment cancelled.')) },
      handler: result => call({
        action: 'verify',
        orderId: order.orderId,
        paymentId: result.razorpay_payment_id,
        signature: result.razorpay_signature
      }).then(resolve, reject)
    });
    checkout.open();
  });
}
