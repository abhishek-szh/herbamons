# Herbamons storefront

Run the static storefront from this directory with `python -m http.server 8000` and open `http://localhost:8000`.

Edit `data.js` to update products, banners, offers, prices in rupees, weights in grams and shipping settings. Empty values display placeholders. Replace the sample reviews with verified customer reviews and supply the missing combo photos, full ingredient lists, Instagram feed and approved policies before launch.

The checkout is a browser-local demo. Use a 10-digit Indian mobile number and code `123456`. PIN `380001` demonstrates address autofill and preview delivery estimates. The browser stores demo orders, addresses, wishlist, cart and form submissions locally. The `herbamons:demo-order-confirmed` event is a preview hook.

For live orders, connect a server-owned catalogue, OTP provider, delivery/pincode service, Razorpay order creation and webhook verification, and email/WhatsApp providers. Keep payment credentials server-side and validate totals and coupon eligibility on the server. The saved demo order shape uses SKUs, item quantities, unit prices and payment status for future integration.
