import { Skeleton } from "@/components/ui/skeleton";

const LoginSkeleton = () => {
  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-full max-w-sm" />
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <Skeleton className="h-11 w-full rounded-xl" />

        <div className="flex items-center gap-2">
          <Skeleton className="h-px flex-1" />
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-px flex-1" />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>

          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-8 w-32 self-end rounded-lg" />
        </div>
      </div>

      <div className="mt-4 border-t pt-6">
        <Skeleton className="mx-auto h-4 w-56" />
      </div>
    </div>
  );
};

export default LoginSkeleton;
