# MAQDOOM'S Big Mall: the e-commerce website

The one document for the website (`MBM_03`): where it stands, what is left, what is built, how it
is built, and what it needs from the ERP. Updated 8 Dec 2026.

- Live: https://maqdoomsbigmall.com (Cloudflare Worker `mbm-website`).
- The ERP (`E:\Projects\LEADS\Maqdooms\mbm_inv_v2`, erp.maqdoomsbigmall.com) owns the database,
  the products and the orders. Its side of the contract: `mbm_inv_v2/docs/STOREFRONT_API.md`.

Contents: 1. Where things stand · 2. Before launch · 3. Owner decisions · 4. What is built ·
5. How the site is built · 6. What the ERP should add next · 7. Ideas for later

---

## 1. Where things stand

> **Handoff (8 Dec 2026, late):** live website version `4214be47` = commit `1226d80` (all pushed).
> Nothing is half-done on the website. Next, only when the owner asks: the list "What's left to
> deliver" in section 2. Open with the owner: the handover of the ERP, WhatsApp and loyalty is on
> hold until (1) the ERP session finishes its in-progress change (W-number lookup at the Counter,
> ERP item 35) and deploys, (2) the loyalty values are settled (signed scope says 1 point = ₹1 and
> welcome points on the first paid bill; the live ERP has ₹2 and welcome at sign-up), (3) the
> owner decides the WhatsApp price (₹15,000) and its monthly part; then update the letterhead set in
> `E:\Projects\LEADS\ZAR_new\documents\clients\maqdooms\` (dated 3 Dec; WhatsApp still listed as
> optional, go-live 18 Nov). Deploy: section 5.3, from a clean worktree of the commit, owner's OK
> first. Tests: headless Chrome via playwright-core in `E:\pwtmp` (scripts there), 390 / 340 px.

- **The website is live.** Every shopping screen is built: browsing, MAHIB runway, search
  (with photo search), bag, checkout, orders, invoices, account, loyalty points, reviews, WhatsApp
  choices. Website work still waiting is the "W" list in the launch plan (section 2).
- **It cannot take orders yet**, only because of keys and settings on the ERP side (section 2):
  Razorpay and Shiprocket keys are not in. WhatsApp is live (all templates approved, sign-in codes
  by WhatsApp live since 6 Dec 2026).
- **Sign-in (live, 8 Dec 2026):** a code by WhatsApp (any listed country) or by email (the ERP
  offers email since 8 Dec; one test sign-in by email still to do), an optional password, and
  "Continue with Google" (Google's screen shows "MAQDOOM'S Big Mall"; a full sign-in with a real
  Google account still to be tried by the owner). No SMS. Turnstile guards code and password.
- **Done on 8 Dec 2026:** account and order pages laid out for desktop; the member card floats,
  tilts and turns over; category page titles in shoppers' search words; all ten customer emails
  designed (`emails/`, waiting for the ERP to send them, section 6 item 27); twelve WhatsApp header
  pictures live (`public/whatsapp/`, waiting for new templates, section 6 item 28); PostHog with a
  cookie banner built and switched off until launch day; password sign-in; Google sign-in.
- **Also done on 8 Dec 2026 (live, version a2d11ca8):** Back closes panels on phones; "Show 12
  more" instead of endless scrolling; the free-delivery amount comes from the ERP (₹9,999 set there
  as a test, section 3); the product video in the product page photos; logo in the middle of the
  phone header; the footer colour under the bottom bar; a free-delivery pill above the bottom bar;
  one floating filter button with a filter panel on phones; the short address form (PIN code fills
  city and state). Details in section 4.
- **What is left to deliver:** the list "What's left to deliver (8 Dec 2026)" in section 2.
- **Order tracking on WhatsApp:** "Order dispatched" (courier and tracking number) and "Order
  delivered" (with the review link) are approved and live in the ERP, now with header pictures; they go
  when staff book the courier and when it is delivered. "Out for delivery" was submitted to Meta on
  8 Dec (waiting) and also needs Shiprocket's tracking reports, so it starts once Shiprocket is set up.
- **Catalogue today:** 32 products, all MAHIB; the main shop (Maqdoom's) has none. 5 pieces are
  picked for the home page.
- **Security: done (18 Nov 2026).** All six security headers are live and match the ERP; every
  plain-http request goes to https (Cloudflare "Always Use HTTPS", with `worker.ts` as the
  fallback); Next.js is on 16.4.6. Confirmed by the owner; nothing more is planned on security.
  The npm warnings left (11 on 8 Dec) are all in the build and deploy tools (OpenNext, wrangler),
  only used on this computer while building, never sent to shoppers: update `@opennextjs/cloudflare`
  and `wrangler` when fixes come out.
- **Not tested yet:** the screens that need a real signed-in shopper (adding a mobile at checkout,
  WhatsApp switches, "Tell me when it's back", setting and resetting a password) and a full order
  (online payment needs the Razorpay keys; a cash-on-delivery order does not). The owner's plan
  (8 Dec 2026): once only Razorpay and Shiprocket are left, a clean start of the ERP, real products
  on the website, then real purchases at the Counter and on the website, checking every email and
  WhatsApp message on the way.

---

## 2. Before launch

Keys are secrets on the ERP server, added by whoever has the server login (with the keys from the
Owner); settings are in the ERP. Each feature says "not set up" until its key is in. None of this
needs website work.

### Launch audit (19 Nov 2026)
Checked against the owner's launch checklist on the live site (crawl of all 51 sitemap pages and
65 internal links; 15 main pages on 340 px and 390 px phones and desktop; Cloudflare logs).
- **Blocker: Cloudflare plan.** About 1 in 10 freshly built pages fails with "Worker exceeded
  resource limits" (Cloudflare log: `exceededCpu`). A product page needs ~31 ms of CPU (up to
  56 ms); the Workers **Free** plan allows about 10 ms. Fix: Workers **Paid** plan (US$5/month,
  owner's Cloudflare account), nothing to change in the code. The edge copy hides it for most
  visits, but search engines and the first visit to a page hit it.
- **Done / fine:** no sideways scrolling, no browser errors, every form field labelled, every
  image has alt text, one h1 per page, unique titles, descriptions and canonicals, no broken
  internal links, robots.txt and sitemap, http → https, 404 returns 404, security headers,
  sign-in cookie (httpOnly, secure, SameSite=lax, 60 days), sign-in codes expire in 5 minutes
  with ERP limits on requests, images compressed and cached, edge copy of pages.
- **Fixed in this audit:** `www.maqdoomsbigmall.com` now redirects to `maqdoomsbigmall.com`
  (`worker.ts`); the 404 page is titled "Page not found" and is not indexed.
- **Not set up (owner's choice):** Google Analytics / Tag Manager / Microsoft Clarity; Bing Webmaster
  Tools; uptime and error alerts for the website. Cloudflare's cookieless Web Analytics runs today.
  **PostHog** (with a cookie banner) is built and switched off until launch day (W8). (Google Search Console is now verified.)
- **Still to do before launch:** the items in this section (keys, settings, clean start, policy
  approval, a full test order, real iPhone and Android).

### Keys
- **Sign-in codes are live** (the ERP's `test_mode` is off). Checked 8 Dec 2026: the ERP offers
  WhatsApp, email, Google and passwords. Each sender needs its keys:
  - email (Resend): **set up (owner, 18 Nov 2026)** and offered since 8 Dec; send one test code by
    email to confirm `RESEND_API_KEY` is on the ERP server;
  - SMS (MSG91 with DLT) or WhatsApp (Meta, with templates): needed to **confirm a mobile**, and an
    order cannot be placed without one. So taking orders needs SMS or WhatsApp, not email alone.
- **Razorpay**: until set, online payment says it isn't available yet.
- **Shiprocket**: courier booking is built in the ERP; tracking then appears on the order page by
  itself.
- **WhatsApp (Meta)**: order updates, review links and back-in-stock messages go once it is in.

### Owner settings in the ERP
- Cash on delivery: the owner set it on, with a limit, in the ERP (owner, 7 Dec 2026). The website
  cannot read this setting (owner-only); it shows in the full test order.
- Delivery charge (₹0 today) and the free-delivery amount (none set).
- Shiprocket pickup name and box size.

### Checks
1. Owner reads and approves the policy pages (shipping, returns, privacy, terms, grievance
   officer). The wording is a draft.
2. Publish Maqdoom's (main shop) products.
3. **ERP clean start** (removing test data) may unpublish the current products and looks: after it,
   publish the real MAHIB and Maqdoom's stock and looks, and pick the home-featured pieces again.
4. One full test order after the keys and settings: sign-in, adding a mobile, an address, a
   Razorpay test payment and a cash-on-delivery order (place one, cancel one), then the WhatsApp
   message, the invoice and the courier booking.
5. Look at the site on a real iPhone and a real Android phone.
6. ~~Hide the site from search engines until launch~~: **no, it stays open** (owner, 7 Dec 2026).
7. Later: Google Business profile (claim started; product structured data is already on product
   pages); uptime and error alerts for the website (the ERP already has them). HSN codes come from
   each product's GST rule in the ERP (owner: already set; check them on the test order's invoice).

### Launch plan (owner, 7 Dec 2026)
The whole list to finish the website, the ERP, WhatsApp, email and sign-in. The owner's steps
come first; after them the rest is work for the website session (W) and the ERP session (E).

**Owner's direction**
- Website sign-in: a mobile number from **any country** (code by WhatsApp) or an **email** (code
  by email), plus **Google**. **No SMS for now.** Optional **password** for customers, on top of codes.
- ERP: staff sign in with an **email or an Indian mobile (+91 only)**.
- Offers are points, not coupons (section 3).

**How customer accounts work (built in the ERP, `storefront_verify_phone`)**
- One customer = one mobile number, the same at the showroom Counter and online.
- A showroom bill with a mobile number creates (or finds) the customer, with points. There is no
  website login yet, but the record is waiting. The first time they sign in on the website with
  that number, they land straight in it: name, points, bills.
- Signing in with an email (or Google) that we don't have makes a new email-only account. Before
  the first order it asks for a mobile number and sends a code. If that number already belongs to a
  showroom customer, the email account **joins** it: points, bills and name stay, and the email,
  addresses, bag and wishlist move over. From then on, the email or the mobile both open the same account.
- Refused, on purpose: a number already joined to a *different* verified email, or an account that
  already has its own number, orders or points ("This number belongs to another account. Sign in
  with that number"). Staff sort these out (E, below).
- Not handled yet: a changed or lost mobile number, a wrong number typed at the Counter (points
  went to someone else), a family sharing one number (one account), deleting an account on request
  (DPDP Act; bills stay for GST), a foreign number at an Indian-only Counter.

**Owner's steps (in this order)**
1. Cloudflare: Workers **Paid** plan (US$5/month); it's a launch blocker (Launch audit above).
2. ~~Cloudflare: a free **Turnstile** widget~~ **Done 7 Dec**: "MBM website" (studio account, Managed),
   secret on the Worker, live since version 160d3e36; the owner signed in on a phone with it on.
3. **Resend:** confirm the sending domain is verified (SPF, DKIM, DMARC in Cloudflare DNS) and
   put `RESEND_API_KEY` on the ERP server for customer emails.
4. **Google Cloud:** OAuth consent screen (name "MAQDOOM'S Big Mall", logo, home, privacy and
   terms links, domain maqdoomsbigmall.com), a Web OAuth client with the redirect link the website
   gives, then submit the branding for verification (so Google shows our name, not a Supabase
   link). **Done 7 Dec** on the shop Gmail (project `maqdooms`, branding verified and published,
   see "Accounts" below). The client ID and secret are in the password manager, not sent in chat.
   **On the Worker 8 Dec** (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`): Google sign-in is live.
5. **Razorpay:** finish KYC; live keys and the webhook secret on the ERP server.
6. **Shiprocket:** account, pickup address, API user on the ERP server; pickup name and box size
   in the ERP.
7. **Meta WhatsApp:** **done**: business verified 6 Dec, all 15 templates approved, sign-in codes
   live by WhatsApp (ERP `STATUS.md`). Left: a second admin to the Meta portfolio (**invite sent 7 Dec** to the shop Gmail; the owner
   accepts with their own Facebook by 6 Jan 2027).
8. ~~**Sentry:** free account; send the project link (DSN).~~ **Done 7 Dec**: project `mbm-website` (Next.js,
   errors only) in the studio's Sentry org `zar-vp`, next to the ERP's `javascript-react`.
9. **Google Search Console** and **Google Business Profile:** verify; later send the Search
   Console pages and queries export. Search Console: **verified** (studio owner, shop Gmail added
   as owner 7 Dec). Business Profile: claim started on the shop Gmail, needs a video filmed at the
   showroom (the listed landline is not in use).
10. **Decide:** outfit-box and pay-online point rewards; welcome 100 points at sign-up or after the
    first paid bill (the ERP's rule today is after the first paid bill); whether the Counter takes
    Indian numbers only for new customers (foreign website customers can still be found);
    ~~cash on delivery on, with a limit~~ (set in the ERP); delivery charge; ~~session recordings
    (PostHog) yes or no~~: **yes** (8 Dec; built with a consent banner, on at launch).
    ~~Hide from search engines~~: no (7 Dec 2026).
11. **Content:** approve the policy pages; ERP clean start; publish the Maqdoom's and MAHIB products
    and looks; size chart and key facts per category. (HSN codes: set, per the owner.)
12. **Tell the ERP session** to do the E list below (point it at this section and section 6).
13. **At the end:** one full test order with me, a look on a real iPhone and Android, switch
    sign-in codes from test to live (only after Turnstile is in), switch PostHog on
    (`ANALYTICS_ON = true` in `src/lib/analytics.ts`), and approve the deploy. (WhatsApp sign-in codes went live on 6 Dec, email codes are offered
    since 8 Dec; SMS stays off.)

**E: ERP session (after the owner's steps)**
1. ~~Website sign-in channels: WhatsApp and email (SMS off).~~ Seen live from the website 8 Dec.
2. Customer emails through Resend with the website's designs (W): sign-in code, welcome, order
   confirmed, dispatched, delivered, cancelled or refunded, points earned and points expiring,
   password reset.
3. ~~Google sign-in~~: offered by the ERP and live on the website 8 Dec (from the website's server,
   shop key, `{ email, google_id, name }` → a session; same rules as an email account).
4. ~~Customer passwords~~: offered by the ERP and live on the website 8 Dec (set after a code;
   mobile or email + password; bcrypt; 5 wrong tries lock it for 15 minutes; forgot = a code, then
   a new one).
5. Staff sign-in by email or Indian mobile (+91 only), with a password (mobile codes for staff
   need SMS, which is off).
6. Counter: Indian numbers only for new customers, if the owner says so (step 10).
7. Staff tools: change a customer's mobile number (owner approves, recorded), move points off a
   wrong number, and delete a customer on request (keep bills for GST).
8. Sign-in safety: SMS codes only to chosen countries (moot while SMS is off), an alert when codes
   are sent but not confirmed, accept the website's Turnstile check.
9. Points: welcome 100 per the owner's choice; outfit-box and pay-online bonuses in the quote and order.
10. Section 6 items still open: 3 (size chart), 4 (fit), 5 and 15 (delivery date by PIN code),
    13 (AI text), 14 (fit votes), 16 (loyalty), 19 (member code); COD WhatsApp "Will you collect it?",
    risky-order flags and tracking updates.

**W: website session (after the owner's steps)**
1. Phone fixes: **done 7 Dec** (light only, address draft kept, tap a tab for the top, instant
   press, undo in the bag, offline page). Big-text (130%) and sheet tests done 7 Dec at 390 and
   340 px: size guide, Added sheet and menu fine; fixed the home "View All" running off a 340 px
   screen (the title now takes two lines there) and the footer hours. Left as designed: at 130%
   text the footer's one-line links ("Maqdoom's", "Contact") touch.
2. Sign-in: ~~country picker for the mobile; hide SMS~~ (**done 7 Dec**); ~~Turnstile on "Send code"~~ (**done and live 7 Dec**);
   ~~"Continue with Google"~~ (**live 8 Dec**: the website shows it only while the ERP offers it
   **and** the site's Google keys are on the Worker; before the keys were added the button had
   shown and failed for a few hours, section 6 item 26); ~~password sign-in, set and forgot
   password~~ (**live 8 Dec**, version 8042c4a1; a hint under the password box for shoppers who
   signed up with a code or Google, version 7a63d29f). Sign-in box: "Use a
   password instead" (mobile or email + password, Show/Hide, Turnstile check, "Forgot password?",
   "Use a code instead"); "Forgot password?" sends a code, then My profile opens its new-password
   form (no current password needed for 15 minutes; from checkout it waits for the next visit).
   My profile: a Password section ("Set a password" / "Change"). Code: `PasswordField`,
   `SignIn`, `ProfileView`, actions `password-signin` and `password-set`.
3. Email designs (HTML, the shop's look) for every email in E2, handed to the ERP. **All ten
   done 8 Dec** (`emails/`, made by `emails/build.mjs` in the look of the owner's reference;
   section 6, item 27). Left: the ERP uses them, then a test send to Gmail and Outlook.
4. ~~Sentry error reports~~ **done 7 Dec** (project `mbm-website`; see 5.6 and 5.7).
5. Points: points in rupees at checkout and "You earn X points" on the order page **done 7 Dec**.
   Welcome scratch card for first-time shoppers **built 7 Dec** (shows once the ERP sends item 23). ~~Silver and Gold tiers~~ **done 7 Dec**: level and progress on the
   account and rewards pages, the level on the member card, "Earn X points" times the level, "New for
   Gold" on the account page, "Gold first" on cards and the product page, the rules on `/policies/points`.
6. Checkout and bag: padlock payment box and "You save ₹X" **done 7 Dec** (one-tap add and the
   free-delivery bar were already there).
7. Size finder (works now with the general charts), "Get it by <date>", key facts, "Loved by N
   shoppers", the outfit box and pay-online bonus points: **built 7 Dec**; each shows once the ERP
   sends its data (section 6, items 3, 5, 21–25).
8. ~~Page titles from Search Console~~ **done 8 Dec** (live, version 45bcb6b1): category titles in
   shoppers' words (`CATEGORY_TITLE` in `site.ts`: wedding pagdi and safa, mojaris, indo-western…),
   and the home story's 1895 line now says older customers remember us from the old city (for
   people searching the shop's old name; the old name itself belongs to another shop now, so it is
   not used anywhere on the site). **PostHog built 8 Dec, switched off until launch
   day** (project "Default project" 797716, US Cloud, free plan, studio account; Product analytics,
   Web analytics, Session replay with heatmaps and web vitals; Supabase not connected, on purpose).
   Deployed switched off (version 2af7db99): no banner, nothing loaded from PostHog; the privacy
   policy's Cookies section is live. PostHog settings checked 8 Dec: inputs masked, network
   headers and bodies off, client IP discarded, PostHog AI and AI training off. See 5.7.
9. Full test order with the owner, real phones, then deploy (owner approves).
10. Also done 8 Dec: account and order pages on desktop (section 4, Account pages); the living member
    card (section 4, Member card); twelve WhatsApp header pictures (section 6, item 28;
    `whatsapp/README.md`).

### What's left to deliver (8 Dec 2026)
Kept here on the owner's word ("keep it written; later, if I want"): nothing below is started until
the owner asks.

**Website (this session)**
1. **Size window without a tape (the "FITTING" reel, 7 Dec 2026).** Inside "Find my size": height
   and weight sliders (cm/kg, or ft-in/lb), a tap on Slim / Average / Broad (simple drawings), and
   Snug / Regular / Roomy → "Your size: 40 (L)" with the reason ("most men 175 cm and 72 kg with an
   average build wear 40; you like it roomy, so one size up"), the size picked on the page, or "not
   in this piece" with WhatsApp. A second tab "I have a tape" is today's measurement finder; the
   chart in inches or cm. It is an estimate from a standard body formula (chest from height, weight
   and build) against the chart, and says so; with the ERP's chart per category (item 3) it follows
   the shop's own chart. The answers are remembered on the phone (every product then shows "Your
   size: L") and sent with the order once the ERP keeps measurements on orders (item 32).
2. **Fit votes** (item 14, ERP ready): "Most buyers say: true to size" beside the sizes; "How did it
   fit?" in the review form (`storefront_review_fit`).
3. **"Arrives by Thu, 17 Dec"** on the order page and the thank-you screen, from the order's
   `estimate_from` / `estimate_to` (ERP ready).
4. **Order history wording:** the order `timeline` may hold `cod_yes` / `cod_no` (the customer's answer
   to "Will you collect it?"); show them as a sentence, not the raw word.
5. **Prices in the visitor's currency** (owner: yes in principle): "≈ AED 245" under the price for
   visitors from abroad (country from Cloudflare, a rate refreshed daily), "Charged in ₹"; payment
   stays in rupees.
6. **Trust line:** "Handcrafted" on MAHIB pieces; "Ships in 48 hours" only if the shop can keep it.
7. **The ERP sends these since 8 Dec 2026 (live, ERP Worker `ea9d0f70`); the website has still to
   show them** (`STOREFRONT_API.md`, "Website requests of 8 Dec 2026"):
   - **Colours** (item 30): colour swatches on the product page (`variants`), the colour kept with the
     bag line, the quote and the order (the same size in two colours is two lines).
   - **Size and colour filters** (item 31): cards now carry `sizes` and `colours`; add them to the
     filter panel, each shown only when there is more than one choice.
   - **"Model is 180 cm and wears M"** and the fit, fabric and care lines (item 4, `fit`).
   - **Offer price** (item 29): the ERP now charges the offer price online and sends the SP as
     `mrp_paise`; the website already shows it crossed out with "You save"; check the product page per
     size (`sizes[].mrp_paise`) and the bag, checkout and order lines (`mrp_paise`).
   - **Measurements on the order** (item 32): send the size window's answers (or a tape measurement)
     with each quote line (`measurements`, `size_chosen_by`) on every quote call.
   - Still waiting on the ERP: delivery abroad (country in the address, item 17).
8. **Delete my account by the shopper** (owner, 8 Dec 2026; ERP item 34): today "Delete my account"
   on My profile opens WhatsApp to ask the shop; the owner deletes in the ERP (Customer care). To do:
   the shopper deletes it there with a code on WhatsApp (see item 34; the ERP part is live since 8 Dec).
9. **One account for a mobile and an email** (owner's test, 20 Dec 2026; ERP item 36): ERP part live
   20 Dec. **Website built 20 Dec, not deployed yet** (My profile: Add / Confirm / Change email and Add
   mobile number with a code; section 6, item 36). After deploying: try it signed in on a phone, and
   join the owner's two test accounts in the ERP (Customer care → Join another account).
10. **Small, if wanted:** the footer's one-line links touch at 130% phone text (left as designed).

**ERP session** (section 6): items 4 and 29 to 33 are **built and live (8 Dec 2026)**. Left: item 36
(one account for a mobile and an email: verify an email on the account, asked 20 Dec 2026), item 17 (addresses abroad); WhatsApp templates
waiting for Meta: `cod_confirm`, `order_out_for_delivery`, `points_earned_img`,
`order_out_for_delivery_img`; `measurements_confirm` not yet submitted (ERP
`docs/WHATSAPP_TEMPLATES_NEW.md`). Older "later" items: 6 (review stars and tags), 7 (questions and
answers), 8 (stock signal on cards), 9 (unboxing-video claims), 10 (occasion on looks).

**Owner and developer (outside the code)**
1. **Cloudflare Workers Paid plan** (US$5 a month): paid by the studio from the maintenance (the
   proposal puts hosting in the monthly package). A launch blocker (Launch audit).
2. **Meta:** a payment card in WhatsApp Manager → Payment methods, paid by the studio from the
   maintenance (sign-in codes and order updates are in the package; offer broadcasts are the shop's).
3. **Razorpay** (sign-up with the shop Gmail and shop SIM; business type Proprietorship; legal name
   BIG BOSS CLOTHIERS; brand MAQDOOM'S Big Mall): needs the proprietor **Shafia Maqdoom's** PAN and
   Aadhaar (the Aadhaar OTP goes to her phone; maybe a short selfie or video check), the **business
   bank account** in the business's or her name (number, IFSC, cancelled cheque or statement), the GST
   certificate, and the website and policy links. The PAN, GST and bank must match (the GSTIN
   36AIAPM2102M2ZI is hers); the owner's own personal account would not. Then the live keys, the
   webhook link and its secret on the ERP server. International cards: a separate approval.
4. **Shiprocket (India)**: same KYC (GSTIN, Aadhaar OTP), pickup address and contact, the bank account
   for COD money, the first wallet top-up, an API user in the ERP. Delivery dates per PIN come from
   Shiprocket once its keys and the pickup PIN are in; fill the **delivery days per state** in the
   ERP as the fallback for a PIN not yet asked.
5. **ShiprocketX (abroad, only if shipping abroad):** IEC code (DGFT, in her PAN's name), GST LUT
   (every year), bank AD code at customs; the CA can do these.
6. **SMS:** not needed now (WhatsApp, email and Google cover sign-in). Later it needs DLT registration
   with her PAN, GST and a signed letter.
7. **Owner:** approve the policy pages, send the size charts, accept the Meta second-admin invite with
   their own Facebook (by 6 Jan 2027), confirm the address (22-7-176 or 177), Google Business Profile
   video at the showroom (any staff member with the shop phone).
8. **Decide:** outfit-box points (suggestion: 3 different categories in one order = 250 points, ₹500);
   pay-online bonus stays off; the free-delivery amount (₹9,999 in the ERP today, set as a test).
9. **Launch:** ERP clean start, real products and looks (the main shop has none yet), the test
   purchases at the Counter and online, a look on a real iPhone and Android, PostHog on
   (`ANALYTICS_ON` in `src/lib/analytics.ts`), the final deploy.

### Accounts (7 Dec 2026)
Two Google accounts. The **studio** (zar.techstudio@gmail.com) is the developer's and also holds
other clients, so the shop is **not** added to studio-wide accounts. The **shop**
(maqdoomsbigmall.shop@gmail.com, phone = the shop SIM, the WhatsApp sender number) owns what
belongs to the shop alone. Passwords and keys live only in the password manager, never here.

| Service | Owned by | Also has access |
|---|---|---|
| Cloudflare (Workers mbm-website and zar-techstudio-mbm-erp, DNS, R2 backups) | Studio | — (studio-wide, on purpose) |
| GitHub (zar-techstudio: MBM_ecom, MBM_ERP) | Studio | — |
| Supabase (main, spare, test) | Studio | — |
| Resend (noreply@mail.maqdoomsbigmall.com) | Studio | — |
| Sentry, UptimeRobot, Gemini, PostHog | Studio | — |
| Meta business portfolio "Maqdooms Big Mall" (WhatsApp Cloud API) | Studio (admin) | Shop Gmail invited 7 Dec, WhatsApp account full control; the owner accepts with their own Facebook by 6 Jan 2027. App "Maqdooms ERP" access only after they register as a Meta developer |
| Google Search Console (maqdoomsbigmall.com) | Studio (verified owner) | Shop Gmail: owner |
| Google Cloud project `maqdooms` ("Sign in with Google") | Shop | Studio: owner (invite sent 7 Dec) |
| Google Business Profile ("Maqdoom's Big Mall", Maps) | Shop (claim started) | To do: video verification at the showroom (the listed landline 040 6620 4666 is not in use) |
| Razorpay, Shiprocket | Shop (to make, week of 14 Dec) | Studio as team member |

**Google sign-in (project `maqdooms`, made 7 Dec):** branding "MAQDOOM'S Big Mall" with the emblem,
home, `/policies/privacy` and `/policies/terms`, domain maqdoomsbigmall.com: **verified and
published**; audience External, **in production**; only name and email asked. Web client "MBM
website": origins `https://maqdoomsbigmall.com` and `http://localhost:3100`; redirect links
`https://maqdoomsbigmall.com/api/auth/google/callback` and `http://localhost:3100/api/auth/google/callback`
(the website's Google sign-in route must use this path). Client ID and secret are in the password
manager ("MBM - Google sign-in key (website)"); they become `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

**Still open on the shop Gmail:** 2-step verification (authenticator app on the shop phone, printed
backup codes kept by the owner); recovery email is the studio's for now, better the owner's own.
Google Maps lists the address as 22-7-**177**, the website as 22-7-**176**: confirm which is right.

### This computer
- Drive C: has only about 2 GB free. Builds work because their temp files go to drive E (see 5.3).
  The folder `E:\Projects\LEADS\Maqdooms\.build-tmp` can be deleted between builds.

---

## 3. Owner decisions

| Question | Decision |
|---|---|
| Cash on delivery | **Yes** (turn it on in the ERP's checkout settings) |
| Free delivery amount | Set by the owner in the ERP's Checkout settings; the website reads it (`free_delivery_from_paise`) on every page since 8 Dec 2026. Chosen ₹10,000 on 6 Dec; **₹9,999 in the ERP today**, set by the developer as a test that the website follows it |
| Online exchanges | **None** (damaged or wrong items replaced or refunded; unboxing video within 48 hours); showroom: 2 days |
| Loyalty | **Both showroom and online**, linked by mobile number |
| Sign-in | Mobile from India or abroad (WhatsApp code) or email (email code), plus Google later. **No SMS for now** (7 Dec 2026) |
| Payment and courier | Razorpay and Shiprocket keys added last, before launch |
| Grievance officer | **Moghny Maqdoom**, +91 96104 15415 (call or WhatsApp) |
| Instagram | @maqdooms_bigmall and @mahib_by_moghnymaqdoom |
| Showroom hours | Every day, 9 am – 11 pm |
| Pay-online bonus points (8 Dec 2026) | **Not for now** (left at 0 in the ERP; the website shows nothing) |
| MAHIB runway (8 Dec 2026) | Keeps moving by itself (the reels advise against it; owner prefers it) |
| Prices abroad (8 Dec 2026) | INR at the Counter; on the website INR plus an approximate price in the visitor's currency, if easily done (to do, section 2) |
| Who pays Cloudflare and Meta (8 Dec 2026) | The studio, from the maintenance package |
| Razorpay and Shiprocket accounts (8 Dec 2026) | In the business's name (BIG BOSS CLOTHIERS, proprietor Shafia Maqdoom); set up from home with the shop Gmail and SIM; her OTP and documents needed (section 2) |
| Offers use points, not coupons (7 Dec 2026) | The scratch-card welcome reveals the **100 welcome points** new members already get (no coupon code). Bundle and "build a box" rewards are also given as points, not a discount. Points stay priced by the ERP |

Still open: loyalty rates (points per ₹100, value, expiry), international delivery charges.

---

## 4. What is built (live)

### Look
- Colours: warm ivory, deep maroon buttons and bands, thin gold lines; serif headings.
- **Top strip** (every page, `TopStrip`): thin dark teal bar above the header, always shown (no
  close button). Strip and header slide away while scrolling down and come back on the first
  scroll up (`chrome-hidden` class on `<html>`, set in `HeaderClient`; stays near the top and while
  a menu is open; from Baymard research: +15.5% add to bag). Its text scrolls slowly right to left: "Premium Ethnic Wear · Since
  1895 · Hyderabad · MAHIB — The Exclusive Edit (link) · Delivered across India & abroad · Style.
  Tradition. You." was removed 26 Nov 2026 (slogan); pauses on hover, still for reduced motion. Only true statements go here.
  Every overlay (search, side menu, drawers, photo viewer, size guide) starts below it
  (`top: var(--strip-h)`); a new full-screen overlay must do the same.
- **Footer drawing:** the showroom line drawing (`mall-line.svg`, used as a mask so its colour can
  change) is on every footer: darker gold on the light home footer, brighter gold on the dark ones.
- **Look refresh (26 Nov 2026, owner's references):** home featured cards are one gold-outlined
  arched card with a maroon "Add to bag" (bag icon); "Shop by ceremony" shows "02 / 13" instead of
  dots; tailoring steps sit in one row on phones under a full-width button; listing pages have a
  curved light head (gold-outlined search, gold-ringed category circles, the chosen one in
  maroon) over a dark product area (MAHIB teal, Maqdoom's maroon) with icon pills, cream cards,
  a bag button on the photo and a small gold ornament under the price; the footer is light on
  every page with a curved top edge, named Instagram buttons and the copyright on a maroon band.
  Products with no reviews show "Since 1895 · Showroom near Charminar · See it on a video call"
  instead of "No reviews yet" (no Google rating on the site: owner's choice). The top strip is
  30 px.
- **Icons (27 Nov 2026, owner):** browser tab, bookmarks and phone home screen use the round MAHIB
  knot from `public/images/favicon.webp` (`src/app/icon.png`, `apple-icon.png`, `favicon.ico`);
  link previews on WhatsApp and social apps keep the Maqdoom's BIG MALL name image
  (`opengraph-image.jpg`, `twitter-image.jpg`). Only these two images are used for icons.
- **Phone tab bar** (`TabBar`, phones up to 860 px): Home · Shop · MAHIB · Bag (with count) ·
  Account in a floating rounded bar (12 px in from the sides, 10 px up; owner, 6 Dec 2026), the
  current one in maroon with a gold underline. Tapping the tab of the page you are on scrolls it
  back to the top (7 Dec 2026). Tapping a tab lifts its icon into a gold disc inside
  a round bubble that rises out of the bar on a curved stem (owner's reel); tapping another while it
  is up dips it into the bar and slides it across; after about a second it sinks back into the bar.
  Over Home and Account the bubble's outer side curves down into the bar's rounded end instead of
  flaring out past it, and the WhatsApp button steps up while the bubble is over Bag or Account.
  The bar's tint shifts a little (MAHIB blush, Bag and Account warm sand). The bar is solid (no blur, which only slowed scrolling on slower phones); it tells the page
  when it is tucked away or lifting the bubble with plain classes on `<html>` (`tabbar-tucked`,
  `tabbar-lift`), so the WhatsApp button moves out of the way on older phones too. `--tabbar-h` (72 px) is
  the room kept for it. Not shown on product,
  bag, checkout, review and invoice pages (they have their own buy bar). On the home page it slides
  up once the shopper scrolls, so the full-screen hero keeps both buttons. Floating WhatsApp,
  toasts and the "Added to your bag" panel sit above it (`has-tabbar` on `<html>`). From the
  research reels: visible tabs beat a hidden menu. Each place appears once: where the bar shows,
  the header has no bag icon (Amazon and Flipkart keep the cart only at the bottom); the header
  keeps ☰ (categories, tailoring, contact), the logo, search and the wishlist.
  One bar at a time while scrolling: down hides the header and keeps the tab bar, up brings the
  header back and tucks the tab bar away (`chrome-up` on `<html>`); near the top both show. The
  MAHIB tab and menu icon is the ornament above the "i" in the MAHIB logo.
- **Phone header:** menu on the left, logo, search, wishlist, bag (count shown, also 0). Desktop:
  menus, search, wishlist, account, bag (the Feel the Fabric button was removed, 6 Dec 2026). Desktop drop-downs share one backdrop
  that glides and resizes from Shop to MAHIB (turning dark on the way); the header lands with a
  small bounce when it comes back on scrolling up.
- **Motion (6 Dec 2026, owner's reels):** all in `src/app/motion.css`, loaded last; everything
  sits still with "reduce motion" on.
- **Phone menu:** slides in from the left in layers: a gold layer first, then the ivory menu over it
  (its gold edge stays showing), then the groups and rows ease in one after another (6 Dec 2026);
  Shop and MAHIB as cards with icons that open and close;
  rows for Custom Tailoring, My Account & Orders, Wishlist, Contact & Store; WhatsApp button.
- **Footer:** address with map pin, phone, hours, Instagram, Shop / Help / About. On the home page
  it is light with the showroom line drawing in gold; on phones it is compact (logo | details |
  social).
- **Intro video** on phones, once per device on the home page (1.2 MB WebM, MP4 for older iPhones;
  skipped on slow data or reduced motion; Skip button).
- Every new page opens at the top; Back keeps your place.
- **Picture in Google results** (6 Dec 2026, owner): the home page's store data (`ClothingStore`
  image) points to `public/images/search-1x1.jpg`, `-4x3.jpg`, `-16x9.jpg`: the Maqdoom's BIG MALL
  name on cream, as in WhatsApp link previews, made from `opengraph-image.jpg` (it used to be the
  empty sky photo `hero_bg.webp`). Google updates it on its next visit (days to weeks).
- **Apostrophe in MAQDOOM’S** (6 Dec 2026): written with the curly ’ everywhere in the code
  (`SITE_NAME`, `STORE.name`, descriptions, alt texts). A straight ' is sent as `&#x27;` inside
  page tags, and Google showed it as "MAQDOOM&#39;S" in results; ’ needs no coding. Keep using ’.
- **Error screen** (`ErrorScreen`, used by `src/app/error.tsx` and `global-error.tsx`; 6 Dec 2026):
  the emblem in a dashed gold ring, a snagged gold thread, "Even the finest thread snags sometimes."
  with plain words, Reload, Go to the homepage, WhatsApp and the phone number; its own words when
  offline. **Each deploy deletes the previous version's code files**, so a tab opened before a deploy
  broke the next time it needed one (seen as "This page couldn't load", e.g. switching to phone view
  in Inspect). The error screen now spots that case and reloads the page by itself once (at most
  every 30 seconds); if it happens again it says "The site has been updated" with a Reload button.

### Home page
Hero line "Hyderabad — Since 1895"; pill-shaped buttons (6 Dec 2026, owner's reels; on phones the hero
buttons sit inside 16 px gutters, and on the hero the WhatsApp button drops to the corner): **Explore Collection** is a
Dock button (at rest the maroon pill holds the gold arrow knob inside it; on hover or tap the pill
pulls back and the knob stands free beside it, the reel's order reversed at the owner's wish); **Discover MAHIB**, **Explore Fabrics** and **View All** hide their arrow until hover on
desktop (a round arrow pops out of the edge) or until on screen on phones; **Book on WhatsApp**
(tailoring) has a dashed gold thread that sews itself round it once on screen, and its WhatsApp
disc floods the button green on hover or tap. Fewer label rows: MAHIB shows Hand-embroidered ·
Safa to Mojri; fabrics Cotton · Silk · Linen · Jacquard & more; no arrow badge on the MAHIB photo.
Shorter hero (outfits change by themselves); maroon category ring with rounded cards and arrows;
"Since 1895" story; MAHIB banner (its gold Explore MAHIB button has a white-gold streak running round
its edge (the light sweep across its face was dropped 7 Dec 2026: one effect per button), only while on screen and not with reduced motion);
**Shop by ceremony** (one fixed gold arch on a marble stage with
a marble floor and fabric drapes; the looks swap every 5 seconds; pieces, total, Shop the look, Add
to wishlist); fabrics; **Featured** (arch-topped cards, the pieces staff pick in the ERP, else the
newest); custom tailoring with step icons; Recently viewed.

### MAHIB
- **Runway** on `/mahib` and every MAHIB category: a palace hall photo (owner's artwork) with
  three teal niches; the outfits stand in the niches on the marble floor (soft shadow, faint
  reflection) and step from niche to niche every 5 seconds (paused only while a piece or the panel
  is open); arrows on desktop, swipe on touch; piece dots with a product card; under it a dark
  teal band with "Featured look 01 / 13", the look's name in spaced capitals, price, a gold Shop the
  look and an outlined Customize your look (side panel). Three versions of the photo: wide
  (desktops, laptops, phones sideways), 4:3 (tablets upright), tall (phones), each ~240 KB WebP in
  `public/images/mahib-bg-*.webp`; originals in `reference/mahib-bg/`. The photo and the outfits
  share one canvas with the photo's shape (`src/app/mahib/runway-photo.css`, positions measured
  from the photos), so outfits always stand in the niches; on wide screens the whole photo shows
  (chandelier to floor); on narrower ones the curtains are cropped first. **If the photos are replaced, the niche positions must be measured again.** Every outfit is shown 18% larger than its niche spot, grown from its feet (`--fig-scale: 1.18` on `.rw-fig`; centre and sides keep their size difference).
  Outfit photos look best as cut-outs (transparent background); a normal photo is shown as a
  framed portrait in the niche.
- Listing head: spaced label, large MAHIB, gold ornament, "Complete Looks. Timeless Details.",
  section search, category bubbles.

### Browsing
- Product cards: soft boxes with a gap, wishlist heart, Add to Bag (In Bag · View after); hold
  (0.18 s, phone) or hover (0.1 s, desktop) shows the 2nd photo or video; grid / list switch
  (remembered); 12 at a time with a "Show 12 more" button under "Showing 12 of 32 pieces" (8 Dec
  2026; was endless scrolling, which the reels found lowers purchases); sort by price, price ranges,
  in stock.
- **Phone changes of 8 Dec 2026 (owner's screenshots):**
  - Header: the logo in the middle; on pages without the bottom bar (product, bag, checkout) search
    moves beside the menu so two icons sit on each side.
  - The footer's dark strip runs on under the bottom bar (no band of page colour behind it).
  - "₹X more for free delivery" / "Your bag gets free delivery": a small pill just above the bottom
    bar on the browsing pages (home, shop, MAHIB, search, wishlist) while the bag has pieces; tapping
    it opens the bag. Uses the ERP's free-delivery amount.
  - Filter: on phones the row of pills is one round filter button in the middle of the "32 Pieces"
    row; once scrolled past it floats at the top centre (below the header when that shows). It opens
    a panel (`FilterSheet`): sort, price, in stock only, Clear all, "Show N pieces"; the number on it
    is how many filters are on. Desktop keeps the row of pills.
  - Address form: name and mobile we know show as one line with "Change"; the PIN code fills in the
    city and state (`/api/pincode`, India Post's directory, kept a day; if it finds nothing the city
    and state boxes show); area and landmark behind "+ Add area or landmark". A new address is three
    boxes to fill instead of eight. The state list moved to `src/lib/states.ts` (shared with the server).
- **Product video in the photos** (8 Dec 2026, `ProductGallery`): when staff add a video to a
  product in the ERP, it is the second slide on the product page (after the main photo), with a ▶
  thumbnail on desktop. It plays muted on a loop while shown; a tap or click turns the sound on or
  off ("Tap for sound" / "Sound on"). Zoom and the full-screen viewer stay for photos only. Cards
  still play it when a finger is held on them. Checked 8 Dec with a sample clip at 390, 340 and
  1440 px (no product has a video yet).
- **Back closes panels** (8 Dec 2026, `useBackCloses` in `src/lib/use-back-closes.ts`): on phones a
  Back or swipe back closes the size guide, the "Added to your bag" panel, the welcome card and the
  phone menu instead of leaving the page. Their own close buttons take that history step off again;
  links inside them navigate as normal. Checked: Back closes each, a second Back leaves, "View bag"
  and menu links work, Back from the bag returns to the product.
- **Free delivery amount from the ERP** (8 Dec 2026): the bag, its free-delivery bar and the product
  page read `free_delivery_from_paise` from `storefront_settings` (the owner's Checkout settings; null
  hides the free-delivery lines). On phones a thin strip above the buy bar says "₹X more for free
  delivery" or "Your bag gets free delivery" (bag prices as saved; the bag and checkout have the real
  amount). Phone checks 8 Dec: no field under 16 px (no zoom on iPhone), five fast taps add once and
  send one code.
- Product page: swipe photos, hold-to-zoom (0.16 s), hover zoom, full-screen pinch; rating,
  wishlist and share on the photo; size, size guide (over the whole page), Add to bag, Buy now;
  trust row; "See it live on a video call"; highlights, details, delivery & returns; Complete the
  look; More like this; Recently viewed; "Tell me when it's back" when sold out.
- **Buy the look** (product page, runway, home) adds only the pieces not already in the bag; the
  product page says "Add the other N pieces" when some are there.
- Search with suggestions, recent searches and a results page; **AI photo search** (camera: snap
  or upload a photo, Gemini picks the closest pieces).
- Contact page with map; policy pages.

### Shopping, accounts and checkout
- Bag and wishlist on the device without an account; merged into the account on sign-in and kept
  in sync.
- **Bag:** a card per piece (size drop-down, quantity, Save for Later, Remove), live prices and
  stock, Order Summary with a free-delivery bar ("Add ₹X more for free delivery across India",
  then a green tick and Delivery "Free" from ₹10,000) and Proceed to Checkout, trust row, Complete Your Look / You May Also Like;
  empty bag with Recently Viewed and suggestions. Fits phones down to 340 px. Remove shows a dark
  "Removed … Undo" bar at the bottom for 6 seconds (`shop.restore` puts the line back where it was).
  "You save ₹X on MRP" under the total when pieces have an MRP above their price (only pieces with
  one price in every size, as on the cards; `/api/products` now sends `mrp_paise`) (7 Dec 2026).
  From the owner's references (Zepto bag and a form example, 7 Dec 2026; ideas only, the shop keeps
  its own look): "You save ₹X on this order" at the top, the MRP crossed out beside each line's
  price, "Forgot something? Add more pieces" under the lines, and on phones a "To pay ₹X ·
  Checkout" bar fixed at the bottom while the summary's button is out of sight (the WhatsApp
  button and the Undo bar move above it). Checkout has the same bar with the Pay / Place order
  button once an address is chosen. The address form shows a short example under Mobile, House,
  Landmark and PIN code.
- **Code boxes (owner's reference reel, 16 Dec 2026; `CodeInput`, `code-input.css`):** the one-time
  code is two pills of three. Maroon ink fills each pill as digits come (a caret in the next slot);
  at 6 digits the pills join (the dash becomes a dot) and a gold shimmer runs while it is checked;
  a wrong code drains the ink, grey digits, a red "!", a shake and the message, then the boxes clear;
  a right code bends the pill into a tick that turns green in a circle, "Verified · You're signed in
  to MAQDOOM'S Big Mall", then on. "Resend code" with a countdown ("Resend in 0:24") and "Change
  number" under it. One real input underneath (typing, paste, the phone's code autofill). Used for
  sign-in, adding a mobile at checkout and forgot password. "Reduce motion": the same without the
  movement. Checked 16 Dec at 390, 340 and 1440 px with a fake ERP (wrong and right codes). Live 16 Dec
  (version a39cc41f).
- **Sign-in (7 Dec 2026):** a mobile number or an email and a one-time code; WhatsApp for a mobile,
  email for an email (only when the ERP offers it). **No SMS** (owner), even if the ERP offers it.
  A country picker sits in front of the number, with the countries the ERP lists (India first);
  India sends 10 digits, others `+<code><number>`; pasting "+971 50…" picks the country itself.
  Numbers abroad are shown as sent (`formatMobile` in `site.ts`) and never filled into a delivery
  address, which must stay an Indian mobile (`deliveryPhone`). Name asked once.
- **Checkout:** 1-2-3 tracker; step 1 sign-in, and a mobile confirmed before ordering (an email
  sign-in adds one; "Your showroom account is now linked" when it matches showroom bills); step 2
  saved or new address (state decides GST; a new address being typed is kept in the tab's
  `sessionStorage`, `mbm-address-draft`, until saved or cancelled, so leaving for WhatsApp or a
  reload doesn't empty it); step 3 online or cash on delivery, and under "Pay online" a green
  padlock box "Secure payment by Razorpay. You pay in Razorpay's own window; we never see your card
  or UPI details."; "Use my points (N available, worth ₹X)" from the ERP's point value; order card with
  coupon, points, delivery, GST, total, all from the ERP's quote. Under the Pay button: "Secure
  payment by Razorpay" and "Arrived damaged? We replace or refund" (only true lines; online orders
  are not exchanged, so no "easy returns").
- **Product page:** a line under the price: Free delivery over ₹10,000 · Secure payment · Since 1895.
- **Order placed** (`ThankYou`): the round emblem rises in a gold ring that draws itself, a gold
  thread stitches a tick and gold dust settles (about 2 s), then a message with the first name that
  fits what was bought (wedding wear, MAHIB, fabric, anything else) and "We'll message you on
  WhatsApp as your order moves". No delivery date yet (the ERP sends none).
- **Printed receipt** (8 Dec 2026, `Receipt`, from the "Kitchen" UI reel): right after an order, under
  the thank-you message, a small dark printer ("Printing your receipt…", then a green "Receipt printed")
  slides out a paper receipt with a torn edge: logo, order number and date, each piece with its size and
  price, items, discount, delivery, total, "Paid online" or "Pay on delivery", "You earn X points", a
  real **CODE128 barcode of the website order number** (W + 5 digits; the same barcode kind as the
  shop's labels and Counter bills, `jsbarcode` 3.12.3 as in the ERP), "Thank you". "Save as
  picture" draws the same receipt as a PNG (`MAQDOOMS-order-<code>.png`, barcode included); "View
  invoice" once the order has a bill. The invoice page shows the bill number (B number) as a
  CODE128 barcode too. Checked 8 Dec: both barcodes read back correctly with a barcode reader
  (receipt at 390, 340 and 1440 px, the saved picture, the invoice). Printed at once for shoppers who prefer less motion. Checked 8 Dec with a sample
  order at 390, 340 and 1440 px.
- **Order page points** (7 Dec 2026): for confirmed to delivered orders, "You earn X points on this
  order (worth ₹Y). They can be used 7 days after delivery." Worked out with the ERP's points rule
  on what was paid for the pieces (delivery earns nothing), like "Earn X points" in the bag; the
  ERP adds the real points.
- **Built 7 Dec 2026, waiting for the ERP's data** (`src/lib/extras.ts` lists every key; each part
  shows nothing until the ERP sends it; checked at 390 and 340 px with sample data):
  - **Size finder** (`SizeGuide`, button "Find my size"): one measurement (chest, waist, foot or
    head) and Regular or Relaxed fit → "Your size: 40 (L)" with the reason, the row lit up in the
    chart, and "Choose size 40" when this piece has it (else "sold out in this piece" and WhatsApp).
    Uses the ERP's `size_chart` when sent (item 3), otherwise the general charts, so it works today.
  - **Delivery date** (`DeliveryCheck`, product page under the buttons and bag summary): PIN code →
    "Get it Fri, 11 Dec – Sat, 12 Dec", COD or not, or "can't deliver here". Through
    `GET /api/delivery` (30 checks per device per 10 minutes) to `storefront_delivery_check`
    (item 5). The PIN is remembered on the device. The box appears only once that ERP function
    exists (`deliveryCheckReady()` asks at most once a minute).
  - **Key facts** (`KeyFacts`, item 21): up to six icon tiles (Fabric, Craft, Colour, Occasion…)
    under the buy box. **Loved by N shoppers** (`LovedBy`, item 22) under the title, from 5.
  - **Outfit box** (`OutfitBox`, bag summary, item 24): "Build an outfit box: add a piece from
    another category to earn 150 bonus points", with a progress bar; green when complete.
    **Pay online bonus** (item 25): "+50 bonus points" beside "Pay online"; the quote's
    `bonus_points` lines under the total; the order page adds them to "You earn X points".
  - **Welcome scratch card** (`WelcomeCard` in the layout, item 23): a guest sees it once per
    device after 6 seconds of browsing (not on checkout, orders, reviews or policies): rub the gold
    (or "tap to reveal") → "100 points worth ₹100" and "Join now". A new member whose
    `storefront_me.welcome.seen` is false sees it once; revealing it calls `POST /api/welcome` →
    `storefront_welcome_seen`, so it never comes back on another device.
- **Orders:** status in plain words, progress, tracking, Pay now while awaiting payment, cancel
  before packing, Buy again, printable GST invoice once shipped. `/orders` opens the list.
- **Member card** (`LoyaltyCard`, top of the account page; owner's design, 7 Dec 2026): a green card
  with a gold edge, the owner's emblem and name images (`card-emblem.webp`, `card-name.webp`), "Since
  1895", a Loyalty member badge, the member's name, points and what they're worth, points on the way,
  and the showroom drawing in faint gold. Built in code and sized to the card's width. Its back
  (tap to flip) has a QR for the showroom counter, the masked mobile and the member code; it only
  appears once the ERP sends `member_code` (section 6, item 19). The QR is drawn with
  `qrcode-generator`, loaded on the first flip.
  **Alive (owner, 8 Dec 2026):** the card floats (a slow rise and fall with a breathing shadow),
  leans towards the mouse with a shine where it points, a slow gold sweep crosses it every few
  seconds, and a sideways swipe turns it with the finger (it flips past 60 px; a tap flips too).
  Until the member code exists, the back says "Give your mobile number at the billing counter",
  with the masked mobile. All motion is off for "reduce motion". Code: `useCardMotion` in
  `LoyaltyCard.tsx`, styles at the end of `loyalty-card.css`. Live 8 Dec 2026 (version 0db9ef04).
- **Account pages** (owner's plan, 7 Dec 2026; ChatGPT's layout kept to what is real; reel rules:
  8 / 16 / 24 spacing, 48 px buttons, no boxes in boxes, borderless lists, quick staggered entrance):
  - `/account`: hello and initial, the member card and "My rewards", four tiles (My purchases,
    Wishlist, My bag, Tailoring on WhatsApp), the order on its way with its steps, the latest three
    purchases (online orders and showroom bills together), a "Manage your account" list, Sign out.
  - `/account/rewards`: the card, the rule in one line, links into `/policies/points`
    (sections have ids such as `#earning-points`), points summary, expiry, full history.
  - `/account/purchases`: tabs All / Online orders / Showroom bills; orders on their way first with
    steps; showroom bills come from the points history (bill number, date, points: the ERP sends no
    amounts or items yet). `/orders` redirects here.
  - `/account/addresses`: saved address cards (Default, Edit, Remove, Add new), the two WhatsApp
    switches (`#messages`), Help (WhatsApp, call), Sign out.
  - `/account/profile`: name, mobile (verified) and email shown plainly with Edit; points strip;
    Privacy policy; "Delete my account" asks the shop on WhatsApp (the ERP has no delete yet).
  - `/wishlist`: "My account" back link and category chips.
  - Code: `src/components/account/*` (`AccountShell` frame and helpers, `account.css`),
    `src/lib/account-data.ts` (orders and points read once and shared for a minute).
  - **Desktop (owner, 7 Dec 2026: the pages were a phone column on a computer):** from 1024 px every
    account page has a menu on the left (name and mobile, the six pages, Help on WhatsApp, Sign out;
    `AccountNav` in `AccountShell`), so the back link, "Manage your account" list and lower Sign out
    show on phones only (`.ac-phone-only`). From 1240 px `/account` and `/account/rewards` put the
    member card on the left and the rest beside it (`.ac-dash`). The order page (`/orders/[code]`)
    puts status, steps and items on the left and the address, history and help on the right
    (`.ord-grid` in `shop.css`). Phones unchanged. Live 8 Dec 2026 (version e9a2450d).
  - **Silver and Gold (7 Dec 2026):** under the card, `TierPanel` shows the level, its points rate,
    a bar to the next level ("Pay ₹X more within 12 months to become Gold") or, for Gold, its perks;
    the card's badge says Silver or Gold member, and the points' worth sits on its own line. Gold
    members see "New for Gold" (`storefront_gold_early`) on `/account`. Cards show a "Gold first" flag
    and the product page "Gold members first · open to everyone on <day>" while `gold_until` is
    ahead (the ERP's quote refuses the piece for others). "Earn X points" (product page, bag)
    multiplies by a signed-in member's level. Rules come from `/api/shop/settings`; wording in
    `src/lib/tiers.ts`.
  - Left out on purpose (not real yet): tailoring orders, measurements, showroom bill amounts and
    items, stock levels, address labels, date of birth, password sign-in.
- After an order is placed, the ERP is asked to send the "order confirmed" WhatsApp at once.

### Loyalty and reviews
- `/policies/points` builds "Earning points", "Using points", "Silver and Gold" and "Expiry" from the
  ERP's live `storefront_settings` (points and tiers), so the rules page always matches the ERP
  (1 point = ₹2 on 7 Dec 2026).
- "Use my points" at checkout (priced by the ERP like a coupon); points in the account.
- `/review/<code>`: the one-time link for a bill: stars, comment and photo per product; showroom
  customers are then asked to review on Google.
- Product pages: average rating, verified reviews with photos; stars on cards; ratings in Google's
  structured data.

---

## 5. How the site is built

### 5.1 Hard rules
1. **Public key only.** Use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never add a service-role or
   secret database key to this project, its `.env` files or Cloudflare. The one shared secret is
   `SHOP_API_SECRET` (set by the ERP), used only on this site's server (`src/lib/shop-api.ts`) to
   ask the ERP to send a code, start a payment, store a review photo or send a WhatsApp now.
2. **No migrations here.** No `supabase/` folder, no SQL. Database changes are made in the ERP repo.
3. **Storefront functions only.** Direct table reads are blocked for the public role, by design.
   - Catalogue (no sign-in): `storefront_settings`, `storefront_categories`, `storefront_products`,
     `storefront_products_page` (not used yet), `storefront_home_featured`, `storefront_product`,
     `storefront_looks` (outfits; each piece has an optional dot `x`, `y` in % of the photo).
   - Sign-in: `storefront_sign_in_options`, `storefront_verify_code`, `storefront_verify_phone`,
     `storefront_verify_email`,
     `storefront_sign_out`.
   - Account, quote, orders, invoices, points: `storefront_me`, `storefront_quote`,
     `storefront_place_order`, `storefront_order`, `storefront_invoice`, `storefront_points`, …
   - WhatsApp: `storefront_whatsapp_prefs`, `storefront_set_whatsapp_prefs`,
     `storefront_notify_back_in_stock`.
   - Reviews: `storefront_review_form`, `storefront_submit_review`, `storefront_reviews`; product
     cards carry `rating`.
4. **Amounts come from the ERP.** Prices are in paise and **include GST** (the showroom selling
   price staff enter). Totals, discounts, delivery, GST split and cash-on-delivery availability
   come only from `storefront_quote`; the website never calculates a charge. Payment status comes
   only from the ERP (Razorpay tells the ERP directly).
5. **Photos** are in the public `ecommerce-images` bucket, already WebP (converted in the ERP
   before upload): large `<id>.webp` (1600×2000) and card `<id>.card.webp` (600×750). Outfit photos
   are cut-outs of any shape. Use `imageUrl(path, "large" | "card")` from `src/lib/site.ts`.
6. **The session stays on the server.** The shopper's session lives only in the HttpOnly cookie
   `mbs`, set and read by `POST /api/shop/<action>`. Never pass it to page scripts.

### 5.2 Environment

| Variable | Where | What |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env` (built in) | ERP database, public key |
| `NEXT_PUBLIC_SITE_URL` | deploy command | `https://maqdoomsbigmall.com` |
| `SHOP_API_SECRET` | `.env`, and a secret on the `mbm-website` Worker | server-to-ERP calls only |
| `GEMINI_API_KEY` | `.env`, and a secret on the `mbm-website` Worker | AI photo search (same key as the ERP) |
| `TURNSTILE_SECRET_KEY` | secret on the `mbm-website` Worker (**set 7 Dec**; value in the password manager), optionally `.env` | Turnstile check before a sign-in code is sent (`checkHuman` in `shop-api.ts`); skipped while empty, so removing the Worker secret turns the check off at once if Cloudflare ever has trouble. This computer cannot finish the live check (`brunhild.challenges.cloudflare.com` does not resolve here): test live sign-in on a phone. The site key is public, in `src/lib/turnstile.ts`. On localhost Cloudflare's test key is used (localhost is not on the widget, error 110200): test secrets `1x0000000000000000000000000000000AA` pass, `2x…AA` fail, in `.env.development.local` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `.env`, and secrets on the `mbm-website` Worker (**not set yet**; in the password manager, "MBM - Google sign-in key (website)") | "Continue with Google" |

`.env` lists every value with a note. Worker secrets: `npx wrangler secret put NAME --name mbm-website`,
listed with `npx wrangler secret list --name mbm-website`; keep `.env` and the Worker in step.

### 5.3 Hosting and deploy
- Cloudflare Workers (ZAR account), Worker `mbm-website`, at https://maqdoomsbigmall.com and www.
- Deploy: `NEXT_PUBLIC_SITE_URL=https://maqdoomsbigmall.com npm run deploy` (OpenNext; `wrangler
  login` as the ZAR account). While drive C: is nearly full, run it with `TEMP` and `TMP` pointing
  to a folder on drive E and `NODE_OPTIONS=--max-old-space-size=4096`, and stop the dev server.
- If only the upload fails (network, Cloudflare login refresh), `npx opennextjs-cloudflare deploy`
  retries it without building again.
- The build uses 3 workers (`experimental.cpus` in `next.config.ts`) so it fits in 8 GB.
- Next.js "Cache Components" are off (the Cloudflare adapter does not support them yet).
- **http → https:** Cloudflare's "Always Use HTTPS" (domain setting, on since 18 Nov 2026)
  sends every plain-http request to https with a 301, before the website runs (pages, images and
  the ERP alike). The **Worker entry `worker.ts`** (wrangler.jsonc `main`) has the same redirect as
  a fallback if that setting is ever turned off (301 for GET and HEAD, 308 for anything else),
  then runs the OpenNext build (`.open-next/worker.js`); it is left out of the app's type check
  (`tsconfig.json`).
- **www:** `www.maqdoomsbigmall.com` redirects to `maqdoomsbigmall.com` in `worker.ts` (301 for GET
  and HEAD, 308 otherwise).
- **Security headers** on every page and API answer (`next.config.ts`): HSTS (1 year, subdomains),
  `nosniff`, `X-Frame-Options: SAMEORIGIN`, CSP `frame-ancestors 'self'; base-uri 'self';
  object-src 'none'`, `strict-origin-when-cross-origin`, and a Permissions-Policy that turns off
  camera, microphone and location and allows payment only for this site and Razorpay. Photo search
  uses a file picker, so it still offers the phone camera. Checked: Razorpay Checkout opens with no
  blocked frames.
- Next.js 16.4.6 (16.4.3 had two cache advisories, which the site was not using). This version
  differs from older ones: read `node_modules/next/dist/docs/` before using an
  API (see `AGENTS.md`). After adding a route, run `npx next typegen` so `PageProps<…>` types exist.

### 5.4 How it works
- **Freshness:** catalogue content and settings (WhatsApp number, points rules) are kept in memory for a minute
  (`remember()` in `src/lib/catalogue.ts`), so staff changes show within a minute without a
  deploy. Sizes and stock on product pages are read live.
- **Search wording (28 Nov 2026):** titles and descriptions target what local buyers type:
  "sherwanis in Hyderabad", "near Charminar", "groom wear", "wedding looks", "since 1895"
  (home, shop, MAHIB, every category as "<name> in Hyderabad", contact as "Showroom near
  Charminar, Hyderabad"). A visible FAQ on the home and contact pages (`Faq.tsx`, with FAQPage
  data) answers location, history, same-day tailoring, MAHIB, delivery, video calls and returns;
  keep its answers in step with the policies. `public/llms.txt` summarises the shop for AI search.
  **The old name "Maqdoom Brothers" is not used anywhere** (another family member's business uses
  it today; owner's decision).
- **Search engines:** each page has its own title, description and canonical link; `robots.txt`
  and `sitemap.xml` list the pages. The home page carries business details (WebSite and
  ClothingStore: name, alternate spellings, logo, address, hours, Instagram) as JSON-LD;
  product pages carry Product data. Which page Google shows is Google's choice; Google Search
  Console (owner's Google account) is where the site is verified, the sitemap submitted and
  the home page asked to be indexed.
- **Recommendations** (`src/lib/recommend.ts`, 26 Nov 2026): scored by content, no tracking.
  "More like this" (product page): same category, similar price, shared colour and style words in
  the name, same store. Bag ("Complete Your Look" / "You May Also Like"): pieces from the same
  outfits, then categories that staff put together in outfits (sherwani + safa + mojri), matching
  colours, a similar price; a second piece of a category already in the bag counts against; at
  most two per category. "Complete the look" (product page), "Recently viewed" and "Featured"
  are unchanged. Next step once real orders exist: add "often bought together" as one more score.
- **Light only** (7 Dec 2026): `color-scheme: only light` (layout `viewport` and `design.css`), so
  phones in dark mode (Chrome's auto dark, Samsung) don't invert the maroon and gold.
- **Press feedback** (7 Dec 2026): on touch screens the main buttons dip (scale 0.97, a touch darker)
  the moment a finger lands (end of `screens.css`).
- **Offline page** (7 Dec 2026): `public/sw.js` (registered by `OfflineReady`, live site only, not in
  `next dev`) shows `public/offline.html` ("You're offline", Try again; reloads itself when the
  signal is back) only when a page can't be reached at all. Pages always come from the network;
  nothing else is cached. To switch it off, replace `sw.js` with one that calls
  `self.registration.unregister()` and deploy. Checked with `next start`: offline shows the page,
  back online reloads to the real page.
- **Edge copy of pages** (`worker.ts`, since 18 Nov 2026): pages are the same for every visitor, so
  Cloudflare keeps a copy in each city. A copy under a minute old is served as is; an older one is
  served at once while a fresh one is built in the background (visitors never wait for a build;
  first byte ~0.2 s instead of 1.2–2.4 s). The key includes the deployed version
  (`version_metadata` binding), so after a deploy the first visit in each city builds the page.
  Never copied: anything with a query (search, `?look=`), `/api`, `/_next`, account, bag,
  checkout, orders, invoice, review, wishlist, in-app navigation data, signed-in shoppers ("mbs"
  cookie), and any answer that is not a plain 200 HTML page. The response header `x-mbm-edge`
  says HIT, STALE or MISS. **Rule: a page must never show anything specific to one visitor in
  its HTML**; if one ever must, add its path to `SKIP` in `worker.ts`.
- **Guests browse freely.** Bag, wishlist and recently viewed are kept on the device
  (`src/lib/shop-store.ts`, localStorage key `mbm-shop-v1`). Signing in merges them into the
  account and keeps them in sync (`src/lib/account.ts`). Other device keys: `mbm-recent-searches`,
  `mbm-intro-seen`, `mbm-hold-hint-seen`, `mbm-grid-view`.
- **Ordering:** product page → `/bag` → `/checkout` (sign-in, mobile, address, payment) →
  `/orders/<code>`. Fabrics are enquire-only (the ERP refuses them in a quote). WhatsApp ordering
  stays as a link on the bag.
- **Owner settings that affect checkout** (ERP): delivery charge, free delivery from an amount,
  cash on delivery on/off with an optional limit.

### 5.5 Pages

| Path | What |
|---|---|
| `/` | Home |
| `/shop`, `/shop/<category>` | Maqdoom's collection |
| `/mahib`, `/mahib/<category>` | MAHIB: runway, then heading, category bubbles, products |
| `/product/<slug>` | Product page |
| `/search?q=` | Search results |
| `/wishlist`, `/bag`, `/checkout`, `/account` | Shopping and account |
| `/orders` | Opens the order list on `/account` (linked from WhatsApp messages) |
| `/orders/<code>`, `/orders/<code>/invoice` | One order; its GST invoice to print or save as PDF (after shipping) |
| `/review/<code>` | One-time review link for a bill |
| `/contact`, `/policies/{shipping,returns,privacy,terms}` | Store details, map, policies |

### 5.6 Server routes

| Route | What |
|---|---|
| `POST /api/shop/<action>` | All sign-in, account, checkout, WhatsApp and review calls (JSON only; `src/app/api/shop/[action]/route.ts`) |
| `GET /api/products?slugs=` | Live sizes, prices, stock for the bag and wishlist |
| `GET /api/search?q=` | Search suggestions |
| `POST /api/lens` | AI photo search (`src/lib/lens.ts`; fast model first; 12 searches per device per 10 minutes) |
| `POST /api/review-photo?token=` | A review photo (resized to ~1200 px in the browser), passed to the ERP |
| `POST /api/report` | A browser error report (a Sentry envelope), passed on to Sentry: only for this project's DSN, at most 64 KB and 30 a minute per address |
| `GET /api/auth/google/start?next=`, `GET /api/auth/google/callback` | "Continue with Google" (`src/lib/google-auth.ts`): state and PKCE in a 10-minute cookie, the email checked with Google on the server, then the ERP gives the session (section 6, item 26). Back on the page, `?signin=google` merges the bag; `?signin_error=google` shows a message |

### 5.7 Main pieces of code
- `MahibRunway` / `MahibLead`: the runway. `HomeLooks`: Shop by ceremony. `FeaturedRail`: Featured.
  `CategoryRing`: home categories.
- `ProductCard` / `CardMedia`: cards, hold/hover preview, Add to Bag. `ProductGallery`: photos.
- `OrderPanel`, `SizeGuide`, `NotifyBack`, `CompleteTheLook`, `PhotoActions`, `ProductRail`.
- `BagView`, `CheckoutView`, `SignIn`, `AddressForm`, `OrderView`, `InvoiceView`, `AccountView`.
- Reviews: `ReviewView`, `ProductReviews`, `Stars`.
- `SiteChrome` (header, footer), `HeaderClient` (menus, gliding desktop panel, phone menu),
  `TabBar` (phone tab bar and its bubble), `OfflineReady` (registers the offline page's `sw.js`), `ShimmerLink` (link with "is-live" while on screen),
  `ThankYou` (order placed), `ShopIcons` (search, photo
  search), `SearchBar`, `ScrollToTop`, `IntroSplash`.
- Styles: `design.css` (original design), `globals.css`, `refine.css`, `shop.css` (checkout,
  orders, account), `home.css` (home page), `screens.css` (bag, checkout, phone menu and header,
  listing head), `motion.css` (6 Dec 2026 motion pass, bag free-delivery bar, trust lines, thank-you), `src/app/mahib/mahib.css` (runway).
- **Error reports (Sentry, 7 Dec 2026):** `src/lib/sentry.ts` builds Sentry reports without Sentry's
  SDK (nothing extra loads for shoppers; works on the Worker). Server errors: `src/instrumentation.ts`
  (`onRequestError`). Browser errors: `src/instrumentation-client.ts` and `ErrorScreen`, through
  `/api/report`, at most 5 per page view, each message once, leaving out browser and extension noise
  and the tab-left-open-across-a-deploy case. Only the live site reports. The DSN is public and is in
  the code; there is no Sentry secret.
- Artwork in `public/images`: `mall-line.svg` (showroom drawing), `marble.svg`, `drape.svg`,
  `intro.webm` / `intro.mp4`.
- **Visitor analytics (PostHog, 8 Dec 2026; off until launch):** `src/lib/analytics.ts`
  (`ANALYTICS_ON`, the public project key) and `CookieBanner` (the banner, and "Cookie choices"
  in the footer that opens it again). Nothing loads until the visitor taps Accept, and only on the
  live site; "No thanks" is remembered (`mbm-cookies` in the browser). Visitors stay anonymous
  (never identified), typing is never recorded, and the text of `main.ac` and `main.co` pages
  (account, checkout, orders, invoices) shows as blocks in recordings. The privacy policy has a
  "Cookies" section (`/policies/privacy#cookies`). In PostHog's settings keep "Mask all text
  inputs" and "Discard client IP data" on, and PostHog AI off.
- Account pages: `AccountShell` frames every page and holds `AccountNav` (the desktop menu on the
  left); the pages are in `src/components/account/`.
- **Customer emails (8 Dec 2026):** `emails/` holds the HTML the ERP sends, made by
  `emails/build.mjs` (`node emails/build.mjs`; don't edit the html by hand); `emails/README.md`
  lists each email's values. Their pictures are in `public/email/`, made by
  `emails/pictures/make.mjs` from the site's logo files.

### 5.8 Testing notes
- Sign-in codes in test mode: the code is shown in the ERP under Commerce → Orders → Customers &
  Loyalty.
- Online payment answers "not available" until the Razorpay keys are set.
- In Claude's built-in browser pane, streamed parts of a page may not appear while the pane is in
  the background. Real browsers are not affected; check on a phone.

### 5.9 Photo guide for staff
- **Outfit photo:** the complete outfit on a mannequin with a head form, full length from the top
  of the safa to the shoes, cut out on a transparent background. A normal photo also works; it then
  fills the arch.
- **Piece photos:** each item alone on a plain background, 4:5. Photo 1 the whole piece (front);
  photo 2 a close-up of embroidery or the back (shown on hold/hover); shoes at a 3/4 angle with
  space around them; safa on a head form.
- **Same light, same angle, every time** (Airbnb re-shot listings and doubled bookings): one
  setup in the showroom, light from the front, camera at chest height, so the catalogue looks like
  one collection. Photo 1 decides the click (Netflix picks the thumbnail people click most): the
  clearest, most complete view, never a detail.
- **Video (optional):** one 5–8 second clip per product, played on hold/hover.
- **Intro video:** 720×1280, no sound; send it in and it is compressed to about 1–2 MB.

### 5.10 Original design
`reference/` has the original static design (`index.html`, `app.js`, `styles.css`);
`src/app/design.css` is that stylesheet.

---

## 6. What the ERP should add next

For the ERP project (`mbm_inv_v2`). The website side of each is ready to build as soon as the ERP
sends the data; until then the website shows nothing for it. Please add each as **new keys** on
the existing storefront functions (same names and arguments).

1. **MRP and % off:** `mrp_paise` on cards and the product page (null when none). **The website
   side is built (26 Nov 2026):** when `mrp_paise` is above a single selling price, cards and the
   product page show the price in red, the MRP crossed out and "x% off"; otherwise nothing. **Rule
   (owner agreed): the MRP is the real price printed on the tag, entered by staff.** AI may suggest
   it, but a person confirms it; an invented or inflated "was" price is an unfair trade practice
   under the Consumer Protection Act and against the Legal Metrology rules.
2. **Colour variants:** `storefront_product` gets `variants: [{ slug, colour, thumbnail, sold_out }]`.
   Website: "Colour: Tan" with photo swatches.
3. **Size chart per category (or product):** `size_chart: { measure: "chest" | "waist" | "foot" |
   "head", unit: "in" | "cm", rows: [{ size: "40", label: "L" | null, from: 39, to: 40 }], note }` on
   `storefront_product` (the product's own chart, else its category's; null when neither). `size`
   must match the product's size names. **Website built (7 Dec 2026):** the size finder and chart
   use it instead of the general chart.
4. **Fit details:** `fit: { model_height, model_size, fit, fabric, care }`. Website: a "Size & fit"
   line and a row in Details.
5. **Delivery date by PIN code (Shiprocket):** `storefront_delivery_check(p_pincode text, p_slug
   text default null)` → `{ deliverable, cod, estimate_from: "YYYY-MM-DD", estimate_to:
   "YYYY-MM-DD", message }`, callable with the public key (no sign-in), dates that include packing
   time and Sundays/holidays off, cached per PIN for a few hours so shoppers don't run up courier
   calls. **Website built (7 Dec 2026):** the box appears by itself once the function exists.
6. **Review tags:** `storefront_reviews` gets `breakdown: {5: n, …}` and `aspects: [{ name, average }]`.
   Website: star bars and aspect chips.
7. **Questions and answers** (later): shoppers ask, staff answer in the ERP, answers show publicly.
8. **Stock signal:** optional product-level `low_stock`, so cards can say "Only 2 left".
9. **Damage claims:** a place in the ERP to attach the shopper's unboxing video to the order.
10. **Occasion on looks:** fill in `occasion` for each look, so the runway shows "01 / Wedding".
11. **Filters:** size and colour data per product, for size and colour filters on listings.
12. **Product photos load slowly (18 Nov 2026):** photos in storage are 320–550 KB each and are
   served with `Cache-Control: private, no-cache`, so browsers download them again on every visit
   (0.8–3 s each on a phone). On upload, the ERP should (a) set `cacheControl` to a year
   (`31536000`; file names are unique, so a photo never changes under the same name) and (b) save
   the large photo at most ~1200 px wide, ~150–250 KB WebP. Existing photos: re-save once with
   the new settings. The website already downloads a product's other photos in the background.
   **Done in the ERP (18 Nov 2026):** every website upload (product, category and look photos,
   videos, review photos) is saved with `max-age=31536000`; the large product photo is now
   1200 × 1500 (look photos 1200 × 1800), about 150–250 KB WebP; card copies stay 600 × 750. All 214
   existing files were re-saved in place with the year cache (same names, so no links change).
   Existing large photos keep their old size until staff upload them again; the test products go
   at the clean start, and the 12 category photos can be re-uploaded from the ERP if needed.

13. **AI product text for Google (19 Nov 2026):** the ERP's AI suggestions (product editor,
   Gemini, `ai-suggest.functions.ts`) end every `seo_description` with "Order on WhatsApp", which
   is out of date now that the website sells online; change it to something like "Shop online or
   visit our Charminar showroom". One live description is cut mid-sentence ("…fitted bottoms,
   available to. Order on WhatsApp." on `/product/sherwani-3`): check the 140–155 character trim.
   After the change, staff re-run AI suggestions (or edit) for the real products after the clean
   start. The website shows `seo_title`/`seo_description` as each product page's Google title and
   description, uses `tags` for site search and product data, and lists every published product
   in `sitemap.xml` automatically.
14. **Fit from buyers (reels review, 25 Nov 2026):** ask "How did it fit? Small / True to size /
   Large" in the review form; `storefront_product` gets `fit_votes: { small, true, large }`.
   Website: "Most buyers say: true to size" next to the sizes.
15. **Free-delivery amount for the bag:** send `free_delivery_from_paise` with the public settings
   (not only in the checkout quote), so the bag can show "₹X away from free delivery" before an
   address is entered. The owner chose **₹10,000** (6 Dec 2026): set it in the ERP's delivery
   settings now; the bag uses ₹10,000 from `src/lib/site.ts` until the settings send it.
   **Expected delivery date:** send one with each order (or delivery days per state) so the
   order-placed screen can say "Arrives by …".
16. **Loyalty: scale and completeness (26 Nov 2026; design: https://claude.ai/artifact/9ffQD6jzoPtJmTpDZuMyKj).**
   Keep the 12 Nov rules (1 pt per ₹100 paid, 1 pt = ₹1, bills from ₹1,000, up to 10%, 12 months).
   - **Data (bank-account pattern):** keep `loyalty_ledger` as the never-edited history; add
     `loyalty_accounts` (one row per customer: available, pending, lifetime_earned,
     next_expiry_at, next_expiry_points, updated_at). Every change goes through one
     `loyalty_post()` that writes the ledger row and updates the account row in the same
     transaction. Earn rows get `remaining` and `available_at` (lots); use takes from lots
     oldest-expiry first and records which lots (`loyalty_lot_uses`), so a return gives back the
     same lots. Spending: `UPDATE loyalty_accounts SET available = available - n WHERE customer_id
     = $1 AND available >= n`. Unique `(kind, source, ref)` so retries add nothing. Balance reads
     are one primary-key row and never write.
   - **Jobs (pg_cron, partial indexes):** every 15 min pending -> available where `available_at`
     has passed; nightly expiry of lots with `expires_at < now() AND remaining > 0`; weekly
     account-vs-ledger check reported to the Owner (not silently fixed).
   - **Pending period:** showroom bills 2 days, online 7 days after delivery.
   - **Returns, one rule for both channels:** full return or cancellation: refund the money paid
     and give back all points used; partial return: give back points used in proportion to the
     value returned (round down), and take back points earned on the returned part. Points given
     back keep their original expiry (not a fresh 12 months). Today a showroom return or exchange
     refund does not give back points used; website orders give them back with a fresh 12 months.
   - **GST:** keep points as a discount shown on the invoice before GST (CGST Act s.15(3)(a)); GST
     inclusive pricing, slab per piece after the discount, as now. On a return, the credit note
     (s.34) is for the money actually refunded, with GST in proportion; points given back are not
     money and carry no GST. Earning points carries no GST. Owner's CA to confirm, and to say
     whether Ind AS 115 deferral of points applies to the business's books.
   - **Owner:** daily summary (issued, used, adjusted, expired) and the monthly figure of points
     outstanding x ₹1; one-time code for showroom redemptions above ₹500; welcome 100 points
     after the first paid bill (not at sign-up).
   - **What the website reads (already built to show these):** `storefront_settings.points =
     { enabled, earn_per_paise, point_value_paise, min_bill_paise, max_share_bps, expiry_months }`
     (public; shows "Earn X points" on the product page and bag); `storefront_points` adds
     `pending, pending_until, next_expiry_at, next_expiry_points` (account page). The shopper
     rules page is `/policies/points`; keep the ERP's behaviour the same as it says.
17. **International mobile numbers (owner, 7 Dec 2026).** **Sign-in part done on both sides (7 Dec 2026); delivery abroad (country in the address) is still open.** Today sign-in, "mobile before checkout"
   and orders accept only a 10-digit Indian mobile, and the website shows a fixed +91.
   - **ERP:** accept and store mobiles as E.164 (`+971501234567`); `/api/shop/otp` takes
     `{ target, channel, country? }` or a `+`-prefixed target; `storefront_verify_code`,
     `storefront_verify_phone` and orders accept them; Indian numbers keep working as now (a bare
     10-digit number is still +91). Send the code by WhatsApp abroad (SMS abroad is costly); list the
     allowed countries in `storefront_sign_in_options()` → `countries: [{ code: "AE", dial: "+971",
     name: "United Arab Emirates" }, …]` (India first, then the Gulf, UK, USA, Canada, Australia).
     The showroom Counter and loyalty should find a customer by the full number.
   - **Website (once the ERP sends `countries`):** a country picker beside the number (India by
     default, flag + dial code), the number checked for that country, the full number shown on the
     code screen, account and orders. Address form: country field for delivery abroad (Shiprocket's
     export papers, already listed in the ERP's keys, are needed before shipping abroad).
18. **Email sign-in codes on (owner, 7 Dec 2026).** Built on both sides and switched off: the live
   `storefront_sign_in_options()` returns only `["whatsapp"]`. To switch on: `RESEND_API_KEY` in the
   ERP, and the sending domain verified in Resend with its DNS records (SPF, DKIM, DMARC) added in
   Cloudflare for maqdoomsbigmall.com, so codes come from e.g. `codes@maqdoomsbigmall.com` and
   don't land in spam; then add `email` to the offered channels. Nothing changes on the website.
   **Rules that stay (owner's direction):** loyalty and offers stay tied to the mobile number (the
   showroom Counter finds customers by mobile); an email is only another way into the same
   account; an order still needs a confirmed mobile (courier, WhatsApp updates, cash on delivery),
   which for shoppers abroad will be their own country's number once item 17 is done.
19. **Member code for the counter (owner, 7 Dec 2026).** The account page's member card has a back
   with a QR for the showroom counter, shown only when `storefront_points` sends `member_code`
   (e.g. `MQD-LY-008731`).
   - **ERP:** give each customer a member code (not their mobile number); add `member_code` to
     `storefront_points`; let the Counter's scanner find the customer by scanning it, so points go
     on the bill.
   - **Rule:** scanning only adds points. Using points at the counter still needs the one-time code
     sent to the customer's phone, so a shared screenshot of the card can't spend points.
21. **Key facts (7 Dec 2026):** `facts: [{ kind, label, value }]` on `storefront_product`, kind one
   of `fabric, craft, colour, occasion, fit, care, origin, work`; at most six; staff enter them in
   the product editor (AI may suggest, a person confirms). Website built.
22. **Loved by (7 Dec 2026):** `loved_by` on `storefront_product`: how many different customers
   bought it (online or showroom) or saved it to a wishlist; a real count, never padded. Website
   shows it from 5.
23. **Welcome points and the scratch card (owner, 7 Dec 2026: the card is for first-time users).**
   - `storefront_settings.points` adds `welcome_points` (100) and `welcome_when` (`"sign_up"` or
     `"first_order"`; today's ERP rule is after the first paid bill, so `"first_order"` unless the
     owner changes it).
   - `storefront_me` adds `welcome: { points, status: "added" | "on_first_order", seen }` for a
     member who got (or will get) the welcome points; null for older customers.
   - New `storefront_welcome_seen(p_session)` sets `seen` (returns `{ ok: true }`).
   Website built: guests see the card once per device; members once ever.
24. **Outfit box bonus (7 Dec 2026; amounts are the owner's choice):** `storefront_settings.points`
   adds `outfit_box: { pieces: 3, points: 150 }` (pieces from that many different categories in one
   order); the quote and the order add `bonus_points: [{ kind: "outfit_box", points, label }]`, and
   the ERP credits them with the order's points (same pending period, taken back if the order is
   returned so it no longer qualifies). Website built.
25. **Pay-online bonus (7 Dec 2026; amount is the owner's choice):** `storefront_settings.points`
   adds `pay_online_points` (e.g. 50); the quote and order add `{ kind: "pay_online", points,
   label: "Paying online" }` to `bonus_points` when the method is online. Website built.
26. **Google sign-in (owner, 7 Dec 2026; launch plan E3).** **Live 8 Dec 2026:** the ERP offers it and
   both keys are on the Worker; the button shows on the live site and Google's screen reads "Sign in
   to continue to MAQDOOM'S Big Mall" with the privacy and terms links. A full sign-in with a real
   Google account is still to be tried by the owner. (`.env` still has the two lines commented out;
   fill them from the password manager to test Google on this computer.)
   - **ERP:** `POST /api/shop/google` with the shop key (`x-shop-key`, as `/api/shop/otp`), body
     `{ email, google_id, name }` (the email already checked as verified by Google on the website's
     server), answering `{ session, expires_in_days, needs_name, needs_phone }` like
     `storefront_verify_code`: find the customer by `google_id`, else by verified email, else a new
     email-only account that joins a showroom customer when a mobile is added. Then add `"google"`
     to `storefront_sign_in_options().channels`; the button appears by itself.
   - **Owner (or whoever has the Worker login):** `npx wrangler secret put GOOGLE_CLIENT_ID --name
     mbm-website` and the same for `GOOGLE_CLIENT_SECRET` (values from the password manager), and the
     same two lines in `.env` for local testing.
27. **Customer email designs (8 Dec 2026; launch plan E2 and W3).** The website designs each email
   in `emails/` (see `emails/README.md`); the ERP swaps the html of that kind in
   `email-templates.ts`. **All ten are designed (8 Dec 2026)**: order confirmed, dispatched,
   delivered, cancelled, refunded, welcome, points earned, points expiring, password changed and
   the sign-in code. New values the ERP must send (the README's table): `date`, `subtotal`,
   `discount`, `delivery`, `address` and `points` on order emails, `paid` on cancelled, `code` for
   the sign-in code, and per item `image`, `qty` and the final price; plus the repeat block for
   items and the optional blocks. The pictures in `public/email/` are live (8 Dec 2026, version
   d52d88d5).
28. **WhatsApp header pictures (owner, 8 Dec 2026: do it now, before launch).** Twelve pictures are
   live on the website (8 Dec 2026, version a8c776ea) (`public/whatsapp/`, served at `https://maqdoomsbigmall.com/whatsapp/<file>.jpg`;
   `whatsapp/README.md` has the table). Because an approved template can't change through the API
   and a template with an image header must always be sent with one, each picture goes into a
   **new** Utility template (`order_confirmed_img`, `order_dispatched_img`,
   `order_out_for_delivery_img`, `order_delivered_img`, `cod_confirm_img`, `points_earned_img`;
   the not-yet-submitted `bill_receipt`, `stitching_*` and `balance_reminder` get the picture from
   the start) with the same body, footer and buttons. **ERP:** send the image header link with each
   kind once its new template is approved, switch the kind's template name in WhatsApp settings,
   and add the new names to `docs/WHATSAPP_TEMPLATES.md`. **Owner:** create the templates in
   WhatsApp Manager (or let the ERP session submit them through the API, as it did for
   `cod_confirm`).
29. **Offer price below the selling price (owner, 8 Dec 2026). Built and live in the ERP 8 Dec 2026,
   website only (the Counter keeps the SP); see `STOREFRONT_API.md`.** The ERP never sends item 1's
   `mrp_paise`; the owner's way: in the product editor of a published product, an optional **offer
   price** lower than the SP. Online (and at the Counter too, if the owner says so) the offer price is
   charged; `storefront_products` and `storefront_product` send `mrp_paise` = the SP (the real tag
   price) and the prices = the offer price. The website already shows the SP crossed out, "x% off"
   and "You save ₹X" from `mrp_paise`.
30. **Variants by scanning more barcodes (owner, 8 Dec 2026). Built and live in the ERP 8 Dec 2026
   (`variants`; colour on bag, quote and order lines); the website has still to show them.** On a published product, "Add pieces"
   by scanning more labels; each added piece gets a colour (picked, or suggested by AI from its photo
   and confirmed) and its own size; the SP comes from the piece, with an optional offer price (item
   29). `storefront_product` sends the sizes per colour and `variants: [{ colour, swatch_image,
   sizes, sold_out }]`.
31. **Sizes and colours on product cards (owner, 8 Dec 2026; built and live in the ERP 8 Dec 2026):** `storefront_products` adds `sizes`
   (in stock) and `colours`, for size and colour filters that show only when there is more than one
   choice.
32. **Measurements on orders (8 Dec 2026; built and live in the ERP 8 Dec 2026 as `measurements: {
   chest, waist, length, shoulder, height_cm, note, unit }` and `size_chosen_by` on quote lines; the
   WhatsApp template `measurements_confirm` is not yet submitted to Meta):** an order line may carry `{ chest, waist, length, shoulder,
   height_cm, weight_kg, build, fit, note }` and how the size was chosen (the size window, section 2);
   keep them on the line, show them to staff, and a WhatsApp "Please confirm your measurements"
   before stitching made-to-measure pieces.
33. **GSTR-1 export (8 Dec 2026; built in the ERP 8 Dec 2026, Reports → GST; nothing on the website):** a monthly GSTR-1 JSON or Excel in
   the GST portal's format (B2C large and small, HSN summary, credit notes) for Counter and website
   bills. (From the reel about e-commerce GST files; marketplace report import only if the shop
   sells on Amazon, Flipkart or Meesho.)
34. **Delete my account by the shopper, with a code (owner, 8 Dec 2026; DPDP Act). Built and live in the ERP 8 Dec 2026 (`storefront_delete_preview`, OTP purpose "delete", `storefront_delete_account`; see `STOREFRONT_API.md`); the website screen is still to do.** Today only the
   Owner can delete (`owner_delete_customer`, Customer care). Wanted: the shopper deletes their own
   account on the website. `POST /api/shop/otp` gets a purpose "delete" (the code goes by WhatsApp to the
   account's mobile, or by email when there is no mobile); `storefront_delete_account(p_session, p_code)`
   checks that code (5 minutes, the usual limits) and runs the same steps as `owner_delete_customer`:
   refused while a website order is still going on; points removed; sign-ins, passwords, bag,
   wishlist, alerts, queued messages removed; addresses and the customer's details blanked; bills and
   website orders kept for GST; recorded in customer care as "Deleted by the customer on the website".
   Also `storefront_delete_preview(p_session)` → `{ points, pending, open_orders, bills }` so the website
   can say what goes and what stays before the code is sent. Website: a "Delete my account" screen on My
   profile (what is lost, what the law keeps, the code, a final confirm), then signed out.
35. **Website order number as a barcode (8 Dec 2026).** The order receipt carries a CODE128 barcode of
   the website order number (W + 5 digits); no new number series (W for website orders, B for every
   bill). Website side done 8 Dec (receipt and its saved picture; the invoice shows the B number's
   barcode). ERP side being built 8 Dec (`web_order_lookup`: the Counter scan box and the Orders search find
   the order, and its bill once shipped; the B-number scan places also take a shipped order's W number).
36. **One account for a mobile and an email (owner's test, 20 Dec 2026).** The owner signed in with a
   mobile, added an email in My profile, then signed in with that email: a second, email-only account
   opened, without the number. Cause: the email typed in My profile is saved by
   `storefront_upsert_profile` as a contact detail only (`email_verified` stays false), and sign-in by
   email (code, password or Google) only finds an account whose email is verified. The other way
   round works only at checkout (`storefront_verify_phone`, "mobile before checkout"). Wanted:
   - **Verify an email on the signed-in account:** `POST /api/shop/otp { target: "<email>", channel:
     "email", session }` sends a code to that email for the account (as `session` already does for a
     mobile), and `storefront_verify_email(p_session, p_email, p_code)` → `{ ok: true, me, joined? }` or
     `{ ok: false, error }` sets `email_verified`, so from then on the email (code, password, Google)
     opens this same account.
   - **Joining:** if that email already has an email-only account with nothing in it (no orders, no
     points, no bills), it joins this one: its bag, wishlist and addresses move over, its sign-ins
     (password, Google link) move or are dropped, and the empty account is removed (`joined: true`).
     If that account has its own mobile, orders or points, refuse with "This email belongs to another
     account. Sign in with that email", the same rule as for numbers; staff sort it out.
   - **Mobile on My profile, not only at checkout:** the website will offer "Add mobile number" on My
     profile for email-only accounts with the existing `storefront_verify_phone`. Please confirm it
     joins an *empty* mobile-only website account the same way (today it joins a number with showroom
     bills or points; unclear for a number that only signed in on the website).
   - **Changing a verified email** later: same code step to the new email (the old one stops working).
   - **Staff:** a way to merge two accounts of the same person (Customer care), for the owner's test
     accounts and for real shoppers who already split.
   Owner's videos (20 Dec 2026) show it end to end: the mobile account (100 points, email typed in)
   and the Google account for that same email (no mobile, 0 points) stay apart. Website fix done
   the same day: after "Save password", My profile no longer says the email works with it unless the
   email is verified, and the phone's password manager saves the password under the mobile number
   (a hidden `username` field), not under the contact email. Live 20 Dec 2026 (version d5e79819).
   **ERP: live 20 Dec 2026** (ERP Worker `ae378775`; `storefront_verify_email`, joins in both
   directions, the Owner's "Join another account into this one" in Customer care, which also finds
   a customer by email; bills, jobs, the points history and reviews never move).
   **Website: built 20 Dec 2026, not deployed yet.** My profile's Edit changes the name only. The
   Mobile row has "Add mobile number" (email-only accounts) and the Email row "Add email" /
   "Confirm" (an email typed earlier, "Not confirmed" chip) / "Change" (verified), each opening the
   code step under the details (`SignIn` modes `"phone"` and `"email"`; the same CodeInput boxes and
   Turnstile), "Verified" chips on both, and "Your accounts are now joined: everything is in this
   one." on `joined`. Server: `otp` takes `purpose: "email"`, new action `verify-email`. Checked
   with faked account answers at 390, 340 and 1280 px; not yet with a real signed-in shopper.
Done: home featured for both sections (staff pick any piece; the website shows exactly those).

---

## 7. Ideas for later

**WhatsApp messages in the email look (owner asked, 8 Dec 2026).** WhatsApp allows only text
(bold, italic), one header picture, buttons and a footer line. Suggested: the maroon logo banner
(1.91:1, about 800 × 418 px; the website can make it from `emails/pictures/`) as the header
picture of the order messages (confirmed, dispatched, delivered). It means editing those approved
templates (Meta reviews them again) and an ERP change to send the picture. **Pictures made 8 Dec**
(section 6, item 28; `whatsapp/README.md`).
Plan (owner, 8 Dec 2026): a picture for every utility message, in families a customer can tell
apart at a glance: **orders** maroon (confirmed, on its way, out for delivery, delivered, confirm
cash on delivery), **loyalty and showroom** emerald like the member card (points earned with the
customer's own card, bill receipt), **tailoring** ivory with maroon (stitching started, stitched
and pressing, ready to collect, handed over, balance reminder). Offers use the product's photo;
sign-in codes can't carry a picture. The owner makes ChatGPT samples; the website rebuilds each
in code with the real logo files (as `emails/pictures/`). WhatsApp charges by message type, not
by the picture, so utility stays utility while the wording is about the order.

**Principles** (from Amazon, Myntra, Flipkart, Blinkit, Zepto): browse freely, sign in only to
pay; the phone number is the identity, the same customer as at the showroom; fewest steps to pay;
answer size and fit doubts before they become questions; thumb-reachable actions on phones;
instant feedback; give before you ask; raise order value with outfits; bring people back with the
wishlist, recently viewed, WhatsApp updates (with consent) and loyalty.

**From @levilayernn's research reels (all 33 reviewed 25 Nov 2026; Baymard, Nielsen Norman
Group, Spiegel Research Center and company tests).** Kept only what suits a premium menswear shop.
- Already on the site: size buttons, not a dropdown; checkout in named steps with progress; browse
  freely and sign in only to pay (Duolingo: value before the form); visible labels above form
  fields; sold-out pieces stay visible with "More like this" and "Tell me when it's back"; every
  review shown, 4-star ones included (buying peaks at 4.2–4.5 stars); one fixed hero, not a
  rotating banner; shop menu plus search, wishlist and bag visible on phones; delivery and COD
  stated on the product page.
- Built 25 Nov 2026: header and strip hide on scroll down, return on scroll up (Joseph Joseph,
  +15.5% add to bag); "Added to your bag" panel that slides in and stays with Continue shopping
  and View bag (NN/g: never pull shoppers away from shopping; `AddedSheet`, shown by
  `announceAdded()` from product pages, cards, wishlist and the runway; not for Buy now or Shop
  the look); skeleton screens while product, shop, MAHIB category and search pages are built
  (`Skeletons.tsx`, `loading.tsx`).
- Needs the ERP (section 6): fit from buyers next to the sizes (83% of clothing sites give too
  little size information); outcome-first highlights (+13% add to bag; item 13); 4–5 key facts
  first (item 4); MRP only as a real former price (item 1; fake "was" prices are now illegal in
  the EU); "₹X away from free delivery" in the bag once a free-delivery amount is set (more than
  half of shoppers add items to reach it, but only when they can see they are close).
- Second pass (26 Nov 2026; profile has 45 items: 35 reels, 10 photo posts; the 4 reels whose
  result is only in the video were watched): one fixed hero beats a sliding banner (almost all
  clicks on slide 1), so the MAHIB runway's 5-second auto-advance is worth reconsidering; visible
  tabs beat a hidden hamburger menu (built: phone tab bar, 26 Nov 2026); infinite scroll lowered
  Etsy's purchases, so add "Load more" once listings grow; Expedia earned $12M a year by removing
  one optional field (our Area and Landmark stay: couriers need them); a clear headline before
  the slogan (home hero top line is a slogan); real photos beat stock (+41–45%; the home hero
  models look generated; real showroom, team and customer photos are the owner's to supply).
- Search-results slides (@appbrainy) and the "AI tells" video, built 26 Nov 2026: product cards
  lead with the photo, with a round + on it (✓ once in the bag) instead of a big Add to Bag
  button, no category label, a bold price and "★ 4.7 (318)"; listing filters as one scrolling row
  of pills (Sort, Price, In stock, Clear) above the piece count; fewer "AI tells" on the home
  page: plain facts instead of slogans (hero line "Menswear — Tailoring — Hyderabad since 1895",
  side lists of what is sold, no "Style. Tradition. You." in the strip), and section labels kept
  only where they say something ("Since 1895", "A Maqdoom's exclusive", "Shop by ceremony",
  "Our fabrics", "The MAHIB Edit").
- Not used: no "₹" symbol (a restaurant-menu finding; shops need the price clear), decoy price
  plans, grey partner logos, real-estate and app-design reels.

**Reels reviewed 7 Dec 2026 (10 videos, watched and transcribed):** size finder (height, weight,
shape, fit → a size with reasons; needs item 3), scratch-card welcome (reveals the 100 welcome
points, section 3), build-a-box outfit rewards (points, section 3), show points as rupees,
OTP-bombing fixes (captcha, limits, countries, sent-vs-verified alert), a 14-point hacker list
(checked 7 Dec: website and ERP pass; prices, quantities, coupons, double orders, code guessing
and uploads are all guarded), phone tests (airplane mode, biggest text, half-filled form, five fast
taps, dark mode, swipe back, re-tap a tab, sheets, no zoom on fields, instant press) and launch
tools (error reports, email sender, rate limits, session replays with consent).
Second batch (17 videos, same day): "Get it by <date>" next to Add to bag (Baymard; Box Hill +7%;
only a date we can keep); the card step in its own box with a padlock and one "Secure payment" line
(19% leave over card trust); "You earned X points" on the order page; free-delivery progress in the
phone's sticky bar; key facts as icons (fabric, craft, colour) and "Loved by N shoppers" (Allele);
Blinkit-style bag (savings line, "goes well with", one-tap add); undo after removing from the bag;
COD fewer returns to origin (WhatsApp "will you collect it?" confirmation, points for paying online
instead of COD, risky-order flags, tracking updates; ERP); page titles rewritten from Search Console
searches; local, image and AI-overview SEO. Not used: paywall bypass list (nothing paid behind a
flag here; all checks are on the server), Google sign-in branding (no Google sign-in), email
signatures, AI design patterns, GST micro-SaaS. (Google sign-in itself is now planned: W2.)

**Status of the reel ideas (checked 8 Dec 2026).** Built and live: phone fixes and tests, Back closes
panels, "Show 12 more", scratch card, points in rupees and "You earn X points", padlock payment box,
"You save" and the MRP line (shows once the ERP sends a higher price), "goes well with", undo, size
finder with a tape, key facts, "Loved by", delivery date box, outfit box, product video, the
free-delivery pill, the short address form, page titles. OTP-safety reel: all five done (Turnstile,
ERP rate limits, SMS off, abroad by WhatsApp only, the sent-vs-confirmed alert). Tools reels: Sentry,
Resend, PostHog in use; Upstash and Trigger.dev not needed (rate limits and jobs in the ERP and
Cloudflare); Clerk not used (sign-in must stay in the ERP, shared with the Counter). AI-patterns reel:
only for photo search; maybe later a cache by photo and a small test set. Still to do: the size
window without a tape ("FITTING" reel), "Model is 180 cm, wears M" (item 4), section 2's list. From
the COD reel, not yet planned: address check, part-payment for COD, a COD fee, turning COD into
prepaid, failed-delivery (NDR) handling; the ERP has the WhatsApp "Will you collect it?", risky-order
flags and tracking. The owner's "cart details form" video was not among the 27 watched; ask for it
again.

**Ideas:** size finder, outfit builder, scratch-card welcome offer, family matching sets, gift
cards, showroom fitting appointments, analytics with consent, `storefront_products_page` for very
large catalogues (the site pages in the browser today, fine for hundreds of products).
