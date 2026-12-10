-- Website customisation for the seller's public store.
--
--   siteTemplate : template id (src/lib/site-templates.ts). NULL = use the
--                  default template of the seller's business type.
--   businessType : what the seller sells (src/lib/site-industries.ts:
--                  fashion | food | electronics | jewellery | beauty | home |
--                  general). NULL = "general", which renders exactly like the
--                  store did before these columns existed.
--   siteConfig   : JSON of the seller's overrides (hero text, sections,
--                  FAQ, social links, ...) — src/lib/site-config.ts.
--
-- All nullable, so no existing store changes until its seller opts in.
ALTER TABLE "Seller" ADD COLUMN "siteTemplate" TEXT;
ALTER TABLE "Seller" ADD COLUMN "businessType" TEXT;
ALTER TABLE "Seller" ADD COLUMN "siteConfig" JSONB;
