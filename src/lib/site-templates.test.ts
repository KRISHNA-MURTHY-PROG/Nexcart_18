import { describe, it, expect } from "vitest";
import {
  DEFAULT_SITE_TEMPLATE,
  HOME_SECTIONS,
  SITE_TEMPLATE_IDS,
  SITE_TEMPLATES,
  isSiteTemplateId,
  resolveSiteTemplate,
} from "./site-templates";
import { BUSINESS_TYPES, INDUSTRIES, resolveIndustry } from "./site-industries";
import { orderSections, parseSiteConfig, siteConfigSchema } from "./site-config";

describe("site templates", () => {
  it("falls back to the default for null, empty and unknown ids", () => {
    for (const raw of [null, undefined, "", "nope", "CLASSIC"]) {
      expect(resolveSiteTemplate(raw).id).toBe(DEFAULT_SITE_TEMPLATE);
    }
  });

  it("resolves every known id to itself", () => {
    for (const id of SITE_TEMPLATE_IDS) {
      expect(isSiteTemplateId(id)).toBe(true);
      expect(resolveSiteTemplate(id).id).toBe(id);
    }
  });

  it("lists every home section exactly once in every template", () => {
    for (const id of SITE_TEMPLATE_IDS) {
      expect([...SITE_TEMPLATES[id].sections].sort()).toEqual([...HOME_SECTIONS].sort());
    }
  });
});

describe("industries", () => {
  it("maps every business type to a real template with 4 trust points", () => {
    for (const id of BUSINESS_TYPES) {
      expect(isSiteTemplateId(INDUSTRIES[id].template)).toBe(true);
      expect(INDUSTRIES[id].trust).toHaveLength(4);
    }
  });

  it("treats a missing or unknown business type as general", () => {
    expect(resolveIndustry(null).id).toBe("general");
    expect(resolveIndustry("pickles").id).toBe("general");
  });

  it("gives clothing, food and electronics different templates", () => {
    const t = new Set([INDUSTRIES.fashion.template, INDUSTRIES.food.template, INDUSTRIES.electronics.template]);
    expect(t.size).toBe(3);
  });
});

describe("site config", () => {
  it("accepts an empty config", () => {
    expect(siteConfigSchema.safeParse({}).success).toBe(true);
  });

  it("rejects javascript: links in social, hero image and announcement", () => {
    expect(siteConfigSchema.safeParse({ social: { instagram: "javascript:alert(1)" } }).success).toBe(false);
    expect(siteConfigSchema.safeParse({ heroImage: "data:text/html,x" }).success).toBe(false);
    expect(siteConfigSchema.safeParse({ announcement: { enabled: true, text: "x", link: "javascript:alert(1)" } }).success).toBe(false);
    expect(siteConfigSchema.safeParse({ announcement: { enabled: true, text: "x", link: "//evil.com" } }).success).toBe(false);
  });

  it("accepts site paths and https links", () => {
    expect(siteConfigSchema.safeParse({ announcement: { enabled: true, text: "x", link: "/shop" } }).success).toBe(true);
    expect(siteConfigSchema.safeParse({ social: { instagram: "https://instagram.com/x" } }).success).toBe(true);
  });

  it("turns invalid stored data into an empty config instead of throwing", () => {
    expect(parseSiteConfig({ headingFont: "comic-sans" })).toEqual({});
    expect(parseSiteConfig(null)).toEqual({});
  });

  it("orders sections: seller order first, then template order, minus hidden", () => {
    const out = orderSections(["trust", "featured", "about"], { sectionOrder: ["about"], hiddenSections: ["trust"] });
    expect(out).toEqual(["about", "featured"]);
  });
});
