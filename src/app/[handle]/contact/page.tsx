import type { Metadata } from "next";
import { buildStoreMetadata } from "@/lib/store-view";
import { loadSite, sellerIdForHandle } from "@/lib/store-site";
import { StoreSiteContact } from "@/components/store-site/pages";

export const revalidate = 60;

interface Props {
  params: { handle: string };

}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sellerId = await sellerIdForHandle(params.handle, "/contact");
  return buildStoreMetadata(sellerId);
}

export default async function Page({ params }: Props) {
  const sellerId = await sellerIdForHandle(params.handle, "/contact");
  const site = await loadSite(sellerId);
  return <StoreSiteContact site={site} />;
}
