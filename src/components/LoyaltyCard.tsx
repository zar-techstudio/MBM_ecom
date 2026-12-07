"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Tier } from "@/lib/account";
import { formatINR } from "@/lib/site";
import { TIER_NAME } from "@/lib/tiers";
import "./loyalty-card.css";

const short = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** The QR as one SVG path (error correction H, so the emblem can sit in the middle). Loaded on first flip. */
function useQr(code: string | null, wanted: boolean) {
  const [qr, setQr] = useState<{ size: number; d: string } | null>(null);
  useEffect(() => {
    if (!code || !wanted || qr) return;
    let live = true;
    void import("qrcode-generator").then(({ default: qrcode }) => {
      const q = qrcode(0, "H");
      q.addData(code);
      q.make();
      const n = q.getModuleCount();
      let d = "";
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
      if (live) setQr({ size: n, d });
    });
    return () => {
      live = false;
    };
  }, [code, wanted, qr]);
  return qr;
}

function Header({ tier }: { tier?: Tier }) {
  return (
    <div className="lc-head">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lc-emblem" src="/images/card-emblem.webp" alt="" />
      <span className="lc-rule" aria-hidden="true" />
      <span className="lc-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/card-name.webp" alt="MAQDOOM’S BIG MALL" />
        <span className="lc-since">Since 1895</span>
      </span>
      <span className={`lc-badge${tier && tier !== "none" ? ` is-${tier}` : ""}`}>
        <Laurel />
        <span>{tier && tier !== "none" ? `${TIER_NAME[tier]} member` : "Loyalty member"}</span>
        <Laurel flip />
      </span>
    </div>
  );
}

function Laurel({ flip }: { flip?: boolean }) {
  return (
    <svg className={`lc-laurel${flip ? " is-flip" : ""}`} viewBox="0 0 12 24" aria-hidden="true">
      <path d="M10 23C4 19 2 12 5 2" />
      <path d="M4.6 6c-2-.5-3-2-3-3.6 1.8.2 3 1.4 3 3.6zM3.9 11c-2-.6-3-2.2-2.8-3.9 1.8.4 2.9 1.7 2.8 3.9zM4.6 16c-2-.3-3.4-1.8-3.6-3.5 1.9.2 3.2 1.4 3.6 3.5zM7 20.4c-2 .2-3.6-1-4.2-2.6 1.9-.2 3.4.8 4.2 2.6z" />
    </svg>
  );
}

/**
 * The member card on the account page (owner's design, 7 Dec 2026). Front: emblem and name, the
 * member's name, points and what they're worth, points on the way. Back (only once the ERP sends a
 * member code, WEBSITE.md 6): a QR the showroom counter scans to add points, the masked mobile and
 * the code. Built in code: the owner's emblem and name images, the showroom drawing as a gold line.
 */
export function LoyaltyCard({
  name,
  phone,
  points,
  worthPaise,
  pending,
  pendingUntil,
  memberCode,
  tier,
}: {
  name: string | null;
  phone: string | null;
  points: number;
  worthPaise: number;
  pending?: number;
  pendingUntil?: string | null;
  memberCode?: string | null;
  /** Silver or Gold shows on the badge (only while the ERP has levels on). */
  tier?: Tier;
}) {
  const [back, setBack] = useState(false);
  const code = memberCode || null;
  const qr = useQr(code, back);

  const front = (
    <div className="lc-face lc-front" aria-hidden={back}>
      <Header tier={tier} />
      <div className="lc-body">
        <p className="lc-name">{name || "Member"}</p>
        <p className="lc-points">
          <span>{points}</span> points{worthPaise ? <small className="lc-worth">worth {formatINR(worthPaise)}</small> : null}
        </p>
        {pending ? (
          <p className="lc-pending">
            {pending} more unlock{pendingUntil ? ` on ${short(pendingUntil)}` : " soon"}
          </p>
        ) : null}
      </div>
      <span className="lc-hint">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.8 15a1.5 1.5 0 0 1 2.4-1.8L9 15" />
          <path d="M6.5 6.5a4 4 0 0 1 8 0" />
        </svg>
        {code ? "Tap to show your counter code" : "Tap or swipe to turn over"}
      </span>
      <span className="lc-glare" aria-hidden="true" />
    </div>
  );

  /* Until the ERP sends a member code, the back says how points are added today: the mobile
   * number at the billing counter. */
  const plainBack = (
    <div className="lc-face lc-back" aria-hidden={!back}>
      <Header tier={tier} />
      <p className="lc-counter">At our showroom</p>
      <div className="lc-plain">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5z" />
          <path d="M11 18.5h2" />
        </svg>
        <p className="lc-plain-how">Give your mobile number at the billing counter and your points are added to this card.</p>
        {phone ? <p className="lc-phone">•••• {phone.slice(-4)}</p> : null}
        <span className="lc-flip-back">Tap to flip back</span>
      </div>
      <span className="lc-glare" aria-hidden="true" />
    </div>
  );

  const backFace = code ? (
    <div className="lc-face lc-back" aria-hidden={!back}>
      <Header tier={tier} />
      <p className="lc-counter">Show at the counter</p>
      <div className="lc-scan">
        <p className="lc-scan-how">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h11a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-5l-2 7H5l1.6-7H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" />
            <path d="M18.5 6.5l3-1.5M18.5 8.5H22M18.5 10.5l3 1.5" />
          </svg>
          Scan at the billing counter to add your points
        </p>
        <span className="lc-qr">
          {qr ? (
            <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label="Member QR code">
              <path d={qr.d} />
            </svg>
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/card-emblem.webp" alt="" />
        </span>
        <p className="lc-who">
          {phone ? <span className="lc-phone">•••• {phone.slice(-4)}</span> : null}
          <span className="lc-code-label">Member code</span>
          <span className="lc-code">{code}</span>
          <span className="lc-flip-back">Tap to flip back</span>
        </p>
      </div>
      <p className="lc-safe">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6z" />
          <path d="M9.5 11.5V10a2.5 2.5 0 0 1 5 0v1.5M9 11.5h6v4H9z" />
        </svg>
        Scanning only adds points. Using points needs the code sent to your phone.
      </p>
      <span className="lc-glare" aria-hidden="true" />
    </div>
  ) : (
    plainBack
  );

  const [tiltRef, handlers, onTap] = useCardMotion(() => setBack((b) => !b));

  return (
    <div className={`lc${back ? " is-back" : ""}`}>
      {/* floats on its own; tilts towards the finger or mouse; a sideways swipe turns it over */}
      <div className="lc-float">
        <div className="lc-tilt" ref={tiltRef} {...handlers}>
          <button
            type="button"
            className="lc-card"
            aria-pressed={back}
            aria-label={back ? "Show the front of your member card" : code ? "Show your counter code" : "Turn your member card over"}
            onClick={onTap}
          >
            {front}
            {backFace}
          </button>
        </div>
      </div>
      <span className="lc-shadow" aria-hidden="true" />
    </div>
  );
}

/**
 * The card's life: it leans towards the pointer (up to 8°) with a shine where it points, and a
 * sideways drag turns it with the finger, flipping past 60 px. Written to CSS variables on the
 * tilt layer, so moving it doesn't re-render. Off for "reduce motion" (a tap still flips).
 */
function useCardMotion(flip: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const swiped = useRef(false);

  const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const set = (rx: number, ry: number, gx: number, gy: number, turn = 0) => {
    const s = ref.current?.style;
    if (!s) return;
    s.setProperty("--rx", `${rx}deg`);
    s.setProperty("--ry", `${ry}deg`);
    s.setProperty("--turn", `${turn}deg`);
    s.setProperty("--gx", `${gx}%`);
    s.setProperty("--gy", `${gy}%`);
  };
  const rest = () => {
    ref.current?.classList.remove("is-live", "is-dragging");
    set(0, 0, 30, 20);
  };

  const handlers = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      swiped.current = false;
      if (still()) return;
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (still() || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      ref.current.classList.add("is-live");
      const d = drag.current;
      if (d && d.id === e.pointerId) {
        const dx = e.clientX - d.x;
        if (!d.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
          d.moved = true;
          ref.current.setPointerCapture(e.pointerId);
          ref.current.classList.add("is-dragging");
        }
        if (d.moved) return set(0, 0, px * 100, py * 100, Math.max(-150, Math.min(150, dx * 0.9)));
      }
      if (e.pointerType === "mouse") set((0.5 - py) * 16, (px - 0.5) * 16, px * 100, py * 100);
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      const d = drag.current;
      drag.current = null;
      if (d?.moved) {
        swiped.current = true;
        if (Math.abs(e.clientX - d.x) > 60) flip();
        rest();
      } else if (e.pointerType !== "mouse") rest();
    },
    onPointerCancel() {
      drag.current = null;
      rest();
    },
    onPointerLeave(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType === "mouse" && !drag.current) rest();
    },
  };

  const onClick = () => {
    // a swipe already turned (or snapped back) the card; don't flip again on its click
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    flip();
  };

  return [ref, handlers, onClick] as const;
}
