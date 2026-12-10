import { permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { buildStoreMetadata } from "@/lib/store-view";
import { loadSite } from "@/lib/store-site";
import { StoreSiteShop } from "@/components/store-site/pages";

export const revalidate = 60;

interface Props {
  params: { sellerId: string };
  searchParams: { category?: string };
}

export function generateMetadata({ params }: Props): Promise<Metadata> {
  return buildStoreMetadata(params.sellerId);
}

export default async function Page({ params, searchParams }: Props) {
  const sellerId = params.sellerId;
  const site = await loadSite(sellerId);
  // Seller later claimed a handle: send legacy links to the pretty URL.
  if (site.basePath !== `/store/${sellerId}`) permanentRedirect(`${site.basePath}/shop`);
  return <StoreSiteShop site={site} sellerId={sellerId} initialCategory={searchParams.category} />;
}
