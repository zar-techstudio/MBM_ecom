"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useShop } from "@/lib/shop-store";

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
 * The open tab's icon rides in a round bubble that rises out of the bar on a curved stem (owner's
 * reel). Tapping another tab dips the bubble into the bar, slides it across and pops it up there
 * with a small bounce; the bar's tint shifts a little per section (motion.css).
 */
export function TabBar() {
  const path = usePathname() || "/";
  const { bag } = useShop();
  const show = !HIDDEN.test(path);
  const pieces = bag.reduce((n, l) => n + l.qty, 0);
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

  // The bubble moves the moment a tab is tapped, not when the next page arrives.
  const current = TABS.findIndex((t) => t.match.test(path));
  const [tapped, setTapped] = useState<{ index: number; from: string } | null>(null);
  const index = tapped && tapped.from === path ? tapped.index : current;

  const bubble = useRef<HTMLSpanElement>(null);
  const last = useRef(index);
  useLayoutEffect(() => {
    const el = bubble.current;
    const from = last.current;
    last.current = index;
    if (!el || from < 0 || index < 0 || from === index) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // dip into the bar, glide across stretched, rise at the new tab with a little bounce
    const at = (i: number, extra = "") => `translateX(${i * 100}%) ${extra}`;
    const mid = (from + index) / 2;
    el.animate(
      [
        { transform: at(from) },
        { transform: at(from, "translateY(30%) scale(0.72, 0.6)"), offset: 0.22 },
        { transform: at(mid, "translateY(36%) scale(1.25, 0.55)"), offset: 0.5 },
        { transform: at(index, "translateY(-6%) scale(0.96, 1.06)"), offset: 0.82 },
        { transform: at(index) },
      ],
      { duration: 560, easing: "cubic-bezier(0.33, 1, 0.68, 1)" },
    );
  }, [index]);

  if (!show) return null;
  const on = TABS[index];
  return (
    <nav
      className={`tabbar tone-${on?.tone ?? "ivory"}${home && !scrolled ? " is-tucked" : ""}${on ? " has-bubble" : ""}`}
      aria-label="Main"
    >
      {on ? (
        <span ref={bubble} className="tabbar-bubble" style={{ transform: `translateX(${index * 100}%)` }} aria-hidden="true">
          <svg className="tabbar-stem" viewBox="0 0 80 53" preserveAspectRatio="none">
            <path className="tabbar-stem-fill" d="M0 53V52C20 52 31 50 31 39.9A20 20 0 1 1 49 39.9C49 50 60 52 80 52V53Z" />
            <path className="tabbar-stem-edge" d="M0 52C20 52 31 50 31 39.9A20 20 0 1 1 49 39.9C49 50 60 52 80 52" />
          </svg>
          <span className="tabbar-bubble-icon" key={on.href}>
            <TabIcon tab={on} />
            {on.href === "/bag" && pieces ? <span className="tabbar-count">{pieces > 9 ? "9+" : pieces}</span> : null}
          </span>
        </span>
      ) : null}
      {TABS.map((t, i) => {
        const active = i === index;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`tabbar-tab${active ? " is-on" : ""}`}
            aria-current={t.match.test(path) ? "page" : undefined}
            onClick={() => setTapped({ index: i, from: path })}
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
