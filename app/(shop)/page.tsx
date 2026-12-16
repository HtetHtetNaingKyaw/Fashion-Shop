import { CategoryFilter } from "@/components/products/Category-filter";
import ProductGrid from "@/components/products/Product-grid";
import ProductGridSkeleton from "@/components/products/Product-Grid-Skeleton";
import { CategoryValue } from "@/lib/porduct-utils";
import { Suspense } from "react";

type ProductGridSectionProps = {
  searchParams: Promise<{
    category?: string;
  }>;
};

const ProductGridSection = async ({
  searchParams,
}: ProductGridSectionProps) => {
  const { category } = await searchParams;
  const validCategory = ["MEN", "WOMEN", "KIDS", "TEENS", "CHILD"] as const;
  const selectedCategory = validCategory.includes(category as CategoryValue)
    ? (category as CategoryValue)
    : undefined;

  return <ProductGrid category={selectedCategory} />;
};

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Shop Collection</h1>
        <p className="text-muted-foreground">
          Browse our latest fashion for Men, Women, Teens and Child
        </p>
      </div>
      <CategoryFilter />
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductGridSection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
