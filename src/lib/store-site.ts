/**
 * Data layer for the seller "website" pages (/<handle>, /<handle>/shop,
 * /about, /contact and the /store/<sellerId>/... equivalents).
 *
 * It wraps the already-cached `getSeller` loader and returns ONLY the fields
 * a public storefront needs. The raw Seller row also holds private data
 * (walletBalance, gstin, userId, ...) which must never be serialised into a
 * page any visitor can open, so everything the new pages render goes through
 * `toPublicSite` below.
 */
import { notFound, permanentRedirect } from "next/navigation";
import { getSeller } from "@/lib/store-view";
import { resolveHandle } from "@/lib/store-handle-db";
import { storeUrlFor } from "@/lib/store-url";
import { parseStoreColor } from "@/lib/store-color";
import { resolveSiteTemplate, type SiteTemplate } from "@/lib/site-templates";
import { resolveIndustry, type IndustryPreset, type TrustItem } from "@/lib/site-industries";
import {
  parseSiteConfig,
  orderSections,
  HEADING_FONT_CLASS,
  BUTTON_SHAPE_CLASS,
  type SiteConfig,
} from "@/lib/site-config";

export type SiteSection = "home" | "shop" | "about" | "contact";

export interface SiteProduct {
  id: string;
  productId: string;
  name: string;
  description: string | null;
  price: number;
  comparePrice: number | null;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  isFeatured: boolean;
  salesCount: number;
  createdAt: Date;
  categoryName: string | null;
  condition: string | null;
  cardDesign: string | null;
  cardFont: string | null;
  cardDisplayText: string | null;
  cardBorderColor: string | null;
  cardImagePosition: string | null;
  cardImageAutoSlide: boolean;
  showVariantsOnCard: boolean;
  variants: Array<{ id: string; name: string; value: string; price: number | null; stock: number }>;
}

export interface SiteContent {
  heroHeadline: string;
  heroSubtext: string;
  heroCtaText: string;
  heroImage: string | null;
  trust: TrustItem[];
  features: Array<{ title: string; text: string }>;
  faq: Array<{ q: string; a: string }>;
  aboutStory: string | null;
  footerNote: string | null;
  announcement: { text: string; link: string | null } | null;
  social: Array<{ key: "instagram" | "facebook" | "youtube" | "website"; url: string }>;
}

export interface SiteData {
  /** Internal DB id — used only server-side; never rendered. */
  sellerId: string;
  storeName: string;
  description: string | null;
  logo: string | null;
  banner: string | null;
  isVerified: boolean;
  /** Effective design tokens: template, plus the seller's font / button / section overrides. */
  template: SiteTemplate;
  industry: IndustryPreset;
  /** Resolved copy and content, with industry defaults filled in. */
  content: SiteContent;
  /** Set when the seller paused the store; every page shows the closed screen. */
  paused: { message: string | null } | null;
  /** Path prefix for every link on the site: "/pickles_02" or "/store/ABC". */
  basePath: string;
  colorPrimary: string;
  colorSecondary: string;
  rating: number;
  totalRatings: number;
  totalSales: number;
  productCount: number;
  createdAt: Date;
  isLocalStore: boolean;
  storeAddress: string | null;
  pickupHours: string | null;
  /** Digits only (may include country code). Same number the store's Contact button already exposes. */
  contactPhone: string | null;
  highlights: string[];
  products: SiteProduct[];
  categories: Array<{ name: string; count: number; image: string | null }>;
  collections: Array<{
    id: string;
    name: string;
    image: string | null;
    productIds: string[];
    filterTag: string;
  }>;
}

const FALLBACK_PRIMARY = "#111827";

function darken(hex: string, factor = 0.72): string {
  const ch = (i: number) =>
    Math.floor(parseInt(hex.slice(i, i + 2), 16) * factor)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(1)}${ch(3)}${ch(5)}`;
}

type LoadedSeller = NonNullable<Awaited<ReturnType<typeof getSeller>>>;

function toPublicSite(data: LoadedSeller): SiteData {
  const { collections, ...seller } = data;
  const industry = resolveIndustry(seller.businessType);
  const config: SiteConfig = parseSiteConfig(seller.siteConfig);

  // Accent: the seller's Page Colour, else their business type's default.
  const parsed = parseStoreColor(seller.storeColor) ?? parseStoreColor(industry.accent);
  const primary = parsed?.primary ?? FALLBACK_PRIMARY;

  // Template: the seller's pick, else their business type's default; then
  // the seller's own overrides on top.
  const baseTemplate = resolveSiteTemplate(seller.siteTemplate || industry.template);
  const template: SiteTemplate = {
    ...baseTemplate,
    headingFont:
      config.headingFont && config.headingFont !== "default"
        ? HEADING_FONT_CLASS[config.headingFont]
        : baseTemplate.headingFont,
    buttonRadius:
      config.buttonShape && config.buttonShape !== "default"
        ? BUTTON_SHAPE_CLASS[config.buttonShape]
        : baseTemplate.buttonRadius,
    sections: orderSections(baseTemplate.sections, config),
  };

  const description = (seller.description ?? "").trim();
  const firstSentence = description ? description.split(/(?<=[.!?])\s/)[0] : "";
  const content: SiteContent = {
    heroHeadline: config.heroHeadline?.trim() || seller.storeName,
    heroSubtext:
      config.heroSubtext?.trim() ||
      (firstSentence
        ? firstSentence.length > 140
          ? `${firstSentence.slice(0, 137)}…`
          : firstSentence
        : industry.copy.tagline(seller.storeName)),
    heroCtaText: config.heroCtaText?.trim() || industry.copy.ctaLabel,
    heroImage: config.heroImage || seller.banner || null,
    trust: industry.trust,
    features: config.features ?? [],
    faq: config.faq ?? [],
    aboutStory: config.aboutStory?.trim() || description || null,
    footerNote: config.footerNote?.trim() || null,
    announcement:
      config.announcement?.enabled && config.announcement.text.trim()
        ? { text: config.announcement.text.trim(), link: config.announcement.link?.trim() || null }
        : null,
    social: (["instagram", "facebook", "youtube", "website"] as const).flatMap((key) => {
      const url = config.social?.[key];
      return url ? [{ key, url }] : [];
    }),
  };

  const products: SiteProduct[] = seller.products.map((p) => ({
    id: p.id,
    productId: p.productId,
    name: p.name,
    description: p.description ?? null,
    price: p.price,
    comparePrice: p.comparePrice ?? null,
    images: p.images,
    rating: p.rating,
    reviewCount: p.reviewCount,
    stock: p.stock,
    isFeatured: p.isFeatured,
    salesCount: p.salesCount,
    createdAt: p.createdAt,
    categoryName: p.category?.name ?? null,
    condition: p.condition ?? null,
    cardDesign: p.cardDesign ?? null,
    cardFont: p.cardFont ?? null,
    cardDisplayText: p.cardDisplayText ?? null,
    cardBorderColor: p.cardBorderColor ?? null,
    cardImagePosition: p.cardImagePosition ?? null,
    cardImageAutoSlide: p.cardImageAutoSlide ?? false,
    showVariantsOnCard: p.showVariantsOnCard ?? true,
    variants: p.variants.map((v) => ({
      id: v.id,
      name: v.name,
      value: v.value,
      price: v.price ?? null,
      stock: v.stock,
    })),
  }));

  // Category tiles: name, product count, and the first product photo in it.
  const byCat = new Map<string, { count: number; image: string | null }>();
  for (const p of products) {
    if (!p.categoryName) continue;
    const cur = byCat.get(p.categoryName) ?? { count: 0, image: null };
    cur.count += 1;
    if (!cur.image && p.images[0]) cur.image = p.images[0];
    byCat.set(p.categoryName, cur);
  }

  return {
    sellerId: seller.sellerId,
    storeName: seller.storeName,
    description: seller.description ?? null,
    logo: seller.logo ?? null,
    banner: seller.banner ?? null,
    isVerified: seller.isVerified,
    template,
    industry,
    content,
    paused: seller.storePaused ? { message: seller.storePausedMsg?.trim() || null } : null,
    basePath: storeUrlFor(seller),
    colorPrimary: primary,
    colorSecondary: parsed?.secondary ?? darken(primary),
    rating: seller.rating,
    totalRatings: seller.totalRatings,
    totalSales: seller.totalSales,
    productCount: products.length,
    createdAt: seller.createdAt,
    isLocalStore: seller.isLocalStore,
    storeAddress: seller.storeAddress ?? null,
    pickupHours: seller.pickupHours ?? null,
    contactPhone: seller.user?.phone?.replace(/\D/g, "") || null,
    highlights: (seller.highlights ?? []).filter(Boolean),
    products,
    categories: Array.from(byCat, ([name, v]) => ({ name, ...v })).sort(
      (a, b) => b.count - a.count
    ),
    collections: collections.map((c) => {
      let ids: string[] = [];
      try {
        ids = JSON.parse(c.productIds || "[]");
      } catch {
        ids = [];
      }
      return { id: c.id, name: c.name, image: c.image, productIds: ids, filterTag: c.filterTag };
    }),
  };
}

/** Load public site data by internal sellerId, or 404. */
export async function loadSite(sellerId: string): Promise<SiteData> {
  let data;
  try {
    data = await getSeller(sellerId);
  } catch {
    notFound();
  }
  if (!data) notFound();
  return toPublicSite(data);
}

/**
 * Resolve the `[handle]` URL segment to a sellerId. Retired handles redirect
 * (permanently) to the current handle, keeping the same sub-page.
 */
export async function sellerIdForHandle(handle: string, subPath = ""): Promise<string> {
  const resolved = await resolveHandle(handle);
  if (resolved.kind === "unknown") notFound();
  if (resolved.kind === "retired") {
    permanentRedirect(
      resolved.currentHandle
        ? `/${resolved.currentHandle}${subPath}`
        : `/store/${resolved.sellerId}${subPath}`
    );
  }
  return resolved.sellerId;
}

/** Products shown on the Home page, best first. */
export function featuredProducts(site: SiteData, limit = 8): SiteProduct[] {
  const featured = site.products.filter((p) => p.isFeatured);
  const rest = site.products
    .filter((p) => !p.isFeatured)
    .sort((a, b) => b.salesCount - a.salesCount);
  return [...featured, ...rest].slice(0, limit);
}

export function newArrivals(site: SiteData, limit = 8): SiteProduct[] {
  return [...site.products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}
