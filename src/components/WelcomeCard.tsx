"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAccount } from "@/lib/account";
import { useBackCloses } from "@/lib/use-back-closes";
import type { MeExtras } from "@/lib/extras";

const SEEN = "mbm-welcome-seen";
/* Pages where a pop-up would get in the way of paying or reading an order. */
const QUIET = /^\/(checkout|orders|review|policies)(\/|$)/;

const seenHere = () => {
  try {
    return localStorage.getItem(SEEN) === "1";
  } catch {
    return true; // storage blocked: don't risk showing it on every page
  }
};
const markSeen = () => {
  try {
    localStorage.setItem(SEEN, "1");
  } catch {}
};

export type Welcome = { points: number; pointValuePaise: number | null; when: "sign_up" | "first_order" };

/**
 * Welcome scratch card for first-time shoppers (owner, 7 Dec 2026: offers are points, not coupons).
 * The card reveals the welcome points the ERP gives new members (`points.welcome_points`). A guest
 * sees it once on this device, after a few seconds of browsing, with "Join now"; a new member sees
 * it once (the ERP's `welcome` in `storefront_me`, marked seen through /api/welcome). Nothing shows
 * until the ERP sends the welcome rule.
 */
export function WelcomeCard({ welcome }: { welcome: Welcome | null }) {
  const path = usePathname() || "/";
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!welcome || seenHere()) return;
    const t = window.setTimeout(() => setReady(true), 6000);
    return () => window.clearTimeout(t);
  }, [welcome]);
  if (!welcome || !ready || QUIET.test(path)) return null;
  return <WelcomeFor welcome={welcome} onDone={() => setReady(false)} />;
}

function WelcomeFor({ welcome, onDone }: { welcome: Welcome; onDone: () => void }) {
  const { status, me } = useAccount();
  const mine = (me as (typeof me & MeExtras) | null)?.welcome;
  // Signed in: only a new member whose welcome the ERP says is not seen yet.
  if (status === "unknown") return null;
  if (status === "signed" && (!mine || mine.seen)) return null;
  const member = status === "signed" && mine ? mine : null;
  const points = member?.points ?? welcome.points;
  return (
    <Card
      points={points}
      worth={welcome.pointValuePaise ? Math.round((points * welcome.pointValuePaise) / 100) : null}
      line={
        member
          ? member.status === "added"
            ? "They're in your account now. Use them on your next purchase."
            : "They're added to your account after your first purchase."
          : welcome.when === "sign_up"
            ? "Join with your mobile number and they're yours."
            : "Join with your mobile number; they're added after your first purchase."
      }
      guest={!member}
      onClose={(revealed) => {
        markSeen();
        if (member && revealed)
          void fetch("/api/welcome", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => {});
        onDone();
      }}
    />
  );
}

function Card({ points, worth, line, guest, onClose }: { points: number; worth: number | null; line: string; guest: boolean; onClose: (revealed: boolean) => void }) {
  const [revealed, setRevealed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dismiss = useBackCloses(true, () => onClose(revealed));
  const moves = useRef(0);

  // The gold foil: drawn on a canvas over the prize and rubbed away with a finger or the mouse.
  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!c || !ctx) return;
    const r = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * r;
    c.height = c.offsetHeight * r;
    ctx.scale(r, r);
    const w = c.offsetWidth;
    const h = c.offsetHeight;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#b8893f");
    g.addColorStop(0.45, "#ecd08c");
    g.addColorStop(0.55, "#f5e2a8");
    g.addColorStop(1, "#a97a32");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(110, 31, 42, 0.85)";
    ctx.font = "600 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Scratch here", w / 2, h / 2);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose(revealed);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, revealed]);

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed || (e.pointerType === "mouse" && e.buttons !== 1)) return;
    const c = e.currentTarget;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const box = c.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000"; // fully opaque, so what is rubbed is fully gone
    ctx.beginPath();
    ctx.arc(e.clientX - box.left, e.clientY - box.top, 18, 0, Math.PI * 2);
    ctx.fill();
    // Every few strokes, see how much gold is gone; past 45% the rest falls away.
    moves.current += 1;
    if (moves.current % 6) return;
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    let n = 0;
    for (let i = 3; i < data.length; i += 4 * 16) {
      n += 1;
      if (data[i] === 0) clear += 1;
    }
    if (n && clear / n > 0.4) setRevealed(true);
  };

  return createPortal(
    <div className="wc-back" role="dialog" aria-modal="true" aria-label="Welcome gift" onClick={(e) => e.target === e.currentTarget && dismiss()}>
      <div className="wc">
        <button type="button" className="wc-close" aria-label="Close" onClick={dismiss}>
          &times;
        </button>
        <p className="wc-kicker">A welcome gift</p>
        <h2 className="wc-title">{revealed ? "You've got it" : "Scratch to reveal"}</h2>
        <div className={`wc-prize${revealed ? " is-revealed" : ""}`}>
          <div className="wc-prize-in" aria-live="polite">
            <strong>{points} points</strong>
            {worth ? <span>worth &#8377;{worth}</span> : null}
          </div>
          {revealed ? null : (
            <canvas
              ref={canvas}
              className="wc-foil"
              aria-hidden="true"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                scratch(e);
              }}
              onPointerMove={scratch}
            />
          )}
        </div>
        {revealed ? (
          <>
            <p className="wc-line">{line}</p>
            {guest ? (
              <Link href="/account" className="bx-btn is-block wc-cta" onClick={() => onClose(true)}>
                Join now
              </Link>
            ) : (
              <button type="button" className="bx-btn is-block wc-cta" onClick={dismiss}>
                Start shopping
              </button>
            )}
            <p className="wc-small">
              <Link href="/policies/points" onClick={() => onClose(true)}>
                How points work
              </Link>
            </p>
          </>
        ) : (
          <button type="button" className="wc-tap" onClick={() => setRevealed(true)}>
            or tap to reveal
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
