import { Skeleton } from "@/components/ui/skeleton";

const ProductCartSkeleton = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-36" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex gap-4 rounded-xl border p-4">
              <Skeleton className="size-24 shrink-0 rounded-lg sm:size-28" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-5 w-32 rounded-full" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex flex-col items-end justify-between gap-3">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 rounded-xl border p-4">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-px w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default ProductCartSkeleton;
