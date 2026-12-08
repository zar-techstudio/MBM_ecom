"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBackCloses } from "@/lib/use-back-closes";

export type Range = { id: string; label: string };

const Icon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2.2" />
    <circle cx="10" cy="17" r="2.2" />
  </svg>
);

/**
 * Phones (owner, 8 Dec 2026, with a reference screenshot): one small round filter button in the
 * middle of the "32 Pieces" row instead of a row of pills, so the pieces stay the first thing seen.
 * Once that row scrolls away the button floats at the top centre (below the header when it is
 * showing; the bottom has the tab bar). It opens a panel with sort, price and in stock. The number
 * on it is how many filters are on. Desktop keeps the row of pills (globals.css hides this there).
 */
export function FilterButton({
  active,
  count,
  sort,
  onSort,
  range,
  ranges,
  onRange,
  inStock,
  onInStock,
  onClear,
}: {
  active: number;
  count: number;
  sort: string;
  onSort: (v: string) => void;
  range: string;
  ranges: Range[];
  onRange: (v: string) => void;
  inStock: boolean;
  onInStock: (v: boolean) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const spot = useRef<HTMLSpanElement>(null);

  // Float once the button's own place has scrolled up out of sight.
  useEffect(() => {
    const el = spot.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setFloating(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const button = (extra = "") => (
    <button
      type="button"
      className={`sf-filter-btn${extra}${active ? " is-on" : ""}`}
      aria-label={active ? `Filter and sort, ${active} on` : "Filter and sort"}
      aria-haspopup="dialog"
      onClick={() => setOpen(true)}
    >
      <Icon />
      {active ? <span className="sf-filter-count">{active}</span> : null}
    </button>
  );

  return (
    <>
      <span ref={spot} className="sf-filter-spot">
        {floating ? null : button()}
      </span>
      {floating ? button(" is-floating") : null}
      {open ? (
        <Sheet
          count={count}
          sort={sort}
          onSort={onSort}
          range={range}
          ranges={ranges}
          onRange={onRange}
          inStock={inStock}
          onInStock={onInStock}
          onClear={onClear}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function Sheet({
  count,
  sort,
  onSort,
  range,
  ranges,
  onRange,
  inStock,
  onInStock,
  onClear,
  onClose,
}: {
  count: number;
  sort: string;
  onSort: (v: string) => void;
  range: string;
  ranges: Range[];
  onRange: (v: string) => void;
  inStock: boolean;
  onInStock: (v: boolean) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const dismiss = useBackCloses(true, onClose);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return createPortal(
    <div className="fs-back" role="dialog" aria-modal="true" aria-label="Filter and sort" onClick={(e) => e.target === e.currentTarget && dismiss()}>
      <div className="fs">
        <div className="fs-head">
          <h2>Filter &amp; sort</h2>
          <button type="button" className="fs-close" aria-label="Close" onClick={dismiss}>
            &times;
          </button>
        </div>
        <fieldset className="fs-group">
          <legend>Sort by</legend>
          {[
            ["featured", "Recommended"],
            ["low", "Price: low to high"],
            ["high", "Price: high to low"],
          ].map(([v, label]) => (
            <label key={v} className={`fs-opt${sort === v ? " is-on" : ""}`}>
              <input type="radio" name="fs-sort" checked={sort === v} onChange={() => onSort(v)} />
              {label}
            </label>
          ))}
        </fieldset>
        {ranges.length > 1 ? (
          <fieldset className="fs-group">
            <legend>Price</legend>
            <div className="fs-chips">
              <button type="button" className={`fs-chip${range ? "" : " is-on"}`} aria-pressed={!range} onClick={() => onRange("")}>
                Any price
              </button>
              {ranges.map((r) => (
                <button key={r.id} type="button" className={`fs-chip${range === r.id ? " is-on" : ""}`} aria-pressed={range === r.id} onClick={() => onRange(r.id)}>
                  {r.label}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}
        <label className="fs-switch">
          <span>In stock only</span>
          <input type="checkbox" checked={inStock} onChange={(e) => onInStock(e.target.checked)} />
        </label>
        <div className="fs-actions">
          <button type="button" className="fs-clear" onClick={onClear}>
            Clear all
          </button>
          <button type="button" className="fs-show" onClick={dismiss}>
            Show {count} {count === 1 ? "piece" : "pieces"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
