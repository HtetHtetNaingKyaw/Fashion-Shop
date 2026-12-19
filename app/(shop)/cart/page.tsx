import { redirect } from "next/navigation";
import { Suspense } from "react";

import BackToHome from "@/components/back-home";
import ProductCartClient from "@/components/cart/Cart-Client";
import ProductCartSkeleton from "@/components/cart/Cart-Skeleton";
import { getUserCart } from "@/lib/data/cart";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const metadata = buildNoIndexMetadata({
  title: "Shopping Cart",
  description: "Review the items in your shopping cart.",
  path: "/cart",
});

const ProductCart = async () => {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const items = await getUserCart(session.user.id);

  return <ProductCartClient items={items} />;
};

const CartPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <BackToHome />
      <Suspense fallback={<ProductCartSkeleton />}>
        <ProductCart />
      </Suspense>
    </div>
  );
};

export default CartPage;
