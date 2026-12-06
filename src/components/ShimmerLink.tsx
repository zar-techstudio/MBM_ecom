"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A link that carries the class "is-live" while it is on screen, so its effect (gold shimmer,
 * arrow reveal on phones, the tailoring stitch) only plays where it can be seen. `external` opens
 * in a new tab (WhatsApp).
 */
export function ShimmerLink({
  href,
  className,
  children,
  id,
  external,
}: {
  href: string;
  className: string;
  children: ReactNode;
  id?: string;
  external?: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(Boolean(e?.isIntersecting)), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const cls = `${className}${live ? " is-live" : ""}`;
  return external ? (
    <a ref={ref} id={id} href={href} className={cls} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <Link ref={ref} id={id} href={href} className={cls}>
      {children}
    </Link>
  );
}
