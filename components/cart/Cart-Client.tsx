"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { CartItemView } from "@/lib/cart-type";
import CartItem from "./Cart-Item";
import OrderSummary from "./Order-Summary";

type ProductCartClientProps = {
  items: CartItemView[];
};

const ProductCartClient = ({ items }: ProductCartClientProps) => {
  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <div className="bg-muted flex size-16 items-center justify-center rounded-full">
          <ShoppingCart className="text-muted-foreground size-7" />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Your cart is empty
          </h1>
          <p className="text-muted-foreground text-sm">
            You have not added anything to your cart yet.
          </p>
        </div>
        <Link href="/" className={buttonVariants()}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Shopping Cart</h1>
        <p className="text-muted-foreground text-sm">
          {totalQuantity} {totalQuantity === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <CartItem key={item.productVariantId} item={item} />
          ))}
        </div>

        <OrderSummary subtotal={subtotal} />
      </div>
    </div>
  );
};

export default ProductCartClient;
