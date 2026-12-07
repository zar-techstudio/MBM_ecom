"use client";

import { useEffect, useState } from "react";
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
      {code ? (
        <span className="lc-hint">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.8 15a1.5 1.5 0 0 1 2.4-1.8L9 15" />
            <path d="M6.5 6.5a4 4 0 0 1 8 0" />
          </svg>
          Tap to show your counter code
        </span>
      ) : null}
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
    </div>
  ) : null;

  return (
    <div className={`lc${back ? " is-back" : ""}`}>
      {code ? (
        <button
          type="button"
          className="lc-card"
          aria-pressed={back}
          aria-label={back ? "Show the front of your member card" : "Show your counter code"}
          onClick={() => setBack(!back)}
        >
          {front}
          {backFace}
        </button>
      ) : (
        <div className="lc-card">{front}</div>
      )}
    </div>
  );
}
