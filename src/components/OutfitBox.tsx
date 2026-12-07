import type { PointsRules } from "@/lib/catalogue";
import type { PointsExtras } from "@/lib/extras";

/**
 * Outfit box (reels, 7 Dec 2026; owner: rewards are points, not discounts): pieces from N
 * different categories in one order earn bonus points. The rule comes from the ERP
 * (`points.outfit_box`), which also adds the points; nothing shows until it sends one.
 */
export function OutfitBox({ categories, rules }: { categories: string[]; rules: (PointsRules & PointsExtras) | null | undefined }) {
  const box = rules?.enabled ? rules.outfit_box : null;
  if (!box || !box.pieces || !box.points || box.pieces < 2) return null;
  const have = Math.min(new Set(categories.filter(Boolean)).size, box.pieces);
  const done = have >= box.pieces;
  const worth = rules?.point_value_paise ? Math.round((box.points * rules.point_value_paise) / 100) : null;
  return (
    <div className={`obox${done ? " is-done" : ""}`} role="status">
      <p className="obox-title">{done ? "Outfit box complete" : "Build an outfit box"}</p>
      <p className="obox-text">
        {done ? (
          <>
            You earn <strong>{box.points} bonus points</strong>
            {worth ? ` (worth ₹${worth})` : ""} on this order.
          </>
        ) : (
          <>
            Add {box.pieces - have === 1 ? "a piece" : `${box.pieces - have} pieces`} from{" "}
            {box.pieces - have === 1 ? "another category" : "other categories"} to earn <strong>{box.points} bonus points</strong>
            {worth ? ` (worth ₹${worth})` : ""}.
          </>
        )}
      </p>
      <span className="obox-dots" aria-label={`${have} of ${box.pieces} categories`}>
        {Array.from({ length: box.pieces }, (_, i) => (
          <i key={i} className={i < have ? "is-on" : undefined} />
        ))}
      </span>
    </div>
  );
}
