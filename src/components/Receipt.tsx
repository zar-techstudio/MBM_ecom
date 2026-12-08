"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Order } from "@/lib/account";
import { SITE_NAME, formatINR } from "@/lib/site";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Bars for the order number: a barcode-style strip drawn from its letters (for looks; the order
 * number is printed under it). Each character gives three bars of varying width. */
function bars(code: string) {
  const out: { w: number; gap: number }[] = [];
  for (const ch of `*${code}*`) {
    const n = ch.charCodeAt(0);
    out.push({ w: 1 + (n % 3), gap: 1 + ((n >> 2) % 2) }, { w: 1 + ((n >> 1) % 2), gap: 1 + ((n >> 3) % 3) }, { w: 2 + ((n >> 4) % 2), gap: 2 });
  }
  return out;
}

const pay = (o: Order) => (o.method === "cod" ? "Pay on delivery" : "Paid online");

/**
 * Order placed (the "Kitchen" UI reel, 7 Dec 2026: a checkout that prints a receipt the moment the
 * payment goes through): after the thank-you mark, a small printer prints a paper receipt that slides
 * down: the order, each piece, the total, how it is paid, the points, a barcode-style strip of the
 * order number. "Save as picture" draws the same receipt as a PNG; "View invoice" once there is one.
 * Shoppers who prefer less motion see it printed already (motion is in CSS).
 */
export function Receipt({ order, points }: { order: Order; points: number }) {
  const [stage, setStage] = useState<"waiting" | "printing" | "done">("waiting");
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = window.setTimeout(() => setStage(still ? "done" : "printing"), still ? 0 : 1900);
    const b = still ? 0 : window.setTimeout(() => setStage("done"), 1900 + 2300);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);

  const strip = bars(order.code);
  return (
    <div className={`rc is-${stage}`} aria-live="polite">
      <div className="rc-printer" aria-hidden="true">
        <span className="rc-light" />
        <span className="rc-status">{stage === "done" ? "Receipt printed" : "Printing your receipt…"}</span>
        <span className="rc-slot" />
      </div>
      <div className="rc-feed">
        <article className="rc-paper" aria-label={`Receipt for order ${order.code}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="rc-logo" src="/images/header_navbar.webp" alt={SITE_NAME} width={140} height={46} />
          <p className="rc-small">Charminar, Hyderabad · since 1895</p>
          <p className="rc-rule" aria-hidden="true" />
          <dl className="rc-meta">
            <div>
              <dt>Order</dt>
              <dd>{order.code}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{when(order.placed_at)}</dd>
            </div>
          </dl>
          <p className="rc-rule" aria-hidden="true" />
          <ul className="rc-items">
            {order.items.map((it, i) => (
              <li key={i}>
                <span>
                  {it.title}
                  <small>{it.size ? `Size ${it.size}` : "One size"}</small>
                </span>
                <b>{formatINR(it.final_paise)}</b>
              </li>
            ))}
          </ul>
          <p className="rc-rule" aria-hidden="true" />
          <dl className="rc-sum">
            <div>
              <dt>Items</dt>
              <dd>{formatINR(order.subtotal_paise)}</dd>
            </div>
            {order.discount_paise ? (
              <div>
                <dt>Discount</dt>
                <dd>&minus;{formatINR(order.discount_paise)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Delivery</dt>
              <dd>{order.delivery_paise ? formatINR(order.delivery_paise) : "Free"}</dd>
            </div>
            <div className="is-total">
              <dt>Total</dt>
              <dd>{formatINR(order.total_paise)}</dd>
            </div>
          </dl>
          <p className="rc-pay">{pay(order)}</p>
          {points > 0 ? <p className="rc-points">You earn {points} points on this order</p> : null}
          <div className="rc-bars" aria-hidden="true">
            {strip.map((b, i) => (
              <i key={i} style={{ width: b.w * 2, marginRight: b.gap * 2 }} />
            ))}
          </div>
          <p className="rc-code">{order.code}</p>
          <p className="rc-thanks">Thank you for shopping with us</p>
        </article>
      </div>
      <div className="rc-actions">
        <button type="button" className="co-link" onClick={() => saveReceipt(order, points)}>
          Save as picture
        </button>
        {order.bill ? (
          <Link href={`/orders/${order.code}/invoice`} className="co-link">
            View invoice
          </Link>
        ) : null}
      </div>
    </div>
  );
}

/** Draws the receipt on a canvas and saves it as a PNG (no extra library). */
async function saveReceipt(order: Order, points: number) {
  const W = 600;
  const pad = 40;
  const lines = 15 + order.items.length * 2 + (order.discount_paise ? 1 : 0) + (points > 0 ? 1 : 0);
  const H = 260 + lines * 34;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return;
  g.fillStyle = "#fffdf8";
  g.fillRect(0, 0, W, H);
  const logo = new Image();
  logo.src = "/images/header_navbar.webp";
  await new Promise((r) => {
    logo.onload = r;
    logo.onerror = r;
  });
  let y = 40;
  if (logo.naturalWidth) {
    const h = 70;
    const w = (logo.naturalWidth / logo.naturalHeight) * h;
    g.drawImage(logo, (W - w) / 2, y, w, h);
    y += h + 16;
  }
  const text = (s: string, x: number, align: CanvasTextAlign, font: string, color = "#2a211b") => {
    g.font = font;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
  };
  const row = (l: string, r: string, bold = false) => {
    text(l, pad, "left", `${bold ? "700 " : ""}22px Georgia, serif`);
    text(r, W - pad, "right", `${bold ? "700 " : ""}22px Georgia, serif`);
    y += 34;
  };
  const rule = () => {
    g.strokeStyle = "#c9b79a";
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(pad, y - 18);
    g.lineTo(W - pad, y - 18);
    g.stroke();
    g.setLineDash([]);
    y += 10;
  };
  text("Charminar, Hyderabad · since 1895", W / 2, "center", "18px Georgia, serif", "#7a7066");
  y += 40;
  rule();
  row("Order", order.code);
  row("Date", when(order.placed_at));
  rule();
  for (const it of order.items) {
    row(it.title.length > 34 ? `${it.title.slice(0, 33)}…` : it.title, formatINR(it.final_paise));
    text(it.size ? `Size ${it.size}` : "One size", pad, "left", "18px Georgia, serif", "#7a7066");
    y += 30;
  }
  rule();
  row("Items", formatINR(order.subtotal_paise));
  if (order.discount_paise) row("Discount", `-${formatINR(order.discount_paise)}`);
  row("Delivery", order.delivery_paise ? formatINR(order.delivery_paise) : "Free");
  row("Total", formatINR(order.total_paise), true);
  y += 6;
  text(pay(order), W / 2, "center", "700 20px Georgia, serif", "#6e1f2a");
  y += 32;
  if (points > 0) {
    text(`You earn ${points} points on this order`, W / 2, "center", "20px Georgia, serif", "#1f6b3e");
    y += 34;
  }
  let x = 0;
  const strip = bars(order.code);
  const total = strip.reduce((n, b) => n + b.w * 3 + b.gap * 3, 0);
  x = (W - total) / 2;
  g.fillStyle = "#2a211b";
  for (const b of strip) {
    g.fillRect(x, y, b.w * 3, 60);
    x += b.w * 3 + b.gap * 3;
  }
  y += 90;
  text(order.code, W / 2, "center", "20px monospace");
  y += 34;
  text("Thank you for shopping with us", W / 2, "center", "italic 20px Georgia, serif", "#6b6258");
  // trim the unused paper below the last line
  const out = document.createElement("canvas");
  out.width = W;
  out.height = Math.min(H, Math.ceil(y + 36));
  out.getContext("2d")?.drawImage(c, 0, 0);
  const url = out.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `MAQDOOMS-order-${order.code}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
