import { getSession } from "@/lib/session";
import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import ShopHeader from "@/components/layout/shop-header";
import { FavouriteProvider } from "@/components/providers/favourite-prodvider";
import { getUserFavourites } from "@/lib/data/favourites";
import { getUserCartCount } from "@/lib/data/cart";

const ShopLayoutFallback = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-background/95 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-32 rounded-md" />
          <div className="flex items-center gap-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-6 w-16 rounded-md" />
            ))}
          </div>
          <div className="flex items-center gap-4">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="size-9 rounded-full" />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-5 w-96 max-w-full" />
          </div>
          <Skeleton className="h-10 w-full max-w-md" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="aspect-3/4 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

const ShopShell = async ({ children }: { children: React.ReactNode }) => {
  await connection(); //for production
  const session = await getSession();
  const favouriteIds = session ? await getUserFavourites(session.user?.id) : [];
  const cartCount = session ? await getUserCartCount(session.user.id) : 0;

  return (
    <FavouriteProvider
      key={session?.user?.id}
      initialFavouriteIds={favouriteIds}
    >
      <div className="flex min-h-screen flex-col">
        <ShopHeader cartCount={cartCount} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-10">
          {children}
        </main>
      </div>
    </FavouriteProvider>
  );
};

const ShopLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <Suspense fallback={<ShopLayoutFallback />}>
      <ShopShell>{children}</ShopShell>
    </Suspense>
  );
};

export default ShopLayout;
