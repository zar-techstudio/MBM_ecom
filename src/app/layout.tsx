import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ScrollToTop } from "@/components/ScrollToTop";
import { TopStrip } from "@/components/TopStrip";
import { AddedSheet } from "@/components/AddedSheet";
import { TabBar } from "@/components/TabBar";
import { IntroSplash } from "@/components/IntroSplash";
import { OfflineReady } from "@/components/OfflineReady";
import { CookieBanner } from "@/components/CookieBanner";
import { WelcomeCard, type Welcome } from "@/components/WelcomeCard";
import { getSettings } from "@/lib/catalogue";
import type { PointsExtras } from "@/lib/extras";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./design.css";
import "./globals.css";
import "./refine.css";
import "./shop.css";
import "./home.css";
import "./screens.css";
import "./motion.css";
import "./extras.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-cinzel" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-jakarta" });

/* Search wording (titles and descriptions): what local buyers type, e.g. "sherwani shop in Hyderabad",
 * "wedding sherwani near Charminar", "groom wear Hyderabad". Only true facts about the showroom. */
const DESCRIPTION =
  "Wedding sherwanis, kurtas, indo-westerns, safas and fabrics with same-day tailoring at MAQDOOM’S Big Mall, near Charminar, Hyderabad, since 1895. Shop online, delivered across India.";

/** Pages are built on each visit (the catalogue is kept in memory for a minute, see src/lib/catalogue.ts),
 * so new and sold-out products show without a rebuild. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Sherwanis & Menswear, Charminar, Hyderabad`, template: `%s | ${SITE_NAME}` },
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", description: DESCRIPTION },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

/* The site has one light design: "only light" stops phones (Chrome's auto dark, Samsung's dark
 * mode) from inverting its colours, which turned maroon and gold muddy (phone tests, 7 Dec 2026). */
export const viewport: Viewport = { colorScheme: "only light", themeColor: "#FDFBF7" };

/** The welcome-points rule for the scratch card, once the ERP sends it (null until then). */
async function welcomeRule(): Promise<Welcome | null> {
  const p = (await getSettings().catch(() => null))?.points as (NonNullable<Awaited<ReturnType<typeof getSettings>>["points"]> & PointsExtras) | null | undefined;
  if (!p?.enabled || !p.welcome_points || p.welcome_points <= 0) return null;
  return { points: p.welcome_points, pointValuePaise: p.point_value_paise ?? null, when: p.welcome_when === "sign_up" ? "sign_up" : "first_order" };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const welcome = await welcomeRule();
  const freeFrom = (await getSettings().catch(() => null))?.free_delivery_from_paise ?? null;
  return (
    // data-scroll-behavior: page changes jump straight to the top instead of smooth-scrolling there
    <html lang="en" data-scroll-behavior="smooth" className={`${cinzel.variable} ${cormorant.variable} ${jakarta.variable}`}>
      <body>
        <a href="#content" className="sr-only">
          Skip to content
        </a>
        <TopStrip />
        <SiteHeader />
        <div id="content">{children}</div>
        <SiteFooter />
        <IntroSplash />
        <ScrollToTop />
        <AddedSheet />
        <TabBar freeFrom={freeFrom} />
        <OfflineReady />
        <WelcomeCard welcome={welcome} />
        <CookieBanner />
      </body>
    </html>
  );
}
