"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Look, PointsRules, ProductCard } from "@/lib/catalogue";
import { shop, useShop, type BagLine } from "@/lib/shop-store";
import { formatINR, imageUrl, priceText, whatsappLink } from "@/lib/site";
import { pickable, priceOf, useLive, type Live } from "@/lib/use-live";
import { DeliveryCheck } from "./DeliveryCheck";
import { EarnPoints } from "./EarnPoints";
import { OutfitBox } from "./OutfitBox";
import type { PointsExtras } from "@/lib/extras";
import { AddToBag } from "./ProductCard";
import { recommend } from "@/lib/recommend";
import { RecentlyViewed } from "./RecentlyViewed";
import { WishHeart } from "./WishHeart";

/* Line icons used on the bag page (strokes set in screens.css). */
const I = {
  arrow: (
    <svg className="bx-arrow" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  ),
  trash: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6.5h16M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14M10 10.5v6.5M14 10.5v6.5" />
    </svg>
  ),
  lock: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5" />
    </svg>
  ),
  truck: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3.2v2.8h-7" />
      <circle cx="6.5" cy="17" r="1.8" />
      <circle cx="17" cy="17" r="1.8" />
    </svg>
  ),
  box: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9z" />
      <path d="M3.5 7.5 12 12l8.5-4.5M12 12v9M7.8 5.3l8.5 4.5" />
    </svg>
  ),
  chat: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5.5h16v10H10l-4.5 4v-4H4z" />
      <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" />
    </svg>
  ),
  info: (
    <svg className="bx-info" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.6v.01" />
    </svg>
  ),
};

/** The MRP to cross out beside a price: only for a piece sold at one price in every size (as on the cards). */
function mrpOf(l: Live | undefined, unit: number) {
  const mrp = l?.mrp_paise;
  const one = new Set(l?.sizes.map((s) => s.price_paise)).size === 1;
  return mrp && one && mrp > unit ? mrp : null;
}

/** Why a line can't be ordered as it is, or null when it's fine. */
function problem(line: BagLine, l: Live | undefined) {
  if (!l) return null;
  if (!l.found || l.sold_out) return "Sold out";
  if (l.kind === "fabric") return "Fabric is cut to length in the showroom: ask us on WhatsApp";
  const sizes = pickable(l);
  if (line.size === null && sizes.some((s) => s.size)) return "Choose a size";
  const s = l.sizes.find((x) => x.size === line.size);
  if (!s || s.left <= 0) return "This size is sold out";
  if (s.left < line.qty) return `Only ${s.left} left in this size`;
  return null;
}

/**
 * The bag: every line is checked against live prices and stock. Ordering happens on WhatsApp
 * until online checkout (phone + OTP, payment) is connected; see WEBSITE.md.
 */
export function BagView({
  whatsappNumber,
  siteUrl,
  looks = [],
  suggest = [],
  browseHref = "/mahib",
  points = null,
  deliveryReady = false,
  freeFrom = null,
}: {
  whatsappNumber: string;
  siteUrl: string;
  looks?: Look[];
  /** Every in-stock garment, newest first; ranked here against what is in the bag. */
  suggest?: ProductCard[];
  /** Where "Continue shopping" and "View all" go (the section that has products). */
  browseHref?: string;
  /** Points rules from the ERP, for "Earn X points on this order". */
  points?: PointsRules | null;
  /** True once the ERP can estimate delivery dates by PIN code. */
  deliveryReady?: boolean;
  /** Free delivery from this bag total, from the ERP's Checkout settings (null = none set). */
  freeFrom?: number | null;
}) {
  const { bag } = useShop();
  const live = useLive(bag.map((l) => l.slug));
  const ready = live !== null;

  // Remove, with "Undo" for a few seconds (reel: a mistaken tap shouldn't cost the piece).
  const [removed, setRemoved] = useState<{ line: BagLine; index: number } | null>(null);
  const undoTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(undoTimer.current), []);
  // The phone "To pay" bar shows while the summary's checkout button is out of sight.
  const goRef = useRef<HTMLAnchorElement>(null);
  const [goSeen, setGoSeen] = useState(true);
  const filled = bag.length > 0;
  useEffect(() => {
    const el = goRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setGoSeen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [filled]);
  const removeLine = (line: BagLine) => {
    const index = bag.findIndex((l) => l.slug === line.slug && l.size === line.size);
    shop.remove(line.slug, line.size);
    setRemoved({ line, index });
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setRemoved(null), 6000);
  };
  const undo = removed ? (
    <div className="bx-undo" role="status">
      <span>
        Removed <b>{removed.line.title}</b>
      </span>
      <button
        type="button"
        onClick={() => {
          shop.restore(removed.line, removed.index);
          window.clearTimeout(undoTimer.current);
          setRemoved(null);
        }}
      >
        Undo
      </button>
    </div>
  ) : null;

  const rows = bag.map((line) => {
    const l = live?.[line.slug];
    const sizes = pickable(l);
    // only one size left: it is chosen for the shopper
    const size = line.size ?? (sizes.length === 1 ? sizes[0]!.size : null);
    const unit = priceOf(l, size) ?? line.price_min_paise;
    return { line, l, sizes, size, unit, issue: problem({ ...line, size }, l) };
  });
  const okRows = rows.filter((r) => !r.issue);
  const items = okRows.reduce((n, r) => n + r.line.qty, 0);
  const subtotal = okRows.reduce((n, r) => n + (r.unit ?? 0) * r.line.qty, 0);
  const blocked = rows.some((r) => r.issue);
  // "You save ₹X" against the MRP, only for pieces sold at one price in every size (as on the cards).
  const saved = okRows.reduce((n, r) => {
    const mrp = r.unit != null ? mrpOf(r.l, r.unit) : null;
    return mrp ? n + (mrp - r.unit!) * r.line.qty : n;
  }, 0);

  // Save sizes that were picked automatically (only one left), so checkout orders the right one.
  const autoSized = rows.filter((r) => r.line.size === null && r.size !== null).map((r) => `${r.line.slug}:${r.size}`).join(",");
  useEffect(() => {
    if (!autoSized) return;
    autoSized.split(",").forEach((pair) => {
      const [slug, size] = pair.split(":");
      if (slug && size) shop.setSize(slug, null, size);
    });
  }, [autoSized]);

  const order = whatsappLink(
    whatsappNumber,
    [
      "Hello, I'd like to order:",
      ...okRows.map(
        (r) =>
          `- ${r.line.title}${r.size ? ` · Size ${r.size}` : ""} × ${r.line.qty} — ${formatINR((r.unit ?? 0) * r.line.qty)}\n  ${siteUrl}/product/${r.line.slug}`,
      ),
      `Total: ${formatINR(subtotal)} (${items} ${items === 1 ? "piece" : "pieces"})`,
      "Payment: online / cash on delivery",
    ].join("\n"),
  );

  if (!bag.length)
    return (
      <main className="sf-bag bx">
        <div className="container bx-wrap">
          {undo}
          <div className="bx-empty">
            <span className="bx-empty-art" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <path className="bx-empty-arch" d="M14 118V62C14 30 36 10 60 2c24 8 46 28 46 60v56" />
                <path className="bx-empty-bag" d="M34 58h52l-4 46H38zM46 58v-6a14 14 0 0 1 28 0v6" />
              </svg>
            </span>
            <h1 className="bx-title">Your Bag is Empty</h1>
            <p className="bx-sub">Your next favourite look is waiting to be discovered.</p>
            <div className="bx-empty-links">
              <Link href="/shop" className="bx-btn">
                Shop the Collection {I.arrow}
              </Link>
              <Link href="/mahib" className="bx-btn is-outline">
                Discover MAHIB {I.arrow}
              </Link>
            </div>
            <div className="bx-divider" aria-hidden="true">
              <span>&#10022;</span>
            </div>
          </div>
          <RecentlyViewed variant="cards" />
          <AlsoLike title="You May Also Like" products={suggest.slice(0, 6)} href={browseHref} />
        </div>
      </main>
    );

  const count = bag.reduce((n, l) => n + l.qty, 0);
  const off = !ready || blocked || !items;
  const payBar = !goSeen;
  return (
    <main className="sf-bag bx">
      <div className="container bx-wrap">
        <div className="bx-head">
          <h1 className="bx-title">
            Your Bag <span>({count})</span>
          </h1>
          <Link href={browseHref} className="bx-more">
            Continue Shopping {I.arrow}
          </Link>
        </div>
        {/* What the shopper saves, first thing on the page (owner's Zepto reference, 7 Dec 2026). */}
        {ready && saved > 0 ? (
          <p className="bx-saved-top" role="status">
            You save <b>{formatINR(saved)}</b> on this order
          </p>
        ) : null}
        {undo}
        <div className="bx-grid">
          <ul className="bx-lines">
            {rows.map(({ line, l, sizes, size, unit, issue }) => (
              <li key={`${line.slug}-${line.size ?? ""}`} className={`bx-line${issue ? " has-issue" : ""}`}>
                <Link href={`/product/${line.slug}`} className="bx-line-img">
                  {line.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl(line.thumbnail, "card") ?? ""} alt="" loading="lazy" />
                  ) : null}
                </Link>
                <div className="bx-line-info">
                  {line.look ? <span className="bx-line-look">From the look &ldquo;{line.look}&rdquo;</span> : null}
                  <Link href={`/product/${line.slug}`} className="bx-line-name">
                    {line.title}
                  </Link>
                  <span className="bx-line-price">
                    {unit != null ? formatINR(unit * line.qty) : ""}
                    {unit != null && mrpOf(l, unit) ? <s className="bx-line-mrp">{formatINR(mrpOf(l, unit)! * line.qty)}</s> : null}
                  </span>
                  {/* Size and quantity on the left; Save for later and Remove beside them on the right. */}
                  <div className="bx-ctl">
                    {sizes.some((s) => s.size) ? (
                      <label className="bx-size">
                        <span>Size:</span>
                        <select
                          value={size ?? ""}
                          aria-label={`Size for ${line.title}`}
                          onChange={(e) => e.target.value && e.target.value !== line.size && shop.setSize(line.slug, line.size, e.target.value)}
                        >
                          {size ? null : <option value="">Choose</option>}
                          {sizes.map((s) => (
                            <option key={s.size ?? "one"} value={s.size ?? ""}>
                              {s.size}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <span />
                    )}
                    <button type="button" className="bx-act" onClick={() => shop.saveForLater(line.slug, line.size)}>
                      <span>Save for Later</span>
                    </button>
                    <div className="bx-qty" aria-label="Quantity">
                      <button type="button" aria-label="One less" onClick={() => shop.setQty(line.slug, line.size, line.qty - 1)} disabled={line.qty <= 1}>
                        &minus;
                      </button>
                      <span>{line.qty}</span>
                      <button type="button" aria-label="One more" onClick={() => shop.setQty(line.slug, line.size, line.qty + 1)}>
                        +
                      </button>
                    </div>
                    <button type="button" className="bx-act" onClick={() => removeLine(line)}>
                      {I.trash}
                      <span>Remove</span>
                    </button>
                  </div>
                  {issue ? <p className="bx-issue">{issue}</p> : null}
                </div>
              </li>
            ))}
            <li className="bx-forgot">
              Forgot something? <Link href={browseHref}>Add more pieces</Link>
            </li>
          </ul>

          <div className="bx-side">
            <aside className="bx-card bx-summary" aria-label="Order summary">
              <h2>Order Summary</h2>
              <div className="bx-sum-row">
                <span>
                  Subtotal ({items} {items === 1 ? "item" : "items"})
                </span>
                <span>{ready ? formatINR(subtotal) : "…"}</span>
              </div>
              <div className="bx-sum-row">
                <span title="Worked out from your address at checkout">Delivery {I.info}</span>
                <span>{ready && freeFrom && subtotal >= freeFrom ? "Free" : "Calculated at checkout"}</span>
              </div>
              {ready && subtotal > 0 ? <FreeDeliveryBar subtotal={subtotal} from={freeFrom} /> : null}
              <div className="bx-sum-row is-total">
                <span>Total</span>
                <span>{ready ? formatINR(subtotal) : "…"}</span>
              </div>
              {ready && saved > 0 ? (
                <p className="bx-saved">
                  You save <b>{formatINR(saved)}</b> on MRP (was {formatINR(subtotal + saved)})
                </p>
              ) : null}
              {ready ? <EarnPoints amountPaise={subtotal} rules={points} what="on this order" /> : null}
              {ready ? <OutfitBox categories={okRows.map((r) => r.line.category)} rules={points as (PointsRules & PointsExtras) | null} /> : null}
              {ready && deliveryReady && items ? <DeliveryCheck compact /> : null}
              <Link ref={goRef} href="/checkout" className={`bx-btn is-block${off ? " is-off" : ""}`} aria-disabled={off}>
                {I.lock}
                {blocked ? "Fix your bag to continue" : "Proceed to Checkout"} {I.arrow}
              </Link>
              <p className="bx-note">
                Prefer to chat?{" "}
                <a href={off ? undefined : order} target="_blank" rel="noopener noreferrer">
                  Order on WhatsApp
                </a>
              </p>
            </aside>
            <ul className="bx-trust">
              <li>
                {I.truck}
                <span>Cash on Delivery Available</span>
              </li>
              <li>
                {I.box}
                <span>Delivered Across India &amp; Abroad</span>
              </li>
              <li>
                {I.chat}
                <span>Size Help &amp; Support</span>
              </li>
            </ul>
          </div>
        </div>
        <CompleteYourLook looks={looks} inBag={bag.map((l) => l.slug)} suggest={suggest} href={browseHref} />
      </div>
      {/* Phones: the amount and the way on stay at the bottom while the summary's button is out of
          sight (owner's Zepto reference, 7 Dec 2026); CSS shows it on phones only. */}
      {payBar ? (
        <div className="bx-paybar" role="region" aria-label="To pay">
          <span className="bx-paybar-sum">
            <small>To pay</small>
            <b>{ready ? formatINR(subtotal) : "…"}</b>
          </span>
          <Link href="/checkout" className={`bx-paybar-go${off ? " is-off" : ""}`} aria-disabled={off}>
            {blocked ? "Fix your bag" : "Checkout"} {I.arrow}
          </Link>
        </div>
      ) : null}
    </main>
  );
}

/** How far the bag is from free delivery: a gold bar that fills, then a tick once it is reached. */
function FreeDeliveryBar({ subtotal, from }: { subtotal: number; from: number | null }) {
  if (!from) return null;
  const left = from - subtotal;
  const done = left <= 0;
  return (
    <div className={`bx-free${done ? " is-done" : ""}`} role="status">
      <p>
        {done ? (
          <>
            <b>You&rsquo;ve got free delivery</b> across India
          </>
        ) : (
          <>
            Add <b>{formatINR(left)}</b> more for free delivery across India
          </>
        )}
      </p>
      <span className="bx-free-track" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (subtotal / from) * 100)}%` }} />
      </span>
    </div>
  );
}

/** A row of product cards with a heart and Add to bag (bag page). */
function AlsoLike({ title, products, href }: { title: string; products: ProductCard[]; href: string }) {
  if (!products.length) return null;
  return (
    <section className="bx-section" aria-label={title}>
      <div className="bx-section-head">
        <h2>{title}</h2>
        <Link href={href} className="bx-more">
          View All {I.arrow}
        </Link>
      </div>
      <div className="bx-cards">
        {products.slice(0, 6).map((p) => (
          <article key={p.slug} className="bx-pcard">
            <Link href={`/product/${p.slug}`} className="bx-pcard-img" aria-label={p.title}>
              {p.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl(p.thumbnail, "card") ?? ""} alt="" loading="lazy" />
              ) : null}
            </Link>
            <WishHeart product={p} />
            <Link href={`/product/${p.slug}`} className="bx-pcard-name">
              {p.title}
            </Link>
            <span className="bx-pcard-price">{priceText(p)}</span>
            <AddToBag product={p} />
          </article>
        ))}
      </div>
    </section>
  );
}

/** Pieces that go with what is in the bag: from the same outfits first, then categories that are
 * worn together, matching colours and a similar price (src/lib/recommend.ts). Titled "Complete
 * Your Look" when something in the bag belongs to an outfit. */
function CompleteYourLook({ looks, inBag, suggest, href }: { looks: Look[]; inBag: string[]; suggest: ProductCard[]; href: string }) {
  const have = new Set(inBag);
  const basis = suggest.filter((p) => have.has(p.slug));
  for (const l of looks) for (const piece of l.pieces) if (have.has(piece.product.slug) && !basis.some((b) => b.slug === piece.product.slug)) basis.push(piece.product);
  const pool = [...suggest];
  for (const l of looks) for (const piece of l.pieces) if (!pool.some((p) => p.slug === piece.product.slug)) pool.push(piece.product);
  const picks = recommend(basis, pool, looks, "complete", 6);
  const inOutfit = looks.some((l) => l.pieces.some((p) => have.has(p.product.slug)));
  return <AlsoLike title={inOutfit ? "Complete Your Look" : "You May Also Like"} products={picks} href={href} />;
}
