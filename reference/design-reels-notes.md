# Design and e-commerce reels: notes

What 25 reels sent by the owner on 6 Dec 2026 teach, grouped by topic. Each reel was watched
frame by frame and its narration transcribed. Two files were repeats: the two "Day 2 of unslopping"
files are the same video, and the two "10 navigations" recordings show the same list. That leaves
23 different reels below.

Reel names are the uploaded file names (shortened). "For us" lines are ideas for MAQDOOM'S Big Mall
to consider, not decisions.

Contents: A. Product page and selling · B. Checkout and real-life use · C. Clean design rules ·
D. Motion, buttons and navigation · E. Showcases (inspiration only) · F. Privacy, law and analytics ·
G. What this could mean for our site

---

## A. Product page and selling

### A1. "Is your store in the top 1%? 5 upgrades" (14d5546f, 50 s)
A store-ranking pyramid, built up on one product page (a jacket):
- **Top 80%:** sale banner at the top with a countdown timer. Common now, so it isn't enough on its own.
- **Top 50%:** a small trust line under the menu: free shipping, money-back guarantee, a
  certification badge. People trust faster.
- **Top 30%:** stars and review count above the product name; the best-selling option already
  picked ("Best seller" tag on the colour); old price crossed out next to the new one with a
  "Save 39%" tag.
- **Top 20%:** bundles ("1 jacket / 2 jackets, save 12%, Most popular") and a small free gift with
  the order.
- **Top 10%:** an Add to cart bar that stays at the bottom of the screen the whole time.
- For us: we already have the sticky Add to bag / Buy now bar. Ideas: a trust line (delivery,
  returns, since 1895), stars above the name once there are reviews, and "complete the look" as a
  bundle.

### A2. "A or B? Which page would you buy from?" (e5d2e93b, 57 s, EyeCaptain)
- Page A opens with a huge full-screen photo; price and button are below the first screen. Page B
  shows a shorter photo, then name, price, stars and Add to cart on the first screen.
- Nielsen Norman Group eye-tracking (120 people): **57% of viewing time goes to the first screen,
  74% to the first two.** People do scroll, but attention drops sharply after the first screen.
- Rule: **keep the price and the buy button on the first screen.** B wins.
- For us: on a 340 px phone our product page shows the photo, then name and price, with the buy bar
  fixed at the bottom, so we pass. Keep it that way if the photo is ever made taller.

### A3. "One sentence, 96,000 more organ donors" (c54da43b, 52 s, EyeCaptain)
- UK government, 2013: the last page of "renew your car tax online" asked people to join the organ
  donor register. 8 versions were shown to over a million people.
- The version with a **stock photo of a happy crowd did worse (2.2%) than no message at all
  (2.3%)**: it looked like a marketing gimmick.
- The winner was one plain question: "If you needed an organ transplant, would you have one? If so,
  please help others." 3.2%, +1,203 donors in 5 weeks, about 96,000 a year.
- Lesson: wording beats decoration; generic stock photos can hurt; test versions.
- For us: use our own real photos (showroom, real garments), never stock crowds; write calls to
  action as one plain, personal sentence.

---

## B. Checkout and real-life use

### B1. "Bad, good and great checkout pages" (e1fb05b4, 40 s, EyeCaptain)
| Step | Bad | Good | Great |
|---|---|---|---|
| Account | Sign up / log in first | A guest button | Guest by default |
| The form | 15 fields | Shipping and payment only (~10) | ~8 fields, autofill, one-tap pay |
| Shipping cost | Shown only on the last step | Shown in the cart | A free-shipping progress bar before checkout ("₹X away from free delivery") |
| Trust | "Secure" stickers | Card logos | Card logos plus "free returns" right next to the pay button |
| After paying | "Order received" | An order number | The delivery date and one-tap tracking |
- "Most people think fewer steps fix it. Research says it's the fields."
- For us: our checkout needs a signed-in mobile number (the ERP requires it), which is the "bad"
  column for accounts. Worth asking whether a lighter sign-in during checkout is possible. The
  free-delivery bar needs the owner's free-delivery amount (still open).

### B2. "Your vibe-coded app vs real life" (9c5024d1, 35 s)
13 everyday interruptions to test, each shown failing in a demo shop app:
1. Mom calls right when they tap Pay. 2. A text notification covers the Pay button. 3. Face ID
fails and there is no passcode option. 4. They swipe back by accident mid sign-up ("back to step 1,
all of it"). 5. They leave to copy the 2FA/OTP code and it expires. 6. They switch apps mid-upload
(stuck at 4 of 12). 7. The phone closes the app in the background (draft gone). 8. Screen Time
locks the app (offer never sent). 9. AirPods die and the video blasts out loud. 10. An alarm goes
off mid-recording (lost). 11. Low Power Mode. 12. The phone dies at 1% mid-save. 13. They come back
3 days later to the same screen ("This item no longer exists", dead button).
- For us: test checkout with these, especially: OTP copy and return (code still valid, form still
  filled), leaving for the Razorpay or UPI app and coming back, back button mid-checkout keeping
  the address, and a bag opened days later with a sold-out piece.

---

## C. Clean design rules

### C1. "UI spacing guide: 5 rules" (0bb451dc, 38 s)
1. **One scale:** 8, 16, 24. No random numbers.
2. **Group things:** 8 inside a group, 24 between groups.
3. **One margin:** everything starts on the same left line (16).
4. **Equal padding:** the same space on every side of a card.
5. **Thumb room:** buttons 48 tall, 8 between them.
- "Don't just add more space": more space everywhere makes things float and pushes the button off
  the screen.

### C2. "Kill all 20 AI tells, rebuild it premium" (44594777, 65 s)
The 20 signs that a page was made by AI (a headphone shop "KOVA" as the example):
arrows on every button; little dots between words; overused eyebrows (tiny all-caps labels above
headings, on 93% of AI pages); cream backgrounds; one italic word in the headline (half of AI
sites); sparkle icons; everything in a card; the word "quiet"; numbered sections (01, 02, 03);
pulsing green dots; blurry glows behind the hero; the Instrument Serif font; coloured left borders
on quotes; three icon cards in a row; pills above the headline; the word "real"; made-up stats;
two-word sentences ("Pure sound. Every moment."); sections fading in on scroll; dithering.
- "One of these is fine. Stack five and everyone knows." Removing all 20 gives a page that is clean
  but forgettable.
6 steps to premium: (1) one bold typeface scaled edge to edge; (2) the product floating dead
centre, overlapping the headline (real depth); (3) one directional studio light and a grounded
shadow; (4) real specs pinned to the corners, 60% empty space; (5) one frosted-glass control dock,
no clutter; (6) save motion for one living hero moment (a slow float, a metallic light sweep).
- For us: our site uses several of these tells (small spaced-capital eyebrows such as "THE
  COLLECTION" and "SHOP BY CEREMONY", arrows on buttons, ivory background, numbered "05 / 13").
  Each fits the brand on its own; worth a review so they don't stack on one screen.

### C3. "Day 2 of unslopping app designs: a dashboard" (b9f7a773 = ef14a114, 59 s)
- Cards inside cards: take the boxes out and let spacing do the work.
- Icon-only navigation: give every icon a label.
- Four equal numbers on top: make the one people check first (revenue) the biggest.
- Noisy chart: remove most grid lines, put labels next to the lines, and give it a title that says
  what happened ("Revenue has grown every month since March").
- Table: no borders, numbers right-aligned, so it scans in one look.
- Colour: purple everywhere → one accent, the rest grey; colour only means up (green) or down (red).
- For us: useful for the account, orders and points pages, and for the ERP.

### C4. "Your sidebar looks cheap. Here are 10 that don't" (99d4b7d5, 22 s)
- Cheap: no active state, no icons, nothing moves, flat with no depth.
- 10 better ones: floating dock, icon rail, workspace switcher, folder tree, gradient, collapsible,
  glass, two-level, dark pro (with count badges and section labels), mobile drawer (profile on top,
  active item highlighted, log out at the bottom in red).
- For us: our phone menu drawer should always show which page you're on.

---

## D. Motion, buttons and navigation

### D1. "19 UI animation rules that make apps feel expensive" (7a1fa395, 53 s)
1. Exaggeration: a declined card shakes the whole card.
2. Origin: menus grow from where you tapped.
3. Stagger: items arrive one after another.
4. Squash and stretch: the like button squishes.
5. Rubber band: pull past the end and it springs back.
6. Doherty threshold: answer within 400 ms (example: 1,200 ms feels cheap, 380 ms expensive).
7. Anticipation: a tiny wind-up before it moves.
8. Fitts's law: bigger, closer buttons get hit faster.
9. Slow in, slow out: nothing real starts at full speed (ease, not linear).
10. Hick's law: fewer choices, faster picks.
11. Follow-through: details settle a beat after.
12. Arcs: things travel in curves.
13. Von Restorff: the odd one out gets noticed (the "Popular" plan highlighted).
14. Timing: most UI motion lives between 100 and 500 ms (250 ms, not 900 ms).
15. Interruptible: let people change their mind mid-move.
16. Secondary action: a small flourish backs up the main one.
17. Solid drawing: give flat cards depth (a slight tilt and shadow).
18. Frequency: if it's used 100 times a day, don't animate it (a command menu opens instantly).
19. Peak-end rule: people remember the best part and the end (make the finish feel good).
- For us: the order-placed screen is the "end", so it should feel rewarding (rule 19). The
  wishlist heart can squish (4). Keep every page and filter response under 400 ms (6).

### D2. "10 app animations your users will post" (982d050b, 39 s)
Pull a light cord for dark mode; a receipt prints out after paying; a coin drops into a jar when
saving; a photo develops like a Polaroid; tear a ticket along the dotted line; a finished-run badge
peels like a sticker; a talking orb for voice; spin a safe dial to open a vault; an order countdown
in the iPhone Dynamic Island; pinch out and the map rolls up into a globe.
- For us: a "receipt prints" moment for the order confirmation or invoice, or a gold seal stamped on
  the order, would suit the brand (one moment, not many).

### D3. Two button styles from "11 buttons that don't feel like AI slop" (dd59bc79, 34498ec9, 4 s each, no sound)
- **Arrow Reveal:** a dark pill "Discover now"; on hover a small circle with an arrow pops out of
  its right side, and slides back in on leave.
- **Dock** (deltacafes.com): a light pill "History of Delta" with a separate dark circle holding an
  arrow; on hover the circle docks onto the pill and a ring joins them.
- (Only 2 of the 11 buttons were in the clips; the first one, "Liquid", wasn't shown.)

### D4. "10 navigations that don't feel like AI slop" (17853828 and bcae92e1, 81 s each, @kopp)
1. Morphing navigation: the menu morphs open with image cards; clicking a link morphs again with
   new images.
2. Top morphing: stays at the top and grows into the menu with a little bounce.
3. Layered drawer: the menu comes down from the top in a few layers of colour, one after another.
4. Right side drawer: comes in from the right and pushes the website over, as if it were underneath.
5. Bottom morphing: a bar at the bottom of the site grows up into the menu.
6. Serif side drawer: grows out of the menu button; links in a serif font for an elegant look
   (example: Women, Men, Eyewear, Kids, Lifestyle, Fragrances, Gifts).
7. Diagonal full screen: the site moves down diagonally and the menu comes in diagonally.
8. Minimal top morph: a small pill at the top that stretches into the menu.
9. Page drop: the whole page drops and the other pages show up above it as columns.
10. Push-down drawer: the whole site moves down to show the links underneath.
- For us: the serif side drawer (6) is closest to our look, with Cormorant-style links on ivory.

### D5. "Glassy Navigation Tabs V5" (1d9e89ff, 10 s, @code.xr, no speech)
Four tab-bar styles over a room photo: a glowing curved notch rising under the active tab; a
spotlight cone above the active icon; the active icon lifted into a round bubble with the bar
curving around it; a soft beige bar where the tapped icon pops up in a little bubble.
- For us: our phone bottom bar (Home, Shop, MAHIB, Bag, Account) could get a gentle gold lift on
  the active tab.

---

## E. Showcases (inspiration only)

- **"Opus 5.5 + Higgsfield": AURA perfume site** (2c2aa291, 20 s): each scent has its own
  full-screen themed hero (Rose Noir in red roses, Wild Forest in green leaves, Midnight in purple,
  Golden Oud in amber), switched with dots. Made by connecting an image/video generator (Higgsfield)
  to Claude, one prompt, then reviewing images. For us: one themed hero per ceremony (Nikah, Walima,
  Haldi) or per MAHIB look.
- **Veyra Health dashboard** (1631300a, 23 s, no speech): dark green dashboard with a staggered
  reveal: numbers row, a wave chart with hover details, a gauge, a pipeline bar chart, a "needs
  attention" table and an assistant card. Shows staggered entrance (D1 rule 3).
- **"Dashboard V22"** (439552be, 10 s) and **"Glassy Dashboard V7 + CRM"** (9317c5eb, 10 s),
  @code.xr: glassy dashboards revealed with a circle wipe, made in React with Framer Motion. Ideas
  for the ERP, not the shop.
- **Shop billing app demo** (2e6baea7, 32 s, no speech): a phone camera scans products into a bill,
  then prints a receipt with a UPI QR on a small Bluetooth printer. Relevant to the showroom
  counter (ERP side).

---

## F. Privacy, law and analytics (India)

### F1. "Is your website DPDP-ready?" (b4d5fe94, 68 s, Hindi, Webolite)
India's Digital Personal Data Protection (DPDP) law is in force and fully applies by 2027
(18-month rollout). An "I am 18+" checkbox does not make a site legally safe. 4 must-haves:
1. **Privacy policy** in plain language: what data you collect, why, and how you use it.
2. **Consent:** don't take data without telling the user. A clear notice first, then permission (an
   unticked checkbox: "I agree to the Privacy Notice and consent to my data being used for order
   updates"). No consent, no data stored.
3. **Terms and conditions** for online selling: refund, cancellation and delivery policies, plus a
   grievance contact.
4. **Children's data:** anyone under 18 is a child. It needs verifiable parental consent (for
   example an OTP to a parent's mobile); one checkbox is not consent. This is the most common
   mistake.
- For us: we have the policy pages (owner approval pending) and a grievance officer. To check:
  how consent for WhatsApp updates is asked at sign-in, and whether anything is needed about
  under-18 shoppers.

### F2. "Anyone else missing physical menus?" (00321724, 103 s, QR menus and data)
- A QR-code ordering page at a Bengaluru café pinged Google Analytics, Google Ads and the Facebook
  pixel on load, and sent the exact cart value to Facebook before the phone number was typed.
- At checkout, the WhatsApp-updates consent was a tiny line under the number field with no
  checkbox, just one Confirm button.
- The same number at the billing counter links every bill: spend, time, how often. Receipts can hint
  at health (sugar-free every time), religion (Jain thali) and routine (same table every Tuesday,
  9 pm). The menu software's privacy policy allows selling "aggregated or non-identifiable" data,
  which ends up in ad targeting ("70% of people who order filter coffee here also bought this
  fitness ring").
- For us: this is how shoppers increasingly see phone-number capture. Ask for the mobile only where
  it's needed, say why, make WhatsApp consent a real choice, and be careful with ad pixels if they
  are ever added (today only Cloudflare's cookieless analytics runs).

### F3. "Google Analytics: 3 hidden features" (e4d031bc, 72 s, Hindi, Digital Dynos)
GA4 Explorations: (1) **Path exploration**: where visitors go after landing, and where they leave;
(2) **Segment overlap**: compare groups (mobile users × new visitors × buyers); (3) **Funnel
exploration**: at which step customers drop (example: 53% left at the pricing page). "Google
Analytics is for understanding, not just counting."
- For us: we don't run Google Analytics (owner's choice). If it's ever added, a funnel of
  product → bag → checkout → paid would show where shoppers drop off.

---

## G. What this could mean for our site (ideas for the owner to pick from)

Already good: the buy bar is on the first screen of product pages (A2); the sticky add-to-bag bar
(A1); our own photos, not stock (A3); only cookieless analytics (F2).

Worth considering, roughly by likely impact:
1. **Checkout:** free-delivery progress bar once the amount is decided; delivery date and one-tap
   tracking on the order-placed screen; returns note next to the pay button (B1).
2. **Real-life checkout test** before launch: OTP copy and return, the Razorpay/UPI app switch,
   back button, a sold-out piece in an old bag (B2).
3. **Product page trust line:** delivery, returns, "since 1895", plus stars above the name once
   reviews exist (A1).
4. **Consent wording** for WhatsApp updates and a review of DPDP points 1–4 with the policy pages
   (F1, F2).
5. **An AI-tells review** of the home page so eyebrows, arrows and numbered labels don't pile up
   (C2), and the spacing scale 8/16/24 with 48 px buttons on phones (C1).
6. **One memorable moment** at the end of an order (D1 rule 19, D2).
