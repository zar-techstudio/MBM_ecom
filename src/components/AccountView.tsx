"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { STATUS_TEXT, type Order } from "@/lib/account";
import { showroomBills, useGoldEarly, useOrders, usePoints, useRules } from "@/lib/account-data";
import { formatINR, imageUrl } from "@/lib/site";
import { goldOnlyUntil, openDay } from "@/lib/tiers";
import { useShop } from "@/lib/shop-store";
import { AccountShell, Chevron, OrderSteps, SignOutButton, StatusChip, day, isOpen, shopWhatsApp } from "./account/AccountShell";
import { TierPanel } from "./account/TierPanel";
import { LoyaltyCard } from "./LoyaltyCard";
import { ProductCard } from "./ProductCard";

const ICON = {
  bag: <path d="M5.5 8h13l-1 12h-11zM9 8V6.5a3 3 0 0 1 6 0V8" />,
  receipt: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3" />,
  heart: <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />,
  scissors: (
    <>
      <circle cx="6" cy="18" r="2.6" />
      <circle cx="18" cy="18" r="2.6" />
      <path d="M7.8 16 17 3M16.2 16 7 3" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />,
  pin: (
    <>
      <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  chat: <path d="M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5" />,
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8v.1" />
    </>
  ),
};

const Icon = ({ d }: { d: ReactNode }) => (
  <svg className="ac-ic" viewBox="0 0 24 24" aria-hidden="true">
    {d}
  </svg>
);

const thumb = (o: Order) => o.items.find((i) => i.product?.thumbnail)?.product?.thumbnail ?? null;

/**
 * My account (owner's plan, 7 Dec 2026): the member card, four quick tiles, the order on its way,
 * the latest purchases (online orders and showroom bills together) and the rest one tap away.
 * Each topic has its own page under /account.
 */
export function AccountView() {
  return (
    <AccountShell title="" back={false}>
      {(me) => <Dashboard name={me.name} phone={me.phone} />}
    </AccountShell>
  );
}

function Dashboard({ name, phone }: { name: string | null; phone: string | null }) {
  const orders = useOrders(true);
  const points = usePoints(true);
  const rules = useRules(true);
  const gold = useGoldEarly(points?.tier === "gold");
  const goldItems = (gold?.items ?? []).filter((p) => goldOnlyUntil(p.gold_until));
  const { bag, wish } = useShop();
  const first = name?.split(" ")[0];
  const active = orders?.find((o) => isOpen(o.status)) ?? null;
  const bills = showroomBills(points);
  const recent = [
    ...(orders ?? []).map((o) => ({ key: o.code, at: o.placed_at, order: o })),
    ...bills.map((b) => ({ key: b.bill, at: b.at, bill: b })),
  ]
    .filter((r) => !(active && "order" in r && r.order?.code === active.code))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 3);

  return (
    <>
      <div className="ac-hello">
        <div>
          <h1 className="ac-title">{first ? `Hello, ${first}.` : "Hello."}</h1>
          <p className="ac-intro">Welcome to your MAQDOOM’S account.</p>
        </div>
        <span className="ac-avatar" aria-hidden="true">
          {(first ?? "M").slice(0, 1).toUpperCase()}
        </span>
      </div>

      {/* Desktop (account.css): the card on the left, the rest on the right; phones read top to bottom. */}
      <div className="ac-dash">
        <div className="ac-dash-card">
          {points ? (
            <>
              <LoyaltyCard
                name={name}
                phone={phone}
                points={points.balance}
                worthPaise={points.balance * points.point_value_paise}
                pending={points.pending}
                pendingUntil={points.pending_until}
                memberCode={points.member_code}
                tier={rules?.tiers?.enabled ? points.tier : undefined}
              />
              <TierPanel points={points} rules={rules?.tiers} />
              <Link href="/account/rewards" className="ac-btn is-gold ac-rewards-btn">
                My rewards
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
            </>
          ) : null}
        </div>

        <div className="ac-dash-main">
          <nav className="ac-tiles" aria-label="Quick links">
            <Link href="/account/purchases" className="ac-tile">
              <Icon d={ICON.receipt} />
              <strong>My purchases</strong>
              <small>Online &amp; showroom</small>
            </Link>
            <Link href="/wishlist" className="ac-tile">
              <Icon d={ICON.heart} />
              <strong>Wishlist</strong>
              <small>{wish.length ? `${wish.length} saved` : "Your favourites"}</small>
            </Link>
            <Link href="/bag" className="ac-tile">
              <Icon d={ICON.bag} />
              <strong>My bag</strong>
              <small>{bag.length ? `${bag.reduce((n, l) => n + l.qty, 0)} in bag` : "Empty"}</small>
            </Link>
            <a href={shopWhatsApp("I'd like to book a custom tailoring appointment.")} className="ac-tile" target="_blank" rel="noopener noreferrer">
              <Icon d={ICON.scissors} />
              <strong>Tailoring</strong>
              <small>Book on WhatsApp</small>
            </a>
          </nav>

          {goldItems.length ? (
            <section className="ac-section" aria-label="New for Gold">
              <div className="ac-section-head">
                <h2>New for Gold</h2>
              </div>
              <p className="ac-muted">Yours to buy first. Everyone else can buy them from {openDay(goldOnlyUntil(goldItems[0].gold_until)!)}.</p>
              <div className="sf-rail-row ac-gold-row">
                {goldItems.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            </section>
          ) : null}

          {active ? (
            <section className="ac-section" aria-label="Order on its way">
              <div className="ac-section-head">
                <h2>Your order</h2>
                <StatusChip status={active.status} text={STATUS_TEXT[active.status]} />
              </div>
              <Link href={`/orders/${active.code}`} className="ac-order">
                <OrderThumb src={thumb(active)} />
                <span className="ac-order-text">
                  <strong>{active.items[0]?.title ?? `Order ${active.code}`}</strong>
                  <span>
                    {active.code} · {day(active.placed_at)}
                    {active.items.length > 1 ? ` · ${active.items.length} pieces` : ""}
                  </span>
                </span>
                <Chevron />
              </Link>
              <OrderSteps status={active.status} />
            </section>
          ) : null}

          <section className="ac-section" aria-label="Recent purchases">
            <div className="ac-section-head">
              <h2>Recent purchases</h2>
              {recent.length ? (
                <Link href="/account/purchases" className="ac-more">
                  View all <Chevron />
                </Link>
              ) : null}
            </div>
            {orders === undefined && points === undefined ? (
              <p className="ac-muted">Loading…</p>
            ) : recent.length ? (
              <ul className="ac-rows">
                {recent.map((r) =>
                  "order" in r && r.order ? (
                    <li key={r.key}>
                      <Link href={`/orders/${r.order.code}`} className="ac-row">
                        <OrderThumb src={thumb(r.order)} />
                        <span className="ac-row-text">
                          <strong>Order {r.order.code}</strong>
                          <span>
                            Online · {day(r.order.placed_at)} · {formatINR(r.order.total_paise)}
                          </span>
                        </span>
                        <StatusChip status={r.order.status} text={STATUS_TEXT[r.order.status]} />
                      </Link>
                    </li>
                  ) : "bill" in r && r.bill ? (
                    <li key={r.key}>
                      <Link href="/account/purchases?tab=showroom" className="ac-row">
                        <span className="ac-thumb is-bill" aria-hidden="true">
                          <Icon d={ICON.receipt} />
                        </span>
                        <span className="ac-row-text">
                          <strong>Bill {r.bill.bill}</strong>
                          <span>Showroom · {day(r.bill.at)}</span>
                        </span>
                        <span className="ac-pts">+{r.bill.points} pts</span>
                      </Link>
                    </li>
                  ) : null,
                )}
              </ul>
            ) : (
              <div className="ac-empty">
                <p>No purchases yet. Showroom bills on your number show here too, with the points they earned.</p>
                <div className="ac-empty-actions">
                  <Link href="/shop" className="ac-btn">
                    Shop the collection
                  </Link>
                  <Link href="/mahib" className="ac-btn is-line">
                    Explore MAHIB
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Desktop has these in the menu on the left. */}
      <section className="ac-section ac-phone-only" aria-label="Manage your account">
        <h2>Manage your account</h2>
        <ul className="ac-menu">
          <MenuRow href="/account/rewards" icon={ICON.star} title="Rewards & points" sub="Points, what they’re worth, history" />
          <MenuRow href="/account/addresses" icon={ICON.pin} title="Saved addresses" sub="Where we deliver your orders" />
          <MenuRow href="/account/addresses#messages" icon={ICON.chat} title="WhatsApp messages" sub="Order updates and bag reminders" />
          <MenuRow href="/account/profile" icon={ICON.user} title="Profile" sub="Name, mobile and email" />
          <MenuRow href={shopWhatsApp("I need help with my account.")} icon={ICON.help} title="Help" sub="Chat with us on WhatsApp" external />
        </ul>
      </section>

      <div className="ac-phone-only">
        <SignOutButton />
      </div>
    </>
  );
}

function MenuRow({ href, icon, title, sub, external }: { href: string; icon: ReactNode; title: string; sub: string; external?: boolean }) {
  const inner = (
    <>
      <span className="ac-menu-ic">
        <Icon d={icon} />
      </span>
      <span className="ac-row-text">
        <strong>{title}</strong>
        <span>{sub}</span>
      </span>
      <Chevron />
    </>
  );
  return (
    <li>
      {external ? (
        <a href={href} className="ac-row" target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <Link href={href} className="ac-row">
          {inner}
        </Link>
      )}
    </li>
  );
}

export function OrderThumb({ src }: { src: string | null }) {
  return (
    <span className="ac-thumb" aria-hidden="true">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl(src, "card") ?? ""} alt="" loading="lazy" />
      ) : (
        <Icon d={ICON.bag} />
      )}
    </span>
  );
}
