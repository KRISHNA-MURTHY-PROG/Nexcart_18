import { ProductCard } from "@/components/product/ProductCard";
import type { SiteData, SiteProduct } from "@/lib/store-site";

/** Responsive product grid using the seller's per-product card styling. */
export function SiteProductGrid({ site, products }: { site: SiteData; products: SiteProduct[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard
          key={p.id}
          id={p.id}
          productId={p.productId}
          name={p.name}
          description={p.description}
          price={p.price}
          comparePrice={p.comparePrice}
          image={p.images[0]}
          images={p.images}
          rating={p.rating}
          reviewCount={p.reviewCount}
          sellerId={site.sellerId}
          sellerName={site.storeName}
          sellerColor={site.colorPrimary}
          stock={p.stock}
          isFeatured={p.isFeatured}
          isBestSeller={p.salesCount > 100}
          condition={(p.condition ?? undefined) as "ORIGINAL" | "REFURBISHED" | "BOX_OPEN" | undefined}
          variants={p.variants}
          cardDesign={p.cardDesign}
          cardFont={p.cardFont}
          cardDisplayText={p.cardDisplayText}
          cardBorderColor={p.cardBorderColor}
          cardImagePosition={p.cardImagePosition}
          cardImageAutoSlide={p.cardImageAutoSlide}
          showVariantsOnCard={p.showVariantsOnCard}
          buyNowGradient={`linear-gradient(135deg, ${site.colorPrimary}, ${site.colorSecondary})`}
        />
      ))}
    </div>
  );
}
