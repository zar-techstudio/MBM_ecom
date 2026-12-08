import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Read-only access to the shared ERP database through its public storefront
 * functions (see WEBSITE.md). Public key only; no table access.
 * Product content and settings are kept in memory for a minute; availability is read live.
 */

export type Section = "main" | "mahib";

export type Category = {
  slug: string;
  name: string;
  section: Section;
  description: string | null;
  banner: string | null;
  products: number;
};

export type ProductCard = {
  slug: string;
  title: string;
  thumbnail: string | null;
  category: { slug: string; name: string; section: Section };
  kind: "garment" | "fabric" | "empty";
  price_min_paise: number | null;
  price_max_paise: number | null;
  price_from_paise_per_m: number | null;
  sold_out: boolean;
  featured_in_category: boolean;
  featured_rank: number | null;
  home_featured: boolean;
  /** Shown while a shopper holds (phone) or rests the cursor on (desktop) the card.
   * Not sent by the ERP yet; see WEBSITE.md, section 6. */
  hover_image?: string | null;
  /** Short muted clip played on hold/hover instead of hover_image. Bucket path or full URL. */
  video?: string | null;
  /** Average stars from verified reviews, or null when there are none yet. */
  rating?: { average: number; count: number } | null;
  /** Real MRP printed on the tag (ERP, entered by staff). When it is above the price, cards and
   * the product page show the price in red, the MRP crossed out and "x% off". Not sent yet. */
  mrp_paise?: number | null;
  /** New MAHIB pieces: only Gold members can buy them online until this time (null: anyone). */
  gold_until?: string | null;
};

/** One piece of a complete outfit, e.g. role "Safa" with its product card. The product may come
 * from either store. x, y place the piece's dot on the outfit photo (% from the top left), or null. */
export type LookPiece = { role: string; product: ProductCard; x?: number | null; y?: number | null };

/** A complete outfit (MAHIB runway). Every piece is a normal product that can also be bought alone. */
export type Look = {
  slug: string;
  name: string;
  occasion: string | null;
  /** Full-length photo of the whole outfit (bucket path). Any shape; usually a cut-out with a
   * transparent background, so it is shown whole (never cropped). */
  image: string;
  image_alt: string | null;
  pieces: LookPiece[];
};

export type SizeOption = { size: string | null; price_paise: number | null; left: number };

export type Product = ProductCard & {
  description: string | null;
  images: string[];
  tags: string[];
  /** Short bullet list (empty until staff add some; missing before ERP migration 20261030000800). */
  highlights?: string[];
  seo_title: string;
  seo_description: string | null;
  sizes: SizeOption[];
};

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/**
 * Small in-memory cache (per Cloudflare Worker instance): the same question within `seconds` reuses the
 * answer instead of asking the database again. Failed answers are not kept.
 */
const memory = new Map<string, { until: number; value: Promise<unknown> }>();
function remember<T>(key: string, seconds: number, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = memory.get(key);
  if (hit && hit.until > now) return hit.value as Promise<T>;
  const value = load();
  memory.set(key, { until: now + seconds * 1000, value });
  value.catch(() => memory.delete(key));
  return value;
}
const MINUTE = 60;

async function call<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data as T;
}

export async function getCategories(section?: Section): Promise<Category[]> {
  return remember(`categories:${section ?? ""}`, MINUTE, async () =>
    (await call<Category[]>("storefront_categories", { p_section: section ?? null })) ?? [],
  );
}

export async function getProducts(section?: Section, category?: string): Promise<ProductCard[]> {
  return remember(`products:${section ?? ""}:${category ?? ""}`, MINUTE, async () =>
    (await call<ProductCard[]>("storefront_products", {
      p_section: section ?? null,
      p_category: category ?? null,
    })) ?? [],
  );
}

export async function getHomeFeatured(): Promise<ProductCard[]> {
  return remember("home", MINUTE, async () => (await call<ProductCard[]>("storefront_home_featured")) ?? []);
}

/** Cached product content (title, photos, description, SEO). */
export async function getProduct(slug: string): Promise<Product | null> {
  return remember(`product:${slug}`, MINUTE, async () =>
    (await call<Product | null>("storefront_product", { p_slug: slug })) ?? null,
  );
}

/** Live read for sizes, pieces left and sold-out state. Never cached. */
export async function getProductLive(slug: string): Promise<Product | null> {
  return (await call<Product | null>("storefront_product", { p_slug: slug })) ?? null;
}

/** The complete outfits for a section, in staff order (all that staff publish). Read from the ERP's
 * `storefront_looks` function. Until the ERP adds that function the runway is simply not shown;
 * local development (`next dev`) shows sample outfits instead so the design can be worked on. */
export async function getLooks(section: Section): Promise<Look[]> {
  return remember(`looks:${section}`, MINUTE, async () => {
    try {
      return (await call<Look[]>("storefront_looks", { p_section: section })) ?? [];
    } catch (e) {
      if (!/storefront_looks/.test(String(e)) || !/(find|exist)/i.test(String(e))) throw e;
      if (process.env.NODE_ENV === "development" && section === "mahib") {
        return (await import("./sample-looks")).SAMPLE_LOOKS;
      }
      return [];
    }
  });
}

export type Review = { name: string; stars: number; body: string | null; photo: string | null; at: string; verified: boolean };
export type Reviews = { rating: { average: number; count: number } | null; reviews: Review[] };

/** Verified reviews for a product (first page), kept for a minute. Empty if the ERP has none. */
export async function getReviews(slug: string): Promise<Reviews> {
  return remember(`reviews:${slug}`, MINUTE, async () => {
    try {
      return (await call<Reviews>("storefront_reviews", { p_slug: slug, p_limit: 10, p_offset: 0 })) ?? { rating: null, reviews: [] };
    } catch {
      return { rating: null, reviews: [] };
    }
  });
}

/** The points rules, public (ERP item 16f; absent until the ERP sends them). */
export type PointsRules = { enabled: boolean; earn_per_paise: number; point_value_paise: number; min_bill_paise: number | null; max_share_bps: number | null; expiry_months: number | null };
/** Silver and Gold: spend levels over the last 12 months and earn rates in basis points (10000 = 1x). */
export type TierRules = { enabled: boolean; silver_from_paise: number; gold_from_paise: number; silver_earn_bps: number; gold_earn_bps: number; gold_early_days: number };
/** `free_delivery_from_paise`: the owner's free-delivery amount from the ERP's Checkout settings (null = none). */
export type Settings = { whatsapp_number: string; points?: PointsRules | null; tiers?: TierRules | null; free_delivery_from_paise?: number | null };

export async function getSettings(): Promise<Settings> {
  return remember("settings", MINUTE, () => call<Settings>("storefront_settings"));
}
