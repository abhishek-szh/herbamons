# Herbamons storefront

Run the static storefront from this directory with `python -m http.server 8000` and open `http://localhost:8000`.

Edit `data.js` to update products, banners, offers, prices in rupees, weights in grams and shipping settings. Empty values display placeholders. Replace the sample reviews with verified customer reviews and supply the full ingredient lists, Instagram feed and approved policies before launch.

The checkout is a browser-local demo. Use a 10-digit Indian mobile number and code `123456`. PIN `380001` demonstrates address autofill and preview delivery estimates. The browser stores demo orders, addresses, wishlist, cart and form submissions locally. The `herbamons:demo-order-confirmed` event is a preview hook.

For live orders, connect a server-owned catalogue, OTP provider, delivery/pincode service, Razorpay order creation and webhook verification, and email/WhatsApp providers. Keep payment credentials server-side and validate totals and coupon eligibility on the server. The saved demo order shape uses SKUs, item quantities, unit prices and payment status for future integration.

## Razorpay payments

The dedicated payment page is available at `?page=payment` on the Netlify deployment. Configure `RAZORPAY_KEY_ID` and the matching `RAZORPAY_KEY_SECRET` in the Netlify Production Functions environment and redeploy. The key ID selects test or live mode. Keep the secret in Netlify. Enable automatic capture in Razorpay before using live mode.

The function recalculates the amount in paise, stores the cart and delivery details on the Razorpay order, and verifies the signature and captured status before confirming payment in the browser. Use captured Razorpay orders for fulfilment and reconciliation even if a browser closes before it can confirm. A live customer may use eligible cart promotions other than the first-order coupon, which requires server-side customer history.

## Order email notifications

Enable form detection under Forms in Netlify and redeploy. In Forms > Submission notifications, add an email notification for the `herbamons-orders` form and set the recipient to `anuragshirvasta489@gmail.com`. Checkout submits contact, delivery, item, total and payment-status details to Netlify; it never submits card or bank details. A Razorpay test payment is labelled as a test.
