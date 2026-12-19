import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/porduct-utils";
import { cn } from "@/lib/utils";

type OrderSummaryProps = {
  subtotal: number;
};

const OrderSummary = ({ subtotal }: OrderSummaryProps) => {
  const shipping = 0;
  const total = subtotal + shipping;

  return (
    <Card className="sticky top-20 h-fit">
      <CardHeader>
        <CardTitle className="text-base">Order Summary</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium tabular-nums">
            {formatPrice(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Payment</span>
          <span className="font-medium">Cash on Delivery</span>
        </div>
        <Separator />
        <div className="flex items-center justify-between text-base">
          <span className="font-semibold">Total</span>
          <span className="font-semibold tabular-nums">
            {formatPrice(total)}
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Link href="/checkout" className={cn(buttonVariants(), "w-full")}>
          Proceed to Checkout
        </Link>
      </CardFooter>
    </Card>
  );
};

export default OrderSummary;
