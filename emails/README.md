# Customer emails (designs for the ERP)

The website project designs the customer emails here; the ERP sends them through Resend
(`mbm_inv_v2/src/integrations/email-templates.ts`, which already says "replace the html of that
kind and keep the {{name}}-style values"). Each file is one email kind.

| File | ERP kind | Status |
|---|---|---|
| `order-confirmed.html` | `order_confirmed` | Designed 8 Dec 2026 (owner's reference) |
| others | `welcome`, `order_dispatched`, `order_delivered`, `order_cancelled`, `order_refunded`, `points_earned`, `points_expiring`, `password_changed`, sign-in code | To do, same look |

## How the ERP fills a design
- `{{value}}`: replaced with the value, made safe for HTML first (as `renderEmail` does today).
  `{{address}}` is the one exception: the ERP builds it from safe parts with `<br>` between lines.
- `<!--item-->` … `<!--/item-->`: repeated once per order line, with `{{item_image}}` (the
  product's first photo, a full https link, ideally JPEG or PNG since Outlook cannot show WebP),
  `{{item_title}}`, `{{item_size}}` ("One size" when none), `{{item_qty}}`, `{{item_price}}`
  (rupees, the line's final price).
- `<!--discount-->`, `<!--points-->`, `<!--address-->` … with their `<!--/…-->`: the whole block,
  markers included, is removed when its value is empty or zero.
- Amounts are written like `₹27,800`; a delivery charge of 0 is written `Free`; dates like
  `5 Dec 2026`.

## Values `order_confirmed` needs (new ones in bold)
`name`, `order`, **`date`** (order placed), **`subtotal`** (items), **`discount`** (coupon or
points taken off), **`delivery`**, `total`, **`address`** (name, lines, city, state, PIN code),
**`points`** (points this order earns, as on the order page), `url`, and per item **`image`**,
**`qty`** and the final price.

## Pictures
`public/email/` on the website (header, icons, the footer ornament), linked as
`https://maqdoomsbigmall.com/email/…`. They are made from the site's own logo files by `emails/pictures/make.mjs`
(from `pictures.html`); to change the header, change the logo files and make them again. Gmail does not show SVG,
so they are PNG and JPEG.

## Checked
Rendered with sample data at 680, 390 and 340 px wide (Chrome). Not checked yet in real Gmail,
Outlook and Apple Mail: send a test through Resend once the ERP has the design. In Outlook on
Windows the rounded boxes and the button have square corners; everything else stays the same.
