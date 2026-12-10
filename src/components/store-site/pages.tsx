import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Clock, Phone, MessageCircle, Star, ChevronDown } from "lucide-react";
import { TRUST_ICONS } from "./icons";
import { SellerStoreClient } from "@/components/seller/SellerStoreClient";
import { getSeller, calcBadges } from "@/lib/store-view";
import { featuredProducts, newArrivals, type SiteData } from "@/lib/store-site";
import type { HomeSection } from "@/lib/site-templates";
import { StoreSiteShell } from "./StoreSiteShell";
import { SiteProductGrid } from "./SiteProductGrid";

function SectionHeading({ title, href, cta, headingClass }: { title: string; href?: string; cta?: string; headingClass: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className={headingClass}>{title}</h2>
      {href && (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold hover:underline" style={{ color: "var(--site-primary)" }}>
          {cta ?? "View all"} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

// ─────────────────────────── Home ───────────────────────────
function Hero({ site }: { site: SiteData }) {
  const base = site.basePath;
  const t = site.template;
  const gradient = `linear-gradient(135deg, ${site.colorPrimary}, ${site.colorSecondary})`;
  const h1 = `font-bold leading-tight ${t.headingFont} ${t.headingStyle}`;
  const ctas = (light: boolean) => (
    <div className={`mt-8 flex flex-wrap gap-3 ${t.hero === "centered" ? "justify-center" : ""}`}>
      <Link
        href={`${base}/shop`}
        className={`inline-flex items-center gap-2 ${t.buttonRadius} px-7 py-3 text-sm font-semibold shadow-lg transition hover:scale-[1.03] ${light ? "bg-white text-gray-900" : "text-white"}`}
        style={light ? undefined : { background: "var(--site-primary)" }}
      >
        {site.content.heroCtaText} <ArrowRight className="h-4 w-4" />
      </Link>
      <Link
        href={`${base}/contact`}
        className={`inline-flex items-center ${t.buttonRadius} border px-7 py-3 text-sm font-semibold transition ${light ? "border-white/70 text-white hover:bg-white/10" : "border-gray-300 text-gray-800 hover:bg-gray-100"}`}
      >
        Contact us
      </Link>
    </div>
  );

  // Split: text on the left, banner image (or gradient panel) on the right.
  if (t.hero === "split") {
    return (
      <section className={t.surfaceAlt}>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            {site.isVerified && (
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: "var(--site-primary)" }}>
                <BadgeCheck className="h-3.5 w-3.5" /> Verified seller on NexCart
              </span>
            )}
            <h1 className={`text-4xl sm:text-5xl ${h1}`}>{site.content.heroHeadline}</h1>
            <p className="mt-5 text-lg text-gray-600">{site.content.heroSubtext}</p>
            {ctas(false)}
          </div>
          <div className={`relative aspect-[4/3] overflow-hidden shadow-xl ${t.cardRadius}`} style={{ background: gradient }}>
            {site.content.heroImage && <Image src={site.content.heroImage} alt="" fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />}
          </div>
        </div>
      </section>
    );
  }

  // Centered: logo, serif headline, soft background — boutique feel.
  if (t.hero === "centered") {
    return (
      <section className="relative isolate overflow-hidden">
        {site.content.heroImage && (
          <>
            <Image src={site.content.heroImage} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
            <div className="absolute inset-0 -z-10 bg-white/80" />
          </>
        )}
        <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
          {site.logo && (
            <Image src={site.logo} alt="" width={84} height={84} className="mx-auto mb-6 h-20 w-20 rounded-full border border-gray-300 object-cover" />
          )}
          {site.isVerified && (
            <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--site-primary)" }}>
              <BadgeCheck className="h-3.5 w-3.5" /> Verified seller
            </p>
          )}
          <h1 className={`text-4xl sm:text-6xl ${h1}`}>{site.content.heroHeadline}</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-gray-600">{site.content.heroSubtext}</p>
          {ctas(false)}
        </div>
      </section>
    );
  }

  // Full-bleed (classic and bold): banner or gradient behind white text.
  return (
    <section className="relative isolate overflow-hidden text-white" style={{ background: gradient }}>
      {site.content.heroImage && (
        <>
          <Image src={site.content.heroImage} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/45 to-black/10" />
        </>
      )}
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
        <div className="max-w-2xl">
          {site.isVerified && (
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified seller on NexCart
            </span>
          )}
          <h1 className={`text-4xl sm:text-6xl ${h1}`}>{site.content.heroHeadline}</h1>
          <p className="mt-5 text-lg text-white/90 sm:text-xl">{site.content.heroSubtext}</p>
          {ctas(true)}
        </div>
      </div>
    </section>
  );
}

export function StoreSiteHome({ site }: { site: SiteData }) {
  const base = site.basePath;
  const t = site.template;
  const featured = featuredProducts(site, 8);
  const fresh = newArrivals(site, 4).filter((p) => !featured.slice(0, 4).some((f) => f.id === p.id));
  const heading = `text-2xl font-bold sm:text-3xl ${t.headingFont} ${t.headingStyle}`;

  // Show social proof only when it is real — zeros read as "unproven".
  const stats: Array<{ label: string; value: string }> = [];
  if (site.productCount > 0) stats.push({ label: "Products", value: String(site.productCount) });
  if (site.totalSales >= 1) stats.push({ label: "Orders delivered", value: site.totalSales.toLocaleString("en-IN") });
  if (site.totalRatings >= 1 && site.rating > 0) stats.push({ label: "Rating", value: `${site.rating.toFixed(1)} ★` });
  stats.push({ label: "Selling since", value: String(new Date(site.createdAt).getFullYear()) });

  const sections: Record<HomeSection, React.ReactNode> = {
    trust: (
      <section key="trust" className="border-y border-gray-200">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4">
          {site.content.trust.map(({ icon, title, text }) => {
            const Icon = TRUST_ICONS[icon];
            return (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-6 w-6 shrink-0" style={{ color: "var(--site-primary)" }} />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs leading-relaxed text-gray-500">{text}</p>
              </div>
            </div>
            );
          })}
        </div>
      </section>
    ),

    categories: site.categories.length > 0 && (
      <section key="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeading title={site.industry.copy.categoriesTitle} href={`${base}/shop`} headingClass={heading} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {site.categories.slice(0, 8).map((c) => (
            <Link key={c.name} href={`${base}/shop?category=${encodeURIComponent(c.name)}`} className={`group relative aspect-[4/3] overflow-hidden bg-gray-100 ${t.cardRadius}`}>
              {c.image && <Image src={c.image} alt="" fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 p-4 text-white">
                <p className={`text-lg font-semibold ${t.headingFont}`}>{c.name}</p>
                <p className="text-xs text-white/80">{c.count} {c.count === 1 ? "product" : "products"}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    ),

    featured: featured.length > 0 && (
      <section key="featured" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeading title={site.industry.copy.featuredTitle} href={`${base}/shop`} headingClass={heading} />
        <SiteProductGrid site={site} products={featured} />
      </section>
    ),

    collections: site.collections.length > 0 && (
      <section key="collections" className={`py-14 ${t.surfaceAlt}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading title="Collections" headingClass={heading} />
          <div className="flex gap-6 overflow-x-auto pb-2">
            {site.collections.map((c) => (
              <Link key={c.id} href={`${base}/shop`} className="group flex w-28 shrink-0 flex-col items-center gap-3 text-center">
                <span className="relative h-24 w-24 overflow-hidden rounded-full border-2 bg-white" style={{ borderColor: "var(--site-primary)" }}>
                  {c.image && <Image src={c.image} alt="" fill sizes="96px" className="object-cover transition group-hover:scale-110" />}
                </span>
                <span className="text-sm font-medium">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ),

    new: fresh.length > 0 && (
      <section key="new" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeading title={site.industry.copy.newTitle} href={`${base}/shop`} headingClass={heading} />
        <SiteProductGrid site={site} products={fresh} />
      </section>
    ),

    features: site.content.features.length > 0 && (
      <section key="features" className={`py-14 ${t.surfaceAlt}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading title={site.industry.copy.featuresTitle} headingClass={heading} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {site.content.features.map((f) => (
              <div key={f.title} className={`border border-gray-200 bg-white p-6 ${t.cardRadius}`}>
                <span className="mb-3 block h-1 w-10" style={{ background: "var(--site-primary)" }} />
                <p className={`text-lg font-semibold ${t.headingFont}`}>{f.title}</p>
                {f.text && <p className="mt-2 text-sm leading-relaxed text-gray-600">{f.text}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    ),

    faq: site.content.faq.length > 0 && (
      <section key="faq" className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <SectionHeading title="Frequently asked questions" headingClass={heading} />
        <div className="space-y-3">
          {site.content.faq.map((f) => (
            <details key={f.q} className={`group border border-gray-200 bg-white px-5 py-4 ${t.cardRadius}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    ),

    about: (
      <section key="about" className="border-t border-gray-200 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className={heading}>About {site.storeName}</h2>
            <p className="mt-4 line-clamp-5 leading-relaxed text-gray-600">
              {site.content.aboutStory || `${site.storeName} is an independent seller on NexCart.`}
            </p>
            <Link href={`${base}/about`} className="mt-6 inline-flex items-center gap-1 font-semibold hover:underline" style={{ color: "var(--site-primary)" }}>
              Our story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <dl className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div key={s.label} className={`border border-gray-200 p-6 text-center ${t.cardRadius}`}>
                <dd className={`text-3xl font-bold ${t.headingFont}`} style={{ color: "var(--site-primary)" }}>{s.value}</dd>
                <dt className="mt-1 text-sm text-gray-500">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>
    ),
  };

  return (
    <StoreSiteShell site={site} active="home">
      <Hero site={site} />
      {t.sections.map((key) => sections[key])}
    </StoreSiteShell>
  );
}

// ─────────────────────────── Shop ───────────────────────────
/**
 * The full catalogue (search, filters, sort, collections, offers, quick view)
 * is the existing SellerStoreClient. Private seller columns are stripped
 * before it is serialised into the page.
 */
export async function StoreSiteShop({
  site,
  sellerId,
  initialCategory,
}: {
  site: SiteData;
  sellerId: string;
  initialCategory?: string;
}) {
  const data = await getSeller(sellerId);
  if (!data) return null;
  const { collections, ...seller } = data;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { walletBalance, gstin, userId, state, ...publicSeller } = seller;
  const categories = Array.from(
    new Set(seller.products.map((p) => p.category?.name).filter(Boolean))
  ) as string[];

  return (
    <StoreSiteShell site={site} active="shop">
      <SellerStoreClient
        seller={{ ...publicSeller, highlights: seller.highlights ?? [] }}
        categories={categories}
        collections={collections}
        badges={calcBadges(seller)}
        initialCategory={initialCategory && categories.includes(initialCategory) ? initialCategory : undefined}
        embedded
      />
    </StoreSiteShell>
  );
}

// ─────────────────────────── About ───────────────────────────
export function StoreSiteAbout({ site }: { site: SiteData }) {
  const t = site.template;
  const since = new Date(site.createdAt).getFullYear();
  return (
    <StoreSiteShell site={site} active="about">
      <section className="py-16 text-white" style={{ background: `linear-gradient(135deg, ${site.colorPrimary}, ${site.colorSecondary})` }}>
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className={`text-4xl font-bold sm:text-5xl ${t.headingFont} ${t.headingStyle}`}>About {site.storeName}</h1>
          <p className="mt-3 text-white/85">Selling on NexCart since {since}</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold">Our story</h2>
        <p className="mt-4 whitespace-pre-line leading-relaxed text-gray-700">
          {site.content.aboutStory || `${site.storeName} is an independent seller on NexCart, offering ${site.productCount} products.`}
        </p>

        {site.highlights.length > 0 && (
          <>
            <h2 className="mt-12 text-2xl font-bold">Why shop with us</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {site.highlights.map((h) => (
                <li key={h} className="flex gap-3 rounded-xl border border-gray-200 p-4 text-sm">
                  <Star className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--site-primary)" }} />
                  {h}
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {site.content.trust.map(({ icon, title, text }) => {
            const Icon = TRUST_ICONS[icon];
            return (
              <div key={title} className={`flex gap-3 bg-gray-50 p-4 ${t.cardRadius}`}>
                <Icon className="h-5 w-5 shrink-0" style={{ color: "var(--site-primary)" }} />
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-gray-500">{text}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link href={`${site.basePath}/shop`} className={`inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold text-white ${t.buttonRadius}`} style={{ background: "var(--site-primary)" }}>
            Browse the shop <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </StoreSiteShell>
  );
}

// ─────────────────────────── Contact ───────────────────────────
export function StoreSiteContact({ site }: { site: SiteData }) {
  const t = site.template;
  const phone = site.contactPhone;
  const maps = site.storeAddress ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.storeAddress)}` : null;
  const card = `flex items-start gap-4 border border-gray-200 p-6 ${t.cardRadius}`;

  return (
    <StoreSiteShell site={site} active="contact">
      <section className="py-16 text-white" style={{ background: `linear-gradient(135deg, ${site.colorPrimary}, ${site.colorSecondary})` }}>
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className={`text-4xl font-bold sm:text-5xl ${t.headingFont} ${t.headingStyle}`}>Contact us</h1>
          <p className="mt-3 text-white/85">Questions about an order or a product? We&apos;re happy to help.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl gap-4 px-4 py-14 sm:grid-cols-2 sm:px-6">
        {phone && (
          <a href={`tel:+${phone}`} className={card}>
            <Phone className="h-6 w-6 shrink-0" style={{ color: "var(--site-primary)" }} />
            <div><p className="font-semibold">Call</p><p className="text-sm text-gray-600">+{phone}</p></div>
          </a>
        )}
        {phone && (
          <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" className={card}>
            <MessageCircle className="h-6 w-6 shrink-0" style={{ color: "var(--site-primary)" }} />
            <div><p className="font-semibold">WhatsApp</p><p className="text-sm text-gray-600">Chat with the store</p></div>
          </a>
        )}
        {site.storeAddress && (
          <a href={maps ?? undefined} target="_blank" rel="noopener noreferrer" className={card}>
            <MapPin className="h-6 w-6 shrink-0" style={{ color: "var(--site-primary)" }} />
            <div><p className="font-semibold">Visit</p><p className="text-sm text-gray-600">{site.storeAddress}</p></div>
          </a>
        )}
        {site.pickupHours && (
          <div className={card}>
            <Clock className="h-6 w-6 shrink-0" style={{ color: "var(--site-primary)" }} />
            <div><p className="font-semibold">Opening hours</p><p className="text-sm text-gray-600">{site.pickupHours}</p></div>
          </div>
        )}
        {!phone && !site.storeAddress && !site.pickupHours && (
          <p className="col-span-full text-center text-gray-500">
            This store has not added contact details yet. You can message the seller from any product page.
          </p>
        )}
      </section>
    </StoreSiteShell>
  );
}
