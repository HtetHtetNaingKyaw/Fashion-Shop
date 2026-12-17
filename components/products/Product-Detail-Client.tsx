"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

import { formatPrice, getCategoryLabel } from "@/lib/porduct-utils";
import { ProductDetailItem } from "@/lib/product-type";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import FavouriteButton from "./Favourite-button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "../ui/button";
import Link from "next/link";
import { AddToCartAction } from "@/app/actions/cart";

type ProductDetailClientProps = {
  product: ProductDetailItem;
};

const ProductDetailClient = ({ product }: ProductDetailClientProps) => {
  const [selectedSize, setSelectedSize] = useState<string | null>("");
  const [selectedColor, setSelectedColor] = useState<string | null>("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { data: session } = useSession();
  const [isPending, startTransition] = useTransition();

  const sizes = useMemo(
    () => [...new Set(product.productVariants.map((variant) => variant.size))],
    [product.productVariants],
  );

  const availableColors = useMemo(() => {
    if (!selectedSize)
      return [
        ...new Set(product.productVariants.map((variant) => variant.color)),
      ];

    return [
      ...new Set(
        product.productVariants
          .filter((variant) => variant.size === selectedSize)
          .map((variant) => variant.color),
      ),
    ];
  }, [product.productVariants, selectedSize]);

  const selectedVariants = useMemo(() => {
    if (!selectedColor || !selectedSize) {
      return null;
    }

    return product.productVariants.find(
      (variant) =>
        variant.size === selectedSize &&
        variant.color === selectedColor &&
        variant.stock > 0,
    );
  }, [product.productVariants, selectedColor, selectedSize]);

  const displayImage = selectedVariants?.imageUrl ?? product.imageUrl;

  const handleAddToCart = () => {
    if (!session) {
      router.push("/login");
      return;
    }

    if (!selectedVariants) {
      setError("Please select a valid size and color.");
      return;
    }

    setError(null);

    const showToast = () => {
      const id = toast.add({
        title: "Added to Cart",
        type: "success",
        description: `You have successfully  added the ${product.name} to your cart`,
        actionProps: {
          onClick() {
            toast.close(id);
          },
        },
      });
    };

    startTransition(async () => {
      const result = await AddToCartAction({
        productVariantId: selectedVariants.id,
        quantity: 1,
      });

      if (result.success) {
        showToast();
      } else if (result.error === "unauthenticated") {
        router.push("/login");
      } else {
        setError(result.error || "Failed to add to Cart");
      }
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="bg-muted relative aspect-3/4 h-2/3 w-full overflow-hidden rounded-xl">
        <Image
          src={displayImage}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width:1024px) 100vw,50vw"
          priority
        />
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Badge variant={"secondary"}>
              {getCategoryLabel(product.category)}
            </Badge>
            <h1 className="text-3xl font-bold">{product.name}</h1>
            <p className="tex-2xl font-semibold">
              {formatPrice(product.price)}
            </p>
          </div>
          <FavouriteButton productId={product.id} />
        </div>
        {product.description && (
          <p className="text-muted-foreground">{product.description}</p>
        )}
        <FieldGroup>
          <Field>
            <FieldLabel>Size</FieldLabel>
            <Select value={selectedSize} onValueChange={setSelectedSize}>
              <SelectTrigger>
                <SelectValue placeholder="select a size" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {sizes.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Color</FieldLabel>
            <Select value={selectedColor} onValueChange={setSelectedColor}>
              <SelectTrigger>
                <SelectValue placeholder="select a color" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {availableColors.map((color) => (
                    <SelectItem key={color} value={color}>
                      {color}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          {selectedVariants && (
            <FieldDescription>
              {selectedVariants.stock} in stock
            </FieldDescription>
          )}
          {error && (
            <FieldError className={"text-destructive"}>{error} </FieldError>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              disabled={!selectedVariants || isPending}
              className={"flex-1"}
              onClick={handleAddToCart}
            >
              {isPending ? "Adding..." : "Add to Cart"}
            </Button>
            <Button variant={"outline"} disabled={!session || isPending}>
              <Link href={"/cart"}>View Cart</Link>
            </Button>
          </div>
        </FieldGroup>
      </div>
    </div>
  );
};

export default ProductDetailClient;
