import { Skeleton } from "@/components/ui/skeleton";

const ProductDetailSkeleton = () => {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <Skeleton className="aspect-3/4 w-full rounded-xl" />

      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-9 w-64 max-w-full" />
            <Skeleton className="h-7 w-24" />
          </div>
          <Skeleton className="size-8 shrink-0 rounded-full" />
        </div>

        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Skeleton className="h-8 w-full flex-1 rounded-lg" />
            <Skeleton className="h-8 w-full rounded-lg sm:w-24" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailSkeleton;
