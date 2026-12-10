import type { Metadata } from "next";
import { buildStoreMetadata } from "@/lib/store-view";
import { loadSite, sellerIdForHandle } from "@/lib/store-site";
import { StoreSiteHome } from "@/components/store-site/pages";

export const revalidate = 60;

interface Props {
  params: { handle: string };
}

/**
 * Vanity storefront URL — nexcart.com/pickles_02 — now the seller's website
 * home page. Sub-pages live in ./shop, ./about and ./contact.
 *
 * ROUTING NOTE: this is a catch-all at the ROOT of the site, so it receives
 * every top-level path that does not match a real route. Static segments win
 * over dynamic ones, which is why RESERVED_HANDLES in `lib/store-handle.ts`
 * exists (a handle like "cart" would otherwise be unreachable). Retired
 * handles redirect permanently to the current one.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sellerId = await sellerIdForHandle(params.handle);
  return buildStoreMetadata(sellerId);
}

export default async function StoreHandlePage({ params }: Props) {
  const sellerId = await sellerIdForHandle(params.handle);
  const site = await loadSite(sellerId);
  return <StoreSiteHome site={site} />;
}
