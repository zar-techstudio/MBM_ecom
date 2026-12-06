"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { STATUS_TEXT, type Order } from "@/lib/account";
import { showroomBills, useOrders, usePoints } from "@/lib/account-data";
import { formatINR } from "@/lib/site";
import { OrderThumb } from "../AccountView";
import { AccountShell, Chevron, OrderSteps, StatusChip, day, isOpen, shopWhatsApp } from "./AccountShell";

type Tab = "all" | "online" | "showroom";

/** My purchases: the order on its way first, then online orders and showroom bills (one number, one list). */
export function PurchasesView() {
  return (
    <AccountShell title="My purchases" intro="Your online orders and showroom bills in one place.">
      {() => <Purchases />}
    </AccountShell>
  );
}

const thumb = (o: Order) => o.items.find((i) => i.product?.thumbnail)?.product?.thumbnail ?? null;
const pieces = (o: Order) => (o.items.length === 1 ? o.items[0].title : `${o.items.length} pieces`);

function Purchases() {
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>(params.get("tab") === "showroom" ? "showroom" : params.get("tab") === "online" ? "online" : "all");
  const orders = useOrders(true);
  const points = usePoints(true);
  const bills = showroomBills(points);
  const loading = orders === undefined || points === undefined;
  const active = (orders ?? []).filter((o) => isOpen(o.status));
  const rest = (orders ?? []).filter((o) => !isOpen(o.status));

  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: "all", label: "All", n: (orders?.length ?? 0) + bills.length },
    { id: "online", label: "Online orders", n: orders?.length ?? 0 },
    { id: "showroom", label: "Showroom bills", n: bills.length },
  ];

  return (
    <>
      <div className="ac-tabs" role="tablist" aria-label="Show">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`ac-tab${tab === t.id ? " is-on" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
            {loading ? "" : ` (${t.n})`}
          </button>
        ))}
      </div>

      {loading ? <p className="ac-muted">Loading…</p> : null}

      {!loading && tab !== "showroom" && active.length ? (
        <section className="ac-section" aria-label="On its way">
          <h2>{active.length === 1 ? "On its way" : "On their way"}</h2>
          {active.map((o) => (
            <div key={o.code} className="ac-active">
              <Link href={`/orders/${o.code}`} className="ac-order">
                <OrderThumb src={thumb(o)} />
                <span className="ac-order-text">
                  <strong>{pieces(o)}</strong>
                  <span>
                    Order {o.code} · {day(o.placed_at)} · {formatINR(o.total_paise)}
                  </span>
                </span>
                <StatusChip status={o.status} text={STATUS_TEXT[o.status]} />
              </Link>
              <OrderSteps status={o.status} />
              <Link href={`/orders/${o.code}`} className="ac-btn is-line ac-center">
                {o.awb ? "Track and view details" : "View details"}
              </Link>
            </div>
          ))}
        </section>
      ) : null}

      {!loading && tab !== "showroom" ? (
        <section className="ac-section" aria-label="Online orders">
          <h2>Online orders</h2>
          {rest.length ? (
            <ul className="ac-rows">
              {rest.map((o) => (
                <li key={o.code}>
                  <Link href={`/orders/${o.code}`} className="ac-row">
                    <OrderThumb src={thumb(o)} />
                    <span className="ac-row-text">
                      <strong>Order {o.code}</strong>
                      <span>
                        {pieces(o)} · {day(o.placed_at)} · {formatINR(o.total_paise)}
                      </span>
                    </span>
                    <StatusChip status={o.status} text={STATUS_TEXT[o.status]} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ac-muted">{active.length ? "No earlier online orders." : "No online orders yet."}</p>
          )}
        </section>
      ) : null}

      {!loading && tab !== "online" ? (
        <section className="ac-section" aria-label="Showroom bills">
          <h2>Showroom bills</h2>
          {bills.length ? (
            <ul className="ac-rows">
              {bills.map((b) => (
                <li key={b.bill} className="ac-row is-static">
                  <span className="ac-thumb is-bill" aria-hidden="true">
                    <svg className="ac-ic" viewBox="0 0 24 24">
                      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3" />
                    </svg>
                  </span>
                  <span className="ac-row-text">
                    <strong>Bill {b.bill}</strong>
                    <span>Showroom · {day(b.at)}</span>
                  </span>
                  <span className="ac-pts">+{b.points} pts</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ac-muted">Bills from the showroom on your mobile number show here, with the points they earned.</p>
          )}
        </section>
      ) : null}

      <a href={shopWhatsApp("I need help with an order.")} className="ac-strip" target="_blank" rel="noopener noreferrer">
        <span>
          <strong>Need help with an order?</strong>
          <small>Chat with us on WhatsApp</small>
        </span>
        <Chevron />
      </a>
    </>
  );
}
