import type { KeyFact } from "@/lib/extras";

/* Line icons for each kind of fact (strokes set in extras.css). */
const ICON: Record<KeyFact["kind"], React.ReactNode> = {
  fabric: <path d="M5 4h14v16H5zM5 9h14M5 14h14M10 4v16" />,
  craft: <path d="M4 20 16.5 7.5M14 5l5 5M16.5 7.5 19 5M6.5 17.5l-2 2.5M9 9c-2 0-4-1.5-4-4 2.5 0 4 2 4 4z" />,
  colour: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v17M3.5 12h17" />
    </>
  ),
  occasion: <path d="M12 3.5 14.4 9l5.6.5-4.3 3.7 1.3 5.6L12 15.9l-5 2.9 1.3-5.6L4 9.5 9.6 9z" />,
  fit: <path d="M8 3.5 4 6l1.5 4L7 9.5V20h10V9.5l1.5.5L20 6l-4-2.5c-.5 1.5-2 2.5-4 2.5s-3.5-1-4-2.5z" />,
  care: <path d="M4 8h16l-2 11H6zM9 8c0-2 1.3-3.5 3-3.5S15 6 15 8M9.5 13h5" />,
  origin: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  work: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />,
};

/** Key facts as icons (reels, 7 Dec 2026, Allele): fabric, craft, colour… from the ERP's `facts`.
 * Nothing until staff add them. At most six. */
export function KeyFacts({ facts }: { facts?: KeyFact[] | null }) {
  const list = (facts ?? []).filter((f) => f && f.label && f.value).slice(0, 6);
  if (!list.length) return null;
  return (
    <ul className="kf" aria-label="Key facts">
      {list.map((f, i) => (
        <li key={i}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {ICON[f.kind] ?? ICON.work}
          </svg>
          <span>
            <small>{f.label}</small>
            {f.value}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** "Loved by 120 shoppers" from the ERP's `loved_by` (different shoppers who bought or saved it);
 * shown from 5, so a new piece never says "Loved by 1". */
export function LovedBy({ count }: { count?: number | null }) {
  if (!count || count < 5) return null;
  return (
    <p className="loved">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />
      </svg>
      Loved by <strong>{count.toLocaleString("en-IN")}</strong> shoppers
    </p>
  );
}
