"use client";

import Image from "next/image";
import { useTransition } from "react";
import { ImageOff, Minus, Plus, Trash2 } from "lucide-react";

import {
  RemoveCartItemAction,
  UpdateCartItemQuantityAction,
} from "@/app/actions/cart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { CartItemView } from "@/lib/cart-type";
import { formatPrice } from "@/lib/porduct-utils";
import { cn } from "@/lib/utils";

type CartItemProps = {
  item: CartItemView;
};

const CartItem = ({ item }: CartItemProps) => {
  const [isPending, startTransition] = useTransition();
  const lineTotal = item.product.price * item.quantity;
  const imageUrl = item.imageUrl;
  const canIncrease = item.quantity < item.stock;
  const canDecrease = item.quantity > 1;

  const showError = (title: string, error: unknown) => {
    const description =
      typeof error === "string" && error ? error : "Something went wrong.";

    toast.add({
      title,
      description,
      type: "error",
    });
  };

  const changeQuantity = (quantity: number) => {
    if (quantity < 1 || quantity > item.stock) return;

    startTransition(async () => {
      const result = await UpdateCartItemQuantityAction({
        productVariantId: item.productVariantId,
        quantity,
      });

      if (!result.success) {
        showError("Could not update quantity", "error" in result ? result.error : null);
      }
    });
  };

  const removeItem = () => {
    startTransition(async () => {
      const result = await RemoveCartItemAction({
        productVariantId: item.productVariantId,
      });

      if (!result.success) {
        showError("Could not remove item", "error" in result ? result.error : null);
      }
    });
  };

  return (
    <div
      className={cn(
        "bg-card flex gap-4 rounded-xl border p-4 transition-opacity",
        isPending && "opacity-60",
      )}
    >
      <div className="bg-muted relative size-24 shrink-0 overflow-hidden rounded-lg sm:size-28">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.product.name}
            fill
            sizes="112px"
            unoptimized={imageUrl.startsWith("https://picsum.photos/")}
            className="object-cover"
          />
        ) : (
          <div className="text-muted-foreground flex size-full items-center justify-center">
            <ImageOff className="size-6" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="line-clamp-2 font-medium">{item.product.name}</div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Size: {item.size}</Badge>
            <Badge variant="outline">Color: {item.color}</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {formatPrice(item.product.price)}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <div className="flex items-center gap-1">
            <div className="flex items-center rounded-lg border">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Decrease quantity"
                disabled={!canDecrease || isPending}
                onClick={() => changeQuantity(item.quantity - 1)}
              >
                <Minus />
              </Button>
              <span className="w-8 text-center text-sm font-medium tabular-nums">
                {item.quantity}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Increase quantity"
                disabled={!canIncrease || isPending}
                onClick={() => changeQuantity(item.quantity + 1)}
              >
                <Plus />
              </Button>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Remove item"
              disabled={isPending}
              onClick={removeItem}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 />
            </Button>
          </div>

          <p className="font-semibold tabular-nums">{formatPrice(lineTotal)}</p>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
