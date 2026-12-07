// Builds the customer emails (emails/*.html) from shared parts, so all of them keep the look of the
// owner's approved "Order confirmed" design (8 Dec 2026). Run: node emails/build.mjs
// The ERP copies each file's html into its email kind; emails/README.md says how values are filled.
import { writeFileSync } from "node:fs";

const SITE = "https://maqdoomsbigmall.com";
const PIC = `${SITE}/email/`;
const SANS = "'Segoe UI',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";
const INK = "#2a1712";
const BODY = "#4a3f35";
const MUTED = "#6b6157";
const MAROON = "#7a1d29";
const BOX = "#f4ead9";
const LINE = "#eadfcd";
const GOLD_LINE = "#d8b866";

const table = (inner, style = "") =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${style ? ` style="${style}"` : ""}>${inner}</table>`;
const row = (inner, cls = "px", style = "padding:0 32px 18px;") =>
  `  <tr><td class="${cls}" style="${style}">\n    ${inner}\n  </td></tr>\n`;

/** "Thank you, {{name}} —" with the maroon italic line and the lead under it. */
const hero = (title, italic, lead) => `
  <tr><td class="px" align="center" style="padding:34px 32px 6px;font-family:${SERIF};color:${INK};">
    <div class="h1" style="font-size:38px;line-height:1.15;font-weight:bold;">${title}</div>
    ${italic ? `<div class="h1b" style="font-size:32px;line-height:1.25;font-style:italic;color:${MAROON};">${italic}</div>` : ""}
  </td></tr>
  <tr><td class="px lead" align="center" style="padding:8px 32px 22px;font-family:${SANS};font-size:16px;line-height:1.5;color:${BODY};">
    ${lead}
  </td></tr>
`;

/** The cream box with two (or one) label and value pairs side by side. */
const pairs = (list) => {
  const w = Math.floor(100 / list.length);
  const cells = list
    .map(
      ([label, value, serif], i) => `
        <td width="${w}%" align="center" style="padding:14px 8px;font-family:${SANS};${i < list.length - 1 ? "border-right:1px solid #dcc9a6;" : ""}">
          <div style="font-size:14px;color:${BODY};">${label}</div>
          <div style="${serif ? `font-family:${SERIF};font-size:19px;color:${MAROON};` : `font-size:17px;color:${INK};`}font-weight:bold;padding-top:3px;">${value}</div>
        </td>`,
    )
    .join("");
  return row(table(`<tr>${cells}\n      </tr>`, `background:${BOX};border-radius:14px;`));
};

/** One row per order line (the ERP repeats the block between the markers). */
const items = () =>
  row(
    table(
      `
      <!--item-->
      <tr>
        <td class="thumb" width="124" valign="top" style="padding:16px 0;width:124px;">
          <img src="{{item_image}}" width="124" height="124" alt="" style="width:124px;height:124px;object-fit:cover;border-radius:10px;background:#efe6d6;">
        </td>
        <td valign="top" style="padding:20px 0 16px 18px;font-family:${SANS};">
          <div class="itm" style="font-family:${SERIF};font-size:20px;line-height:1.25;font-weight:bold;color:${INK};">{{item_title}}</div>
          ${table(`<tr>
            <td style="padding-top:6px;font-size:15px;color:${MUTED};">Size: {{item_size}}</td>
            <td align="right" style="padding-top:6px;font-size:15px;color:${MUTED};">Qty: {{item_qty}}</td>
          </tr>`)}
          <div class="price" style="padding-top:8px;font-family:${SERIF};font-size:22px;font-weight:bold;color:${MAROON};">{{item_price}}</div>
        </td>
      </tr>
      <!--/item-->
    `,
      `border-top:1px solid ${LINE};`,
    ),
    "px",
    "padding:0 32px;",
  );

const totals = () =>
  row(
    `${table(
      `
      <tr><td style="padding:14px 18px 4px;">Items</td><td align="right" style="padding:14px 18px 4px;">{{subtotal}}</td></tr>
      <!--discount-->
      <tr><td style="padding:4px 18px;color:#1f6b45;">You save</td><td align="right" style="padding:4px 18px;color:#1f6b45;">&minus;{{discount}}</td></tr>
      <!--/discount-->
      <tr><td style="padding:4px 18px 12px;">Delivery</td><td align="right" style="padding:4px 18px 12px;">{{delivery}}</td></tr>
    `,
      `border-top:1px solid #dcc9a6;font-family:${SANS};font-size:16px;color:${INK};`,
    )}
    ${totalBar("Order total", "{{total}}")}`,
  );

const totalBar = (label, value) =>
  table(
    `
      <tr>
        <td class="total" style="padding:14px 18px;font-family:${SERIF};font-size:22px;font-weight:bold;color:${MAROON};">${label}</td>
        <td class="total" align="right" style="padding:14px 18px;font-family:${SERIF};font-size:22px;font-weight:bold;color:${MAROON};">${value}</td>
      </tr>
    `,
    `background:${BOX};border-radius:14px;`,
  );

/** An icon on the left, a gold rule, a heading and text (the address and the points box). */
const iconRow = (icon, title, text, { boxed = false, big = false } = {}) => {
  const head = big
    ? `<div class="pts" style="font-family:${SERIF};font-size:24px;font-weight:bold;color:${INK};">${title}</div>`
    : `<div style="font-size:16px;font-weight:bold;color:${INK};padding-bottom:2px;">${title}</div>`;
  const inner = table(
    `
      <tr>
        <td width="${boxed ? 84 : 56}" align="center" valign="${boxed ? "middle" : "top"}" style="padding:${boxed ? "18px 0" : "20px 0 18px"};width:${boxed ? 84 : 56}px;"><img src="${PIC}${icon}.png" width="${boxed ? 40 : 26}" height="${boxed ? 40 : 26}" alt=""></td>
        <td valign="${boxed ? "middle" : "top"}" style="padding:${boxed ? "16px 18px" : "18px 0 18px 16px"};border-left:1px solid ${GOLD_LINE};font-family:${SANS};font-size:15px;line-height:1.5;color:${BODY};">
          ${head}
          ${big ? `<div style="padding-top:4px;">${text}</div>` : text}
        </td>
      </tr>
    `,
    boxed ? `background:${BOX};border-radius:14px;` : `border-top:1px solid ${LINE};`,
  );
  return boxed ? row(inner, "px", "padding:0 28px 26px;") : row(inner, "px", "padding:0 32px;");
};

const button = (label, href = "{{url}}") => `
  <tr><td class="px btn" align="center" style="padding:16px 32px 24px;">
    <a href="${href}" target="_blank" style="display:inline-block;background:${MAROON};background-image:linear-gradient(#8c2232,#6e1622);color:#ffffff;font-family:${SERIF};font-size:21px;text-decoration:none;padding:15px 64px;border-radius:40px;">${label} &rarr;</a>
  </td></tr>
`;

/** A short paragraph in the body text. */
const text = (html, style = "") =>
  row(`<div style="font-family:${SANS};font-size:16px;line-height:1.6;color:${BODY};${style}">${html}</div>`);

/** The sign-in code, large and spaced, in the cream box. */
const codeBox = () =>
  row(
    table(
      `<tr><td align="center" style="padding:22px 12px;font-family:${SANS};font-size:40px;font-weight:bold;letter-spacing:10px;color:${MAROON};">{{code}}</td></tr>`,
      `background:${BOX};border-radius:14px;`,
    ),
  );

const optional = (name, html) => `  <!--${name}-->\n${html}  <!--/${name}-->\n`;

const footer = (why) => `
  <tr><td align="center" style="padding:4px 32px 18px;"><img src="${PIC}orn.png" width="300" height="24" alt="" style="width:300px;max-width:100%;height:auto;"></td></tr>
  <tr><td class="px" style="padding:0 24px 22px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:${SANS};font-size:14px;line-height:1.45;color:${BODY};">
      <tr>
        <td class="stack" valign="top" width="40%" style="padding:0 12px 0 0;border-right:1px solid #dcc9a6;">
          <div style="font-family:${SERIF};font-size:16px;font-weight:bold;white-space:nowrap;color:${INK};padding-bottom:4px;">MAQDOOM&rsquo;S Big Mall</div>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td valign="top" style="padding:2px 6px 0 0;"><img src="${PIC}pin.png" width="14" height="14" alt=""></td>
            <td style="font-size:13px;color:${BODY};">22-7-176, Moghalpura,<br>Charminar East, Hyderabad</td>
          </tr></table>
          <div style="font-family:${SERIF};font-style:italic;color:${MUTED};padding:2px 0 0 20px;">Since 1895</div>
        </td>
        <td class="stack" valign="top" width="30%" style="padding:0 10px;border-right:1px solid #dcc9a6;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td valign="top" style="padding:2px 6px 0 0;"><img src="${PIC}wa.png" width="26" height="26" alt=""></td>
            <td><div style="font-weight:bold;color:${INK};">WhatsApp help</div><a href="https://wa.me/919610415415" target="_blank" style="color:${BODY};text-decoration:none;font-size:13px;white-space:nowrap;">+91 96104 15415</a></td>
          </tr></table>
        </td>
        <td class="stack" valign="top" width="30%" style="padding:0 0 0 10px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td valign="top" style="padding:2px 6px 0 0;"><img src="${PIC}ig.png" width="26" height="26" alt=""></td>
            <td><div style="font-weight:bold;color:${INK};">Follow us</div><a href="https://www.instagram.com/maqdooms_bigmall/" target="_blank" style="color:${BODY};text-decoration:none;font-size:13px;white-space:nowrap;">@maqdooms_bigmall</a></td>
          </tr></table>
        </td>
      </tr>
    </table>
  </td></tr>
  <tr><td style="background:#4a0f18;padding:12px 24px;font-family:${SANS};font-size:12px;line-height:1.5;color:#e6d3b0;" align="center">
    ${why}
  </td></tr>
`;

const ORDER_WHY = `You get this email because you ordered at <a href="${SITE}" style="color:#f0d48a;">maqdoomsbigmall.com</a>.`;
const ACCOUNT_WHY = `You get this email because you have an account at <a href="${SITE}" style="color:#f0d48a;">maqdoomsbigmall.com</a>.`;
const CODE_WHY = `Someone asked to sign in at <a href="${SITE}" style="color:#f0d48a;">maqdoomsbigmall.com</a> with this email.`;

function page({ kind, about, values, title, preheader, body, why }) {
  return `<!doctype html>
<!--
  ${about} (ERP email kind "${kind}"). Look: the owner's approved Order confirmed design, 8 Dec 2026.
  Made by emails/build.mjs: change that file, not this one. How the ERP fills it: emails/README.md.
  Values: ${values}
  Pictures live on the website (public/email/), so they must be deployed before the email goes out.
-->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${title}</title>
<style>
  body { margin: 0; padding: 0; background: #f3ece0; }
  img { border: 0; display: block; }
  a { color: ${MAROON}; }
  @media (max-width: 480px) {
    .px { padding-left: 18px !important; padding-right: 18px !important; }
    .h1 { font-size: 30px !important; }
    .h1b { font-size: 26px !important; }
    .lead { font-size: 15px !important; }
    .thumb, .thumb img { width: 96px !important; height: 96px !important; }
    .itm { font-size: 17px !important; }
    .price { font-size: 19px !important; }
    .total { font-size: 19px !important; }
    .btn a { font-size: 18px !important; padding: 15px 20px !important; }
    .pts { font-size: 21px !important; }
    .stack { display: block !important; width: 100% !important; border: 0 !important; padding: 0 0 14px 0 !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#f3ece0;">
<!-- preview line in the inbox -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3ece0;">
<tr><td align="center" style="padding:0;">

<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#fcf8f1;">

  <!-- header -->
  <tr><td style="background:#6e1622;">
    <a href="${SITE}" target="_blank"><img src="${PIC}header.jpg" width="600" alt="MAQDOOM'S Big Mall · Since 1895" style="width:100%;max-width:600px;height:auto;color:#f0d48a;font-family:Georgia,serif;font-size:22px;background:#6e1622;"></a>
  </td></tr>
${body}${footer(why)}
</table>
</td></tr>
</table>
</body>
</html>
`;
}

const ADDRESS = optional("address", iconRow("pin", "Delivery address", "{{address}}"));
const EARN = (line) =>
  optional("points", iconRow("gift", `You earn <span style="color:${MAROON};">{{points}} points</span>`, line, { boxed: true, big: true }));

const EMAILS = {
  "order-confirmed": {
    kind: "order_confirmed",
    about: "Order confirmed",
    values: "name, order, date, items, subtotal, discount (optional), delivery, total, address (optional), points (optional), url",
    title: "Your order {{order}} is confirmed",
    preheader: "Order {{order}} is confirmed. We're getting it ready for dispatch.",
    body:
      hero("Thank you, {{name}}&nbsp;&mdash;", "your order is confirmed.", "We&rsquo;ve received your order and it&rsquo;s being prepared for dispatch.") +
      pairs([["Order number", "{{order}}", true], ["Order date", "{{date}}"]]) +
      items() +
      totals() +
      ADDRESS +
      button("View your order") +
      EARN("Use your points on your next purchase at Maqdoom&rsquo;s."),
    why: ORDER_WHY,
  },
  "order-dispatched": {
    kind: "order_dispatched",
    about: "Order on its way",
    values: "name, order, courier, awb, arrives (optional), items, address (optional), url",
    title: "Your order {{order}} is on its way",
    preheader: "Order {{order}} has left our showroom with {{courier}}.",
    body:
      hero("Good news, {{name}}&nbsp;&mdash;", "your order is on its way.", "It has left our Charminar showroom and is with the courier.") +
      pairs([["Courier", "{{courier}}"], ["Tracking number", "{{awb}}"]]) +
      optional("arrives", text(`<strong style="color:${INK};">{{arrives}}</strong>`, "text-align:center;")) +
      items() +
      ADDRESS +
      button("Track your order"),
    why: ORDER_WHY,
  },
  "order-delivered": {
    kind: "order_delivered",
    about: "Order delivered",
    values: "name, order, items, points (optional: points this order earns), url (the order page)",
    title: "Your order {{order}} was delivered",
    preheader: "Order {{order}} was delivered. We hope you love it.",
    body:
      hero("Delivered, {{name}}&nbsp;&mdash;", "we hope you love it.", "Order <strong>{{order}}</strong> has reached you. Tell other shoppers how it fits with a short review on your order page.") +
      items() +
      button("Write a review") +
      optional(
        "points",
        iconRow("gift", `<span style="color:${MAROON};">{{points}} points</span> on the way`, "They become yours to use 7 days after delivery.", { boxed: true, big: true }),
      ) +
      text(
        `Something not right? Record a short video while opening the parcel and send it to us on <a href="https://wa.me/919610415415" style="color:${MAROON};">WhatsApp</a> within 48 hours, and we&rsquo;ll replace it or refund you.`,
        `font-size:14px;color:${MUTED};text-align:center;`,
      ),
    why: ORDER_WHY,
  },
  "order-cancelled": {
    kind: "order_cancelled",
    about: "Order cancelled",
    values: "name, order, total, paid (optional: shown when the order was paid online), url",
    title: "Your order {{order}} was cancelled",
    preheader: "Order {{order}} was cancelled.",
    body:
      hero("Your order was cancelled", "", "Hello {{name}}, order <strong>{{order}}</strong> has been cancelled.") +
      pairs([["Order number", "{{order}}", true], ["Order total", "{{total}}"]]) +
      optional(
        "paid",
        text(
          `<strong style="color:${INK};">Your money comes back to you.</strong> As you paid online, {{total}} goes back to the same account or card. We&rsquo;ll email you when it&rsquo;s sent.`,
          "text-align:center;",
        ),
      ) +
      text("Points you used on this order are back in your account.", "text-align:center;padding-top:14px;") +
      button("See your order"),
    why: ORDER_WHY,
  },
  "order-refunded": {
    kind: "order_refunded",
    about: "Refund sent",
    values: "name, order, total, url",
    title: "Your refund for order {{order}}",
    preheader: "We have refunded {{total}} for order {{order}}.",
    body:
      hero("Your refund is on its way", "", "Hello {{name}}, we have sent your money back for order <strong>{{order}}</strong>.") +
      row(totalBar("Refunded", "{{total}}")) +
      text("It goes back to the account or card you paid with. Banks usually show it within 5 to 7 working days.", "text-align:center;") +
      button("See your order"),
    why: ORDER_WHY,
  },
  welcome: {
    kind: "welcome",
    about: "Welcome and welcome points",
    values: "name, points, url (the shop)",
    title: "Welcome to MAQDOOM'S Big Mall",
    preheader: "{{points}} welcome points are in your account.",
    body:
      hero("Welcome, {{name}}&nbsp;&mdash;", "we&rsquo;re glad you&rsquo;re here.", "Since 1895, families across Hyderabad have dressed for their biggest days at Maqdoom&rsquo;s. Now you can shop us online too.") +
      iconRow("gift", `<span style="color:${MAROON};">{{points}} points</span> are yours`, "Use them online or at our Charminar showroom. One account, the same points in both places.", { boxed: true, big: true }) +
      button("Start shopping"),
    why: ACCOUNT_WHY,
  },
  "points-earned": {
    kind: "points_earned",
    about: "Points earned",
    values: "name, points, balance, url (the rewards page)",
    title: "You earned {{points}} points",
    preheader: "Thank you for shopping with us. You now have {{balance}} points.",
    body:
      hero("Thank you, {{name}}&nbsp;&mdash;", "you earned {{points}} points.", "Points from every bill, online or at the showroom, add up in one place.") +
      pairs([["Earned now", "{{points}}", true], ["Your points", "{{balance}}"]]) +
      button("See your points"),
    why: ACCOUNT_WHY,
  },
  "points-expiring": {
    kind: "points_expiring",
    about: "Points expiring soon",
    values: "name, points, expires_on, url (the rewards page)",
    title: "{{points}} points expire on {{expires_on}}",
    preheader: "Use them online or at our showroom before {{expires_on}}.",
    body:
      hero("Don&rsquo;t let them go, {{name}}&nbsp;&mdash;", "your points expire soon.", "Use them on your next purchase, online or at our Charminar showroom.") +
      pairs([["Points expiring", "{{points}}", true], ["On", "{{expires_on}}"]]) +
      button("Use my points"),
    why: ACCOUNT_WHY,
  },
  "password-changed": {
    kind: "password_changed",
    about: "Password changed",
    values: "name",
    title: "Your password was changed",
    preheader: "The password for your MAQDOOM'S account was just changed.",
    body:
      hero("Your password was changed", "", "Hello {{name}}, the password for your MAQDOOM&rsquo;S Big Mall account was just changed.") +
      text(
        "If this was you, there&rsquo;s nothing to do. If it wasn&rsquo;t, sign in with a code sent to your email or mobile and set a new password, then tell us on WhatsApp.",
        "text-align:center;",
      ) +
      button("Get help on WhatsApp", "https://wa.me/919610415415"),
    why: ACCOUNT_WHY,
  },
  "sign-in-code": {
    kind: "sign-in code (sendEmailCode)",
    about: "Sign-in code",
    values: "code",
    title: "{{code}} is your sign-in code",
    preheader: "Your MAQDOOM'S sign-in code. It works for 5 minutes.",
    body:
      hero("Your sign-in code", "", "Type this code on the website to sign in.") +
      codeBox() +
      text("It works for 5 minutes. If you didn&rsquo;t ask for it, ignore this email: nobody can sign in without the code.", `font-size:14px;color:${MUTED};text-align:center;padding-bottom:12px;`),
    why: CODE_WHY,
  },
};

for (const [file, e] of Object.entries(EMAILS)) writeFileSync(new URL(`${file}.html`, import.meta.url), page(e));
console.log(`Built ${Object.keys(EMAILS).length} emails`);
