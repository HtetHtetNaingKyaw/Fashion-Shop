import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import ProductDetailClient from "@/components/products/Product-Detail-Client";
import { Skeleton } from "@/components/ui/skeleton";
import { buildNoIndexMetadata, buildProductMetadata } from "@/lib/seo";
import { getProductBySlug } from "@/lib/products";
import BackToHome from "@/components/back-home";

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return buildNoIndexMetadata({
      title: "Product Not Found",
      description: "The product you are looking for could not be found.",
      path: `/porducts/${slug}`,
    });
  }

  return buildProductMetadata(product);
}

const ProductDetailPage = async ({ params }: ProductPageProps) => {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    return notFound();
  }

  return <ProductDetailClient product={product} />;
};

const ProductDetailSkeleton = () => {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Skeleton className="aspect-3/4 w-full rounded-xl" />
      <div className="felx-col flex gap-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-6 w-1/4" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
};

const ProductPage = async ({ params }: ProductPageProps) => {
  return (
    <div className="flex flex-col gap-6">
      <BackToHome />
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetailPage params={params} />
      </Suspense>
    </div>
  );
};

export default ProductPage;
