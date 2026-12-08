"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useBackCloses } from "@/lib/use-back-closes";
import type { SizeOption } from "@/lib/catalogue";
import type { SizeChart } from "@/lib/extras";

export type GuideKind = "garment" | "footwear" | "headwear";

/** Which guide a category needs, from its name. */
export function guideFor(category: string): GuideKind {
  const c = category.toLowerCase();
  if (/foot|mojri|jutti|shoe|sandal|chappal|kolhapuri/.test(c)) return "footwear";
  if (/head|safa|pagdi|pagri|turban|cap|topi/.test(c)) return "headwear";
  return "garment";
}

/* The general charts, used until the ERP sends a chart for the category (`size_chart`). */
const GENERAL: Record<GuideKind, SizeChart> = {
  garment: {
    measure: "chest",
    unit: "in",
    rows: [
      { size: "36", label: "S", from: 35, to: 36 },
      { size: "38", label: "M", from: 37, to: 38 },
      { size: "40", label: "L", from: 39, to: 40 },
      { size: "42", label: "XL", from: 41, to: 42 },
      { size: "44", label: "XXL", from: 43, to: 44 },
      { size: "46", label: "3XL", from: 45, to: 46 },
    ],
  },
  footwear: {
    measure: "foot",
    unit: "cm",
    rows: [
      { size: "6", from: 23.7, to: 24.5 },
      { size: "7", from: 24.6, to: 25.4 },
      { size: "8", from: 25.5, to: 26.2 },
      { size: "9", from: 26.3, to: 27.1 },
      { size: "10", from: 27.2, to: 27.9 },
      { size: "11", from: 28, to: 28.8 },
    ],
  },
  headwear: {
    measure: "head",
    unit: "cm",
    rows: [
      { size: "21½", from: 54.5, to: 55.5 },
      { size: "22", from: 55.6, to: 56.5 },
      { size: "22½", from: 56.6, to: 57.5 },
      { size: "23", from: 57.6, to: 59 },
      { size: "23½", from: 59.1, to: 60.5 },
      { size: "24", from: 60.6, to: 61.5 },
    ],
  },
};

const MEASURE: Record<SizeChart["measure"], { name: string; how: string }> = {
  chest: { name: "chest", how: "around the fullest part of the chest, under the arms, over a thin shirt" },
  waist: { name: "waist", how: "around your natural waist, where you wear your trousers" },
  foot: { name: "foot length", how: "standing on paper: mark your heel and longest toe and measure between them" },
  head: { name: "head", how: "around your head just above the eyebrows and ears, where the safa sits" },
};

const num = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, ""));
const norm = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

type Result =
  | { kind: "size"; row: SizeChart["rows"][number]; reason: string; option: SizeOption | null }
  | { kind: "outside"; text: string };

/**
 * Size finder (reels, 7 Dec 2026): the shopper types one measurement and picks a fit; we name the
 * size with the reason, and whether this piece has it. Uses the ERP's chart for the category when
 * it sends one, otherwise the general chart.
 */
export function findSize(chart: SizeChart, value: number, fit: "regular" | "relaxed", sizes: SizeOption[]): Result {
  const rows = [...chart.rows].sort((a, b) => a.from - b.from);
  const first = rows[0];
  const last = rows[rows.length - 1];
  const m = MEASURE[chart.measure].name;
  if (!first || !last) return { kind: "outside", text: "No chart for this piece yet." };
  if (value < first.from - 2)
    return { kind: "outside", text: `A ${m} of ${num(value)} ${chart.unit} is smaller than our sizes. Ask us: we can stitch to your measurements.` };
  if (value > last.to)
    return { kind: "outside", text: `A ${m} of ${num(value)} ${chart.unit} is larger than our sizes. Ask us: we can stitch to your measurements.` };
  let i = rows.findIndex((r) => value <= r.to);
  const exact = rows[i]!;
  let reason = `Your ${m} of ${num(value)} ${chart.unit} fits ${exact.size} (${num(exact.from)}–${num(exact.to)} ${chart.unit}).`;
  if (fit === "relaxed" && i < rows.length - 1) {
    i += 1;
    reason += ` For a relaxed fit, one size up.`;
  }
  const row = rows[i]!;
  const option = sizes.find((s) => s.size && (norm(s.size) === norm(row.size) || (row.label && norm(s.size) === norm(row.label)))) ?? null;
  return { kind: "size", row, reason, option };
}

/**
 * The size guide: a "Find my size" box and the chart. Fits vary a little by design, so it always
 * points to WhatsApp for a confirmation.
 */
export function SizeGuide({
  kind,
  onClose,
  ask,
  chart,
  sizes = [],
  onPick,
}: {
  kind: GuideKind;
  onClose: () => void;
  ask: string;
  /** The ERP's chart for this product (`size_chart`), when it sends one. */
  chart?: SizeChart | null;
  /** This piece's sizes, to say whether the suggested one is in stock. */
  sizes?: SizeOption[];
  /** Chooses a size on the page. */
  onPick?: (size: string) => void;
}) {
  const dismiss = useBackCloses(true, onClose);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const own = Boolean(chart?.rows?.length);
  const c = own ? chart! : GENERAL[kind];
  const how = MEASURE[c.measure];
  const [value, setValue] = useState("");
  const [fit, setFit] = useState<"regular" | "relaxed">("regular");
  const v = Number(value.replace(",", "."));
  const result = value.trim() && v > 0 ? findSize(c, v, fit, sizes) : null;
  const hasLabel = c.rows.some((r) => r.label);

  // Drawn on the page body: inside the buy box it sat in a lower layer than the photo's buttons.
  return createPortal(
    <div className="sg-back" role="dialog" aria-modal="true" aria-label="Size guide" onClick={(e) => e.target === e.currentTarget && dismiss()}>
      <div className="sg">
        <div className="sg-head">
          <h2>Size guide</h2>
          <button type="button" className="sg-close" aria-label="Close" onClick={dismiss}>
            &times;
          </button>
        </div>

        <form className="sf-finder" onSubmit={(e) => e.preventDefault()} aria-label="Find my size">
          <p className="sf-finder-title">Find my size</p>
          <label className="sf-finder-field">
            <span>
              Your {how.name} ({c.unit})
            </span>
            <input
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/[^\d.,]/g, "").slice(0, 5))}
              placeholder={c.unit === "in" ? "e.g. 39" : "e.g. 26"}
              aria-describedby="sf-finder-how"
            />
          </label>
          {c.measure === "chest" || c.measure === "waist" ? (
            <div className="sf-finder-fit" role="radiogroup" aria-label="Fit">
              {(["regular", "relaxed"] as const).map((f) => (
                <button key={f} type="button" role="radio" aria-checked={fit === f} className={fit === f ? "is-on" : undefined} onClick={() => setFit(f)}>
                  {f === "regular" ? "Regular fit" : "Relaxed fit"}
                </button>
              ))}
            </div>
          ) : null}
          <p id="sf-finder-how" className="sf-finder-how">
            Measure {how.how}.
          </p>
          {result ? (
            <div className="sf-finder-result" role="status">
              {result.kind === "outside" ? (
                <p>{result.text}</p>
              ) : (
                <>
                  <p className="sf-finder-size">
                    Your size: <strong>{result.row.size}</strong>
                    {result.row.label && kind === "garment" ? <span> ({result.row.label})</span> : null}
                  </p>
                  <p>{result.reason}</p>
                  {sizes.some((s) => s.size) ? (
                    result.option && result.option.left > 0 ? (
                      onPick ? (
                        <button
                          type="button"
                          className="co-btn sf-finder-pick"
                          onClick={() => {
                            onPick(result.option!.size!);
                            dismiss();
                          }}
                        >
                          Choose size {result.option.size}
                        </button>
                      ) : null
                    ) : (
                      <p className="sf-finder-out">
                        {result.option ? `Size ${result.option.size} is sold out in this piece.` : "This piece doesn't come in that size."}{" "}
                        <a href={ask} target="_blank" rel="noopener noreferrer">
                          Ask us on WhatsApp
                        </a>
                      </p>
                    )
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </form>

        {kind === "garment" && !own ? (
          <p className="co-small">
            Sherwanis, kurtas, waistcoats and suits are sized by <strong>chest</strong> in inches. Pick your size, or the
            next one up for a relaxed fit.
          </p>
        ) : kind === "footwear" && !own ? (
          <p className="co-small">
            Mojris and juttis use <strong>UK/India sizes</strong>.
          </p>
        ) : kind === "headwear" && !own ? (
          <p className="co-small">
            Safas and pagdis are sized by <strong>head size</strong> in inches.
          </p>
        ) : null}
        <table className="sg-table">
          <thead>
            <tr>
              <th>Size</th>
              {hasLabel ? <th>Also called</th> : null}
              <th>
                Your {how.name} ({c.unit})
              </th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r.size} className={result?.kind === "size" && result.row.size === r.size ? "is-match" : undefined}>
                <td>{r.size}</td>
                {hasLabel ? <td>{r.label ?? ""}</td> : null}
                <td>
                  {num(r.from)}–{num(r.to)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {own && chart?.note ? <p className="co-small">{chart.note}</p> : null}
        {kind === "garment" && !own ? (
          <p className="co-small">Between sizes, or want it made to your measurements? We also stitch to order: ask about custom tailoring.</p>
        ) : kind === "footwear" && !own ? (
          <p className="co-small">Leather mojris ease a little with wear; if you are between sizes, take the larger one.</p>
        ) : null}
        <p className="sg-note">
          {own ? "Fits" : "This is a general guide; fits"} vary a little by design. Online orders are not exchanged, so if you&rsquo;re
          unsure,{" "}
          <a href={ask} target="_blank" rel="noopener noreferrer">
            send us your measurements on WhatsApp
          </a>{" "}
          and we&rsquo;ll confirm the size.
        </p>
      </div>
    </div>,
    document.body,
  );
}
