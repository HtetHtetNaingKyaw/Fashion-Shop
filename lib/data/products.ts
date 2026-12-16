import { cacheLife, cacheTag } from "next/cache";

import { CategoryValue } from "../porduct-utils";
import { CACHE_TAGS } from "../cache-tags";
import { queryProductPage } from "../queries/product-page";

export const getProductPage = async (
  category: CategoryValue | undefined,
  cursor: string | undefined,
  limit: number,
) => {
  "use cache";
  cacheTag(CACHE_TAGS.products);
  cacheLife("hours");
  return queryProductPage(category, cursor, limit);
};
