"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ShoppingBasket } from "lucide-react";

import { cn } from "@/lib/utils";

type CartIconProps = {
  count: number;
};

const CartIcon = ({ count }: CartIconProps) => {
  const prevCount = useRef(count);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (count > prevCount.current) {
      prevCount.current = count;
      setBump(true);

      const timer = setTimeout(() => setBump(false), 600);
      return () => clearTimeout(timer);
    }

    prevCount.current = count;
  }, [count]);

  return (
    <Link
      href="/cart"
      aria-label={`Cart (${count} ${count === 1 ? "item" : "items"})`}
      className="relative rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
    >
      <ShoppingBasket className={cn("size-5", bump && "animate-cart-bump")} />
      {count > 0 && (
        <span
          className={cn(
            "bg-primary text-primary-foreground absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums",
            bump && "animate-cart-badge-bump",
          )}
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
};

export default CartIcon;
