/**
 * Seller website templates.
 *
 * A template is a bundle of design tokens that the store-site components
 * (components/store-site/*) read to change the look and layout of a seller's
 * website: hero layout, heading font, corner radius, header tone, surface
 * colour and the default order of the Home page sections. The seller's own
 * store colour (Seller.storeColor) still drives the accent in every template.
 *
 * Which template a store gets, in priority order:
 *   1. Seller.siteTemplate — the seller's explicit pick (Dashboard → Website)
 *   2. the default template of the seller's business type (see
 *      lib/site-industries.ts) — so a clothing store, a pickle shop and an
 *      electronics store each look different from the moment they register
 *   3. "classic"
 *
 * Sellers can then override fonts, button shape, section order/visibility and
 * all copy on top of the template — see lib/site-config.ts.
 *
 * Pure and dependency-free: safe to import from server code, client code and
 * zod schemas alike. Class strings are written out in full on purpose —
 * Tailwind only generates CSS for literal strings it can see in the content
 * globs (src/lib is included in tailwind.config.ts).
 */

export const SITE_TEMPLATE_IDS = ["classic", "modern", "boutique", "bold", "fresh", "luxe"] as const;
export type SiteTemplateId = (typeof SITE_TEMPLATE_IDS)[number];

export type HeroLayout = "fullbleed" | "split" | "centered";
export type HeaderTone = "light" | "dark" | "brand";

export const HOME_SECTIONS = [
  "trust",
  "categories",
  "featured",
  "collections",
  "new",
  "features",
  "faq",
  "about",
] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

export interface SiteTemplate {
  id: SiteTemplateId;
  name: string;
  tagline: string;
  hero: HeroLayout;
  header: HeaderTone;
  /** Page background behind every section. */
  surface: string;
  /** Alternate band background (collections, footer). */
  surfaceAlt: string;
  /** Hex of `surface`, only used by the settings-page wireframe preview. */
  previewSurface: string;
  /** Tailwind font family class applied to headings. */
  headingFont: string;
  /** Extra heading classes (case, tracking). */
  headingStyle: string;
  /** Radius for buttons and nav pills. */
  buttonRadius: string;
  /** Radius for tiles and info cards. */
  cardRadius: string;
  /** Default order of the Home page sections after the hero. */
  sections: HomeSection[];
}

export const SITE_TEMPLATES: Record<SiteTemplateId, SiteTemplate> = {
  classic: {
    id: "classic",
    name: "Classic",
    tagline: "Full-width hero, rounded buttons. The familiar default.",
    hero: "fullbleed",
    header: "light",
    surface: "bg-white",
    surfaceAlt: "bg-gray-50",
    previewSurface: "#ffffff",
    headingFont: "font-sans",
    headingStyle: "tracking-tight",
    buttonRadius: "rounded-full",
    cardRadius: "rounded-2xl",
    sections: ["trust", "categories", "featured", "collections", "new", "features", "about", "faq"],
  },
  modern: {
    id: "modern",
    name: "Modern",
    tagline: "Split hero with a dark header and clean, squared edges.",
    hero: "split",
    header: "dark",
    surface: "bg-white",
    surfaceAlt: "bg-slate-50",
    previewSurface: "#ffffff",
    headingFont: "font-display",
    headingStyle: "tracking-tight",
    buttonRadius: "rounded-md",
    cardRadius: "rounded-lg",
    sections: ["featured", "categories", "trust", "new", "features", "collections", "about", "faq"],
  },
  boutique: {
    id: "boutique",
    name: "Boutique",
    tagline: "Elegant serif headings on a warm cream background.",
    hero: "centered",
    header: "light",
    surface: "bg-[#fbf7f1]",
    surfaceAlt: "bg-[#f4ede2]",
    previewSurface: "#fbf7f1",
    headingFont: "font-serif",
    headingStyle: "tracking-normal",
    buttonRadius: "rounded-none",
    cardRadius: "rounded-sm",
    sections: ["collections", "featured", "categories", "new", "features", "about", "faq", "trust"],
  },
  bold: {
    id: "bold",
    name: "Bold",
    tagline: "Brand-coloured header and big uppercase headlines.",
    hero: "fullbleed",
    header: "brand",
    surface: "bg-white",
    surfaceAlt: "bg-gray-100",
    previewSurface: "#ffffff",
    headingFont: "font-display",
    headingStyle: "uppercase tracking-wide",
    buttonRadius: "rounded-lg",
    cardRadius: "rounded-xl",
    sections: ["categories", "featured", "new", "collections", "features", "trust", "about", "faq"],
  },
  fresh: {
    id: "fresh",
    name: "Fresh",
    tagline: "Warm, friendly and rounded. Made for food and everyday goods.",
    hero: "split",
    header: "light",
    surface: "bg-[#fffbf2]",
    surfaceAlt: "bg-[#fdf1dc]",
    previewSurface: "#fffbf2",
    headingFont: "font-poppins",
    headingStyle: "tracking-tight",
    buttonRadius: "rounded-full",
    cardRadius: "rounded-3xl",
    sections: ["featured", "features", "categories", "trust", "new", "collections", "about", "faq"],
  },
  luxe: {
    id: "luxe",
    name: "Luxe",
    tagline: "Dark header, spaced serif capitals and sharp edges for premium goods.",
    hero: "centered",
    header: "dark",
    surface: "bg-white",
    surfaceAlt: "bg-stone-100",
    previewSurface: "#ffffff",
    headingFont: "font-serif",
    headingStyle: "uppercase tracking-[0.12em]",
    buttonRadius: "rounded-none",
    cardRadius: "rounded-none",
    sections: ["featured", "collections", "categories", "features", "new", "about", "trust", "faq"],
  },
};

export const DEFAULT_SITE_TEMPLATE: SiteTemplateId = "classic";

export function isSiteTemplateId(v: unknown): v is SiteTemplateId {
  return typeof v === "string" && (SITE_TEMPLATE_IDS as readonly string[]).includes(v);
}

/** Resolve a stored value (possibly null or from an older/newer build) to a template. */
export function resolveSiteTemplate(raw: string | null | undefined): SiteTemplate {
  return SITE_TEMPLATES[isSiteTemplateId(raw) ? raw : DEFAULT_SITE_TEMPLATE];
}
