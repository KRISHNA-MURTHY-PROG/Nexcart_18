"use client";

import { Check, ExternalLink } from "lucide-react";
import {
  SITE_TEMPLATE_IDS,
  SITE_TEMPLATES,
  resolveSiteTemplate,
  type SiteTemplate,
} from "@/lib/site-templates";
import { cn } from "@/lib/utils";

/** Tiny wireframe of a template: header tone, hero layout, section blocks. */
function Wireframe({ t, color }: { t: SiteTemplate; color: string }) {
  const headerBg =
    t.header === "dark" ? "#0f172a" : t.header === "brand" ? color : "#ffffff";
  const surface = t.previewSurface;
  const radius = { classic: 6, bold: 6, modern: 3, boutique: 1, luxe: 0, fresh: 10 }[t.id];
  const line = t.header === "light" ? "#d1d5db" : "rgba(255,255,255,0.6)";

  return (
    <div className="overflow-hidden rounded-md border border-border/60" style={{ background: surface }} aria-hidden>
      {/* header */}
      <div className="flex h-5 items-center gap-1 px-2" style={{ background: headerBg }}>
        <span className="h-2 w-2 rounded-full" style={{ background: t.header === "light" ? color : "#fff" }} />
        <span className="h-1 w-6 rounded" style={{ background: line }} />
        <span className="ml-auto h-1 w-3 rounded" style={{ background: line }} />
        <span className="h-1 w-3 rounded" style={{ background: line }} />
      </div>
      {/* hero */}
      {t.hero === "split" ? (
        <div className="grid h-16 grid-cols-2 gap-2 bg-slate-50 p-2">
          <div className="space-y-1 pt-1">
            <span className="block h-2 w-10 rounded bg-gray-800" />
            <span className="block h-1 w-12 rounded bg-gray-300" />
            <span className="block h-2 w-6" style={{ background: color }} />
          </div>
          <div className="rounded" style={{ background: color }} />
        </div>
      ) : t.hero === "centered" ? (
        <div className="flex h-16 flex-col items-center justify-center gap-1">
          <span className="h-3 w-3 rounded-full" style={{ background: color }} />
          <span className="h-2 w-16 bg-gray-800" />
          <span className="h-1 w-20 bg-gray-300" />
        </div>
      ) : (
        <div className="flex h-16 flex-col justify-center gap-1 px-3" style={{ background: color }}>
          <span className="h-2 w-14 rounded bg-white" />
          <span className="h-1 w-20 rounded bg-white/70" />
          <span className="h-2 w-7 rounded-full bg-white" />
        </div>
      )}
      {/* sections */}
      <div className="grid grid-cols-4 gap-1 p-2">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-5 bg-gray-200" style={{ borderRadius: radius }} />
        ))}
      </div>
    </div>
  );
}

/**
 * Seller Settings → Website template. Picking a card saves immediately via
 * the parent's onSelect (PATCH /api/sellers/profile { siteTemplate }).
 */
export function SiteTemplatePicker({
  value,
  accentColor,
  saving,
  previewHref,
  onSelect,
}: {
  value: string;
  accentColor: string;
  saving?: boolean;
  previewHref?: string;
  onSelect: (id: string) => void;
}) {
  const current = resolveSiteTemplate(value).id;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {SITE_TEMPLATE_IDS.map((id) => {
          const t = SITE_TEMPLATES[id];
          const selected = current === id;
          return (
            <button
              key={id}
              type="button"
              disabled={saving}
              onClick={() => !selected && onSelect(id)}
              className={cn(
                "rounded-xl border p-3 text-left transition-colors disabled:opacity-60",
                selected ? "border-foreground bg-muted/60" : "border-border hover:border-foreground/40"
              )}
              aria-pressed={selected}
            >
              <Wireframe t={t} color={accentColor} />
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-semibold">{t.name}</span>
                {selected && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                    <Check className="h-3.5 w-3.5" /> In use
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{t.tagline}</p>
            </button>
          );
        })}
      </div>
      {previewHref && (
        <a
          href={previewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <ExternalLink className="h-3.5 w-3.5" /> Open my website to preview
        </a>
      )}
    </div>
  );
}
