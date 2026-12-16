import { getProductPage } from "@/lib/data/products";
import { CategoryValue } from "@/lib/porduct-utils";
import ProductInfiniteList from "./Product-Infinite-List";

type ProductGridProps = {
  category?: CategoryValue;
};

const ProductGrid = async ({ category }: ProductGridProps) => {
  const page = await getProductPage(category, undefined, 12);

  return (
    <ProductInfiniteList
      key={category ?? "ALL"}
      category={category}
      initialItems={page.items}
      initialNextCursor={page.nextCursor}
      initialHasMore={page.hasMore}
    />
  );
};

export default ProductGrid;
