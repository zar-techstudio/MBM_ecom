import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings, type Settings } from "@/lib/catalogue";
import { STORE, STORE_ADDRESS, formatINR } from "@/lib/site";

/**
 * Store policies. DRAFT wording written from the showroom's bill terms (exchange within 2 days,
 * no refund) — the owner should review it before card payments go live.
 */
const UPDATED = "7 December 2026";
const CONTACT = `${STORE.phone} (call or WhatsApp), ${STORE.name}, ${STORE_ADDRESS}`;
/** Grievance officer, as Indian e-commerce rules require (Consumer Protection (E-Commerce) Rules, 2020). */
const GRIEVANCE = `Grievance Officer: Moghny Maqdoom, ${STORE.phone} (call or WhatsApp), ${STORE.name}, ${STORE_ADDRESS}. We acknowledge complaints within 48 hours and resolve them within one month.`;

type Policy = { title: string; intro: string; sections: { h: string; p: string[] }[] };

const POLICIES: Record<string, Policy> = {
  shipping: {
    title: "Shipping & delivery",
    intro: "We deliver across India and abroad. Pay online or with cash on delivery.",
    sections: [
      {
        h: "Confirming your order",
        p: [
          "After you place an order we confirm availability, your size or fit, the delivery charge and the expected delivery date with you before payment.",
          "Custom-tailored pieces are made to your measurements; we share the making time when you order.",
        ],
      },
      {
        h: "Delivery",
        p: [
          "We tell you the dispatch date when we confirm your order. Delivery time depends on the destination and the courier.",
          "You receive the courier name and tracking number on WhatsApp once your order is dispatched.",
          "International orders may attract customs duties and taxes in the destination country; these are paid by the receiver.",
        ],
      },
      {
        h: "Cash on delivery",
        p: ["Cash on delivery is available. Pay the courier in cash or UPI when your order arrives."],
      },
      {
        h: "Collect from the showroom",
        p: [`You can also collect your order from the showroom at ${STORE_ADDRESS}.`],
      },
    ],
  },
  returns: {
    title: "Exchanges & returns",
    intro: "Please check sizes and details before you order online: online purchases are not exchanged.",
    sections: [
      {
        h: "Online orders",
        p: [
          "Online orders cannot be exchanged or returned. Ask us on WhatsApp about sizes and fit before you order; we are happy to help.",
          "If your order arrives damaged, or is not what you ordered, tell us within 48 hours of delivery with an unboxing video (recorded from the sealed parcel, without cuts) and photos. We will replace the piece or refund you in full.",
          "Please keep the tags and packing as they came until you have checked the order.",
        ],
      },
      {
        h: "Showroom purchases",
        p: [
          "Ready-made pieces bought in the showroom can be exchanged within 2 days, unused, unwashed and with their tags and bill. There are no refunds.",
          "Custom-tailored or altered pieces and fabric cut to length cannot be exchanged.",
        ],
      },
      {
        h: "How to reach us",
        p: [`Message us on WhatsApp or call ${STORE.phone} with your order or bill number.`, GRIEVANCE],
      },
    ],
  },
  points: {
    title: "Loyalty points",
    intro: "One points balance for the showroom and the website, linked to your mobile number.",
    sections: [
      // Earning, using, Silver and Gold and expiry come first, from the ERP's live rules (pointsSections).
      {
        h: "Returns and cancellations",
        p: [
          "If you return or cancel all of a purchase, the money you paid is refunded and the points you used come back to your balance.",
          "If you return part of a purchase, points you used come back in proportion to what you return. For example, return half the value of a bill on which you used 300 points, and 150 points come back.",
          "Points you used keep their original expiry date when they come back. Points earned on the returned part are taken away.",
        ],
      },
      {
        h: "Good to know",
        p: [
          "Points have no cash value and cannot be transferred or exchanged for money.",
          "We may change these rules; points you already hold keep the rules they were earned under until they expire.",
          `Questions about your points: ${CONTACT}.`,
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    intro: `This policy explains how ${STORE.name} (${STORE.legalName}) uses the details you share with us.`,
    sections: [
      {
        h: "What we collect",
        p: [
          "Your name, mobile number, email (if you give one), delivery address and the orders you place, when you buy from us online or in the showroom.",
          "Basic, anonymous information about how the website is used, so we can keep it fast and working.",
        ],
      },
      {
        h: "How we use it",
        p: [
          "To confirm, deliver and support your orders; to run your loyalty points; and to send order updates and, if you agree, occasional offers on WhatsApp.",
          "Payments are handled by our payment provider. We never see or store your full card details.",
        ],
      },
      {
        h: "Sharing",
        p: [
          "We share only what is needed with the courier delivering your order and the payment provider processing it. We never sell your details.",
        ],
      },
      {
        h: "Your choices",
        p: [
          "You can ask us to correct or delete your details, or to stop sending offers, at any time by contacting us.",
        ],
      },
      {
        h: "Cookies",
        p: [
          "If you allow it on the cookie banner, we use PostHog to learn how our website is used: the pages visited, the buttons tapped, and anonymous recordings of visits, so we can find what is confusing and fix it.",
          "Nothing you type is recorded, and the text of your account, checkout and order pages (your name, mobile, address and amounts) is hidden in recordings. We don't tell PostHog who you are, and we don't use it for ads.",
          "If you say no, PostHog is not loaded at all. You can change your choice at any time with “Cookie choices” at the bottom of every page.",
        ],
      },
      { h: "Grievances", p: [GRIEVANCE] },
    ],
  },
  terms: {
    title: "Terms of use",
    intro: `By using this website you agree to these terms. The website is run by ${STORE.legalName} (GSTIN ${STORE.gstin}).`,
    sections: [
      {
        h: "Products and prices",
        p: [
          "Prices are in Indian rupees and include GST. Colours can look slightly different on screens; embroidery and handwork vary a little from piece to piece.",
          "Pieces shown are subject to availability. If something is no longer available after you order, we will tell you before you pay.",
        ],
      },
      {
        h: "Orders",
        p: [
          "An order is accepted once we confirm it and you pay. We may decline an order, for example if a price was shown incorrectly.",
          "Online orders are not exchanged; see our Exchanges & returns policy.",
        ],
      },
      {
        h: "Website content",
        p: ["Photos, designs and text on this website belong to us and may not be copied for commercial use."],
      },
      { h: "Law", p: ["These terms are governed by Indian law; the courts at Hyderabad, Telangana have jurisdiction."] },
      { h: "Contact", p: [CONTACT] },
      { h: "Grievances", p: [GRIEVANCE] },
    ],
  },
};

/** The points rules as the ERP has them now, so the page never says something the ERP does not do. */
function pointsSections({ points: r, tiers: t }: Partial<Settings>): Policy["sections"] {
  const times = (bps: number) => `${bps / 10000} times`;
  const sections: Policy["sections"] = [
    {
      h: "Earning points",
      p: [
        r
          ? `Earn 1 point for every ${formatINR(r.earn_per_paise)} you pay, in the showroom or online, on ready-made pieces, tailoring and fabric. Points are worked out on the amount you actually pay, after any discount or points used.`
          : "Earn points on what you pay, in the showroom or online, on ready-made pieces, tailoring and fabric. Points are worked out on the amount you actually pay, after any discount or points used.",
        "Showroom bills earn when they are fully paid. Online orders earn once they are shipped (cash on delivery: once delivered).",
        "Points become usable after the return window: 2 days after a showroom bill, 7 days after an online order is delivered.",
        "Delivery charges, gift cards and credit notes do not earn points.",
      ],
    },
    {
      h: "Using points",
      p: [
        r
          ? `1 point is worth ${formatINR(r.point_value_paise)} off.${r.min_bill_paise ? ` Use points on bills of ${formatINR(r.min_bill_paise)} or more` : " Use points on any bill"}${r.max_share_bps ? `, for up to ${r.max_share_bps / 100}% of the bill.` : "."}`
          : "Your points come off your bill; your account page shows what they are worth.",
        "Points come off the price before GST, so GST is charged only on what you pay.",
        "Online, choose to use your points at checkout. In the showroom, tell us your mobile number when you pay.",
      ],
    },
  ];
  if (t?.enabled)
    sections.push({
      h: "Silver and Gold",
      p: [
        `Pay ${formatINR(t.silver_from_paise)} or more in the last 12 months, in the showroom and online together, and you are Silver; ${formatINR(t.gold_from_paise)} or more makes you Gold. Refunds do not count.`,
        `Silver members earn ${times(t.silver_earn_bps)} the points on every bill, Gold members ${times(t.gold_earn_bps)}. A bill keeps the rate it first earned at.`,
        ...(t.gold_early_days > 0
          ? [`Gold members can buy new MAHIB pieces online ${t.gold_early_days === 1 ? "1 day" : `${t.gold_early_days} days`} before everyone else, and get free alterations in the showroom.`]
          : ["Gold members get free alterations in the showroom."]),
        "Your level is checked with every bill and every night. If what you paid in the last 12 months falls below a level, it changes straight away.",
      ],
    });
  sections.push({
    h: "Expiry",
    p: [
      r?.expiry_months
        ? `Points last ${r.expiry_months} months from the day they are earned. The oldest points are used first.`
        : "The oldest points are used first.",
      "You can see your balance, points waiting to become usable and the next expiry date on your account page.",
    ],
  });
  return sections;
}

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const p = POLICIES[(await params).slug];
  return p ? { title: p.title, description: p.intro, alternates: { canonical: `/policies/${(await params).slug}` } } : {};
}

export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();
  const p =
    slug === "points"
      ? { ...policy, sections: [...pointsSections((await getSettings().catch(() => null)) ?? {}), ...policy.sections] }
      : policy;
  return (
    <main className="sf-doc">
      <div className="container sf-doc-inner">
        <div className="section-label">Policies</div>
        <h1 className="sf-doc-title">{p.title}</h1>
        <p className="sf-doc-intro">{p.intro}</p>
        {p.sections.map((s) => (
          <section key={s.h} id={s.h.toLowerCase().replace(/[^a-z0-9]+/g, "-")} className="sf-doc-section">
            <h2>{s.h}</h2>
            {s.p.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </section>
        ))}
        <p className="sf-doc-small">Last updated {UPDATED}.</p>
      </div>
    </main>
  );
}
