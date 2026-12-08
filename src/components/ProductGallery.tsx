"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Img = { large: string; card: string };
/* What the main box shows: a photo (n = its place among the photos) or the product's video. */
type Slide = { kind: "img"; img: Img; n: number } | { kind: "video"; src: string };

const SWIPE_PX = 40; // a finger moving further than this sideways changes the photo
const TAP_PX = 10; // ...and less than this counts as a tap
const MAX_ZOOM = 4;
const HOLD_MS = 160; // phone: hold this long to zoom in place (a tap or swipe is shorter)

/** Point the zoom at a screen position over the photo. */
function aimZoom(el: HTMLElement, x: number, y: number) {
  const r = el.getBoundingClientRect();
  el.style.setProperty("--zx", `${((x - r.left) / r.width) * 100}%`);
  el.style.setProperty("--zy", `${((y - r.top) / r.height) * 100}%`);
}
const TAP_ZOOM = 2.5;

/**
 * Product photos. Swipe (phones) or thumbnails change the photo. The photo zooms in under the cursor
 * (desktop) or under a finger held on it (phones); a tap or click opens it full screen, where it can be pinched, double-tapped
 * (or clicked) to zoom, dragged when zoomed, and swiped to the next photo. URLs are built on the server.
 *
 * The product's video (staff add it in the ERP) is the second slide, right after the main photo
 * (reels, 8 Dec 2026: a real try-on video near the top): it plays muted on a loop while shown, and a
 * tap turns the sound on or off. Zoom and the full-screen viewer are for photos only.
 */
export function ProductGallery({
  images,
  title,
  overlay,
  video = null,
}: {
  images: Img[];
  title: string;
  overlay?: React.ReactNode;
  video?: string | null;
}) {
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [zoom, setZoom] = useState(false); // desktop hover zoom
  const [viewer, setViewer] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const holdTimer = useRef<number | undefined>(undefined);
  const holding = useRef(false); // a finger is holding the photo: zoomed in under it
  const slides: Slide[] = images.map((img, n) => ({ kind: "img", img, n }));
  if (video) slides.splice(Math.min(1, slides.length), 0, { kind: "video", src: video });
  const count = slides.length;

  // While a finger holds the photo, its movement looks around the zoomed photo instead of scrolling.
  useEffect(() => {
    const el = main.current;
    if (!el) return;
    const stop = (e: TouchEvent) => holding.current && e.cancelable && e.preventDefault();
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, [count]);

  const step = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  // Once the first photo is in, the others download in the background, so swiping shows them at once.
  const warmed = useRef(false);
  const warmOthers = useCallback(() => {
    if (warmed.current) return;
    warmed.current = true;
    images.forEach((img) => {
      const pre = new Image();
      pre.decoding = "async";
      pre.src = img.large;
    });
  }, [images]);

  if (!count) return <div className="sf-gallery-main sf-gallery-empty" aria-hidden="true" />;
  const at = Math.min(index, count - 1);
  const current = slides[at];
  const isVideo = current.kind === "video";

  return (
    <div className="sf-gallery">
      <div
        ref={main}
        className={`sf-gallery-main${zoom ? " is-zoom" : ""}${isVideo ? " is-video" : ""}`}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          touch.current = { x: e.clientX, y: e.clientY };
          if (isVideo) return; // no hold-to-zoom on the video
          const el = e.currentTarget;
          const { clientX, clientY } = e;
          window.clearTimeout(holdTimer.current);
          holdTimer.current = window.setTimeout(() => {
            holding.current = true;
            aimZoom(el, clientX, clientY);
            setZoom(true);
          }, HOLD_MS);
        }}
        onPointerMove={(e) => {
          const t = touch.current;
          if (!t || e.pointerType === "mouse") return;
          if (holding.current) return aimZoom(e.currentTarget, e.clientX, e.clientY);
          if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > TAP_PX) window.clearTimeout(holdTimer.current);
        }}
        onPointerUp={(e) => {
          const t = touch.current;
          touch.current = null;
          window.clearTimeout(holdTimer.current);
          if (e.pointerType === "mouse") return isVideo ? setMuted((m) => !m) : setViewer(true);
          if (holding.current) {
            holding.current = false;
            return setZoom(false);
          }
          if (!t) return;
          const dx = e.clientX - t.x;
          const dy = e.clientY - t.y;
          if (count > 1 && Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
          else if (Math.hypot(dx, dy) < TAP_PX) {
            if (isVideo) setMuted((m) => !m);
            else setViewer(true);
          }
        }}
        onPointerCancel={() => {
          touch.current = null;
          window.clearTimeout(holdTimer.current);
          holding.current = false;
          setZoom(false);
        }}
        onContextMenu={(e) => e.preventDefault()}
        onMouseEnter={() => !isVideo && window.matchMedia("(hover: hover)").matches && setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={(e) => aimZoom(e.currentTarget, e.clientX, e.clientY)}
      >
        {current.kind === "video" ? (
          <>
            <video
              key={current.src}
              className="sf-gallery-video"
              src={current.src}
              poster={images[0]?.large}
              muted={muted}
              autoPlay
              loop
              playsInline
              preload="metadata"
              aria-label={`${title}: video`}
            />
            <span className="sf-gallery-sound" aria-hidden="true">
              {muted ? "Tap for sound" : "Sound on"}
            </span>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.img.large}
            alt={`${title} — photo ${current.n + 1} of ${images.length}`}
            width={1600}
            height={2000}
            fetchPriority="high"
            draggable={false}
            onLoad={warmOthers}
          />
        )}
        {count > 1 ? (
          <>
            <span className="sf-gallery-count" aria-hidden="true">
              {at + 1} / {count}
            </span>
            <span className="sf-gallery-dots" aria-hidden="true">
              {slides.map((_, i) => (
                <span key={i} className={i === at ? "on" : undefined} />
              ))}
            </span>
          </>
        ) : null}
        {overlay ? (
          // Badges and buttons on the photo: taps on them don't zoom or open the photo.
          <div className="sf-gallery-over" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            {overlay}
          </div>
        ) : null}
      </div>
      {count > 1 ? (
        <div className="sf-gallery-thumbs" role="tablist" aria-label="Product photos">
          {slides.map((sl, i) => (
            <button
              key={sl.kind === "img" ? sl.img.large : sl.src}
              type="button"
              role="tab"
              aria-selected={i === at}
              aria-label={sl.kind === "img" ? `Photo ${sl.n + 1}` : "Video"}
              className={`sf-thumb${i === at ? " active" : ""}${sl.kind === "video" ? " is-video" : ""}`}
              onClick={() => setIndex(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {sl.kind === "img" ? <img src={sl.img.card} alt="" width={120} height={150} loading="lazy" /> : images[0] ? <img src={images[0].card} alt="" width={120} height={150} loading="lazy" /> : null}
              {sl.kind === "video" ? (
                <svg className="sf-thumb-play" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="11" />
                  <path d="M10 8.2v7.6l6-3.8z" />
                </svg>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
      {viewer && current.kind === "img" ? (
        <Viewer
          images={images}
          title={title}
          index={current.n}
          onIndex={(n) => setIndex(Math.max(0, slides.findIndex((sl) => sl.kind === "img" && sl.n === n)))}
          onClose={() => setViewer(false)}
        />
      ) : null}
    </div>
  );
}

/** Full-screen photo with pinch, double-tap/click zoom, drag to look around, and swipe. */
function Viewer({
  images,
  title,
  index,
  onIndex,
  onClose,
}: {
  images: Img[];
  title: string;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const count = images.length;
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  const [moving, setMoving] = useState(false);
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; vx: number; vy: number; s: number; d: number } | null>(null);
  const lastTap = useRef(0);
  const stage = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (d: number) => {
      onIndex((index + d + count) % count);
      setView({ s: 1, x: 0, y: 0 });
    },
    [count, index, onIndex],
  );

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && count > 1) go(-1);
      if (e.key === "ArrowRight" && count > 1) go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [count, go, onClose]);

  /** Zoom to scale s keeping the screen point (px, py) under the finger/cursor. */
  const zoomAt = (s: number, px: number, py: number) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r || s <= 1) return setView({ s: 1, x: 0, y: 0 });
    const cx = px - (r.left + r.width / 2);
    const cy = py - (r.top + r.height / 2);
    setView({ s, x: (1 - s) * cx, y: (1 - s) * cy });
  };

  const spread = () => {
    const [a, b] = [...pts.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  return (
    <div className="sf-viewer" role="dialog" aria-modal="true" aria-label={`${title} photos`}>
      <div
        ref={stage}
        className="sf-viewer-stage"
        onPointerDown={(e) => {
          try {
            e.currentTarget.setPointerCapture(e.pointerId); // keep getting moves if the finger leaves the photo
          } catch {}
          pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          setMoving(true);
          gesture.current = {
            x: e.clientX,
            y: e.clientY,
            vx: view.x,
            vy: view.y,
            s: view.s,
            d: pts.current.size === 2 ? spread() : 0,
          };
        }}
        onPointerMove={(e) => {
          const g = gesture.current;
          if (!g || !pts.current.has(e.pointerId)) return;
          pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pts.current.size === 2 && g.d) {
            const s = Math.min(MAX_ZOOM, Math.max(1, (g.s * spread()) / g.d));
            setView((v) => (s === 1 ? { s: 1, x: 0, y: 0 } : { ...v, s }));
          } else if (pts.current.size === 1 && view.s > 1) {
            setView((v) => ({ ...v, x: g.vx + e.clientX - g.x, y: g.vy + e.clientY - g.y }));
          }
        }}
        onPointerUp={(e) => {
          const g = gesture.current;
          const many = pts.current.size > 1;
          pts.current.delete(e.pointerId);
          if (pts.current.size) {
            // One finger lifted from a pinch: carry on with the other as a drag.
            const [p] = [...pts.current.values()];
            gesture.current = { x: p.x, y: p.y, vx: view.x, vy: view.y, s: view.s, d: 0 };
            return;
          }
          setMoving(false);
          gesture.current = null;
          if (!g || many) return;
          const dx = e.clientX - g.x;
          const dy = e.clientY - g.y;
          const tap = Math.hypot(dx, dy) < TAP_PX;
          if (view.s === 1 && count > 1 && Math.abs(dx) > SWIPE_PX * 1.5 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1);
          if (!tap) return;
          const now = Date.now();
          const double = now - lastTap.current < 320;
          lastTap.current = double ? 0 : now;
          // Mouse: one click zooms in or out. Touch: a double tap does.
          if (e.pointerType === "mouse" || double) zoomAt(view.s > 1 ? 1 : TAP_ZOOM, e.clientX, e.clientY);
        }}
        onPointerCancel={(e) => {
          pts.current.delete(e.pointerId);
          if (!pts.current.size) {
            setMoving(false);
            gesture.current = null;
          }
        }}
        onWheel={(e) => zoomAt(Math.min(MAX_ZOOM, Math.max(1, view.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2))), e.clientX, e.clientY)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[index].large}
          alt={`${title} — photo ${index + 1} of ${count}`}
          draggable={false}
          className={moving ? "is-moving" : undefined}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, cursor: view.s > 1 ? "zoom-out" : "zoom-in" }}
        />
      </div>
      <button type="button" className="sf-viewer-close" aria-label="Close" onClick={onClose}>
        <svg className="x-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      {count > 1 ? (
        <>
          <button type="button" className="sf-gallery-arrow is-prev" aria-label="Previous photo" onClick={() => go(-1)}>
            &larr;
          </button>
          <button type="button" className="sf-gallery-arrow is-next" aria-label="Next photo" onClick={() => go(1)}>
            &rarr;
          </button>
        </>
      ) : null}
      <p className="sf-viewer-hint">
        {count > 1 ? `${index + 1} / ${count} · ` : ""}
        <span className="sf-viewer-touch">Pinch or double-tap to zoom</span>
        <span className="sf-viewer-mouse">Click or scroll to zoom</span>
      </p>
    </div>
  );
}
