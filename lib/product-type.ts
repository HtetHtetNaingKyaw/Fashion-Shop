import { CategoryValue } from "./porduct-utils";

export type ProductVariantListItem = {
  id: string;
  size: string;
  color: string;
  stock: number;
};

export type ProductListItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  category: CategoryValue;
  imageUrl: string;
  productVariants: ProductVariantListItem[];
};

export type ProductDetailVariantItem = ProductVariantListItem & {
  imageUrl: string | null;
};

export type ProductDetailItem = Omit<ProductListItem, "productVariants"> & {
  description: string | null;
  productVariants: ProductDetailVariantItem[];
};

export type ProductsPageResult = {
  items: ProductListItem[];
  nextCursor: string | null;
  hasMore: boolean;
};
