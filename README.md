# Herbamons storefront

Run the static storefront from this directory with `python -m http.server 8000` and open `http://localhost:8000`.

Edit `data.js` to update products, banners, offers, prices in rupees, weights in grams and shipping settings. Empty values display placeholders. Replace the sample reviews with verified customer reviews and supply the full ingredient lists, Instagram feed and approved policies before launch.

The checkout is a browser-local demo. Use a 10-digit Indian mobile number and code `123456`. PIN `380001` demonstrates address autofill and preview delivery estimates. The browser stores demo orders, addresses, wishlist, cart and form submissions locally. The `herbamons:demo-order-confirmed` event is a preview hook.

For live orders, connect a server-owned catalogue, OTP provider, delivery/pincode service, Razorpay order creation and webhook verification, and email/WhatsApp providers. Keep payment credentials server-side and validate totals and coupon eligibility on the server. The saved demo order shape uses SKUs, item quantities, unit prices and payment status for future integration.

## Razorpay test checkout

The Netlify configuration builds the storefront and serves the Razorpay function at `/.netlify/functions/razorpay`. In Netlify, set `RAZORPAY_KEY_ID` to a Herbamons test-mode key ID and `RAZORPAY_KEY_SECRET` to its matching secret, scoped to Functions. Redeploy after configuring them. Use Razorpay test payment details during checkout.

The function recalculates the cart in paise and checks the payment signature and captured status against Razorpay. Checkout continues to save preview orders locally. Live credentials do not enable this test flow. Before enabling real charges, configure durable order fulfilment, authenticated accounts and verified webhooks.

## Order email notifications

Enable form detection under Forms in Netlify and redeploy. In Forms > Submission notifications, add an email notification for the `herbamons-orders` form and set the recipient to `anuragshirvasta489@gmail.com`. Checkout submits contact, delivery, item, total and payment-status details to Netlify; it never submits card or bank details. A Razorpay test payment is labelled as a test.
