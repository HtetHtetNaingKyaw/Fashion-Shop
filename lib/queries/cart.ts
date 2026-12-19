import { CartItemView } from "../cart-type";
import { db } from "../prisma";
import { serialize } from "../serialize";

export const queryUserCart = async (userId: string): Promise<CartItemView[]> => {
  const items = await db.orm.public.CartItem.where({ userId })
    .include("productVariant", (variant) =>
      variant
        .select("id", "size", "color", "stock", "imageUrl")
        .include("product", (product) =>
          product.select("id", "name", "slug", "price", "imageUrl", "isActive"),
        ),
    )
    .orderBy([(item) => item.createdAt.asc()])
    .all();

  const cartItems = [];

  for (const item of items) {
    const variant = item.productVariant;
    const product = variant?.product;

    if (!variant || !product || !product.isActive) continue;

    cartItems.push({
      productVariantId: item.productVariantId,
      quantity: item.quantity,
      size: variant.size,
      color: variant.color,
      stock: variant.stock,
      imageUrl: variant.imageUrl,
      product: {
        id: product.id,
        name: product.name,
        price: product.price,
      },
    });
  }

  const serialized = serialize(cartItems) as unknown as CartItemView[];
  return serialized;
};

export const queryUserCartCount = async (userId: string): Promise<number> => {
  const items = await db.orm.public.CartItem.where({ userId })
    .include("productVariant", (variant) =>
      variant
        .select("id")
        .include("product", (product) => product.select("isActive")),
    )
    .all();

  let count = 0;

  for (const item of items) {
    if (item.productVariant?.product?.isActive) {
      count += item.quantity;
    }
  }

  return count;
};
