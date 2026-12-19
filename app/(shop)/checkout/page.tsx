import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
  title: "Checkout",
  description: "Complete your order at Fashion Shop.",
  path: "/checkout",
});

const CheckoutPage = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
      <p className="text-muted-foreground text-sm">
        Checkout is coming soon. Your cart is saved, so you can come back and
        complete your order later.
      </p>
      <Link href="/cart" className={buttonVariants({ variant: "outline" })}>
        Back to Cart
      </Link>
    </div>
  );
};

export default CheckoutPage;
