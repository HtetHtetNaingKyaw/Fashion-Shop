"use client";
import { useCallback, useEffect, useRef } from "react";
import useSWRInfinite from "swr/infinite";

import { CategoryValue } from "@/lib/porduct-utils";
import ProductCardClient from "./Product-Card-Client";
import { ProductListItem, ProductsPageResult } from "@/lib/product-type";
import { productPageFetcher } from "@/lib/api/load-more-products";
import { preload } from "swr";
import { Skeleton } from "../ui/skeleton";

type ProductInfiniteListProps = {
  category?: CategoryValue;
  initialItems: ProductListItem[];
  initialNextCursor: string | null;
  initialHasMore: boolean;
};

const buildProductsUrl = (
  category: CategoryValue | undefined,
  cursor: string,
) => {
  const params = new URLSearchParams({ cursor, limit: "12" });

  if (category) {
    params.set("category", category);
  }

  return `/api/product?${params.toString()}`;
};

const ProductInfiniteList = ({
  category,
  initialItems,
  initialNextCursor,
  initialHasMore,
}: ProductInfiniteListProps) => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isLoadingMoreRef = useRef(false);

  const getKey = useCallback(
    (pageIndex: number, previousPageData: ProductsPageResult | null) => {
      if (previousPageData && !previousPageData.hasMore) return null;

      const cursor =
        pageIndex === 0
          ? initialNextCursor
          : (previousPageData?.nextCursor ?? null);

      if (!cursor) return null;

      return buildProductsUrl(category, cursor);
    },
    [category, initialNextCursor],
  );

  const {
    data: extraPage,
    error,
    size,
    setSize,
  } = useSWRInfinite(getKey, productPageFetcher, {
    initialSize: 0,
    revalidateOnFocus: false,
    revalidateIfStale: false,
    shouldRetryOnError: false,
  });

  const loadedExtraPage = extraPage?.flatMap((page) => page.items) ?? [];
  const items = [...initialItems, ...loadedExtraPage];

  const loadedPageCount = extraPage?.length ?? 0;

  const lastExtraPage = extraPage?.at(-1);
  const hasMore =
    extraPage && extraPage.length > 0
      ? (lastExtraPage?.hasMore ?? false)
      : initialHasMore;
  const isLoadingMore = hasMore && size > (extraPage?.length ?? 0);
  const canObserveSentinel = hasMore && !error;

  useEffect(() => {
    if (!initialHasMore || !initialNextCursor) return;

    const nextUrl = buildProductsUrl(category, initialNextCursor);
    preload(nextUrl, productPageFetcher);
  }, [category, initialNextCursor, initialHasMore]);

  useEffect(() => {
    const nextCursor = lastExtraPage?.nextCursor;
    if (!lastExtraPage?.hasMore || !nextCursor) return;

    const nextUrl = buildProductsUrl(category, nextCursor);
    preload(nextUrl, productPageFetcher);
  }, [category, lastExtraPage]);

  useEffect(() => {
    if (!isLoadingMore) {
      isLoadingMoreRef.current = false;
    }
  }, [isLoadingMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !canObserveSentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMoreRef.current) {
          isLoadingMoreRef.current = true;
          setSize((prevSize) => prevSize + 1);
        }
      },
      { rootMargin: "600px" },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [canObserveSentinel, loadedPageCount, setSize]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500">
        <div className="text-lg font-medium">No products found</div>
        <p className="text-muted-foreground text-sm">
          Try selecting a different category
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-9">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((product, index) => (
          <ProductCardClient
            key={product.id}
            product={product}
            priority={index < 4}
          />
        ))}

        {isLoadingMore &&
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton
              key={`skeleton-${index}`}
              className="bg-muted aspect-3/4 w-full animate-pulse rounded-xl"
            />
          ))}
      </div>

      {error && (
        <div className="flex justify-center text-red-500">
          {error.message || "Failed to load more products"}
        </div>
      )}

      {hasMore && !error && (
        <div
          ref={sentinelRef}
          className="h-px w-full shrink-0"
          aria-hidden
        ></div>
      )}
    </div>
  );
};

export default ProductInfiniteList;
