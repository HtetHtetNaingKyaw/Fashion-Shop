import { revalidateTag, updateTag } from "next/cache";

export const CACHE_TAGS = {
  products: "products",
  product: (slug: string) => `product-${slug}`,
  favourites: (userId: string) => `favourite-${userId}`,
  cart: (userId: string) => `cart-${userId}`,
  orders: (userId: string) => `order-${userId}`,
} as const;

export const invalidateCacheTag = (tag: string, immediate = false) => {
  if (immediate) {
    updateTag(tag);
    return;
  }

  revalidateTag(tag, "max");
};

export const revalidateUserFavourites = (userId: string, immediate = false) => {
  invalidateCacheTag(CACHE_TAGS.favourites(userId), immediate);
};

export const revalidateUserCart = (userId: string, immediate = true) => {
  invalidateCacheTag(CACHE_TAGS.cart(userId), immediate);
};
