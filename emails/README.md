# Customer emails (designs for the ERP)

The website project designs the customer emails here; the ERP sends them through Resend
(`mbm_inv_v2/src/integrations/email-templates.ts`, which already says "replace the html of that
kind and keep the {{name}}-style values"). Each file is one email kind.

**Made by `emails/build.mjs`** from shared parts (header, footer, boxes, button), so all of them
keep the look the owner approved for "Order confirmed" (8 Dec 2026). Change `build.mjs` and run
`node emails/build.mjs`; don't edit the html files by hand.

| File | ERP kind | Values (new ones in bold) |
|---|---|---|
| `order-confirmed.html` | `order_confirmed` | name, order, **date**, items, **subtotal**, **discount**, **delivery**, total, **address**, **points**, url |
| `order-dispatched.html` | `order_dispatched` | name, order, courier, awb, arrives, items, **address**, url |
| `order-delivered.html` | `order_delivered` | name, order, items, **points** (earned by this order, usable 7 days after delivery), url |
| `order-cancelled.html` | `order_cancelled` | name, order, total, **paid** (any text when the order was paid online, else empty), url |
| `order-refunded.html` | `order_refunded` | name, order, total, url |
| `welcome.html` | `welcome` | name, points, url (the shop) |
| `points-earned.html` | `points_earned` | name, points, balance, url (`/account/rewards`) |
| `points-expiring.html` | `points_expiring` | name, points, expires_on, url (`/account/rewards`) |
| `password-changed.html` | `password_changed` | name |
| `sign-in-code.html` | sign-in code (`sendEmailCode`) | **code** |

The subject line stays the ERP's; each file's `<title>` is a suggestion for it.

## How the ERP fills a design
- `{{value}}`: replaced with the value, made safe for HTML first (as `renderEmail` does today).
  `{{address}}` is the one exception: the ERP builds it from safe parts with `<br>` between lines.
- `<!--item-->` … `<!--/item-->`: repeated once per order line, with `{{item_image}}` (the
  product's first photo, a full https link, ideally JPEG or PNG since Outlook cannot show WebP),
  `{{item_title}}`, `{{item_size}}` ("One size" when none), `{{item_qty}}`, `{{item_price}}`
  (rupees, the line's final price).
- `<!--discount-->`, `<!--points-->`, `<!--address-->`, `<!--arrives-->`, `<!--paid-->` … with their `<!--/…-->`: the whole block,
  markers included, is removed when its value is empty or zero.
- Amounts are written like `₹27,800`; a delivery charge of 0 is written `Free`; dates like
  `5 Dec 2026`.

## Pictures
`public/email/` on the website (header, icons, the footer ornament), linked as
`https://maqdoomsbigmall.com/email/…`. They are made from the site's own logo files by `emails/pictures/make.mjs`
(from `pictures.html`); to change the header, change the logo files and make them again. Gmail does not show SVG,
so they are PNG and JPEG.

## Checked
All ten rendered with sample data at 680 and 390 px wide (Chrome), "Order confirmed" also at 340 px. Not checked yet in real Gmail,
Outlook and Apple Mail: send a test through Resend once the ERP has the design. In Outlook on
Windows the rounded boxes and the button have square corners; everything else stays the same.
