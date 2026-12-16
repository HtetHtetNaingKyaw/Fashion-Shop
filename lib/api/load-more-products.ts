import { ProductsPageResult } from "../product-type";
import { ActionResponse } from "../types";
import { authFetch } from "./auth-fetch";

export const productPageFetcher = async (
  url: string,
): Promise<ProductsPageResult> => {
  const res = await authFetch(url);
  const body = (await res.json()) as ActionResponse<ProductsPageResult>;
  const { data } = body;
  if (!res.ok || !body.success || !data) {
    throw new Error(body.error || `Failed to load more products`);
  }

  return data;
};
