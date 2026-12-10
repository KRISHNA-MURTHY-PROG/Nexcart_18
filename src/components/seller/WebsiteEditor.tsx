"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Eye, EyeOff, ExternalLink, Plus, Sparkles, Trash2 } from "lucide-react";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { SiteTemplatePicker } from "@/components/seller/SiteTemplatePicker";
import { storeUrlFor } from "@/lib/store-url";
import { parseStoreColor } from "@/lib/store-color";
import { BUSINESS_TYPES, INDUSTRIES, resolveIndustry, type BusinessType } from "@/lib/site-industries";
import { HOME_SECTIONS, SITE_TEMPLATES, resolveSiteTemplate, type HomeSection } from "@/lib/site-templates";
import {
  BUTTON_SHAPES,
  HEADING_FONTS,
  orderSections,
  parseSiteConfig,
  type SiteConfig,
} from "@/lib/site-config";

const SECTION_LABEL: Record<HomeSection, string> = {
  trust: "Trust strip (verified, secure payment…)",
  categories: "Categories",
  featured: "Featured products",
  collections: "Collections",
  new: "New arrivals",
  features: "Why choose us",
  faq: "FAQ",
  about: "About us",
};

const FONT_LABEL: Record<(typeof HEADING_FONTS)[number], string> = {
  default: "Template default",
  sans: "Clean sans-serif",
  serif: "Elegant serif",
  display: "Modern display",
  poppins: "Friendly rounded",
  montserrat: "Geometric",
};

const SHAPE_LABEL: Record<(typeof BUTTON_SHAPES)[number], string> = {
  default: "Template default",
  pill: "Pill",
  rounded: "Rounded",
  square: "Square",
};

const field =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border/50 p-5 space-y-4">
      <div>
        <h2 className="font-medium">{title}</h2>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Labeled({ label, count, max, children }: { label: string; count?: number; max?: number; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-[13px] font-medium">
        {label}
        {max !== undefined && <span className="text-[11px] font-normal text-muted-foreground tabular-nums">{count ?? 0}/{max}</span>}
      </span>
      {children}
    </label>
  );
}

/**
 * Dashboard → Website. One place to choose the business type and template and
 * to customise everything on top of them (hero text, sections, FAQ, social
 * links, ...). Saves to PATCH /api/sellers/profile.
 */
export function WebsiteEditor() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  const [businessType, setBusinessType] = useState<BusinessType>("general");
  const [siteTemplate, setSiteTemplate] = useState<string>("");
  const [config, setConfig] = useState<SiteConfig>({});
  const [storeColor, setStoreColor] = useState("");
  const [storePath, setStorePath] = useState("");
  const [heroImage, setHeroImage] = useState<string[]>([]);

  useEffect(() => {
    return auth.onAuthStateChanged((u) => {
      if (!u) return;
      setUid(u.uid);
      fetch("/api/sellers/profile", { headers: { Authorization: `Bearer ${u.uid}` } })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data) => {
          const s = data.seller ?? {};
          setBusinessType(resolveIndustry(s.businessType).id);
          setSiteTemplate(s.siteTemplate || "");
          const cfg = parseSiteConfig(s.siteConfig);
          setConfig(cfg);
          setHeroImage(cfg.heroImage ? [cfg.heroImage] : []);
          setStoreColor(s.storeColor || "");
          if (s.sellerId) setStorePath(storeUrlFor({ sellerId: s.sellerId, storeHandle: s.storeHandle }));
        })
        .catch(() => toast.error("Failed to load your website settings"))
        .finally(() => setLoading(false));
    });
  }, []);

  const industry = resolveIndustry(businessType);
  const activeTemplate = resolveSiteTemplate(siteTemplate || industry.template);
  const accent = parseStoreColor(storeColor)?.primary ?? parseStoreColor(industry.accent)?.primary ?? "#111827";

  const set = <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) =>
    setConfig((c) => ({ ...c, [key]: value }));

  // Section order shown in the editor = what the site will actually render,
  // plus hidden sections (so they can be turned back on).
  const hidden = useMemo(() => new Set(config.hiddenSections ?? []), [config.hiddenSections]);
  const fullOrder = useMemo<HomeSection[]>(() => {
    const visible = orderSections(activeTemplate.sections, { ...config, hiddenSections: [] });
    return visible.length === HOME_SECTIONS.length ? visible : [...visible, ...HOME_SECTIONS.filter((k) => !visible.includes(k))];
  }, [activeTemplate, config]);

  const move = (key: HomeSection, dir: -1 | 1) => {
    const i = fullOrder.indexOf(key);
    const j = i + dir;
    if (j < 0 || j >= fullOrder.length) return;
    const next = [...fullOrder];
    [next[i], next[j]] = [next[j], next[i]];
    set("sectionOrder", next);
  };
  const toggle = (key: HomeSection) =>
    set("hiddenSections", hidden.has(key) ? (config.hiddenSections ?? []).filter((k) => k !== key) : [...(config.hiddenSections ?? []), key]);

  const features = config.features ?? [];
  const faq = config.faq ?? [];

  const save = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      const body = {
        businessType,
        siteTemplate,
        siteConfig: {
          ...config,
          heroImage: heroImage[0] ?? "",
          // Blank rows the seller added but never filled in are dropped, not rejected.
          features: features.filter((f) => f.title.trim()),
          faq: faq.filter((f) => f.q.trim() && f.a.trim()),
        },
      };
      const res = await fetch("/api/sellers/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${uid}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error("website save failed", err);
        throw new Error("Failed");
      }
      toast.success("Website saved! Changes can take up to a minute to appear.");
    } catch {
      toast.error("Could not save. Check that links start with https:// and text is within the limits.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-28">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Your website</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Design your store&apos;s own website. Everything here is optional — the defaults already look professional.
          </p>
        </div>
        {storePath && (
          <a href={storePath} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted">
            <ExternalLink className="h-4 w-4" /> View website
          </a>
        )}
      </div>

      <Card title="1. What do you sell?" hint="This sets the starting design and wording. You can change it any time.">
        <select value={businessType} onChange={(e) => setBusinessType(e.target.value as BusinessType)} className={field}>
          {BUSINESS_TYPES.map((id) => (
            <option key={id} value={id}>{INDUSTRIES[id].label} — {INDUSTRIES[id].examples}</option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">
          Recommended template for this: <strong>{SITE_TEMPLATES[industry.template].name}</strong>
          {siteTemplate ? "" : " (in use)"}
        </p>
      </Card>

      <Card title="2. Template" hint="Pick a design. Your Page Colour (Settings) is the accent colour in all of them.">
        <SiteTemplatePicker
          value={siteTemplate || industry.template}
          accentColor={accent}
          onSelect={(id) => setSiteTemplate(id === industry.template ? "" : id)}
        />
      </Card>

      <Card title="3. Home page text" hint="Leave blank to use the automatic text.">
        <Labeled label="Headline" count={config.heroHeadline?.length} max={80}>
          <input className={field} maxLength={80} placeholder="Defaults to your store name" value={config.heroHeadline ?? ""} onChange={(e) => set("heroHeadline", e.target.value)} />
        </Labeled>
        <Labeled label="Sub-headline" count={config.heroSubtext?.length} max={200}>
          <input className={field} maxLength={200} placeholder={industry.copy.tagline("your store")} value={config.heroSubtext ?? ""} onChange={(e) => set("heroSubtext", e.target.value)} />
        </Labeled>
        <Labeled label="Main button text" count={config.heroCtaText?.length} max={24}>
          <input className={field} maxLength={24} placeholder={industry.copy.ctaLabel} value={config.heroCtaText ?? ""} onChange={(e) => set("heroCtaText", e.target.value)} />
        </Labeled>
        <div className="space-y-1.5">
          <span className="text-[13px] font-medium">Hero image</span>
          <p className="text-xs text-muted-foreground">A wide, high-quality photo works best. Leave empty to use your store banner.</p>
          <ImageUpload value={heroImage} onChange={setHeroImage} maxImages={1} folder="nexcart/site-hero" authToken={uid ?? undefined} />
        </div>
      </Card>

      <Card title="4. Style" hint="Override the template's fonts and button shape.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Labeled label="Heading font">
            <select className={field} value={config.headingFont ?? "default"} onChange={(e) => set("headingFont", e.target.value as SiteConfig["headingFont"])}>
              {HEADING_FONTS.map((f) => <option key={f} value={f}>{FONT_LABEL[f]}</option>)}
            </select>
          </Labeled>
          <Labeled label="Button shape">
            <select className={field} value={config.buttonShape ?? "default"} onChange={(e) => set("buttonShape", e.target.value as SiteConfig["buttonShape"])}>
              {BUTTON_SHAPES.map((f) => <option key={f} value={f}>{SHAPE_LABEL[f]}</option>)}
            </select>
          </Labeled>
        </div>
      </Card>

      <Card title="5. Announcement bar" hint="A thin bar above the header — good for offers and delivery notices.">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={config.announcement?.enabled ?? false}
            onChange={(e) => set("announcement", { enabled: e.target.checked, text: config.announcement?.text ?? "", link: config.announcement?.link })} />
          Show announcement bar
        </label>
        {config.announcement?.enabled && (
          <>
            <Labeled label="Message" count={config.announcement.text.length} max={140}>
              <input className={field} maxLength={140} placeholder="Free delivery on orders above ₹999" value={config.announcement.text}
                onChange={(e) => set("announcement", { ...config.announcement!, text: e.target.value })} />
            </Labeled>
            <Labeled label="Link (optional)">
              <input className={field} maxLength={200} placeholder="/your-handle/shop" value={config.announcement.link ?? ""}
                onChange={(e) => set("announcement", { ...config.announcement!, link: e.target.value })} />
            </Labeled>
          </>
        )}
      </Card>

      <Card title="6. Home page sections" hint="Reorder or hide sections. Sections with no content (e.g. no FAQ yet) never show.">
        <ul className="divide-y rounded-lg border">
          {fullOrder.map((key, i) => (
            <li key={key} className="flex items-center gap-2 px-3 py-2.5">
              <span className={`flex-1 text-sm ${hidden.has(key) ? "text-muted-foreground line-through" : ""}`}>{SECTION_LABEL[key]}</span>
              <button type="button" onClick={() => move(key, -1)} disabled={i === 0} className="rounded p-1.5 hover:bg-muted disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" onClick={() => move(key, 1)} disabled={i === fullOrder.length - 1} className="rounded p-1.5 hover:bg-muted disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" onClick={() => toggle(key)} className="rounded p-1.5 hover:bg-muted" aria-label={hidden.has(key) ? "Show section" : "Hide section"}>
                {hidden.has(key) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="7. Why choose us" hint={`Up to 6 short points about your business. Shown under "${industry.copy.featuresTitle}".`}>
        {features.map((f, i) => (
          <div key={i} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_2fr_auto]">
            <input className={field} maxLength={40} placeholder="Title" value={f.title}
              onChange={(e) => set("features", features.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <input className={field} maxLength={140} placeholder="One-line description" value={f.text}
              onChange={(e) => set("features", features.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
            <button type="button" onClick={() => set("features", features.filter((_, j) => j !== i))} className="rounded p-2 text-red-500 hover:bg-red-50" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={features.length >= 6} onClick={() => set("features", [...features, { title: "", text: "" }])}><Plus className="mr-1 h-4 w-4" /> Add point</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => set("features", industry.starters.features.slice(0, 6))}><Sparkles className="mr-1 h-4 w-4" /> Use suggestions</Button>
        </div>
        <p className="text-xs text-muted-foreground">Suggestions are starting points — edit them so they&apos;re true for your business.</p>
      </Card>

      <Card title="8. Frequently asked questions" hint="Up to 8. Great for sizes, shelf life, delivery and returns.">
        {faq.map((f, i) => (
          <div key={i} className="space-y-2 rounded-lg border p-3">
            <div className="flex gap-2">
              <input className={field} maxLength={140} placeholder="Question" value={f.q}
                onChange={(e) => set("faq", faq.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} />
              <button type="button" onClick={() => set("faq", faq.filter((_, j) => j !== i))} className="rounded p-2 text-red-500 hover:bg-red-50" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
            </div>
            <textarea className={field} rows={2} maxLength={500} placeholder="Answer" value={f.a}
              onChange={(e) => set("faq", faq.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} />
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={faq.length >= 8} onClick={() => set("faq", [...faq, { q: "", a: "" }])}><Plus className="mr-1 h-4 w-4" /> Add question</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => set("faq", industry.starters.faq.slice(0, 8))}><Sparkles className="mr-1 h-4 w-4" /> Use suggestions</Button>
        </div>
      </Card>

      <Card title="9. About us" hint="Your story. Shown on the About page and as a short preview on the home page. Leave blank to use your store description.">
        <textarea className={field} rows={6} maxLength={2000} placeholder="Tell customers who you are, how you started and what makes your products special…" value={config.aboutStory ?? ""} onChange={(e) => set("aboutStory", e.target.value)} />
        <p className="text-right text-[11px] text-muted-foreground tabular-nums">{(config.aboutStory ?? "").length}/2000</p>
      </Card>

      <Card title="10. Social links & footer" hint="Links must start with https://. WhatsApp uses the phone number on your account.">
        <div className="grid gap-4 sm:grid-cols-2">
          {(["instagram", "facebook", "youtube", "website"] as const).map((k) => (
            <Labeled key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <input className={field} maxLength={300} placeholder="https://…" value={config.social?.[k] ?? ""}
                onChange={(e) => set("social", { ...config.social, [k]: e.target.value })} />
            </Labeled>
          ))}
        </div>
        <Labeled label="Footer note" count={config.footerNote?.length} max={160}>
          <input className={field} maxLength={160} placeholder="e.g. GSTIN, FSSAI licence number, shop timings" value={config.footerNote ?? ""} onChange={(e) => set("footerNote", e.target.value)} />
        </Labeled>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-4 py-3 backdrop-blur md:left-64">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">Changes go live after you save.</p>
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save website"}</Button>
        </div>
      </div>
    </div>
  );
}
