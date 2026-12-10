import type { Metadata } from "next";
import { buildStoreMetadata } from "@/lib/store-view";
import { loadSite, sellerIdForHandle } from "@/lib/store-site";
import { StoreSiteShop } from "@/components/store-site/pages";

export const revalidate = 60;

interface Props {
  params: { handle: string };
  searchParams: { category?: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sellerId = await sellerIdForHandle(params.handle, "/shop");
  return buildStoreMetadata(sellerId);
}

export default async function Page({ params, searchParams }: Props) {
  const sellerId = await sellerIdForHandle(params.handle, "/shop");
  const site = await loadSite(sellerId);
  return <StoreSiteShop site={site} sellerId={sellerId} initialCategory={searchParams.category} />;
}
