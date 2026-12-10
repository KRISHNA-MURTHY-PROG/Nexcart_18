/**
 * Per-seller website customisation, stored as JSON in `Seller.siteConfig`.
 *
 * Layered on top of the seller's template and business type
 * (lib/site-templates.ts, lib/site-industries.ts): every field is optional,
 * and anything the seller has not set falls back to those defaults, so an
 * empty / missing config is always valid.
 *
 * Validation is strict on write (the profile API) and forgiving on read
 * (`parseSiteConfig` drops an invalid blob to `{}` instead of throwing), so a
 * bad row can never take a public storefront down.
 */
import { z } from "zod";
import { HOME_SECTIONS, type HomeSection } from "@/lib/site-templates";

export const HEADING_FONTS = ["default", "sans", "serif", "display", "poppins", "montserrat"] as const;
export const BUTTON_SHAPES = ["default", "pill", "rounded", "square"] as const;

/** Tailwind classes (literal strings so the JIT can see them). */
export const HEADING_FONT_CLASS: Record<Exclude<(typeof HEADING_FONTS)[number], "default">, string> = {
  sans: "font-sans",
  serif: "font-serif",
  display: "font-display",
  poppins: "font-poppins",
  montserrat: "font-montserrat",
};
export const BUTTON_SHAPE_CLASS: Record<Exclude<(typeof BUTTON_SHAPES)[number], "default">, string> = {
  pill: "rounded-full",
  rounded: "rounded-lg",
  square: "rounded-none",
};

// Only plain web links — never javascript:, data:, etc.
const httpUrl = z
  .string()
  .trim()
  .max(300)
  .regex(/^https?:\/\/[^\s]+$/i, "Must be a link starting with http:// or https://");

const optionalUrl = httpUrl.optional().or(z.literal(""));

export const siteConfigSchema = z.object({
  heroHeadline: z.string().trim().max(80).optional(),
  heroSubtext: z.string().trim().max(200).optional(),
  heroCtaText: z.string().trim().max(24).optional(),
  heroImage: optionalUrl,

  announcement: z
    .object({
      enabled: z.boolean(),
      text: z.string().trim().max(140),
      // A site path ("/handle/shop") or a web link — never javascript:, data:, etc.
      link: z
        .string()
        .trim()
        .max(200)
        .regex(/^(\/(?!\/)|https?:\/\/)[^\s]*$/, "Must be a site path like /shop or a link starting with https://")
        .optional()
        .or(z.literal("")),
    })
    .optional(),

  headingFont: z.enum(HEADING_FONTS).optional(),
  buttonShape: z.enum(BUTTON_SHAPES).optional(),

  /** Full ordering of the Home sections. Missing keys are appended in template order. */
  sectionOrder: z.array(z.enum(HOME_SECTIONS)).max(HOME_SECTIONS.length).optional(),
  hiddenSections: z.array(z.enum(HOME_SECTIONS)).max(HOME_SECTIONS.length).optional(),

  features: z
    .array(z.object({ title: z.string().trim().min(1).max(40), text: z.string().trim().max(140) }))
    .max(6)
    .optional(),
  faq: z
    .array(z.object({ q: z.string().trim().min(1).max(140), a: z.string().trim().min(1).max(500) }))
    .max(8)
    .optional(),

  aboutStory: z.string().trim().max(2000).optional(),
  footerNote: z.string().trim().max(160).optional(),

  social: z
    .object({
      instagram: optionalUrl,
      facebook: optionalUrl,
      youtube: optionalUrl,
      website: optionalUrl,
    })
    .optional(),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;

/** Read a stored blob; anything invalid becomes an empty config. */
export function parseSiteConfig(raw: unknown): SiteConfig {
  if (!raw || typeof raw !== "object") return {};
  const parsed = siteConfigSchema.safeParse(raw);
  return parsed.success ? parsed.data : {};
}

/**
 * Final section order: the seller's order (if any) first, then any sections
 * the template lists that the seller's order left out, then hidden ones removed.
 */
export function orderSections(
  templateOrder: HomeSection[],
  config: Pick<SiteConfig, "sectionOrder" | "hiddenSections">
): HomeSection[] {
  const hidden = new Set(config.hiddenSections ?? []);
  const seen = new Set<HomeSection>();
  const out: HomeSection[] = [];
  for (const key of [...(config.sectionOrder ?? []), ...templateOrder]) {
    if (seen.has(key)) continue;
    seen.add(key);
    if (!hidden.has(key)) out.push(key);
  }
  return out;
}
