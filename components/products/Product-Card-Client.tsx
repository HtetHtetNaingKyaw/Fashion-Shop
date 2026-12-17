"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageOff } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CATEGORIES, formatPrice, getCategoryLabel } from "@/lib/porduct-utils";
import { ProductListItem } from "@/lib/product-type";
import FavouriteButton from "./Favourite-button";

type ProductCardClientProps = {
  product: ProductListItem;
  priority?: boolean;
};

const ProductCardClient = ({
  product,
  priority = false,
}: ProductCardClientProps) => {
  const sizes = [
    ...new Set(product.productVariants.map((variant) => variant.size)),
  ];

  const colors = [
    ...new Set(product.productVariants.map((variant) => variant.color)),
  ];

  const totalStock = product.productVariants.reduce(
    (sum, variant) => sum + variant.stock,
    0,
  );
  const inStock = totalStock > 0;

  const visibleSizes = sizes;
  const remainingSizes = sizes.length - visibleSizes.length;

  return (
    <div className="group/card relative h-full">
      <Link
        href={`/porducts/${product.slug}`}
        className="group focus-visible:ring-ring/50 block h-full rounded-xl outline-none focus-visible:ring-3"
      >
        <Card className="h-full pt-0 transition-shadow duration-300 hover:shadow-md">
          <div className="bg-muted relative aspect-3/4 w-full overflow-hidden">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                priority={priority}
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                unoptimized={product.imageUrl.startsWith(
                  "https://picsum.photos/",
                )}
                className="object-cover transition-transform duration-500 ease-out group-hover/card:scale-125"
              />
            ) : (
              <div className="text-muted-foreground flex size-full items-center justify-center">
                <ImageOff className="size-8" />
              </div>
            )}

            <div className="absolute top-3 left-3 flex items-center gap-2">
              <Badge variant="secondary">
                {getCategoryLabel(product.category)}
              </Badge>
              {!inStock && <Badge variant="destructive">Out of stock</Badge>}
            </div>
          </div>
          <CardHeader>
            <CardTitle className="line-clamp-1">{product.name}</CardTitle>
            <CardDescription>
              {colors.length} {colors.length === 1 ? "color" : "colors"} ·{" "}
              {sizes.length} {sizes.length === 1 ? "size" : "sizes"}
            </CardDescription>
            <CardAction className="font-semibold tabular-nums">
              {formatPrice(product.price)}
            </CardAction>
          </CardHeader>

          {visibleSizes.length > 0 && (
            <CardContent className="flex flex-wrap items-center gap-1.5">
              {visibleSizes.map((size) => (
                <Badge key={size} variant="outline">
                  {size}
                </Badge>
              ))}
              {remainingSizes > 0 && (
                <Badge variant="secondary">+{remainingSizes}</Badge>
              )}
            </CardContent>
          )}
          {colors.length > 0 && (
            <CardContent className="flex flex-wrap items-center gap-1.5">
              {colors.map((color) => (
                <Badge key={color} variant="outline">
                  {color}
                </Badge>
              ))}
            </CardContent>
          )}

          <CardFooter className="text-muted-foreground mt-auto justify-between text-xs">
            <span>{inStock ? `${totalStock} in stock` : "Unavailable"}</span>
            <Badge variant="ghost">
              View
              <ArrowUpRight data-icon="inline-end" />
            </Badge>
          </CardFooter>
        </Card>
      </Link>
      <FavouriteButton
        className="bg-background/80 absolute top-2 right-2 backdrop-blur-sm"
        productId={product.id}
      />
    </div>
  );
};

export default ProductCardClient;
