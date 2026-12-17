# Herbamons storefront

Browse the catalog, manage a cart and enter delivery details through a guest checkout.

## Preview locally

Run `python -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the storefront](http://127.0.0.1:8000/). This preview serves the static files. Payment processing, order submissions and verification need the configured Netlify services.

The [Netlify build](netlify.toml) runs [build.mjs](build.mjs) and publishes `dist/`. Review the [catalog](data.js) and [browser code](app.js) before deploying.

Edit `data.js` to update products, banners, offers, prices in rupees, weights in grams and shipping settings. Empty values display placeholders. Replace the sample reviews with verified customer reviews and supply the full ingredient lists, Instagram feed and approved policies before launch.

Guest checkout collects a mobile number, email and delivery address. Cash on delivery is available when Netlify Forms detects the order form. Online checkout is available when the Razorpay function reports live mode. The browser keeps a local copy of order history and any addresses the customer chooses to save.

## Razorpay payments

The dedicated payment page is available at `?page=payment` on the Netlify deployment. Configure `RAZORPAY_KEY_ID` and the matching `RAZORPAY_KEY_SECRET` in the Netlify Production Functions environment and redeploy. The public checkout requires live-mode credentials. Keep the secret in Netlify. Enable automatic capture in Razorpay before using live mode.

The function recalculates the amount in paise, stores the cart and delivery details on the Razorpay order, and verifies the signature and captured status before confirming payment in the browser. Use captured Razorpay orders for fulfilment and reconciliation even if a browser closes before it can confirm. A live customer may use eligible cart promotions other than the first-order coupon, which requires server-side customer history.

## Order email notifications

Enable form detection under Forms in Netlify and redeploy. In Forms > Submission notifications, add an email notification for the `herbamons-orders` form and set the recipient to `anuragshirvasta489@gmail.com`. Checkout submits contact, delivery, item, total and payment-status details to Netlify; it never submits card or bank details.

## Checkout verification

Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the project's publishable or legacy anon key) in the Netlify Production Functions environment. In Supabase Auth, enable email and phone sign-in, configure production SMTP and an SMS provider, and include `{{ .Token }}` in both the email confirmation and magic-link templates so new and returning customers receive a code. Set the Auth site URL to the storefront, then redeploy. Keep provider secrets in their hosting dashboards.

Checkout accepts one contact. The Razorpay function verifies the Supabase session and matches the chosen contact before creating a payment order. Netlify form submissions are order requests. The form endpoint itself is public, so a form submission is insufficient proof of payment or contact verification.
