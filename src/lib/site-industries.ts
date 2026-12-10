/**
 * Business types ("industries") and what each one gets by default.
 *
 * A seller picks a business type when registering (and can change it in
 * Dashboard → Website). It decides, until the seller overrides it:
 *   - the default website template (so a clothing store, a pickle shop and an
 *     electronics store look different from day one),
 *   - the default accent colour (used only while the seller has not chosen a
 *     Page Colour),
 *   - the wording of the Home page (button label, section titles),
 *   - which reassurance points are shown in the trust strip.
 *
 * Defaults only state things that are true of every NexCart seller (verified
 * account, secure Razorpay checkout, tracked delivery, the returns policy).
 * Product claims such as "no preservatives" or "handmade" are NEVER
 * pre-filled — sellers add those themselves via the Website editor, where
 * `starters` offers one-click editable suggestions.
 *
 * Pure and dependency-free (shared by server, client and zod schemas).
 */
import type { SiteTemplateId } from "@/lib/site-templates";

export const BUSINESS_TYPES = [
  "fashion",
  "food",
  "electronics",
  "jewellery",
  "beauty",
  "home",
  "general",
] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

/** Keys map to lucide icons in components/store-site/icons.ts. */
export type TrustIcon =
  | "verified"
  | "returns"
  | "secure"
  | "delivery"
  | "package"
  | "quality"
  | "size"
  | "warranty"
  | "gem"
  | "sparkle";

export interface TrustItem {
  icon: TrustIcon;
  title: string;
  text: string;
}

export interface IndustryPreset {
  id: BusinessType;
  label: string;
  examples: string;
  template: SiteTemplateId;
  /** storeColor-format accent ("#rrggbb" or "#rrggbb,#rrggbb"), used until the seller sets their own. */
  accent: string;
  copy: {
    ctaLabel: string;
    featuredTitle: string;
    categoriesTitle: string;
    newTitle: string;
    featuresTitle: string;
    tagline: (storeName: string) => string;
  };
  trust: TrustItem[];
  /** Editable one-click suggestions offered in the editor. NOT shown on the site until the seller adds them. */
  starters: {
    features: Array<{ title: string; text: string }>;
    faq: Array<{ q: string; a: string }>;
  };
}

const T = {
  verified: { icon: "verified", title: "Verified seller", text: "Store checked by NexCart" } as TrustItem,
  secure: { icon: "secure", title: "Secure payment", text: "Protected checkout via Razorpay" } as TrustItem,
  delivery: { icon: "delivery", title: "Tracked delivery", text: "Follow your order every step" } as TrustItem,
  returns: { icon: "returns", title: "Easy returns", text: "See our returns policy for eligible items" } as TrustItem,
};

export const INDUSTRIES: Record<BusinessType, IndustryPreset> = {
  fashion: {
    id: "fashion",
    label: "Fashion & clothing",
    examples: "Sarees, kurtas, western wear, footwear, bags",
    template: "boutique",
    accent: "#9f1239,#be123c",
    copy: {
      ctaLabel: "Shop the collection",
      featuredTitle: "Trending styles",
      categoriesTitle: "Shop by category",
      newTitle: "New arrivals",
      featuresTitle: "Why you'll love us",
      tagline: (n) => `Discover the latest fashion from ${n}.`,
    },
    trust: [T.returns, T.secure, T.delivery, T.verified],
    starters: {
      features: [
        { title: "Fresh designs", text: "New styles added regularly." },
        { title: "Size guidance", text: "Message us and we'll help you pick the right size." },
        { title: "Gift ready", text: "Ask us about gifting options." },
      ],
      faq: [
        { q: "How do I choose my size?", a: "Check the size details on each product page, or contact us and we'll help you choose." },
        { q: "Can I return or exchange an item?", a: "Eligible items can be returned within the return window. See our returns policy for details." },
        { q: "How long does delivery take?", a: "Delivery time depends on your pincode. You can check it on the product page." },
      ],
    },
  },
  food: {
    id: "food",
    label: "Food & groceries",
    examples: "Pickles, sweets, snacks, spices, tea, homemade foods",
    template: "fresh",
    accent: "#b45309,#d97706",
    copy: {
      ctaLabel: "Order now",
      featuredTitle: "Our bestsellers",
      categoriesTitle: "Browse our range",
      newTitle: "Freshly added",
      featuresTitle: "What makes us special",
      tagline: (n) => `Authentic flavours from ${n}, delivered to your door.`,
    },
    trust: [{ icon: "package", title: "Carefully packed", text: "Packed to arrive in good condition" }, T.secure, T.delivery, T.verified],
    starters: {
      features: [
        { title: "Traditional recipes", text: "Made the way it has always been made." },
        { title: "Small batches", text: "Prepared in small batches for consistent taste." },
        { title: "Quality ingredients", text: "Carefully chosen ingredients in every jar." },
      ],
      faq: [
        { q: "What is the shelf life?", a: "The shelf life is printed on every pack. Store as directed on the label." },
        { q: "How should I store it?", a: "Keep it in a cool, dry place and use a clean, dry spoon each time." },
        { q: "What if my order arrives damaged?", a: "Contact us with a photo as soon as it arrives and we'll sort it out." },
      ],
    },
  },
  electronics: {
    id: "electronics",
    label: "Electronics & gadgets",
    examples: "Phones, accessories, audio, appliances, computers",
    template: "modern",
    accent: "#1d4ed8,#2563eb",
    copy: {
      ctaLabel: "Shop deals",
      featuredTitle: "Top picks",
      categoriesTitle: "Shop by category",
      newTitle: "Just launched",
      featuresTitle: "Why buy from us",
      tagline: (n) => `Gadgets and accessories from ${n}.`,
    },
    trust: [T.secure, T.verified, T.returns, T.delivery],
    starters: {
      features: [
        { title: "Warranty support", text: "Ask us about warranty on any product." },
        { title: "Clear specifications", text: "Full specs listed on every product page." },
        { title: "Fast dispatch", text: "Orders are processed quickly." },
      ],
      faq: [
        { q: "Is there a warranty?", a: "Warranty details are mentioned on each product page. Contact us if you need help." },
        { q: "Do you provide a GST invoice?", a: "Yes, a GST invoice is available for your order." },
        { q: "What if the product is faulty?", a: "Contact us right away. Eligible items can be returned within the return window." },
      ],
    },
  },
  jewellery: {
    id: "jewellery",
    label: "Jewellery & accessories",
    examples: "Gold-plated, silver, imitation, watches, gifts",
    template: "luxe",
    accent: "#a16207,#ca8a04",
    copy: {
      ctaLabel: "Explore the collection",
      featuredTitle: "Signature pieces",
      categoriesTitle: "Shop by style",
      newTitle: "New in",
      featuresTitle: "The details",
      tagline: (n) => `Jewellery and accessories from ${n}.`,
    },
    trust: [{ icon: "gem", title: "Gift ready", text: "Perfect for special occasions" }, T.secure, T.delivery, T.verified],
    starters: {
      features: [
        { title: "Careful packaging", text: "Every piece is packed with care." },
        { title: "Occasion pieces", text: "Styles for weddings, festivals and everyday wear." },
        { title: "Care guide", text: "Ask us how to keep your jewellery looking new." },
      ],
      faq: [
        { q: "How do I care for my jewellery?", a: "Store it dry, away from perfume and water, and wipe it with a soft cloth." },
        { q: "Can I return an item?", a: "Eligible items can be returned within the return window. See our returns policy." },
        { q: "Do you offer gift packing?", a: "Message us before ordering and we'll tell you what we can do." },
      ],
    },
  },
  beauty: {
    id: "beauty",
    label: "Beauty & personal care",
    examples: "Skincare, makeup, hair care, fragrance",
    template: "boutique",
    accent: "#be185d,#db2777",
    copy: {
      ctaLabel: "Shop beauty",
      featuredTitle: "Bestsellers",
      categoriesTitle: "Shop by category",
      newTitle: "New in",
      featuresTitle: "Why choose us",
      tagline: (n) => `Beauty and personal care from ${n}.`,
    },
    trust: [{ icon: "sparkle", title: "Carefully packed", text: "Packed to arrive in good condition" }, T.secure, T.delivery, T.verified],
    starters: {
      features: [
        { title: "Ingredient details", text: "Ingredients are listed on each product page." },
        { title: "Skin-type guidance", text: "Message us and we'll help you pick what suits you." },
        { title: "Sealed packs", text: "Products are dispatched in sealed packaging." },
      ],
      faq: [
        { q: "Is this suitable for my skin type?", a: "Check the product details, or contact us and we'll guide you." },
        { q: "What is the expiry date?", a: "The expiry or best-before date is printed on every pack." },
        { q: "Can I return an opened product?", a: "Please read our returns policy for what is eligible." },
      ],
    },
  },
  home: {
    id: "home",
    label: "Home & living",
    examples: "Decor, furniture, kitchenware, furnishings",
    template: "classic",
    accent: "#0f766e,#14b8a6",
    copy: {
      ctaLabel: "Shop home",
      featuredTitle: "Featured for your home",
      categoriesTitle: "Shop by room",
      newTitle: "New arrivals",
      featuresTitle: "Why choose us",
      tagline: (n) => `Home and living essentials from ${n}.`,
    },
    trust: [T.verified, T.secure, T.delivery, T.returns],
    starters: {
      features: [
        { title: "Made to last", text: "Practical pieces for everyday living." },
        { title: "Clear dimensions", text: "Sizes are listed on every product page." },
        { title: "Safe packing", text: "Packed to protect your order in transit." },
      ],
      faq: [
        { q: "What are the dimensions?", a: "Dimensions are listed on each product page." },
        { q: "Is assembly required?", a: "If assembly is needed, it's mentioned on the product page." },
        { q: "What if my order arrives damaged?", a: "Contact us with photos right away and we'll help." },
      ],
    },
  },
  general: {
    id: "general",
    label: "Other / general store",
    examples: "A bit of everything",
    template: "classic",
    accent: "#111827",
    copy: {
      ctaLabel: "Shop now",
      featuredTitle: "Featured products",
      categoriesTitle: "Shop by category",
      newTitle: "New arrivals",
      featuresTitle: "Why shop with us",
      tagline: (n) => `Shop the latest from ${n}.`,
    },
    trust: [T.verified, T.returns, T.secure, T.delivery],
    starters: {
      features: [
        { title: "Quality you can trust", text: "Every product is checked before dispatch." },
        { title: "Friendly support", text: "Message us any time with questions." },
        { title: "Quick dispatch", text: "Orders are processed promptly." },
      ],
      faq: [
        { q: "How long does delivery take?", a: "Delivery time depends on your pincode. You can check it on the product page." },
        { q: "Can I return an item?", a: "Eligible items can be returned within the return window. See our returns policy." },
        { q: "How can I contact the store?", a: "Use the Contact page and we'll get back to you." },
      ],
    },
  },
};

export function isBusinessType(v: unknown): v is BusinessType {
  return typeof v === "string" && (BUSINESS_TYPES as readonly string[]).includes(v);
}

export function resolveIndustry(raw: string | null | undefined): IndustryPreset {
  return INDUSTRIES[isBusinessType(raw) ? raw : "general"];
}
