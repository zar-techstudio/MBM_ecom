"use client";

import type { Order } from "@/lib/account";

/** The message fits what was bought: wedding wear, MAHIB, fabric, or anything else. */
function words(order: Order, first: string | null) {
  const cards = order.items.map((i) => i.product).filter((p) => p != null);
  const names = order.items.map((i) => `${i.title} ${i.product?.category.name ?? ""}`).join(" ");
  if (/sherwani|groom|safa|kalgi|pagdi|wedding|nikah|baraat/i.test(names))
    return {
      title: first ? `Thank you, ${first}.` : "Thank you.",
      text: "Your big day just got a little closer. We're preparing your pieces with the same care we've given grooms since 1895.",
    };
  if (cards.some((p) => p.category.section === "mahib"))
    return {
      title: "A piece made by hand, now yours.",
      text: `Thank you for choosing MAHIB${first ? `, ${first}` : ""}. Every detail is checked by hand before it leaves us.`,
    };
  if (cards.length && cards.every((p) => p.kind === "fabric"))
    return {
      title: first ? `You've chosen well, ${first}.` : "You've chosen well.",
      text: "Good cloth makes the tailor's work easy. Your fabric is being measured, folded and packed now.",
    };
  return {
    title: first ? `Thank you, ${first}.` : "Thank you.",
    text: "Your order is in good hands. Every piece is checked by hand before it is packed, the way we have done it since 1895.",
  };
}

/**
 * Order placed: the round emblem rises inside a gold ring that draws itself, a gold thread stitches a
 * tick beneath it and a little gold dust settles; then a message chosen for what was bought, with the
 * shopper's first name. About 2 seconds; still for shoppers who prefer less motion (motion.css).
 */
export function ThankYou({ order, name }: { order: Order; name: string | null }) {
  const first = name?.trim().split(/\s+/)[0] || null;
  const w = words(order, first);
  return (
    <div className="ty" role="status">
      <div className="ty-mark" aria-hidden="true">
        <svg className="ty-ring" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="47" pathLength={100} />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/favicon.webp" alt="" />
        <span className="ty-dust">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} style={{ "--a": `${i * 36 + 12}deg`, "--d": `${54 + (i % 3) * 10}px` } as React.CSSProperties} />
          ))}
        </span>
      </div>
      <svg className="ty-thread" viewBox="0 0 120 30" aria-hidden="true">
        <path pathLength={100} d="M4 17H60l9 8 20-21" />
      </svg>
      <h2 className="ty-title">{w.title}</h2>
      <p className="ty-msg">{w.text}</p>
      <p className="ty-next">We&rsquo;ll message you on WhatsApp as your order moves.</p>
    </div>
  );
}
