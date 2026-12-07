# WhatsApp header pictures (for the ERP and Meta)

Twelve pictures, one per utility message, in three families a customer can tell apart at a glance
(owner, 8 Dec 2026, from ChatGPT samples redrawn with the real logo files):

- **Orders**, maroon: confirmed, on its way, out for delivery, delivered, confirm cash on delivery.
- **Loyalty and showroom**, emerald like the member card: points earned, bill receipt.
- **Tailoring**, ivory: stitching started, stitched and pressing, ready to collect, handed over,
  balance reminder.

Offers (back in stock, abandoned bag, new arrivals) should use the product's own photo instead;
sign-in codes (Authentication) can't carry a picture.

Made by `whatsapp/make.mjs` from `whatsapp/banners.html` (`node whatsapp/make.mjs`), 1600 × 836
JPEG (1.91:1, the shape WhatsApp shows), saved in `public/whatsapp/`, so each one is served at
`https://maqdoomsbigmall.com/whatsapp/<file>.jpg` once the website is deployed.

## The change, step by step (so nothing breaks)

A template that gets an image header must be sent **with** that image from then on: Meta refuses
messages that don't match the template, and the ERP's notes say approved templates can't be
edited through the API. So the pictures go into **new templates** beside the old ones:

1. **Website:** deploy, so the twelve links below work.
2. **Owner (WhatsApp Manager → Message templates → Create template):** for each row, a new
   template with the **new name**, category **Utility**, language **English (`en`)**, **Header:
   Image** (upload the file from `public/whatsapp/` as the sample), and the **same body, footer
   and buttons** as today's template (`mbm_inv_v2/docs/WHATSAPP_TEMPLATES.md` and
   `WHATSAPP_TEMPLATES_NEW.md`). Keep the wording about the order only, so Meta keeps them Utility
   (a picture doesn't change the price).
3. **ERP session:** send each kind with `components: [{ type: "header", parameters: [{ type:
   "image", image: { link: <picture link> } }] }]` beside the body values, and keep sending the
   old way for any kind whose new template isn't approved yet.
4. **After Meta approves each one:** ERP → WhatsApp settings → set that kind's template name to the
   new name. Until then the old template keeps working.

| ERP kind | Template today | New template | Picture |
|---|---|---|---|
| `order_confirmed` | `order_confirmed` | `order_confirmed_img` | `order-confirmed.jpg` |
| `order_dispatched` | `order_dispatched` | `order_dispatched_img` | `order-dispatched.jpg` |
| `order_out_for_delivery` | `order_out_for_delivery` (in review) | `order_out_for_delivery_img` | `order-out-for-delivery.jpg` |
| `order_delivered` | `order_delivered_review` | `order_delivered_img` | `order-delivered.jpg` |
| `cod_confirm` | `cod_confirm` (in review) | `cod_confirm_img` | `cod-confirm.jpg` |
| `points_earned` | `points_earned` | `points_earned_img` | `points-earned.jpg` (later: the customer's own card) |
| `bill_receipt` | not submitted yet | `bill_receipt` (with the picture from the start) | `bill-receipt.jpg` |
| `stitching_started` | not submitted yet | `stitching_started` (with the picture) | `stitching-started.jpg` |
| `stitching_completed` | not submitted yet | `stitching_completed` (with the picture) | `stitching-completed.jpg` |
| `stitching_ready` | not submitted yet | `stitching_ready` (with the picture) | `stitching-ready.jpg` |
| `stitching_delivered` | not submitted yet | `stitching_delivered` (with the picture) | `stitching-delivered.jpg` |
| `balance_reminder` | not submitted yet | `balance_reminder` (with the picture) | `balance-reminder.jpg` |

"Not submitted yet" is from the ERP's notes of 8 Dec; if any of those has been submitted since,
treat it like the rows above (a new `_img` name).

## Later: the customer's own card on "points earned"

The header link can be different for every message, so `points_earned` can show the customer's
green member card with their name and points: the website draws it at a one-time link
(not built yet; WEBSITE.md section 7).
