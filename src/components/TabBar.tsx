"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useShop } from "@/lib/shop-store";
import { formatINR } from "@/lib/site";

/* Pages with their own buy bar at the bottom (product, bag, checkout) and one-off pages don't
 * get the tab bar. */
const HIDDEN = /^\/(product|bag|checkout|review)(\/|$)|^\/orders\/[^/]+\/invoice/;

type Tab = { href: string; label: string; match: RegExp; tone: string; icon: React.ReactNode | null };

const TABS: Tab[] = [
  {
    href: "/",
    label: "Home",
    match: /^\/$/,
    tone: "ivory",
    icon: <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />,
  },
  {
    href: "/shop",
    label: "Shop",
    match: /^\/(shop|search)(\/|$)/,
    tone: "ivory",
    icon: <path d="M9 4c.4 1.5 1.6 2.5 3 2.5S14.6 5.5 15 4l4.5 2-1.5 4.5-2-.8V20H8V9.7l-2 .8L4.5 6z" />,
  },
  {
    href: "/mahib",
    label: "MAHIB",
    match: /^\/mahib(\/|$)/,
    tone: "mahib",
    // the owner's MAHIB knot (public/images/mahib-icon.svg), coloured like the other icons
    icon: null,
  },
  {
    href: "/bag",
    label: "Bag",
    match: /^\/bag(\/|$)/,
    tone: "sand",
    icon: <path d="M5.5 8h13l-1 12h-11zM9 8V6.5a3 3 0 0 1 6 0V8" />,
  },
  {
    href: "/account",
    label: "Account",
    match: /^\/(account|orders|wishlist)(\/|$)/,
    tone: "sand",
    icon: (
      <>
        <circle cx="12" cy="8.5" r="3.5" />
        <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
      </>
    ),
  },
];

/**
 * The bubble's outline (viewBox 80 × 53, the bar's top edge at y 52): a ring on a neck that flares
 * out along the bar. Over the first and last tabs the bar's rounded end curves away under the
 * outer flare, so that side only gets a short fillet that meets the curve.
 */
function stemEdge(i: number) {
  const left = i === 0 ? "M23 55C28 53 31 48 31 39.9" : "M0 52C20 52 31 50 31 39.9";
  const right = i === TABS.length - 1 ? "C49 48 52 53 57 55" : "C49 50 60 52 80 52";
  return `${left}A20 20 0 1 1 49 39.9${right}`;
}

function TabIcon({ tab }: { tab: Tab }) {
  return tab.icon ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {tab.icon}
    </svg>
  ) : (
    <span className="mahib-mark" aria-hidden="true" />
  );
}

/**
 * Phones: the main places always one tap away along the bottom (visible tabs beat a hidden
 * menu in the research reels: Spotify, Redbooth). Sets `has-tabbar` on <html> so floating buttons
 * and page bottoms make room (screens.css).
 *
 * Floating rounded bar (owner, 6 Dec 2026). Tapping a tab lifts its icon into a gold bubble that
 * rises out of the bar on a curved stem (owner's reel); tapping another while it is up dips it
 * into the bar and slides it across; after a moment it sinks back into the bar (motion.css). The
 * current place is the maroon tab with a gold underline.
 */
export function TabBar({ freeFrom = null }: { freeFrom?: number | null }) {
  const path = usePathname() || "/";
  const { bag } = useShop();
  const show = !HIDDEN.test(path);
  const pieces = bag.reduce((n, l) => n + l.qty, 0);
  // Free delivery progress above the bar while the bag has pieces (reels: on the browsing pages, not
  // only in the bag). Saved bag prices; the bag and checkout work out the real amount.
  const bagTotal = bag.reduce((n, l) => n + (l.price_min_paise ?? 0) * l.qty, 0);
  // Only while browsing; on account and form pages it would sit over buttons.
  const browsing = /^\/($|shop|mahib|search|wishlist)/.test(path);
  const free = freeFrom && pieces && browsing ? { done: bagTotal >= freeFrom, left: freeFrom - bagTotal } : null;
  // On the home page the bar comes up once the shopper scrolls, so it never covers the hero buttons.
  const home = path === "/";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!home) return;
    const on = () => setScrolled(window.scrollY > 80);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [home]);

  useEffect(() => {
    document.documentElement.classList.toggle("has-tabbar", show);
    return () => document.documentElement.classList.remove("has-tabbar");
  }, [show]);

  // The tint and the maroon tab follow a tap at once, not when the next page arrives.
  const current = TABS.findIndex((t) => t.match.test(path));
  const [tapped, setTapped] = useState<{ index: number; from: string } | null>(null);
  const index = tapped && tapped.from === path ? tapped.index : current;

  // The bubble: up on a tap, down again after a moment.
  const [pop, setPop] = useState<number | null>(null);
  const [sinking, setSinking] = useState(false);
  const timers = useRef<number[]>([]);
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);
  const tap = (i: number) => {
    setTapped({ index: i, from: path });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clear();
    setPop(i);
    setSinking(false);
    timers.current = [
      window.setTimeout(() => setSinking(true), 1100),
      window.setTimeout(() => {
        setPop(null);
        setSinking(false);
      }, 1450),
    ];
  };

  // Tell the page (for the floating WhatsApp button, motion.css) when the bar is tucked away and
  // when the bubble is up over Bag or Account; plain classes, so older phones get it too.
  const tucked = show && home && !scrolled;
  const lift = show && pop != null && pop >= TABS.length - 2;
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("tabbar-tucked", tucked);
    root.classList.toggle("tabbar-lift", lift);
    return () => root.classList.remove("tabbar-tucked", "tabbar-lift");
  }, [tucked, lift]);

  const bubble = useRef<HTMLSpanElement>(null);
  const last = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = bubble.current;
    const from = last.current;
    last.current = pop;
    if (!el || from == null || pop == null || from === pop) return;
    // dip into the bar, glide across stretched, rise at the new tab with a little bounce
    const at = (i: number, extra = "") => `translateX(${i * 100}%) ${extra}`;
    const mid = (from + pop) / 2;
    el.animate(
      [
        { transform: at(from) },
        { transform: at(from, "translateY(30%) scale(0.72, 0.6)"), offset: 0.22 },
        { transform: at(mid, "translateY(36%) scale(1.25, 0.55)"), offset: 0.5 },
        { transform: at(pop, "translateY(-6%) scale(0.96, 1.06)"), offset: 0.82 },
        { transform: at(pop) },
      ],
      { duration: 560, easing: "cubic-bezier(0.33, 1, 0.68, 1)" },
    );
  }, [pop]);

  if (!show) return null;
  const on = TABS[index];
  const up = pop == null ? null : TABS[pop];
  return (
    <nav className={`tabbar tone-${on?.tone ?? "ivory"}${home && !scrolled ? " is-tucked" : ""}`} aria-label="Main">
      {free && pop == null ? (
        <Link href="/bag" className={`tabbar-free${free.done ? " is-done" : ""}`}>
          {free.done ? "Your bag gets free delivery" : `${formatINR(free.left)} more for free delivery`}
        </Link>
      ) : null}
      {up ? (
        <span ref={bubble} className="tabbar-bubble" style={{ transform: `translateX(${pop! * 100}%)` }} aria-hidden="true">
          <span className={`tabbar-bubble-in${sinking ? " is-sinking" : ""}`}>
            <svg className="tabbar-stem" viewBox="0 0 80 53" preserveAspectRatio="none">
              <path className="tabbar-stem-fill" d={`${stemEdge(pop!)}V55H0Z`} />
              <path className="tabbar-stem-edge" d={stemEdge(pop!)} />
            </svg>
            <span className="tabbar-bubble-icon" key={up.href}>
              <TabIcon tab={up} />
              {up.href === "/bag" && pieces ? <span className="tabbar-count">{pieces > 9 ? "9+" : pieces}</span> : null}
            </span>
          </span>
        </span>
      ) : null}
      {TABS.map((t, i) => {
        const active = i === index;
        const lifted = i === pop;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`tabbar-tab${active ? " is-on" : ""}${lifted ? " is-lifted" : ""}`}
            aria-current={t.match.test(path) ? "page" : undefined}
            onClick={(e) => {
              tap(i);
              // Tapping the tab of the page you are on takes you back to its top (phone apps do this).
              if (path === t.href) {
                e.preventDefault();
                const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
              }
            }}
          >
            <span className="tabbar-icon">
              <TabIcon tab={t} />
              {t.href === "/bag" && pieces ? <span className="tabbar-count">{pieces > 9 ? "9+" : pieces}</span> : null}
            </span>
            <span className="tabbar-label">{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
