import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "../cache-tags";
import { CartItemView } from "../cart-type";
import { queryUserCart, queryUserCartCount } from "../queries/cart";

export const getUserCart = async (userId: string): Promise<CartItemView[]> => {
  "use cache";
  cacheTag(CACHE_TAGS.cart(userId));
  cacheLife("minutes");

  return queryUserCart(userId);
};

export const getUserCartCount = async (userId: string): Promise<number> => {
  "use cache";
  cacheTag(CACHE_TAGS.cart(userId));
  cacheLife("minutes");

  return queryUserCartCount(userId);
};
