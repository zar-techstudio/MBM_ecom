"use client";

import { useEffect, useState } from "react";
import { reportClientError } from "@/lib/report-client";
import { STORE } from "@/lib/site";
import "./error-screen.css";

const RELOADED_KEY = "mbm-reloaded-at";

/** Code files from an earlier version of the site, gone since the last deploy (an old open tab). */
function isStale(error: unknown) {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  return /ChunkLoadError|Loading (CSS )?chunk|dynamically imported module|Importing a module script failed|error loading dynamically/i.test(
    text,
  );
}

/**
 * What a shopper sees when a page breaks (error.tsx inside the site, global-error.tsx when even the
 * frame fails). A tab left open across a deploy asks for code files that no longer exist: that case
 * reloads by itself once (at most every 30 seconds). Otherwise calm words, Reload, Home, WhatsApp;
 * being offline gets its own words.
 */
export function ErrorScreen({ error, retry }: { error: unknown; retry?: () => void }) {
  const stale = isStale(error);
  const [updating, setUpdating] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    console.error(error);
    if (!stale) reportClientError(error, "error-screen");
    const t = window.setTimeout(() => setOffline(!navigator.onLine), 0);
    if (!stale) return () => window.clearTimeout(t);
    let last = 0;
    try {
      last = Number(sessionStorage.getItem(RELOADED_KEY) ?? 0);
    } catch {}
    if (Date.now() - last < 30_000) return () => window.clearTimeout(t);
    try {
      sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
    } catch {}
    const u = window.setTimeout(() => {
      setUpdating(true);
      window.location.reload();
    }, 0);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(u);
    };
  }, [error, stale]);

  const reload = () => {
    if (retry && !stale && navigator.onLine) retry();
    else window.location.reload();
  };
  const wa = `https://wa.me/${STORE.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello ${STORE.name}, a page on your website didn't open for me.`,
  )}`;

  const [title, lines]: [string, string[]] = updating
    ? ["Bringing you the newest version…", ["We've just refreshed the site. One moment while it loads."]]
    : offline
      ? ["You seem to be offline.", ["Check your Wi-Fi or mobile data, then tap Reload. We'll be right here."]]
      : stale
        ? ["The site has been updated.", ["This tab was opened before our latest update. Reload to see the newest version."]]
        : [
            "Even the finest thread snags sometimes.",
            [
              "This page didn't load properly. It's nothing you did, and a reload usually sets it right.",
              "Your bag and wishlist are safe on this device.",
            ],
          ];

  return (
    <main className="es" role="alert">
      <div className="es-card">
        <span className="es-mark" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" />
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/favicon.webp" alt="" />
        </span>
        <svg className="es-thread" viewBox="0 0 160 24" aria-hidden="true">
          <path d="M4 12h52c6 0 8-7 14-7s8 14 14 14 8-7 14-7h58" />
        </svg>
        <h1 className="es-title">{title}</h1>
        {lines.map((l) => (
          <p key={l} className="es-text">
            {l}
          </p>
        ))}
        {updating ? null : (
          <>
            <div className="es-actions">
              <button type="button" className="es-btn is-main" onClick={reload}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5" />
                </svg>
                Reload
              </button>
              {/* a plain link: a full page load, in case the site's own navigation is what broke */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a className="es-btn" href="/">
                Go to the homepage
              </a>
            </div>
            <p className="es-help">
              Still not working?{" "}
              <a href={wa} target="_blank" rel="noopener noreferrer">
                Message us on WhatsApp
              </a>{" "}
              or call <a href={STORE.phoneHref}>{STORE.phone}</a>.
            </p>
          </>
        )}
        <p className="es-foot">MAQDOOM&rsquo;S Big Mall · Since 1895 · Near Charminar, Hyderabad</p>
      </div>
    </main>
  );
}
