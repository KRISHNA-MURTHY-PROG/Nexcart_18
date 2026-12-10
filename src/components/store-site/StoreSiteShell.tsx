import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, PauseCircle, Menu, ShoppingBag, MapPin, Clock, Mail, Instagram, Facebook, Youtube, Globe, MessageCircle } from "lucide-react";
import type { SiteData, SiteSection } from "@/lib/store-site";

/** Header look per template tone. Full class strings so Tailwind can see them. */
const HEADER_TONES = {
  light: {
    bar: "border-b border-gray-200 bg-white/95 text-gray-900 backdrop-blur",
    idle: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    active: "text-white",
    activeStyle: { background: "var(--site-primary)" } as React.CSSProperties,
    cart: "border-gray-200 text-gray-700 hover:bg-gray-50",
    menuBtn: "border-gray-200",
    menuPanel: "border-gray-200 bg-white text-gray-700",
  },
  dark: {
    bar: "border-b border-slate-800 bg-slate-900 text-white",
    idle: "text-slate-300 hover:bg-white/10 hover:text-white",
    active: "text-white",
    activeStyle: { background: "var(--site-primary)" } as React.CSSProperties,
    cart: "border-slate-700 text-slate-200 hover:bg-white/10",
    menuBtn: "border-slate-700",
    menuPanel: "border-slate-700 bg-slate-900 text-slate-200",
  },
  brand: {
    bar: "text-white shadow-md",
    idle: "text-white/85 hover:bg-white/15 hover:text-white",
    active: "bg-white text-gray-900",
    activeStyle: undefined as React.CSSProperties | undefined,
    cart: "border-white/50 text-white hover:bg-white/15",
    menuBtn: "border-white/50",
    menuPanel: "border-gray-200 bg-white text-gray-700",
  },
} as const;

const SOCIAL_ICON = { instagram: Instagram, facebook: Facebook, youtube: Youtube, website: Globe } as const;
const SOCIAL_LABEL = { instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", website: "Website" } as const;

const NAV: Array<{ key: SiteSection; label: string; path: string }> = [
  { key: "home", label: "Home", path: "" },
  { key: "shop", label: "Shop", path: "/shop" },
  { key: "about", label: "About", path: "/about" },
  { key: "contact", label: "Contact", path: "/contact" },
];

/**
 * The seller's own website chrome: sticky header with store navigation and a
 * footer. Pages render inside it so a store reads as an independent website
 * instead of a marketplace profile. Colours come from the seller's store
 * colour via CSS variables, set on the wrapper.
 */
export function StoreSiteShell({
  site,
  active,
  children,
}: {
  site: SiteData;
  active: SiteSection;
  children: React.ReactNode;
}) {
  if (site.paused) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 text-center">
        <div className="max-w-md space-y-4">
          {site.logo && (
            <Image src={site.logo} alt={site.storeName} width={72} height={72} className="mx-auto rounded-2xl border border-gray-200 object-contain" />
          )}
          <PauseCircle className="mx-auto h-12 w-12 text-gray-400" />
          <h1 className="text-xl font-bold">{site.storeName}</h1>
          <p className="text-sm font-medium text-gray-500">Store temporarily closed</p>
          <p className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 text-sm text-gray-700">
            {site.paused.message ?? "This store is temporarily unavailable. Please check back soon."}
          </p>
        </div>
      </div>
    );
  }

  const base = site.basePath;
  const year = new Date().getFullYear();
  const t = site.template;
  const tone = HEADER_TONES[t.header];

  return (
    <div
      className={`flex min-h-screen flex-col text-gray-900 ${t.surface}`}
      style={
        {
          "--site-primary": site.colorPrimary,
          "--site-secondary": site.colorSecondary,
        } as React.CSSProperties
      }
    >
      {site.content.announcement && (
        <div className="px-4 py-2 text-center text-xs font-medium text-white sm:text-sm" style={{ background: "var(--site-primary)" }}>
          {site.content.announcement.link ? (
            <Link href={site.content.announcement.link} className="hover:underline">{site.content.announcement.text}</Link>
          ) : (
            site.content.announcement.text
          )}
        </div>
      )}
      <header
        className={`sticky top-0 z-40 ${tone.bar}`}
        style={t.header === "brand" ? { background: "linear-gradient(135deg, var(--site-primary), var(--site-secondary))" } : undefined}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link href={base || "/"} className="flex min-w-0 items-center gap-3">
            {site.logo ? (
              <Image
                src={site.logo}
                alt={`${site.storeName} logo`}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full border border-gray-200 object-cover"
              />
            ) : (
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ background: "var(--site-primary)" }}
              >
                {site.storeName.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className={`truncate text-lg font-semibold ${t.headingFont} ${t.headingStyle}`}>{site.storeName}</span>
            {site.isVerified && (
              <BadgeCheck className="hidden h-4 w-4 shrink-0 sm:block" style={t.header === "light" ? { color: "var(--site-primary)" } : undefined} aria-label="Verified seller" />
            )}
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Store">
            {NAV.map((n) => (
              <Link
                key={n.key}
                href={`${base}${n.path}`}
                aria-current={active === n.key ? "page" : undefined}
                className={`${t.buttonRadius} px-4 py-2 text-sm font-medium transition-colors ${
                  active === n.key ? tone.active : tone.idle
                }`}
                style={active === n.key ? tone.activeStyle : undefined}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/cart"
            className={`ml-auto inline-flex items-center gap-2 ${t.buttonRadius} border px-4 py-2 text-sm font-medium md:ml-2 ${tone.cart}`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
          </Link>

          {/* Mobile menu: native <details>, no client JS needed. */}
          <details className="relative md:hidden">
            <summary
              className={`flex h-10 w-10 cursor-pointer list-none items-center justify-center ${t.buttonRadius} border ${tone.menuBtn} [&::-webkit-details-marker]:hidden`}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </summary>
            <div className={`absolute right-0 top-12 w-48 overflow-hidden ${t.cardRadius} border py-1 shadow-xl ${tone.menuPanel}`}>
              {NAV.map((n) => (
                <Link
                  key={n.key}
                  href={`${base}${n.path}`}
                  className={`block px-4 py-3 text-sm ${active === n.key ? "font-semibold" : ""}`}
                  style={active === n.key ? { color: "var(--site-primary)" } : undefined}
                >
                  {n.label}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className={`border-t border-gray-200 ${t.surfaceAlt}`}>
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <p className={`text-lg font-semibold ${t.headingFont} ${t.headingStyle}`}>{site.storeName}</p>
            {site.description && (
              <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-gray-600">{site.description}</p>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV.map((n) => (
                <li key={n.key}>
                  <Link href={`${base}${n.path}`} className="text-gray-700 hover:underline">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/refund-policy" className="text-gray-700 hover:underline">Returns &amp; refunds</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">Visit &amp; contact</p>
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              {site.storeAddress && (
                <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{site.storeAddress}</li>
              )}
              {site.pickupHours && (
                <li className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0" />{site.pickupHours}</li>
              )}
              <li className="flex gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                <Link href={`${base}/contact`} className="hover:underline">Get in touch</Link>
              </li>
            </ul>
          </div>
        </div>
        {(site.content.social.length > 0 || site.contactPhone) && (
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 pb-8 sm:px-6">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500">Follow</span>
            {site.content.social.map(({ key, url }) => {
              const Icon = SOCIAL_ICON[key];
              return (
                <a key={key} href={url} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABEL[key]}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:bg-white">
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
            {site.contactPhone && (
              <a href={`https://wa.me/${site.contactPhone}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:bg-white">
                <MessageCircle className="h-4 w-4" />
              </a>
            )}
          </div>
        )}
        {site.content.footerNote && (
          <p className="mx-auto max-w-7xl px-4 pb-6 text-xs text-gray-500 sm:px-6">{site.content.footerNote}</p>
        )}
        <div className="border-t border-gray-200 py-4 text-center text-xs text-gray-500">
          © {year} {site.storeName} · Secure payments &amp; buyer protection by{" "}
          <Link href="/" className="font-medium hover:underline">NexCart</Link>
        </div>
      </footer>
    </div>
  );
}
