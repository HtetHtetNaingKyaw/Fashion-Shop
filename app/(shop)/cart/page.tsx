import { buildNoIndexMetadata } from "@/lib/seo";
import React from "react";

export const metadata = buildNoIndexMetadata({
  title: "Your Cart",
  description: "Review the items in your shopping cart.",
  path: "/cart",
});

const CartPage = () => {
  return <div>CartPage</div>;
};

export default CartPage;
